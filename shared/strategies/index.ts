import type { Strategy } from '../strategy'

/**
 * Papers with a Strategy view, by openai/math manuscript directory (families hold several manuscripts, and slugs can
 * change). Adding a paper is one data file and one line here; each loads only when its view opens.
 */
const STRATEGIES: Record<string, () => Promise<Strategy>> = {
  'A-power-saving-for-planar-unit-distances-September-23-2026': () => import('./unit-distance').then(m => m.unitDistance)
}

export const hasStrategy = (manuscriptId: string | null | undefined) => !!manuscriptId && Object.hasOwn(STRATEGIES, manuscriptId)

export async function loadStrategy(manuscriptId: string | null | undefined): Promise<Strategy | null> {
  return hasStrategy(manuscriptId) ? STRATEGIES[manuscriptId!]!() : null
}
