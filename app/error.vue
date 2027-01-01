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
      <UError
        :error="{
          statusCode: error.statusCode,
          statusMessage: missing ? 'Page not found' : 'Something went wrong',
          message: missing ? 'There is nothing at this address.' : 'The page did not load. Try again in a moment.'
        }"
      >
        <template #links>
          <UButton
            label="Browse the papers"
            @click="clearError({ redirect: '/papers' })"
          />
          <UButton
            label="Go to the front page"
            color="neutral"
            variant="outline"
            @click="clearError({ redirect: '/' })"
          />
        </template>
      </UError>
    </NuxtLayout>
  </UApp>
</template>
