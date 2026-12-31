<script setup lang="ts">
// `/[paper]`: the paper overview: what it proves, the main theorem and what is new in it, with the ways in beside them.
// `?view=strategy` swaps in the Strategy view (shared/strategies).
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
const seoDescription = computed(() => metaDescription(headlineText.value || proves.value.text || catalog.value?.family.description || '') || undefined)
useSeoMeta({
  title: () => digest.value?.title ?? slug,
  description: seoDescription,
  ogTitle: () => `${digest.value?.title ?? slug} · Proofmap`,
  ogDescription: seoDescription,
  ogType: 'article',
  twitterTitle: () => `${digest.value?.title ?? slug} · Proofmap`,
  twitterDescription: seoDescription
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
      class="flex flex-1 max-lg:flex-col lg:gap-7"
    >
      <div class="min-w-0 flex-1 pb-12">
        <section
          class="border-b border-default py-6 lg:py-8"
          data-proves
        >
          <h2 class="eyebrow mb-3">
            What this paper proves
            <span
              v-if="proves.fallback"
              class="font-normal tracking-normal normal-case"
            >, {{ catalog?.manuscript.abstract ? 'from the abstract' : 'the main theorem in plain English' }}</span>
          </h2>
          <NodeMathText
            :text="proves.text"
            class="max-w-3xl font-serif text-xl/[1.5] text-highlighted sm:text-2xl/[1.45]"
          />
        </section>

        <section class="border-b border-default py-6 lg:py-8">
          <div class="mb-3 flex flex-wrap items-baseline justify-between gap-x-4">
            <h2 class="eyebrow">
              Main theorem
            </h2>
            <span class="text-[13px] text-ref-pencil">
              {{ nodeTitle(main, lookup) }}<template v-if="main.paper_ref.page">, page {{ main.paper_ref.page }}</template>
            </span>
          </div>
          <NuxtLink
            :to="`/${slug}/${main.id}`"
            class="text-lg font-semibold text-highlighted underline-offset-4 hover:text-primary hover:underline"
            data-main-theorem
          >{{ main.name }}</NuxtLink>
          <NodeMathText
            :text="main.statement_plain"
            class="mt-2 block max-w-3xl text-base/7 text-toned"
          />
          <div class="mt-4 max-w-3xl overflow-x-auto overflow-y-hidden border-s border-line-pencil ps-4 text-[15px]/6 text-highlighted">
            <NodeMathText :text="main.statement_paper" />
          </div>
        </section>

        <section class="pt-6 lg:pt-8">
          <h2 class="eyebrow">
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
                  <span class="block font-medium text-pretty text-highlighted underline-offset-4 group-hover:text-primary group-hover:underline">{{ n.name }}</span>
                  <NodeMathText
                    :text="n.headline ?? n.statement_plain"
                    class="mt-1 block max-w-3xl text-[15px]/6 text-toned"
                  />
                </span>
                <span class="text-sm/6 text-ref-pencil md:text-right">{{ nodeShortRef(n, lookup) === n.name ? capitalize(n.kind) : nodeShortRef(n, lookup) }}</span>
              </NuxtLink>
            </li>
          </ul>
          <p
            v-else
            class="mt-3 text-[15px]/6 text-toned"
          >
            The map marks no step besides the main theorem as new.
          </p>
        </section>
      </div>

      <aside
        class="shrink-0 border-default py-6 max-lg:border-t lg:w-72 lg:border-s lg:ps-5 lg:py-8 xl:w-[404px] xl:ps-7"
        aria-label="Ways to read this paper"
      >
        <p class="eyebrow border-b border-default pb-2.5">
          Ways in
        </p>
        <ul>
          <li
            v-for="w in ways"
            :key="w.label"
            class="border-b border-default"
          >
            <NuxtLink
              :to="w.to"
              class="group block py-4"
              data-door
            >
              <span class="flex items-center justify-between gap-3 font-serif text-2xl/[1.2] text-highlighted group-hover:text-primary">
                {{ w.label }}
                <UIcon
                  name="i-lucide-arrow-right"
                  class="size-5 shrink-0 text-primary"
                />
              </span>
              <span class="mt-1.5 block text-[15px]/6 text-toned">{{ w.about }}</span>
            </NuxtLink>
          </li>
        </ul>
        <p class="mt-4 text-[13px]/5 text-muted">
          The plain-English text is model-written and not machine-checked. The paper is the source of truth.
        </p>
      </aside>
    </div>
  </PaperShell>
</template>
