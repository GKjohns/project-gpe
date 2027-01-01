<script setup lang="ts">
// Public shell: header, page, footer. A paper's pages use PaperShell instead, with the same header.
</script>

<template>
  <div>
    <SiteHeader />
    <UMain>
      <slot />
    </UMain>
    <SiteFooter />
  </div>
</template>
