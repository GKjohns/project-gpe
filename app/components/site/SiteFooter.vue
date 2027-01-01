<script setup lang="ts">
import type { FooterColumn } from '@nuxt/ui'

const year = new Date().getFullYear()

const columns: FooterColumn[] = [
  { label: 'Browse', children: [{ label: 'Papers', to: '/papers' }, { label: 'Subjects', to: '/#disciplines', active: false }] },
  { label: 'Source', children: [{ label: 'GitHub', to: 'https://github.com/openai/math', target: '_blank' }] },
  { label: 'For agents', children: [{ label: '/llms.txt', to: '/llms.txt', external: true }, { label: '/api/v1', to: '/api/v1/papers', external: true }, { label: 'MCP', to: '/api/mcp', external: true }] }
]
</script>

<template>
  <div class="border-t border-default">
    <UContainer class="py-10">
      <UFooterColumns :columns="columns">
        <template #left>
          <AppLogo />
          <p class="mt-3 max-w-xs text-sm text-pretty text-muted">
            Papers from github.com/openai/math (Apache-2.0). Digests are model-generated and may be wrong; the PDF is the source of truth.
          </p>
        </template>
      </UFooterColumns>
      <p class="mt-10 flex justify-between gap-4 text-sm text-muted">
        <span>© {{ year }} <ULink
          to="https://www.monumentlabs.io"
          target="_blank"
        >Monument Labs</ULink></span>
        <ULink to="/admin">Operator</ULink>
      </p>
    </UContainer>
  </div>
</template>
