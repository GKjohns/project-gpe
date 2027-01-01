<script setup lang="ts">
// One paper's wire figure (app/lib/figures). three.js loads after the page; without WebGL the space stays empty.
import type { Figure } from '~/lib/figures'
import type { FigureName } from '~/utils/newPapers'

const props = defineProps<{ name: FigureName, active: boolean }>()

const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
const colorMode = useColorMode()
const dark = computed(() => colorMode.value === 'dark')
const ready = ref(false)
let figure: Figure | undefined
let gone = false

onMounted(async () => {
  try {
    const { createFigure, FIGURES } = await import('~/lib/figures')
    if (gone || !canvas.value) {
      return
    }
    figure = createFigure(canvas.value, FIGURES[props.name], {
      dark: dark.value,
      still: matchMedia('(prefers-reduced-motion: reduce)').matches
    })
    figure.activate(props.active)
    ready.value = true
  } catch (error) {
    console.warn('[figure]', props.name, error)
  }
})
onBeforeUnmount(() => {
  gone = true
  figure?.dispose()
})
watch(dark, d => figure?.setDark(d))
watch(() => props.active, a => figure?.activate(a))
</script>

<template>
  <canvas
    ref="canvas"
    class="w-full transition-opacity duration-500 motion-reduce:transition-none"
    :class="ready ? 'opacity-100' : 'opacity-0'"
    aria-hidden="true"
    :data-figure="name"
  />
</template>
