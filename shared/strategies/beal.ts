// The strategy of "Beal's conjecture and primes of order three" (openai/math, December 2026). Model-written and checked
// against the TeX, mainly the closing proof of Theorem 1.1 (main.tex, L683–704), the paper's outline (L234–310) and §7.
// The figure ends at Theorem 1.1, the title result; Theorems 8.1 (repunits) and 9.1 (Catalan) are further applications.
// The argument rests on a height inequality quoted from a companion preprint, cited as [Height] in the paper. Each use is
// named where it occurs, and its proof was not checked here. Statement text is never repeated: it comes from the digest
// through `nodeId`. Prose is editorial; every entry points at what it rests on. Bump `version` when ids change.
import type { Evidence, Strategy } from '../strategy'

const tex = String.raw
const node = (nodeId: string, locator: string): Evidence => ({ basis: 'paper', nodeId, locator })
const passage = (locator: string, lines: string): Evidence => ({ basis: 'paper', locator, sourceRef: `main.tex#${lines}` })
const reading = (locator: string): Evidence => ({ basis: 'interpretation', locator })

const T11 = node('thm-beal', 'Theorem 1.1')
const T12 = node('thm-orders', 'Theorem 1.2')
const T13 = node('thm-eisenstein', 'Theorem 1.3')
const L21 = node('lem-bounded', 'Lemma 2.1')
const L22 = node('lem-fourier', 'Lemma 2.2')
const L23 = node('lem-cubic', 'Lemma 2.3')
const L24 = node('lem-large', 'Lemma 2.4')
const L31 = node('lem-irr', 'Lemma 3.1')
const L32 = node('lem-f3height', 'Lemma 3.2')
const L41 = node('lem-fcoefficient', 'Lemma 4.1')
const L42 = node('lem-fpair', 'Lemma 4.2')
const L51 = node('lem-f4inc', 'Lemma 5.1')
const L52 = node('lem-f4off', 'Lemma 5.2')
const L53 = node('lem-f4good', 'Lemma 5.3')
const L61 = node('lem-dtwo', 'Lemma 6.1')
const L62 = node('lem-xtwo', 'Lemma 6.2')
const L64 = node('lem-dthree', 'Lemma 6.4')
const L65 = node('lem-xthree', 'Lemma 6.5')
const L71 = node('lem-combine', 'Lemma 7.1')
const L72 = node('lem-arch', 'Lemma 7.2')
const OUTLINE = passage('Two covers, proof outline in §1.3', 'L270-L310')
const TWO_CUBES = passage('Why two cubes are left, §1.1', 'L158-L162')
const CLOSING = passage('Proof of Theorem 1.1, §2.5', 'L685-L704')
const MAPS = passage('Equation (3.1), the two covers', 'L722-L759')
const CONTACT = passage('Contact with the six points, §3.2', 'L897-L933')
const QUOTED = passage('Comparison at a single point, §4.1, citing [Height, Theorem 3.3]', 'L1246-L1274')
const MASTER = passage('Equation (4.6), the comparison over a fibre', 'L1276-L1309')
const TESTS = passage('Local tests, §4.1, citing [Height, Theorem 2.1]', 'L1121-L1164')
const LIFTS = passage('Two lifts, §4.3, citing Lemma 2.7 of the Erdős–Mollin–Walsh preprint', 'L1418-L1481')
const RATES = passage('Equation (5.1), the rates', 'L1815-L1836')
const PROOF13 = passage('Proof of Theorem 1.3, §7.1', 'L2707-L2734')
const CLAUSE = passage('Two terms 4-full outside 3, §7.3', 'L2919-L2938')
const ROOT = passage('Equation (2.1), extracting a root', 'L475-L485')

export const beal: Strategy = {
  manuscriptId: 'Beals-conjecture-and-primes-of-order-three-December-14-2026',
  version: '1',
  question: 'Why should two powers with exponents at least three add up to a third such power only when the three bases share a prime?',
  target: tex`If $x,y,z$ are positive integers and $x^i+y^j=z^k$ with $i,j,k\ge3$, then some prime divides all three of $x,y,z$.`,
  targetRef: 'Theorem 1.1',
  form: 'Height bounds, then two cases',
  summary: 'The argument is conditional on a height inequality quoted without proof from the companion preprint "Absolute spectral height inequalities on the projective line". From it the paper derives explicit size limits for coprime sums whose primes occur to high order. A counterexample with at most one exponent equal to three is then small enough for a computer search, which the paper runs itself. One with two such exponents is factored over the Eisenstein integers and excluded by congruences, with exponents 4 and 5 taken from earlier work of Bruin.',
  reading: 'The upper half builds two size bounds and assumes no counterexample. It depends on the companion preprint "Absolute spectral height inequalities on the projective line", whose proofs are not part of this figure. The case split supposes a counterexample and sorts it by the number of exponents equal to three. Each case needs one of the two bounds, and both have to fail.',

  moves: [
    {
      id: 'height',
      kind: 'construction',
      title: 'Turn prime orders into a height.',
      ref: '§3–4',
      context: tex`Throughout, $A=B+C$ is a sum of three nonzero, pairwise coprime integers, called primitive. $M$ is the largest absolute value among them, and $H=\log M$. In parts of the argument the terms are Eisenstein integers.`,
      obstacle: tex`That a prime divides $A$, $B$ or $C$ to high order is separate information at each prime. A bound on $M$ needs all primes in one inequality.`,
      idea: tex`Place the sum at the point $-B/C$ of the projective line and take the points above it on two fixed covers, $D$ of degree $6$ and $X$ of degree $12$. If $p$ divides a measured term to high order, points above come $p$-adically close to six fixed points. Theorem 3.3 of the companion preprint "Absolute spectral height inequalities on the projective line" bounds the total closeness by the height.`,
      outcome: tex`Granting the cited theorem, inequality (4.6): a weighted sum of prime orders is less than $H/6$ on $D$, or $H/12$ on $X$, plus bounded terms and local losses. $D$ measures $B$ and $C$ together, $X$ measures $A$.`,
      remaining: tex`The inequality limits $H$ only if the weights, called rates below, can be chosen to exceed $1/6$ or $1/12$.`,
      evidence: [OUTLINE, MAPS, QUOTED, MASTER],
      detail: {
        moves: [
          {
            id: 'height-covers',
            kind: 'construction',
            title: 'Build two covers',
            ref: 'Eq. (3.1)',
            obstacle: tex`For $A=B+C$, divisibility of $B$, $C$, $A$ puts the point $-B/C$ near $0$, $\infty$, $1$. The method needs closeness to points that are rational after a fixed change of coordinates.`,
            idea: tex`On $D$ set $r^2=-B/C$ and $U^3=\frac{1+r}{1-r}$. On $X$ set $t^4=-B/C$ and $U^3=i\frac{1+t}{1-t}$. In both, closeness is measured to the six solutions of $U^6=1$.`,
            outcome: tex`For a prime $p>3$: if $p^m$ exactly divides $B$ or $C$, all six points on $D$ are close to one of the six targets, to depth $m/2$. If $p^m$ exactly divides $A$, half of the twelve points on $X$ are close to depth $m$.`,
            evidence: [MAPS, CONTACT, passage('Equation (3.2), the rational targets', 'L806-L826')]
          },
          {
            id: 'height-irr',
            kind: 'claim',
            title: 'Check the points are not rational',
            ref: 'Lemma 3.1',
            statementNodeId: 'lem-irr',
            obstacle: tex`The cited height inequality is used for points that are not rational in the chosen coordinates.`,
            idea: tex`A rational point would have $|U|=1$. On $D$ this contradicts that $r$ is real and nonzero, which holds when $A$ is smallest in absolute value. On $X$ it would force $t^4=1$, so $A=0$.`,
            outcome: tex`Every point above a primitive sum qualifies: on $D$ for integers with $|A|\le\min(|B|,|C|)$, on $X$ for all integers and Eisenstein integers.`,
            evidence: [L31, QUOTED]
          },
          {
            id: 'height-mean',
            kind: 'claim',
            title: 'Compute the mean height',
            ref: 'Lemma 3.2',
            statementNodeId: 'lem-f3height',
            obstacle: tex`Every constant matters later, so an estimate up to an unspecified bounded error would not be enough.`,
            idea: tex`Choose coordinates in which the size at the complex places is a sum of two terms, and average over all points above $-B/C$. At the primes $2$ and $3$ the height drops by an amount that is recorded.`,
            outcome: tex`With $H=\log M$, the mean height is exactly $H/6$ on $D$ and $H/12$ on $X$, plus $\frac14\log3$, plus an explicit function of $|A|/M,|B|/M,|C|/M$, minus the corrections at $2$ and $3$.`,
            evidence: [L32, node('lem-f3mono', 'Lemma 3.3'), reading('Why exact constants matter is our remark')]
          },
          {
            id: 'height-compare',
            kind: 'claim',
            title: 'Quote the height inequality',
            ref: 'Eq. (4.6)',
            obstacle: tex`Closeness to the six targets at one prime says nothing about closeness at another, or about $H=\log M$.`,
            idea: tex`Theorem 3.3 of the companion preprint "Absolute spectral height inequalities on the projective line" allows, for a nonrational point, a target and a weight at each prime. It bounds the sum of the resulting local gains by the height of the point plus a constant. The paper evaluates that constant for its two choices of tests, using the companion's formulas, and averages over all points above $-B/C$.`,
            outcome: tex`Granting the citation, inequality (4.6): the chosen rates times prime orders sum to less than $H/6$ on $D$ or $H/12$ on $X$, plus $\frac14\log3$ and the explicit function from Lemma 3.2, plus a constant below $-0.256$ on $D$ and $-0.318$ on $X$, plus the local losses. The height corrections at $2$ and $3$ are counted inside the losses.`,
            evidence: [QUOTED, MASTER, passage('Evaluation of the two constants, §4.2, citing [Height]', 'L1311-L1398')]
          }
        ],
        transitions: [
          {
            id: 'height-t1',
            from: ['height-covers'],
            to: 'height-irr',
            kind: 'applies',
            label: 'points to test',
            question: 'What does the shape of the covers contribute?',
            explanation: tex`The equations for $U$ are explicit, and conjugation acts on the coordinates by $U\mapsto1/\overline U$. So a rational point must have $U$ in $\mathbb Q(\zeta)$ with $|U|=1$, where $\zeta=e^{2\pi i/3}$, and the equations of each cover can be checked against that.`,
            evidence: [L31, passage('Conjugation and the coordinates, §3.1', 'L806-L826')]
          },
          {
            id: 'height-t2',
            from: ['height-covers'],
            to: 'height-mean',
            kind: 'transforms',
            label: 'degrees 6 and 12',
            question: 'Where do H/6 and H/12 come from?',
            explanation: tex`The cube root divides the height by $3$, and the square or fourth root of $-B/C$ divides it by $2$ or $4$. Coprimality of $B$ and $C$ is what makes the finite places contribute exactly the size of $C$, by the product formula.`,
            evidence: [passage('Proof of Lemma 3.2', 'L1014-L1049'), MAPS]
          },
          {
            id: 'height-t3',
            from: ['height-covers', 'height-irr', 'height-mean'],
            to: 'height-compare',
            kind: 'applies',
            label: 'cited Theorem 3.3',
            question: 'What does each input supply to the cited theorem?',
            explanation: tex`The covers supply the points and the six rational targets. Lemma 3.1 supplies the condition that each point is not rational. Lemma 3.2 then replaces the mean height by $H/6$ or $H/12$ and explicit terms. The inequality itself is proved in the companion preprint and not in this paper.`,
            evidence: [QUOTED, MASTER, L31, L32]
          }
        ]
      }
    },
    {
      id: 'rates',
      kind: 'claim',
      title: 'Price each prime by its order.',
      ref: 'Lemma 5.3, §6',
      statementNodeId: 'lem-f4good',
      obstacle: tex`Let $A=B+C$ be a coprime sum with largest size $M$, $H=\log M$. The height inequality (4.6) has $H/6$ or $H/12$ on the right. Prime orders have to earn more than that, and the primes $2$ and $3$ behave worse than the others.`,
      idea: tex`Test closeness at a range of frequencies and add up the guaranteed gain. The tests, and the bounds for one frequency at a time, are quoted from the companion preprint "Absolute spectral height inequalities on the projective line". Divide by the order of the prime to get a rate. At $2$ and $3$, test two frequencies together, because the first test restricts what the second can see.`,
      outcome: tex`At order four or more, the rates for $B$ and $C$ on the cover $D$ sum to $0.17311>1/6$, and the rate for $A$ on $X$ is $0.10729>1/12$. At order three $D$ gives only $0.14191$, and $X$ still gives $0.10009$. On $X$, a prime $p>3$ of order three in $B$ or $C$ costs at most $\frac18\log p$. Losses at $2$ and $3$ are bounded.`,
      remaining: tex`Converting these margins into explicit bounds for $M$.`,
      evidence: [L53, RATES, L61, L62, L64, L65],
      detail: {
        moves: [
          {
            id: 'rates-lift',
            kind: 'claim',
            title: 'Control a first-order term',
            ref: 'Lemma 4.1',
            statementNodeId: 'lem-fcoefficient',
            obstacle: tex`Let $s$ be the $p$-adic coordinate that measures closeness to a target. The tests see $s$ and also a first-order coefficient $\partial s$. Even when $s$ is integral, $\partial s$ can have a denominator, and that lowers the gain.`,
            idea: tex`$\partial s$ compares two lifts of $s$ to a ring built from Witt vectors. One of them is the unique algebraic lift, quoted from Lemma 2.7 of a second companion preprint, "The Erdős–Mollin–Walsh conjecture and gaps in powerful progressions". The paper shows that $\partial$ obeys the product rule, and respects sums of integral elements up to an integral error.`,
            outcome: tex`In a tamely ramified extension, $\partial s$ has valuation at least that of $s$ minus one.`,
            evidence: [L41, LIFTS]
          },
          {
            id: 'rates-pair',
            kind: 'claim',
            title: 'Test two frequencies together',
            ref: 'Lemma 4.2',
            statementNodeId: 'lem-fpair',
            obstacle: tex`At $p=2$ and $p=3$ the range of frequencies contains both $u$ and $pu$. Treated separately, the bounds quoted from Lemma 2.4 of the companion preprint "Absolute spectral height inequalities on the projective line" add up to too large a loss.`,
            idea: tex`The two tests read the same input. Restrict the test at $pu$ to inputs that the test at $u$ sends to zero. On those inputs the smallest possible output is larger.`,
            outcome: tex`Better lower bounds for a pair of frequencies. For example, a bound of $-1/2$ on $D$, or $-3/4$ on $X$, rises to $0$ in a case at $p=2$.`,
            evidence: [L42, passage('Single frequencies, §4.4, citing [Height, Lemma 2.4]', 'L1580-L1594'), passage('The example after Lemma 4.2', 'L1644-L1647'), passage('Why the kernel helps, §4.4', 'L1605-L1609')]
          },
          {
            id: 'rates-good',
            kind: 'claim',
            title: 'Primes greater than three',
            ref: 'Lemma 5.3',
            statementNodeId: 'lem-f4good',
            obstacle: tex`Let $p>3$ divide one of $A,B,C$ to order $m\ge3$. The gain has to be at least the rate times $m$ for every such $m$.`,
            idea: tex`Evaluate the tests at orders three and four with explicit rational weights. Each further unit of order adds more than the rate for order four (Lemma 5.1), so larger $m$ needs no new calculation.`,
            outcome: tex`The rates of (5.1). The only possible loss is on the cover $X$, when $p$ has order exactly three in $B$ or $C$, and it is at most $\frac18\log p$.`,
            evidence: [L53, L51, RATES, passage('The remaining loss, end of §5.2', 'L2127-L2131')]
          },
          {
            id: 'rates-small',
            kind: 'claim',
            title: 'The primes two and three',
            ref: 'Lemmas 6.1–6.5',
            obstacle: tex`At $2$ the points $1$ and $-1$ coincide modulo $2$. At $3$ the three cube roots of unity do, and taking a cube root costs a denominator.`,
            idea: tex`At $2$, combine the paired tests with the drop in height recorded in Lemma 3.2. At $3$, rescale the cubic equation near a target so that its three roots separate.`,
            outcome: tex`With the rates for order four, even when $2$ or $3$ has order three: on $D$ a saving at $2$ and a loss of at most $7/78$ at $3$. On $X$ losses of at most $7/24$ at $2$ and $5/36$ at $3$ for integers. For 4-full Eisenstein integers, at most $1/6$ and $7/18$. All are in units of $\log2$ and $\log3$.`,
            evidence: [L61, L62, L64, L65, node('lem-f4cube', 'Lemma 6.3')]
          }
        ],
        transitions: [
          {
            id: 'rates-t1',
            from: ['rates-lift'],
            to: 'rates-good',
            kind: 'applies',
            label: 'tame extensions',
            question: 'Why are primes greater than three easier?',
            explanation: tex`The points are built with roots of degree dividing $4$ and $3$, together with roots of unity. For $p>3$ all resulting extensions are tame, so Lemma 4.1 gives the same bound for $\partial s$ in every case. A closeness of depth $c$ then comes with a first-order term of valuation at least $c-1$, which is the input of the tests.`,
            evidence: [node('claim-lem-f4good-1', 'Proof of Lemma 5.3, tameness'), L41]
          },
          {
            id: 'rates-t2',
            from: ['rates-lift', 'rates-pair'],
            to: 'rates-small',
            kind: 'applies',
            label: 'joint tests recover losses',
            question: 'Why are both lemmas needed at 2 and 3?',
            explanation: tex`Lemma 4.1 says how bad the first-order term can be after each root is taken. Lemma 4.2 says how much of the resulting loss is recovered by reading $u$ and $pu$ together. The zero-weight bounds of Lemma 5.2 at $2$ and $3$ come from this recovery.`,
            evidence: [L41, L42, L52]
          }
        ]
      }
    },
    {
      id: 'eisenstein',
      kind: 'claim',
      title: 'Bound Eisenstein sums.',
      ref: 'Thm. 1.3',
      statementNodeId: 'thm-eisenstein',
      obstacle: tex`Sums of two cubes will be factored using $\zeta=e^{2\pi i/3}$, so a size bound is needed for coprime sums in $\mathbb Z[\zeta]$. The cover $D$ is set up here only for ordinary integers.`,
      idea: tex`Use only the cover $X$ and measure a term $A$ of largest modulus $M$. Suppose every prime ideal that occurs in the three terms has order at least four. Then there is no loss at primes $p>3$, and the losses at $2$ and $3$ are at most $\frac16\log2$ and $\frac7{18}\log3$.`,
      outcome: tex`$(0.10729-\frac1{12})\log M<0.89931$, so $\log M<37.54$ and $M<2^{55}$.`,
      remaining: tex`Finding a sum of this kind inside a counterexample. The bound depends on the companion's height inequality.`,
      evidence: [T13, PROOF13]
    },
    {
      id: 'orders',
      kind: 'claim',
      title: 'Bound sums of full integers.',
      ref: 'Thm. 1.2',
      statementNodeId: 'thm-orders',
      obstacle: tex`Call an integer $r$-full if each of its primes occurs to order at least $r$. Take coprime 3-full integers with $T_1+T_2+T_3=0$, largest size $M$ and $H=\log M$. Primes of order exactly three earn too little on the cover $D$, and cost something on $X$ when they sit in an unmeasured term.`,
      idea: tex`Fix two of the terms and let $T$ be the third. If $|T|\le M/2$, both fixed terms are large: measure them together on $D$. If $|T|\ge M/2$, measure $T$ itself on $X$, where the rate exceeds $1/12$ even at order three. (For its general bounds the paper switches at $0.455\,M$.)`,
      outcome: tex`If in two of the terms every prime other than $3$ has order at least four, then $M<2^{57}$. This is the part used below. In general $M$ is bounded by a constant times a power of the product of the primes $p\ge5$ of order exactly three in any two terms.`,
      remaining: tex`With two cubes, such primes are not limited, so this gives no fixed bound. The result depends on the companion's height inequality.`,
      evidence: [T12, CLAUSE, L71, L72, TWO_CUBES]
    },
    {
      id: 'cases',
      kind: 'case-split',
      title: 'How many exponents are 3?',
      ref: '§2',
      context: tex`A temporary assumption: $x^i+y^j=z^k$ in positive integers, with $i,j,k\ge3$ and no prime dividing all three bases. A prime dividing two bases would divide the third, so the three powers are pairwise coprime. The largest is $z^k$.`,
      obstacle: tex`Each power is 3-full, meaning its primes occur to order at least three. That alone gives no fixed bound: a cube can contain many primes of order exactly three.`,
      idea: tex`A power with exponent at least four has all primes to order at least four. If at most one exponent is three, at least two powers are of this kind. Otherwise at least two exponents are three. These two cases cover every choice of $i,j,k$.`,
      outcome: tex`Either at least two of the powers have every prime to order at least four, as Theorem 1.2 requires for its fixed bound. Or the equation can be written $x^3+y^3=z^k$ with pairwise coprime nonzero integers $x,y,z$, $z>0$ and $k\ge3$, where $x$ or $y$ may be negative.`,
      remaining: 'Both cases have to fail.',
      evidence: [CLOSING, TWO_CUBES, passage('Moving the cubes to one side, §2.2', 'L403-L407')]
    },
    {
      id: 'cubes',
      kind: 'exclusion',
      title: 'Exclude two cubes.',
      ref: '§2.2–2.4',
      obstacle: tex`In $x^3+y^3=z^k$ the two cubes can contain many primes of order exactly three, so the bound over the integers does not help.`,
      idea: tex`Factor $x^3+y^3$ into three Eisenstein integers that sum to zero. For $k\ge4$ they form a sum to which Theorem 1.3 applies. For a prime $k\ge7$ this makes a certain divisor of $x+y$ so small that congruences exclude every possibility. Exponent $3$ falls to the classical descent. Exponents $4$ and $5$ are quoted from Bruin, "On powers as sums of two cubes", whose results are computer-assisted.`,
      outcome: tex`Granting the cited results, $x^3+y^3=z^k$ has no solution in coprime nonzero integers with $k\ge3$.`,
      remaining: 'Combining the two cases.',
      evidence: [L22, L23, L24, CLOSING, passage('Bruin’s results are called computer-assisted, §1.3', 'L260-L268')],
      detail: {
        moves: [
          {
            id: 'cubes-reduce',
            kind: 'claim',
            title: 'Reduce the exponent',
            ref: 'Proof of 1.1',
            obstacle: tex`The exponent $k$ in $x^3+y^3=z^k$ can be any integer from $3$ on.`,
            idea: tex`If $k$ has an odd prime divisor $d$, write $z^k=(z^{k/d})^d$. Otherwise $k$ is a power of two, at least four, and $d=4$ works.`,
            outcome: tex`It is enough to exclude $k=3$, $4$, $5$ and primes $k\ge7$. The bases stay coprime.`,
            evidence: [passage('Proof of Theorem 1.1, the reduction', 'L692-L698')]
          },
          {
            id: 'cubes-factor',
            kind: 'construction',
            title: 'Factor over Eisenstein integers',
            ref: 'Lemma 2.2',
            statementNodeId: 'lem-fourier',
            obstacle: tex`Theorem 1.3 needs three coprime terms with sum zero. The equation $x^3+y^3=z^k$ offers a product.`,
            idea: tex`Let $\zeta=e^{2\pi i/3}$, $S=x+y$ and $\beta=\zeta x+\zeta^2y$. Then $x^3+y^3=S\beta\bar\beta$ and $S+\beta+\bar\beta=0$. A common factor can only lie above $3$: it is $\rho=\zeta-\zeta^2$, present exactly when $3$ divides $S$. Divide it out.`,
            outcome: tex`For $k\ge4$, a coprime sum with all prime orders at least four, so Theorem 1.3 bounds its largest modulus $M$ by $2^{55}$. For every $k\ge3$, the reduced $\beta$ is a unit times a $k$th power $\alpha^k$.`,
            evidence: [L22, ROOT, T13]
          },
          {
            id: 'cubes-known',
            kind: 'exclusion',
            title: 'Exponents 3, 4 and 5',
            ref: 'Lemma 2.3, Bruin',
            statementNodeId: 'lem-cubic',
            obstacle: tex`The argument for primes $k\ge7$ does not cover the small exponents, and for $k=3$ the factors need not have prime orders of at least four.`,
            idea: tex`For $k=3$, take a solution with smallest $|xyz|$. The factorization produces a smaller one, following Euler and Gauss. For $k=4$ and $k=5$ the paper quotes Theorems 1 and 2 of Bruin, "On powers as sums of two cubes".`,
            outcome: tex`No coprime nonzero solutions for these exponents, with either sign allowed for the bases of the cubes. For $4$ and $5$ this rests on the citation.`,
            evidence: [L23, passage('Proof of Theorem 1.1, citing Bruin', 'L700-L704')]
          },
          {
            id: 'cubes-trace',
            kind: 'claim',
            title: 'Split off a small divisor',
            ref: 'Lemma 2.4',
            statementNodeId: 'claim-lem-large-4',
            obstacle: tex`Let $x^3+y^3=z^p$ with $p\ge7$ prime and $S=x+y$. By itself, the bound on the factors from Theorem 1.3 only gives $p\le38$.`,
            idea: tex`One factor is $\beta=\rho^j\alpha^p$, with $\rho=\sqrt{-3}$, $\alpha$ an Eisenstein integer and $j=1$ if $3\mid S$, else $0$. Let $T$ be minus the trace of $\rho^j\alpha$. It divides $S=TB$, and $|T|<804$ because $|\alpha|^p<2^{55}$. The factors $T$ and $B$ are coprime, and both $3^jT$ and $B$ are $p$th powers.`,
            outcome: tex`For $p\ge11$ only $|T|=1$ is possible. For $p=7$, $|T|$ is $1$, $128$ or $729$. Also $B=t^p$ for an integer $t$, and $v=\alpha\bar\alpha\ge7$.`,
            evidence: [node('claim-lem-large-2', 'Proof of Lemma 2.4, equation (2.2)'), node('claim-lem-large-3', 'Proof of Lemma 2.4, coprimality'), L22, node('claim-lem-large-4', 'Proof of Lemma 2.4, the table of cases')]
          },
          {
            id: 'cubes-congruence',
            kind: 'exclusion',
            title: 'Exclude what is left',
            ref: 'Lemma 2.4',
            statementNodeId: 'lem-large',
            obstacle: tex`Write $x+y=TB$ with $B=t^p$ and $|T|$ equal to $1$, $128$ or $729$. Each value of $T$ still allows several $t$.`,
            idea: tex`For $p\ge11$, congruences give $t\equiv1$ modulo $6p$, and $|t|<32$ forces $t=1$. But if $|T|=1$, then $B\equiv1-pv$ modulo $pv^2$ with $v>1$, so $B\ne1$. For $p=7$, congruences modulo $4$, $7$, $8$, $9$ and $13$ settle the three values of $|T|$.`,
            outcome: tex`No solution for any prime exponent $p\ge7$.`,
            evidence: [L24, node('claim-lem-large-5', 'Proof of Lemma 2.4, congruences for t'), node('claim-lem-large-6', 'Proof of Lemma 2.4, trace one'), node('claim-lem-large-7', 'Proof of Lemma 2.4, the exponent seven')]
          }
        ],
        transitions: [
          {
            id: 'cubes-t1',
            from: ['cubes-reduce'],
            to: 'cubes-factor',
            kind: 'reduces',
            label: 'one equation per exponent',
            question: 'What does the factorization need from the equation?',
            explanation: tex`Only that $x,y,z$ are pairwise coprime and nonzero, $z>0$ and the exponent is at least three. The reduction keeps all of this, since $z^{k/d}$ has the same primes as $z$. The bounds from Theorem 1.3 need the exponent to be at least four.`,
            evidence: [L22, passage('Proof of Theorem 1.1, the reduction', 'L692-L698')]
          },
          {
            id: 'cubes-t2',
            from: ['cubes-reduce', 'cubes-factor'],
            to: 'cubes-known',
            kind: 'excludes',
            label: 'descent and Bruin',
            question: 'Where is the factorization used for small exponents?',
            explanation: tex`Only for exponent $3$. There the reduced factor $\beta/\rho$ is a unit times a cube, a congruence modulo $3$ shows that the unit is $\pm1$, and the coordinates of the cube root are cubes again. They give a smaller solution. Exponents $4$ and $5$ come from the reduction and go directly to Bruin's theorems.`,
            evidence: [passage('Proof of Lemma 2.3', 'L498-L532'), passage('Proof of Theorem 1.1, citing Bruin', 'L700-L704')]
          },
          {
            id: 'cubes-t3',
            from: ['cubes-reduce', 'cubes-factor'],
            to: 'cubes-trace',
            kind: 'bounds',
            label: 'small root, small trace',
            question: 'Why does the bound produce a small divisor?',
            explanation: tex`The factorization gives $\beta=\rho^j\alpha^p$, and Theorem 1.3 gives $|\alpha|^p<2^{55}$. For $p\ge7$ that makes $|\alpha|<232$, so its trace is small too. That $p$ is a prime at least $7$ is used to absorb the unit into $\alpha$ and to show that $T$ and $B$ are coprime.`,
            evidence: [passage('The trace of a root, §2.4', 'L533-L544'), node('claim-lem-large-1', 'Proof of Lemma 2.4, the root'), node('claim-lem-large-2', 'Proof of Lemma 2.4, equation (2.2)')]
          },
          {
            id: 'cubes-t4',
            from: ['cubes-trace'],
            to: 'cubes-congruence',
            kind: 'excludes',
            label: 'few values remain',
            question: 'Why are congruences enough at the end?',
            explanation: tex`Two facts meet. The size bound gives $|t|^p=|S|/|T|<3^{j/2}2^{55}/|T|$, so $t$ lies in a short interval. Congruences for $B$ fix $t$ modulo a number large enough to leave one or two candidates. Each candidate then fails one more congruence.`,
            evidence: [passage('Proof of Lemma 2.4, after the table', 'L617-L682')]
          }
        ]
      }
    },
    {
      id: 'few',
      kind: 'exclusion',
      title: 'Search by computer.',
      ref: 'Lemma 2.1',
      statementNodeId: 'lem-bounded',
      obstacle: tex`If at most one exponent equals three, Theorem 1.2 gives $z^k<2^{57}$. That leaves a finite but large set of possible equations $x^i+y^j=z^k$.`,
      idea: tex`At least two of the three values are powers with exponent at least four. There are $23\,299$ such values below $2^{57}$. For each of the $271\,433\,350$ pairs, test whether the sum or the difference is again such a power or a cube.`,
      outcome: tex`The paper reports $167$ successes for sums and $258$ for differences, none of them coprime. So this case has no counterexample.`,
      remaining: tex`Equations with two or more exponents equal to three. This step relies on the paper's own computer calculation, given as a short program in pseudocode with its counts. The bound $2^{57}$ rests on the companion preprint's height inequality.`,
      evidence: [L21, T12, passage('Proof of Lemma 2.1, the program and its counts', 'L357-L399')]
    },
    {
      id: 'conclude',
      kind: 'conclusion',
      title: 'Both cases fail: a common prime exists.',
      statementNodeId: 'thm-beal',
      obstacle: tex`The two exclusions concern equations whose bases share no prime. The theorem is about all solutions of $x^i+y^j=z^k$ with exponents at least three.`,
      idea: tex`Every solution without a common prime falls into one of the two cases, and the paper excludes both.`,
      outcome: tex`The paper concludes that some prime divides $x$, $y$ and $z$ in every solution, which is Theorem 1.1. The temporary assumption is discharged.`,
      remaining: tex`The paper's argument ends here. It is conditional on what it quotes, above all the companion preprint "Absolute spectral height inequalities on the projective line". It also quotes a lemma on lifts from the companion on the Erdős–Mollin–Walsh conjecture, and it uses one computer search and Bruin's computer-assisted results.`,
      evidence: [T11, CLOSING, reading('The remark on what the argument depends on is ours')]
    }
  ],

  transitions: [
    {
      id: 't-rates',
      from: ['height'],
      to: 'rates',
      kind: 'reduces',
      label: 'weights to beat',
      question: 'What has to be shown at each prime?',
      explanation: tex`The height inequality (4.6) turns a statement about size into separate tasks at the primes. At each prime one chooses a target and a weight, and proves a lower bound for the gain. With $H=\log M$, the sum of rate times $\log|B|$ and $\log|C|$ on $D$, or $\log|A|$ on $X$, is then less than $H/6$ or $H/12$ plus bounded terms and losses.

The tests are those of the companion preprint's inequality, and this paper computes their values for its two covers.`,
      evidence: [MASTER, TESTS, passage('The aim of §5', 'L1815-L1836')]
    },
    {
      id: 't-orders',
      from: ['height', 'rates'],
      to: 'orders',
      kind: 'bounds',
      label: 'rates exceed 1/6 and 1/12',
      question: 'How does a rate above the threshold bound the size?',
      explanation: tex`Let two terms have every prime other than $3$ to order at least four, and let $T$ be the third term. If $|T|\le M/2$, the logarithms of the other two are $H$ and at least $H-\log2$. On $D$ their rates give at least $0.17311\,H$ minus a constant, against $H/6$. If $|T|\ge M/2$, then $\log|T|\ge H-\log2$, and $X$ gives $0.10009\,H$ minus a constant, against $H/12$.

In both ranges the excess times $H$ is at most an explicit constant, and the quotient is below $57\log2$.`,
      evidence: [CLAUSE, L71, L72, MASTER]
    },
    {
      id: 't-eisenstein',
      from: ['height', 'rates'],
      to: 'eisenstein',
      kind: 'bounds',
      label: 'rate exceeds 1/12',
      question: 'What changes for Eisenstein integers?',
      explanation: tex`Lemma 3.1, Lemma 3.2 and the local bounds on $X$ are stated for Eisenstein integers as well, so the height inequality can be used for them directly. Since every prime order is at least four, no prime $p>3$ causes a loss, and the largest term $A$ has $\log|A|=H$ exactly. Only the losses at $2$ and $3$ and explicit constants remain.`,
      evidence: [PROOF13, L31, L32, L53, L62, L65]
    },
    {
      id: 't-cases',
      from: ['orders'],
      to: 'cases',
      kind: 'applies',
      label: 'needs two high powers',
      question: 'Why split by the number of cubes?',
      explanation: tex`Theorem 1.2 gives the fixed bound $2^{57}$ only when two terms have all primes other than $3$ to order at least four. An exponent of four or more guarantees this for its term, and an exponent of three does not. So the bound covers a counterexample with at most one exponent equal to three, and what it leaves is two cubes.

The theorem decides where to cut. That the two cases cover everything is only counting, and the bound itself is used in the first case.`,
      evidence: [TWO_CUBES, CLOSING, T12]
    },
    {
      id: 't-few',
      from: ['cases', 'orders'],
      to: 'few',
      kind: 'splits',
      label: 'at most one',
      condition: tex`At most one of $i,j,k$ equals three`,
      question: 'Does the search cover everything the bound allows?',
      explanation: tex`An exponent of four or more makes every prime order in its power at least four. In this case at least two of the powers are of that kind, which is what Theorem 1.2 needs for its fixed bound $2^{57}$. The search is only useful if its range and its list of exponents contain every equation that this bound leaves over. The table compares them.`,
      matchHeads: ['Known in this case', 'Covered by the search'],
      matches: [
        {
          supplied: tex`The largest term $z^k$ is less than $2^{57}$, by Theorem 1.2`,
          required: tex`All $x^i+y^j=z^k<2^{57}$`,
          note: tex`Theorem 1.2 rests on the companion preprint's height inequality.`,
          evidence: [T12, L21]
        },
        {
          supplied: tex`At least two of the exponents are four or more`,
          required: tex`Pairs of powers with exponents at least four`,
          note: tex`The chosen pair can be the two summands or one summand and the sum. The program therefore tests both sums and differences.`,
          evidence: [CLOSING, passage('Proof of Lemma 2.1, the setup', 'L357-L365')]
        },
        {
          supplied: tex`The third exponent is any integer from three on`,
          required: tex`The third value is a cube or a power with exponent at least four`,
          evidence: [CLOSING, passage('Proof of Lemma 2.1, the setup', 'L357-L365')]
        },
        {
          supplied: tex`The three powers are pairwise coprime`,
          required: tex`Successes are checked for a common factor, and none is coprime`,
          evidence: [CLOSING, passage('Proof of Lemma 2.1, the counts', 'L387-L395')]
        }
      ],
      conclusion: tex`So a counterexample in this case would have appeared as a coprime success. The paper reports none.`,
      evidence: [L21, T12, TWO_CUBES, CLOSING]
    },
    {
      id: 't-cubes',
      from: ['cases', 'eisenstein'],
      to: 'cubes',
      kind: 'splits',
      label: 'two or more cubes',
      condition: tex`At least two of $i,j,k$ equal three`,
      question: 'Why does the Eisenstein bound apply to two cubes?',
      explanation: tex`Write the equation as $x^3+y^3=z^k$. Let $\zeta=e^{2\pi i/3}$, $\rho=\zeta-\zeta^2$, $S=x+y$ and $\beta=\zeta x+\zeta^2y$. Put $j=1$ if $3\mid S$ and $j=0$ otherwise. The three terms offered to Theorem 1.3 are $S$, $\beta$ and $\bar\beta$, each divided by $\rho^j$.`,
      matchHeads: ['Supplied by the factorization', 'Required by Theorem 1.3'],
      matches: [
        {
          supplied: tex`$S+\beta+\bar\beta=0$ and $S\beta\bar\beta=z^k\ne0$`,
          required: tex`Three nonzero Eisenstein integers with sum zero`,
          evidence: [L22, T13]
        },
        {
          supplied: tex`A prime ideal dividing two of $S,\beta,\bar\beta$ must be $(\rho)$, and after division by $\rho^j$ the last two have order zero there`,
          required: tex`The terms are pairwise coprime`,
          note: tex`This uses that $x$ and $y$ are coprime.`,
          evidence: [passage('Proof of Lemma 2.2, coprimality', 'L440-L450'), T13]
        },
        {
          supplied: tex`Outside $(\rho)$ every prime order is a multiple of $k$`,
          required: tex`Every prime ideal that occurs has order at least four`,
          note: tex`This needs $k\ge4$. For $k=3$ the paper uses descent instead.`,
          evidence: [L22, T13]
        },
        {
          supplied: tex`If $3\mid S$, the order of $S/\rho$ at $(\rho)$ is at least $2k-3$`,
          required: tex`The same condition at $(\rho)$`,
          note: tex`For $k\ge4$ this is at least $5$.`,
          evidence: [passage('Proof of Lemma 2.2, the order above 3', 'L456-L458'), T13]
        }
      ],
      conclusion: tex`So for $k\ge4$ all three terms have modulus below $2^{55}$. The paper uses this for prime exponents $k\ge7$.`,
      evidence: [L22, T13, CLOSING]
    },
    {
      id: 't-conclude',
      from: ['few', 'cubes'],
      to: 'conclude',
      kind: 'closes-cases',
      label: 'no counterexample',
      question: 'Why do these two cases cover everything?',
      explanation: tex`Among $i,j,k$ either at most one equals three or at least two do. In the first case the size bound meets the computer search. In the second the equation becomes $x^3+y^3=z^k$, and every $k\ge3$ reduces to $3$, $4$, $5$ or a prime at least $7$.

The first case and the primes from $7$ on depend on the companion preprint's height inequality. Exponents $4$ and $5$ depend on Bruin's theorems. Exponent $3$ is proved in the paper.`,
      evidence: [CLOSING, L21, L23, L24]
    }
  ],

  traces: [
    {
      id: 'size',
      name: 'Largest term M',
      about: tex`The size of the largest term in a coprime sum, with $H=\log M$. The whole argument works by limiting it.`,
      stops: [
        { moveId: 'height', note: tex`It enters through the mean height, which is $H/6$ or $H/12$ plus bounded terms.`, evidence: [L32, MASTER] },
        { moveId: 'orders', note: tex`For integers, $M<2^{57}$ if two terms have every prime other than $3$ to order at least four.`, evidence: [T12, CLAUSE] },
        { moveId: 'eisenstein', note: tex`For Eisenstein integers with all prime orders at least four, $M<2^{55}$, where $M$ is now the largest modulus.`, evidence: [T13, PROOF13] },
        { moveId: 'few', note: tex`$M=z^k<2^{57}$ is the range of the computer search.`, evidence: [L21] },
        { moveId: 'cubes', note: tex`Here $M$ belongs to the three factors of $x^3+y^3$, not to $z^k$. The bound $2^{55}$ makes a divisor of $x+y$ smaller than $804$.`, evidence: [L22, node('claim-lem-large-2', 'Proof of Lemma 2.4, equation (2.2)')] }
      ]
    }
  ]
}
