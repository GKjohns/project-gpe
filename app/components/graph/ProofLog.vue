<script setup lang="ts">
// The Proof view: the dependency graph as one list in reading order (buildProofLog), so nothing is off screen and the
// only motion is a scroll or j/k. Dependency arcs run in a left gutter, strong for the selection; a row unfolds into
// the claims inside its proof, each naming the statements it cites.
import { useResizeObserver } from '@vueuse/core'
import type { ProofNode } from '#shared/types'
import type { LogBand, LogRow } from '~/utils/proofLog'

const props = defineProps<{
  nodes: ProofNode[]
  selectedId: string
  /** The main theorem. */
  rootId?: string
}>()

const emit = defineEmits<{ select: [id: string] }>()

const { index, digest } = useDigestContext()

const GUTTER = 64
const FAINT_ARC_LIMIT = 300

const model = computed(() => buildProofLog(props.nodes, props.rootId))
const anchor = computed(() => logAnchor(model.value, index.value.byId, props.selectedId))

const BAND_LABEL: Record<LogBand, string> = {
  carries: 'Carries the theorem',
  theorem: 'The theorem',
  follows: 'Follows from it',
  elsewhere: 'Elsewhere in the paper, not used by the theorem',
  alone: 'Used by nothing and using nothing'
}

// Without a main theorem everything lands in `elsewhere`; nothing to fold away then.
const foldable = computed(() => !!model.value.rootId)
const showElsewhere = ref(false)
const bands = computed(() => LOG_BANDS
  .map(band => ({ band, rows: model.value.rows.filter(r => r.band === band) }))
  .filter(b => b.rows.length)
  .map(b => ({ ...b, folded: foldable.value && b.band === 'elsewhere' && !showElsewhere.value })))
const bandOf = computed(() => new Map(model.value.rows.map(r => [r.node.id, r.band])))

// --- proof steps, unfolded in place ----------------------------------------------------
const open = ref(new Set<string>())
function toggle(id: string) {
  const next = new Set(open.value)
  if (next.has(id)) {
    next.delete(id)
  } else {
    next.add(id)
  }
  open.value = next
}
const stepsOf = (id: string) => model.value.steps.get(id) ?? []

// A selection reveals itself: its band unfolds, and a selected claim opens the statement that holds it.
watch([anchor, () => props.selectedId], ([a, id]) => {
  if (!a) {
    return
  }
  if (bandOf.value.get(a) === 'elsewhere') {
    showElsewhere.value = true
  }
  if (id !== a && !open.value.has(a)) {
    open.value = new Set([...open.value, a])
  }
}, { immediate: true })

// --- what the selection touches ----------------------------------------------------------
const near = computed(() => {
  const a = anchor.value
  return a ? new Set([a, ...(model.value.uses.get(a) ?? []), ...(model.value.usedBy.get(a) ?? [])]) : null
})

const summary = computed(() => {
  const rows = model.value.rows
  const carries = rows.filter(r => r.band === 'carries')
  return { total: rows.length, carries: carries.length, novel: carries.filter(r => r.node.classification === 'novel').length }
})
const maxRestsOn = computed(() => Math.max(1, ...model.value.rows.map(r => r.restsOn)))

function page(n: ProofNode) {
  const boxes = digest.value?.render?.anchors?.[n.id]
  return (boxes?.find(b => b.part === 'statement') ?? boxes?.[0])?.page
}
const section = (n: ProofNode) => /^[0-9A-Z][0-9.]*$/.test(n.paper_ref.section) ? n.paper_ref.section : ''

// --- gutter arcs: measured from the rendered rows, since unfolded steps change every row's position below them ---
const list = useTemplateRef<HTMLElement>('list')
const rowY = ref(new Map<string, number>())
const listHeight = ref(0)
function measure() {
  const el = list.value
  if (!el) {
    return
  }
  const top = el.getBoundingClientRect().top
  const next = new Map<string, number>()
  for (const row of el.querySelectorAll<HTMLElement>('[data-log-row]')) {
    const r = row.getBoundingClientRect()
    next.set(row.dataset.logRow!, r.top - top + r.height / 2)
  }
  rowY.value = next
  listHeight.value = el.scrollHeight
}
watch([bands, open], () => nextTick(measure), { flush: 'post' })
onMounted(measure)
useResizeObserver(list, measure)

interface Arc { key: string, d: string, y: number, kind: 'uses' | 'usedBy' | 'faint' }
const arcs = computed<Arc[]>(() => {
  const y = rowY.value
  const a = anchor.value
  const x = GUTTER - 6
  const out: Arc[] = []
  const edges = model.value.rows.flatMap(r => (model.value.uses.get(r.node.id) ?? []).map(to => ({ from: r.node.id, to })))
  const faint = edges.length <= FAINT_ARC_LIMIT
  for (const e of edges) {
    const yf = y.get(e.from)
    const yt = y.get(e.to)
    if (yf === undefined || yt === undefined) {
      continue
    }
    const kind = e.from === a ? 'uses' : e.to === a ? 'usedBy' : 'faint'
    if (kind === 'faint' && !faint) {
      continue
    }
    // The dot marks the far end: what the selection uses, or what uses it.
    out.push({ key: `${e.from}>${e.to}`, d: logArc(x, yf, yt, GUTTER), y: kind === 'uses' ? yt : yf, kind })
  }
  return out.sort((p, q) => Number(p.kind !== 'faint') - Number(q.kind !== 'faint'))
})

// --- keyboard and scroll ------------------------------------------------------------------
const visibleIds = computed(() => bands.value.filter(b => !b.folded).flatMap(b => b.rows.map(r => r.node.id)))
function onKey(e: KeyboardEvent) {
  if (e.metaKey || e.ctrlKey || e.altKey) {
    return
  }
  const a = anchor.value
  const step = e.key === 'j' || e.key === 'ArrowDown' ? 1 : e.key === 'k' || e.key === 'ArrowUp' ? -1 : 0
  if (step) {
    const next = visibleIds.value[(a ? visibleIds.value.indexOf(a) : -1) + step]
    if (next) {
      e.preventDefault()
      emit('select', next)
    }
  } else if (e.key === 'Enter' && a && stepsOf(a).length && !(e.target as HTMLElement).closest('a')) {
    e.preventDefault()
    toggle(a)
  }
}
watch(anchor, async (id) => {
  await nextTick()
  if (id) {
    list.value?.querySelector<HTMLElement>(`[data-log-row="${CSS.escape(id)}"]`)?.scrollIntoView({ block: 'nearest' })
  }
}, { flush: 'post' })

function rowClass(r: LogRow) {
  if (r.node.id === anchor.value) {
    return 'bg-primary/10'
  }
  return near.value && !near.value.has(r.node.id) ? 'opacity-45 hover:opacity-100 hover:bg-elevated' : 'hover:bg-elevated'
}
</script>

<template>
  <div
    class="h-full min-h-0 overflow-y-auto bg-elevated/40 outline-none"
    tabindex="0"
    role="region"
    aria-label="Proof, in reading order"
    @keydown="onKey"
  >
    <div class="mx-auto flex w-full max-w-4xl flex-col gap-3 px-4 py-5 sm:px-6">
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
        <span
          v-if="model.rootId"
          class="text-sm font-medium text-highlighted"
        >{{ summary.carries }} of {{ summary.total }} statements carry the theorem</span>
        <span
          v-else
          class="text-sm font-medium text-highlighted"
        >{{ summary.total }} statements</span>
        <span v-if="summary.novel">{{ summary.novel }} novel beneath it</span>
        <span class="ms-auto hidden items-center gap-1 sm:flex">
          <UKbd value="j" /><UKbd value="k" /> move
          <UKbd
            value="enter"
            class="ms-1.5"
          /> open proof
        </span>
      </div>

      <div
        ref="list"
        class="relative rounded-md border border-default bg-default py-2"
        :style="{ paddingInlineStart: `${GUTTER}px` }"
      >
        <svg
          class="pointer-events-none absolute top-0 left-0 overflow-visible"
          :width="GUTTER"
          :height="listHeight"
          aria-hidden="true"
        >
          <template
            v-for="a in arcs"
            :key="a.key"
          >
            <path
              :d="a.d"
              fill="none"
              :stroke="a.kind === 'uses' ? 'var(--ui-primary)' : a.kind === 'usedBy' ? 'var(--ui-text-muted)' : 'var(--ui-border-accented)'"
              :stroke-width="a.kind === 'faint' ? 1 : 1.75"
              :opacity="a.kind === 'faint' ? 0.55 : 1"
            />
            <circle
              v-if="a.kind !== 'faint'"
              :cx="GUTTER - 6"
              :cy="a.y"
              r="3"
              :fill="a.kind === 'uses' ? 'var(--ui-primary)' : 'var(--ui-text-muted)'"
            />
          </template>
        </svg>

        <div class="hidden grid-cols-[2.25rem_minmax(0,1fr)_3rem_2.25rem_5rem] gap-2 px-2 pe-3 font-mono text-[10px] tracking-wide text-dimmed uppercase sm:grid">
          <span />
          <span>Statement</span>
          <span>§</span>
          <span>p.</span>
          <span>Rests on it</span>
        </div>

        <template
          v-for="b in bands"
          :key="b.band"
        >
          <div class="flex items-center gap-2 px-2 pt-3 pb-1 pe-3 font-mono text-[10.5px] tracking-wide text-muted uppercase">
            <span>{{ BAND_LABEL[b.band] }} · {{ b.rows.length }}</span>
            <span class="h-px flex-1 bg-(--ui-border)" />
            <UButton
              v-if="foldable && b.band === 'elsewhere'"
              :label="b.folded ? 'Show' : 'Fold'"
              color="neutral"
              variant="outline"
              size="xs"
              :aria-expanded="!b.folded"
              @click="showElsewhere = !showElsewhere"
            />
          </div>
          <template v-if="!b.folded">
            <template
              v-for="r in b.rows"
              :key="r.node.id"
            >
              <div
                :data-log-row="r.node.id"
                class="grid cursor-pointer grid-cols-[2.25rem_minmax(0,1fr)] items-center gap-2 rounded-sm px-2 py-1 pe-3 transition-[opacity,background-color] sm:grid-cols-[2.25rem_minmax(0,1fr)_3rem_2.25rem_5rem]"
                :class="rowClass(r)"
                :aria-current="r.node.id === anchor ? 'true' : undefined"
                @click="emit('select', r.node.id)"
              >
                <span class="font-mono text-[11px] text-dimmed">{{ KIND_SHORT[r.node.kind] }}</span>
                <span class="flex min-w-0 items-center gap-1.5">
                  <UButton
                    v-if="stepsOf(r.node.id).length"
                    :icon="open.has(r.node.id) ? 'i-lucide-chevron-down' : 'i-lucide-chevron-right'"
                    color="neutral"
                    variant="ghost"
                    size="xs"
                    class="-my-1 -ms-1 shrink-0"
                    :aria-label="open.has(r.node.id) ? 'Hide proof steps' : `Show ${stepsOf(r.node.id).length} proof steps`"
                    :aria-expanded="open.has(r.node.id)"
                    @click.stop="toggle(r.node.id)"
                  />
                  <span
                    v-else
                    class="w-4 shrink-0"
                  />
                  <button
                    type="button"
                    class="min-w-0 truncate text-left text-[13.5px] text-highlighted"
                    :class="r.node.id === anchor || r.band === 'theorem' ? 'font-medium' : ''"
                    :title="r.node.name"
                  >
                    {{ r.node.name }}
                  </button>
                  <UBadge
                    v-if="r.node.classification === 'novel'"
                    label="novel"
                    color="primary"
                    variant="subtle"
                    size="sm"
                    class="shrink-0 px-1 py-0 text-[9px] leading-[14px]"
                  />
                </span>
                <span class="hidden font-mono text-[11px] text-dimmed tabular-nums sm:block">{{ section(r.node) }}</span>
                <span class="hidden font-mono text-[11px] text-dimmed tabular-nums sm:block">{{ page(r.node) }}</span>
                <span
                  class="relative hidden h-1.5 rounded-full bg-(--ui-border) sm:block"
                  :title="`${r.restsOn} ${r.restsOn === 1 ? 'statement rests' : 'statements rest'} on this`"
                >
                  <span
                    class="absolute inset-y-0 left-0 rounded-full"
                    :class="r.node.classification === 'novel' ? 'bg-primary' : 'bg-(--ui-text-dimmed)'"
                    :style="{ width: `${r.restsOn / maxRestsOn * 100}%` }"
                  />
                </span>
              </div>

              <ol
                v-if="open.has(r.node.id) && stepsOf(r.node.id).length"
                class="ms-12 me-3 mt-0.5 mb-2 flex flex-col gap-0.5 border-s-2 border-primary/40 ps-2"
              >
                <li
                  v-for="(s, i) in stepsOf(r.node.id)"
                  :key="s.claim.id"
                  class="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-1 rounded-sm px-1.5 py-1"
                  :class="s.claim.id === selectedId ? 'bg-primary/10' : ''"
                >
                  <span class="pt-px font-mono text-[11px] text-dimmed tabular-nums">{{ i + 1 }}</span>
                  <div class="flex min-w-0 flex-col gap-1">
                    <button
                      type="button"
                      class="text-left text-[13px] leading-snug text-pretty text-default hover:underline"
                      :class="s.claim.id === selectedId ? 'font-medium text-highlighted' : ''"
                      @click="emit('select', s.claim.id)"
                    >
                      {{ s.claim.name }}
                    </button>
                    <div
                      v-if="s.cites.length"
                      class="flex flex-wrap gap-1"
                    >
                      <NodeChip
                        v-for="c in s.cites"
                        :id="c"
                        :key="c"
                      />
                    </div>
                  </div>
                </li>
              </ol>
            </template>
          </template>
        </template>

        <p
          v-if="!model.rows.length"
          class="px-3 py-4 text-sm text-muted"
        >
          No statements in this paper yet.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted">
        <span class="flex items-center gap-1.5"><span class="h-0.5 w-4 bg-primary" />the selection uses</span>
        <span class="flex items-center gap-1.5"><span class="h-0.5 w-4 bg-(--ui-text-muted)" />uses the selection</span>
        <span class="hidden sm:inline">bar: how many statements rest on the row</span>
      </div>
    </div>
  </div>
</template>
