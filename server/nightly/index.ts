// The nightly flow behind POST /api/admin/nightly and GET /api/admin/nightly/{runs,queue}: sync the catalog, score the
// queued manuscripts that have no score yet, start a careful digest for the best of the whole ranked queue (inside
// the per-night cap and the weekly budget), and report. Runs it starts carry `metrics.nightly`; when one completes,
// ./gates.ts decides whether the paper goes public.
import { FLAGSHIP } from '#shared/flagship'
import { NIGHTLY_WEEKLY_BUDGET_USD } from '#shared/schemas'
import type { NightlyOptions } from '#shared/schemas'
import type { NightlyGate, NightlyMeta } from '#shared/types'
import { DROPPED_MAX, enqueueNew, isScored, loadQueue, paperDirs, saveQueue, settleQueue } from '../catalog/queue'
import type { NightlyQueue, QueueDropped } from '../catalog/queue'
import { syncCatalog } from '../catalog/sync'
import { runnerMode } from '../utils/dispatch'
import { familyRow, manuscriptRow } from '../utils/rows'
import type { FamilyRow, ManuscriptRow } from '../utils/rows'
import { SlugTakenError, failedPaperId, startDigest } from '../utils/startDigest'
import { must, selectAll, useSupabase } from '../utils/supabase'
import { SCORE_MAX, scoreCandidates } from './score'
import type { ScoreInput } from './score'
import { byRank, selectCandidates, slugFromTitle, uniqueSlug } from './select'
import type { Decision } from './select'

/** The nightly cap counts every nightly run started inside this window, so a retried call starts nothing twice. */
export const NIGHTLY_WINDOW_MS = 12 * 60 * 60 * 1000
/** The weekly budget is rolling: nightly runs started in the last 7 days count against it. */
export const NIGHTLY_WEEK_MS = 7 * 24 * 60 * 60 * 1000
/** What a digest is expected to cost when there are no finished careful runs to average. */
export const EXPECTED_DIGEST_USD_FALLBACK = 4
/** The expected cost is the mean of this many most recent complete careful runs. */
export const EXPECTED_DIGEST_SAMPLE = 5
/** How many ranked entries the nightly response lists. */
export const CANDIDATES_MAX = 20
export const GONE_REASON = 'no longer in the catalog'
const SOURCE_URL = (dir: string) => `https://github.com/openai/math/tree/main/preprints/${dir}/build`
const ACTIVE = ['queued', 'running', 'waiting_review']
const cents = (n: number) => Math.round(n * 100) / 100

export interface NightlyStarted { runId: string, slug: string, title: string, dir: string, url: string }
export interface NightlyCandidate { dir: string, familyNumber: number, title: string, score: number, reason: string, decision: Decision }
export interface NightlyBudget { weeklyBudgetUsd: number, spentUsd: number, expectedPerDigestUsd: number, remainingUsd: number, blocked: boolean }
export interface NightlyResponse {
  catalog: { sha: string, previousSha: string | null, changed: boolean, newManuscripts: number }
  queue: { pending: number, dropped: number }
  candidates: NightlyCandidate[]
  started: NightlyStarted[]
  dryRun: boolean
  budget: NightlyBudget
}

/** Digests cannot start (production without INNGEST_EVENT_KEY): the route answers 503 before any start. */
export class NightlyUnavailableError extends Error {}

export interface NightlyDeps {
  /** The public origin, no trailing slash (appUrl()). */
  siteUrl: string
  fetchImpl?: NonNullable<Parameters<typeof syncCatalog>[0]>['fetchImpl']
  now?: () => Date
}

/** Papers with a nightly run started inside the window (each with its newest run), oldest first. */
async function recentNightly(now: Date, siteUrl: string): Promise<NightlyStarted[]> {
  const supa = useSupabase()
  const cutoff = new Date(now.getTime() - NIGHTLY_WINDOW_MS).toISOString()
  const runs = must(await supa.from('runs').select('id, paper_id, metrics, started_at').gte('started_at', cutoff).order('started_at'))
    .filter(r => !!(r.metrics as { nightly?: NightlyMeta } | null)?.nightly)
  if (!runs.length) {
    return []
  }
  const papers = must(await supa.from('papers').select('id, slug, title').in('id', runs.map(r => r.paper_id)))
  const byId = new Map(papers.map(p => [p.id, p]))
  // One per paper, its newest run: a retry of a nightly run is the same digest, not another one against the cap.
  const latest = [...new Map(runs.map(r => [r.paper_id, r])).values()]
  return latest.flatMap((r) => {
    const p = byId.get(r.paper_id)
    return p ? [{ runId: r.id, slug: p.slug, title: p.title, dir: (r.metrics as unknown as { nightly: NightlyMeta }).nightly.dir, url: `${siteUrl}/${p.slug}` }] : []
  })
}

/**
 * The rolling 7 day budget. Expected cost of one digest: the mean cost of the last EXPECTED_DIGEST_SAMPLE complete
 * careful first runs (re-runs reuse stages and cost next to nothing, so they are left out), or the fallback. Spent:
 * the cost of every nightly run started in the window, where a run still in flight counts at the expected cost
 * until it has cost more. `blocked`: one more digest would not fit.
 */
export async function nightlyBudget(weeklyBudgetUsd: number, now: Date): Promise<NightlyBudget> {
  const supa = useSupabase()
  const sample = must(await supa.from('runs').select('cost_usd, finished_at').eq('status', 'complete').eq('profile', 'careful').is('parent_run_id', null)
    .order('finished_at', { ascending: false }).limit(EXPECTED_DIGEST_SAMPLE)).map(r => Number(r.cost_usd))
  const expected = sample.length ? sample.reduce((s, c) => s + c, 0) / sample.length : EXPECTED_DIGEST_USD_FALLBACK
  const cutoff = new Date(now.getTime() - NIGHTLY_WEEK_MS).toISOString()
  const spent = must(await supa.from('runs').select('id, status, cost_usd, metrics, started_at').gte('started_at', cutoff))
    .filter(r => !!(r.metrics as { nightly?: NightlyMeta } | null)?.nightly)
    .reduce((s, r) => s + (ACTIVE.includes(r.status) ? Math.max(Number(r.cost_usd), expected) : Number(r.cost_usd)), 0)
  return {
    weeklyBudgetUsd,
    spentUsd: cents(spent),
    expectedPerDigestUsd: cents(expected),
    remainingUsd: cents(Math.max(0, weeklyBudgetUsd - spent)),
    blocked: spent + expected > weeklyBudgetUsd + 1e-9
  }
}

/** How many more digests fit in the budget right now. */
const affordable = (b: NightlyBudget) => (b.expectedPerDigestUsd > 0 ? Math.max(0, Math.floor((b.weeklyBudgetUsd - b.spentUsd) / b.expectedPerDigestUsd + 1e-9)) : Number.POSITIVE_INFINITY)

/** PostgREST puts an `in` list in the URL; manuscript dirs are long, so they go in chunks. */
const IN_CHUNK = 40

/** Title, abstract and family for each dir, from the tables plus (dry run) the rows a sync would have written. */
async function loadInputs(dirs: string[], preview?: { manuscripts: ManuscriptRow[], families: FamilyRow[] }): Promise<Map<string, ScoreInput>> {
  const supa = useSupabase()
  const manuscripts: ManuscriptRow[] = [...(preview?.manuscripts ?? [])]
  for (let i = 0; i < dirs.length; i += IN_CHUNK) {
    manuscripts.push(...must(await supa.from('manuscripts').select('*').in('dir', dirs.slice(i, i + IN_CHUNK))).map(manuscriptRow))
  }
  const numbers = [...new Set(manuscripts.map(m => m.familyNumber))]
  const families = new Map((preview?.families ?? []).map(f => [f.number, f]))
  for (let i = 0; i < numbers.length; i += 200) {
    for (const f of must(await supa.from('families').select('*').in('number', numbers.slice(i, i + 200))).map(familyRow)) {
      families.set(f.number, f)
    }
  }
  const flagship = new Set(FLAGSHIP.map(f => f.number))
  const wanted = new Set(dirs)
  const out = new Map<string, ScoreInput>()
  for (const m of manuscripts) {
    const f = families.get(m.familyNumber)
    if (f && wanted.has(m.dir)) {
      out.set(m.dir, {
        dir: m.dir,
        title: m.title,
        abstract: m.abstract,
        publishedOn: m.publishedOn,
        hasLean: m.hasLean,
        family: { number: f.number, title: f.title, description: f.description, discipline: f.discipline, memberCount: f.memberCount, flagship: flagship.has(f.number) }
      })
    }
  }
  return out
}

const rankable = (input: ScoreInput, s: { score: number, reason: string }) => ({
  dir: input.dir, familyNumber: input.family.number, score: s.score, reason: s.reason, flagship: input.family.flagship, hasLean: input.hasLean, publishedOn: input.publishedOn
})

export async function runNightly(opts: NightlyOptions, deps: NightlyDeps): Promise<NightlyResponse> {
  const now = deps.now ?? (() => new Date())
  const report = await syncCatalog({ dryRun: opts.dryRun, fetchImpl: deps.fetchImpl })
  // A dir that got a paper since it was queued (by hand, or on an earlier night) leaves pending.
  let queue: NightlyQueue = enqueueNew(opts.dryRun ? report.preview!.queue : await loadQueue(), { newDirs: [], paperDirs: await paperDirs(), now: now().toISOString() })
  // What this call decides; applied to a fresh read of the queue at the end, not to the snapshot above.
  let settled: { started: string[], dropped: { dir: string, score: number, reason: string }[], scored: { dir: string, score: number, reason: string }[] } = { started: [], dropped: [], scored: [] }
  // Applies what has been decided so far and forgets it, so it can run twice: once before any digest starts (scores
  // and drops are safe before money is spent) and once after (the started dirs leave pending).
  const persist = async () => {
    const decided = { ...settled, now: now().toISOString() }
    if (opts.dryRun) {
      queue = settleQueue(queue, decided)
    } else {
      // Re-read before writing: the scoring call takes a while, and a sync that enqueued meanwhile must not be overwritten.
      const fresh = enqueueNew(await loadQueue(), { newDirs: [], paperDirs: await paperDirs(), now: now().toISOString() })
      const next = settleQueue(fresh, decided)
      await saveQueue(next)
      queue = next
    }
    settled = { started: [], dropped: [], scored: [] }
  }

  // The cap is per night, not per call: a retry after a timeout finds the first call's runs here and starts no more.
  const already = await recentNightly(now(), deps.siteUrl)
  const allowance = Math.max(0, opts.maxPapers - already.length)
  const started: NightlyStarted[] = opts.dryRun ? [] : [...already]
  let candidates: NightlyCandidate[] = []

  if (queue.pending.length) {
    const inputs = await loadInputs(queue.pending.map(p => p.dir), report.preview)
    // A queued dir the catalog no longer has a row for can never be scored or digested: drop it.
    settled.dropped.push(...queue.pending.filter(p => !inputs.has(p.dir)).map(p => ({ dir: p.dir, score: 0, reason: GONE_REASON })))
    const live = queue.pending.filter(p => inputs.has(p.dir))
    const scores = new Map(live.filter(isScored).map(p => [p.dir, { score: p.score, reason: p.reason }]))

    // Each entry is scored once and keeps its score. A call with no starts left tonight (the caller's retry, or
    // maxPapers 0) makes no model call; the weekly budget does not stop scoring.
    const unscored = live.filter(p => !isScored(p)).sort((a, b) => a.firstSeenAt.localeCompare(b.firstSeenAt)).slice(0, SCORE_MAX)
    if (unscored.length && allowance > 0) {
      for (const s of (await scoreCandidates(unscored.map(p => inputs.get(p.dir)!))).scores) {
        scores.set(s.dir, s)
        settled.scored.push(s)
      }
    }

    const fits = affordable(await nightlyBudget(opts.weeklyBudgetUsd, now()))
    const chosen = selectCandidates([...scores].map(([dir, s]) => rankable(inputs.get(dir)!, s)), { minScore: opts.minScore, maxPapers: Math.min(allowance, fits) })
    settled.dropped.push(...chosen.filter(c => c.decision === 'dropped').map(c => ({ dir: c.dir, score: c.score, reason: c.reason })))
    candidates = chosen.map(c => ({ dir: c.dir, familyNumber: c.familyNumber, title: inputs.get(c.dir)!.title, score: c.score, reason: c.reason, decision: c.decision }))

    if (opts.dryRun) {
      settled.started = chosen.filter(c => c.decision === 'started').map(c => c.dir)
    } else if (chosen.some(c => c.decision === 'started') && runnerMode() === 'inngest' && !process.env.INNGEST_EVENT_KEY) {
      // Scores and drops are kept; nothing can start.
      await persist()
      throw new NightlyUnavailableError('INNGEST_EVENT_KEY is not set, so a digest cannot start; the queue was scored and nothing was started')
    } else {
      // Before the first paid start: a queue that cannot be saved fails the call here, with nothing started.
      await persist()
      let stopped: string | null = null
      for (const candidate of candidates.filter(c => c.decision === 'started')) {
        if (stopped) {
          candidate.decision = 'deferred'
          continue
        }
        try {
          // Checked again right before each start: a concurrent call (the caller's retry) may have started some since,
          // and each start this call made now counts against the week.
          if ((await recentNightly(now(), deps.siteUrl)).length >= opts.maxPapers || (await nightlyBudget(opts.weeklyBudgetUsd, now())).blocked || (await paperDirs()).has(candidate.dir)) {
            candidate.decision = 'deferred'
            continue
          }
          const run = await startNightlyDigest(inputs.get(candidate.dir)!, { score: candidate.score, reason: candidate.reason, budgetUsd: opts.budgetUsd })
          started.push({ runId: run.runId, slug: run.slug, title: candidate.title, dir: candidate.dir, url: `${deps.siteUrl}/${run.slug}` })
          settled.started.push(candidate.dir)
        } catch (err) {
          // One failed start ends the night's starts; what was not started stays pending and is tried again tomorrow.
          stopped = err instanceof Error ? err.message : String(err)
          candidate.decision = 'deferred'
          candidate.reason = `${candidate.reason} [start failed: ${stopped.slice(0, 200)}]`
          console.error(`[proofmap] nightly: could not start ${candidate.dir}: ${stopped}`)
        }
      }
    }
  }
  try {
    await persist()
  } catch (err) {
    if (!started.length || opts.dryRun) {
      throw err
    }
    // Digests are running and the caller must hear about them. The started dirs have papers now, so the next call's
    // prune removes them from pending even though this write failed.
    console.error(`[proofmap] nightly: digests started but the queue could not be saved: ${err instanceof Error ? err.message : String(err)}`)
    queue = settleQueue(queue, { ...settled, now: now().toISOString() })
  }
  return {
    catalog: { sha: report.sha, previousSha: report.previousSha, changed: report.sha !== report.previousSha, newManuscripts: report.newManuscripts.length },
    queue: { pending: queue.pending.length, dropped: queue.dropped.length },
    candidates: candidates.slice(0, CANDIDATES_MAX),
    started,
    dryRun: opts.dryRun,
    budget: await nightlyBudget(opts.weeklyBudgetUsd, now())
  }
}

export interface NightlyQueueEntry { dir: string, familyNumber: number | null, title: string, score: number | null, reason: string | null, firstSeenAt: string }
export interface NightlyQueueResponse { pending: NightlyQueueEntry[], dropped: QueueDropped[], budget: NightlyBudget }

/** The stored queue for the operator: scored entries in rank order, then the unscored ones oldest first; the last 50 drops; the budget. Read-only. */
export async function nightlyQueue(weeklyBudgetUsd = NIGHTLY_WEEKLY_BUDGET_USD, now = new Date()): Promise<NightlyQueueResponse> {
  const queue = (await loadQueue()) ?? { pending: [], dropped: [] }
  const inputs = queue.pending.length ? await loadInputs(queue.pending.map(p => p.dir)) : new Map<string, ScoreInput>()
  const entry = (p: NightlyQueue['pending'][number]): NightlyQueueEntry => {
    const input = inputs.get(p.dir)
    return { dir: p.dir, familyNumber: input?.family.number ?? null, title: input?.title ?? p.dir, score: isScored(p) ? p.score : null, reason: isScored(p) ? p.reason : null, firstSeenAt: p.firstSeenAt }
  }
  const key = (p: NightlyQueue['pending'][number] & { score: number }) => {
    const input = inputs.get(p.dir)
    return { dir: p.dir, familyNumber: input?.family.number ?? 0, score: p.score, flagship: input?.family.flagship ?? false, hasLean: input?.hasLean ?? false, publishedOn: input?.publishedOn ?? null }
  }
  const scored = queue.pending.filter(isScored).sort((a, b) => byRank(key(a), key(b)))
  const unscored = queue.pending.filter(p => !isScored(p)).sort((a, b) => a.firstSeenAt.localeCompare(b.firstSeenAt))
  return {
    pending: [...scored, ...unscored].map(entry),
    dropped: queue.dropped.slice(-Math.min(50, DROPPED_MAX)),
    budget: await nightlyBudget(weeklyBudgetUsd, now)
  }
}

/** startDigest with the nightly defaults and a slug from the title; a slug taken in the meantime gets the next suffix. */
async function startNightlyDigest(input: ScoreInput, o: { score: number, reason: string, budgetUsd: number }) {
  const supa = useSupabase()
  const taken = new Set((await selectAll((from, to) => supa.from('papers').select('slug').order('slug').range(from, to))).map(p => p.slug))
  for (let attempt = 0; ; attempt++) {
    const slug = uniqueSlug(slugFromTitle(input.title, input.dir), taken)
    try {
      return await startDigest({
        title: input.title.slice(0, 300),
        slug,
        sourceKind: 'github',
        ref: SOURCE_URL(input.dir),
        profile: 'careful',
        method: 'pipeline',
        budgetUsd: o.budgetUsd,
        nightly: { autoPublish: true, score: o.score, reason: o.reason, dir: input.dir }
      })
    } catch (err) {
      if (err instanceof SlugTakenError && attempt < 3) {
        taken.add(slug)
        continue
      }
      // The paper row exists with a run that never started (the runner could not be reached). Remove it, so the
      // manuscript stays pending instead of being stranded behind a paper nobody asked for. Only the row startDigest
      // just inserted, by its id; when the insert itself failed there is no id and nothing is deleted.
      const paperId = failedPaperId(err)
      if (paperId) {
        const { error } = await supa.from('papers').delete().eq('id', paperId)
        if (error) {
          console.warn(`[proofmap] nightly: could not remove paper ${paperId} (${slug}) after a failed start: ${error.message}`)
        }
      }
      throw err
    }
  }
}

export interface NightlyRunStatus {
  runId: string
  slug: string
  title: string
  status: string
  stage: string | null
  costUsd: number
  budgetUsd: number
  public: boolean
  url: string
  adminUrl: string
  score: number | null
  reason: string | null
  gates: NightlyGate[]
  error: string | null
}

/** Status of the given runs, in the order asked; unknown ids are left out. */
export async function nightlyRuns(ids: string[], siteUrl: string): Promise<NightlyRunStatus[]> {
  if (!ids.length) {
    return []
  }
  const supa = useSupabase()
  const runs = must(await supa.from('runs').select('id, paper_id, status, stage, cost_usd, budget_usd, metrics, error').in('id', ids))
  const papers = runs.length ? must(await supa.from('papers').select('id, slug, title, public').in('id', runs.map(r => r.paper_id))) : []
  const paperById = new Map(papers.map(p => [p.id, p]))
  const runById = new Map(runs.map(r => [r.id, r]))
  return ids.flatMap((id) => {
    const r = runById.get(id)
    const p = r && paperById.get(r.paper_id)
    if (!r || !p) {
      return []
    }
    const nightly = (r.metrics as { nightly?: NightlyMeta } | null)?.nightly
    return [{
      runId: r.id,
      slug: p.slug,
      title: p.title,
      status: r.status,
      stage: r.stage,
      costUsd: Number(r.cost_usd),
      budgetUsd: Number(r.budget_usd),
      public: p.public,
      url: `${siteUrl}/${p.slug}`,
      adminUrl: `${siteUrl}/admin/papers/${p.slug}/run`,
      score: nightly?.score ?? null,
      reason: nightly?.reason ?? null,
      gates: nightly?.gates ?? [],
      error: r.error
    }]
  })
}
