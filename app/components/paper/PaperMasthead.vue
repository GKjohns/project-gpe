<script setup lang="ts">
// Over every view of a paper: its place in the catalog, the title, and the views as tabs. Overview and Strategy are
// `/<slug>`; Proof and Paper are `/<slug>/<node>?view=`. A node link with no view is that statement's own page, and no
// tab is lit there.
import type { BreadcrumbItem, NavigationMenuItem } from '@nuxt/ui'
import type { PaperTab } from './PaperShell.vue'
import { hasStrategy } from '#shared/strategies'

// Vue reads an absent Boolean prop as false; `chatOpen` needs to stay undefined where no chat is wired.
const props = withDefaults(defineProps<{
  slug: string
  active: PaperTab | null
  /** Where Proof and Paper land: the selected statement, else the main theorem. */
  nodeId: string
  /** Set where the chat opens in place; elsewhere Ask says it's coming. */
  chatOpen?: boolean
  /** The view fills the window, so phones get a one-line title. */
  fill?: boolean
}>(), { chatOpen: undefined })
defineEmits<{ ask: [] }>()

const route = useRoute()
const toast = useToast()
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
const tabs = computed<NavigationMenuItem[]>(() => [
  { id: 'overview', label: 'Overview', to: `/${props.slug}` },
  ...(hasStrategy(catalog.value?.manuscript.dir) ? [{ id: 'strategy', label: 'Strategy', to: { path: `/${props.slug}`, query: lastStrategy.value ?? { view: 'strategy' } } }] : []),
  { id: 'proof', label: 'Proof', to: nodeView('proof'), replace: inPlace.value },
  ...(digest.value?.render?.pdf_url ? [{ id: 'paper', label: 'Paper', to: nodeView('paper'), replace: inPlace.value }] : [])
].map(t => ({ ...t, active: t.id === props.active })))
const crumbs = computed<BreadcrumbItem[]>(() => family.value
  ? [
      { label: family.value.discipline, to: `/papers#${family.value.disciplineSlug}` },
      { label: `Family ${family.value.code}`, to: `/papers/${family.value.code}` }
    ]
  : [])
</script>

<template>
  <header class="shrink-0 border-b border-default pt-4">
    <div
      class="flex flex-wrap items-center justify-between gap-x-6 gap-y-1"
      :class="fill && 'max-sm:hidden'"
    >
      <UBreadcrumb
        :items="crumbs"
        :ui="{ link: 'font-normal' }"
      />
      <p class="text-sm text-muted max-sm:hidden">
        {{ facts.join(' · ') }}
        <template v-if="leanUrl">
          · <ULink
            :to="leanUrl"
            target="_blank"
            title="What OpenAI's Lean files prove"
            class="underline underline-offset-4"
          >Lean proof</ULink>
        </template>
      </p>
    </div>
    <component
      :is="active ? 'h1' : 'p'"
      class="mt-1 text-xl font-semibold tracking-tight text-pretty text-highlighted sm:text-2xl"
      :class="fill && 'max-sm:mt-0 max-sm:truncate max-sm:text-base'"
    >
      {{ digest?.title ?? slug }}
    </component>
    <div class="mt-1 flex flex-wrap items-center justify-between gap-x-4">
      <UNavigationMenu
        :items="tabs"
        highlight
        aria-label="Views of this paper"
        class="-ms-2.5"
        data-paper-tabs
      />
      <div class="flex shrink-0 items-center gap-1 max-sm:-ms-2.5 max-sm:pb-2">
        <slot name="tools" />
        <PaperFind />
        <UButton
          v-if="chatOpen !== undefined"
          aria-label="Ask about this paper"
          icon="i-lucide-message-circle"
          color="neutral"
          :variant="chatOpen ? 'soft' : 'ghost'"
          :aria-pressed="chatOpen"
          data-ask
          @click="$emit('ask')"
        >
          Ask<span class="-ms-0.5 max-sm:hidden">about this paper</span>
        </UButton>
        <UButton
          v-else
          aria-label="Ask about this paper"
          icon="i-lucide-message-circle"
          color="neutral"
          variant="ghost"
          data-ask
          @click="toast.add({ title: 'Coming soon', description: 'Chat isn\'t ready on this page yet.', icon: 'i-lucide-message-circle' })"
        >
          Ask<span class="-ms-0.5 max-sm:hidden">about this paper</span>
        </UButton>
      </div>
    </div>
  </header>
</template>
