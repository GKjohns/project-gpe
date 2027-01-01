// What a reader's browser may put in front of the model: text, as `user` or `assistant`. Everything else `useChat`
// sends back (tool calls and results, files, provider metadata) is dropped, so a hand-made request can't pass off a
// tool result, attach a file for the SDK to fetch, or add a system message.
import { z } from 'zod'

/** Request body ceiling. `useChat` resends old tool output with every turn (dropped below), so this sits just under Vercel's own 4.5 MB limit. */
export const CHAT_BODY_BYTES = 4_000_000
/** The newest question's ceiling in characters, about 3k tokens: room for a pasted proof passage. */
export const CHAT_QUESTION_CHARS = 8_000

export const CHAT_TOO_LONG = `That question is too long. Keep it under ${CHAT_QUESTION_CHARS.toLocaleString('en-US')} characters.`

const message = z.object({
  id: z.string().max(200).default(''),
  role: z.enum(['user', 'assistant']),
  parts: z.array(z.looseObject({ type: z.string(), text: z.string().optional() }))
}).transform(({ id, role, parts }) => ({
  id,
  role,
  parts: parts.flatMap(p => p.type === 'text' && p.text?.trim() ? [{ type: 'text' as const, text: p.text }] : [])
}))

export type ChatInputMessage = z.output<typeof message>

/** The body `useChat` posts, reduced to non-empty text messages that end with the reader's question. */
export const chatBody = z.object({ messages: z.array(message).min(1).max(200) })
  .transform(b => b.messages.filter(m => m.parts.length))
  .refine(ms => ms.at(-1)?.role === 'user', 'The last message must be a question.')

export const questionChars = (messages: ChatInputMessage[]) => messages.at(-1)!.parts.reduce((n, p) => n + p.text.length, 0)
