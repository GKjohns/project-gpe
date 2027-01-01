import { describe, expect, it } from 'vitest'
import { ZEROS, zeta } from '../app/lib/figures/zeta'

describe('zeta, as the landing draws it', () => {
  it('matches known values', () => {
    expect(zeta(2, 0)[0]).toBeCloseTo(Math.PI ** 2 / 6, 8)
    expect(zeta(0.5, 0)[0]).toBeCloseTo(-1.4603545, 6)
  })
  it('vanishes at the listed zeros, and nowhere near them off the critical line', () => {
    for (const t of ZEROS) {
      expect(Math.hypot(...zeta(0.5, t))).toBeLessThan(1e-4)
      expect(Math.hypot(...zeta(1, t))).toBeGreaterThan(0.2)
    }
  })
})
