// Riemann zeta on vertical lines, for the critical-line figure. Euler–Maclaurin: exact to far more digits than a
// drawing needs for the small t used here.
type Complex = [number, number]
const BERNOULLI = [1 / 12, -1 / 720, 1 / 30240, -1 / 1209600]

/** n^(-s) */
function power(n: number, re: number, im: number): Complex {
  const size = n ** -re
  const angle = -im * Math.log(n)
  return [size * Math.cos(angle), size * Math.sin(angle)]
}
const times = (a: Complex, b: Complex): Complex => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]

/** ζ(re + i·im), for re > 0 and s ≠ 1. */
export function zeta(re: number, im: number): Complex {
  const n = 20 + Math.ceil(Math.abs(im))
  const sum: Complex = [0, 0]
  const add = (z: Complex, by = 1) => {
    sum[0] += z[0] * by
    sum[1] += z[1] * by
  }
  for (let k = 1; k < n; k++) {
    add(power(k, re, im))
  }
  const edge = power(n, re, im)
  add(edge, 0.5)
  // n^(1-s) / (s-1)
  const size = (re - 1) ** 2 + im ** 2
  add(times(edge, [(re - 1) / size, -im / size]), n)
  // The correction terms: B_2k/(2k)! · s(s+1)…(s+2k-2) · n^(-s-2k+1)
  let rising: Complex = [re, im]
  BERNOULLI.forEach((b, k) => {
    add(times(rising, edge), b * n ** -(2 * k + 1))
    rising = times(times(rising, [re + 2 * k + 1, im]), [re + 2 * k + 2, im])
  })
  return sum
}

/** Heights of the first zeros, all with real part 1/2. */
export const ZEROS = [14.134725, 21.02204, 25.010858, 30.424876, 32.935062, 37.586178, 40.918719, 43.327073, 48.00515, 49.773832]
