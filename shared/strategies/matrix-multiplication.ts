// The strategy of "An Upper Bound of 9/4 for the Matrix Multiplication Exponent". Model-written and checked against the
// TeX, mainly the closing proof of Theorem 1.1 (paper.tex, L652–688) and the paper's own route in §1. Statement text is
// never repeated here: it comes from the digest through `nodeId`. Prose is editorial; every entry points at what it
// rests on. Bump `version` when ids change.
import type { Evidence, Strategy } from '../strategy'

const tex = String.raw
const node = (nodeId: string, locator: string): Evidence => ({ basis: 'paper', nodeId, locator })
const passage = (locator: string, lines: string): Evidence => ({ basis: 'paper', locator, sourceRef: `paper.tex#${lines}` })
const reading = (locator: string): Evidence => ({ basis: 'interpretation', locator })

const T11 = node('thm-main', 'Theorem 1.1')
const D21 = node('def-character', 'Definition 2.1')
const L22 = node('lem-existence', 'Lemma 2.2')
const L23 = node('lem-interpolation', 'Lemma 2.3')
const P31 = node('prop-separation', 'Proposition 3.1')
const C32 = node('cor-entropy', 'Corollary 3.2')
const L41 = node('lem-concavity', 'Lemma 4.1')
const L42 = node('lem-tripling', 'Lemma 4.2')
const L51 = node('lem-growth', 'Lemma 5.1')
const LA1 = node('lem-multiplicativity', 'Lemma A.1')
const ROUTE = passage('Route to the exponent, §1', 'L113-L132')
const NU = passage('Equation (2.2), §2', 'L172-L182')
const DOT = passage('Dot-product exponents, §2.1', 'L204-L234')
const RANK = passage('Equation (4.2), §4', 'L394-L406')
const PROFILE = passage('Equations (4.3)–(4.5), §4', 'L408-L431')
const COMPARE = passage('Proof of Theorem 1.1, comparing growth rates', 'L653-L660')
const DETECT = passage('Proof of Theorem 1.1, the detecting character', 'L662-L670')
const ALGORITHM = passage('Proof of Theorem 1.1, the recursive algorithm', 'L672-L687')

export const matrixMultiplication: Strategy = {
  manuscriptId: 'Matrix-Multiplication-Nine-Fourths-October-2-2026',
  version: '1',
  question: tex`How can facts about multiplying polynomials limit the cost of multiplying large matrices?`,
  target: tex`For every $\varepsilon>0$, two $n\times n$ complex matrices can be multiplied using $O_\varepsilon(n^{9/4+\varepsilon})$ arithmetic operations. In particular $\omega\le9/4$.`,
  targetRef: 'Theorem 1.1',
  form: 'Reduction, then a growth comparison',
  summary: 'The paper reduces the exponent to a bound on every numerical invariant of a certain kind. It then argues that each invariant, measured on polynomial multiplication, must grow quickly, while the known rank of polynomial multiplication caps that growth.',
  reading: 'The first step says what has to be bounded. The middle steps work with one arbitrary invariant and derive two inequalities for it from the same tool. The last step compares a lower and an upper bound, then uses the first step again to return to matrices.',

  moves: [
    {
      id: 'reduce',
      kind: 'claim',
      title: 'Bound every tensor character.',
      ref: 'Lemma 2.2',
      statementNodeId: 'lem-existence',
      obstacle: tex`The tensor $T_n$ encodes $n\times n$ matrix multiplication, and its rank $R(T_n)$ is the least number of scalar products needed. The exponent $\nu=\inf_n\log_nR(T_n)$ concerns the best algorithm at every size. An upper bound seems to call for an explicit algorithm.`,
      idea: tex`Use Strassen's spectral viewpoint, which the paper cites together with Christandl, Vrana and Zuiddam. A tensor character $\lambda$ is a number attached to each tensor that adds on direct sums, multiplies on tensor products, never increases under linear substitution, and equals 1 on a single product. For integers $d\ge2$ and $0\le k<d^\nu$, Lemma 2.2 gives a character with $\lambda(T_d)\ge k$.`,
      outcome: tex`If every character satisfies $\lambda(T_d)\le d^{9/4}$, then $\nu\le9/4$. For each character, $\lambda(T_d)=d^{3t}$ for some $t>0$, so the goal becomes $t\le3/4$.`,
      remaining: tex`An upper bound on $t$ that holds for all characters.`,
      evidence: [L22, D21, NU, DOT, ROUTE],
      detail: {
        moves: [
          {
            id: 'ex-states',
            kind: 'construction',
            title: 'Drop multiplicativity for now',
            ref: 'Eq. (A.1)',
            statementNodeId: 'claim-lem-existence-1',
            obstacle: 'Being multiplicative is not a linear condition, so linear separation cannot produce it directly.',
            idea: tex`Look at states: normalized, additive maps that respect restriction but need not be multiplicative. Ask for the whole family $\lambda(T_ds)\ge k\lambda(s)$, one inequality for each tensor $s$.`,
            outcome: tex`A set $\mathcal K$ of states cut out by closed affine conditions inside a product of bounded intervals. It is compact and convex, but it might be empty.`,
            evidence: [node('claim-lem-existence-1', 'Proof of Lemma 2.2, the set of states'), passage('Equation (A.1), Appendix A', 'L704-L724'), reading('The remark on linear separation is ours')]
          },
          {
            id: 'ex-catalyst',
            kind: 'claim',
            title: 'Emptiness would give a trade',
            ref: 'Eq. (A.2)',
            statementNodeId: 'claim-lem-existence-3',
            obstacle: tex`That $\mathcal K$ is empty is a statement about infinitely many conditions.`,
            idea: tex`By compactness, finitely many conditions already conflict. Separation in finite dimension, with integer data, turns the conflict into an identity with nonnegative integer coefficients.`,
            outcome: tex`Tensors $D$ and $s\ne0$ and an integer $m>0$ with $D+ks\ge D+m+T_ds$, where $A\ge B$ means that $B$ is a restriction of $A$. With $D$ on hand, $k$ copies of $s$ can be traded for $T_ds$.`,
            evidence: [node('claim-lem-existence-2', 'Proof of Lemma 2.2, the finite certificate'), node('claim-lem-existence-3', 'Proof of Lemma 2.2, equation (A.2)')]
          },
          {
            id: 'ex-exclude',
            kind: 'exclusion',
            title: 'Repeat the trade cheaply',
            ref: 'Eq. (A.3)',
            statementNodeId: 'claim-lem-existence-5',
            obstacle: tex`The trade involves two unknown tensors, $D$ and $s$. Their cost has to disappear.`,
            idea: tex`Repeat it $n$ times while paying for $D$ once, then take $j$th powers while keeping a single factor $s$. The $n^j$ scalar copies this yields are themselves turned into one more matrix multiplication.`,
            outcome: tex`In the limit $j\to\infty$, then a second limit, $nk+R(D)\ge nd^\nu$. Dividing by $n\to\infty$ gives $k\ge d^\nu$, against the hypothesis. So $\mathcal K$ is not empty.`,
            evidence: [node('claim-lem-existence-4', 'Proof of Lemma 2.2, equation (A.3)'), node('claim-lem-existence-5', 'Proof of Lemma 2.2, the contradiction')]
          },
          {
            id: 'ex-fixed',
            kind: 'claim',
            title: 'Recover multiplicativity',
            ref: 'Lemma A.1',
            statementNodeId: 'lem-multiplicativity',
            obstacle: tex`A state in $\mathcal K$ need not multiply on tensor products.`,
            idea: tex`For each nonzero tensor $z$, send $\lambda$ to $x\mapsto\lambda(zx)/\lambda(z)$. A state fixed by all these maps is multiplicative. The Schauder–Tychonoff theorem gives a fixed point for one map. Freezing the value $\lambda(z)$ keeps the fixed set convex, so the maps can be handled one after another, and compactness covers all of them.`,
            outcome: tex`A character in $\mathcal K$. Taking $s=1$ in the family of inequalities gives $\lambda(T_d)\ge k$.`,
            evidence: [LA1, node('claim-lem-existence-6', 'Proof of Lemma 2.2, completing the construction')]
          }
        ],
        transitions: [
          {
            id: 'ex-t1',
            from: ['ex-states'],
            to: 'ex-catalyst',
            kind: 'transforms',
            label: tex`suppose $\mathcal K=\varnothing$`,
            question: 'What does an empty set of states give?',
            explanation: tex`This is a temporary assumption, dropped at the next step. All conditions defining $\mathcal K$ are linear with integer coefficients. If no solution exists, a combination of finitely many of them is contradictory, and clearing denominators makes that combination a comparison between actual tensors.`,
            evidence: [node('claim-lem-existence-2', 'Proof of Lemma 2.2, the finite certificate'), node('claim-lem-existence-3', 'Proof of Lemma 2.2, equation (A.2)')]
          },
          {
            id: 'ex-t2',
            from: ['ex-catalyst'],
            to: 'ex-exclude',
            kind: 'excludes',
            label: tex`$D$ is a fixed cost`,
            question: 'Why can the trade be repeated?',
            explanation: tex`The tensor $D$ is on both sides, so it is still there after each trade. Adding the comparison to itself gives $D+nks\ge nT_ds$ for every $n$. Since $s\ge1$, the cost of $D$ is covered by $R(D)$ extra copies of $s$, a number that does not grow with $n$.`,
            evidence: [passage('Proof of Lemma 2.2, ruling out the obstruction', 'L833-L855')]
          },
          {
            id: 'ex-t3',
            from: ['ex-states', 'ex-exclude'],
            to: 'ex-fixed',
            kind: 'applies',
            label: 'nonempty and invariant',
            question: 'Why does the fixed-point lemma apply?',
            explanation: tex`Lemma A.1 needs a nonempty compact convex set of states that the maps $x\mapsto\lambda(zx)/\lambda(z)$ send into itself. Nonemptiness was just shown. Invariance is the reason for asking for all tensors $s$ at once: the inequality for $zs$ becomes the inequality for $s$ after the map.`,
            evidence: [LA1, node('claim-lem-existence-6', 'Proof of Lemma 2.2, completing the construction'), passage('Why the family is invariant, Appendix A', 'L715-L720')]
          }
        ]
      }
    },
    {
      id: 'separate',
      kind: 'construction',
      title: 'Separate shared blocks.',
      ref: 'Cor. 3.2',
      statementNodeId: 'cor-entropy',
      obstacle: tex`The three variable groups of a trilinear form are its legs. Characters add only over blocks with separate variables on all three legs. Useful blocks $T_1,\ldots,T_s$ often have separate variables on two legs and share the first.`,
      idea: tex`Take several copies of the sum, relabel the shared leg by a finite Fourier sum, and use weights to keep only the correct labels (Proposition 3.1). Then apply this to a high tensor power, where the number of blocks is huge.`,
      outcome: tex`For such a sum $T=\sum_iT_i$ of nonzero blocks, every character $\lambda$ and every probability vector $q$: $\lambda(T)\ge e^{p_XH(q)}\prod_i\lambda(T_i)^{q_i}$. Here $H(q)$ is the entropy and $p_X$ is defined by $\lambda(x\sum_{i\le m}y_iz_i)=m^{p_X}$.`,
      remaining: 'Tensors with this block structure whose values are worth comparing.',
      evidence: [C32, P31, L23, passage('Separation and polynomial multiplication, §1', 'L92-L104')],
      detail: {
        moves: [
          {
            id: 'sep-fourier',
            kind: 'construction',
            title: 'Guess a label by Fourier sums',
            ref: 'Eq. (3.2)',
            obstacle: tex`The shared variables $x_a$ carry no record of which block $h$ they are used in.`,
            idea: tex`Take $5M$ copies of a sum of $M$ blocks. Replace each $x_a$ by a sum over tentative labels $g$, and give the other two legs extra indices $u$ and $v$, all with phases from a root of unity of order $5M$. Each phase uses only indices already on its own leg.`,
            outcome: tex`After summing over the copies, exactly the terms with $u-v+2(g-h)=0$ survive.`,
            evidence: [P31, passage('Proof of Proposition 3.1, equation (3.2)', 'L292-L321')]
          },
          {
            id: 'sep-weights',
            kind: 'construction',
            title: 'Penalize wrong labels',
            ref: 'Prop. 3.1',
            statementNodeId: 'prop-separation',
            obstacle: tex`Terms with a wrong label, $g\ne h$, still survive when $u-v$ makes up the difference.`,
            idea: tex`Weight the three variables by $g^2$, $hu-h^2$ and $-hv$. On a surviving term the total is $(g-h)^2$, so the terms of least weight are those with $g=h$, and then $u=v$.`,
            outcome: tex`$5M$ copies of the shared sum degenerate to $M$ fully independent blocks. Each block also carries a dot product of length $M$, left over from $u=v$.`,
            evidence: [P31, passage('Proof of Proposition 3.1, the weights', 'L323-L343')]
          },
          {
            id: 'sep-words',
            kind: 'construction',
            title: 'Take a large power',
            ref: 'Proof of 3.2',
            obstacle: tex`With few blocks, the factor 5 in the number of copies is a real loss.`,
            idea: tex`In the power $T^{\otimes N}$, keep only the words in which block $i$ occurs exactly $Nq_i$ times, for rational $q$. The paper calls this the fixed-frequency counting familiar from tensor-power arguments and cites Le Gall for an example.`,
            outcome: tex`$M=N!/\prod_i(Nq_i)!$ matched blocks that still share the first leg. Each has value $C_N=\prod_i\lambda(T_i)^{Nq_i}$.`,
            evidence: [passage('Proof of Corollary 3.2, fixed frequencies', 'L364-L378'), reading('The remark on the loss is ours')]
          },
          {
            id: 'sep-entropy',
            kind: 'claim',
            title: 'Count blocks as entropy',
            ref: 'Eq. (3.3)',
            statementNodeId: 'cor-entropy',
            obstacle: tex`The separated blocks cost $5M$ copies of the source.`,
            idea: tex`Compare values: $5M\,\lambda(T)^N\ge M^{1+p_X}C_N$. One factor $M$ cancels. The constant 5 vanishes on taking $N$th roots, and Stirling's formula gives $\frac1N\log M\to H(q)$.`,
            outcome: tex`The entropy inequality for rational $q$, and by continuity for all $q$.`,
            evidence: [C32, passage('Proof of Corollary 3.2, cancellation and limit', 'L379-L390')]
          }
        ],
        transitions: [
          {
            id: 'sep-t1',
            from: ['sep-fourier'],
            to: 'sep-weights',
            kind: 'transforms',
            label: 'one linear relation left',
            question: 'Why do these weights add up to a square?',
            explanation: tex`On the surviving terms $u-v=-2(g-h)$. Substituting this into $g^2+hu-h^2-hv$ gives $(g-h)^2$. Without the relation from the Fourier sum, the total would have no fixed sign.`,
            evidence: [passage('Proof of Proposition 3.1, the weights', 'L323-L337'), reading('The last sentence is ours')]
          },
          {
            id: 'sep-t2',
            from: ['sep-weights', 'sep-words'],
            to: 'sep-entropy',
            kind: 'applies',
            label: 'separate all the words',
            question: 'What does separating the words give?',
            explanation: tex`The words of fixed frequency form a sum of $M$ blocks sharing one leg, which is the input of Proposition 3.1. The output consists of $M$ independent blocks, so their values add, and each has an extra factor $M^{p_X}$ from its dot product.

Characters do not increase under degeneration. This is Lemma 2.3, which applies Bini's interpolation argument to characters. So the value of the source is at least that of the output.`,
            evidence: [P31, L23, passage('Proof of Corollary 3.2, the comparison', 'L370-L386')]
          }
        ]
      }
    },
    {
      id: 'profile',
      kind: 'construction',
      title: 'Measure polynomial products.',
      ref: 'Eq. (4.4)',
      context: tex`$C(a,b)$ is the tensor of multiplying two polynomials with $a$ and $b$ coefficients. The profile is $P(a,b)=\bigl(\prod_\pi\lambda_\pi(C(a,b))\bigr)^{1/(6t)}$, over the six permutations $\pi$ of the legs, where $\lambda_\pi$ is $\lambda$ after permuting legs.`,
      obstacle: tex`A character may treat the three legs differently, with three separate exponents $p_X,p_Y,p_Z$: a dot product of length $m$ has value $m^{p_X}$, $m^{p_Y}$ or $m^{p_Z}$, depending on which leg holds its single variable. Only their average $t=(p_X+p_Y+p_Z)/3$ matters for matrices.`,
      idea: tex`Average over all six leg permutations, and normalize by $t$. The entropy inequality for the six characters $\lambda_\pi$ then combines into one with factor $e^{H(q)}$, free of $p_X$. The paper describes products over permuted legs as a standard balancing device and cites Le Gall. Polynomial multiplication is useful here because its rank is known exactly. Evaluation at $a+b-1$ points and interpolation show $R(C(a,b))\le a+b-1$, and the size of the output space shows equality.`,
      outcome: tex`$P$ is positive and symmetric, $P(1,b)=b$, and $P(a,b)\le(a+b-1)^{1/t}$. Applied to all six characters with one $q$, the entropy inequality becomes an inequality for $P$.`,
      remaining: tex`A lower bound for $P(a,a)$ that is the same for every character.`,
      evidence: [PROFILE, RANK, DOT, C32, passage('Combining the six inequalities, proof of Lemma 4.1', 'L503-L515')]
    },
    {
      id: 'concave',
      kind: 'claim',
      title: 'The profile is concave.',
      ref: 'Lemma 4.1',
      statementNodeId: 'lem-concavity',
      obstacle: tex`To compare input lengths $b-1$, $b$ and $b+1$, one tensor must break into $C(a,b+1)$ and $C(a,b-1)$. The breaking has to work for every first input at once, since the first leg is shared.`,
      idea: tex`Double the second input and the output of $C(a,b)$ by a dot product of length 2. Inside each doubled space, written as forms in $u,v$ times a second pair $s,w$, the multiples of the determinant $uw-vs$ form a subspace. Multiplication by any polynomial in $u,v$ preserves it. The subspace and its quotient give the two neighboring lengths.`,
      outcome: tex`$2P(a,b)\ge P(a,b+1)+P(a,b-1)$ for $a\ge1$, $b\ge2$. So for fixed $a$ the steps of $P(a,\cdot)$ never increase.`,
      remaining: tex`Concavity limits how fast $P$ can grow. Something else has to force growth.`,
      evidence: [L41, C32, passage('A determinant filtration, §4.1', 'L433-L440'), reading('The remark on what remains is ours')],
      detail: {
        moves: [
          {
            id: 'con-sequence',
            kind: 'claim',
            title: 'Split along a determinant',
            ref: 'Eq. (4.7)',
            statementNodeId: 'claim-lem-concavity-1',
            obstacle: tex`The doubled space has dimension $2(e+1)$. It should break into spaces of dimensions $e+2$ and $e$, the neighboring lengths.`,
            idea: tex`Let $V_e$ be the forms of degree $e$ in $u,v$, and double it with a second pair $s,w$. Setting $(s,w)=(u,v)$ maps $V_e\otimes\langle s,w\rangle$ onto $V_{e+1}$. Its kernel is $D\,V_{e-1}$ with $D=uw-vs$.`,
            outcome: tex`An exact sequence with quotient $V_{e+1}$ and kernel a copy of $V_{e-1}$. The paper identifies it as the determinant sequence behind the degree-one Clebsch–Gordan construction, citing Kowalski.`,
            evidence: [node('claim-lem-concavity-1', 'Proof of Lemma 4.1, equation (4.7)')]
          },
          {
            id: 'con-triangular',
            kind: 'claim',
            title: 'Every slice is triangular',
            ref: 'Eq. (4.8)',
            statementNodeId: 'claim-lem-concavity-2',
            obstacle: tex`Bases adapted to one multiplier $f$ would be of no use for another.`,
            idea: tex`Multiplication by $f$ commutes with the substitution and sends $Dg$ to $D(fg)$. So the kernel goes to the kernel for every $f$, in one fixed choice of bases.`,
            outcome: tex`The matrix of each $f$ has a zero block from input kernel to output quotient. Its diagonal blocks are the multiplications in $C(a,b+1)$ and $C(a,b-1)$.`,
            evidence: [node('claim-lem-concavity-2', 'Proof of Lemma 4.1, equation (4.8)')]
          },
          {
            id: 'con-blocks',
            kind: 'construction',
            title: 'Remove the mixed block',
            ref: 'Proof of 4.1',
            statementNodeId: 'claim-lem-concavity-3',
            obstacle: tex`One off-diagonal block, from input quotient to output kernel, is usually not zero.`,
            idea: tex`Give the input kernel weight $-1$ and the output kernel weight $+1$, and everything else weight zero. The unwanted block gets weight $+1$ and drops out. The only block of negative weight is the one that is already zero.`,
            outcome: tex`A degeneration to $C(a,b+1)$ and $C(a,b-1)$, sharing the first leg and disjoint on the other two.`,
            evidence: [node('claim-lem-concavity-3', 'Proof of Lemma 4.1, the weights')]
          },
          {
            id: 'con-optimize',
            kind: 'claim',
            title: 'Choose the best weights',
            ref: 'Eq. (4.6)',
            statementNodeId: 'claim-lem-concavity-4',
            obstacle: tex`The entropy inequality gives a weighted geometric mean, and concavity is about a sum.`,
            idea: tex`Use one pair $q=(q_+,q_-)$ for all six leg permutations, and combine them. The maximum of $e^{H(q)}A^{q_+}B^{q_-}$ over $q$ is exactly $A+B$, reached at $q=(A,B)/(A+B)$.`,
            outcome: tex`$2P(a,b)\ge P(a,b+1)+P(a,b-1)$.`,
            evidence: [node('claim-lem-concavity-4', 'Proof of Lemma 4.1, the entropy bound')]
          }
        ],
        transitions: [
          {
            id: 'con-t1',
            from: ['con-sequence'],
            to: 'con-triangular',
            kind: 'applies',
            label: 'at two degrees',
            question: 'Where is the sequence used?',
            explanation: tex`It is used twice: at degree $b-1$ for the second input and at degree $a+b-2$ for the output. Multiplication by $f$, of degree $a-1$, maps the first sequence to the second. That is what makes the blocks line up.`,
            evidence: [passage('Proof of Lemma 4.1, choice of bases', 'L473-L490')]
          },
          {
            id: 'con-t2',
            from: ['con-triangular'],
            to: 'con-blocks',
            kind: 'transforms',
            label: 'the zero block helps',
            question: 'Why is it enough that one block vanishes?',
            explanation: tex`A degeneration keeps the terms of least weight. The weights that push out the mixed block would give the opposite block weight $-1$, and then that block alone would be kept. Because it is zero for every $f$, the least weight is zero and both diagonal blocks remain.`,
            evidence: [passage('Proof of Lemma 4.1, the weights', 'L492-L501'), reading('What a nonzero block would do is our remark')]
          },
          {
            id: 'con-t3',
            from: ['con-blocks'],
            to: 'con-optimize',
            kind: 'bounds',
            label: 'entropy inequality',
            question: 'How do two blocks become an inequality?',
            explanation: tex`The two blocks share the first leg and are disjoint on the others, as Corollary 3.2 requires. It is applied to each of the six characters $\lambda_\pi$. The doubled tensor has value $2^{p}\lambda_\pi(C(a,b))$, with $p=p_X^{(\pi)}$, and the entropy factor is $e^{pH(q)}$. These six exponents $p$ add up to $6t$, so the power $1/(6t)$ turns the factors into $2$ and $e^{H(q)}$.`,
            evidence: [passage('Proof of Lemma 4.1, the entropy bound', 'L503-L521'), C32]
          }
        ]
      }
    },
    {
      id: 'triple',
      kind: 'claim',
      title: 'P obeys shifted tripling.',
      ref: 'Lemma 4.2',
      statementNodeId: 'lem-tripling',
      obstacle: tex`Cutting the second input into three intervals does not cut the output into three, because for $a\ge2$ neighboring intervals have overlapping outputs.`,
      idea: tex`In $C(a,3h+a-1)$ split the second input and the output into left, middle and right. Weight the middle inputs $+1$ and the middle outputs $-1$. Left inputs only reach left outputs and right inputs only right ones, so no term has negative weight, and the mixed terms drop out.`,
      outcome: tex`Three blocks sharing the first leg. The outer two are $C(a,h)$. The middle one is $C(a,h)$ with its last two legs exchanged. The entropy inequality with weights $1/3$ gives $P(a,3h+a-1)\ge3P(a,h)$. The paper calls this shifted tripling: the new length is $3h$ plus a shift of $a-1$.`,
      remaining: tex`Turn the two inequalities into a growth rate for $P(a,a)$.`,
      evidence: [L42, node('claim-lem-tripling-1', 'Proof of Lemma 4.2, the weights'), node('claim-lem-tripling-2', 'Proof of Lemma 4.2, the three branches'), node('claim-lem-tripling-3', 'Proof of Lemma 4.2, the entropy bound'), reading('The remark on overlapping outputs is ours')]
    },
    {
      id: 'growth',
      kind: 'claim',
      title: 'The diagonal must grow.',
      ref: 'Lemma 5.1',
      statementNodeId: 'lem-growth',
      obstacle: tex`Tripling compares $P$ at distant lengths. The final comparison needs $P(a,a)$, where both lengths move together.`,
      idea: tex`Write $D_a=P(a,a)$. Tripling with $h=a$ says that the $3a-1$ steps of $P(a,\cdot)$ from $a$ to $4a-1$ add up to at least $2D_a$. By concavity the first of them is the largest, so it is at least $H_a=2D_a/(3a-1)$. By symmetry and concavity, $D_a-D_{a-1}\ge H_{a-1}+H_a$ for $a\ge2$.`,
      outcome: tex`$H_a\ge\bigl(1+\tfrac1{3(a-1)}\bigr)H_{a-1}$ for $a\ge2$, with $H_1=1$. Multiplying these up gives $H_a\ge a^{1/3}$, hence $P(a,a)\ge a^{4/3}$ for every $a\ge1$.`,
      remaining: tex`Compare with the upper bound $(2a-1)^{1/t}$.`,
      evidence: [L51, passage('Proof of Lemma 5.1', 'L617-L650')]
    },
    {
      id: 'conclude',
      kind: 'conclusion',
      title: tex`Conclude $\omega\le9/4$.`,
      ref: 'Theorem 1.1',
      statementNodeId: 'thm-main',
      obstacle: tex`The bounds so far concern characters. The theorem is about arithmetic operations, for matrices of every size.`,
      idea: tex`For every character, $a^{4/3}\le P(a,a)\le(2a-1)^{1/t}$. Letting $a\to\infty$ gives $t\le3/4$, so $\lambda(T_d)\le d^{9/4}$. The detecting characters then give $\nu\le9/4$. For small $\delta>0$, some fixed size $u$ has an exact bilinear algorithm with fewer than $u^{9/4+\delta}$ products. Apply it recursively to blocks, and pad other sizes to a power of $u$.`,
      outcome: tex`The paper concludes that $O_\varepsilon(n^{9/4+\varepsilon})$ operations suffice for each $\varepsilon>0$. The bound is asymptotic: the paper says its proof does not specify a competitive finite matrix size.`,
      evidence: [T11, COMPARE, DETECT, ALGORITHM, passage('Scope of the theorem, §1', 'L88-L90')]
    }
  ],

  transitions: [
    {
      id: 't-inequality',
      from: ['reduce'],
      to: 'separate',
      kind: 'reduces',
      label: 'needs inequalities',
      question: 'How can one say anything about an unknown character?',
      explanation: tex`Only the defining properties are available. A character adds on direct sums, multiplies on tensor products and does not increase under restriction. By Lemma 2.3 it does not increase under degeneration either. So every explicit degeneration between tensors is an inequality valid for all characters, and the task is to find useful ones.`,
      evidence: [D21, L23, ROUTE, reading('The framing as a search for degenerations is ours')]
    },
    {
      id: 't-profile',
      from: ['separate'],
      to: 'profile',
      kind: 'applies',
      label: 'pick a known family',
      question: 'Why pass from matrices to polynomials?',
      explanation: tex`The entropy inequality holds for any blocks of the right shape. The paper applies it to polynomial multiplication, a family with a simple rank bound.

The link to matrices is the exponents. The entropy factor contains $p_X$, and on matrices a character gives $\lambda(T_m)=m^{p_X+p_Y+p_Z}=m^{3t}$. Over the six leg permutations each of $p_X,p_Y,p_Z$ appears twice as the first-leg exponent, so the total is $6t$. Whatever is learned about $t$ on polynomials holds for matrices.`,
      evidence: [C32, DOT, PROFILE, RANK]
    },
    {
      id: 't-concave',
      from: ['profile'],
      to: 'concave',
      kind: 'bounds',
      label: 'two blocks',
      question: 'Where does concavity come from?',
      explanation: tex`$C(a,b)$ times a dot product of length 2 degenerates to $C(a,b+1)$ and $C(a,b-1)$ with a common first leg. The entropy inequality of Corollary 3.2 applies to that pair, for each of the six leg permutations.

Multiplying the six inequalities and taking the power $1/(6t)$ removes the individual exponents. The result is stated for $P$ alone, with the constant 2.`,
      evidence: [L41, C32, PROFILE]
    },
    {
      id: 't-triple',
      from: ['profile'],
      to: 'triple',
      kind: 'bounds',
      label: 'three blocks',
      question: 'Why does the constant come out as 3?',
      explanation: tex`Three equally weighted blocks have entropy $\log3$, so by Corollary 3.2 each character $\lambda_\pi$ gains a factor $3^{p}$ with $p=p_X^{(\pi)}$. The six exponents add up to $6t$, and the power $1/(6t)$ makes the gain exactly 3.

The middle block has two legs exchanged, so a single character may value it differently. In the product over all six permutations the difference disappears.`,
      evidence: [L42, C32, PROFILE]
    },
    {
      id: 't-growth',
      from: ['profile', 'concave', 'triple'],
      to: 'growth',
      kind: 'applies',
      label: 'four hypotheses',
      question: tex`Does $P$ satisfy everything the growth lemma asks?`,
      explanation: tex`Lemma 5.1 is about any positive function on pairs of positive integers. It knows nothing of tensors. The profile must therefore supply each hypothesis for the full range of lengths, and the character has to be arbitrary throughout.`,
      matchHeads: ['Supplied by the profile', 'Required by 5.1'],
      matches: [
        {
          supplied: tex`$P(a,b)=P(b,a)>0$, by (4.5)`,
          required: tex`$P$ is symmetric with positive values`,
          note: 'Exchanging the two inputs only permutes the six factors of the product.',
          evidence: [PROFILE, L51]
        },
        {
          supplied: tex`$P(1,b)=b$, by (4.5)`,
          required: tex`$P(1,b)=b$`,
          note: tex`$C(1,b)$ is a dot product of length $b$, and the power $1/(6t)$ is chosen to match.`,
          evidence: [PROFILE, L51]
        },
        {
          supplied: tex`$2P(a,b)\ge P(a,b+1)+P(a,b-1)$ for $a\ge1$, $b\ge2$`,
          required: tex`The same inequality, (4.6), in the same range`,
          evidence: [L41, L51]
        },
        {
          supplied: tex`$P(a,3h+a-1)\ge3P(a,h)$ for all positive integers $a,h$`,
          required: tex`The same inequality, (4.9), for $a,h\ge1$`,
          note: tex`The proof uses only $h=a$.`,
          evidence: [L42, L51]
        }
      ],
      conclusion: tex`So $P(a,a)\ge a^{4/3}$ for every character, although $P$ itself depends on the character. The exponent $4/3$ comes from the recursion in Lemma 5.1 and does not involve $t$.`,
      evidence: [COMPARE, L51]
    },
    {
      id: 't-conclude',
      from: ['reduce', 'profile', 'growth'],
      to: 'conclude',
      kind: 'bounds',
      label: 'compare growth rates',
      question: 'How do the two bounds return to matrices?',
      explanation: tex`Growth gives the lower bound $a^{4/3}$ for $P(a,a)$. The rank of polynomial multiplication gives the upper bound $(2a-1)^{1/t}$. Both hold for all $a$, so $4/3\le1/t$.

What remains is to pass from characters back to rank. That is why the first step also feeds this arrow: its detecting characters, from Lemma 2.2, turn a bound on every character into a bound on $\nu$. There the order of the quantifiers matters.`,
      matchHeads: ['Supplied', 'Required'],
      matches: [
        {
          supplied: tex`$\lambda(T_d)=d^{3t}\le d^{9/4}$ for every character and every $d$`,
          required: tex`An upper bound at the character that Lemma 2.2 produces for $d$`,
          note: tex`That character may change with $d$. The upper bound covers all of them with no constant depending on $\lambda$.`,
          evidence: [COMPARE, DETECT]
        },
        {
          supplied: tex`$k_d=\lceil d^\nu\rceil-1$, with $d^\nu-1\le k_d<d^\nu$`,
          required: tex`An integer $k\ge0$ with $k<d^\nu$`,
          note: tex`Rounding costs at most 1, which is harmless as $d\to\infty$.`,
          evidence: [DETECT, L22]
        }
      ],
      conclusion: tex`Together $d^\nu\le d^{9/4}+1$ for every $d\ge2$, and letting $d\to\infty$ gives $\nu\le9/4$. The recursive algorithm turns this into the bound on arithmetic operations.`,
      evidence: [COMPARE, DETECT, ALGORITHM]
    }
  ],

  traces: [
    {
      id: 't',
      name: 'Exponent t',
      about: tex`The average dot-product exponent of one character, $t=(p_X+p_Y+p_Z)/3$. It is the number the proof has to bound.`,
      stops: [
        { moveId: 'reduce', note: tex`Matrix multiplication has value $\lambda(T_m)=m^{3t}$, so $t\le3/4$ is the goal.`, evidence: [DOT, ROUTE] },
        { moveId: 'profile', note: tex`Used to normalize $P$ through the power $1/(6t)$. It reappears in the upper bound $(a+b-1)^{1/t}$.`, evidence: [PROFILE] },
        { moveId: 'concave', note: tex`Cancels: the six first-leg exponents add up to $6t$, leaving the constant 2.`, evidence: [L41, PROFILE] },
        { moveId: 'triple', note: tex`Cancels in the same way, leaving the constant 3.`, evidence: [L42, PROFILE] },
        { moveId: 'growth', note: tex`Absent. The lower bound $a^{4/3}$ is the same for every character.`, evidence: [L51] },
        { moveId: 'conclude', note: tex`Bounded: $a^{4/3}\le(2a-1)^{1/t}$ for all $a$ forces $t\le3/4$.`, evidence: [COMPARE] }
      ]
    }
  ]
}
