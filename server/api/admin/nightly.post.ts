// POST /api/admin/nightly: the once-a-night call: sync the catalog, score what is new, start up to `maxPapers`
// careful digests (server/nightly/). Operator-only via the /api write guard; a scheduler sends
// `Authorization: Bearer <OPERATOR_TOKEN>`. Safe to repeat: the cap counts nightly runs of the last 12 hours.
import { nightlyBodySchema } from '#shared/schemas'
import { CatalogInvalidError } from '../../catalog/sync'
import { NightlyUnavailableError, runNightly } from '../../nightly'
import { invalidateCatalog } from '../../utils/agentApi'
import { appUrl } from '../../utils/appUrl'

export default defineEventHandler(async (event) => {
  const parsed = nightlyBodySchema.safeParse((await readBody(event).catch(() => null)) ?? {})
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: parsed.error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('; ') })
  }
  try {
    const result = await runNightly(parsed.data, { siteUrl: appUrl() })
    if (!parsed.data.dryRun) {
      invalidateCatalog()
    }
    return result
  } catch (err) {
    if (err instanceof CatalogInvalidError) {
      throw createError({ statusCode: 422, statusMessage: 'openai/math index failed validation', data: { problems: err.problems } })
    }
    if (err instanceof NightlyUnavailableError) {
      throw createError({ statusCode: 503, statusMessage: err.message })
    }
    throw err
  }
})
