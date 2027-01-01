<script setup lang="ts">
// Find a statement (⌘K): every statement by number and name. Picking one keeps the current Proof or Paper view.
import type { CommandPaletteGroup, CommandPaletteItem } from '@nuxt/ui'

const { digest, index } = useDigestContext()
const { select } = useSelection()
const open = ref(false)

const groups = computed<CommandPaletteGroup<CommandPaletteItem>[]>(() => {
  const lookup = { digest: digest.value, byId: index.value.byId, children: index.value.children }
  return [{
    id: 'nodes',
    label: digest.value?.title,
    items: (digest.value?.nodes ?? []).map((n) => {
      const s = index.value.sectionOf[n.id]
      const ref = nodeShortRef(n, lookup)
      return {
        id: n.id,
        label: n.name,
        suffix: ref === n.name ? n.paper_ref.label : ref,
        description: s ? sectionLabel(s.id, s.title) : undefined,
        icon: KIND_ICON[n.kind],
        onSelect: () => select(n.id)
      }
    })
  }]
})
// "5.5" is one word, not two fives, or Definition 5.1 matches it. A statement's own number outranks its section's.
const fuse = { fuseOptions: { threshold: 0, tokenize: /[\p{L}\p{N}][\p{L}\p{N}.]*/gu, keys: [{ name: 'suffix', weight: 4 }, { name: 'label', weight: 2 }, 'id', 'description'] } }
</script>

<template>
  <UButton
    icon="i-lucide-search"
    aria-label="Find a statement"
    color="neutral"
    variant="ghost"
    data-find
    @click="open = true"
  >
    Find<span class="-ms-0.5 max-sm:hidden">a statement</span>
    <template #trailing>
      <UKbd
        value="⌘K"
        size="sm"
        class="max-lg:hidden"
      />
    </template>
  </UButton>
  <UDashboardSearch
    v-model:open="open"
    :groups="groups"
    :fuse="fuse"
    :color-mode="false"
    placeholder="Find a statement by number, name or label…"
  />
</template>
