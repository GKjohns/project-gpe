<script lang="ts">
export type PaperTab = 'overview' | 'strategy' | 'proof' | 'paper'
</script>

<script setup lang="ts">
// Every page of a paper: the masthead over one view, at the same width and place. `fill` views (Strategy, Proof,
// Paper) take the window and scroll inside it; the rest scroll as a page and end in the colophon.
withDefaults(defineProps<{
  slug: string
  active: PaperTab | null
  nodeId: string
  /** `lg` fills from lg up and scrolls as a page below it. */
  fill?: boolean | 'lg'
  chatOpen?: boolean
}>(), { chatOpen: undefined })
defineEmits<{ ask: [] }>()
</script>

<template>
  <div>
    <div
      class="flex flex-col"
      :class="fill === 'lg' ? 'min-h-dvh lg:h-dvh lg:overflow-hidden' : fill ? 'h-dvh overflow-hidden' : 'min-h-dvh'"
    >
      <SiteHeader
        shortcut="meta_shift_k"
        class="shrink-0"
      />
      <UContainer
        class="flex min-h-0 w-full flex-1 flex-col"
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
    </div>
    <SiteFooter v-if="!fill" />
  </div>
</template>
