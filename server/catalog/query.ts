// Read side of the catalog: pure functions over the rows loadCatalog() (server/utils/agentApi.ts) caches. The
// catalog fits in memory, so filtering, search and sorting happen here rather than in SQL.
import type { CatalogStats, DisciplinesResponse, FamiliesQuery, FamiliesResponse, FamilyDetail, FamilyDigest, FamilySummary, ManuscriptItem } from '../../shared/catalog'
import { familyCode } from '../../shared/catalog'
import { FLAGSHIP } from '../../shared/flagship'
import type { FamilyRow, ManuscriptRow } from '../utils/rows'

export const LIMIT_DEFAULT = 50
export const LIMIT_MAX = 400

const REPO = 'https://github.com/openai/math'

/** The LaTeX directory the GitHub fetch stage consumes: `<dir>/build`, except that a manuscript nested in a series keeps paper.tex beside its PDF. */
export const sourceUrl = (dir: string) => `${REPO}/tree/main/preprints/${dir}${dir.includes('/') ? '' : '/build'}`

export interface Catalog {
  families: FamilyRow[] // CONTENTS.md order
  members: Map<number, ManuscriptRow[]>
  /** Finished papers by manuscript dir (the most recently updated paper wins). */
  digests: Map<string, FamilyDigest>
  meta: { sha: string, syncedAt: string } | null
  haystack: Map<number, string>
}

const FLAGSHIP_RANK = new Map(FLAGSHIP.map((f, i) => [f.number, i]))

/** Only what has a finished paper: a manuscript without one is left out, and so is a family left with none. */
export function buildCatalog(families: FamilyRow[], manuscripts: ManuscriptRow[], digests: Map<string, FamilyDigest>, meta: Catalog['meta']): Catalog {
  const members = new Map<number, ManuscriptRow[]>()
  for (const m of manuscripts.filter(x => digests.has(x.dir)).sort((a, b) => a.position - b.position)) {
    members.set(m.familyNumber, [...members.get(m.familyNumber) ?? [], m])
  }
  const sorted = families.filter(f => members.has(f.number))
    .map(f => ({ ...f, memberCount: members.get(f.number)!.length, hasLean: members.get(f.number)!.some(m => m.hasLean) }))
    .sort((a, b) => a.position - b.position)
  const haystack = new Map(sorted.map(f => [f.number, [f.title, f.description, ...(members.get(f.number) ?? []).flatMap(m => [m.title, m.abstract])].join('\n').toLowerCase()]))
  return { families: sorted, members, digests, meta, haystack }
}

function summary(c: Catalog, f: FamilyRow): FamilySummary {
  return {
    number: f.number,
    code: familyCode(f.number),
    title: f.title,
    description: f.description,
    discipline: f.discipline,
    disciplineSlug: f.disciplineSlug,
    members: f.memberCount,
    hasLean: f.hasLean,
    ...(f.reasoningTrace ? { reasoningTrace: `${REPO}/blob/main/${f.reasoningTrace}` } : {}),
    digested: (c.members.get(f.number) ?? []).map(m => c.digests.get(m.dir)!)
  }
}

function manuscriptItem(c: Catalog, m: ManuscriptRow): ManuscriptItem {
  return {
    dir: m.dir,
    title: m.title,
    abstract: m.abstract,
    ...(m.publishedOn ? { publishedOn: m.publishedOn } : {}),
    pdfUrl: `${REPO}/blob/main/preprints/${m.dir}/${m.pdfFile}`,
    sourceUrl: sourceUrl(m.dir),
    readmeUrl: `${REPO}/tree/main/preprints/${m.dir}`,
    hasLean: m.hasLean,
    digest: c.digests.get(m.dir)!
  }
}

export function queryFamilies(c: Catalog, q: FamiliesQuery = {}): FamiliesResponse {
  const needle = q.q?.trim().toLowerCase()
  const rows = c.families.filter(f => (!needle || c.haystack.get(f.number)!.includes(needle))
    && (!q.discipline || f.disciplineSlug === q.discipline)
    && (!q.lean || f.hasLean === (q.lean === '1')))
  const rank = (f: FamilyRow) => FLAGSHIP_RANK.get(f.number) ?? Infinity
  const byNumber = (a: FamilyRow, b: FamilyRow) => a.number - b.number
  const sorts: Record<NonNullable<FamiliesQuery['sort']>, (a: FamilyRow, b: FamilyRow) => number> = {
    flagship: (a, b) => (rank(a) - rank(b) || byNumber(a, b)),
    number: byNumber,
    title: (a, b) => a.title.localeCompare(b.title) || byNumber(a, b),
    members: (a, b) => b.memberCount - a.memberCount || byNumber(a, b)
  }
  rows.sort(sorts[q.sort ?? 'flagship'])
  const offset = q.offset ?? 0
  const limit = Math.min(q.limit ?? LIMIT_DEFAULT, LIMIT_MAX)
  return { total: rows.length, offset, limit, families: rows.slice(offset, offset + limit).map(f => summary(c, f)) }
}

export function familyDetail(c: Catalog, n: number): FamilyDetail | null {
  const f = c.families.find(x => x.number === n)
  return f ? { ...summary(c, f), manuscripts: (c.members.get(n) ?? []).map(m => manuscriptItem(c, m)) } : null
}

/** The family and manuscript a paper digests, for GET /api/papers/:slug and get_overview. */
export function manuscriptEntry(c: Catalog, dir: string): { family: FamilySummary, manuscript: ManuscriptItem } | null {
  for (const [n, list] of c.members) {
    const m = list.find(x => x.dir === dir)
    const f = m && c.families.find(x => x.number === n)
    if (m && f) {
      return { family: summary(c, f), manuscript: manuscriptItem(c, m) }
    }
  }
  return null
}

/** Disciplines in the order overview.tex introduces them (= their first family's position). */
export function disciplineList(c: Catalog): DisciplinesResponse['disciplines'] {
  const out = new Map<string, DisciplinesResponse['disciplines'][number]>()
  for (const f of c.families) {
    const d = out.get(f.disciplineSlug) ?? { slug: f.disciplineSlug, name: f.discipline, families: 0 }
    d.families++
    out.set(f.disciplineSlug, d)
  }
  return [...out.values()]
}

export function catalogStats(c: Catalog): CatalogStats {
  return {
    families: c.families.length,
    manuscripts: [...c.members.values()].reduce((sum, l) => sum + l.length, 0),
    disciplines: new Set(c.families.map(f => f.disciplineSlug)).size,
    lean: c.families.filter(f => f.hasLean).length,
    sha: c.meta?.sha ?? '',
    syncedAt: c.meta?.syncedAt ?? ''
  }
}
