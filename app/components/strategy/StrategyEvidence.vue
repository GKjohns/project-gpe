<script setup lang="ts">
// Where an explanation can be checked, as a ruled list: each row opens the typeset paper at the statement or page, with
// the digest's page and the TeX lines beside it. A node this digest no longer has keeps its locator and says so.
import type { Evidence } from '#shared/strategy'

const props = defineProps<{ evidence: Evidence[], compact?: boolean }>()
const { paper, digest, index } = useDigestContext()

const rows = computed(() => props.evidence.filter(e => e.basis !== 'interpretation').map((e) => {
  const d = digest.value
  const slug = paper.value?.slug ?? d?.slug ?? ''
  const missing = !!e.nodeId && !index.value.byId.has(e.nodeId)
  const boxes = e.nodeId ? d?.render?.anchors?.[e.nodeId] : undefined
  const page = e.page ?? (boxes?.find(b => b.part === 'statement') ?? boxes?.[0])?.page
  const inPaper = missing || !d?.render?.pdf_url
    ? undefined
    : e.nodeId
      ? { path: `/${slug}/${e.nodeId}`, query: { view: 'paper' } }
      : e.page ? { path: `/${slug}/${d.root_ids[0]}`, query: { view: 'paper', page: String(e.page) } } : undefined
  return { e, missing, page, inPaper, inDigest: e.nodeId && !missing ? `/${slug}/${e.nodeId}` : undefined, tex: passageUrl(paper.value?.sourceRef, e) }
}))
const notes = computed(() => props.evidence.filter(e => e.basis === 'interpretation'))
</script>

<template>
  <ul
    v-if="compact"
    class="flex flex-wrap gap-x-3 gap-y-1 text-[13px]"
    data-strategy-evidence
  >
    <li
      v-for="(r, i) in rows"
      :key="i"
    >
      <NuxtLink
        v-if="r.inPaper"
        :to="r.inPaper"
        class="text-ref-pencil underline decoration-line-pencil/60 underline-offset-2 hover:text-accent-pencil"
      >{{ r.e.locator }}</NuxtLink>
      <span
        v-else
        class="text-muted"
      >{{ r.e.locator }}{{ r.missing ? ' (link unavailable)' : '' }}</span>
    </li>
  </ul>
  <div
    v-else
    data-strategy-evidence
  >
    <ul class="text-sm">
      <li
        v-for="(r, i) in rows"
        :key="i"
        class="flex items-baseline gap-3 border-t border-default py-2"
      >
        <NuxtLink
          v-if="r.inPaper"
          :to="r.inPaper"
          class="min-w-0 flex-1 text-ref-pencil underline-offset-4 hover:text-accent-pencil hover:underline"
        >{{ r.e.locator }}<span
          v-if="r.page"
          class="text-muted"
        > · p. {{ r.page }}</span></NuxtLink>
        <span
          v-else
          class="min-w-0 flex-1"
        >{{ r.e.locator }}<span
          v-if="r.missing"
          class="block text-[13px] text-muted"
        >Link unavailable: not in the current digest.</span></span>
        <NuxtLink
          v-if="r.inDigest"
          :to="r.inDigest"
          class="shrink-0 text-[13px] text-muted underline-offset-4 hover:text-accent-pencil hover:underline"
          :aria-label="`${r.e.locator} in the digest`"
        >digest</NuxtLink>
        <a
          v-if="r.tex"
          :href="r.tex"
          target="_blank"
          rel="noopener"
          class="shrink-0 text-[13px] text-muted underline-offset-4 hover:text-accent-pencil hover:underline"
          :aria-label="`TeX source of ${r.e.locator}`"
        >TeX ↗</a>
      </li>
    </ul>
    <p
      v-for="n in notes"
      :key="n.locator"
      class="border-t border-default pt-2 text-[13px] text-muted"
    >
      {{ n.locator }}.
    </p>
  </div>
</template>
