/**
 * POST /api/papers/:slug/chat — the `useChat` transport for one paper (Sprint 7).
 *
 * No persistence: the digest rides in the instructions, shortened for the longest papers (gateway caching makes every turn after the first,
 * and every tool step, a cache read). Up to 4 tool rounds (read_node, search_paper, trace, ancestors, view_figure — which also hands the model the figure PNG; the paper's
 * sources load lazily, once, only when a tool needs them), then a forced answer. History is pruned once (old tool
 * calls dropped) and capped at CHAT_HISTORY_CHARS; provider errors reach the reader as one calm sentence.
 * Closing the request (Stop, tab close) aborts upstream.
 *
 * Public, but bounded for non-operators (server/utils/chatLimits.ts): turns per IP per hour and a daily spend
 * ceiling, both in memory per instance. A limited turn is a 429 before any model call; the client turns it into a sentence.
 * The body is capped and reduced to user/assistant text before anything reads it (server/utils/chatInput.ts).
 */
import { convertToModelMessages, createUIMessageStreamResponse, isStepCount, streamText, toUIMessageStream } from 'ai'
import type { ChatTurnMetadata } from '#shared/api'
import { canSeePaper } from '../../../utils/agentApi'
import { estimateCost, MODELS } from '../../../utils/aiModels'
import { CHAT_UNAVAILABLE, chatInstructions, citedIds, trimHistory } from '../../../utils/chat'
import { CHAT_BODY_BYTES, CHAT_QUESTION_CHARS, CHAT_TOO_LONG, chatBody, questionChars } from '../../../utils/chatInput'
import { CHAT_RATE_LIMITED, chatLimiter, promptCacheLog } from '../../../utils/chatLimits'
import { loadChatSources } from '../../../utils/chatSources'
import type { ChatSources } from '../../../utils/chatTools'
import { chatTools } from '../../../utils/chatTools'
import { loadDigest, loadFigureImage } from '../../../utils/digests'
import { isOperator } from '../../../utils/operator'
import { must, useSupabase } from '../../../utils/supabase'

/** isStepCount(CHAT_STEPS): at most CHAT_STEPS - 1 tool rounds, and the last step must answer. */
const CHAT_STEPS = 5

// Sonnet with thinking on, kept 'low': it runs on every tool step, so higher levels multiply latency and output
// tokens up to CHAT_STEPS times. The reasoning text stays server-side (sendReasoning: false).
const CHAT_REASONING = 'low'

// Per step, thinking included. Answers run under 1,000 tokens; this stops a request for endless text.
const CHAT_OUTPUT_TOKENS = 4_000

function gatewayCost(meta: unknown): number | null {
  const raw = (meta as { gateway?: { cost?: unknown } } | undefined)?.gateway?.cost
  const n = typeof raw === 'string' ? Number.parseFloat(raw) : typeof raw === 'number' ? raw : Number.NaN
  return Number.isFinite(n) ? n : null
}

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug') ?? ''
  const tooLong = () => createError({ statusCode: 413, statusMessage: CHAT_TOO_LONG })
  if (Number(getRequestHeader(event, 'content-length') ?? 0) > CHAT_BODY_BYTES) {
    throw tooLong()
  }
  const messages = await readValidatedBody(event, chatBody.parse)
  if (questionChars(messages) > CHAT_QUESTION_CHARS) {
    throw tooLong()
  }
  const row = must(await useSupabase().from('papers').select('public, manuscript_dir').eq('slug', slug).maybeSingle())
  const digest = await loadDigest(slug)
  // Same rule as the paper's page.
  if (!digest || !(await canSeePaper(event, { slug, public: row?.public ?? false, hasDigest: true, manuscriptDir: row?.manuscript_dir ?? null }))) {
    throw createError({ statusCode: 404, statusMessage: `No digest for "${slug}"` })
  }

  // Operators chat freely; everyone else is admitted by the limiter, and their turns' cost counts toward the day.
  const limiter = (await isOperator(event)) ? null : chatLimiter()
  if (limiter) {
    // On Vercel x-forwarded-for is set by the edge (a client-sent value is overwritten), so its first hop is the client.
    const ip = getRequestIP(event, { xForwardedFor: true }) ?? 'unknown'
    const admitted = limiter.admit(ip)
    if (!admitted.ok) {
      console.info(`[chat ${slug}] limited (${admitted.reason}) ${ip} · today $${limiter.spend.spent().toFixed(2)}`)
      if (admitted.retryAfterMs) {
        setResponseHeader(event, 'retry-after', Math.ceil(admitted.retryAfterMs / 1000))
      }
      throw createError({
        statusCode: 429,
        statusMessage: admitted.reason === 'rate' ? CHAT_RATE_LIMITED : CHAT_UNAVAILABLE,
        data: { reason: admitted.reason }
      })
    }
  }
  let recorded = false
  const recordSpend = (usd: number) => {
    if (limiter && !recorded) {
      recorded = true
      limiter.record(usd)
    }
  }

  const model = MODELS.chat
  // Earlier turns are text only (chatInput.ts): their tool calls are spent and their answers stay.
  const modelMessages = trimHistory(await convertToModelMessages(messages.map(({ id: _id, ...m }) => m)))
  const instructions = chatInstructions(digest)
  const warm = promptCacheLog.send(slug)

  // Stop button / tab close → the request closes → stop paying for tokens nobody reads.
  const abortController = new AbortController()
  event.node.res.on('close', () => abortController.abort())

  const known = new Set(digest.nodes.map(n => n.id))
  const t0 = Date.now()
  // Summed over steps: each tool round is its own gateway call.
  const stepCosts: (number | null)[] = []

  let sources: Promise<ChatSources | null> | null = null
  const getSources = () => sources ??= loadChatSources(slug, digest).catch((err) => {
    console.warn(`[chat ${slug}] sources unavailable:`, (err as Error).message)
    return null
  })

  const result = streamText({
    model,
    instructions,
    messages: modelMessages,
    tools: chatTools(digest, getSources, loadFigureImage),
    reasoning: CHAT_REASONING,
    maxOutputTokens: CHAT_OUTPUT_TOKENS,
    stopWhen: isStepCount(CHAT_STEPS),
    // Last step answers. toolChoice (not activeTools) so the tool list, and with it the cached prefix, stays the same.
    prepareStep: ({ stepNumber }) => stepNumber >= CHAT_STEPS - 1 ? { toolChoice: 'none' } : undefined,
    abortSignal: abortController.signal,
    providerOptions: { gateway: { caching: 'auto' } },
    onFinish: ({ steps, totalUsage }) => {
      const text = steps.map(s => s.text).join('\n')
      const unknown = citedIds(text).filter(id => !known.has(id))
      const tools = steps.flatMap(s => s.toolCalls.map(c => c.toolName))
      const costs = steps.map(s => gatewayCost(s.providerMetadata))
      const cost = costs.every(c => c !== null) ? `$${costs.reduce((a, c) => a + c!, 0).toFixed(4)} gateway` : 'cost n/a'
      console.info(`[chat ${slug}] ${steps.length} steps${tools.length ? ` (${tools.join(', ')})` : ''} · ${totalUsage.inputTokens ?? 0} in (${totalUsage.inputTokenDetails?.cacheReadTokens ?? 0} cached) · ${totalUsage.outputTokens ?? 0} out · ${cost} · ${Date.now() - t0} ms${unknown.length ? ` · unknown ids: ${unknown.join(', ')}` : ''}`)
    },
    onAbort: ({ steps }) => {
      // An aborted turn still spent its finished steps, plus the prompt of the step in flight, which the gateway never
      // reports: estimated, or stopping every answer early would read the paper for free. ~2.5 characters a token.
      const prompt = Math.round(instructions.length / 2.5)
      const cached = warm || steps.length > 0
      const inFlight = estimateCost({ input: prompt, output: 0, ...(cached ? { cacheRead: prompt } : { cacheWrite: prompt }) }, model)
      recordSpend(steps.reduce((a, st) => a + (gatewayCost(st.providerMetadata) ?? 0), inFlight))
      console.info(`[chat ${slug}] aborted by client`)
    }
  })

  const stream = toUIMessageStream({
    stream: result.stream,
    originalMessages: messages,
    sendReasoning: false,
    // Per-turn usage rides on the finish part so the operator can see what a turn cost.
    messageMetadata: ({ part }): ChatTurnMetadata | undefined => {
      if (part.type === 'finish-step') {
        stepCosts.push(gatewayCost(part.providerMetadata))
      }
      if (part.type !== 'finish') {
        return undefined
      }
      const reportedCost = stepCosts.length && stepCosts.every(c => c !== null) ? stepCosts.reduce<number>((a, c) => a + c!, 0) : null
      const tokens = {
        input: part.totalUsage.inputTokens ?? 0,
        output: part.totalUsage.outputTokens ?? 0,
        cacheRead: part.totalUsage.inputTokenDetails?.cacheReadTokens ?? 0,
        cacheWrite: part.totalUsage.inputTokenDetails?.cacheWriteTokens ?? 0
      }
      const costUsd = reportedCost ?? estimateCost(tokens, model)
      recordSpend(costUsd)
      return {
        model,
        tokensIn: tokens.input,
        tokensOut: tokens.output,
        tokensCached: tokens.cacheRead,
        costUsd,
        costSource: reportedCost === null ? 'price_table' : 'gateway',
        ms: Date.now() - t0
      }
    },
    // Provider text (credit balance, rate limits, model ids) never reaches the reader.
    onError: (error) => {
      console.error(`[chat ${slug}]`, error)
      return CHAT_UNAVAILABLE
    }
  })

  return createUIMessageStreamResponse({ stream })
})
