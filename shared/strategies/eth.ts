// The strategy of "The Exponential Time Hypothesis is False" (openai/math). Model-written and checked against the TeX,
// mainly Appendix D (quantitative-reduction.tex, quantitative-contraction.tex), which is where the paper proves
// Theorem 1.1. The rational interpolation route of §§2–5 gives a weaker exponent and is left out of the figure.
// Statement text is never repeated here: it comes from the digest through `nodeId`. Bump `version` when ids change.
import type { Evidence, Strategy } from '../strategy'

const tex = String.raw
const node = (nodeId: string, locator: string): Evidence => ({ basis: 'paper', nodeId, locator })
const passage = (locator: string, page: number | undefined, sourceRef: string): Evidence =>
  ({ basis: 'paper', locator, ...(page ? { page } : {}), sourceRef })
const reading = (locator: string): Evidence => ({ basis: 'interpretation', locator })

const T11 = node('thm-main', 'Theorem 1.1')
const L61 = node('lem-sparse-checks', 'Lemma 6.1')
const L62 = node('lem-greedy-hashes', 'Lemma 6.2')
const L63 = node('lem-sparsify', 'Lemma 6.3')
const D1 = node('thm-tensor-contraction', 'Theorem D.1')
const D2 = node('lem-tensor-sparse-query', 'Lemma D.2')
const D3 = node('lem-tensor-packets', 'Lemma D.3')
const D4 = node('lem-tensor-integrality', 'Lemma D.4')
const D5 = node('lem-tapered-hermite', 'Lemma D.5')
const FIXED = passage('Proof of the fixed-density bound', 54, 'quantitative-reduction.tex#L67-L98')
const DENSE = passage('Proof of the arbitrary-density bound', 57, 'quantitative-reduction.tex#L317-L361')
const SINGLE = passage('Closing remark: a single algorithm', undefined, 'quantitative-reduction.tex#L363-L369')
const DEFORM = passage('The deformed contraction F(T)', undefined, 'quantitative-contraction.tex#L176-L204')
const PRECISION = passage('Bounds on the child precisions', undefined, 'quantitative-contraction.tex#L348-L382')
const LOCAL = passage('Why W(t) is local', undefined, 'quantitative-contraction.tex#L387-L400')
const MODES = passage('Modes for interactions between groups', undefined, 'quantitative-contraction.tex#L402-L482')
const CHILDREN = passage('The child networks', undefined, 'quantitative-contraction.tex#L487-L529')

export const eth: Strategy = {
  manuscriptId: 'The-Exponential-Time-Hypothesis-is-False-October-25-2026',
  version: '1',
  question: tex`How can the satisfying assignments of a $k$-CNF be counted in time $2^{o(n)}$?`,
  target: tex`For each fixed $k\ge2$, a deterministic algorithm counts the satisfying assignments of a $k$-CNF with $n\ge20$ variables and $m$ clauses in $(n+m)^{O_k(1)}2^{O_k(n\log\log n/\sqrt{\log n})}$ bit operations and polynomial space. When $m\le Dn$ for a fixed $D$, the exponent improves to $O_{k,D}(n/\sqrt{\log n})$.`,
  targetRef: 'Theorem 1.1',
  form: 'Two encodings, one contraction theorem',
  summary: 'The paper rewrites the count as a sum over a network of bits, in one of two ways depending on the number of clauses. A single theorem is then used to evaluate both kinds of network in subexponential time.',
  reading: tex`The figure is the algorithm of Appendix D, where the paper proves Theorem 1.1. Both branches turn the count into the same problem, contracting a Boolean tensor network. Left out is the paper's other algorithm, rational interpolation, which fills most of Sections 2 to 5. It gives the weaker exponent $O_k(n(\log\log n)^2/\sqrt{\log n})$. The proof shown here reuses only Lemmas 5.1 and 5.2 from those sections, and the reduction of Section 6.`,

  moves: [
    {
      id: 'density',
      kind: 'case-split',
      title: 'How many clauses are there?',
      ref: 'End of §D.3',
      context: tex`The input is a $k$-CNF $F$ with $n$ variables and $m$ clauses, $k$ fixed. Put $\lambda=\lceil\log_2 n\rceil$ and $\nu=\lceil\log_2\lambda\rceil$, so $\nu$ is about $\log\log n$. The paper proves the two bounds of Theorem 1.1 separately, one per encoding. A closing remark combines them into one algorithm by comparing $m$ with $n\nu$.`,
      obstacle: tex`The cost of the main tool depends on the number of bits being summed over. Writing a formula down directly uses on the order of $n+m$ bits, which can be far more than $n$.`,
      idea: 'Use the direct encoding when there are few clauses. Otherwise, first replace the formula by equations whose number depends only on the number of variables.',
      outcome: tex`Two routes. Both end in networks with $O_k(n\nu)$ wires.`,
      remaining: 'Each route has to produce networks that meet the hypotheses of the contraction theorem.',
      evidence: [SINGLE, passage('Opening of Appendix D', undefined, 'quantitative-reduction.tex#L3-L10')]
    },
    {
      id: 'direct',
      kind: 'construction',
      title: 'Use one network.',
      ref: '§D.2',
      statementNodeId: 'claim-thm-main-1',
      obstacle: 'A variable may occur in many clauses, so a vertex holding all its copies could have very high degree.',
      idea: tex`Give each clause a vertex that stores its table of satisfying values, with one wire per variable in it. Tie the copies of a variable together with a tree of small equality tensors. Subdividing every wire once makes the graph bipartite.`,
      outcome: tex`A network with $O_k(n+m)$ wires and degree at most $\max\{k,3\}$. A satisfying assignment of the occurring variables contributes one, any other contributes zero.`,
      remaining: 'The sum over all wire bits still has exponentially many terms.',
      evidence: [node('claim-thm-main-1', 'Proof of Theorem 1.1, the clause network'), FIXED, reading('The reason given for the trees is our gloss')]
    },
    {
      id: 'sparsify',
      kind: 'construction',
      title: 'Split into sparse formulas.',
      ref: 'Lemma 6.3',
      statementNodeId: 'lem-sparsify',
      obstacle: 'With many clauses, the direct network is too large. The clauses cannot just be sampled, because the count has to be exact.',
      idea: tex`Whenever many clauses share a set $H$ of literals, branch on whether some literal of $H$ is true or all are false. In the first case $H$ replaces those clauses. In the second they get shorter. No assignment falls in both cases. The paper follows the sparsification of Calabro, Impagliazzo and Paturi, with a known refinement that makes the cases disjoint.`,
      outcome: tex`With $\sigma=1/\lceil\sqrt\lambda\rceil$ and $\lambda=\lceil\log_2 n\rceil$: a tree with $n^{O_k(1)}2^{O(n/\sqrt\lambda)}$ nodes. In each leaf formula every variable occurs at most $B=\lambda^{O_k(1)}$ times. The leaf counts add up to the original count.`,
      remaining: tex`A leaf can still have $Bn$ clauses, more than the $O(n)$ equations the next encoding allows.`,
      evidence: [L63, node('lem-spar-branch', 'Lemma A.1'), DENSE, passage('Sources of the branching rule, App. A', undefined, 'main_full_version.tex#L3642-L3645'), reading('The remark on sampling is our gloss')]
    },
    {
      id: 'tests',
      kind: 'construction',
      title: tex`Use $O(n)$ parity tests.`,
      ref: 'Lemmas 6.1–6.2',
      statementNodeId: 'lem-greedy-hashes',
      obstacle: 'A parity test on a short list of clauses asks whether the number of violated ones is even. It can miss an assignment that violates only one clause, or an even number of listed ones.',
      idea: tex`Start with at most $3n$ checks from an expander code, a standard construction due to Tanner and to Sipser and Spielman. They reject every assignment that violates at least one but fewer than $m/P$ clauses, where $m$ is here the leaf's number of clauses and $P$ is polylogarithmic in $n$. Any other bad assignment is caught by at least a quarter of the candidate lists of length $P$. For each candidate, count the assignments that still pass, and append a candidate with the smallest count.`,
      outcome: tex`After $3n$ rounds the number of bad assignments is at most $(3/4)^{3n}2^n<1$, so it is zero. The common zeros of at most $6n$ sparse equations are exactly the satisfying assignments.`,
      remaining: 'The procedure relies on counting common zeros, many times. That counter is still missing.',
      evidence: [L61, L62]
    },
    {
      id: 'networks',
      kind: 'construction',
      title: 'Encode equations with few wires.',
      ref: 'Lemma D.2',
      statementNodeId: 'lem-tensor-sparse-query',
      obstacle: tex`Each equation reads polylogarithmically many variables. One wire per pair of an equation and a variable in it would give $n(\log n)^{O(1)}$ wires, too many for a subexponential bound.`,
      idea: tex`Expand the product of all the tests as one polynomial. After truncation, each of its monomials picks only $O(n)$ incidences, meaning pairs of a test and a variable it reads. Name the chosen subset by its index, which costs on the order of $\log\log n$ bits per chosen incidence.`,
      outcome: tex`On each of at most $2^{n/\sqrt\lambda}$ branches, the number of common zeros comes from a sum of $2^{O(\sqrt n\log n)}$ network contractions, each with $O(n\nu)$ wires. Here $\lambda=\lceil\log_2n\rceil$, $\nu=\lceil\log_2\lambda\rceil$.`,
      remaining: 'The networks still have to be contracted faster than by trying all wire bits.',
      evidence: [D2, passage('Opening of §D.3', undefined, 'quantitative-reduction.tex#L102-L106')],
      detail: {
        moves: [
          {
            id: 'net-branch',
            kind: 'construction',
            title: 'Fix the busiest variables',
            ref: 'Proof of D.2, step 1',
            statementNodeId: 'claim-lem-tensor-sparse-query-1',
            obstacle: 'A variable in very many tests would later force a vertex of high degree.',
            idea: tex`Call the set of variables a test reads its scope. Let $N_0$ be the total size of all scopes. Try all values of the variables lying in more than $D_*=\max\{1,\lceil N_0/n\rceil\}\lceil\sqrt\lambda\rceil$ scopes, $\lambda=\lceil\log_2n\rceil$.`,
            outcome: tex`At most $n/\sqrt\lambda$ variables are fixed. In each branch, every free variable lies in at most $\lambda^{O(1)}$ scopes.`,
            evidence: [node('claim-lem-tensor-sparse-query-1', 'Proof of Lemma D.2, high-incidence branching')]
          },
          {
            id: 'net-lift',
            kind: 'construction',
            title: 'Write all tests as one product',
            ref: 'Lemmas 5.1–5.2',
            statementNodeId: 'claim-lem-tensor-sparse-query-2',
            obstacle: tex`The paper takes from Beigel and Tarui an integer polynomial that detects evenness modulo $2^{\ell}$, with $\ell=n+1$. It has degree of order $n$. Multiplying $O(n)$ of them could give degree of order $n^2$.`,
            idea: tex`Write the detector in powers of $h(Y)=Y(Y-1)$, which is even at every integer. A term with $\ell$ or more factors $h$, counted across all tests together, vanishes modulo $2^\ell$. A formal variable $V$ with $V^\ell=0$ drops these terms.`,
            outcome: tex`A product, multilinear in one variable for each pair of a test and a variable it reads, all of whose monomials have degree at most $K=O(n)$.`,
            evidence: [node('claim-lem-tensor-sparse-query-2', 'Proof of Lemma D.2, equation for K'), node('lem-rational-idempotent', 'Lemma 5.1'), node('lem-total-order', 'Lemma 5.2')]
          },
          {
            id: 'net-index',
            kind: 'construction',
            title: 'Index each monomial',
            ref: 'Proof of D.2, step 3',
            statementNodeId: 'claim-lem-tensor-sparse-query-3',
            obstacle: tex`Call a pair of a test and a variable it reads an incidence. There are $N\le n\lambda^{O(1)}$ of them, $\lambda=\lceil\log_2n\rceil$, so a wire for each is too many.`,
            idea: tex`Split tests and variables into $\lceil n^{1/4}\rceil$ groups each. Fix how many incidences a monomial uses between each pair of groups. Then between two groups, use just enough wires to write the index of the chosen subset.`,
            outcome: tex`At most $\lceil n^{1/4}\rceil^2+\log_2\binom{N+K}{K}$ wires, where $K=O(n)$ is the degree bound. This is $O(n\nu)$ with $\nu=\lceil\log_2\lambda\rceil$. Every vertex has degree at most $n^{3/4}\lambda^{O(1)}$.`,
            evidence: [node('claim-lem-tensor-sparse-query-3', 'Proof of Lemma D.2, indexing the monomials')]
          },
          {
            id: 'net-entries',
            kind: 'claim',
            title: 'Read the count off the networks',
            ref: 'Proof of D.2, step 4',
            statementNodeId: 'claim-lem-tensor-sparse-query-4',
            obstacle: 'The network must return the sum of the polynomial over all assignments, with entries that can be computed cheaply.',
            idea: 'A test group stores the coefficient of its part of the monomial. A variable group stores the sum of its part over Boolean values, a power of two. No two tests share a variable of the lifted polynomial, so the coefficients multiply.',
            outcome: tex`Summing the contractions over all arrays of subset sizes gives the branch count modulo $2^{n+1}$, after adding the coefficients of the powers of the truncation variable $V$. One entry takes $2^{(\log n)^{O(1)}}$ time.`,
            evidence: [node('claim-lem-tensor-sparse-query-4', 'Proof of Lemma D.2, tensor entries'), node('claim-lem-tensor-sparse-query-5', 'Proof of Lemma D.2, subset inversion')]
          }
        ],
        transitions: [
          {
            id: 'net-t1',
            from: ['net-branch'],
            to: 'net-lift',
            kind: 'transforms',
            label: 'on each branch',
            question: 'What does the lift work on?',
            explanation: tex`Substitute the fixed bits and combine equal monomials. The remaining tests are still $O(n)$ sparse polynomials of degree at most $k$. Each pair of a test and a free variable gets its own variable $z_{iv}$, so different tests share nothing and the product stays multilinear.`,
            evidence: [passage('Proof of Lemma D.2, the polynomial on the incidences', 54, 'quantitative-reduction.tex#L132-L168')]
          },
          {
            id: 'net-t2',
            from: ['net-branch', 'net-lift'],
            to: 'net-index',
            kind: 'bounds',
            label: 'few wires, low degree',
            question: 'Which bound controls what?',
            explanation: tex`The degree bound $K=O(n)$ controls the number of wires: choosing at most $K$ of $N\le n\lambda^{O(1)}$ incidences takes about $K\log_2(N/K)=O(n\log\log n)$ bits. The branching controls the degree on the variable side: a group of $O(n^{3/4})$ variables, each in few scopes, meets only $n^{3/4}\lambda^{O(1)}$ incidences.`,
            evidence: [passage('Proof of Lemma D.2, the wire budget', 55, 'quantitative-reduction.tex#L192-L239')]
          },
          {
            id: 'net-t3',
            from: ['net-lift', 'net-index'],
            to: 'net-entries',
            kind: 'constructs',
            label: 'each monomial once',
            question: 'Why is no monomial lost or counted twice?',
            explanation: tex`Each test has its own copies of the variables. So expanding the product multiplies one coefficient per test, and the degree bound leaves only finitely many kinds of monomial to list. A monomial uses a definite number of incidences between each pair of groups, so it belongs to exactly one array of sizes. Within that array it has exactly one valid index per pair of groups. Bit strings that are not valid indices get entry zero.`,
            evidence: [passage('Proof of Lemma D.2, indexing by wires', undefined, 'quantitative-reduction.tex#L214-L222'), passage('Proof of Lemma D.2, sum over arrays', 56, 'quantitative-reduction.tex#L261-L269')]
          }
        ]
      }
    },
    {
      id: 'contract',
      kind: 'claim',
      title: 'Contract the network fast.',
      ref: 'Theorem D.1',
      statementNodeId: 'thm-tensor-contraction',
      obstacle: tex`Contracting means summing, over all $0$/$1$ values of the wires, the product of the vertex entries. With $s$ wires the direct sum has $2^s$ terms.`,
      idea: tex`Move the network along a parameter $T$, with the wanted value at $T=0$. Near suitable integers $T=t$, vertices interact almost only within their own group. Expand the few interactions between groups, split each term into small networks, and recurse. Then recover the value at $0$.`,
      outcome: tex`For networks of size $s$ meeting its hypotheses, the exact contraction in time $2^{O(s/\sqrt{\log s})}$ times a polynomial, and in polynomial space.`,
      remaining: 'The contraction values still have to be assembled into the count for the original formula.',
      evidence: [D1, passage('Sketch after Theorem D.1', 53, 'quantitative-reduction.tex#L51-L63')],
      detail: {
        moves: [
          {
            id: 'con-deform',
            kind: 'construction',
            title: 'Deform the wires',
            ref: 'Lemmas D.3–D.4',
            statementNodeId: 'lem-tensor-integrality',
            obstacle: 'A wire says that the bits at its two ends agree. That rule ties the whole network together.',
            idea: tex`Label vertices by strings of $a$ symbols and pack the wires into packets of $L=2^a$ slots. Replace "the ends agree" by a matrix $W(T)$ of polynomials, supported inside packets, with $W(0)$ the identity.`,
            outcome: tex`A polynomial $F(T)$ of degree at most $M(2L-1)$, where $M$ is the number of wires. Modulo the working power of two, $F(0)$ is the contraction. Around every integer $t$ in $[-L,L)$, $F(t+2^{a+1}z)$ has integral coefficients in $z$.`,
            evidence: [D3, D4, DEFORM]
          },
          {
            id: 'con-recover',
            kind: 'claim',
            title: tex`Recover $F(0)$ from other points`,
            ref: 'Lemma D.5',
            statementNodeId: 'lem-tapered-hermite',
            obstacle: tex`Interpolation divides by powers of two, so the data at other points must be known to extra binary precision. The number of terms expanded later grows with that precision.`,
            idea: tex`Use more Taylor coefficients at points $t$ divisible by few powers of two, and taper the number linearly to zero over $u$ levels of divisibility. Neighboring levels then differ by only $h=\lceil3M/u\rceil$ coefficients.`,
            outcome: tex`$F(0)$ modulo $2^p$ from $F$ near points $t\ne0$. In the recursion, precision $p_t=O(MD_t/u)$ suffices, where $D_t=L/2^i$ and $2^i$ is the largest power of two dividing $t$.`,
            evidence: [D5, PRECISION]
          },
          {
            id: 'con-modes',
            kind: 'claim',
            title: 'Expand crossings',
            ref: 'App. D, modes',
            obstacle: tex`At $T=t$ exactly, only vertices in the same group interact. The recovery also needs $F$ near $t$, where groups do interact.`,
            context: tex`The subsection on modes in the proof of Theorem D.1. It has no numbered statement.`,
            idea: tex`Expand each interaction between groups in variables called modes. A mode of weight $w$ carries a factor $2^w$, so modulo $2^{p_t}$ only products of modes of total weight below $p_t$ survive. Here $p_t=O(MD_t/u)$ is the precision needed at $t$, and $D_t=L/2^i$ with $2^i$ the largest power of two dividing $t$ and $L$ the packet size. There are at most $6M/D_t$ modes of each weight.`,
            outcome: tex`At most $\exp(O(\sqrt{Mp_t/D_t}))=\exp(O(M/\sqrt u))$ surviving terms, where $M$ is the number of wires and $u$ the number of levels kept in the recovery.`,
            evidence: [MODES]
          },
          {
            id: 'con-children',
            kind: 'construction',
            title: 'Split each term',
            ref: 'App. D, child networks',
            statementNodeId: 'claim-thm-tensor-contraction-1',
            obstacle: 'A surviving term is still a sum over all the port bits of the network.',
            idea: 'Once the exponents of the modes are fixed, each mode reads bits from one group and feeds one group. So the sum factors into one network for each of the 64 groups.',
            outcome: tex`Each term is a product of 64 contractions, each with at most $M/8$ wires and the same degree bound. The same algorithm applies to them.`,
            evidence: [CHILDREN, node('claim-thm-tensor-contraction-1', 'Proof of Theorem D.1, correctness')]
          },
          {
            id: 'con-cost',
            kind: 'claim',
            title: 'Add up the recursion',
            ref: 'App. D, time bound',
            statementNodeId: 'claim-thm-tensor-contraction-2',
            obstacle: tex`Deeper calls can keep fewer levels $u$, so their saving is weaker.`,
            idea: tex`At depth $d$ the wires number $O(s8^{-d})$, while $u$ is of order $(\log s)/2^d$. Size falls faster than the saving, so the exponents $M/\sqrt u$ form a convergent geometric series. Networks with about $s/\sqrt{\log s}$ wires are summed directly.`,
            outcome: tex`Total time $2^{O(s/\sqrt{\log s})}$, up to a polynomial in $s$ and the description length.`,
            evidence: [node('claim-thm-tensor-contraction-2', 'Proof of Theorem D.1, number of calls'), node('claim-thm-tensor-contraction-3', 'Proof of Theorem D.1, leaf cost'), node('claim-thm-tensor-contraction-4', 'Proof of Theorem D.1, space')]
          }
        ],
        transitions: [
          {
            id: 'con-t1',
            from: ['con-deform'],
            to: 'con-recover',
            kind: 'applies',
            label: 'a polynomial, integral nearby',
            question: tex`Why can $F(0)$ be found without evaluating at $0$?`,
            explanation: tex`Lemma D.5 asks for a degree bound, an integral value at $0$, and integral expansions around each grid point. The deformation gives all three. Enough Taylor coefficients at the nonzero grid points then determine a polynomial of degree at most $M(2L-1)$.`,
            evidence: [D5, D4, passage('Proof of Lemma D.5, interpolation', 60, 'quantitative-contraction.tex#L271-L293')]
          },
          {
            id: 'con-t2',
            from: ['con-deform', 'con-recover'],
            to: 'con-modes',
            kind: 'bounds',
            label: 'local, at low precision',
            question: 'Why do so few terms survive?',
            explanation: tex`Two facts meet. The packets make $W(t)$ local: if $2^i$ exactly divides $t$, shifting a slot number by $t$ flips its bit $i$, which makes the two symbols in coordinate $i$ agree. So crossing terms appear only away from $t$ and carry powers of two. The recovery keeps the precision at $O(MD_t/u)$, and that caps the total weight.

With equal numbers of coefficients at all $u$ levels, the paper notes, the loss at the last level would be of order $MD_t$. The factor $1/u$ comes from the taper.`,
            evidence: [LOCAL, PRECISION, MODES]
          },
          {
            id: 'con-t3',
            from: ['con-deform', 'con-modes'],
            to: 'con-children',
            kind: 'transforms',
            label: 'groups separate',
            question: 'Why does a term factor over the groups?',
            explanation: tex`A mode has one source group, whose column bits it sums, and one target group, whose rows it enters. Fixing its exponent replaces the link between them by a factor in each group. What remains in a group uses only that group's bits. The balanced labels put at most $3M/64$ ports on each side into a group, hence at most $M/8$ wires.`,
            evidence: [CHILDREN, D3]
          },
          {
            id: 'con-t4',
            from: ['con-recover', 'con-modes', 'con-children'],
            to: 'con-cost',
            kind: 'bounds',
            label: 'calls times size',
            question: 'Which two numbers decide the running time?',
            explanation: tex`The number of terms per call, $\exp(O(M/\sqrt u))$, and the shrinking of $M$ by a factor $8$ per level. Together the exponent at depth $d$ is $O\big(\tfrac{s}{\sqrt{\log s}}(\sqrt2/8)^d\big)$. Summed over the $O(\log\log s)$ depths, it is of the same order as at the root. Recovering $F(0)$ from the sampled points takes polynomial time and space in each call, so it does not change these bounds.`,
            evidence: [passage('Proof of Theorem D.1, number of calls', 64, 'quantitative-contraction.tex#L571-L595'), D5]
          }
        ]
      }
    },
    {
      id: 'conclude',
      kind: 'conclusion',
      title: 'Conclude: a subexponential count.',
      statementNodeId: 'thm-main',
      obstacle: 'On the second route, the counter is called many times: for every leaf, every round of tests and every candidate test.',
      idea: tex`Bound the number of calls. Each leaf needs $2^{(\log n)^{O_k(1)}}$ of them, and there are $2^{O(n/\sqrt{\log n})}$ leaves up to polynomial factors. Both fit within the cost already paid for one call. Add the leaf counts, which belong to disjoint sets of assignments.`,
      outcome: tex`The exact count $\#F$, within the stated time and polynomial space. Checking $\#F>0$ decides satisfiability, so for $k=3$ the theorem gives a $2^{o(n)}(n+m)^{O(1)}$ algorithm for 3-SAT. ETH says 3-SAT needs $2^{\Omega(n)}$ time, and the paper concludes that ETH is false.`,
      remaining: tex`This is the last step of the paper's argument. The constants in the exponent are not made explicit, and the paper notes that this does not give subexponential algorithms for NP problems in general.`,
      evidence: [T11, DENSE, SINGLE, passage('Statement of ETH, §1.1', undefined, 'main_full_version.tex#L252-L254'), passage('What Theorem 1.1 refutes, §1.1', undefined, 'main_full_version.tex#L289-L295'), passage('Remark before Corollary 1.3', 2, 'main_full_version.tex#L149')]
    }
  ],

  transitions: [
    {
      id: 't-few',
      from: ['density'],
      to: 'direct',
      kind: 'splits',
      label: tex`few: $m\le n\nu$`,
      question: 'Why is the direct encoding good enough here?',
      condition: tex`$m\le n\nu$, with $\nu\approx\log\log n$`,
      context: tex`On this branch, $m\le n\nu$ with $\nu=\lceil\log_2\lceil\log_2n\rceil\rceil$.`,
      explanation: tex`The direct network has $O_k(n+m)$ wires, and here $n+m=O(n\log\log n)$. That is within the budget of the general bound. When $m\le Dn$ for a fixed $D$, the size is only $O_D(n)$, which is where the sharper second bound of the theorem comes from.`,
      evidence: [SINGLE, FIXED]
    },
    {
      id: 't-many',
      from: ['density'],
      to: 'sparsify',
      kind: 'splits',
      label: tex`many: $m>n\nu$`,
      question: 'Why not use the direct encoding here too?',
      condition: tex`$m>n\nu$, with $\nu\approx\log\log n$`,
      context: tex`On this branch, $m>n\nu$. The steps below work for any $m$; the algorithm only uses them here.`,
      explanation: tex`The contraction cost is exponential in roughly the number of wires over $\sqrt{\log}$ of it. With many clauses, $n+m$ wires give an exponent that need not be $o(n)$. The wire count has to be tied to $n$ alone, so the clauses are first thinned and then replaced.`,
      evidence: [SINGLE, passage('Opening of §D.3', undefined, 'quantitative-reduction.tex#L102-L106'), reading('The comparison of the two exponents is our gloss')]
    },
    {
      id: 't-leaf',
      from: ['sparsify'],
      to: 'tests',
      kind: 'reduces',
      label: 'one leaf at a time',
      question: 'What do the tests need from sparsification?',
      explanation: tex`They need a leaf with at most $Bn$ clauses, where $B$ is polylogarithmic in $n$. The list length $P$ and the row size $D_0$ in Lemma 6.1 are, up to constant factors, fixed powers of $B$ and of the logarithm of the number of clauses. If $B$ were a power of $n$, the tests would read too many clauses, and trying all lists of length $P$ would cost too much.`,
      evidence: [L61, DENSE, reading('What would fail for larger B is our gloss')]
    },
    {
      id: 't-query',
      from: ['tests'],
      to: 'networks',
      kind: 'reduces',
      label: 'count common zeros',
      question: 'What exactly has to be counted?',
      explanation: tex`Each query is a system of at most $6n$ equations over $\mathbb F_2$, each with at most $2^k\max(P,D_0)=(\log n)^{O_k(1)}$ monomials of degree at most $k$. Lemma D.2 needs only these three bounds.

So it also applies to candidate tests that are later thrown away, whose systems still accept bad assignments. That matters, because the greedy choice compares the counts of all candidates. The number of satisfying assignments is unknown but is the same in every count, so the smallest count leaves the fewest bad assignments.`,
      evidence: [L62, D2, DENSE, passage('The parity tests, §6', 40, 'main_full_version.tex#L3224-L3232')]
    },
    {
      id: 't-direct',
      from: ['direct'],
      to: 'contract',
      kind: 'applies',
      label: tex`size $n+m$`,
      question: 'Does the clause network meet the hypotheses?',
      explanation: tex`Take the size parameter to be $s=n+m$ and work modulo $2^{n+1}$. The count is at most $2^n$, so its residue determines it. Unused variables are put back at the end as a power of two.`,
      matchHeads: ['Clause network', 'Required by D.1'],
      matches: [
        {
          supplied: tex`$O_k(n+m)$ wires and vertices, bipartite after subdividing`,
          required: tex`A bipartite network with at most $Cs$ edges, $C$ fixed, and polynomially many vertices`,
          evidence: [FIXED, D1]
        },
        {
          supplied: tex`Degree at most $\max\{k,3\}$`,
          required: tex`Degree at most $\lceil s^{9/10}\rceil$`,
          note: tex`Holds once $s$ is large. Bounded instances are enumerated.`,
          evidence: [FIXED, D1]
        },
        {
          supplied: tex`Entries in $\mathbb Z/2^{n+1}\mathbb Z$`,
          required: tex`Entries in $(\mathbb Z/2^{P_0}\mathbb Z)[V]/(V^\ell)$ with $1\le P_0,\ell\le Cs$`,
          note: tex`Take $P_0=n+1$ and $\ell=1$, which the theorem explicitly allows.`,
          evidence: [FIXED, D1]
        },
        {
          supplied: tex`Tables of bounded size for fixed $k$`,
          required: tex`Each entry computable in time $2^{O(s^{9/10})}$ times a polynomial, in polynomial space`,
          evidence: [FIXED, D1]
        }
      ],
      conclusion: tex`One contraction gives the count, in time $s^{O_k(1)}2^{O_k(s/\sqrt{\log s})}$ with $s=n+m$.`,
      evidence: [node('claim-thm-main-2', 'Proof of Theorem 1.1, fixed density'), FIXED]
    },
    {
      id: 't-encoded',
      from: ['networks'],
      to: 'contract',
      kind: 'applies',
      label: tex`size $n\log\log n$`,
      question: 'Do the monomial networks meet the hypotheses?',
      explanation: tex`Take the size parameter to be $s=n\nu$, with $\lambda=\lceil\log_2n\rceil$ and $\nu=\lceil\log_2\lambda\rceil$. This is the tighter of the two fits: the number of wires, the degrees and the cost of an entry all had to be arranged by the encoding.`,
      matchHeads: ['Supplied by the encoding', 'Required by D.1'],
      matches: [
        {
          supplied: tex`$O_{k,c}(n\nu)$ wires between test groups and variable groups`,
          required: tex`A bipartite network with at most $Cs$ edges, $C$ fixed`,
          note: tex`$c$ is the fixed constant bounding the number of equations by $cn$ and the monomials per equation by $\lambda^c$.`,
          evidence: [node('claim-lem-tensor-sparse-query-3', 'Proof of Lemma D.2, the wire budget'), D1]
        },
        {
          supplied: tex`Degree at most $n^{3/4}\lambda^{O_{k,c}(1)}$`,
          required: tex`Degree at most $\lceil s^{9/10}\rceil$`,
          note: tex`Holds for all sufficiently large $n$. Smaller cases are enumerated.`,
          evidence: [node('claim-lem-tensor-sparse-query-3', 'Proof of Lemma D.2, vertex degrees'), D1]
        },
        {
          supplied: tex`$2\lceil n^{1/4}\rceil$ vertices`,
          required: tex`A number of vertices bounded by a fixed polynomial in $s$`,
          evidence: [node('claim-lem-tensor-sparse-query-6', 'Proof of Lemma D.2, contraction cost'), D1]
        },
        {
          supplied: tex`Entries in $(\mathbb Z/2^{n+1}\mathbb Z)[V]/(V^{n+1})$`,
          required: tex`Entries in $(\mathbb Z/2^{P_0}\mathbb Z)[V]/(V^\ell)$ with $1\le P_0,\ell\le Cs$`,
          note: tex`Here $P_0=\ell=n+1$. The variable $V$ is the one that truncates the product of tests.`,
          evidence: [node('claim-lem-tensor-sparse-query-2', 'Proof of Lemma D.2, choice of ring'), D1]
        },
        {
          supplied: tex`Each entry in time $2^{\lambda^{O_{k,c}(1)}}$ and polynomial space`,
          required: tex`Each entry in time $2^{O(s^{9/10})}$ times a polynomial, in polynomial space`,
          note: tex`A power of $\log n$ is far below $s^{9/10}$.`,
          evidence: [node('claim-lem-tensor-sparse-query-5', 'Proof of Lemma D.2, subset inversion'), D1]
        }
      ],
      conclusion: tex`Each contraction takes $2^{O(n\log\log n/\sqrt{\log n})}$ time up to polynomial factors. The branches and arrays multiply this by at most $2^{n/\sqrt\lambda+O(\sqrt n\log n)}$, which the same bound absorbs.`,
      evidence: [node('claim-lem-tensor-sparse-query-6', 'Proof of Lemma D.2, contraction cost'), D1]
    },
    {
      id: 't-total',
      from: ['sparsify', 'tests', 'contract'],
      to: 'conclude',
      kind: 'bounds',
      label: 'add up all calls',
      question: 'How does one fast contraction give the whole count?',
      explanation: tex`With few clauses there is a single contraction. Its value, times two for each unused variable, is the count.

With many clauses, contractions give the number of common zeros of each queried system. Those numbers choose the tests, and a final query on the chosen system gives the leaf count exactly. A leaf with $m_G$ clauses uses at most $3n(2m_G)^P+1$ queries, which is $2^{(\log n)^{O_k(1)}}$. The leaves are disjoint, so their counts add. The tree is walked depth first, one query at a time, which keeps the space polynomial.`,
      evidence: [node('claim-thm-main-2', 'Proof of Theorem 1.1, fixed density'), node('claim-thm-main-4', 'Proof of Theorem 1.1, leaf counts'), node('claim-thm-main-5', 'Proof of Theorem 1.1, time and space'), SINGLE]
    }
  ],

  traces: [
    {
      id: 'wires',
      name: 'Network size s',
      about: 'The size parameter bounds the number of wires, up to a constant. The final exponent is s divided by the square root of log s, so every encoding step is about keeping s near n.',
      stops: [
        { moveId: 'direct', note: tex`$s=n+m$. This is $O_D(n)$ when $m\le Dn$, and $O(n\log\log n)$ on the whole branch.`, evidence: [FIXED, SINGLE] },
        { moveId: 'net-index', note: tex`$s=n\nu$ with $\nu\approx\log\log n$. The extra factor is the price of naming which incidences a monomial uses.`, evidence: [node('claim-lem-tensor-sparse-query-3', 'Proof of Lemma D.2, the wire budget')] },
        { moveId: 'con-children', note: tex`Inside the recursion, each level divides the number of wires by at least $8$.`, evidence: [CHILDREN] },
        { moveId: 'con-cost', note: tex`Summed over all depths, the exponent is $O(s/\sqrt{\log s})$.`, evidence: [node('claim-thm-tensor-contraction-3', 'Proof of Theorem D.1, total time')] },
        { moveId: 'conclude', note: tex`$s=O_D(n)$ gives the exponent $n/\sqrt{\log n}$, and $s=O(n\log\log n)$ gives $n\log\log n/\sqrt{\log n}$.`, evidence: [T11, SINGLE] }
      ]
    }
  ]
}
