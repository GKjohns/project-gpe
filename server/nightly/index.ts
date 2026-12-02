// The nightly flow behind POST /api/admin/nightly and GET /api/admin/nightly/runs: sync the catalog, score the
// manuscripts that are new since the last sync, start a careful digest for the best few, and report. Runs it starts
// carry `metrics.nightly`; when one completes, ./gates.ts decides whether the paper goes public.
import { FLAGSHIP } from '#shared/flagship'
import type { NightlyOptions } from '#shared/schemas'
import type { NightlyGate, NightlyMeta } from '#shared/types'
import { enqueueNew, loadQueue, paperDirs, saveQueue, settleQueue } from '../catalog/queue'
import type { NightlyQueue } from '../catalog/queue'
import { syncCatalog } from '../catalog/sync'
import { runnerMode } from '../utils/dispatch'
import { familyRow, manuscriptRow } from '../utils/rows'
import type { FamilyRow, ManuscriptRow } from '../utils/rows'
import { SlugTakenError, failedPaperId, startDigest } from '../utils/startDigest'
import { must, selectAll, useSupabase } from '../utils/supabase'
import { SCORE_MAX, scoreCandidates } from './score'
import type { ScoreInput } from './score'
import { selectCandidates, slugFromTitle, uniqueSlug } from './select'
import type { Decision } from './select'

/** The nightly cap counts every nightly run started inside this window, so a retried call starts nothing twice. */
export const NIGHTLY_WINDOW_MS = 12 * 60 * 60 * 1000
export const GONE_REASON = 'no longer in the catalog'
const SOURCE_URL = (dir: string) => `https://github.com/openai/math/tree/main/preprints/${dir}/build`

export interface NightlyStarted { runId: string, slug: string, title: string, dir: string, url: string }
export interface NightlyCandidate { dir: string, familyNumber: number, title: string, score: number, reason: string, decision: Decision }
export interface NightlyResponse {
  catalog: { sha: string, previousSha: string | null, changed: boolean, newManuscripts: number }
  queue: { pending: number, dropped: number }
  candidates: NightlyCandidate[]
  started: NightlyStarted[]
  dryRun: boolean
}

/** Digests cannot start (production without INNGEST_EVENT_KEY): the route answers 503 before any spend. */
export class NightlyUnavailableError extends Error {}

export interface NightlyDeps {
  /** The public origin, no trailing slash (appUrl()). */
  siteUrl: string
  fetchImpl?: NonNullable<Parameters<typeof syncCatalog>[0]>['fetchImpl']
  now?: () => Date
}

/** Nightly runs started inside the window, oldest first, with their paper. */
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
  return runs.flatMap((r) => {
    const p = byId.get(r.paper_id)
    return p ? [{ runId: r.id, slug: p.slug, title: p.title, dir: (r.metrics as unknown as { nightly: NightlyMeta }).nightly.dir, url: `${siteUrl}/${p.slug}` }] : []
  })
}

/** Title, abstract and family for each dir, from the tables plus (dry run) the rows a sync would have written. */
async function loadInputs(dirs: string[], preview?: { manuscripts: ManuscriptRow[], families: FamilyRow[] }): Promise<Map<string, ScoreInput>> {
  const supa = useSupabase()
  const manuscripts = [...must(await supa.from('manuscripts').select('*').in('dir', dirs)).map(manuscriptRow), ...(preview?.manuscripts ?? [])]
  const numbers = [...new Set(manuscripts.map(m => m.familyNumber))]
  const families = new Map([...(preview?.families ?? []), ...must(await supa.from('families').select('*').in('number', numbers)).map(familyRow)].map(f => [f.number, f]))
  const flagship = new Set(FLAGSHIP.map(f => f.number))
  const out = new Map<string, ScoreInput>()
  for (const m of manuscripts) {
    const f = families.get(m.familyNumber)
    if (f && dirs.includes(m.dir)) {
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

export async function runNightly(opts: NightlyOptions, deps: NightlyDeps): Promise<NightlyResponse> {
  const now = deps.now ?? (() => new Date())
  const report = await syncCatalog({ dryRun: opts.dryRun, fetchImpl: deps.fetchImpl })
  // A dir that got a paper since it was queued (by hand, or on an earlier night) leaves pending.
  let queue: NightlyQueue = enqueueNew(opts.dryRun ? report.preview!.queue : await loadQueue(), { newDirs: [], paperDirs: await paperDirs(), now: now().toISOString() })
  // What this call decides; applied to a fresh read of the queue at the end, not to the snapshot above.
  const settled: { started: string[], dropped: { dir: string, score: number, reason: string }[] } = { started: [], dropped: [] }

  // The cap is per night, not per call: a retry after a timeout finds the first call's runs here and starts no more.
  const already = await recentNightly(now(), deps.siteUrl)
  const allowance = Math.max(0, opts.maxPapers - already.length)
  const candidates: NightlyCandidate[] = []
  const started: NightlyStarted[] = opts.dryRun ? [] : [...already]

  if (queue.pending.length && allowance > 0) {
    if (!opts.dryRun && runnerMode() === 'inngest' && !process.env.INNGEST_EVENT_KEY) {
      throw new NightlyUnavailableError('INNGEST_EVENT_KEY is not set, so a digest cannot start; nothing was scored or started')
    }
    const batch = [...queue.pending].sort((a, b) => a.firstSeenAt.localeCompare(b.firstSeenAt)).slice(0, SCORE_MAX)
    const inputs = await loadInputs(batch.map(p => p.dir), report.preview)
    const seenAt = new Map(batch.map(p => [p.dir, p.firstSeenAt]))
    // A queued dir the catalog no longer has a row for can never be scored: drop it, so it cannot hold a batch slot forever.
    settled.dropped.push(...batch.filter(p => !inputs.has(p.dir)).map(p => ({ dir: p.dir, score: 0, reason: GONE_REASON })))
    const { scores } = await scoreCandidates(batch.flatMap(p => inputs.get(p.dir) ?? []))
    const chosen = selectCandidates(scores.map(s => ({ ...s, familyNumber: inputs.get(s.dir)!.family.number, firstSeenAt: seenAt.get(s.dir)! })), { minScore: opts.minScore, maxPapers: allowance })

    const startedDirs: string[] = []
    let stopped: string | null = null
    for (const c of chosen) {
      const input = inputs.get(c.dir)!
      const candidate: NightlyCandidate = { dir: c.dir, familyNumber: c.familyNumber, title: input.title, score: c.score, reason: c.reason, decision: c.decision }
      candidates.push(candidate)
      if (c.decision !== 'started' || opts.dryRun) {
        continue
      }
      if (stopped) {
        candidate.decision = 'deferred'
        continue
      }
      try {
        // Checked again right before each start: a concurrent call (the caller's retry) may have started some since.
        if ((await recentNightly(now(), deps.siteUrl)).length >= opts.maxPapers || (await paperDirs()).has(c.dir)) {
          candidate.decision = 'deferred'
          continue
        }
        const run = await startNightlyDigest(input, { score: c.score, reason: c.reason, budgetUsd: opts.budgetUsd })
        started.push({ runId: run.runId, slug: run.slug, title: input.title, dir: c.dir, url: `${deps.siteUrl}/${run.slug}` })
        startedDirs.push(c.dir)
      } catch (err) {
        // One failed start ends the night's starts; what was not started stays pending and is tried again tomorrow.
        stopped = err instanceof Error ? err.message : String(err)
        candidate.decision = 'deferred'
        candidate.reason = `${c.reason} [start failed: ${stopped.slice(0, 200)}]`
        console.error(`[proofmap] nightly: could not start ${c.dir}: ${stopped}`)
      }
    }
    settled.started = opts.dryRun ? chosen.filter(c => c.decision === 'started').map(c => c.dir) : startedDirs
    settled.dropped.push(...chosen.filter(c => c.decision === 'dropped').map(c => ({ dir: c.dir, score: c.score, reason: c.reason })))
  }
  if (opts.dryRun) {
    queue = settleQueue(queue, { ...settled, now: now().toISOString() })
  } else {
    // Re-read before writing: the scoring call takes a while, and a sync that enqueued meanwhile must not be overwritten.
    const fresh = enqueueNew(await loadQueue(), { newDirs: [], paperDirs: await paperDirs(), now: now().toISOString() })
    queue = settleQueue(fresh, { ...settled, now: now().toISOString() })
    await saveQueue(queue)
  }
  return {
    catalog: { sha: report.sha, previousSha: report.previousSha, changed: report.sha !== report.previousSha, newManuscripts: report.newManuscripts.length },
    queue: { pending: queue.pending.length, dropped: queue.dropped.length },
    candidates,
    started,
    dryRun: opts.dryRun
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
