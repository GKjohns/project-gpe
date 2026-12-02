// The nightly queue: manuscripts a catalog sync saw for the first time, waiting to be scored and digested
// (server/nightly/). It is one catalog_meta row, so there is no schema for it. Pure rules first, then the read and write.
import type { Json } from '#supabase/database'
import { must, selectAll, useSupabase } from '../utils/supabase'

export const NIGHTLY_QUEUE_KEY = 'nightly-queue'
/** Only the most recent drops are kept; the list is a record for the operator, not a blocklist. */
export const DROPPED_MAX = 200

export interface QueuePending { dir: string, firstSeenAt: string }
export interface QueueDropped { dir: string, score: number, reason: string, at: string }
export interface NightlyQueue { pending: QueuePending[], dropped: QueueDropped[] }

/**
 * The queue after a sync that inserted `newDirs` (manuscript dirs that were not in the table before it).
 *  - No queue yet (`queue` null): it starts empty. The manuscripts already in the table are never enqueued; only the
 *    dirs this sync inserted are, and not even those when the table was empty before it (`bootstrap`: a first sync
 *    into an empty catalog would otherwise queue all of openai/math).
 *  - A dir already pending, already dropped, or already digested (`paperDirs`) is not added.
 *  - Pending dirs that have a paper by now are removed.
 */
export function enqueueNew(queue: NightlyQueue | null, input: { newDirs: string[], paperDirs: Iterable<string>, now: string, bootstrap?: boolean }): NightlyQueue {
  const papers = new Set(input.paperDirs)
  const pending = (queue?.pending ?? []).filter(p => !papers.has(p.dir))
  const dropped = (queue?.dropped ?? []).slice(-DROPPED_MAX)
  const known = new Set([...pending.map(p => p.dir), ...dropped.map(d => d.dir)])
  if (!input.bootstrap) {
    for (const dir of input.newDirs) {
      if (!known.has(dir) && !papers.has(dir)) {
        known.add(dir)
        pending.push({ dir, firstSeenAt: input.now })
      }
    }
  }
  return { pending, dropped }
}

/** The queue after a night's decisions: started and dropped dirs leave pending; drops are appended (last DROPPED_MAX kept). */
export function settleQueue(queue: NightlyQueue, input: { started: string[], dropped: { dir: string, score: number, reason: string }[], now: string }): NightlyQueue {
  const gone = new Set([...input.started, ...input.dropped.map(d => d.dir)])
  return {
    pending: queue.pending.filter(p => !gone.has(p.dir)),
    dropped: [...queue.dropped, ...input.dropped.map(d => ({ dir: d.dir, score: d.score, reason: d.reason, at: input.now }))].slice(-DROPPED_MAX)
  }
}

function parseQueue(value: unknown): NightlyQueue {
  const v = (value ?? {}) as Partial<NightlyQueue>
  return { pending: Array.isArray(v.pending) ? v.pending : [], dropped: Array.isArray(v.dropped) ? v.dropped : [] }
}

/** The stored queue, or null when the key has never been written. */
export async function loadQueue(): Promise<NightlyQueue | null> {
  const row = must(await useSupabase().from('catalog_meta').select('value').eq('key', NIGHTLY_QUEUE_KEY).maybeSingle())
  return row ? parseQueue(row.value) : null
}

export async function saveQueue(queue: NightlyQueue) {
  must(await useSupabase().from('catalog_meta').upsert({ key: NIGHTLY_QUEUE_KEY, value: queue as unknown as Json }, { onConflict: 'key' }))
}

/** Every manuscript dir that already has a paper (any paper, public or not). */
export async function paperDirs(): Promise<Set<string>> {
  const supa = useSupabase()
  const rows = await selectAll((from, to) => supa.from('papers').select('id, manuscript_dir').not('manuscript_dir', 'is', null).order('id').range(from, to))
  return new Set(rows.map(r => r.manuscript_dir!).filter(Boolean))
}
