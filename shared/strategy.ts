// The Strategy view's data model: an editorial reading of one manuscript's argument, kept apart from the digest's
// dependency graph. A move may summarize many claims; a transition says what crosses from its inputs to its target.
// Everything here is pure (no Vue, no digest loading) so the renderer, the page and the tests share it.
import type { PaperDigest } from './types'

/** `interpretation` marks prose no source states; the others support only the statement they point at. */
export type EvidenceBasis = 'paper' | 'lean' | 'digest' | 'interpretation'
export interface Evidence {
  basis: EvidenceBasis
  /** What a reader would search for: "Proposition 7.6", "Equation (4.8)". */
  locator: string
  /** The digest node holding the statement, when there is one. */
  nodeId?: string
  /** `file.tex#L10-L20` inside the manuscript's source, for passages outside any node. */
  sourceRef?: string
  /** PDF page, for passages outside any node. */
  page?: number
}

export type MoveKind = 'assumption' | 'construction' | 'case-split' | 'exclusion' | 'conclusion' | 'claim'
export interface Move {
  id: string
  kind: MoveKind
  title: string
  /** Short locator drawn on the node ("Prop. 7.6"). */
  ref?: string
  /** The digest node whose exact statement is this move's claim. */
  statementNodeId?: string
  /** Stands in for a statement: a temporary assumption, the terms of a case split. */
  context?: string
  obstacle?: string
  idea: string
  outcome: string
  remaining?: string
  evidence: Evidence[]
  detail?: Argument
}

export type TransitionKind = 'reduces' | 'constructs' | 'splits' | 'applies' | 'excludes' | 'closes-cases' | 'transforms' | 'bounds'
export interface Match {
  supplied: string
  required: string
  note?: string
  /** No correspondence could be established; shown as such, never hidden. */
  unresolved?: boolean
  evidence: Evidence[]
}
/** Several inputs = one joint inference that needs all of them. Alternative derivations are separate transitions. */
export interface Transition {
  id: string
  from: string[]
  to: string
  kind: TransitionKind
  /** Drawn on the arrow; may hold inline math. */
  label: string
  /** What a reader would ask at this arrow; the inspector's heading. */
  question: string
  /** The branch condition; required on `splits`. */
  condition?: string
  /** Paragraphs separated by a blank line. */
  explanation: string
  context?: string
  matches?: Match[]
  /** Heads for the match table ("Supplied by Proposition 7.6"). */
  matchHeads?: [string, string]
  /** Why the matched pair settles things, after the table. */
  conclusion?: string
  evidence: Evidence[]
}

export interface Argument { moves: Move[], transitions: Transition[] }
export interface TraceStop { moveId: string, note: string, evidence: Evidence[] }
export interface Trace { id: string, name: string, about: string, stops: TraceStop[] }
export interface Strategy extends Argument {
  /** openai/math manuscript directory; a family can hold several manuscripts. */
  manuscriptId: string
  version: string
  question: string
  /** The theorem restated, and its name in the paper. */
  target: string
  targetRef: string
  /** One phrase under the figure: "Proof by contradiction". */
  form: string
  summary: string
  /** How to read the figure, in a sentence or two: what kind of argument it is and what the arrows mean. */
  reading: string
  traces: Trace[]
}

// --- lookup --------------------------------------------------------------------------------

export type Step = { type: 'move', move: Move, parent?: Move, scope: Argument }
  | { type: 'transition', transition: Transition, parent?: Move, scope: Argument }

/** Every move and transition by id, nested ones with the move that holds them. */
export function indexSteps(root: Argument): Map<string, Step> {
  const out = new Map<string, Step>()
  const visit = (scope: Argument, parent?: Move) => {
    for (const move of scope.moves) {
      out.set(move.id, { type: 'move', move, parent, scope })
      if (move.detail) {
        visit(move.detail, move)
      }
    }
    for (const transition of scope.transitions) {
      out.set(transition.id, { type: 'transition', transition, parent, scope })
    }
  }
  visit(root)
  return out
}

/** What a step touches directly: a move's inputs and consequences, a transition's endpoints. */
export function neighborhood(steps: Map<string, Step>, id: string): Set<string> {
  const step = steps.get(id)
  const out = new Set<string>()
  if (!step) {
    return out
  }
  out.add(id)
  for (const t of step.scope.transitions) {
    if (step.type === 'transition' ? t.id === id : t.to === id || t.from.includes(id)) {
      out.add(t.id)
      out.add(t.to)
      t.from.forEach(f => out.add(f))
    }
  }
  if (step.parent) {
    out.add(step.parent.id)
  }
  return out
}

/**
 * Everything upstream of a step. A joint transition brings in all its inputs. The walk does not go past a move in
 * `stops` (one the reader marked understood) unless it is in `through`; a move reached along another, unstopped path
 * stays in. A step inside an expanded move also rests on whatever feeds that move.
 */
export function traceSupport(steps: Map<string, Step>, id: string, stops: ReadonlySet<string> = new Set(), through: ReadonlySet<string> = new Set()) {
  const ids = new Set<string>()
  const stoppedAt = new Set<string>()
  const walkMove = (moveId: string, start: boolean) => {
    const step = steps.get(moveId)
    if (step?.type !== 'move') {
      return
    }
    if (ids.has(moveId) && !start) {
      return
    }
    ids.add(moveId)
    const inputs = step.scope.transitions.filter(t => t.to === moveId)
    if (!start && stops.has(moveId) && !through.has(moveId)) {
      if (inputs.length) {
        stoppedAt.add(moveId)
      }
      return
    }
    inputs.forEach(walkTransition)
    if (step.parent) {
      walkMove(step.parent.id, true)
    }
  }
  const walkTransition = (t: Transition) => {
    if (!ids.has(t.id)) {
      ids.add(t.id)
      t.from.forEach(f => walkMove(f, false))
    }
  }
  const step = steps.get(id)
  if (step?.type === 'move') {
    walkMove(id, true)
  } else if (step?.type === 'transition') {
    walkTransition(step.transition)
    if (step.parent) {
      walkMove(step.parent.id, true)
    }
  }
  return { ids, stoppedAt }
}

// --- validation ----------------------------------------------------------------------------

/** Reading order: each move after everything feeding it, ties in authored order. Null when there is a cycle. */
export function readingOrder(arg: Argument): Move[] | null {
  const left = [...arg.moves]
  const placed = new Set<string>()
  const out: Move[] = []
  while (left.length) {
    const i = left.findIndex(m => arg.transitions.every(t => t.to !== m.id || t.from.every(f => placed.has(f))))
    if (i < 0) {
      return null
    }
    const [m] = left.splice(i, 1)
    placed.add(m!.id)
    out.push(m!)
  }
  return out
}

/** Structural problems in an authored file; empty when it is sound. */
export function validateStrategy(s: Strategy): string[] {
  const issues: string[] = []
  const seen = new Set<string>()
  const moveIds = new Set<string>()
  const claim = (id: string) => {
    if (seen.has(id)) {
      issues.push(`duplicate id "${id}"`)
    }
    seen.add(id)
  }
  const evidence = (list: Evidence[], where: string) => {
    if (!list.length) {
      issues.push(`${where}: no evidence`)
    }
    for (const e of list) {
      if (!e.locator.trim()) {
        issues.push(`${where}: evidence without a locator`)
      }
    }
  }
  const visit = (arg: Argument, where: string) => {
    const local = new Set(arg.moves.map(m => m.id))
    for (const m of arg.moves) {
      claim(m.id)
      moveIds.add(m.id)
      evidence(m.evidence, m.id)
      if (m.kind === 'case-split' && arg.transitions.filter(t => t.kind === 'splits' && t.from.includes(m.id)).length < 2) {
        issues.push(`${m.id}: a case split needs at least two branches`)
      }
      if (m.detail) {
        visit(m.detail, m.id)
      }
    }
    for (const t of arg.transitions) {
      claim(t.id)
      if (!t.question.trim()) {
        issues.push(`${t.id}: no question`)
      }
      evidence(t.evidence, t.id)
      if (!t.from.length) {
        issues.push(`${t.id}: no inputs`)
      }
      for (const end of [...t.from, t.to]) {
        if (!local.has(end)) {
          issues.push(`${t.id}: "${end}" is not a move in ${where}`)
        }
      }
      if (t.kind === 'splits' && !t.condition) {
        issues.push(`${t.id}: a branch needs its condition`)
      }
      if (t.kind === 'closes-cases' && t.from.length < 2) {
        issues.push(`${t.id}: closing cases needs every case as an input`)
      }
      t.matches?.forEach((row, i) => evidence(row.evidence, `${t.id} match ${i + 1}`))
    }
    if (arg.transitions.every(t => [...t.from, t.to].every(id => local.has(id))) && !readingOrder(arg)) {
      issues.push(`${where}: the reading order has a cycle`)
    }
  }
  visit(s, 'the strategy')
  for (const trace of s.traces) {
    for (const stop of trace.stops) {
      if (!moveIds.has(stop.moveId)) {
        issues.push(`trace "${trace.id}": "${stop.moveId}" is not a move`)
      }
      evidence(stop.evidence, `trace "${trace.id}" at ${stop.moveId}`)
    }
  }
  return issues
}

export function allEvidence(s: Strategy): Evidence[] {
  const out: Evidence[] = s.traces.flatMap(t => t.stops.flatMap(stop => stop.evidence))
  for (const step of indexSteps(s).values()) {
    if (step.type === 'move') {
      out.push(...step.move.evidence)
    } else {
      out.push(...step.transition.evidence, ...(step.transition.matches ?? []).flatMap(m => m.evidence))
    }
  }
  return out
}

/** Digest nodes the strategy points at that this digest no longer has. The view keeps the text and says so. */
export function staleNodeIds(s: Strategy, digest: Pick<PaperDigest, 'nodes'>): string[] {
  const have = new Set(digest.nodes.map(n => n.id))
  const wanted = new Set(allEvidence(s).flatMap(e => e.nodeId ? [e.nodeId] : []))
  for (const step of indexSteps(s).values()) {
    if (step.type === 'move' && step.move.statementNodeId) {
      wanted.add(step.move.statementNodeId)
    }
  }
  return [...wanted].filter(id => !have.has(id))
}

// --- URL state -----------------------------------------------------------------------------

export interface StrategyState {
  /** Selected move or transition. */
  step?: string
  /** The one expanded move. */
  open?: string
  /** `support` for the selection's upstream path, else a trace id. */
  trace?: string
  novel: boolean
  /** The selected arrow's hypothesis table is open. */
  compare: boolean
}

const first = (v: unknown) => typeof v === 'string' ? v : Array.isArray(v) && typeof v[0] === 'string' ? v[0] : undefined

/** Reads the query; anything that doesn't resolve is dropped, so a stale link opens the intact strategy. */
export function parseState(query: Record<string, unknown>, s: Strategy, steps = indexSteps(s)): StrategyState {
  const raw = first(query.step)
  const found = raw ? steps.get(raw) : undefined
  const step = found ? raw : undefined
  const wanted = first(query.open)
  const target = wanted ? steps.get(wanted) : undefined
  // A nested selection needs its group open, whatever the link says.
  const open = found?.parent?.id ?? (target?.type === 'move' && target.move.detail ? wanted : undefined)
  const t = first(query.trace)
  const trace = t === 'support' ? (step ? t : undefined) : s.traces.some(x => x.id === t) ? t : undefined
  const compare = first(query.compare) === '1' && found?.type === 'transition' && !!found.transition.matches?.length
  return { step, open, trace, novel: first(query.novel) === '1', compare }
}

export function stateQuery(state: StrategyState): Record<string, string> {
  return {
    view: 'strategy',
    ...(state.open ? { open: state.open } : {}),
    ...(state.step ? { step: state.step } : {}),
    ...(state.trace ? { trace: state.trace } : {}),
    ...(state.novel ? { novel: '1' } : {}),
    ...(state.compare ? { compare: '1' } : {})
  }
}
