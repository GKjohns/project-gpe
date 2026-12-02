// Pure rules of the nightly flow: which scored manuscripts are digested tonight, and the slug a new paper gets.
import { RESERVED_SLUGS } from '#shared/schemas'

export interface Scored { dir: string, familyNumber: number, firstSeenAt: string, score: number }
export type Decision = 'started' | 'deferred' | 'dropped'

/**
 * Below `minScore` → dropped. Of the rest, the top `maxPapers` by score start, at most one per family per night; the
 * others are deferred (they stay pending for a later night). Ties go to the manuscript that has waited longest.
 */
export function selectCandidates<T extends Scored>(scored: T[], opts: { minScore: number, maxPapers: number }): (T & { decision: Decision })[] {
  const ranked = [...scored].sort((a, b) => b.score - a.score || a.firstSeenAt.localeCompare(b.firstSeenAt) || a.dir.localeCompare(b.dir))
  const families = new Set<number>()
  let started = 0
  return ranked.map((c) => {
    if (c.score < opts.minScore) {
      return { ...c, decision: 'dropped' as const }
    }
    if (started >= opts.maxPapers || families.has(c.familyNumber)) {
      return { ...c, decision: 'deferred' as const }
    }
    started++
    families.add(c.familyNumber)
    return { ...c, decision: 'started' as const }
  })
}

/** slugSchema's ceiling. */
export const SLUG_MAX = 40
const LEADING_ARTICLE = /^(?:a|an|the|on)-(?=.)/

/** Lowercase ASCII words joined by dashes: accents folded, TeX commands and punctuation dropped. */
function dashed(text: string): string {
  return text
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/\\[a-zA-Z]+/g, ' ')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** Cut at a word boundary where there is one at or after half of `max`, so a slug never ends mid-word needlessly. */
function clip(slug: string, max: number): string {
  if (slug.length <= max) {
    return slug
  }
  const cut = slug.slice(0, max + 1).lastIndexOf('-')
  return (cut >= max / 2 ? slug.slice(0, cut) : slug.slice(0, max)).replace(/-+$/, '')
}

/** A slug from the paper's title ("The Exponential Time Hypothesis is False" → "exponential-time-hypothesis-is-false"); the dir stands in for a title with no usable letters. */
export function slugFromTitle(title: string, dir = ''): string {
  const fromTitle = dashed(title).replace(LEADING_ARTICLE, '')
  const base = fromTitle.length >= 2 ? fromTitle : dashed(dir)
  const slug = clip(base, SLUG_MAX)
  return slug.length >= 2 ? slug : 'paper'
}

/** `base`, or `base-2`, `base-3`, … (trimmed to fit) when it is taken or reserved. */
export function uniqueSlug(base: string, taken: Iterable<string>): string {
  const used = new Set([...taken, ...RESERVED_SLUGS])
  if (!used.has(base)) {
    return base
  }
  for (let n = 2; ; n++) {
    const suffix = `-${n}`
    const next = `${clip(base, SLUG_MAX - suffix.length)}${suffix}`
    if (!used.has(next)) {
      return next
    }
  }
}
