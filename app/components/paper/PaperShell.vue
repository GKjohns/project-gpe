<script lang="ts">
</script>

<script setup lang="ts">
// Every page of a paper: the masthead over one view, at the same width and place. `fill` views (Strategy, Proof,
// Paper) take the window and scroll inside it; the rest scroll as a page and end in the colophon. The chat is a
// slideover here wherever the view doesn't dock it in its own right-hand column.
import { useEventListener } from '@vueuse/core'

export type PaperTab = 'overview' | 'strategy' | 'proof' | 'paper'

defineProps<{
  slug: string
  active: PaperTab | null
  nodeId: string
  /** `lg` fills from lg up and scrolls as a page below it. */
  fill?: boolean | 'lg'
}>()

const chat = injectPaperChat()
const slideover = computed({
  get: () => !!chat?.floating.value,
  set: (v: boolean) => {
    if (!v) {
      chat?.close()
    }
  }
})
const content = {
  // ChatPanel focuses the prompt itself, except on phones.
  onOpenAutoFocus: (e: Event) => {
    e.preventDefault()
    const el = e.target as HTMLElement
    if (!el.contains(document.activeElement)) {
      el.focus({ preventScroll: true })
    }
  },
  onCloseAutoFocus: (e: Event) => {
    e.preventDefault()
    focusAskButton()
  }
}

// A phone's keyboard covers the bottom of a fixed panel; keep the slideover, and so its prompt, in the part still visible.
const visible = ref<{ flex: string, height: string, marginTop: string }>()
function fitKeyboard() {
  const v = window.visualViewport
  visible.value = v && v.scale === 1 && window.innerHeight - v.height > 80
    ? { flex: 'none', height: `${v.height}px`, marginTop: `${v.offsetTop}px` }
    : undefined
}
useEventListener(() => import.meta.client ? window.visualViewport : null, ['resize', 'scroll'], fitKeyboard)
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
          :fill="fill === true"
        >
          <template #tools>
            <slot name="tools" />
          </template>
        </PaperMasthead>
        <slot />
      </UContainer>
    </div>
    <SiteFooter v-if="!fill" />

    <USlideover
      v-model:open="slideover"
      title="Ask about this paper"
      description="A chat about this paper"
      :content="content"
    >
      <template #content>
        <ChatPanel
          class="p-4 pt-2.5 sm:px-5"
          :style="visible"
        />
      </template>
    </USlideover>
  </div>
</template>
