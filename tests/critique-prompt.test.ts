import { describe, expect, it } from 'vitest'
import type { Outline, Skeleton } from '../shared/pipeline'
import { sourceLines } from '../server/pipeline/nodes'
import { critiquePrompt, WHOLE_SOURCE_CHARS } from '../server/pipeline/stages/critique'

const LINES = 1000
function prompt(width: number) {
  const content = Array.from({ length: LINES }, (_, i) => `L${i + 1}. ${'x'.repeat(width)}`).join('\n')
  const skeleton = {
    files: [{ path: 'main.tex', lines: LINES }],
    statements: [{ label: 'thm', env: 'theorem', file: 'main.tex', startLine: 100, endLine: 110, proof: { file: 'main.tex', startLine: 500, endLine: 520, lines: 21 } }]
  } as unknown as Skeleton
  const outline = { claims: [], flags: [] } as unknown as Outline
  return critiquePrompt([], skeleton, outline, sourceLines([{ path: 'main.tex', content }]))
}

describe('critiquePrompt', () => {
  it('gives the whole source when it fits', () => {
    const p = prompt(10)
    expect(p).toContain('# Full LaTeX source')
    expect(p).toContain('L300. ')
  })
  it('gives only the statements and proofs of a paper too long to send', () => {
    const p = prompt(WHOLE_SOURCE_CHARS / LINES)
    expect(p).toContain('L105. ')
    expect(p).toContain('L510. ')
    expect(p).not.toContain('L300. ')
    expect(p).toContain('lines left out')
  })
})
