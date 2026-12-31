import { describe, expect, it } from 'vitest'
import { GRID, gridPairs, neighbors, RADIUS, STEPS } from '#shared/unitDistances'

describe('landing figure', () => {
  it('counts each equal-distance pair once', () => {
    let ends = 0
    for (let x = 0; x < GRID; x++) {
      for (let y = 0; y < GRID; y++) {
        const near = neighbors(x, y)
        expect(near.every(([a, b]) => Math.abs(Math.hypot(a - x, b - y) - RADIUS) < 1e-9)).toBe(true)
        ends += near.length
      }
    }
    expect(STEPS).toHaveLength(16)
    expect(gridPairs().pairs).toBe(ends / 2)
    expect(neighbors(10, 10)).toHaveLength(16)
  })
})
