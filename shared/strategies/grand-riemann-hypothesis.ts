// The strategy of "The grand Riemann hypothesis and the generalized Ramanujan conjecture" (openai/math, paper VII of
// "The arithmetic tensor curve", December 2026). Model-written and checked against the TeX, mainly the closing proofs
// (paper.tex, L2770–2826 for Theorems 1.1 and 1.3, L3159–3170 for Theorem 1.2, L19449–19478 for Theorem 2.1) and Parts I–II.
// Parts III–IV (§§13–46) were read at their main statements and final proofs only. The argument rests on companion
// preprints, cited as [Curve], [Local], [Harmonic], [Divisor], [Sections], [Specialization] and [H] in the paper; each use is
// named where it occurs, and their proofs were not checked here. Not the argument of ./riemann-hypothesis.
// Prose is editorial; every entry points at what it rests on. Bump `version` when ids change.
import type { Evidence, Strategy } from '../strategy'

const tex = String.raw
const node = (nodeId: string, locator: string): Evidence => ({ basis: 'paper', nodeId, locator })
const passage = (locator: string, page: number, lines: string): Evidence => ({ basis: 'paper', locator, page, sourceRef: `paper.tex#${lines}` })
const reading = (locator: string): Evidence => ({ basis: 'interpretation', locator })

const T11 = node('thm-cusps', 'Theorem 1.1')
const T12 = node('thm-tempered', 'Theorem 1.2')
const T13 = node('thm-forward', 'Theorem 1.3')
const T21 = node('thm-measurements', 'Theorem 2.1')
const T31 = node('thm-recognition', 'Theorem 3.1')
const L32 = node('recognition-frequency', 'Lemma 3.2')
const L33 = node('recognition-separate', 'Lemma 3.3')
const L34 = node('recognition-copies', 'Lemma 3.4')
const L41 = node('analytic-bounds', 'Lemma 4.1')
const L43 = node('analytic-finite', 'Lemma 4.3')
const L44 = node('analytic-block', 'Lemma 4.4')
const L45 = node('analytic-self', 'Lemma 4.5')
const T51 = node('thm-first', 'Theorem 5.1')
const P52 = node('first-remainder', 'Proposition 5.2')
const C53 = node('thm-quarter', 'Corollary 5.3')
const T61 = node('thm-grouped', 'Theorem 6.1')
const L62 = node('divisor-few', 'Lemma 6.2')
const P63 = node('divisor-time', 'Proposition 6.3')
const T71 = node('thm-local-factors', 'Theorem 7.1')
const L72 = node('individual-dense', 'Lemma 7.2')
const P101 = node('tempered-half', 'Proposition 10.1')
const L102 = node('tempered-glob', 'Lemma 10.2')
const T134 = node('thm-pairing', 'Theorem 13.4')
const C135 = node('pairing-petersson', 'Corollary 13.5')
const T142 = node('thm-nonzero', 'Theorem 14.2')
const L143 = node('solution-level', 'Lemma 14.3')
const P221 = node('projection-upgrade', 'Proposition 22.1')
const P251 = node('projection-comparison', 'Proposition 25.1')
const P262 = node('projection-finite', 'Proposition 26.2')
const P271 = node('projection-uniform', 'Proposition 27.1')
const T334 = node('thm-exchange', 'Theorem 33.4')
const P423 = node('motion-separate', 'Proposition 42.3')
const T431 = node('thm-motion', 'Theorem 43.1')
const T441 = node('thm-solution', 'Theorem 44.1')
const P442 = node('solution-reading', 'Proposition 44.2')
const P451 = node('solution-insertions', 'Proposition 45.1')
const P461 = node('solution-smoothing', 'Proposition 46.1')

const DIVISOR = passage('Equation (5.4), §5.1', 21, 'L1799-L1816')
const OMITTED = passage('End of §5.1, on omitted factors', 21, 'L1818-L1826')
const INDEPENDENT = passage('End of §1.6, what the existence proof uses', 6, 'L663-L673')
const EQUATIONS = passage('Equations (2.3)–(2.4), §2.2', 11, 'L869-L882')
const CENTERING = passage('End of §2.2, undoing the centering', 11, 'L907-L918')
const CLOSING_GRH = passage('Proof of Theorems 1.3 and 1.1, §9', 32, 'L2770-L2826')
const CLOSING_GRC = passage('Proof of Theorem 1.2, §10.2', 35, 'L3159-L3170')
const CLOSING_21 = passage('Proof of Theorem 44.1 and the paragraph after it', 212, 'L19449-L19478')
const TWO_STEPS = passage('“Two subtractions”, §14', 52, 'L4731-L4773')
const SELECT = passage('Proof of Theorem 14.2', 119, 'L10748-L10861')
const UNITARY = passage('Proof of Theorem 5.1, unitarity', 22, 'L1892-L1916')
const IRREDUCIBLE = passage('Proof of Theorem 5.1, irreducibility', 22, 'L1918-L1935')
const MOMENT = passage('Equations (6.1)–(6.3), §6.1', 24, 'L2083-L2136')
const ARCH = passage('Opening of §7.3', 28, 'L2452-L2461')
const LEFT_OVER = passage('Opening of §10', 33, 'L2912-L2933')

export const grandRiemannHypothesis: Strategy = {
  manuscriptId: 'The-arithmetic-tensor-curve-December-30-2026/VII',
  version: '1',
  question: tex`How can one geometric object control both the zeros of an automorphic $L$-function and the size of its local data?`,
  target: tex`Let $F$ be a number field, $n\ge1$, and $\pi$ a unitary cuspidal automorphic representation of $\mathrm{GL}_n(\mathbb A_F)$. All zeros of the completed standard $L$-function $\Lambda_\pi$ have real part $1/2$, and $\pi_v$ is tempered at every place $v$ of $F$.`,
  targetRef: 'Theorems 1.1 and 1.2',
  form: 'Construction, then comparison',
  summary: tex`The paper builds from $\pi$ an $n$-dimensional unitary representation $V_\pi$ attached to the arithmetic tensor curve, and proves that both have the same $L$-function. On the curve the zeros are already known, by an earlier paper of the series, to lie on the critical line.`,
  reading: tex`Read downward: the arrows carry what each step hands to the next. The box on importing the curve’s zeros is quoted from other papers in the series and is not proved here. The first two steps take up most of the paper (Parts III and IV). The paper presents them last: its Parts I and II assume the solution of the Hecke equations and deduce both theorems.`,

  moves: [
    {
      id: 'section',
      kind: 'construction',
      title: 'Find one nonzero reading.',
      ref: 'Thm 14.2',
      statementNodeId: 'thm-nonzero',
      obstacle: tex`The representation $\pi$ lives on a space of cusp forms and the curve has its own spaces of sections. Nothing yet links them, and a link that reads zero on every section would carry no information.`,
      idea: tex`Take a nonzero cusp form $g$ in $\pi$ (rank $n\ge2$, after a twist that centers $\pi$). Put $\bar g$ on one copy of a space of lattice modifications and $g$ on a second copy. Their normalized intersection is close to $\|g\|^2$, which is positive. Two subtractions then remove the first copy and leave one section on the second.`,
      outcome: tex`An ordinary section $X$, at one fixed finite level, whose reading against $g$ is nonzero.`,
      remaining: 'This is a single value, at the identity. The Hecke operators ask what happens when the positions move.',
      evidence: [T142, C135, TWO_STEPS, passage('§1.6, item (2)', 6, 'L594-L623')],
      detail: {
        moves: [
          {
            id: 'section-pairing',
            kind: 'claim',
            title: 'Two copies give the norm',
            ref: 'Cor. 13.5',
            statementNodeId: 'pairing-petersson',
            obstacle: 'A positive quantity is needed on the curve’s side, to guarantee that something there is not zero.',
            idea: tex`Theorem 13.4 computes the intersection of the two weighted copies as an integral of $f$ against an average of $g$ over small offsets. For $f=\bar g$ and small enough offsets, its real part is at least half of $\|g\|^2$, up to a known normalizing factor.`,
            outcome: tex`One real step function $f$, replacing $\bar g$, for which the pairing $b(f,g)$ is still nonzero at every split measuring prime.`,
            evidence: [C135, T134]
          },
          {
            id: 'section-ordinary',
            kind: 'claim',
            title: 'Return to ordinary arrows',
            ref: 'Prop. 25.1',
            statementNodeId: 'projection-comparison',
            obstacle: 'Observing the first copy produces new coefficient arrows that exist only at the chosen measuring prime.',
            idea: 'Replace the projected diagram by an ordinary one with the same matrix ranks (Proposition 22.1), then compare the averages read on the second copy.',
            outcome: 'The two averages agree, at each measuring prime.',
            evidence: [P251, P221]
          },
          {
            id: 'section-price',
            kind: 'claim',
            title: 'Vary the price',
            ref: 'Prop. 27.1',
            statementNodeId: 'projection-uniform',
            obstacle: tex`The pairing involves both copies at once. A reading on the second copy alone is needed.`,
            idea: tex`The complex “price” sets the charge and the phase cuts used on sections. Observe the first copy at its ordinary price, and again at a price perturbed by $u$ in the direction of $f$. The two observations give averages $M_0$ and $M_u$ on the second copy.`,
            outcome: tex`$(M_u-M_0)/u$ tends to $b(f,g)\ne0$, for lists of conditions chosen before the measuring prime varies.`,
            evidence: [P271, passage('The role of the price, §1.7', 7, 'L688-L703')]
          },
          {
            id: 'section-select',
            kind: 'construction',
            title: 'Select one cut',
            ref: 'Proof of 14.2',
            obstacle: 'An average over many observations is still not a single section.',
            idea: tex`One of the two averages has a nonzero limit $M$. Write it, with error below $|M|/2$, as a difference between two ordinary matrices, without and with the observed column. At least one of them has a nonzero average, so some phase cut of its cone has a nonzero reading.`,
            outcome: tex`The section $X$, with its level fixed before the limit over measuring primes.`,
            evidence: [SELECT, P262]
          }
        ],
        transitions: [
          {
            id: 'section-t1',
            from: ['section-pairing', 'section-ordinary'],
            to: 'section-price',
            kind: 'transforms',
            label: 'differentiate',
            question: 'How does a pairing of two copies become a reading on one?',
            explanation: tex`The weight $f$ on the first copy is used as a direction in which to change the price there. The change in what the second copy sees, divided by $u$, recovers the pairing. Proposition 25.1 is what allows the observed coefficients to be ordinary ones, so that the averages live on the second copy’s ordinary sections.`,
            evidence: [passage('Proof of Proposition 27.1', 118, 'L10658-L10744'), TWO_STEPS]
          },
          {
            id: 'section-t2',
            from: ['section-price'],
            to: 'section-select',
            kind: 'constructs',
            label: 'one average is nonzero',
            question: 'Why does a nonzero derivative give a nonzero section?',
            explanation: tex`If $M_u-M_0$ has a nonzero limit, $M_0$ or $M_u$ does too. That choice is then frozen, along with the finite list of conditions. Only afterwards are the remaining point conditions replaced by ordinary relations, with an error small against the fixed number $M$. Theorem B.1.1, Corollary B.75.2 and Lemma B.75.3 of the companion paper [Specialization] are used to return both matrices together.`,
            evidence: [SELECT, passage('§1.6, item (2)', 6, 'L594-L623')]
          }
        ]
      }
    },
    {
      id: 'solve',
      kind: 'construction',
      title: 'Solve the Hecke equations.',
      ref: 'Thm 2.1',
      statementNodeId: 'thm-measurements',
      obstacle: tex`The data of $\pi$ at a good prime is a matrix class $A_v$. The curve has, at the same prime, a motion $z_v$. What is needed is a function on the curve’s motions on which moving by $z_v$ has the effect of $A_v$.`,
      idea: tex`An alternating volume tensor in $n$ slots has the needed property: acting by a matrix $B$ in one slot at a time and adding multiplies it by $\operatorname{tr}B$. So move the $n$ standard positions of the section $X$ independently, read the result, and average the readings into a continuous function.`,
      outcome: tex`A nonzero continuous $m(g_1,\dots,g_n)$. Moving one argument at a time by $z_v$ and adding gives $\operatorname{tr}A_v\cdot m$ at almost all degree-one places, and at one place the full polynomial $\det(1+tA_v)$ is recovered.`,
      remaining: tex`The equations give traces at some places only. No representation has been found yet.`,
      evidence: [T21, T441, passage('§1.5, the determinant identity', 4, 'L445-L460')],
      detail: {
        moves: [
          {
            id: 'solve-motion',
            kind: 'claim',
            title: 'Free the positions',
            ref: 'Thm 43.1',
            statementNodeId: 'thm-motion',
            obstacle: 'Readings are made at a prime, and moving the positions can change their order within a period. The readings at different primes might then disagree.',
            idea: 'Crossing positions permutes the tensor factors in a controlled way (Theorem 33.4). Positions are separated one at a time, and each time the agreement between primes is carried over to the new independent position (Proposition 42.3).',
            outcome: tex`One reading $m_X(g)$ of the moved section, the same at every allowed degree-one place, and bounded on bounded ranges of time.`,
            evidence: [T431, T334, P423]
          },
          {
            id: 'solve-reading',
            kind: 'construction',
            title: 'Keep a whole neighborhood',
            ref: 'Prop. 44.2',
            statementNodeId: 'solution-reading',
            obstacle: 'A value that is nonzero at the identity alone could vanish under every averaging.',
            idea: 'Approximate the section found before by a family at a later speed. Compare the family with the old section at the identity, and then with its own small motions. Pick one member.',
            outcome: tex`One section $X$ for which, after a constant rotation, the real part of $m_X$ stays above some $\delta>0$ near the identity.`,
            evidence: [P442, passage('Proof of Proposition 44.2', 204, 'L18731-L18873')]
          },
          {
            id: 'solve-insert',
            kind: 'claim',
            title: 'Insert one turn per slot',
            ref: 'Prop. 45.1',
            statementNodeId: 'solution-insertions',
            obstacle: 'To add readings for different slots, they must all come from the same section at the same clocks and references.',
            idea: tex`When slot $i$ is moved by $z_v$, shorten its specialization by one period, so that $(g_iz_v)z_v^{k-1}=g_iz_v^{k}$ and the starting data do not change. Returning to the common endpoint inserts the local operator in slot $i$ of the volume tensor.`,
            outcome: tex`$\sum_i m_X(\dots,g_iz_v,\dots)=\operatorname{tr}A_v\cdot m_X$ at every degree-one place outside a finite set of primes, and all coefficients of $\det(1+tA_v)$ when the prime splits completely in the marking field.`,
            evidence: [P451, passage('Equation (45.2)', 206, 'L18938-L18948'), passage('“Contraction on the volume tensor”', 208, 'L19093-L19121')]
          },
          {
            id: 'solve-smooth',
            kind: 'construction',
            title: 'Average to continuity',
            ref: 'Prop. 46.1',
            statementNodeId: 'solution-smoothing',
            obstacle: tex`$m_X$ is defined only for times in $\log\mathbb Q_{>0}$, and is not known to be measurable.`,
            idea: tex`In the semisimple directions, two commuting conjugates of one motion have a ratio whose translation operator has at most $n^2$ eigenvalues, all of modulus one. This forces continuity. In the remaining abelian directions, average on the left with an invariant integral, which does not disturb equations acting on the right.`,
            outcome: tex`A continuous solution of the same equations, nonzero at the identity.`,
            evidence: [P461, passage('Proof of Proposition 46.1', 210, 'L19297-L19445')]
          }
        ],
        transitions: [
          {
            id: 'solve-t1',
            from: ['solve-motion'],
            to: 'solve-reading',
            kind: 'applies',
            label: 'compare motions',
            question: 'What does a common reading allow?',
            explanation: tex`Theorem 43.1 applies to the old section and to every approximating one, with one bound on each time box. That makes $m_X$ a well-defined function of the motion, so values at the identity and near it can be compared for the same section.`,
            evidence: [T431, passage('Proof of Proposition 44.2', 204, 'L18731-L18873')]
          },
          {
            id: 'solve-t2',
            from: ['solve-reading'],
            to: 'solve-insert',
            kind: 'applies',
            label: 'same section throughout',
            question: 'Why fix the section before testing primes?',
            explanation: tex`The equations at all the primes must hold for one function. Since $X$ and its level are chosen first, the excluded primes form one finite set. The auxiliary primes and lags used in the proof may depend on the motion, but they only compare readings that are already defined.`,
            evidence: [P451, passage('“Places and choices”, proof of Proposition 45.1', 208, 'L19138-L19156')]
          },
          {
            id: 'solve-t3',
            from: ['solve-reading', 'solve-insert'],
            to: 'solve-smooth',
            kind: 'applies',
            label: 'equations and a lower bound',
            question: 'Why are both inputs needed?',
            explanation: tex`The full polynomial on the whole orbit at one split place limits the eigenvalues, and so gives continuity. The lower bound near the identity keeps the average from being zero. Lemma 14.3 supplies the required structure of the compact group at the fixed level.`,
            evidence: [CLOSING_21, P461, L143]
          }
        ]
      }
    },
    {
      id: 'curve',
      kind: 'claim',
      title: 'Import the curve’s zeros.',
      ref: 'Eq. (5.4)',
      context: tex`For a unitary coefficient $X$ (a finite-dimensional unitary representation of the curve’s group $Z_F=\mathbb R\times K_F$), the order of its completed $L$-function $\Lambda(X,s)$ at $s$ is $\dim H^1_F(X^\vee)_s-\dim H^0_F(X^\vee)_s-\dim H^2_F(X^\vee)_s$, and $H^1_F$ occurs only on $\operatorname{Re}s=1/2$.`,
      obstacle: tex`Comparing $\Lambda_\pi$ with another function helps only if the zeros of that function are already understood.`,
      idea: tex`Quote it. This is Theorem 1.1 of the companion preprint [Divisor], and the harmonic one-forms it counts come from Theorem 22.3 of [Harmonic]. Neither is proved in this paper.`,
      outcome: tex`Zeros of $\Lambda(X,s)$ lie on the critical line. Poles come only from summands of $X$ that are trivial on $K_F$.`,
      remaining: tex`It applies to unitary coefficients on the curve. It says nothing about $\pi$ until $\pi$ is matched with one.`,
      evidence: [DIVISOR, passage('§1.2, results used', 2, 'L270-L280')]
    },
    {
      id: 'recognize',
      kind: 'construction',
      title: tex`Recognize a unitary $V_\pi$.`,
      ref: 'Thms 3.1, 5.1',
      statementNodeId: 'thm-first',
      obstacle: tex`The function $m$ could mix many representations of the curve’s group, with growing or decaying exponents in time.`,
      idea: tex`Expand $m$ into frequencies. Prime motions are numerous enough to test every matrix entry, so a type of dimension $d$ must occupy a multiple of $d$ slots. That assembles a representation $V$ of dimension exactly $n$. The pole at $s=1$ of the Rankin–Selberg product $\pi\times\pi^\vee$ then shows that $V$ is unitary and irreducible.`,
      outcome: tex`A unique irreducible unitary $V_\pi$ of dimension $n$ with $\operatorname{tr}V_\pi(z_v)=\operatorname{tr}A_v$ at almost all degree-one places.`,
      remaining: tex`Only first traces at those places are known to match. Higher powers, other places and the $L$-functions are still open.`,
      evidence: [T31, T51],
      detail: {
        moves: [
          {
            id: 'recognize-frequency',
            kind: 'claim',
            title: 'Isolate one frequency',
            ref: 'Lemma 3.2',
            statementNodeId: 'recognition-frequency',
            obstacle: 'A continuous function of several motions has no representation attached to it in advance.',
            idea: tex`The full Hecke polynomial at one place gives a recurrence in each argument of $m$. After a Peter–Weyl expansion in the compact variables, each column is determined by terms $e^{b\cdot x}p(x)$ with $p$ a polynomial.`,
            outcome: tex`A nonzero vector $c$ in a tensor product of $n$ irreducible representations, still satisfying the Hecke equations.`,
            evidence: [L32, passage('Equation (3.3), §3.1', 13, 'L1060-L1074')]
          },
          {
            id: 'recognize-separate',
            kind: 'claim',
            title: 'Test matrix entries',
            ref: 'Lemma 3.3',
            statementNodeId: 'recognition-separate',
            obstacle: 'Traces at primes only see conjugacy classes. Off-diagonal entries could be missed.',
            idea: tex`Use every conjugate of each prime motion. An explicit formula from [Divisor] shows that these motions are equidistributed in the compact group as $\log q_v$ grows.`,
            outcome: 'Linear combinations of prime motions give any chosen matrix in one type and zero in the others.',
            evidence: [L33]
          },
          {
            id: 'recognize-copies',
            kind: 'construction',
            title: 'Count the copies',
            ref: 'Lemma 3.4',
            statementNodeId: 'recognition-copies',
            obstacle: tex`The $n$ slots might hold too few copies of a type to form a representation of dimension $n$.`,
            idea: tex`Insert a diagonal matrix unit in all slots of type $\tau$ and add. The result multiplies $c$ by a whole number $r_\tau$, and taking $B=1$ shows $r_\tau=n_\tau/\dim\tau$, where $n_\tau$ is the number of slots of that type.`,
            outcome: tex`$V=\bigoplus_\tau\tau^{\oplus r_\tau}$, of dimension $n$ with the tested traces.`,
            evidence: [L34, passage('Proof of Theorem 3.1', 15, 'L1239-L1259')]
          },
          {
            id: 'recognize-unitary',
            kind: 'claim',
            title: 'Use the pole at one',
            ref: 'Thm 5.1',
            statementNodeId: 'thm-first',
            obstacle: tex`$V$ could contain factors $e^{ax}$ with $a\ne0$, and could split into pieces.`,
            idea: tex`The coefficients of $\log L(s,\pi\times\pi^\vee)$ are nonnegative, and the product has only a simple pole at $1$. A positive largest exponent $a$ would contradict the resulting convergence. The determinant condition makes the exponents balance, so all are zero. Comparing growth at $s=1$ then gives $\dim\operatorname{End}(V)=1$.`,
            outcome: tex`$V$ is unitary, irreducible and unique. Write $V_\pi$ for it.`,
            evidence: [T51, UNITARY, IRREDUCIBLE, L45]
          }
        ],
        transitions: [
          {
            id: 'recognize-t1',
            from: ['recognize-frequency', 'recognize-separate'],
            to: 'recognize-copies',
            kind: 'applies',
            label: 'isolate one type',
            question: 'How does a sum over slots count copies?',
            explanation: tex`At each tested motion the sum over slots preserves the line through $c$. Lemma 3.3 extends this from prime motions to arbitrary matrices, one type at a time. The action on a line must kill commutators, so it is a multiple of the trace, and a diagonal matrix unit shows that the multiple is an integer.`,
            evidence: [passage('Proof of Lemma 3.4', 15, 'L1222-L1237'), L33]
          },
          {
            id: 'recognize-t2',
            from: ['recognize-copies'],
            to: 'recognize-unitary',
            kind: 'bounds',
            label: 'compare at the pole',
            question: 'Why do first traces suffice here?',
            explanation: tex`Near $s=1$ only first powers at degree-one places matter: all other terms on the curve’s side have a bounded sum. There the traces of $V$ and $\pi$ agree, and equation (5.5) computes the sum of their squares from the pole orders on the curve. The sum for $V$ grows like $e\log\frac{1}{\sigma-1}$ with $e=\dim\operatorname{End}(V)$, and the simple pole allows $e\le1$.`,
            evidence: [passage('Equation (5.5), §5.2', 21, 'L1846-L1873'), IRREDUCIBLE]
          }
        ]
      }
    },
    {
      id: 'remainder',
      kind: 'claim',
      title: 'Bound what was not measured.',
      ref: 'Cor. 5.3',
      statementNodeId: 'thm-quarter',
      obstacle: tex`Traces of higher powers of $A_v$, and all data at places of higher degree, have not been compared. A bad local component of $\pi$ could hide there.`,
      idea: tex`Divide the self-pair of $\pi$ by that of $V_\pi$. The matched first powers cancel. After multiplying by the unmeasured terms of $V_\pi$, what is left has nonnegative coefficients, so Landau’s theorem extends its convergence to $\operatorname{Re}s>1/2$. A local block with real shift of size $a>1/4$ would put a pole at $2a>1/2$, and nothing could cancel it.`,
      outcome: tex`Every real shift $b$ of every local block of $\pi$ satisfies $|b|\le1/4$. The product for $\pi\times\pi^\vee$ over the places outside a finite set has no zero in $\operatorname{Re}s>1/2$.`,
      remaining: tex`Temperedness means $b=0$. The bound $1/4$ is a step toward it.`,
      evidence: [P52, C53, L44]
    },
    {
      id: 'compare',
      kind: 'claim',
      title: tex`Match the $L$-functions.`,
      ref: 'Thms 6.1, 7.1',
      statementNodeId: 'thm-grouped',
      obstacle: tex`Almost everywhere agreement of first traces does not give equality of completed functions. Zero multiplicities, gamma factors and the omitted primes could all differ.`,
      idea: tex`The bounds on unmeasured terms leave discrepancies only on the critical line, and make the sum of their squares finite. They are integers, so finitely many are nonzero. An explicit formula for the quotient then forces them all to vanish. Twisting by Hecke characters separates the places over one prime.`,
      outcome: tex`$\Lambda_\pi(s)=\Lambda(V_\pi,s)$. Place by place, Euler factors and conductor exponents agree, and so do the parameters at infinity. In particular $\pi$ is tempered at the infinite places.`,
      remaining: tex`At a ramified finite place the standard Euler factor can be $1$ and show nothing about the local shift.`,
      evidence: [T61, T71],
      detail: {
        moves: [
          {
            id: 'compare-moment',
            kind: 'claim',
            title: 'Confine the discrepancy',
            ref: 'Eqs (6.1)–(6.3)',
            obstacle: tex`The quotient of the two $L$-functions could have zeros or poles anywhere.`,
            context: tex`$b_t$ is the order of $\Lambda_\pi$ minus the order of $\Lambda(V_\pi,\cdot)$ at $1/2+it$.`,
            idea: tex`The positive remainder bounds the second moment of the differences in traces. By Cauchy–Schwarz the logarithm of the quotient converges for $\operatorname{Re}s>1/2$, and the functional equation reflects this to the left.`,
            outcome: tex`The two functions can differ only in their multiplicities $b_t$ at points $1/2+it$. In rank $n\ge2$ this already puts the zeros of $\Lambda_\pi$ on the line.`,
            evidence: [MOMENT, passage('Opening of §6', 23, 'L2039-L2049')]
          },
          {
            id: 'compare-finite',
            kind: 'claim',
            title: 'Only finitely many',
            ref: 'Lemma 6.2',
            statementNodeId: 'divisor-few',
            obstacle: 'Infinitely many small discrepancies could still add up.',
            idea: tex`Test the residues at any finite set of heights with a trigonometric polynomial. The second moment gives a bound that does not depend on the set.`,
            outcome: tex`$\sum_t|b_t|^2<\infty$. As the $b_t$ are integers, only finitely many are nonzero.`,
            evidence: [L62]
          },
          {
            id: 'compare-time',
            kind: 'claim',
            title: 'Let time go to infinity',
            ref: 'Prop. 6.3',
            statementNodeId: 'divisor-time',
            obstacle: 'A finite set of discrepancies may still be nonempty.',
            idea: tex`In the explicit formula for the quotient, separate point masses at multiples of $\log q_v$ from continuous terms. After division by $e^{x/2}$, the zeros give a trigonometric polynomial and the gamma terms decay, because shifts are at least $-1/4$.`,
            outcome: tex`All $b_t=0$, the gamma shifts agree, and over each rational prime the products of Euler factors agree.`,
            evidence: [P63, passage('End of §6.3', 26, 'L2294-L2316')]
          },
          {
            id: 'compare-twist',
            kind: 'claim',
            title: 'Separate the places',
            ref: 'Thm 7.1',
            statementNodeId: 'thm-local-factors',
            obstacle: tex`Several places can lie over one prime $p$, and a completed gamma factor does not say which infinite place each shift came from.`,
            idea: tex`Apply the comparison to all twists by unitary Hecke characters, whose local values can be prescribed independently on a dense set (Lemma 7.2).`,
            outcome: tex`Agreement at each finite place, and equality of parameters at each infinite place.`,
            evidence: [T71, L72]
          }
        ],
        transitions: [
          {
            id: 'compare-t1',
            from: ['compare-moment'],
            to: 'compare-finite',
            kind: 'bounds',
            label: 'bounded second moment',
            question: 'Why does a second moment control the zeros?',
            explanation: tex`The integer $b_t$ is the residue at $1/2+it$ of the logarithmic derivative of the quotient. Cauchy–Schwarz splits a combination of these residues into the second moment, which is bounded, and a sum over primes involving only the test polynomial, which is computed from the pole of the Riemann zeta function.`,
            evidence: [passage('Proof of Lemma 6.2', 25, 'L2152-L2206')]
          },
          {
            id: 'compare-t2',
            from: ['compare-finite'],
            to: 'compare-time',
            kind: 'applies',
            label: 'a finite sum remains',
            question: 'Why is finiteness needed first?',
            explanation: tex`With finitely many terms, the zero side is a genuine trigonometric polynomial in time. Its mean square tends to $\sum_t|b_t|^2$, while the other side tends to zero. So the sum is zero.`,
            evidence: [passage('Proof of Proposition 6.3', 26, 'L2240-L2292')]
          },
          {
            id: 'compare-t3',
            from: ['compare-time'],
            to: 'compare-twist',
            kind: 'applies',
            label: 'twist by characters',
            question: 'How do twists tell places apart?',
            explanation: tex`Theorem 6.1 holds for $\pi\otimes(\eta\circ\det)$ and $V_\pi\otimes V_\eta$ for every unitary Hecke character $\eta$. Varying $\eta$ turns one identity over $p$ into a relation between distinct characters of a torus, whose coefficients must all vanish. One highly ramified twist separates the conductors. At infinity the bound $|b|\le1/4$ and half-integral shifts force $b=0$, and one more twist sorts the parameters by place.`,
            evidence: [passage('§7.1', 27, 'L2381-L2409'), ARCH]
          }
        ]
      }
    },
    {
      id: 'zeros',
      kind: 'claim',
      title: 'Read off the zeros.',
      ref: 'Thm 1.1',
      statementNodeId: 'thm-cusps',
      obstacle: tex`The Hecke equations were solved for centered $\pi$ of rank at least $2$. The theorem covers every $\pi$.`,
      idea: tex`Undo the centering by a norm twist. In rank one use the line on the curve attached to the Hecke character directly. Then apply the imported order formula to $V_\pi$.`,
      outcome: tex`All zeros of $\Lambda_\pi$ have real part $1/2$, and the order at $1/2+it$ is $\dim H^1_F(V_\pi^\vee)_{1/2+it}$.`,
      remaining: 'Temperedness at the ramified finite places.',
      evidence: [T11, CLOSING_GRH]
    },
    {
      id: 'tempered',
      kind: 'exclusion',
      title: 'Exclude the last local shifts.',
      ref: 'Prop. 10.1',
      statementNodeId: 'tempered-half',
      obstacle: tex`At a ramified finite place a block with shift $a\ne0$ can be invisible in the standard $L$-function, even after every character twist. In the self-pair a shift of exactly $1/4$ could be masked by a central zero.`,
      idea: tex`Pair $\pi$ with a cuspidal representation $\sigma$ of rank at most $n/2$, chosen to match the suspected block at $v$. The pole created by the block moves to a point where the curve allows neither a zero nor a pole. The completed product $\pi\times\sigma$ would then have a pole, although it is entire.`,
      outcome: tex`No block has a nonzero shift, so $\pi_v$ is tempered at every finite place.`,
      remaining: 'Only the infinite places and rank one, which are settled separately.',
      evidence: [P101, L102, CLOSING_GRC],
      detail: {
        moves: [
          {
            id: 'tempered-block',
            kind: 'assumption',
            title: 'Suppose a shifted block',
            ref: 'Lemma 4.1',
            context: tex`A temporary assumption: at a finite place $v$, $\pi_v$ is not tempered.`,
            obstacle: 'The failure has to be turned into something a pairing can detect.',
            idea: tex`Shifts of a unitary representation come in opposite pairs. So $\pi_v$ contains blocks $\mathrm{St}_m(\rho)|\det|_v^{\pm a}$ with $a>0$ and $\rho$ supercuspidal of rank $d$.`,
            outcome: tex`$2md\le n$, so $d\le n/2$. By Corollary 5.3, also $a\le1/4$.`,
            evidence: [L41, passage('Proof of Proposition 10.1', 34, 'L2983-L3028')]
          },
          {
            id: 'tempered-test',
            kind: 'construction',
            title: 'Build a matching test',
            ref: 'Lemma 10.2',
            statementNodeId: 'tempered-glob',
            obstacle: tex`The dual $\rho^\vee$ is a local object. The pairing needs a global cuspidal representation.`,
            idea: tex`Sum a matrix coefficient of $\rho^\vee$ over rational points, with small support at an infinite place so that the sum is nonzero. This is a Poincaré series, and the local coefficient makes it cuspidal.`,
            outcome: tex`A unitary cuspidal $\sigma$ of rank $d$ with $\sigma_v\simeq\rho^\vee$, spherical at all other finite places.`,
            evidence: [L102]
          },
          {
            id: 'tempered-pole',
            kind: 'exclusion',
            title: 'Force a forbidden pole',
            ref: 'Eq. (10.1)',
            obstacle: 'A zero of the product over the other places could cancel the pole at v.',
            idea: tex`The pole lies at $s_0=a-(m-1)/2$. Since $0<a\le1/4$, it is off the lines $\operatorname{Re}s\in\frac12\mathbb Z$. On the curve, zeros and poles of the partial product in question lie only on such lines, so the product is finite and nonzero at $s_0$.`,
            outcome: tex`The completed $\pi\times\sigma$ would have a pole at $s_0$. As $d<n$, Lemma 4.5 says it has none.`,
            evidence: [passage('Proof of Proposition 10.1', 34, 'L2983-L3028'), L43, L45]
          }
        ],
        transitions: [
          {
            id: 'tempered-t1',
            from: ['tempered-block'],
            to: 'tempered-test',
            kind: 'constructs',
            label: tex`globalize $\rho^\vee$`,
            question: 'Why test with this particular representation?',
            explanation: tex`Pairing the block with $\rho^\vee$ gives a local factor containing the trivial character, hence a pole. A test that does not match $\rho$ up to an unramified twist gives the factor $1$. That is why character twists miss blocks whose $\rho$ has rank greater than one.`,
            evidence: [L43, LEFT_OVER, passage('Equation (10.1) and the example after it', 33, 'L2935-L2951')]
          },
          {
            id: 'tempered-t2',
            from: ['tempered-block', 'tempered-test'],
            to: 'tempered-pole',
            kind: 'excludes',
            label: 'pair them',
            question: 'What prevents a cancellation?',
            explanation: tex`Theorem 1.3 in rank $d$ gives $\sigma$ its own coefficient $W$ on the same curve. Away from finitely many places the product for $\pi\times\sigma$ equals the one for $V_\pi\otimes W$, whose completed zeros are on the critical line. Dividing out the omitted factors adds zeros only at real parts $0,-1/2,-1,\dots$, which also miss $s_0$.`,
            evidence: [passage('Proof of Proposition 10.1', 34, 'L2983-L3028'), OMITTED, T13]
          }
        ]
      }
    },
    {
      id: 'conclude',
      kind: 'conclusion',
      title: 'Both conjectures hold.',
      ref: 'Thms 1.1, 1.2',
      statementNodeId: 'thm-cusps',
      obstacle: tex`Both statements must hold for every $F$, $n$ and $\pi$, with one choice of curve.`,
      idea: tex`The curve is fixed before $\pi$, and the function found for each $\pi$ lives on it. So the smaller-rank tests used for temperedness have coefficients on the same curve as $V_\pi$. Rank one is immediate for temperedness.`,
      outcome: tex`Zeros on the critical line for every $\Lambda_\pi$, and $\pi_v$ tempered at every place. Over $\mathbb Q$ in rank two this gives Selberg’s eigenvalue conjecture for congruence subgroups.`,
      remaining: tex`The proof depends on the other papers of the series, which are quoted and not reproved. Two questions are left to the next paper: whether every irreducible unitary coefficient comes from some $\pi$, and the full local parameter at ramified places.`,
      evidence: [T11, T12, CLOSING_GRH, CLOSING_GRC, node('tempered-selberg', 'Corollary 10.3'), passage('End of §1.2, open problems', 2, 'L286-L291')]
    }
  ],

  transitions: [
    {
      id: 't-solve',
      from: ['section'],
      to: 'solve',
      kind: 'constructs',
      label: 'move the same section',
      question: 'Why must it be one section?',
      explanation: tex`The Hecke equations compare values of a single function at different motions. If a new section were chosen for each motion or prime, there would be no function to test. Part IV therefore starts from the section of Theorem 14.2, uses its nonzero reading to choose one section $X$ at the same level, and tests every prime on that $X$.

The construction uses the companion papers [Sections] and [Specialization] for the section spaces and their maps, and tensor estimates from the earlier paper cited as [H]. The paper states that it assumes neither a critical-line theorem in higher rank nor a converse attaching a cuspidal representation to a coefficient.`,
      evidence: [INDEPENDENT, P442, passage('§1.6, item (3)', 6, 'L625-L642')]
    },
    {
      id: 't-recognize',
      from: ['solve', 'curve'],
      to: 'recognize',
      kind: 'applies',
      label: 'supplies the hypotheses',
      question: 'Why is the function enough to produce a representation?',
      explanation: tex`Theorem 3.1 takes any nonzero continuous solution of the two Hecke equations and returns a representation. Theorem 5.1 then needs only its first traces and one determinant. Theorem 2.1 is the only existence result for $m$ used in this half of the paper.

The imported results enter twice: the explicit formula of [Divisor] distributes the prime motions in Lemma 3.3, and the pole orders in (5.4) give the orthogonality relation (5.5).`,
      matchHeads: ['Supplied', 'Required by 3.1 and 5.1'],
      matches: [
        {
          supplied: tex`A nonzero continuous $m$ on $Z_F^n$, by Theorem 2.1`,
          required: tex`A nonzero continuous function on $Z_F^n$`,
          evidence: [T21, T31]
        },
        {
          supplied: tex`The trace equation (2.3) at all conjugate placements of almost all degree-one places`,
          required: 'The same equation, at the same placements',
          note: 'All conjugates are needed. They are what lets Lemma 3.3 reach individual matrix entries.',
          evidence: [T21, T31, L33]
        },
        {
          supplied: tex`The full polynomial equation (2.4) at one placement of one spherical place`,
          required: 'The same, at one placement of one spherical place',
          note: tex`It gives the recurrence in each argument, and later the determinant.`,
          evidence: [T21, T31, EQUATIONS]
        },
        {
          supplied: tex`A solution for the centered representation $\pi_0$`,
          required: tex`A solution for $\pi=\pi_0\otimes|\det|^{ib}$`,
          note: tex`Multiply $m$ by $e^{-ib\sum_i x_i}$, where $x_i$ is the time of the $i$-th argument.`,
          evidence: [CENTERING, CLOSING_GRH]
        },
        {
          supplied: tex`First traces of $V$, and $|\det V(z_*)|=1$, by Theorem 3.1`,
          required: tex`Matching first traces, and $|\det V(z)|=1$ at one positive time, in Theorem 5.1`,
          note: tex`The determinant is the value of a unitary central character.`,
          evidence: [T31, T51]
        }
      ],
      conclusion: tex`The comparison of $L$-functions uses only $V_\pi$ and its first traces. Section 8 returns to $m$ to identify the determinant of $V_\pi$ with the central character of $\pi$.`,
      evidence: [T31, T51, passage('After Theorem 2.1, on its role', 11, 'L896-L906')]
    },
    {
      id: 't-remainder',
      from: ['recognize'],
      to: 'remainder',
      kind: 'bounds',
      label: 'divide the self-pairs',
      question: tex`How can $V_\pi$ constrain places that were never measured?`,
      explanation: tex`Now that $V_\pi$ is unitary, the imported order formula applies to $V_\pi\otimes V_\pi^\vee$: its $L$-function has no zero in $\operatorname{Re}s>1/2$ and, by irreducibility, a simple pole at $1$. The self-pair of $\pi$ has the same simple pole by classical Rankin–Selberg theory (Lemma 4.5). So the quotient is holomorphic there, and positivity turns that into convergence.

The argument works even at a place left out of every trace test, because its factor is restored only at the end.`,
      evidence: [P52, L45, passage('Proofs of Proposition 5.2 and Corollary 5.3', 23, 'L1988-L2030')]
    },
    {
      id: 't-compare',
      from: ['recognize', 'remainder'],
      to: 'compare',
      kind: 'applies',
      label: 'bounded differences',
      question: 'Why are both the traces and the bounds needed?',
      explanation: tex`Matching first traces means that the quotient $L_\pi/L(V_\pi)$ involves only prime powers of exponent at least two. The remainder estimate makes the sum of those terms converge for $\operatorname{Re}s>1/2$. The bound $|b|\le1/4$ keeps the omitted local factors and the gamma terms from interfering near the critical line.`,
      evidence: [MOMENT, C53, P63]
    },
    {
      id: 't-zeros',
      from: ['curve', 'compare'],
      to: 'zeros',
      kind: 'applies',
      label: tex`$\Lambda_\pi=\Lambda(V_\pi)$`,
      question: 'Why do the zeros land on the critical line?',
      explanation: tex`The two completed functions are equal, including gamma factors and conductor. The order formula for the curve therefore is an order formula for $\Lambda_\pi$. The critical line enters here, through the imported theorem, where it holds for every unitary coefficient.`,
      matchHeads: ['Supplied', 'Used in the order formula'],
      matches: [
        {
          supplied: tex`$V_\pi$ is unitary, by Theorem 5.1`,
          required: 'A unitary coefficient on the curve',
          evidence: [T51, DIVISOR]
        },
        {
          supplied: tex`$\Lambda_\pi(s)=\Lambda(V_\pi,s)$, equation (9.2)`,
          required: tex`The completed function $\Lambda(X,s)$ for $X=V_\pi$`,
          evidence: [T61, CLOSING_GRH]
        },
        {
          supplied: tex`$V_\pi$ is irreducible of dimension $n\ge2$`,
          required: tex`No one-dimensional summand trivial on $K_F$, so $H^0$ and $H^2$ do not contribute`,
          note: tex`In rank one the two pole terms survive exactly for $\pi=|\cdot|^{ib}$, with simple poles at $-ib$ and $1-ib$.`,
          evidence: [T51, CLOSING_GRH]
        }
      ],
      conclusion: tex`What remains of the formula is $\dim H^1_F(V_\pi^\vee)_s$, which vanishes off $\operatorname{Re}s=1/2$.`,
      evidence: [CLOSING_GRH, DIVISOR]
    },
    {
      id: 't-tempered',
      from: ['remainder', 'compare'],
      to: 'tempered',
      kind: 'applies',
      label: 'tests of smaller rank',
      question: 'Where do the tests come from?',
      explanation: tex`Proposition 10.1 asks, for each supercuspidal of rank at most $n/2$, for a global test that also has a coefficient on the same curve. Lemma 10.2 prescribes the local component. Theorem 1.3, already proved for every rank, gives the coefficient. The bound $|b|\le1/4$ from Corollary 5.3 is used inside the proof, to place the pole. No converse theorem is used.`,
      matchHeads: ['Supplied', 'Required by 10.1'],
      matches: [
        {
          supplied: tex`$V_\pi$, by Theorems 3.1 and 5.1`,
          required: tex`$\pi$ and $V$ satisfying Theorem 5.1, with $n\ge2$`,
          evidence: [T51, P101]
        },
        {
          supplied: tex`A cuspidal $\sigma$ with $\sigma_v\simeq\Delta$, by Lemma 10.2`,
          required: tex`For each unitary supercuspidal $\Delta$ of rank $d\le n/2$, a unitary cuspidal $\sigma$ of rank $d$ with $\sigma_v\simeq\Delta$`,
          evidence: [L102, P101]
        },
        {
          supplied: tex`$V_\sigma$, by Theorem 1.3 in rank $d$`,
          required: tex`A unitary coefficient $W$ on the same curve with the Satake classes of $\sigma$ at almost all places`,
          note: 'The curve is chosen once for all ranks, so the two coefficients can be tensored.',
          evidence: [T13, P101]
        }
      ],
      conclusion: tex`So $\pi_v$ is tempered at each finite $v$. At infinity this was already part of Theorem 7.1.`,
      evidence: [CLOSING_GRC, C53, passage('After the proof of Theorem 1.2', 36, 'L3172-L3178')]
    },
    {
      id: 't-conclude',
      from: ['zeros', 'tempered'],
      to: 'conclude',
      kind: 'applies',
      label: 'two consequences',
      question: 'How do the two theorems relate?',
      explanation: tex`They are separate conclusions from the same coefficient. Neither is deduced from the other. The zeros come from $V_\pi$ itself, and temperedness at ramified places comes from tensoring $V_\pi$ with coefficients of smaller rank.`,
      evidence: [CLOSING_GRH, CLOSING_GRC, reading('The remark that neither theorem is deduced from the other is ours')]
    }
  ],

  traces: [
    {
      id: 'shift',
      name: 'The local shift b',
      about: tex`How the real shift of a local block of $\pi$ is squeezed to zero. Temperedness is the statement that every shift is zero.`,
      stops: [
        { moveId: 'remainder', note: tex`First bound: $|b|\le1/4$ at every place, from the self-pair.`, evidence: [C53] },
        { moveId: 'compare-time', note: tex`The bound makes the gamma terms decay against $e^{x/2}$.`, evidence: [P63] },
        { moveId: 'compare-twist', note: tex`At infinite places the real parts of shifts are half-integral, so $b=0$.`, evidence: [ARCH] },
        { moveId: 'tempered-block', note: tex`What could be left: opposite shifts $\pm a$ with $0<a\le1/4$ at a finite place.`, evidence: [L41, LEFT_OVER] },
        { moveId: 'tempered-pole', note: tex`A test of smaller rank moves the pole off the half-integral lines, and $a$ must be zero.`, evidence: [P101] }
      ]
    },
    {
      id: 'reading',
      name: 'The nonzero reading',
      about: 'How one nonzero number becomes a continuous function, and then a representation.',
      stops: [
        { moveId: 'section-pairing', note: tex`It starts as the norm $\|g\|^2$ of a cusp form.`, evidence: [C135] },
        { moveId: 'section-select', note: 'It becomes a nonzero reading of one section at the identity.', evidence: [T142] },
        { moveId: 'solve-reading', note: 'It is kept away from zero on a whole neighborhood.', evidence: [P442] },
        { moveId: 'solve-smooth', note: tex`Averaging gives a continuous $m$ with $m(1)\ne0$.`, evidence: [P461] },
        { moveId: 'recognize-frequency', note: tex`One nonzero frequency of $m$ is all that is used to find $V_\pi$.`, evidence: [L32, passage('Proof of Theorem 3.1', 15, 'L1239-L1259')] }
      ]
    }
  ]
}
