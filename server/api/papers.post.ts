import { createPaperSchema } from '#shared/schemas'
import { SourceError, sourceRef, summarize } from '../pipeline/sources'
import type { SourceFile } from '../pipeline/sources'
import { filesFromUpload } from '../pipeline/sources/upload'
import { SlugTakenError, startDigest } from '../utils/startDigest'

/**
 * JSON `{ title, slug, source, profile, method, budgetUsd }`, or multipart for uploads:
 * a `payload` field with that JSON plus the files.
 */
export default defineEventHandler(async (event) => {
  let raw: unknown
  let uploaded: SourceFile[] | null = null
  try {
    if ((getHeader(event, 'content-type') ?? '').startsWith('multipart/form-data')) {
      const parts = await readMultipartFormData(event) ?? []
      const payload = parts.find(p => p.name === 'payload' && !p.filename)
      raw = payload ? JSON.parse(payload.data.toString('utf8')) : {}
      if ((raw as { source?: { kind?: string } }).source?.kind === 'upload') {
        uploaded = filesFromUpload(parts.filter(p => p.filename))
        summarize(uploaded) // throws if no main file can be picked
      }
    } else {
      raw = await readBody(event)
    }
  } catch (err) {
    if (err instanceof SourceError) {
      throw createError({ statusCode: err.statusCode, statusMessage: err.message })
    }
    throw createError({ statusCode: 400, statusMessage: 'Could not read the request body' })
  }

  const parsed = createPaperSchema.safeParse(raw)
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: parsed.error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('; ') })
  }
  const body = parsed.data
  if (body.source.kind === 'upload' && !uploaded) {
    throw createError({ statusCode: 400, statusMessage: 'Upload sources must be sent as multipart/form-data with the files' })
  }

  let ref: string
  try {
    ref = body.source.kind === 'upload' ? uploaded!.map(f => f.path).join(', ').slice(0, 500) : sourceRef(body.source)
  } catch (err) {
    throw createError({ statusCode: 400, statusMessage: err instanceof Error ? err.message : 'Bad source' })
  }

  // The insert, the queued run and its start are shared with the nightly flow (server/utils/startDigest.ts).
  try {
    const started = await startDigest({
      title: body.title,
      slug: body.slug,
      sourceKind: body.source.kind,
      ref,
      uploaded,
      profile: body.profile,
      method: body.method,
      budgetUsd: body.budgetUsd
    })
    setResponseStatus(event, 201)
    return started
  } catch (err) {
    if (err instanceof SlugTakenError) {
      throw createError({ statusCode: 409, statusMessage: err.message })
    }
    throw err
  }
})
