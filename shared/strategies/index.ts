import type { Strategy } from '../strategy'

/**
 * Papers with a Strategy view, by openai/math manuscript directory (families hold several manuscripts, and slugs can
 * change). Adding a paper is one data file and one line here; each loads only when its view opens.
 */
const STRATEGIES: Record<string, () => Promise<Strategy>> = {
  'Beals-conjecture-and-primes-of-order-three-December-14-2026': () => import('./beal').then(m => m.beal),
  'Circuit-lower-bounds-for-Hamiltonian-cycle-and-the-permanent-November-24-2026': () => import('./circuit-lower-bounds-for-hamiltonian-cycle-and-the-permanent').then(m => m.circuitLowerBoundsForHamiltonianCycleAndThePermanent),
  'Vacuum-gravitational-collapse-I-Failure-of-weak-and-strong-cosmic-censorship-in-vacuum-December-30-2026': () => import('./cosmic-censorship').then(m => m.cosmicCensorship),
  'The-Exponential-Time-Hypothesis-is-False-October-25-2026': () => import('./eth').then(m => m.eth),
  'An-exponential-bound-for-sunflowers-November-24-2026': () => import('./exponential-bound-for-sunflowers').then(m => m.exponentialBoundForSunflowers),
  'Hilberts-tenth-problem-over-the-rational-numbers-October-6-2026': () => import('./hilbert10-q').then(m => m.hilbert10Q),
  'Backward-intertwiners-and-a-transitive-commutant-September-27-2026': () => import('./hyperinvariant-subspace').then(m => m.hyperinvariantSubspace),
  'The-arithmetic-tensor-curve-December-30-2026/VII': () => import('./grand-riemann-hypothesis').then(m => m.grandRiemannHypothesis),
  'Integer-multiplication-below-n-log-n-September-23-2026': () => import('./intmult').then(m => m.intmult),
  'Local-smoothing-for-the-Euclidean-wave-equation-October-25-2026': () => import('./local-smoothing').then(m => m.localSmoothing),
  'Exact-Derandomization-of-Logarithmic-Space-L-equals-RL-equals-BPL-September-23-2026': () => import('./logspace').then(m => m.logspace),
  'Matrix-Multiplication-Nine-Fourths-October-2-2026': () => import('./matrix-multiplication').then(m => m.matrixMultiplication),
  'Robust-blowup-in-unforced-3D-Navier-Stokes-IV-Stability-of-a-self-sustaining-cascade-December-28-2026': () => import('./navier-stokes-blowup').then(m => m.navierStokesBlowup),
  'Sharp-phase-volume-thresholds-for-Newtonian-explosion-and-superhyperbolic-escape-December-29-2026': () => import('./newtonian-explosions').then(m => m.newtonianExplosions),
  'An-explicit-noncoordinate-polynomial-with-affine-three-space-zero-fibre-September-24-2026': () => import('./noncoordinate').then(m => m.noncoordinate),
  'Paths-trees-and-grids-separate-Valiants-hierarchy-November-24-2026': () => import('./paths-trees-and-grids-separate-valiants-hierarchy').then(m => m.pathsTreesAndGridsSeparateValiantsHierarchy),
  'The-irrationality-exponent-of-pi-is-2-September-24-2026': () => import('./pi-irrationality').then(m => m.piIrrationality),
  'The-extended-Riemann-hypothesis-for-Dedekind-zeta-functions-December-11-2026': () => import('./riemann-hypothesis').then(m => m.riemannHypothesis),
  'Schanuels-conjecture-December-11-2026': () => import('./schanuel').then(m => m.schanuel),
  'Strongly-polynomial-linear-programming-November-24-2026': () => import('./strongly-polynomial-linear-programming').then(m => m.stronglyPolynomialLinearProgramming),
  'Superpolynomial-graph-diameter-of-simple-polytopes-November-24-2026': () => import('./superpolynomial-graph-diameter-of-simple-polytopes').then(m => m.superpolynomialGraphDiameter),
  'Thompsons-group-F-is-nonamenable-September-23-2026': () => import('./thompsons-group-f').then(m => m.thompsonsGroupF),
  'The-Unique-Games-Theorem-September-23-2026': () => import('./unique-games').then(m => m.uniqueGames),
  'A-power-saving-for-planar-unit-distances-September-23-2026': () => import('./unit-distance').then(m => m.unitDistance),
  'A-Torsion-Free-Group-Algebra-with-Zero-Divisors-September-23-2026': () => import('./zero-divisors').then(m => m.zeroDivisors)
}

export const hasStrategy = (manuscriptId: string | null | undefined) => !!manuscriptId && Object.hasOwn(STRATEGIES, manuscriptId)

export async function loadStrategy(manuscriptId: string | null | undefined): Promise<Strategy | null> {
  return hasStrategy(manuscriptId) ? STRATEGIES[manuscriptId!]!() : null
}
