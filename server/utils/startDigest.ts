// Creating a paper and starting its first run: the one path behind POST /api/papers and the nightly flow
// (server/nightly/). The paper starts private; the run goes to Inngest or the LocalRunner (./dispatch.ts).
import type { CreatePaperBody } from '#shared/schemas'
import type { NightlyMeta } from '#shared/types'
import { manuscriptDirFor } from '../catalog/sync'
import type { SourceFile } from '../pipeline/sources'
import { startRun } from './dispatch'
import { appendEvent, createRun } from './runs'
import { storeSources } from './sourceStore'
import { must, useSupabase } from './supabase'

export class SlugTakenError extends Error {
  constructor(readonly slug: string) {
    super(`The slug "${slug}" is taken`)
    this.name = 'SlugTakenError'
  }
}

export interface StartDigestInput extends Omit<CreatePaperBody, 'source'> {
  sourceKind: CreatePaperBody['source']['kind']
  /** sourceRef(source), or the uploaded paths. */
  ref: string
  uploaded?: SourceFile[] | null
  /** Marks the run as started by the nightly flow (runs.metrics.nightly). */
  nightly?: NightlyMeta
}

/**
 * Inserts the private paper row and its queued run, then starts the run. A taken slug throws SlugTakenError before
 * anything else is written; a runner that cannot be reached throws after the run is marked failed (startRun). An
 * error thrown after the insert carries the new row's id (failedPaperId).
 */
export async function startDigest(input: StartDigestInput): Promise<{ paperId: string, runId: string, slug: string }> {
  const supa = useSupabase()
  // papers.slug is unique: a taken slug is a 23505 on insert (one statement, no check-then-insert race).
  let paperId: string
  try {
    paperId = must(await supa.from('papers').insert({
      slug: input.slug,
      title: input.title,
      source_kind: input.sourceKind,
      source_ref: input.ref,
      manuscript_dir: input.sourceKind === 'upload' ? null : await manuscriptDirFor(input.ref)
    }).select('id').single()).id
  } catch (err) {
    if ((err as { code?: string }).code === '23505') {
      throw new SlugTakenError(input.slug)
    }
    throw err
  }
  try {
    return await createAndStart(input, paperId)
  } catch (err) {
    // The caller may want to undo the insert (the nightly flow does): tell it which row this call created.
    if (err && typeof err === 'object') {
      (err as { paperId?: string }).paperId = paperId
    }
    throw err
  }
}

/** The id of the paper a failed startDigest had already inserted, or null when the insert itself failed. */
export function failedPaperId(err: unknown): string | null {
  const id = (err as { paperId?: unknown } | null)?.paperId
  return typeof id === 'string' ? id : null
}

async function createAndStart(input: StartDigestInput, paperId: string) {
  const supa = useSupabase()
  if (input.uploaded) {
    await storeSources(paperId, input.uploaded)
  }

  const runId = await createRun({
    paperId,
    profile: input.profile,
    method: input.method,
    budgetUsd: input.budgetUsd,
    ...(input.nightly ? { metrics: { nightly: input.nightly } } : {})
  })
  must(await supa.from('papers').update({ latest_run_id: runId, updated_at: new Date().toISOString() }).eq('id', paperId))
  await appendEvent(runId, 'run', 'info', `queued · ${input.sourceKind} ${input.ref} · ${input.profile} · ${input.method} · budget $${input.budgetUsd}${input.nightly ? ` · nightly, score ${input.nightly.score}` : ''}`)

  // Inngest when INNGEST_EVENT_KEY is set or outside dev, else LocalRunner in-process (not awaited).
  await startRun(runId, paperId)
  return { paperId, runId, slug: input.slug }
}
