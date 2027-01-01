<script setup lang="ts">
// A result family: what openai/math says about it and the papers here that belong to it. /papers/49 → 301 /papers/049;
// a family with no finished paper is the same 404 as an unknown one.
import { familyCode } from '#shared/catalog'
import type { FamilyDetail } from '#shared/catalog'

const route = useRoute()
const raw = String(route.params.code)
const notFound = () => createError({ statusCode: 404, statusMessage: 'Family not found', fatal: true })
if (!/^\d{1,3}$/.test(raw)) {
  throw notFound()
}
const code = familyCode(Number(raw))
if (code !== raw) {
  await navigateTo({ path: `/papers/${code}`, query: route.query }, { redirectCode: 301, replace: true })
}

const { data: family, error } = await useFetch<FamilyDetail>(`/api/v1/families/${code}`, { key: `family-${code}`, headers: { 'x-proofmap-site': '1' } })
if (error.value || !family.value) {
  throw notFound()
}
const f = computed(() => family.value!)
const leanUrl = computed(() => leanDocUrl(f.value.description))
const facts = (m: FamilyDetail['manuscripts'][number]) => [
  formatDay(m.publishedOn),
  m.digest.pages ? `${m.digest.pages} pages` : '',
  `${m.digest.counts.nodes} statements`,
  m.hasLean ? 'Lean formalization' : ''
].filter(Boolean).join(', ')

// Numbered, since a family often shares its title with its one paper.
const seoTitle = computed(() => `Family ${code}: ${plainMath(indexProse(f.value.title))}`)
const seoDescription = computed(() => metaDescription(indexProse(f.value.description)))
useSeoMeta({
  title: seoTitle,
  description: seoDescription,
  ogTitle: () => `${seoTitle.value} · Proofmap`,
  ogDescription: seoDescription,
  twitterTitle: () => `${seoTitle.value} · Proofmap`,
  twitterDescription: seoDescription
})
</script>

<template>
  <UContainer class="pb-6">
    <!-- eslint-disable vue/no-v-html -- inlineMathHtml escapes the prose; only KaTeX markup is raw. -->
    <header class="border-b border-default pt-8 pb-8">
      <UBreadcrumb
        :items="[{ label: f.discipline, to: `/papers#${f.disciplineSlug}` }, { label: `Family ${f.code}` }]"
        :ui="{ link: 'font-normal' }"
      />
      <h1
        class="mt-2 max-w-4xl text-3xl font-semibold tracking-tight text-pretty text-highlighted"
        v-html="inlineMathHtml(indexProse(f.title))"
      />
      <NodeMathText
        :text="indexProse(f.description)"
        class="mt-3 block max-w-3xl text-base/7 text-muted"
      />
    </header>

    <section
      v-for="m in f.manuscripts"
      :key="m.dir"
      class="grid gap-x-12 gap-y-6 border-b border-default py-6 last:border-b-0 lg:grid-cols-[minmax(0,1fr)_18rem] lg:py-8"
      data-manuscript
    >
      <div class="min-w-0">
        <h2 class="max-w-3xl text-lg font-semibold text-pretty">
          <NuxtLink
            :to="`/${m.digest.slug}`"
            class="text-highlighted underline-offset-4 hover:underline"
          ><span v-html="inlineMathHtml(m.title)" /></NuxtLink>
        </h2>
        <p class="mt-1 text-sm/6 text-muted">
          {{ facts(m) }}
        </p>
        <h3 class="mt-6 mb-1 text-sm font-semibold text-highlighted">
          Abstract
        </h3>
        <NodeMathText
          :text="indexProse(m.abstract)"
          class="block max-w-3xl text-sm/6"
        />
      </div>
      <div class="flex flex-col items-start gap-1 self-start">
        <UButton
          :to="`/${m.digest.slug}`"
          label="Open the paper"
          trailing-icon="i-lucide-arrow-right"
          class="mb-2"
        />
        <UButton
          v-for="l in [
            { label: 'PDF on GitHub', to: m.pdfUrl },
            { label: 'LaTeX source', to: m.sourceUrl },
            ...(m.hasLean && leanUrl ? [{ label: 'About the Lean formalization', to: leanUrl }] : []),
            ...(f.reasoningTrace ? [{ label: 'OpenAI\'s reasoning trace (PDF)', to: f.reasoningTrace }] : [])
          ]"
          :key="l.label"
          :to="l.to"
          :label="l.label"
          target="_blank"
          trailing-icon="i-lucide-arrow-up-right"
          color="neutral"
          variant="link"
          class="px-0"
        />
      </div>
    </section>
  </UContainer>
</template>
