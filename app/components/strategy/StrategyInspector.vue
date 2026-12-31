<script setup lang="ts">
// What the selected step or arrow says, in reading order. The prose is a model's interpretation; the exact statement
// comes from the digest, and claims the digest extracted from inside a proof are labeled as extracted.
const props = defineProps<{ id: string, supportOn: boolean }>()
defineEmits<{ close: [], trace: [], understood: [], through: [id: string] }>()

const view = useStrategyView()
const { index } = useDigestContext()
// Refs inside a quoted statement stay plain text; the links here are the evidence list's.
provideInHoverCard()

const step = computed(() => view.steps.value.get(props.id))
const move = computed(() => step.value?.type === 'move' ? step.value.move : undefined)
const transition = computed(() => step.value?.type === 'transition' ? step.value.transition : undefined)
const evidence = computed(() => move.value?.evidence ?? transition.value?.evidence ?? [])
const moveOf = (id: string) => {
  const s = view.steps.value.get(id)
  return s?.type === 'move' ? s.move : undefined
}
const name = (id: string) => {
  const m = moveOf(id)
  return m?.ref ? longRef(m.ref) : plainMath(m?.title ?? id)
}
const statement = computed(() => move.value?.statementNodeId ? index.value.byId.get(move.value.statementNodeId) : undefined)
const sections = computed(() => move.value
  ? [
      { title: 'Obstacle', text: move.value.obstacle },
      { title: 'Idea', text: move.value.idea },
      { title: 'What it buys', text: move.value.outcome },
      { title: 'Remaining work', text: move.value.remaining }
    ].filter(s => s.text)
  : [])
const paragraphs = computed(() => transition.value?.explanation.split(/\n\n+/) ?? [])
const stopped = computed(() => props.supportOn ? [...view.stoppedAt.value] : [])

const full = ref(false)
watch(() => props.id, () => {
  full.value = false
})
const PROSE = 'text-[15px]/6 text-highlighted'
const HEAD = 'text-sm font-semibold text-highlighted'
</script>

<template>
  <article
    v-if="step"
    class="flex flex-col gap-4"
    data-strategy-inspector
  >
    <header class="flex flex-col gap-3">
      <div class="flex items-center justify-between gap-2 border-b border-default pb-1.5">
        <p class="text-xs font-semibold tracking-widest text-accent-pencil uppercase">
          {{ move ? MOVE_WORD[move.kind] : 'Selected transition' }}
        </p>
        <UButton
          icon="i-lucide-x"
          color="neutral"
          variant="ghost"
          size="xs"
          class="max-lg:size-11 max-lg:justify-center"
          aria-label="Close"
          @click="$emit('close')"
        />
      </div>
      <p class="text-sm text-ref-pencil">
        <template v-if="step.parent">
          Inside {{ name(step.parent.id) }}<template v-if="transition || move?.ref">
            ·
          </template>
        </template>
        <template v-if="move">
          {{ move.ref && longRef(move.ref) }}
        </template>
        <template v-else-if="transition">
          <template
            v-for="(f, i) in transition.from"
            :key="f"
          >
            <template v-if="i">
              +
            </template>
            <button
              type="button"
              class="cursor-pointer text-left underline-offset-4 hover:text-accent-pencil hover:underline"
              @click="view.select(f, $event)"
            >
              {{ name(f) }}
            </button>
          </template>
          <span class="px-1.5">→</span>
          <button
            type="button"
            class="cursor-pointer text-left underline-offset-4 hover:text-accent-pencil hover:underline"
            @click="view.select(transition.to, $event)"
          >
            {{ name(transition.to) }}
          </button>
        </template>
      </p>
      <h2
        class="font-serif text-2xl/[1.2] text-pretty text-highlighted outline-none"
        tabindex="-1"
        data-inspector-heading
      >
        <StrategyInline :text="move?.title ?? transition?.question ?? ''" />
      </h2>
    </header>

    <template v-if="move">
      <NodeMathText
        v-if="move.context"
        :text="move.context"
        :class="PROSE"
      />
      <section
        v-if="move.statementNodeId"
        class="flex flex-col gap-1"
        data-strategy-claim
      >
        <h3 :class="HEAD">
          Claim<span class="font-normal text-muted">, {{ statement?.kind === 'claim' ? 'as extracted from the proof by the digest' : 'as stated in the paper' }}</span>
        </h3>
        <template v-if="statement">
          <div
            class="overflow-x-auto overflow-y-hidden border-s border-line-pencil ps-3 text-[15px]/6"
            :class="!full && 'max-h-24 mask-b-from-60%'"
          >
            <NodeMathText :text="statement.statement_paper" />
          </div>
          <button
            type="button"
            class="cursor-pointer self-start text-sm font-semibold text-accent-pencil underline-offset-4 hover:underline max-lg:min-h-11"
            :aria-expanded="full"
            @click="full = !full"
          >
            {{ full ? 'Show less' : 'Full statement' }}
          </button>
        </template>
        <p
          v-else
          class="text-sm text-muted"
        >
          The exact statement is unavailable: {{ move.ref }} is not in the current digest.
        </p>
      </section>
      <section
        v-for="s in sections"
        :key="s.title"
        class="flex flex-col gap-0.5"
      >
        <h3 :class="HEAD">
          {{ s.title }}
        </h3>
        <NodeMathText
          :text="s.text!"
          :class="PROSE"
        />
      </section>
    </template>

    <template v-else-if="transition">
      <NodeMathText
        v-if="transition.condition"
        :text="`Case: ${transition.condition}.`"
        :class="PROSE"
        class="font-semibold"
      />
      <NodeMathText
        v-for="(p, i) in paragraphs"
        :key="i"
        :text="p"
        :class="PROSE"
      />
      <NodeMathText
        v-if="transition.context"
        :text="transition.context"
        class="text-sm text-muted"
      />
      <section
        v-if="transition.matches?.length"
        class="flex flex-col gap-2"
      >
        <button
          type="button"
          class="flex cursor-pointer items-center gap-2.5 self-start text-[15px] font-semibold text-accent-pencil underline-offset-4 hover:underline max-lg:min-h-11"
          :aria-expanded="view.compare.value"
          data-strategy-compare
          @click="view.toggleCompare()"
        >
          {{ view.compare.value ? 'Hide the comparison' : 'Compare hypotheses' }}
          <UIcon
            :name="view.compare.value ? 'i-lucide-arrow-up' : 'i-lucide-arrow-right'"
            class="size-4"
          />
        </button>
        <template v-if="view.compare.value">
          <table
            class="w-full table-fixed border-collapse"
            data-strategy-matches
          >
            <thead class="text-left text-[13px] text-ref-pencil">
              <tr class="border-b border-line-pencil">
                <th
                  scope="col"
                  class="py-1.5 pe-4 font-semibold"
                >
                  {{ transition.matchHeads?.[0] ?? 'Supplied' }}
                </th>
                <th
                  scope="col"
                  class="py-1.5 font-semibold"
                >
                  {{ transition.matchHeads?.[1] ?? 'Required' }}
                </th>
              </tr>
            </thead>
            <tbody
              v-for="(m, i) in transition.matches"
              :key="i"
              class="border-b border-default align-top"
            >
              <tr>
                <td class="pt-2.5 pe-4">
                  <NodeMathText
                    :text="m.supplied"
                    class="overflow-x-auto overflow-y-hidden text-sm/[1.5] text-highlighted"
                  />
                </td>
                <td class="pt-2.5">
                  <NodeMathText
                    :text="m.required"
                    class="overflow-x-auto overflow-y-hidden text-sm/[1.5] text-highlighted"
                  />
                </td>
              </tr>
              <tr>
                <td
                  colspan="2"
                  class="pt-1 pb-2.5"
                >
                  <p
                    v-if="m.unresolved"
                    class="text-sm font-semibold text-highlighted"
                  >
                    Unresolved: no match established.
                  </p>
                  <NodeMathText
                    v-if="m.note"
                    :text="m.note"
                    class="mb-1 text-sm text-toned"
                  />
                  <StrategyEvidence
                    :evidence="m.evidence"
                    compact
                  />
                </td>
              </tr>
            </tbody>
          </table>
          <NodeMathText
            v-if="transition.conclusion"
            :text="transition.conclusion"
            :class="PROSE"
          />
        </template>
      </section>
    </template>

    <div class="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
      <button
        v-if="move?.detail"
        type="button"
        class="cursor-pointer font-semibold text-accent-pencil underline-offset-4 hover:underline max-lg:min-h-11"
        @click="view.toggleOpen(move.id)"
      >
        {{ view.open.value === move.id ? 'Collapse steps' : `Expand ${move.detail.moves.length} steps` }}
      </button>
      <button
        type="button"
        class="cursor-pointer font-semibold text-accent-pencil underline-offset-4 hover:underline max-lg:min-h-11"
        :aria-pressed="supportOn"
        @click="$emit('trace')"
      >
        {{ supportOn ? 'Stop tracing' : 'Trace support' }}
      </button>
      <UCheckbox
        v-if="move"
        :model-value="view.understood.value.has(move.id)"
        label="Understood"
        color="neutral"
        class="max-lg:min-h-11 max-lg:items-center"
        @update:model-value="$emit('understood')"
      />
    </div>
    <div
      v-if="stopped.length"
      class="flex flex-col items-start gap-1 text-sm"
      data-strategy-stopped
    >
      <p class="text-muted">
        Tracing stops at results you marked understood.
      </p>
      <button
        v-for="s in stopped"
        :key="s"
        type="button"
        class="cursor-pointer font-semibold text-accent-pencil underline-offset-4 hover:underline max-lg:min-h-11"
        @click="$emit('through', s)"
      >
        Continue past {{ name(s) }}
      </button>
    </div>

    <section>
      <h3
        :class="HEAD"
        class="mb-1.5"
      >
        In the manuscript
      </h3>
      <StrategyEvidence :evidence="evidence" />
    </section>
    <p class="text-[13px]/5 text-muted">
      Model-written interpretation, not machine-checked. Consult the linked statements for the precise hypotheses.
    </p>
  </article>
</template>
