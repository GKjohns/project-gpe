<script setup lang="ts">
// One move as a line of text you can select, with its locator and expand control. Shared by the figure and the
// one-column list.
import type { Move } from '#shared/strategy'

const props = defineProps<{
  move: Move
  stacked?: boolean
  inner?: boolean
  /** In the one-column list: the edge of its 44px row the text sits against. */
  list?: 'start' | 'end'
}>()
const view = useStrategyView()

const selected = computed(() => view.selected.value === props.move.id)
const understood = computed(() => view.understood.value.has(props.move.id))
const novel = computed(() => view.novel.value.has(props.move.id))
const stops = computed(() => view.stops.value.get(props.move.id))
const stopped = computed(() => view.stoppedAt.value.has(props.move.id))
const strong = computed(() => props.move.kind === 'case-split' || props.move.kind === 'conclusion')
const label = computed(() => [
  plainMath(props.move.title),
  props.move.ref && longRef(props.move.ref),
  understood.value && 'marked understood',
  novel.value && 'classified as novel',
  stopped.value && 'tracing stops here'
].filter(Boolean).join(', '))
</script>

<template>
  <div
    class="flex"
    :class="list ? ['gap-2', list === 'end' ? 'items-end' : 'items-start'] : 'size-full items-center justify-center gap-1'"
  >
    <button
      type="button"
      class="group/move flex min-w-0 cursor-pointer rounded-sm px-1.5 py-0.5 outline-offset-2 focus-visible:outline-2 focus-visible:outline-accent-pencil"
      :class="[
        stacked ? 'flex-col items-center' : 'items-baseline gap-x-3.5',
        list && ['min-h-11 flex-wrap text-left', list === 'end' ? 'content-end' : 'content-start']
      ]"
      :aria-label="label"
      :aria-pressed="selected"
      :data-step="move.id"
      @click="view.select(move.id, $event)"
    >
      <span
        class="text-highlighted underline-offset-4 group-hover/move:underline"
        :class="[
          inner ? 'text-sm/5' : 'text-base/6',
          strong ? 'font-semibold' : 'font-medium',
          stacked && 'order-2',
          !list && 'whitespace-nowrap',
          selected && 'text-accent-pencil! underline decoration-2',
          novel && 'bg-warning/25'
        ]"
      ><UIcon
        v-if="understood"
        name="i-lucide-check"
        class="me-1.5 size-4 align-[-2px] text-success"
      /><StrategyInline :text="move.title" /></span>
      <span
        v-if="(move.ref && !understood) || novel || stops || stopped"
        class="flex items-baseline gap-1.5 text-[13px]/4 whitespace-nowrap text-ref-pencil"
      >
        <template v-if="move.ref && !understood">{{ stacked && !inner ? longRef(move.ref) : move.ref }}</template>
        <b
          v-if="novel"
          class="font-semibold text-highlighted"
        >novel</b>
        <b
          v-if="stops"
          class="rounded-full bg-inverted px-1.5 font-medium text-inverted"
        >{{ stops.join(', ') }}</b>
        <span
          v-if="stopped"
          class="italic"
        >tracing stops here</span>
      </span>
    </button>
    <UButton
      v-if="move.detail && !understood && view.open.value !== move.id"
      icon="i-lucide-plus"
      color="neutral"
      variant="outline"
      size="xs"
      class="shrink-0 rounded-full"
      :class="list && 'relative size-7 justify-center after:absolute after:-inset-2'"
      :aria-label="`Expand ${plainMath(move.title)} into ${move.detail.moves.length} steps`"
      :title="`Expand into ${move.detail.moves.length} steps`"
      :data-expand="move.id"
      @click="view.toggleOpen(move.id)"
    />
  </div>
</template>
