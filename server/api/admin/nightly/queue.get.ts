// GET /api/admin/nightly/queue: the nightly queue as it stands (scored entries in rank order, then the unscored
// ones), the last 50 drops and the weekly budget. Read-only and operator-only (every /api/admin read is).
// `?weeklyBudgetUsd=` shows the budget against another ceiling.
import { NIGHTLY_WEEKLY_BUDGET_USD } from '#shared/schemas'
import { nightlyQueue } from '../../../nightly'

export default defineEventHandler(async (event) => {
  const asked = Number(getQuery(event).weeklyBudgetUsd)
  return nightlyQueue(Number.isFinite(asked) && asked >= 0 && asked <= 100 ? asked : NIGHTLY_WEEKLY_BUDGET_USD)
})
