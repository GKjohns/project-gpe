<script setup lang="ts">
// The paper's masthead over the Strategy view: site bar, title, and the same views as PaperNavbar as text tabs.
defineProps<{
  slug: string
  title: string
  nodeId: string
  discipline?: { name: string, slug: string }
  family?: { code: string }
  facts: string[]
}>()
</script>

<template>
  <div class="shrink-0">
    <div class="flex h-12 items-center gap-6 border-b border-inverted text-sm text-highlighted">
      <NuxtLink
        to="/"
        aria-label="Proofmap home"
        class="shrink-0"
      >
        <AppLogo />
      </NuxtLink>
      <NuxtLink
        to="/papers"
        class="underline-offset-4 hover:underline"
      >Papers</NuxtLink>
      <NuxtLink
        to="/#disciplines"
        class="underline-offset-4 hover:underline max-sm:hidden"
      >Disciplines</NuxtLink>
      <NuxtLink
        to="/papers?focus=1"
        class="ms-auto underline-offset-4 hover:underline"
      ><span class="max-sm:hidden">Search papers</span><UIcon
        name="i-lucide-search"
        class="size-4 align-middle sm:hidden"
        aria-label="Search papers"
      /></NuxtLink>
      <UColorModeButton
        size="sm"
        class="-ms-3"
      />
    </div>
    <div class="flex flex-wrap items-baseline justify-between gap-x-6 pt-2.5">
      <p class="text-xs font-semibold tracking-widest text-ref-pencil uppercase">
        <NuxtLink
          v-if="discipline"
          :to="`/papers?discipline=${discipline.slug}`"
          class="underline-offset-4 hover:underline"
        >{{ discipline.name }}</NuxtLink>
        <template v-if="family">
          <span class="px-2">/</span><NuxtLink
            :to="`/papers/${family.code}`"
            class="underline-offset-4 hover:underline"
          >Family {{ family.code }}</NuxtLink>
        </template>
      </p>
      <p class="text-[13px] text-ref-pencil max-sm:hidden">
        {{ facts.join('  ·  ') }}
      </p>
    </div>
    <h1 class="font-serif text-[26px]/8 tracking-tight text-pretty text-highlighted lg:text-3xl/9">
      {{ title }}
    </h1>
    <div class="flex items-end justify-between gap-4 border-b border-default max-sm:flex-col max-sm:items-stretch max-sm:gap-0">
      <nav
        aria-label="Views of this paper"
        class="flex gap-5 overflow-x-auto text-sm text-highlighted"
      >
        <NuxtLink
          v-for="t in [
            { label: 'Overview', to: `/${slug}` },
            { label: 'Strategy', to: '' },
            { label: 'Tree', to: `/${slug}/${nodeId}` },
            { label: 'Proof', to: `/${slug}/${nodeId}?view=proof` },
            { label: 'Graph', to: `/${slug}/${nodeId}?view=graph` },
            { label: 'Paper', to: `/${slug}/${nodeId}?view=paper` }
          ]"
          :key="t.label"
          :to="t.to || $route.fullPath"
          class="-mb-px shrink-0 border-b-3 pt-2 pb-1.5 max-lg:py-3"
          active-class=""
          exact-active-class=""
          :class="t.to ? 'border-transparent hover:border-line-pencil' : 'border-accent-pencil font-semibold text-accent-pencil'"
          :aria-current="t.to ? undefined : 'page'"
        >{{ t.label }}</NuxtLink>
      </nav>
      <div class="flex shrink-0 items-center gap-5 pb-1 text-sm text-highlighted">
        <slot name="tools" />
        <NuxtLink
          :to="`/${slug}/${nodeId}?ask=`"
          class="underline-offset-4 hover:underline max-lg:py-3"
        >Ask about this paper</NuxtLink>
      </div>
    </div>
  </div>
</template>
