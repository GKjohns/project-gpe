// The strategy of "The irrationality exponent of pi is 2". Model-written and checked against the TeX, mainly the closing
// proof of Theorem 1.1 (sections/conclusion.tex, L55–156) and the determinant comparison (sections/determinant.tex,
// L353–432). Statement text is never repeated here: it comes from the digest through `nodeId`.
// Prose is editorial; every entry points at what it rests on. Bump `version` when ids change.
import type { Evidence, Strategy } from '../strategy'

const tex = String.raw
const node = (nodeId: string, locator: string): Evidence => ({ basis: 'paper', nodeId, locator })
const passage = (locator: string, sourceRef: string, page?: number): Evidence => ({ basis: 'paper', locator, sourceRef, ...(page ? { page } : {}) })
const reading = (locator: string): Evidence => ({ basis: 'interpretation', locator })

const T11 = node('thm-main', 'Theorem 1.1')
const T21 = node('geom-interpolation', 'Theorem 2.1')
const L22 = node('geom-multiplicity', 'Lemma 2.2')
const P23 = node('geom-curve-inequality', 'Proposition 2.3')
const L31 = node('det-arithmetic', 'Lemma 3.1')
const L32 = node('det-translation', 'Lemma 3.2')
const L33 = node('det-collision', 'Lemma 3.3')
const P34 = node('det-comparison', 'Proposition 3.4')
const L41 = node('par-constants', 'Lemma 4.1')
const ASSUME = passage('Equation (4.3), proof of Theorem 1.1', 'sections/conclusion.tex#L55-L64', 18)
const DIMENSION = passage('Equations (4.4)–(4.8), proof of Theorem 1.1', 'sections/conclusion.tex#L66-L96', 18)
const SCALES = passage('Equation (4.9), proof of Theorem 1.1', 'sections/conclusion.tex#L98-L116', 18)
const MARGINS = passage('Error sum, proof of Theorem 1.1', 'sections/conclusion.tex#L118-L135', 18)
const SETUP = passage('Equations (3.1)–(3.2), opening of §3', 'sections/determinant.tex#L10-L41')
const MATRIX = passage('Equations (3.3)–(3.5), §3.1', 'sections/determinant.tex#L43-L81')
const EXPANSION = passage('Proof of Proposition 3.4, expansion', 'sections/determinant.tex#L384-L392')
const LIGHT = node('claim-det-comparison-2', 'Proof of Proposition 3.4, first alternative')
const HEAVY = node('claim-det-comparison-3', 'Proof of Proposition 3.4, second alternative')
const COMPARE = node('claim-det-comparison-4', 'Proof of Proposition 3.4, equation (3.20)')
const SEPARATION = passage('Equation (2.9), §2.2', 'sections/interpolation.tex#L195-L214')

export const piIrrationality: Strategy = {
  manuscriptId: 'The-irrationality-exponent-of-pi-is-2-September-24-2026',
  version: '1',
  question: tex`How can we show that no fraction $p/q$ with a large denominator comes much closer to $\pi$ than $1/q^2$?`,
  target: tex`For every real $\nu>2$ there is an integer $Q(\nu)$ with $|\pi-p/q|\ge q^{-\nu}$ for all integers $p$ and all $q\ge Q(\nu)$. So the irrationality exponent of $\pi$ is $2$.`,
  targetRef: 'Theorem 1.1',
  form: 'Contradiction, by two bounds on one determinant',
  summary: tex`The paper argues that very good approximations to $\pi$ would build a nonzero determinant. Arithmetic bounds its size from below. Its expansion gives an upper bound that is smaller still.`,
  reading: 'The left entry is a temporary assumption, the other entry is a theorem that holds without it. They meet in one determinant. Each term in its expansion falls into one of two cases. Both cases have to come out below the lower bound for the same determinant.',

  moves: [
    {
      id: 'suppose',
      kind: 'assumption',
      title: tex`Suppose $\pi$ is approximated too well.`,
      ref: '(4.3)',
      context: tex`A temporary assumption: for one fixed $\nu>2$ there are arbitrarily large $q$ and integers $p$ with $|\pi-p/q|\le q^{-\nu}$.`,
      obstacle: tex`One good fraction is no contradiction, and several of them do not obviously interact.`,
      idea: tex`Keep $\nu$ fixed and use the unlimited supply of denominators. Several fractions $p_i/q_i$ can then be chosen one after another, each as large as the earlier ones require.`,
      outcome: tex`For any finite list of size requirements, fractions $p_1/q_1,\dots,p_m/q_m$ that meet them, all with error at most $q_i^{-\nu}$.`,
      remaining: 'A way to use many approximations at once.',
      evidence: [ASSUME, SCALES]
    },
    {
      id: 'choose',
      kind: 'construction',
      title: 'Fix the parameters in a safe order.',
      ref: 'Lemma 4.1, §4',
      statementNodeId: 'par-constants',
      obstacle: tex`Several errors must become small while one saving becomes large. The size required of each $q_i$ must also not depend on where the interpolation centers built from the fractions will lie.`,
      idea: tex`First choose numbers $\theta<A<B<1<C$ from $\nu$, with $\nu(A-\theta)>1-\theta$, $BC<1$ and $B<C\theta<1$. Then choose the dimension $m$, with $K=\lfloor C^m\rfloor$ centers and weights $w_0=B^{-m}$, $v_0=2K\theta^mw_0$. Then choose the fractions one by one.`,
      outcome: tex`A fixed $m$, fixed fractions with weights $w_i=\lceil\log q_i\rceil$, and centers $c_{ji}=2\mathrm i\,j\,p_i/q_i$, which approximate $2\pi\mathrm i\,j$. Only a degree $H$ is left free.`,
      remaining: 'These data still have to produce a determinant that is not zero.',
      evidence: [L41, DIMENSION, SCALES]
    },
    {
      id: 'interpolate',
      kind: 'claim',
      title: 'Prescribe Taylor data.',
      ref: 'Theorem 2.1',
      statementNodeId: 'geom-interpolation',
      obstacle: tex`At each of $K$ centers, a polynomial in $Y,X_1,\dots,X_m$ is expanded along the curve $Y=1+t$, $X_i=c_{ji}+\log(1+t)$ and transversally to it. There are more polynomial coefficients than Taylor conditions, but counting alone does not make the conditions independent.`,
      idea: tex`Give the variables weights of widely separated sizes. An algebraic curve could obstruct independence only by touching the centers too much for its degree, and separated weights rule that out.`,
      outcome: tex`For large, suitably divisible $H$, every packet of Taylor coefficients below the weighted cutoff $H$ comes from a polynomial of weighted degree at most $H$. The lower bounds on the weights do not depend on where the centers are.`,
      evidence: [T21, P23, passage('Opening of §2', 'sections/interpolation.tex#L4-L8')],
      detail: {
        moves: [
          {
            id: 'int-excess',
            kind: 'claim',
            title: 'Assume too much contact',
            ref: 'Proof of 2.3',
            statementNodeId: 'claim-geom-curve-inequality-1',
            obstacle: tex`Let $\deg_WC$ be the weighted degree of a curve $C$, and $h_P$ its weighted contact at a branch $P$ through a center. The goal is $\deg_WC\ge(1+\sigma)\sum h_P$ for a small fixed $\sigma>0$.`,
            idea: tex`Suppose it fails for $C$. By counting, some nonzero polynomial of degree at most $N$ vanishes to order at least $(1+3\sigma)N$ at all centers. Its derivatives of cost at most $\sigma N$ still have more zeros on $C$ than poles.`,
            outcome: tex`All those derivatives vanish identically on $C$.`,
            evidence: [node('claim-geom-curve-inequality-1', 'Proof of Proposition 2.3, auxiliary polynomial'), node('claim-geom-curve-inequality-2', 'Proof of Proposition 2.3, equation (2.14)')]
          },
          {
            id: 'int-trap',
            kind: 'claim',
            title: 'Compare the two bases',
            ref: 'Lemma 2.2',
            statementNodeId: 'geom-multiplicity',
            obstacle: tex`Vanishing on $C$ is a statement about one curve that can be anywhere. It has to meet the weights.`,
            idea: tex`Take $m+3$ levels of derivatives. Nested components containing $C$ must repeat, which gives a variety $Z$ on which vanishing persists. A local multiplicity count then compares directions normal to $Z$ in two ways.`,
            outcome: tex`$\prod_{a\in A}w_a\le C_*\prod_{b\in B}v_b$ for every set $A$ of coordinate directions and every set $B$ of derivative directions that are bases normal to $Z$.`,
            evidence: [L22, node('claim-geom-curve-inequality-3', 'Proof of Proposition 2.3, equation (2.15)')]
          },
          {
            id: 'int-residue',
            kind: 'exclusion',
            title: tex`Residues freeze $Y$`,
            ref: '(2.16)',
            statementNodeId: 'claim-geom-curve-inequality-4',
            obstacle: tex`The weights are chosen so that the last inequality fails whenever the largest positive index where $A$ and $B$ differ lies in $A$. That restricts $Z$ but does not yet exclude it.`,
            idea: tex`If some $X_i$ direction is not tangent to $Z$, take the largest such $i$. The restriction forces $dX_i=dY/Y$ on $Z$. A nonconstant $Y$ would give $dY/Y$ a nonzero residue, and $dX_i$ has none. If every $X_i$ direction is tangent, $Y$ is constant at once.`,
            outcome: tex`$Y$ is constant on $Z$, so $Y=1$ on $C$.`,
            evidence: [node('claim-geom-curve-inequality-4', 'Proof of Proposition 2.3, equation (2.16)'), SEPARATION]
          },
          {
            id: 'int-center',
            kind: 'exclusion',
            title: 'Only one center is left',
            ref: 'Prop. 2.3',
            statementNodeId: 'geom-curve-inequality',
            obstacle: tex`A curve inside $Y=1$ might still pass through several centers.`,
            idea: tex`Repeat the argument with a new polynomial in $X_1,\dots,X_m$. Now some $X_i$ is constant on the component containing $C$. Centers have distinct $X_i$, so $C$ meets at most one. For one center, a single function $X_l-c_{jl}$ gives $\deg_WC\ge\theta^{-1}\sum h_P$.`,
            outcome: tex`Since $\theta^{-1}>1+\sigma$, the assumption fails. The curve inequality holds for every curve.`,
            evidence: [P23, node('claim-geom-curve-inequality-6', 'Proof of Proposition 2.3, unique normal basis'), node('claim-geom-curve-inequality-7', 'Proof of Proposition 2.3, final paragraph')]
          },
          {
            id: 'int-ample',
            kind: 'claim',
            title: 'Positivity gives all packets',
            ref: '§2.3',
            statementNodeId: 'claim-geom-interpolation-6',
            obstacle: 'An inequality about curves is still far from solving for Taylor coefficients.',
            idea: tex`Blow up the centers with the matching weighted ideals. The curve inequality says a certain divisor class is nonnegative on every curve, with margin $\sigma$. Adding a little of an ample class makes the class needed here ample, and then an obstruction group vanishes. The paper cites standard algebraic geometry for these last two facts.`,
            outcome: 'Polynomials of large degree realize every coefficient packet, which is Theorem 2.1.',
            evidence: [node('claim-geom-interpolation-4', 'Proof of Theorem 2.1, equation (2.19)'), node('claim-geom-interpolation-5', 'Proof of Theorem 2.1, equation (2.20)'), node('claim-geom-interpolation-6', 'Proof of Theorem 2.1, equations (2.21)–(2.23)')]
          }
        ],
        transitions: [
          {
            id: 'int-t1',
            from: ['int-excess'],
            to: 'int-trap',
            kind: 'constructs',
            label: 'vanishing persists',
            question: 'Why must a component repeat?',
            explanation: tex`Split the derivative costs up to $\sigma N$ into $m+3$ levels. Each level has a component containing $C$, with dimension between $1$ and $m$. That is at most $m$ different dimensions for $m+3$ nested components, so two neighbors coincide. On that one, further cheap derivatives vanish too, which is the hypothesis of Lemma 2.2.`,
            evidence: [passage('Proof of Proposition 2.3, persistent component', 'sections/interpolation.tex#L299-L326', 8), L22]
          },
          {
            id: 'int-t2',
            from: ['int-trap'],
            to: 'int-residue',
            kind: 'applies',
            label: 'against separation',
            question: 'Where are the separated weights used?',
            explanation: tex`Each $w_i$ was chosen so large, relative to earlier weights only, that $\prod_Aw_a>C_*\prod_Bv_b$ whenever the largest positive index that differs lies in $A$. The inequality from Lemma 2.2 says the reverse. So for the largest normal index $i$, no derivative basis can omit $D_i$. The remaining derivative directions span $\ker(dX_i-dY/Y)$, which must then contain the tangent space of $Z$.`,
            evidence: [SEPARATION, passage('Proof of Proposition 2.3, equation (2.16)', 'sections/interpolation.tex#L328-L367', 8)]
          },
          {
            id: 'int-t3',
            from: ['int-excess', 'int-trap', 'int-residue'],
            to: 'int-center',
            kind: 'reduces',
            label: tex`work inside $Y=1$`,
            question: tex`What is gained by $Y=1$?`,
            explanation: tex`On $Y=1$ the logarithm is zero, so coordinates and derivatives use the same directions $X_1,\dots,X_m$. The assumed excess gives a new polynomial whose cheap derivatives vanish on $C$, and Lemma 2.2 applies again. Separation then allows only one normal basis. That makes some $X_i$ constant, and the hypothesis that the centers have pairwise distinct coordinates leaves at most one center.`,
            evidence: [passage('Proof of Proposition 2.3, the fibre Y = 1', 'sections/interpolation.tex#L369-L413', 9)]
          },
          {
            id: 'int-t4',
            from: ['int-center'],
            to: 'int-ample',
            kind: 'transforms',
            label: 'degree against contact',
            question: 'How does the inequality become positivity?',
            explanation: tex`On the blowup, let $A$ be the pullback of the hyperplane class and $E$ the exceptional divisor. For a curve through the affine chart, $A$ has degree $R\deg_WC$ and $E$ has degree $R\sum h_P$, with one scaling factor $R$. So the curve inequality says that $A-(1+\sigma)E$ is nef. Since $\sigma>0$, $A-E$ is a positive combination of this class and an ample one, hence ample.`,
            evidence: [passage('Equations (2.17)–(2.20), §2.3', 'sections/interpolation.tex#L445-L534'), P23]
          }
        ]
      }
    },
    {
      id: 'minor',
      kind: 'construction',
      title: 'Bound a nonzero determinant below.',
      ref: 'Lemma 3.1',
      statementNodeId: 'det-arithmetic',
      obstacle: 'A determinant can be nonzero and still as small as one likes, unless its entries have controlled denominators.',
      idea: tex`Rows are the Taylor conditions, columns are monomials of weighted degree at most $H$. Interpolation makes the rows independent, so some $M\times M$ minor $\Delta_H$ using every row is nonzero. Its entries lie in $\mathbb Q(\mathrm i)$. Clear denominators: a nonzero Gaussian integer has size at least $1$.`,
      outcome: tex`$\log|\Delta_H|\ge-MH\,(1-\bar b+E_{\mathrm{ar}})$. Here $\bar b\in[0,\theta]$ is the average weight of the transverse part of a row, divided by $H$, and $E_{\mathrm{ar}}$ is a small error.`,
      remaining: tex`An upper bound that beats $1-\bar b$.`,
      evidence: [L31, MATRIX]
    },
    {
      id: 'cases',
      kind: 'case-split',
      title: 'Are many indices light?',
      ref: 'Lemma 3.2, §3.4',
      statementNodeId: 'det-translation',
      context: tex`Expand each row around the exact values $2\pi\mathrm i\,j$. A row becomes a sum of terms, each with a transverse multi-index $a$ of weight $wa=\sum w_ia_i$. Expanding the determinant means picking one term per row. Call an index light if $wa\le AH$. Either at least a fraction $\eta$ of the $M$ rows have light indices, or fewer do.`,
      obstacle: tex`The entries of $\Delta_H$ contain $p_i/q_i$, not $\pi$, so their closeness to $\pi$ is not visible.`,
      idea: tex`Since $e^{2\pi\mathrm i\,j}=1$, moving to the exact values turns the rows into Taylor tests of entire functions $f_{a,P}$ that depend only on $a$ and the column $P$. The price is powers of the errors $p_i/q_i-\pi$, and small terms from cutting off the logarithms.`,
      outcome: 'Each term of the expansion belongs to one of two cases, with a different reason to be small.',
      remaining: 'Every term has to be small, so both cases need a bound.',
      evidence: [L32, EXPANSION, passage('Opening of §3.4', 'sections/determinant.tex#L345-L351')]
    },
    {
      id: 'light',
      kind: 'claim',
      title: 'Crowded rows collide.',
      ref: 'Lemma 3.3',
      statementNodeId: 'det-collision',
      obstacle: tex`If $a$ is small, few approximation errors were spent on the row, so the closeness of $p_i/q_i$ to $\pi$ gives little.`,
      idea: tex`There are far fewer light indices than rows, so many rows share the same $a$, hence the same functions. Repeated Taylor degrees among them cancel, and distinct degrees have to be large.`,
      outcome: tex`Such a term is at most $\exp(-cL_HMH)$ up to small errors, with $c=(\log2)/4$ and $L_H\to L=\eta^2(B/A)^m/(2(m+1))$. This $L$ is as large as one likes when $m$ is large.`,
      remaining: 'Terms with few light indices.',
      evidence: [L33, LIGHT, DIMENSION],
      detail: {
        moves: [
          {
            id: 'light-share',
            kind: 'claim',
            title: 'Count the light indices',
            ref: 'Proof of 3.4',
            statementNodeId: 'claim-det-comparison-1',
            obstacle: tex`The number $M$ of rows and the number $D_A(H)$ of light indices both grow with $H$.`,
            idea: tex`Rows fill a simplex of dimension $m+1$, light indices one of dimension $m$. So $M$ exceeds $D_A(H)$ by a factor of order $H$.`,
            outcome: tex`$\eta^2M/(H\,D_A(H))$ tends to the constant $L$ as $H\to\infty$.`,
            evidence: [node('claim-det-comparison-1', 'Proof of Proposition 3.4, simplex counts'), passage('Equation (3.5), §3.1', 'sections/determinant.tex#L69-L81')]
          },
          {
            id: 'light-crowd',
            kind: 'claim',
            title: 'Rows must share an index',
            ref: 'Proof of 3.4',
            statementNodeId: 'claim-det-comparison-2',
            obstacle: tex`An average says little about one arbitrary way of picking a term from each row.`,
            idea: tex`Let $n_a$ be the number of rows with index $a$. At least $\eta M$ rows are spread over at most $D_A(H)$ indices. Apply Cauchy–Schwarz.`,
            outcome: tex`$\sum_an_a^2\ge(\eta M)^2/D_A(H)$, for every such term.`,
            evidence: [LIGHT]
          },
          {
            id: 'light-degrees',
            kind: 'claim',
            title: 'Distinct degrees are large',
            ref: 'Lemma 3.3',
            statementNodeId: 'det-collision',
            obstacle: tex`Rows with the same $a$ test the same functions at different centers or orders. They are not equal.`,
            idea: tex`Expand the functions in powers of $z/R$ with $R=100K$. Two rows with the same $a$ and the same degree $d$ carry the same coefficient vector, so that summand is zero. The surviving degrees in a group are distinct and add up to at least $\binom{n_a}2$. Each degree costs a factor $2^{-d}$.`,
            outcome: tex`$|\det T|\le\exp(-c\sum_an_a^2+\text{small errors})$, where $T$ is the matrix of chosen rows without their scalar factors.`,
            evidence: [L33, passage('Proof of Lemma 3.3', 'sections/determinant.tex#L287-L335')]
          }
        ],
        transitions: [
          {
            id: 'light-t1',
            from: ['light-share'],
            to: 'light-crowd',
            kind: 'bounds',
            label: 'few boxes, many rows',
            question: 'Why does the count force sharing?',
            explanation: tex`At least $\eta M$ rows go into $D_A(H)$ possible indices, and $M$ is larger than $D_A(H)$ by a factor of order $H$. The sum of squares is therefore at least $(\eta M)^2/D_A(H)=MH\,L_H$, where $L_H$ is the ratio from the count. The factor $MH$ is the same scale as the arithmetic lower bound.`,
            evidence: [passage('Proof of Proposition 3.4, first alternative', 'sections/determinant.tex#L394-L401', 16)]
          },
          {
            id: 'light-t2',
            from: ['light-crowd'],
            to: 'light-degrees',
            kind: 'applies',
            label: 'group sizes',
            question: 'Why is the saving quadratic?',
            explanation: tex`In a group of $n_a$ rows the distinct degrees are at least $0,1,\dots,n_a-1$, which sum to $\binom{n_a}2$. Half of the decay $2^{-d}$ is used for this bound and the other half to sum the series. Lemma 3.3 is uniform over all choices of rows, so it applies to every term of the determinant expansion.`,
            evidence: [L33, passage('Proof of Lemma 3.3', 'sections/determinant.tex#L308-L326')]
          }
        ]
      }
    },
    {
      id: 'heavy',
      kind: 'claim',
      title: 'Close fractions pay.',
      ref: 'Lemma 3.2',
      statementNodeId: 'claim-det-comparison-3',
      obstacle: tex`Now there may be no crowding to exploit.`,
      idea: tex`A row starts with transverse index $\beta$ and ends with $a\ge\beta$. Raising the index costs a factor of size about $e^{-\nu w(a-\beta)}$, because each error is at most $q_i^{-\nu}$ and $w_i=\lceil\log q_i\rceil$. Many heavy indices mean a lot of raising.`,
      outcome: tex`Such a term is at most $\exp(-\nu(A(1-\eta)-\bar b)MH)$ up to small errors. This beats the lower bound's $1-\bar b$ by at least $g=\nu(A(1-\eta)-\theta)-(1-\theta)>0$.`,
      remaining: 'Terms with many light indices.',
      evidence: [L32, HEAVY, COMPARE]
    },
    {
      id: 'conclude',
      kind: 'conclusion',
      title: tex`The exponent of $\pi$ is exactly $2$.`,
      statementNodeId: 'thm-main',
      obstacle: tex`The contradiction concerns one fixed $\nu>2$ and arbitrarily large $q$. The theorem also states that $2$ is the exact value.`,
      idea: tex`The assumption fails for each $\nu>2$, which gives a threshold $Q(\nu)$. It allowed zero error and unreduced fractions, so $\pi$ is also irrational. The pigeonhole principle then gives $|\pi-p/q|\le1/q^2$ with unbounded reduced denominators.`,
      outcome: tex`The paper concludes that $|\pi-p/q|\ge q^{-\nu}$ for all $q\ge Q(\nu)$, and that the irrationality exponent equals $2$.`,
      remaining: tex`The argument does not compute $Q(\nu)$, and it does not give a bound of the form $c/q^2$.`,
      evidence: [T11, node('claim-thm-main-5', 'Proof of Theorem 1.1, irrationality'), node('claim-thm-main-6', 'Proof of Theorem 1.1, pigeonhole'), passage('End of the proof of Theorem 1.1', 'sections/conclusion.tex#L137-L156', 19), passage('Discussion after Theorem 1.1, §1', 'main.tex#L73-L78', 1)]
    }
  ],

  transitions: [
    {
      id: 't-supply',
      from: ['suppose'],
      to: 'choose',
      kind: 'constructs',
      label: 'unlimited denominators',
      question: 'What does the assumption make possible?',
      explanation: tex`The fractions must satisfy a finite sequence of lower bounds, each depending on the earlier choices. Because the good denominators are unbounded, any such sequence can be met. If only finitely many good fractions existed, the choice could stop halfway. The value of $\nu$ also enters: $\nu>2$ allows a rational $b$ with $1/2<b<1-1/\nu$, and all of $\theta,A,B,C$ are built from it.`,
      evidence: [SCALES, L41, passage('Proof of Lemma 4.1', 'sections/conclusion.tex#L23-L43', 17)]
    },
    {
      id: 't-interpolate',
      from: ['choose', 'interpolate'],
      to: 'minor',
      kind: 'applies',
      label: 'full row rank',
      question: 'Why does interpolation apply to these centers?',
      explanation: tex`The minor is nonzero because its rows are linearly independent, and that is what Theorem 2.1 asserts. Its hypotheses are two volume inequalities, weights above successive thresholds, and distinct centers.

The thresholds are the delicate part. If they depended on the centers $2\mathrm i\,j\,p_i/q_i$, the choice of $q_i$ would be circular.`,
      matchHeads: ['Supplied by the choice in §4', 'Required by Theorem 2.1'],
      matches: [
        {
          supplied: tex`$K\theta^m\le(C\theta)^m<1$, since $K=\lfloor C^m\rfloor$ and $C\theta<1$`,
          required: tex`$K\theta^m<1$`,
          evidence: [passage('Equation (4.5), proof of Theorem 1.1', 'sections/conclusion.tex#L72-L76', 18), T21]
        },
        {
          supplied: tex`$K\,(w_0/v_0)\,\theta^m=1/2$, by the choice of $v_0$`,
          required: tex`$K\,(w_0/v_0)\,\theta^m<1$`,
          evidence: [passage('Equation (4.5), proof of Theorem 1.1', 'sections/conclusion.tex#L72-L76', 18), T21]
        },
        {
          supplied: tex`$w_i=\lceil\log q_i\rceil$, with each $q_i$ taken as large as needed after $q_1,\dots,q_{i-1}$`,
          required: tex`Each $w_i$ above a threshold that depends only on the fixed data and $w_1,\dots,w_{i-1}$`,
          note: 'The threshold does not mention the centers, so it can be met before the later fractions are known.',
          evidence: [SCALES, SEPARATION, T21]
        },
        {
          supplied: tex`Centers $c_{ji}=jr_i$ with $r_i=2\mathrm i\,p_i/q_i\ne0$, for $0\le j<K$`,
          required: tex`For each $i$, the numbers $c_{0i},\dots,c_{K-1,i}$ are pairwise distinct`,
          note: 'Nothing is asked about relations between different coordinates.',
          evidence: [SCALES, T21]
        },
        {
          supplied: tex`Truncated logarithms $G_i(t)$, needed to have entries in $\mathbb Q(\mathrm i)$`,
          required: tex`The full series $\log(1+t)$`,
          note: tex`The first omitted term has weight above $w_i/\theta$, because $F_0>2/\theta$. The change is then invertible and preserves the weight filtration, so surjectivity carries over.`,
          evidence: [SETUP]
        }
      ],
      conclusion: tex`So for all large, suitably divisible $H$ there is a nonzero minor that uses every row.`,
      evidence: [MATRIX, SETUP, T21]
    },
    {
      id: 't-expand',
      from: ['choose', 'minor'],
      to: 'cases',
      kind: 'transforms',
      label: tex`recenter at $2\pi\mathrm i\,j$`,
      question: 'How is the same determinant bounded above?',
      explanation: tex`The lower bound used that entries are rational. The upper bound uses that they are close to values involving $\pi$. That closeness, $|\pi-p_i/q_i|\le q_i^{-\nu}$, comes with the chosen fractions. Lemma 3.2 rewrites each row exactly, as a sum of at most $Q_H$ rows of Taylor coefficients at $2\pi\mathrm i\,j$. The scalar factors do not depend on the column, so the determinant expands term by term. There are at most $Q_H^M$ terms, and $\log Q_H/H\to0$, so their number costs nothing at the scale $MH$.`,
      evidence: [L32, EXPANSION, passage('Equation (3.13), proof of Lemma 3.2', 'sections/determinant.tex#L196-L222', 14)]
    },
    {
      id: 't-light',
      from: ['cases'],
      to: 'light',
      kind: 'splits',
      label: 'many light',
      question: 'What does a term with many light indices give?',
      condition: tex`At least $\eta M$ rows with $wa\le AH$`,
      context: tex`On this branch, one term of the expansion is fixed, and at least $\eta M$ of its rows have index weight at most $AH$.`,
      explanation: tex`The scalar factors are at most $1$ up to the small error, since $a\ge\beta$, and are discarded. What matters is how few light indices there are compared with rows. That makes many rows test the same functions, which is the situation Lemma 3.3 handles.`,
      evidence: [LIGHT, L33]
    },
    {
      id: 't-heavy',
      from: ['cases'],
      to: 'heavy',
      kind: 'splits',
      label: 'few light',
      question: 'What does a term with few light indices give?',
      condition: tex`Fewer than $\eta M$ rows with $wa\le AH$`,
      context: tex`On this branch, one term of the expansion is fixed, and more than $(1-\eta)M$ of its rows have index weight above $AH$.`,
      explanation: tex`The total index weight is then at least $A(1-\eta)MH$. The rows began with total transverse weight only $\bar b\,MH$, with $\bar b\le\theta$. The difference had to come from approximation errors, and each unit of weight brings a factor $e^{-\nu}$. The collision bound is discarded here.`,
      evidence: [HEAVY, L32]
    },
    {
      id: 't-close',
      from: ['minor', 'light', 'heavy'],
      to: 'conclude',
      kind: 'closes-cases',
      label: 'both undercut the lower bound',
      question: 'Why is this a contradiction?',
      explanation: tex`Every term of the expansion is in one of the two cases, so $\Delta_H$ is at most the larger of the two bounds, up to small errors. Lemma 3.1 bounds $\log|\Delta_H|/(MH)$ from below by $-(1-\bar b)-E_{\mathrm{ar}}$, for the same $\Delta_H$. Proposition 3.4 lists what is needed for both upper bounds to fall below this. If either case were left out, terms of that kind would be uncontrolled and no upper bound on the determinant would follow. The parameter choice is an input here too. It has no arrow of its own, and the table below lists what it supplies.`,
      matchHeads: ['Supplied by the choice in §4', 'Required by Proposition 3.4'],
      matches: [
        {
          supplied: tex`$g=\nu(A(1-\eta)-\theta)-(1-\theta)>0$, by Lemma 4.1`,
          required: tex`$g>0$`,
          note: 'This is the gain in the case with few light indices.',
          evidence: [L41, P34]
        },
        {
          supplied: tex`$E_{\mathrm{ar}}+E_{\mathrm{an}}<\varepsilon_0=\min(g/2,1/2)$`,
          required: tex`$E_{\mathrm{ar}}+E_{\mathrm{an}}<g$`,
          note: tex`$E_{\mathrm{an}}$ collects the errors of the upper bound. The paper splits the sum into three parts, controlled by a large constant $F_0$, by $m$, and by the $w_i$.`,
          evidence: [MARGINS, P34]
        },
        {
          supplied: tex`$cL>2$, by taking $m$ large, since $L=\eta^2(B/A)^m/(2(m+1))\to\infty$`,
          required: tex`$cL>1+E_{\mathrm{ar}}+E_{\mathrm{an}}$`,
          note: 'This is the gain in the case with many light indices.',
          evidence: [DIMENSION, MARGINS, P34]
        }
      ],
      conclusion: tex`With $m$, the weights and the centers fixed, let $H\to\infty$. The upper bound drops below the lower bound, so the assumed fractions cannot exist for this $\nu$.`,
      evidence: [COMPARE, L31, MARGINS]
    }
  ],

  traces: [
    {
      id: 'nu',
      name: tex`The exponent $\nu$`,
      about: tex`Where the assumed quality of approximation enters, and where $\nu>2$ matters.`,
      stops: [
        { moveId: 'suppose', note: tex`Fixed, larger than $2$, with errors at most $q^{-\nu}$ for unbounded $q$.`, evidence: [ASSUME] },
        { moveId: 'choose', note: tex`$\nu>2$ leaves room for $b$ with $1/2<b<1-1/\nu$. The left inequality gives $A^2<\theta$, the right one gives $\nu(A-\theta)>1-\theta$. That $2$ is the exact threshold for this construction is our reading.`, evidence: [passage('Proof of Lemma 4.1 and the paragraph after it', 'sections/conclusion.tex#L23-L53', 17), reading('Why the threshold is 2')] },
        { moveId: 'heavy', note: tex`Each unit of raised index weight brings a factor $e^{-\nu}$.`, evidence: [passage('Equation (3.12), Lemma 3.2', 'sections/determinant.tex#L184-L193', 14)] },
        { moveId: 'conclude', note: tex`The contradiction holds for every fixed $\nu>2$, with a threshold $Q(\nu)$ that is not computed.`, evidence: [T11] }
      ]
    }
  ]
}
