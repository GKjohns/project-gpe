import { describe, expect, it } from 'vitest'
import { flattenLists, flattenTables, liftMathOutOfStyles, normalizeTexProse } from '../app/utils/texProse'
import type { PaperDigest } from '#shared/types'
import { linkBareLabels } from '../app/utils/refs'
import { renderTex, repairTexEscapes } from '../app/utils/katex'

describe('liftMathOutOfStyles', () => {
  it('moves math out of \\emph so the prose pieces keep their style', () => {
    expect(liftMathOutOfStyles('an \\emph{$(r,\\tau,D)$-design at $t$} consists'))
      .toBe('an $(r,\\tau,D)$\\emph{-design at }$t$ consists')
  })

  it('handles \\(…\\) delimiters and leaves plain \\emph alone', () => {
    expect(liftMathOutOfStyles('the \\emph{true}, unhashed \\textbf{at most \\(t^{9/10}\\) points}'))
      .toBe('the \\emph{true}, unhashed \\textbf{at most }\\(t^{9/10}\\)\\textbf{ points}')
  })

  it('respects nested braces inside the styled group', () => {
    expect(liftMathOutOfStyles('\\emph{$\\mathbb{Q}$-linear {maps}} end')).toBe('$\\mathbb{Q}$\\emph{-linear {maps}} end')
  })
})

describe('flattenLists', () => {
  it('drops list environments and marks each item', () => {
    expect(flattenLists('four conditions:\n\\begin{enumerate}\n\\item \\emph{Small groups.} Partition\n\\item[(b)] Next\n\\end{enumerate}'))
      .toBe('four conditions:\n\n\\item{}\\emph{Small groups.} Partition\n\n\\item{(b)}Next\n')
  })

  it('composes', () => {
    expect(normalizeTexProse('\\begin{itemize}\\item \\emph{$x$ big}\\end{itemize}')).toBe('\n\\item{}$x$\\emph{ big}')
  })
})

describe('repairTexEscapes', () => {
  it('reads control characters back as the commands they came from', () => {
    expect(repairTexEscapes('W_l(\bar x_l)')).toBe('W_l(\\bar x_l)')
    expect(repairTexEscapes('\u0007lpha h+\\beta y=1')).toBe('\\alpha h+\\beta y=1')
    expect(repairTexEscapes('\u0007mathbb{A}^3')).toBe('\\mathbb{A}^3')
    expect(repairTexEscapes('\u0007cong \u0007nabla F')).toBe('\\cong \\nabla F')
    expect(repairTexEscapes('\frac{a}{b} \times \nu \rho')).toBe('\\frac{a}{b} \\times \\nu \\rho')
  })

  it('keeps ordinary line breaks', () => {
    expect(repairTexEscapes('x = y\nand z\n  \\quad w')).toBe('x = y\nand z\n  \\quad w')
  })

  it('renders through KaTeX without an error span', () => {
    expect(renderTex('W_l(\bar x_l)', false)).not.toContain('katex-error')
    expect(renderTex('W_l(\bar x_l)', false)).toContain('ˉ')
  })
})

describe('linkBareLabels', () => {
  const digest = { labels: { 'thm:main': { kind: 'statement' }, 'eq:two': { kind: 'equation' } } } as unknown as PaperDigest

  it('links labels the digest knows and leaves the rest alone', () => {
    expect(linkBareLabels('Theorem thm:main holds by (eq:two).', digest)).toBe('Theorem \\ref{thm:main} holds by \\eqref{eq:two}.')
    expect(linkBareLabels('see \\cref{thm:main,eq:two}, note:this and f:A', digest)).toBe('see \\cref{thm:main,eq:two}, note:this and f:A')
  })
})

describe('flattenTables', () => {
  it('leaves no stray braces after the lists are flattened', () => {
    expect(normalizeTexProse('\\begin{tabular}{ll}\nA & B \\\\\n1 & 2\n\\end{tabular}')).toBe('A · B\n\\item{} 1 · 2\n')
  })

  it('turns a text table into a heading line and one bullet per row', () => {
    const tex = 'shown here.\n\\begin{center}\n\\small\\normalfont\n\\begin{tabular}{@{}ll@{\\hspace{1em}}l@{}}\n\\toprule\nGraph & Class \\\\\n\\midrule\nA path on \\(n\\) vertices &\n\\(\\VP\\)\\\\\n\\bottomrule\n\\end{tabular}\n\\end{center}\nAfter.'
    const out = flattenTables(tex)
    expect(out).toContain('\nGraph · Class\n\\item{} A path on \\(n\\) vertices · \\(\\VP\\)\n')
    expect(out).not.toMatch(/tabular|center|rule|small|hspace/)
    expect(out.startsWith('shown here.')).toBe(true)
    expect(out.endsWith('After.')).toBe(true)
  })
})
