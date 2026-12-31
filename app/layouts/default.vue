<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

// Public shell: a ruled header and a plain colophon.
const route = useRoute()
const nav = computed<NavigationMenuItem[]>(() => [
  { label: 'Papers', to: '/papers', active: route.path.startsWith('/papers') },
  { label: 'Disciplines', to: '/#disciplines', active: false }
])

const year = new Date().getFullYear()

const footerColumns: { title: string, links: { label: string, to: string, target?: string, external?: boolean }[] }[] = [
  { title: 'Browse', links: [{ label: 'Papers', to: '/papers' }, { label: 'Disciplines', to: '/#disciplines' }] },
  { title: 'Source', links: [{ label: 'GitHub', to: 'https://github.com/openai/math', target: '_blank' }] },
  { title: 'For agents', links: [{ label: '/llms.txt', to: '/llms.txt', external: true }, { label: '/api/v1', to: '/api/v1/papers', external: true }, { label: 'MCP', to: '/api/mcp', external: true }] }
]
</script>

<template>
  <div>
    <UHeader
      title="Proofmap"
      :ui="{ root: 'border-inverted' }"
    >
      <template #title>
        <AppLogo />
      </template>

      <UNavigationMenu :items="nav" />

      <template #right>
        <UButton
          to="/papers?focus=1"
          icon="i-lucide-search"
          aria-label="Search papers"
          title="Search papers"
          color="neutral"
          variant="ghost"
        />
        <UColorModeButton />
        <UButton
          to="https://github.com/openai/math"
          target="_blank"
          icon="i-simple-icons-github"
          aria-label="openai/math on GitHub"
          color="neutral"
          variant="ghost"
        />
      </template>

      <template #body>
        <UNavigationMenu
          :items="nav"
          orientation="vertical"
          class="-mx-2.5"
        />
      </template>
    </UHeader>

    <UMain>
      <slot />
    </UMain>

    <footer class="mt-8 border-t border-inverted">
      <UContainer class="py-10 text-sm">
        <div class="grid grid-cols-2 gap-8 sm:grid-cols-4">
          <p class="col-span-2 font-wordmark text-2xl text-highlighted sm:col-span-1">
            Proofmap
          </p>
          <div
            v-for="column in footerColumns"
            :key="column.title"
          >
            <p class="font-semibold text-highlighted">
              {{ column.title }}
            </p>
            <ul class="mt-3 space-y-2">
              <li
                v-for="link in column.links"
                :key="link.label"
              >
                <ULink
                  :to="link.to"
                  :target="link.target"
                  :external="link.external"
                  class="text-toned hover:text-highlighted"
                >
                  {{ link.label }}
                </ULink>
              </li>
            </ul>
          </div>
        </div>

        <div class="mt-10 flex flex-col gap-3 text-muted lg:flex-row lg:items-start lg:justify-between lg:gap-10">
          <p class="max-w-3xl text-pretty">
            Papers from
            <ULink
              to="https://github.com/openai/math"
              target="_blank"
              class="text-toned underline-offset-2 hover:text-highlighted hover:underline"
            >github.com/openai/math</ULink>
            (Apache-2.0). Digests are model-generated and may be wrong; the PDF is the source of truth.
          </p>
          <p class="flex shrink-0 items-center gap-x-4">
            <span>© {{ year }}
              <ULink
                to="https://www.monumentlabs.io"
                target="_blank"
                class="text-toned underline-offset-2 hover:text-highlighted hover:underline"
              >Monument Labs</ULink></span>
            <ULink
              to="/admin"
              class="text-muted hover:text-highlighted"
            >operator</ULink>
          </p>
        </div>
      </UContainer>
    </footer>
  </div>
</template>
