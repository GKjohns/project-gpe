<script setup lang="ts">
// `/[paper]`: the paper overview: what it proves, the main theorem and what is new in it, with the ways in beside them.
// `?view=strategy` swaps in the Strategy view (shared/strategies).
import { useElementBounding, useWindowSize } from '@vueuse/core'
import { hasStrategy, loadStrategy } from '#shared/strategies'

definePageMeta({ layout: false })

const route = useRoute()
const slug = String(route.params.paper)
const { paper, digest, catalog, index, error, ready } = useDigest(slug)
provideDigest({ paper, digest, catalog, index })
await ready

if (error.value || !digest.value) {
  throw createError({ statusCode: error.value?.statusCode ?? 404, statusMessage: error.value?.statusMessage ?? 'Paper not found', fatal: true })
}

// The chat takes the rail beside the text here, and the explanation column in Strategy.
const { docked } = usePaperChat(slug, () => 'lg')
// From wherever the rail's top is down to the window's bottom (or the rail's), so the prompt is always on screen.
const HEADER = 56
const rail = useTemplateRef<HTMLElement>('rail')
const { top: railTop, bottom: railBottom } = useElementBounding(rail)
const { height: windowHeight } = useWindowSize()
const chatHeight = computed(() => `${Math.min(windowHeight.value, railBottom.value) - Math.max(railTop.value, HEADER)}px`)

const strategyView = computed(() => route.query.view === 'strategy')
const { data: strategy } = await useAsyncData(`strategy:${slug}`, () => strategyView.value ? loadStrategy(catalog.value?.manuscript.dir) : Promise.resolve(null), { watch: [strategyView] })

const main = computed(() => {
  const d = digest.value
  return d ? index.value.byId.get(d.root_ids[0] ?? '') ?? d.nodes[0] : undefined
})
const rootId = computed(() => main.value?.id ?? '')
const lookup = computed(() => ({ digest: digest.value, children: index.value.children, byId: index.value.byId }))

// "What this paper proves": the summary, else the manuscript abstract, else the main theorem in plain English.
const proves = computed(() => {
  const s = digest.value?.summary
  if (s) {
    return { text: s.proves, fallback: false }
  }
  const abstract = catalog.value?.manuscript.abstract
  return { text: abstract || main.value?.statement_plain || '', fallback: true }
})

const novel = computed(() => (digest.value?.nodes ?? []).filter(n => n.classification === 'novel' && n.id !== rootId.value && n.kind !== 'remark'))

const ways = computed(() => {
  const at = (view: string) => ({ path: `/${slug}/${rootId.value}`, query: { view } })
  return [
    ...(hasStrategy(catalog.value?.manuscript.dir) ? [{ label: 'See the strategy', about: 'The whole argument in one figure. Pick a step or an arrow to see why it holds.', to: { path: `/${slug}`, query: { view: 'strategy' } } }] : []),
    { label: 'Follow the proof', about: `All ${digest.value?.nodes.filter(n => n.kind !== 'claim' && n.kind !== 'remark').length ?? ''} statements in reading order, and what each one rests on.`, to: at('proof') },
    ...(digest.value?.render?.pdf_url ? [{ label: 'Read the paper', about: 'The typeset paper, with every statement explained beside it.', to: at('paper') }] : [])
  ]
})

const headlineText = computed(() => plainMath(digest.value?.summary?.headline ?? ''))
const seoTitle = computed(() => plainMath(digest.value?.title ?? slug))
const seoDescription = computed(() => {
  const text = metaDescription(headlineText.value || proves.value.text || catalog.value?.family.description || '')
  const full = `${text.replace(/\.$/, '')}. OpenAI's paper, explained in plain English.`
  return (text && catalog.value && full.length <= 160 ? full : text) || undefined
})
useSeoMeta({
  title: seoTitle,
  description: seoDescription,
  ogTitle: () => `${seoTitle.value} · Proofmap`,
  ogDescription: seoDescription,
  ogType: 'article',
  twitterTitle: () => `${seoTitle.value} · Proofmap`,
  twitterDescription: seoDescription
})

// Two works: this page is Proofmap's explanation, the paper it is based on is OpenAI's.
const origin = useRuntimeConfig().public.appUrl.replace(/\/$/, '')
useHead({
  script: [{
    key: 'ld-paper',
    type: 'application/ld+json',
    innerHTML: () => {
      const m = catalog.value?.manuscript
      return JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Article',
        'headline': `${seoTitle.value}, explained`,
        'description': seoDescription.value,
        'url': `${origin}/${slug}`,
        'image': `${origin}/og.jpg`,
        'inLanguage': 'en',
        'dateModified': digest.value?.generated_at,
        'author': { '@type': 'Organization', 'name': 'Proofmap', 'url': `${origin}/` },
        'publisher': { '@type': 'Organization', 'name': 'Monument Labs', 'url': 'https://www.monumentlabs.io' },
        'isBasedOn': m && {
          '@type': 'ScholarlyArticle',
          'name': plainMath(m.title),
          'url': m.pdfUrl,
          'datePublished': m.publishedOn,
          'author': { '@type': 'Organization', 'name': 'OpenAI', 'url': 'https://openai.com' }
        }
      })
    }
  }]
})
</script>

<template>
  <StrategyView
    v-if="strategyView && strategy"
    :strategy="strategy"
    :slug="slug"
    :node-id="rootId"
  />
  <PaperShell
    v-else
    :slug="slug"
    active="overview"
    :node-id="rootId"
  >
    <div
      v-if="digest && main"
      class="flex flex-1 max-lg:flex-col lg:gap-12"
    >
      <div class="min-w-0 flex-1 pb-12">
        <section
          class="border-b border-default py-6 lg:py-8"
          data-proves
        >
          <h2 class="mb-2 text-sm font-semibold text-highlighted">
            What this paper proves
            <span
              v-if="proves.fallback"
              class="font-normal text-muted"
            >, {{ catalog?.manuscript.abstract ? 'from the abstract' : 'the main theorem in plain English' }}</span>
          </h2>
          <NodeMathText
            :text="proves.text"
            class="max-w-3xl text-base/7 text-default"
          />
        </section>

        <section class="border-b border-default py-6 lg:py-8">
          <div class="mb-2 flex flex-wrap items-baseline justify-between gap-x-4">
            <h2 class="text-sm font-semibold text-highlighted">
              Main theorem
            </h2>
            <span class="text-sm text-muted">
              {{ nodeTitle(main, lookup) }}<template v-if="main.paper_ref.page">, page {{ main.paper_ref.page }}</template>
            </span>
          </div>
          <NuxtLink
            :to="`/${slug}/${main.id}`"
            class="font-medium text-highlighted underline-offset-4 hover:underline"
            data-main-theorem
          >{{ main.name }}</NuxtLink>
          <NodeMathText
            :text="main.statement_plain"
            class="mt-1 block max-w-3xl text-sm/6 text-muted"
          />
          <div class="mt-4 max-w-3xl overflow-x-auto overflow-y-hidden rounded-md bg-muted px-4 py-3 text-sm/6 text-highlighted">
            <NodeMathText :text="main.statement_paper" />
          </div>
        </section>

        <section class="pt-6 lg:pt-8">
          <h2 class="text-sm font-semibold text-highlighted">
            What is new in it
          </h2>
          <ul
            v-if="novel.length"
            class="mt-2"
          >
            <li
              v-for="n in novel"
              :key="n.id"
              class="border-b border-default last:border-b-0"
            >
              <NuxtLink
                :to="`/${slug}/${n.id}`"
                class="group grid gap-x-8 gap-y-1 py-4 md:grid-cols-[minmax(0,1fr)_9rem]"
                data-novel
              >
                <span class="min-w-0">
                  <span class="block font-medium text-pretty text-highlighted underline-offset-4 group-hover:underline">{{ n.name }}</span>
                  <NodeMathText
                    :text="n.headline ?? n.statement_plain"
                    class="mt-1 block max-w-3xl text-sm/6 text-muted"
                  />
                </span>
                <span class="text-sm/6 text-muted md:text-right">{{ nodeShortRef(n, lookup) === n.name ? capitalize(n.kind) : nodeShortRef(n, lookup) }}</span>
              </NuxtLink>
            </li>
          </ul>
          <p
            v-else
            class="mt-3 text-sm/6 text-muted"
          >
            The map marks no step besides the main theorem as new.
          </p>
        </section>
      </div>

      <div
        ref="rail"
        class="shrink-0 lg:w-72 xl:w-88"
      >
        <aside
          v-if="docked"
          class="sticky top-(--ui-header-height) -ms-6 flex flex-col border-s border-default ps-5 pt-3 pb-4"
          :style="{ height: chatHeight }"
          aria-label="Ask about this paper"
        >
          <ChatPanel />
        </aside>
        <aside
          v-show="!docked"
          class="space-y-3 py-6 lg:py-8"
          aria-label="Ways to read this paper"
        >
          <UPageCard
            v-for="w in ways"
            :key="w.label"
            :to="w.to"
            :title="w.label"
            :description="w.about"
            :ui="{ container: 'p-4 sm:p-4' }"
            data-door
          />
          <p class="text-xs/5 text-muted">
            The plain-English text is model-written and not machine-checked. The paper is the source of truth.
          </p>
        </aside>
      </div>
    </div>
  </PaperShell>
</template>
