// The strategy of "Vacuum gravitational collapse I: Failure of weak and strong cosmic censorship in vacuum" (openai/math,
// December 2026). Model-written and checked against the TeX, mainly the introduction (main.tex, L158–787), the arguments
// of §§2–7 (L788–4317) and the closing proof of Theorems A and B (§8, L4327–4408). Of the technical part (§§11–20) only the
// passages cited here were read. Papers II–IV of the same series are used as inputs; their proofs were not checked here.
// Statement text is never repeated: it comes from the digest through `nodeId`. Prose is editorial; every entry points at
// what it rests on. Bump `version` when ids change.
import type { Evidence, Strategy } from '../strategy'

const tex = String.raw
const node = (nodeId: string, locator: string): Evidence => ({ basis: 'paper', nodeId, locator })
const passage = (locator: string, lines: string): Evidence => ({ basis: 'paper', locator, sourceRef: `main.tex#${lines}` })
const reading = (locator: string): Evidence => ({ basis: 'interpretation', locator })

const TA = node('thm-main', 'Theorem A')
const TB = node('thm-incoming', 'Theorem B')
const P21 = node('prop-passage', 'Proposition 2.1')
const L22 = node('lem-horizon-plaque', 'Lemma 2.2')
const L23 = node('lem-horizon-gate', 'Lemma 2.3')
const L24 = node('lem-horizon-reset', 'Lemma 2.4')
const T31 = node('thm-causal-reduction', 'Theorem 3.1')
const L32 = node('lem-causal-tip', 'Lemma 3.2')
const L41 = node('lem-contact', 'Lemma 4.1')
const P51 = node('prop-calibration', 'Proposition 5.1')
const T62 = node('thm-launch', 'Theorem 6.2')
const P63 = node('prop-launch-news', 'Proposition 6.3')
const H71 = node('hyp-branch', 'Hypothesis 7.1')
const T72 = node('thm-futures', 'Theorem 7.2')
const L74 = node('lem-axis-rank', 'Lemma 7.4')
const L75 = node('lem-magnetic', 'Lemma 7.5')
const L76 = node('lem-einstein-immersion', 'Lemma 7.6')
const L77 = node('lem-immersion-count', 'Lemma 7.7')
const SCOPE = passage('Scope of the construction, §1.1', 'L239-L251')
const COMPANIONS = passage('Companion results, §10', 'L4654-L4660')
const CLOSING_PEAKS = passage('Closing proof, curvature in the common past, §8', 'L4343-L4362')
const CLOSING_CAUSAL = passage('Closing proof, exhaustion and visibility, §8', 'L4364-L4381')
const CLOSING_FUTURES = passage('Closing proof, futures of this development, §8', 'L4383-L4400')
const CLOSING_NEWS = passage('Closing proof of Theorem B, §8', 'L4402-L4408')
const WHOLE_SPHERE = passage('Why a whole sphere matters, §1.3', 'L568-L586')
const WINDING = passage('The signed curvature test, §5.2', 'L2309-L2343')
const COMPARISONS = passage('The comparison sequence, proof of Proposition 5.1', 'L2544-L2672')
const SMOOTH_APPROX = passage('The smooth approximation, proof of Proposition 5.1', 'L2676-L2756')
const OPEN_BALL = passage('Completion of the proof of Proposition 5.1', 'L2760-L2859')
const PASSAGE_END = passage('Completion of the proof of Proposition 2.1', 'L1289-L1360')
const PEAKS = passage('Equation (3.1) and the two emitters, §3.1', 'L1447-L1475')
const PART1 = passage('Proof of Theorem 3.1, Part 1', 'L1587-L1649')
const DIAMOND = passage('The compact diamond, proof of Theorem 3.1', 'L1625-L1649')
const LAUNCHES = passage('Launches reaching the tip, proof of Theorem 3.1', 'L1653-L1676')
const VISIBLE = passage('No black region, proof of Theorem 3.1', 'L1678-L1694')
const SIGNALS = passage('Signals from the two emitters, verification of the hypotheses', 'L23210-L23214')
const BAIRE = passage('Avoiding infinite-order coincidence, §7.3', 'L4072-L4125')

export const cosmicCensorship: Strategy = {
  manuscriptId: 'Vacuum-gravitational-collapse-I-Failure-of-weak-and-strong-cosmic-censorship-in-vacuum-December-30-2026',
  version: '1',
  question: 'Can gravity alone, from smooth initial data, form a singularity that is visible from far away and leaves the future undetermined?',
  target: tex`There is a nonempty open set of smooth, asymptotically flat vacuum data on $\mathbb R^3$ whose collapse forms no black hole. Light from arbitrarily large curvature reaches every direction at infinity. Yet infinity itself ends at a finite time, and the spacetime the data determine has a continuum of different smooth vacuum extensions.`,
  targetRef: 'Theorem A',
  form: 'Proof by construction',
  summary: 'Design a collapse that repeats at ever smaller scales, realize it with gravitational waves, and show that prediction ends at a boundary where spacetime can still be smooth.',
  reading: 'The figure follows a construction, so nothing is assumed for contradiction along the main line. The first four steps build the spacetime, the next two say what it implies. Papers II–IV of the same series supply many estimates for the building steps. The step about many futures does not use them.',

  moves: [
    {
      id: 'design',
      kind: 'construction',
      title: 'Design a repeating collapse.',
      ref: '§4, Prop. 5.1',
      statementNodeId: 'prop-calibration',
      obstacle: tex`Two things are needed at once. Extreme curvature must be able to signal a whole sphere of directions. And the outgoing boundary where prediction stops, a null surface called the face, must be crossable smoothly. Along the face the history runs through infinitely many rescalings, and even a slight gain of frequency at each one can destroy smoothness.`,
      idea: tex`Look for a geometry that repeats, up to scale, in a shrinking region and in an expanding one. Start from a model filled with massless particles, then replace the particles by gravitational waves. Tune the face so that its light rays run from one pole, the source, to the opposite pole, the sink. At the source, two nearby returning rays are made to merge. There the rays spread apart over the sphere without any growth of frequency.`,
      outcome: tex`A limiting periodic vacuum geometry with the required face. It also passes a curvature test: along one ray the Kretschmann scalar $\mathcal K=R_{abcd}R^{abcd}$ takes both signs.`,
      remaining: tex`This is a comparison geometry, not yet the evolution of any initial data. The wave construction and its stabilization are adapted from Papers III and IV.`,
      evidence: [P51, WHOLE_SPHERE, passage('From effective stress to the return of a single ray, §4.1', 'L1980-L2007'), L41, WINDING, passage('The periodic family, proof of Proposition 5.1', 'L2347-L2467'), SCOPE]
    },
    {
      id: 'evolve',
      kind: 'construction',
      title: 'Turn it into one stable evolution.',
      ref: 'Prop. 5.1',
      statementNodeId: 'prop-calibration',
      obstacle: tex`The periodic geometry is fed by radiation arriving at arbitrarily small scales. Its regularity is limited, and cutting that radiation off removes the input that keeps it stable. Gluing different periodic pieces together would add matter at the joins.`,
      idea: tex`Let the waves of a single solution produce the radiation needed next, just before it is needed. Use a sequence of slowly changing periodic geometries only to compute what the waves should be. Then show that errors shrink, so that nearby data behave the same way.`,
      outcome: tex`At every sufficiently late starting time, a small ball of smooth data evolves for all later time in the shrinking region and stays close to the design. A matching evolution exists in the expanding region.`,
      remaining: tex`In the expanding region an artificial source is still allowed, strictly beyond the face. It has to be removed.`,
      evidence: [P51, passage('The obstacle and the plan, opening of §5', 'L2152-L2166'), SMOOTH_APPROX, OPEN_BALL],
      detail: {
        moves: [
          {
            id: 'evolve-compare',
            kind: 'construction',
            title: 'Choose the comparison geometries',
            ref: 'Prop. 5.1, part 2',
            statementNodeId: 'prop-calibration',
            obstacle: tex`The two rays at the source must approach each other and still stay distinct. Any error of fixed size would in the end be larger than the gap between them.`,
            idea: tex`Keep the two rays slightly apart and close the gap very slowly. In stage $l$ the gap parameter is $d_e=b_*^2/l$, with $1\le b_*\le2$, while the wavelength is $h_l=2^{-b_Yl}$. Each stage lasts a very large number of cycles, and consecutive geometries differ by less than any power of $h_l$.`,
            outcome: tex`A periodic comparison for every cycle, converging to the limiting design. The waves needed next can be computed from it in less time than the stage lasts.`,
            evidence: [COMPARISONS, passage('Proposition 5.1, part 2', 'L2251-L2262'), passage('Stability through changes of wavelength, §1.5', 'L710-L719')]
          },
          {
            id: 'evolve-regenerate',
            kind: 'construction',
            title: 'Make waves that make waves',
            ref: '§5.4',
            obstacle: tex`The evolution must produce infinitely many different waveforms from one set of initial data.`,
            context: tex`The mechanism described in §5.4, with its details in the technical sections.`,
            idea: tex`Where several waves are focused together, their interaction emits a new wave. A change in flight time shifts a phase, so the focus also senses errors. Encode a finite program and its binary digits in wave amplitudes. Two sets of paths alternate: one supplies the current radiation while the other is prepared for the next wavelength.`,
            outcome: tex`A fixed finite program that supplies the spectra for all later interactions. Digits are restored at each update by $\Phi(z)=\frac43|z|^4-\frac13|z|^{16}$, which fixes $0$ and $1$ and has zero derivative at both.`,
            evidence: [passage('How waves generate the required radiation, §5.4', 'L2469-L2540'), passage('The finite program, proof of Proposition 5.1', 'L2651-L2661')]
          },
          {
            id: 'evolve-contract',
            kind: 'claim',
            title: 'Show that errors contract',
            ref: 'Prop. 5.1, part 3',
            statementNodeId: 'prop-calibration',
            obstacle: tex`A stage contains an enormous number of updates. An error that is tiny at each update could still add up to a disaster.`,
            idea: tex`After the four copies of each digit spectrum are aligned, the linearized update has size at most $\frac14$. The responses to all earlier errors therefore sum like a geometric series, however many updates there are.`,
            outcome: tex`A smooth approximate solution $U_*$ near the comparison geometries. What is left over in the equation and in the constraints is smaller than any fixed power of the wavelength.`,
            evidence: [SMOOTH_APPROX, passage('Proposition 5.1, part 3', 'L2263-L2267')]
          },
          {
            id: 'evolve-open',
            kind: 'claim',
            title: 'Pass to a ball of true solutions',
            ref: 'Prop. 5.1, parts 4–5',
            statementNodeId: 'prop-calibration',
            obstacle: tex`An approximate solution is not a solution, and the theorem asks for an open set of data, measured with finitely many derivatives.`,
            idea: tex`The linearized evolution decays, losing only a fixed power of the wavelength. Start within a high power of the wavelength of $U_*$. The quadratic terms are then smaller still, and the bound improves on itself. Small corrections make the initial constraints hold exactly.`,
            outcome: tex`Every smooth vacuum launch in the ball stays near the design for all later time in the shrinking region. Feedback stabilizes the expanding region, with any artificial source a fixed distance beyond the limiting face.`,
            evidence: [OPEN_BALL, passage('Proposition 5.1, parts 4 and 5', 'L2268-L2289')]
          }
        ],
        transitions: [
          {
            id: 'evolve-t1',
            from: ['evolve-compare'],
            to: 'evolve-regenerate',
            kind: 'applies',
            label: 'what to emit',
            question: 'How can the waves be known before the solution is?',
            explanation: tex`The comparison geometry stands in for the unknown solution. The response to a wave decays exponentially in time, so a limited window of one comparison is enough to compute the next input to the accuracy needed. Only finite accuracy is required for these amplitudes, while the geometric quantities are fixed exactly in each comparison.`,
            evidence: [passage('Two kinds of accuracy, proof of Proposition 5.1', 'L2545-L2547'), passage('Calculating the spectra, proof of Proposition 5.1', 'L2613-L2622')]
          },
          {
            id: 'evolve-t2',
            from: ['evolve-regenerate'],
            to: 'evolve-contract',
            kind: 'bounds',
            label: 'digits are restored',
            question: 'Why do the errors not build up?',
            explanation: tex`The map that restores digits has zero derivative at $0$ and at $1$, so small errors in a digit are suppressed at the next update. The paper proves this for the whole spectral functions that carry the digits, not only for their values, and for the response to a change of the input.`,
            evidence: [passage('The restoring polynomial, §5.4', 'L2521-L2533'), passage('Alignment and the bound 1/4, proof of Proposition 5.1', 'L2686-L2695')]
          },
          {
            id: 'evolve-t3',
            from: ['evolve-contract'],
            to: 'evolve-open',
            kind: 'transforms',
            label: 'correct what remains',
            question: 'What lets one ball of data work for all time?',
            explanation: tex`Two facts combine. The leftover error beats every power of the wavelength, and the linear evolution loses only a fixed power. So there is room to choose a starting distance that absorbs all losses. The same starting radius then works for bounds on any number of derivatives in the shrinking region.`,
            evidence: [passage('Linear decay, completion of the proof of Proposition 5.1', 'L2761-L2787'), passage('The nonlinear estimate, completion of the proof of Proposition 5.1', 'L2789-L2811')]
          }
        ]
      }
    },
    {
      id: 'passage',
      kind: 'construction',
      title: 'Cross the outgoing face.',
      ref: 'Prop. 2.1',
      statementNodeId: 'prop-passage',
      obstacle: tex`The face must be a complete sphere of light rays, with true vacuum on both sides. On the far side the evolution so far may contain an artificial source. Near the sink, estimates on all derivatives are not available.`,
      idea: tex`Prove smoothness in one patch around the source. Followed into the past, every ray of the face except one enters that patch after a finite time, so smoothness travels along the rays to the rest. Repair the far side separately, to a fixed number $r$ of derivatives.`,
      outcome: tex`A null surface $H$ with spherical sections. The metric continues across all of it as a vacuum metric with $r$ derivatives, and smoothly across $H\setminus\gamma_*$, where $\gamma_*$ is the one ray that stays near the sink.`,
      remaining: tex`Smoothness across $\gamma_*$ is left open. Nothing yet says that $H$ is where prediction must stop.`,
      evidence: [P21, WHOLE_SPHERE, passage('What the section proves, opening of §2', 'L790-L797')],
      detail: {
        moves: [
          {
            id: 'passage-graph',
            kind: 'construction',
            title: 'Find the face in the actual solution',
            ref: 'Lemma 2.2',
            statementNodeId: 'lem-horizon-plaque',
            obstacle: tex`The face is determined by its infinite past. At the source there is a direction with no contraction at all in the limit, so the usual fixed-point argument does not select a surface.`,
            idea: tex`First pick one orbit near the source that no higher nearby orbit accompanies into the past. Prescribe a disk of rays around it. Transport that disk along the light rays, which contracts errors in the remaining directions.`,
            outcome: tex`A unique null surface whose earlier side has finite past in the expanding region. That side is vacuum, because the artificial source lies beyond the surface.`,
            evidence: [L22, passage('The graph of a vacuum launch, §2.2', 'L1011-L1048')]
          },
          {
            id: 'passage-gate',
            kind: 'construction',
            title: 'Isolate the source',
            ref: 'Lemma 2.3',
            statementNodeId: 'lem-horizon-gate',
            obstacle: tex`Rays near the sink gain frequency, so bounds on many derivatives fail there. Deleting the sink alone does not help, since other rays spend arbitrarily long near it.`,
            idea: tex`Move the outer boundary of the region. Put it just beyond the face near the source, and just before the face everywhere else. Choose it spacelike, so that everything leaves through it.`,
            outcome: tex`A smaller region in which the source is the only light ray trapped for all time.`,
            evidence: [L23, passage('Isolating the orbit of zero frequency growth, §2.3', 'L1052-L1064')]
          },
          {
            id: 'passage-smooth',
            kind: 'claim',
            title: 'Prove smoothness and spread it',
            ref: '§2.3',
            obstacle: tex`The bounds from the infinite past control only a fixed number of derivatives.`,
            context: tex`Two arguments in §2.3, after Lemma 2.3.`,
            idea: tex`At the source the average frequency gain is zero, so high-frequency waves decay at every order of differentiation. This gains one derivative at a time. Then trace any other ray of the face back until it is inside the smooth patch.`,
            outcome: tex`One and the same solution is smooth near every point of $H$ off $\gamma_*$.`,
            evidence: [passage('Smoothness on the smaller annulus, §2.3', 'L1144-L1196'), passage('From the source to a regular generator, §2.3', 'L1198-L1210')]
          },
          {
            id: 'passage-collar',
            kind: 'construction',
            title: 'Repair the far side',
            ref: 'Lemma 2.4',
            statementNodeId: 'lem-horizon-reset',
            obstacle: tex`The time needed to reach the smooth patch grows without bound near $\gamma_*$. Extending the spacetime outward needs true vacuum data past the whole sphere, by a definite width.`,
            idea: tex`Once per period, correct the data beyond the face and keep a thin strip unchanged. Let the strips get thinner by a fixed ratio into the past. The errors then add up to something as small as desired.`,
            outcome: tex`Vacuum with finitely many derivatives across all of $H$ in the expanding region, with a fixed width at the last cut. The smooth source patch is never touched, so smoothness off $\gamma_*$ survives.`,
            evidence: [L24, passage('Summing the errors over all periods, §2.4', 'L1268-L1285')]
          },
          {
            id: 'passage-infinity',
            kind: 'construction',
            title: 'Follow the face to infinity',
            ref: 'End of §2',
            obstacle: tex`The repaired solution stops well before infinity. The face has to reach infinity along a full sphere, and smoothness must hold up to the endpoints.`,
            context: tex`The completion of the proof of Proposition 2.1.`,
            idea: tex`Build a reference exterior in which the face and null infinity are two null sheets meeting in a sphere. Nearby data keep this picture. Glue the exterior to the repaired solution along a spacelike cut.`,
            outcome: tex`$H$ meets every ray of null infinity across a full sphere, the last cut. The smooth extension reaches the last cut in every direction except possibly that of $\gamma_*$.`,
            evidence: [PASSAGE_END, P21]
          }
        ],
        transitions: [
          {
            id: 'passage-t1',
            from: ['passage-graph'],
            to: 'passage-gate',
            kind: 'applies',
            label: 'source and sink',
            question: 'What does the shape of the face give?',
            explanation: tex`On the face, rays leave the source and approach the sink. Backwards in time every ray but one runs to the source. So a boundary that passes beyond the face only near the source keeps exactly the part of the face from which the rest can be reached.`,
            evidence: [L22, L23]
          },
          {
            id: 'passage-t2',
            from: ['passage-gate'],
            to: 'passage-smooth',
            kind: 'bounds',
            label: 'no frequency gain',
            question: 'Why does one trapped ray make the difference?',
            explanation: tex`The growth rate of waves with $j$ derivatives is bounded, up to small slack, by $-1+(j-\frac12)\bar\nu$, where $\bar\nu$ is the average frequency gain along trapped rays. At the sink $\bar\nu>0$, so the bound fails for large $j$. In the smaller region the source is the only trapped ray and $\bar\nu=0$, so the rate is negative for every $j$.`,
            evidence: [passage('The growth exponent, §2.3', 'L1052-L1064'), passage('Smoothness on the smaller annulus, §2.3', 'L1144-L1149')]
          },
          {
            id: 'passage-t3',
            from: ['passage-graph', 'passage-gate'],
            to: 'passage-collar',
            kind: 'constructs',
            label: 'protect this region',
            question: 'What must the repair leave alone?',
            explanation: tex`The repair protects the whole earlier side of the face together with the region between the inflow boundary and the gate. The first is the part determined by the data. The second contains the smooth source patch. Corrections are made only beyond this union, which is why the later smoothness argument can be run again on the repaired solution.`,
            evidence: [passage('The protected region, §2.4', 'L1219-L1229'), L24]
          },
          {
            id: 'passage-t4',
            from: ['passage-smooth', 'passage-collar'],
            to: 'passage-infinity',
            kind: 'constructs',
            label: 'two kinds of regularity',
            question: 'Why are two extensions carried along?',
            explanation: tex`The repair gives one extension across the whole sphere with finitely many derivatives. It is used to locate the full last cut. The smoothness argument gives a second, smooth extension that leaves out $\gamma_*$. Near the last cut a limiting argument shows that past paths from nearby points again start in the smooth part.`,
            evidence: [PASSAGE_END]
          }
        ]
      }
    },
    {
      id: 'launch',
      kind: 'construction',
      title: 'Place it in ordinary initial data.',
      ref: 'Thm 6.2',
      statementNodeId: 'thm-launch',
      obstacle: tex`So far the construction fixes data on a disk near the center. The theorem needs smooth data on all of $\mathbb R^3$, flat at large distance, with a regular past and a future that reaches infinity.`,
      idea: tex`Attach an exterior that is exactly Schwarzschild far out, with positive mass. Make two small corrections to satisfy the constraints: one for the disk, one in a ring outside it that disturbs neither the disk nor the far end. All tests are strict inequalities, so they hold for all nearby data.`,
      outcome: tex`A nonempty open set of smooth vacuum data for which all earlier conclusions hold and the past is complete. Some of these collapses can also be produced by gravitational waves coming in from infinity.`,
      remaining: tex`Identify how much of the resulting spacetime the data determine. Past completeness, the comparison near infinity and the solution from incoming waves are theorems of Paper II.`,
      evidence: [T62, P63, passage('Two corrections on the initial slice, §6.4', 'L3082-L3149'), passage('Continuation to infinity and past completeness, §6.5', 'L3151-L3207'), passage('What is used from Paper II for incoming waves, proof of Proposition 6.3', 'L3240-L3261')]
    },
    {
      id: 'causal',
      kind: 'claim',
      title: 'Show that prediction ends at the face.',
      ref: 'Thm 3.1',
      statementNodeId: 'thm-causal-reduction',
      obstacle: tex`The metric is smooth across most of $H$, so why could the data not determine more? And a black hole might still hide somewhere in the development.`,
      idea: tex`Two geodesics fall toward the singular end, one of light and one of a massive particle. Late events on them have unbounded curvature and can signal every point of $H$. If the predictable region went past $H$, infinitely many such events would fit in a compact set, where curvature is bounded.`,
      outcome: tex`The region before $H$ is exactly the maximal development of the data, and $H$ is its future boundary. Every event can signal infinity, so there is no black hole. Infinity ends at a finite time $U(\theta)$ in each direction $\theta$.`,
      remaining: 'Weak censorship already fails on this open set, in the form that asks for complete null infinity. It remains to compare the possible futures beyond the face.',
      evidence: [T31, PART1, VISIBLE, passage('Completeness of null infinity, §1.2', 'L432-L440')],
      detail: {
        moves: [
          {
            id: 'causal-tip',
            kind: 'exclusion',
            title: 'The singular end is not a point',
            ref: 'Lemma 3.2',
            statementNodeId: 'lem-causal-tip',
            obstacle: tex`Unbounded curvature does not by itself prevent a continuous metric from extending to a limit point.`,
            idea: tex`Compare the volume of one small causal diamond in two ways. In a continuous extension its volume is at most nearly the flat value for its length. Inside the collapse, tidal forces that do not vanish make it strictly larger.`,
            outcome: tex`No extension, even with a metric that is only continuous, adds a point at the singular end.`,
            evidence: [L32, passage('Comparing volumes of one diamond, §3.2', 'L1563-L1583')]
          },
          {
            id: 'causal-maximal',
            kind: 'claim',
            title: 'Nothing larger is possible',
            ref: 'Thm 3.1, part 1',
            statementNodeId: 'thm-causal-reduction',
            obstacle: tex`By the Choquet-Bruhat–Geroch theorem there is a unique maximal development. It could be larger than the region built so far.`,
            idea: tex`Suppose an event were missing. Follow a timelike geodesic from the initial data to it, and look at where the geodesic first leaves the constructed region. It cannot leave at the singular end or at infinity, so it leaves toward a point of $H$. All late curvature peaks can signal it before that.`,
            outcome: tex`The peaks would lie in one compact causal diamond of the larger development, although their curvature is unbounded. So nothing is missing.`,
            evidence: [PART1, DIAMOND]
          },
          {
            id: 'causal-launches',
            kind: 'claim',
            title: 'Almost all reach the face',
            ref: 'Proof of 3.1',
            statementNodeId: 'thm-causal-reduction',
            obstacle: tex`Some freely falling observers do fall to the singular end, so one has to show that they are exceptional.`,
            idea: tex`The flow of geodesics preserves volume in position and momentum. For observers who reach the singular end, the spatial momentum tends to zero. So they end up in sets of volume at most $C\epsilon^3$, for every $\epsilon>0$.`,
            outcome: tex`These launches have measure zero. The launches that reach $\gamma_*$ are also negligible, because meeting a single ray is two conditions. The remaining launches form an open set of full measure.`,
            evidence: [LAUNCHES]
          },
          {
            id: 'causal-visible',
            kind: 'claim',
            title: 'Everything can be seen from infinity',
            ref: 'Thm 3.1, parts 2–3',
            statementNodeId: 'thm-causal-reduction',
            obstacle: tex`A black hole would be a set of events that cannot signal infinity. It has to be excluded everywhere, not only near the singularity.`,
            idea: tex`From any event, some observer reaches $H$. Continue along a ray of $H$ to the last cut, then deform the path slightly to arrive at infinity before the cut. From an emitting geodesic, the ray of $H$ can be chosen in any direction.`,
            outcome: tex`No black hole. Light from the two geodesics reaches every direction, and first arrival times tend to $U(\theta)$ uniformly. Closed trapped surfaces are also excluded.`,
            evidence: [VISIBLE, passage('First arrivals, proof of Theorem 3.1', 'L1696-L1742'), passage('No weakly trapped surface, proof of Theorem 3.1', 'L1744-L1800')]
          }
        ],
        transitions: [
          {
            id: 'causal-t1',
            from: ['causal-tip'],
            to: 'causal-maximal',
            kind: 'excludes',
            label: 'one exit fewer',
            question: 'Why is the singular end treated separately?',
            explanation: tex`A geodesic leaving the constructed region has three possible ends: the singular end, infinity, or $H$. The curvature argument works only at $H$, where signals from the peaks arrive. The volume argument removes the first possibility. A length argument removes infinity, because no timelike geodesic gets there in this development.`,
            evidence: [passage('The three possible ends, proof of Theorem 3.1', 'L1598-L1623'), DIAMOND]
          },
          {
            id: 'causal-t2',
            from: ['causal-maximal', 'causal-launches'],
            to: 'causal-visible',
            kind: 'applies',
            label: 'a route to the face',
            question: 'What do the two inputs supply?',
            explanation: tex`The measure argument guarantees that from any event some observer heads for $H$: the observers available form an open set, and only a null set ends at the singularity. The first argument supplies relation (3.3), that late curvature peaks can signal any chosen point of $H$. Together they give routes to infinity from ordinary events and, in every direction, from the emitting geodesics.`,
            evidence: [VISIBLE, passage('Equation (3.3), proof of Theorem 3.1', 'L1625-L1634')]
          }
        ]
      }
    },
    {
      id: 'futures',
      kind: 'construction',
      title: 'Build a continuum of futures.',
      ref: 'Thm 7.2',
      statementNodeId: 'thm-futures',
      obstacle: tex`One smooth extension does not show that the future is undetermined. Two extensions that look different could be the same spacetime in disguise, perhaps with the original region moved to another place.`,
      idea: tex`Change the vacuum data just beyond the smooth part of $H$ and keep everything before it fixed. Do this with infinitely many independent parameters. Choose them so that the tidal force measured by an observer after the crossing tells any two futures apart.`,
      outcome: tex`Continuum many maximal smooth vacuum extensions, no two conformally equivalent. For almost every observer, all derivatives of the tidal reading agree at the crossing. Just after it, the readings in two different futures agree only at isolated times.`,
      remaining: 'Put all the conclusions together for one and the same development.',
      evidence: [T72, H71, passage('Observation and equivalence, §1.5', 'L732-L751')],
      detail: {
        moves: [
          {
            id: 'futures-vary',
            kind: 'claim',
            title: 'Vary one reading freely',
            ref: 'Lemma 7.4',
            statementNodeId: 'lem-axis-rank',
            obstacle: tex`Changes must satisfy the vacuum constraints and vanish before $H$. It is not clear that a single number measured by one observer can still be influenced at will.`,
            idea: tex`Solve the constraints with changes supported only beyond $H$. Send in waves of high frequency. A wave of suitable amplitude changes the $q$th time derivative of the reading and leaves the lower ones almost unchanged.`,
            outcome: tex`At any small positive time after crossing, any finite number of derivatives of the reading can be varied independently, to first order.`,
            evidence: [L74, passage('Local changes of vacuum data, §7.2', 'L3488-L3688')]
          },
          {
            id: 'futures-separate',
            kind: 'construction',
            title: 'Separate all futures at once',
            ref: '§7.3',
            obstacle: tex`One family must work for all pairs of futures, almost all observers and all measuring directions. An equivalence could also send the crossing to any event of the other spacetime.`,
            context: tex`A genericity argument in §7.3. It proves parts 1 and 2 of Theorem 7.2.`,
            idea: tex`Compare an observer at the crossing with an observer at an arbitrary event, allowing a change of scale. Apart from the labels of the futures, this leaves finitely many unknowns. Requiring more derivatives to agree than there are unknowns gives conditions that a small change of the family avoids. The Baire category theorem handles all comparisons together.`,
            outcome: tex`A family of futures labeled by $[0,1]^{\mathbb N}$. Different labels give readings that never agree to all orders after the crossing, and no neighborhood of a crossing in one future is a rescaled copy of part of another.`,
            evidence: [passage('Simultaneous comparison of observers, §7.3', 'L3987-L4054'), BAIRE]
          },
          {
            id: 'futures-count',
            kind: 'claim',
            title: 'Count copies in one target',
            ref: 'Lemma 7.7',
            statementNodeId: 'lem-immersion-count',
            obstacle: tex`Conformal equivalence is weaker than equality up to scale, and it need not respect the original region.`,
            idea: tex`Between vacuum spacetimes, a conformal map must have constant scale once the curvature invariant $W_{abcd}W^{abcd}$ is nonzero somewhere (Lemma 7.6). Record the path of each map by finitely many sets from a countable list. Two futures with the same record would contain scaled copies of each other near a crossing.`,
            outcome: tex`Any one spacetime can contain conformal images of at most countably many of the futures.`,
            evidence: [L77, L76]
          },
          {
            id: 'futures-maximal',
            kind: 'construction',
            title: 'Enlarge and choose',
            ref: 'Thm 7.2, part 3',
            statementNodeId: 'thm-futures',
            obstacle: tex`The futures built so far attach only patches beyond $H$. After enlarging them, two might become equivalent.`,
            idea: tex`Enlarge each to a maximal vacuum spacetime by Zorn’s lemma. By the previous step, each equivalence class uses up only countably many labels. There are continuum many labels.`,
            outcome: tex`Continuum many classes. Keep one future from each. Observers still read the same values shortly after the crossing.`,
            evidence: [passage('Maximal enlargement, §7.4', 'L4225-L4263'), T72]
          }
        ],
        transitions: [
          {
            id: 'futures-t1',
            from: ['futures-vary'],
            to: 'futures-separate',
            kind: 'applies',
            label: 'more conditions than unknowns',
            question: 'Why can no coincidence survive?',
            explanation: tex`A comparison has 18 unknowns: 8 for the first observer, 9 for the second and 1 for the scale. The time of comparison and finitely many label coordinates are added. Lemma 7.4 allows any number of derivatives to be varied independently. Ask for one more vanishing derivative than there are unknowns, and a small change of the family removes every solution.`,
            evidence: [passage('Counting the parameters, §7.3', 'L4030-L4040'), BAIRE]
          },
          {
            id: 'futures-t2',
            from: ['futures-separate'],
            to: 'futures-count',
            kind: 'applies',
            label: 'no scaled copies',
            question: 'What does the counting argument need?',
            explanation: tex`It needs two facts about the family. No neighborhood of a chosen crossing in one member embeds, up to scale, into another member. And each member has a point where $W_{abcd}W^{abcd}\ne0$. The first was just proved. In the collapse, the second already holds in the common past. In general it can be arranged by Lemma 7.5.`,
            evidence: [passage('Applying Lemma 7.7, §7.4', 'L4216-L4223'), passage('A curvature witness, §7.3', 'L4004-L4015'), L75]
          },
          {
            id: 'futures-t3',
            from: ['futures-count'],
            to: 'futures-maximal',
            kind: 'transforms',
            label: 'countable classes',
            question: 'Why need we not know the enlarged regions?',
            explanation: tex`A conformal map of an enlarged spacetime restricts to the smaller one inside it. So the countable bound holds for any enlargement, whatever was added. This is why the maximal extensions can be chosen with no control of their new regions. They need not be strongly causal.`,
            evidence: [passage('Immersions restrict, §7.4', 'L4216-L4223'), passage('What the larger extensions may lose, §7.1', 'L3413-L3418')]
          }
        ]
      }
    },
    {
      id: 'conclude',
      kind: 'conclusion',
      title: 'Both forms of censorship fail here.',
      ref: 'Thm A',
      statementNodeId: 'thm-main',
      obstacle: tex`The visible singularity, the smooth crossing and the many futures have to hold for the same data, and for an open set of them.`,
      idea: tex`Fix any datum in the open set. Follow the two infalling geodesics for the curvature, use the causal theorem for visibility and for the end of prediction, and apply the theorem on futures to the same development.`,
      outcome: tex`For every datum in the open set: no black hole, arbitrarily large curvature visible in every direction, null infinity that ends at a finite time, and a continuum of inequivalent smooth futures. So neither complete null infinity nor inextendibility by smooth metrics holds on a dense set of data in this topology.`,
      remaining: tex`The proof relies on Papers II–IV of the series. Smoothness across the single ray $\gamma_*$ stays open. So does Christodoulou’s version of the weak conjecture, in which the launch surface may vary. Theorem B adds that suitable incoming waves, some from an exactly flat early past, produce such collapses.`,
      evidence: [TA, TB, CLOSING_PEAKS, CLOSING_CAUSAL, CLOSING_FUTURES, CLOSING_NEWS, passage('What fails on the open set, §1.2', 'L554-L565'), passage('Christodoulou’s criterion is not settled, §1.2', 'L468-L479'), SCOPE]
    }
  ],

  transitions: [
    {
      id: 't-evolve',
      from: ['design'],
      to: 'evolve',
      kind: 'transforms',
      label: 'from pattern to evolution',
      question: 'Why is the periodic geometry not enough?',
      explanation: tex`A list of good metrics, one for each scale, is not the evolution of one smooth set of initial data. What crosses this arrow is a target and a way to measure distance from it. The flight times of light rays serve as sensors, and the wave interactions at the foci respond to them.

Paper III supplies periodic vacuum waves and control of light rays through them. Paper IV supplies stabilization when the incoming radiation is held fixed. The new task here is to let the waves regenerate that radiation by themselves.`,
      evidence: [passage('Producing the waves, §1.5', 'L687-L693'), passage('Observing and damping perturbations, §4.2', 'L2110-L2125'), SCOPE]
    },
    {
      id: 't-passage',
      from: ['evolve'],
      to: 'passage',
      kind: 'applies',
      label: 'deep enough in the past',
      question: 'What does the evolution give the face?',
      explanation: tex`The face lies in the expanding region, whose remote past is fed by the remote future of the shrinking region. So the face can be found only for a solution that is controlled all the way down. Proposition 5.1 gives that control, with errors tending to zero.

It also places the artificial source strictly beyond the limiting face. That is why the region before the face is already true vacuum, before any repair.`,
      evidence: [passage('Two clocks on the overlap, §1.4', 'L636-L656'), passage('The graph of a vacuum launch, §2.2', 'L1011-L1048'), P51]
    },
    {
      id: 't-launch',
      from: ['evolve', 'passage'],
      to: 'launch',
      kind: 'constructs',
      label: 'fit both cuts to one end',
      question: 'How do the local pieces become one set of data?',
      explanation: tex`Two spacelike cuts are used. The lower one is the initial surface and carries the disk from Proposition 5.1. The upper one carries the repaired data beyond the face, from which the solution is continued to infinity. Far out the two cuts coincide, so they share a single exterior.

The steps interlock. The last part of Proposition 2.1, which follows the face to infinity, already uses the exterior data of this section. The local part of the passage comes first and does not.`,
      evidence: [passage('One end for two cuts, §6.3', 'L3020-L3080'), P21, T62, PASSAGE_END]
    },
    {
      id: 't-causal',
      from: ['passage', 'launch'],
      to: 'causal',
      kind: 'applies',
      label: 'check the hypotheses',
      question: 'Does the constructed spacetime satisfy the causal theorem?',
      explanation: tex`Theorem 3.1 is stated for any spacetime with a list of properties: how it is glued together, what happens at the singular end and what happens at infinity. The paper verifies the list for its solutions in a separate technical section.

The curvature enters through only two facts about the peaks. Their curvature is unbounded, and each can signal a whole spherical cut of $H$.`,
      matchHeads: ['Supplied by the construction', 'Required by Theorem 3.1'],
      matches: [
        {
          supplied: tex`A vacuum passage across all of $H$ with finitely many derivatives, and a smooth one off $\gamma_*$ (Proposition 2.1, Theorem 6.2)`,
          required: tex`The same two passages, each with the constructed region as a past set`,
          evidence: [P21, T62, passage('The spacelike cuts, §3.1', 'L1387-L1415')]
        },
        {
          supplied: tex`Around late peaks on both geodesics $|\mathcal K|\ge c_0L^{-4}$, where the length scale $L$ tends to zero. Each peak can signal a whole cut of $H$`,
          required: tex`Events $p_j$ with $|\mathcal K(p_j)|\to\infty$, and spherical cuts $S_j$ of $H$ in the future of $p_j$ that recede into the past`,
          note: tex`The signal test is built into the periodic design and carried over by closeness.`,
          evidence: [SIGNALS, PEAKS]
        },
        {
          supplied: tex`In the limiting geometry, every light ray that stays in the shrinking disks long enough meets a nonzero tidal force`,
          required: tex`The same property for all rescaled limits at the singular end`,
          note: tex`This is the input for the volume comparison in Lemma 3.2.`,
          evidence: [passage('The tidal test for every limiting ray', 'L20794-L20812'), passage('The contracting end, §3.1', 'L1417-L1435')]
        },
        {
          supplied: tex`A complete past (Theorem 6.2, through Theorem 15.1 of Paper II)`,
          required: tex`Initial data whose past development is complete for causal geodesics`,
          evidence: [T62, passage('Past completeness, §6.5', 'L3203-L3207'), passage('The spacelike cuts, §3.1', 'L1387-L1390')]
        },
        {
          supplied: tex`The face meets null infinity transversely in a spherical cut, with metric control up to the cut`,
          required: tex`An end with $\mathscr I^+=\{u<U(\theta)\}$, $U$ finite and continuous, meeting $H$ at the cut $u=U(\theta)$`,
          note: 'The estimates near the cut come from Paper II.',
          evidence: [T62, passage('The asymptotic end, §3.1', 'L1477-L1527')]
        }
      ],
      conclusion: tex`With these in place, Theorem 3.1 applies to every datum in the open set. The table matches hypotheses only. It does not check the proofs of the companion results.`,
      evidence: [CLOSING_CAUSAL, T31, passage('Verification of the hypotheses, opening', 'L23196-L23202')]
    },
    {
      id: 't-futures',
      from: ['passage', 'causal'],
      to: 'futures',
      kind: 'applies',
      label: 'one crossing will do',
      question: 'What does the theorem on futures need from the collapse?',
      explanation: tex`Very little. It needs the maximal development of some vacuum data, and one smooth extension across an open part of its future boundary that cannot be reentered. No curvature blowup is required. The paper gives an example in which the whole development is flat.

The collapse adds one thing. Almost every observer crosses the smooth part of $H$, so the conclusion holds for almost every observer.`,
      matchHeads: ['Supplied by the collapse', 'Required by Theorem 7.2'],
      matches: [
        {
          supplied: tex`The region before $H$ is the maximal development of the data (Theorem 3.1, part 1)`,
          required: tex`$M$ is the maximal globally hyperbolic development of vacuum data`,
          evidence: [T31, passage('Setting of the theorem on futures, §7.1', 'L3342-L3346')]
        },
        {
          supplied: tex`The smooth vacuum extension $\mathcal P^\infty$, in which the future boundary of $M$ is $H\setminus\gamma_*$`,
          required: tex`A strongly causal smooth vacuum extension in which an open part of the future boundary is a smooth null surface`,
          evidence: [P21, T31, H71]
        },
        {
          supplied: tex`$M$ is a past set in each extension`,
          required: tex`Future causal curves cannot reenter $M$ once they leave`,
          evidence: [passage('M is a past set, §3.1', 'L1402-L1415'), H71]
        },
        {
          supplied: tex`Launches that reach $H\setminus\gamma_*$ form an open set of full measure (Theorem 3.1, part 2)`,
          required: tex`Full measure among all launches, for the conclusion to hold for almost every observer`,
          note: tex`Theorem 7.2 works without this, but then speaks only of observers who cross the given part.`,
          evidence: [T31, T72]
        }
      ],
      conclusion: tex`So the theorem applies to the same development in which the singularity is visible. Its proof does not use Papers II–IV.`,
      evidence: [CLOSING_FUTURES, H71, node('ex-milne', 'Example 7.3'), SCOPE]
    },
    {
      id: 't-conclude',
      from: ['launch', 'causal', 'futures'],
      to: 'conclude',
      kind: 'constructs',
      label: 'same data, all conclusions',
      question: 'Which step gives which part of the theorem?',
      explanation: tex`The launch gives the open set of data and the complete past. The causal theorem gives the failure of the weak form: every event is visible, yet null infinity ends at the finite time $U(\theta)$. The theorem on futures gives the failure of the strong form: the development extends smoothly, in a continuum of inequivalent ways.

The curvature statement comes from following the two geodesics down to the periodic design. There the test imposed at the start makes $\mathcal K$ take arbitrarily large values of both signs.`,
      evidence: [CLOSING_PEAKS, CLOSING_CAUSAL, CLOSING_FUTURES, reading('The assignment of the two conjectures to two steps is ours; the paper states all failures together in §1.2')]
    }
  ],

  traces: [
    {
      id: 'exceptional-ray',
      name: tex`The ray $\gamma_*$`,
      about: tex`One light ray of the face stays near the sink forever in the past. It is the price of the design, and each later step has to work around it.`,
      stops: [
        { moveId: 'design', note: tex`The flow on the sphere has a source and a sink. Every ray but one comes from the source. The exception sits at the sink.`, evidence: [WHOLE_SPHERE] },
        { moveId: 'passage', note: tex`Smoothness spreads from the source to every other ray. Across $\gamma_*$ only finitely many derivatives are obtained.`, evidence: [P21, passage('From the source to a regular generator, §2.3', 'L1198-L1210')] },
        { moveId: 'causal', note: tex`Observers who hit $\gamma_*$ form a set of measure zero, so almost every observer crosses smoothly.`, evidence: [LAUNCHES] },
        { moveId: 'futures', note: tex`The new futures are attached only along patches of $H$ away from $\gamma_*$.`, evidence: [CLOSING_FUTURES] },
        { moveId: 'conclude', note: tex`Whether the crossing can be smooth there is left open. Theorem 9.1 shows that its direction can be found from the arrival times of light.`, evidence: [TA, node('thm-obs-fixed', 'Theorem 9.1')] }
      ]
    },
    {
      id: 'curvature-peaks',
      name: 'The curvature peaks',
      about: tex`Events with larger and larger curvature along the two infalling geodesics. They are the visible singularity, and they are also what stops prediction.`,
      stops: [
        { moveId: 'design', note: tex`An extra focus of waves is added so that the curvature scalar $\mathcal K$ takes both signs along one ray of the periodic design.`, evidence: [WINDING] },
        { moveId: 'evolve', note: tex`The true solution stays close to the design at ever smaller scales, so the pattern repeats with growing curvature.`, evidence: [P51, CLOSING_PEAKS] },
        { moveId: 'causal', note: tex`Late peaks can signal every point of $H$. A larger predictable region would trap them in a compact set, which is impossible.`, evidence: [PEAKS, DIAMOND] },
        { moveId: 'conclude', note: tex`Their light reaches every direction at infinity before the last time $U(\theta)$.`, evidence: [TA, CLOSING_CAUSAL] }
      ]
    },
    {
      id: 'companions',
      name: 'Companion papers',
      about: 'Where the argument uses Papers II, III and IV of the same series. Their proofs are not part of this manuscript.',
      stops: [
        { moveId: 'design', note: 'Paper III supplies periodic vacuum waves and control of the light rays. Paper IV supplies the stabilization method.', evidence: [SCOPE, COMPANIONS, passage('Periodic waves from Paper III, §4.1', 'L2001-L2007')] },
        { moveId: 'launch', note: 'Paper II supplies the comparison near infinity, past completeness and the solution from incoming radiation.', evidence: [passage('The comparison near infinity, §6.5', 'L3153-L3162'), passage('Past completeness, §6.5', 'L3203-L3207'), P63] },
        { moveId: 'causal', note: 'Estimates for light rays arriving at infinity come from Paper II.', evidence: [passage('The asymptotic end, §3.1', 'L1508-L1527')] },
        { moveId: 'futures', note: 'This step uses none of them.', evidence: [SCOPE] }
      ]
    }
  ]
}
