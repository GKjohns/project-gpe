// GET /api/admin/nightly/runs?ids=<run id>,<run id>: where the runs a nightly call started stand: status, spend,
// whether the paper went public and each gate's outcome. Operator-only (every /api/admin read is). At most 10 ids;
// unknown ids are left out.
import { nightlyRuns } from '../../../nightly'
import { appUrl } from '../../../utils/appUrl'

const MAX_IDS = 10
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export default defineEventHandler(async (event) => {
  const raw = getQuery(event).ids
  const ids = [...new Set(String(Array.isArray(raw) ? raw.join(',') : raw ?? '').split(',').map(s => s.trim()).filter(Boolean))]
  if (ids.length > MAX_IDS) {
    throw createError({ statusCode: 400, statusMessage: `At most ${MAX_IDS} run ids` })
  }
  // An id that is not a uuid cannot name a run (and would be a Postgres cast error): treated as unknown.
  return { runs: await nightlyRuns(ids.filter(id => UUID.test(id)), appUrl()) }
})
