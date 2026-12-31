// The strategy of "Circuit lower bounds for Hamiltonian cycle and the permanent". Model-written and checked against the
// TeX, mainly the introduction's proof sketch (intro.tex, L112–210), the no-ports comparison (comparison.tex), the port
// case (border.tex) and the completion of Theorem 1.1 (border.tex, L103–114). Statement text is never repeated here: it
// comes from the digest through `nodeId`. Prose is editorial; every entry points at what it rests on. Bump `version`
// when ids change.
import type { Evidence, Strategy } from '../strategy'

const tex = String.raw
const node = (nodeId: string, locator: string): Evidence => ({ basis: 'paper', nodeId, locator })
const passage = (locator: string, sourceRef: string): Evidence => ({ basis: 'paper', locator, sourceRef })

const T11 = node('thm-main', 'Theorem 1.1')
const L21 = node('price-rules', 'Lemma 2.1')
const L22 = node('price-diagonal', 'Lemma 2.2')
const T31 = node('thm-lowdegree', 'Theorem 3.1')
const C32 = node('cor-variable-budget', 'Corollary 3.2')
const L33 = node('lem-balanced', 'Lemma 3.3')
const L34 = node('gadget-verifier', 'Lemma 3.4')
const T42 = node('thm-loggraph', 'Theorem 4.2')
const T51 = node('thm-entropy', 'Theorem 5.1')
const T61 = node('prod-main', 'Theorem 6.1')
const T71 = node('lamp-certificate', 'Theorem 7.1')
const L72 = node('lamp-lemma', 'Lemma 7.2')
const L73 = node('lamp-entropy-placement', 'Lemma 7.3')
const T81 = node('ext-star', 'Theorem 8.1')
const L111 = node('pack-value', 'Lemma 11.1')
const T112 = node('pack-witness', 'Theorem 11.2')
const T122 = node('thm-stretch', 'Theorem 12.2')
const T141 = node('thm-gap', 'Theorem 14.1')
const L161 = node('lem-parse-tables', 'Lemma 16.1')
const L162 = node('lem-substitution', 'Lemma 16.2')
const L171 = node('lem-descent-prime', 'Lemma 17.1')
const P172 = node('prop-descent-curve', 'Proposition 17.2')
const L181 = node('lem-pins', 'Lemma 18.1')
const PORTS = passage('Definition of ports, introduction', 'intro.tex#L131-L140')
const PORTS_CLASS = passage('Port admission for a class of spaces, §2', 'prices.tex#L142-L149')
const PRICE_THEORY = passage('Prices and their metric spaces, quoted in §2', 'prices.tex#L55-L60')
const SPACES = passage('Geometry of the wire spaces, quoted in §2', 'prices.tex#L117-L140')
const ONE_PLACEMENT = passage('One placement for every cut, §3', 'comparison.tex#L109-L133')
const PROOF_31 = passage('Proof of Theorem 3.1', 'comparison.tex#L167-L226')
const NO_PORTS = passage('Proof of Theorem 1.1 in the absence of ports', 'comparison.tex#L270-L296')
const PROOF_STRETCH = passage('Proof of Theorem 12.2, counting argument', 'border.tex#L3-L79')
const PORT_TRANSFER = passage('Proof of Theorem 12.2, transfer', 'border.tex#L81-L95')
const COMPLETION = passage('Completion of the proof of Theorem 1.1', 'border.tex#L103-L114')
const SELF_COUNT = passage('How the computation uses its own count, §12', 'model.tex#L104-L139')

export const circuitLowerBoundsForHamiltonianCycleAndThePermanent: Strategy = {
  manuscriptId: 'Circuit-lower-bounds-for-Hamiltonian-cycle-and-the-permanent-November-24-2026',
  version: '1',
  question: 'Why can no polynomial-size arithmetic circuit compute the Hamiltonian cycle polynomial, or the permanent outside characteristic two?',
  target: tex`There is an absolute $c>0$ such that, over every field and for all $N$ large enough in terms of the characteristic, the Hamiltonian cycle polynomial of order $N$ has degree-component border size at least $\exp\!\left(c(\log N)^2/(\log\log N)^2\right)$. The same holds for the permanent when the characteristic is not $2$.`,
  targetRef: 'Theorem 1.1',
  form: 'Two cases, two hard polynomials, one projection',
  summary: 'An expansion property of the characteristic either fails, and geometry makes one explicit tensor too expensive for small circuits, or holds, and compression lets a program contradict its own count.',
  reading: 'The split is on the characteristic of the field, and each branch has its own hard polynomial. The tensor behind the first one is built at the top, without using the split, and joins the branch without ports. Neither branch is refuted: both give a lower bound, and the two bounds meet at the projection near the end.',

  moves: [
    {
      id: 'witness',
      kind: 'construction',
      title: 'Build a costly 0-1 tensor',
      ref: 'Thm. 11.2',
      statementNodeId: 'pack-witness',
      obstacle: 'The sites and prices are not explicit, but the hard polynomial has to be. The tensor must be fixed before the placement is known.',
      idea: tex`For given sites, some Vandermonde matrix has a tensor of minors that costs nearly as much as sending every index from the center. Treat the parameters of the matrix as unknowns, encode the resulting polynomials by integers, and store the integers in binary. Linear maps on the rows recover the tensor for any Vandermonde matrix.`,
      outcome: tex`A tensor $T$ with entries $0$ and $1$, depending only on the number of rows $d$ and a size parameter $w$. At every placement with unit sites centered at the tip of a cone, as in Theorem 7.1, it restricts to a tensor whose weighted price is within $O(d)$ of the cost of the star, in which each index is sent from the center.`,
      remaining: 'Show that a sum of terms from a small circuit costs less than that.',
      evidence: [T112, T81, passage('One binary tensor for all Vandermonde matrices, §11', 'packing.tex#L235-L292')]
    },
    {
      id: 'ports',
      kind: 'case-split',
      title: 'Ports or no ports?',
      ref: '§1, §2',
      context: tex`Place the indices of a tensor at sites joined by wires. Numerical invariants of tensors, called prices, charge a wire with $q$ possible labels its length times $\log q$. The distances that can arise form a class of metric spaces for each characteristic. The characteristic admits ports when some regular graphs of one fixed degree and unbounded order expand in all of these spaces: the mean squared distance between two random vertices is at most a fixed multiple of the mean squared length of an edge. The basic theory of prices and their metric spaces, and the definition of ports, are quoted from a companion paper on the geometry of tensors.`,
      obstacle: 'A circuit can reuse and cancel intermediate results, so counting the terms of the polynomial says little about its size.',
      idea: 'Use the geometry of tensor prices. The paper does not decide which characteristics have ports. It shows that either answer gives a circuit lower bound.',
      outcome: 'Two situations that together cover every characteristic, including zero.',
      remaining: 'Each one needs its own hard polynomial.',
      evidence: [PORTS, PORTS_CLASS, PRICE_THEORY, SPACES, COMPLETION]
    },
    {
      id: 'place',
      kind: 'construction',
      title: 'Place all rows once',
      ref: 'Thm. 7.1',
      statementNodeId: 'lamp-certificate',
      obstacle: tex`Take a polynomial with one variable from each of $d$ rows in every monomial. A small circuit writes its coefficient tensor as a sum of terms, each of low rank across some balanced cut of the rows, and the cut changes from term to term. A placement suited to one cut may be useless for the next.`,
      idea: tex`Put the rows at unit distance from a center. For each cut, move two nearby suppliers away from the center so that the wires to their rows shorten. In Euclidean space some bisection gains only $O(\sqrt d)$ in total. Without expansion, random-walk entropy yields directions with a larger gain, and products of spaces combine them for all cuts.`,
      outcome: tex`One placement in which every balanced cut shortens the wires at total first-order rate at least a constant times $d/\sqrt m$, where $m=\lceil\log_2 d\rceil$.`,
      remaining: 'A tensor that is expensive at these same sites.',
      evidence: [T71, ONE_PLACEMENT, passage('When expansion fails, introduction', 'intro.tex#L155-L166')],
      detail: {
        moves: [
          {
            id: 'place-log',
            kind: 'claim',
            title: 'Every sparse graph fails by a log',
            ref: 'Thm. 4.2',
            statementNodeId: 'thm-loggraph',
            obstacle: 'Having no ports says that no family of graphs satisfies a uniform bound. It does not say how badly one given graph fails.',
            idea: tex`Suppose one large graph had too small a comparison constant. Average the walk on a graph, insert a copy of the large graph at each vertex, and repeat. The orders grow, the constants stay bounded, and a port family appears.`,
            outcome: tex`On an $n$-vertex graph of degree $D$, any constant $\beta$ that bounds the mean squared pair distance by the mean squared edge length, for all placements, satisfies $\beta\ge c\log n/\log(D+1)$.`,
            evidence: [T42, passage('Opening of §4', 'entropy.tex#L27-L34'), node('lem-power', 'Lemma 4.1')]
          },
          {
            id: 'place-entropy',
            kind: 'claim',
            title: 'Short moves reveal few bits',
            ref: 'Thm. 5.1',
            statementNodeId: 'thm-entropy',
            obstacle: 'Degree counts possible destinations. A walk may have many destinations and still reveal little, because a few carry most of the probability or many share a label.',
            idea: tex`Compare two walks on the same states: a physical walk whose moves should be short, and a demand walk whose moves should be long. Measure each by the information in a label of the state.`,
            outcome: tex`If demand moves are at most $\beta\ge1$ times as long in mean square, in every placement, then one demand step reveals at most $C\beta(1+a)$ bits, where $a$ is the entropy rate of the labels along the physical walk. If it reveals more, some placement makes the demand moves long.`,
            evidence: [T51, passage('Discussion after Theorem 5.1', 'entropy.tex#L216-L224')]
          },
          {
            id: 'place-product',
            kind: 'construction',
            title: 'Make products available',
            ref: 'Thm. 6.1',
            statementNodeId: 'prod-main',
            obstacle: tex`Two placements are combined by an $\ell_2$ product of their spaces. That product has to stay among the spaces allowed for the characteristic.`,
            idea: 'Take a minimal subclass without ports. The part of it whose distance tables survive all powers still has no ports, so by minimality it is the whole subclass. Minimality then also handles products of two different tables.',
            outcome: tex`A nonempty subclass that still has no ports and is closed under finite $\ell_2$ products.`,
            evidence: [T61, node('prod-power-obstruction', 'Lemma 6.3')]
          },
          {
            id: 'place-separate',
            kind: 'claim',
            title: 'Separate the row averages',
            ref: 'Lemma 7.2',
            statementNodeId: 'lamp-lemma',
            obstacle: 'Each cut reads only one bit about a row, yet the averages over cuts must tell rows apart.',
            idea: tex`Encode a word of rows as the change of one lamp in an array. Reports read through the cuts, hashed in stages, identify a typical change up to a short list. An unprepared change is long. Preparing the reports first makes the same change cheap, so the preparation itself must cover the distance.`,
            outcome: tex`For any distribution on the cuts, two points per cut at distance at most $1$, such that the averages $u_i$ of the points selected by row $i$ have root-mean-square separation at least $c/\sqrt m$. Here $m$ is the base-two logarithm of the number of rows.`,
            evidence: [L72, L73, passage('End of the proof of Lemma 7.2', 'lamps.tex#L367-L378')]
          },
          {
            id: 'place-certify',
            kind: 'construction',
            title: 'Turn separation into a saving',
            ref: 'Thm. 7.1',
            obstacle: 'The separation is known for one distribution on the cuts at a time, and only on average over them.',
            idea: tex`Let $u_i$ be the average point of row $i$. Look from the barycenter of the $u_i$ in the tangent cone there. The variance inequality turns separation into an average score. Minimax finds a mixture of configurations that is good for every cut, and an $\ell_2$ product realizes the mixture as one configuration. A further product over cyclic shifts of the rows gives every row norm one.`,
            outcome: tex`Unit row sites with barycenter at the tip, and for each cut two points at distance at most $1$ with total score at least $c\,d/\sqrt m$.`,
            evidence: [passage('Proof of Theorem 7.1', 'lamps.tex#L382-L436'), T71]
          }
        ],
        transitions: [
          {
            id: 'place-t1',
            from: ['place-log'],
            to: 'place-entropy',
            kind: 'transforms',
            label: 'degree to bits',
            question: 'How does a statement about degree become one about information?',
            explanation: tex`The logarithmic bound charges a walk $\log(D+1)$ for its number of destinations. The proof of Theorem 5.1 runs a walk on an array of lamps written from the observed labels. After rare displacements are dropped, Corollary 4.3 forces the net displacement to carry many bits. Coding the same displacement from the labels bounds those bits through the entropy rate.`,
            evidence: [T51, node('cor-support', 'Corollary 4.3'), node('claim-thm-entropy-6', 'Proof of Theorem 5.1, displacement entropy'), node('claim-thm-entropy-7', 'Proof of Theorem 5.1, coding the translation')]
          },
          {
            id: 'place-t2',
            from: ['place-log', 'place-entropy'],
            to: 'place-product',
            kind: 'applies',
            label: 'keeps ports out',
            question: 'How do these bounds lead to products?',
            explanation: tex`The entropy bound supplies grids of words with large variance per coordinate, which shows that the tables surviving all powers still admit no ports. The logarithmic bound is used for minimality: it gives a quantitative failure at every fixed graph, and that failure persists in the intersection of a decreasing chain of classes.`,
            evidence: [passage('Proof plan of Theorem 6.1', 'product.tex#L38-L49'), passage('Proof of Theorem 6.1, existence of a minimal class', 'product.tex#L431-L452')]
          },
          {
            id: 'place-t3',
            from: ['place-entropy', 'place-product'],
            to: 'place-separate',
            kind: 'constructs',
            label: 'place lamps',
            question: 'Where do both inputs enter?',
            explanation: tex`Lemma 7.3 needs a placement obeying a separate length limit on every edge of the lamp graph. Closure under products makes the squared-distance tables a convex cone, so minimax reduces all the limits to one weighted average. Theorem 5.1 then applies: redrawing the whole lamp array reveals more bits than the physical moves can pay for, so some placement puts independent arrays far apart. In the proof of Lemma 7.2, an exchange inequality passes this distance on to a single unprepared lamp change.`,
            evidence: [L73, passage('Proof of Lemma 7.3', 'lamps.tex#L201-L225'), passage('From arrays to one lamp, proof of Lemma 7.2', 'lamps.tex#L285-L294')]
          },
          {
            id: 'place-t4',
            from: ['place-product', 'place-separate'],
            to: 'place-certify',
            kind: 'constructs',
            label: 'minimax, then product',
            question: 'Why does one placement serve every cut?',
            explanation: tex`Lemma 7.2 answers every distribution on the cuts with some configuration. Minimax reverses the order: a single convex combination of finitely many configurations scores at least $c\,d/(2\sqrt m)$ on every cut. The product theorem is what allows that combination to be an actual point configuration in the class.`,
            evidence: [passage('Proof of Theorem 7.1, minimax and product', 'lamps.tex#L413-L424')]
          }
        ]
      }
    },
    {
      id: 'expensive',
      kind: 'claim',
      title: 'Small circuits cannot pay for it',
      ref: 'Thm. 3.1',
      statementNodeId: 'thm-lowdegree',
      obstacle: tex`A circuit of size $s$ gives up to $2^d$ low-rank terms, each on its own cut, and a border circuit gives only a limit of such sums.`,
      idea: tex`Scale the two suppliers of each term towards the center by a small factor $\tau$. A term of rank $R$ pays at most $\tau\log R$ for the wire between them and saves on the wires to the rows. Every term then costs less than the star, unless $R$ is large. All terms use the same row sites, so one price bounds the sum and its limits.`,
      outcome: tex`Take a field whose characteristic has no ports and a large even $d$. The degree-$d$ polynomial of the 0-1 tensor $T_d$ has border size at least $\exp(c\,dw/\sqrt m)$, with $w=\lceil a\,d\,m^{3/2}\rceil$, $m=\lceil\log_2d\rceil$ and absolute constants $a,c$. With $n$ variables and $d$ chosen to match, this is $\exp(\Omega((\log n)^2/(\log\log n)^2))$.`,
      remaining: 'This polynomial is not yet Hamiltonian cycle or the permanent.',
      evidence: [T31, C32, PROOF_31]
    },
    {
      id: 'clocks',
      kind: 'claim',
      title: 'Compress a longer computation',
      ref: 'Thm. 14.1',
      statementNodeId: 'thm-gap',
      obstacle: tex`The witness here is a table of counts: $U_n^*(x)$ is the signed number of computation paths of the program written in the input $x$. For a contradiction, a program must evaluate a network that describes its own count. Done directly, this takes more public steps than the program has.`,
      idea: tex`Ports give exact identities, taken from a companion paper, that rewrite a tensor network with far fewer bits shared between positions. The public part handles only the layout and the shared bits. The remaining checks split into short private jobs, which separate processors can run.`,
      outcome: tex`Two clocks, $T_-\approx Rn^{1-b}$ and $T_+\approx Rn^{1+b}$ with a small $b>0$, for descriptions of at most $R$ words. A set of $R$ copies of $U_n^*$ counts the successes of any program at the smaller clock, and a program at the smaller clock can simulate a count at the larger one.`,
      remaining: 'Use the gap against a small circuit for the table.',
      evidence: [T141, passage('Compression from ports, §13', 'compress.tex#L3-L75'), passage('Definition of the signed counts, §12', 'model.tex#L22-L42')]
    },
    {
      id: 'selfcount',
      kind: 'claim',
      title: 'A count that exceeds itself',
      ref: 'Thm. 12.2',
      statementNodeId: 'thm-stretch',
      obstacle: tex`Let $P_n^*$ be the polynomial whose coefficients are the signed counts $U_n^*(x)$. A border circuit for it gives the right coefficients only in a limit. Single terms may blow up there even though their sum stays finite, and a program that counts one path at a time sees only single terms.`,
      idea: tex`Replace each term by a matrix over a finite field. The sum of the matrices acts on one fixed nonzero vector as multiplication by the true count. A program can then count matrix entries and add one, which contradicts the count of its own successes.`,
      outcome: tex`Over every field whose characteristic admits ports, $P_n^*$ has border size greater than $2^{n^\sigma}$ for some $\sigma>0$ and all large $n$.`,
      remaining: tex`Theorem 12.2 also states the bound for Hamiltonian cycle and the permanent. That part is the projection step below.`,
      evidence: [T122, PROOF_STRETCH],
      detail: {
        moves: [
          {
            id: 'self-suppose',
            kind: 'assumption',
            title: 'Suppose a small border circuit',
            ref: 'Lemma 16.1',
            statementNodeId: 'lem-parse-tables',
            context: tex`A temporary assumption: for a large $n$, $P_n^*$ has degree-component border size at most $m_0=\lfloor2^{n^\sigma}\rfloor$. The other steps here are conditional on it.`,
            obstacle: 'The assumption concerns limits of outputs of many different circuits, with no single circuit to work with.',
            idea: tex`Write all circuits of size $m_0$ at once. One integral polynomial map $Y(X)$, in a number of parameters $X$ polynomial in $n+m_0$, has every possible degree-$n$ output among its values.`,
            outcome: tex`The coefficient vector $c$ of $P_n^*$ lies in the closure of the image of $Y$.`,
            evidence: [L161, passage('Assumption for contradiction, §16', 'parse.tex#L12-L22')]
          },
          {
            id: 'self-curve',
            kind: 'construction',
            title: 'Reach the limit on a curve',
            ref: 'Prop. 17.2',
            statementNodeId: 'prop-descent-curve',
            obstacle: tex`No parameter value $X$ need satisfy $Y(X)=c$.`,
            idea: tex`Choose an algebraic curve of parameters and a place on it, possibly at infinity, where every output coefficient is finite and equals $c$. In characteristic zero, first pass to a prime $p$ of manageable size.`,
            outcome: tex`Curve equations over a finite field that can be evaluated quickly, and a place where $Y$ takes the value $c$. The parameters themselves may have poles there.`,
            evidence: [P172, L171]
          },
          {
            id: 'self-matrix',
            kind: 'construction',
            title: 'Read it with matrices',
            ref: 'Lemma 18.1',
            statementNodeId: 'lem-pins',
            obstacle: tex`If $u=t^{-1}$ and $v=t^{-1}-t$, then $u^2$ and $uv$ both blow up at $t=0$, while $u^2-uv=1$. A counting path sees one such monomial at a time.`,
            idea: tex`Use residues of differentials on the curve and the Cartier operator, a $p$-th-root operator that makes the residue rule linear in the terms.`,
            outcome: tex`A matrix $W_\mu$ over $\mathbb F_p$ for each monomial $X^\mu$, and one nonzero vector $\Omega$. For every polynomial expression of bounded degree with a finite value $z\in\mathbb F_p$ at the place, the weighted sum of its matrices sends $\Omega$ to $z\Omega$. Single entries can be counted modulo $p$ by a short program.`,
            evidence: [L181, passage('Opening of §18', 'cartier.tex#L3-L16')]
          },
          {
            id: 'self-program',
            kind: 'construction',
            title: 'A program that adds one',
            ref: 'Proof of 12.2',
            statementNodeId: 'claim-thm-stretch-3',
            obstacle: tex`The program has to work without computing the vector $\Omega$, and it must refer to its own description.`,
            idea: tex`Give the program an index $H$ as data. It guesses another index $I$ and a monomial, and counts the entry in row $I$, column $H$ of $W(I)$, the weighted matrix sum for its own description with $I$ in place of $H$. It accepts once more when $H=H_*$, an index with $\Omega(H_*)\ne0$.`,
            outcome: tex`A program within the smaller clock whose success count modulo $p$ is $\mathbf 1_{\{H=H_*\}}+\sum_I W(I)_{I,H}$.`,
            evidence: [node('claim-thm-stretch-3', 'Proof of Theorem 12.2, the counting program'), passage('Proof of Theorem 12.2, choice of the program', 'border.tex#L36-L66')]
          },
          {
            id: 'self-contradict',
            kind: 'exclusion',
            title: 'The two counts disagree',
            ref: 'Proof of 12.2',
            statementNodeId: 'claim-thm-stretch-4',
            obstacle: tex`The program counts along a column, while the identity from the curve is about whole rows.`,
            idea: tex`Let $Z(H)$ be the true success count. Multiply the column formula by $\Omega(H)$ and sum over $H$. Exchanging the sums completes row $I$ of $W(I)\Omega$, which equals $Z(I)\Omega(I)$.`,
            outcome: tex`$\sum_H Z(H)\Omega(H)=\Omega(H_*)+\sum_I Z(I)\Omega(I)$, so $\Omega(H_*)=0$, against its choice. No such small border circuit exists.`,
            evidence: [node('claim-thm-stretch-4', 'Proof of Theorem 12.2, summing against Ω'), passage('Proof of Theorem 12.2, contradiction', 'border.tex#L68-L79')]
          }
        ],
        transitions: [
          {
            id: 'self-t1',
            from: ['self-suppose'],
            to: 'self-curve',
            kind: 'constructs',
            label: 'point in the closure',
            question: 'What does a border circuit give, if not a circuit?',
            explanation: tex`It gives membership of $c$ in the closure of the image of $Y$. In characteristic zero, Lemma 17.1 keeps this membership after reduction modulo a suitable prime. Proposition 17.2 then realizes the point as the value of $Y$ at a place of a curve, with equations short enough for the program to use.`,
            evidence: [L171, P172, passage('Opening of §17', 'curve.tex#L3-L11')]
          },
          {
            id: 'self-t2',
            from: ['self-curve'],
            to: 'self-matrix',
            kind: 'transforms',
            label: 'by residues',
            question: 'Why may terms with poles be handled one by one?',
            explanation: tex`Suppose an expression $A$ has the finite value $z\in\mathbb F_p$ at the place. For a $p$-power $q$, $A^q-z=(A-z)^q$ vanishes to order at least $q$. So $A^q\eta$ and $z\eta$ have the same residue for every test differential $\eta$ with a pole of order less than $q$. The Cartier operator turns this into a rule linear in $A$, so it can be applied term by term and summed afterwards. Only the whole sum has to be finite.`,
            evidence: [passage('Residue identity, §18', 'cartier.tex#L35-L46'), L181]
          },
          {
            id: 'self-t3',
            from: ['self-suppose', 'self-matrix'],
            to: 'self-program',
            kind: 'applies',
            label: 'countable entries',
            question: 'Why does the program fit in its time?',
            explanation: tex`It multiplies two counts. One is the coefficient of $X^\mu$ after the polynomials $Y(X)$ of Lemma 16.1 are substituted into the network. It is counted by guessing the terms of $Y$, which takes the larger clock by Lemma 16.2, and Theorem 14.1(2) simulates that within the smaller one. A single matrix entry is counted by the short procedure of Lemma 18.1. The index $H$ sits in one reserved field of the description, so the same code works for every $H$.`,
            evidence: [L161, L162, T141, passage('Proof of Theorem 12.2, time and description', 'border.tex#L57-L66')]
          },
          {
            id: 'self-t4',
            from: ['self-curve', 'self-matrix', 'self-program'],
            to: 'self-contradict',
            kind: 'excludes',
            label: 'columns meet rows',
            question: 'Where does the contradiction come from?',
            explanation: tex`By Theorem 14.1(1) the program's success count equals $Z(H)$ in $\mathbb F_p$, the value the network assigns to its description. At the place on the curve $Y$ takes the value $c$, so the substituted network has the finite value $Z(H)$ there. The matrices then give $W(H)\Omega=Z(H)\Omega$ for every $H$. Both describe the same numbers, but the program has one extra success at $H_*$. The vector $\Omega$ is needed only in the proof, never by the program.`,
            evidence: [P172, passage('Row identity in the proof of Theorem 12.2', 'border.tex#L21-L34'), passage('Proof of Theorem 12.2, contradiction', 'border.tex#L68-L79')]
          }
        ]
      }
    },
    {
      id: 'project',
      kind: 'construction',
      title: 'Project from Hamiltonian cycle',
      ref: 'Lemma 3.4',
      statementNodeId: 'gadget-verifier',
      obstacle: 'The hard polynomials were built for the proof. The theorem is about two classical ones, and at every large order.',
      idea: tex`Each hard polynomial sums weights over the inputs accepted by a small Boolean verifier. Encode the verifier as a graph: bits become paths traversed one way or the other, and clauses become shared vertices. The permanent uses a matching gadget with the entry $\tfrac12$, so it needs a characteristic other than two. In characteristic two the permanent equals the determinant, which has small circuits.`,
      outcome: tex`A verifier of length $s$ is a projection of the Hamiltonian cycle polynomial of order $O(s+1)$, and of the permanent outside characteristic two. A small circuit for either would give one for the hard polynomial.`,
      remaining: 'Compare the bounds from the two cases.',
      evidence: [L34, NO_PORTS, PORT_TRANSFER, passage('The permanent in characteristic two, introduction', 'intro.tex#L10-L18')]
    },
    {
      id: 'conclude',
      kind: 'conclusion',
      title: 'The weaker bound holds over every field.',
      statementNodeId: 'thm-main',
      obstacle: tex`The two cases give bounds of different shape, and the exponent in the port case depends on the characteristic. The theorem has one absolute constant.`,
      idea: tex`The case without ports gives $\exp(c(\log N)^2/(\log\log N)^2)$ with an absolute $c$. The case with ports gives $2^{N^\varepsilon}$, which exceeds it with the same $c$ once $N$ is large. The dependence on the characteristic goes into the threshold $N_0(\chi)$.`,
      outcome: tex`The stated lower bound for Hamiltonian cycle over every field, and for the permanent outside characteristic two.`,
      remaining: 'Nothing in the proof. It does not say which characteristics have the stronger bound.',
      evidence: [T11, COMPLETION]
    }
  ],

  transitions: [
    {
      id: 't-noports',
      from: ['ports'],
      to: 'place',
      kind: 'splits',
      label: 'no ports',
      question: 'What does the failure of expansion give?',
      condition: 'The characteristic has no ports',
      context: 'On this branch no family of fixed-degree graphs of unbounded order expands uniformly in the wire metric spaces of the characteristic.',
      explanation: tex`Failure of expansion means that, for any proposed family of graphs of one degree and unbounded order and any constant, some graph of the family has a placement in some allowed space where typical pairs are far apart and edges are short. That freedom is what the placement needs: the row wires can shorten by more than Euclidean space permits, while the two suppliers of a term stay close.`,
      evidence: [PORTS, passage('When expansion fails, introduction', 'intro.tex#L155-L166'), T71]
    },
    {
      id: 't-ports',
      from: ['ports'],
      to: 'clocks',
      kind: 'splits',
      label: 'has ports',
      question: 'What does expansion give?',
      condition: 'The characteristic admits ports',
      context: 'On this branch one family of fixed-degree graphs expands uniformly in all wire metric spaces of the characteristic.',
      explanation: tex`Expansion yields local tensor identities that compress a network while preserving its value. The identities reduce the wiring at the price of higher degree, and the port graphs restore bounded degree at a fixed cost. The construction is quoted from a companion paper, not proved here.`,
      evidence: [passage('An exact expansion with fewer shared bits, §13', 'compress.tex#L14-L51'), PORTS]
    },
    {
      id: 't-compare',
      from: ['place', 'witness'],
      to: 'expensive',
      kind: 'bounds',
      label: 'compare two prices',
      question: 'Why must the circuit be large?',
      explanation: tex`The tensor $T$ depends only on $d$ and $w$. Theorem 11.2 applies to it at the sites that Theorem 7.1 supplies, and only the linear maps that recover the costly tensor depend on those sites.

Suppose $T$ comes from a border circuit of size $s$. Lemma 3.3 writes it as a limit of sums of at most $2^d$ terms, each of rank at most $2^{O(d)}(s+1)$ on a balanced cut. The row maps that turn $T$ into the costly tensor keep this form. Price both sides at the same row sites, with the suppliers of each term at $\tau$ times the two points of Theorem 7.1, where $\tau=\eta/(d\sqrt m)$ for a small constant $\eta$.

The placement makes every term cheaper than the star. The tensor says the total is almost as expensive as the star. The function $\mathcal F(r)$ below bounds the cost of sending one weighted row index a distance $r$, so the star costs at most $d\,\mathcal F(1)$.`,
      matchHeads: ['Supplied', 'Needed for the comparison'],
      matches: [
        {
          supplied: tex`Unit sites with barycenter at the tip of a cone (Theorem 7.1)`,
          required: tex`The sites at which Theorem 11.2 makes $T$ costly`,
          note: 'Theorem 11.2 also asks for homogeneous prices and spare Euclidean coordinates. The coordinates come from a product with a Hilbert space, allowed because the class is closed under products, rescaling and limits.',
          evidence: [T71, T112, ONE_PLACEMENT, passage('Product with a Hilbert space, §2', 'prices.tex#L160-L181')]
        },
        {
          supplied: tex`Two points per cut at distance at most $1$ (Theorem 7.1)`,
          required: tex`A rank-$R$ term pays at most $\tau\log R$ for its shared wire`,
          evidence: [T71, PROOF_31]
        },
        {
          supplied: tex`Total score at least $c_0d/\sqrt m$ on every listed cut (Theorem 7.1)`,
          required: tex`A first-order saving on whichever balanced cut a term uses`,
          note: tex`Theorem 7.1 allows sides as small as a quarter of the rows. Lemma 3.3 gives at least a third.`,
          evidence: [T71, L33, ONE_PLACEMENT]
        },
        {
          supplied: tex`Supplier norms $O(\sqrt{m+\log L})$ for $L$ cuts, so $O(\sqrt d)$ for $L\le2^d$`,
          required: tex`A second-order error $O(w\tau^2d^2)$, below the saving when $\eta$ is small`,
          evidence: [T71, PROOF_31]
        },
        {
          supplied: tex`$\mathcal F'(1)$ of order $w$ and $|\mathcal F''|=O(w)$ on $[1/2,2]$ (Theorem 11.2)`,
          required: tex`Shorter wires must lower the price by order $w/m$ per term`,
          evidence: [T112, PROOF_31]
        },
        {
          supplied: tex`Weighted price at least $d\,\mathcal F(1)-O(d)$ (Theorem 11.2)`,
          required: 'A lower bound for the tensor close to the cost of the star',
          evidence: [T112]
        },
        {
          supplied: tex`Sharing an $L$-valued label among the rows costs $O(\sqrt m\log L)$ (Lemma 2.2)`,
          required: tex`Adding at most $2^d$ terms costs only $O(d\sqrt m)$`,
          evidence: [L22, L111]
        },
        {
          supplied: 'Tensors below a given weighted price form a closed set (Lemma 11.1)',
          required: 'The bound must survive limits, since the circuit is a border circuit',
          evidence: [L111, L21]
        }
      ],
      conclusion: tex`What remains is $\tau\log(s+1)+O(d\sqrt m)\ge c_1w/m$. With $w=\lceil a\,d\,m^{3/2}\rceil$ and $a$ large, the error is absorbed. Dividing by $\tau$ gives $\log s$ of order at least $dw/\sqrt m$.`,
      evidence: [PROOF_31, L33]
    },
    {
      id: 't-diagonal',
      from: ['clocks'],
      to: 'selfcount',
      kind: 'applies',
      label: 'makes self-reference fit',
      question: 'Why can a program evaluate its own count?',
      explanation: tex`Wire $R$ copies of the table $U_n^*$ so that they count the successes of a program at the smaller clock. If the table had a small circuit, that circuit could replace the copies. Counting in the substituted network needs the larger clock, and compression brings it back under the smaller one. So the program can work on a network that describes itself.`,
      matchHeads: ['Supplied by 14.1', 'Required by the contradiction'],
      matches: [
        {
          supplied: tex`Part 1: $R$ copies of $U_n^*$ give the exact success count at cap $T_-$, with one pairing for all descriptions of at most $R$ words`,
          required: tex`The coefficient vector of $P_n^*$ must yield the true count $Z(H)$ for every index $H$ placed in the description`,
          evidence: [T141, passage('Contraction with pinned description, §16', 'parse.tex#L70-L77')]
        },
        {
          supplied: tex`Part 2: a computation at cap $T_+$ without private jobs is simulated in $o(T_-)$ public steps with jobs`,
          required: tex`The coefficient counts of Lemma 16.2 run at cap $T_+$, but the program has only $T_-$`,
          evidence: [T141, L162]
        },
        {
          supplied: 'The simulation gives the count as a sum of monomials in fixed scalars, valid in any commutative ring where the compressor identities hold',
          required: tex`The count is needed modulo a prime $p$`,
          note: tex`In characteristic zero, Lemma 17.1 picks a $p$ at which the fixed identities still hold. That new characteristic need not have ports.`,
          evidence: [T141, L171, passage('Identities at the new prime, §17', 'curve.tex#L105-L114')]
        },
        {
          supplied: tex`Descriptions of up to $R$ words are allowed`,
          required: tex`The code, the advice and the index must fit in the description`,
          note: tex`They use a fixed code and $M^{O(1)}=o(R)$ bits of data, where $M=m_0+n+w$, $m_0$ is the supposed circuit size and $w$ is the word length.`,
          evidence: [T141, passage('Proof of Theorem 12.2, time and description', 'border.tex#L57-L66')]
        }
      ],
      conclusion: 'The clocks settle time and self-reference. They do not deal with limits, which is the work of the curve and the matrices inside the next step.',
      evidence: [SELF_COUNT, T141, PROOF_STRETCH]
    },
    {
      id: 't-project',
      from: ['expensive', 'selfcount'],
      to: 'project',
      kind: 'closes-cases',
      label: 'hard verifier either way',
      question: 'What do the two branches have in common?',
      explanation: tex`Every characteristic falls in one of the two cases, so there is always a hard polynomial. In both cases it is a sum over accepted inputs of a Boolean verifier of polynomial size, which is all Lemma 3.4 needs. Without ports the verifier guesses one entry per row and checks that the entry of $T_d$ is one. With ports it guesses an input and a computation path and weights it by $+1$ or $-1$.

Substituting constants can mix degrees. The proof therefore isolates the degree-$N$ part of the circuit before projecting, which costs a factor $O((N+1)^2)$.`,
      evidence: [NO_PORTS, PORT_TRANSFER, passage('VNP membership of the tensor polynomial', 'comparison.tex#L249-L260')]
    },
    {
      id: 't-conclude',
      from: ['project'],
      to: 'conclude',
      kind: 'bounds',
      label: 'keep the weaker bound',
      question: 'Why does the bound survive the projection?',
      explanation: tex`The order $N$ of the graph is polynomial in the size $n$ of the hard instance, so $\log N$ and $\log n$ agree up to a constant factor. Without ports, the exponent $(\log n)^2/(\log\log n)^2$ keeps its form and outweighs the $O(\log N)$ cost of isolating the degree. With ports, $2^{n^\sigma}$ becomes $2^{N^\varepsilon}$. Orders in between are reached by padding with a forced path or an identity block.`,
      evidence: [NO_PORTS, PORT_TRANSFER, COMPLETION]
    }
  ],

  traces: [
    {
      id: 'root-log',
      name: tex`The factor $\sqrt m$`,
      about: tex`How $m=\lceil\log_2 d\rceil$ passes from the geometry to the final exponent, on the branch without ports.`,
      stops: [
        { moveId: 'place-separate', note: tex`Row averages are separated by at least $c/\sqrt m$.`, evidence: [L72] },
        { moveId: 'place', note: tex`The saving rate is $d/\sqrt m$ on every balanced cut.`, evidence: [T71] },
        { moveId: 'expensive', note: tex`The saving per term, of order $w/m$, must beat the $O(d\sqrt m)$ cost of summing. This leads to $w\approx d\,m^{3/2}$ and exponent $dw/\sqrt m\approx d^2m$.`, evidence: [PROOF_31] },
        { moveId: 'conclude', note: tex`With $\log n\approx w$, $d\approx\log n/(\log\log n)^{3/2}$, so $d^2m\approx(\log n)^2/(\log\log n)^2$.`, evidence: [C32, passage('Proof of Corollary 3.2', 'comparison.tex#L230-L243')] }
      ]
    }
  ]
}
