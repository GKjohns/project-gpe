<script setup lang="ts">
// The hero's excerpt: a theorem with phrases marked, and the plain version of whichever phrase is picked. It goes
// through the phrases once when it comes into view, then rests; a click, key or hover takes over.
const PAPER = '/newtonian-explosions/1-threshold?view=paper'
const PLAIN = [
  'Set up to five stars moving under gravity, and they will almost always keep going forever.',
  'With six or more, a random start has a real chance of ending another way.',
  'It can happen as soon as you like. Within a year, or within a second.',
  'The widest gap between them grows without limit before that time is up.'
]
const PAUSE = 4000

// Theorem 1.1 (i), word for word; `mark` is the plain line a phrase belongs to. `keep` holds a short phrase on one line.
const INTRO = '<b>Theorem 1.1.</b> Fix any $N\\ge2$ positive masses in dimension two or three. […] Let $D$ denote the largest separation between bodies.'
const PHRASES: { text: string, mark?: number, keep?: boolean }[] = [
  { text: 'For $N\\le5$, almost every solution is complete.', mark: 0 },
  { text: 'For $N\\ge6$,', mark: 1, keep: true },
  { text: 'given any $\\tau>0$,' },
  { text: 'a set of positive volume', mark: 1 },
  { text: 'has' },
  { text: 'forward lifetime $T<\\tau$', mark: 2, keep: true },
  { text: 'and' },
  { text: '$D(t)\\to\\infty$ as $t\\uparrow T$.', mark: 3, keep: true }
]
// Punctuation stays on the line of the formula it follows.
const html = (text: string) => text.replace(/\$([^$]+)\$([.,]?)/g, (_, tex, end) => `<span class="whitespace-nowrap">${renderTex(tex, false)}${end}</span>`)
const intro = html(INTRO)
const phrases = PHRASES.map(p => ({ ...p, html: html(p.text) }))

const card = useTemplateRef<HTMLElement>('card')
const current = ref(0)
const taken = ref(false)
let timer: ReturnType<typeof setInterval> | undefined
let observer: IntersectionObserver | undefined

function stop() {
  clearInterval(timer)
  observer?.disconnect()
}
function pick(i: number) {
  stop()
  taken.value = true
  current.value = i
}

onMounted(() => {
  if (taken.value || !card.value || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return
  }
  observer = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting) {
      return
    }
    observer?.disconnect()
    timer = setInterval(() => {
      current.value++
      if (current.value >= PLAIN.length - 1) {
        stop()
      }
    }, PAUSE)
  }, { threshold: 0.6 })
  observer.observe(card.value)
})
onBeforeUnmount(stop)
</script>

<template>
  <section
    ref="card"
    aria-label="An excerpt from Newtonian explosions, explained"
    class="overflow-hidden rounded-lg bg-default ring ring-default"
    data-marked-page
  >
    <div class="flex justify-between gap-4 border-b border-default px-5 py-2.5 text-sm text-muted">
      <span class="font-medium text-highlighted">Newtonian explosions</span>
      <span>Page 1 of 225</span>
    </div>
    <!-- eslint-disable vue/no-v-html -- KaTeX output of the constants above -->
    <div
      data-excerpt
      class="space-y-2.5 px-5 py-6 text-[1.0625rem]/[1.6] text-highlighted italic sm:px-7"
    >
      <p v-html="intro" />
      <p class="pl-7 -indent-6">
        (i)&ensp;<template
          v-for="(p, i) in phrases"
          :key="i"
        >
          <span
            v-if="p.mark !== undefined"
            role="button"
            tabindex="0"
            :aria-pressed="current === p.mark"
            data-mark
            :class="{ 'whitespace-nowrap': p.keep }"
            @click="pick(p.mark)"
            @pointerenter="pick(p.mark)"
            @keydown.enter.space.prevent="pick(p.mark)"
            v-html="p.html"
          />
          <span
            v-else
            v-html="p.html"
          />{{ ' ' }}
        </template>
      </p>
    </div>
    <!-- eslint-enable vue/no-v-html -->
    <div class="border-t border-default bg-muted px-5 pt-5 pb-4 sm:px-7">
      <!-- Every line sits in the same cell, so the card keeps the height of the longest. -->
      <div
        class="grid"
        :aria-live="taken ? 'polite' : 'off'"
      >
        <p
          v-for="(line, i) in PLAIN"
          :key="line"
          class="col-start-1 row-start-1 text-xl/[1.4] tracking-tight text-pretty text-highlighted transition-opacity duration-200 motion-reduce:transition-none"
          :class="{ 'invisible opacity-0': current !== i }"
        >
          {{ line }}
        </p>
      </div>
      <div class="mt-4 flex items-center justify-between gap-4">
        <div class="-ml-2 flex">
          <button
            v-for="(_, i) in PLAIN"
            :key="i"
            type="button"
            :aria-label="`Phrase ${i + 1} of ${PLAIN.length}`"
            :aria-pressed="current === i"
            class="grid size-6 cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-primary"
            @click="pick(i)"
          >
            <span
              class="size-1.5 rounded-full"
              :class="current === i ? 'bg-inverted' : 'bg-accented'"
            />
          </button>
        </div>
        <UButton
          :to="PAPER"
          label="Open this paper"
          trailing-icon="i-lucide-arrow-right"
          color="neutral"
          variant="link"
          class="px-0"
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
/* The face the paper is set in, where the system has it. */
[data-excerpt] {
  font-family: 'Palatino Linotype', Palatino, 'Book Antiqua', serif;
}
[data-excerpt] :deep(b) {
  font-style: normal;
}
[data-excerpt] :deep(.katex) {
  font-size: 1.06em;
  text-indent: 0;
}
[data-mark] {
  cursor: pointer;
  padding: 2px 1px;
  border-radius: 2px;
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
  background: var(--highlighter-faint);
  transition: background 0.2s;
}
[data-mark]:hover,
[data-mark][aria-pressed='true'] {
  background: var(--highlighter);
}
[data-mark]:focus-visible {
  outline: 2px solid var(--ui-primary);
  outline-offset: 1px;
}
</style>
