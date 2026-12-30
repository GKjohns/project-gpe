import { describe, expect, it } from 'vitest'
import { buildProofLog, logAnchor, logArc } from '../app/utils/proofLog'
import { toyDigest } from '../server/fixtures/toy-digest'
import type { ProofNode } from '../shared/types'

const node = (id: string, kind: ProofNode['kind'], deps: string[] = [], parent_id?: string): ProofNode => ({
  id, name: id, kind, parent_id, statement_paper: '', statement_plain: '', explanation: '', classification: 'routine',
  paper_ref: { section: '1', file: 'a.tex', line: 1 }, deps_paper: deps, deps_inferred: [], friction: []
})
const order = (m: ReturnType<typeof buildProofLog>, band?: string) => m.rows.filter(r => !band || r.band === band).map(r => r.node.id)

describe('proof log on the toy digest', () => {
  const m = buildProofLog(toyDigest.nodes, 'thm-main')

  it('lists every statement once, claims and remarks left out', () => {
    expect(order(m).sort()).toEqual(['def-sparse', 'lem-hash', 'lem-restrict', 'lem-schwartz-zippel', 'lem-univariate', 'thm-lower', 'thm-main'])
  })

  it('puts each lemma after what it needs, following the order the theorem cites them', () => {
    expect(order(m, 'carries')).toEqual(['def-sparse', 'lem-hash', 'lem-schwartz-zippel', 'lem-univariate', 'lem-restrict'])
    expect(order(m, 'theorem')).toEqual(['thm-main'])
  })

  it('keeps a second result that reuses the same lemmas out of the theorem\'s band', () => {
    expect(order(m, 'elsewhere')).toEqual(['thm-lower'])
    expect(order(m, 'follows')).toEqual([])
  })

  it('counts everything that rests on a row, transitively', () => {
    const restsOn = Object.fromEntries(m.rows.map(r => [r.node.id, r.restsOn]))
    expect(restsOn['def-sparse']).toBe(4) // lem-hash, lem-restrict, thm-main, thm-lower
    expect(restsOn['lem-schwartz-zippel']).toBe(3) // lem-univariate (inferred), thm-main, thm-lower
    expect(restsOn['thm-main']).toBe(0)
  })

  it('lists a statement\'s claims as its proof steps', () => {
    expect(m.steps.get('lem-hash')!.map(s => s.claim.id)).toEqual(['claim-lem-hash-1'])
    expect(m.steps.has('thm-main')).toBe(false)
  })

  it('anchors a selected claim on the statement that holds it', () => {
    const byId = new Map(toyDigest.nodes.map(n => [n.id, n]))
    expect(logAnchor(m, byId, 'claim-lem-hash-1')).toBe('lem-hash')
    expect(logAnchor(m, byId, 'thm-lower')).toBe('thm-lower')
    expect(logAnchor(m, byId, 'nope')).toBeNull()
  })
})

describe('proof log bands', () => {
  it('rolls a claim\'s citations up to its statement, in proof order', () => {
    const m = buildProofLog([
      node('thm', 'theorem', ['lem-b']),
      node('claim-thm-1', 'claim', ['lem-a'], 'thm'),
      node('claim-thm-2', 'claim', ['claim-thm-1', 'lem-b'], 'thm'),
      node('lem-a', 'lemma'),
      node('lem-b', 'lemma')
    ], 'thm')
    expect(m.uses.get('thm')).toEqual(['lem-a', 'lem-b'])
    expect(order(m, 'carries')).toEqual(['lem-a', 'lem-b'])
    expect(m.steps.get('thm')!.map(s => s.cites)).toEqual([['lem-a'], ['lem-b']])
    expect(order(m, 'alone')).toEqual([])
  })

  it('separates corollaries, a side route and statements with no edges', () => {
    const m = buildProofLog([
      node('thm', 'theorem', ['lem-a']),
      node('cor', 'corollary', ['thm']),
      node('lem-a', 'lemma'),
      node('side', 'proposition', ['lem-a', 'side-lem']),
      node('side-lem', 'lemma'),
      node('stray', 'definition'),
      node('rem', 'remark', ['thm'])
    ], 'thm')
    expect(order(m)).toEqual(['lem-a', 'thm', 'cor', 'side-lem', 'side', 'stray'])
    expect(m.rows.map(r => r.band)).toEqual(['carries', 'theorem', 'follows', 'elsewhere', 'elsewhere', 'alone'])
  })

  it('survives a dependency cycle and a missing root', () => {
    const cyc = [node('a', 'lemma', ['b']), node('b', 'lemma', ['a']), node('t', 'theorem', ['a'])]
    expect(order(buildProofLog(cyc, 't'))).toEqual(['b', 'a', 't'])
    const none = buildProofLog(cyc, undefined)
    expect(none.rootId).toBeNull()
    expect(order(none).sort()).toEqual(['a', 'b', 't'])
  })
})

describe('gutter arcs', () => {
  it('bulge left, further for longer spans, never past the gutter', () => {
    expect(logArc(60, 10, 40, 64)).toBe('M60,10 C44,10 44,40 60,40')
    expect(logArc(60, 0, 2000, 64)).toBe('M60,0 C6,0 6,2000 60,2000')
  })
})
