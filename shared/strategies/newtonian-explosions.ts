// The strategy of "Sharp phase-volume thresholds for Newtonian explosion and superhyperbolic escape" (openai/math,
// December 2026). Model-written and checked against the TeX, mainly the closing proof of Theorem 1.1 (main.tex, L586–609),
// the measure argument (§3.3, L1487–1595), the transfer and escape proofs (§§11–13) and the two exclusions (§§14–17).
// The positive-volume half rests on two companion theorems, the paper's Inputs I and T, and through them on four computer
// checks. None of those was checked here. Inputs I and T are not theorem environments in the source, so they have no node.
// Statement text is never repeated: it comes from the digest through `nodeId`. Prose is editorial; every entry points at
// what it rests on. Bump `version` when ids change.
import type { Evidence, Strategy } from '../strategy'

const tex = String.raw
const node = (nodeId: string, locator: string): Evidence => ({ basis: 'paper', nodeId, locator })
const passage = (locator: string, page: number, lines: string): Evidence => ({ basis: 'paper', locator, page, sourceRef: `main.tex#${lines}` })
const reading = (locator: string): Evidence => ({ basis: 'interpretation', locator })

const T11 = node('1-threshold', 'Theorem 1.1')
const T21 = node('2-dichotomy', 'Theorem 2.1')
const P23 = node('2-transfer', 'Proposition 2.3')
const P25 = node('2-collisions', 'Proposition 2.5')
const P51 = node('j-single', 'Proposition 5.1')
const L61 = node('b-layout', 'Lemma 6.1')
const P62 = node('b-transfer', 'Proposition 6.2')
const L63 = node('b-matching', 'Lemma 6.3')
const L81 = node('res-lemmar', 'Lemma 8.1')
const L101 = node('j-matching', 'Lemma 10.1')
const D111 = node('l-link', 'Definition 11.1')
const P113 = node('l-flux', 'Proposition 11.3')
const L121 = node('o-transfer', 'Lemma 12.1')
const L131 = node('q-miss', 'Lemma 13.1')
const L132 = node('q-physical', 'Lemma 13.2')
const T133 = node('q-program', 'Theorem 13.3')
const P134 = node('q-escape', 'Proposition 13.4')
const T141 = node('thm-volume', 'Theorem 14.1')
const L142 = node('x-variation', 'Lemma 14.2')
const L151 = node('spatial-roots', 'Lemma 15.1')
const L161 = node('lem-impact', 'Lemma 16.1')
const T171 = node('res-theoremx', 'Theorem 17.1')
const L172 = node('x-returns', 'Lemma 17.2')
const P173 = node('x-delay', 'Proposition 17.3')

const CLOSING = passage('Proof of Theorem 1.1, §1.5', 8, 'L586-L609')
const SCOPE = passage('Scope of the proof, §1', 2, 'L170-L180')
const SMALL_N = passage('Two and three bodies, §2.5', 17, 'L1196-L1211')
const POWERS = passage('Reading the powers from the flux, §3.2', 21, 'L1422-L1445')
const MEASURE = passage('The measure argument, §3.3', 22, 'L1487-L1509')
const INPUT_I = passage('Input I, quoted from Paper II, Theorem 1.2', 49, 'L2877-L2976')
const INPUT_I_SOURCE = passage('Opening of §7, on the source of Input I', 48, 'L2770-L2779')
const INPUT_T = passage('Input T, quoted from Paper III, Theorem 3.2', 62, 'L3716-L3742')
const INPUT_T_LOSS = passage('Input T(ii), measured permutations', 63, 'L3777-L3817')
const SURPLUS = passage('Equation (10.1), the flux surplus', 67, 'L4003-L4014')
const STRETCH = passage('The stretch at a common base, §12.1', 82, 'L5184-L5229')
const LOSS = passage('Absolute loss on a prescribed joint, §12.5', 87, 'L5545-L5629')
const SURVIVAL = passage('Infinite chains, §12.6', 89, 'L5656-L5676')
const LAUNCH = passage('Selecting a single launch, §13.2', 93, 'L5966-L5983')
const THICKEN = passage('From sectional flux to ordinary initial data, §13.3', 94, 'L6048-L6076')
const CLOCK = passage('Equation (13.4), §13.4', 97, 'L6257-L6269')
const VOLUME = passage('Proof of Proposition 13.4', 98, 'L6318-L6396')
const SWEEP = passage('From section flux to launch volume, §14.1', 103, 'L6632-L6667')
const DOUBLE = passage('The first double encounter, §14', 102, 'L6619-L6630')
const SINGLE_HIT = passage('Equation (14.1), §14.4', 105, 'L6770-L6793')
const DOUBLE_HIT = passage('Equation (14.2), §14.4', 105, 'L6796-L6823')
const FOUR_COUNT = passage('Four bodies, §14.5', 105, 'L6825-L6847')
const SPACE_IDEA = passage('Opening of §15', 107, 'L6925-L6938')
const SPACE_END = passage('Balancing the estimates, §15.4', 111, 'L7219-L7244')
const PLANE_IDEA = passage('Opening of §16', 111, 'L7247-L7276')
const PLANE_BUDGET = passage('A time budget for expansion, §16.1', 112, 'L7278-L7366')
const PLANE_END = passage('End of the proof of Theorem 14.1, §16.7', 121, 'L7966-L7974')
const CROSSINGS = passage('Counting crossings, §17.1', 122, 'L8018-L8044')
const SWITCHES = passage('A closest pair and two changing groups, §17.2', 123, 'L8062-L8134')
const MIDDLE = passage('Equation (17.5), §17.4', 126, 'L8323-L8339')
const SPACE_SUM = passage('The spatial conclusion, §17.4', 128, 'L8438-L8442')
const GAP = passage('A large planar gap, §17.5', 128, 'L8444-L8545')
const BLOCKS = passage('A long gap requires many blocks, §17.9', 136, 'L9003-L9012')
const PLANE_SUM = passage('Summing over the planar gaps, §17.10', 137, 'L9146-L9184')

export const newtonianExplosions: Strategy = {
  manuscriptId: 'Sharp-phase-volume-thresholds-for-Newtonian-explosion-and-superhyperbolic-escape-December-29-2026',
  version: '1',
  question: 'How many gravitating bodies does it take before flying apart to infinity in finite time stops being a zero-probability accident?',
  target: tex`Fix $N\ge2$ positive masses in the plane or in space. For $N\le5$ almost every Newtonian solution exists for all time. For $N\ge6$ and any $\tau>0$, a set of initial data of positive volume has lifetime $T<\tau$, with the diameter $D(t)\to\infty$ as $t\to T$. For $N\le4$ almost every solution has finite mean velocities at both ends. For $N\ge5$ a set of positive volume is complete and has $D(t)/t\to\infty$.`,
  targetRef: 'Theorem 1.1',
  form: 'Two bounds and one construction',
  summary: 'Two volume estimates show that wild behavior is negligible for few bodies. A separate construction, in which a tight pair of bodies shuttles between the others, keeps a positive volume of orbits escaping ever faster. The construction rests on two theorems from companion papers, and through them on four computer checks. The two estimates do not use those papers.',
  reading: 'The theorem makes separate claims, so this is not one chain. The left branch shows that certain motions have zero volume. The right branch builds motions of positive volume. Neither branch uses the other, and the last step collects both. Flux, the volume of orbits crossing a section per unit time, is the quantity measured in both.',

  moves: [
    {
      id: 'ends',
      kind: 'case-split',
      title: 'How can an orbit end?',
      ref: 'Thm 2.1',
      statementNodeId: '2-dichotomy',
      context: tex`Let $D(t)$ be the largest distance between two bodies. At an infinite end, either $D(t)/t\to\infty$ (superhyperbolic) or every body has a limiting mean velocity (normal). At a finite end, either $D(t)\to\infty$ (explosive) or all positions converge and the orbit ends in a collision. The theorem asks which of these have positive volume.`,
      obstacle: 'A solution that stops could in principle oscillate without any limit. A count of bad orbits needs a short, complete list of what can go wrong.',
      idea: tex`Project the bodies onto a line and follow the mass lying beyond a moving threshold. Cut so that close neighbors stay on the same side. Forces inside a group cancel, which gives limits. Collisions are then shown to have zero volume, even at fixed energy and angular momentum.`,
      outcome: 'Up to a set of zero volume, each end is normal, superhyperbolic or explosive.',
      remaining: 'For each number of bodies, decide whether the last two are negligible or not. Two and three bodies are settled at once: almost every orbit is normal at both ends.',
      evidence: [T21, P25, SMALL_N, passage('The idea of the proof, §2.1', 10, 'L646-L658')]
    },
    {
      id: 'speed',
      kind: 'exclusion',
      title: 'Bound the speeds.',
      ref: 'Thm 14.1',
      statementNodeId: 'thm-volume',
      obstacle: tex`A finite end forces some speed to become unbounded. But two bodies in a close passage also move arbitrarily fast, harmlessly, while their center drifts slowly. A large speed alone proves nothing.`,
      idea: tex`Start in a compact set $K$ and a time window $[-T,T]$. Estimate the volume of data that reach speed $W$. Look for the first moment when two pairs are close at once: until then, the centers of close pairs and all other bodies stay slow.`,
      outcome: tex`For four or five bodies the volume of data in $K$ reaching speed $W$ tends to $0$ as $W\to\infty$. So almost every orbit is complete in both directions.`,
      remaining: 'This rules out finite ends for four and five bodies. It says nothing about how fast a complete orbit may spread.',
      evidence: [T141, DOUBLE, SCOPE],
      detail: {
        moves: [
          {
            id: 'speed-sweep',
            kind: 'claim',
            title: 'Trade volume for flux',
            ref: '§14.1',
            obstacle: 'The set of data that will reach high speed is hard to describe directly.',
            idea: tex`If an orbit must cross a section within time $T$, sweep the section backwards by the flow. The flow preserves volume.`,
            outcome: tex`The volume of such data is at most $T$ times the flux through the section, however often orbits return. A shrinking-slab argument carries this to every fixed energy and angular momentum.`,
            evidence: [SWEEP]
          },
          {
            id: 'speed-first',
            kind: 'construction',
            title: 'Stop at two close pairs',
            ref: '§§14.3–14.5',
            obstacle: tex`Speed $W$ needs a pair at distance about $W^{-2}$. Counting that event alone leaves the other bodies uncontrolled.`,
            idea: tex`Choose $1\ll P\ll W$ and the larger distance $P^{-2}$. Stop at the first instant when two pair distances are at most $P^{-2}$. Before it, Lemma 14.2 keeps the centers of close pairs and all other bodies at speed $O(P)$.`,
            outcome: tex`If distance about $W^{-2}$ comes first, the flux is at most $CW^{1-d}P^{6}$ for four bodies and $CW^{1-d}P^{12}$ for five, in dimension $d$. Otherwise a double encounter happens, and its two close pairs cost a factor $P^{1-2d}$. For four bodies this already suffices: the volume is at most $CW^{-1/7}$ in the plane and $CW^{-1/2}$ in space.`,
            evidence: [passage('Motion before the first double encounter, §14.3', 104, 'L6728-L6768'), L142, SINGLE_HIT, DOUBLE_HIT, FOUR_COUNT]
          },
          {
            id: 'speed-space',
            kind: 'claim',
            title: 'Five in space',
            ref: '§15',
            obstacle: tex`For five bodies the same count gives $O(P)$, which grows.`,
            idea: tex`Follow the three groups backwards. If they are fast and well separated, they cannot slow down to the bounded speeds at the start, so one group must split. The four resulting centers meet the same objection, so the split must be exceptional: some relative speed is small or some near miss is close.`,
            outcome: tex`Counting those exceptions at both sections gives a volume bound $W^{-c}$ for every $c<10/377$.`,
            evidence: [SPACE_IDEA, L151, passage('Flux at the split, §15.3', 110, 'L7122-L7217'), SPACE_END]
          },
          {
            id: 'speed-plane',
            kind: 'claim',
            title: 'Five in the plane',
            ref: '§16',
            obstacle: tex`In the plane, near misses are too common. The spatial estimate does not decay.`,
            idea: tex`Look at many speed scales $V$ at once. Let $R(V)$ bound the positions until a group center first reaches speed $V$, or until the bodies form at most two groups. In bounded time, $\sum_V R(V)/V\lesssim1$. So at a good share of the scales the system is still small at that moment, and there the count improves.`,
            outcome: tex`Averaging over the scales gives a volume bound $(\log\log W)^{-2}$. It is very slow, but it tends to zero.`,
            evidence: [PLANE_IDEA, PLANE_BUDGET, L161, PLANE_END]
          },
          {
            id: 'speed-extend',
            kind: 'exclusion',
            title: 'Bounded speed means no end',
            ref: 'Thm 14.1',
            statementNodeId: 'thm-volume',
            obstacle: 'The bounds concern one compact set, one time window and one speed.',
            idea: tex`Bounded speeds on a finite interval bound the kinetic energy. Energy conservation then keeps every pair apart, so the orbit continues. Let $W\to\infty$, then exhaust all starting data and all times.`,
            outcome: 'For four and five bodies almost every orbit exists for all time, in both directions.',
            evidence: [passage('After Theorem 14.1', 102, 'L6595-L6602'), T141]
          }
        ],
        transitions: [
          {
            id: 'speed-t1',
            from: ['speed-sweep'],
            to: 'speed-first',
            kind: 'reduces',
            label: 'choose a section',
            question: 'Which section should be counted?',
            explanation: tex`A small flux bounds the volume of data only if every bad orbit must cross the section in time. Reaching speed $W$ forces a pair to distance about $W^{-2}$. So each bad orbit crosses one of two sections first: that one, or the first double encounter.`,
            evidence: [DOUBLE, SWEEP]
          },
          {
            id: 'speed-t3',
            from: ['speed-first'],
            to: 'speed-space',
            kind: 'splits',
            label: tex`$N=5$, space`,
            question: 'Why does the fifth body need the past of the orbit?',
            condition: tex`$N=5$, $d=3$`,
            explanation: tex`With four bodies, two close pairs leave one further relative motion, and the count decays. With five, three centers leave two further relative motions, with total weight $O(P^6)$. Against the factor $P^{-5}$ that gives $O(P)$, which does not decay. The estimate must use one more fact: the orbit started in a compact set, at bounded speed, less than time $T$ earlier.`,
            evidence: [passage('A binary density estimate for five bodies, §14.6', 106, 'L6849-L6857'), SPACE_IDEA]
          },
          {
            id: 'speed-t4',
            from: ['speed-first'],
            to: 'speed-plane',
            kind: 'splits',
            label: tex`$N=5$, plane`,
            question: 'Why does the plane need a different argument?',
            condition: tex`$N=5$, $d=2$`,
            explanation: tex`Near misses within distance $h$ cost a factor $h$ in space. In the plane they leave a bound of order $P^2h$, which does not decay for the splitting distances $h\gg P^{-2}$ used in space. The paper therefore looks for an earlier instant, when the configuration is still small compared with the speeds.`,
            evidence: [PLANE_IDEA]
          },
          {
            id: 'speed-t5',
            from: ['speed-first', 'speed-space', 'speed-plane'],
            to: 'speed-extend',
            kind: 'closes-cases',
            label: tex`all bounds tend to $0$`,
            question: 'Why is any rate of decay enough?',
            explanation: tex`An orbit with a finite end passes every speed $W$. The volume of such orbits is therefore below every one of the bounds, and so it is zero. Even the bound $(\log\log W)^{-2}$ suffices, because only the limit matters.`,
            evidence: [T141, passage('After Theorem 14.1', 102, 'L6595-L6602')]
          }
        ]
      }
    },
    {
      id: 'four',
      kind: 'exclusion',
      title: 'Exclude four-body escape.',
      ref: 'Thm 17.1',
      statementNodeId: 'res-theoremx',
      obstacle: tex`A complete orbit with $D(t)/t\to\infty$ has all of infinite time to arrange itself. Bounds over a finite time window do not reach it.`,
      idea: tex`Treat the closest pair as one site and the other two bodies as two more. Superlinear escape forces one site to leave a second and fly to the third, infinitely often. Each flight is constrained at both of its ends, and the total flux of such flights can be summed.`,
      outcome: 'For four bodies, superhyperbolic escape has zero volume at every fixed energy and angular momentum.',
      remaining: 'With Theorem 14.1 and the list of possible ends, only normal ends are left for four bodies.',
      evidence: [T171, passage('Opening of §17', 122, 'L7995-L8016')],
      detail: {
        moves: [
          {
            id: 'four-switch',
            kind: 'claim',
            title: 'Find many switches',
            ref: 'Lemma 17.2',
            statementNodeId: 'x-returns',
            obstacle: 'The closest pair can change its members, and a site can leave and come back many times.',
            idea: tex`Between two flights from one site to a different one, called switches, the radial speed stays comparable to its starting value.`,
            outcome: 'If only returns occurred, the radial speed would stay bounded. On a superhyperbolic orbit it tends to infinity, so there are infinitely many switches.',
            evidence: [L172, SWITCHES, passage('After the proof of Lemma 17.2', 124, 'L8186-L8188')]
          },
          {
            id: 'four-middle',
            kind: 'claim',
            title: 'Measure mid-flight',
            ref: 'Eq. (17.5)',
            obstacle: 'A section at either end sees only one of the two meetings.',
            idea: tex`At the middle both meetings leave a trace: two relative angular momenta are bounded there. Together with the total angular momentum they confine the direction of flight to a small cap.`,
            outcome: tex`At speed $V$ and radius $R_0$ the flux is at most $CV^{-4}$ in the plane and $CV^{-7}R_0^{-1}$ in space.`,
            evidence: [passage('Equation (17.3), two angular restrictions, §17.3', 126, 'L8281-L8301'), MIDDLE, SPACE_SUM]
          },
          {
            id: 'four-space',
            kind: 'exclusion',
            title: 'Space: sum',
            ref: '§17.4',
            obstacle: 'Every speed scale and every radius scale has to be counted.',
            idea: tex`The bound $V^{-7}R_0^{-1}$ decays in both, so the sum over powers of two converges.`,
            outcome: 'Each bad orbit has switches arbitrarily far out in the sum. The tails tend to zero, so the set of bad orbits is null in space.',
            evidence: [SPACE_SUM, CROSSINGS]
          },
          {
            id: 'four-gap',
            kind: 'claim',
            title: 'A long wait leaves a mark',
            ref: '§§17.5–17.9',
            obstacle: tex`In the plane the bound does not decay in the radius. After a checkpoint radius, the next switch may come $j$ doublings later, for any $j$.`,
            idea: tex`For large $j$, three of the bodies formed a small group for a long time before the flight. Run that triple backwards on its own, in blocks over which small errors grow by a bounded factor. Few blocks would mean it separated too early.`,
            outcome: tex`The number of blocks $F$ is at least a fixed multiple of $j$.`,
            evidence: [GAP, BLOCKS, passage('Few blocks give a contradiction, §17.9', 137, 'L9120-L9144')]
          },
          {
            id: 'four-delay',
            kind: 'claim',
            title: 'Bound the average wait',
            ref: 'Prop. 17.3',
            statementNodeId: 'x-delay',
            obstacle: 'A three-body system can linger for a very long time before it separates.',
            idea: tex`Since a launch cannot recur, integrating over time and launches measures the region of phase space that is swept out. Its suitably weighted volume is finite.`,
            outcome: tex`The integral of $F$ over launches is at most $C/M$, where $M$ is the flight speed $V$ divided by the radial speed at departure.`,
            evidence: [P173, passage('The swept-volume idea, proof of Proposition 17.3', 133, 'L8845-L8853')]
          },
          {
            id: 'four-plane',
            kind: 'exclusion',
            title: 'Plane: sum the waits',
            ref: '§17.10',
            obstacle: tex`Applying Markov's inequality to each $j$ separately gives a divergent harmonic series.`,
            idea: tex`The same $F$ serves every $j$. Count, for each launch, how many values of $j$ it can account for: at most a multiple of $F$. Then integrate once.`,
            outcome: tex`The flux at speeds above $K$ is $O(K^{-4})$, uniformly in the checkpoint. Letting $K\to\infty$ shows that the set is null in the plane.`,
            evidence: [PLANE_SUM]
          }
        ],
        transitions: [
          {
            id: 'four-t1',
            from: ['four-switch'],
            to: 'four-middle',
            kind: 'bounds',
            label: 'cut each flight in two',
            question: 'What does a switch give that a return does not?',
            explanation: tex`A switch starts with one pair of sites close and ends with a different pair close. Each closeness bounds one relative angular momentum, and both bounds persist to a section in the middle. A return would give the same bound twice, with no second restriction on the direction.`,
            evidence: [passage('Figure 6 and §17.3', 125, 'L8190-L8223'), reading('The comparison with a return is ours')]
          },
          {
            id: 'four-t2',
            from: ['four-middle'],
            to: 'four-space',
            kind: 'splits',
            label: 'in space',
            question: 'Why is space the short case?',
            condition: tex`$d=3$`,
            explanation: tex`In space the direction of flight has two angular degrees of freedom, and confining both gains a full power of the radius. The bound $V^{-7}R_0^{-1}$ can be summed over all scales directly, with no information about what happened between switches.`,
            evidence: [SPACE_SUM, MIDDLE]
          },
          {
            id: 'four-t3',
            from: ['four-middle'],
            to: 'four-gap',
            kind: 'splits',
            label: 'in the plane',
            question: 'What is missing in the plane?',
            condition: tex`$d=2$`,
            explanation: tex`The bound $V^{-4}$ holds whatever the radius, so summing over infinitely many radius scales diverges. The proof selects only the first switch beyond a checkpoint. Then it must control how many scales that first switch can skip.`,
            evidence: [passage('Choosing the first switch beyond a checkpoint, §17.5', 128, 'L8447-L8457')]
          },
          {
            id: 'four-t5',
            from: ['four-gap'],
            to: 'four-delay',
            kind: 'reduces',
            label: 'now about three bodies',
            question: 'What has the fourth body been traded for?',
            explanation: tex`The wait $j$ is a feature of the four-body orbit and has no obvious bound. The count $F$ depends only on the triple at launch, run on its own. So the question becomes one about three isolated bodies: how large is $F$ on average over launches?`,
            evidence: [passage('The block count, §17.5', 129, 'L8526-L8545'), P173]
          },
          {
            id: 'four-t4',
            from: ['four-gap', 'four-delay'],
            to: 'four-plane',
            kind: 'bounds',
            label: 'long waits are rare',
            question: 'Why do the two facts about F fit together?',
            explanation: tex`One says that a skip of $j$ scales needs $F$ at least proportional to $j$. The other says that $F$ has a finite integral for the isolated three-body motion. Both refer to the same triple at the same launch, so the sum over $j$ can be taken before the integral. Only the first moment of $F$ is needed.`,
            evidence: [passage('Why only the first moment is needed, §17.5', 129, 'L8526-L8545'), PLANE_SUM]
          }
        ]
      }
    },
    {
      id: 'flux',
      kind: 'claim',
      title: 'Price one transfer.',
      ref: 'Prop. 5.1',
      statementNodeId: 'j-single',
      obstacle: tex`Let a tight pair fly from one body to another. At speed $V$ the pair has size about $V^{-2}$, and it must hit a target of that size across a much larger distance. That could leave almost no volume.`,
      idea: tex`Count the volume of data that make one flight of length $L$ times the pair's size. At a fixed number of revolutions of the pair the count loses $d$ powers of $L$. Adding up the possible numbers of revolutions recovers one.`,
      outcome: tex`The flux is about $V^{-f}L^{k_d}$, with $f=d(N-1)-1-\frac{d(d-1)}2$ and $k_d=d(N-4)-\frac{d(d-1)}2+1$. With $L=V^{2+\rho}$ it grows for six bodies at $\rho=4/5$ and for five at $\rho=9$.`,
      remaining: 'One flight is not an orbit. A growing flux per flight would still vanish if each visit lost half of the orbits.',
      evidence: [P51, POWERS, SURPLUS, passage('Where the thresholds come from, §1.3', 5, 'L424-L432')]
    },
    {
      id: 'steer',
      kind: 'assumption',
      title: 'Quote two theorems.',
      ref: '§§7, 9',
      context: tex`Two results used without proof here. Input I is parts (1), (2) and (5) of Theorem 1.2 of "Symplectic approximation and scattering in the Newtonian three-body problem" (Paper II). Input T is Theorem 3.2 of "Tidal observation and steering in the Newtonian $N$-body problem" (Paper III), whose own proof uses Paper II.`,
      obstacle: 'When the pair meets a third body, the three must send it on toward a distant moving target. They have only a short time and only gravity to do it with.',
      idea: 'Input I supplies close three-body passages whose outgoing and incoming pairs can be matched in shape. Input T uses the faint tidal pull of the distant bodies as a measurement, and lets the passage carry out a prescribed reversible rearrangement of small cells of initial data.',
      outcome: tex`Granting both, an encounter can apply a chosen permutation of cells, preserving flux. The total loss is $O(L^{-P})$ in encounter units for any prescribed $P$.`,
      remaining: 'Everything positive below depends on these theorems, and so on the four computer checks in Paper II.',
      evidence: [SCOPE, INPUT_I_SOURCE, INPUT_I, passage('Opening of §9, on the source of Input T', 59, 'L3584-L3594'), INPUT_T, INPUT_T_LOSS]
    },
    {
      id: 'visit',
      kind: 'construction',
      title: 'Pass the volume through a visit.',
      ref: 'Lemma 12.1',
      statementNodeId: 'o-transfer',
      obstacle: 'The orbits arriving at a body and the orbits that will make the next flight are two thin, differently shaped sets. They barely overlap.',
      idea: 'Choose both sets so that they carry the same flux, with the same distribution in the variables the encounter can hardly change. Then let the encounter permute small cells, sending almost all arrivals to departures.',
      outcome: tex`A one-to-one, flux-preserving map from arrivals to departures. Both the arrivals it drops and the departures it misses have flux $O(L^{-c})$ for some $c>0$.`,
      remaining: 'This is one visit. Escape needs infinitely many, and a beginning.',
      evidence: [L121, P113, INPUT_T_LOSS],
      detail: {
        moves: [
          {
            id: 'visit-layout',
            kind: 'construction',
            title: 'Design an expanding route',
            ref: 'Lemma 6.1',
            statementNodeId: 'b-layout',
            obstacle: 'The bodies recoil at each visit, and the masses are arbitrary. A route must repeat at ever larger scales without accidental near collisions.',
            idea: tex`Treat flights as straight lines. Visits alternate between one base body and the others. Varying the flight times alone moves the transfer matrix in every symplectic direction, which leaves room to set the growth rates and the clearances.`,
            outcome: 'A periodic, nearly collinear route for any five or more masses, with Gaussian laws for small deviations that agree at each meeting.',
            evidence: [L61, P62, L63]
          },
          {
            id: 'visit-orient',
            kind: 'construction',
            title: 'Match the pair at both ends',
            ref: 'Lemma 8.1',
            statementNodeId: 'res-lemmar',
            obstacle: 'The pair must leave one meeting on exactly the ellipse the next meeting expects, although the triples have different masses and axes.',
            idea: 'Use the matched passages of Input I. Fix the axes by working backwards from infinity, then choose how far each triple rotates.',
            outcome: 'Reference choices for every late meeting, which can be recomputed from measurements of limited accuracy.',
            evidence: [L81, passage('Opening of §8', 51, 'L2988-L3008'), INPUT_I]
          },
          {
            id: 'visit-link',
            kind: 'construction',
            title: 'Collect flights of equal flux',
            ref: 'Prop. 11.3',
            statementNodeId: 'l-flux',
            obstacle: 'The joined flights form many thin sheets, one for each number of revolutions, with different densities.',
            idea: 'Keep well-spaced revolution counts, so that each endpoint identifies its flight. Cut each sheet to a width that cancels its exact density and leaves a Gaussian weight.',
            outcome: tex`A family of flights, called a link, whose flux is a fixed constant $C_I$ up to $O(L^{-c})$. At each end it has a known distribution in the variables that stay nearly fixed.`,
            evidence: [P113, D111, L101, passage('Opening of §11', 75, 'L4597-L4618')]
          },
          {
            id: 'visit-permute',
            kind: 'construction',
            title: 'Rearrange the cells',
            ref: '§§12.1–12.4',
            obstacle: 'The arriving and departing links have different spacings between revolution counts. Rounding a stretch coordinate by coordinate could send two cells to one.',
            idea: 'The needed stretch has determinant one. Write it as a product of shears. A shear can be rounded and then undone exactly, so the rounded version is still a permutation.',
            outcome: 'A reversible circuit that sends arriving cells to departing cells and fits within the limits of Input T.',
            evidence: [passage('Opening of §12', 81, 'L5112-L5126'), STRETCH, passage('The circuit, §12.4', 86, 'L5465-L5470')]
          },
          {
            id: 'visit-loss',
            kind: 'claim',
            title: 'Count what is lost',
            ref: '§12.5',
            obstacle: 'The rule depends on settings read from the orbit, so a loss per setting could pile up.',
            idea: tex`There are only $O(n)$ settings at visit $n$, and the output reveals which was used. So the map is one-to-one on the whole union. If the arriving and departing fluxes are $\Phi_i,\Phi_o$ and $e_i$ is dropped, the missed output is exactly $e_o=\Phi_o-\Phi_i+e_i$.`,
            outcome: tex`Both $e_i$ and $e_o$ are $O(L^{-c})$.`,
            evidence: [LOSS, L121]
          }
        ],
        transitions: [
          {
            id: 'visit-t1',
            from: ['visit-layout'],
            to: 'visit-orient',
            kind: 'applies',
            label: 'speeds and directions',
            question: 'What does the route tell each encounter?',
            explanation: tex`The straight-line route fixes the speed and direction with which the pair arrives at and leaves each body. Input I can match passages for any such speeds in a compact range. The route is periodic up to scale, so a finite list of requests covers every visit.`,
            evidence: [L61, INPUT_I, passage('Opening of §8', 51, 'L2988-L3008')]
          },
          {
            id: 'visit-t2',
            from: ['visit-layout', 'visit-orient'],
            to: 'visit-link',
            kind: 'constructs',
            label: 'solve for true flights',
            question: 'How do straight lines become real orbits?',
            explanation: tex`The straight flights and matched passages give an approximate solution. Lemma 10.1 perturbs it to a genuine flight for each revolution count and each choice of the remaining free data. The uniqueness in that lemma is what later lets an endpoint identify its flight.`,
            evidence: [L101, node('res-lemmak', 'Lemma 4.1')]
          },
          {
            id: 'visit-t3',
            from: ['visit-link'],
            to: 'visit-permute',
            kind: 'transforms',
            label: 'same law at each base point',
            question: 'Why is equal total flux not enough?',
            explanation: tex`The encounter can barely change some of the variables. So arrivals with given values of those variables must go to departures with nearly the same values, and the two links must agree slice by slice. The matching Gaussian laws of the route, built into the link, give that agreement.`,
            evidence: [passage('Opening of §12', 81, 'L5112-L5126'), passage('Figure 2, §3.3', 22, 'L1510-L1552'), P113]
          },
          {
            id: 'visit-t4',
            from: ['visit-permute'],
            to: 'visit-loss',
            kind: 'bounds',
            label: 'add the margins',
            question: 'Where does volume disappear?',
            explanation: tex`Arrivals are dropped near the faces of the boxes, in the Gaussian tails, next to the rounding boundaries, and where the physical encounter of Input T fails. Each of these costs a power of $L$. Because the bound is absolute, it holds for any subset of arrivals, which the infinite chain will need.`,
            evidence: [LOSS, INPUT_T_LOSS, passage('Arrivals with room for processing, §11.5', 81, 'L5083-L5105')]
          }
        ]
      }
    },
    {
      id: 'escape',
      kind: 'construction',
      title: 'Repeat forever and time it.',
      ref: 'Prop. 13.4',
      statementNodeId: 'q-escape',
      obstacle: 'Infinitely many visits could still use up all the volume. The sequence also needs a well-behaved past, and the sections have to yield real initial conditions.',
      idea: tex`The scales $L_n$ grow geometrically, so the losses form a convergent series. Start by a deliberate near miss in backward time, which gives a normal past. Then choose the exponent $\rho$: flights take time about $V^{\rho-1}$ and have length about $V^\rho$.`,
      outcome: tex`An infinite volume of data, at every fixed energy and angular momentum. For $\rho<1$ the lifetime $T$ is finite and $D(t)\asymp(T-t)^{-\rho/(1-\rho)}$. For $\rho>1$ the orbit is complete and $D(t)\asymp t^{\rho/(\rho-1)}$.`,
      remaining: tex`Check that the two exponents needed for the theorem are allowed.`,
      evidence: [P134, T133, SURVIVAL],
      detail: {
        moves: [
          {
            id: 'escape-chain',
            kind: 'claim',
            title: 'Survive every visit',
            ref: '§12.6',
            obstacle: 'Losses at late visits must be charged to the starting data, after a very long composition of maps.',
            idea: 'The maps are one-to-one and preserve flux. So a loss at visit number one thousand, pulled back to the start, costs exactly what it cost there. No control of derivatives is needed.',
            outcome: tex`The total loss is at most $C\sum_jL_j^{-c}=O(L_0^{-c})$, smaller than the starting flux $C_I$ when $L_0$ is large.`,
            evidence: [SURVIVAL, MEASURE]
          },
          {
            id: 'escape-launch',
            kind: 'construction',
            title: 'Begin with a near miss',
            ref: 'Lemma 13.1',
            statementNodeId: 'q-miss',
            obstacle: 'The chain describes the future only. Followed backwards, an orbit would meet another body and need its own history.',
            idea: tex`Turn the pair by a small angle, about $L^{-1/5}$, as it enters the first encounter. In backward time it then misses its target, and all sites separate. A narrow window in one scale variable makes the turn happen only once.`,
            outcome: 'The past is normal: every body has a finite limiting mean velocity.',
            evidence: [L131, LAUNCH, T133]
          },
          {
            id: 'escape-real',
            kind: 'claim',
            title: 'Obtain real initial data',
            ref: 'Lemma 13.2',
            statementNodeId: 'q-physical',
            obstacle: 'The flux was counted in convenient coordinates, and the encounters may pass through regularized two-body collisions.',
            idea: tex`The map to physical sections is one-to-one and preserves flux. Flow each point for a short time to get disjoint arcs. Orbits that actually collide have zero volume by Proposition 2.5.`,
            outcome: tex`A set of ordinary, collision-free data of positive volume, at least $cV_n^{-3}n^{-2}$ when the launch is at visit $n$.`,
            evidence: [L132, THICKEN, T133, P25]
          },
          {
            id: 'escape-rates',
            kind: 'claim',
            title: 'Read off the growth',
            ref: 'Eq. (13.4)',
            statementNodeId: 'q-escape',
            obstacle: 'Positive volume and infinitely many visits do not yet say whether time runs out.',
            idea: tex`Add the flight times, each about $V_n^{\rho-1}$ with $V_n$ growing geometrically. The sum converges exactly when $\rho<1$.`,
            outcome: tex`The growth laws of Proposition 13.4. The lifetime can be restricted to any set of positive length, and spreading or rescaling the data makes the volume infinite.`,
            evidence: [CLOCK, VOLUME, P134]
          }
        ],
        transitions: [
          {
            id: 'escape-t1',
            from: ['escape-chain', 'escape-launch'],
            to: 'escape-real',
            kind: 'constructs',
            label: 'future and past together',
            question: 'Does the turn at the start spoil the count?',
            explanation: tex`The turn is a translation of cells that is the same for all points over a given cell base, so it preserves flux. Theorem 13.3 charges the same absolute loss at each visit as before. What remains is a set of orbits with a normal past that follow the whole chain.`,
            evidence: [T133, passage('Proof of Theorem 13.3', 95, 'L6147-L6181'), passage('Implementing the turn, §13.1', 92, 'L5931-L5964')]
          },
          {
            id: 'escape-t2',
            from: ['escape-real'],
            to: 'escape-rates',
            kind: 'applies',
            label: 'follow the clock',
            question: 'Why do all retained orbits obey one law?',
            explanation: tex`The scale variables of a retained orbit converge, with errors that are powers of $1/L_n$. So every flight time is a convergent multiple of the designed one, and the diameter stays comparable to $V_n^\rho$ during flight $n$. The exponent is therefore the same for every retained orbit, and only the constants vary.`,
            evidence: [CLOCK, VOLUME]
          }
        ]
      }
    },
    {
      id: 'conclude',
      kind: 'conclusion',
      title: 'Explosions start at six, racing at five.',
      statementNodeId: '1-threshold',
      obstacle: 'The parts are proved for different numbers of bodies, and mostly at fixed energy and angular momentum with the center of mass at rest. The theorem covers all the volumes at once.',
      idea: tex`For two and three bodies use the direct argument. For four and five, Theorem 14.1 gives completeness. For four, Theorem 17.1 then leaves only normal ends. Take $\rho=4/5$ for $N\ge6$ and restrict the lifetime to $(0,\tau)$. Take $\rho=9$ for $N\ge5$. Proposition 2.3 carries the conclusions to the other volumes.`,
      outcome: tex`Theorem 1.1. In the constructed examples the diameter grows like $(T-t)^{-4}$ for six or more bodies, and like $t^{9/8}$ for five or more.`,
      remaining: tex`The positive half stays conditional on Inputs I and T. The paper also leaves open whether the exceptional data can contain an open set.`,
      evidence: [T11, CLOSING, P23, SCOPE, passage('The question about open sets, §1', 2, 'L166-L168'), passage('The six-body example, §1.1', 4, 'L304-L309')]
    }
  ],

  transitions: [
    {
      id: 't-null',
      from: ['ends'],
      to: 'speed',
      kind: 'splits',
      label: 'show it is negligible',
      question: 'What has to be shown for few bodies?',
      condition: 'Few bodies: zero volume',
      context: 'On this branch there are four or five bodies for finite ends, and four for superlinear escape.',
      explanation: tex`An estimate must cover every possible motion, not one mechanism. This branch therefore assumes nothing about how the orbit escapes. It uses only energy, angular momentum and the preservation of volume. It is independent of the companion papers.`,
      evidence: [SCOPE, passage('Two separate difficulties, §1.3', 5, 'L424-L432'), T141]
    },
    {
      id: 't-positive',
      from: ['ends'],
      to: 'flux',
      kind: 'splits',
      label: 'show it is common',
      question: 'What has to be shown for more bodies?',
      condition: 'More bodies: positive volume',
      context: tex`On this branch $N\ge5$ for superlinear escape and $N\ge6$ for finite-time explosion.`,
      explanation: tex`Here one mechanism is enough, provided that a positive volume of data follows it. The mechanism is a bound pair that visits the other bodies in turn. Each encounter can tighten the pair, which releases energy and speeds up the next flight. The first question is how much volume one flight can carry.`,
      evidence: [passage('A shrinking binary and the flux of a flight, §1.1', 3, 'L248-L264'), P51]
    },
    {
      id: 't-impulse',
      from: ['speed'],
      to: 'four',
      kind: 'applies',
      label: 'finite ends are gone',
      question: 'What does the first bound leave for the second?',
      explanation: tex`For four bodies, Theorem 14.1 removes finite ends, so superlinear escape in infinite time is the only bad end left to exclude. One tool also carries over. Lemma 14.2 bounds how much separated groups can change each other's velocities, however long they interact, and Section 17 uses it over unlimited time. The flux count itself is new.`,
      evidence: [L142, passage('After Theorem 17.1', 122, 'L7987-L7993'), passage('Lemma 14.2 applied in §17.2', 123, 'L8106-L8125')]
    },
    {
      id: 't-visit',
      from: ['flux', 'steer'],
      to: 'visit',
      kind: 'constructs',
      label: 'spend the surplus',
      question: 'What does a growing flux pay for?',
      explanation: tex`Joining flights end to end imposes many restrictions: thin sections, spaced revolution counts, margins for the measurements. Each costs a small power of $L$. The strict inequality $k_d-f/p>0$, with $p=2+\rho$, leaves a positive power to spend on them.

Input T does the other half. It turns the encounter into a device that can rearrange arrivals. Without it, a uniform lower bound for each transfer separately would say nothing about passing through all of them.`,
      evidence: [SURPLUS, INPUT_T, passage('Two problems left by the scaling argument, §3.2', 21, 'L1481-L1485')]
    },
    {
      id: 't-repeat',
      from: ['visit'],
      to: 'escape',
      kind: 'applies',
      label: 'losses that add up',
      question: 'Why can a positive volume survive infinitely many visits?',
      explanation: tex`Section 3.3 isolates what is needed. Suppose that sets $C_n$ on successive sections all have nearly the same mass, and that one-to-one, mass-preserving maps $P_n$ send almost all of $C_n$ into $C_{n+1}$. If the errors have a finite sum, a positive part of an initial set survives every step.

A loss of a fixed fraction at each visit would leave nothing. What matters is that the losses here are absolute and shrink with the scale.`,
      matchHeads: ['Supplied by one visit', 'Required by §3.3'],
      matches: [
        {
          supplied: tex`Every late link has flux $C_I+O(L^{-c})$, with the same $C_I>0$`,
          required: tex`$|\mu_n(C_n)-c|\le\epsilon_n$ with a fixed $c>0$`,
          note: tex`The constant $c$ on the right is the common mass. It is not the exponent $c$ on the left.`,
          evidence: [P113, MEASURE]
        },
        {
          supplied: 'The flight, then the encounter, give a flux-preserving partial injection into the next link',
          required: tex`A flux-preserving partial injection $P_n$ from $C_n$ to $C_{n+1}$`,
          evidence: [P113, L121, MEASURE]
        },
        {
          supplied: tex`The omitted arrivals have flux $O(L^{-c})$, over all settings together`,
          required: tex`$\mu_n(C_n\setminus\operatorname{dom}P_n)\le\epsilon_n$`,
          evidence: [L121, LOSS, MEASURE]
        },
        {
          supplied: tex`$L_n=V_n^{p}$ with $V_n=g^n$ and $g>1$`,
          required: tex`$\sum_n\epsilon_n<\infty$`,
          note: tex`With $\epsilon_n$ a constant times $L_n^{-c}$, this is a geometric series.`,
          evidence: [passage('The scales of the route, §6', 36, 'L2499-L2503'), SURVIVAL, MEASURE]
        }
      ],
      conclusion: 'So the surviving flux is the starting flux less a convergent sum, which is positive when the chain starts at a large enough scale.',
      evidence: [MEASURE, SURVIVAL]
    },
    {
      id: 't-close',
      from: ['ends', 'four', 'escape'],
      to: 'conclude',
      kind: 'closes-cases',
      label: 'collect the claims',
      question: 'How do the pieces give sharp thresholds?',
      explanation: tex`Each threshold needs both branches. For finite-time explosion, Theorem 14.1 gives zero volume up to five bodies, and $\rho=4/5$ gives positive volume from six on. For superlinear escape, Theorem 17.1 gives zero volume up to four bodies, and $\rho=9$ gives positive volume from five on. The list of possible ends turns "not superhyperbolic" into "has finite mean velocities".

The construction alone hints at the same numbers. It gives a finite lifetime only when $p=2+\rho<3$. For five bodies the surplus condition requires $p>3$ in the plane and $p>8$ in space. That is a limit of one mechanism, though. The proof for five bodies is Theorem 14.1.`,
      evidence: [CLOSING, T21, T141, T171, P134, passage('The allowed exponents, §3.2', 21, 'L1473-L1479'), reading('The remark that the construction alone is not a proof for five bodies')]
    }
  ],

  traces: [
    {
      id: 'flux',
      name: 'Flux',
      about: 'The volume of orbits crossing a section per unit time. The left branch bounds it from above, the right branch keeps it from vanishing. A partial selection.',
      stops: [
        { moveId: 'speed-sweep', note: tex`A small flux means a small volume of data: at most $T$ times as much.`, evidence: [SWEEP] },
        { moveId: 'four-middle', note: tex`For four bodies, each flight at speed $V$ carries at most $CV^{-4}$ in the plane.`, evidence: [MIDDLE] },
        { moveId: 'flux', note: tex`For one transfer by a tight pair the flux is about $V^{-f}L^{k_d}$, which can grow.`, evidence: [P51] },
        { moveId: 'visit-link', note: tex`The growing flux is cut down to families that all carry the same constant $C_I$.`, evidence: [P113] },
        { moveId: 'escape-chain', note: tex`Infinitely many visits cost only $O(L_0^{-c})$ of it.`, evidence: [SURVIVAL] },
        { moveId: 'escape-real', note: 'The remaining flux, flowed for a short time, becomes a positive volume of initial data.', evidence: [THICKEN] }
      ]
    },
    {
      id: 'imports',
      name: 'Companion results',
      about: 'Where Inputs I and T, and with them the four computer checks, enter. The left branch is free of them.',
      stops: [
        { moveId: 'steer', note: 'Both theorems are quoted. The computer checks are in the proof of Paper II, which Paper III also uses.', evidence: [SCOPE, INPUT_I_SOURCE] },
        { moveId: 'visit-orient', note: 'Input I supplies passages with matching pair shapes at the two ends of a flight.', evidence: [INPUT_I] },
        { moveId: 'visit-permute', note: 'Input T carries out the permutation of cells physically.', evidence: [INPUT_T, INPUT_T_LOSS] },
        { moveId: 'visit-loss', note: 'Input T(ii) bounds the flux lost when the physical encounter fails.', evidence: [LOSS] },
        { moveId: 'escape-launch', note: 'The turn that creates a normal past is computed with the terminal maps of Input T(i).', evidence: [passage('Proof of Lemma 13.1', 91, 'L5820-L5857')] }
      ]
    }
  ]
}
