<script setup lang="ts">
// The Strategy figure on the landing: the real one, where a click opens the Strategy view at that step.
import type { Strategy } from '#shared/strategy'
import { indexSteps, stateQuery } from '#shared/strategy'

const props = defineProps<{ strategy: Strategy, slug: string }>()
const steps = computed(() => indexSteps(props.strategy))
const go = (at: { step?: string, open?: string }) =>
  navigateTo({ path: `/${props.slug}`, query: stateQuery({ step: at.step, open: at.open, trace: undefined, novel: false, compare: false }) })

provideStrategyView({
  steps,
  selected: computed(() => undefined),
  open: computed(() => undefined),
  lit: computed(() => null),
  stoppedAt: computed(() => new Set<string>()),
  understood: computed(() => new Set<string>()),
  novel: computed(() => new Set<string>()),
  stops: computed(() => new Map<string, number[]>()),
  select: (step) => { void go({ step }) },
  toggleOpen: (open) => { void go({ step: open, open }) },
  compare: computed(() => false),
  toggleCompare: () => {}
})
</script>

<template>
  <div>
    <StrategyDiagram
      :strategy="strategy"
      class="hidden lg:flex"
    />
    <StrategyOutline
      :argument="strategy"
      class="lg:hidden"
    />
  </div>
</template>
