import { describe, expect, it } from 'vitest'
import { plainMath } from '../app/utils/headline'

describe('plainMath', () => {
  it('turns the ETH headline into readable text', () => {
    expect(plainMath('For fixed k, counts k-CNF solutions deterministically in $2^{O_k(n\\log\\log n/\\sqrt{\\log n})}$ time, refuting ETH'))
      .toBe('For fixed k, counts k-CNF solutions deterministically in 2^(O_k(n log log n/√(log n))) time, refuting ETH')
  })

  it('maps symbols, blackboard letters and single-character scripts', () => {
    expect(plainMath('$x_{i} \\le \\varepsilon$ over $\\mathbb{R}^n$')).toBe('x_i ≤ ε over ℝ^n')
    expect(plainMath('$\\Omega(n^{2})$ steps')).toBe('Ω(n^2) steps')
  })

  it('leaves no TeX behind in unbraced letters, sets, fractions and parenthesis-delimited spans', () => {
    expect(plainMath('divisors in $\\mathbb F_2[G]$')).toBe('divisors in 𝔽_2[G]')
    expect(plainMath('fibre $\\mathbb{A}^3_{\\mathbb{C}}$')).toBe('fibre 𝔸^3_ℂ')
    expect(plainMath('$k\\in\\{3,4\\}$, $\\beta<4/3$')).toBe('k ∈ {3,4}, β<4/3')
    expect(plainMath('$\\frac{r-1}{2r}+\\frac12$')).toBe('(r-1)/(2r)+1/2')
    expect(plainMath('\\(z_1,\\dots,z_m\\) over $\\mathsf{VF}\\subsetneq\\mathsf{VBP}$')).toBe('z_1,…,z_m over VF ⊊ VBP')
  })

  it('leaves prose without math alone', () => {
    expect(plainMath('No math here.')).toBe('No math here.')
  })
})
