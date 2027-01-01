import type { PublicPaperItem } from '#shared/api'

export interface Subject { slug: string, name: string, papers: PublicPaperItem[] }

/** The papers grouped by discipline, A to Z; inside a group they keep the order given. */
export function papersBySubject(papers: PublicPaperItem[]): Subject[] {
  const out = new Map<string, Subject>()
  for (const p of papers) {
    if (!p.family) {
      continue
    }
    const { disciplineSlug: slug, discipline: name } = p.family
    const s = out.get(slug) ?? { slug, name, papers: [] }
    s.papers.push(p)
    out.set(slug, s)
  }
  return [...out.values()].sort((a, b) => a.name.localeCompare(b.name))
}

/** The papers whose title, headline or subject contains every word of the query, in the order given. */
export function matchPapers(papers: PublicPaperItem[], query: string): PublicPaperItem[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  return papers.filter((p) => {
    const text = [p.title, p.headline, p.family?.title, p.family?.discipline].join(' ')
    const hay = `${text} ${plainMath(text)}`.toLowerCase()
    return words.every(w => hay.includes(w))
  })
}
