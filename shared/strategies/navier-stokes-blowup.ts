// The strategy of "Robust blowup in unforced 3D Navier-Stokes IV: Stability of a self-sustaining cascade" (openai/math,
// December 2026). Model-written and checked against the TeX, mainly the closing proofs of Theorems 1.1 and 21.1 (main.tex,
// L20636–20892), the two reductions (§§2–3, L653–1343) and the proofs of Theorems 17.1, 18.1, 19.1 and 20.1.
// The argument rests on the companion preprints I, II and III, cited as [I], [II] and [III] here; their proofs were not
// checked, and neither were the long estimates of §§8–16. Paper V is cited for context only. Statement text is never repeated:
// it comes from the digest through `nodeId`. Prose is editorial; every entry points at what it rests on. Bump `version` when ids change.
import type { Evidence, Strategy } from '../strategy'

const tex = String.raw
const node = (nodeId: string, locator: string): Evidence => ({ basis: 'paper', nodeId, locator })
const passage = (locator: string, page: number, lines: string): Evidence => ({ basis: 'paper', locator, page, sourceRef: `main.tex#${lines}` })
const reading = (locator: string): Evidence => ({ basis: 'interpretation', locator })

const T11 = node('th-main', 'Theorem 1.1')
const D21 = node('def-loc', 'Definition 2.1')
const T22 = node('th-loc', 'Theorem 2.2')
const L23 = node('lem-loc-mild', 'Lemma 2.3')
const P24 = node('prop-loc-event', 'Proposition 2.4')
const L25 = node('lem-loc-compact', 'Lemma 2.5')
const D31 = node('def-tr', 'Definition 3.1')
const T32 = node('th-tr', 'Theorem 3.2')
const T71 = node('th-gl', 'Theorem 7.1')
const L72 = node('lem-gl-open', 'Lemma 7.2')
const L75 = node('lem-gl-observation', 'Lemma 7.5')
const P76 = node('prop-gl-feedback', 'Proposition 7.6')
const T81 = node('th-co', 'Theorem 8.1')
const T91 = node('th-cf', 'Theorem 9.1')
const T101 = node('th-ca', 'Theorem 10.1')
const L102 = node('lem-ca-menu', 'Lemma 10.2')
const L103 = node('lem-ca-rank', 'Lemma 10.3')
const T111 = node('th-gr', 'Theorem 11.1')
const P112 = node('prop-gr-session', 'Proposition 11.2')
const T131 = node('th-gi', 'Theorem 13.1')
const T151 = node('th-rc', 'Theorem 15.1')
const L161 = node('lem-gs-defect', 'Lemma 16.1')
const T162 = node('th-gs', 'Theorem 16.2')
const T171 = node('th-gc', 'Theorem 17.1')
const T181 = node('th-gp', 'Theorem 18.1')
const L184 = node('lem-gp-n', 'Lemma 18.4')
const T191 = node('th-gh', 'Theorem 19.1')
const L192 = node('lem-gh-init', 'Lemma 19.2')
const L193 = node('lem-gh-local', 'Lemma 19.3')
const L194 = node('loc-tail', 'Lemma 19.4')
const P197 = node('phys-buffer', 'Proposition 19.7')
const T201 = node('th-gv', 'Theorem 20.1')
const P207 = node('prop-gvpassages', 'Proposition 20.7')
const T211 = node('th-gz', 'Theorem 21.1')
const P212 = node('slot-choices', 'Proposition 21.2')

const TOOLS = passage('The three imported ingredients, §1.4', 4, 'L309-L340')
const DELAYS = passage('Clamping and the two delays, §1.5', 4, 'L342-L358')
const GAPS = passage('The scalar example with two delays, §1.5', 5, 'L387-L401')
const SHEAR = passage('The shear as a clock, §1.5', 5, 'L403-L424')
const ROUTE = passage('Diagram "From prescribed fields to unforced flow"', 9, 'L560-L635')
const IMPROVE = passage('How the tests can improve, §3.2', 18, 'L1302-L1343')
const INSTALL = passage('Closing the measured system, §17.6', 195, 'L16195-L16286')
const MARGIN = passage('The margin before installation, §17.5.3', 195, 'L16155-L16193')
const PREFIX = passage('Restricting to a physical prefix, §7.6.3', 48, 'L3813-L3832')
const PROOF181 = passage('Proof of Theorem 18.1', 207, 'L17094-L17179')
const INCIDENT = passage('The choice of the incident error, opening of §19', 210, 'L17314-L17346')
const ORDER = passage('The order of estimates at an assignment, §19', 211, 'L17383-L17388')
const RETURN = passage('Restoring a wide margin and a protected one, §20.8', 240, 'L19832-L19863')
const LASTOP = passage('Operations at the end of the history, §20.8.1', 241, 'L19865-L19898')
const TESTS = passage('The tests and their improvement, §21.2', 250, 'L20664-L20690')
const ARRIVAL = passage('Estimates on arrival, §21.2.1', 250, 'L20692-L20746')
const PAST = passage('Moving past the arrival, §21.2.2', 251, 'L20748-L20784')
const CLOCK = passage('The physical clock and the strain, §21.3', 252, 'L20787-L20821')
const STRAIN = passage('The strain test, equation (21.4)', 252, 'L20823-L20878')
const CLOSING = passage('Proof of Theorem 1.1, §21.4', 253, 'L20880-L20892')
const PROOF32 = passage('Proof of Theorem 3.2', 17, 'L1256-L1300')
const PROOF22 = passage('Proof of Theorem 2.2', 14, 'L1052-L1096')

export const navierStokesBlowup: Strategy = {
  manuscriptId: 'Robust-blowup-in-unforced-3D-Navier-Stokes-IV-Stability-of-a-self-sustaining-cascade-December-28-2026',
  version: '1',
  question: 'Can a smooth fluid with no outside force break down in finite time, and keep doing so after every small change of its initial velocity?',
  target: tex`For every viscosity $\nu>0$ there is a smooth, compactly supported, divergence-free velocity $a_*$ on $\mathbb R^3$, and open balls around it in $H^3$ and in $L^\infty$, such that every divergence-free initial velocity in either ball leads to breakdown of the unforced Navier–Stokes equations. The first singularity is at a single time $T$ and a single point $z$, the speed is at most $C\bigl(1+1/(\sqrt{T-t}+|x-z|)\bigr)$, and $T$ and $z$ depend Hölder continuously on the initial velocity.`,
  targetRef: 'Theorem 1.1',
  form: 'Direct construction: a cascade of scales with feedback, checked on every finite history',
  summary: 'The paper builds a flow in which a small active region makes a smaller copy of itself, which makes a smaller one, and so on without end in finite time. Small errors would normally grow from copy to copy. The flow is arranged to measure the error and correct it through its own pressure. The tools for a single scale are imported from three companion preprints (papers I, II and III of the series), whose proofs are not part of this figure. This paper couples the scales, shows that bounds do not worsen with the number of copies, and realizes the whole process in one solution with no force.',
  reading: 'Read downward. The upper steps design a system of comparison equations and make it stable. The middle steps show that a true solution stays close to that design. The last steps turn endless copying into a singularity, and then into open balls of initial velocities. An arrow says what one step hands to the next.',

  moves: [
    {
      id: 'tools',
      kind: 'assumption',
      title: 'Import the one-scale tools.',
      ref: '§1.4',
      context: tex`Results quoted from the companion preprints, mainly [I, Theorems 28.1 and 39.2], [II, Theorem 27.1] and [III, Theorems 18.1, 18.5, 26.2, 27.1 and 27.3]. This paper does not prove them.`,
      obstacle: tex`A region of size $\ell$ has speeds of order $\ell^{-1}$ and lives for a time of order $\ell^2$. With no outside force, it must itself create the velocity needed by a region about $n$ times smaller, where $n$ is a large fixed number.`,
      idea: tex`Three mechanisms are quoted. Paper I prepares small blobs of vorticity, called packets, and computes with them: packets can be split, multiplied and recombined. Paper II matches the velocity a vortex layer sends into the smaller region with the velocity that comes back. Paper III treats an unstable shear, where a small change of phase gives a large pressure response with a known sign.`,
      outcome: 'Control of one region at a time, when the velocity arriving from outside is prescribed.',
      remaining: 'In the real equation nothing is prescribed. The scales act on each other, and older regions keep acting on younger ones. The paper says its own work begins with this difference.',
      evidence: [TOOLS, ROUTE, passage('Packet operations, §1.5', 5, 'L426-L435'), passage('The reference quoted from [III, Theorem 18.1], §15.1', 160, 'L13304-L13311')]
    },
    {
      id: 'sense',
      kind: 'claim',
      title: 'Let the flow read its errors.',
      ref: 'Thm 11.1',
      statementNodeId: 'th-gr',
      obstacle: tex`An error in the velocity arriving from outside changes how the next region is prepared. A finite list of numbers, written $Xk$ for an incoming error $k$, records the sensitive part. The fluid has to measure this list after the fact, and with one experiment. Two large errors could cancel in the reading.`,
      idea: tex`Put source packets and receiver packets in a side region of the flow. The pressure interaction between two particles depends on how the flow has deformed the space between them, so a later reading carries information about the earlier velocity. Choose the signs of the sources so that one experiment detects every combination of errors.`,
      outcome: tex`For unit test inputs, if all readings $y$ are below a tiny threshold, then the sensitive list is small: $|Xk|\le n^{-\alpha}$ in a weighted norm, for a fixed $\alpha>0$.`,
      remaining: 'This concerns linearized equations with the feedback switched off. The reading also arrives one scale late.',
      evidence: [T111, T101, SHEAR, passage('Why every linear combination must be tested, opening of §8', 49, 'L3863-L3872')],
      detail: {
        moves: [
          {
            id: 'sense-signs',
            kind: 'construction',
            title: 'Pick one vector of signs',
            ref: 'Lemma 10.3',
            statementNodeId: 'lem-ca-rank',
            obstacle: tex`The unknown interaction is a matrix $M$, with one entry for each receiver and source. An experiment sends one sign per source and records one number per receiver, which is a vector. Unwanted parts of the reading may depend on the signs too.`,
            idea: tex`If a matrix has many large singular values, its product with a random sign vector is very unlikely to be near any given vector. Cover the unwanted readings, over all signs at once, by a small finite net. Some sign vector then works for the whole net.`,
            outcome: tex`One choice of signs for which a nearly zero reading forces $M$ to be a matrix of low rank plus entries of size at most $V^{-10}$. Here $V$ is a large power of $n$, and the viscosity is $V^{-2}$.`,
            evidence: [L103, L102, passage('The key fact about random signs, §10.1', 71, 'L5656-L5676')]
          },
          {
            id: 'sense-kernel',
            kind: 'claim',
            title: 'Low rank exposes the metric',
            ref: 'Thm 8.1',
            statementNodeId: 'th-co',
            obstacle: 'The reading passes through the preparation of the source and the response of the receiver. Both may have changed in unknown ways.',
            idea: tex`Near the diagonal the two-point pressure kernel is singular, and the form of its singularity depends on the metric, meaning how the flow has stretched distances. Unknown effects at the two ends, and low-rank errors, can be separated from this singular part.`,
            outcome: 'A time integral of the change in the metric, weighted by the kernel, is small, up to polynomials of fixed degree in one angular variable.',
            evidence: [T81, passage('Why a later measurement sees the earlier flow, opening of §8', 49, 'L3836-L3861')]
          },
          {
            id: 'sense-shear',
            kind: 'claim',
            title: 'Scan time with a shear',
            ref: 'Thm 9.1',
            statementNodeId: 'th-cf',
            obstacle: 'An integral over time does not say when the velocity changed.',
            idea: tex`Under the shear $S_s=I+s\,e_1e_2^T$, two particles with separation $(-b,1,0)$ have squared distance $1+(s-b)^2$. They are closest when $s=b$, so that moment dominates the integral. Varying $b$ scans the history. Rotating the motion at the same time makes the generating velocity a gradient.`,
            outcome: 'The velocity error is determined, in a time-averaged sense, up to a change of frame, a change of clock and a spatial dilation.',
            evidence: [T91, passage('The geometric idea, opening of §9', 60, 'L4806-L4827')]
          },
          {
            id: 'sense-scale',
            kind: 'claim',
            title: 'Fix the scale by diffusion',
            ref: 'Prop. 11.2',
            statementNodeId: 'prop-gr-session',
            obstacle: tex`Dilating space by $l$ and multiplying velocity by $l$ leaves the previous reading unchanged.`,
            idea: tex`In the vorticity equation that dilation replaces the viscosity $\nu$ by $l^2\nu$. So watch viscosity act: read the amplitude of one mode twice, with an extra period of diffusion in between. Combining the two readings eliminates the unknown starting amplitude.`,
            outcome: tex`The dilation error $\sigma$ satisfies $|\sigma|\le V^{-0.04}$. With the previous step, the whole sensitive list is small.`,
            evidence: [P112, T111, passage('The leftover dilation symmetry, opening of §11', 86, 'L6996-L7004')]
          }
        ],
        transitions: [
          {
            id: 'sense-t1',
            from: ['sense-signs'],
            to: 'sense-kernel',
            kind: 'applies',
            label: 'matrix near low rank',
            question: 'Why aim for low rank?',
            explanation: tex`One experiment cannot make every entry of $M$ visible. It can rule out many large independent directions. Theorem 8.1 is built to accept exactly this: its hypothesis is that $M$ is close, entry by entry, to a matrix of low rank. The paper also has to pass from finite packets to the ideal two-point kernel, which takes up most of the remaining work in §10.`,
            evidence: [L103, T81, passage('End of the proof of Theorem 10.1', 86, 'L6960-L6993')]
          },
          {
            id: 'sense-t2',
            from: ['sense-kernel'],
            to: 'sense-shear',
            kind: 'transforms',
            label: 'a family of time integrals',
            question: 'How do integrals give back a history?',
            explanation: tex`Theorem 8.1 bounds the integral (8.5) for a whole range of separations $b$. Along the rotating shear each $b$ emphasizes a different short time interval, so the family of integrals can be inverted. Theorem 9.1 takes (8.5), together with its first two spatial derivatives, as its hypothesis. Comparing nearby base points then ties together the clocks found at different places.`,
            evidence: [T81, T91]
          },
          {
            id: 'sense-t3',
            from: ['sense-shear'],
            to: 'sense-scale',
            kind: 'reduces',
            label: 'only a dilation is left',
            question: 'Why is a second kind of reading needed?',
            explanation: tex`The conclusion (9.3) leaves a spatial dilation and a clock slope that are not yet related to each other. No reading based only on the motion of particles can separate them, because of the symmetry. Viscosity is a fixed number, so an experiment that depends on viscosity breaks the symmetry. Theorem 11.1 assumes (9.3) and adds this experiment.`,
            evidence: [T111, passage('The dilation and the clock slope, after Theorem 9.1', 62, 'L4928-L4931')]
          }
        ]
      }
    },
    {
      id: 'calibrate',
      kind: 'construction',
      title: 'Close the feedback loop.',
      ref: 'Thm 17.1',
      statementNodeId: 'th-gc',
      obstacle: 'A correction made at one scale acts mainly at the next, and the measurement available describes the previous one. Installing a correction rule also changes the vorticity, and so the very readings used to design the rule.',
      idea: tex`Design a reference that repeats from scale to scale. Predict the unseen error from old readings and old corrections, and cancel the prediction. Then compare the system before and after installation on the same prescribed inputs, leaving a margin in the observation estimate for the difference.`,
      outcome: tex`One fixed setting of the system, whose scales match each other to within $V^{-K}$ for any chosen $K$. Its linearized equations can be solved with a bound that does not depend on the last scale or on the stopping time.`,
      remaining: 'This is still a system of comparison equations, with some packet velocities ignored and prescribed joins between scales. It is not yet a fluid flow.',
      evidence: [T171, T71, GAPS, passage('Calibration of the coupled equations, §1.6', 6, 'L441-L462')],
      detail: {
        moves: [
          {
            id: 'cal-match',
            kind: 'construction',
            title: 'Match a scale to itself',
            ref: 'Thm 15.1',
            statementNodeId: 'th-rc',
            obstacle: 'The field sent to the next scale must equal, in rescaled units, the field that was received. Correcting a mismatch changes the side motion on which the early field depends.',
            idea: tex`Start from the matched layer of [III, Theorem 18.1]. Alternate two corrections, using the inverse of [III, Theorem 18.5]: first repair the mismatch, then reread the side motion and update the early field. In this order each round shrinks the combined error by a factor $\lambda+2P_*\mu$, where $\lambda$ is a negative power of $n$, $\mu$ a negative power of $V$, and $P_*$ a fixed power of $n$.`,
            outcome: tex`A viscous evolution whose incoming and outgoing fields agree from one scale to the next to within $V^{-K}$.`,
            evidence: [T151, passage('One round of corrections, equation (15.7)', 170, 'L14068-L14110')]
          },
          {
            id: 'cal-open',
            kind: 'claim',
            title: 'Solve with the loop open',
            ref: 'Lemma 7.2',
            statementNodeId: 'lem-gl-open',
            obstacle: 'Each scale receives fields from older and younger scales, so the linearized equations are coupled over all scales.',
            idea: tex`Cut the loop in two places. Treat the sensitive list $x$ and the correction $u$ as independent inputs. What remains can be solved by convergent series: for instance, an effect passed up through $m$ generations acts only during a time of order $n^{-2m}$. Theorem 13.1 checks the one-scale bounds this needs, using the signed pressure response of Paper III.`,
            outcome: tex`For given $x$ and $u$, all fields and arriving packets are determined, with a bound uniform in the number of scales.`,
            evidence: [L72, T131, DELAYS]
          },
          {
            id: 'cal-law',
            kind: 'construction',
            title: 'Write the prediction rule',
            ref: 'Prop. 7.6',
            statementNodeId: 'prop-gl-feedback',
            obstacle: tex`The true system needs $x=Xk$. An error can be amplified by a large gain at each scale, and the reading is one scale late.`,
            idea: tex`In the paper's model $x_{i+1}=Ax_i+b_i+f_{i+1}$ with reading $y_i=x_{i-1}$, the correction $b_i=-A(Ay_i+b_{i-1})$ gives $x_{i+1}=Af_i+f_{i+1}$. The error is amplified once and never again. The real rule does the same with matrices and finitely many past readings and corrections.`,
            outcome: tex`A rule with finite memory under which the closed linear equations have a bounded inverse.`,
            evidence: [P76, L75, GAPS]
          },
          {
            id: 'cal-install',
            kind: 'claim',
            title: 'Install it and keep the margin',
            ref: '§17.6',
            obstacle: 'The rule is stored in vorticity, and that vorticity produces velocity. The rule was designed for a system without it.',
            idea: tex`Prepare alternative settings in advance, and choose among them so that responses to the same inputs change very little (Theorem 16.2). The observation estimate holds for readings up to $2h_0$ in the reference experiment, up to $3h_0/2$ after the readings are tuned, and up to $h_0$ after installation, where $h_0$ is the final threshold.`,
            outcome: 'The observation estimate and the stable inverse both hold for the system with its own rule installed.',
            evidence: [INSTALL, MARGIN, T162, L161]
          }
        ],
        transitions: [
          {
            id: 'cal-t1',
            from: ['cal-match'],
            to: 'cal-open',
            kind: 'constructs',
            label: 'a repeating reference',
            question: 'What is being linearized?',
            explanation: 'Stability is always measured around something. The matching step supplies a state that is the same at every scale, in that scale’s own units. Linearizing there gives equations that are unchanged when the scale index is shifted, which is the setting of Theorem 7.1. Inside each scale the fields still vary in time.',
            evidence: [T151, T71, passage('The order of the proof of Theorem 17.1', 187, 'L15517-L15527')]
          },
          {
            id: 'cal-t2',
            from: ['cal-open'],
            to: 'cal-law',
            kind: 'applies',
            label: 'add the readings',
            question: 'Where does the measurement enter?',
            explanation: tex`The open equations turn inputs $(x,u)$ into a response $Xk$ and a reading $y$. Suppose every test on a finite window with a tiny reading has small $Xk$. This is the observation estimate of §§8–11. An extension argument (Hahn–Banach) then gives a matrix that estimates $Xk$ from $y$ with small error, and the rule uses this estimate. Testing inputs one at a time would not be enough, because two of them could cancel in the reading.`,
            evidence: [L75, P76, passage('Equation (7.9) and the remark after it', 45, 'L3553-L3567')]
          },
          {
            id: 'cal-t3',
            from: ['cal-open', 'cal-law'],
            to: 'cal-install',
            kind: 'applies',
            label: 'compare equal inputs',
            question: 'Why is installing the rule not circular?',
            explanation: tex`The open system at the new setting has its own inverse, proved without any observation. Take the responses found at the old setting, insert them into the new equations, and measure the defect. The new inverse turns a small defect into a small change of reading (Lemma 16.1). So the observation estimate passes to the new setting, and then the stability of the rule passes too, as a small perturbation.`,
            evidence: [L161, INSTALL, passage('Calibration of the coupled equations, §1.6', 6, 'L441-L462')]
          }
        ]
      }
    },
    {
      id: 'history',
      kind: 'claim',
      title: 'Bound the drift at any stop.',
      ref: 'Thm 18.1',
      statementNodeId: 'th-gp',
      obstacle: 'Linear stability concerns tiny changes of an idealized system. The comparison system now lets packets produce their real velocities and allows an outside velocity error. Even a bounded loss at each new scale would add up to disaster.',
      idea: tex`Use the stable inverse once, on the whole history up to the stop, and not once per scale. Let $D$ be the distance from the reference, $E$ the velocity error coming from outside, and $\varepsilon$ the small built-in defects. Everything nonlinear is at most quadratic in $D$.`,
      outcome: tex`$D\le C_0(\varepsilon+E+D^2)$, with $C_0$ independent of the stopping time and the number of scales. On histories where $D$ and $E$ pass their tests, this gives $D\le2C_0(\varepsilon+E)$, which is less than half the size allowed for $D$.`,
      remaining: tex`The velocity error $E$ of the true fluid has to be shown small.`,
      evidence: [T181, L184, PROOF181, passage('Why the inverse is used once, opening of §18', 198, 'L16427-L16439')]
    },
    {
      id: 'recover',
      kind: 'claim',
      title: 'Get velocity from curl.',
      ref: 'Thm 19.1',
      statementNodeId: 'th-gh',
      obstacle: tex`Let $v$ be the true velocity and $F$ the one predicted by the comparison. Only the unexplained curl $\eta=\operatorname{curl}(v-F)$ is tracked. A curl bound cannot see a nearly constant velocity far away, and the energies of the initial velocities have no common bound.`,
      idea: tex`Split $v-F$ by frequency. The high frequencies follow from $\eta$ by the Biot–Savart formula. For the low frequencies use the Navier–Stokes equation for the smoothed velocity itself, over the whole elapsed time.`,
      outcome: tex`If $\eta$ is at most $h$ in the units of each scale, and the initial velocity is within $h$ of the center, then $v-F$ is at most a fixed cost times $h^{3/5}$ in those units. The outside error $E$ then passes its test with room.`,
      remaining: tex`A bound on $\eta$ that survives every transfer.`,
      evidence: [T191, L194, P197, INCIDENT]
    },
    {
      id: 'renew',
      kind: 'claim',
      title: 'Renew the unseen error.',
      ref: 'Thm 20.1',
      statementNodeId: 'th-gv',
      obstacle: tex`The feedback controls finitely many quantities. The leftover curl $\eta$ has infinitely many degrees of freedom that no reading sees, and the unstable stage could amplify it.`,
      idea: tex`Keep two bounds on $\eta$ when a region is entered: a modest one everywhere in the region, and a far smaller one on a protected ball inside it. At two moments in each cycle, hand part of $\eta$ over to the comparison field. The fluid does not change. Only the bookkeeping does.`,
      outcome: tex`In the units of each scale, the bounds $e^{-2X}$ on the whole region and $e^{-Y}$ on the protected ball, with $Y$ much larger than $X$, return at the next scale with an extra factor $\tfrac12$.`,
      remaining: 'These are conditional estimates, valid while the tests hold. They have to be combined without circular reasoning.',
      evidence: [T201, passage('Why both bounds improve, after Theorem 20.1', 225, 'L18535-L18550'), passage('The two bounds at each entrance, §1.6', 6, 'L474-L486')],
      detail: {
        moves: [
          {
            id: 'renew-enter',
            kind: 'claim',
            title: 'Enter with two bounds',
            ref: 'Eq. (20.1)',
            obstacle: 'One bound cannot do both jobs. The unexplained curl grows on the way to the next region, and after that growth it must be as small as at the start.',
            idea: tex`Ask for $e^{-2X}$ on the whole incoming region and its collar, and $e^{-Y}$ on a protected ball. Here $X$ and $Y$ grow like powers of $n$, with $X=o(Y)$.`,
            outcome: 'Both bounds hold at the first entrance, with a factor one half to spare, for all initial velocities close enough to the center.',
            evidence: [T201, passage('The ordering of sizes, equation (20.2)', 225, 'L18552-L18575'), passage('Initialization of the induction, §20.6', 237, 'L19575-L19627')]
          },
          {
            id: 'renew-first',
            kind: 'construction',
            title: 'Clear a clean ball',
            ref: 'Eq. (20.14)',
            obstacle: 'The next region will be filled by material passing through a ball that receives packets from elsewhere in the current region. These packets bring larger errors.',
            idea: tex`The larger errors sit at the receiving sites. At the first handover, move $\eta$ at those sites into the comparison field, using cutoffs that keep it divergence free.`,
            outcome: tex`What remains in that ball comes only from the protected ball. It is at most $Ce^{X/16}e^{-Y}$, and on a smaller protected ball a constant times $e^{-Y}$.`,
            evidence: [passage('The first assignment, equations (20.14)–(20.15)', 238, 'L19653-L19676'), P207]
          },
          {
            id: 'renew-second',
            kind: 'construction',
            title: 'Empty the unstable core',
            ref: 'Eq. (20.17)',
            obstacle: 'The unstable shear that gives the system its gain would also amplify leftover curl in the core.',
            idea: tex`Just before that stage, hand over all of $\eta$ in the core. This slightly changes the state from which the shear starts, which is where the chamber estimates can accept a small change.`,
            outcome: tex`$\eta=0$ on a neighborhood of the core at that instant. Later it contains only tiny errors from cutoffs.`,
            evidence: [passage('The second assignment, equation (20.17)', 240, 'L19762-L19783'), passage('The two bounds at each entrance, §1.6', 6, 'L474-L486')]
          },
          {
            id: 'renew-return',
            kind: 'claim',
            title: 'Return both bounds',
            ref: 'Eqs. (20.18)–(20.19)',
            obstacle: tex`The protected ball must return at the same accuracy $e^{-Y}$ that it started with. Here mere smallness of the starting error is not enough.`,
            idea: tex`The new wide region inherits an error near $e^{-Y}$, far below its target $e^{-2X}$. For the new protected ball, follow the fluid backward over the full cycle. In local units this map shrinks areas, and vorticity transforms accordingly, which gives a factor $n^{-3d/2}$ with $d>0$ fixed.`,
            outcome: 'Both bounds hold at the next entrance with a factor one half to spare.',
            evidence: [RETURN, P207, node('lem-gvalignment', 'Lemma 20.5')]
          }
        ],
        transitions: [
          {
            id: 'renew-t1',
            from: ['renew-enter'],
            to: 'renew-first',
            kind: 'bounds',
            label: 'follow paths backward',
            question: 'How is the curl tracked up to the handover?',
            explanation: tex`Given the true velocity, $\eta$ solves a linear equation of transport, stretching and diffusion. Its value at a point is estimated by following slightly random paths backward to the entrance. Proposition 20.7 shows that, away from the receiving sites, such paths come from the protected ball or from a region that the packet operations have cleaned.`,
            evidence: [P207, node('lem-gvback', 'Lemma 20.3'), node('phys-drift', 'Lemma 19.8')]
          },
          {
            id: 'renew-t2',
            from: ['renew-first'],
            to: 'renew-second',
            kind: 'transforms',
            label: 'same fluid, new books',
            question: 'Is anything done to the fluid at a handover?',
            explanation: tex`No. The sum of the comparison curl and $\eta$ is unchanged, and so is the true velocity. Each handover has to be small enough for the comparison system to accept. The paper checks this from data arriving before the handover, by interpolating between the size of $\eta$ and bounds on its derivatives.`,
            evidence: [passage('The regularity test for an assignment, equation (20.16)', 239, 'L19678-L19704'), ORDER]
          },
          {
            id: 'renew-t3',
            from: ['renew-first', 'renew-second'],
            to: 'renew-return',
            kind: 'applies',
            label: 'two separate routes',
            question: 'Why do two handovers suffice?',
            explanation: tex`The material that fills the next region travels along the side, from the ball cleared at the first handover, and avoids the main operations. The second handover protects the core of the current region through its unstable stage, so that the whole parent region keeps its bounds while the child forms. The two estimates overlap in collars, and neither assumes the other on its boundary.`,
            evidence: [P207, node('lem-gvalignment', 'Lemma 20.5'), RETURN, passage('The main chamber, §20.7.2', 239, 'L19731-L19797')]
          }
        ]
      }
    },
    {
      id: 'realize',
      kind: 'construction',
      title: 'Run every transfer in one flow.',
      ref: 'Thm 21.1',
      statementNodeId: 'th-gz',
      obstacle: 'Each estimate assumes the tests that another one proves. Also, when the bookkeeping changes at an instant, a quadratic inequality alone cannot rule out a jump to a large error.',
      idea: 'Choose all parameters once, before saying how many transfers will happen. Then advance in time. At each change, estimate the arriving state from the past alone, make the change, update the fields, and only then test the new velocity error.',
      outcome: tex`At one viscosity $\nu_0$, a smooth velocity $a_0$ and a neighborhood of it, given by bounds on finitely many derivatives. Every smooth finite-energy initial velocity in that neighborhood makes every finite number of transfers, with the same constants.`,
      remaining: 'Endless copying still has to be turned into a singularity.',
      evidence: [T211, P212, ARRIVAL, PAST],
      detail: {
        moves: [
          {
            id: 'real-params',
            kind: 'construction',
            title: 'Fix parameters in order',
            ref: 'Prop. 21.2',
            statementNodeId: 'slot-choices',
            obstacle: 'Many estimates each ask for some quantity to be large compared with another. The demands could go in a circle.',
            idea: tex`Order them. First bound what the stable inverse costs, then set the allowed drift, then the allowed velocity error, then the allowed leftover curl. Fix all exponents, polynomial degrees, memory lengths and the number of older scales. Only then take $n$ large.`,
            outcome: 'One set of parameters under which each test improves by a factor of at least two. No choice depends on the last scale.',
            evidence: [P212, passage('The order of the three thresholds, §21.1', 243, 'L20069-L20088')]
          },
          {
            id: 'real-launch',
            kind: 'construction',
            title: 'Write the initial velocity',
            ref: 'Lemma 19.2',
            statementNodeId: 'lem-gh-init',
            obstacle: 'The repeating reference has infinitely many older scales. A real flow starts at time zero.',
            idea: 'Keep finitely many older layers, the packets arriving at the first active scale, and a smooth field standing in for everything older. The effect of the missing scales is small, and in the oldest scale’s units the whole evolution is very short.',
            outcome: tex`A smooth finite-energy velocity $a_0$. Nearby smooth initial velocities use the same comparison fields at time zero, so their difference from $a_0$ counts as error.`,
            evidence: [L192, passage('The initial velocity, §21.2', 250, 'L20638-L20662'), passage('Omitting the remote past, §7.6.2', 48, 'L3774-L3811')]
          },
          {
            id: 'real-arrive',
            kind: 'claim',
            title: 'Cross each operation safely',
            ref: '§21.2.1',
            obstacle: 'Just after a change, the new velocity error is unknown. Assuming it is small would be circular.',
            idea: 'Work in a fixed order. Use the past to bound the arriving state. Make the cuts and handovers, whose sizes are also bounded from the past. Update the fields from oldest to youngest and back. Then compute the new velocity error.',
            outcome: 'All tests hold on both sides of every operation, with room to spare.',
            evidence: [ARRIVAL, L184, LASTOP]
          },
          {
            id: 'real-continue',
            kind: 'claim',
            title: 'Move on to the next one',
            ref: '§21.2.2',
            obstacle: 'The true solution might break down partway through a transfer.',
            idea: tex`While the tests hold, the speed near scale $\ell_i$ is at most $P/\ell_i$, for a constant $P$. After finitely many transfers this is finite everywhere, and a solution with bounded speed can be continued.`,
            outcome: 'The flow and the comparison go on through every finite number of transfers.',
            evidence: [PAST, L193, L194, L23]
          },
          {
            id: 'real-strain',
            kind: 'claim',
            title: 'Check clock and gradient',
            ref: 'Eq. (21.4)',
            obstacle: 'Upper bounds alone would also allow a flow that dies out quietly.',
            idea: tex`Early in each cycle the design prescribes a straining motion of definite size in the units of that scale. The true velocity differs from it by much less, so at some point its gradient is large.`,
            outcome: tex`In the cycle at scale $\ell_q$, the velocity gradient reaches size at least $1/(P\ell_q^2)$. The cycle lasts between $\ell_q^2/2$ and $2\ell_q^2$, and the active region moves by at most $P\ell_q$.`,
            evidence: [STRAIN, CLOCK]
          }
        ],
        transitions: [
          {
            id: 'real-t1',
            from: ['real-params'],
            to: 'real-launch',
            kind: 'constructs',
            label: 'then shrink the radius',
            question: 'How big is the neighborhood?',
            explanation: tex`Its radius $\rho$ is the only smallness choice made after all the parameters. It makes the initial curl error and the initial velocity error pass their tests. Since the tests do not depend on how many transfers follow, neither does $\rho$. Continuity through any given finite number of transfers would not suffice, since the radius could then shrink to zero.`,
            evidence: [passage('The choice of the radius, §21.2', 250, 'L20648-L20662'), passage('Why parameters come before the number of transfers, §1.3', 4, 'L290-L298')]
          },
          {
            id: 'real-t2',
            from: ['real-launch'],
            to: 'real-arrive',
            kind: 'applies',
            label: 'first tests pass',
            question: 'How does the induction in time start?',
            explanation: 'At time zero the true velocity and the comparison agree up to the allowed error, so every test holds with room to spare. From then on the three conditional theorems apply to each history that has passed so far. Theorem 18.1 improves the drift, Theorem 20.1 improves the leftover curl, and Theorem 19.1 improves the velocity error.',
            evidence: [TESTS, T191]
          },
          {
            id: 'real-t3',
            from: ['real-arrive'],
            to: 'real-continue',
            kind: 'applies',
            label: 'strict margins',
            question: 'Why can the history be extended?',
            explanation: 'The tests hold strictly just after an operation, and the quantities tested then change continuously until the next operation. So a short further stretch also passes. Its length may depend on where one is. This does no harm, because the bounds on speed prevent a stop at any finite stage and the improved bounds do not get worse.',
            evidence: [PAST, L184, L193]
          },
          {
            id: 'real-t4',
            from: ['real-continue'],
            to: 'real-strain',
            kind: 'bounds',
            label: 'design governs the flow',
            question: 'What does staying close to the design give?',
            explanation: 'On each cycle the true velocity is close to the prescribed one in the units of that scale. Whatever the design does robustly, the fluid also does. The gradient is read from the difference of velocities at two nearby points, so no derivative of a measured error is needed.',
            evidence: [STRAIN, node('prop-gp-tails', 'Proposition 18.3'), L194]
          }
        ]
      }
    },
    {
      id: 'localize',
      kind: 'claim',
      title: 'Add up the shrinking steps.',
      ref: 'Thm 3.2',
      statementNodeId: 'th-tr',
      obstacle: 'Passing every finite stage does not by itself say where or when the flow breaks down, or that it does.',
      idea: tex`The scales shrink at least geometrically, by a factor at most $2/n$. Times of order $\ell_q^2$ and movements of order $\ell_q$ therefore have finite sums. If the solution stayed smooth up to the limiting time, its gradient would be bounded, yet the gradient reaches order $\ell_q^{-2}$ in every cycle.`,
      outcome: tex`Breakdown exactly at $T=\lim s_q$ and at one point $z=\lim x_q$, where $s_q$ and $x_q$ are the time and place at which cycle $q$ starts. The speed is at most $C\bigl(1+1/(\sqrt{T-t}+|x-z|)\bigr)$.`,
      remaining: 'So far only for smooth finite-energy initial velocities near the center in several derivatives, and at one viscosity.',
      evidence: [T32, D31, PROOF32]
    },
    {
      id: 'conclude',
      kind: 'conclusion',
      title: 'Open balls of blowup data.',
      statementNodeId: 'th-main',
      obstacle: tex`The theorem asks for more: full balls in $H^3$ and $L^\infty$, where velocities may be rough or have infinite energy, a compactly supported center, and every viscosity $\nu>0$.`,
      idea: 'Rough data become smooth after a short time. The remaining limits are taken using the speed bound, which pins down the time and place of breakdown (Theorem 2.2).',
      outcome: tex`For every $\nu>0$, open balls of initial velocities around one smooth, compactly supported $a_*$. Each velocity in them breaks down at a single point, and the time and place vary Hölder continuously.`,
      remaining: 'Nothing within this paper, granted the results it quotes from papers I to III. The paper adds that, with a cited result of Tao, the center alone settles statement (C) of Fefferman’s formulation of the Navier–Stokes problem. That would be a negative answer to global regularity. No step here is described as computer-checked.',
      evidence: [T11, CLOSING, T22, passage('Consequence for Fefferman’s formulation, §1.1', 2, 'L118-L143')],
      detail: {
        moves: [
          {
            id: 'open-center',
            kind: 'construction',
            title: 'Choose viscosity and center',
            ref: 'Lemma 2.5',
            statementNodeId: 'lem-loc-compact',
            obstacle: tex`The construction works at one viscosity $\nu_0$, and its $a_0$ need not have compact support.`,
            idea: tex`If $u$ solves the equation at viscosity $\nu_0$, then $\lambda u(\lambda t,x)$ solves it at viscosity $\lambda\nu_0$. Smooth, compactly supported, divergence-free fields with any finite number of vanishing moments are dense, so one lies inside the neighborhood.`,
            outcome: tex`A compactly supported center $a_*$ at any chosen $\nu>0$, with its own neighborhood in several derivatives.`,
            evidence: [L25, PROOF22]
          },
          {
            id: 'open-smooth',
            kind: 'claim',
            title: 'Wait for smoothing',
            ref: 'Lemma 2.3',
            statementNodeId: 'lem-loc-mild',
            obstacle: 'A velocity close to the center only in maximum norm may have huge derivatives.',
            idea: tex`Let the flow run for a short time $\tau$. Two flows with bounded speed that start close in maximum norm are close in every derivative at time $\tau$.`,
            outcome: tex`Every finite-energy velocity in a small $L^\infty$ ball enters the smooth neighborhood at time $\tau$, and so breaks down with common bounds.`,
            evidence: [L23, PROOF22]
          },
          {
            id: 'open-events',
            kind: 'claim',
            title: 'Compare two breakdowns',
            ref: 'Prop. 2.4',
            statementNodeId: 'prop-loc-event',
            obstacle: 'Solutions that start close can drift apart without control near a singularity.',
            idea: tex`At time $h$ before the earlier breakdown, the first flow must have speed of order $h^{-1/2}$ somewhere near its singular point. Up to then the difference between the flows has grown by at most a power of $1/h$. If the flows start close enough, the second flow is also fast there, so its own singularity must be near.`,
            outcome: tex`The two breakdown times differ by $O(h)$ and the places by $O(\sqrt h)$, where $h$ is a power of the initial distance. The class of all velocities with common bounds is closed under weak-$*$ limits.`,
            evidence: [P24, passage('The comparison of two events, equations (2.7)–(2.8)', 13, 'L896-L971')]
          },
          {
            id: 'open-limit',
            kind: 'claim',
            title: 'Drop the finite energy',
            ref: 'Proof of Thm 2.2',
            obstacle: tex`A velocity in the $L^\infty$ ball may not decay at infinity, so it can have infinite energy.`,
            idea: tex`Approximate it by compactly supported divergence-free fields of no larger maximum norm around the center. These lie in the finite-energy part of the ball. Pass to the weak-$*$ limit.`,
            outcome: tex`The whole $L^\infty$ ball breaks down in the stated way. It contains an $H^3$ ball, because $H^3$ embeds in $L^\infty$.`,
            evidence: [PROOF22, L25, P24]
          }
        ],
        transitions: [
          {
            id: 'open-t1',
            from: ['open-center'],
            to: 'open-smooth',
            kind: 'applies',
            label: 'neighborhood to aim at',
            question: 'Why does a ball in a weaker norm work?',
            explanation: tex`The neighborhood from the construction is open in a norm with many derivatives. The flow from $a_*$ itself stays inside it for a short time. Smoothing then brings a whole $L^\infty$ ball of initial velocities into it by time $\tau$. Restarting there shifts the breakdown time by $\tau$ and changes only constants.`,
            evidence: [PROOF22, L23]
          },
          {
            id: 'open-t2',
            from: ['open-smooth'],
            to: 'open-events',
            kind: 'applies',
            label: 'common bounds',
            question: 'What do the common bounds allow?',
            explanation: 'After smoothing, all finite-energy velocities in the ball satisfy the same speed bound with the same constants. That is the only hypothesis of Proposition 2.4. It gives the continuity of time and place, and it also shows that a limit of such velocities again breaks down and does not merely become large.',
            evidence: [P24, PROOF22]
          },
          {
            id: 'open-t3',
            from: ['open-events'],
            to: 'open-limit',
            kind: 'transforms',
            label: 'the class is closed',
            question: 'Why does the limit still break down?',
            explanation: 'Breakdown times and places of the approximations converge, by the comparison. Before the limiting time the flows converge, and the points of high speed stay in a bounded set, so the limit flow also has unbounded speed there. This is why infinite-energy velocities inherit the conclusion.',
            evidence: [passage('Closedness under weak-* limits, proof of Proposition 2.4', 14, 'L973-L998'), PROOF22]
          }
        ]
      }
    }
  ],

  transitions: [
    {
      id: 't-sense',
      from: ['tools'],
      to: 'sense',
      kind: 'constructs',
      label: 'packets as instruments',
      question: 'How can a fluid measure itself?',
      explanation: tex`Paper I supplies packets whose strengths act like stored numbers, and Paper II supplies the motions in the side region. This paper uses them as sources and receivers. What is new here is the inverse problem: showing that the readings determine the sensitive part of the incoming velocity, for every combination of errors at once.`,
      evidence: [SHEAR, T101, T91, passage('The prescribed motions quoted from [II], §9.1', 62, 'L4902-L4906')]
    },
    {
      id: 't-calibrate',
      from: ['tools', 'sense'],
      to: 'calibrate',
      kind: 'applies',
      label: 'actuator and sensor',
      question: 'What does the feedback loop need?',
      explanation: tex`It needs a way to act and a way to see. Paper III gives the action: a pressure response of known sign, and strong enough to cancel a predicted error. The observation theorems give the reading. Theorem 7.1 then asks for two checks, bounds for a single scale and the observation estimate for the coupled equations. Section 17 makes both, at the setting that is finally used.`,
      evidence: [T71, T131, MARGIN, passage('The two checks required, after Theorem 7.1', 40, 'L3158-L3164')]
    },
    {
      id: 't-history',
      from: ['calibrate'],
      to: 'history',
      kind: 'applies',
      label: 'one inverse for the whole past',
      question: 'Why do errors not pile up with each scale?',
      explanation: tex`The inverse from Theorem 17.1 has a bound that does not grow with the number of scales. For a history stopped partway, extend the error terms by zero, solve on the full range, and restrict. The equations use only the past, so the restriction is the true solution. Adding the quadratic terms gives an inequality for the whole history in one step.`,
      evidence: [PROOF181, PREFIX, T171]
    },
    {
      id: 't-recover',
      from: ['history'],
      to: 'recover',
      kind: 'transforms',
      label: 'use the true velocity',
      question: 'How does the real fluid enter?',
      explanation: tex`Theorem 18.1 allows an arbitrary outside velocity error $E$. Now define $E$ as the true velocity minus the predicted one. Each comparison region is then carried exactly by the true flow, and no force or internal wall is left. The remaining question is whether this particular $E$ is small, which Theorem 19.1 reduces to the leftover curl.`,
      evidence: [INCIDENT, T191, passage('The incident error, equations (19.3)–(19.4)', 213, 'L17580-L17609')]
    },
    {
      id: 't-renew',
      from: ['history'],
      to: 'renew',
      kind: 'reduces',
      label: 'what readings miss',
      question: 'What does the feedback leave open?',
      explanation: tex`Theorem 18.1 controls the coupled variables of the comparison. It says nothing about the curl outside the comparison, which obeys its own linear equation carried by the true flow. Theorem 20.1 uses the chamber estimates of Theorem 18.1, and the speed bounds and source estimates of §19, on the past history. It needs no test of the new velocity error at a handover.`,
      evidence: [T201, T181, passage('The infinite-dimensional error, opening of §20', 224, 'L18479-L18486'), ORDER]
    },
    {
      id: 't-realize',
      from: ['history', 'recover', 'renew'],
      to: 'realize',
      kind: 'applies',
      label: 'three bounds close up',
      question: 'Why is the combination not circular?',
      explanation: tex`Drift needs a small velocity error, the velocity error needs small curl, and the curl estimate needs a history on which the tests hold. Each theorem takes the tests up to a given time and returns bounds better by a factor of two. Only the past is used.

The thresholds are set in the same order: first drift, then velocity, then curl. At an instant of change the curl is settled first, from arriving data, and the velocity error is computed last.`,
      evidence: [TESTS, ARRIVAL, IMPROVE, P212]
    },
    {
      id: 't-localize',
      from: ['realize'],
      to: 'localize',
      kind: 'applies',
      label: 'Meets the criterion',
      question: 'Why does endless copying force a singularity?',
      explanation: tex`Section 3 states a criterion, Definition 3.1, about a single solution and its finite histories. It never mentions packets or feedback. Theorem 21.1 says that the flow from every smooth initial velocity near $a_0$ meets the criterion, with the same constants.

The criterion needs bounds in both directions. Upper bounds on speed prevent a breakdown before the limiting time. Lower bounds on the gradient prevent a smooth continuation past it.`,
      matchHeads: ['Shown in §21', 'Required by Definition 3.1'],
      matches: [
        {
          supplied: 'The initial tests hold strictly, and a history that passes between operations passes strictly and extends a little further',
          required: 'Item 1: strict margins at the start and between operations, short extension, and agreement of two passing records',
          note: 'Agreement comes from uniqueness of the comparison evolution.',
          evidence: [PAST, L193, D31]
        },
        {
          supplied: 'At each operation the arriving state passes, and after the ordered updates the new state passes with room',
          required: 'Item 2: arrival at a finite phase, and passage through the next operation',
          evidence: [ARRIVAL, L184, D31]
        },
        {
          supplied: tex`$\ell_{i+1}/\ell_i$ lies between $1/(2n)$ and $2/n$`,
          required: tex`Item 3: the same bounds, for a fixed $n>2$`,
          evidence: [CLOCK, D31]
        },
        {
          supplied: tex`In cycle $q$, physical time runs at a rate between $\tfrac12\ell_q^2$ and $2\ell_q^2$, and $|x_{q+1}-x_q|\le P\ell_q$`,
          required: 'Item 3: the same bounds on clock and position',
          evidence: [CLOCK, D31]
        },
        {
          supplied: tex`Nested shells that cover space, with speed at most $P/\ell_i$ on shell $i$, which lies within $P\ell_i$ of $x_q$ unless it is the oldest`,
          required: 'Item 4: a cover of space with the same speed and distance bounds',
          note: 'The oldest shell is unbounded, and no distance bound is asked of it.',
          evidence: [CLOCK, L194, D31]
        },
        {
          supplied: tex`The symmetric part of $\nabla v$ reaches $1/(P\ell_q^2)$ at some time in each cycle, by (21.4)`,
          required: tex`Item 4: $\|\nabla v\|_\infty\ge1/(P\ell_q^2)$ at some phase of each completed cycle`,
          evidence: [STRAIN, D31]
        }
      ],
      conclusion: tex`So Theorem 3.2 applies to every smooth initial velocity near $a_0$. The constants do not depend on the number of transfers, and therefore the breakdown times and places obey common bounds over the whole neighborhood.`,
      evidence: [T211, T32, CLOSING]
    },
    {
      id: 't-conclude',
      from: ['localize'],
      to: 'conclude',
      kind: 'applies',
      label: 'uniform over a neighborhood',
      question: 'How does one neighborhood become full open balls?',
      explanation: tex`Theorem 3.2 gives the speed bound with common constants for all smooth velocities near $a_0$ in finitely many derivatives. That is Definition 2.1, uniform localization, and it is the only input of Theorem 2.2. The rest is general theory of the equation: short-time smoothing, a comparison of two breakdowns, and limits. Nothing about the cascade is used again.`,
      evidence: [CLOSING, D21, T22, T32]
    }
  ],

  traces: [
    {
      id: 'eta',
      name: 'Leftover curl η',
      about: tex`The part of the true vorticity that the comparison does not explain, $\eta=\operatorname{curl}(v-F)$. A selection of the places where it is defined, moved and bounded.`,
      stops: [
        { moveId: 'recover', note: tex`Defined, and shown to control the velocity error: size $h$ in $\eta$ costs about $h^{3/5}$ in velocity.`, evidence: [INCIDENT, L194] },
        { moveId: 'renew-enter', note: tex`Two bounds on entry: $e^{-2X}$ on the region, $e^{-Y}$ on the protected ball.`, evidence: [T201] },
        { moveId: 'renew-first', note: 'Larger errors at the receiving sites are handed to the comparison.', evidence: [passage('The first assignment, equations (20.14)–(20.15)', 238, 'L19653-L19676')] },
        { moveId: 'renew-second', note: tex`Set to zero on the core just before the unstable stage.`, evidence: [passage('The second assignment, equation (20.17)', 240, 'L19762-L19783')] },
        { moveId: 'renew-return', note: 'Both entry bounds are recovered at the next scale, halved.', evidence: [RETURN] },
        { moveId: 'real-launch', note: tex`At time zero, $\eta$ is the curl of the difference between the chosen initial velocity and $a_0$.`, evidence: [passage('The initial velocity, §21.2', 250, 'L20648-L20662')] }
      ]
    },
    {
      id: 'uniform',
      name: 'Never counting the transfers',
      about: 'Why no bound depends on how many scales have been made. This is what separates a stable cascade from continuity through a fixed number of steps.',
      stops: [
        { moveId: 'cal-open', note: 'Effects passed between distant scales decay, so the open equations are solved with a bound for any number of scales.', evidence: [L72] },
        { moveId: 'cal-install', note: 'The closed system keeps such a bound on every stopped history.', evidence: [T171, INSTALL] },
        { moveId: 'history', note: 'That bound is used once on the whole past, not once per scale.', evidence: [PROOF181] },
        { moveId: 'renew', note: 'The two curl bounds come back at full strength, so they can be reused forever.', evidence: [T201] },
        { moveId: 'real-params', note: 'All parameters are fixed before the number of transfers is mentioned.', evidence: [P212] },
        { moveId: 'localize', note: 'Uniform constants give a limiting time and place, with common bounds.', evidence: [T32, reading('The thread through these steps is our selection, following the paper’s remarks in §1.3')] }
      ]
    }
  ]
}
