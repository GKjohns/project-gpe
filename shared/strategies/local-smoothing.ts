// The strategy of "Local smoothing for the Euclidean wave equation". It follows the proof of Theorem 1.1, which the paper
// places in §§2–7 with Appendix A; the applications (Bochner–Riesz, restriction, Kakeya) are only mentioned. Model-written
// and checked against the TeX, mainly §1.4 and the proofs of Propositions 4.2, 5.1 and 6.3. Statement text is never repeated
// here: it comes from the digest through `nodeId`. Prose is editorial; every entry points at what it rests on. Bump
// `version` when ids change.
import type { Evidence, Strategy } from '../strategy'

const tex = String.raw
const node = (nodeId: string, locator: string): Evidence => ({ basis: 'paper', nodeId, locator })
const passage = (locator: string, sourceRef: string): Evidence => ({ basis: 'paper', locator, sourceRef: `sections/${sourceRef}` })

const T11 = node('thm-local-smoothing', 'Theorem 1.1')
const T12 = node('thm-main', 'Theorem 1.2')
const P22 = node('prop-current', 'Proposition 2.2')
const L33 = node('lem-cofactor-divergence', 'Lemma 3.3')
const L41 = node('lem-fiber-geometry', 'Lemma 4.1')
const P42 = node('prop-energy-flux', 'Proposition 4.2')
const L43 = node('lem-energy-comparison', 'Lemma 4.3')
const P51 = node('prop-fixed-barrier', 'Proposition 5.1')
const L61 = node('lem-cylinder', 'Lemma 6.1')
const P63 = node('prop-periodic-cap', 'Proposition 6.3')
const TA1 = node('thm-dirichlet', 'Theorem A.1')
const IDEA = passage('A conserved current and two circles, §1.4', 'introduction.tex#L118-L206')
const REGULARIZED = passage('Equations (4.5)–(4.6), §4.2', 'energy.tex#L95-L118')
const CAP_PROOF = passage('Proof of Proposition 6.3', 'propagation.tex#L138-L162')

export const localSmoothing: Strategy = {
  manuscriptId: 'Local-smoothing-for-the-Euclidean-wave-equation-October-25-2026',
  version: '1',
  question: tex`A wave can focus and become very large at one instant. Why is its $L^p$ norm, averaged over a time interval, controlled with almost the fewest derivatives a focusing wave allows?`,
  target: tex`For $n\ge2$, $2\le p<\infty$ and $\varepsilon>0$, the half wave $U(T)f=e^{-iT|D|}f$ satisfies $\|U(T)f\|_{L^p(\mathbb R^n\times[1,2])}\le C\,\|(1-\Delta)^{(s_+(p)+\varepsilon)/2}f\|_{L^p(\mathbb R^n)}$, where $s_+(p)=\max\{0,\frac{n-1}2-\frac np\}$.`,
  targetRef: 'Theorem 1.1',
  form: 'An energy argument, then summation',
  summary: 'The wave is lifted to extra variables, where it gives a positive conserved current. A determinant equation turns that current into one scalar energy, and a differential inequality carries the energy from the observed times back to the initial data.',
  reading: 'Read it as a direct chain. The lift, the energy and the comparison with the wave are built in order, and a separate lemma about scalar functions joins at the cap estimate. The last two arrows remove restrictions on the data and the exponent.',

  moves: [
    {
      id: 'current',
      kind: 'construction',
      title: 'Build a conserved current.',
      ref: 'Prop. 2.2',
      statementNodeId: 'prop-current',
      obstacle: 'Focusing comes from interference between plane waves. Squaring each wave first and adding afterwards would throw the interference away.',
      idea: tex`Translate the wave by an imaginary amount along light rays. That multiplies each plane wave by a Gaussian in its direction. Sum the waves, and only then take a square. Two auxiliary flows arrange the squares into a tensor with a conservation law.`,
      outcome: tex`A positive semidefinite matrix field $A^0$ in the physical variables and extra imaginary ones. Its real columns have zero divergence, it is tangent to the level sets of a complex function $\Phi$, and its time entry is a sum of two squares of Gaussian-filtered copies of the wave.`,
      remaining: 'A conserved tensor is still far from a bound on the wave at other times.',
      evidence: [P22, node('lem-current-flow', 'Lemma 2.1'), passage('The time component on a frequency cap, §2.4', 'current.tex#L361-L381'), IDEA]
    },
    {
      id: 'energy',
      kind: 'construction',
      title: 'Extract one scalar energy.',
      ref: 'Prop. 4.2',
      statementNodeId: 'prop-energy-flux',
      obstacle: tex`The estimate needs a single number at each time that sees the power $p_c=2n/(n-1)$ of the wave. The current only contains its square.`,
      idea: tex`Keep the time $T$ and an imaginary time $\tau\in\mathbb R^2$ fixed, and let the other variables fill a bounded fiber. Solve a determinant equation there whose right side is a large constant times $\mu$, the time entry of the current after a small regularization. A large $\mu$ on a ball forces the solution $u$ to be deep. The energy is $\int(-u)\mu$ plus a correction.`,
      outcome: tex`An energy $\mathcal F(T,\tau)\ge0$, comparable to $\int(-u)\mu$. Its Laplacian in $(T,\tau)$ is at most the wave flux through the side of the fiber.`,
      remaining: 'How large that flux is, and how the energy compares with the norm of the wave.',
      evidence: [P42, L43, TA1, IDEA],
      detail: {
        moves: [
          {
            id: 'en-solve',
            kind: 'construction',
            title: 'Solve on each fiber',
            ref: 'Eq. (4.8)',
            statementNodeId: 'thm-dirichlet',
            obstacle: tex`The time entry of the current can vanish, and the fiber moves with $(T,\tau)$.`,
            idea: tex`Smooth the current and add a tiny conserved term, so that its time entry $\mu$ is positive. Then solve $\det H_{\rm fib}(B_0+u)=\lambda\mu$ with $u=0$ on the boundary, where $H_{\rm fib}$ is a quaternionic Hessian in the fiber variables, $B_0=\lambda|\Phi|^2$ and $\lambda=h^{-30n}$ for wavelength $h$.`,
            outcome: tex`A unique solution $u\le0$, smooth up to the boundary and in $(T,\tau)$.`,
            evidence: [TA1, REGULARIZED, passage('Equation (4.8), §4.2', 'energy.tex#L135-L151')]
          },
          {
            id: 'en-first',
            kind: 'claim',
            title: 'Take the Laplacian',
            ref: 'Proof of 4.2',
            statementNodeId: 'claim-prop-energy-flux-2',
            obstacle: 'Only the fiber part of the full Hessian is known to be positive.',
            idea: tex`Start from $\int(-u)\mu$, the depth of $u$ weighted by $\mu$, and integrate by parts with the conserved current $A$. Split the full Hessian of $B_0+u$ by its Schur complement in the time direction. One piece pairs with $A$ to give something nonnegative, and the other gives exactly $\lambda^{-1}$ times the full determinant.`,
            outcome: tex`The Laplacian of $\int(-u)\mu$ is the wall flux, minus a nonnegative term, minus $\lambda^{-1}\int\det H(B_0+u)$.`,
            evidence: [node('claim-prop-energy-flux-2', 'Proof of Proposition 4.2, first identity'), passage('Equations (4.9)–(4.10), §4.3', 'energy.tex#L155-L180')]
          },
          {
            id: 'en-second',
            kind: 'construction',
            title: 'Add a correction',
            ref: 'Eq. (4.11)',
            statementNodeId: 'claim-prop-energy-flux-3',
            obstacle: 'The full determinant has no known sign, so it cannot be dropped.',
            idea: tex`Integrate the fiber determinant, weighted by $u/\lambda$, along the segment of potentials from $B_0$ to $B_0+u$. The cofactor matrices of these Hessians are themselves conserved, so the same integration by parts applies to them.`,
            outcome: tex`A second integral whose Laplacian is exactly $+\lambda^{-1}\int\det H(B_0+u)$, with no boundary term.`,
            evidence: [node('claim-prop-energy-flux-3', 'Proof of Proposition 4.2, second identity'), L33, L41]
          },
          {
            id: 'en-balance',
            kind: 'claim',
            title: 'Only wall flux remains',
            ref: 'Eq. (4.12)',
            statementNodeId: 'prop-energy-flux',
            obstacle: 'The correction could have destroyed the size of the energy.',
            idea: tex`Add the two identities. The determinants cancel. Because the background $B_0$ has a Hessian of rank one, the correction can be computed, and it removes at most a fixed share of $\int(-u)\mu$.`,
            outcome: tex`$\Delta_{T,\tau}\mathcal F$ is at most the wall flux, and $\frac{n-1}{n+1}\int(-u)\mu\le\mathcal F\le\frac n{n+1}\int(-u)\mu$.`,
            evidence: [P42, L43]
          }
        ],
        transitions: [
          {
            id: 'en-t1',
            from: ['en-solve'],
            to: 'en-first',
            kind: 'applies',
            label: 'integrate by parts',
            question: 'Why does the large background cost nothing here?',
            explanation: tex`The current is tangent to the level sets of $\Phi$, so its pairing with the Hessian of $|\Phi|^2$ is zero. The background $B_0=\lambda|\Phi|^2$ is therefore invisible to $A$, however large $\lambda$ is. The equation $\det H_{\rm fib}(B_0+u)=\lambda\mu$ is what turns the remaining piece into the full determinant.`,
            evidence: [REGULARIZED, passage('Equation (4.10), §4.3', 'energy.tex#L171-L179')]
          },
          {
            id: 'en-t2',
            from: ['en-solve'],
            to: 'en-second',
            kind: 'constructs',
            label: 'cofactors too',
            question: 'Why does the correction have no boundary term?',
            explanation: tex`On the wall, the Hessians along the segment, restricted to directions perpendicular to the wall normal, all share a null line. It is the null line of the Hessian of the function $r$ that defines the wall, and it also lies in the kernel of the background. A singular restriction makes the normal entry of the cofactor vanish, so nothing crosses the wall.`,
            evidence: [passage('Second half of the proof of Proposition 4.2', 'energy.tex#L257-L278'), L41]
          },
          {
            id: 'en-t3',
            from: ['en-solve', 'en-first', 'en-second'],
            to: 'en-balance',
            kind: 'transforms',
            label: 'determinants cancel',
            question: 'What is left after adding the two?',
            explanation: tex`The full determinant enters the first identity with a minus sign and the second with a plus sign, with the same factor $\lambda^{-1}$. What survives is the wall flux of the wave current and a nonnegative interior term on the favorable side. The added regularizing current has no flux through the wall.

The size of the energy comes from the fiber equation again. At the solution $u\le0$ the determinant is $\lambda\mu$, and since $B_0$ has rank one the determinant along the segment has only two terms. That fixes the share the correction can remove (Lemma 4.3).`,
            evidence: [passage('The two identities, proof of Proposition 4.2', 'energy.tex#L217-L255'), P42, L43]
          }
        ]
      }
    },
    {
      id: 'barrier',
      kind: 'claim',
      title: 'Tie the energy to the wave.',
      ref: 'Prop. 5.1',
      statementNodeId: 'prop-fixed-barrier',
      obstacle: tex`The wall flux can push the energy up. It must be bounded by the energy itself, and the energy must be tied to $\|U(T)f\|_{p_c}^{p_c}$, $p_c=2n/(n-1)$, from both sides.`,
      idea: tex`The Gaussian is centered near the middle of the fiber for waves in a small cap of directions. So the current that reaches the wall is exponentially small, while the wave can be recovered from the interior at a smaller exponential cost.`,
      outcome: tex`Let $\tau\in\mathbb R^2$ be the auxiliary time. With $a=Kh$ for wavelength $h$ and a fixed $K$: an upper bound for $\mathcal F$ at $T=0$, $|\tau|=4a$; a lower bound at $|\tau|=2a$ for every $T$; and $\Delta\mathcal F\le Cs^{-2}e^{-cs/h}\mathcal F$ for $2a\le s=|\tau|\le3$.`,
      remaining: tex`The two bounds sit on different circles and at different times.`,
      evidence: [P51, passage('Opening of §5', 'barrier.tex#L1-L10')],
      detail: {
        moves: [
          {
            id: 'bar-quotient',
            kind: 'claim',
            title: 'Bound the solution near the wall',
            ref: 'Eq. (5.8)',
            statementNodeId: 'claim-prop-fixed-barrier-4',
            obstacle: tex`The flux contains the boundary value of $u/r$, where $r<0$ defines the fiber. Nothing yet limits how steep $u$ is there.`,
            idea: tex`Take a spatial average $P_*$ of $|U(T)f|^2$, raised to the power $1/(n-1)$. Take a large multiple of $rP_*$. With the background added its determinant is at least $\lambda\mu$, and it has the same zero boundary values, so it lies below $u$.`,
            outcome: tex`$0\le u/r\le C\sigma^mP_*$ for a fixed power $m$, where $\sigma=s/h$.`,
            evidence: [node('claim-prop-fixed-barrier-4', 'Proof of Proposition 5.1, equation (5.8)'), node('claim-prop-fixed-barrier-3', 'Proof of Proposition 5.1, equation (5.7)'), TA1]
          },
          {
            id: 'bar-wall',
            kind: 'claim',
            title: 'The wall sees little of the wave',
            ref: 'Eq. (5.10)',
            statementNodeId: 'claim-prop-fixed-barrier-5',
            obstacle: tex`The flux must be smaller than the energy by an exponential factor.`,
            idea: tex`Where the current meets the wall, the Gaussian's center is a fixed distance from every direction in the cap. This gives a factor $e^{-c_0\sigma}$, with $\sigma=s/h$. The part of the wall normal along $\Phi$ carries no flux.`,
            outcome: tex`$\Delta\mathcal F\le C(a/s)^2\sigma^me^{-c_0\sigma}\|U(T)f\|_{p_c}^{p_c}$. Without the exponential gain, the same bounds give $\mathcal F\le Ca^2\sigma^m\|U(T)f\|_{p_c}^{p_c}$.`,
            evidence: [node('claim-prop-fixed-barrier-5', 'Proof of Proposition 5.1, equations (5.9)–(5.10)'), node('claim-prop-fixed-barrier-2', 'Proof of Proposition 5.1, equation (5.5)')]
          },
          {
            id: 'bar-density',
            kind: 'claim',
            title: 'Recover the wave inside',
            ref: 'Eq. (5.11)',
            statementNodeId: 'claim-prop-fixed-barrier-6',
            obstacle: 'The current only contains a filtered wave. The filter has to be undone.',
            idea: tex`Near the center of the fiber, for directions within an aperture $\gamma$ of the axis, the Gaussian is at least $e^{-C\gamma^2\sigma}$, with $\sigma=s/h$. Invert it there. The result holds on a whole ball of radius $h$.`,
            outcome: tex`On that ball $\mu\ge m_X$, where $m_X=c_\gamma(hs)^{-(n-1)}\sigma^{-m}e^{-C\gamma^2\sigma}|U(T)f(X)|^2$ and $m$ is a fixed power.`,
            evidence: [node('claim-prop-fixed-barrier-6', 'Proof of Proposition 5.1, equation (5.11)')]
          },
          {
            id: 'bar-depth',
            kind: 'claim',
            title: 'Density forces depth',
            ref: 'Eq. (5.12)',
            statementNodeId: 'claim-prop-fixed-barrier-7',
            obstacle: tex`A lower bound on $\mu$ is quadratic in the wave. The power needed is $p_c=2n/(n-1)$.`,
            idea: tex`Compare $u$ with a quadratic bowl on the ball. One direction of the determinant is already supplied by the background, so $n-1$ directions remain and the depth is at least a multiple of $h^2m_X^{1/(n-1)}$.`,
            outcome: tex`$(-u)\mu\ge\epsilon h^2m_X^{n/(n-1)}$ at the center, which contains $|U(T)f(X)|^{p_c}$. Integrating gives the lower bound for $\mathcal F$, with a loss of $e^{-C\gamma^2\sigma}$ and a fixed power of $\sigma=s/h$.`,
            evidence: [node('claim-prop-fixed-barrier-7', 'Proof of Proposition 5.1, equation (5.12)'), L43]
          },
          {
            id: 'bar-ratio',
            kind: 'claim',
            title: 'The wall loses to the interior',
            ref: 'Eqs. (5.1)–(5.3)',
            statementNodeId: 'claim-prop-fixed-barrier-8',
            obstacle: tex`Both bounds contain exponentials in $\sigma=s/h$. The one in the interior bound is a loss.`,
            idea: tex`The wall gain $c_0$ does not depend on $\gamma$, and the interior loss is a multiple of $\gamma^2$. Choose $\gamma$ small, then $K$ large, and divide.`,
            outcome: tex`$\Delta\mathcal F\le Cs^{-2}e^{-cs/h}\mathcal F$. On the circles $|\tau|=2a$ and $4a$ the ratio $\sigma$ is fixed, so the other losses there are constants.`,
            evidence: [node('claim-prop-fixed-barrier-8', 'Proof of Proposition 5.1, choice of constants')]
          }
        ],
        transitions: [
          {
            id: 'bar-t1',
            from: ['bar-quotient'],
            to: 'bar-wall',
            kind: 'bounds',
            label: 'steepness times current',
            question: 'How is the flux estimated?',
            explanation: tex`The flux is an integral over the wall of $u/r$ times the current in the normal direction. The first factor is at most $C\sigma^mP_*$ and the current is at most a multiple of $s^{-2(n-1)}\sigma^me^{-c_0\sigma}P_*^{n-1}$. The product contains $P_*^n$, whose integral is at most $\|U(T)f\|_{p_c}^{p_c}$.`,
            evidence: [passage('Equations (5.8)–(5.10), proof of Proposition 5.1', 'barrier.tex#L144-L168'), passage('Equation (5.4)', 'barrier.tex#L57-L64')]
          },
          {
            id: 'bar-t2',
            from: ['bar-density'],
            to: 'bar-depth',
            kind: 'applies',
            label: 'compare on a ball',
            question: 'Why must the lower bound hold on a whole ball?',
            explanation: tex`The comparison principle needs $\det\ge\lambda m_X$ at every point of the ball, against a bowl that vanishes on its boundary. A bound at one point would say nothing about depth. The bowl's determinant stays below $\lambda m_X$ because $\lambda$ was chosen larger than $\mu^{1/(n-1)}$.`,
            evidence: [passage('The quadratic comparison, proof of Proposition 5.1', 'barrier.tex#L193-L221'), passage('Equation (4.7), §4.2', 'energy.tex#L119-L133')]
          },
          {
            id: 'bar-t3',
            from: ['bar-wall', 'bar-depth'],
            to: 'bar-ratio',
            kind: 'transforms',
            label: 'divide the two bounds',
            question: 'Why does the wave norm disappear?',
            explanation: tex`Both estimates are at the same $(T,\tau)$ and contain the same factor $\|U(T)f\|_{p_c}^{p_c}$. Dividing removes it. What is left is a potential depending on $|\tau|$ alone, so the energy satisfies a scalar inequality that no longer mentions the wave.`,
            evidence: [passage('End of the proof of Proposition 5.1', 'barrier.tex#L233-L248')]
          }
        ]
      }
    },
    {
      id: 'cylinder',
      kind: 'claim',
      title: 'Cross to the initial time.',
      ref: 'Lemma 6.1',
      statementNodeId: 'lem-cylinder',
      obstacle: tex`The functions here depend on $T$ and on $\tau\in\mathbb R^2$. Lower bounds at times $1\le T\le2$ must become a lower bound at $T=0$, close to a very thin inner wall $|\tau|=b$.`,
      idea: tex`Go out from $|\tau|=b$ to $|\tau|=1$, cross to $T=0$ at that fixed radius, and come back in. Radial harmonic functions in the plane are affine in $\log|\tau|$, so each passage costs one logarithm.`,
      outcome: tex`For a nonnegative $E$ with $\Delta E\le VE$ and a mild bound on $V$, the circular mean $H(T,s)$ satisfies $H(0,2b)\ge c\,[\log(3/b)]^{-2}\int_1^2H(T,b)\,dT$.`,
      remaining: 'This is a statement about scalar functions. It has to be fed the energy.',
      evidence: [L61, node('rem-cylinder-power', 'Remark 6.2')]
    },
    {
      id: 'cap',
      kind: 'claim',
      title: 'Bound one cap on a torus.',
      ref: 'Prop. 6.3',
      statementNodeId: 'prop-periodic-cap',
      obstacle: 'The energy bounds hold on two small circles, one at the observed times and one at the initial time.',
      idea: tex`Here $a=Kh$ with $K$ fixed. Apply the cylinder lemma to the energy with inner radius $b=2a$ and read it at $2b=4a$. Those are the two circles where the energy is compared with the wave. The factor $a^2$ cancels.`,
      outcome: tex`For data of wavelength $h$ in one small cap of directions, with $p_c=2n/(n-1)$, the $L^{p_c}$ norm over the torus and $1\le T\le2$ is at most $C[\log(2/h)]^{2/p_c}\|f\|_{p_c}$.`,
      remaining: 'All directions, all of space, all exponents and all frequencies.',
      evidence: [P63, CAP_PROOF]
    },
    {
      id: 'annulus',
      kind: 'claim',
      title: 'Remove the cap and the period.',
      ref: 'Thm. 1.2',
      statementNodeId: 'thm-main',
      obstacle: tex`The cap estimate is for periodic data. The theorem is about $\mathbb R^n$.`,
      idea: tex`The aperture of a cap is fixed, so finitely many caps cover a frequency annulus. For times in $[1,2]$ the wave kernel is negligible beyond distance $3$. So on each unit cube only nearby data matter, and those fit on the torus.`,
      outcome: tex`At $p_c=2n/(n-1)$ and frequency about $N$, the norm on $\mathbb R^n\times[1,2]$ is at most $C[\log(2+N)]^{2/p_c}\|f\|_{p_c}$.`,
      remaining: 'One exponent and one frequency scale at a time.',
      evidence: [T12, passage('Proof of Theorem 1.2, §7.1', 'transfer.tex#L10-L63')]
    },
    {
      id: 'conclude',
      kind: 'conclusion',
      title: 'Averaging in time saves derivatives.',
      statementNodeId: 'thm-local-smoothing',
      obstacle: tex`The theorem covers every $2\le p<\infty$ and data of all frequencies.`,
      idea: tex`Interpolate the critical estimate with the easy bounds at $p=2$ and $p=\infty$. Then sum over dyadic frequencies. The extra $\varepsilon$ of a derivative beats every power of the logarithm.`,
      outcome: tex`The bound with $s_+(p)+\varepsilon$ derivatives for all $2\le p<\infty$. At $p=2$ no loss is needed.`,
      remaining: tex`Nothing in this proof. The best power of the logarithm at $p_c$ is left between $1/p_c$ and $2/p_c$. Sections 9–12 of the paper derive restriction, Kakeya and Bochner–Riesz results from here.`,
      evidence: [T11, passage('Interpolation and summation, §7.2', 'transfer.tex#L65-L110'), passage('After Theorem 1.2, §1.3', 'introduction.tex#L106-L116')]
    }
  ],

  transitions: [
    {
      id: 't-lift',
      from: ['current'],
      to: 'energy',
      kind: 'constructs',
      label: 'three properties',
      question: 'Which properties of the current does the energy use?',
      explanation: tex`Three of them. Positivity, made strict by a small regularizing term, makes the time entry usable as the right side of a determinant equation, and gives the interior term in the balance its sign. Zero divergence allows integration by parts in $(T,\tau)$ and the fiber together. Tangency to the levels of $\Phi$ lets a large background $\lambda|\Phi|^2$ be added without changing the balance.`,
      evidence: [P22, REGULARIZED, passage('Equation (4.10), §4.3', 'energy.tex#L171-L179')]
    },
    {
      id: 't-compare',
      from: ['current', 'energy'],
      to: 'barrier',
      kind: 'applies',
      label: 'Gaussian meets balance',
      question: 'Why are both the formula and the balance needed?',
      explanation: tex`The balance says that only wall flux can raise the energy, but gives no size for it. The explicit formula for the current does: each plane wave carries a Gaussian weight centered at its own direction. That weight is small at the wall and invertible near the center. The balance decides what to estimate, and the formula provides the estimate.`,
      evidence: [P22, P42, passage('Two regions of the fiber, proof of Proposition 5.1', 'barrier.tex#L33-L45')]
    },
    {
      id: 't-propagate',
      from: ['barrier', 'cylinder'],
      to: 'cap',
      kind: 'applies',
      label: 'energy meets the lemma',
      question: 'Does the energy satisfy the hypotheses of the cylinder lemma?',
      explanation: tex`Lemma 6.1 knows nothing about waves. It takes a nonnegative function on a cylinder and a differential inequality with a controlled potential. Proposition 5.1 supplies these, uniformly in the wavelength $h$. Here $a=Kh$, and the inner radius is $b=2a$. That the energy is smooth and nonnegative comes from the energy step itself (Proposition 4.2 and Lemma 4.3), which has no arrow of its own here.`,
      matchHeads: ['Supplied by the energy', 'Required by 6.1'],
      matches: [
        {
          supplied: tex`$\mathcal F$ is smooth on $a<|\tau|<4$, and $\mathcal F\ge\frac{n-1}{n+1}\int(-u)\mu\ge0$`,
          required: tex`$E\ge0$, smooth for $T\in\mathbb R$ and $b\le|\tau|\le3$`,
          note: tex`The sign uses $u\le0$ and $\mu>0$.`,
          evidence: [P42, L43, L61]
        },
        {
          supplied: tex`$b=2Kh$ with $K$ fixed and $h$ small`,
          required: tex`$0<b<1/4$`,
          note: 'The remaining wavelengths involve frequencies in a fixed ball, where a finite Fourier sum gives the estimate.',
          evidence: [CAP_PROOF, L61]
        },
        {
          supplied: tex`$\Delta\mathcal F\le V(s)\mathcal F$ with $V(s)=Cs^{-2}e^{-cs/h}$ for $2a\le s=|\tau|\le3$, by (5.3)`,
          required: tex`$\Delta E\le V(|\tau|)E$ with $V\ge0$ continuous on $[b,3]$`,
          evidence: [P51, L61]
        },
        {
          supplied: tex`$\int_b^3s\log(s/b)V(s)\,ds\le C\int_1^\infty\frac{\log t}{t}e^{-2cKt}\,dt$, and $V$ is bounded for $\frac12\le s\le\frac32$`,
          required: tex`Both quantities at most a constant $M$, by (6.1)`,
          note: tex`The bound does not depend on $h$, so neither does the constant $c(M)$ in the conclusion.`,
          evidence: [CAP_PROOF, L61]
        },
        {
          supplied: tex`$\mathcal F\ge ca^2\|U(T)f\|_{p_c}^{p_c}$ on $|\tau|=2a$, and $\mathcal F\le Ca^2\|f\|_{p_c}^{p_c}$ on $|\tau|=4a$ at $T=0$`,
          required: tex`Something to insert on the two circles of (6.2): $s=b$ for $1\le T\le2$, and $s=2b$ at $T=0$`,
          note: 'This row is about using the conclusion, not about a hypothesis.',
          evidence: [P51, CAP_PROOF]
        }
      ],
      conclusion: tex`Inserting both bounds gives $\int_1^2\|U(T)f\|_{p_c}^{p_c}\,dT\le C[\log(2/h)]^2\|f\|_{p_c}^{p_c}$. The $p_c$-th root turns the square of the logarithm into the power $2/p_c$.`,
      evidence: [CAP_PROOF, P51, L61]
    },
    {
      id: 't-transfer',
      from: ['cap'],
      to: 'annulus',
      kind: 'transforms',
      label: 'finitely many caps',
      question: 'Why does leaving the torus cost nothing more?',
      explanation: tex`The number of caps depends only on the dimension and the annulus, since the aperture does not shrink with $h$. Cut space into unit cubes. For each one, data within the concentric cube of side ten are placed on a torus of side $100$, and all other contributions are $O(h^M)$ for a large $M$. The enlarged cubes overlap boundedly, so the $p_c$-th powers add up.`,
      evidence: [passage('Proof of Theorem 1.2, §7.1', 'transfer.tex#L10-L63')]
    },
    {
      id: 't-sum',
      from: ['annulus'],
      to: 'conclude',
      kind: 'reduces',
      label: 'interpolate and sum',
      question: tex`Why is the single exponent $p_c$ enough?`,
      explanation: tex`At $p=2$ energy conservation gives a bound with no loss. At $p=\infty$ a count of caps gives $O(N^{(n-1)/2})$. Interpolating each with the critical estimate gives the power $N^{s_+(p)}$ times a power of $\log N$, for every $p$. With $\varepsilon$ more derivatives, the piece at frequency $2^j$ is at most $2^{-j\varepsilon}$ times a power of $j$, and these add up. The low frequencies are bounded separately by a multiplier theorem.`,
      evidence: [passage('Equation (7.3) and the proof of Theorem 1.1, §7.2', 'transfer.tex#L67-L110'), T12]
    }
  ],

  traces: [
    {
      id: 'log',
      name: 'The logarithm',
      about: 'The only loss at the critical exponent: where it appears, and where it is absorbed.',
      stops: [
        { moveId: 'cylinder', note: tex`Created here. Going out and coming back each cost a factor $\log(3/b)$.`, evidence: [L61] },
        { moveId: 'cap', note: tex`With $b=2Kh$ it becomes $[\log(2/h)]^2$ for the $p_c$-th power, so $[\log(2/h)]^{2/p_c}$ for the norm.`, evidence: [CAP_PROOF] },
        { moveId: 'annulus', note: tex`Unchanged: $[\log(2+N)]^{2/p_c}$ at frequency $N$.`, evidence: [T12] },
        { moveId: 'conclude', note: tex`Absorbed by $\varepsilon$ derivatives when the frequencies are summed.`, evidence: [passage('Proof of Theorem 1.1, §7.2', 'transfer.tex#L100-L110')] }
      ]
    }
  ]
}
