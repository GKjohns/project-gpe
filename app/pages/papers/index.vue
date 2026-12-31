<script setup lang="ts">
// Every paper on the site, grouped by subject. `/papers#<discipline>` opens at a subject; `?focus=1` starts in the
// search box (the site bar's link).
import type { PublicPaperItem } from '#shared/api'

const route = useRoute()
// Links from before the list was grouped.
if (typeof route.query.discipline === 'string') {
  await navigateTo({ path: '/papers', hash: `#${route.query.discipline}` }, { replace: true, redirectCode: 301 })
}

// Lazy: a client navigation shows the page at once and skeletons fill in; SSR still renders the data.
const { data: papers, status, error } = useFetch<PublicPaperItem[]>('/api/papers', { key: 'papers', lazy: true })
const loading = computed(() => status.value === 'idle' || status.value === 'pending')

const search = ref(typeof route.query.q === 'string' ? route.query.q : '')
const box = useTemplateRef<{ inputRef: HTMLInputElement | null }>('box')
// The bar's link works from this page too, where nothing remounts.
watch(() => route.query.focus, f => f && box.value?.inputRef?.focus())

const subjects = computed(() => {
  const words = search.value.toLowerCase().split(/\s+/).filter(Boolean)
  return papersBySubject((papers.value ?? []).filter((p) => {
    const text = [p.title, p.headline, p.family?.title, p.family?.discipline].join(' ')
    const hay = `${text} ${plainMath(text)}`.toLowerCase()
    return words.every(w => hay.includes(w))
  }))
})

const description = 'OpenAI\'s machine-written math papers, by subject. Each one comes with its strategy, every statement in plain English, and the typeset paper.'
useSeoMeta({
  title: 'Papers',
  description,
  ogTitle: 'Papers · Proofmap',
  ogDescription: description,
  twitterTitle: 'Papers · Proofmap',
  twitterDescription: description
})
</script>

<template>
  <UContainer class="pb-14">
    <div class="flex flex-wrap items-end justify-between gap-x-10 gap-y-6 pt-10 pb-8 lg:pt-14">
      <div>
        <h1 class="font-serif text-4xl/11 tracking-tight text-highlighted sm:text-5xl/14">
          Papers
        </h1>
        <p class="mt-3 max-w-xl text-base/7 text-pretty text-toned">
          <template v-if="papers?.length">
            {{ papers.length }} {{ papers.length === 1 ? 'paper' : 'papers' }} from OpenAI's math collection, by subject.
          </template>
          Each opens on what it claims, then takes you through the proof.
        </p>
      </div>
      <UInput
        ref="box"
        v-model="search"
        icon="i-lucide-search"
        placeholder="Search papers"
        aria-label="Search papers"
        size="lg"
        :autofocus="route.query.focus === '1'"
        class="w-full sm:w-80"
      />
    </div>

    <div
      v-if="loading && !papers"
      class="space-y-5 border-t border-inverted pt-5"
    >
      <USkeleton
        v-for="n in 6"
        :key="n"
        class="h-16"
      />
    </div>
    <p
      v-else-if="error"
      class="border-t border-inverted py-8 text-toned"
    >
      The list of papers did not load. Reload the page to try again.
    </p>
    <p
      v-else-if="!subjects.length"
      class="border-t border-inverted py-8 text-toned"
    >
      No paper matches “{{ search.trim() }}”. <button
        type="button"
        class="text-link"
        @click="search = ''"
      >
        Show all papers
      </button>
    </p>

    <section
      v-for="s in subjects"
      :id="s.slug"
      :key="s.slug"
      class="grid scroll-mt-(--ui-header-height) gap-x-12 border-t border-inverted lg:grid-cols-[14rem_minmax(0,1fr)]"
    >
      <h2 class="pt-5 font-serif text-xl/7 tracking-tight text-balance text-highlighted">
        {{ s.name }}
      </h2>
      <ul class="[&>li:last-child]:border-b-0">
        <SitePaperRow
          v-for="p in s.papers"
          :key="p.slug"
          :paper="p"
        />
      </ul>
    </section>
  </UContainer>
</template>
