import type { InjectionKey } from 'vue'
import type { Step } from '#shared/strategy'

/** What the diagram, the one-column list and the inspector share under StrategyView. */
export interface StrategyViewContext {
  steps: ComputedRef<Map<string, Step>>
  selected: ComputedRef<string | undefined>
  open: ComputedRef<string | undefined>
  /** Ids to emphasize; null when nothing is selected or traced. */
  lit: ComputedRef<Set<string> | null>
  /** Moves where support tracing stopped because the reader marked them understood. */
  stoppedAt: ComputedRef<Set<string>>
  understood: ComputedRef<Set<string>>
  /** Moves whose own result the digest classifies as novel; empty unless highlighting is on. */
  novel: ComputedRef<Set<string>>
  /** 1-based stop numbers of the active quantity trace. */
  stops: ComputedRef<Map<string, number[]>>
  select: (id: string, e?: Event) => void
  toggleOpen: (id: string) => void
  /** The selected arrow's hypothesis table. */
  compare: ComputedRef<boolean>
  toggleCompare: () => void
}

const KEY: InjectionKey<StrategyViewContext> = Symbol('strategy-view')
export const provideStrategyView = (ctx: StrategyViewContext) => provide(KEY, ctx)
export function useStrategyView() {
  const ctx = inject(KEY, null)
  if (!ctx) {
    throw new Error('useStrategyView() needs a StrategyView ancestor')
  }
  return ctx
}

/** The last strategy state per paper, so the Strategy tab returns to it from the reader. */
export const useLastStrategy = (slug: string) => useState<Record<string, string> | null>(`strategy-last:${slug}`, () => null)
