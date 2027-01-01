<script setup lang="ts">
// `/[paper]/[node]`: one statement, three ways. No `view` = its own page (what agents and citations link to);
// `?view=proof` = the proof as one list; `?view=paper` = the typeset paper. Proof and Paper keep the selected
// statement's card (or the chat) in a panel on the right.
import { breakpointsTailwind, useBreakpoints, watchDebounced } from '@vueuse/core'
import type { SplitterItem } from '@nuxt/ui'

definePageMeta({
  layout: false,
  // Keyed by paper so moving between statements keeps the chat, scroll and panel sizes.
  key: route => String(route.params.paper),
  // Retired views: the friction report leads to the overview, the graph to the proof list (same statement).
  middleware: [(to) => {
    if (to.params.node === 'friction') {
      return navigateTo(`/${String(to.params.paper)}`, { replace: true })
    }
    if (to.query.view === 'graph') {
      return navigateTo({ path: to.path, query: { view: 'proof' } }, { replace: true })
    }
  }]
})

const route = useRoute()
const toast = useToast()
const { paperSlug, selectedId, cardClosed, select, setQuery } = useSelection()

const { paper, digest, catalog, index, error, ready } = useDigest(paperSlug)
provideDigest({ paper, digest, catalog, index })
await ready

if (error.value || !digest.value) {
  throw createError({ statusCode: error.value?.statusCode ?? 404, statusMessage: error.value?.statusMessage ?? 'Paper not found', fatal: true })
}

const node = computed(() => index.value.byId.get(selectedId.value))
// The statement page has nothing to show for an unknown id; Proof and Paper still do.
if (!node.value && !['proof', 'paper'].includes(String(route.query.view))) {
  throw createError({ statusCode: 404, statusMessage: 'Statement not found', fatal: true })
}

// A node's link preview leads with its plain-English statement; the bare paper falls back to its headline.
// The page title is the statement's name alone (with the paper's it overruns a search result); link previews carry both.
const paperTitle = computed(() => plainMath(digest.value?.title ?? 'Paper'))
const seoTitle = computed(() => node.value ? plainMath(node.value.name) : paperTitle.value)
const shareTitle = computed(() => `${node.value ? `${seoTitle.value} · ` : ''}${paperTitle.value} · Proofmap`)
const seoDescription = computed(() => metaDescription(node.value?.statement_plain || digest.value?.summary?.headline || '') || undefined)
useSeoMeta({
  title: seoTitle,
  description: seoDescription,
  ogTitle: shareTitle,
  ogDescription: seoDescription,
  ogType: 'article',
  twitterTitle: shareTitle,
  twitterDescription: seoDescription
})

const view = computed<'node' | 'proof' | 'paper'>(() => route.query.view === 'paper' ? 'paper' : route.query.view === 'proof' ? 'proof' : 'node')
const openNode = () => setQuery('view', undefined)
// The statement page scrolls with the window, and the page stays mounted between statements.
watch([selectedId, view], () => {
  if (view.value === 'node') {
    window.scrollTo({ top: 0 })
  }
})

// --- chat ------------------------------------------------------------------
// One conversation per paper. On Proof and Paper at xl it is the right panel; anywhere else it is a slideover.
const mounted = ref(false)
onMounted(() => {
  mounted.value = true
})
const breakpoints = useBreakpoints(breakpointsTailwind)
const isLg = breakpoints.greaterOrEqual('lg')
const isXl = breakpoints.greaterOrEqual('xl')
const chatOpen = ref(false)
const chatInline = computed(() => view.value !== 'node' && isXl.value)
const chatSlideover = computed({
  get: () => chatOpen.value && !chatInline.value,
  set: (v: boolean) => {
    chatOpen.value = v
  }
})
const chat = createPaperChat(paperSlug, {
  open: () => {
    chatOpen.value = true
  },
  // A slideover covers the page; a citation click closes it so the statement is visible (the thread stays).
  onCite: () => {
    if (!chatInline.value) {
      chatOpen.value = false
    }
  }
})
providePaperChat(chat)
function clearChat() {
  chat.stop()
  chat.messages.value = []
}
// ?ask=<text> (the overview's Ask, the family page's Ask box): open the chat with the question prefilled.
// Never sent automatically: a shared link shouldn't spend a model call.
onMounted(() => {
  const ask = route.query.ask
  if (ask !== undefined) {
    chatOpen.value = true
    chat.input.value = String(Array.isArray(ask) ? ask[0] ?? '' : ask ?? '')
    setQuery('ask', undefined)
  }
})

// --- right panel -------------------------------------------------------------
// Proof and Paper share a splitter with the statement card (from lg) or the chat (from xl). Widths are px in a
// cookie: the splitter's own auto-save stores percentages, which come back wrong on a different screen.
const splitSizes = useCookie<{ node: number, chat: number }>('digest-split', { default: () => ({ node: 352, chat: 384 }), maxAge: 60 * 60 * 24 * 365 })
const sideSize = reactive({ ...splitSizes.value })
watchDebounced(sideSize, (v) => {
  splitSizes.value = { ...v }
}, { debounce: 300, deep: true })

const side = computed<'node' | 'chat' | null>(() => {
  if (view.value === 'node') {
    return null
  }
  if (chatOpen.value && chatInline.value) {
    return 'chat'
  }
  // Before mount the breakpoint is CSS-only (`hidden lg:flex`), so SSR and hydration agree.
  return node.value && !cardClosed.value && (!mounted.value || isLg.value) ? 'node' : null
})
// Before mount the splitter's inline sizes treat px as flex-grow weights, so the side panel gets a fixed basis
// from --split-side until the splitter measures.
const preMount = computed(() => mounted.value ? '' : 'grow-0! basis-(--split-side)!')
const splitItems = computed<SplitterItem[]>(() => {
  const items: SplitterItem[] = [{ id: 'main', slot: 'main', order: 1, minSize: 30, class: 'min-w-0' }]
  if (side.value === 'node') {
    items.push({ id: 'side-node', slot: 'side-node', order: 2, sizeUnit: 'px', defaultSize: sideSize.node, minSize: 280, maxSize: 640, class: ['hidden lg:flex min-w-0', preMount.value] })
  } else if (side.value === 'chat') {
    items.push({ id: 'side-chat', slot: 'side-chat', order: 2, sizeUnit: 'px', defaultSize: sideSize.chat, minSize: 300, maxSize: 760, class: ['min-w-0', preMount.value] })
  }
  return items
})
function onSplitLayout(layout: number[]) {
  const px = layout[1]
  if (mounted.value && px && side.value) {
    sideSize[side.value] = Math.round(px)
  }
}

// Unknown node id in the URL: fall back to the main theorem.
watch(() => [digest.value, selectedId.value] as const, ([d, id]) => {
  if (d && id && !index.value.byId.has(id) && d.root_ids[0]) {
    toast.add({ title: `No node "${id}" in this paper`, color: 'warning', icon: 'i-lucide-circle-alert' })
    select(d.root_ids[0], { replace: true })
  }
}, { immediate: import.meta.client })
</script>

<template>
  <PaperShell
    :slug="paperSlug"
    :active="view === 'node' ? null : view"
    :node-id="selectedId"
    :fill="view !== 'node'"
    :chat-open="chatOpen"
    @ask="chatOpen = !chatOpen"
  >
    <NodePage
      v-if="view === 'node' && node"
      :node="node"
      class="w-full max-w-3xl flex-1 pt-6 pb-16 lg:pt-8"
    />
    <USplitter
      v-else-if="view !== 'node' && digest"
      id="paper-split"
      :items="splitItems"
      class="min-h-0 flex-1"
      :style="{ '--split-side': `${sideSize[side ?? 'node']}px` }"
      :ui="{ handle: 'hidden lg:block w-px bg-(--ui-border) transition-colors hover:bg-primary data-[resize-handle-state=drag]:bg-primary' }"
      @layout="onSplitLayout"
    >
      <template #main>
        <div class="flex h-full min-h-0 w-full flex-col">
          <GraphProofLog
            v-if="view === 'proof'"
            :nodes="digest.nodes"
            :selected-id="selectedId"
            :root-id="digest.root_ids[0]"
            class="min-h-0 flex-1"
            @select="select"
          />
          <ReaderPaperReader
            v-else
            class="min-h-0 flex-1"
          />
          <!-- Below lg there is no card panel; a strip names the selection and opens its page. -->
          <div
            v-if="node"
            class="flex shrink-0 items-center gap-3 border-t border-default py-1 text-sm lg:hidden"
          >
            <span class="min-w-0 flex-1 truncate font-medium text-highlighted">{{ node.name }}</span>
            <button
              type="button"
              class="min-h-11 cursor-pointer font-semibold text-primary underline-offset-4 hover:underline"
              @click="openNode"
            >
              Open
            </button>
          </div>
        </div>
      </template>

      <template #side-node>
        <aside
          v-if="node"
          class="h-full w-full overflow-y-auto overscroll-contain ps-5 pe-1 pt-3 pb-6 xl:ps-7"
          aria-label="Selected statement"
        >
          <div class="mb-4 flex items-center justify-between gap-3 border-b border-default pb-1.5">
            <p class="text-sm font-medium text-muted">
              Selected
            </p>
            <div class="flex items-center gap-2">
              <button
                type="button"
                class="cursor-pointer text-sm font-semibold text-primary underline-offset-4 hover:underline"
                @click="openNode"
              >
                Open full page
              </button>
              <UButton
                icon="i-lucide-x"
                color="neutral"
                variant="ghost"
                size="xs"
                aria-label="Close (select a statement to reopen)"
                @click="cardClosed = true"
              />
            </div>
          </div>
          <NodePage
            :node="node"
            compact
          />
        </aside>
      </template>

      <template #side-chat>
        <aside
          class="flex h-full w-full flex-col ps-5 pt-3 xl:ps-7"
          aria-label="Ask about this paper"
        >
          <div class="flex shrink-0 items-center justify-between gap-3 border-b border-default pb-1.5">
            <p class="text-sm font-medium text-muted">
              Ask about this paper
            </p>
            <div class="flex items-center gap-1">
              <UButton
                v-if="chat.messages.value.length"
                icon="i-lucide-rotate-ccw"
                color="neutral"
                variant="ghost"
                size="xs"
                aria-label="New conversation"
                @click="clearChat"
              />
              <UButton
                icon="i-lucide-x"
                color="neutral"
                variant="ghost"
                size="xs"
                aria-label="Close chat"
                @click="chatOpen = false"
              />
            </div>
          </div>
          <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain py-4 pe-1">
            <ChatPanel />
          </div>
        </aside>
      </template>
    </USplitter>

    <USlideover
      v-model:open="chatSlideover"
      title="Ask about this paper"
      side="right"
    >
      <template #body>
        <ChatPanel />
      </template>
    </USlideover>
  </PaperShell>
</template>
