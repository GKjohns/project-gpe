<script setup lang="ts">
// The argument as one column for narrow screens. Each arrow sits right under the step it leaves; one that joins
// several steps sits right above the step it reaches. Space opens only between those groups. Rows stay 44px tall to
// tap: text is set against the edge it groups with, so the spare height falls in the gap.
import type { Argument, Transition } from '#shared/strategy'
import type { OutlineItem } from '#shared/strategyLayout'
import { outline } from '#shared/strategyLayout'

const props = defineProps<{ argument?: Argument, items?: OutlineItem[] }>()
const view = useStrategyView()
const list = computed(() => props.items ?? (props.argument ? outline(props.argument) : []))
const rows = computed(() => list.value.map((item, i) => {
  if (item.type === 'cases') {
    return { type: 'cases' as const, key: `cases-${i}`, branches: item.branches }
  }
  const before = list.value[i - 1]
  const after = list.value[i + 1]
  const leaves = (t: Transition, from?: OutlineItem) => from?.type === 'move' && t.from.length === 1 && t.from[0] === from.move.id
  return {
    type: 'move' as const,
    key: item.move.id,
    move: item.move,
    lead: item.incoming.filter(t => !leaves(t, before)),
    out: after?.type === 'move' ? after.incoming.filter(t => leaves(t, item)) : []
  }
}))
const dim = (id: string) => !!view.lit.value && !view.lit.value.has(id)
const name = (id: string) => {
  const s = view.steps.value.get(id)
  return s?.type === 'move' ? s.move.ref ?? plainMath(s.move.title) : id
}
</script>

<template>
  <ol class="flex flex-col">
    <li
      v-for="row in rows"
      :key="row.key"
      class="flex flex-col not-first:-mt-2"
      :class="row.type === 'move' && row.lead.length ? 'last:-mb-3' : ''"
    >
      <template v-if="row.type === 'move'">
        <StrategyArrowLine
          v-for="t in row.lead"
          :key="t.id"
          :transition="t"
          :sources="t.from.map(name).join(' + ')"
          class="items-end pt-5 pb-0.5"
        />
        <StrategyMove
          :move="row.move"
          :inner="!!view.steps.value.get(row.move.id)?.parent"
          :class="dim(row.move.id) && 'opacity-60'"
          :list="row.lead.length ? 'start' : 'end'"
        />
        <div
          v-if="row.move.detail && view.open.value === row.move.id"
          class="mt-2 mb-3 rounded-sm border border-line-pencil/60 px-3 pt-1 pb-3"
        >
          <div class="flex items-center justify-between gap-2">
            <span class="px-1.5 text-[13px] text-muted">Inside {{ row.move.ref }}</span>
            <UButton
              label="Collapse"
              icon="i-lucide-minus"
              color="neutral"
              variant="ghost"
              class="min-h-11"
              @click="view.toggleOpen(row.move.id)"
            />
          </div>
          <StrategyOutline
            :argument="row.move.detail"
            class="-mt-3"
          />
        </div>
        <StrategyArrowLine
          v-for="t in row.out"
          :key="t.id"
          :transition="t"
          class="items-start pt-0.5"
          :class="row.lead.length ? '-mt-4.5' : ''"
        />
      </template>
      <div
        v-else
        class="flex flex-col gap-5 pt-5 pb-3"
      >
        <section
          v-for="(b, n) in row.branches"
          :key="b.transition.id"
          class="border-s border-line-pencil ps-3"
        >
          <button
            type="button"
            class="flex min-h-11 w-full cursor-pointer items-start gap-2.5 px-1.5 text-left underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent-pencil"
            :class="[view.selected.value === b.transition.id ? 'text-accent-pencil' : 'text-toned', dim(b.transition.id) && 'opacity-60']"
            :aria-pressed="view.selected.value === b.transition.id"
            :data-step="b.transition.id"
            @click="view.select(b.transition.id, $event)"
          >
            <span class="shrink-0 text-[13px]/6 font-semibold text-ref-pencil">Case {{ n + 1 }}</span>
            <StrategyInline
              :text="b.transition.label"
              class="text-[15px]/6"
            />
          </button>
          <StrategyOutline
            :items="b.items"
            class="-mt-7"
          />
        </section>
      </div>
    </li>
  </ol>
</template>
