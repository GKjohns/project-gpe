// The landing figure: the points of a square grid with a line wherever two are exactly the same distance apart. A grid
// is Erdős's classical way to get many equal distances; √65 is chosen because 65 = 1² + 8² = 4² + 7² gives sixteen
// directions. Pure, so the server and the browser draw the same thing.
export const GRID = 21
export const SQUARED = 65
export const RADIUS = Math.sqrt(SQUARED)

/** Every integer step of that length. */
export const STEPS: [number, number][] = []
for (let dx = -Math.floor(RADIUS); dx <= RADIUS; dx++) {
  for (let dy = -Math.floor(RADIUS); dy <= RADIUS; dy++) {
    if (dx * dx + dy * dy === SQUARED) {
      STEPS.push([dx, dy])
    }
  }
}

const inside = (v: number) => v >= 0 && v < GRID

export function neighbors(x: number, y: number): [number, number][] {
  return STEPS.map(([dx, dy]) => [x + dx, y + dy] as [number, number]).filter(([a, b]) => inside(a) && inside(b))
}

/** All pairs once, as one SVG path, and how many there are. */
export function gridPairs() {
  let d = ''
  let pairs = 0
  for (const [dx, dy] of STEPS) {
    if (dx < 0) {
      continue
    }
    for (let x = 0; x < GRID; x++) {
      for (let y = 0; y < GRID; y++) {
        if (inside(x + dx) && inside(y + dy)) {
          d += `M${x} ${y}l${dx} ${dy}`
          pairs++
        }
      }
    }
  }
  return { d, pairs }
}
