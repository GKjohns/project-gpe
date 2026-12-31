// The strategy of "Hilbert's tenth problem over the rational numbers". Model-written and checked against the TeX, mainly
// §2 (sections/02-reduction.tex: Lemma 2.10, Propositions 2.11 and 2.12, the closing proof at L876–887) and the proof of
// Theorem 2.4 in sections/04-height.tex. Statement text is never repeated here: it comes from the digest through `nodeId`.
// Prose is editorial; every entry points at what it rests on. Bump `version` when ids change.
import type { Evidence, Strategy } from '../strategy'

const tex = String.raw
const node = (nodeId: string, locator: string): Evidence => ({ basis: 'paper', nodeId, locator })
const passage = (locator: string, sourceRef: string, page?: number): Evidence => ({ basis: 'paper', locator, sourceRef: `sections/${sourceRef}`, ...(page ? { page } : {}) })
const reading = (locator: string): Evidence => ({ basis: 'interpretation', locator })

const T11 = node('thm-main', 'Theorem 1.1')
const P21 = node('ell-rank', 'Proposition 2.1')
const P22 = node('ell-formal', 'Proposition 2.2')
const L23 = node('red-local-comparison', 'Lemma 2.3')
const T24 = node('hei-height', 'Theorem 2.4')
const C25 = node('hei-enlarge-exceptions', 'Corollary 2.5')
const C26 = node('pri-integer-coverage', 'Corollary 2.6')
const L27 = node('red-standard-model', 'Lemma 2.7')
const P28 = node('par-pole-parity', 'Proposition 2.8')
const L29 = node('red-compactness', 'Lemma 2.9')
const L210 = node('red-coarsening', 'Lemma 2.10')
const P211 = node('red-index-congruence', 'Proposition 2.11')
const P212 = node('red-finite-test-success', 'Proposition 2.12')
const PREPRINTS = passage('The two cited preprints, end of §1', '01-introduction.tex#L231-L243')
const CLOSING = passage('Closing proof of Theorem 1.1, end of §2', '02-reduction.tex#L876-L887')
const POINTS = passage('Equation (2.2), §2.1', '02-reduction.tex#L36-L61')
const ETA = passage('Equations (2.4)–(2.5), §2.1', '02-reduction.tex#L75-L94')
const AXIOM = passage('Representation axiom, equations (2.13)–(2.16)', '02-reduction.tex#L347-L405')
const CONSTRAINTS = passage('Finite rational tests, §2.4', '02-reduction.tex#L503-L543')
const S_K = passage('The exceptional set S_K, §2.5', '02-reduction.tex#L595-L614')
const ODD = passage('Equation (2.18), §2.5', '02-reduction.tex#L616-L641')
const DELTA = node('claim-red-finite-test-success-1', 'Proof of Proposition 2.12, equations (2.21)–(2.22)')
const DIVIDES = node('claim-red-finite-test-success-2', 'Proof of Proposition 2.12, equations (2.23)–(2.24)')
const UNIFORM = node('claim-red-finite-test-success-3', 'Proof of Proposition 2.12, equations (2.25)–(2.26)')
const QUADRATIC = node('claim-red-finite-test-success-4', 'Proof of Proposition 2.12, equations (2.27)–(2.28)')
const ORDINARY = node('claim-red-finite-test-success-5', 'Proof of Proposition 2.12, last paragraph')

export const hilbert10Q: Strategy = {
  manuscriptId: 'Hilberts-tenth-problem-over-the-rational-numbers-October-6-2026',
  version: '1',
  question: 'Why can no algorithm decide whether a polynomial with integer coefficients has a rational zero?',
  target: tex`No algorithm takes a polynomial $f\in\mathbb Z[X_1,\dots,X_n]$, with $n$ part of the input, and decides whether $f$ has a zero in $\mathbb Q^n$.`,
  targetRef: 'Theorem 1.1',
  form: 'Reduction from integer to rational solvability',
  summary: tex`For each $f$ the paper lists finite tests that only ask about rational zeros. It argues that all tests succeed exactly when $f$ has an integer zero, so a decision method for $\mathbb Q$ would give one for $\mathbb Z$.`,
  reading: 'The two top entries are theorems used as inputs. The long chain below starts from one hypothesis, that every finite test for f succeeds, and works toward an honest integer zero. The last step turns this into undecidability. Two inputs, one in each entry, come from separate preprints that this paper cites and does not prove.',

  moves: [
    {
      id: 'height',
      kind: 'claim',
      title: 'Bound height.',
      ref: 'Thm 2.4',
      statementNodeId: 'hei-height',
      obstacle: tex`Congruences at a few primes prove nothing. A rational point $s$ of large height has to meet some fixed targets at primes whose product is large, and only odd contact orders can be used.`,
      idea: tex`Choose five rational points of the line that are the branch points of a cover carrying abelian surfaces. Over $s$, outside a fixed finite set, only primes of odd contact can ramify. A cited modularity theorem then leads to a bound for the height of the surface in terms of those primes.`,
      outcome: tex`$h(s)\le H\,M_S(s)^c$. Here $h$ is logarithmic height, $M_S(s)$ is the product of the primes outside a finite set $S$ where $s$ has odd contact with one of the five points, and $H,c$ are fixed.`,
      remaining: tex`The modularity theorem (odd regular Fontaine–Mazur at the prime $2$) comes from a separate preprint. It is not proved here, and a reader has to trust or check it separately.`,
      evidence: [T24, PREPRINTS, passage('Overview of §4', '04-height.tex#L17-L38')],
      detail: {
        moves: [
          {
            id: 'height-family',
            kind: 'construction',
            title: 'Build the cover',
            ref: '§4.1–4.2',
            statementNodeId: 'claim-hei-height-1',
            obstacle: tex`The five points must be rational, and the cover must be ramified to order exactly two above them and nowhere else.`,
            idea: tex`Take the Shimura curve of the quaternion algebra $B$ of discriminant $210$ and divide by its sixteen Atkin–Lehner symmetries. Riemann–Hurwitz allows at most five branch points, and five distinct ones are exhibited. A finer level carries a family of abelian surfaces with multiplication by $B$.`,
            outcome: tex`A cover $\pi:Y\to\mathbf P^1$ and abelian surfaces over $Y$. Surfaces over the same point of $\mathbf P^1$ are isogenous.`,
            evidence: [node('claim-hei-height-1', 'Proof of Theorem 2.4, §4.1'), node('claim-hei-height-2', 'Proof of Theorem 2.4, §4.2')]
          },
          {
            id: 'height-ramify',
            kind: 'claim',
            title: 'Limit ramification',
            ref: 'Lemma 4.1',
            statementNodeId: 'hei-fiber-field',
            obstacle: tex`The surface over a rational $s$ is defined over a number field that could ramify anywhere.`,
            idea: tex`Near a branch point the cover looks like $t=z^2$ after an unramified extension. If $s$ meets the branch point to even order, the square root is unramified.`,
            outcome: tex`A field of bounded degree, unramified outside $S$ and the primes dividing $M=M_S(s)$, over which the surface $A$ has good reduction outside $S$.`,
            evidence: [node('hei-fiber-field', 'Lemma 4.1')]
          },
          {
            id: 'height-modular',
            kind: 'construction',
            title: 'Find a modular form',
            ref: '§4.6–4.7',
            statementNodeId: 'claim-hei-height-6',
            obstacle: tex`$A$ is only isogenous to its Galois conjugates. The isogenies compose correctly only up to a sign, so there is no representation over $\mathbb Q$ yet.`,
            idea: tex`Cancel the sign with a function whose values are roots of unity of order at most a constant times $M$. This gives a two-dimensional $2$-adic representation of the Galois group of $\mathbb Q$. The odd regular Fontaine–Mazur theorem at the prime $2$, cited from a companion preprint and not proved here, is applied to it.`,
            outcome: tex`A weight-two newform of some level $N$. If $A$ has extra endomorphisms this step is skipped, since its height is then bounded outright.`,
            evidence: [node('hei-sign-splitting', 'Lemma 4.5'), passage('The modularity input, §4.7', '04-height.tex#L901-L913'), node('claim-hei-height-6', 'Proof of Theorem 2.4, §4.7'), node('claim-hei-height-3', 'Proof of Theorem 2.4, CM fibers')]
          },
          {
            id: 'height-level',
            kind: 'claim',
            title: 'Bound the level',
            ref: 'Lemma 4.7',
            statementNodeId: 'hei-level-bound',
            obstacle: tex`Modularity gives some level $N$, with no size attached.`,
            idea: tex`Outside a fixed finite set, only primes dividing $M$ contribute. Ramification there is tame, so each contributes exponent at most two. The remaining fixed primes contribute a bounded amount.`,
            outcome: tex`$N\le CM^a$ for fixed constants, and the proof allows $a=2$.`,
            evidence: [node('hei-level-bound', 'Lemma 4.7')]
          },
          {
            id: 'height-return',
            kind: 'claim',
            title: 'Return to the point s',
            ref: '§4.9',
            statementNodeId: 'claim-hei-height-8',
            obstacle: tex`The bound is on a modular form. The goal is a bound on $s$.`,
            idea: tex`$A$ is an isogeny factor of the Jacobian $J_1(N)$ over a field of degree at most $CM$. Cited theorems bound the height of $J_1(N)$ by a power of $N$, pass the bound across an isogeny, and bound the height of the other factor from below. Together these bound the height of $A$. The height of $A$ controls the height of $s$ by Lemma 4.2.`,
            outcome: tex`$h(s)\le H\,M^c$.`,
            evidence: [node('hei-modular-factor', 'Lemma 4.8'), node('claim-hei-height-7', 'Proof of Theorem 2.4, equation (4.14)'), node('claim-hei-height-8', 'Proof of Theorem 2.4, equation (4.16)'), node('hei-base-height', 'Lemma 4.2')]
          }
        ],
        transitions: [
          {
            id: 'height-t1',
            from: ['height-family'],
            to: 'height-ramify',
            kind: 'applies',
            label: 'order-two branching',
            question: 'Where does the word "odd" come from?',
            explanation: tex`The cover has ramification index exactly two over the five points. Pulling back $t$ gives $z^2$, so points above $s$ are found by extracting a square root of $t(s)$. An even valuation makes that root unramified, an odd one need not. So odd contact is where ramification can occur.`,
            evidence: [passage('Proof of Lemma 4.1', '04-height.tex#L312-L346'), passage('Overview of §4', '04-height.tex#L17-L23')]
          },
          {
            id: 'height-t2',
            from: ['height-family', 'height-ramify'],
            to: 'height-modular',
            kind: 'constructs',
            label: 'one fiber',
            question: tex`Why can one descend to $\mathbb Q$?`,
            explanation: tex`Since $s$ is rational, every Galois conjugate of $A$ lies over the same $s$. The family was built so that surfaces over one point are isogenous. Lemma 4.4 puts all these isogenies over one field of bounded degree that is unramified outside the same primes. The control of ramification from Lemma 4.1 therefore carries over to the representation.`,
            evidence: [passage('Opening of §4.5', '04-height.tex#L570-L582'), node('hei-hom-field', 'Lemma 4.4')]
          },
          {
            id: 'height-t3',
            from: ['height-ramify', 'height-modular'],
            to: 'height-level',
            kind: 'bounds',
            label: 'conductor is the level',
            question: tex`Why is $N$ controlled by $M$?`,
            explanation: tex`The exponent of a prime in $N$ equals the conductor exponent of the representation at that prime. The field from Lemma 4.1 has bounded degree and $A$ has good reduction over it outside $S$. So the representation is unramified outside $S$ and the primes dividing $M$, and only tamely ramified at the large ones. The $2$-adic representation does not measure the prime $2$ itself, so the paper compares it with a $3$-adic one attached to the same form (Lemma 4.6).`,
            evidence: [passage('Proof of Lemma 4.7', '04-height.tex#L1050-L1072'), node('hei-compatibility', 'Lemma 4.6')]
          },
          {
            id: 'height-t4',
            from: ['height-family', 'height-modular', 'height-level'],
            to: 'height-return',
            kind: 'transforms',
            label: tex`polynomial in $M$`,
            question: tex`Why does the bound stay polynomial in $M$?`,
            explanation: tex`Every quantity entering the isogeny theorem is bounded by a power of $M$: the dimension and height of the Jacobian through $N$, and the degree of the field through the order of the correcting function. The logarithm of the isogeny degree is then also at most a power of $M$, and it is this logarithm that is added to the height.

Two earlier steps are used directly. The modular form puts $A$ inside $J_1(N)$, by Lemma 4.8. The fixed family gives Lemma 4.2, which passes from the height of $A$ to the height of $s$.`,
            evidence: [passage('Equations (4.14)–(4.16), §4.9', '04-height.tex#L1227-L1297'), node('hei-modular-factor', 'Lemma 4.8'), node('hei-base-height', 'Lemma 4.2')]
          }
        ]
      }
    },
    {
      id: 'parity',
      kind: 'claim',
      title: 'Forbid odd poles.',
      ref: 'Prop. 2.8',
      statementNodeId: 'par-pole-parity',
      obstacle: tex`Rational unknowns may have any denominators. The tests need some control of them that can be stated as solvability of equations over $\mathbb Q$ and that no integer violates.`,
      idea: tex`Ask that two related elliptic curves have rational points whose $x$-coordinates lie in a square class set by $b$. If $b$ has an odd pole at a prime $q$, one of the curves has only even valuations of $x$ at $q$, which contradicts that class. For integers $b$, a two-descent finds curves that should have such points. A pointwise $2$-converse theorem and the Cassels–Tate pairing, both cited, are used to show that they do.`,
      outcome: tex`A formula $\Phi(b)$, solvable over $\mathbb Q$ for every integer $b$. If $\Phi(b)$ holds for a rational $b\ne0$, then outside a fixed finite set of primes every pole of $b$ has even order.`,
      remaining: tex`Even poles are still allowed, so $b$ need not be an integer. The $2$-converse theorem comes from a separate preprint. It is not proved here, and a reader has to trust or check it separately.`,
      evidence: [P28, PREPRINTS, node('par-soundness', 'Lemma 3.1'), node('par-simultaneous-matrices', 'Lemma 3.6'), node('par-global-point', 'Lemma 3.4'), passage('The 2-converse input, §3.3', '03-parity.tex#L457-L462')]
    },
    {
      id: 'tests',
      kind: 'construction',
      title: 'Write rational tests.',
      ref: '§2.3–2.4',
      statementNodeId: 'red-standard-model',
      obstacle: tex`A definition of $\mathbb Z$ inside $\mathbb Q$ by solvability of equations would allow a direct translation. The earlier results the paper cites do not supply one, and it does not use one.`,
      idea: tex`Write down axioms for a ring $R$ with a zero of $f$, extra elliptic data and local conditions, all true for $R=\mathbb Z$ when $f$ has an integer zero. Then ask, for longer and longer finite parts of these axioms, whether rational numbers can satisfy them.`,
      outcome: tex`A computable list of finite tests, each settled by finitely many questions about rational zeros. If $f$ has an integer zero, every test succeeds.`,
      remaining: tex`The converse. Success of all tests gives rational numbers, a different set for each test, and no integer zero yet.`,
      evidence: [L27, CONSTRAINTS, passage('Definable sets and models, §1', '01-introduction.tex#L41-L74')],
      detail: {
        moves: [
          {
            id: 'tests-points',
            kind: 'construction',
            title: 'Attach points',
            ref: 'Prop. 2.1',
            statementNodeId: 'ell-rank',
            obstacle: tex`A rational number does not carry an integer that could be compared with it.`,
            idea: tex`Fix an elliptic curve $E$ over $F=\mathbb Q(\sqrt2)$ whose group has rank one, and $m$ with $mE(F)=\mathbb ZP$. Require a point $T_a$ for each $a\in R$ with $T_1=P$, $T_{a+a'}=T_a+T_{a'}$, and $T_a\ne O$ for $a\ne0$.`,
            outcome: tex`In the integer model $T_a=aP$. In general, the multiple of $P$ will serve as an integer index for $a$.`,
            evidence: [P21, POINTS]
          },
          {
            id: 'tests-contact',
            kind: 'construction',
            title: 'Test at contacts',
            ref: '(2.13)–(2.16)',
            obstacle: tex`Addition is respected by the points. Nothing yet ties the index of $a$ to the value of $a$.`,
            context: tex`The representation axiom, one for each ordinary precision $K\ge1$.`,
            idea: tex`Write each $A\in R$ as a sum of three fractions $u_i/v$. The value $v$ and the values of four fixed linear forms at each $(u_i,v)$ make thirteen numbers. Each must be $\pm kr$, with $k$ from a fixed finite set and $r$ generating a maximal ideal. At $r$, two elliptic comparisons are imposed to precision $K$, for all $a\in R$ at once.`,
            outcome: tex`Local conditions linking values and points at every tested $r$.`,
            evidence: [AXIOM]
          },
          {
            id: 'tests-integers',
            kind: 'claim',
            title: 'The integers pass',
            ref: 'Cor. 2.6',
            statementNodeId: 'pri-integer-coverage',
            obstacle: tex`For $R=\mathbb Z$ all thirteen numbers must be prime at the same time, up to sign and factors from one fixed finite set, and the two comparisons must be compatible at each prime.`,
            idea: tex`The Green–Tao–Ziegler theorem gives many simultaneous prime values. Let $d_1,d_2$ be the group orders of the two reduced curves. Congruences rule out small odd common factors, and a sieve bounds the patterns with a large one, so some pattern has neither. When $\gcd(d_1,d_2)$ divides $4$, congruences for the auxiliary integer $h$ can be solved.`,
            outcome: tex`$\mathbb Z$ with $T_a=aP$ satisfies every axiom, for every $K$.`,
            evidence: [C26, node('pri-pattern', 'Lemma 6.1'), node('pri-integer-tests', 'Corollary 6.2')]
          },
          {
            id: 'tests-finite',
            kind: 'construction',
            title: 'Cut into finite pieces',
            ref: '§2.4',
            obstacle: tex`The axioms speak about all elements of $R$. A question about rational zeros has finitely many unknowns.`,
            idea: tex`Add names for a zero of $f$ and functions that produce witnesses. Give each expression built from them its own rational unknown. List the ring laws, the instances of the axioms, and $\Phi$ for the value of each expression.`,
            outcome: tex`Every initial part of the list is a finite system over $\mathbb Q$, and each converts to polynomial equations with integer coefficients.`,
            evidence: [CONSTRAINTS]
          }
        ],
        transitions: [
          {
            id: 'tests-t1',
            from: ['tests-points'],
            to: 'tests-contact',
            kind: 'constructs',
            label: 'points to compare',
            question: 'What do the comparisons say?',
            explanation: tex`Near the identity, a formal logarithm turns points into numbers, so a quotient of logarithms can be compared with $a$. The first condition says the quotient for $T_{ha}$ and $T_h$ agrees with $a$ to precision $K$. The second concerns the conjugate curve and the points for $(h-4)a$. It will show that index ratios are integral, which the first one needs.`,
            evidence: [AXIOM, passage('Two local comparisons, §1', '01-introduction.tex#L190-L190')]
          },
          {
            id: 'tests-t2',
            from: ['tests-points', 'tests-contact'],
            to: 'tests-integers',
            kind: 'applies',
            label: 'integers fit',
            question: 'Why must the integers satisfy all this?',
            explanation: tex`A test that a genuine integer zero could fail would give wrong answers. The two comparisons ask for an $h$ divisible by $d_1$ and congruent to $4$ modulo $d_2r^K$. That is solvable because $\gcd(d_1,d_2)$ divides $4$ and $r$ does not divide $d_1$. The primes in Lemma 6.1 are chosen for exactly these properties. The conditions on the points themselves hold because $P$ has infinite order, so $aP\ne O$ for $a\ne0$.`,
            evidence: [passage('Proof of Corollary 6.2', '06-primes.tex#L75-L101'), node('pri-pattern', 'Lemma 6.1')]
          },
          {
            id: 'tests-t3',
            from: ['tests-contact', 'tests-integers'],
            to: 'tests-finite',
            kind: 'transforms',
            label: 'integer zero passes',
            question: 'Why is a failed test conclusive?',
            explanation: tex`The list contains the conditions on the points and the local conditions at contacts, one instance for each expression. If $f$ has an integer zero, name it inside the integer model. All expressions then take integer values. They satisfy the axioms by Lemma 2.7, and they satisfy $\Phi$ by the first part of Proposition 2.8. So a test that has no rational solution proves that $f$ has no integer zero.`,
            evidence: [passage('Soundness of a failed test, §2.4', '02-reduction.tex#L540-L543'), L27, P28]
          }
        ]
      }
    },
    {
      id: 'embed',
      kind: 'construction',
      title: 'If all pass, build one ring.',
      ref: 'Lemma 2.9',
      statementNodeId: 'red-compactness',
      obstacle: 'Each finite test has its own rational solution. Nothing says that these solutions fit together.',
      idea: tex`Use the compactness theorem of logic. If every finite part of the list can be satisfied over $\mathbb Q$, the whole list can be satisfied at once in a larger field $\,{}^*\mathbb Q$ that obeys the same first-order statements as $\mathbb Q$.`,
      outcome: tex`A ring $R\subset{}^*\mathbb Q$ with a zero $(a_1,\dots,a_n)$ of $f$, and $\Phi$ true on every element. Writing $T_a=\eta(a)P$ gives an index map $\eta:R\to{}^*\mathbb Z$ that is additive and injective, with $\eta(1)=1$.`,
      remaining: tex`$\eta$ need not respect products, so the indices $\eta(a_j)$ need not solve $f$. They may also be nonstandard integers.`,
      evidence: [L29, ETA]
    },
    {
      id: 'congruence',
      kind: 'claim',
      title: 'Tie values to indices.',
      ref: 'Prop. 2.11',
      statementNodeId: 'red-index-congruence',
      obstacle: tex`The tests live at ideals of $R$. The height estimate to come detects primes $q$ of $\,{}^*\mathbb Z$. Since elements of $R$ may have denominators at $q$, the two are not obviously related.`,
      idea: tex`At a detected prime $q$ some tested $r$ has odd valuation. All poles in $R$ have even order there, so $r$ stays visible after the poles are factored out, and it picks out a tested ideal. The two elliptic comparisons then apply at $q$.`,
      outcome: tex`For each representation at precision $K$ and each contact prime $q$ of its slopes, every $a\in R$ is integral at $q$ and $a\equiv\eta(a)$ modulo $q^K$.`,
      remaining: 'These are congruences at certain primes. There must be enough such primes to force equality.',
      evidence: [P211, L210, L23],
      detail: {
        moves: [
          {
            id: 'cong-odd',
            kind: 'claim',
            title: 'Find a tested factor',
            ref: '(2.18)',
            obstacle: tex`The slope $s_i=(u_i:v)$ has a contact prime $q$: one of five fixed linear forms vanishes at $s_i$ to odd order at $q$. The axioms never mention $q$.`,
            context: tex`An ambient prime $q$ counted by the contact radical $M_K(s_i)$, outside a fixed finite set $S_K$.`,
            idea: tex`Outside $S_K$, the smallest valuation among the five form values equals the smaller of the valuations of $u_i$ and $v$. If one contact order is odd, the five valuations do not all have the same parity, so one is odd.`,
            outcome: tex`A listed value $\pm kr$ with $v_q(r)$ odd, since $k$ is a unit at $q$.`,
            evidence: [ODD, S_K]
          },
          {
            id: 'cong-coarsen',
            kind: 'claim',
            title: 'Factor out the poles',
            ref: 'Lemma 2.10',
            statementNodeId: 'red-coarsening',
            obstacle: tex`Membership in a localization of $R$ says nothing about valuations at $q$ when $R$ itself has poles at $q$.`,
            idea: tex`Let $J$ be the convex group generated by the negative valuations at $q$ of elements of $R$. Every valuation of a ring element that lies in $J$ is even: it is a difference of two pole orders. So $v_q(r)$, being odd, is outside $J$ and stays positive after dividing by $J$.`,
            outcome: tex`One of the two tested ideals over $r$ corresponds to a place above $q$. Conditions modulo $r^l$ there become valuation at least $l$ at that place.`,
            evidence: [L210, node('claim-red-coarsening-1', 'Proof of Lemma 2.10, valuations in J'), node('claim-red-coarsening-3', 'Proof of Lemma 2.10, center of the valuation')]
          },
          {
            id: 'cong-compare',
            kind: 'claim',
            title: 'Compare twice',
            ref: 'Lemma 2.3',
            statementNodeId: 'red-local-comparison',
            obstacle: tex`The logarithm quotient recovers $\eta(ha)/\eta(h)$ only if that ratio is integral at $q$, and it is not yet known to equal $\eta(a)$.`,
            idea: tex`On the conjugate curve, the second test gives $\eta((h-4)a)\equiv0$ modulo $q^K$. By additivity $\eta(ha)\equiv4\eta(a)$ and $\eta(h)\equiv4$. So the ratio is integral and congruent to $\eta(a)$. The first test compares the same ratio with $a$.`,
            outcome: tex`$v_q(a-\eta(a))\ge K$ for every $a\in R$.`,
            evidence: [L23, P22]
          }
        ],
        transitions: [
          {
            id: 'cong-t1',
            from: ['cong-odd'],
            to: 'cong-coarsen',
            kind: 'applies',
            label: 'odd against even',
            question: 'Why does parity matter here?',
            explanation: tex`If $a$ and $b$ are in $R$ and both $b$ and $ab$ have poles at $q$, then $\Phi$ makes both pole orders even, so $v_q(a)$ is even. This covers every valuation that lies in $J$. An even valuation of $r$ could be hidden among the poles. An odd one cannot. That is why the height estimate has to detect primes of odd contact.`,
            evidence: [passage('Proof of Lemma 2.10, parity', '02-reduction.tex#L657-L683', 15), P28, reading('The last sentence, on why odd contact is needed')]
          },
          {
            id: 'cong-t2',
            from: ['cong-coarsen'],
            to: 'cong-compare',
            kind: 'transforms',
            label: tex`tests now hold at $q$`,
            question: 'What does the lemma hand to the comparison?',
            explanation: tex`The axioms put two quotients in $r^K$ times a localization. Lemma 2.10 turns both into valuation at least $K$ at one place above $q$, and shows that the points involved really reduce to the identity there. The auxiliary $h$ and $j_0$ are the same for all $a$. That matters because the comparison uses $a$ and $1$ together.`,
            evidence: [passage('Proof of Proposition 2.11', '02-reduction.tex#L735-L750'), L210]
          }
        ]
      }
    },
    {
      id: 'finish',
      kind: 'claim',
      title: 'Force an ordinary integer zero.',
      ref: 'Prop. 2.12',
      statementNodeId: 'red-finite-test-success',
      obstacle: tex`Let $\delta=f(\eta(a_1),\dots,\eta(a_n))$. If $\delta=0$, then $f$ has an integer zero, because $\,{}^*\mathbb Z$ and $\mathbb Z$ satisfy the same first-order statements. If $\delta\ne0$, the indices are unknown and may be nonstandard.`,
      idea: tex`Let $B$ be the largest of $1$ and the $|\eta(a_j)|$. Contact primes divide $\delta$ to high order and $|\delta|$ is at most a power of $B$, so the height estimate bounds every element of $R$ by a constant times $B$. The coordinates of the point $\eta(a_j)P$ are given by elements of $R$, but their height grows like $\eta(a_j)^2$.`,
      outcome: tex`$B^2$ is at most a constant times $B$, so $B$ is bounded by an ordinary number. Then the $\eta(a_j)$ are ordinary integers $n_j$, and injectivity gives $a_j=n_j$. So $f$ has an integer zero.`,
      remaining: 'Turning this equivalence into a statement about algorithms.',
      evidence: [P212, DELTA, DIVIDES, UNIFORM, QUADRATIC, ORDINARY]
    },
    {
      id: 'conclude',
      kind: 'conclusion',
      title: 'Rational solvability is undecidable.',
      statementNodeId: 'thm-main',
      obstacle: tex`There are infinitely many tests. Checking that all of them succeed is not something an algorithm can finish.`,
      idea: tex`Constant polynomials are decided directly. For the others, suppose rational solvability were decidable. Run two searches side by side: one through integer tuples for a zero of $f$, one through the tests for a failure. Exactly one of them must stop.`,
      outcome: tex`That would decide whether $f$ has an integer zero, which the Davis–Putnam–Robinson–Matiyasevich theorem rules out. The paper concludes that no algorithm decides rational solvability.`,
      remaining: tex`The proof does not define $\mathbb Z$ inside $\mathbb Q$ by equations. Corollary 7.1 adds that the problem is exactly as hard as the halting problem. The argument relies on two theorems from separate preprints: the pointwise $2$-converse behind $\Phi$ and the modularity theorem behind the height bound.`,
      evidence: [T11, CLOSING, PREPRINTS, node('thm-degree-normal-form', 'Corollary 7.1'), passage('Sufficient routes to undecidability, §1', '01-introduction.tex#L56-L57')]
    }
  ],

  transitions: [
    {
      id: 't-parity',
      from: ['parity'],
      to: 'tests',
      kind: 'applies',
      label: tex`impose $\Phi$ everywhere`,
      question: 'Why can this condition be part of a rational test?',
      explanation: tex`$\Phi$ is positive existential: it says that some polynomial equations have rational solutions. So it can be added to a finite system without leaving questions about rational zeros. It holds for all integers, so a genuine integer zero still passes. The tests impose it on every named ring element, which is what later makes the poles in $R$ even, outside a fixed finite set of primes.`,
      evidence: [P28, CONSTRAINTS]
    },
    {
      id: 't-embed',
      from: ['tests'],
      to: 'embed',
      kind: 'constructs',
      label: 'every test succeeds',
      question: 'What is assumed from here on?',
      context: tex`From here to the integer zero, assume that every finite test for one nonconstant $f$ succeeds.`,
      explanation: tex`Any finite part of the full list of conditions sits inside some test, so it has a solution in $\mathbb Q$. Compactness then gives one solution of the entire list in an extension $\,{}^*\mathbb Q$. The values of all named expressions form the ring $R$. The extension also carries primes, valuations and heights, so theorems about ordinary rational numbers can be transferred to it.`,
      evidence: [passage('Proof of Lemma 2.9', '02-reduction.tex#L555-L584'), L29]
    },
    {
      id: 't-congruence',
      from: ['parity', 'embed'],
      to: 'congruence',
      kind: 'transforms',
      label: 'read locally',
      question: tex`What does $R$ bring to the local argument?`,
      explanation: tex`Three things cross from $R$. The representation axioms hold in $R$, so each element is a sum of three tested slopes at any precision $K$. The index map $\eta$ is additive, which the local comparison uses in the form $\eta((h-4)a)=\eta(ha)-4\eta(a)$. And $\Phi$ holds on all of $R$. Proposition 2.8 is used a second time here: transferred to $\,{}^*\mathbb Q$, it turns $\Phi$ into the parity of poles. Multiplicativity of $\eta$ is never assumed.`,
      evidence: [L29, ETA, passage('Proof of Lemma 2.10, parity', '02-reduction.tex#L657-L673', 15), passage('Proof of Lemma 2.3', '02-reduction.tex#L178-L218')]
    },
    {
      id: 't-finish',
      from: ['embed', 'congruence', 'height'],
      to: 'finish',
      kind: 'applies',
      label: 'contact radical divides the error',
      question: 'How do local congruences bound global height?',
      explanation: tex`Let $q$ be a contact prime of a slope $s_i$ and $K$ the precision. Each $a_j$ agrees with $\eta(a_j)$ modulo $q^K$, and $f(a_1,\dots,a_n)=0$. So $q^K$ divides $\delta=f(\eta(a_1),\dots,\eta(a_n))$. The same $\delta$ serves the slopes of every element of $R$. The ring $R$ is used directly as well: it supplies the zero $(a_1,\dots,a_n)$, the additive and injective map $\eta$, and an ambient structure in which ordinary theorems still hold.

To use the height estimate, this has to give a bound on the full product $M(s_i)$, for the right set of primes and with constants that are ordinary numbers.`,
      matchHeads: ['Supplied by the tested ring', 'Required by the height estimate'],
      matches: [
        {
          supplied: tex`Slopes $s_i=(u_i:v)$ in $\,{}^*\mathbb Q$, whose contact values $\pm kr$ are all nonzero`,
          required: tex`A rational point $s$ of $\mathbf P^1$ that is not one of the five points`,
          note: 'Theorem 2.4 is about ordinary rational points. It is a first-order statement in the chosen structure, so it transfers.',
          evidence: [passage('Slopes avoid the five points, §2.5', '02-reduction.tex#L616-L621'), T24]
        },
        {
          supplied: tex`Congruences at primes outside a set $S_K$, larger than $S$ but finite and fixed once $K$ is`,
          required: tex`The radical $M_S(s)$ over all primes outside $S$`,
          note: tex`Corollary 2.5: enlarging the exceptional set changes the constant $H$ and keeps the exponent $c$. So $K$ can be chosen after $c$.`,
          evidence: [S_K, C25]
        },
        {
          supplied: tex`$v_q(\delta)\ge K$ for every prime $q$ counted by $M_K(s_i)$, hence $M_K(s_i)^K$ divides $\delta$`,
          required: tex`An upper bound for $M(s_i)^c$`,
          note: tex`Uses $\delta\ne0$, the only case left. Then $M_K(s_i)^c\le|\delta|^{c/K}$.`,
          evidence: [P211, DIVIDES]
        },
        {
          supplied: tex`$|\delta|\le C_fB^D$ with $D=\max(1,\deg f)$, and an ordinary precision $K\ge cD$`,
          required: tex`A bound linear in $B$, with one ordinary constant for all of $R$`,
          note: tex`This gives $|\delta|^{c/K}\le C\,B$. A bound by $B^2$ or more would not contradict the quadratic growth used at the end.`,
          evidence: [DELTA, UNIFORM, reading('The remark on powers of B')]
        }
      ],
      conclusion: tex`So each slope has height at most a constant times $B$, and so does every element of $R$, as a sum of three slopes. That uniform bound is what the quadratic growth of heights on the elliptic curve then contradicts, unless $B$ is an ordinary bounded number.`,
      evidence: [L29, DIVIDES, UNIFORM, passage('Figure 1, §2.7', '02-reduction.tex#L787-L790')]
    },
    {
      id: 't-conclude',
      from: ['tests', 'finish'],
      to: 'conclude',
      kind: 'reduces',
      label: 'both directions',
      question: 'Why are both directions of the equivalence needed?',
      explanation: tex`Section 2.4 shows that a failed test proves there is no integer zero, so the test search never gives a wrong answer. Proposition 2.12 shows that when there is no integer zero, some test does fail, so the search always stops. With only the first, the procedure could run forever. With only the second, a failed test would mean nothing. The assumed algorithm for $\mathbb Q$ is what makes each single test checkable.`,
      evidence: [CLOSING, passage('Soundness of a failed test, §2.4', '02-reduction.tex#L531-L543'), P212]
    }
  ],

  traces: [
    {
      id: 'K',
      name: tex`The precision $K$`,
      about: tex`How a free precision in the axioms becomes one fixed number at the end.`,
      stops: [
        { moveId: 'tests', note: tex`The axioms include a version for every ordinary integer $K\ge1$.`, evidence: [AXIOM] },
        { moveId: 'congruence', note: tex`For a fixed $K$, values and indices agree modulo $q^K$. The excluded primes $S_K$ depend on $K$.`, evidence: [P211, S_K] },
        { moveId: 'height', note: tex`The exponent $c$ does not involve $K$. Only the constant changes when $S$ grows to $S_K$.`, evidence: [T24, C25] },
        { moveId: 'finish', note: tex`Chosen once, with $K\ge cD$, after $f$ and $c$ are known.`, evidence: [passage('Choice of K, proof of Proposition 2.12', '02-reduction.tex#L783-L785', 16)] }
      ]
    }
  ]
}
