// The strategy of "A power saving for planar unit distances" (openai/math family 167; the pinned-distance manuscript in
// the same family is a different argument). Model-written and checked against the TeX, mainly the closing proof of Theorem 1.1
// (07-algebra.tex, L680–697). Statement text is never repeated here: it comes from the digest through `nodeId`.
// Prose is editorial; every entry points at what it rests on. Bump `version` when ids change.
import type { Evidence, Strategy } from '../strategy'

const tex = String.raw
const node = (nodeId: string, locator: string): Evidence => ({ basis: 'paper', nodeId, locator })
const passage = (locator: string, page: number, sourceRef: string): Evidence => ({ basis: 'paper', locator, page, sourceRef: `sections/${sourceRef}` })
const reading = (locator: string): Evidence => ({ basis: 'interpretation', locator })

const P24 = node('inc-piece', 'Proposition 2.4')
const P44 = node('ht-bounded', 'Proposition 4.4')
const P65 = node('com-rare-positive', 'Proposition 6.5')
const L73 = node('ext-profiles', 'Lemma 7.3')
const L74 = node('ext-band', 'Lemma 7.4')
const L75 = node('ext-circles', 'Lemma 7.5')
const P76 = node('ext-pairs', 'Proposition 7.6')
const P81 = node('alg-obstruction', 'Proposition 8.1')
const T11 = node('thm-main', 'Theorem 1.1')
const CLOSING = passage('Closing proof of Theorem 1.1, end of §8.5', 51, '07-algebra.tex#L680-L697')
const DEF_S = passage('Equation (4.8), §4.2', 18, '03-heights.tex#L129-L157')
const JUMPS = passage('Equation (4.1), §4', 16, '03-heights.tex#L10-L23')
const PAIRS_PROOF = passage('Proof of Proposition 7.6', 41, '06-extraction.tex#L405-L455')
const S_LARGE = passage('Opening of §5', 22, '04-budgets.tex#L3-L14')

export const unitDistance: Strategy = {
  manuscriptId: 'A-power-saving-for-planar-unit-distances-September-23-2026',
  version: '1',
  question: 'How can we rule out planar point sets with almost as many unit-distance pairs as the classical exponent permits?',
  target: tex`For some absolute $C>0$ and $1\le\beta<4/3$, every set of $n$ planar points determines at most $Cn^\beta$ unordered pairs at unit distance.`,
  targetRef: 'Theorem 1.1',
  form: 'Proof by contradiction',
  summary: 'A near-extremal configuration forces an algebraic height scale into one of two regimes, and each regime leads to a contradiction.',
  reading: 'The figure is the order of the argument, not a chain of unconditional implications. It opens with a temporary assumption and splits into two cases. Both have to fail.',

  moves: [
    {
      id: 'suppose',
      kind: 'assumption',
      title: 'Suppose no fixed power saving exists.',
      ref: '§2',
      context: tex`A temporary assumption: for every exponent below $4/3$, no constant works for all $n$. Everything down to the last step is conditional on it.`,
      obstacle: tex`One configuration with many unit distances contradicts nothing. The theorem is about a single exponent and all $n$, so its failure has to be turned into a sequence.`,
      idea: tex`For each $j\ge2$ the exponent $4/3-1/j$ fails, whatever constant is allowed. Taking the constant large forces a counterexample with $n\ge j$ points. Pass to increasing sizes.`,
      outcome: tex`Configurations of $n=t^3$ points, $t\to\infty$, with at least $t^{4-o(1)}$ ordered unit pairs.`,
      remaining: 'A contradiction from this sequence.',
      evidence: [passage('Opening of §2', 4, '01-incidence.tex#L11-L18'), T11]
    },
    {
      id: 'extract',
      kind: 'construction',
      title: 'Extract a structured incidence graph.',
      ref: 'Prop. 2.4',
      statementNodeId: 'inc-piece',
      obstacle: 'A large count does not say where the incidences are. A few high-degree points or a small dense corner could carry them, and real coordinates carry no arithmetic to work with.',
      idea: tex`Use one copy of the set as points and another as centers of unit circles. Move everything to algebraic coordinates without losing a unit pair, cut, trim high degrees, then keep the rectangle that maximizes $w/(uv)^{\gamma}$, where $w$ is the fraction of edges captured by vertex fractions $u,v$. A small subset with too many edges would beat that maximum.`,
      outcome: tex`A graph of unit incidences between algebraic points $P$ and centers $Q$, with controlled degrees and a bound on how many edges any small pair of subsets can hold.`,
      remaining: 'Nothing is contradictory yet. This graph is the common starting point of both cases.',
      evidence: [P24, node('inc-specialization', 'Lemma 2.1')]
    },
    {
      id: 'cases',
      kind: 'case-split',
      title: tex`How does the height scale $S$ behave?`,
      ref: '§4.2',
      context: tex`For an edge $e=(p,q)$ let $d_e=z_p-z_q$ be its jump, $z=x+iy$. At an absolute value $v$ and threshold $s$, ask of each edge whether $-\log|d_e|_v>s$. Let $f(v,s)$ be the fraction of edges giving the minority answer. Then $S=\int f$, over all thresholds and (weighted) absolute values. Along the sequence, either $S$ is bounded on some subsequence or it tends to infinity on one.`,
      obstacle: 'The incidence graph controls how many unit edges there are. It says nothing about how different their directions are arithmetically.',
      idea: 'Measure that difference at every absolute value at once, with one number.',
      outcome: tex`Two regimes. Bounded $S$: after rescaling, a typical jump has bounded height. Large $S$: the jumps vary a great deal.`,
      remaining: 'Both regimes have to fail. Excluding one proves nothing by itself.',
      evidence: [DEF_S, CLOSING]
    },
    {
      id: 'bounded',
      kind: 'exclusion',
      title: 'Exclude bounded variation.',
      ref: 'Prop. 4.4',
      statementNodeId: 'ht-bounded',
      obstacle: tex`A bound on $S$ only bounds heights of ratios of jumps, on average. A contradiction needs actual points in an impossible position.`,
      idea: tex`Bounded heights become bounded, well-separated complex numbers at a random embedding. There, a second point $\widehat p$ is predicted that almost satisfies the unit equations of $p$ at three common centers. Three separated equations leave room for only one point.`,
      outcome: tex`A contradiction, so no subsequence has $S$ bounded.`,
      remaining: tex`Only this case is closed. $S\to\infty$ is still possible.`,
      evidence: [P44, node('ht-transfer', 'Lemma 4.3'), node('pred-acceptance', 'Corollary 3.2')],
      detail: {
        moves: [
          {
            id: 'bounded-normalize',
            kind: 'construction',
            title: 'Make typical heights bounded',
            ref: 'Proof of 4.4, step 1',
            statementNodeId: 'claim-ht-bounded-1',
            obstacle: tex`The bound on $S$ compares two edges with each other. No single coordinate is under control.`,
            idea: tex`By (4.9) some edge value $d_0$ has $\mathbb E\,h(d_e/d_0)\le S_0$. Rescale by it. Labels that agree across most edges agree between most pairs of points (Lemma 2.5), so the edge bound passes to differences of points, and then to points after translating by one $p_0$.`,
            outcome: tex`Normalized coordinates $Z,W$ and jumps $D$ with mean heights below a constant $C_h$, still satisfying $(Z_p-Z_q)(W_p-W_q)=1$ on edges.`,
            evidence: [node('claim-ht-bounded-1', 'Proof of Proposition 4.4, equation (4.10)'), node('ht-transfer', 'Lemma 4.3'), node('inc-matching', 'Lemma 2.5')]
          },
          {
            id: 'bounded-window',
            kind: 'claim',
            title: 'Bound and separate the values',
            ref: 'Proof of 4.4, step 2',
            statementNodeId: 'claim-ht-bounded-2',
            obstacle: 'Height is an average over all absolute values. The coming determinant needs sizes at one place.',
            idea: tex`Pick a complex embedding at random. By (4.5)–(4.6), bounded mean height makes a value larger than $B$, or a nonzero difference smaller than $r$, unlikely.`,
            outcome: tex`Constants $B$ and $r$ that work for every way of predicting $\widehat p$ from a history, because they use only marginal laws.`,
            evidence: [node('claim-ht-bounded-2', 'Proof of Proposition 4.4, choice of B and r'), node('ht-height', 'Lemma 4.2')]
          },
          {
            id: 'bounded-predict',
            kind: 'construction',
            title: 'Predict a second point',
            ref: 'Cor. 3.2',
            statementNodeId: 'claim-ht-bounded-3',
            obstacle: tex`One point $p$ and its neighbors satisfy exact equations, which is no contradiction. A different point must almost satisfy them too.`,
            idea: tex`Round coordinates to a mesh $\tau$, and accept a rounded code at a center $q$ if some true neighbor of $q$ has it. Two neighbors of one center share only $o(\log t)$ information (Lemma 2.7), so a short history of codes predicts acceptance at a fresh embedding.`,
            outcome: tex`A point $\widehat p$ with the same history as $p$, whose code is accepted at a neighbor of $p$ except with probability $o(1)$.`,
            evidence: [node('claim-ht-bounded-3', 'Proof of Proposition 4.4, acceptance tests'), node('pred-acceptance', 'Corollary 3.2'), node('inc-entropy', 'Lemma 2.7')]
          },
          {
            id: 'bounded-outcome',
            kind: 'claim',
            title: 'Find one good outcome',
            ref: 'Proof of 4.4, step 4',
            statementNodeId: 'claim-ht-bounded-4',
            obstacle: tex`The prediction could be $p$ itself, or two of the three centers could coincide. Then nothing is over-determined.`,
            idea: tex`Histories take only $t^{o(1)}$ values while each point has mass $t^{-1+o(1)}$, so $\widehat p=p$ is rare. Degrees tend to infinity, so repeated centers are rare.`,
            outcome: tex`With positive probability: three tests pass, everything is at most $B$, and $\widehat p\ne p$ and the three jumps $D_1,D_2,D_3$ are separated by at least $r$.`,
            evidence: [node('claim-ht-bounded-4', 'Proof of Proposition 4.4, equations (4.13)–(4.14)'), P24]
          },
          {
            id: 'bounded-determinant',
            kind: 'exclusion',
            title: 'Three equations force one point',
            ref: 'Eq. (4.15)',
            statementNodeId: 'claim-ht-bounded-5',
            obstacle: 'The predicted point satisfies the three equations only approximately.',
            idea: tex`Subtracting the exact equations gives $\Delta Z/D_j+\Delta W\,D_j+\Delta Z\,\Delta W=E_j$ with $|E_j|\le8B\tau$. Differencing removes the product term. The remaining $2\times2$ determinant is $\frac{(D_1-D_2)(D_1-D_3)(D_2-D_3)}{D_1D_2D_3}$, at least $r^3/B^3$ in size.`,
            outcome: tex`$|\Delta Z|\le 64B^5\tau/r^3<r/2$, although $|\Delta Z|\ge r$.`,
            evidence: [node('claim-ht-bounded-5', 'Proof of Proposition 4.4, equation (4.15)')]
          }
        ],
        transitions: [
          {
            id: 'bounded-t1',
            from: ['bounded-normalize'],
            to: 'bounded-window',
            kind: 'bounds',
            label: 'means give tails',
            question: 'How does an average control single values?',
            explanation: tex`The normalization bounds means. Markov's inequality over a random embedding turns a bound on $\mathbb E\,h(X)$ into bounds on $\Pr\{|\sigma(X)|>B\}$ and on $\Pr\{X\ne0,\ |\sigma(X)|<r\}$. The second one is what makes the later determinant large.`,
            evidence: [node('ht-height', 'Lemma 4.2, inequalities (4.5)–(4.6)')]
          },
          {
            id: 'bounded-t2',
            from: ['bounded-window'],
            to: 'bounded-predict',
            kind: 'constructs',
            label: 'sets the mesh',
            question: 'Why is the mesh chosen last?',
            explanation: tex`The order of choices matters. $B$ and $r$ come first and hold for every history. Only then is $\tau<r^4/(128B^5)$ chosen, so the code alphabet has a fixed size $M$ and the history can be chosen for it. If $B$ or $r$ depended on the history, this would be circular.`,
            evidence: [passage('Equation (4.12) and the paragraph after it', 20, '03-heights.tex#L281-L305')]
          },
          {
            id: 'bounded-t3',
            from: ['bounded-window', 'bounded-predict'],
            to: 'bounded-outcome',
            kind: 'applies',
            label: 'both hold at once',
            question: 'Why can everything hold in one outcome?',
            explanation: tex`The size and separation bounds fail with small fixed probability. The three acceptance tests fail with probability $o(1)$. Both are about the same sampled $p,\widehat p,q_1,q_2,q_3$ and the same embedding, so a union bound leaves an outcome where all of them hold.`,
            evidence: [node('claim-ht-bounded-4', 'Proof of Proposition 4.4, equation (4.14)')]
          },
          {
            id: 'bounded-t4',
            from: ['bounded-outcome'],
            to: 'bounded-determinant',
            kind: 'excludes',
            label: 'subtract the equations',
            question: 'Where does the contradiction come from?',
            explanation: tex`Passing a test means $\widehat p$ shares a code with a true neighbor of $q_j$, so $|(Z_{\widehat p}-Z_{q_j})(W_{\widehat p}-W_{q_j})-1|\le8B\tau$. The point $p$ satisfies the same equation exactly. The separation of the $D_j$ is what makes the three differences independent.`,
            evidence: [passage('Proof of Proposition 4.4, last paragraph', 21, '03-heights.tex#L330-L363')]
          }
        ]
      }
    },
    {
      id: 'graph',
      kind: 'construction',
      title: 'Construct a graph of pairs.',
      ref: 'Prop. 7.6',
      statementNodeId: 'ext-pairs',
      obstacle: tex`$S\to\infty$ says that jumps vary a lot in total. It does not say that many pairs carry the variation, or that it has any pattern.`,
      idea: tex`Look at two-edge paths $p$–$q$–$r$ and the ratio $\lambda_{pr}$ of their two jumps. At each absolute value, $\log|\lambda_{pr}|$ is nearly (profile of $r$) − (profile of $p$). Around a rectangle these cancel, so large ratios have small alternating products. Keep the paths where the error is small against the height.`,
      outcome: tex`At least $t^{2-o(1)}$ pairs whose ratios each have height at least $J/3$, with $J\to\infty$, while every rectangle product has height at most $\omega_tJ$, $\omega_t\to0$.`,
      remaining: 'So far this is an object, with no contradiction. It still has to be shown impossible.',
      evidence: [P76, L73, L74, L75, P65],
      detail: {
        moves: [
          {
            id: 'graph-mass',
            kind: 'claim',
            title: tex`Exceptions carry part of $S$`,
            ref: 'Prop. 6.5',
            statementNodeId: 'com-rare-positive',
            obstacle: tex`$S$ could come from levels where both edge answers are common, and those have no dominant label to compare against.`,
            idea: tex`Suppose the point exceptions on rare levels were negligible. Then the variation at ordinary two-edge paths would be too, and expansion would make the edge answer nearly constant at almost every level, against $S=\int f$.`,
            outcome: tex`$\liminf \mathbb E_\mu H_p^*/S>0$, where $H_p^*$ is the total length of rare levels at which $p$ is exceptional.`,
            evidence: [P65, node('com-variation', 'Proposition 6.3'), S_LARGE]
          },
          {
            id: 'graph-profiles',
            kind: 'claim',
            title: 'Ratios split in two profiles',
            ref: 'Lemma 7.3',
            statementNodeId: 'ext-profiles',
            obstacle: tex`The ratio $\lambda_{pr}$ depends on the center $q$ as well as on $p$ and $r$.`,
            idea: tex`At a rare level, an edge's answer is the majority one plus a correction from $p$ and one from $q$, unless both ends are exceptional or the edge is inconsistent. Subtracting the edges $pq$ and $rq$ cancels the correction from $q$.`,
            outcome: tex`$n_{pq}-n_{rq}$ is $a_p-a_r$ up to an error $E_1$, and its total size is at least $H_p^*+H_r^*-E_2$. Both errors have mean $o(S)$.`,
            evidence: [L73, node('bud-rare-moments', 'Lemma 5.2')]
          },
          {
            id: 'graph-band',
            kind: 'construction',
            title: 'Keep one band of heights',
            ref: 'Lemma 7.4',
            statementNodeId: 'ext-band',
            obstacle: tex`Errors are small on average, but a few paths might hold most of the height and most of the error.`,
            idea: tex`Discard by weight, not by count: first paths whose error is not small against their height $H_p^*+H_r^*$, then paths with too little or too much height (Lemma 7.2 controls the tail). Only then choose the best dyadic band.`,
            outcome: tex`Paths of probability $t^{-o(1)}$ with height between $J$ and $2J$, $J\to\infty$, and error at most $\delta_t(H_p^*+H_r^*)$ on every one.`,
            evidence: [L74, node('ext-tail', 'Lemma 7.2')]
          },
          {
            id: 'graph-circles',
            kind: 'construction',
            title: 'Delete popular circles',
            ref: 'Lemma 7.5',
            statementNodeId: 'ext-circles',
            obstacle: tex`A pair on a common unit circle holding many points of $P$ would later defeat the algebra of Proposition 8.1.`,
            idea: tex`Few unit circles can hold $t^{9/10}$ points, and two circles meet in at most two points. So a random path rarely has both ends on one.`,
            outcome: 'The band survives with its probability bound, up to a smaller constant, after all such pairs are removed.',
            evidence: [L75, passage('Remark after the proof of Lemma 8.6', 50, '07-algebra.tex#L592-L601')]
          },
          {
            id: 'graph-assemble',
            kind: 'construction',
            title: 'Choose one center per pair',
            ref: 'Proof of 7.6',
            obstacle: 'The estimates are about random paths. The obstruction needs a plain graph on pairs.',
            context: tex`The final assembly inside the proof of Proposition 7.6.`,
            idea: tex`A pair has at most two possible centers, so many paths mean at least $t^{2-o(1)}$ pairs. Fix one surviving center for each. Around a rectangle the profiles cancel: each of $a_p,a_{p'},a_r,a_{r'}$ appears once with each sign.`,
            outcome: tex`Ratio heights at least $J/3$, and rectangle heights at most $4\delta_tJ$, even when the four pairs use four different centers.`,
            evidence: [PAIRS_PROOF, P76]
          }
        ],
        transitions: [
          {
            id: 'graph-t1',
            from: ['graph-mass', 'graph-profiles'],
            to: 'graph-band',
            kind: 'bounds',
            label: 'height beats error',
            question: 'Why are some paths nearly free of error?',
            explanation: tex`Proposition 6.5 makes the average height at least a fixed multiple of $S$. Lemma 7.3 makes the average error $o(S)$. Neither is enough alone: together they leave paths on which the error is a vanishing fraction of the height.`,
            evidence: [passage('Proof of Lemma 7.4', 40, '06-extraction.tex#L277-L309')]
          },
          {
            id: 'graph-t2',
            from: ['graph-band'],
            to: 'graph-circles',
            kind: 'transforms',
            label: 'enough paths survive',
            question: 'Why is deleting popular circles affordable?',
            explanation: tex`The band has probability only about $1/(R_0\log R_0)$, which tends to zero. So "popular-circle paths are rare" is not enough. They must be rarer than the band, and the parameters of Lemma 5.1 are chosen to give that.`,
            evidence: [passage('Proof of Lemma 7.5, last paragraph', 41, '06-extraction.tex#L361-L372'), node('bud-parameters', 'Lemma 5.1')]
          },
          {
            id: 'graph-t3',
            from: ['graph-profiles', 'graph-circles'],
            to: 'graph-assemble',
            kind: 'constructs',
            label: 'profiles cancel',
            question: 'Why do the chosen centers not matter?',
            explanation: tex`The surviving paths come with an error bound that holds on each one, not just on average. That is why it can be added over the four edges of any rectangle, and why one center can be chosen freely per pair. The profile $a_p$ depends on $p$ alone, so it cancels even when the centers differ.`,
            evidence: [passage('Proof of Proposition 7.6, last paragraph', 42, '06-extraction.tex#L439-L454'), L73]
          }
        ]
      }
    },
    {
      id: 'obstruct',
      kind: 'exclusion',
      title: 'Rule out this graph.',
      ref: 'Prop. 8.1',
      statementNodeId: 'alg-obstruction',
      obstacle: tex`Large ratios with small rectangle products are not contradictory by themselves: $\lambda_{pr}=g_p/g_r$ would do it. The geometry has to enter, through $(z_p-z_r)(w_p-w_r)=2-\lambda_{pr}-\lambda_{pr}^{-1}$.`,
      idea: tex`Count height $o(J)$ as constant. These elements form a field $k_0$; rectangle products lie in it and every ratio is transcendental over it. Take a generic $20\times5$ grid in the graph and differentiate over $k_0$. The distance identity gives linear equations whose coefficients involve the square roots $R_\ell$ of five radicands. Independent sign changes are possible, and flipping a root the solution does not use forces a nonzero derivative to vanish.`,
      outcome: tex`No such graph exists, so the case $S\to\infty$ is contradictory.`,
      remaining: 'The two exclusions still have to be combined and the assumption discharged.',
      evidence: [P81, node('alg-small-height-field', 'Lemma 8.2'), node('alg-private-valuations', 'Lemma 8.6'), node('claim-alg-obstruction-6', 'Proof of Proposition 8.1, §8.5'), reading('The example of ratios that factor is ours, not the paper’s')]
    },
    {
      id: 'conclude',
      kind: 'conclusion',
      title: 'Both cases fail, so a fixed power saving exists.',
      statementNodeId: 'thm-main',
      obstacle: tex`The contradiction yields some exponent below $4/3$ for ordered pairs and large $n$. The theorem asks for $\beta\ge1$, unordered pairs and every $n$.`,
      idea: tex`Raise the exponent to at least $1$, which keeps it below $4/3$. Enlarge $C$ to cover the finitely many remaining sizes $n\ge2$; $n=0,1$ are immediate. Passing from ordered to unordered pairs only changes the constant.`,
      outcome: tex`$u(n)\le Cn^\beta$ for every $n$. The temporary assumption is discharged.`,
      remaining: tex`Nothing in the proof. It gives no estimate of the gap $4/3-\beta$.`,
      evidence: [T11, CLOSING, passage('End of §1.2', 4, '00-introduction.tex#L200-L203')]
    }
  ],

  transitions: [
    {
      id: 't-sequence',
      from: ['suppose'],
      to: 'extract',
      kind: 'reduces',
      label: 'near-extremal sequence',
      question: 'What does the assumption hand over?',
      explanation: tex`Proposition 2.4 needs one thing: a sequence of $t^3$ points with $t^{4-o(1)}$ ordered unit pairs. Failure of every exponent below $4/3$ supplies it. A failure at one exponent would not: the $o(1)$ is there because the failing exponents approach $4/3$.`,
      evidence: [passage('Opening of §2', 4, '01-incidence.tex#L11-L18'), P24]
    },
    {
      id: 't-scale',
      from: ['extract'],
      to: 'cases',
      kind: 'transforms',
      label: 'measure the edge jumps',
      question: 'How does counting turn into arithmetic?',
      explanation: tex`What crosses is that the coordinates are algebraic. A unit edge has jumps $d_e$ and $d_e^{-1}$ in $z=x+iy$ and $w=x-iy$. Algebraic jumps have absolute values at every place, tied together by the product formula, so their variation can be summed into one scale $S$. Those absolute values live on a number field, which is why the points had to be made algebraic first.`,
      evidence: [node('inc-specialization', 'Lemma 2.1'), JUMPS, node('ht-product', 'Lemma 4.1'), DEF_S]
    },
    {
      id: 't-bounded',
      from: ['cases'],
      to: 'bounded',
      kind: 'splits',
      label: tex`$S$ has a bounded subsequence`,
      question: tex`What does a bounded $S$ give?`,
      condition: tex`$S\le S_0$ on a subsequence`,
      context: tex`On this branch, restrict to a subsequence with $S\le S_0$. Constants may depend on $S_0$.`,
      explanation: tex`Boundedness enters through one inequality, (4.9): for two independent random edges, $2\,\mathbb E\,h(d_e/d_{e'})\le 2S$. So all jumps are close, in average height, to one reference jump $d_0$. That is the only use of the hypothesis.`,
      evidence: [passage('Equation (4.9), §4.2', 18, '03-heights.tex#L159-L166'), P44]
    },
    {
      id: 't-unbounded',
      from: ['cases'],
      to: 'graph',
      kind: 'splits',
      label: tex`$S\to\infty$ along a subsequence`,
      question: tex`What does a large $S$ give?`,
      condition: tex`$S\to\infty$ on a subsequence`,
      context: tex`On this branch, $S\to\infty$. Sections 5 and 6 work under this hypothesis and prepare Proposition 7.6. The body of the paper gets it from Proposition 4.4; the closing proof presents it as the second case.`,
      explanation: tex`Large $S$ makes the unavoidable errors negligible. Labels built from the coordinates misjudge edges by a total of $O(1)$, however large $S$ is. When $S\to\infty$ that is $o(S)$, so what remains of $S$ is real structure that can be extracted.`,
      evidence: [S_LARGE, node('ht-states', 'Lemma 4.5'), P65, CLOSING]
    },
    {
      id: 't-apply',
      from: ['graph'],
      to: 'obstruct',
      kind: 'applies',
      label: 'Supplies the hypotheses',
      question: 'Why does the algebraic obstruction apply?',
      explanation: tex`On this branch, $S$ tends to infinity. Proposition 7.6 constructs a graph whose edge ratios have large heights individually, yet nearly cancel around every rectangle.

Proposition 8.1 says no sequence of such graphs exists. The two fit only if each hypothesis of 8.1 is supplied in the same strength. One of them is not in the statement of 7.6 at all: that the points are algebraic comes from Proposition 2.4.`,
      matchHeads: ['Supplied by 7.6', 'Required by 8.1'],
      matches: [
        {
          supplied: tex`Scales $J\to\infty$ along the sequence $t\to\infty$`,
          required: tex`$t_n\to\infty$ and $J_n\to\infty$`,
          evidence: [P76, P81]
        },
        {
          supplied: tex`Two copies of $P$, each of size at most $t^{1+o(1)}$`,
          required: tex`Two copies of a finite set of algebraic points, $|P_n|\le t_n^{1+o(1)}$`,
          note: 'Algebraic coordinates come from Proposition 2.4, where P was built.',
          evidence: [P76, P24]
        },
        {
          supplied: tex`At least $t^{2-o(1)}$ edges`,
          required: tex`At least $t_n^{2-o(1)}$ edges`,
          evidence: [P76, P81]
        },
        {
          supplied: tex`$\lambda_{pr}=\dfrac{z_p-z_q}{z_r-z_q}$, with $q=q(p,r)$ the center assigned to the edge`,
          required: tex`A nonzero algebraic number $\lambda_{pr}$ on each edge`,
          note: tex`A quotient of two jumps of unit edges, which are nonzero by (4.1). Proposition 8.1 never asks where $\lambda$ came from, so the centers can be forgotten.`,
          evidence: [P76, JUMPS, passage('Remark before §8.1', 43, '07-algebra.tex#L40-L46')]
        },
        {
          supplied: tex`$(z_p-z_r)(w_p-w_r)=2-\lambda_{pr}-\lambda_{pr}^{-1}$, by (7.13)`,
          required: tex`The same identity, (8.1)`,
          evidence: [P76, P81]
        },
        {
          supplied: tex`$h(\lambda_{pr})\ge J/3$ on every edge, by (7.14)`,
          required: tex`$h(\lambda_{pr})\ge cJ_n$ for an absolute $c>0$, (8.2)`,
          note: tex`Take $c=1/3$.`,
          evidence: [P76, P81]
        },
        {
          supplied: tex`$h\!\left(\dfrac{\lambda_{pr}\lambda_{p'r'}}{\lambda_{pr'}\lambda_{p'r}}\right)\le\omega_tJ$ on every complete rectangle, $\omega_t\to0$, by (7.15)`,
          required: tex`The same height is $o(J_n)$, uniformly over complete rectangles, (8.3)`,
          note: 'One sequence ω serves all rectangles, which is the uniformity 8.1 asks for. The four assigned centers need not agree.',
          evidence: [P76, P81]
        },
        {
          supplied: tex`No edge has both ends on a real unit circle containing at least $t^{9/10}$ points of $P$`,
          required: tex`The same condition, with the same exponent $9/10$`,
          note: tex`On a common unit circle the radicand $L_\ell(L_\ell-4)$ used in 8.1 is a perfect square, so its square root has no independent sign to flip.`,
          evidence: [L75, P81, passage('Remark after the proof of Lemma 8.6', 50, '07-algebra.tex#L592-L601')]
        }
      ],
      conclusion: tex`So a subsequence with $S\to\infty$ would give a sequence that 8.1 forbids, and this branch is closed. Everything specific to the construction ($S$, the centers, the probability laws) has dropped out. Only pairs, ratios and one scale $J$ reach the algebra.`,
      evidence: [CLOSING, P76, P81]
    },
    {
      id: 't-close',
      from: ['bounded', 'obstruct'],
      to: 'conclude',
      kind: 'closes-cases',
      label: 'both cases excluded',
      question: 'Why are both exclusions needed?',
      explanation: tex`Any sequence of scales $S$ has a bounded subsequence or one tending to infinity. Proposition 4.4 rules out the first, Propositions 7.6 and 8.1 together rule out the second. With only 4.4, a sequence with $S\to\infty$ could still exist. With only 7.6 and 8.1, one with bounded $S$ could. With both, the assumed sequence cannot exist, so some fixed exponent below $4/3$ works.`,
      evidence: [CLOSING, P44, P76, P81]
    }
  ],

  traces: [
    {
      id: 'S',
      name: 'Height scale S',
      about: 'Where S is defined, splits, and gets used. A partial selection: it skips most uses in §§5–6.',
      stops: [
        { moveId: 'cases', note: tex`Defined as $S=\int f$, the total variation of the edge thresholds, and split into two cases.`, evidence: [DEF_S] },
        { moveId: 'bounded-normalize', note: tex`Bounded case: $S\le S_0$ gives a reference jump $d_0$ with $\mathbb E\,h(d_e/d_0)\le S_0$.`, evidence: [passage('Equation (4.9), §4.2', 18, '03-heights.tex#L159-L166')] },
        { moveId: 'graph-mass', note: tex`Large case: a fixed positive share of $S$ sits in point exceptions on rare levels.`, evidence: [P65] },
        { moveId: 'graph-band', note: tex`$S$ is traded for the band height: $J\ge c_0S$, so $J\to\infty$.`, evidence: [passage('Proof of Lemma 7.4', 40, '06-extraction.tex#L299-L306')] },
        { moveId: 'obstruct', note: tex`$S$ is gone. Proposition 8.1 sees only $J$.`, evidence: [P81] }
      ]
    }
  ]
}
