<script setup lang="ts">
// The newest papers, a tile each. Pointing at a tile (or focusing it) sets its figure going.
import type { PublicPaperItem } from '#shared/api'

const props = defineProps<{ papers: PublicPaperItem[] }>()

const tiles = computed(() => NEW_PAPERS.filter(t => props.papers.some(p => p.slug === t.slug)))
const active = ref<string>()
</script>

<template>
  <section
    v-if="tiles.length"
    aria-labelledby="new-papers"
  >
    <div class="flex items-baseline justify-between gap-4">
      <h2
        id="new-papers"
        class="text-xl font-semibold tracking-tight text-highlighted"
      >
        New from OpenAI
      </h2>
      <span class="text-sm text-muted">{{ formatDay(NEW_PAPERS_DATE) }}</span>
    </div>
    <ul class="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
      <li
        v-for="t in tiles"
        :key="t.slug"
      >
        <NuxtLink
          :to="`/${t.slug}`"
          class="flex h-full flex-col overflow-hidden rounded-lg bg-default ring ring-default transition-colors outline-none hover:bg-elevated/50 focus-visible:ring-2 focus-visible:ring-primary"
          :data-new-paper="t.slug"
          @pointerenter="active = t.slug"
          @pointerleave="active = undefined"
          @focus="active = t.slug"
          @blur="active = undefined"
        >
          <LandingPaperFigure
            :name="t.figure"
            :active="active === t.slug"
            class="aspect-4/3"
          />
          <span class="px-3 pb-3 sm:px-4 sm:pb-4">
            <span class="block text-sm font-medium text-pretty text-highlighted">{{ t.name }}</span>
            <span class="mt-1 block text-xs text-pretty text-muted">{{ t.line }}</span>
          </span>
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>
