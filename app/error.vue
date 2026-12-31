<script setup lang="ts">
// Any fatal error, in the public shell. A hidden paper and one that never existed read the same.
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const missing = computed(() => props.error.statusCode === 404)
useHead({ htmlAttrs: { lang: 'en' } })
useSeoMeta({ title: () => `${missing.value ? 'Page not found' : 'Something went wrong'} · Proofmap`, robots: 'noindex' })
</script>

<template>
  <UApp>
    <NuxtLayout name="default">
      <UContainer class="py-16 sm:py-24">
        <p class="eyebrow">
          Error {{ error.statusCode }}
        </p>
        <h1 class="mt-2 font-serif text-4xl/11 tracking-tight text-highlighted sm:text-5xl/14">
          {{ missing ? 'Page not found' : 'Something went wrong' }}
        </h1>
        <p class="mt-4 max-w-lg text-base/7 text-pretty text-toned">
          {{ missing ? 'There is nothing at this address.' : 'The page did not load. Try again in a moment.' }}
        </p>
        <p class="mt-8 flex gap-7">
          <button
            type="button"
            class="text-link"
            @click="clearError({ redirect: '/papers' })"
          >
            Browse the papers
          </button>
          <button
            type="button"
            class="text-link"
            @click="clearError({ redirect: '/' })"
          >
            Go to the front page
          </button>
        </p>
      </UContainer>
    </NuxtLayout>
  </UApp>
</template>
