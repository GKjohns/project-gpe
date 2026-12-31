<script lang="ts">
export type PaperTab = 'overview' | 'strategy' | 'proof' | 'paper'
</script>

<script setup lang="ts">
// Every page of a paper: the masthead over one view, at the same width and place. `fill` views (Strategy, Proof,
// Paper) take the window and scroll inside it; the rest scroll as a page and end in the colophon.
defineProps<{
  slug: string
  active: PaperTab | null
  nodeId: string
  /** `lg` fills from lg up and scrolls as a page below it. */
  fill?: boolean | 'lg'
  chatOpen?: boolean
}>()
defineEmits<{ ask: [] }>()
</script>

<template>
  <div>
    <UContainer
      class="flex flex-col"
      :class="fill === 'lg' ? 'min-h-dvh lg:h-dvh lg:overflow-hidden' : fill ? 'h-dvh overflow-hidden' : 'min-h-dvh'"
      data-paper-shell
    >
      <PaperMasthead
        :slug="slug"
        :active="active"
        :node-id="nodeId"
        :chat-open="chatOpen"
        :fill="fill === true"
        @ask="$emit('ask')"
      >
        <template #tools>
          <slot name="tools" />
        </template>
      </PaperMasthead>
      <slot />
    </UContainer>
    <SiteFooter v-if="!fill" />
  </div>
</template>
