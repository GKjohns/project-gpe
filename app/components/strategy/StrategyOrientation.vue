<script setup lang="ts">
// What the reader sees before selecting anything: the question, the strategy in one sentence, and how to read it.
import type { Strategy } from '#shared/strategy'

const props = defineProps<{ strategy: Strategy, compact?: boolean }>()
const view = useStrategyView()
/** The arrow whose hypotheses are matched one by one, if there is one. */
const matched = computed(() => props.strategy.transitions.find(t => t.matches?.length))
</script>

<template>
  <section class="flex flex-col gap-3">
    <p class="border-b border-default pb-2.5 text-xs font-semibold tracking-widest text-ref-pencil uppercase">
      The strategy
    </p>
    <h2 class="font-serif text-2xl/[1.2] text-pretty text-highlighted">
      {{ strategy.question }}
    </h2>
    <p class="text-[15px]/6 text-highlighted">
      {{ strategy.summary }}
    </p>
    <template v-if="!compact">
      <p class="text-sm/6 text-toned">
        The figure is the order of the argument, not a chain of unconditional implications. It opens with a temporary assumption and splits into two cases. Both have to fail.
      </p>
      <button
        v-if="matched"
        type="button"
        class="flex cursor-pointer items-center gap-2.5 self-start text-left text-[15px] font-semibold text-accent-pencil underline-offset-4 hover:underline"
        @click="view.select(matched.id, $event)"
      >
        Start at the decisive step: {{ matched.question.toLowerCase().replace(/\?$/, '') }}
        <UIcon
          name="i-lucide-arrow-right"
          class="size-4 shrink-0"
        />
      </button>
      <p class="text-[13px]/5 text-muted">
        Model-written interpretation, not machine-checked. Every explanation links to the statements it rests on.
      </p>
    </template>
  </section>
</template>
