// Chat tools (post-sprint): read a node's proof, search the LaTeX, trace dependency paths, view a figure. The logic is pure
// (digest + optional sources in, JSON out) so tests/chat-tools.test.ts runs it without Nitro or a model.
import { tool } from 'ai'
import { z } from 'zod'
import type { AncestorsOutput, ChatToolNode, ReadEquation, ReadNodeOutput, ReadSourceOutput, SearchPaperHit, SearchPaperOutput, TraceOutput, ViewFigureOutput } from '#shared/api'
import type { Outline, Skeleton } from '#shared/pipeline'
import type { PaperDigest, PaperFigure, ProofNode } from '#shared/types'
import { prerequisites } from '../pipeline/dag'
import { stripComment } from '../pipeline/latex/chunk'
import { slugifyLabel, statementIds } from '../pipeline/nodes'
import type { SourceFile } from '../pipeline/sources/main'
import { isLongDigest } from './chat'

/** Characters of statement + proof text read_node returns at most. */
export const READ_NODE_CHARS = 12_000
/** Source lines read_source returns at most per call. */
export const READ_SOURCE_LINES = 150
const SEARCH_DEFAULT = 10
const SEARCH_MAX = 15
const CLOSURE_CAP = 60

interface Span { file: string, start: number, end: number }

/** The paper's sources as the tools see them: comment-stripped lines per file, plus the run's chunk/outline spans. */
export interface ChatSources {
  files: Map<string, string[]>
  order: string[] // .tex files, main file first
  skeleton: Skeleton | null
  outline: Outline | null
  /** Main file's preamble ends here (lines before are skipped by search). */
  bodyStart: number
}

export function buildChatSources(files: SourceFile[], skeleton: Skeleton | null, outline: Outline | null): ChatSources {
  const tex = files.filter(f => /\.tex$/i.test(f.path))
  const map = new Map(tex.map(f => [f.path, f.content.split(/\r?\n/).map(stripComment)]))
  const main = skeleton?.mainFile && map.has(skeleton.mainFile) ? skeleton.mainFile : undefined
  const known = skeleton?.files.map(f => f.path).filter(p => map.has(p)) ?? []
  const order = [...new Set([...(main ? [main] : []), ...known, ...[...map.keys()].sort()])]
  const mainLines = main ? map.get(main)! : []
  const doc = mainLines.findIndex(l => /\\begin\s*\{document\}/.test(l))
  return { files: map, order, skeleton, outline, bodyStart: doc === -1 ? 1 : doc + 2 }
}

// --- ids and display ---

const brief = (n: ProofNode): ChatToolNode => ({ id: n.id, kind: n.kind, name: n.name, ...(n.headline ? { headline: n.headline } : {}) })

/** Accepts an id, `[[id]]`, or a LaTeX label (`lem:greedy-hashes`). Throws with suggestions otherwise. */
export function resolveNodeId(digest: PaperDigest, raw: string): ProofNode {
  const q = raw.trim().replace(/^\[\[|\]\]$/g, '')
  const hit = digest.nodes.find(n => n.id === q)
    ?? digest.nodes.find(n => n.paper_ref.label === q)
    ?? digest.nodes.find(n => n.id === slugifyLabel(q))
  if (hit) {
    return hit
  }
  const tokens = slugifyLabel(q).split('-').filter(t => t.length > 2)
  const near = digest.nodes.filter(n => tokens.some(t => n.id.includes(t))).slice(0, 6).map(n => n.id)
  throw new Error(`No node "${q}" in this digest.${near.length ? ` Close ids: ${near.join(', ')}.` : ''}`)
}

// --- spans (statement, proof, claim) ---

/** `\end{env}` matching the `\begin{env}` at `start`, counting nesting; null if not found within `limit` lines. */
function envEnd(lines: string[], start: number, env: string, limit = 2000): number | null {
  const open = new RegExp(`\\\\begin\\s*\\{${env.replace(/[*]/g, '\\*')}\\}`, 'g')
  const close = new RegExp(`\\\\end\\s*\\{${env.replace(/[*]/g, '\\*')}\\}`, 'g')
  let depth = 0
  for (let i = start; i <= Math.min(lines.length, start + limit); i++) {
    const l = lines[i - 1] ?? ''
    depth += (l.match(open)?.length ?? 0) - (l.match(close)?.length ?? 0)
    if (depth <= 0 && i > start - 1 && close.test(l)) {
      return i
    }
    close.lastIndex = 0
  }
  return null
}

/** Without a chunk output: the statement env at `line`, and a `\begin{proof}` within the next few lines. */
function scanSpans(lines: string[], file: string, line: number): { statement?: Span, proof?: Span } {
  const env = /\\begin\s*\{([^}]+)\}/.exec(lines[line - 1] ?? '')?.[1]
  if (!env) {
    return {}
  }
  const end = envEnd(lines, line, env)
  if (!end) {
    return {}
  }
  const statement = { file, start: line, end }
  for (let i = end + 1; i <= Math.min(lines.length, end + 6); i++) {
    const l = lines[i - 1] ?? ''
    if (/\\begin\s*\{proof\}/.test(l)) {
      const pEnd = envEnd(lines, i, 'proof')
      return { statement, proof: pEnd ? { file, start: i, end: pEnd } : undefined }
    }
    if (/\\begin\s*\{/.test(l) || /\\(sub)*section\b/.test(l)) {
      break
    }
  }
  return { statement }
}

interface NodeSpans { statement?: Span, proof?: Span, claim?: Span, source: 'chunk' | 'outline' | 'scan' }

/** Where each node lives in the sources: chunk output first, outline spans for claims, a scan as the fallback. */
export function nodeSpans(digest: PaperDigest, src: ChatSources): Map<string, NodeSpans> {
  const out = new Map<string, NodeSpans>()
  const byId = new Map<string, Skeleton['statements'][number]>()
  if (src.skeleton) {
    const ids = statementIds(src.skeleton.statements)
    for (const s of src.skeleton.statements) {
      byId.set(ids.get(s.label)!, s)
    }
  }
  const claimSpans = new Map((src.outline?.claims ?? []).map(c => [c.id, c.span]))
  for (const n of digest.nodes) {
    if (n.parent_id) {
      const span = claimSpans.get(n.id)
      if (span) {
        out.set(n.id, { claim: { file: span.file, start: span.startLine, end: span.endLine }, source: 'outline' })
      } else if (src.files.has(n.paper_ref.file)) {
        out.set(n.id, { claim: { file: n.paper_ref.file, start: n.paper_ref.line, end: n.paper_ref.line + 30 }, source: 'scan' })
      }
      continue
    }
    const s = byId.get(n.id) ?? src.skeleton?.statements.find(x => x.label === n.paper_ref.label)
    if (s) {
      out.set(n.id, {
        statement: { file: s.file, start: s.startLine, end: s.endLine },
        proof: s.proof ? { file: s.proof.file, start: s.proof.startLine, end: s.proof.endLine } : undefined,
        source: 'chunk'
      })
      continue
    }
    const lines = src.files.get(n.paper_ref.file)
    if (lines) {
      out.set(n.id, { ...scanSpans(lines, n.paper_ref.file, n.paper_ref.line), source: 'scan' })
    }
  }
  // Claims without a recorded end stop at their parent's proof end.
  for (const n of digest.nodes) {
    const sp = out.get(n.id)
    const parentProof = n.parent_id ? out.get(n.parent_id)?.proof : undefined
    if (sp?.claim && sp.source === 'scan' && parentProof && parentProof.file === sp.claim.file) {
      sp.claim.end = Math.min(sp.claim.end, parentProof.end)
    }
  }
  return out
}

/** Numbered, non-blank lines of a span. */
function spanText(src: ChatSources, s: Span): string {
  const lines = src.files.get(s.file) ?? []
  const out: string[] = []
  for (let i = Math.max(1, s.start); i <= Math.min(lines.length, s.end); i++) {
    const l = lines[i - 1]!
    if (l.trim()) {
      out.push(`${i}| ${l}`)
    }
  }
  return out.join('\n')
}

const where = (s: Span) => `${s.file}:${s.start}-${s.end}`

const REF_RE = /\\(?:eqref|ref|cref|Cref|autoref|label)\*?\s*\{([^}]*)\}/g

function equationsIn(digest: PaperDigest, text: string, cap = 12): ReadEquation[] {
  const eqs = digest.equations ?? {}
  const seen = new Set<string>()
  for (const m of text.matchAll(REF_RE)) {
    for (const label of m[1]!.split(',').map(x => x.trim())) {
      if (eqs[label]) {
        seen.add(label)
      }
    }
  }
  return [...seen].slice(0, cap).map((label) => {
    const e = eqs[label]!
    return { label, ...(e.number ? { number: e.number } : {}), latex: e.latex, file: e.file, line: e.line }
  })
}

// --- read_node ---

export function readNode(digest: PaperDigest, rawId: string, src: ChatSources | null): ReadNodeOutput {
  const n = resolveNodeId(digest, rawId)
  const byId = new Map(digest.nodes.map(x => [x.id, x]))
  const usedBy = digest.nodes.filter(x => x.deps_paper.includes(n.id) || x.deps_inferred.includes(n.id))
  const section = digest.sections.find(s => s.id === n.paper_ref.section)
  const uses = [...new Set([...n.deps_paper, ...n.deps_inferred])].map(id => byId.get(id)).filter(x => !!x)
    .map(x => ({ ...brief(x), ...(n.deps_paper.includes(x.id) ? {} : { inferred: true }) }))
  const claims = digest.nodes.filter(x => x.parent_id === n.id).map(brief)
  const parent = n.parent_id ? byId.get(n.parent_id) : undefined

  let statement = n.statement_paper
  let proof: ReadNodeOutput['proof'] = null
  let proofNote: string | undefined
  let location: string | undefined
  let truncated: string | undefined
  const all = src ? nodeSpans(digest, src) : undefined
  const spans = all?.get(n.id)
  if (!src) {
    proofNote = 'The LaTeX source is not stored for this paper; only the digest\'s statement is available.'
  } else if (!spans) {
    proofNote = `Could not locate ${n.id} in the stored sources.`
  } else {
    let body = spans.claim ?? spans.proof
    let source = spans.source
    if (!body && claims.length) {
      // No proof environment after the statement (e.g. proved in a later section): its claims' spans say where.
      const cs = claims.map(c => all!.get(c.id)?.claim).filter(x => !!x)
      const file = cs[0]?.file
      const inFile = cs.filter(c => c.file === file)
      if (file && inFile.length) {
        body = { file, start: Math.min(...inFile.map(c => c.start)), end: Math.max(...inFile.map(c => c.end)) }
        source = all!.get(claims[0]!.id)!.source
        proofNote = 'No proof environment follows the statement; this is the span covered by the claims inside its proof.'
      }
    }
    if (spans.statement) {
      location = where(spans.statement)
    }
    if (body) {
      let text = spanText(src, body)
      const room = READ_NODE_CHARS - statement.length
      if (text.length > room) {
        const cut = text.lastIndexOf('\n', room)
        text = text.slice(0, cut > 0 ? cut : room)
        const lastLine = Number(/(\d+)\| [^\n]*$/.exec(text)?.[1] ?? body.start)
        truncated = `Proof text cut at line ${lastLine} of ${where(body)} (${READ_NODE_CHARS} char cap). read_source with file=${body.file}&from=${lastLine + 1} continues it.`
      }
      proof = { location: where(body), text, source }
    } else {
      proofNote = n.kind === 'definition' ? 'Definitions have no proof.' : 'No proof environment follows this statement in the source (the proof may be elsewhere, e.g. an appendix; try search_paper).'
    }
  }
  if (statement.length > READ_NODE_CHARS) {
    statement = statement.slice(0, READ_NODE_CHARS)
    truncated = `Statement cut at ${READ_NODE_CHARS} chars.`
  }
  return {
    id: n.id,
    kind: n.kind,
    name: n.name,
    ...(n.paper_ref.label ? { label: n.paper_ref.label } : {}),
    ...(n.headline ? { headline: n.headline } : {}),
    ...(n.role ? { role: n.role } : {}),
    section: section ? `§${section.id} ${section.title}` : `§${n.paper_ref.section}`,
    ...(location ? { location } : {}),
    ...(parent ? { parent: brief(parent) } : {}),
    ...(claims.length ? { claims } : {}),
    uses,
    used_by: usedBy.map(brief),
    statement,
    proof,
    ...(proofNote ? { proof_note: proofNote } : {}),
    equations: equationsIn(digest, `${n.statement_paper}\n${proof?.text ?? ''}`),
    ...(truncated ? { truncated } : {})
  }
}

// --- read_source ---

export interface ReadSourceArgs { file?: string, from?: number, to?: number, section?: string, offset?: number }

/** Last line of a file as read_source counts them: a file ending in a newline splits into one trailing empty line, skipped. */
const lastLine = (lines: string[]) => lines.length && !lines[lines.length - 1]!.trim() ? lines.length - 1 : lines.length

/** The lines of a section: its heading line up to the line before the next section heading in the same file. */
function sectionSpan(digest: PaperDigest, src: ChatSources, raw: string): { section: PaperDigest['sections'][number], span: Span } {
  const q = raw.trim().replace(/^§\s*/, '')
  const ordered = [...digest.sections].sort((a, b) => a.order - b.order)
  const section = ordered.find(s => s.id === q) ?? ordered.find(s => s.id.toLowerCase() === q.toLowerCase())
  if (!section) {
    const near = ordered.filter(s => s.id.startsWith(q.split('.')[0] ?? q) || s.title.toLowerCase().includes(q.toLowerCase())).slice(0, 8).map(s => s.id)
    throw new Error(`No section "${q}" in this digest.${near.length ? ` Close ids: ${near.join(', ')}.` : ` Section ids: ${ordered.slice(0, 12).map(s => s.id).join(', ')}${ordered.length > 12 ? ', …' : ''}.`}`)
  }
  const lines = src.files.get(section.file)
  if (!lines) {
    throw new Error(`Section ${section.id} is in ${section.file}, which is not among the stored source files (${src.order.join(', ')}).`)
  }
  const next = ordered.filter(s => s.file === section.file && s.line > section.line).sort((a, b) => a.line - b.line)[0]
  return { section, span: { file: section.file, start: section.line, end: next ? next.line - 1 : lastLine(lines) } }
}

/**
 * A line range of one source file, numbered and comment-stripped, by `file`+`from`/`to` or by `section`; `offset` pages
 * within the span. Capped at READ_SOURCE_LINES lines or READ_NODE_CHARS, whichever comes first; `next_from` says where
 * to continue. Throws for a bad range or unknown file (listing the files) and for an unknown section (listing close ids).
 */
export function readSource(digest: PaperDigest, src: ChatSources | null, args: ReadSourceArgs): ReadSourceOutput {
  if (!src) {
    throw new Error('The LaTeX source is not stored for this paper; read_node returns the digest\'s statements.')
  }
  let span: Span
  if (args.section) {
    span = sectionSpan(digest, src, args.section).span
  } else if (args.file) {
    const lines = src.files.get(args.file)
    if (!lines) {
      throw new Error(`Unknown file "${args.file}". Source files: ${src.order.join(', ')}.`)
    }
    const from = args.from ?? 1
    const to = Math.min(args.to ?? lastLine(lines), lastLine(lines))
    if (from > to) {
      throw new Error(`Bad range ${from}-${args.to ?? to}: from must not exceed to (${args.file} has ${lastLine(lines)} lines).`)
    }
    span = { file: args.file, start: from, end: to }
  } else {
    throw new Error('Give file (with from and to) or section. Source files: ' + src.order.join(', ') + '.')
  }
  const start = Math.max(1, span.start) + Math.max(0, args.offset ?? 0)
  if (start > span.end) {
    throw new Error(`offset ${args.offset} runs past the end of ${where(span)}.`)
  }
  let end = Math.min(span.end, start + READ_SOURCE_LINES - 1)
  let text = spanText(src, { file: span.file, start, end })
  if (text.length > READ_NODE_CHARS) {
    const cut = text.lastIndexOf('\n', READ_NODE_CHARS)
    text = text.slice(0, cut > 0 ? cut : READ_NODE_CHARS)
    end = Number(/(\d+)\| [^\n]*$/.exec(text)?.[1] ?? start)
  }
  const nodes = [...nodeSpans(digest, src)]
    .map(([id, sp]) => ({ id, first: Math.min(...[sp.statement, sp.proof, sp.claim].filter(x => !!x).filter(x => x.file === span.file && x.start <= end && start <= x.end).map(x => x.start)) }))
    .filter(x => Number.isFinite(x.first))
    .sort((a, b) => a.first - b.first)
  const byId = new Map(digest.nodes.map(n => [n.id, n]))
  const section = sectionFor(digest, span.file, start)
  return {
    file: span.file,
    from: start,
    to: end,
    ...(section ? { section } : {}),
    text,
    nodes_in_range: nodes.map(x => brief(byId.get(x.id)!)),
    equations: equationsIn(digest, text),
    ...(end < span.end ? { next_from: end + 1 } : {}),
    file_lines: lastLine(src.files.get(span.file)!)
  }
}

// --- search_paper ---

/** Lowercase, LaTeX punctuation to spaces, √ → sqrt: "\sqrt{\log n}" and "√log n" both become "sqrt log n". */
export function normalizeForSearch(s: string) {
  return s.toLowerCase().replace(/√/g, ' sqrt ').replace(/[\\{}$~^_()[\],;]/g, ' ').replace(/\s+/g, ' ').trim()
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function sectionFor(digest: PaperDigest, file: string, line: number) {
  let found: PaperDigest['sections'][number] | undefined
  for (const s of [...digest.sections].sort((a, b) => a.order - b.order)) {
    if (s.file === file && s.line <= line) {
      found = s
    }
  }
  return found ? `§${found.id} ${found.title}` : undefined
}

export function searchPaper(digest: PaperDigest, src: ChatSources | null, query: string, max = SEARCH_DEFAULT): SearchPaperOutput {
  const limit = Math.max(1, Math.min(SEARCH_MAX, Math.floor(max)))
  const q = query.trim()
  const nq = normalizeForSearch(q)
  if (!nq) {
    throw new Error('Empty query.')
  }
  const raw = q.toLowerCase()
  const tokens = [...new Set(nq.split(' '))]
  const words = tokens.map(t => new RegExp(`(?<![a-z])${escapeRe(t)}(?![a-z])`))
  const exact = (line: string) => line.toLowerCase().includes(raw) || normalizeForSearch(line).includes(nq)
  const allWords = (line: string) => {
    const n = normalizeForSearch(line)
    return words.every(re => re.test(n))
  }

  if (!src) {
    // No stored sources (the toy fixture): search the digest's verbatim statements instead.
    const hits: SearchPaperHit[] = []
    let total = 0
    for (const n of digest.nodes) {
      if (exact(n.statement_paper) || allWords(n.statement_paper)) {
        total++
        if (hits.length < limit) {
          hits.push({ file: n.paper_ref.file, line: n.paper_ref.line, section: sectionFor(digest, n.paper_ref.file, n.paper_ref.line), node: n.id, part: n.parent_id ? 'claim' : 'statement', context: n.statement_paper.slice(0, 400) })
        }
      }
    }
    return { query: q, scope: 'digest', total, hits, note: 'The LaTeX source is not stored for this paper; searched the digest\'s statements only.' }
  }

  const spans: { id: string, part: 'statement' | 'proof' | 'claim', span: Span }[] = []
  for (const [id, s] of nodeSpans(digest, src)) {
    for (const part of ['statement', 'proof', 'claim'] as const) {
      if (s[part]) {
        spans.push({ id, part, span: s[part]! })
      }
    }
  }
  const containing = (file: string, line: number) => spans
    .filter(s => s.span.file === file && s.span.start <= line && line <= s.span.end)
    .sort((a, b) => (a.span.end - a.span.start) - (b.span.end - b.span.start))[0]

  const strong: { file: string, line: number }[] = []
  const weak: { file: string, line: number }[] = []
  for (const file of src.order) {
    const lines = src.files.get(file)!
    const from = file === src.skeleton?.mainFile ? src.bodyStart : 1
    for (let i = from; i <= lines.length; i++) {
      const l = lines[i - 1]!
      if (!l.trim()) {
        continue
      }
      if (exact(l)) {
        strong.push({ file, line: i })
      } else if (tokens.length > 1 && allWords(l)) {
        weak.push({ file, line: i })
      }
    }
  }
  const all = [...strong, ...weak]
  const hits = all.slice(0, limit).map(({ file, line }): SearchPaperHit => {
    const lines = src.files.get(file)!
    const ctx: string[] = []
    for (let i = Math.max(1, line - 2); i <= Math.min(lines.length, line + 2); i++) {
      ctx.push(`${i}${i === line ? '>' : '|'} ${lines[i - 1]!.slice(0, 300)}`)
    }
    const c = containing(file, line)
    return { file, line, section: sectionFor(digest, file, line), ...(c ? { node: c.id, part: c.part } : {}), context: ctx.join('\n') }
  })
  return {
    query: q,
    scope: 'sources',
    total: all.length,
    hits,
    ...(all.length > limit ? { note: `${all.length - limit} more hits not shown; narrow the query.` } : {}),
    ...(!all.length ? { note: 'No hits. LaTeX spells math as macros (\\sqrt{\\log n}); try the words without symbols.' } : {})
  }
}

// --- trace / ancestors over deps_paper ∪ deps_inferred plus claim → parent ---

/** Edges "x feeds into y" (x supports y), from dag.ts's prerequisites. */
function feedsInto(digest: PaperDigest) {
  const pre = prerequisites(digest.nodes)
  const feeds = new Map<string, string[]>()
  for (const [user, deps] of pre) {
    for (const d of deps) {
      (feeds.get(d) ?? feeds.set(d, []).get(d)!).push(user)
    }
  }
  return { pre, feeds }
}

function linkKind(byId: Map<string, ProofNode>, from: string, to: string): TraceOutput['paths'][number]['links'][number] {
  const user = byId.get(to)!
  if (user.deps_paper.includes(from)) {
    return 'cited'
  }
  if (user.deps_inferred.includes(from)) {
    return 'inferred'
  }
  return 'claim of'
}

/** Up to `cap` shortest paths from → to over `adj`, or [] when there is none. */
export function shortestPaths(adj: Map<string, string[]>, from: string, to: string, cap = 3): string[][] {
  const dist = new Map([[from, 0]])
  const parents = new Map<string, string[]>()
  let frontier = [from]
  while (frontier.length && !dist.has(to)) {
    const next: string[] = []
    for (const u of frontier) {
      for (const v of adj.get(u) ?? []) {
        if (!dist.has(v)) {
          dist.set(v, dist.get(u)! + 1)
          next.push(v)
        }
        if (dist.get(v) === dist.get(u)! + 1) {
          (parents.get(v) ?? parents.set(v, []).get(v)!).push(u)
        }
      }
    }
    frontier = next
  }
  if (!dist.has(to)) {
    return []
  }
  const out: string[][] = []
  const walk = (id: string, suffix: string[]) => {
    if (out.length >= cap) {
      return
    }
    if (id === from) {
      out.push([from, ...suffix])
      return
    }
    for (const p of parents.get(id) ?? []) {
      walk(p, [id, ...suffix])
    }
  }
  walk(to, [])
  return out
}

export function traceDeps(digest: PaperDigest, fromRaw: string, toRaw: string): TraceOutput {
  const from = resolveNodeId(digest, fromRaw).id
  const to = resolveNodeId(digest, toRaw).id
  const byId = new Map(digest.nodes.map(n => [n.id, n]))
  const { feeds } = feedsInto(digest)
  const asPath = (ids: string[]) => ({ nodes: ids.map(id => brief(byId.get(id)!)), links: ids.slice(1).map((id, i) => linkKind(byId, ids[i]!, id)) })
  if (from === to) {
    return { from, to, found: true, steps: 0, paths: [asPath([from])] }
  }
  const paths = shortestPaths(feeds, from, to)
  if (paths.length) {
    return { from, to, found: true, steps: paths[0]!.length - 1, paths: paths.map(asPath) }
  }
  const reverse = shortestPaths(feeds, to, from)
  return {
    from,
    to,
    found: false,
    steps: 0,
    paths: reverse.map(asPath),
    note: reverse.length
      ? `No path from ${from} to ${to}; the reverse holds: ${to} feeds into ${from} (paths shown run ${to} → ${from}).`
      : `No dependency path between ${from} and ${to} in either direction.`
  }
}

export function depClosure(digest: PaperDigest, idRaw: string, direction: 'supports' | 'supported_by', depth = 3): AncestorsOutput {
  const id = resolveNodeId(digest, idRaw).id
  const maxDepth = Math.max(1, Math.min(6, Math.floor(depth)))
  const byId = new Map(digest.nodes.map(n => [n.id, n]))
  const { pre, feeds } = feedsInto(digest)
  const next = (x: string) => direction === 'supports' ? feeds.get(x) ?? [] : [...(pre.get(x) ?? [])]
  const seen = new Set([id])
  const levels: AncestorsOutput['levels'] = []
  let frontier = [id]
  let total = 0
  let truncated = false
  for (let d = 1; d <= maxDepth && frontier.length; d++) {
    const level: string[] = []
    for (const u of frontier) {
      for (const v of next(u)) {
        if (!seen.has(v)) {
          seen.add(v)
          level.push(v)
        }
      }
    }
    if (!level.length) {
      break
    }
    total += level.length
    const room = CLOSURE_CAP - levels.reduce((s, l) => s + l.nodes.length, 0)
    if (room < level.length) {
      truncated = true
    }
    if (room > 0) {
      levels.push({ depth: d, nodes: level.slice(0, room).map(x => brief(byId.get(x)!)) })
    }
    frontier = level
  }
  return { id, direction, depth: maxDepth, total, levels, ...(truncated ? { truncated } : {}) }
}

// --- view_figure ---

/** Accepts a LaTeX label (`fig:x`), `\\ref{fig:x}`, a figure id, "Figure 3", "Fig. 3" or "3". Throws listing the figures otherwise. */
export function resolveFigure(digest: PaperDigest, raw: string): PaperFigure {
  const figs = digest.figures ?? []
  const q = raw.trim().replace(/^\\[a-zA-Z]*ref\*?\s*\{([^{}]*)\}$/, '$1').trim()
  const num = /^(?:fig(?:ure)?\.?\s*)?((?:[A-Z]|\d+)(?:\.\d+)*)$/i.exec(q)?.[1]
  const hit = figs.find(f => f.label === q || f.id === q)
    ?? (num ? figs.find(f => f.number?.toUpperCase() === num.toUpperCase()) : undefined)
    ?? figs.find(f => f.label?.toLowerCase() === q.toLowerCase())
  if (hit) {
    return hit
  }
  const list = figs.map(f => `${f.number ? `Figure ${f.number}` : f.id} (${f.label ?? f.id})`).join(', ')
  throw new Error(`No figure "${q}" in this digest.${list ? ` Figures: ${list}.` : ' This paper has no figures.'}`)
}

export function viewFigure(digest: PaperDigest, raw: string, image = false): ViewFigureOutput {
  const f = resolveFigure(digest, raw)
  const byId = new Map(digest.nodes.map(n => [n.id, n]))
  const section = digest.sections.find(s => s.id === f.section)
  return {
    id: f.id,
    cite: f.label ?? f.id,
    ...(f.number ? { number: f.number } : {}),
    kind: f.kind,
    ...(f.page ? { page: f.page } : {}),
    section: section ? `§${section.id} ${section.title}` : `§${f.section}`,
    caption: f.caption,
    description: f.description || '(no description: there was no image to look at)',
    ...(f.data_summary ? { data_summary: f.data_summary } : {}),
    supports: f.node_ids.map(id => byId.get(id)).filter(x => !!x).map(brief),
    image
  }
}

/** The figure's PNG for the model, or null (no image, blob missing). Injected so the logic above stays testable. */
export type FigureImageLoader = (figure: PaperFigure) => Promise<{ data: Uint8Array, mediaType: string } | null>

// --- the tool set ---

/** Tool calls one question may make; a step can hold several, and each result is re-sent with every later step. */
export const CHAT_TOOL_CALLS = 10

/** What a long paper's instructions leave out of a claim's line (chat.ts): its notes, for read_node to return. */
export function nodeNotes(digest: PaperDigest, rawId: string) {
  const n = resolveNodeId(digest, rawId)
  return {
    plain: n.statement_plain,
    why: n.explanation,
    class: `${n.classification}${n.classification_cite ? ` (${n.classification_cite})` : ''}`
  }
}

/** Tools for one chat request. `getSources` is called only when a tool needs the LaTeX, and should cache. */
export function chatTools(digest: PaperDigest, getSources: () => Promise<ChatSources | null>, loadFigureImage?: FigureImageLoader) {
  // Image bytes by tool call, from execute to toModelOutput: the UI-facing output stays small JSON (no base64 in the stream).
  const images = new Map<string, { data: Uint8Array, mediaType: string }>()
  const long = isLongDigest(digest)
  let calls = 0
  const count = () => {
    if (++calls > CHAT_TOOL_CALLS) {
      throw new Error('No more lookups for this question. Answer with what you have.')
    }
  }
  return {
    read_node: tool({
      description: 'Read one node: its verbatim LaTeX statement, the proof (or claim span) text from the paper\'s source with line numbers, its headline/role, what it uses and is used by, and the equations it references. Use it to quote a proof or check an exact step.',
      inputSchema: z.object({ id: z.string().describe('Node id from the digest, e.g. lem-greedy-hashes (a LaTeX label like lem:greedy-hashes also works)') }),
      execute: async ({ id }) => {
        count()
        return { ...(long ? nodeNotes(digest, id) : {}), ...readNode(digest, id, await getSources()) }
      }
    }),
    search_paper: tool({
      description: 'Case-insensitive search over the paper\'s LaTeX source (comments stripped). Matches the phrase, ignoring LaTeX punctuation (\\sqrt{\\log n} matches "sqrt log n"), then lines containing every word. Returns file:line, section, the node whose statement/proof contains the line, and ±2 lines. Use it to locate where something is defined, chosen or used.',
      inputSchema: z.object({
        query: z.string().min(1).describe('Words or a LaTeX fragment, e.g. "sqrt log n" or "\\\\delta_0"'),
        max: z.number().int().min(1).max(SEARCH_MAX).optional().describe(`Hits to return (default ${SEARCH_DEFAULT}, max ${SEARCH_MAX})`)
      }),
      execute: async ({ query, max }) => {
        count()
        return searchPaper(digest, await getSources(), query, max)
      }
    }),
    trace: tool({
      description: 'Shortest dependency paths (up to 3) from a supporting node to a result it feeds into, over cited and inferred dependencies plus claim → parent. Use for "how does X lead to Y". Says when no path exists (and whether the reverse holds).',
      inputSchema: z.object({ from: z.string().describe('The supporting node id'), to: z.string().describe('The result id') }),
      execute: async ({ from, to }) => {
        count()
        return traceDeps(digest, from, to)
      }
    }),
    ancestors: tool({
      description: 'Transitive closure from one node by distance. direction "supported_by" = everything it rests on; "supports" = every result that rests on it.',
      inputSchema: z.object({
        id: z.string(),
        direction: z.enum(['supports', 'supported_by']),
        depth: z.number().int().min(1).max(6).optional().describe('Levels to follow (default 3)')
      }),
      execute: async ({ id, direction, depth }) => {
        count()
        return depClosure(digest, id, direction, depth)
      }
    }),
    view_figure: tool({
      description: 'View one figure: its LaTeX caption, the full description, the data summary for charts, page, section and the nodes it supports, plus the figure image when one was rendered. Use it for "what does Figure N show" or to check a detail the one-line summary leaves out.',
      inputSchema: z.object({ ref: z.string().describe('The figure\'s cite key from the digest (e.g. fig:intervals), "Figure 2", or just 2') }),
      execute: async ({ ref }, { toolCallId }) => {
        count()
        const fig = resolveFigure(digest, ref)
        const img = loadFigureImage ? await loadFigureImage(fig).catch(() => null) : null
        if (img) {
          images.set(toolCallId, img)
        }
        return viewFigure(digest, ref, !!img)
      },
      toModelOutput: ({ toolCallId, output }) => {
        const img = images.get(toolCallId)
        const text = { type: 'text' as const, text: JSON.stringify(output) }
        return img
          ? { type: 'content', value: [text, { type: 'file', mediaType: img.mediaType, data: { type: 'data', data: img.data } }] }
          : { type: 'content', value: [text] }
      }
    })
  }
}

export type ChatToolSet = ReturnType<typeof chatTools>
