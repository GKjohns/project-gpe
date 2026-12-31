// The strategy of "The extended Riemann hypothesis for Dedekind zeta functions" (openai/math, December 2026).
// Model-written and checked against the TeX, mainly the two closing proofs (main.tex, L3013–3022 and L11427–11454), the
// arithmetic bound (§12, L6227–6692) and the assembly of the digits (§14, L7134–7509).
// The argument rests on companion preprints, cited as [ACH], [Geom] and [ATG] in the paper; each use of them is named where
// it occurs, and their proofs were not checked here. Statement text is never repeated: it comes from the digest through `nodeId`.
// Prose is editorial; every entry points at what it rests on. Bump `version` when ids change.
import type { Evidence, Strategy } from '../strategy'

const tex = String.raw
const node = (nodeId: string, locator: string): Evidence => ({ basis: 'paper', nodeId, locator })
const passage = (locator: string, lines: string): Evidence => ({ basis: 'paper', locator, sourceRef: `main.tex#${lines}` })
const reading = (locator: string): Evidence => ({ basis: 'interpretation', locator })

const T11 = node('r-main', 'Theorem 1.1')
const D32 = node('a-regular', 'Definition 3.2')
const L33 = node('a-target', 'Lemma 3.3')
const P34 = node('a-orders', 'Proposition 3.4')
const L35 = node('a-weighted', 'Lemma 3.5')
const T42 = node('r-input', 'Theorem 4.2')
const L43 = node('r-residue', 'Lemma 4.3')
const D53 = node('r-admissible', 'Definition 5.3')
const T55 = node('r-bound', 'Theorem 5.5')
const T56 = node('r-construction', 'Theorem 5.6')
const T66 = node('t-knowledge', 'Theorem 6.6')
const T712 = node('r-masks', 'Theorem 7.12')
const L714 = node('r-frobread', 'Lemma 7.14')
const D91 = node('r-tagrules', 'Definition 9.1')
const T92 = node('r-tagpressure', 'Theorem 9.2')
const T101 = node('r-interface', 'Theorem 10.1')
const T112 = node('r-activation', 'Theorem 11.2')
const C113 = node('r-surplus', 'Corollary 11.3')
const L121 = node('r-lowarch', 'Lemma 12.1')
const L122 = node('r-eligible', 'Lemma 12.2')
const D131 = node('a-full', 'Definition 13.1')
const T132 = node('a-digit', 'Theorem 13.2')
const L141 = node('a-admitassembly', 'Lemma 14.1')
const L142 = node('a-triangular', 'Lemma 14.2')
const P143 = node('a-estimate', 'Proposition 14.3')
const T161 = node('t-mirrorbound', 'Theorem 16.1')
const T171 = node('t-pulse', 'Theorem 17.1')
const L182 = node('t-transfer', 'Lemma 18.2')
const T201 = node('a-upgrade', 'Theorem 20.1')
const EXCESS = passage('The definition of the excess per output, §5', 'L2680-L2738')
const BUDGET = passage('Height and angular budgets, §5', 'L2740-L2784')
const COMPANION = passage('Proof of Theorem 4.2, citing [ACH, Theorem A.1(1)–(3)]', 'L2404-L2427')
const LOW = passage('Low sensors, §12.1', 'L6263-L6304')
const STAGE1 = passage('Using the prime excess, §12.2', 'L6451-L6478')
const LATER = passage('Propagation to smaller scales, §12.2', 'L6480-L6534')
const COVER = passage('Covering the dilation classes, §12.2', 'L6536-L6557')
const EXTRACT = passage('Extraction in characteristic zero, §12.3', 'L6573-L6679')
const END55 = passage('Proof of Theorem 5.5', 'L6681-L6692')
const BLOCKS = passage('Proof of Theorem 5.6 from Theorem 13.2', 'L7447-L7509')
const TWO_BOUNDS = passage('Proof of Theorem 1.1 from the two bounds, §5', 'L3013-L3022')
const CLOSING = passage('Proof of the main theorem, §20', 'L11442-L11454')

export const riemannHypothesis: Strategy = {
  manuscriptId: 'The-extended-Riemann-hypothesis-for-Dedekind-zeta-functions-December-11-2026',
  version: '1',
  question: 'Why should every zero of the zeta function of a number field, in the strip where they are hard to locate, lie on the middle line?',
  target: tex`For every number field $K$, every zero of the Dedekind zeta function $\zeta_K(s)$ with $0<\operatorname{Re}s<1$ has $\operatorname{Re}s=\frac12$. The case $K=\mathbb Q$ is the ordinary Riemann hypothesis, for $\zeta(s)$.`,
  targetRef: 'Theorem 1.1',
  form: 'Proof by contradiction, two bounds on one quantity',
  summary: 'The argument is conditional on results that this paper quotes and does not prove. The main one is an inequality between sizes of tensors (in the paper, geometric tensor functionals) from the companion preprint "Adelic comparison for tensors and Hodge filtrations". Others come from the companion "Euclidean geometry in the asymptotic spectrum of tensors". The paper supposes that a zero lies off the middle line and turns it into a surplus of primes (its “prime excess”). With that surplus it argues that a certain quantity, the excess per output, is at most nearly zero. A separate construction is meant to make the same quantity arbitrarily large.',
  reading: 'The figure starts from a temporary assumption. Two estimates of the same quantity then run side by side, one from above and one from below, and the paper concludes from their conflict. Only the estimate from above uses the surplus of primes. Steps that use companion preprints name them, and the proofs in those preprints are not part of this figure.',

  moves: [
    {
      id: 'suppose',
      kind: 'assumption',
      title: 'Suppose a zero is off the line.',
      ref: '§3',
      context: tex`A temporary assumption, against Theorem 1.1. For some number field, the Dedekind zeta function has a zero $\rho$ with $0<\operatorname{Re}\rho<1$ and $\operatorname{Re}\rho\ne\frac12$.`,
      obstacle: tex`The field is arbitrary. The later counting of primes needs a field $K$ that is Galois over $\mathbb Q$, so that each prime has a Frobenius class in one fixed group.`,
      idea: tex`Pass to the normal closure $K$ of the field. Proposition 3.4 compares orders of vanishing of Artin $L$-functions, and shows that the zero stays a zero of $\zeta_K$. The functional equation then allows a zero to the right of the line.`,
      outcome: tex`A Galois field $K/\mathbb Q$ of degree $d$, and a zero of $\zeta_K$ with real part $\beta_*>\frac12$.`,
      remaining: 'A contradiction. After the next step the argument speaks only of primes, no longer of the zero.',
      evidence: [T11, P34, passage('Reduction to a Galois field, §3', 'L1765-L1770'), CLOSING]
    },
    {
      id: 'excess',
      kind: 'claim',
      title: 'Turn the zero into extra primes.',
      ref: 'Lemma 3.3',
      statementNodeId: 'a-target',
      obstacle: tex`A zero of $\zeta_K$ to the right of $\operatorname{Re}s=\frac12$ makes the primes irregular, but it may push the count up or down. There may also be no zero farthest to the right to single out.`,
      idea: tex`Weight the primes near $X$ by a wide Gaussian on the logarithmic scale. In the explicit formula one zero, or one conjugate pair, then dominates. Its sign is made positive by the choice of a Frobenius class, or by moving the window by factors $s$ from a set $\mathcal H$. A random choice, controlled by Hoeffding's inequality, replaces the smooth weight by an actual set of primes.`,
      outcome: tex`Fix a large prime $q$ that splits completely in $K$, with a principal prime $(\alpha)$ above it. Let $m$ be a power of $q$ of size about $X^{1/2-\delta}$, with $\delta>0$ small, and $\xi=\delta/1000$. For every $s\in\mathcal H$ a weighted sum over primes near $X/s$ is at least $\frac{\log q}d+m^{-1+\xi}$. The first term is the expected value, and the second is the surplus, which the paper calls the prime excess.`,
      remaining: tex`The surplus is tiny. It matters only if each prime can be used $m$ times over.`,
      evidence: [L33, D32, L35, passage('Existence of the prime q, §3', 'L1772-L1778'), passage('Isolating a dominant zero and its sign, §3', 'L1930-L1975'), passage('The random choice and Hoeffding’s inequality, §3', 'L2036-L2098')]
    },
    {
      id: 'functionals',
      kind: 'construction',
      title: 'Fix two tensor sizes.',
      ref: 'Thm 4.2',
      statementNodeId: 'r-input',
      obstacle: tex`A tensor is an array of numbers with several indices, and here each index sits at a point of the plane. One needs a notion of size for such arrays that also relates what happens at all primes at once.`,
      idea: tex`Quote it. Theorem A.1 of the companion preprint "Adelic comparison for tensors and Hodge filtrations" supplies a size $H$ in characteristic zero (a geometric tensor functional, in the paper’s terms), local sizes at each prime, and a product formula that relates them. The paper extends this from totally imaginary fields to all number fields by a compactness argument. Shrinking the picture at the prime $(\alpha)$ above $q$ then gives a size $J$ for arrays over $\mathbb F_q$.`,
      outcome: tex`Granting the cited theorem, a pair $H,J$ with $J(\bar T)\le H(T)$ for every integral array $T$ with nonzero reduction $\bar T$ modulo $\alpha$. The product formula says that for an integral array the total saving at the primes is at most a multiple of the total logarithmic size of its entries at the infinite places. The same pair is kept to the end.`,
      remaining: tex`A quantity built from $H$ and $J$ that the surplus of primes can bound. The comparison between primes rests on the cited theorem, which this paper does not prove.`,
      evidence: [T42, L43, COMPANION, passage('Restriction to subfields and compactness, proof of Theorem 4.2', 'L2429-L2477'), passage('The choice of J, kept fixed', 'L2537-L2542')]
    },
    {
      id: 'upper',
      kind: 'claim',
      title: 'Keep the excess small.',
      ref: 'Thm 5.5',
      statementNodeId: 'r-bound',
      obstacle: tex`Let $T$ be an array of integers of $K$ carrying $n$ outputs $y$. Let $T^+$ be $T$ with every output copied to a new point, and with some residues copied too. The excess $e(T)$ is the growth from $H(T)$ to $J(T^+)$ per output, less a fixed allowance for the residues. Copying a large integer exactly could be very costly.`,
      idea: tex`Adapt Stepanov's method, where a polynomial with more zeros than its degree allows must vanish. The array must pass a test, the paper’s tag test: at certain places above the unramified primes $p\ge X/m^{5\xi}$, each output counts with multiplicity $m\approx X^{1/2-\delta}$, where $\delta>0$ is small and $\xi=\delta/1000$. The surplus of primes is $m^{-1+\xi}$, so the sum over primes, taken $m$ times, exceeds the height of the output (the logarithm of its largest absolute value) by about $m^\xi$. By the product formula for $H$ the outputs are then nearly free to test, and an interpolation recovers them exactly.`,
      outcome: tex`If the surplus of primes holds, every admissible family of arrays has $e(T)\le o(1)$. Admissible means that the family passes the test and meets the paper’s bounds on the outputs and on the auxiliary integers.`,
      remaining: tex`An admissible family whose excess $e(T)$ is large. This bound uses the product formula quoted from "Adelic comparison for tensors and Hodge filtrations".`,
      evidence: [T55, EXCESS, D53, END55, STAGE1, reading('The one-line comparison with Stepanov’s method condenses the paper’s own remarks')],
      detail: {
        moves: [
          {
            id: 'upper-tags',
            kind: 'claim',
            title: 'Count savings at a prime',
            ref: 'Thm 9.2',
            statementNodeId: 'r-tagpressure',
            obstacle: tex`The local size at a prime $p$ drops below $H$ only when something is divisible by $p$. The integers whose powers are used may all be units at $p$.`,
            idea: tex`Use a congruence $x^p\equiv z$ modulo $p$. Dwork's splitting function and the Artin–Hasse exponential turn sums over powers of $x$ into series whose terms are divisible by $p$ to a growing order. A certificate records how many units of saving, called tags, a signal $x$ has. Tags of two factors add in a product.`,
            outcome: tex`A test on the powers of a signal (a mask, in the paper’s terms) with $n$ certified tags, $n\le m<p$, saves $n\,d_p\log p$ for each power used, with $d_p=(p-1)/p^2$ and in units of a small free parameter.`,
            evidence: [T92, D91, passage('Counting powers, proof of Theorem 9.2', 'L5117-L5134'), passage('Conclusion of the proof of Theorem 9.2', 'L5421-L5438')]
          },
          {
            id: 'upper-transfer',
            kind: 'claim',
            title: 'Certify every output',
            ref: 'Lemma 12.2',
            statementNodeId: 'r-eligible',
            obstacle: tex`The test for an array $T$ is stated through abstract algebras: in all of them, each output $y$ must have $m$ tags, meaning units of multiplicity. The savings at a prime need one finite certificate, valid over a whole range of scales.`,
            idea: tex`Argue by contraposition (Theorem 10.1). If no cheap certificate existed, the failures would have a limit, and that limit would be an abstract algebra that breaks the test. The starting tags come from small auxiliary integers, which are tested first by so-called low sensors.`,
            outcome: tex`Let $h$ be the Galois element fixed with the primes. At the primes counted in the surplus, $h(y)$ gets a certificate with $m$ tags, at arbitrarily small extra cost. The low sensors cost at most the allowance for residues plus $o(n)$, for $n$ outputs.`,
            evidence: [L122, T101, LOW, T712, passage('Proof of Lemma 12.2', 'L6356-L6381')]
          },
          {
            id: 'upper-activation',
            kind: 'claim',
            title: 'Weigh against height',
            ref: 'Thm 11.2',
            statementNodeId: 'r-activation',
            obstacle: tex`A sensor is a test on powers of an integer. Its powers split into classes by degree, called sectors. Each prime might favour a different sector, while the product formula speaks of one array at all places.`,
            idea: tex`Choose one sector that is nearly optimal for the size $H$ in characteristic zero, and apply the product formula, quoted from the companion preprint "Adelic comparison for tensors and Hodge filtrations", to that sector alone. The infinite places contribute the height of the integer, which is the logarithm of its largest absolute value.`,
            outcome: tex`The savings summed over primes are at most the heights plus a logarithmic term. By Corollary 11.3, if the savings beat the height by $r$, new sensors are hardly used: their cost, meaning the pressure increment they cause, has a part of order $e^{-r/2}$ and a part inherited from earlier sensors, divided by $r$.`,
            evidence: [T112, C113, passage('A common sector, proof of Theorem 11.2', 'L6132-L6159')]
          },
          {
            id: 'upper-stages',
            kind: 'claim',
            title: 'Test outputs at all scales',
            ref: '§12.2',
            obstacle: tex`Each output $y$ has height at most $m\frac{\log q}d+o(\log m)$. The surplus of primes gives savings above this only at about $\log m$ scales near $1/X$. Recovering $y$ exactly needs tests at all scales, up to multiplication by a large prime $\ell$.`,
            idea: tex`Work in three stages. The first uses the surplus $m^{-1+\xi}$ of primes, taken $m$ times. The later ones move to much smaller scales, where the Chebotarev theorem gives the expected count, and earlier tests supply extra savings through Frobenius.`,
            outcome: tex`For $n$ outputs, tests covering all scales modulo powers of $\ell$, with $m^2\le\log\ell\le2m^2$, at total cost $o(n)$. The first stage costs $o(n)$ because $m^{2+60\xi}$ is small against $X$, where $\xi>0$ is a small fixed number.`,
            evidence: [passage('Table of the three stages, §12.2', 'L6391-L6414'), STAGE1, LATER, COVER, L121]
          },
          {
            id: 'upper-extract',
            kind: 'claim',
            title: 'Recover the exact outputs',
            ref: 'Proof of 5.5',
            statementNodeId: 'r-bound',
            obstacle: tex`The tests control powers of an output $y$. The excess $e(T)$ concerns copies of $y$ itself, with different values kept apart.`,
            idea: tex`Add an independent integer $z$ and read translates $z+cy'$, where $y'$ is the Galois conjugate of $y$ being tested. Interpolating in $c$ over $m^3$ copies that share the one index $c$ isolates $y'$. The paper points to Bini's argument, as recalled in the companion preprint "Arithmetic tensor geometry". Reduce modulo $\alpha$ only after this.`,
            outcome: tex`Each exact output costs $O(m^{-2})$. Adding the residue copies and deleting the tests leaves the enlarged array $T^+$, so $J(T^+)\le H(T)+\mathcal B_{\rm low}+o(n)$, where $\mathcal B_{\rm low}$ is the allowance for residues and $n$ the number of outputs. This is $e(T)\le o(1)$.`,
            evidence: [EXTRACT, END55, L714, T712, L43]
          }
        ],
        transitions: [
          {
            id: 'upper-t1',
            from: ['upper-tags'],
            to: 'upper-transfer',
            kind: 'constructs',
            label: 'certificate rules',
            question: 'What is being certified, and from where?',
            explanation: tex`Definition 9.1 lists the moves a certificate may use: sums, products, and one tag from a congruence $x^p\equiv z$ modulo $p$. At a place with Frobenius $h^{-1}$, every integer satisfies $h(x)^p\equiv x$. So once a small integer $x$ has been tested, $h(x)$ has one tag.

The abstract algebras in the test are set up with matching rules. That is why a statement true in all of them can be turned back into a finite certificate.`,
            evidence: [D91, T101, passage('Checking the initial constraints, proof of Lemma 12.2', 'L6364-L6380')]
          },
          {
            id: 'upper-t2',
            from: ['upper-tags'],
            to: 'upper-activation',
            kind: 'bounds',
            label: 'local savings',
            question: 'How do local savings enter a global formula?',
            explanation: tex`Theorem 9.2 compares two families of tests at one prime: the original one, measured with the local size, and one with lowered scores, measured with $H$. The difference is the saving $n\,d_p\log p$ for each power used by a signal with $n$ tags.

The product formula, quoted from the companion preprint "Adelic comparison for tensors and Hodge filtrations", then adds these differences over all chosen primes. Finite places that were not chosen contribute nothing positive and can be dropped.`,
            evidence: [T92, node('r-tagenvelope', 'Corollary 9.4'), passage('Local comparison, proof of Theorem 11.2', 'L6063-L6130'), passage('A common sector, proof of Theorem 11.2', 'L6132-L6159'), T42]
          },
          {
            id: 'upper-t3',
            from: ['upper-transfer', 'upper-activation'],
            to: 'upper-stages',
            kind: 'applies',
            label: 'gain beats height',
            question: 'Where is the surplus of primes used?',
            explanation: tex`In the first stage only. The certificates give $m$ tags at every counted prime, so the savings are at least $m\left(\frac{\log q}d+m^{-1+\xi}\right)$. The height of an output is at most $m\frac{\log q}d+o(\log m)$. The main terms agree, and the surplus leaves about $m^\xi$.

Corollary 11.3 with $r=m^\xi/2$ makes the cost of these tests $o(n)$ for $n$ outputs. The later stages get their extra savings from the congruence $w^p\equiv w$ at completely split primes $p$, which gives one tag to a signal $w$ tested earlier. The part inherited from the low sensors is of order $n\,m^{2+60\xi}/X$, which is why $m$ has to stay below $X^{1/2}$.`,
            evidence: [STAGE1, C113, L122, L121, L33, LATER, D91]
          },
          {
            id: 'upper-t4',
            from: ['upper-transfer', 'upper-stages'],
            to: 'upper-extract',
            kind: 'transforms',
            label: 'from tests to copies',
            question: 'Why do tests on powers give the value itself?',
            explanation: tex`The third-stage tests cover all scales modulo powers of a prime $\ell$ so large that reduction above $\ell$ keeps all integers of the relevant size apart. For an independent integer $z$, the Frobenius identity $z^\ell=z$ modulo $\ell$ spreads one range of scales to all larger ones, and a Vandermonde system recovers its value (Lemma 7.14). Interpolation in characteristic zero passes this on to the outputs.

The residues modulo $\alpha$ are handled in the same way over $\mathbb F_q$, with the low sensors in place of the third stage. Their cost is the allowance $\mathcal B_{\rm low}$, which the definition of the excess subtracts.`,
            evidence: [L714, COVER, EXTRACT, END55, LOW]
          }
        ]
      }
    },
    {
      id: 'digits',
      kind: 'construction',
      title: 'Build separate digits.',
      ref: 'Thm 13.2',
      statementNodeId: 'a-digit',
      obstacle: tex`Two demands pull against each other. At primes near $X$ an integer should behave like a product of $m$ factors. Modulo $\alpha$, the chosen prime above $q$, it should look like a fresh random digit with $q$ values.`,
      idea: tex`Use two integers for each position $j$. The integer $z$ carries the multiplicity $m$. The residue of $o$ modulo $\alpha$ carries the digit. They are tied together because $z-\beta_jo$ can be read at no cost in the size $J$, where $\beta_j$ generates the ideal $(\alpha)^j$. Both come from powers of a shuffled vector.`,
      outcome: tex`For each position $m\le j<N$, with $N=\lfloor m^{1+2\xi}\rfloor$ and $\xi>0$ small, a pair $(z,o)$ of this kind. Reading the residue of $o$ raises $J$ nearly as much as reading a fresh digit would, in the range of directions that is used later.`,
      remaining: tex`Combining the $N-m$ digits into one array. The proofs use the plane geometry of tensor sizes from the companion preprint "Euclidean geometry in the asymptotic spectrum of tensors".`,
      evidence: [T132, D131, T171, T201, passage('The two properties of the signals, §13', 'L6919-L6931'), passage('Spectral geometry quoted from [Geom], §16', 'L7980-L8018')],
      detail: {
        moves: [
          {
            id: 'digits-mirror',
            kind: 'claim',
            title: 'Reveal a shuffled vector',
            ref: 'Thm 16.1',
            statementNodeId: 't-mirrorbound',
            obstacle: tex`Copying a value to a new point can raise the size $J$ by at most an explicit amount. The construction needs the opposite, a guaranteed increase, even though the same digits are already present elsewhere.`,
            idea: tex`Take a vector $Y$ of $n$ independent digits and an independent permutation $\pi$, held only on and below the horizontal axis. Reveal $\pi Y$ at the point $(-1,1)$. For large $n$ the original and the shuffled data act as if they lay on two planes glued along the axis. Unfolding reflects one of them. This uses the companion preprint "Euclidean geometry in the asymptotic spectrum of tensors".`,
            outcome: tex`The increase of $J$, divided by $n\log q$, has a limit. It is at least the integral of $r-s$ over the directions $(s,r)$ with $0<s<r\le Ts$, for a cutoff $T$ chosen in advance.`,
            evidence: [T161, node('t-unfold', 'Lemma 16.8'), node('t-reflected', 'Corollary 16.9'), passage('Spectral geometry quoted from [Geom], §16', 'L7980-L8018')]
          },
          {
            id: 'digits-power',
            kind: 'construction',
            title: 'Multiply through a filter',
            ref: 'Thm 17.1',
            statementNodeId: 't-pulse',
            obstacle: tex`Multiplicities add in a product only when each factor carries its fair share of the horizontal momentum, a coordinate dual to position in the plane. Dropping the other terms changes the product, so its residue may no longer be the digit one started with.`,
            idea: tex`Split every factor by direction. When the $i$th factor joins, keep only terms where its share is very close to $1/i$. Then argue that the dropped terms barely affect the size $J$: near a tangent to a convex curve the filter keeps every term that counts (Lemma 18.2). Over $\mathbb F_q$, a $q$th power returns the digit.`,
            outcome: tex`With $k=m$ factors, complete digits at the positions $m\le j<N/2$. At $N/2\le j<N$ only $q$ factors fit the size limit. There the residue of the result $o$ serves as a digit, but the multiplicity is missing. Such an $o$ is called a high seed.`,
            evidence: [T171, node('t-retention', 'Definition 17.2'), L182, passage('The number of factors, §17', 'L8654-L8659'), passage('Outline of the filtered power, §17', 'L8725-L8759')]
          },
          {
            id: 'digits-high',
            kind: 'construction',
            title: 'Repair the high positions',
            ref: 'Thm 20.1',
            statementNodeId: 'a-upgrade',
            obstacle: tex`At a high position $j\ge N/2$ the seed $o$ has only $q$ factors, too few for multiplicity $m$. A longer product would break the size limit.`,
            idea: tex`Keep $o$ and change the integer to $z=\beta_jo-\mathcal R$, where $\beta_j$ generates $(\alpha)^j$. Write one factor of $o$ in bits $b$ and use $b^k=b$ to form long products. Expand each chosen bit as $\frac{L}{\gamma}-\frac{A}{\gamma}$, with $\gamma$ generating a large power of $(\alpha)$ and $A$ bounded. Terms with few $A$ have $m$ tags, units of multiplicity. The others go into $\mathcal R$. Each has at least $m$ factors $A/\gamma$, which make it small, and $\beta_j$ clears the denominators.`,
            outcome: tex`$z$ has multiplicity $m$ and an allowed size, and $\mathcal R$ can be read at no cost in $J$. With the low positions this gives Theorem 13.2.`,
            evidence: [T201, passage('Outline of the correction, §20', 'L10444-L10484'), passage('Keep and Correction terms, §20', 'L10667-L10725'), node('a-keeptag', 'Lemma 20.3'), passage('Completion for high digits, §20', 'L11397-L11425')]
          }
        ],
        transitions: [
          {
            id: 'digits-t1',
            from: ['digits-mirror'],
            to: 'digits-power',
            kind: 'transforms',
            label: 'carry the gain over',
            question: 'How does the gain survive the filter?',
            explanation: tex`Let $b=\pi Y$ be the shuffled vector and $o$ its filtered power. First the input $Y$ is read to a small depth. Lemma 18.2 says that the difference $o-b$ is then known to a slightly greater depth. So reading $o$ to that greater depth gives $b$ there too, which lowers what is still to pay for a copy of $b$.

Theorem 16.1 gives a lower bound for the whole cost of that copy, meaning the increase of $J$. Comparing the two bounds and using convexity (Theorem 8.2) gives nearly the full cost of a fresh digit for $o$. The shuffle has a second use: it rewrites each product so that the two factors lie in separate ranges of direction, which the filter needs.`,
            evidence: [L182, T161, node('t-prules', 'Theorem 8.2'), passage('Rewriting a product as two products, §17', 'L8723-L8733'), passage('How the two bounds are compared, §18', 'L9400-L9420')]
          },
          {
            id: 'digits-t2',
            from: ['digits-power'],
            to: 'digits-high',
            kind: 'applies',
            label: 'high seeds',
            question: 'What does the repair keep from the seed?',
            explanation: tex`It keeps the array and the signal $o$, so the lower bound for reading $o$ modulo $\alpha$ is reused. A seed also records the geometry of its last multiplication: three separated ranges of direction, for the two factors and the product.

The repair replaces only the integer tested at the other primes. Its long products come from one recorded factor and act on the other. Terms whose factors all move too slowly cannot cross the gap between the recorded directions, so they do not disturb the count of multiplicity.`,
            evidence: [node('a-seed', 'Definition 15.3'), T201, passage('Why the integer is changed, §20', 'L10430-L10434'), passage('The angular clock, §20', 'L10486-L10534')]
          }
        ]
      }
    },
    {
      id: 'lower',
      kind: 'construction',
      title: tex`Make $e(T)$ large instead.`,
      ref: 'Thm 5.6',
      statementNodeId: 'r-construction',
      obstacle: tex`The excess $e(T)$ is the growth, per output, from the size $H(T)$ of an array to the size $J(T^+)$ once its outputs are copied to a new point, less an allowance. Since $J\le H$ on the original array, any loss there has to be recovered. The array must also pass the tag test, the paper’s test for multiplicity $m$.`,
      idea: tex`Give each output $y$ a block of $A=\lfloor\sqrt{\log m}\rfloor$ extra digits beyond its first $m$. Subtract all the constructed digits from $y$ and share the difference among three groups of points. The cost of sharing is nearly the same in $H$ and in $J$, so it cancels. The extra digits, copied at the end, count only in $J$.`,
      outcome: tex`For $q$ large there is an admissible family, meaning one that passes the test and meets the paper’s bounds on outputs and auxiliary integers, with $e(T)\ge\frac{\Delta\log q}{100}A-o(A)$. Here $\Delta>0$ is a fixed number. No surplus of primes is used.`,
      remaining: tex`Comparing this with the bound $e(T)\le o(1)$. The rules for the cost of copying and sharing values rest in part on the companion preprint "Euclidean geometry in the asymptotic spectrum of tensors".`,
      evidence: [T56, EXCESS, passage('The comparison in outline, §13', 'L6943-L6948'), BLOCKS],
      detail: {
        moves: [
          {
            id: 'lower-share',
            kind: 'construction',
            title: 'Share the difference',
            ref: 'Lemma 14.1',
            statementNodeId: 'a-admitassembly',
            obstacle: tex`An output $y$ must have multiplicity $m$ at primes near $X$, yet carry $A$ freely chosen digits, with $A=\lfloor\sqrt{\log m}\rfloor$.`,
            idea: tex`Put $y=Y_0+\beta_mY_1$, where $Y_0$ has $m$ digits, $Y_1$ has $A$, and $\beta_m$ generates $(\alpha)^m$. Subtract the constructed integers $z_j$, one for each position $m\le j<N$. Share $w=y-\sum_jz_j$ modulo $\alpha^N$ as a sum of three parts, and record the carry $C$ that makes the sum exact.`,
            outcome: tex`In every direction where the copies of $y$ do not already suffice, the three parts, the carry and all the $z_j$ pass the test. So $y$ passes it too, and the family is admissible.`,
            evidence: [L141, passage('Sharing the difference, §14.1', 'L7203-L7222')]
          },
          {
            id: 'lower-compare',
            kind: 'claim',
            title: 'Compare the two sizes',
            ref: 'Prop. 14.3',
            statementNodeId: 'a-estimate',
            obstacle: tex`The sharing involves $N$ digits per output, while the hoped-for gain is only $A$ digits, and $A$ is far smaller than $N$. The costs in $H$ and $J$ must agree to within $o(A)$.`,
            idea: tex`Bound $H$ from above by the general cost of reading $N$ digits (Theorem 6.3). That rule rests on a bound for one extra copy (Lemma 6.1), which the paper finds in the companion "Arithmetic tensor geometry" and proves again with two lemmas quoted from the companion "Euclidean geometry in the asymptotic spectrum of tensors". For $J$, replace each integer $z_j$ by $\beta_jo_j$, which is allowed because the difference is free to read. Then read one position at a time. The carry from earlier positions is independent of the fresh digit $o_j$, and a convexity argument (Lemma 14.2) handles it.`,
            outcome: tex`The excess $e(T)$ is at least $\frac{\Delta\log q}{100}A$ minus three losses: directions outside the chosen range, the number of possible carries, and the errors of the individual digits.`,
            evidence: [P143, L142, node('t-read', 'Theorem 6.3'), node('t-reveal', 'Lemma 6.1'), passage('Lemmas quoted from [Geom] in the proof of Lemma 6.1', 'L3130-L3138'), passage('Removing known differences and successive congruences, proof of Proposition 14.3', 'L7341-L7415')]
          },
          {
            id: 'lower-precision',
            kind: 'claim',
            title: 'Make the losses small',
            ref: 'Proof of 5.6',
            statementNodeId: 'r-construction',
            obstacle: tex`Sharper digits have smaller errors but larger integers, and larger integers mean more possible carries. Both losses must stay below $A=\lfloor\sqrt{\log m}\rfloor$.`,
            idea: tex`A digit at position $j$ enters the carry divided by about $q^{(N-j)/d}$, where $d$ is the degree of the field. Early positions can therefore be large, and only the last ones must be tight. Divide the positions into three blocks and use independent copies of one digit construction in each.`,
            outcome: tex`The digit errors add up to $o(1)$, and the logarithm of the number of carries is a power of $\log\log m$, so $o(A)$. The excess is at least $\frac{\Delta\log q}{100}A-o(A)$.`,
            evidence: [BLOCKS, passage('Three choices of precision, §14', 'L7436-L7445')]
          }
        ],
        transitions: [
          {
            id: 'lower-t1',
            from: ['lower-share'],
            to: 'lower-compare',
            kind: 'transforms',
            label: 'same sharing, two sizes',
            question: 'Why does the cost of sharing cancel?',
            explanation: tex`The fixed part of the cost of splitting $w$ into three parts is given by the same formula for $H$ and for $J$. What remains is a cost per digit. In $H$ it is at most $I_F\log q$, where $I_F$ is an integral over the directions in use. In $J$ it is at least $\Delta\log q$ up to small errors.

The three groups of points are chosen so that $I_F$ and $\Delta$ nearly agree. The final copies of the $A$ extra digits appear only on the $J$ side.`,
            evidence: [P143, node('t-read', 'Theorem 6.3'), passage('Table of the two bounds, proof of Proposition 14.3', 'L7417-L7434'), passage('The three groups of points and the chosen profile, §14.1', 'L7150-L7173')]
          },
          {
            id: 'lower-t2',
            from: ['lower-share', 'lower-compare'],
            to: 'lower-precision',
            kind: 'applies',
            label: 'choose the blocks',
            question: 'Can one reused digit serve many positions?',
            explanation: tex`Yes, after multiplying its integer $z$ by $\beta_j/\beta_{j_i}$, where $j_i$ is the first position of the block. This factor is an algebraic integer, so it keeps the multiplicity and the free correction. The digit $o$ does not change, so neither do its errors.

Proposition 14.3 then applies with the errors of the three chosen digits, and Lemma 14.1 says the resulting family is admissible.`,
            evidence: [BLOCKS, P143, L141]
          }
        ]
      }
    },
    {
      id: 'conclude',
      kind: 'conclusion',
      title: 'No zero lies off the line.',
      ref: 'Thm 1.1',
      statementNodeId: 'r-main',
      obstacle: tex`The two bounds help only if they concern the same arrays, the same sizes $H$ and $J$, and the same field and primes.`,
      idea: tex`Take the family built for the lower bound and apply the upper bound to it. The excess $e(T)$, which is the growth in size per output, would be at most $o(1)$ and also at least a fixed positive multiple of $A=\lfloor\sqrt{\log m}\rfloor$. But $A$ grows without limit as $X\to\infty$.`,
      outcome: tex`The paper concludes that for every number field $K$, all zeros of $\zeta_K$ in the strip $0<\operatorname{Re}s<1$ have real part $\frac12$. For $K=\mathbb Q$ the function $\zeta_K$ is the Riemann zeta function, so this includes the ordinary Riemann hypothesis.`,
      remaining: tex`The conclusion is conditional on the results it quotes, above all Theorem A.1 of the companion preprint "Adelic comparison for tensors and Hodge filtrations", and also results from "Euclidean geometry in the asymptotic spectrum of tensors". The paper also deduces the same statement for finite-order Hecke $L$-functions, and for zeros and poles of Artin $L$-functions (Corollary 1.2).`,
      evidence: [T11, CLOSING, TWO_BOUNDS, passage('The case of the rational numbers, §1', 'L109-L111'), node('r-divisors', 'Corollary 1.2'), COMPANION]
    }
  ],

  transitions: [
    {
      id: 't-excess',
      from: ['suppose'],
      to: 'excess',
      kind: 'transforms',
      label: 'explicit formula',
      question: 'How does a zero become a surplus of primes?',
      explanation: tex`The explicit formula writes a smooth count of primes as an expected term plus one term for each zero $\rho$ of $\zeta_K$. For primes near $X$, a zero with real part $\beta$ contributes about $X^{\beta-1}$. If $\beta>\frac12$ this is larger than $X^{-1/2}$, and the paper secures a smoothed surplus of at least $X^{-1/2+7\delta}$ for a small $\delta>0$.

Replacing the smooth weight by a set of primes loses less than this, which leaves $m^{-1+\xi}$ with $m\approx X^{1/2-\delta}$ and $\xi=\delta/1000$. The explicit formula and the Chebotarev theorem are standard results, cited from Lagarias and Odlyzko, Neukirch, and Iwaniec and Kowalski.`,
      evidence: [L35, passage('The explicit formula, §3', 'L1836-L1872'), passage('Isolating the largest exponential rate, §3', 'L1930-L1955'), passage('The loss against the smoothed excess, §3', 'L2081-L2098')]
    },
    {
      id: 't-functionals',
      from: ['excess'],
      to: 'functionals',
      kind: 'constructs',
      label: tex`the prime $(\alpha)$`,
      question: 'What do the measures take from the earlier step?',
      explanation: tex`Only the field $K$ and the prime $(\alpha)$ above $q$. The size $H$ exists for every field at once and does not depend on the zero. The size $J$ lives over $\mathbb F_q$, the residue field at $(\alpha)$, so it can be fixed only after $q$ and $\alpha$ are.

The surplus of primes is not used here.`,
      evidence: [T42, L43, passage('Fixing H and J for the given data, §5', 'L2690-L2696')]
    },
    {
      id: 't-upper',
      from: ['excess', 'functionals'],
      to: 'upper',
      kind: 'bounds',
      label: 'surplus beats height',
      question: tex`Why must $m$ be close to $X^{1/2}$, but below it?`,
      explanation: tex`The product formula for $H$ puts savings at primes on one side and heights on the other. An output has height about $m\frac{\log q}d$, and with multiplicity $m$ the primes save $m\frac{\log q}d+m^\xi$. The main terms match exactly, so the small surplus decides.

The surplus in Lemma 3.3 has this strength because $m^{-1}$ is just larger than $X^{-1/2}$, the size a zero off the line can beat. Here $\xi>0$ is a small fixed number. On the other side, preparing the test costs about $m^{2+60\xi}/X$ per output, and this tends to zero only if $m$ stays below $X^{1/2}$.`,
      evidence: [T55, L33, T42, passage('Gain against height, opening of §12', 'L6243-L6254'), STAGE1, reading('The remark on the size of m combines the choices made in §3 and §12')]
    },
    {
      id: 't-digits',
      from: ['excess', 'functionals'],
      to: 'digits',
      kind: 'constructs',
      label: tex`scales, $q$ and $J$`,
      question: 'Does the construction also assume extra primes?',
      explanation: tex`No. Along with the surplus, Lemma 3.3 supplies sets of scales with controlled lengths and gaps, one of which covers all scales modulo powers of $q$. The construction uses only those properties, and a large enough $q$. The paper says so explicitly.

From the sizes it uses the general rules shared by $H$ and $J$, and the lower bounds it proves are for $J$. The digits have to work for the particular $J$ fixed earlier.`,
      evidence: [passage('What the construction uses, §3', 'L1704-L1706'), D32, T132, L43, T66]
    },
    {
      id: 't-lower',
      from: ['excess', 'functionals', 'digits'],
      to: 'lower',
      kind: 'constructs',
      label: 'combine the digits',
      question: 'What does each input contribute?',
      explanation: tex`The digits give, at each position $j$, an integer $z_j$ with multiplicity $m$ and a residue that acts like a fresh digit. The sizes $H$ and $J$ are what the excess compares, and they share the formula for the fixed cost of sharing a value.

From the first step the assembly takes the prime $(\alpha)$, the number $m$, and generators $\beta_j$ of the ideals $(\alpha)^j$, which act as place values. As in the previous step, the surplus of primes is not used.`,
      evidence: [T56, T132, P143, D32, passage('Digits and place values, §13', 'L6903-L6918')]
    },
    {
      id: 't-conclude',
      from: ['upper', 'lower'],
      to: 'conclude',
      kind: 'excludes',
      label: 'the bounds conflict',
      question: 'Do the two bounds really speak about the same thing?',
      explanation: tex`The upper bound holds for every admissible family of arrays, and the lower bound produces one. So it is enough to check that the family, the field data and the sizes fit both theorems. The table compares what the construction and Lemma 3.3 supply with what Theorem 5.5 requires.

The order of choices matters. First comes the field, then a large $q$, then the sets of scales, then the pair $H,J$, and only then the arrays, as $X\to\infty$.`,
      matchHeads: ['Supplied', 'Required'],
      matches: [
        {
          supplied: tex`Lemma 3.3 gives data with the surplus of primes, for arbitrarily large $q$`,
          required: tex`Theorem 5.5 needs the surplus. Theorem 5.6 needs $q$ above a threshold`,
          note: tex`The threshold for $q$ can be chosen before the sets of scales, so there is no circle.`,
          evidence: [L33, T55, T56]
        },
        {
          supplied: tex`Theorem 5.6 allows any $H$ from Theorem 4.2 and any associated $J$ at $(\alpha)$`,
          required: tex`Theorem 5.5 allows any such pair. The two uses must share one pair`,
          note: tex`The pair is fixed before either theorem is applied. That such a pair exists rests on Theorem A.1 of "Adelic comparison for tensors and Hodge filtrations".`,
          evidence: [T42, L43, T55, T56, TWO_BOUNDS]
        },
        {
          supplied: tex`By Lemma 14.1 the constructed outputs pass the test for multiplicity $m$, and the budget sum for the auxiliary integers is at most $n\,m^{2+12\xi}$ for $n$ outputs`,
          required: tex`An admissible family: the same test, with budget sum at most $n\,m^{2+50\xi}$`,
          evidence: [L141, D53, BUDGET]
        },
        {
          supplied: tex`$e(T)\ge\frac{\Delta\log q}{100}A-o(A)$ with $\Delta>0$ and $A=\lfloor\sqrt{\log m}\rfloor$`,
          required: tex`$e(T)\le o(1)$, for the same excess $e(T)$, with outputs copied to the same point`,
          note: tex`Since $m\to\infty$ with $X$, also $A\to\infty$.`,
          evidence: [T56, T55, EXCESS, CLOSING]
        }
      ],
      conclusion: tex`Granting both theorems, the last row cannot hold for large $X$, so the assumed zero does not exist. The table matches hypotheses only. It does not check the proofs of the quoted companion results.`,
      evidence: [CLOSING, TWO_BOUNDS]
    }
  ],

  traces: [
    {
      id: 'multiplicity',
      name: tex`Multiplicity $m$`,
      about: tex`The number $m\approx X^{1/2-\delta}$ of times each prime near $X$ is counted. It makes a tiny surplus of primes visible, and its logarithm sets the size of the final gain.`,
      stops: [
        { moveId: 'excess', note: tex`Chosen here, as a power of $q$ a little below $X^{1/2}$. The surplus of primes is $m^{-1+\xi}$, with $\xi=\delta/1000$.`, evidence: [D32, L33] },
        { moveId: 'upper', note: tex`Each output has multiplicity $m$, so the surplus becomes $m^\xi$. The height allowed for an output is also about $m\frac{\log q}d$, and the two main terms cancel.`, evidence: [STAGE1, BUDGET] },
        { moveId: 'digits', note: tex`Each position $j$ gets an integer with multiplicity $m$, by $m$ factors at low positions and by a correction at high ones.`, evidence: [D131, T171, T201] },
        { moveId: 'lower', note: tex`Sums keep multiplicity $m$, so the outputs inherit it. The gain is $A=\lfloor\sqrt{\log m}\rfloor$ digits, which tends to infinity.`, evidence: [L141, T56] }
      ]
    }
  ]
}
