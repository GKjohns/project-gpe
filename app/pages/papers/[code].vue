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

const seoTitle = computed(() => plainMath(indexProse(f.value.title)))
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
    <header class="border-b border-default pt-2.5 pb-6 lg:pb-8">
      <p class="eyebrow">
        <NuxtLink
          :to="`/papers#${f.disciplineSlug}`"
          class="underline-offset-4 hover:underline"
        >{{ f.discipline }}</NuxtLink>
        <span class="px-2">/</span>Family {{ f.code }}
      </p>
      <h1
        class="mt-1 max-w-5xl font-serif text-[26px]/8 tracking-tight text-pretty text-highlighted lg:text-3xl/9"
        v-html="inlineMathHtml(indexProse(f.title))"
      />
      <NodeMathText
        :text="indexProse(f.description)"
        class="mt-4 block max-w-3xl text-base/7 text-toned"
      />
    </header>

    <section
      v-for="m in f.manuscripts"
      :key="m.dir"
      class="grid gap-x-12 gap-y-6 border-b border-default py-6 last:border-b-0 lg:grid-cols-[minmax(0,1fr)_18rem] lg:py-8"
      data-manuscript
    >
      <div class="min-w-0">
        <h2 class="max-w-3xl font-serif text-2xl/8 tracking-tight text-pretty">
          <NuxtLink
            :to="`/${m.digest.slug}`"
            class="text-highlighted underline-offset-4 hover:text-primary hover:underline"
          ><span v-html="inlineMathHtml(m.title)" /></NuxtLink>
        </h2>
        <p class="mt-1 text-sm/6 text-ref-pencil">
          {{ facts(m) }}
        </p>
        <h3 class="eyebrow mt-6 mb-2">
          Abstract
        </h3>
        <NodeMathText
          :text="indexProse(m.abstract)"
          class="block max-w-3xl text-base/7 text-toned"
        />
      </div>
      <ul class="self-start border-t border-default text-[15px]/6 text-highlighted">
        <li class="border-b border-default">
          <NuxtLink
            :to="`/${m.digest.slug}`"
            class="group flex items-center justify-between gap-3 py-3 font-serif text-2xl/[1.2] hover:text-primary"
          >
            Open the paper
            <UIcon
              name="i-lucide-arrow-right"
              class="size-5 shrink-0 text-primary"
            />
          </NuxtLink>
        </li>
        <li
          v-for="l in [
            { label: 'PDF on GitHub', to: m.pdfUrl },
            { label: 'LaTeX source', to: m.sourceUrl },
            ...(m.hasLean && leanUrl ? [{ label: 'About the Lean formalization', to: leanUrl }] : []),
            ...(f.reasoningTrace ? [{ label: 'OpenAI\'s reasoning trace (PDF)', to: f.reasoningTrace }] : [])
          ]"
          :key="l.label"
          class="border-b border-default"
        >
          <NuxtLink
            :to="l.to"
            target="_blank"
            class="flex items-center justify-between gap-3 py-2.5 underline-offset-4 hover:text-primary hover:underline"
          >
            {{ l.label }}
            <UIcon
              name="i-lucide-arrow-up-right"
              class="size-4 shrink-0 text-ref-pencil"
            />
          </NuxtLink>
        </li>
      </ul>
    </section>
  </UContainer>
</template>
