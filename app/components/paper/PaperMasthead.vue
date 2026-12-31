<script setup lang="ts">
// Over every view of a paper: the site bar, the title, and the views as text tabs. Overview and Strategy are
// `/<slug>`; Proof and Paper are `/<slug>/<node>?view=`. A node link with no view is that statement's own page, and no
// tab is lit there.
import type { PaperTab } from './PaperShell.vue'
import { hasStrategy } from '#shared/strategies'

const props = defineProps<{
  slug: string
  active: PaperTab | null
  /** Where Proof and Paper land: the selected statement, else the main theorem. */
  nodeId: string
  /** Set where the chat opens in place; elsewhere Ask leads to the proof with the chat open. */
  chatOpen?: boolean
  /** The view fills the window, so phones get a one-line title. */
  fill?: boolean
}>()
defineEmits<{ ask: [] }>()

const route = useRoute()
const { digest, catalog } = useDigestContext()
const lastStrategy = useLastStrategy(props.slug)

const family = computed(() => catalog.value?.family)
const facts = computed(() => {
  const day = catalog.value?.manuscript.publishedOn
  const pages = digest.value?.render?.pages
  return [
    ...(digest.value?.authors ?? []),
    day ? new Date(`${day}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : '',
    pages ? `${pages} pages` : ''
  ].filter(Boolean)
})
// OpenAI's note on what its Lean files prove: often a variant of the paper's theorem, so link it and vouch for nothing.
const leanUrl = computed(() => catalog.value?.manuscript.hasLean ? leanDocUrl(family.value?.description ?? '') : undefined)

const nodePath = computed(() => `/${props.slug}/${props.nodeId}`)
// Between Proof and Paper of one statement the view swaps in place: no history entry, and the reader keeps its place.
const inPlace = computed(() => route.path === nodePath.value)
const nodeView = (view: string) => ({ path: nodePath.value, query: { ...(inPlace.value ? route.query : {}), view } })
const tabs = computed(() => [
  { id: 'overview', label: 'Overview', to: `/${props.slug}` },
  ...(hasStrategy(catalog.value?.manuscript.dir) ? [{ id: 'strategy', label: 'Strategy', to: { path: `/${props.slug}`, query: lastStrategy.value ?? { view: 'strategy' } } }] : []),
  { id: 'proof', label: 'Proof', to: nodeView('proof'), replace: inPlace.value },
  ...(digest.value?.render?.pdf_url ? [{ id: 'paper', label: 'Paper', to: nodeView('paper'), replace: inPlace.value }] : [])
])
</script>

<template>
  <header class="shrink-0">
    <SiteBar />
    <div
      class="flex flex-wrap items-baseline justify-between gap-x-6 pt-2.5"
      :class="fill && 'max-sm:hidden'"
    >
      <p class="eyebrow">
        <template v-if="family">
          <NuxtLink
            :to="`/papers#${family.disciplineSlug}`"
            class="underline-offset-4 hover:underline"
          >{{ family.discipline }}</NuxtLink>
          <span class="px-2">/</span><NuxtLink
            :to="`/papers/${family.code}`"
            class="underline-offset-4 hover:underline"
          >Family {{ family.code }}</NuxtLink>
        </template>
      </p>
      <p class="text-[13px] text-ref-pencil max-sm:hidden">
        {{ facts.join('  ·  ') }}
        <template v-if="leanUrl">
          <span aria-hidden="true">&nbsp;·&nbsp;</span><ULink
            :to="leanUrl"
            target="_blank"
            title="What OpenAI's Lean files prove"
            class="text-ref-pencil underline underline-offset-4 hover:text-highlighted"
          >Lean proof</ULink>
        </template>
      </p>
    </div>
    <component
      :is="active ? 'h1' : 'p'"
      class="font-serif text-[26px]/8 tracking-tight text-pretty text-highlighted lg:text-3xl/9"
      :class="fill && 'max-sm:truncate max-sm:pt-2 max-sm:text-lg/7'"
    >
      {{ digest?.title ?? slug }}
    </component>
    <div class="flex items-end justify-between gap-x-4 border-b border-default max-sm:flex-col max-sm:items-stretch">
      <nav
        aria-label="Views of this paper"
        class="flex gap-5 overflow-x-auto text-sm text-highlighted"
        data-paper-tabs
      >
        <NuxtLink
          v-for="t in tabs"
          :key="t.id"
          :to="t.to"
          :replace="t.replace"
          class="-mb-px shrink-0 border-b-3 pt-2 pb-1.5 max-lg:py-3"
          active-class=""
          exact-active-class=""
          :class="t.id === active ? 'border-primary font-semibold text-primary' : 'border-transparent hover:border-line-pencil'"
          :aria-current="t.id === active ? 'page' : undefined"
        >{{ t.label }}</NuxtLink>
      </nav>
      <div class="flex shrink-0 items-center gap-5 pb-1 text-sm text-highlighted max-sm:pb-0">
        <slot name="tools" />
        <PaperFind />
        <button
          v-if="chatOpen !== undefined"
          type="button"
          class="cursor-pointer underline-offset-4 hover:underline max-lg:py-3"
          :class="chatOpen && 'font-semibold text-primary'"
          :aria-pressed="chatOpen"
          data-ask
          @click="$emit('ask')"
        >
          Ask about this paper
        </button>
        <NuxtLink
          v-else
          :to="{ path: nodePath, query: { view: 'proof', ask: '' } }"
          class="underline-offset-4 hover:underline max-lg:py-3"
          data-ask
        >Ask about this paper</NuxtLink>
      </div>
    </div>
  </header>
</template>
