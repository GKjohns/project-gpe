// The openai/math catalog: parsing the index (fixtures are excerpts of the real files: families 017, 049, 113), the
// sync (into the Supabase fake), the read-side queries, and the two list rules (public papers only; the site's own fetches unlogged).
import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import * as h3 from 'h3' // the root h3 is pinned to Nitro's v1 (package.json)
import { familyCode, disciplineSlug } from '../shared/catalog'
import { FLAGSHIP } from '../shared/flagship'
import { normalizeIndexText, parseContents, parseLeanDirs, parseOverview, parseReasoningTraces, publishedOnFromDir, validateCatalog } from '../server/catalog/parse'
import { CatalogInvalidError, manuscriptDirFor, syncCatalog } from '../server/catalog/sync'
import { toyDigest } from '../server/fixtures/toy-digest'
import { invalidateCatalog, listPublicPaperItems, loadCatalog } from '../server/utils/agentApi'
import type { AgentRequestEntry } from '../server/utils/agentLog'
import { logAgentRequest, setAgentLogSink } from '../server/utils/agentLog'
import { setSupabase } from '../server/utils/supabase'
import { createFakeSupabase } from './helpers/fakeSupabase'
import { familyRow, manuscriptRow } from '../server/utils/rows'
import { buildCatalog, catalogStats, disciplineList, familyDetail, queryFamilies, sourceUrl } from '../server/catalog/query'

// Finished = has a strategy; here only the stable-coordinate manuscript does.
vi.mock('#shared/strategies', () => ({ hasStrategy: (dir: string | null) => dir === 'A-stable-coordinate-that-is-not-a-coordinate-in-four-variables-October-5-2026', loadStrategy: async () => null }))

const FIX = new URL('./fixtures/catalog/', import.meta.url)
const file = (name: string) => readFileSync(new URL(name, FIX), 'utf8')
const SHA = 'a'.repeat(40)
const NONCOORD = 'A-stable-coordinate-that-is-not-a-coordinate-in-four-variables-October-5-2026'

function fakeFetch(files: Record<string, string> = {}) {
  const served: Record<string, string> = { 'CONTENTS.md': file('CONTENTS.md'), 'overview.tex': file('overview.tex'), 'lean/formalization.yaml': file('formalization.yaml'), 'README.md': file('README.md'), ...files }
  return async (url: string) => {
    if (url.startsWith('https://api.github.com/')) {
      return new Response(SHA)
    }
    const path = url.split(`/${SHA}/`)[1] ?? ''
    return path in served ? new Response(served[path]) : new Response('not found', { status: 404 })
  }
}

describe('parsing the index', () => {
  const contents = parseContents(file('CONTENTS.md'))
  const overview = parseOverview(file('overview.tex'))

  it('reads families, members and disciplines', () => {
    expect(contents.errors).toEqual([])
    expect(contents.families.map(f => [f.number, f.members.length])).toEqual([[17, 1], [49, 2], [113, 2]])
    expect(contents.families[1]!.title).toBe('A stable-coordinate counterexample in four variables')
    expect(contents.families[1]!.members[0]).toMatchObject({ dir: NONCOORD, pdfFile: 'stable-coordinate-four-variables.pdf' })
    expect(overview.map(e => [e.number, e.discipline, e.dirs.length])).toEqual([
      [17, 'Number theory', 1],
      [49, 'Algebraic and complex geometry', 2],
      [113, 'Theoretical computer science', 2]
    ])
    expect(validateCatalog(contents, overview)).toEqual({ ok: true, problems: [] })
  })

  it('normalizes index text to $…$ math without HTML, keeping paragraphs', () => {
    expect(normalizeIndexText('over $`\\overline{\\mathbb Q}`$ at <i>p</i>, x<sub>n</sub> y<sup>2</sup> &amp; &lt; &#8211;\n  wrapped\n\nnext')).toBe('over $\\overline{\\mathbb Q}$ at p, x$_{n}$ y$^{2}$ & < –\u0020wrapped\n\nnext')
    expect(normalizeIndexText('time. ([Lean](lean/docs/378.md)) [x](https://eccc.weizmann.ac.il/r/)')).toBe('time. ([Lean](https://github.com/openai/math/blob/main/lean/docs/378.md)) [x](https://eccc.weizmann.ac.il/r/)')
    const abstracts = contents.families.flatMap(f => f.members.map(m => m.abstract))
    expect(abstracts.some(a => a.includes('\n\n'))).toBe(true)
    expect(abstracts.join(' ')).not.toMatch(/<\/?(i|sub|sup)>|\$`|&emsp;/)
  })

  it('reads Lean only from sources:, and the reasoning traces', () => {
    const lean = parseLeanDirs(file('formalization.yaml'))
    expect(lean.size).toBe(3)
    expect(lean.has('The-irrationality-exponent-of-pi-is-2-September-24-2026')).toBe(false)
    expect(parseReasoningTraces(file('README.md')).get(17)).toBe('reasoning_traces/irrationality-exponent-of-pi.pdf')
  })

  it('derives dates and codes', () => {
    expect(publishedOnFromDir(NONCOORD)).toBe('2026-10-05')
    expect(publishedOnFromDir('no-date-here')).toBeNull()
    expect(familyCode(49)).toBe('049')
    expect(disciplineSlug('Algebraic and complex geometry')).toBe('algebraic-and-complex-geometry')
  })

  it('fails validation when a family\'s members differ, or a cell is unrecognized', () => {
    const dropped = parseOverview(file('overview.tex').replace(/\\enspace\\textperiodcentered\\enspace\\href\{[^}]+\}\{[^}]*\}/, ''))
    expect(validateCatalog(contents, dropped).problems).toEqual([expect.stringContaining('members differ')])
    const junk = parseContents(file('CONTENTS.md').replace('<td>', '<td>\nnot a family\n</td><td>'))
    expect(validateCatalog(junk, overview).ok).toBe(false)
  })

  it('flagship numbers are unique', () => {
    expect(new Set(FLAGSHIP.map(f => f.number)).size).toBe(FLAGSHIP.length)
  })
})

describe('parsing the index: cells with a leading anchor (upstream, Nov 2026)', () => {
  const contents = () => parseContents(file('anchored-CONTENTS.md'))
  const STRONG = 'Strongly-polynomial-linear-programming-November-24-2026'
  const HIRSCH = 'Superpolynomial-graph-diameter-of-simple-polytopes-November-24-2026'

  it('reads `<a name="family-380"></a>**380. …**` as a family, so its members do not land on 378', () => {
    const c = contents()
    expect(c.errors).toEqual([])
    expect(c.families.map(f => [f.number, f.members.map(m => m.dir)])).toEqual([
      [378, ['The-Exponential-Time-Hypothesis-is-False-October-25-2026']],
      [380, [STRONG, HIRSCH]]
    ])
    expect(c.families[1]).toMatchObject({ title: 'Strongly polynomial-time linear programming' })
    expect(c.families[1]!.description).toMatch(/^A deterministic algorithm solves linear programs/)
    expect(c.families[1]!.description).not.toContain('<a')
    expect(validateCatalog(c, parseOverview(file('anchored-overview.tex')))).toEqual({ ok: true, problems: [] })
  })

  it('tolerates several empty anchors and id= ones, and still reports a cell it cannot read', () => {
    const cell = (body: string) => `<table><tbody><tr>\n<td>\n\n${body}\n\n</td>\n</tr></tbody></table>`
    expect(parseContents(cell('<a id=\'f\'></a> <A NAME="family-381"></A>\n**381. A title.** A description.')).families).toMatchObject([{ number: 381, title: 'A title', description: 'A description.' }])
    // An anchor with content, or one in the middle of a cell, is not skipped.
    expect(parseContents(cell('<a name="x">text</a>**381. A title.** D.')).errors).toHaveLength(1)
    expect(parseContents(cell('<a name="x"></a>Something else entirely')).errors).toEqual(['CONTENTS.md: unrecognized cell "Something else entirely"'])
  })

  it('validation still catches a real mismatch between the two files', () => {
    const tex = file('anchored-overview.tex').replace(`preprints/${HIRSCH}/`, 'preprints/Some-Other-Paper-November-24-2026/')
    expect(validateCatalog(contents(), parseOverview(tex)).problems).toEqual(['family 380: members differ between CONTENTS.md and overview.tex'])
  })
})

describe('sync', () => {
  let fake: ReturnType<typeof createFakeSupabase>
  beforeAll(() => {
    // Seed rows skip the fake's column defaults, so they carry id, timestamps and manuscript_dir themselves.
    const row = (slug: string, isPublic: boolean, sourceRef: string, digest = true) => ({
      id: randomUUID(), slug, title: slug, authors: [], source_kind: 'github', source_ref: sourceRef, public: isPublic, manuscript_dir: null,
      digest: digest ? { ...toyDigest, slug } : null, created_at: new Date().toISOString(), updated_at: new Date().toISOString()
    })
    const ref = `https://github.com/openai/math/tree/main/preprints/${NONCOORD}/build`
    fake = createFakeSupabase({
      papers: [
        row('noncoordinate', true, ref),
        row('noncoordinate-agent', false, ref),
        row('pfr', false, 'arxiv:2311.05762'),
        row('undigested', true, `https://github.com/openai/math/tree/main/preprints/Entropy-and-Face-Dimension-of-the-Perfect-Matching-Polytope-September-23-2026/build`, false)
      ]
    })
    setSupabase(fake.client)
  })

  it('writes the catalog, links papers by source_ref, and a second sync changes nothing', async () => {
    const first = await syncCatalog({ fetchImpl: fakeFetch() })
    expect(first).toMatchObject({ sha: SHA, families: 3, manuscripts: 5, disciplines: 3, lean: 2, leanManuscripts: 3, written: { families: 3, manuscripts: 5 } })
    expect(first.linked).toEqual(['noncoordinate', 'noncoordinate-agent', 'undigested'])
    expect(fake.tables.papers!.find(p => p.slug === 'noncoordinate')!.manuscript_dir).toBe(NONCOORD)
    expect(fake.tables.families).toHaveLength(3)
    expect(fake.tables.manuscripts).toHaveLength(5)
    expect(fake.tables.catalog_meta!.find(r => r.key === 'openai-math')).toMatchObject({ key: 'openai-math', value: { sha: SHA, counts: { families: 3, manuscripts: 5 } } })

    const second = await syncCatalog({ fetchImpl: fakeFetch() })
    expect(second).toMatchObject({ written: { families: 0, manuscripts: 0 }, linked: [], stale: { families: [], manuscripts: [] } })
  })

  it('refuses an index that fails validation unless forced, and keeps families that leave it', async () => {
    const tex = file('overview.tex').split('\n').filter(l => !l.startsWith('\\resultentry{017}')).join('\n')
    await expect(syncCatalog({ fetchImpl: fakeFetch({ 'overview.tex': tex }) })).rejects.toBeInstanceOf(CatalogInvalidError)
    const contents = file('CONTENTS.md').replace(/<tbody><tr>\n<td>\n\n\*\*017\.[\s\S]*?(?=<tbody><tr>\n<td>\n\n\*\*049\.)/, '')
    const forced = await syncCatalog({ force: true, fetchImpl: fakeFetch({ 'CONTENTS.md': contents, 'overview.tex': tex }) })
    expect(forced.families).toBe(2)
    expect(forced.stale.families).toEqual([17])
    expect(fake.tables.families!.some(f => f.number === 17)).toBe(true)
    await syncCatalog({ fetchImpl: fakeFetch() })
  })

  it('holds only finished papers, their manuscripts and their families', async () => {
    invalidateCatalog()
    const c = await loadCatalog()
    expect(catalogStats(c)).toEqual({ families: 1, manuscripts: 1, disciplines: 1, lean: 1, sha: SHA, syncedAt: expect.any(String) })
    expect(queryFamilies(c)).toMatchObject({ total: 1, families: [{ code: '049', members: 1, digested: [{ slug: 'noncoordinate', dir: NONCOORD }] }] })
    expect(disciplineList(c)).toEqual([{ slug: 'algebraic-and-complex-geometry', name: 'Algebraic and complex geometry', families: 1 }])
    // The family's other manuscript has no paper, and 113 is only a public paper with no digest.
    expect(familyDetail(c, 49)!.manuscripts).toHaveLength(1)
    expect(familyDetail(c, 49)!.manuscripts[0]).toMatchObject({
      pdfUrl: `https://github.com/openai/math/blob/main/preprints/${NONCOORD}/stable-coordinate-four-variables.pdf`,
      sourceUrl: `https://github.com/openai/math/tree/main/preprints/${NONCOORD}/build`,
      publishedOn: '2026-10-05',
      hasLean: true,
      digest: { slug: 'noncoordinate' }
    })
    expect(familyDetail(c, 17)).toBeNull()
    expect(familyDetail(c, 113)).toBeNull()
  })

  it('queries: filters, search, sort and paging', () => {
    const manuscripts = fake.tables.manuscripts!.map(m => manuscriptRow(m as never))
    const c = buildCatalog(fake.tables.families!.map(f => familyRow(f as never)), manuscripts,
      new Map(manuscripts.map(m => [m.dir, { slug: m.dir, dir: m.dir, counts: { nodes: 1, sections: 1, novel: 0, friction: 0 } }])), null)
    expect(queryFamilies(c, { lean: '1' }).families.map(f => f.number)).toEqual([49, 113])
    expect(queryFamilies(c, { discipline: 'number-theory' }).families.map(f => f.number)).toEqual([17])
    expect(queryFamilies(c, { q: 'PERFECT MATCHING' }).families.map(f => f.number)).toEqual([113])
    expect(queryFamilies(c).families.map(f => f.number)).toEqual([17, 49, 113]) // shared/flagship.ts order
    expect(queryFamilies(c, { sort: 'members', limit: 1, offset: 1 })).toMatchObject({ total: 3, offset: 1, limit: 1, families: [{ number: 113 }] })
    expect(familyDetail(c, 17)!.reasoningTrace).toBe('https://github.com/openai/math/blob/main/reasoning_traces/irrationality-exponent-of-pi.pdf')
  })

  it('GET /api/papers lists finished papers only, with their family', async () => {
    const items = await listPublicPaperItems()
    expect(items.map(p => p.slug)).toEqual(['noncoordinate'])
    expect(items[0]).toMatchObject({ family: { number: 49, code: '049', disciplineSlug: 'algebraic-and-complex-geometry' }, hasLean: true, counts: { nodes: toyDigest.nodes.length } })
    expect(items[0]).not.toHaveProperty('run')
  })
})

describe('a series of manuscripts nested in one directory (family 389, upstream Dec 31, 2026)', () => {
  const SERIES = 'The-arithmetic-tensor-curve-December-30-2026'
  const CAT0 = 'Sharp-fillings-in-CAT(0)-spaces-October-2-2026'
  const cell = (body: string) => `<tbody><tr>\n<td>\n\n${body}\n\n</td>\n</tr></tbody>\n`
  const href = (path: string) => `\\href{https://github.com/openai/math/blob/main/preprints/${path}}{x}`
  const md = [
    `<a name="family-389"></a>**389. The arithmetic tensor curve.** A curve. ([Lean](lean/docs/389.md))\n\n[**Reading guide (PDF)**](preprints/${SERIES}/guide/guide.pdf) · [Table of papers and sources](preprints/${SERIES}/guide/README.md)`,
    `&emsp;[VII.A. Lattices](preprints/${SERIES}/VII.A/paper.pdf)\n\nAbstract A (see [VII](preprints/${SERIES}/VII/paper.pdf)).`,
    `&emsp;[VII. The conjecture](preprints/${SERIES}/VII/paper.pdf)\n\nAbstract.`,
    '**390. A flat family.** D.',
    `&emsp;[Fillings in CAT(0) spaces](preprints/${CAT0}/paper.pdf)\n\nAbstract.`
  ].map(cell).join('')
  // The series' entry runs over several lines, and links its guide too.
  const tex = [
    '\\cataloguesection{Number theory}{2}',
    '\\resultentry{389}{The arithmetic tensor curve}{A curve.}{%',
    `${href(`${SERIES}/guide/guide.pdf`)}\\enspace${href(`${SERIES}/guide/README.md`)}\\par`,
    `${href(`${SERIES}/VII.A/paper.pdf`)}\\allowbreak%`,
    `${href(`${SERIES}/VII/paper.pdf`)}\\par`,
    '}',
    `\\resultentry{390}{A flat family}{D.}{${href(`${CAT0}/paper.pdf`)}}`
  ].join('\n')
  const yaml = `sources:\n  - title: VII\n    id: ../preprints/${SERIES}/VII/paper.pdf\n  - title: flat\n    id: ../preprints/${CAT0}/paper.pdf\nrelated_formalizations:\n`

  it('keys each manuscript by its nested path, and leaves one-segment keys alone', () => {
    const c = parseContents(md)
    expect(c.errors).toEqual([])
    expect(c.families.map(f => f.members.map(m => [m.dir, m.pdfFile]))).toEqual([
      [[`${SERIES}/VII.A`, 'paper.pdf'], [`${SERIES}/VII`, 'paper.pdf']],
      [[CAT0, 'paper.pdf']]
    ])
    expect(c.families[0]!.description).toBe('A curve. ([Lean](https://github.com/openai/math/blob/main/lean/docs/389.md))')
    expect(parseOverview(tex).map(e => e.dirs)).toEqual([[`${SERIES}/VII.A`, `${SERIES}/VII`], [CAT0]])
    expect(validateCatalog(c, parseOverview(tex))).toEqual({ ok: true, problems: [] })
    expect([...parseLeanDirs(yaml)]).toEqual([`${SERIES}/VII`, CAT0])
    expect(publishedOnFromDir(`${SERIES}/VII.A`)).toBe('2026-12-30')
  })

  it('points at the nested source directory, which has no build/', () => {
    expect(sourceUrl(`${SERIES}/VII`)).toBe(`https://github.com/openai/math/tree/main/preprints/${SERIES}/VII`)
    expect(sourceUrl(NONCOORD)).toBe(`https://github.com/openai/math/tree/main/preprints/${NONCOORD}/build`)
  })

  it('syncs one row each and links papers to the manuscript their source names', async () => {
    const paper = (slug: string, dir: string) => ({ id: randomUUID(), slug, title: slug, authors: [], source_kind: 'github', source_ref: sourceUrl(dir), public: false, manuscript_dir: null, digest: null })
    const fake = createFakeSupabase({ papers: [paper('vii', `${SERIES}/VII`), paper('series', SERIES), paper('flat', CAT0)] })
    setSupabase(fake.client)
    const report = await syncCatalog({ fetchImpl: fakeFetch({ 'CONTENTS.md': md, 'overview.tex': tex, 'lean/formalization.yaml': yaml }) })
    expect(report).toMatchObject({ families: 2, manuscripts: 3, leanManuscripts: 2, linked: ['flat', 'vii'], warnings: [] })
    expect(fake.tables.papers!.map(p => p.manuscript_dir)).toEqual([`${SERIES}/VII`, null, CAT0])
    expect(await manuscriptDirFor(`https://github.com/openai/math/blob/main/preprints/${SERIES}/VII.A/paper.tex`)).toBe(`${SERIES}/VII.A`)
    expect(await manuscriptDirFor(sourceUrl(CAT0))).toBe(CAT0)
    expect(await manuscriptDirFor(`https://github.com/openai/math/tree/main/preprints/${SERIES}`)).toBeNull()
  })
})

describe('agent log skips the site\'s own fetches', () => {
  it('same-origin and x-proofmap-site requests write no row; a plain one does', async () => {
    for (const name of ['getRequestHeader', 'getRequestIP', 'getQuery'] as const) {
      vi.stubGlobal(name, h3[name])
    }
    const rows: AgentRequestEntry[] = []
    const prev = setAgentLogSink(async (e) => {
      rows.push(...e)
    })
    const app = h3.createApp().use(h3.eventHandler((event) => {
      logAgentRequest(event, { surface: 'v1', tool: 'list_families', status: 200, ms: 1 })
      return 'ok'
    }))
    const web = h3.toWebHandler(app)
    const get = (headers: Record<string, string>) => web(new Request('http://localhost/api/v1/families', { headers }))
    await get({ 'sec-fetch-site': 'same-origin' })
    await get({ 'x-proofmap-site': '1' })
    expect(rows).toHaveLength(0)
    await get({ 'user-agent': 'curl/8.7.1' })
    await vi.waitFor(() => expect(rows).toHaveLength(1))
    expect(rows[0]).toMatchObject({ tool: 'list_families', client: 'curl' })
    setAgentLogSink(prev)
    vi.unstubAllGlobals()
  })
})
