import type { LocationQuery, RouteLocationRaw } from 'vue-router'

/**
 * Selected node id ↔ `/[paper]/[node]`. Query (`view`, the reader's place) is carried across selections; Overview's and
 * Strategy's means nothing there, so from those a statement opens on its own page.
 */
export function useSelection() {
  const route = useRoute()
  const router = useRouter()
  const paperSlug = computed(() => String(route.params.paper ?? ''))
  const selectedId = computed(() => String(route.params.node ?? ''))
  // The Proof and Paper views' node card can be closed; any selection (even of the current node) brings it back.
  const cardClosed = useState('node-card-closed', () => false)

  function linkTo(id: string, query: LocationQuery = route.params.node ? route.query : {}): RouteLocationRaw {
    return { path: `/${paperSlug.value}/${id}`, query }
  }

  /** Pushes by default so browser back walks the selection history; pass `replace` for programmatic moves. */
  function select(id: string, opts: { replace?: boolean } = {}) {
    cardClosed.value = false
    if (id === selectedId.value) {
      return
    }
    return opts.replace ? router.replace(linkTo(id)) : router.push(linkTo(id))
  }

  /** Updates one query param in place (view toggles shouldn't add history entries). */
  function setQuery(key: string, value: string | undefined) {
    const query = Object.fromEntries(Object.entries(route.query).filter(([k]) => k !== key))
    if (value !== undefined) {
      query[key] = value
    }
    return router.replace({ path: route.path, query })
  }

  return { paperSlug, selectedId, cardClosed, select, linkTo, setQuery }
}
