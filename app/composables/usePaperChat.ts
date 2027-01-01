import type { InjectionKey } from 'vue'
import type { UIMessage } from 'ai'
import { DefaultChatTransport } from 'ai'
import { useChat } from '@ai-sdk/vue'
import { breakpointsTailwind, useBreakpoints } from '@vueuse/core'
import type { ChatTurnMetadata } from '#shared/api'

export type PaperChatMessage = UIMessage<ChatTurnMetadata>

/**
 * One conversation per paper, in the browser only. It outlives the page that opened it, so the thread, an unsent
 * question and an answer still streaming carry over between the paper's views. A reload clears it.
 */
const conversations = new Map<string, Conversation>()

type Conversation = ReturnType<typeof createConversation>

function createConversation(slug: string) {
  const toast = useToast()
  const preview = usePreview(slug)
  const open = ref(false)
  const input = ref('')
  /** Set when the reader opens the chat, so the prompt takes focus then and not when a view change remounts it. */
  const wantsFocus = ref(false)

  const chat = useChat<PaperChatMessage>({
    id: `paper-${slug}`,
    transport: new DefaultChatTransport({ api: `/api/papers/${slug}/chat${preview.value ? '?preview=1' : ''}` }),
    onError: (error) => {
      // An open chat says it under the thread.
      if (!open.value) {
        toast.add({ title: 'Chat error', description: chatErrorMessage(error), color: 'error', icon: 'i-lucide-circle-alert' })
      }
    }
  })

  function show() {
    open.value = true
    wantsFocus.value = true
  }
  function close() {
    open.value = false
    wantsFocus.value = false
  }
  /** Opens the chat with `text` in the prompt, not sent. */
  function ask(text: string) {
    input.value = text
    show()
  }
  async function clear() {
    await chat.stop()
    chat.clearError()
    chat.messages.value = []
  }

  return { ...chat, open, input, wantsFocus, show, close, ask, clear }
}

function conversationFor(slug: string): Conversation {
  // On the server a module-level map would be shared between visitors.
  if (import.meta.server) {
    return createConversation(slug)
  }
  let found = conversations.get(slug)
  if (!found) {
    // Detached, or leaving the page would end the stream.
    found = effectScope(true).run(() => createConversation(slug))!
    conversations.set(slug, found)
  }
  return found
}

/**
 * Called once by each page of a paper; everything below injects it. `dock` is the breakpoint from which the view
 * shows the chat in its right-hand column, or null when it has none; otherwise PaperShell shows it in a slideover.
 */
export function usePaperChat(slug: string, dock: () => 'lg' | 'xl' | null) {
  const conversation = conversationFor(slug)
  const route = useRoute()
  const { setQuery } = useSelection()
  const breakpoints = useBreakpoints(breakpointsTailwind)
  const isLg = breakpoints.greaterOrEqual('lg')
  const isXl = breakpoints.greaterOrEqual('xl')
  // Answers render asynchronously; in a page's first render they would hold up the page and leave the Proof and Paper
  // splitter unmeasured, so a chat that is already open joins right after.
  const mounted = ref(false)
  // Arriving somewhere with no column for it, an open chat would cover the page just asked for: it closes, thread kept.
  onMounted(() => {
    if (!canDock.value) {
      conversation.close()
    }
    mounted.value = true
  })
  watch(dock, (at) => {
    if (!at) {
      conversation.close()
    }
  })
  const shown = computed(() => mounted.value && conversation.open.value)
  const canDock = computed(() => dock() === 'lg' ? isLg.value : dock() === 'xl' ? isXl.value : false)

  const chat = {
    ...conversation,
    /** The chat has the view's right-hand column. */
    docked: computed(() => shown.value && canDock.value),
    /** The chat is over the page. */
    floating: computed(() => shown.value && !canDock.value),
    /** Before a statement opens in `view`: closes the chat where it would cover the statement. The thread stays. */
    makeRoom(view: unknown) {
      if (!isXl.value || (view !== 'proof' && view !== 'paper')) {
        conversation.close()
      }
    }
  }
  provide(CHAT_KEY, chat)

  // ?ask=<text> opens the chat with the question filled in. Never sent: a shared link shouldn't spend a model call.
  onMounted(() => {
    const ask = route.query.ask
    if (ask !== undefined) {
      conversation.ask(String(Array.isArray(ask) ? ask[0] ?? '' : ask ?? ''))
      setQuery('ask', undefined)
    }
  })

  return chat
}

export type PaperChat = ReturnType<typeof usePaperChat>

const CHAT_KEY: InjectionKey<PaperChat> = Symbol('paper-chat')

/** The paper's chat, or null outside a paper's pages. */
export function injectPaperChat(): PaperChat | null {
  return inject(CHAT_KEY, null)
}

const CITED_KEY: InjectionKey<(id: string) => void> = Symbol('open-cited')

/** Statement links inside the chat go where the chat can stay beside them: the Proof view from Overview and Strategy. */
export function provideOpenCited(chat: PaperChat) {
  const route = useRoute()
  const { select, linkTo, cardClosed } = useSelection()
  provide(CITED_KEY, (id) => {
    const onStatement = !!route.params.node
    chat.makeRoom(onStatement ? route.query.view : 'proof')
    if (onStatement) {
      void select(id)
    } else {
      cardClosed.value = false
      void navigateTo(linkTo(id, { view: 'proof' }))
    }
  })
}

/** Opens a statement cited in the chat, or null outside the chat. */
export function injectOpenCited() {
  return inject(CITED_KEY, null)
}
