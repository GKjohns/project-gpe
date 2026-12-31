// Display helpers shared by the node page, cards, chips and chat.
import type { PaperResponse } from '#shared/api'
import type { Classification, NodeKind, PaperRef } from '#shared/types'

export const KIND_ICON: Record<NodeKind, string> = {
  theorem: 'i-lucide-star',
  corollary: 'i-lucide-star',
  lemma: 'i-lucide-circle',
  proposition: 'i-lucide-circle',
  definition: 'i-lucide-type',
  claim: 'i-lucide-plus',
  remark: 'i-lucide-message-square'
}

export const KIND_SHORT: Record<NodeKind, string> = {
  theorem: 'thm',
  corollary: 'cor',
  lemma: 'lem',
  proposition: 'prop',
  definition: 'def',
  claim: 'claim',
  remark: 'rem'
}

type BadgeColor = 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'error' | 'neutral'

export const CLASS_COLOR: Record<Classification, BadgeColor> = {
  novel: 'primary',
  standard: 'success',
  routine: 'neutral',
  unknown: 'warning'
}

export function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

/** Section titles are LaTeX ('Reducing $\\#k$-SAT …'); the tree and breadcrumbs show plain text. */
export function plainTitle(title: string) {
  return title.replace(/\$([^$]*)\$/g, '$1').replace(/\\([#%&_$])/g, '$1').replace(/\\[a-zA-Z]+\s*/g, '').replace(/[{}]/g, '').trim()
}

/** "§2 Reduction" when the section id is a number or appendix letter, else just the title. */
export function sectionLabel(id: string, rawTitle?: string) {
  const title = rawTitle && plainTitle(rawTitle)
  const numbered = /^[0-9A-Z][0-9.]*$/.test(id)
  if (!title) {
    return numbered ? `§${id}` : id
  }
  return numbered ? `§${id} ${title}` : title
}

/** Where a node lives in the original source: GitHub file at the line, arXiv abstract, or nowhere (uploads). */
export function sourceUrl(paper: PaperResponse['paper'] | null | undefined, ref: PaperRef) {
  if (!paper) {
    return undefined
  }
  if (paper.sourceKind === 'github') {
    const m = paper.sourceRef.match(/^https:\/\/github\.com\/([^/]+)\/([^/]+)\/tree\/([^/]+)\/?(.*)$/)
    if (m) {
      const dir = m[4] ? `${m[4].replace(/\/$/, '')}/` : ''
      return `https://github.com/${m[1]}/${m[2]}/blob/${m[3]}/${dir}${ref.file}#L${ref.line}`
    }
  }
  if (paper.sourceKind === 'arxiv') {
    return `https://arxiv.org/abs/${paper.sourceRef}`
  }
  return undefined
}
