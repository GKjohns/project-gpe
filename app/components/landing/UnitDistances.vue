<script setup lang="ts">
// The hero figure: a real instance of the unit-distance problem. The circle follows the pointer; whatever it passes
// through is exactly one radius from its center.
import { GRID, gridPairs, neighbors, RADIUS } from '#shared/unitDistances'

const { d, pairs } = gridPairs()
/** Room around the outer points for a selected one's dot. */
const EDGE = 0.2
const SPAN = GRID - 1 + 2 * EDGE
const MID = (GRID - 1) / 2
const at = ref<[number, number]>([MID, MID])
const near = computed(() => neighbors(...at.value))
const spokes = computed(() => near.value.map(([x, y]) => `M${at.value[0]} ${at.value[1]}L${x} ${y}`).join(''))
const dots = Array.from({ length: GRID * GRID }, (_, i) => `M${i % GRID} ${Math.floor(i / GRID)}h0`).join('')

const svg = useTemplateRef<SVGSVGElement>('svg')
const snap = (v: number) => Math.min(GRID - 1, Math.max(0, Math.round(v)))
function follow(e: PointerEvent) {
  const box = svg.value!.getBoundingClientRect()
  const x = snap((e.clientX - box.left) / box.width * SPAN - EDGE)
  const y = snap((e.clientY - box.top) / box.height * SPAN - EDGE)
  if (x !== at.value[0] || y !== at.value[1]) {
    at.value = [x, y]
  }
}
</script>

<template>
  <figure>
    <svg
      ref="svg"
      :viewBox="`${-EDGE} ${-EDGE} ${SPAN} ${SPAN}`"
      class="block aspect-square w-full cursor-crosshair touch-pan-y fill-none"
      role="img"
      :aria-label="`${GRID * GRID} points on a square grid, joined wherever two are exactly the square root of 65 apart`"
      @pointermove="follow"
      @pointerdown="follow"
    >
      <path
        :d="d"
        class="stroke-line-pencil"
        stroke-width="0.022"
        stroke-opacity="0.38"
      />
      <path
        :d="dots"
        class="stroke-inverted"
        stroke-width="0.13"
        stroke-linecap="round"
      />
      <g class="stroke-accent-pencil">
        <circle
          :cx="at[0]"
          :cy="at[1]"
          :r="RADIUS"
          stroke-width="0.07"
        />
        <path
          :d="spokes"
          stroke-width="0.045"
        />
        <path
          :d="[at, ...near].map(([x, y]) => `M${x} ${y}h0`).join('')"
          stroke-width="0.36"
          stroke-linecap="round"
        />
      </g>
    </svg>
    <figcaption class="mt-4 text-sm/6 text-toned">
      <b class="font-semibold text-highlighted">Figure 1.</b>
      {{ GRID * GRID }} points, with a line wherever two are exactly √65 apart: {{ pairs.toLocaleString('en-US') }} equal distances.
      <span class="text-accent-pencil">The circle passes through {{ near.length }} of them.</span>
      How many can <i class="font-serif">n</i> points have? <NuxtLink
        to="/unit-distance"
        class="text-highlighted underline decoration-line-pencil underline-offset-4 hover:text-accent-pencil"
      >One of these papers claims a new limit.</NuxtLink>
    </figcaption>
  </figure>
</template>
