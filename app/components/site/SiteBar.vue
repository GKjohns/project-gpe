<script setup lang="ts">
// The one site bar: over the paper masthead and at the top of every other public page.
const LINK = 'underline-offset-4 hover:underline'
</script>

<template>
  <div class="flex h-(--ui-header-height) shrink-0 items-center gap-6 border-b border-inverted text-sm text-highlighted">
    <NuxtLink
      to="/"
      aria-label="Proofmap home"
      class="shrink-0"
    >
      <AppLogo />
    </NuxtLink>
    <NuxtLink
      to="/papers"
      :class="LINK"
    >Papers</NuxtLink>
    <NuxtLink
      to="/#disciplines"
      :class="LINK"
      class="max-sm:hidden"
    >Disciplines</NuxtLink>
    <NuxtLink
      to="/papers?focus=1"
      :class="LINK"
      class="ms-auto"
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
</template>
