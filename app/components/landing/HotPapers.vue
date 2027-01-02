<script setup lang="ts">
// Two new papers named under the search, each with a highlighter drawn across it as the page loads.
import type { PublicPaperItem } from '#shared/api'

const props = defineProps<{ papers: PublicPaperItem[] }>()

const hot = computed(() => HOT_PAPERS.flatMap(slug => NEW_PAPERS.filter(t => t.slug === slug && props.papers.some(p => p.slug === slug))))
</script>

<template>
  <!-- The line is there before its papers load, so nothing moves when they do. -->
  <p class="min-h-7 text-base/7 text-muted">
    <template v-if="hot.length">
      New:
      <template
        v-for="(t, i) in hot"
        :key="t.slug"
      >
        <template v-if="i">
          and
        </template>
        <NuxtLink
          :to="`/${t.slug}`"
          data-swipe
          class="rounded-xs px-0.5 whitespace-nowrap font-medium text-highlighted underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-primary"
          :style="{ animationDelay: `${0.8 + i * 0.5}s` }"
        >{{ t.name }}</NuxtLink>{{ ' ' }}
      </template>
    </template>
  </p>
</template>

<style scoped>
[data-swipe] {
  background: linear-gradient(var(--highlighter), var(--highlighter)) 0 60% / 0 80% no-repeat;
  animation: swipe 0.6s ease-out forwards;
}
@keyframes swipe {
  to {
    background-size: 100% 80%;
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-swipe] {
    animation: none;
    background-size: 100% 80%;
  }
}
</style>
