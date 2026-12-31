<script setup lang="ts">
// One paper in a ruled list: its title, what it claims in plain language, and its size. The whole row opens the paper.
import type { PublicPaperItem } from '#shared/api'

defineProps<{
  paper: PublicPaperItem
  /** Names the paper's discipline, for lists that aren't grouped by it. */
  subject?: boolean
}>()
</script>

<template>
  <li class="border-b border-default">
    <!-- eslint-disable vue/no-v-html -- inlineMathHtml escapes the prose; only KaTeX markup is raw. -->
    <NuxtLink
      :to="`/${paper.slug}`"
      class="group grid gap-x-10 gap-y-1.5 py-5 md:grid-cols-[minmax(0,1fr)_13rem]"
      data-paper-row
    >
      <span class="min-w-0">
        <span
          class="block text-lg/7 font-medium text-pretty text-highlighted underline-offset-4 group-hover:text-primary group-hover:underline"
          v-html="inlineMathHtml(paper.title)"
        />
        <span
          v-if="paper.headline"
          class="mt-1 block max-w-3xl text-[15px]/6 text-pretty text-toned"
          v-html="inlineMathHtml(paper.headline)"
        />
      </span>
      <span class="text-sm/7 text-ref-pencil md:text-right">
        <template v-if="subject && paper.family"><span class="md:block">{{ paper.family.discipline }}</span><span class="md:hidden">, </span></template>
        <span class="md:block"><template v-if="paper.pages">{{ paper.pages }} pages, </template>{{ paper.counts.nodes }} statements</span>
        <template v-if="paper.hasLean"><span class="md:hidden">, </span><span class="md:block">Lean formalization</span></template>
      </span>
    </NuxtLink>
  </li>
</template>
