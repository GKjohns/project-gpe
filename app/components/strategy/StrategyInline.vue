<script setup lang="ts">
// One line of text with inline math, for buttons and headings (MathText renders a block).
const props = defineProps<{ text: string }>()
const ctx = injectDigest()
const html = computed(() => inlineMathHtml(props.text, ctx?.digest.value?.macros))
</script>

<template>
  <!-- eslint-disable-next-line vue/no-v-html -- prose is escaped in inlineMathHtml; the rest is KaTeX output -->
  <span v-html="html" />
</template>
