<script setup lang="ts">
// The landing's sculpture (app/lib/trefoil.ts). three.js loads after the page, so search never waits for it.
import type { Trefoil } from '~/lib/trefoil'

const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
const colorMode = useColorMode()
const dark = computed(() => colorMode.value === 'dark')
const ready = ref(false)
const failed = ref(false)
const held = ref(false)
let knot: Trefoil | undefined
let gone = false

onMounted(async () => {
  try {
    const { createTrefoil } = await import('~/lib/trefoil')
    if (gone || !canvas.value) {
      return
    }
    knot = createTrefoil(canvas.value, {
      dark: dark.value,
      still: matchMedia('(prefers-reduced-motion: reduce)').matches
    })
    ready.value = true
  } catch {
    // No WebGL: the page reads fine without it.
    failed.value = true
  }
})
onBeforeUnmount(() => {
  gone = true
  knot?.dispose()
})
watch(dark, d => knot?.setDark(d))
watch(held, h => knot?.hold(h))

const TURN: Record<string, [number, number]> = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, -0.12], ArrowDown: [0, 0.12] }
function onKey(e: KeyboardEvent) {
  const by = TURN[e.key]
  if (by) {
    e.preventDefault()
    knot?.turn(...by)
  } else if (e.code === 'Space') {
    e.preventDefault()
    held.value = true
  }
}
</script>

<template>
  <figure v-if="!failed">
    <canvas
      ref="canvas"
      class="aspect-square w-full cursor-grab touch-pan-y rounded-lg transition-opacity duration-500 outline-none select-none focus-visible:ring-2 focus-visible:ring-primary active:cursor-grabbing motion-reduce:transition-none"
      :class="ready ? 'opacity-100' : 'opacity-0'"
      role="button"
      tabindex="0"
      aria-label="Trefoil knot. Hold Space to separate the strands, arrow keys to turn it."
      :aria-pressed="held"
      data-trefoil
      @keydown="onKey"
      @keyup.space.prevent="held = false"
      @blur="held = false"
    />
    <figcaption class="text-center text-sm text-muted">
      Hold to separate the strands. Drag to turn the knot.
    </figcaption>
  </figure>
</template>
