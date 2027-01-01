<script setup lang="ts">
// The paper's conversation: header, thread and prompt. It fills whatever holds it, a view's right-hand column or
// PaperShell's slideover; only the thread scrolls.
import type { UIMessage } from 'ai'
import { useClipboard, useResizeObserver } from '@vueuse/core'

const chat = injectPaperChat()
if (!chat) {
  throw new Error('ChatPanel needs a usePaperChat() ancestor')
}
provideOpenCited(chat)
const { messages, status, error, input, sendMessage, stop, regenerate, wantsFocus } = chat

const SUGGESTIONS = [
  'What does the main theorem say?',
  'How does the proof work?',
  'What is new in this paper?'
]

const busy = computed(() => status.value === 'submitted' || status.value === 'streaming')

const { copy } = useClipboard({ legacy: true })
// Under each answer: copy, and regenerate (also the way back after Stop, when the submit button is plain Send again).
const assistantActions = computed(() => busy.value
  ? []
  : [
      { label: 'Copy', icon: 'i-lucide-copy', onClick: (_: MouseEvent, m: UIMessage) => copy(m.parts.map(p => p.type === 'text' ? p.text : '').join('')) },
      { label: 'Regenerate', icon: 'i-lucide-rotate-cw', onClick: (_: MouseEvent, m: UIMessage) => regenerate({ messageId: m.id }) }
    ])
const sides = computed(() => ({
  user: { side: 'right' as const, variant: 'soft' as const, ui: { content: 'text-sm' } },
  assistant: { side: 'left' as const, variant: 'naked' as const, ui: { content: 'text-sm' }, actions: assistantActions.value }
}))

function send(text: string) {
  const t = text.trim()
  if (!t || busy.value) {
    return
  }
  sendMessage({ text: t })
  input.value = ''
}

// Keeps the newest text in view until the reader scrolls up. Done here and not by UChatMessages: its scrollIntoView for
// a new question would move the page under a docked panel too, and it stops before the last of an answer has rendered.
const thread = useTemplateRef<HTMLElement>('thread')
const content = useTemplateRef<HTMLElement>('content')
let following = true
let lastTop = 0
function toBottom() {
  if (following && thread.value && messages.value.length) {
    thread.value.scrollTop = thread.value.scrollHeight
  }
}
function onScroll() {
  const el = thread.value
  // A last scroll event can arrive as the panel closes.
  if (!el) {
    return
  }
  const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 40
  following = atBottom || (following && el.scrollTop >= lastTop)
  lastTop = el.scrollTop
}
useResizeObserver([thread, content], toBottom)
watch(status, (s) => {
  if (s === 'submitted') {
    following = true
    toBottom()
  }
}, { flush: 'post' })

const prompt = useTemplateRef('prompt')
function takeFocus() {
  if (!wantsFocus.value) {
    return
  }
  wantsFocus.value = false
  // On a phone focus would bring up the keyboard over the suggestions.
  if (!window.matchMedia('(pointer: coarse), (max-width: 639px)').matches) {
    prompt.value?.textareaRef?.focus({ preventScroll: true })
  }
}
onMounted(takeFocus)
watch(wantsFocus, takeFocus, { flush: 'post' })

function onEscape(e: KeyboardEvent) {
  // The slideover handles its own. Claimed here so Strategy doesn't also drop its selection.
  if (chat!.docked.value && !e.isComposing) {
    e.preventDefault()
    close()
  }
}
function close() {
  chat!.close()
  focusAskButton()
}
</script>

<template>
  <div
    class="flex min-h-0 flex-1 flex-col"
    data-chat-panel
    @keydown.esc="onEscape"
  >
    <header class="flex shrink-0 items-center justify-between gap-3 border-b border-default pb-1.5">
      <h2 class="text-sm font-medium text-muted">
        Ask about this paper
      </h2>
      <div class="flex items-center gap-1 max-sm:gap-2">
        <UButton
          v-if="messages.length"
          icon="i-lucide-rotate-ccw"
          color="neutral"
          variant="ghost"
          size="xs"
          class="max-sm:p-2.5"
          aria-label="New conversation"
          title="New conversation"
          @click="chat.clear()"
        />
        <UButton
          icon="i-lucide-x"
          color="neutral"
          variant="ghost"
          size="xs"
          class="max-sm:p-2.5"
          aria-label="Close chat"
          @click="close"
        />
      </div>
    </header>

    <div class="relative flex min-h-0 flex-1 flex-col">
      <div
        ref="thread"
        class="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain py-4"
        data-chat-thread
        @scroll.passive="onScroll"
      >
        <div ref="content">
          <div
            v-if="!messages.length"
            class="flex flex-col gap-3"
          >
            <p class="text-sm/6 text-muted">
              Answers come from the paper and link to its statements.
            </p>
            <div class="flex flex-col items-start gap-2">
              <UButton
                v-for="q in SUGGESTIONS"
                :key="q"
                :label="q"
                color="neutral"
                variant="outline"
                size="sm"
                class="text-left max-sm:min-h-11"
                :ui="{ label: 'whitespace-normal' }"
                data-suggestion
                @click="send(q)"
              />
            </div>
          </div>

          <UChatMessages
            v-else
            :messages="messages"
            :status="status"
            :assistant="sides.assistant"
            class="px-0"
          >
            <template
              v-for="message in messages"
              :key="message.id"
            >
              <UChatMessage
                v-if="message.parts.length"
                v-bind="{ ...(message.role === 'user' ? sides.user : sides.assistant), ...message }"
              >
                <template #content>
                  <ChatMessageContent :message="message" />
                </template>
              </UChatMessage>
            </template>
            <template #indicator>
              <UChatShimmer
                text="Reading the paper…"
                class="text-sm"
              />
            </template>
          </UChatMessages>

          <div
            v-if="error"
            class="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm"
            role="alert"
            data-chat-error
          >
            <span class="text-error">{{ chatErrorMessage(error) }}</span>
            <UButton
              label="Try again"
              color="neutral"
              variant="outline"
              size="xs"
              @click="regenerate()"
            />
          </div>
        </div>
      </div>
    </div>

    <UChatPrompt
      ref="prompt"
      v-model="input"
      placeholder="Ask a question…"
      aria-label="Your question"
      maxlength="8000"
      variant="subtle"
      :rows="1"
      :maxrows="6"
      :autofocus="false"
      class="shrink-0"
      @submit="send(input)"
    >
      <template #footer>
        <span class="text-xs text-muted">Model-written, can be wrong</span>
        <UChatPromptSubmit
          :status="status === 'error' ? 'ready' : status"
          :disabled="!busy && !input.trim()"
          color="neutral"
          size="sm"
          @stop="stop()"
        />
      </template>
    </UChatPrompt>
  </div>
</template>
