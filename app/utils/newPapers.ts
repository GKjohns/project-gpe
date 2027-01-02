// The landing's newest papers: the lead paper of each series in openai/math's December 31, 2026 update, with the figure
// drawn for it. A tile shows once its paper is finished and public.
export type FigureName = 'cascade' | 'critical-line' | 'escape' | 'focus'

export const NEW_PAPERS_DATE = '2026-12-31'
export const NEW_PAPERS: { slug: string, figure: FigureName, name: string, line: string }[] = [
  { slug: 'navier-stokes-blowup', figure: 'cascade', name: 'Navier–Stokes blowup', line: 'Smooth flows that break down at a single point, even after small changes' },
  { slug: 'grand-riemann-hypothesis', figure: 'critical-line', name: 'Grand Riemann hypothesis', line: 'Every nontrivial zero of every cuspidal L-function on the critical line' },
  { slug: 'cosmic-censorship', figure: 'focus', name: 'Cosmic censorship fails', line: 'Gravitational waves can collapse into a singularity with no black hole around it' },
  { slug: 'newtonian-explosions', figure: 'escape', name: 'Newtonian explosions', line: 'From six bodies up, flying off to infinity in finite time is no fluke' }
]
// Named under the landing's search.
export const HOT_PAPERS = ['grand-riemann-hypothesis', 'navier-stokes-blowup']
