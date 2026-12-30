// Pure logic for the Proof view (ProofLog.vue): the dependency DAG flattened into one reading-order list, split into
// what the main theorem rests on, the theorem, what follows from it, and the rest of the paper. No Vue, so
// tests/proof-log.test.ts can run it on the toy digest.
import type { ProofNode } from '#shared/types'

/** `carries`: under the main theorem. `elsewhere`: connected to other statements but not used by the theorem. `alone`: no edges. */
export type LogBand = 'carries' | 'theorem' | 'follows' | 'elsewhere' | 'alone'

export const LOG_BANDS: LogBand[] = ['carries', 'theorem', 'follows', 'elsewhere', 'alone']

export interface LogRow {
  node: ProofNode
  band: LogBand
  /** How many statements rest on this one, transitively. */
  restsOn: number
}

/** One step of a statement's proof: a claim and the statements it cites. */
export interface LogStep { claim: ProofNode, cites: string[] }

export interface ProofLogModel {
  rootId: string | null
  rows: LogRow[]
  /** Statement → statements it uses, in the order its proof cites them. */
  uses: Map<string, string[]>
  usedBy: Map<string, string[]>
  /** Statement → the claims inside its proof, in source order. */
  steps: Map<string, LogStep[]>
}

const isStatement = (n: ProofNode) => n.kind !== 'claim' && n.kind !== 'remark'

function closure(start: string, next: Map<string, string[]>): Set<string> {
  const seen = new Set<string>()
  const stack = [...(next.get(start) ?? [])]
  while (stack.length) {
    const id = stack.pop()!
    if (id !== start && !seen.has(id)) {
      seen.add(id)
      stack.push(...(next.get(id) ?? []))
    }
  }
  return seen
}

/**
 * Rows in reading order. A statement uses its own deps plus whatever the claims inside its proof cite (a statement
 * rests on its claims, as in shared/path.ts). Under the theorem, rows come in depth-first post-order following the
 * order its proof cites things, so every lemma sits right after what it needs and each strand of the argument stays
 * together. Statements placed once are never repeated.
 */
export function buildProofLog(all: ProofNode[], rootId: string | undefined): ProofLogModel {
  const statements = all.filter(isStatement)
  const ids = new Set(statements.map(n => n.id))
  const deps = (n: ProofNode) => [...n.deps_paper, ...n.deps_inferred]

  const steps = new Map<string, LogStep[]>()
  for (const n of all) {
    if (n.kind === 'claim' && n.parent_id && ids.has(n.parent_id)) {
      const list = steps.get(n.parent_id) ?? steps.set(n.parent_id, []).get(n.parent_id)!
      list.push({ claim: n, cites: [...new Set(deps(n).filter(d => ids.has(d) && d !== n.parent_id))] })
    }
  }

  const uses = new Map<string, string[]>()
  const usedBy = new Map<string, string[]>(statements.map(n => [n.id, []]))
  for (const n of statements) {
    const cited = (steps.get(n.id) ?? []).flatMap(s => s.cites)
    const list = [...new Set([...cited, ...deps(n)])].filter(d => ids.has(d) && d !== n.id)
    uses.set(n.id, list)
    for (const d of list) {
      usedBy.get(d)!.push(n.id)
    }
  }

  const root = rootId && ids.has(rootId) ? rootId : null
  const placed = new Set<string>()
  const order: { id: string, band: LogBand }[] = []
  const visit = (id: string, band: LogBand) => {
    if (placed.has(id)) {
      return
    }
    placed.add(id) // on entry, so a cycle ends instead of recursing
    for (const d of uses.get(id) ?? []) {
      visit(d, band)
    }
    order.push({ id, band })
  }

  if (root) {
    placed.add(root)
    for (const d of uses.get(root)!) {
      visit(d, 'carries')
    }
    order.push({ id: root, band: 'theorem' })
    const above = closure(root, usedBy)
    for (const n of statements) {
      if (above.has(n.id) && !placed.has(n.id)) {
        placed.add(n.id)
        order.push({ id: n.id, band: 'follows' })
      }
    }
  }
  const rest = statements.filter(n => !placed.has(n.id))
  const alone = rest.filter(n => !uses.get(n.id)!.length && !usedBy.get(n.id)!.length)
  const lonely = new Set(alone.map(n => n.id))
  const restIds = new Set(rest.map(n => n.id))
  // Start from the results nothing else in the rest uses, so each one's support precedes it.
  for (const n of rest) {
    if (!lonely.has(n.id) && !usedBy.get(n.id)!.some(u => restIds.has(u))) {
      visit(n.id, 'elsewhere')
    }
  }
  for (const n of rest) {
    if (!lonely.has(n.id)) {
      visit(n.id, 'elsewhere') // anything left is on a cycle
    }
  }
  for (const n of alone) {
    order.push({ id: n.id, band: 'alone' })
  }

  const byId = new Map(statements.map(n => [n.id, n]))
  const rank = new Map(LOG_BANDS.map((b, i) => [b, i]))
  const rows = order
    .map(({ id, band }, i) => ({ row: { node: byId.get(id)!, band, restsOn: closure(id, usedBy).size }, i }))
    .sort((a, b) => rank.get(a.row.band)! - rank.get(b.row.band)! || a.i - b.i)
    .map(r => r.row)
  return { rootId: root, rows, uses, usedBy, steps }
}

/** The row a selection belongs to: itself, or the statement whose proof holds the selected claim. */
export function logAnchor(model: ProofLogModel, byId: Map<string, ProofNode>, selectedId: string): string | null {
  if (model.uses.has(selectedId)) {
    return selectedId
  }
  const parent = byId.get(selectedId)?.parent_id
  return parent && model.uses.has(parent) ? parent : null
}

/** A gutter arc between two row centers, bulging left; wider for longer spans, capped by the gutter. */
export function logArc(x: number, ya: number, yb: number, gutter: number): string {
  const w = Math.min(gutter - 10, 10 + Math.abs(yb - ya) * 0.2)
  return `M${x},${ya} C${x - w},${ya} ${x - w},${yb} ${x},${yb}`
}
