// Loading a paper's digest and figure images, shared by the chat route and the MCP endpoint.
import type { PaperDigest } from '#shared/types'
import { loadStrategy } from '#shared/strategies'
import { toyDigest } from '../fixtures/toy-digest'
import { blobStore } from './blobs'
import type { FigureImageLoader } from './chatTools'
import { must, useSupabase } from './supabase'

/**
 * Puts the theorem the strategy ends in first in `root_ids`, which readers and the chat take as the main result. The
 * pipeline orders roots by what nothing else uses, so a main theorem with corollaries can lose its place to one of them.
 */
export async function withMainResult(digest: PaperDigest | null, manuscriptDir: string | null | undefined): Promise<PaperDigest | null> {
  const main = digest && (await loadStrategy(manuscriptDir))?.moves.find(m => m.kind === 'conclusion')?.statementNodeId
  return main && digest.root_ids[0] !== main && digest.nodes.some(n => n.id === main)
    ? { ...digest, root_ids: [main, ...digest.root_ids.filter(id => id !== main)] }
    : digest
}

export async function loadDigest(slug: string): Promise<PaperDigest | null> {
  const row = must(await useSupabase().from('papers').select('digest, manuscript_dir').eq('slug', slug).maybeSingle())
  if (row) {
    return withMainResult((row.digest as unknown as PaperDigest | null) ?? null, row.manuscript_dir)
  }
  // Same fallback as GET /api/papers/toy.
  return import.meta.dev && slug === 'toy' ? toyDigest : null
}

/** Figure PNGs live in the blob table (`/api/blobs/<sha>`); anything else, or anything large, stays text-only. */
const FIGURE_IMAGE_BYTES = 3_000_000
export const loadFigureImage: FigureImageLoader = async (figure) => {
  const sha = /^\/api\/blobs\/([0-9a-f]{64})$/.exec(figure.image_url ?? '')?.[1]
  const blob = sha ? await blobStore.get(sha) : null
  return blob && blob.contentType.startsWith('image/') && blob.data.byteLength <= FIGURE_IMAGE_BYTES
    ? { data: blob.data, mediaType: blob.contentType }
    : null
}
