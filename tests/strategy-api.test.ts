import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { indexSteps } from '#shared/strategy'
import { unitDistance } from '#shared/strategies/unit-distance'
import type { PaperDigest } from '#shared/types'
import { toyDigest } from '../server/fixtures/toy-digest'
import type { CatalogEntry, McpDeps } from '../server/utils/mcpTools'
import { agentGuide, runPaperTool } from '../server/utils/mcpTools'

const APP = 'https://proofmap.example'
const { nodes } = JSON.parse(readFileSync(new URL('./fixtures/strategy/unit-distance-digest.json', import.meta.url), 'utf8')) as Pick<PaperDigest, 'nodes'>
const digest = { ...toyDigest, slug: 'unit-distance', nodes: nodes.map(n => ({ ...toyDigest.nodes[0]!, ...n })) } as PaperDigest
const entry = { family: { code: '167' }, manuscript: { dir: unitDistance.manuscriptId } } as CatalogEntry
const deps: McpDeps = {
  listPapers: async () => [],
  loadDigest: async slug => slug === 'toy' ? toyDigest : digest,
  loadSources: async () => null,
  loadCatalogEntry: async slug => slug === 'toy' ? null : entry,
  appUrl: APP
}
const strategy = async (step?: string, over: Partial<McpDeps> = {}) =>
  (await runPaperTool({ ...deps, ...over }, 'get_strategy', 'unit-distance', step ? { step } : {})).output as Record<string, unknown>

describe('get_strategy', () => {
  it('outlines the argument in reading order with the page link', async () => {
    const out = await strategy()
    expect((out.steps as { id: string }[]).map(s => s.id)).toEqual(['suppose', 'extract', 'cases', 'bounded', 'graph', 'obstruct', 'conclude'])
    expect((out.connections as { id: string, from: string[] }[]).find(c => c.id === 't-close')!.from).toEqual(['bounded', 'obstruct'])
    expect(out.url).toBe(`${APP}/unit-distance?view=strategy`)
  })

  it('gives every step and connection the page can select, with no missing node', async () => {
    for (const id of indexSteps(unitDistance).keys()) {
      const out = await strategy(id)
      expect(out.id).toBe(id)
      expect(new URL(out.url as string).searchParams.get('step')).toBe(id)
      expect(JSON.stringify(out)).not.toContain('missing_node')
    }
  })

  it('carries the hypothesis match and source ranges', async () => {
    const out = await strategy('t-apply')
    expect(out.hypotheses).toHaveLength(8)
    expect(out.evidence).toContainEqual(expect.objectContaining({ file: 'sections/07-algebra.tex', from: 680, to: 697, page: 51 }))
  })

  it('marks a node the digest no longer has', async () => {
    const out = await strategy('obstruct', { loadDigest: async () => ({ ...digest, nodes: [] }) })
    expect(out).toMatchObject({ missing_node: 'alg-obstruction' })
  })

  it('answers 404 for an unknown step and a paper without one', async () => {
    await expect(strategy('nope')).rejects.toMatchObject({ status: 404 })
    await expect(runPaperTool(deps, 'get_strategy', 'toy', {})).rejects.toMatchObject({ status: 404 })
  })

  it('is announced in the overview and the guide', async () => {
    const { output } = await runPaperTool({ ...deps, loadCatalogEntry: async () => ({ family: {}, manuscript: { dir: unitDistance.manuscriptId } }) as CatalogEntry }, 'get_overview', 'unit-distance', {})
    expect(output).toMatchObject({ strategy: { summary: unitDistance.summary } })
    const md = agentGuide([{ slug: 'unit-distance', title: 'T', authors: [], source: 's', nodes: 1, has_strategy: true, url: `${APP}/unit-distance` }], APP)
    expect(md).toContain(`${APP}/api/v1/papers/unit-distance/get_strategy`)
  })
})
