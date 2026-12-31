/**
 * The reader's own "understood" marks for one strategy version, kept in this browser. Personal reading state: it says
 * nothing about whether a step is correct.
 */
export function useUnderstood(manuscriptId: string, version: string) {
  const key = `proofmap:understood:${manuscriptId}:${version}`
  const ids = ref<string[]>([])
  const history = ref<string[][]>([])

  onMounted(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
      ids.value = Array.isArray(saved) ? saved.filter(x => typeof x === 'string') : []
    } catch {
      ids.value = []
    }
  })

  function write(next: string[]) {
    ids.value = next
    try {
      if (next.length) {
        localStorage.setItem(key, JSON.stringify(next))
      } else {
        localStorage.removeItem(key)
      }
    } catch {
      // Private mode or a full store: the marks last for this visit.
    }
  }
  function change(next: string[]) {
    history.value = [...history.value, ids.value]
    write(next)
  }

  return {
    set: computed(() => new Set(ids.value)),
    canUndo: computed(() => history.value.length > 0),
    toggle: (id: string) => change(ids.value.includes(id) ? ids.value.filter(x => x !== id) : [...ids.value, id]),
    reset: () => change([]),
    undo: () => {
      const previous = history.value.at(-1)
      if (previous) {
        history.value = history.value.slice(0, -1)
        write(previous)
      }
    }
  }
}
