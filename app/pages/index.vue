<script setup lang="ts">
// Landing: the site shows its own work. A real figure from one of the papers, that paper's argument as the Strategy
// view draws it, then the papers and the subject index as plain ruled lists.
import type { PublicPaperItem } from '#shared/api'
import { unitDistance } from '#shared/strategies/unit-distance'

useSeoMeta({ title: 'Proofmap' })

const STRATEGY_SLUG = 'unit-distance'
const SHOWN = 6

// Lazy: a client navigation shows the page at once and skeletons fill in; SSR still renders the data.
const { data: papers, status } = useFetch<PublicPaperItem[]>('/api/papers', { key: 'landing-papers', lazy: true })

const loading = computed(() => status.value === 'idle' || status.value === 'pending')
const subjects = computed(() => papersBySubject(papers.value ?? []))
const H2 = 'font-serif text-3xl/9 tracking-tight text-balance text-highlighted sm:text-4xl/11'
</script>

<template>
  <UContainer>
    <section class="grid items-center gap-x-16 gap-y-12 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,31rem)] lg:py-14">
      <div>
        <h1 class="font-serif text-6xl tracking-tight text-highlighted sm:text-7xl xl:text-8xl">
          Follow<br>the proof.
        </h1>
        <p class="mt-7 max-w-lg text-lg/8 text-pretty text-toned">
          OpenAI has published hundreds of machine-written math manuscripts. Proofmap takes some of them apart, one statement at a time, so you can see what each result says and what it rests on.
        </p>
        <div class="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
          <UButton
            :to="`/${STRATEGY_SLUG}?view=strategy`"
            label="See how one proof works"
            trailing-icon="i-lucide-arrow-right"
            size="xl"
            color="neutral"
            class="rounded-none"
          />
          <NuxtLink
            to="/papers"
            class="text-link"
          >Browse the papers</NuxtLink>
        </div>
      </div>
      <LandingUnitDistances class="w-full max-lg:max-w-xl" />
    </section>

    <section class="grid gap-x-12 gap-y-8 border-t border-inverted py-14 lg:grid-cols-[minmax(0,1fr)_40rem] lg:py-20">
      <div>
        <h2 :class="H2">
          The argument first, then the details
        </h2>
        <p class="mt-5 max-w-md text-base/7 text-pretty text-toned">
          This is the unit-distance proof: 53 pages in seven steps. Pick any step to see what it does. Pick an arrow to see why the next step is allowed.
        </p>
        <p class="mt-4 max-w-md text-base/7 text-pretty text-toned">
          Underneath, every theorem, lemma and claim has a page of its own, with the paper's words, a plain-English version and a link to the source.
        </p>
      </div>
      <LandingStrategyPreview
        :strategy="unitDistance"
        :slug="STRATEGY_SLUG"
        class="min-w-0"
      />
    </section>

    <section class="border-t border-inverted py-14 lg:py-20">
      <div class="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
        <h2 :class="H2">
          Papers you can read this way
        </h2>
        <NuxtLink
          v-if="papers && papers.length > SHOWN"
          to="/papers"
          class="text-link"
        >All {{ papers.length }} papers</NuxtLink>
      </div>
      <ul class="mt-8 border-t border-default">
        <template v-if="loading">
          <li
            v-for="n in SHOWN"
            :key="n"
            class="border-b border-default py-5"
          >
            <USkeleton class="h-14" />
          </li>
        </template>
        <SitePaperRow
          v-for="p in papers?.slice(0, SHOWN)"
          :key="p.slug"
          :paper="p"
          subject
        />
      </ul>
    </section>

    <section
      v-if="subjects.length"
      id="disciplines"
      class="scroll-mt-(--ui-header-height) border-t border-inverted py-14 lg:py-20"
    >
      <h2 :class="H2">
        Index of subjects
      </h2>
      <p class="mt-4 max-w-xl text-base/7 text-pretty text-toned">
        Every paper on Proofmap, by field.
      </p>
      <ul class="mt-8 gap-x-14 sm:columns-2 lg:columns-3">
        <li
          v-for="s in subjects"
          :key="s.slug"
          class="break-inside-avoid"
        >
          <NuxtLink
            :to="`/papers#${s.slug}`"
            class="flex items-baseline gap-2 py-1.5 text-highlighted hover:text-primary"
          >
            <span>{{ s.name }}</span>
            <span
              class="min-w-4 flex-1 border-b border-dotted border-line-pencil"
              aria-hidden="true"
            />
            <span class="text-ref-pencil tabular-nums">{{ s.papers.length }}</span>
          </NuxtLink>
        </li>
      </ul>
    </section>

    <section class="grid gap-x-12 gap-y-4 border-t border-inverted py-14 lg:grid-cols-2">
      <h2 class="font-serif text-2xl/8 tracking-tight text-highlighted">
        Reading with an AI?
      </h2>
      <p class="max-w-xl text-base/7 text-pretty text-toned">
        Give it <a
          href="/llms.txt"
          class="text-link"
        >proofmap.ink/llms.txt</a>. It can read the same maps, proofs and sources you can, over plain HTTP or <a
          href="/api/mcp"
          class="text-link"
        >MCP</a>, with no key.
      </p>
    </section>
  </UContainer>
</template>
