<script setup lang="ts">
// The argument as a fixed layout (shared/strategyLayout.ts): a figure set in type,
// where every step and every arrow label is a button over one SVG of connectors.
import type { Strategy } from '#shared/strategy'
import type { Connector } from '#shared/strategyLayout'
import { layoutArgument } from '#shared/strategyLayout'

const props = defineProps<{ strategy: Strategy }>()
const view = useStrategyView()

const layout = computed(() => layoutArgument(props.strategy, view.open.value))
const moveOf = (id: string) => {
  const s = view.steps.value.get(id)
  return s?.type === 'move' ? s.move : undefined
}
const transitionOf = (id: string) => {
  const s = view.steps.value.get(id)
  return s?.type === 'transition' ? s.transition : undefined
}
const name = (id: string) => {
  const m = moveOf(id)
  return m ? m.ref ? longRef(m.ref) : plainMath(m.title) : id
}
const dim = (id: string) => !!view.lit.value && !view.lit.value.has(id)
const active = (c: Connector) => view.selected.value === c.id
const strong = (c: Connector) => active(c) || !!view.lit.value?.has(c.id)

// Reading order for Tab: each move after the arrows into it, a group's steps right after its heading.
const items = computed(() => [
  ...layout.value.moves.map(m => ({ kind: 'move' as const, key: m.id, y: m.y, box: m })),
  ...layout.value.connectors.map(c => ({ kind: 'connector' as const, key: c.id, y: c.label.y, c }))
].sort((a, b) => a.y - b.y))

// --- keep the reader's place when a group opens or closes ---------------------------------
const pane = useTemplateRef<HTMLElement>('pane')
let before: { top: number, left: number } | undefined
const boxAt = (id: string) => pane.value?.querySelector(`[data-box="${id}"]`)?.getBoundingClientRect()
watch(view.open, async (now, was) => {
  const el = pane.value
  const anchor = now ?? was
  if (!el || !anchor) {
    return
  }
  const old = boxAt(anchor)
  if (now && !was) {
    before = { top: el.scrollTop, left: el.scrollLeft }
  }
  await nextTick()
  if (!now && before) {
    el.scrollTo({ ...before, behavior: 'instant' })
    before = undefined
    return
  }
  const next = boxAt(anchor)
  if (old && next) {
    el.scrollBy({ top: next.top - old.top, behavior: 'instant' })
  }
})
// A deep link or Back can select something below the fold.
async function reveal() {
  await nextTick()
  const id = view.selected.value
  if (id) {
    pane.value?.querySelector(`[data-step="${id}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }
}
onMounted(reveal)
watch(view.selected, reveal)
</script>

<template>
  <div
    ref="pane"
    class="overflow-auto overscroll-contain py-3"
    data-strategy-diagram
  >
    <div
      class="relative m-auto shrink-0"
      :style="{ width: `${layout.width}px`, height: `${layout.height}px` }"
    >
      <div
        v-for="m in layout.moves.filter(x => x.group)"
        :key="`frame-${m.id}`"
        class="absolute rounded-sm border border-line-pencil/60"
        :data-box="m.id"
        :style="{ left: `${m.x}px`, top: `${m.y}px`, width: `${m.w}px`, height: `${m.h}px` }"
      />
      <svg
        class="absolute inset-0 overflow-visible"
        :width="layout.width"
        :height="layout.height"
        aria-hidden="true"
      >
        <defs>
          <marker
            id="strategy-arrow"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="9"
            markerHeight="9"
            markerUnits="userSpaceOnUse"
            orient="auto"
          >
            <path
              d="M1 1L9 5L1 9"
              fill="none"
              stroke="context-stroke"
              stroke-width="1.4"
            />
          </marker>
        </defs>
        <g
          v-for="c in layout.connectors"
          :key="c.id"
          class="cursor-pointer fill-none transition-opacity motion-reduce:transition-none"
          :class="[strong(c) ? 'stroke-accent-pencil' : 'stroke-line-pencil', dim(c.id) && 'opacity-45']"
          :stroke-width="strong(c) ? 2 : 1.2"
          :data-connector="c.id"
          @click="view.select(c.id)"
        >
          <template
            v-for="s in c.segments"
            :key="s.from"
          >
            <path
              :d="s.d"
              stroke="transparent"
              stroke-width="18"
              pointer-events="stroke"
            />
            <path
              :d="s.d"
              :marker-end="c.head === 'segments' ? 'url(#strategy-arrow)' : undefined"
            />
          </template>
          <path
            v-if="c.stem"
            :d="c.stem"
            :marker-end="c.head === 'stem' ? 'url(#strategy-arrow)' : undefined"
          />
        </g>
      </svg>
      <template
        v-for="item in items"
        :key="item.key"
      >
        <template v-if="item.kind === 'move'">
          <div
            v-if="item.box.group"
            class="absolute flex h-12 items-center justify-between gap-2 px-3"
            :style="{ left: `${item.box.x}px`, top: `${item.box.y}px`, width: `${item.box.w}px` }"
          >
            <button
              type="button"
              class="flex min-w-0 cursor-pointer items-baseline gap-3 rounded-sm px-1.5 py-0.5 text-left underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent-pencil"
              :aria-pressed="view.selected.value === item.key"
              :data-step="item.key"
              @click="view.select(item.key, $event)"
            >
              <StrategyInline
                :text="moveOf(item.key)?.title ?? ''"
                class="text-base/6 font-semibold text-highlighted"
                :class="view.selected.value === item.key && 'text-accent-pencil! underline decoration-2'"
              />
              <span class="text-[13px] whitespace-nowrap text-ref-pencil">{{ moveOf(item.key)?.ref }}</span>
            </button>
            <UButton
              label="Collapse"
              icon="i-lucide-minus"
              color="neutral"
              variant="ghost"
              size="sm"
              :aria-label="`Collapse ${plainMath(moveOf(item.key)?.title ?? '')}`"
              :data-expand="item.key"
              @click="view.toggleOpen(item.key)"
            />
          </div>
          <div
            v-else
            class="absolute transition-opacity motion-reduce:transition-none"
            :class="dim(item.key) && 'opacity-70'"
            :data-box="item.key"
            :style="{ left: `${item.box.x}px`, top: `${item.box.y}px`, width: `${item.box.w}px`, height: `${item.box.h}px` }"
          >
            <StrategyMove
              v-if="moveOf(item.key)"
              :move="moveOf(item.key)!"
              :stacked="item.box.stacked"
              :inner="!!item.box.parent"
            />
          </div>
        </template>
        <button
          v-else-if="transitionOf(item.key)"
          type="button"
          class="absolute flex h-6 -translate-y-1/2 cursor-pointer items-center px-1.5 whitespace-nowrap underline-offset-4 after:absolute after:-inset-x-2 after:-inset-y-1 hover:underline focus-visible:outline-2 focus-visible:outline-accent-pencil"
          :class="[
            item.c.label.side ? '' : '-translate-x-1/2',
            transitionOf(item.key)!.kind === 'splits'
              ? 'text-base text-highlighted'
              : transitionOf(item.key)!.matches ? 'border-b border-accent-pencil text-sm font-semibold text-accent-pencil' : 'text-[13px] text-ref-pencil',
            strong(item.c) && 'text-accent-pencil!',
            active(item.c) && (transitionOf(item.key)!.matches ? 'border-b-2' : 'font-semibold underline decoration-2'),
            dim(item.key) && 'opacity-70'
          ]"
          :style="{ left: `${item.c.label.x - (item.c.label.side ? 4 : 0)}px`, top: `${item.c.label.y}px` }"
          :aria-pressed="active(item.c)"
          :aria-label="`${plainMath(transitionOf(item.key)!.label)}. Arrow from ${transitionOf(item.key)!.from.map(name).join(' and ')} to ${name(transitionOf(item.key)!.to)}`"
          :data-step="item.key"
          @click="view.select(item.key, $event)"
        >
          <StrategyInline :text="transitionOf(item.key)!.label" />
        </button>
      </template>
    </div>
  </div>
</template>
