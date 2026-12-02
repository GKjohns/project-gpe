// Pure rules of the nightly flow: which scored manuscripts are digested tonight, and the slug a new paper gets.
import { RESERVED_SLUGS } from '#shared/schemas'

export interface Scored { dir: string, familyNumber: number, score: number, flagship: boolean, hasLean: boolean, publishedOn: string | null }
export type Decision = 'started' | 'deferred' | 'dropped'

/** The queue's order: score first; ties go to a flagship family, then a formalized result, then the newer manuscript, then the dir. */
export function byRank(a: Scored, b: Scored): number {
  return b.score - a.score
    || Number(b.flagship) - Number(a.flagship)
    || Number(b.hasLean) - Number(a.hasLean)
    || (b.publishedOn ?? '').localeCompare(a.publishedOn ?? '')
    || a.dir.localeCompare(b.dir)
}

/**
 * Every scored pending entry, in rank order, with tonight's decision. Below `minScore` → dropped. Of the rest, the top
 * `maxPapers` start, at most one per family per night; the others are deferred (they stay pending, score kept).
 */
export function selectCandidates<T extends Scored>(scored: T[], opts: { minScore: number, maxPapers: number }): (T & { decision: Decision })[] {
  const ranked = [...scored].sort(byRank)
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

/** Nightly slugs may be longer than the form's 40 (slugSchema): a title cut at 40 loses its last word too often. */
export const SLUG_MAX = 60
const LEADING_ARTICLE = /^(?:a|an|the|on)-(?=.)/
/** Words a cut slug must not end on (nor on any 1 or 2 letter fragment). */
const STOPWORDS = new Set(['the', 'and', 'for', 'with', 'from', 'that', 'this', 'are', 'its', 'not', 'over', 'into', 'via', 'under', 'between', 'their', 'all', 'any', 'has', 'have', 'which', 'whose', 'but', 'nor'])

/** Lowercase ASCII words joined by dashes: accents folded, TeX commands and punctuation dropped. */
function dashed(text: string): string {
  return text
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/\\[a-zA-Z]+/g, ' ')
    // A possessive or contraction stays one word: "Valiant's" → "valiants", not "valiant-s".
    .replace(/['\u2018\u2019\u02BC`]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/**
 * At most `max` characters, cut between words: the word the limit falls in goes entirely, and then so does any
 * trailing stopword or 1 to 2 letter fragment ("…-separate-valiants-hi" and "…-bounds-for" never happen). A slug
 * that fits is left alone, and a single word longer than `max` is simply cut.
 */
function clip(slug: string, max: number): string {
  if (slug.length <= max) {
    return slug
  }
  const cut = slug.slice(0, max + 1).lastIndexOf('-')
  if (cut <= 0) {
    return slug.slice(0, max)
  }
  const words = slug.slice(0, cut).split('-').filter(Boolean)
  while (words.length > 1 && (words.at(-1)!.length <= 2 || STOPWORDS.has(words.at(-1)!))) {
    words.pop()
  }
  return words.join('-')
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
