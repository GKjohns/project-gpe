<script setup lang="ts">
// Public shell: the site bar, the page, the colophon. A paper's pages use PaperShell instead, with the same bar.
</script>

<template>
  <div>
    <header class="sticky top-0 z-50 bg-default">
      <UContainer>
        <SiteBar />
      </UContainer>
    </header>

    <UMain>
      <slot />
    </UMain>

    <SiteFooter />
  </div>
</template>
