import { describe, expect, it } from 'vitest'
import type { Argument, Evidence, Move, Strategy, Transition } from '../shared/strategy'
import { allEvidence, indexSteps, neighborhood, parseState, readingOrder, staleNodeIds, stateQuery, traceSupport, validateStrategy } from '../shared/strategy'
import type { StrategyLayout } from '../shared/strategyLayout'
import { layoutArgument, outline } from '../shared/strategyLayout'
import { hasStrategy, loadStrategy } from '../shared/strategies'
import { unitDistance } from '../shared/strategies/unit-distance'
import digest from './fixtures/strategy/unit-distance-digest.json'

const ev: Evidence[] = [{ basis: 'interpretation', locator: 'synthetic' }]
const mv = (id: string, extra: Partial<Move> = {}): Move => ({ id, kind: 'claim', title: id, idea: 'i', outcome: 'o', evidence: ev, ...extra })
const tr = (id: string, from: string[], to: string, extra: Partial<Transition> = {}): Transition => ({ id, from, to, kind: 'applies', label: id, question: 'q', explanation: 'e', evidence: ev, ...extra })
/** `base` supports both branches; `join` needs both; `alt` is a second, separate derivation of `join`'s target. */
const tiny = (): Strategy => ({
  manuscriptId: 'tiny', version: '1', question: 'q', target: 't', targetRef: 'T', form: 'f', summary: 's', reading: 'r', traces: [],
  moves: [mv('base'), mv('left', { detail: { moves: [mv('l1'), mv('l2')], transitions: [tr('lt', ['l1'], 'l2')] } }), mv('right'), mv('end')],
  transitions: [tr('t1', ['base'], 'left'), tr('t2', ['base'], 'right'), tr('join', ['left', 'right'], 'end')]
})

function overlaps(l: StrategyLayout) {
  const labels = l.connectors.map(c => ({ id: c.id, x: c.label.side ? c.label.x : c.label.x - c.label.w / 2, y: c.label.y - 12, w: c.label.w, h: 24, parent: c.parent }))
  const boxes = [...l.moves.filter(m => !m.group), ...labels]
  return boxes.flatMap((a, i) => boxes.slice(i + 1)
    .filter(b => a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1)
    .map(b => `${a.id}/${b.id}`))
}

describe('validateStrategy', () => {
  it('accepts the synthetic argument', () => expect(validateStrategy(tiny())).toEqual([]))

  it('reports broken references, repeated ids across groups, missing evidence and bad traces', () => {
    const s = tiny()
    s.moves[1]!.detail!.moves[0]!.id = 'base'
    s.transitions.push(tr('ghost', ['nowhere'], 'end'))
    s.moves[2]!.evidence = []
    s.traces = [{ id: 'x', name: 'x', about: '', stops: [{ moveId: 'gone', note: '', evidence: ev }] }]
    const issues = validateStrategy(s).join('\n')
    expect(issues).toContain('duplicate id "base"')
    expect(issues).toContain('"nowhere" is not a move')
    expect(issues).toContain('right: no evidence')
    expect(issues).toContain('"gone" is not a move')
    expect(issues).toContain('"l1" is not a move in left')
  })

  it('rejects cycles, one-sided case closures and branches without a condition', () => {
    const s = tiny()
    s.transitions.push(tr('back', ['end'], 'base'), tr('close', ['left'], 'end', { kind: 'closes-cases' }), tr('br', ['base'], 'right', { kind: 'splits' }))
    const issues = validateStrategy(s).join('\n')
    expect(issues).toContain('cycle')
    expect(issues).toContain('close: closing cases needs every case')
    expect(issues).toContain('br: a branch needs its condition')
    expect(readingOrder(s)).toBeNull()
  })
})

describe('joint inference and shared support', () => {
  const steps = indexSteps(tiny())
  it('selecting a joint transition touches every input', () => {
    expect([...neighborhood(steps, 'join')].sort()).toEqual(['end', 'join', 'left', 'right'])
  })
  it('traces through all inputs of a joint transition', () => {
    expect([...traceSupport(steps, 'end').ids].sort()).toEqual(['base', 'end', 'join', 'left', 'right', 't1', 't2'])
  })
  it('stops at an understood move but keeps support another branch still needs', () => {
    const { ids, stoppedAt } = traceSupport(steps, 'end', new Set(['left']))
    expect([...stoppedAt]).toEqual(['left'])
    expect(ids.has('t1')).toBe(false)
    expect(ids.has('t2')).toBe(true)
    expect(ids.has('base')).toBe(true)
    expect(traceSupport(steps, 'end', new Set(['left']), new Set(['left'])).ids.has('t1')).toBe(true)
  })
  it('a nested step also rests on what feeds its group', () => {
    expect([...traceSupport(steps, 'l2').ids].sort()).toEqual(['base', 'l1', 'l2', 'left', 'lt', 't1'])
  })
})

describe('layout', () => {
  const s = tiny()
  it('puts every connector downward and overlaps nothing', () => {
    for (const open of [undefined, 'left']) {
      const l = layoutArgument(s, open)
      expect(overlaps(l)).toEqual([])
      const y = new Map(l.moves.map(m => [m.id, m.y]))
      for (const t of s.transitions) {
        t.from.forEach(f => expect(y.get(f)!).toBeLessThan(y.get(t.to)!))
      }
    }
  })
  it('joins two inputs at one junction with one label', () => {
    const c = layoutArgument(s).connectors.find(x => x.id === 'join')!
    expect(c.segments.map(x => x.from)).toEqual(['left', 'right'])
    expect(c.junction).toBeDefined()
    expect(c.segments.every(x => x.d.endsWith(`H${c.junction!.x}`) || x.d.startsWith(`M${c.junction!.x} `))).toBe(true)
  })
  it('keeps an expanded group around its steps', () => {
    const l = layoutArgument(s, 'left')
    const group = l.moves.find(m => m.id === 'left')!
    for (const m of l.moves.filter(x => x.parent === 'left')) {
      expect(m.x).toBeGreaterThanOrEqual(group.x)
      expect(m.x + m.w).toBeLessThanOrEqual(group.x + group.w)
      expect(m.y + m.h).toBeLessThanOrEqual(group.y + group.h)
    }
  })
  it('separates two derivations of the same move', () => {
    const arg: Argument = { moves: [mv('a'), mv('b'), mv('c')], transitions: [tr('one', ['a'], 'c'), tr('two', ['b'], 'c')] }
    const l = layoutArgument(arg)
    expect(l.connectors.map(c => c.segments.length)).toEqual([1, 1])
    expect(new Set(l.connectors.map(c => c.label.y)).size).toBe(2)
  })
})

describe('URL state', () => {
  it('round-trips', () => {
    const state = { step: 'graph-t1', open: 'graph', trace: 'S', novel: true, compare: false }
    expect(parseState(stateQuery(state), unitDistance)).toEqual(state)
  })
  it('opens the intact strategy for a selection that no longer exists', () => {
    expect(parseState({ step: 'old', open: 'older', trace: 'nope' }, unitDistance)).toEqual({ step: undefined, open: undefined, trace: undefined, novel: false, compare: false })
  })
  it('opens the group a nested selection lives in, and ignores moves with nothing inside', () => {
    expect(parseState({ step: 'bounded-window', open: 'graph' }, unitDistance).open).toBe('bounded')
    expect(parseState({ open: 'obstruct' }, unitDistance).open).toBeUndefined()
  })
  it('keeps the hypothesis table open only on an arrow that has one', () => {
    expect(parseState({ step: 't-apply', compare: '1' }, unitDistance).compare).toBe(true)
    expect(parseState({ step: 't-close', compare: '1' }, unitDistance).compare).toBe(false)
  })
  it('support tracing needs a selection', () => {
    expect(parseState({ trace: 'support' }, unitDistance).trace).toBeUndefined()
    expect(parseState({ trace: 'support', step: 't-apply' }, unitDistance).trace).toBe('support')
  })
})

describe('the unit-distance strategy', () => {
  const nodes = new Map(digest.nodes.map(n => [n.id, n]))

  it('is structurally sound', () => expect(validateStrategy(unitDistance)).toEqual([]))

  it('loads by manuscript, not by family or slug', async () => {
    expect((await loadStrategy(unitDistance.manuscriptId))?.version).toBe(unitDistance.version)
    expect(hasStrategy('unit-distance')).toBe(false)
    expect(hasStrategy('constructor')).toBe(false)
    expect(await loadStrategy(null)).toBeNull()
  })

  it('points only at nodes the digest has', () => {
    expect(staleNodeIds(unitDistance, { nodes: digest.nodes } as never)).toEqual([])
    expect(staleNodeIds(unitDistance, { nodes: digest.nodes.filter(n => n.id !== 'ext-pairs') } as never)).toEqual(['ext-pairs'])
  })

  it('quotes the paper’s own numbers for the nodes it cites', () => {
    for (const e of allEvidence(unitDistance)) {
      const n = e.nodeId ? nodes.get(e.nodeId) : undefined
      const cited = /^(Theorem|Proposition|Lemma|Corollary) ([\d.]+)/.exec(e.locator)
      if (n?.number && cited) {
        expect(`${n.id} ${n.kind} ${n.number}`).toBe(`${n.id} ${cited[1]!.toLowerCase()} ${cited[2]}`)
      }
      for (const [, eq] of e.locator.matchAll(/\((\d+\.\d+)\)/g)) {
        expect(digest.equations).toContain(eq)
      }
    }
  })

  it('closes the argument with one joint transition over both exclusions', () => {
    const close = unitDistance.transitions.filter(t => t.to === 'conclude')
    expect(close).toHaveLength(1)
    expect(close[0]).toMatchObject({ kind: 'closes-cases', from: ['bounded', 'obstruct'] })
  })

  it('expands one move on each branch, without overlaps', () => {
    for (const id of ['bounded', 'graph']) {
      const m = unitDistance.moves.find(x => x.id === id)!
      expect(m.detail!.moves.length).toBeGreaterThanOrEqual(2)
      expect(m.detail!.moves.length).toBeLessThanOrEqual(5)
      expect(overlaps(layoutArgument(unitDistance, id))).toEqual([])
    }
  })

  it('fits the seven steps under the bars of a 1366 × 768 window', () => {
    const l = layoutArgument(unitDistance)
    expect(l.moves).toHaveLength(7)
    expect(l.height).toBeLessThanOrEqual(470)
    expect(l.width).toBeLessThanOrEqual(640)
    for (const id of ['bounded', 'graph']) {
      expect(layoutArgument(unitDistance, id).width).toBeLessThanOrEqual(870)
    }
  })

  it('reads as one column with labeled cases and a shared conclusion', () => {
    const items = outline(unitDistance)
    expect(items.map(i => i.type === 'move' ? i.move.id : i.branches.map(b => b.items.map(x => x.type === 'move' ? x.move.id : '?')))).toEqual([
      'suppose', 'extract', 'cases', [['bounded'], ['graph', 'obstruct']], 'conclude'
    ])
  })
})
