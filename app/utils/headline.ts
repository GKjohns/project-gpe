import { renderTex, repairTexEscapes } from './katex'

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/**
 * One-line text with inline `$…$` math, as HTML: the prose is escaped, the math goes through KaTeX with the
 * paper's macros. For graph cards (inline, inside a button), where MathText's block wrapper doesn't fit.
 */
export function inlineMathHtml(text: string, macros?: Record<string, string>): string {
  const out: string[] = []
  let last = 0
  for (const m of text.matchAll(/\$((?:\\\$|[^$])+?)\$/g)) {
    out.push(escapeHtml(text.slice(last, m.index)))
    out.push(renderTex(m[1]!, false, macros))
    last = m.index + m[0].length
  }
  out.push(escapeHtml(text.slice(last)))
  return out.join('')
}

// Operators get a space on both sides; letters and brackets (GLYPH) don't.
const SYMBOL: Record<string, string> = {
  le: '≤', leq: '≤', ge: '≥', geq: '≥', lt: '<', gt: '>', ne: '≠', neq: '≠', to: '→', rightarrow: '→', leftarrow: '←',
  mapsto: '↦', implies: '⇒', iff: '⇔', in: '∈', notin: '∉', times: '×', cdot: '·', otimes: '⊗', oplus: '⊕', circ: '∘',
  approx: '≈', sim: '~', cong: '≅', equiv: '≡', asymp: '≍', lesssim: '≲', ll: '≪', gg: '≫', pm: '±', mid: '|', perp: '⊥',
  subset: '⊂', subseteq: '⊆', subsetneq: '⊊', cup: '∪', cap: '∩', setminus: '∖'
}
const GLYPH: Record<string, string> = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ',
  vartheta: 'ϑ', kappa: 'κ', lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', phi: 'φ',
  varphi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω', Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π',
  Sigma: 'Σ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω', ell: 'ℓ', infty: '∞', partial: '∂', sum: '∑', prod: '∏', int: '∫',
  dots: '…', ldots: '…', cdots: '…', lfloor: '⌊', rfloor: '⌋', lceil: '⌈', rceil: '⌉', langle: '⟨', rangle: '⟩'
}
const BB: Record<string, string> = { A: '𝔸', E: '𝔼', R: 'ℝ', N: 'ℕ', Z: 'ℤ', Q: 'ℚ', C: 'ℂ', F: '𝔽', P: 'ℙ' }

// `\frac{a}{b}` (with braces up to two deep inside) and the `\frac12` shorthand. A denominator like 2r keeps parentheses.
const GROUP = String.raw`\s*(?:\{((?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*)\}|([\da-zA-Z]))`
const FRAC = new RegExp(String.raw`\\[dt]?frac${GROUP}${GROUP}`, 'g')
const fracPart = (s: string, bare: RegExp) => bare.test(s.trim()) ? s.trim() : `(${s})`

/**
 * Text with inline `$…$` math as plain Unicode, for places nothing renders TeX (link previews, <title>):
 * `$2^{O(\sqrt{\log n})}$` → `2^(O(√(log n)))`. Approximate by design; unknown commands keep their name.
 */
export function plainMath(text: string): string {
  return repairTexEscapes(text).replace(/\\\((.+?)\\\)/g, '$$$1$$').replace(/\$((?:\\\$|[^$])+?)\$/g, (_, tex: string) => {
    // Literal braces sit out the grouping below as private-use characters.
    let s = tex.replace(/\\\{/g, '\uE000').replace(/\\\}/g, '\uE001')
    for (let i = 0; i < 4 && s.includes('frac'); i++) {
      s = s.replace(FRAC, (m, a?: string, a1?: string, b?: string, b1?: string) => `${fracPart(a ?? a1!, /^(?:\w+|\\[a-zA-Z]+)$/)}/${fracPart(b ?? b1!, /^(?:\d+|\w|\\[a-zA-Z]+)$/)}`)
    }
    s = s
      .replace(/\\(?:mathbb|mathbf)\s*(?:\{([A-Z])\}|([A-Z]))/g, (m, braced?: string, bare?: string) => BB[braced ?? bare!] ?? braced ?? bare!)
      .replace(/\\(?:left|right|[bB]igg?[lrm]?|q?quad)(?![a-zA-Z])|\\[,;:!]/g, '')
      .replace(/\\(?:math(?:rm|cal|sf|bf|bb|frak|scr|it)|rm|boldsymbol|bm|operatorname\*?|text|vec|tilde|hat|bar|widehat|widetilde|overline)(?![a-zA-Z])/g, '')
      .replace(/\\sqrt\b/g, '√')
      .replace(/\\([a-zA-Z]+)\s*/g, (m, cmd: string) => GLYPH[cmd] ?? ` ${SYMBOL[cmd] ?? cmd} `)
    // Innermost groups first: a multi-character script or root keeps parentheses, any other group just loses braces.
    for (let i = 0; i < 8 && s.includes('{'); i++) {
      s = s.replace(/([\^_√]?)(\s*)\{([^{}]*)\}/g, (m, op: string, space: string, body: string) => {
        const b = body.trim()
        return op ? `${op}${b.length > 1 ? `(${b})` : b}` : space + b
      })
    }
    return s.replace(/\uE000\s*/g, '{').replace(/\s*\uE001/g, '}').replace(/\s+/g, ' ').replace(/ ([)/^_,])/g, '$1').replace(/([(/^_√⌈⌊]|\S[<>=-]) /g, '$1').replace(/(\w|[α-ωΑ-Ω]) \(/g, '$1(').trim()
  })
}

/**
 * Plain text for a meta description (search engines show about 160 characters). Longer text is cut at the last space
 * outside parentheses, so a formula is never split mid-expression.
 */
export function metaDescription(text: string, max = 160): string {
  const s = plainMath(text).replace(/\\([#$%&_{}])/g, '$1').replace(/\s+/g, ' ').trim()
  if (s.length <= max) {
    return s
  }
  let cut = 0
  let depth = 0
  for (let i = 0; i < max - 1; i++) {
    const c = s[i]
    depth += c === '(' ? 1 : c === ')' ? -1 : 0
    if (c === ' ' && depth <= 0) {
      cut = i
    }
  }
  return `${s.slice(0, cut || max - 1).replace(/[\s,;:.]+$/, '')}…`
}
