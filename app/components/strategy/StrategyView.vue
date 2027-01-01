<script setup lang="ts">
// The Strategy view: one authored argument, a click on any step or arrow explains it, and a step on each branch
// opens into finer ones. Selection, the open group and the reader tools live in the URL.
import { breakpointsTailwind, useBreakpoints, useEventListener } from '@vueuse/core'
import type { DropdownMenuItem } from '@nuxt/ui'
import type { Strategy, StrategyState } from '#shared/strategy'
import { indexSteps, neighborhood, parseState, stateQuery, traceSupport } from '#shared/strategy'

const props = defineProps<{
  strategy: Strategy
  slug: string
  /** Where the Proof and Paper tabs land: the main theorem. */
  nodeId: string
}>()

const route = useRoute()
const router = useRouter()
const { index } = useDigestContext()
const chat = injectPaperChat()

const steps = computed(() => indexSteps(props.strategy))
const state = computed(() => parseState(route.query, props.strategy, steps.value))
const selected = computed(() => state.value.step)
const open = computed(() => state.value.open)
const last = useLastStrategy(props.slug)
watch(state, (s) => {
  last.value = stateQuery(s)
}, { immediate: true })

/** Selections and expansions are steps Back can undo; the reader tools change the view in place. */
function go(change: Partial<StrategyState>, opts: { replace?: boolean } = {}) {
  const to = { path: route.path, query: stateQuery({ ...state.value, ...change }) }
  return opts.replace ? router.replace(to) : router.push(to)
}

const root = useTemplateRef<HTMLElement>('root')
/** The diagram and the one-column list both exist in the page; focus the visible one. */
function focusStep(selector: string) {
  const el = [...root.value?.querySelectorAll<HTMLElement>(selector) ?? []].find(x => x.offsetParent)
  el?.focus({ preventScroll: true })
}
const focusHeading = () => document.querySelector<HTMLElement>('[data-inspector-heading]')?.focus({ preventScroll: true })

const through = ref(new Set<string>())
async function select(id: string, e?: Event) {
  // The explanation and the chat share a column; the one just asked for wins.
  chat?.close()
  through.value = new Set()
  const scope = steps.value.get(id)?.parent?.id
  await go({ step: id, compare: false, ...(scope ? { open: scope } : {}), ...(state.value.trace === 'support' ? { trace: undefined } : {}) })
  // Opened from the keyboard: move into the explanation. Escape or Close brings focus back.
  if (e instanceof MouseEvent && e.detail === 0) {
    await nextTick()
    focusHeading()
  }
}
async function close() {
  const id = selected.value
  if (!id) {
    return
  }
  await go({ step: undefined, compare: false, ...(state.value.trace === 'support' ? { trace: undefined } : {}) })
  await nextTick()
  focusStep(`[data-step="${id}"]`)
}
async function toggleOpen(id: string) {
  const closing = open.value === id
  // A selection inside the group goes back to the step that holds it.
  const inside = steps.value.get(selected.value ?? '')?.parent?.id
  await go({ open: closing ? undefined : id, ...(inside && (closing || inside !== id) ? { step: inside } : {}) })
  await nextTick()
  focusStep(closing ? `[data-expand="${id}"], [data-step="${id}"]` : `[data-step="${id}"]`)
}

// --- reader tools ---------------------------------------------------------------------------
const understood = useUnderstood(props.strategy.manuscriptId, props.strategy.version)
function toggleUnderstood(id: string) {
  understood.toggle(id)
  if (understood.set.value.has(id) && open.value === id) {
    void toggleOpen(id)
  }
}
const support = computed(() => state.value.trace === 'support' && selected.value
  ? traceSupport(steps.value, selected.value, understood.set.value, through.value)
  : null)
const trace = computed(() => props.strategy.traces.find(t => t.id === state.value.trace))
const stops = computed(() => {
  const out = new Map<string, number[]>()
  trace.value?.stops.forEach((s, i) => {
    // A stop inside a closed group is numbered on the group.
    const parent = steps.value.get(s.moveId)?.parent?.id
    const at = parent && parent !== open.value ? parent : s.moveId
    out.set(at, [...(out.get(at) ?? []), i + 1])
  })
  return out
})
const novelMoves = computed(() => {
  const out = new Set<string>()
  for (const s of steps.value.values()) {
    if (s.type === 'move' && s.move.statementNodeId && index.value.byId.get(s.move.statementNodeId)?.classification === 'novel') {
      out.add(s.move.id)
    }
  }
  return out
})
const novel = computed(() => state.value.novel ? novelMoves.value : new Set<string>())
const lit = computed(() => {
  if (support.value) {
    return support.value.ids
  }
  if (trace.value) {
    return new Set([...stops.value.keys(), ...(open.value ? [open.value] : []), ...(selected.value ? [selected.value] : [])])
  }
  return selected.value ? neighborhood(steps.value, selected.value) : null
})
provideStrategyView({
  steps, selected, open, lit, stops, novel, select, toggleOpen,
  compare: computed(() => state.value.compare),
  toggleCompare: () => { void go({ compare: !state.value.compare }, { replace: true }) },
  stoppedAt: computed(() => support.value?.stoppedAt ?? new Set<string>()),
  understood: understood.set
})

const tools = computed<DropdownMenuItem[][]>(() => [
  [
    { label: 'Highlight new ideas', type: 'checkbox', checked: state.value.novel, onUpdateChecked: (v: boolean) => { void go({ novel: v }, { replace: true }) } },
    ...props.strategy.traces.map(t => ({
      label: `Trace: ${t.name}`,
      type: 'checkbox' as const,
      checked: state.value.trace === t.id,
      onUpdateChecked: (v: boolean) => { void go({ trace: v ? t.id : undefined }, { replace: true }) }
    }))
  ],
  [
    { label: `${understood.set.value.size} marked understood`, type: 'label' as const },
    { label: 'Undo last mark', icon: 'i-lucide-undo-2', disabled: !understood.canUndo.value, onSelect: understood.undo },
    { label: 'Reset all marks', icon: 'i-lucide-rotate-ccw', disabled: !understood.set.value.size, onSelect: understood.reset }
  ]
])

// --- side panel or sheet ----------------------------------------------------------------------
const mounted = ref(false)
onMounted(() => {
  mounted.value = true
})
const isLg = useBreakpoints(breakpointsTailwind).greaterOrEqual('lg')
const sheet = computed({
  get: () => mounted.value && !isLg.value && !!selected.value && !chat?.open.value,
  set: (v: boolean) => {
    if (!v) {
      void close()
    }
  }
})
const inspector = computed(() => ({
  id: selected.value!,
  supportOn: !!support.value,
  onClose: close,
  onTrace: () => {
    through.value = new Set()
    void go({ trace: support.value ? undefined : 'support' }, { replace: true })
  },
  onUnderstood: () => toggleUnderstood(selected.value!),
  onThrough: (id: string) => {
    through.value = new Set([...through.value, id])
  }
}))
// Escape closes the explanation first, then the open group. Menus and the sheet handle their own.
useEventListener('keydown', (e: KeyboardEvent) => {
  if (e.key !== 'Escape' || e.defaultPrevented || (e.target as HTMLElement).closest?.('[role=dialog], [role=menu]')) {
    return
  }
  if (selected.value) {
    void close()
  } else if (open.value) {
    void toggleOpen(open.value)
  }
})
</script>

<template>
  <PaperShell
    :slug="slug"
    active="strategy"
    :node-id="nodeId"
    fill="lg"
  >
    <template #tools>
      <UDropdownMenu
        :items="tools"
        :content="{ align: 'end' }"
      >
        <UButton
          label="Reading tools"
          trailing-icon="i-lucide-chevron-down"
          color="neutral"
          variant="ghost"
        />
      </UDropdownMenu>
    </template>

    <div
      ref="root"
      class="flex min-h-0 flex-1 flex-col"
      data-strategy
    >
      <div class="flex min-h-0 flex-1 lg:gap-7 lg:pt-3">
        <div class="flex min-w-0 flex-1 flex-col">
          <div class="shrink-0 border-b border-default pb-2.5 max-lg:pt-4">
            <NodeMathText
              :text="`\\textbf{${strategy.targetRef}.} ${strategy.target}`"
              class="text-base/[1.6] text-highlighted"
            />
          </div>

          <div
            v-if="state.novel || trace"
            class="flex shrink-0 flex-col gap-1.5 border-b border-default py-2 text-sm"
            data-strategy-modes
          >
            <p
              v-if="state.novel"
              class="flex items-baseline gap-3"
            >
              <span class="min-w-0 flex-1"><b class="font-semibold text-highlighted">New ideas.</b> The digest classifies {{ novelMoves.size }} of these results as novel. A model made that call, not the paper. No mark means not novel or not classified.</span>
              <button
                type="button"
                class="cursor-pointer font-semibold text-primary underline-offset-4 hover:underline max-lg:min-h-11"
                aria-label="Stop highlighting new ideas"
                @click="go({ novel: false }, { replace: true })"
              >
                Clear
              </button>
            </p>
            <div
              v-if="trace"
              class="flex items-baseline gap-3"
            >
              <p class="min-w-0 flex-1">
                <b class="font-semibold text-highlighted">{{ trace.name }}.</b> {{ trace.about }}
                <span class="ms-1 inline-flex gap-1">
                  <button
                    v-for="(s, i) in trace.stops"
                    :key="i"
                    type="button"
                    class="size-6 cursor-pointer rounded-full border border-accented text-xs max-lg:size-11"
                    :class="selected === s.moveId ? 'bg-inverted text-inverted' : 'text-highlighted hover:border-primary'"
                    :aria-label="`Stop ${i + 1}: ${plainMath(s.note)}`"
                    :aria-pressed="selected === s.moveId"
                    @click="select(s.moveId, $event)"
                  >{{ i + 1 }}</button>
                </span>
              </p>
              <button
                type="button"
                class="cursor-pointer font-semibold text-primary underline-offset-4 hover:underline max-lg:min-h-11"
                aria-label="Clear the trace"
                @click="go({ trace: undefined }, { replace: true })"
              >
                Clear
              </button>
            </div>
          </div>

          <StrategyDiagram
            :strategy="strategy"
            class="hidden min-h-0 flex-1 lg:flex"
          />
          <div class="py-5 lg:hidden">
            <StrategyOrientation
              :strategy="strategy"
              class="mb-2"
              compact
            />
            <StrategyOutline :argument="strategy" />
          </div>
        </div>

        <aside
          v-if="chat?.docked.value"
          class="flex w-72 shrink-0 flex-col border-s border-default ps-5 pb-4 xl:w-[404px] xl:ps-7"
          aria-label="Ask about this paper"
        >
          <ChatPanel />
        </aside>
        <aside
          v-show="!chat?.docked.value"
          class="hidden w-72 shrink-0 overflow-y-auto overscroll-contain border-s border-default ps-5 pe-1 xl:ps-7 pb-4 lg:block xl:w-[404px]"
          :aria-label="selected ? 'Explanation' : 'About this strategy'"
        >
          <template v-if="!mounted || isLg">
            <StrategyStop
              v-if="trace && selected"
              :trace="trace"
              :move-id="selected"
            />
            <StrategyInspector
              v-if="selected"
              v-bind="inspector"
            />
            <StrategyOrientation
              v-else
              :strategy="strategy"
            />
          </template>
        </aside>
      </div>

      <footer class="flex min-h-8 shrink-0 items-center justify-between gap-4 border-t border-default py-1 text-xs text-muted">
        <button
          v-if="open"
          type="button"
          class="cursor-pointer font-semibold text-primary underline-offset-4 hover:underline max-lg:min-h-11"
          @click="toggleOpen(open)"
        >
          ← Back to strategy
        </button>
        <span
          v-else
          class="max-sm:hidden"
        >{{ strategy.form }}</span>
        <span class="text-right">Select a step or connection to inspect its justification.</span>
      </footer>

      <USlideover
        v-model:open="sheet"
        side="bottom"
        title="Explanation"
        description="What the selected step or arrow says"
        :ui="{ content: 'max-h-[82dvh]', header: 'sr-only', body: 'p-4 sm:p-5' }"
      >
        <template #body>
          <StrategyStop
            v-if="trace && selected"
            :trace="trace"
            :move-id="selected"
          />
          <StrategyInspector
            v-if="selected"
            v-bind="inspector"
          />
        </template>
      </USlideover>
    </div>
  </PaperShell>
</template>
