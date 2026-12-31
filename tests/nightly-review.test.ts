// The pipeline's review wait: a manual run waits for 'review/decided'; a nightly run (ctx.autoReview) goes straight
// to the review step. Stages are stubbed, so this only exercises ingestPaper's sequencing.
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { RUN_STAGES } from '../shared/pipeline'
import { ingestPaper } from '../server/pipeline/ingest'
import type { RunContext, StepRunner } from '../server/pipeline/runner'
import { critiqueReviewStage } from '../server/pipeline/stages/critique'

vi.mock('../server/pipeline/stages', async () => {
  const { RUN_STAGES } = await import('../shared/pipeline')
  // critique reports 2 items waiting on a decision; every other stage has nothing to say.
  return { STAGES: Object.fromEntries(RUN_STAGES.map(s => [s, async () => (s === 'critique' ? 2 : 0)])) }
})
vi.mock('../server/pipeline/stages/critique', () => ({ critiqueReviewStage: vi.fn(async () => 0) }))
vi.mock('../server/pipeline/stages/outline-agent', () => ({ AGENT_PENDING: -1, outlineAgentCollect: vi.fn(), pollAgent: vi.fn() }))

const ctx = (over: Partial<RunContext> = {}): RunContext => ({ runId: 'r', paperId: 'p', profile: 'careful', method: 'pipeline', budgetUsd: 10, ...over })

function recorder(event: unknown) {
  const log: string[] = []
  const step: StepRunner = {
    run: async (name, fn) => (log.push(name), fn()),
    waitForEvent: async name => (log.push(`wait:${name}`), event as never),
    sleep: async () => {}
  }
  return { log, step }
}

beforeEach(() => vi.mocked(critiqueReviewStage).mockClear())

describe('review wait', () => {
  it('a manual run waits for a person, then reviews', async () => {
    const { log, step } = recorder({ name: 'review/decided' })
    await ingestPaper(ctx(), step)
    expect(log).toEqual([...RUN_STAGES.slice(0, RUN_STAGES.indexOf('critique') + 1), 'wait:review/decided', 'critique:review', ...RUN_STAGES.slice(RUN_STAGES.indexOf('critique') + 1)])
    expect(critiqueReviewStage).toHaveBeenCalledWith(expect.objectContaining({ runId: 'r' }), true)
  })

  it('a nightly run never waits: the review step runs at once', async () => {
    const { log, step } = recorder(null)
    await ingestPaper(ctx({ autoReview: true }), step)
    expect(log).not.toContain('wait:review/decided')
    expect(log).toEqual([...RUN_STAGES.slice(0, RUN_STAGES.indexOf('critique') + 1), 'critique:review', ...RUN_STAGES.slice(RUN_STAGES.indexOf('critique') + 1)])
    expect(critiqueReviewStage).toHaveBeenCalledWith(expect.objectContaining({ autoReview: true }), false)
  })
})
