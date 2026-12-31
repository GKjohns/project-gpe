// The bar every authored strategy meets, one block per file in shared/strategies. Fixtures are trimmed digests: node
// ids, kinds and numbers, and the numbers of the paper's equations. Run one: `npx vitest run tests/strategies.test.ts -t <slug>`.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import katex from 'katex'
import { describe, expect, it } from 'vitest'
import type { Strategy } from '../shared/strategy'
import { allEvidence, indexSteps, staleNodeIds, validateStrategy } from '../shared/strategy'
import { layoutArgument } from '../shared/strategyLayout'

// Read from disk, and imported by a path vite can't expand: vitest caches such expansions, so a new file would be
// skipped without a word.
const slugs = readdirSync(new URL('../shared/strategies/', import.meta.url))
  .filter(f => f.endsWith('.ts') && f !== 'index.ts').map(f => f.replace('.ts', ''))
const loadFailures: string[] = []
const authored = (await Promise.all(slugs.map(async (slug) => {
  try {
    const mod = await import(/* @vite-ignore */ fileURLToPath(new URL(`../shared/strategies/${slug}.ts`, import.meta.url))) as Record<string, Strategy>
    return { slug, strategy: Object.values(mod).find(x => x?.manuscriptId)! }
  } catch (err) {
    loadFailures.push(`${slug}: ${err}`)
  }
}))).filter(x => !!x)

it('loads every strategy file', () => expect(loadFailures).toEqual([]))

interface Fixture { manuscriptId?: string, nodes: { id: string, kind: string, number?: string }[], equations: string[] }

function overlaps(l: ReturnType<typeof layoutArgument>) {
  const labels = l.connectors.map(c => ({ id: c.id, x: c.label.side ? c.label.x : c.label.x - c.label.w / 2, y: c.label.y - 12, w: c.label.w, h: 24 }))
  const boxes = [...l.moves.filter(m => !m.group), ...labels]
  return boxes.flatMap((a, i) => boxes.slice(i + 1)
    .filter(b => a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1)
    .map(b => `${a.id}/${b.id}`))
}

/** Every string a reader sees. */
function prose(v: unknown, out: string[] = []): string[] {
  if (typeof v === 'string') {
    out.push(v)
  } else if (Array.isArray(v)) {
    v.forEach(x => prose(x, out))
  } else if (v && typeof v === 'object') {
    Object.entries(v).forEach(([k, x]) => k === 'sourceRef' || k === 'nodeId' || prose(x, out))
  }
  return out
}

describe.each(authored)('$slug', ({ slug, strategy }) => {
  const fixtureUrl = new URL(`./fixtures/strategy/${slug}-digest.json`, import.meta.url)
  const digest = existsSync(fixtureUrl) ? JSON.parse(readFileSync(fixtureUrl, 'utf8')) as Fixture : null

  it('is structurally sound', () => expect(validateStrategy(strategy)).toEqual([]))

  it('points only at statements the digest has', () => {
    expect(digest).not.toBeNull()
    if (digest!.manuscriptId) {
      expect(strategy.manuscriptId).toBe(digest!.manuscriptId)
    }
    expect(staleNodeIds(strategy, digest as never)).toEqual([])
  })

  it('quotes the paper’s own numbers', () => {
    const nodes = new Map(digest!.nodes.map(n => [n.id, n]))
    for (const e of allEvidence(strategy)) {
      const n = e.nodeId ? nodes.get(e.nodeId) : undefined
      const cited = /^(Theorem|Proposition|Lemma|Corollary|Definition) ([A-Z]?[\d.]*\d)/.exec(e.locator)
      if (n?.number && cited) {
        expect(`${n.id} ${n.kind} ${n.number}`).toBe(`${n.id} ${cited[1]!.toLowerCase()} ${cited[2]}`)
      }
    }
  })

  it('has readable prose and valid math', () => {
    for (const text of prose(strategy)) {
      expect(text.split('$').length % 2, `unbalanced $ in: ${text}`).toBe(1)
      for (const [, math] of text.matchAll(/\$([^$]+)\$/g)) {
        expect(() => katex.renderToString(math!, { throwOnError: true, strict: 'ignore' }), text).not.toThrow()
      }
    }
  })

  it('is a figure of a readable size, with a step that opens', () => {
    const moves = strategy.moves
    expect(moves.length).toBeGreaterThanOrEqual(4)
    expect(moves.length).toBeLessThanOrEqual(9)
    const top = layoutArgument(strategy)
    expect(overlaps(top)).toEqual([])
    expect(top.width).toBeLessThanOrEqual(760)
    expect(top.height).toBeLessThanOrEqual(640)
    const opened = moves.filter(m => m.detail)
    expect(opened.length).toBeGreaterThanOrEqual(1)
    for (const m of opened) {
      expect(m.detail!.moves.length).toBeGreaterThanOrEqual(2)
      expect(m.detail!.moves.length).toBeLessThanOrEqual(6)
      const l = layoutArgument(strategy, m.id)
      expect(overlaps(l), m.id).toEqual([])
      expect(l.width, m.id).toBeLessThanOrEqual(900)
    }
  })

  it('explains every arrow and ends in the target', () => {
    const steps = [...indexSteps(strategy).values()]
    for (const s of steps) {
      if (s.type === 'transition') {
        expect(s.transition.explanation.length, s.transition.id).toBeGreaterThan(80)
      }
    }
    expect(strategy.transitions.some(t => t.matches?.length)).toBe(true)
    const last = strategy.moves.filter(m => !strategy.transitions.some(t => t.from.includes(m.id)))
    expect(last.map(m => m.kind)).toEqual(['conclusion'])
  })
})
