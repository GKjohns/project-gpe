// Auto-publish for runs the nightly flow started: when such a run finishes, every gate below must pass before the
// paper goes public. Called from finishRun (server/pipeline/runner.ts), which both runners share. Never unpublishes.
import type { Json } from '#supabase/database'
import type { NightlyGate, PaperDigest, RunStatus } from '#shared/types'
import { getPaper } from '../pipeline/papers'
import { appendEvent, getRun } from '../utils/runs'
import { must, useSupabase } from '../utils/supabase'

export const MIN_NODES = 5

export interface GateInput {
  run: { id: string, status: RunStatus, costUsd: number, budgetUsd: number }
  digest: PaperDigest | null
  /** review_items of the run with no decision yet. */
  openReviewItems: number
  /** How many items the run decided itself (metrics.nightly.autoReviewed.count); only changes the detail text. */
  autoReviewed?: number
}

/** Every gate, in a fixed order, each with a one-line detail. Pure: the caller reads the rows. */
export function evaluateGates({ run, digest, openReviewItems, autoReviewed = 0 }: GateInput): NightlyGate[] {
  const nodes = digest?.nodes ?? []
  const ids = new Set(nodes.map(n => n.id))
  const roots = digest?.root_ids ?? []
  const missingRoots = roots.filter(id => !ids.has(id))
  const dangling = [...new Set(nodes.flatMap(n => [...n.deps_paper, ...n.deps_inferred, ...(n.parent_id ? [n.parent_id] : [])]).filter(id => !ids.has(id)))]
  const headline = digest?.summary?.headline?.trim() ?? ''
  const render = digest?.render
  const some = (list: string[]) => `${list.slice(0, 5).join(', ')}${list.length > 5 ? ', …' : ''}`
  return [
    { name: 'run_complete', pass: run.status === 'complete', detail: `status ${run.status}` },
    { name: 'within_budget', pass: run.costUsd <= run.budgetUsd, detail: `$${run.costUsd.toFixed(2)} of $${run.budgetUsd.toFixed(2)}` },
    { name: 'digest_from_run', pass: !!digest && digest.run_id === run.id, detail: !digest ? 'the paper has no digest' : digest.run_id === run.id ? 'written by this run' : `written by run ${digest.run_id}` },
    { name: 'nodes', pass: nodes.length >= MIN_NODES, detail: `${nodes.length} nodes (minimum ${MIN_NODES})` },
    {
      name: 'roots',
      pass: roots.length > 0 && !missingRoots.length,
      detail: !roots.length ? 'no root' : missingRoots.length ? `roots with no node: ${some(missingRoots)}` : `${roots.length} root${roots.length === 1 ? '' : 's'}`
    },
    { name: 'dependencies', pass: !dangling.length, detail: dangling.length ? `${dangling.length} ids with no node: ${some(dangling)}` : 'every dependency resolves' },
    { name: 'headline', pass: headline.length > 0, detail: headline ? 'summary headline present' : 'no summary headline' },
    {
      name: 'render',
      pass: render?.status === 'compiled' && !!render.pdf_url && render.synctex,
      detail: !render ? 'not rendered' : `render ${render.status}${render.status === 'compiled' ? `, synctex ${render.synctex ? 'yes' : 'no'}` : ''}`
    },
    // Every item needs a decision, a person's or the run's own (critique's autoDecide).
    {
      name: 'review',
      pass: openReviewItems === 0,
      detail: openReviewItems
        ? `${openReviewItems} open review item${openReviewItems === 1 ? '' : 's'}`
        : autoReviewed ? `${autoReviewed} item${autoReviewed === 1 ? '' : 's'} auto-decided` : 'no open review items'
    }
  ]
}

/**
 * For a run flagged `metrics.nightly.autoPublish` that has not been evaluated yet: runs the gates, sets
 * papers.public when all pass, and records `gates` and `published` on the run. Anything else is a no-op, so a
 * repeated call (an Inngest step retry) does nothing. Returns whether it published.
 */
export async function autoPublish(runId: string): Promise<boolean> {
  const run = await getRun(runId)
  const nightly = run?.metrics?.nightly
  if (!run || !nightly?.autoPublish || nightly.published !== undefined) {
    return false
  }
  const supa = useSupabase()
  const paper = await getPaper(run.paperId)
  const open = must(await supa.from('review_items').select('id').eq('run_id', runId).is('decision', null))
  const gates = evaluateGates({ run, digest: paper?.digest ?? null, openReviewItems: open.length, autoReviewed: nightly.autoReviewed?.count })
  const published = !!paper && gates.every(g => g.pass)
  if (published) {
    must(await supa.from('papers').update({ public: true }).eq('id', run.paperId))
  }
  // Nothing else writes runs.metrics after finalize, so read-then-write is safe here.
  must(await supa.from('runs').update({ metrics: { ...run.metrics, nightly: { ...nightly, gates, published } } as unknown as Json }).eq('id', runId))
  const failed = gates.filter(g => !g.pass)
  await appendEvent(runId, 'run', published ? 'info' : 'warn',
    published
      ? `nightly · every gate passed; ${paper!.slug} is public`
      : `nightly · not published: ${failed.map(g => `${g.name} (${g.detail})`).join('; ') || 'the paper row is gone'}`,
    { gates, published })
  return published
}
