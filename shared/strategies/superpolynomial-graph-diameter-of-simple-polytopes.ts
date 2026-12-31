// The strategy of "Superpolynomial graph diameter of simple polytopes". Model-written and checked against the TeX, mainly the
// proof of Theorem 1.1 (diameter.tex, L95–105), the recursion (recursion.tex) and the transfer lemmas (transfer.tex).
// The figure follows the logical order (states, scheduler, driver, ...); the paper presents the last steps first.
// Statement text is never repeated here: it comes from the digest through `nodeId`. Bump `version` when ids change.
import type { Evidence, Strategy } from '../strategy'

const tex = String.raw
const node = (nodeId: string, locator: string): Evidence => ({ basis: 'paper', nodeId, locator })
const passage = (locator: string, sourceRef: string): Evidence => ({ basis: 'paper', locator, sourceRef: `sections/${sourceRef}` })
const reading = (locator: string): Evidence => ({ basis: 'interpretation', locator })

const T11 = node('thm-main', 'Theorem 1.1')
const T21 = node('thm-seed', 'Theorem 2.1')
const L22 = node('lem-cap', 'Lemma 2.2')
const D31 = node('def-admissible', 'Definition 3.1')
const T32 = node('thm-scheduler', 'Theorem 3.2')
const L41 = node('lem-overlay', 'Lemma 4.1')
const L42 = node('lem-coupling', 'Lemma 4.2')
const L43 = node('lem-active', 'Lemma 4.3')
const L51 = node('lem-transfer', 'Lemma 5.1')
const L52 = node('lem-resource-transfer', 'Lemma 5.2')
const L53 = node('lem-two-chords', 'Lemma 5.3')
const L54 = node('lem-episode', 'Lemma 5.4')
const P61 = node('prop-iterated-crossing', 'Proposition 6.1')
const T71 = node('thm-coarse', 'Theorem 7.1')
const L72 = node('lem-primary', 'Lemma 7.2')
const L73 = node('lem-emission-escape', 'Lemma 7.3')
const L121 = node('lem-descent', 'Lemma 12.1')
const CLOSING = passage('Proof of Theorem 1.1, §2.2', 'diameter.tex#L95-L105')
const STABILITY = passage('Proof of Lemma 2.2, stability of the crossing costs', 'diameter.tex#L59-L75')
const NESTING = passage('Nested episodes, §6.2', 'recursion.tex#L53-L106')
const TRACER = passage('Forcing breaks at marked times, §6.1', 'recursion.tex#L12-L49')
const COUNTS = passage('Dimension and number of inequalities, §6.3', 'recursion.tex#L150-L257')
const SEED_PROOF = passage('Proof of Theorem 2.1, end of §6', 'recursion.tex#L259-L270')
const DRIVER = passage('The driver, §4.2', 'coupling.tex#L104-L158')

export const superpolynomialGraphDiameter: Strategy = {
  manuscriptId: 'Superpolynomial-graph-diameter-of-simple-polytopes-November-24-2026',
  version: '1',
  question: 'How can a polytope with few facets force every walk between some two of its vertices to be longer than any polynomial in the number of facets?',
  target: tex`For every positive integer-valued $s(n)=n^{o(1)}$ and all large $n$ there is a bounded simple rational polytope with exactly $n$ facets, dimension $n^{o(1)}$, and diameter $n^{\omega(1)}$, even when one move may cross any face of dimension at most $s(n)$.`,
  targetRef: 'Theorem 1.1',
  form: 'Explicit construction, iterated',
  summary: 'Build a system of inequalities in which crossing a time interval costs many segments, place copies of it inside itself so the cost multiplies while the inequalities barely grow, then close it up into a polytope.',
  reading: 'A chain of constructions, each one an ingredient of the next. The scheduler and the driver are also used directly further down. It runs in logical order from the innermost ingredient to the theorem. The paper presents it the other way round, with the last steps first.',

  moves: [
    {
      id: 'states',
      kind: 'construction',
      title: 'Give each time its own zero set.',
      ref: 'Thm. 7.1',
      statementNodeId: 'thm-coarse',
      obstacle: tex`The construction must reuse the same coordinates in many disjoint time intervals, or it needs too many of them. But a convex lower bound that is low at two times stays low between them, so a single coordinate cannot tell separated intervals apart.`,
      idea: tex`Use many coordinates and let the pattern of zeros identify the interval. Index $L$ intervals ("sites") by $s$. Attach to each site sets of labels $H_i(s)$, called bundles. A state is a vector of numbers in $[0,1]$, one per label, whose entries measure how costly it is for a path in a binary expression to avoid that label.`,
      outcome: tex`Finite sets of states at successive sample positions. At an interior sample of site $s$, a state vanishes on one whole bundle $H_i(s)$ and has at most $r$ zeros on any bundle of another site. Take any state just before a position and any state just after it. Some state at that position has every entry at most $\frac14$ of the larger of theirs.`,
      remaining: 'These are numbers at ordered positions. They still have to become linear inequalities in real time.',
      evidence: [T71, passage('One episode, opening of §11', 'layers.tex#L13-L31')],
      detail: {
        moves: [
          {
            id: 'states-gates',
            kind: 'construction',
            title: 'Keep some path uncovered',
            ref: 'Prop. 9.4',
            statementNodeId: 'prop-directional-cap',
            obstacle: tex`Random marks must be frequent, yet from each starting point some path has to miss all marks outside one site. When clusters of sites are merged $a$ at a time, the bound $t$ on the chance that all paths in one direction are hit can worsen to $at$.`,
            idea: tex`Each site has special blank terms at its edges, called keys, with random gates. Terms get colors, refined stage by stage, and each color gets a direction. If the small sets of keys that block all west paths have little weight, keep testing west. If they have much weight, switch east and make each east gate also pass one independent "barrier" bit per blocking set. Each round of an iterated bound then gains a factor below $\frac14$.`,
            outcome: tex`After each stage every color again has a direction in which coverage has probability at most $t$. After the last stage, a successful gate comes with a path to a leaf whose charges to successful gates all stay in that gate's site.`,
            evidence: [node('prop-directional-cap', 'Proposition 9.4'), node('lem-final-gates', 'Lemma 9.5'), passage('Opening of §9', 'switching.tex#L3-L18')]
          },
          {
            id: 'states-primary',
            kind: 'claim',
            title: 'Mark a fixed number of sites',
            ref: 'Lemma 7.2',
            statementNodeId: 'lem-primary',
            obstacle: tex`An expression can have arbitrarily many distinct nodes, so giving each its own random bit would make the probability space depend on its size.`,
            idea: tex`Index the bits by finite descriptions of nodes, called names. At a random depth of description, with high probability, equality of names near a fixed node looks like equality of nodes in some legal graph.`,
            outcome: tex`One finite probability space for $L_0=q^C$ sites. Each interior term is marked with probability at least $q^{-5}$, and from every blank term some path meets a given mark in at most one site, different from its own.`,
            evidence: [L72, node('lem-finite-names', 'Lemma 10.2'), node('lem-local-extension', 'Lemma 10.1')]
          },
          {
            id: 'states-escape',
            kind: 'claim',
            title: 'Avoid an index outside one site',
            ref: 'Lemma 7.3',
            statementNodeId: 'lem-emission-escape',
            obstacle: tex`The marks handle only $L_0$ sites and still allow one other site to repeat the mark.`,
            idea: tex`Group sites into blocks over $m$ levels and mark at every level. The emitted index also records one address bit per level, chosen where the starting site and the one repeating site differ.`,
            outcome: tex`For $L=L_0^m$ sites, from every term emitting index $i$ there is a path to a leaf that meets $i$ only in the starting site, with a number of turns bounded independently of the site lengths.`,
            evidence: [L73, passage('Distinguishing sites at successive scales, §7.2', 'numerical.tex#L103-L139')]
          },
          {
            id: 'states-cost',
            kind: 'construction',
            title: 'Turn avoiding paths into numbers',
            ref: 'Proof of 7.1',
            context: 'The closing argument of the proof of Theorem 7.1.',
            obstacle: 'Paths are combinatorial. The scheduler needs vectors with a strict drop between neighbors and controlled zeros.',
            idea: tex`Set the entry at a label to $4^{-k}$, where $k$ is the least cost of a path that avoids the label, and to zero if no path of bounded cost does. The cost grows by at least one with every added step.`,
            outcome: tex`Merging two neighbors gives entries at most $\frac14$ of the larger one. A term cannot avoid the label it emits, which gives the zero bundle. Labels come from polynomials of degree at most $r$, so bundles of two sites with the same index share at most $r$ labels.`,
            evidence: [T71, passage('Proof of Theorem 7.1', 'numerical.tex#L200-L260')]
          }
        ],
        transitions: [
          {
            id: 'states-t1',
            from: ['states-gates'],
            to: 'states-primary',
            kind: 'applies',
            label: 'gates become marks',
            question: 'How do gates give marks on terms?',
            explanation: tex`A term is marked when it has the randomly selected color, the gates at both of its keys succeed, and the finite names near both keys are reliable. Lemma 9.5 supplies the bounds on the gates that make this chance large enough. It also supplies the path: go outward to the first successful gate, then continue on a path whose further successful charges stay in that gate's site.`,
            evidence: [passage('Proof of Lemma 7.2', 'finite.tex#L172-L240'), node('lem-final-gates', 'Lemma 9.5')]
          },
          {
            id: 'states-t2',
            from: ['states-primary'],
            to: 'states-escape',
            kind: 'transforms',
            label: 'repeat over levels',
            question: 'Why does an address bit finish the job?',
            explanation: tex`Along the path from Lemma 7.2 the mark can recur in only one other site. Two different sites differ in some address bit, so recording that bit makes the recurrence fail the test. If the path has not reached a leaf, it ends at the edge of its block, which is a blank at the next level, and the same step is repeated there.`,
            evidence: [passage('Proof of Lemma 7.3', 'numerical.tex#L147-L172')]
          },
          {
            id: 'states-t3',
            from: ['states-escape'],
            to: 'states-cost',
            kind: 'bounds',
            label: 'few foreign zeros',
            question: 'Why are there few zeros on other bundles?',
            explanation: tex`Follow the west and east directions from a term at site $s$ to the first emission of $i$ on each side, at sites $s_-$ and $s_+$, then escape by Lemma 7.3. A zero with index $i$ must lie in both $H_i(s_-)$ and $H_i(s_+)$. If one of these sites is $s$, that set meets a foreign bundle in at most $r$ labels. Otherwise the two sites are different and their bundles share at most $r$ labels. If one direction meets no emission, there are no such zeros.`,
            evidence: [passage('Proof of Theorem 7.1, last paragraph', 'numerical.tex#L247-L260')]
          }
        ]
      }
    },
    {
      id: 'scheduler',
      kind: 'construction',
      title: 'Schedule forced equalities.',
      ref: 'Thm. 3.2',
      statementNodeId: 'thm-scheduler',
      obstacle: tex`At chosen times, a point on a low-dimensional face must be forced to make certain inequalities tight, so that their slacks can stand in for the missing coordinates of an inner system. This has to work in $N$ time intervals ("episodes") without paying for fresh coordinates in each.`,
      idea: tex`Build a system of inequalities $c\cdot z\ge\ell(x)$ with $c\ge0$, where $x$ is time. Some rows are "red" and grouped by a bucket $P$ and a request $i$ of a client program. Each episode has two endpoints, the anchors, and one interior time per bucket, its probe. The states from Theorem 7.1 decide which rows can become tight at which time.`,
      outcome: tex`Near the probe of $P$, the tight red rows at any vertex cover a set of requests that suffices for the client. At each anchor at most $2Vm$ buckets have a nearly tight red row, where $m$ is the number of requests and $V$ the number of labels. The number of coordinates is at most $10VBm$ for $B$ buckets.`,
      remaining: 'The scheduler only certifies which requests are usable. It does not yet cost a path anything.',
      evidence: [T32, passage('Forcing equality at selected times, §3.3', 'framework.tex#L113-L129')],
      detail: {
        moves: [
          {
            id: 'sched-blocks',
            kind: 'construction',
            title: 'Interpolate states in time',
            ref: '§11',
            statementNodeId: 'claim-thm-scheduler-1',
            obstacle: tex`States live at ordered positions. The prescribed times are real and unevenly spaced, and the $N=L^h$ episodes are far more than $L$ sites.`,
            idea: tex`Raise state entries to a high power $e$, so the factor $\frac14$ becomes $4^{-e}$ and beats any uneven spacing. Arrange episodes as leaves of an $L$-ary tree of time blocks, and give every block of one height the same coordinates, shifted by lines so that the current block dominates.`,
            outcome: tex`Convex lower bounds in time that enforce the state condition exactly at each sample, in modules of heights $0,\dots,h$.`,
            evidence: [node('claim-thm-scheduler-1', 'Proof of Theorem 3.2, convex interpolation'), node('claim-thm-scheduler-2', 'Proof of Theorem 3.2, dominance of the current block')]
          },
          {
            id: 'sched-descent',
            kind: 'claim',
            title: 'Tight output, or pass it down',
            ref: 'Lemma 12.1',
            statementNodeId: 'lem-descent',
            obstacle: tex`At a probe a module may have none of its own outputs at the floor. Then the obligation has to reach its children, all through one label.`,
            idea: tex`Shrink a small parameter $\sigma$ to zero. A vertex of the module tends to one of the states, which vanishes on a whole bundle of the current site. A tournament on that bundle singles out one label whose price can carry the obligation.`,
            outcome: tex`At each vertex, a module with all needed coordinates either has an output for bucket $P$ at its floor, or has a label at which every child is again at a vertex, with allowed raises of its floors.`,
            evidence: [L121]
          },
          {
            id: 'sched-viable',
            kind: 'claim',
            title: 'Certify the client at probes',
            ref: '§13.2',
            statementNodeId: 'claim-thm-scheduler-5',
            obstacle: 'A module may lack a coordinate, because the path only has some scheduler coordinates available.',
            idea: 'Give each client request one module, and design its list of alternatives to mirror what can happen: an option for each label, and one for each way a missing coordinate can be replaced.',
            outcome: tex`By induction, at any vertex at the probe of $P$, every client request either has a tight red row or has an alternative that is itself satisfied.`,
            evidence: [node('claim-thm-scheduler-5', 'Proof of Theorem 3.2, viability at probes'), passage('Assigning modules and coordinates, §13.1', 'compiler.tex#L11-L64')]
          },
          {
            id: 'sched-anchor',
            kind: 'claim',
            title: 'Keep the anchors quiet',
            ref: '§13.2',
            statementNodeId: 'claim-thm-scheduler-6',
            obstacle: 'The episode argument later needs a bucket in which nothing is tight at either end.',
            idea: 'Outputs come in classes with one member per bucket, and any two members of a class have a sum bounded below by a positive gap.',
            outcome: tex`Two nearly tight outputs in one class would break the gap, so each of the at most $2Vm$ classes accounts for at most one bucket.`,
            evidence: [node('claim-thm-scheduler-6', 'Proof of Theorem 3.2, anchor bound')]
          },
          {
            id: 'sched-prune',
            kind: 'construction',
            title: 'Prune rows, widen probes',
            ref: '§§13.3–13.5',
            obstacle: 'The full system has more rows than the budget allows, and its guarantee holds only at exact probe times.',
            context: 'The last three subsections of §13.',
            idea: 'Keep only the affine pieces that matter at the finitely many probe and anchor times. Then perturb the constants generically, which makes tight rows independent and lets each probe spread to a short band.',
            outcome: tex`$O_{r,L,V}(NBm[1+(Bm)^2])$ rows, and guarantees that hold on closed bands and survive small changes of the right-hand sides. The span bounds of Theorem 3.2 are read off the same construction.`,
            evidence: [node('claim-thm-scheduler-7', 'Proof of Theorem 3.2, pruning'), node('claim-thm-scheduler-8', 'Proof of Theorem 3.2, probe bands'), node('claim-thm-scheduler-9', 'Proof of Theorem 3.2, span bounds')]
          }
        ],
        transitions: [
          {
            id: 'sched-t1',
            from: ['sched-blocks'],
            to: 'sched-descent',
            kind: 'applies',
            label: 'vertices become states',
            question: 'What do the numerical states do here?',
            explanation: tex`After rescaling, the limit of a module's slice is a polyhedron, and at each of its vertices the numerical part is one of the states at that time. So the two properties of states enter directly. The zero bundle of the current site frees a set of prices to choose from. Having at most $r$ zeros on foreign bundles makes the tournament rows of other sites slack, so they do not interfere.`,
            evidence: [node('claim-lem-descent-4', 'Proof of Lemma 12.1, the limiting state'), node('claim-lem-descent-6', 'Proof of Lemma 12.1, one label for all children')]
          },
          {
            id: 'sched-t2',
            from: ['sched-descent'],
            to: 'sched-viable',
            kind: 'applies',
            label: 'descend by one label',
            question: 'Why does the descent match the client?',
            explanation: tex`The two outcomes of Lemma 12.1 are the two ways to satisfy a request. A tight output uses the request itself. A label passes the obligation to all children there, which are the modules attached for that option of the client. Since every tight child floor propagates to the root, the certificate is always a tight red row.`,
            evidence: [passage('Viability at probes, §13.2', 'compiler.tex#L77-L104')]
          },
          {
            id: 'sched-t3',
            from: ['sched-blocks'],
            to: 'sched-anchor',
            kind: 'bounds',
            label: 'positive pair gaps',
            question: 'Where do the gaps come from?',
            explanation: tex`Every class of outputs in a module carries explicit rows bounding the sum of two distinct members below by a positive number. At an anchor the red floors have value zero, so two members of one class cannot both be near their floors.`,
            evidence: [passage('Pair rows, equation in §11.3', 'layers.tex#L246-L252'), node('claim-thm-scheduler-6', 'Proof of Theorem 3.2, anchor bound')]
          },
          {
            id: 'sched-t4',
            from: ['sched-blocks', 'sched-viable', 'sched-anchor'],
            to: 'sched-prune',
            kind: 'transforms',
            label: 'both survive pruning',
            question: 'Why does deleting rows lose nothing?',
            explanation: tex`Both guarantees concern only the slices at the probes and anchors. The pruned and full systems have the same slices there, including the identities of tight red rows. This uses the interpolation in time: at a sample, the affine pieces kept for that sample imply those of every other sample, and the current block implies the other blocks. The later perturbations are taken small enough to keep the certificates at the probes and the bound at the anchors.`,
            evidence: [node('claim-thm-scheduler-7', 'Proof of Theorem 3.2, pruning'), node('claim-thm-scheduler-8', 'Proof of Theorem 3.2, probe bands')]
          }
        ]
      }
    },
    {
      id: 'driver',
      kind: 'construction',
      title: 'Couple a second clock.',
      ref: '§4',
      statementNodeId: 'lem-coupling',
      obstacle: tex`An expensive inner crossing should happen inside every episode. Giving each copy its own variables and inequalities would spend in facets what is gained in distance.`,
      idea: tex`Let each bucket carry two clock vectors whose readings $s,u$ define a second time $w=s-u$. Place many copies of the inner system on disjoint windows of the $w$-axis, using the same coordinates. The inner point can be read from either clock vector or from the slacks of the scheduler's red rows. Then eliminate $s$ and $u$ from the inequalities.`,
      outcome: tex`One system, the driver, on physical time $x$. A coupling row is tight exactly when its three constituents are tight at the canonical readings and each red slack it uses is the smallest in its group. Rows that combine two inner copies can be deleted without changing any slice with $0\le x\le1$.`,
      remaining: 'It must still be shown that a path through an episode really performs inner crossings.',
      evidence: [L42, L41, L43, DRIVER]
    },
    {
      id: 'episode',
      kind: 'claim',
      title: 'Charge each trip through an episode.',
      ref: 'Lemma 5.4',
      statementNodeId: 'lem-episode',
      obstacle: tex`A path may go back and forth in $x$ and in $w$, and it chooses when to cross each window. It could try to slip past the places where the inner system is readable.`,
      idea: tex`One bucket is idle at both anchors, so its reading $w$ must climb from below $1/4$ to above $3/4$. On the way it passes $q_*$ successive triples of windows. On each triple, either $x$ stays where one of the three readings works, or $x$ sweeps across a whole marked overlap.`,
      outcome: tex`Every admissible traversal contains $q_*$ subpaths with disjoint parameter interiors. Each has at least $D_*/2-1$ interior breaks, where $D_*$ is the number of segments the inner crossing costs, or it traverses one of $2B$ designated overlaps.`,
      remaining: 'The second outcome costs nothing yet. The overlaps have to be made expensive too.',
      evidence: [L54, L51, L52, L53],
      detail: {
        moves: [
          {
            id: 'ep-idle',
            kind: 'claim',
            title: 'Find an idle bucket',
            ref: 'Lemma 5.1',
            statementNodeId: 'lem-transfer',
            obstacle: tex`Nothing says in advance that the second time $w$ moves at all.`,
            idea: tex`At most $2Vm$ buckets are active at each anchor and $B>4Vm$, so some bucket is inactive at both. In an inactive bucket each clock must touch its floor. Otherwise its usable coordinates would give more than $J$ free directions, where $J$ is the allowed face dimension.`,
            outcome: tex`The reading $w$ of that bucket is within a small error of a prescribed value, which is $0$ at the early anchor and $1$ at the late one.`,
            evidence: [L43, L51]
          },
          {
            id: 'ep-triples',
            kind: 'claim',
            title: 'Cut it at the triples',
            ref: 'Proof of 5.4',
            context: 'The middle of the proof of Lemma 5.4.',
            obstacle: tex`Subpaths chosen along $w$ must not be counted twice when the path backtracks.`,
            idea: tex`For each triple of windows stop at the first visit to its right end, and start at the last visit to its left end before that. Then look at the physical times $x$ the subpath visits.`,
            outcome: tex`$q_*$ subpaths with disjoint interiors. On each, $x$ stays in the early phase, the late phase or the probe band, or it traverses a whole overlap between two of them.`,
            evidence: [passage('Proof of Lemma 5.4', 'transfer.tex#L238-L263')]
          },
          {
            id: 'ep-transfer',
            kind: 'claim',
            title: 'Read an inner crossing',
            ref: 'Lemmas 5.1, 5.2',
            statementNodeId: 'lem-resource-transfer',
            obstacle: tex`The inner cost bound applies only to admissible inner points: a set of usable coordinates must suffice, with at most $J$ free directions on it. The slack reading is built from minima, so this is not inherited directly.`,
            idea: tex`In the early phase use one clock, in the late phase the other. In the probe band, move the tight scheduler rows to equality, complete them to a vertex, and use the scheduler's guarantee there. The extra rows needed are counted against the unused free directions.`,
            outcome: tex`In each of the three ranges of $x$ one reading gives an admissible point of the inner system at time $w$, for the clocks as long as $1/4\le w\le3/4$.`,
            evidence: [L52, L51, D31]
          },
          {
            id: 'ep-chords',
            kind: 'claim',
            title: 'Straighten it cheaply',
            ref: 'Lemma 5.3',
            statementNodeId: 'lem-two-chords',
            obstacle: 'On one straight segment of the driver, the row giving the smallest slack can change many times, so the inner path may have many more bends than the outer one.',
            idea: 'Slacks along the image are nonnegative concave functions, so one that vanishes at an interior point vanishes throughout. Replace the image by two chords through its midpoint.',
            outcome: tex`One outer segment becomes at most two inner segments, all admissible. So crossing a window costs the outer path at least $D_*/2-1$ breaks strictly inside.`,
            evidence: [L53, passage('The cost of a work window, §5.2', 'transfer.tex#L192-L210')]
          },
          {
            id: 'ep-count',
            kind: 'claim',
            title: 'Each subpath pays or overlaps',
            ref: 'Lemma 5.4',
            obstacle: tex`Every one of the $q_*$ subpaths has to be charged, whatever it does.`,
            context: 'The conclusion of the proof of Lemma 5.4.',
            idea: 'Each triple contains one window of each type, so whichever time range the subpath stays in, it crosses the matching window.',
            outcome: tex`Each subpath has at least $D_*/2-1$ interior breaks or contains a traversal of a designated overlap that stays inside it.`,
            evidence: [L54]
          }
        ],
        transitions: [
          {
            id: 'ep-t1',
            from: ['ep-idle'],
            to: 'ep-triples',
            kind: 'applies',
            label: tex`$w$ must climb`,
            question: 'Why does the path meet every triple?',
            explanation: tex`The reading $w$ is continuous along the path. It starts below $1/4$ and ends above $3/4$, and all the windows lie in between. So $w$ passes every triple in order, however often it turns back.`,
            evidence: [passage('Proof of Lemma 5.4', 'transfer.tex#L232-L244')]
          },
          {
            id: 'ep-t2',
            from: ['ep-transfer'],
            to: 'ep-chords',
            kind: 'transforms',
            label: 'admissible',
            question: 'Why not a single chord?',
            explanation: tex`Admissibility holds pointwise on the image, but a straight chord between its ends can make extra rows tight and lose it. The paper gives a small example with three coordinates. Keeping the midpoint avoids this: on each open half exactly the midpoint's rows are tight, so its certificate still works.`,
            evidence: [L53, passage('Example after Lemma 5.3', 'transfer.tex#L176-L190')]
          },
          {
            id: 'ep-t3',
            from: ['ep-triples', 'ep-transfer', 'ep-chords'],
            to: 'ep-count',
            kind: 'applies',
            label: 'one window per range',
            question: 'Why does staying in one range cost breaks?',
            explanation: tex`If $x$ stays in one of the three ranges, Lemma 5.1 or 5.2 makes the matching reading admissible along the whole subpath, and the subpath crosses the matching window of its triple. That is a full crossing of a copy of the inner system, whose cost transfers back with a loss of a factor two. If $x$ does not stay in one range, it has crossed an overlap from end to end.`,
            evidence: [passage('Proof of Lemma 5.4, last two paragraphs', 'transfer.tex#L246-L263'), L51, L52, L53, L41]
          }
        ]
      }
    },
    {
      id: 'nest',
      kind: 'claim',
      title: 'Nest episodes to multiply the cost.',
      ref: 'Prop. 6.1',
      statementNodeId: 'prop-iterated-crossing',
      obstacle: 'A path can avoid the inner crossings by running through overlaps instead, and an overlap on its own is free.',
      idea: tex`Put another episode inside every overlap, to a fixed depth $g_*$. At the deepest overlaps place kinked lower bounds $z_i\ge f(x)$, which force a break at each of $R$ marked times. Taking overlaps all the way down then costs $Rq_*^{g_*}$, which is no cheaper than the inner crossings. Level 1 is only such kinked bounds, with $RN$ marked times. The system built at each level is the inner system of the next.`,
      outcome: tex`At level $j$ a full crossing of $[0,1]$ has at least $D_j=4^{1-j}RN^jq_*^{j-1}$ segments, and at levels $j\ge2$ each of the $N$ outer episodes costs at least $D_j/N$ interior breaks.`,
      remaining: 'The cost is large. It means something only if the number of inequalities stayed small.',
      evidence: [P61, TRACER, NESTING]
    },
    {
      id: 'seed',
      kind: 'claim',
      title: 'Check that inequalities stay few.',
      ref: 'Thm. 2.1',
      statementNodeId: 'thm-seed',
      obstacle: tex`Each level gains a factor of about $N$ in cost. If each level also multiplied the number of rows by $N$, the cost would not outgrow the number of facets by much.`,
      idea: tex`Every coupling row involves at most one row of an inner copy, so the row count grows linearly in the inner count, with a small factor. Track the size of row supports as well, since each supported request can be replaced by up to $2V$ different red rows.`,
      outcome: tex`For fixed $K\ge2$ and $0<\eta<1$: a polyhedron with $p+1\le N^\eta$ coordinates and $F+3\le RN^{1+\eta}$ rows. If the path stays on slice faces of dimension at most $k+1$, with $k=\lfloor N^\gamma\rfloor$, crossing $[0,1]$ takes at least $RN^K$ pieces.`,
      remaining: 'This is a statement about paths in a polyhedron that need not be bounded, simple or rational.',
      evidence: [T21, COUNTS, SEED_PROOF]
    },
    {
      id: 'cap',
      kind: 'construction',
      title: 'Close it into a simple polytope.',
      ref: 'Lemma 2.2',
      statementNodeId: 'lem-cap',
      obstacle: 'Bounding the polyhedron, making it simple and making it rational all change its faces. The crossing cost could be lost on the way.',
      idea: tex`Cap time by two inequalities and the sum of the other coordinates by one. Show by a limiting argument that the costs survive any small enough change of the right-hand sides. Then perturb to make every vertex simple, and approximate by rational coefficients with the same face lattice.`,
      outcome: tex`A bounded simple rational polytope of dimension at most $N^\eta$ with at most $RN^{1+\eta}$ facets. Two vertices whose times differ by a fraction $g$ of the range are at $k$-move distance at least $RN^{K-1}\max\{0,Ng-8\}$.`,
      remaining: tex`For each fixed $K$ this is a polynomial bound with a fixed exponent. The exponent still has to grow with $n$.`,
      evidence: [L22, STABILITY]
    },
    {
      id: 'conclude',
      kind: 'conclusion',
      title: 'Let the exponent grow with n.',
      ref: 'Thm. 1.1',
      statementNodeId: 'thm-main',
      obstacle: tex`The theorem asks for exactly $n$ facets, for every large $n$, and for a distance beyond every fixed power of $n$.`,
      idea: tex`For $j\ge2$ take $K=j+2$, $\eta=1/(4j)$, $R=1$, and the largest allowed $N$ with $N^{1+\eta}\le n/2$. Multiply the polytope by a polygon to reach exactly $n$ facets. Move from $j$ to $j+1$ only once $n$ reaches a threshold $n_{j+1}$.`,
      outcome: tex`Distance at least $N^{j+1}\ge n^{(1-1/j)(j+1)}$ between vertices whose objective values differ by a fraction $n^{-\alpha}$ of the range, for each fixed $0<\alpha<1$. The dimension is $n^{o(1)}$. With $s(n)=1$ this contradicts the polynomial Hirsch conjecture.`,
      remaining: tex`Nothing for this theorem. The paper gets Theorem 1.2, with dimension and facet excess both prescribed, from the same lemma by using the multiplier $R$.`,
      evidence: [T11, CLOSING, node('thm-excess', 'Theorem 1.2')]
    }
  ],

  transitions: [
    {
      id: 't-realize',
      from: ['states'],
      to: 'scheduler',
      kind: 'constructs',
      label: 'interpolate over time',
      question: 'How do number patterns become linear inequalities?',
      explanation: tex`First raise all state entries to a high power. For a cost vector $c\ge0$, take the smallest value of $c\cdot v$ over the resulting states $v$ at each sample time. The drop between neighbors makes these values a convex function of time, so each can be imposed by affine lower bounds that touch at a single sample. That is where the factor $\frac14$ is needed.

Theorem 7.1 allows any number of interior samples in a site, and the number of states per sample does not grow with it. So one site can hold a whole block of smaller episodes, and the construction can be repeated over $h$ scales to reach $N=L^h$ episodes.`,
      evidence: [node('claim-thm-scheduler-1', 'Proof of Theorem 3.2, convex interpolation'), passage('From ordered layers to prescribed times, §11.1', 'layers.tex#L62-L91')]
    },
    {
      id: 't-couple',
      from: ['scheduler'],
      to: 'driver',
      kind: 'applies',
      label: 'slacks replace coordinates',
      question: 'What does the scheduler have to guarantee for the coupling to work?',
      explanation: tex`The driver throws away the red rows themselves and keeps only their slacks, inside coupling rows. Red rows may then be slightly violated, by an amount of order $\tau$, a small parameter chosen last. So every guarantee of Theorem 3.2 has to hold with a tolerance, and it does.

Here $B$ is the number of buckets, $m$ the number of requests of the inner system, and $V$ the number of labels.`,
      matchHeads: ['Supplied by Theorem 3.2', 'Used by the driver'],
      matches: [
        {
          supplied: 'Deleting all red rows leaves an individual lower bound on every scheduler coordinate (Part 1)',
          required: 'After the red rows are replaced by coupling rows, the driver is still a blocking system with a lower bound on each coordinate',
          evidence: [T32, passage('Row count and activity, §4.2', 'coupling.tex#L236-L240')]
        },
        {
          supplied: tex`At an anchor there is a tolerance $\xi>0$: if all slacks are at least $-\xi$, at most $2Vm$ buckets contain a red row of slack at most $\xi$ (Part 3)`,
          required: tex`At most $2Vm$ active buckets at each anchor, although red slacks are only known to be at least $-O(\tau)$`,
          note: tex`Take $\tau$ small against $\xi$. With $B>4Vm$ this leaves a bucket inactive at both anchors.`,
          evidence: [T32, L43]
        },
        {
          supplied: tex`In a probe band, at each vertex of a slice restricted to a viable coordinate set, the requests with a tight red row are viable for the client (Part 2)`,
          required: tex`In the probe band, the slacks of the bucket give a point of the inner system with enough usable coordinates`,
          note: 'A driver point is usually not at a vertex. Lemma 5.2 completes its tight rows to a vertex of a perturbed slice first.',
          evidence: [T32, L52]
        },
        {
          supplied: 'In a probe band the tight normals at any feasible point of a restricted slice are independent (Part 2)',
          required: tex`The rows added to reach a vertex number exactly the free directions $j_0\le J$ that were left`,
          evidence: [T32, node('claim-lem-resource-transfer-2', 'Proof of Lemma 5.2, completing the tight equalities')]
        },
        {
          supplied: 'Both assertions of Part 2 survive arbitrary changes of the right-hand sides below a common tolerance',
          required: tex`Red bounds have to be moved by $O(\tau)$ to make the given point feasible`,
          evidence: [T32, L52]
        },
        {
          supplied: tex`One red row per request, for requests of span $s$ in one bucket, has supports of total span at most $5s$ (Part 5)`,
          required: 'Coupling rows whose supports stay small, so that the next level has few choices of red rows',
          note: 'Span counts the requests in a support together with all their ancestors. This row is used in the count for Theorem 2.1.',
          evidence: [T32, passage('Span, §6.3', 'recursion.tex#L197-L219')]
        }
      ],
      conclusion: tex`The scheduler never sees the inner system except through its program of requests. That is why the inner system can itself be a driver from the previous level.`,
      evidence: [DRIVER, L43, L52, reading('The table collects uses that the paper makes in §§4–6')]
    },
    {
      id: 't-traverse',
      from: ['scheduler', 'driver'],
      to: 'episode',
      kind: 'applies',
      label: 'three readings of w',
      question: 'Why does crossing in x force a crossing in w?',
      explanation: tex`The clock floors prescribe a difference that is $0$ at the start of an episode and $1$ at the end. In a bucket with no tight coupling row, a point on a low-dimensional face must touch these floors, so $w$ follows the prescribed difference there.

In between, the bucket may be active and $w$ is free. But then its point satisfies the inner inequalities at time $w$. For the reading from slacks, in the probe band, this rests on Theorem 3.2 itself: Lemma 5.2 moves the point to a vertex of the scheduler, where the tight red rows certify enough usable coordinates. The three readings cover different ranges of $x$, and the overlaps of those ranges are exactly the places where a path could change from one to another.`,
      evidence: [L51, L52, T32, L42, passage('Physical time and reading time, §4.1', 'coupling.tex#L27-L62')]
    },
    {
      id: 't-nest',
      from: ['scheduler', 'driver', 'episode'],
      to: 'nest',
      kind: 'transforms',
      label: 'fill every overlap',
      question: 'Why does the cost multiply?',
      explanation: tex`Each level is built from drivers, one for every place in the nesting, with the previous level as their inner system. Theorem 3.2 allows this: it accepts any prescribed episodes, and it fixes the shape of the inner program before that program is chosen. So all levels can be planned from the top down.

Let $A=D_{j-1}/2-1$ be the price of an inner crossing and $E_t$ the cost of an episode with $t$ layers of episodes left. Lemma 5.4 gives $E_t=q_*\min\{A,E_{t-1}\}$ with $E_0=R$, so $E_t=\min\{q_*A,\,Rq_*^t\}$. The depth $g_*$ is chosen so that $q_*^{g_*}\ge N^{2K}$, and the first term wins.

The subpaths are disjoint as pieces of the path, even when they visit the same overlap. A second visit is charged again. The $N$ outer episodes then add up, which gives the new factor $N$.`,
      evidence: [passage('Proof of Proposition 6.1', 'recursion.tex#L116-L148'), L54, T32, NESTING, TRACER]
    },
    {
      id: 't-count',
      from: ['scheduler', 'driver', 'nest'],
      to: 'seed',
      kind: 'bounds',
      label: 'cost against rows',
      question: 'Why do the rows not grow as fast as the cost?',
      explanation: tex`Eliminating the clock readings combines three rows, one for each clock vector and one for the slacks. If all three could come from inner copies, row counts would multiply. The windows are disjoint in $w$, so two inner copies are never tight together, and Lemma 4.2 allows every row that combines two of them to be deleted. Theorem 3.2 bounds the scheduler's own rows and coordinates, and keeps the supports of the new rows small. With $e=\eta/(200K)$ this gives $F_j\le RN^{1+20je}$ at level $j$.

Proposition 6.1 supplies the cost. Its hypothesis is an admissible crossing with parameter $J$. At the top level a point on a slice face of dimension at most $J=1+\lfloor N^\gamma\rfloor$ is admissible, with all coordinates taken as usable. That is the face condition in Theorem 2.1.`,
      evidence: [L42, T32, COUNTS, P61, SEED_PROOF, D31]
    },
    {
      id: 't-cap',
      from: ['seed'],
      to: 'cap',
      kind: 'applies',
      label: 'crossings become walks',
      question: 'Does the crossing bound really apply to walks in the polytope?',
      explanation: tex`A move across a face is drawn as a straight chord, so a walk is a segmented path in the polytope. The bound of Theorem 2.1 speaks about the original polyhedron, before it was capped and perturbed. The link is a limit: if arbitrarily small perturbations had walks that were too short, a subsequence would converge to a crossing of the original polyhedron that is too short.`,
      matchHeads: ['Supplied by Theorem 2.1', 'Required by Lemma 2.2'],
      matches: [
        {
          supplied: tex`$p+1\le N^\eta$ and $F+3\le RN^{1+\eta}$`,
          required: tex`Dimension at most $N^\eta$ and at most $RN^{1+\eta}$ facets, after capping`,
          note: 'The three spare rows are the two time bounds and the bound on the sum.',
          evidence: [T21, L22]
        },
        {
          supplied: tex`Points whose smallest slice face has dimension at most $k+1$`,
          required: tex`Moves across faces of dimension at most $k$`,
          note: 'Dropping the sum bound can raise the face dimension by one. The time bounds do not affect directions at a fixed time.',
          evidence: [T21, STABILITY]
        },
        {
          supplied: tex`At least $RN^K$ pieces for every crossing of $[0,1]$`,
          required: tex`Distance at least $RN^K$ between vertices on the two extreme time faces`,
          note: tex`Time is capped at $-1/N$ and $1+1/N$. Trimming a path to $[0,1]$ does not add pieces.`,
          evidence: [T21, L22]
        },
        {
          supplied: tex`At least $RN^{K-1}$ interior breaks on each of $N$ prescribed disjoint intervals`,
          required: tex`Distance at least $RN^{K-1}\max\{0,Ng-8\}$ for a time gap of a fraction $g$`,
          note: tex`Put one interval in each cell $[i/N,(i+1)/N]$. A gap contains at least $Ng-8$ complete cells. Interior breaks can be added over cells because each belongs to one traversal.`,
          evidence: [T21, passage('Proof of Lemma 2.2, separating objective levels', 'diameter.tex#L82-L89')]
        },
        {
          supplied: 'Bounds for paths that may reverse direction in time, in either orientation',
          required: 'Bounds for arbitrary walks, whose intermediate vertices can have any time',
          evidence: [T21, L22]
        }
      ],
      conclusion: 'Boundedness, simplicity and rationality are not supplied by Theorem 2.1. Lemma 2.2 adds them, using that the costs hold for all sufficiently small perturbations.',
      evidence: [L22, STABILITY, passage('Proof of Lemma 2.2, simplicity and rationality', 'diameter.tex#L77-L80')]
    },
    {
      id: 't-conclude',
      from: ['cap'],
      to: 'conclude',
      kind: 'applies',
      label: 'choose K by n',
      question: 'How does a fixed exponent become a superpolynomial bound?',
      explanation: tex`With $j$ fixed, $N\ge n^{1-1/j}$ and the distance is at least $N^{j+1}$ once $Ng-8\ge1$. The exponent is about $j$, so it has to increase. The thresholds $n_j$ are chosen so that for $n\ge n_j$ the construction for $j$ exists, its dimension is at most $n^{1/j}$, and $\lfloor N^\gamma\rfloor\ge s(n)$. The last condition can be met because, for fixed $j$, $N$ grows like a positive power of $n$ while $s(n)=n^{o(1)}$.

Multiplying by a polygon fixes the facet count exactly and adds two dimensions. Projecting a walk back to the first factor does not lengthen it, so the lower bound survives.`,
      evidence: [CLOSING, L22, passage('Prescribing dimension and facet count, §2.2', 'diameter.tex#L92-L93')]
    }
  ],

  traces: [
    {
      id: 'cost',
      name: 'The crossing cost',
      about: 'How the number of segments a path must use grows from one step to the next.',
      stops: [
        { moveId: 'episode', note: tex`An inner crossing costs $D_*$ segments. Reading it through the driver keeps at least $D_*/2-1$ interior breaks per window.`, evidence: [passage('The cost of a work window, §5.2', 'transfer.tex#L192-L210')] },
        { moveId: 'nest', note: tex`From level $j-1$ to $j$ the cost is multiplied by $Nq_*/4$, giving $D_j=4^{1-j}RN^jq_*^{j-1}$.`, evidence: [P61] },
        { moveId: 'seed', note: tex`At level $K$, since $q_*\ge4$, the cost is at least $RN^K$, or $RN^{K-1}$ interior breaks for each prescribed interval.`, evidence: [SEED_PROOF] },
        { moveId: 'cap', note: tex`It becomes a graph distance: at least $RN^{K-1}\max\{0,Ng-8\}$ across a fraction $g$ of the time range.`, evidence: [L22] },
        { moveId: 'conclude', note: tex`With $K=j+2$ and $R=1$ it is at least $N^{j+1}\ge n^{(1-1/j)(j+1)}$, and $j$ grows with $n$.`, evidence: [CLOSING] }
      ]
    }
  ]
}
