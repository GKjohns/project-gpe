// The Strategy view for agents (the `get_strategy` tool): the same authored argument the page draws, as an outline or
// one step in full. Statement text stays in the digest; steps point at it by node id.
import type { Argument, Evidence, Move, Strategy, Transition } from '#shared/strategy'
import { indexSteps, readingOrder, stateQuery } from '#shared/strategy'
import type { PaperDigest } from '#shared/types'

const NOTE = 'A model wrote this reading of the argument from the manuscript. It is not machine-checked and not the paper\'s own text. Quote statements and proofs from read_node or read_source.'

export function paperStrategy(strategy: Strategy, digest: PaperDigest, appUrl: string, stepId?: string) {
  const steps = indexSteps(strategy)
  const nodes = new Map(digest.nodes.map(n => [n.id, n]))
  const link = (step?: string) => {
    const open = step ? steps.get(step)?.parent?.id : undefined
    return `${appUrl}/${digest.slug}?${new URLSearchParams(stateQuery({ step, open, trace: undefined, novel: false, compare: false }))}`
  }
  // A strategy can outlive the digest it was written against: a node that is gone keeps its locator, marked missing.
  const nodeRef = (id: string) => nodes.has(id) ? { node: id } : { missing_node: id }
  const source = (e: Evidence) => {
    const [, file, from, to] = e.sourceRef?.match(/^(.+)#L(\d+)(?:-L(\d+))?$/) ?? []
    return file ? { file, from: Number(from), to: Number(to ?? from) } : {}
  }
  const evidence = (list: Evidence[]) => list.map(e => ({
    basis: e.basis,
    locator: e.locator,
    ...(e.nodeId ? nodeRef(e.nodeId) : {}),
    ...source(e),
    ...(e.page ? { page: e.page } : {})
  }))
  const moveRow = (m: Move) => {
    const node = m.statementNodeId ? nodes.get(m.statementNodeId) : undefined
    return {
      id: m.id,
      kind: m.kind,
      title: m.title,
      ...(m.ref ? { ref: m.ref } : {}),
      ...(m.statementNodeId ? nodeRef(m.statementNodeId) : {}),
      ...(node ? { classification: node.classification } : {}),
      ...(m.detail ? { inner_steps: m.detail.moves.length } : {})
    }
  }
  const linkRow = (t: Transition) => ({
    id: t.id,
    from: t.from,
    to: t.to,
    kind: t.kind,
    label: t.label,
    ...(t.condition ? { condition: t.condition } : {}),
    question: t.question
  })
  const outline = (arg: Argument) => ({ steps: (readingOrder(arg) ?? arg.moves).map(moveRow), connections: arg.transitions.map(linkRow) })

  if (!stepId) {
    return {
      question: strategy.question,
      theorem: { ref: strategy.targetRef, statement: strategy.target },
      form: strategy.form,
      summary: strategy.summary,
      ...outline(strategy),
      traces: strategy.traces.map(t => ({ name: t.name, about: t.about, stops: t.stops.map(s => ({ step: s.moveId, note: s.note, evidence: evidence(s.evidence) })) })),
      note: NOTE,
      url: link()
    }
  }

  const step = steps.get(stepId)
  if (!step) {
    throw new Error(`No strategy step "${stepId}". Steps and connections: ${[...steps.keys()].join(', ')}.`)
  }
  const inside = step.parent ? { inside: step.parent.id } : {}
  if (step.type === 'move') {
    const m = step.move
    return {
      type: 'step',
      ...moveRow(m),
      ...inside,
      ...(m.context ? { context: m.context } : {}),
      ...(m.obstacle ? { obstacle: m.obstacle } : {}),
      idea: m.idea,
      what_it_buys: m.outcome,
      ...(m.remaining ? { remaining_work: m.remaining } : {}),
      evidence: evidence(m.evidence),
      ...(m.detail ? { inner: outline(m.detail) } : {}),
      note: NOTE,
      url: link(m.id)
    }
  }
  const t = step.transition
  return {
    type: 'connection',
    ...linkRow(t),
    ...inside,
    explanation: t.explanation,
    ...(t.context ? { context: t.context } : {}),
    ...(t.matches
      ? {
          hypotheses: t.matches.map(r => ({
            supplied: r.supplied,
            required: r.required,
            ...(r.note ? { note: r.note } : {}),
            ...(r.unresolved ? { unresolved: true } : {}),
            evidence: evidence(r.evidence)
          }))
        }
      : {}),
    ...(t.conclusion ? { conclusion: t.conclusion } : {}),
    evidence: evidence(t.evidence),
    note: NOTE,
    url: link(t.id)
  }
}
