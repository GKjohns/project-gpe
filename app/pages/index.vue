<script setup lang="ts">
// Landing: search first, then every paper by subject.
import type { PublicPaperItem } from '#shared/api'

useSeoMeta({ title: 'Proofmap' })

const SUGGESTIONS = ['prime', 'polytopes', 'circuit']

// Lazy: a client navigation shows the page at once and skeletons fill in; SSR still renders the data.
const { data, status } = useFetch<PublicPaperItem[]>('/api/papers', { key: 'landing-papers', lazy: true })
const papers = computed(() => data.value ?? [])
const loading = computed(() => status.value === 'idle' || status.value === 'pending')
const subjects = computed(() => papersBySubject(papers.value))
const recent = computed(() => [...papers.value].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5))

const total = (get: (p: PublicPaperItem) => number) => papers.value.reduce((n, p) => n + get(p), 0).toLocaleString('en-US')
const stats = computed(() => [
  { label: 'Papers', value: total(() => 1) },
  { label: 'Statements', value: total(p => p.counts.nodes) },
  { label: 'Pages', value: total(p => p.pages ?? 0) },
  { label: 'With Lean files', value: total(p => p.hasLean ? 1 : 0) }
])

const search = useTemplateRef<{ search: (word: string) => void }>('search')
</script>

<template>
  <UContainer>
    <section class="grid items-center gap-x-16 gap-y-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:py-10">
      <div>
        <h1 class="font-hero text-5xl/[1.02] font-medium tracking-tight text-highlighted sm:text-6xl/[1.02] xl:text-7xl/[1.02]">
          Look up a <span class="whitespace-nowrap">machine-written</span> proof
        </h1>
        <p class="mt-5 max-w-lg text-base text-pretty text-muted sm:text-lg">
          OpenAI's math papers, one statement at a time: what each says in plain English, what it rests on, and where it is in the source.
        </p>
        <SitePaperSearch
          ref="search"
          :papers="papers"
          class="mt-8 max-w-xl"
        />
        <div class="mt-3 flex flex-wrap items-center gap-2">
          <UButton
            v-for="word in SUGGESTIONS"
            :key="word"
            :label="word"
            color="neutral"
            variant="soft"
            size="xs"
            @click="search?.search(word)"
          />
          <UButton
            to="/unit-distance?view=strategy"
            label="See how one proof works"
            trailing-icon="i-lucide-arrow-right"
            color="neutral"
            variant="link"
            size="xs"
          />
        </div>
      </div>
      <LandingTrefoil class="mx-auto w-full max-w-md lg:max-w-none" />
    </section>

    <div class="grid gap-x-16 gap-y-12 border-t border-default py-12 lg:grid-cols-[minmax(0,1fr)_16rem]">
      <section
        id="disciplines"
        class="scroll-mt-20"
      >
        <h2 class="text-xl font-semibold tracking-tight text-highlighted">
          Papers by subject
        </h2>
        <USkeleton
          v-if="loading && !papers.length"
          class="mt-6 h-96"
        />
        <div class="mt-6 gap-x-12 sm:columns-2">
          <div
            v-for="s in subjects"
            :key="s.slug"
            class="mb-10 break-inside-avoid"
          >
            <h3 class="border-b border-default pb-2 font-semibold text-highlighted">
              <NuxtLink
                :to="`/papers#${s.slug}`"
                class="flex items-baseline justify-between gap-4 underline-offset-4 hover:underline"
              >{{ s.name }}<span class="text-sm font-normal text-muted tabular-nums">{{ s.papers.length }}</span></NuxtLink>
            </h3>
            <ul class="mt-3 space-y-2 text-sm">
              <li
                v-for="p in s.papers"
                :key="p.slug"
              >
                <NuxtLink
                  :to="`/${p.slug}`"
                  class="text-pretty text-toned underline-offset-4 hover:text-highlighted hover:underline"
                >{{ plainMath(p.title) }}</NuxtLink>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <aside class="space-y-10 lg:pt-13">
        <section>
          <h2 class="border-b border-default pb-2 font-semibold text-highlighted">
            On Proofmap
          </h2>
          <dl class="mt-3 space-y-2 text-sm">
            <div
              v-for="s in stats"
              :key="s.label"
              class="flex justify-between gap-4"
            >
              <dt class="text-muted">
                {{ s.label }}
              </dt>
              <dd class="font-medium text-highlighted tabular-nums">
                {{ s.value }}
              </dd>
            </div>
          </dl>
        </section>
        <section>
          <h2 class="border-b border-default pb-2 font-semibold text-highlighted">
            Recently updated
          </h2>
          <ul class="mt-3 space-y-3 text-sm">
            <li
              v-for="p in recent"
              :key="p.slug"
            >
              <NuxtLink
                :to="`/${p.slug}`"
                class="text-pretty text-toned underline-offset-4 hover:text-highlighted hover:underline"
              >{{ plainMath(p.title) }}</NuxtLink>
              <span class="block text-muted">{{ formatDay(p.updatedAt.slice(0, 10)) }}</span>
            </li>
          </ul>
        </section>
      </aside>
    </div>
  </UContainer>
</template>
