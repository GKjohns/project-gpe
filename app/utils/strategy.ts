import type { Evidence, MoveKind } from '#shared/strategy'

/** What a step does in the argument, in a word; the inspector's overline. */
export const MOVE_WORD: Record<MoveKind, string> = {
  'assumption': 'Temporary assumption',
  'construction': 'Construction',
  'case-split': 'Case split',
  'exclusion': 'Exclusion',
  'conclusion': 'Conclusion',
  'claim': 'Claim'
}

const LONG: Record<string, string> = { Prop: 'Proposition', Cor: 'Corollary', Eq: 'Equation' }
/** "Prop. 7.6" → "Proposition 7.6", where there is room for it. */
export const longRef = (ref: string) => ref.replace(/^(Prop|Cor|Eq)\./, (_, k: string) => LONG[k]!)

/** A passage in the manuscript's own TeX: `sections/07-algebra.tex#L680-L697` under the paper's GitHub directory. */
export function passageUrl(sourceRefOfPaper: string | undefined, e: Evidence) {
  const m = sourceRefOfPaper?.match(/^https:\/\/github\.com\/([^/]+)\/([^/]+)\/tree\/(.+?)\/?$/)
  return m && e.sourceRef ? `https://github.com/${m[1]}/${m[2]}/blob/${m[3]}/${e.sourceRef}` : undefined
}
