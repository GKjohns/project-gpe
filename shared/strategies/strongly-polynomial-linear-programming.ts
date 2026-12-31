// The strategy of "Strongly polynomial linear programming", for Theorem 1 (the later theorems on complementarity, contractions
// and games reuse its parts and are not drawn). Model-written and checked against the TeX, mainly lp.tex §3 (the algorithm and
// the proof of Theorem 1), calibration.tex, compression.tex and prices.tex.
// Statement text is never repeated here: it comes from the digest through `nodeId`. Bump `version` when ids change.
import type { Evidence, Strategy } from '../strategy'

const tex = String.raw
const node = (nodeId: string, locator: string): Evidence => ({ basis: 'paper', nodeId, locator })
const passage = (locator: string, sourceRef: string): Evidence => ({ basis: 'paper', locator, sourceRef })
const reading = (locator: string): Evidence => ({ basis: 'interpretation', locator })

const T1 = node('thm-lp', 'Theorem 1')
const T2 = node('thm-prices', 'Theorem 2')
const T3 = node('thm-cal', 'Theorem 3')
const T4 = node('thm-compression', 'Theorem 4')
const L31 = node('lem-mid', 'Lemma 3.1')
const L41 = node('lem-projection', 'Lemma 4.1')
const L51 = node('lem-dissociated', 'Lemma 5.1')
const L52 = node('lem-extend', 'Lemma 5.2')
const L53 = node('lem-peel', 'Lemma 5.3')
const L61 = node('lem-leaf', 'Lemma 6.1')
const L62 = node('lem-gain', 'Lemma 6.2')
const L63 = node('lem-transfer-p', 'Lemma 6.3')
const L64 = node('lem-charge', 'Lemma 6.4')
const SIDES = passage('Which side contains a witness?, §2.1', 'overview.tex#L9-L38')
const FARKAS = passage('Opening of §3', 'lp.tex#L3-L23')
const LIFT = passage('The common lift, §4.3', 'calibration.tex#L142-L187')
const CAL_PROOF = passage('Completion of the proof of Theorem 3', 'calibration.tex#L226-L268')
const TEST = node('claim-thm-lp-1', 'Testing one side, §3.2')
const DECIDE = node('claim-thm-lp-2', 'Deciding all coordinates, §3.2')
const RECOVER = node('claim-thm-lp-3', 'Recovering one circuit, §3.2')
const LP_PROOF = passage('Proof of Theorem 1, §3.3', 'lp.tex#L177-L231')

export const stronglyPolynomialLinearProgramming: Strategy = {
  manuscriptId: 'Strongly-polynomial-linear-programming-November-24-2026',
  version: '1',
  question: 'How can a linear program be solved in a number of steps that depends only on its dimensions, however large or fine its coefficients are?',
  target: tex`A deterministic strongly polynomial algorithm takes any real $A,b,c$ and returns, for $\max\{c^\top x:Ax\le b\}$, a strictly complementary optimal pair, or a feasible point with an improving ray, or a certificate of infeasibility.`,
  targetRef: 'Theorem 1',
  form: 'Reduction to signs, then a search',
  summary: 'Feasibility becomes a yes-or-no question for each coordinate. Rescaling gives partly reliable answers at a cost free of the input size, and a search over scales combines them into all the correct ones.',
  reading: 'The steps describe an algorithm. One top step says what has to be found out, the other makes the numbers short enough to find it out. They meet at the sign test, and the first is used again at the end, where signs become a witness and a witness becomes a solution.',

  moves: [
    {
      id: 'sides',
      kind: 'construction',
      title: 'Ask one sign per coordinate.',
      ref: '§2.1',
      obstacle: 'A feasible point and a proof of infeasibility are different objects, and neither has an obvious size bound in terms of the dimensions alone.',
      context: tex`The homogenized slack space is $C=\{(\alpha b-Ax,\alpha)\}\subseteq\mathbb R^N$ with $N=m+1$, where $m$ is the number of inequalities. Its orthogonal complement is $C^\perp=\{(y,-b^\top y):A^\top y=0\}$.`,
      idea: tex`A nonnegative vector in $C$ with positive last entry gives a feasible point. One in $C^\perp$ gives a certificate of infeasibility. By Farkas' lemma, for each coordinate $i$ exactly one of the two spaces contains a nonnegative vector positive at $i$. Call that space the side of $i$.`,
      outcome: tex`Feasibility is the side of one coordinate. A witness can be taken to be a circuit, a nonzero vector of the space whose support (its set of nonzero positions) contains no smaller support.`,
      remaining: 'An essential entry of the witness can be arbitrarily small next to the others, so it can be invisible at any fixed precision.',
      evidence: [SIDES, FARKAS]
    },
    {
      id: 'compress',
      kind: 'construction',
      title: 'Give huge logarithms short names.',
      ref: 'Thm. 4',
      statementNodeId: 'thm-compression',
      obstacle: tex`Ratios of circuit entries are ratios of minors (subdeterminants) of a basis matrix. Their logarithms $\ell_u$, one per nonzero minor $u$, can be arbitrarily far apart even in a fixed dimension. There can be exponentially many of them.`,
      idea: tex`Answer requests one minor at a time. Replace $\ell_u$ by a short rational $f_u$ that keeps the sign of every integer combination with small coefficients, up to a tiny change in the $\ell_u$. If a request does not fit the scales in use, start again with a larger set of reference minors. A counting argument allows this only polynomially often.`,
      outcome: tex`Rationals $f_u$ whose size is bounded in terms of the number of columns $d$ and a precision $K$ alone. Between restarts they extend to all nonzero minors at once. Some $g$ with $|g_u-\ell_u|\le2^{-K}$ gives every integer affine form of coefficient norm at most $2^K$ the same sign as $f$.`,
      remaining: 'These are comparisons between minors. They still have to say something about circuits after rescaling.',
      evidence: [T4, passage('Why few scales suffice, §2.2', 'overview.tex#L151-L177')],
      detail: {
        moves: [
          {
            id: 'cmp-count',
            kind: 'claim',
            title: 'Few logarithms are independent',
            ref: 'Lemma 5.1',
            statementNodeId: 'lem-dissociated',
            obstacle: 'Exponentially many minors could in principle need exponentially many unrelated scales.',
            idea: tex`Suppose the subset sums of $k$ logarithms are pairwise more than $2$ apart. Then the $2^k$ products of minors more than double in sorted order, so their $2^{2^k}$ subset sums are all distinct. But these are values of integer polynomials of bounded degree and coefficients in the matrix entries, and there are not that many.`,
            outcome: tex`Such a set, called dissociated, has fewer than $D=(d+1)^6$ elements.`,
            evidence: [L51]
          },
          {
            id: 'cmp-scales',
            kind: 'construction',
            title: 'Split off common scales',
            ref: 'Lemma 5.3',
            statementNodeId: 'lem-peel',
            obstacle: 'The reference logarithms can differ by any factor, so no single unit describes them all with small integers.',
            idea: 'Use lattice reduction to approximate all of them at once by integer multiples of one scale. Subtract and repeat on the much smaller remainder.',
            outcome: tex`At most $|J|$ positive scales $\lambda_1,\lambda_2,\dots$ for the current reference set $J$. The integer digits are bounded and each remainder is a small fraction of the last scale.`,
            evidence: [L53]
          },
          {
            id: 'cmp-request',
            kind: 'claim',
            title: 'Answer or enlarge the set',
            ref: '§5.4',
            statementNodeId: 'claim-thm-compression-2',
            obstacle: 'A newly requested logarithm may not be expressible in the current scales.',
            idea: tex`Search for its digits one scale at a time. If they exist, replace the true scales by powers of a fixed integer $B$ to get $f_u$. If not, the new logarithm is far from every signed subset sum on $J$, so it can join $J$, and the procedure restarts.`,
            outcome: tex`Every request yields a short $f_u$ or a restart, with at most $D-1$ restarts in all. On the answered set the signs of $f$ and $g$ agree for integer forms up to a large coefficient bound $M$.`,
            evidence: [node('claim-thm-compression-1', 'Proof of Theorem 4, digit expansions'), node('claim-thm-compression-2', 'Proof of Theorem 4, failed requests'), node('claim-thm-compression-3', 'Proof of Theorem 4, successful requests')]
          },
          {
            id: 'cmp-extend',
            kind: 'claim',
            title: 'Extend to unseen minors',
            ref: 'Lemma 5.2',
            statementNodeId: 'lem-extend',
            obstacle: 'A later argument involves minors the algorithm never looked at.',
            idea: tex`Every logarithm is within $2$ of a signed subset sum on a maximal dissociated set. So the missing values depend on fewer than $D$ unknowns. Whether these unknowns can be chosen is a system of linear inequalities, and Lemma 4.1 says its feasibility is the same at $f$ and at $g$.`,
            outcome: tex`One assignment of short rationals to all nonzero minors. It is proved to exist and never computed.`,
            evidence: [L52, L41]
          },
          {
            id: 'cmp-arith',
            kind: 'claim',
            title: 'Avoid exact logarithms',
            ref: '§5.5',
            statementNodeId: 'claim-thm-compression-6',
            obstacle: 'The model of computation has no logarithm, and testing signs through powers of minors can create very large numbers.',
            idea: tex`Round a logarithm to a grid when it is small. When one is very large, compare products of powers instead. For rational data, a logarithm that large shows the input itself is long, which pays for the long intermediate numbers.`,
            outcome: 'The step count is polynomial in the dimension and the precision. On rational input the bit lengths stay polynomial in the input length.',
            evidence: [node('claim-thm-compression-5', 'Proof of Theorem 4, determining the proxy'), node('claim-thm-compression-6', 'Proof of Theorem 4, evaluating an affine form')]
          }
        ],
        transitions: [
          {
            id: 'cmp-t1',
            from: ['cmp-count', 'cmp-scales'],
            to: 'cmp-request',
            kind: 'applies',
            label: 'few failures',
            question: 'Why can this restart only a few times?',
            explanation: tex`The scales are chosen so that any logarithm within $2$ of a signed subset sum on $J$ has digits. So a failed request proves that $J$ together with the new index is still dissociated. Each restart adds one element to $J$, and Lemma 5.1 caps its size below $D$.`,
            evidence: [node('claim-thm-compression-2', 'Proof of Theorem 4, failed requests'), L51]
          },
          {
            id: 'cmp-t2',
            from: ['cmp-count', 'cmp-request'],
            to: 'cmp-extend',
            kind: 'applies',
            label: 'same signs on answers',
            question: 'What does a finished run of requests supply?',
            explanation: tex`The first nonzero digit of an integer combination decides its sign, both with the true scales and with powers of $B$. If every digit is zero, the two values are equal. This gives agreement of signs on the answered set $S$ up to the bound $M$. $M$ was chosen as exactly what Lemma 5.2 needs in order to eliminate fewer than $D$ unknowns, a number that again comes from Lemma 5.1.`,
            evidence: [node('claim-thm-compression-3', 'Proof of Theorem 4, successful requests'), L52]
          },
          {
            id: 'cmp-t3',
            from: ['cmp-scales', 'cmp-request'],
            to: 'cmp-arith',
            kind: 'transforms',
            label: 'sign tests',
            question: 'What is still missing for an algorithm?',
            explanation: tex`Finding the scales and the digits of a request assumes access to signs of integer forms in proxies $v_u$ within a small error $\eta$ of the logarithms. The last part of the section constructs such proxies and carries out the sign tests with ordinary arithmetic and comparisons on the matrix entries. The bounds on scales and digits limit the coefficients in these tests, and Lemma 5.1 limits how many scales there are, so one cutoff between small and large logarithms can be fixed in advance.`,
            evidence: [passage('Setup of §5', 'compression.tex#L18-L28'), passage('Implementing the sign tests, §5.5', 'compression.tex#L305-L369')]
          }
        ]
      }
    },
    {
      id: 'calibrate',
      kind: 'construction',
      title: 'Rescale without huge numbers.',
      ref: 'Thm. 3',
      statementNodeId: 'thm-cal',
      obstacle: tex`Multiplying coordinate $i$ by $2^{-p_i}$ in $C$ and by $2^{p_i}$ in $C^\perp$ can bring a small entry into view. The number $p_i$ is called a price. But entry ratios can have any magnitude, and even a price with few bits can make $2^{p_i}$ far too long to write down.`,
      idea: tex`Run elimination on a basis of $W=C\times C^\perp$, choosing pivots with the short substitutes $f$. Then prove that some true rescaling $D$ exists for which the computed rows are nearly right. One $D$ must serve every circuit at that query.`,
      outcome: tex`For each queried price vector $p$, a short rational matrix $B$ close to a well-behaved basis of $WD$. Every circuit gets integer demands $a_s\in[1,R]$, one for each slot $s=(i,h)$ in its support, where $h=+1$ on the $C$ side and $-1$ on the $C^\perp$ side. They are the same for all queries since the last restart. Where $a_s-hp_i$ is largest on a circuit, its rescaled entry is at least $\frac13$ of its largest entry.`,
      remaining: 'The algorithm sees only the matrix B. It does not know the circuits, their demands or D.',
      evidence: [T3, LIFT, CAL_PROOF]
    },
    {
      id: 'label',
      kind: 'claim',
      title: 'Read off partly reliable signs.',
      ref: '§3.2',
      statementNodeId: 'claim-thm-lp-1',
      obstacle: tex`At one price vector, the witness for coordinate $i$ may still be tiny there. Then no test at that scale can be trusted, and nothing shows which answers are the bad ones.`,
      idea: tex`For each $i$ solve a small linear program with an ordinary polynomial-time method: is there a bounded combination of rows of $B$ that is nearly nonnegative and at least $\frac14$ at the positive copy of $i$? Label $i$ with $+$ if so, with $-$ if not. The input to this program is short, so its cost does not depend on the original numbers.`,
      outcome: tex`A label for every coordinate. For every nonnegative circuit, the label is the correct side $h$ at each coordinate $i$ where the circuit has maximal surplus $a_s-hp_i$. Here $a_s$ is its demand at $s=(i,h)$ and $p_i$ the price. Other labels may be wrong.`,
      remaining: 'Correct signs at a few unknown coordinates, different ones for each query. They have to be combined.',
      evidence: [TEST, L31, DECIDE]
    },
    {
      id: 'prices',
      kind: 'claim',
      title: 'Search until every demand is met.',
      ref: 'Thm. 2',
      statementNodeId: 'thm-prices',
      obstacle: tex`Only the maximal coordinates of an unknown hypothesis are labeled reliably. There are exponentially many possible hypotheses, so they cannot be tracked one by one.`,
      idea: tex`Let many simple experts, each guessing the demands on four slots, bet on the labels at market prices. Experts who agree with a consistent hypothesis gain on average while many of its demands are missed. Total wealth cannot grow, so this must stop. Recursive calls make the labels informative on more than the single largest surplus.`,
      outcome: tex`One vector $x$ with $hx_i\ge a_s$ for every slot $s=(i,h)$ of every hypothesis consistent with all the answers. The bit time is polynomial in the number $N$ of coordinates and in $\log(R+1)$.`,
      remaining: 'The theorem is about abstract hypotheses. Its output is a list of numbers, not yet a feasible point.',
      evidence: [T2, passage('Learning all demands from extremal labels, §2.3', 'overview.tex#L187-L244')],
      detail: {
        moves: [
          {
            id: 'pr-market',
            kind: 'construction',
            title: 'Set prices by a market',
            ref: '§6.1',
            statementNodeId: 'claim-thm-prices-1',
            obstacle: 'Prices must be chosen before the labels are known, yet no answer should make the experts richer in total.',
            idea: tex`Each expert bets on the slot with its largest utility, or abstains. Choose prices that minimize the wealth-weighted sum of maximal utilities. At a minimum, bets on the two signs of a coordinate can be balanced.`,
            outcome: 'Whatever the labels are, updating wealth by the gains never increases the total, even when ties are settled against every expert.',
            evidence: [node('claim-thm-prices-1', 'A market for feedback, equation in §6.1')]
          },
          {
            id: 'pr-amplify',
            kind: 'construction',
            title: 'Let a recursive call do the labeling',
            ref: '§6.2',
            statementNodeId: 'claim-thm-prices-2',
            obstacle: 'Labels are guaranteed only at the largest surplus, which a random guess will usually miss.',
            idea: tex`From a proposal $y$, call a child that returns prices $x$, and use the sign of $x_i-y_i$ as feedback at $y$, with the label at $x$ breaking ties. If the child has pushed all surpluses down to a threshold $t'$, this feedback is right on every slot whose surplus at $y$ is at least $t'$.`,
            outcome: tex`Correct feedback on a whole upper fraction of the slots. Slots that keep violating the threshold gain weight, so after $O(1+\log N)$ levels the median of the proposals succeeds by itself.`,
            evidence: [node('claim-thm-prices-2', 'Amplifying the feedback, §6.2'), node('claim-thm-prices-3', 'Assigning thresholds, §6.2'), L61]
          },
          {
            id: 'pr-four',
            kind: 'claim',
            title: 'Four guessed slots are enough',
            ref: 'Lemma 6.2',
            statementNodeId: 'lem-gain',
            obstacle: 'An expert for each full hypothesis would be too many.',
            idea: tex`Call a probe heavy if many slots by weight exceed the current threshold. In a heavy probe with a successful child, slots of weight at least $3/16$ get correct feedback. Four independent draws hit them with probability above one half.`,
            outcome: tex`Averaged over the experts that match the hypothesis, the log of the wealth factor is at least $1/256$ in a heavy probe and at least $0$ in a light one, if the child succeeds.`,
            evidence: [L62]
          },
          {
            id: 'pr-invest',
            kind: 'claim',
            title: 'Make failed calls pay',
            ref: 'Lemma 6.4',
            statementNodeId: 'lem-charge',
            obstacle: tex`Insisting that all children succeed would need about $\log|E|$ children per node, for a pool $E$ of experts. With logarithmic depth the tree is then too large.`,
            idea: 'Use a constant number of children below the root and invest a small share of wealth in each. Show that a failed child returns so much wealth to suitable experts that it covers the losses from its bad feedback.',
            outcome: tex`A failed node forces a large average return. At the root every expert starts with wealth one and the total never exceeds $|E|$, so the root cannot fail.`,
            evidence: [L64, L63, node('claim-thm-prices-6', 'Proof of Theorem 2, the root cannot fail')]
          },
          {
            id: 'pr-run',
            kind: 'claim',
            title: 'Run it in polynomial time',
            ref: '§6.6',
            statementNodeId: 'claim-thm-prices-10',
            obstacle: tex`The number of experts is polynomial in $R$, but $R$ itself can be exponential in the dimension.`,
            idea: 'Group experts that have behaved alike so far. Each group is a set of integer points in at most five dimensions, cut out by simple inequalities, so its size and sums can be computed directly. Find the market prices with the ellipsoid method.',
            outcome: tex`$O(N^{60}\log(NR+1))$ probes, half-integral prices of polynomial length, and bit time polynomial in $N$ and $\log(R+1)$.`,
            evidence: [node('claim-thm-prices-7', 'Running the markets, probe count'), node('claim-thm-prices-8', 'Running the markets, prices at vertices'), node('claim-thm-prices-9', 'Running the markets, cells of experts'), node('claim-thm-prices-10', 'Running the markets, the minimizer')]
          }
        ],
        transitions: [
          {
            id: 'pr-t1',
            from: ['pr-amplify'],
            to: 'pr-four',
            kind: 'applies',
            label: 'many slots are right',
            question: 'Why does the threshold help a small expert?',
            explanation: tex`An expert subtracts its guess of the current threshold from its bids and abstains if nothing is left. In a heavy probe the child's threshold is higher than the parent's, and feedback is right on all slots at or above it. So an expert that has drawn one of those slots bets on it or on a larger one, and wins.`,
            evidence: [L62, passage('Betting on a few slots, §6.3', 'prices.tex#L229-L276')]
          },
          {
            id: 'pr-t2',
            from: ['pr-market', 'pr-amplify', 'pr-four'],
            to: 'pr-invest',
            kind: 'bounds',
            label: 'gains against a cap',
            question: 'Why must the search succeed?',
            explanation: tex`Two bounds collide. The market keeps total wealth from growing at every node. Lemma 6.2 makes matching experts gain in every heavy probe with a successful child. A node at the bottom of the tree never fails (Lemma 6.1), which starts the induction. If a node fails, most of its probes were heavy or had a failed child, and both kinds add to the return. Lemma 6.3 compares the weights used at a child with those at its parent, so the child's returns can be counted there.`,
            evidence: [L61, node('claim-thm-prices-4', 'Investing recursively, total wealth'), node('claim-thm-prices-5', 'Profits cover failures, the bonus recursion'), L63, L64]
          },
          {
            id: 'pr-t3',
            from: ['pr-market', 'pr-amplify', 'pr-invest'],
            to: 'pr-run',
            kind: 'transforms',
            label: 'constant branching',
            question: 'What does the investment argument buy?',
            explanation: tex`With a constant number $r=2^{19}+1$ of probes per node below the root and the depth $O(1+\log N)$ fixed by Lemma 6.1, the whole tree is polynomial in $N$. Only the root needs more probes, about $\log|E|$ of them. What remains is to compute the prices that minimize the market's weighted sum, without listing the experts.`,
            evidence: [passage('Probe counts, §6.4', 'prices.tex#L333-L341'), node('claim-thm-prices-7', 'Running the markets, probe count')]
          }
        ]
      }
    },
    {
      id: 'recover',
      kind: 'construction',
      title: 'Turn signs into an exact witness.',
      ref: '§3.2',
      statementNodeId: 'claim-thm-lp-3',
      obstacle: 'Knowing which space holds a witness does not give one. The rescaled data are only approximate.',
      idea: tex`Work in the space on the correct side of the target coordinate $i$. Go through the other coordinates and try to set each to zero. Keep the restriction exactly when the side test on the smaller space says a nonnegative vector positive at $i$ is still there.`,
      outcome: tex`At the end the space is a line. Linear algebra on the original input gives its generator, which is an exact witness circuit.`,
      remaining: 'This settles feasibility. An optimum still has to be found.',
      evidence: [RECOVER, FARKAS]
    },
    {
      id: 'conclude',
      kind: 'conclusion',
      title: 'Solve optimization as feasibility.',
      ref: 'Thm. 1',
      statementNodeId: 'thm-lp',
      obstacle: 'The theorem asks for an optimal pair that is strictly complementary, or a proof that the program is infeasible or unbounded.',
      idea: tex`Ask at most three feasibility questions. Is $Ax\le b$ solvable? If so, is there a ray with $Ar\le0$ and $c^\top r>0$? If not, solve one mixed system in $x$ and $y$: primal and dual feasibility, $b^\top y=c^\top x$, and $b-Ax+y>0$.`,
      outcome: tex`One of the three certificates, exactly, in a number of steps polynomial in $m$ and $n$. An infeasibility certificate has at most $1+\operatorname{rank}A$ nonzero entries.`,
      remaining: 'Nothing for Theorem 1. The paper uses the same price search for monotone complementarity problems and for contractions in max norm.',
      evidence: [T1, node('claim-thm-lp-4', 'Proof of Theorem 1, feasibility'), node('claim-thm-lp-5', 'Proof of Theorem 1, optimality'), passage('Other uses of the price theorem, §2.3', 'overview.tex#L246-L257')]
    }
  ],

  transitions: [
    {
      id: 't-calibrate',
      from: ['compress'],
      to: 'calibrate',
      kind: 'applies',
      label: 'compress its minors',
      question: 'Why are short substitutes for the minors enough?',
      explanation: tex`Theorem 3 holds for any subspace $W$ on paired coordinates. Here the spaces $C$ and $C^\perp$ are put side by side as $W=C\times C^\perp$, with two "slots" $(i,+)$ and $(i,-)$ for each coordinate. Both elimination rows and circuits of $W$ are vectors of minors of one basis matrix $B_0$. So one set of substitutes serves both.

The algorithm computes with $f$ and the queried prices $p$. The proof then looks for prices $\widehat p$ at which the true minors give nearly the same ratios. This is a system of linear inequalities in $\widehat p$, with the logarithms as parameters. It is solvable at $f$, by $\widehat p=p$. Theorem 4 carries this over to values $g$ within $2^{-K}$ of the true logarithms, which is close enough.`,
      matchHeads: ['Supplied by Theorem 4', 'Required by Theorem 3'],
      matches: [
        {
          supplied: tex`A procedure for the nonzero minors of any real $r\times d$ matrix with $r\le d$`,
          required: tex`The nonzero minors of $B_0$, a row basis of $W$ on the $2N$ slots`,
          evidence: [T4, passage('The calibration procedure, §4.4', 'calibration.tex#L189-L217')]
        },
        {
          supplied: tex`$f$ and $g$ give the same sign to every integer affine form of coefficient norm at most $2^K$`,
          required: tex`The system for $\widehat p$ is solvable at $g$ because it is solvable at $f$`,
          note: tex`Eliminating the $N$ unknown prices leaves forms of norm at most $(N+1)A^{N+1}$ (Lemma 4.1), where $A$ depends only on the precision $P$. $K$ is chosen so that $2^K$ is at least this.`,
          evidence: [T4, L41, LIFT]
        },
        {
          supplied: tex`$|g_u-\ell_u|\le2^{-K}$ for every nonzero minor $u$`,
          required: tex`True rescaled entry ratios agree with the computed ones to within the precision $2^{-P}$`,
          evidence: [T4, LIFT]
        },
        {
          supplied: 'One assignment for all minors, including those never requested',
          required: 'One rescaling that is right for every circuit, including those the algorithm never meets',
          note: 'The algorithm requests only the minors met while choosing pivots.',
          evidence: [T4, LIFT]
        },
        {
          supplied: tex`Numerators and a common denominator bounded by a known $F$, and one assignment for all answers since the last restart`,
          required: tex`Integer demands in $[1,R]$ that do not change between queries`,
          note: tex`Take $R=4F$ and $a_s=1+F+\lfloor f_{u(s)}\rfloor$.`,
          evidence: [T4, CAL_PROOF]
        },
        {
          supplied: tex`At most polynomially many restarts in $d$`,
          required: 'At most polynomially many restarts in total',
          evidence: [T4, T3]
        }
      ],
      conclusion: tex`So the rescaling $D$ exists, though its entries may be enormous. Only $B$ is computed, and $B$ is short.`,
      evidence: [T3, LIFT, CAL_PROOF, passage('Cofactors for elimination and for circuits, §4.1', 'calibration.tex#L11-L56')]
    },
    {
      id: 't-label',
      from: ['sides', 'calibrate'],
      to: 'label',
      kind: 'applies',
      label: 'visible entries',
      question: 'Why can the test not be fooled at a visible entry?',
      explanation: tex`Take a nonnegative circuit on side $h$ and a coordinate $i$ where its surplus is maximal. After rescaling, its entry there is at least $\frac13$ of its largest. If $h=+$, this circuit passes the test, since the approximation error is far smaller than the gap between $\frac13$ and $\frac14$.

If $h=-$, the circuit is large at the negative copy $(i,-)$ instead, and the test for $+$ must fail. In the true space every vector $v$ satisfies $\sum_i v_{i+}v_{i-}=0$, because $C$ and $C^\perp$ are orthogonal. If another nearly nonnegative combination were large at $(i,+)$, the midpoint of the two would break this identity by more than the error allows (Lemma 3.1).`,
      evidence: [T3, SIDES, L31, TEST, DECIDE]
    },
    {
      id: 't-search',
      from: ['calibrate', 'label'],
      to: 'prices',
      kind: 'applies',
      label: 'circuits as hypotheses',
      question: 'Do these labels meet the hypotheses of the price search?',
      explanation: tex`Theorem 2 knows nothing about linear programs. It speaks of hypotheses: a set $S$ of slots $s=(i,h)$ with integer demands $a_s$. A hypothesis is consistent if the label at $i$ was $h$ whenever $a_s-hp_i$ was maximal on $S$ and nonnegative.

Each nonnegative circuit gives one such hypothesis. Its demands come from Theorem 3, and the labels are correct where that hypothesis needs them. The algorithm never learns which ones, and does not need to: the output serves all consistent hypotheses at once.`,
      matchHeads: ['Supplied by §3.2', 'Required by Theorem 2'],
      matches: [
        {
          supplied: tex`The support of a nonnegative circuit on side $h$, as slots $(i,h)$`,
          required: tex`A nonempty set $S\subseteq[N]\times\{-1,+1\}$`,
          evidence: [DECIDE, T2]
        },
        {
          supplied: tex`Integer demands in $[1,R]$, the same for all answers since the last restart`,
          required: tex`One fixed choice of integer demands in $[-R,R]$ for the whole run`,
          note: 'When calibration restarts, a new price search begins. Only the last, uninterrupted run is used.',
          evidence: [T3, T2, TEST]
        },
        {
          supplied: tex`The label is $h$ at every slot of the circuit where the surplus is maximal`,
          required: tex`The label is $h$ at every maximal slot whenever that surplus is at least $0$`,
          note: 'The supplied statement holds whatever the sign of the surplus, so it is stronger than needed.',
          evidence: [DECIDE, T2]
        },
        {
          supplied: 'A label for every coordinate at any rational price vector, or a restart',
          required: tex`A label vector in $\{-1,+1\}^N$ for each query $p\in\mathbb Q^N$`,
          evidence: [TEST, T2]
        },
        {
          supplied: tex`A bound $R=2^{\mathrm{poly}(N,P)}$ known at the start, where $P$ is the precision`,
          required: tex`$R$ as input, with running time polynomial in $N$ and $\log(R+1)$`,
          note: tex`$P$ is polynomial in $N$, so $\log R$ is too. The size of $A,b,c$ does not enter.`,
          evidence: [T3, T2, passage('Choice of parameters, §3.2', 'lp.tex#L93-L98')]
        }
      ],
      conclusion: tex`So $hx_i\ge a_s\ge1$ on every slot of every nonnegative circuit. Every coordinate lies in the support of a witness circuit, hence the sign of $x_i$ is its side.`,
      evidence: [DECIDE, T2]
    },
    {
      id: 't-recover',
      from: ['sides', 'prices'],
      to: 'recover',
      kind: 'applies',
      label: tex`sign of $x_i$ is the side`,
      question: 'What do the returned prices tell us?',
      explanation: tex`All demands from Theorem 3 are at least one, so a met demand on slot $(i,h)$ makes $x_i$ nonzero with sign $h$. Since every coordinate has a witness circuit, one run decides the side of all coordinates. This decision is then used as a subroutine. It is repeated for each trial restriction, always starting from the original input.

The argument that lets a witness be a circuit also shows that the last space is a line: a second independent direction would allow one more coordinate to be set to zero.`,
      evidence: [FARKAS, DECIDE, RECOVER, reading('Calling the side decision a subroutine is our wording')]
    },
    {
      id: 't-conclude',
      from: ['sides', 'recover'],
      to: 'conclude',
      kind: 'reduces',
      label: 'solves feasibility',
      question: 'How does feasibility with witnesses give an optimum?',
      explanation: tex`A witness at the last coordinate of $C$, divided by that coordinate, gives a point with $Ax\le b$. A witness in $C^\perp$ gives $y\ge0$ with $A^\top y=0$ and $b^\top y<0$. Strict inequalities are handled by scaling, so mixed systems can be solved as well.

If the program is feasible and has no improving ray, duality and strict complementarity guarantee that the mixed system for an optimal pair has a solution. Its equation $b^\top y=c^\top x$ makes the duality gap zero, so any solution is optimal.`,
      evidence: [LP_PROOF, node('claim-thm-lp-4', 'Proof of Theorem 1, feasibility'), node('claim-thm-lp-5', 'Proof of Theorem 1, optimality')]
    }
  ],

  traces: [
    {
      id: 'size',
      name: 'The size of the numbers',
      about: 'How the magnitude of the input disappears from the step count.',
      stops: [
        { moveId: 'compress', note: tex`Logarithms of any size are replaced by rationals with numerators at most $F=2^{\mathrm{poly}(d,K)}$, whatever the input.`, evidence: [T4] },
        { moveId: 'calibrate', note: tex`$F$ becomes the demand bound $R=4F$, which is $2^{\mathrm{poly}(N,P)}$.`, evidence: [passage('The calibration procedure, §4.4', 'calibration.tex#L191-L192'), T3] },
        { moveId: 'label', note: tex`The test programs have short rational data, so an ordinary polynomial-time LP method is enough.`, evidence: [passage('The label test, §3.2', 'lp.tex#L106-L109')] },
        { moveId: 'prices', note: tex`The search costs a polynomial in $N$ and $\log(R+1)$, hence in $N$ alone once $P$ is fixed by $N$.`, evidence: [T2, DECIDE] },
        { moveId: 'recover', note: 'The witness is computed from the original numbers by linear algebra, in a polynomial number of steps.', evidence: [RECOVER] }
      ]
    }
  ]
}
