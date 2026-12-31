<script setup lang="ts">
// An arrow of the one-column list: a quieter line that opens its explanation.
import type { Transition } from '#shared/strategy'

const props = defineProps<{ transition: Transition, sources?: string }>()
const view = useStrategyView()
const id = computed(() => props.transition.id)
const selected = computed(() => view.selected.value === id.value)
const dim = computed(() => !!view.lit.value && !view.lit.value.has(id.value))
</script>

<template>
  <button
    type="button"
    class="flex min-h-11 cursor-pointer self-start px-1.5 text-left text-sm/5 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent-pencil"
    :class="[selected || transition.matches ? 'font-semibold text-accent-pencil' : 'text-ref-pencil', selected && 'underline decoration-2', dim && 'opacity-60']"
    :aria-pressed="selected"
    :data-step="id"
    @click="view.select(id, $event)"
  >
    <span class="flex gap-2">
      <UIcon
        name="i-lucide-arrow-down"
        class="my-0.5 size-4 shrink-0"
      />
      <span class="min-w-0"><StrategyInline :text="transition.label" /><UIcon
        name="i-lucide-chevron-right"
        class="ms-0.5 size-3.5 align-[-2px] opacity-70"
      /><span
        v-if="sources"
        class="ms-1.5 text-[13px] font-normal text-muted"
      >{{ sources }}</span></span>
    </span>
  </button>
</template>
