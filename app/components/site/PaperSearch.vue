<script setup lang="ts">
// The landing's search: papers as you type, arrow keys and Enter to open one, and the full list for everything else.
import type { InputMenuItem } from '@nuxt/ui'
import type { PublicPaperItem } from '#shared/api'

const props = defineProps<{ papers: PublicPaperItem[] }>()

const term = ref('')
const open = ref(false)
const picked = ref<InputMenuItem>()
const input = useTemplateRef<{ inputRef: HTMLInputElement | null }>('input')

const items = computed<InputMenuItem[]>(() => matchPapers(props.papers, term.value).map(p => ({
  label: plainMath(p.title),
  description: p.family?.discipline,
  onSelect: () => navigateTo(`/${p.slug}`)
})))

function search(word: string) {
  term.value = word
  open.value = true
  input.value?.inputRef?.focus()
}
defineExpose({ search })
</script>

<template>
  <UInputMenu
    ref="input"
    v-model="picked"
    v-model:search-term="term"
    v-model:open="open"
    :items="items"
    ignore-filter
    open-on-click
    :reset-search-term-on-blur="false"
    :reset-search-term-on-select="false"
    icon="i-lucide-search"
    :trailing-icon="undefined"
    size="xl"
    placeholder="Search papers"
    aria-label="Search papers"
    class="w-full"
    :ui="{ trailing: 'hidden', content: 'max-h-80' }"
    data-paper-search
  >
    <template #empty>
      No paper matches “{{ term.trim() }}”.
    </template>
  </UInputMenu>
</template>
