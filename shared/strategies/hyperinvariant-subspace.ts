// The strategy of "Backward intertwiners and a transitive commutant". Model-written and checked against the TeX, mainly
// the joint proof of Theorem 1.1 and Corollary 1.2 (conclusion.tex, L2–25) and §5 (subspaces.tex). The figure ends at
// Corollary 1.2, the statement the abstract announces; Theorem 1.1 is the construction behind it. Statement text is never
// repeated here: it comes from the digest through `nodeId`. Prose is editorial; every entry points at what it rests on.
// Bump `version` when ids change.
import type { Evidence, Strategy } from '../strategy'

const tex = String.raw
const node = (nodeId: string, locator: string): Evidence => ({ basis: 'paper', nodeId, locator })
const passage = (locator: string, sourceRef: string): Evidence => ({ basis: 'paper', locator, sourceRef: `sections/${sourceRef}` })
const reading = (locator: string): Evidence => ({ basis: 'interpretation', locator })

const T11 = node('thm-direct-model', 'Theorem 1.1')
const C12 = node('cor-direct-algebra', 'Corollary 1.2')
const L21 = node('lem-domar', 'Lemma 2.1')
const L31 = node('lem-ergodicity', 'Lemma 3.1')
const P32 = node('prop-fibers', 'Proposition 3.2')
const P33 = node('prop-normquasi', 'Proposition 3.3')
const L41 = node('lem-drift', 'Lemma 4.1')
const L42 = node('lem-normalization', 'Lemma 4.2')
const P43 = node('prop-v', 'Proposition 4.3')
const L51 = node('lem-descent', 'Lemma 5.1')
const PROBLEM = passage('The problem and the claimed answer, §1', 'introduction.tex#L7-L20')
const COMPANION = passage('Relation to the companion paper, §1.2', 'introduction.tex#L121-L131')
const FIELD = passage('Companion paper, Lemma 3.1, as quoted in §1.3', 'introduction.tex#L161-L175')
const COMMUTANT = passage('Companion paper, Lemma 1.2, as quoted in §1.3', 'introduction.tex#L176-L188')
const BASE = passage('The base transformation, §3.1', 'weights.tex#L4-L26')
const WEIGHTS = passage('Equations (17)–(19), §3.2', 'weights.tex#L28-L44')
const SIZE = passage('Equation (20), proof of Proposition 3.2', 'weights.tex#L50-L54')
const ERROR = passage('Equation (21), proof of Proposition 3.2', 'weights.tex#L64-L68')
const GLOBAL = passage('Definition of S and the multipliers, after Proposition 3.2', 'weights.tex#L85')
const LABELS = passage('Fiber invariance and tail labels, §5.2', 'subspaces.tex#L20-L41')
const CLOSING = passage('Proof of Theorem 1.1 and Corollary 1.2, §6', 'conclusion.tex#L2-L25')

export const hyperinvariantSubspace: Strategy = {
  manuscriptId: 'Backward-intertwiners-and-a-transitive-commutant-September-27-2026',
  version: '1',
  question: 'How could an operator have many invariant subspaces, yet none that is preserved by everything commuting with it?',
  target: tex`Every infinite-dimensional separable complex Hilbert space admits a nonzero bounded operator $S$ with $\|S^n\|^{1/n}\to0$ and no nonzero proper closed hyperinvariant subspace. Its commutant is a proper strongly closed unital transitive algebra.`,
  targetRef: 'Corollary 1.2',
  form: 'Explicit construction, then a descent argument',
  summary: tex`The paper builds an operator from a family of weighted shifts whose only invariant subspaces are coordinate tails. It then builds a second operator that commutes with the first and moves every tail one step back. It argues that a subspace preserved by both, and by the scalar multipliers, would need labels that keep falling along a probability-preserving map, unless it is zero or the whole space.`,
  reading: 'The argument is a direct construction. One choice of weights feeds the rest, and an arrow with several inputs needs all of them. The last step passes from a small algebra of commuting operators to the full commutant.',

  moves: [
    {
      id: 'criterion',
      kind: 'claim',
      title: 'Classify a single shift.',
      ref: 'Lemma 2.1',
      statementNodeId: 'lem-domar',
      obstacle: tex`Let $K=\ell^2(\mathbb Z)$ with basis $(e_j)$. A weighted shift sends each $e_j$ to a multiple of $e_{j+1}$, so every tail $K_{\ge h}$, the closed span of $e_j$ with $j\ge h$, is invariant. There could be many other closed invariant subspaces.`,
      idea: tex`Write the weights as ratios $w_{j+1}/w_j$ of a positive decreasing sequence $w$. Ask that $\log w_j$ be convex for $j\le0$ and concave for $j\ge0$, that $\sum_{j\ne0}w_j^{1/j}$ converge, and that $\log w_{\pm n}$ behave like $\mp an^2$ with $a>\log3$. Then compare vectors of an invariant subspace with the functionals that vanish on it. The paper credits this method to Domar's work on weighted translations and proves the special case it needs in full.`,
      outcome: tex`For such $w$, the closed invariant subspaces of the shift are exactly the tails $K_{\ge h}$, together with $\{0\}$ and $K$.`,
      remaining: 'A family of weights that meets these conditions and can also be linked together.',
      evidence: [L21, passage('Credit to Domar’s method, §2', 'criterion.tex#L29-L34'), passage('Classical background, §1.2', 'introduction.tex#L95-L106')],
      detail: {
        moves: [
          {
            id: 'crit-supports',
            kind: 'claim',
            title: 'Separate supports',
            ref: 'Eqs. (4)–(6)',
            statementNodeId: 'claim-lem-domar-1',
            obstacle: 'An invariant subspace is an unknown set of vectors. The argument needs something to calculate with.',
            idea: tex`Take nonzero sequences $c,b$ with $|c_j|w_j\le1$ and $|b_j|\le w_j$, and suppose $\sum_jb_jc_{j-r}=0$ for every $r\ge1$. Later $c$ will be a vector of the subspace and $b$ a functional vanishing on it. The step ratios $\beta_j=w_{j+1}/w_j$ have a finite sum, so these series converge.`,
            outcome: tex`The goal for the next steps: $b$ has a last nonzero index, $c$ has a first one, and the last index of $b$ is at most the first index of $c$.`,
            evidence: [node('claim-lem-domar-1', 'Proof of Lemma 2.1, equations (4)–(6)'), passage('Proof of Lemma 2.1, the support assertion', 'domar-proof.tex#L2-L38')]
          },
          {
            id: 'crit-envelope',
            kind: 'construction',
            title: 'Convex envelopes',
            ref: 'Eq. (7)',
            statementNodeId: 'claim-lem-domar-2',
            obstacle: tex`The sizes $|b_j|$ and $|c_j|$ can jump about, and some entries can be zero.`,
            idea: tex`Replace $-\log|b_n|$ by its greatest convex minorant that starts at zero, and treat $c$ the same way on the other side. The quadratic growth of $\log w$ forces the slopes of these envelopes to tend to infinity.`,
            outcome: tex`Regular bounds that are exact at arbitrarily large indices, called contact indices.`,
            evidence: [node('claim-lem-domar-2', 'Proof of Lemma 2.1, equation (7)'), passage('Proof of Lemma 2.1, convex envelopes', 'domar-proof.tex#L40-L59')]
          },
          {
            id: 'crit-onesided',
            kind: 'exclusion',
            title: 'One support ends',
            ref: 'Eq. (8)',
            statementNodeId: 'claim-lem-domar-3',
            obstacle: tex`Suppose $c$ has a first nonzero index $h$. The support of $b$ might still run to $+\infty$.`,
            idea: tex`At a contact index $p$ of $b$, use the relation with $r=p-h$. It bounds $|c_h|$ by a sum that tends to zero as $p\to\infty$, by dominated convergence.`,
            outcome: tex`That contradicts $c_h\ne0$, so $b$ has a last index $t$. If $t>h$, the relation $r=t-h$ has the single term $b_tc_h\ne0$, so $t\le h$. A reflection $j\mapsto-j$ handles the case where $b$ is the one with an end.`,
            evidence: [node('claim-lem-domar-3', 'Proof of Lemma 2.1, equation (8)'), node('claim-lem-domar-4', 'Proof of Lemma 2.1, the reflection')]
          },
          {
            id: 'crit-twosided',
            kind: 'exclusion',
            title: 'Neither support ends',
            ref: 'Eqs. (9)–(14)',
            statementNodeId: 'claim-lem-domar-7',
            obstacle: tex`Now $c$ runs to $-\infty$ and $b$ to $+\infty$. No single term of a relation is obviously the largest.`,
            idea: tex`Match slopes of the two envelopes to pick contact indices $-m$ and $p$. In the relation $r=m+p$, the term $b_pc_{-m}$ has size $M>0$. The terms $n$ places away, in the middle range, are at most $Me^{-\lambda|n|}$ for a fixed $\lambda$ with $\log3<\lambda<a$. The terms outside that range add up to a vanishing fraction of $M$ as $m$ and $p$ grow.`,
            outcome: tex`The other terms total at most $\left(\frac{2}{e^\lambda-1}+\varepsilon\right)M$, where $\varepsilon\to0$ as $m$ and $p$ grow. Since $\lambda>\log3$, that is eventually less than $M$, so the sum cannot be zero. This case cannot occur.`,
            evidence: [node('claim-lem-domar-5', 'Proof of Lemma 2.1, the envelope weight'), node('claim-lem-domar-6', 'Proof of Lemma 2.1, the matched contacts'), node('claim-lem-domar-7', 'Proof of Lemma 2.1, the tail estimates')]
          },
          {
            id: 'crit-tail',
            kind: 'claim',
            title: 'The subspace is a tail',
            ref: 'End of proof',
            statementNodeId: 'claim-lem-domar-8',
            obstacle: 'Separated supports concern one vector and one functional. The lemma concerns the whole subspace.',
            idea: tex`Let $L$ be a nonzero proper closed invariant subspace. Separation from one nonzero functional vanishing on $L$ bounds the indices of its vectors from below, so there is a least index $h$ occurring in them. Every functional $b$ vanishing on $L$ is supported at indices at most $h$, and the relation $r=0$ then forces $b_h=0$.`,
            outcome: tex`All such functionals vanish on the tail starting at $h$, so by the Hahn–Banach theorem $L$ contains that tail. It has nothing below $h$, so it equals the tail. A unitary map carries this to the weighted shift on $K$.`,
            evidence: [node('claim-lem-domar-8', 'Proof of Lemma 2.1, the coordinate tail'), node('claim-lem-domar-9', 'Proof of Lemma 2.1, transfer to the shift')]
          }
        ],
        transitions: [
          {
            id: 'crit-t1',
            from: ['crit-supports', 'crit-envelope'],
            to: 'crit-onesided',
            kind: 'applies',
            label: 'exact at contacts',
            question: 'Why are contact indices needed?',
            explanation: tex`Dividing a relation by $|b_p|$ helps only if $|b_p|$ is not far below its smooth bound. At a contact index the two are equal. The finite sum of the ratios $\beta_j$ then gives a fixed summable bound for all later $p$, which is what dominated convergence needs.`,
            evidence: [passage('Proof of Lemma 2.1, bounded-support case', 'domar-proof.tex#L61-L86')]
          },
          {
            id: 'crit-t2',
            from: ['crit-supports', 'crit-envelope'],
            to: 'crit-twosided',
            kind: 'applies',
            label: 'match slopes',
            question: tex`Where does the condition $a>\log3$ enter?`,
            explanation: tex`The envelope of $c$ grows at least like $am^2$, so for any $\lambda<a$ it bends by more than $2\lambda$ at arbitrarily large $m$. The geometric sum $2\sum_{n\ge1}e^{-\lambda n}=2/(e^\lambda-1)$ is below $1$ exactly when $\lambda>\log3$. Both are possible because $a>\log3$.`,
            evidence: [passage('Proof of Lemma 2.1, equations (11)–(14)', 'domar-proof.tex#L125-L176')]
          },
          {
            id: 'crit-t3',
            from: ['crit-onesided', 'crit-twosided'],
            to: 'crit-tail',
            kind: 'applies',
            label: 'supports are separated',
            question: 'Why does the assertion apply to a subspace?',
            explanation: tex`If $c$ is in the invariant subspace, so is each of its right translates. A functional $b$ that vanishes on the subspace therefore gives $\sum_jb_jc_{j-r}=0$ for all $r\ge0$. The two cases together cover every pair of supports, so the separation holds for every such pair $b,c$.`,
            evidence: [passage('Proof of Lemma 2.1, from supports to subspaces', 'domar-proof.tex#L201-L217')]
          }
        ]
      }
    },
    {
      id: 'weights',
      kind: 'construction',
      title: 'Choose the weights.',
      ref: '§3',
      context: tex`The base is $X=\mathbb Z_2$, the 2-adic integers with Haar probability $\mu$, and $\theta x=x+1$. Each $x$ gets a shift $S_xe_j=\beta_j(x)e_{j+1}$ on $K=\ell^2(\mathbb Z)$ with $\beta_j(x)=e^{-a_j(x)}$. On $H_0=L^2(X;K)$ put $(Sf)(x)=S_xf(x)$.`,
      obstacle: tex`The weights have two jobs. In each fiber they must decay regularly enough for the criterion. They must also change under $\theta$ in a way that lets a bounded operator link one fiber to the next.`,
      idea: tex`Take $a_j$ close to $10(j+1)$ on the right and $10|j|$ on the left. Add a smaller correction that depends on $x$ modulo powers of 2. Replacing $x$ by $x+1$ changes $a_j$ by $+100$ on the right and $-100$ on the left, apart from the two central weights and the blocks where the residue wraps around.`,
      outcome: tex`Measurable weights with $0<\beta_j(x)\le e^{-10}$, so $S$ is bounded. The corrections are at most $400k^{1/3}$ at distance $k$, uniformly in $x$. The map $\theta$ preserves $\mu$ and is ergodic (Lemma 3.1): its invariant sets have measure 0 or 1. The space $H_0$ is separable. The operator $S$ is nonzero and $\|S^n\|^{1/n}\to0$ (Proposition 3.3).`,
      remaining: 'Check each of the two jobs, and compare the fibers.',
      evidence: [WEIGHTS, BASE, L31, SIZE, ERROR, P33, GLOBAL, passage('Separability, §6', 'conclusion.tex#L19-L21')],
      detail: {
        moves: [
          {
            id: 'w-base',
            kind: 'construction',
            title: 'Take the 2-adic integers',
            ref: '§3.1',
            statementNodeId: 'lem-ergodicity',
            obstacle: 'The descent argument at the end needs a probability space whose map preserves measure and does not split the space into invariant parts.',
            idea: tex`Let $X=\mathbb Z_2$ with Haar probability and $\theta x=x+1$. At each level $m$, the residue $T_m(x)$ of $x$ modulo $2^m$ takes each value with probability $2^{-m}$, and $\theta$ permutes the values in one cycle.`,
            outcome: tex`An invertible, probability-preserving and ergodic map. Under $\theta$ each residue goes up by 1, except that $2^m-1$ wraps around to 0.`,
            evidence: [L31, BASE]
          },
          {
            id: 'w-weights',
            kind: 'construction',
            title: 'Write down the exponents',
            ref: 'Eqs. (17)–(19)',
            obstacle: tex`A correction that depends on $x$ must be large enough to push the two ends apart, and small enough to leave the overall shape alone.`,
            idea: tex`Let $\beta_j(x)=e^{-a_j(x)}$. For $k\ge1$ in the block $8^{m-1}\le k<8^m$, the exponent at distance $k$ is $10(k+1)$ plus a constant $J_m$ plus a residue term: $100\,T_m(x)$ on the right, $100\,(2^m-1-T_m(x))$ on the left. The blocks are long, so $2^m\le2k^{1/3}$.`,
            outcome: tex`Under $\theta$ the exponents change by $+100$ on the right and $-100$ on the left, except at the two central weights and where the residue wraps. The corrections lie between 0 and $400k^{1/3}$.`,
            evidence: [WEIGHTS, ERROR, passage('Residue steps, equations (15)–(16)', 'weights.tex#L5-L15')]
          },
          {
            id: 'w-power',
            kind: 'claim',
            title: 'Powers decay fast',
            ref: 'Prop. 3.3',
            statementNodeId: 'prop-normquasi',
            obstacle: tex`Decay in each fiber separately would not control the operator $S$ on the whole space $L^2(X;K)$. A bound uniform in $x$ is needed.`,
            idea: tex`$S_x^n$ multiplies $e_j$ by a product of $n$ consecutive weights. Their exponents are at least $10(j+1)$ for $j\ge0$ and $10|j|$ for $j<0$. A sum of $n$ consecutive such bounds is least when the interval sits around the center.`,
            outcome: tex`$\|S^n\|\le\exp\left(-10\lfloor(n+1)^2/4\rfloor\right)$ for $n\ge1$, so $\|S^n\|^{1/n}\to0$. The paper calls this norm-quasinilpotence. Also $S\ne0$.`,
            evidence: [P33, passage('Proof of Proposition 3.3', 'weights.tex#L94-L108')]
          }
        ],
        transitions: [
          {
            id: 'w-t1',
            from: ['w-base'],
            to: 'w-weights',
            kind: 'constructs',
            label: 'use the residues',
            question: 'Why use residues modulo powers of 2?',
            explanation: tex`A residue goes up by exactly 1 under $\theta$ except at one value in $2^m$. Adding a multiple of it on the right, and of its complement on the left, gives opposite changes at the two ends. The residues at successive levels are nested, which the paper uses to check that the exponents still increase from one block to the next.`,
            evidence: [passage('Residue steps, equations (15)–(16)', 'weights.tex#L5-L15'), WEIGHTS, passage('Block boundaries, proof of Proposition 3.2', 'weights.tex#L55-L60')]
          },
          {
            id: 'w-t2',
            from: ['w-weights'],
            to: 'w-power',
            kind: 'bounds',
            label: tex`uniform in $x$`,
            question: 'Why does the bound hold for the whole operator?',
            explanation: tex`The corrections to the exponents are never negative, so the lower bounds $10(j+1)$ and $10|j|$ hold at every base point $x$. Each fiber power then satisfies the same norm bound, and integrating over $X$ gives it for $S^n$.`,
            evidence: [passage('Proof of Proposition 3.3', 'weights.tex#L94-L106'), WEIGHTS]
          }
        ]
      }
    },
    {
      id: 'fibers',
      kind: 'claim',
      title: 'Each fiber has only tails.',
      ref: 'Prop. 3.2',
      statementNodeId: 'prop-fibers',
      obstacle: tex`The corrections depending on $x$ could spoil the regular shape the criterion asks for. The conclusion is needed in every fiber, with no exceptional $x$.`,
      idea: tex`Check the hypotheses of Lemma 2.1 for the cumulative weights $w_j(x)$, defined by $w_0=1$ and $w_{j+1}/w_j=\beta_j$. The exponents rise by at least 10 at each step away from the center, also across block boundaries. The corrections add only $O(n^{4/3})$ to a quadratic sum.`,
      outcome: tex`For every $x$, the closed invariant subspaces of $S_x$ are exactly the tails $K_{\ge h}$ with $h$ an integer, together with $\{0\}$ and $K$.`,
      remaining: tex`Tails are still invariant for $S$ itself: each $L^2(X;K_{\ge h})$ is one. Another commuting operator has to move them.`,
      evidence: [P32, passage('Proof of Proposition 3.2', 'weights.tex#L49-L83'), passage('Ordinary invariant subspaces, §6.1', 'conclusion.tex#L27-L32')]
    },
    {
      id: 'backward',
      kind: 'construction',
      title: 'Move tails back.',
      ref: 'Prop. 4.3',
      statementNodeId: 'prop-v',
      obstacle: tex`An operator that commutes with a forward shift and moves basis vectors backward has its coefficients dictated by the weights. Nothing guarantees that they stay bounded.`,
      idea: tex`Let the operator go from the fiber at $x$ to the fiber at $\theta x$, by $V_xe_j=b_j(x)e_{j-1}$. Commuting with $S$ fixes each $b_{j+1}$ from $b_j$. The opposite changes of the weights at the two ends make the solution decay in both directions, so each fiber can be rescaled by its largest coefficient.`,
      outcome: tex`A contraction $V$ on $H_0$ with $VS=SV$. For almost every $x$, the image of the tail $K_{\ge h}$ under $V_x$ is dense in $K_{\ge h-1}$ for every integer $h$, and the image of $K$ is dense in $K$.`,
      remaining: 'Show that no nontrivial subspace survives this backward motion.',
      evidence: [P43, L41, L42, passage('Density in place of surjectivity, §4', 'intertwiner.tex#L130')],
      detail: {
        moves: [
          {
            id: 'back-drift',
            kind: 'claim',
            title: 'Opposite end drifts',
            ref: 'Lemma 4.1',
            statementNodeId: 'lem-drift',
            obstacle: tex`The change of the exponent $a_k$ when $x$ becomes $\theta x$ has the wrong sign on blocks where the residue of $x$ wraps around.`,
            idea: tex`At level $m$ the wrap happens with probability $2^{-m}$. These numbers have a finite sum, so by the Borel–Cantelli lemma almost every $x$ meets only finitely many such blocks. Their total effect is a finite number $C(x)$.`,
            outcome: tex`For almost every $x$: the changes add up to at least $100n-C(x)$ over the first $n$ indices on the right, and to at most $-100q+C(x)$ over the first $q$ on the left. $C(x)$ need not be bounded in $x$.`,
            evidence: [L41, passage('Exceptional residues, §4.1', 'intertwiner.tex#L4-L9'), passage('Remark after Lemma 4.1', 'intertwiner.tex#L35')]
          },
          {
            id: 'back-recurrence',
            kind: 'construction',
            title: 'Solve a recurrence',
            ref: 'Eq. (26)',
            obstacle: tex`Going backward then forward must give the same multiple of $e_j$ as going forward then backward.`,
            idea: tex`Compare the two paths from $e_j$ at $x$ to $e_j$ at $\theta x$. They agree when $b_j(x)\beta_{j-1}(\theta x)=\beta_j(x)b_{j+1}(x)$. Start from $\widetilde b_0=1$ and solve in both directions.`,
            outcome: tex`Positive measurable coefficients $\widetilde b_j(x)$ for all integers $j$. They satisfy the commutation identity but are not yet known to be bounded.`,
            evidence: [passage('The recurrence and equation (26), §4.2', 'intertwiner.tex#L37-L56')]
          },
          {
            id: 'back-normalize',
            kind: 'claim',
            title: 'Bound them, then rescale',
            ref: 'Lemma 4.2',
            statementNodeId: 'lem-normalization',
            obstacle: tex`Solving the recurrence also produces a boundary term, one exponent $a$ at the far end. It grows, with leading rate 10 per step.`,
            idea: tex`The drift has rate 100 and points the other way. So $\log\widetilde b_j$ falls at rate about $100-10=90$ at both ends. Divide all coefficients in a fiber by their supremum $L(x)$, which is finite for almost every $x$.`,
            outcome: tex`Measurable $b_j(x)$ between 0 and 1, positive for almost every $x$, still satisfying the commutation identity. On the remaining null set they are set to zero.`,
            evidence: [L42, passage('Proof of Lemma 4.2', 'intertwiner.tex#L65-L103')]
          },
          {
            id: 'back-dense',
            kind: 'claim',
            title: 'Tails move back one step',
            ref: 'Prop. 4.3',
            statementNodeId: 'prop-v',
            obstacle: tex`The coefficients tend to zero, and the paper asserts no bounded inverse for $V_x$.`,
            idea: tex`Only closed subspaces matter, so a dense image is enough. Since every $b_j(x)$ is positive, the image of $K_{\ge h}$ contains a nonzero multiple of each $e_j$ with $j\ge h-1$.`,
            outcome: tex`The closure of $V_xK_{\ge h}$ is $K_{\ge h-1}$, and the closure of $V_xK$ is $K$. Because $\theta$ preserves $\mu$ and $\|V_x\|\le1$, the operator $V$ is a contraction.`,
            evidence: [P43, passage('Definition of V and proof of Proposition 4.3', 'intertwiner.tex#L105-L130')]
          }
        ],
        transitions: [
          {
            id: 'back-t1',
            from: ['back-drift', 'back-recurrence'],
            to: 'back-normalize',
            kind: 'bounds',
            label: 'drift beats growth',
            question: 'Why do the coefficients decay at both ends?',
            explanation: tex`Going right, $\log\widetilde b_n$ is minus the summed changes plus a boundary term. Going left the sum enters with a plus sign. By Lemma 4.1 the summed changes are at least $100n-C(x)$ on the right and at most $-100q+C(x)$ on the left, so both contributions fall at rate 100. The boundary terms are at most $10n$ or $10q$ plus a cube-root error, which the drift of rate 100 outweighs.`,
            evidence: [passage('Equations (28)–(29), proof of Lemma 4.2', 'intertwiner.tex#L66-L91'), L41]
          },
          {
            id: 'back-t2',
            from: ['back-normalize'],
            to: 'back-dense',
            kind: 'constructs',
            label: 'one factor per fiber',
            question: 'Why does rescaling keep commutation?',
            explanation: tex`All coefficients in the fiber at $x$ are divided by the same number $L(x)$. The commutation identity relates $b_j(x)$ to $b_{j+1}(x)$ at the same $x$, so that number cancels. The bound $b_j\le1$ makes $V$ a contraction, and positivity gives the dense images.`,
            evidence: [passage('Normalization, proof of Lemma 4.2', 'intertwiner.tex#L93-L103'), P43]
          }
        ]
      }
    },
    {
      id: 'transitive',
      kind: 'exclusion',
      title: 'Leave no common subspace.',
      ref: 'Theorem 1.1, part 4',
      statementNodeId: 'thm-direct-model',
      obstacle: tex`Let $M$ be a closed subspace of $H_0=L^2(X;K)$ preserved by $S$, by $V$ and by every scalar multiplier $(M_gf)(x)=g(x)f(x)$. Nothing says in advance that $M$ is described fiber by fiber, or that its fibers are related.`,
      idea: tex`The multipliers split $M$ into fibers, by a lemma the paper imports from its companion paper. $S$ makes the fiber at $x$ a tail, with a label $s(x)$ for where it starts. $V$ makes a finite label drop by at least one from $x$ to $\theta x$. On a probability space preserved by $\theta$, such a drop cannot go on.`,
      outcome: tex`$M=\{0\}$ or $M=H_0$. So the unital algebra generated by $S$, $V$ and the multipliers is transitive: its only closed common invariant subspaces are the two trivial ones.`,
      remaining: 'Pass from this algebra to all operators commuting with S, and to every Hilbert space.',
      evidence: [T11, L51, passage('All common invariant subspaces, §5', 'subspaces.tex#L1-L68')],
      detail: {
        moves: [
          {
            id: 'tr-field',
            kind: 'claim',
            title: 'Split the subspace into fibers',
            ref: '§5.1',
            statementNodeId: 'claim-thm-direct-model-1',
            obstacle: tex`$M$ is an abstract closed subspace of $L^2(X;K)$.`,
            idea: tex`The adjoint of a multiplier is a multiplier, so the orthogonal projection $P$ onto $M$ commutes with all of them. The paper then imports Lemma 3.1 of its companion paper, where the proof is given: such an operator acts separately in each fiber, and measurably.`,
            outcome: tex`Orthogonal projections $P_x$ on $K$, measurable in $x$, with $(Pf)(x)=P_xf(x)$ almost everywhere.`,
            evidence: [node('claim-thm-direct-model-1', 'Section 5.1, the projection field'), FIELD]
          },
          {
            id: 'tr-fiber',
            kind: 'claim',
            title: 'Pass invariance to the fibers',
            ref: 'Eqs. (31)–(32)',
            statementNodeId: 'claim-thm-direct-model-2',
            obstacle: tex`Invariance of $M$ is one statement about $S$ and one about $V$ on the whole space.`,
            idea: tex`Test both on the constant fields $e_j$. There are countably many, so one set of full measure serves all of them. For $V$, read the output at $\theta x$.`,
            outcome: tex`For almost every $x$, $S_x$ maps the range of $P_x$ into itself, and $V_x$ maps the range of $P_x$ into the range of $P_{\theta x}$.`,
            evidence: [node('claim-thm-direct-model-2', 'Section 5.2, equations (31)–(32)'), passage('Passing to the fibers, §5.2', 'subspaces.tex#L20-L26')]
          },
          {
            id: 'tr-label',
            kind: 'construction',
            title: 'Label each fiber by its start',
            ref: 'Eqs. (33)–(35)',
            statementNodeId: 'claim-thm-direct-model-3',
            obstacle: 'The fibers are still subspaces. The measure argument needs a measurable function.',
            idea: tex`By Proposition 3.2 the range of $P_x$ is a tail $K_{\ge s(x)}$, with $s(x)=-\infty$ for all of $K$ and $s(x)=+\infty$ for zero. By Proposition 4.3 the next fiber contains the tail starting one place earlier.`,
            outcome: tex`A measurable label $s$. If $s(x)$ is an integer, then $s(\theta x)\le s(x)-1$. If $s(x)=-\infty$, then $s(\theta x)=-\infty$. A zero fiber puts no condition on the next one.`,
            evidence: [node('claim-thm-direct-model-3', 'Section 5.2, equations (33)–(35)'), P32, P43]
          },
          {
            id: 'tr-descent',
            kind: 'exclusion',
            title: 'Labels cannot keep falling',
            ref: 'Lemma 5.1',
            statementNodeId: 'lem-descent',
            obstacle: tex`Labels could be finite on part of $X$, or be $-\infty$ on one part and $+\infty$ on another.`,
            idea: tex`The set $\{s=-\infty\}$ is carried into itself by $\theta$, so by ergodicity it has measure 0 or 1. If 0, let $F_j=\{s\le j\}$. Since $\theta F_j\subseteq F_{j-1}\subseteq F_j$ and $\theta$ preserves measure, all $F_j$ have the same measure. As $j\to-\infty$ they shrink to a null set.`,
            outcome: tex`Either $s=-\infty$ almost everywhere, so $M=H_0$, or $s=+\infty$ almost everywhere, so $M=\{0\}$.`,
            evidence: [L51, L31, node('claim-thm-direct-model-4', 'Section 5.3, end of the proof')]
          }
        ],
        transitions: [
          {
            id: 'tr-t1',
            from: ['tr-field'],
            to: 'tr-fiber',
            kind: 'transforms',
            label: 'act fiberwise',
            question: 'What does the projection field allow?',
            explanation: tex`Invariance of $M$ under $S$ and $V$ reads $(I-P)SP=0$ and $(I-P)VP=0$. Once $P$ acts fiber by fiber, each becomes an equation at almost every $x$. The exceptional null set is chosen after $M$ is fixed, so no choice has to work for all subspaces at once.`,
            evidence: [passage('Passing to the fibers, §5.2', 'subspaces.tex#L21-L26')]
          },
          {
            id: 'tr-t2',
            from: ['tr-field', 'tr-fiber'],
            to: 'tr-label',
            kind: 'constructs',
            label: 'each range is a tail',
            question: 'Why is the label a measurable function?',
            explanation: tex`Invariance under $S_x$ makes the range of $P_x$ a tail, because in each fiber there is nothing else. Then $s(x)\le j$ exactly when $e_j$ lies in that range, that is, when $\langle P_xe_j,e_j\rangle=1$. This is a measurable condition because $x\mapsto P_xe_j$ is measurable, which came with the field.`,
            evidence: [LABELS, P32]
          },
          {
            id: 'tr-t3',
            from: ['tr-label'],
            to: 'tr-descent',
            kind: 'excludes',
            label: 'strict drop',
            question: 'Why is a strict drop so restrictive?',
            explanation: tex`In one orbit the labels $5,4,3,\ldots$ are perfectly possible. The obstruction is about measure: the points with label at most $j$ and those with label at most $j-1$ would have equal measure for every $j$. No finite label could then have positive measure.`,
            evidence: [passage('Proof of Lemma 5.1', 'subspaces.tex#L54-L66'), reading('The example of one orbit is ours')]
          }
        ]
      }
    },
    {
      id: 'conclude',
      kind: 'conclusion',
      title: 'No hyperinvariant subspace is left.',
      ref: 'Cor. 1.2',
      statementNodeId: 'cor-direct-algebra',
      obstacle: tex`So far this concerns one algebra on one space, $H_0=L^2(X;K)$. A closed subspace is hyperinvariant for $S$ if every operator commuting with $S$ preserves it. All those operators form the commutant $\{S\}'$.`,
      idea: tex`$S$, $V$ and the multipliers all commute with $S$, so a hyperinvariant subspace is preserved by each of them. By the previous step it is $\{0\}$ or $H_0$. Any infinite-dimensional separable complex Hilbert space is unitarily isomorphic to $H_0$, so $S$ can be carried over. That the commutant is a proper strongly closed unital algebra is imported: it is Lemma 1.2 of the companion paper.`,
      outcome: tex`The paper concludes that the hyperinvariant subspace problem has a negative answer. The problem asks whether every bounded nonscalar operator on an infinite-dimensional separable complex Hilbert space has a nonzero proper closed hyperinvariant subspace. It also concludes that a unital transitive algebra need not be strongly dense in all bounded operators, where strong means pointwise norm convergence.`,
      remaining: tex`The claim is not about the invariant subspace problem, which the paper says must be kept distinct: this $S$ has many ordinary invariant subspaces. The companion paper, "Invariant-projection counterexamples for every irrational rotation", is said to reach the same existence statement by a different construction.`,
      evidence: [C12, CLOSING, PROBLEM, COMPANION, passage('Strong density, §1.1', 'introduction.tex#L79-L82'), passage('The two problems kept distinct, §1.2', 'introduction.tex#L114-L119')]
    }
  ],

  transitions: [
    {
      id: 't-fibers',
      from: ['criterion', 'weights'],
      to: 'fibers',
      kind: 'applies',
      label: 'check the hypotheses',
      question: 'Do the chosen weights satisfy the criterion?',
      explanation: tex`Lemma 2.1 is about one sequence $w$ with no base point. Here it is applied separately at every $x\in X$, to the sequence with $w_0(x)=1$ and $w_{j+1}(x)/w_j(x)=\beta_j(x)=e^{-a_j(x)}$.

Each hypothesis is checked with bounds that do not depend on $x$, so no fiber is left out.`,
      matchHeads: ['Supplied by the weights', 'Required by Lemma 2.1'],
      matches: [
        {
          supplied: tex`$0<\beta_j(x)\le e^{-10}$ for all $j$ and $x$`,
          required: tex`$w$ is positive and decreasing`,
          evidence: [SIZE, L21]
        },
        {
          supplied: tex`The exponents $a_j(x)$ rise by at least 10 at each step away from the two central ones, which are equal`,
          required: tex`$\log w_j$ is convex for $j\le0$ and concave for $j\ge0$`,
          note: tex`The difference $\log w_{j+1}-\log w_j$ is $-a_j$. The jumps between blocks are what need checking.`,
          evidence: [passage('Block boundaries, proof of Proposition 3.2', 'weights.tex#L55-L62'), L21]
        },
        {
          supplied: tex`$w_n^{1/n}\le e^{-5(n+1)}$ and $w_{-n}^{-1/n}\le e^{-5(n+1)}$ for $n\ge1$`,
          required: tex`$\sum_{j\ne0}w_j^{1/j}<\infty$`,
          note: tex`For a negative index $-n$ the summand is $w_{-n}^{-1/n}$. The paper stresses this sign.`,
          evidence: [passage('Root bounds, proof of Proposition 3.2', 'weights.tex#L75-L80'), passage('Signed exponent, §2', 'criterion.tex#L33-L34')]
        },
        {
          supplied: tex`$\log w_{\pm n}(x)=\mp\left(5n(n+1)+O(n^{4/3})\right)$`,
          required: tex`$\log w_{\pm n}/n^2\to\mp a$ for some $a>\log3$`,
          note: tex`So $a=5$.`,
          evidence: [passage('Equations (22)–(23), proof of Proposition 3.2', 'weights.tex#L69-L75'), L21]
        }
      ],
      conclusion: tex`So the lemma applies in every fiber, and every closed invariant subspace of every $S_x$ is a tail, $\{0\}$ or $K$.`,
      evidence: [P32, L21]
    },
    {
      id: 't-backward',
      from: ['weights'],
      to: 'backward',
      kind: 'constructs',
      label: 'opposite drifts',
      question: 'What in the weights makes the link bounded?',
      explanation: tex`Replacing $x$ by $\theta x$ raises the exponents on the right by 100 and lowers those on the left by 100, except at the center and on finitely many blocks for almost every $x$. The exponents themselves grow by only about 10 per step. Both rates were fixed when the weights were chosen, and the construction of $V$ uses that the first is larger.`,
      evidence: [passage('Purpose of the residue corrections, §3.2', 'weights.tex#L44'), L41, ERROR]
    },
    {
      id: 't-descent',
      from: ['fibers', 'weights', 'backward'],
      to: 'transitive',
      kind: 'excludes',
      label: 'tails must fall forever',
      question: 'Why do these facts leave no room for a subspace?',
      explanation: tex`All three inputs are needed. The fiber classification turns a common invariant subspace into a label $s(x)$. The backward operator $V$ makes finite labels drop along $\theta$. The base supplies a probability that $\theta$ preserves, and ergodicity.

One more input comes from outside this paper: Lemma 3.1 of the companion paper, "Invariant-projection counterexamples for every irrational rotation", which splits an operator commuting with all multipliers into fibers. It is stated here, and its proof is in the companion.`,
      matchHeads: ['Supplied earlier', 'Needed in §5'],
      matches: [
        {
          supplied: tex`The multipliers are in the algebra, and the adjoint of $M_g$ is $M_{\bar g}$`,
          required: tex`The projection onto the subspace commutes with every scalar multiplier`,
          note: 'This is the hypothesis of the companion’s Lemma 3.1. It asks nothing of the base map.',
          evidence: [passage('Multipliers force a field, §5.1', 'subspaces.tex#L4-L18'), FIELD]
        },
        {
          supplied: tex`For every $x$, the closed invariant subspaces of $S_x$ are only tails, $\{0\}$ and $K$`,
          required: tex`Almost every fiber of the subspace has a label $s(x)\in\mathbb Z\cup\{\pm\infty\}$`,
          evidence: [P32, LABELS]
        },
        {
          supplied: tex`For almost every $x$ and every integer $h$, $V_xK_{\ge h}$ is dense in $K_{\ge h-1}$`,
          required: tex`$s(\theta x)\le s(x)-1$ when $s(x)$ is an integer`,
          note: tex`The fiber at $\theta x$ is closed, so containing a dense part of $K_{\ge h-1}$ means containing all of it.`,
          evidence: [P43, LABELS]
        },
        {
          supplied: tex`For almost every $x$, $V_xK$ is dense in $K$`,
          required: tex`$s(\theta x)=-\infty$ when $s(x)=-\infty$`,
          evidence: [P43, LABELS]
        },
        {
          supplied: tex`$\theta x=x+1$ is invertible, preserves Haar probability, and is ergodic by Lemma 3.1`,
          required: tex`An invertible ergodic probability-preserving transformation in Lemma 5.1`,
          note: 'Preservation of a finite measure excludes finite labels. Ergodicity excludes a mixture of full and zero fibers.',
          evidence: [L31, BASE, L51, passage('Proof overview, §1.3', 'introduction.tex#L157-L158')]
        }
      ],
      conclusion: tex`So Lemma 5.1 applies to $s$. Almost every fiber is full, or almost every fiber is zero.`,
      evidence: [passage('All common invariant subspaces, §5', 'subspaces.tex#L1-L68'), L51]
    },
    {
      id: 't-close',
      from: ['transitive', 'weights', 'backward'],
      to: 'conclude',
      kind: 'applies',
      label: 'pass to the commutant',
      question: 'Why does a small algebra settle the full commutant?',
      explanation: tex`A larger family of operators can only have fewer common invariant subspaces. The algebra generated by $S$, $V$ and the multipliers lies inside the commutant $\{S\}'$: $V$ commutes with $S$ by Proposition 4.3, and the multipliers commute with $S$ because $S$ acts fiber by fiber. Since the smaller algebra already has only trivial ones, so does $\{S\}'$.

The power bound gives that $S$ is nonzero and norm-quasinilpotent, hence not a scalar. That is the hypothesis of Lemma 1.2 of the companion paper, which says the commutant of a nonscalar operator is a proper strongly closed unital algebra. Its proof is in the companion. The base makes $H_0$ separable, which is needed to carry $S$ to an arbitrary separable space.

Arveson's density theorem would force a transitive algebra to be strongly dense if it contained a maximal abelian self-adjoint algebra. The paper checks that the multipliers are not maximal, so the theorem does not apply to them.`,
      evidence: [CLOSING, COMMUTANT, GLOBAL, P43, P33, T11, passage('Arveson’s theorem and the multipliers, §6.2', 'conclusion.tex#L47-L63'), reading('The first sentence spells out a step the paper leaves implicit')]
    }
  ],

  traces: [
    {
      id: 'rates',
      name: 'The rates 10 and 100',
      about: tex`The weights are built with a growth rate $c=10$ and a drift $D=100$. These are the places where their sizes matter.`,
      stops: [
        { moveId: 'weights', note: tex`Chosen: the exponents grow like $10k$ at distance $k$, and change by $\pm100$ under $\theta$ away from the exceptions.`, evidence: [WEIGHTS] },
        { moveId: 'fibers', note: tex`The quadratic rate is $a=10/2=5$, above the $\log3$ that Lemma 2.1 requires.`, evidence: [passage('Growth check, proof of Proposition 3.2', 'weights.tex#L75')] },
        { moveId: 'back-normalize', note: tex`The coefficients of $V$ decay because $100-10=90$ is positive.`, evidence: [passage('Decay estimates, proof of Lemma 4.2', 'intertwiner.tex#L86-L91')] },
        { moveId: 'w-power', note: tex`The rate 10 is the constant in the bound on $\|S^n\|$.`, evidence: [P33] }
      ]
    }
  ]
}
