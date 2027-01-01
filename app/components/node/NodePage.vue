<script setup lang="ts">
import type { ProofNode } from '#shared/types'

const props = defineProps<{
  node: ProofNode
  /** The Proof and Paper views' right-hand card: drops Uses/Used by and Sources. */
  compact?: boolean
}>()

const { paper, digest, index } = useDigestContext()
const chat = injectPaperChat()

const section = computed(() => index.value.sectionOf[props.node.id])
const sectionText = computed(() => {
  const s = section.value
  const label = s ? sectionLabel(s.id, s.title) : sectionLabel(props.node.paper_ref.section, props.node.paper_ref.sectionTitle)
  return props.node.paper_ref.page ? `${label}, p. ${props.node.paper_ref.page}` : label
})
const uses = computed(() => [
  ...props.node.deps_paper.map(id => ({ id, inferred: false })),
  ...props.node.deps_inferred.filter(id => !props.node.deps_paper.includes(id)).map(id => ({ id, inferred: true }))
])
const usedBy = computed(() => index.value.usedBy[props.node.id] ?? [])
const claims = computed(() => index.value.children[props.node.id] ?? [])
const figures = computed(() => figuresForNode(digest.value, props.node.id))

const nodeSourceUrl = computed(() => sourceUrl(paper.value, props.node.paper_ref))
</script>

<template>
  <article
    class="flex flex-col gap-6"
    :class="compact ? 'text-sm' : ''"
  >
    <header class="flex flex-col gap-2">
      <div class="flex flex-wrap gap-1.5">
        <UBadge
          color="neutral"
          variant="outline"
          :icon="KIND_ICON[node.kind]"
          :label="node.kind"
        />
        <UBadge
          :color="CLASS_COLOR[node.classification]"
          variant="subtle"
          :label="node.classification"
        />
      </div>
      <component
        :is="compact ? 'h2' : 'h1'"
        class="font-semibold tracking-tight text-pretty text-highlighted"
        :class="compact ? 'text-lg' : 'text-2xl'"
      >
        {{ node.name }}
      </component>
      <!-- Card text: what it proves, and its role for the results that use it. -->
      <div
        v-if="node.headline"
        data-node-headline
        class="-mt-1 flex flex-col gap-0.5"
      >
        <NodeMathText
          :text="node.headline"
          class="text-sm text-toned"
        />
        <NodeMathText
          v-if="node.role"
          :text="node.role"
          class="text-xs text-muted"
        />
      </div>
      <div class="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
        <span>{{ capitalize(node.kind) }}</span>
        <template v-if="node.paper_ref.label">
          <span class="text-dimmed">·</span>
          <code class="text-xs">{{ node.paper_ref.label }}</code>
        </template>
        <span class="text-dimmed">·</span>
        <span>{{ sectionText }}</span>
        <template v-if="node.parent_id">
          <span class="text-dimmed">·</span>
          <span class="inline-flex items-center gap-1">inside <NodeChip :id="node.parent_id" /></span>
        </template>
      </div>
      <div v-if="chat">
        <UButton
          icon="i-lucide-message-circle-question"
          label="Ask about this statement"
          color="neutral"
          variant="outline"
          size="xs"
          data-ask-node
          @click="chat.ask(`Explain [[${node.id}]] and what it's used for.`)"
        />
      </div>
    </header>

    <section>
      <h2 class="mb-1.5 text-sm font-semibold text-highlighted">
        Statement (paper)
      </h2>
      <div class="overflow-x-auto overflow-y-hidden rounded-md bg-muted px-4 py-3 text-highlighted">
        <NodeMathText :text="node.statement_paper" />
      </div>
    </section>

    <section>
      <h2 class="mb-1.5 text-sm font-semibold text-highlighted">
        In plain English
      </h2>
      <!-- Annotate writes inline $…$ math in the prose fields. -->
      <NodeMathText
        v-if="node.statement_plain"
        :text="node.statement_plain"
      />
      <p
        v-else
        class="text-dimmed"
      >
        —
      </p>
    </section>

    <section>
      <h2 class="mb-1.5 text-sm font-semibold text-highlighted">
        Why it's here
      </h2>
      <NodeMathText
        v-if="node.explanation"
        :text="node.explanation"
      />
      <p
        v-else
        class="text-dimmed"
      >
        —
      </p>
      <div
        v-if="node.classification_cite"
        class="mt-1.5 text-xs text-muted"
      >
        Classified <b>{{ node.classification }}</b>: <NodeMathText
          :text="node.classification_cite"
          class="inline"
        />
      </div>
    </section>

    <div
      v-if="!compact"
      class="grid grid-cols-1 gap-6 sm:grid-cols-2"
    >
      <section>
        <h2 class="mb-1.5 text-sm font-semibold text-highlighted">
          Uses
        </h2>
        <div
          v-if="uses.length"
          class="flex flex-wrap gap-1.5"
        >
          <NodeChip
            v-for="u in uses"
            :id="u.id"
            :key="u.id"
            :inferred="u.inferred"
          />
        </div>
        <p
          v-else
          class="text-sm text-dimmed"
        >
          Nothing else in the paper
        </p>
      </section>
      <section>
        <h2 class="mb-1.5 text-sm font-semibold text-highlighted">
          Used by
        </h2>
        <div
          v-if="usedBy.length"
          class="flex flex-wrap gap-1.5"
        >
          <NodeChip
            v-for="id in usedBy"
            :id="id"
            :key="id"
          />
        </div>
        <p
          v-else
          class="text-sm text-dimmed"
        >
          Nothing in the paper
        </p>
      </section>
    </div>

    <section v-if="claims.length">
      <h2 class="mb-1.5 text-sm font-semibold text-highlighted">
        Inside the proof
      </h2>
      <div class="flex flex-wrap gap-1.5">
        <NodeChip
          v-for="c in claims"
          :id="c.id"
          :key="c.id"
        />
      </div>
    </section>

    <section
      v-if="figures.length"
      data-node-figures
    >
      <h2 class="mb-1.5 text-sm font-semibold text-highlighted">
        Figures
      </h2>
      <div class="flex flex-col gap-5">
        <FigureCard
          v-for="f in figures"
          :key="f.id"
          :figure="f"
          :compact="compact"
        />
      </div>
    </section>

    <section v-if="!compact">
      <h2 class="mb-1.5 text-sm font-semibold text-highlighted">
        Sources
      </h2>
      <div class="grid gap-3 sm:grid-cols-2">
        <UCard
          variant="outline"
          :ui="{ header: 'p-3 sm:px-4', body: 'p-3 sm:p-4' }"
        >
          <template #header>
            <div class="flex items-center gap-2">
              <UIcon
                name="i-lucide-file-text"
                class="size-4 text-muted"
              />
              <span class="text-sm font-medium">Paper</span>
              <UButton
                v-if="nodeSourceUrl"
                :to="nodeSourceUrl"
                target="_blank"
                size="xs"
                color="neutral"
                variant="soft"
                trailing-icon="i-lucide-external-link"
                label="Open"
                class="ms-auto"
              />
            </div>
          </template>
          <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            <dt class="text-muted">
              Section
            </dt>
            <dd>{{ section ? sectionLabel(section.id, section.title) : node.paper_ref.section }}</dd>
            <dt class="text-muted">
              Page
            </dt>
            <dd>{{ node.paper_ref.page ?? '—' }}</dd>
            <dt class="text-muted">
              Label
            </dt>
            <dd><code class="text-xs">{{ node.paper_ref.label ?? '—' }}</code></dd>
            <dt class="text-muted">
              Line
            </dt>
            <dd class="truncate">
              <code class="text-xs">{{ node.paper_ref.file }}:{{ node.paper_ref.line }}</code>
            </dd>
          </dl>
        </UCard>
        <UCard
          v-if="node.lean_ref"
          variant="outline"
          :ui="{ header: 'p-3 sm:px-4', body: 'p-3 sm:p-4' }"
        >
          <template #header>
            <div class="flex items-center gap-2">
              <UIcon
                name="i-lucide-sigma"
                class="size-4 text-muted"
              />
              <span class="text-sm font-medium">Lean</span>
            </div>
          </template>
          <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            <dt class="text-muted">
              Decl
            </dt>
            <dd><code class="text-xs">{{ node.lean_ref.decl }}</code></dd>
            <dt class="text-muted">
              File
            </dt>
            <dd><code class="text-xs">{{ node.lean_ref.file }}</code></dd>
          </dl>
        </UCard>
      </div>
    </section>
  </article>
</template>
