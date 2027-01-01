<script setup lang="ts">
// The one site header, on every public page. The search button finds a paper from anywhere.
import type { CommandPaletteGroup, CommandPaletteItem, NavigationMenuItem } from '@nuxt/ui'
import type { PublicPaperItem } from '#shared/api'

// On a paper's pages ⌘K finds a statement instead (PaperFind).
const { shortcut = 'meta_k' } = defineProps<{ shortcut?: string }>()

const route = useRoute()
const nav = computed<NavigationMenuItem[]>(() => [
  { label: 'Papers', to: '/papers', active: route.path.startsWith('/papers') },
  { label: 'Subjects', to: '/#disciplines', active: false }
])

const open = ref(false)
const { data: papers, status, execute } = useFetch<PublicPaperItem[]>('/api/papers', { key: 'header-papers', immediate: false, server: false })
watch(open, o => o && !papers.value && execute())
const groups = computed<CommandPaletteGroup<CommandPaletteItem>[]>(() => [{
  id: 'papers',
  items: (papers.value ?? []).map(p => ({
    label: plainMath(p.title),
    description: plainMath(p.headline ?? ''),
    to: `/${p.slug}`
  }))
}])
</script>

<template>
  <UHeader>
    <template #title>
      <AppLogo />
    </template>

    <UNavigationMenu
      :items="nav"
      variant="link"
    />

    <template #right>
      <UButton
        icon="i-lucide-search"
        label="Search papers"
        color="neutral"
        variant="outline"
        class="text-muted max-sm:hidden"
        @click="open = true"
      >
        <template
          v-if="shortcut === 'meta_k'"
          #trailing
        >
          <UKbd
            value="meta"
            size="sm"
          /><UKbd
            value="K"
            size="sm"
            class="-ms-1"
          />
        </template>
      </UButton>
      <UButton
        icon="i-lucide-search"
        aria-label="Search papers"
        color="neutral"
        variant="ghost"
        class="sm:hidden"
        @click="open = true"
      />
      <UColorModeButton />
      <UDashboardSearch
        v-model:open="open"
        :groups="groups"
        :loading="status === 'pending'"
        :shortcut="shortcut"
        :color-mode="false"
        placeholder="Search papers…"
      />
    </template>

    <template #body>
      <UNavigationMenu
        :items="nav"
        orientation="vertical"
      />
    </template>
  </UHeader>
</template>
