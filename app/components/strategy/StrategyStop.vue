<script setup lang="ts">
// The active quantity trace's note for the selected move, when it is one of the stops.
import type { Trace } from '#shared/strategy'

const props = defineProps<{ trace: Trace, moveId: string }>()
const i = computed(() => props.trace.stops.findIndex(s => s.moveId === props.moveId))
const stop = computed(() => props.trace.stops[i.value])
</script>

<template>
  <section
    v-if="stop"
    class="mb-4 flex flex-col gap-1.5 border-s-2 border-line-pencil ps-3 text-sm"
    data-strategy-stop
  >
    <h3 class="text-[13px] font-semibold text-ref-pencil">
      {{ trace.name }} · stop {{ i + 1 }} of {{ trace.stops.length }}
    </h3>
    <NodeMathText
      :text="stop.note"
      class="text-[15px]/6 text-highlighted"
    />
    <StrategyEvidence
      :evidence="stop.evidence"
      compact
    />
  </section>
</template>
