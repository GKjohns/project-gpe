// Where a strategy's moves and connectors go. Ranks run down the page; a split spreads its branches, a joint
// transition meets at a junction above its target. Widths are estimated from the text, so the server and the browser
// agree and nothing is measured or simulated.
import type { Argument, Move, Transition } from './strategy'

export interface LayoutSizes {
  minW: number
  /** Average advance of a title character. */
  char: number
  /** One line: the title with its locator beside it. */
  lineH: number
  /** Two lines: the locator above the title. */
  stackH: number
  gapX: number
  /** Always stack locators (the smaller steps inside a group). */
  stacked: boolean
}
export const OUTER: LayoutSizes = { minW: 220, char: 9, lineH: 32, stackH: 48, gapX: 40, stacked: false }
export const INNER: LayoutSizes = { minW: 170, char: 7.7, lineH: 44, stackH: 44, gapX: 24, stacked: true }
/** Beside other branches a title keeps its locator on the line only up to this width. */
const CROWDED_LINE = 320
const GROUP = { head: 52, pad: 10 }
const GAP = { plain: 38, bent: 46, center: 50, split: 68 }
export const LABEL_H = 24
/** Two transitions into one move get separate label rows. */
const ROW = 30
/** Room kept beside a connector that passes a rank. */
const LANE = 24

export interface MoveBox { id: string, x: number, y: number, w: number, h: number, stacked: boolean, group: boolean, parent?: string }
export interface Connector {
  id: string
  parent?: string
  /** One path per input. A joint transition's end at the junction, a branch's at its condition, the rest at the target. */
  segments: { from: string, d: string }[]
  /** From the junction, or from a centered label, on to the target. */
  stem?: string
  /** Which piece carries the arrowhead. */
  head: 'segments' | 'stem'
  junction?: { x: number, y: number }
  /** Centered on the line for branch conditions and applications, else beside it (`x` is then its left edge). */
  label: { x: number, y: number, w: number, side: boolean }
}
export interface StrategyLayout { width: number, height: number, moves: MoveBox[], connectors: Connector[] }

const chars = (text: string) => text.replace(/\\[a-zA-Z]+/g, 'x').replace(/[${}]/g, '').length
const labelSide = (t: Transition) => (t.kind !== 'splits' && t.kind !== 'applies') || t.from.length > 1
const labelW = (t: Transition) => Math.ceil(chars(t.label) * (t.kind === 'splits' ? 9 : 7.2)) + 14

function moveSize(m: Move, size: LayoutSizes, crowded: boolean) {
  const title = chars(m.title) * size.char * (m.kind === 'conclusion' || m.kind === 'case-split' ? 1.06 : 1)
  const extra = 24 + (m.detail ? 36 : 0)
  const ref = m.ref ? m.ref.length * 7.2 : 0
  const line = Math.ceil(title + (ref ? ref + 14 : 0) + extra)
  const stacked = !!ref && (size.stacked || (crowded && line > CROWDED_LINE))
  return { w: Math.max(size.minW, stacked ? Math.ceil(Math.max(title, ref) + extra) : line), h: stacked ? size.stackH : size.lineH, stacked }
}

/** Longest path from a start, so every connector points down. */
export function moveRanks(arg: Argument): Map<string, number> {
  const rank = new Map(arg.moves.map(m => [m.id, 0]))
  for (let pass = 0; pass < arg.moves.length; pass++) {
    let moved = false
    for (const t of arg.transitions) {
      const r = 1 + Math.max(...t.from.map(f => rank.get(f) ?? 0))
      if (r > (rank.get(t.to) ?? 0)) {
        rank.set(t.to, r)
        moved = true
      }
    }
    if (!moved) {
      break
    }
  }
  return rank
}

/** The free position nearest `want` for a box of width `w`, given what the rank already holds. */
function place(want: number, w: number, taken: { x: number, w: number }[], gap: number) {
  const clear = (x: number) => taken.every(b => Math.abs(x - b.x) >= (w + b.w) / 2 + gap - 0.5)
  const options = [want, ...taken.flatMap(b => [b.x - (w + b.w) / 2 - gap, b.x + (w + b.w) / 2 + gap])]
  return options.filter(clear).sort((a, b) => Math.abs(a - want) - Math.abs(b - want))[0] ?? want
}

const R = 5
/** Down, across at `bend`, down again, with rounded corners. */
function route(x1: number, y1: number, x2: number, bend: number, y2: number) {
  if (Math.abs(x1 - x2) < 1) {
    return `M${x1} ${y1}V${y2}`
  }
  const s = Math.sign(x2 - x1)
  const r = Math.min(R, Math.abs(x2 - x1) / 2)
  return `M${x1} ${y1}V${bend - r}Q${x1} ${bend} ${x1 + s * r} ${bend}H${x2 - s * r}Q${x2} ${bend} ${x2} ${bend + r}V${y2}`
}

export function layoutArgument(arg: Argument, open?: string, size: LayoutSizes = OUTER, parent?: string): StrategyLayout {
  const rank = moveRanks(arg)
  const last = Math.max(0, ...rank.values())
  const passing = (r: number) => arg.transitions.flatMap(t => t.from.filter(f => rank.get(f)! < r && rank.get(t.to)! > r))
  const inner = new Map<string, StrategyLayout>()
  const box = new Map<string, { w: number, h: number, stacked: boolean }>()
  for (const m of arg.moves) {
    const r = rank.get(m.id)!
    const own = moveSize(m, size, passing(r).length > 0 || arg.moves.some(o => o !== m && rank.get(o.id) === r))
    if (m.id === open && m.detail) {
      const sub = layoutArgument(m.detail, undefined, INNER, m.id)
      inner.set(m.id, sub)
      box.set(m.id, { w: Math.max(own.w, sub.width + 2 * GROUP.pad), h: GROUP.head + sub.height + GROUP.pad, stacked: true })
    } else {
      box.set(m.id, own)
    }
  }
  const into = (id: string) => arg.transitions.filter(t => t.to === id)
  const x = new Map<string, number>()

  // Across: a move sits under the mean of its inputs; moves wanting the same spot (a split's branches) spread around it.
  for (let r = 0; r <= last; r++) {
    const row = arg.moves.filter(m => rank.get(m.id) === r)
    const wants = new Map<number, Move[]>()
    for (const m of row) {
      const inputs = [...new Set(into(m.id).flatMap(t => t.from))]
      const at = inputs.length ? Math.round(inputs.reduce((sum, f) => sum + x.get(f)!, 0) / inputs.length) : 0
      wants.set(at, [...(wants.get(at) ?? []), m])
    }
    const taken = passing(r).map(f => ({ x: x.get(f)!, w: LANE }))
    for (const [at, group] of wants) {
      const total = group.reduce((sum, m) => sum + box.get(m.id)!.w, 0) + size.gapX * (group.length - 1)
      let left = at - total / 2
      for (const m of group) {
        const w = box.get(m.id)!.w
        const px = place(left + w / 2, w, taken, taken.length ? Math.min(size.gapX, 4) : size.gapX)
        x.set(m.id, px)
        taken.push({ x: px, w: w + size.gapX - 4 })
        left += w + size.gapX
      }
    }
  }

  // Down: each rank clears the tallest move above it plus room for the connectors arriving.
  const top = new Map<number, number>()
  let y = 0
  for (let r = 0; r <= last; r++) {
    const row = arg.moves.filter(m => rank.get(m.id) === r)
    if (r > 0) {
      y += Math.max(...row.map((m) => {
        const ts = into(m.id)
        return ROW * Math.max(0, ts.length - 1) + Math.max(GAP.plain, ...ts.map(t => t.kind === 'splits'
          ? GAP.split
          : !labelSide(t) ? GAP.center : ts.length > 1 || t.from.some(f => x.get(f) !== x.get(t.to)) ? GAP.bent : GAP.plain))
      }))
    }
    top.set(r, y)
    y += Math.max(...row.map(m => box.get(m.id)!.h))
  }

  const minX = Math.min(...arg.moves.map(m => x.get(m.id)! - box.get(m.id)!.w / 2))
  const maxX = Math.max(
    ...arg.moves.map(m => x.get(m.id)! + box.get(m.id)!.w / 2),
    ...arg.transitions.map(t => x.get(t.to)! + (labelSide(t) ? 10 + labelW(t) : labelW(t) / 2))
  )
  const out: StrategyLayout = { width: maxX - minX, height: y, moves: [], connectors: [] }
  const cx = (id: string) => x.get(id)! - minX
  for (const m of arg.moves) {
    const b = box.get(m.id)!
    const px = cx(m.id) - b.w / 2
    const py = top.get(rank.get(m.id)!)!
    out.moves.push({ id: m.id, x: px, y: py, w: b.w, h: b.h, stacked: b.stacked, group: inner.has(m.id), parent })
    const sub = inner.get(m.id)
    if (sub) {
      const dx = px + (b.w - sub.width) / 2
      const dy = py + GROUP.head
      out.moves.push(...sub.moves.map(s => ({ ...s, x: s.x + dx, y: s.y + dy })))
      out.connectors.push(...sub.connectors.map(c => shift(c, dx, dy)))
    }
  }
  for (const m of arg.moves) {
    const list = into(m.id)
    list.forEach((t, i) => out.connectors.push(connect(t, i, list.length)))
  }
  return out

  function connect(t: Transition, i: number, of: number): Connector {
    const end = top.get(rank.get(t.to)!)!
    // Each arrives at its own point on the target's top edge, label row by row.
    const tx = cx(t.to) + (i - (of - 1) / 2) * 60
    const side = labelSide(t)
    const w = labelW(t)
    const start = (f: string) => top.get(rank.get(f)!)! + box.get(f)!.h + 2
    const from = t.from[0]!
    if (!side) {
      // Down (and across, for a branch) to the label, then on to the target.
      const labelY = end - 14 - LABEL_H / 2 - ROW * i
      const above = labelY - LABEL_H / 2
      const split = t.kind === 'splits'
      return {
        id: t.id,
        parent,
        segments: [{ from, d: route(cx(from), start(from), tx, split ? above - 14 : above - 5, above) }],
        stem: `M${tx} ${labelY + LABEL_H / 2}V${end}`,
        head: split ? 'segments' : 'stem',
        label: { x: tx, y: labelY, w, side }
      }
    }
    const labelY = end - 17 - ROW * i
    const bend = labelY - 16
    // A connector passing this rank on the right would run through the label; put it on the left instead.
    const crossed = passing(rank.get(t.to)!).some(f => cx(f) > tx && cx(f) < tx + 14 + w)
    const labelX = crossed ? tx - 10 - w : tx + 10
    if (t.from.length > 1) {
      return {
        id: t.id,
        parent,
        segments: t.from.map(f => ({ from: f, d: joinRoute(cx(f), start(f), tx, bend) })),
        stem: `M${tx} ${bend}V${end}`,
        head: 'stem',
        junction: { x: tx, y: bend },
        label: { x: labelX, y: labelY, w, side }
      }
    }
    return { id: t.id, parent, segments: [{ from, d: route(cx(from), start(from), tx, bend, end) }], head: 'segments', label: { x: labelX, y: labelY, w, side } }
  }
}

/** Down, then across to the junction. */
function joinRoute(x1: number, y1: number, x2: number, y2: number) {
  if (Math.abs(x1 - x2) < 1) {
    return `M${x1} ${y1}V${y2}`
  }
  const s = Math.sign(x2 - x1)
  const r = Math.min(R, Math.abs(x2 - x1))
  return `M${x1} ${y1}V${y2 - r}Q${x1} ${y2} ${x1 + s * r} ${y2}H${x2}`
}

function shift(c: Connector, dx: number, dy: number): Connector {
  // Paths use absolute M/H/V/Q only.
  const move = (d: string) => d.replace(/([MHVQ])([^MHVQ]*)/g, (_, cmd: string, args: string) => {
    const n = args.trim().split(/[\s,]+/).map(Number)
    return cmd + n.map((v, i) => cmd === 'H' ? v + dx : cmd === 'V' ? v + dy : v + (i % 2 ? dy : dx)).join(' ')
  })
  return {
    ...c,
    segments: c.segments.map(s => ({ ...s, d: move(s.d) })),
    stem: c.stem && move(c.stem),
    junction: c.junction && { x: c.junction.x + dx, y: c.junction.y + dy },
    label: { ...c.label, x: c.label.x + dx, y: c.label.y + dy }
  }
}

// --- the narrow-screen reading order ---------------------------------------------------------

export type OutlineItem = { type: 'move', move: Move, incoming: Transition[] }
  | { type: 'cases', branches: { transition: Transition, items: OutlineItem[] }[] }

/**
 * The argument as one column: moves in reading order, each after the transitions into it, with a split's branches as
 * labeled groups. A branch holds what only it leads to; anything several branches reach comes after the groups.
 */
export function outline(arg: Argument): OutlineItem[] {
  const rank = moveRanks(arg)
  const order = arg.moves.map((m, i) => ({ m, i })).sort((a, b) => rank.get(a.m.id)! - rank.get(b.m.id)! || a.i - b.i).map(o => o.m)
  const reach = (id: string, seen = new Set<string>()): Set<string> => {
    if (!seen.has(id)) {
      seen.add(id)
      arg.transitions.filter(t => t.from.includes(id)).forEach(t => reach(t.to, seen))
    }
    return seen
  }
  const build = (moves: Move[], entry?: Transition): OutlineItem[] => {
    const items: OutlineItem[] = []
    const done = new Set<string>()
    for (const move of moves) {
      if (done.has(move.id)) {
        continue
      }
      // The branch heading already carries the transition that opens the branch.
      items.push({ type: 'move', move, incoming: arg.transitions.filter(t => t.to === move.id && t !== entry) })
      const splits = arg.transitions.filter(t => t.kind === 'splits' && t.from.includes(move.id))
      if (splits.length > 1) {
        const reached = splits.map(t => reach(t.to))
        items.push({
          type: 'cases',
          branches: splits.map((transition, i) => {
            const own = moves.filter(m => reached[i]!.has(m.id) && reached.every((other, j) => j === i || !other.has(m.id)))
            own.forEach(m => done.add(m.id))
            return { transition, items: build(own, transition) }
          })
        })
      }
    }
    return items
  }
  return build(order)
}
