// The strategy of "A Torsion-Free Group Algebra with Zero Divisors". Model-written and checked against the TeX, mainly
// the closing proof of Theorem 1.1 (sections/factors.tex, L3–29) and the paper's own overview in §1. Statement text is
// never repeated here: it comes from the digest through `nodeId`. Prose is editorial; every entry points at what it
// rests on. Bump `version` when ids change.
import type { Evidence, Strategy } from '../strategy'

const tex = String.raw
const node = (nodeId: string, locator: string): Evidence => ({ basis: 'paper', nodeId, locator })
const passage = (locator: string, sourceRef: string): Evidence => ({ basis: 'paper', locator, sourceRef })
const reading = (locator: string): Evidence => ({ basis: 'interpretation', locator })

const T11 = node('thm-main', 'Theorem 1.1')
const L21 = node('lem-squared-words', 'Lemma 2.1')
const L22 = node('lem-prescriptions', 'Lemma 2.2')
const L23 = node('lem-diameter', 'Lemma 2.3')
const P31 = node('prop-bounded-pattern', 'Proposition 3.1')
const D41 = node('def-arrangement', 'Definition 4.1')
const L42 = node('lem-short-closure', 'Lemma 4.2')
const L43 = node('lem-planar-intervals', 'Lemma 4.3')
const L44 = node('lem-planar-separation', 'Lemma 4.4')
const P45 = node('prop-no-arrangements', 'Proposition 4.5')
const P51 = node('prop-topology', 'Proposition 5.1')
const L52 = node('lem-pictures', 'Lemma 5.2')
const C53 = node('cor-torsion-free', 'Corollary 5.3')
const TYPES = passage('Label sets and equation (2.1), §2.1', 'sections/types.tex#L10-L34')
const MATCHINGS = passage('The matchings, §2.1', 'sections/types.tex#L36-L47')
const COMPLEX = passage('Opening of §5, the complex X', 'sections/topology.tex#L3-L3')
const FACTORS = passage('Proof of Theorem 1.1, the two factors', 'sections/factors.tex#L6-L14')
const CANCEL = passage('Proof of Theorem 1.1, the cancellation', 'sections/factors.tex#L16-L28')
const SAFEGUARDS = passage('The two safeguards, §1', 'paper.tex#L84-L84')
const NOT_EXPLICIT = passage('Remark after the proof of Theorem 1.1', 'sections/factors.tex#L31-L34')
const ORDER = passage('Equations (4.3)–(4.5), the order of choices', 'sections/planar.tex#L262-L296')

export const zeroDivisors: Strategy = {
  manuscriptId: 'A-Torsion-Free-Group-Algebra-with-Zero-Divisors-September-23-2026',
  version: '1',
  question: 'How could two nonzero elements of a group algebra multiply to zero when no element of the group except the identity has finite order?',
  target: tex`There are a finitely presented torsion-free group $G$ and nonzero $\alpha,\beta\in\mathbb F_2[G]$ with $\alpha\beta=0$. Moreover, $G$ has a finite two-dimensional classifying space.`,
  targetRef: 'Theorem 1.1',
  form: 'Probabilistic existence, then a parity count',
  summary: tex`The paper claims a counterexample to Kaplansky's zero-divisor conjecture over the two-element field $\mathbb F_2$. A parity rule makes a product cancel. A probabilistic argument then shows that there are graphs for which the factors are nonzero and the group is torsion-free. The group is shown to exist and is not written down. The proof uses published theorems, chiefly the Lipton–Tarjan planar separator theorem and textbook theorems of Hurewicz and Whitehead. The paper cites no unproved companion result as an input. That describes its citations and is not a check of the proof.`,
  reading: 'The cancellation is the short branch and works for any matchings without short cycles. The long branch supplies the two safeguards, nonzero factors and no torsion, by ruling out certain pictures on a sphere. The last step needs both branches for the same graphs.',

  moves: [
    {
      id: 'graphs',
      kind: 'construction',
      title: 'Build random labelled graphs.',
      ref: '§2',
      obstacle: tex`Two demands pull apart. Over $\mathbb F_2$ a sum vanishes when equal terms come in even numbers, which asks for exact structure. Controlling a group defined by graphs asks for graphs without short coincidences, which random choices tend to give.`,
      idea: tex`Separate the two. Fix for every vertex $x$ the set $S_x$ of letters on its outgoing edges, so that parity is already built in. Then join the vertices at random, conditioned on having no cycle shorter than $L=\lfloor c\log n\rfloor$. Here $n$ is the number of vertices in each of two vertex sets $A,B$, and $c>0$ is small and fixed.`,
      outcome: tex`Labelled graphs $\Gamma=\Gamma_A\sqcup\Gamma_B$ with $|S_x\cap S_y|$ odd for all $x\in A$, $y\in B$, degrees between 129 and 132, and girth at least $L$. With probability tending to one, every component has diameter $O(L)$.`,
      remaining: 'A group, and control over long and complicated systems of paths in these graphs.',
      evidence: [TYPES, MATCHINGS, L21, L22, L23, reading('The contrast between structure and randomness is our wording')],
      detail: {
        moves: [
          {
            id: 'gr-types',
            kind: 'construction',
            title: 'Prescribe odd overlaps',
            ref: 'Eq. (2.1)',
            obstacle: tex`Every set $S_x$ on one side must meet every set $S_y$ on the other in an odd number of letters.`,
            idea: tex`Take an alphabet of 16516 signed letters: the 16513 points of the projective plane over the field with 128 elements, plus three extra letters, all paired into inverses. Each $S_x$ is a line of the plane, sometimes with extras. On $A$ the extras are two of the three or none. On $B$ they are all three or none.`,
            outcome: tex`$|S_x\cap S_y|$ is odd: two lines share 1 or 129 points, and the extras add 0 or 2. Every letter has the same frequency $p=129/16513$ on each side.`,
            evidence: [TYPES]
          },
          {
            id: 'gr-words',
            kind: 'claim',
            title: 'Bound the squared word weights',
            ref: 'Lemma 2.1',
            statementNodeId: 'lem-squared-words',
            obstacle: 'The label sets are highly structured, so some sequences of letters along a path are much likelier than others.',
            idea: tex`Let $w(t,u)$ be the frequency of the letter $u$ among the vertices of $B$ with outgoing $\bar t$, the inverse of $t$. It bounds the same frequency on $A$. Let $P(W)$ be the product of these weights along a word $W$. A weighted bound on the matrix of squares $w(t,u)^2$ shows that it shrinks.`,
            outcome: tex`The sum of $P(W)^2$ over all words of length $h$ is at most $e^{-2\delta h}$, for a fixed $\delta>0$ and all large $h$.`,
            evidence: [L21, passage('Turn weights, §2.2', 'sections/types.tex#L49-L70')]
          },
          {
            id: 'gr-match',
            kind: 'construction',
            title: 'Match edges, keep girth large',
            ref: 'Lemma 2.2',
            statementNodeId: 'lem-prescriptions',
            obstacle: 'Forbidding short cycles makes the random matchings dependent.',
            idea: tex`For each inverse pair $t,\bar t$, match the vertices with outgoing $t$ to those with outgoing $\bar t$ by a random bijection. Swapping an edge with a distant one that lies on no short cycle creates no new short cycle. Repeated swaps show that matchings with girth at least $L$ exist, and counting swaps bounds probabilities among them.`,
            outcome: tex`After $s$ matched pairs are prescribed, any further one has probability at most $1/(np-s-r_n)$ while that denominator is positive. Here $n$ is the number of vertices on each side, $p=129/16513$ is the frequency of each letter, and one error $r_n=o(n)$ serves all prescriptions.`,
            evidence: [L22, MATCHINGS]
          },
          {
            id: 'gr-diameter',
            kind: 'claim',
            title: 'Bound the diameter',
            ref: 'Lemma 2.3',
            statementNodeId: 'lem-diameter',
            obstacle: 'Later steps need short return paths between any two vertices of a component.',
            idea: 'A small vertex set that fails to double when its neighbors are added would contain too many edges. The edge bound makes that unlikely, so balls grow quickly.',
            outcome: tex`With conditional probability tending to one, every component has diameter at most $D_0L$, for a fixed $D_0$.`,
            evidence: [L23]
          }
        ],
        transitions: [
          {
            id: 'gr-t1',
            from: ['gr-types'],
            to: 'gr-words',
            kind: 'bounds',
            label: 'turn frequencies',
            question: 'Where do the turn weights come from?',
            explanation: tex`They are read off the label sets. Given one ordinary letter, another ordinary letter follows with frequency $1/129$, because two points lie on one line. An extra letter on $B$ forces the other extras, with weight 1, but extras are reached rarely from ordinary letters. The weighting in the proof balances these two effects.`,
            evidence: [passage('Table of weights and proof of Lemma 2.1', 'sections/types.tex#L51-L101'), reading('The phrase about balance is ours')]
          },
          {
            id: 'gr-t2',
            from: ['gr-types'],
            to: 'gr-match',
            kind: 'constructs',
            label: 'labels fixed first',
            question: 'Why fix the labels before the edges?',
            explanation: tex`The parity condition depends only on the sets $S_x$, so it holds however the edges are matched. The random choice is then free to be used for geometry alone. Every letter has the same frequency, so the vertices with outgoing $t$ and with outgoing $\bar t$ are equal in number and can be matched.`,
            evidence: [passage('After equation (2.1), §2.1', 'sections/types.tex#L28-L45')]
          },
          {
            id: 'gr-t3',
            from: ['gr-types', 'gr-match'],
            to: 'gr-diameter',
            kind: 'bounds',
            label: 'many edges are unlikely',
            question: 'Why do components have small diameter?',
            explanation: tex`Each label set contains a line, so every vertex has degree at least 129. A set of $k$ vertices that fails to double lies in a set of $2k$ vertices containing at least $129k/2$ edges. The bound of Lemma 2.2, applied edge by edge, makes this unlikely for all $k$ up to a small fixed fraction of $n$ together.`,
            evidence: [L23, passage('Proof of Lemma 2.3', 'sections/types.tex#L155-L170')]
          }
        ]
      }
    },
    {
      id: 'bounded',
      kind: 'exclusion',
      title: 'Exclude bounded patterns.',
      ref: 'Prop. 3.1',
      statementNodeId: 'prop-bounded-pattern',
      obstacle: tex`Consider a system of paths in the random graphs $\Gamma$ whose letters are almost all paired, equal or inverse, with paired letters on different edges. The paths may reuse an edge many times, so counting distinct edges misjudges how unlikely the system is.`,
      idea: tex`Sort the edges by how often they are used, and bound the expected number of copies of each layer. Paired stretches force words to repeat, which costs probability by the squared-word estimate. Multiply the bounds over the layers: the product is exponentially small, so one layer is already unlikely.`,
      outcome: tex`A fixed $\varepsilon>0$ such that, for any fixed $K,C,I$, systems with these bounds have probability tending to zero of existing: at most $K$ paths of total length $H$ between $L$ and $CL$, at most $I$ pairs of matched intervals, and at most $\varepsilon H$ unpaired letters. Here $L$ is the lower bound on cycle length. No path backtracks, and all are closed except possibly one, which starts at a root $x_A$ or $x_B$ fixed in advance.`,
      remaining: tex`The bounds $K,C,I$ are fixed. The pictures that matter later can have any number of paths.`,
      evidence: [P31, L21, L22, passage('Outline before the proof of Proposition 3.1', 'sections/entropy.tex#L45-L51')],
      detail: {
        moves: [
          {
            id: 'bp-stages',
            kind: 'construction',
            title: 'Layer edges by reuse',
            ref: 'Eqs. (3.2)–(3.4)',
            statementNodeId: 'claim-prop-bounded-pattern-4',
            obstacle: tex`The system traces out an image graph $\Delta$ inside $\Gamma$, where one edge can carry many letters.`,
            idea: tex`Large girth makes $\Delta$ a bounded number of chains, each used a bounded number of times. Let layer $j$ hold the edges used at least $j$ times, with $E_j$ edges and $V_j$ vertices.`,
            outcome: tex`The layers satisfy $\sum_jE_j=H$ and $\sum_j(V_j-E_j-k_j)\le0$. Here $k_1=1$ if a path starting at a root $x_A$ or $x_B$ is present, and every other $k_j$ is 0. So the total power of $n$ in the coming counts is at most zero.`,
            evidence: [node('claim-prop-bounded-pattern-1', 'Proof of Proposition 3.1, chains'), node('claim-prop-bounded-pattern-2', 'Proof of Proposition 3.1, equation (3.2)'), node('claim-prop-bounded-pattern-4', 'Proof of Proposition 3.1, equation (3.4)')]
          },
          {
            id: 'bp-blocks',
            kind: 'construction',
            title: 'Cut into aligned blocks',
            ref: 'Eqs. (3.5)–(3.8)',
            statementNodeId: 'claim-prop-bounded-pattern-7',
            obstacle: 'The paired stretches start and stop at arbitrary places, so they need not match up any fixed subdivision.',
            idea: tex`A pigeonhole choice of block length $s$, with $s\to\infty$ and $s/L\to0$, puts every shift between paired stretches close to a multiple of $s$. Each paired block then lies almost entirely over one partner block. Link the two.`,
            outcome: tex`In a linked group, one block's word determines the others up to $e^{o(s)}$ choices per block. A block linked to itself by a shift has only $e^{o(s)}$ words, and a link by a reflection is impossible. Few blocks are unmatched when few letters are unpaired.`,
            evidence: [node('claim-prop-bounded-pattern-5', 'Proof of Proposition 3.1, equation (3.5)'), node('claim-prop-bounded-pattern-6', 'Proof of Proposition 3.1, equation (3.6)'), node('claim-prop-bounded-pattern-7', 'Proof of Proposition 3.1, equations (3.7)–(3.8)')]
          },
          {
            id: 'bp-count',
            kind: 'claim',
            title: 'Bound each layer',
            ref: 'Eqs. (3.9)–(3.11)',
            statementNodeId: 'claim-prop-bounded-pattern-9',
            obstacle: tex`Each layer has many possible labelings, and each labeling has many possible positions in $\Gamma$.`,
            idea: tex`Fix the size $d_i\approx-\log P(W_i)$ of the turn weight of each block word $W_i$. Lemma 2.1 allows at most $e^{2d_i-\delta s}$ words of that size. Lemma 2.2 bounds the chance of the edges of one placed copy.`,
            outcome: tex`A number $B_j$ that bounds the expected number of copies of layer $j$. It combines $n^{V_j-E_j-k_j}$, a factor $e^{-d_i}$ for each block in the layer, and the number of labelings.`,
            evidence: [node('claim-prop-bounded-pattern-8', 'Proof of Proposition 3.1, equation (3.9)'), node('claim-prop-bounded-pattern-9', 'Proof of Proposition 3.1, equation (3.10)'), node('claim-prop-bounded-pattern-10', 'Proof of Proposition 3.1, equation (3.11)'), L21, L22]
          },
          {
            id: 'bp-select',
            kind: 'exclusion',
            title: 'Find one unlikely layer',
            ref: 'Eq. (3.12)',
            statementNodeId: 'claim-prop-bounded-pattern-12',
            obstacle: 'A single layer may have a large expected count, and the layers are not independent.',
            idea: tex`Multiply the bounds $B_j$ as plain numbers. With $b$ unpaired letters, $\log\prod_jB_j\le-\frac{\delta}{2}H+a_0b+o(L)$ for a constant $a_0$ depending only on the turn weights. Choose $\varepsilon$ so that $b\le\varepsilon H$ leaves this at most $-\delta H/4$.`,
            outcome: tex`Some layer has expected count at most $e^{-\delta H/(4M)}$, with $M$ a bound on the number of layers. A copy of the system contains every layer, so it is at least that unlikely. There are only $e^{o(L)}$ patterns to add up.`,
            evidence: [node('claim-prop-bounded-pattern-11', 'Proof of Proposition 3.1, equation (3.12)'), node('claim-prop-bounded-pattern-12', 'Proof of Proposition 3.1, stage selection')]
          }
        ],
        transitions: [
          {
            id: 'bp-t1',
            from: ['bp-stages'],
            to: 'bp-blocks',
            kind: 'constructs',
            label: 'boundedly many chains',
            question: 'Why can one block length serve all pairings?',
            explanation: tex`The chains, their traversals and the given interval pairs are bounded in number, so the paired stretches split into boundedly many comparisons, each a shift or a reflection of a chain. The pigeonhole argument handles a fixed number of shifts at once. With an unbounded number, the blocks could become too short for the word estimate.`,
            evidence: [node('claim-prop-bounded-pattern-5', 'Proof of Proposition 3.1, equation (3.5)'), passage('Comparisons along chains', 'sections/entropy.tex#L186-L221'), reading('The last sentence is ours')]
          },
          {
            id: 'bp-t2',
            from: ['bp-stages', 'bp-blocks'],
            to: 'bp-count',
            kind: 'bounds',
            label: 'count the copies',
            question: 'What do the layers and the blocks each contribute?',
            explanation: tex`The layer says how many vertices are free and how many edges must be present, which gives the power of $n$. The linked blocks say how many labelings are possible: choose the word of one block in each linked group, then extend. The choice is counted for the whole group even when only some of its blocks are in the layer.`,
            evidence: [passage('Proof of (3.10)', 'sections/entropy.tex#L411-L441'), passage('Proof of (3.11)', 'sections/entropy.tex#L451-L467')]
          },
          {
            id: 'bp-t3',
            from: ['bp-stages', 'bp-blocks', 'bp-count'],
            to: 'bp-select',
            kind: 'excludes',
            label: 'multiply the bounds',
            question: 'Why is the product small?',
            explanation: tex`The powers of $n$ multiply to at most 1, by the inequality for the layers. In a linked group with no block linked to itself, whose most used block occurs $z$ times out of $S$ occurrences in total, matching gives $2z\le S+(\text{unmatched occurrences})$. So the $e^{2d_i}$ gained in choosing words is paid for by the factors $e^{-d_i}$, up to a cost for unmatched blocks. What is left is at most $e^{-\delta s/2}$ per block occurrence. Self-linked groups have almost no choice of word and keep the full cost.`,
            evidence: [node('claim-prop-bounded-pattern-11', 'Proof of Proposition 3.1, equation (3.12)'), passage('The two cases for a link component', 'sections/entropy.tex#L473-L518')]
          }
        ]
      }
    },
    {
      id: 'factors',
      kind: 'construction',
      title: tex`Build $G$ and cancel.`,
      ref: '§1, §6',
      obstacle: tex`Vertices of a graph are not group elements, and a path label depends on the path.`,
      idea: tex`Map the labelled graphs $\Gamma_A,\Gamma_B$ to a rose $F$, one loop per inverse pair of letters, and attach a cone on each component. Call the complex $X$ and set $G=\pi_1(X)$. Closed paths now have trivial label, so a vertex $x$ in the component $A'$ of a root $x_A$, a vertex of $\Gamma_A$ fixed in advance, has one label $g_x\in G$, read along any path from $x_A$. Define $h_y$ for $y$ in the component $B'$ of $x_B$ likewise.`,
      outcome: tex`A finite two-dimensional complex $X$ with group $G$. The sums $\alpha=\sum_{x\in A'}g_x$ and $\beta=\sum_{y\in B'}h_y^{-1}$ satisfy $\alpha\beta=0$ in $\mathbb F_2[G]$.`,
      remaining: tex`This alone proves nothing: $\alpha$ or $\beta$ might itself be zero, and $G$ might have elements of finite order. Excluding these is what the paper calls the two safeguards.`,
      evidence: [COMPLEX, FACTORS, CANCEL, SAFEGUARDS]
    },
    {
      id: 'planar',
      kind: 'exclusion',
      title: 'Exclude pictures of any size.',
      ref: 'Prop. 4.5',
      statementNodeId: 'prop-no-arrangements',
      obstacle: tex`A reduced spherical arrangement is a finite set of disks on a sphere whose boundaries carry paths in $\Gamma$, with every letter joined by non-crossing arcs to an inverse letter on a different edge. It can have any number of disks, so Proposition 3.1, which has fixed size bounds, does not apply directly.`,
      idea: 'Cut a large arrangement into pieces of bounded length, close each piece cheaply, and use the Lipton–Tarjan planar separator theorem to split the pieces into bounded clusters. An averaging argument finds one cluster of the kind that Proposition 3.1 makes improbable.',
      outcome: tex`With probability tending to one, $\Gamma$ admits no reduced spherical arrangement. In particular, for every large enough $n$ of the allowed form (a multiple of $2\cdot16513^2$), graphs exist that have the prescribed label sets, girth at least $L$, the diameter bound and no arrangement.`,
      remaining: 'A link between these pictures and the group.',
      evidence: [P45, D41, L42, L43, L44, passage('The remaining obstacle, §1', 'paper.tex#L90-L90')],
      detail: {
        moves: [
          {
            id: 'pl-split',
            kind: 'construction',
            title: 'Split and close long paths',
            ref: 'Lemma 4.2',
            statementNodeId: 'lem-short-closure',
            obstacle: tex`Proposition 3.1 wants closed paths of length $O(L)$, where $L$ is the lower bound on cycle length. A disk boundary can be far longer, and a cut segment is not closed.`,
            idea: tex`Cut paths longer than $UL$ into segments of length between $UL/3$ and $UL$, for a large constant $U$. Close each by a return of at most $DL$ edges, with $D$ fixed. The return uses the diameter bound and short detours that prevent backtracking.`,
            outcome: tex`$N'$ pieces, each of length at most $(U+D)L$, with $N'L\le2H_0$ where $H_0$ is the original total length. The added letters are unpaired and number at most $\frac{3D}{U}H_0$.`,
            evidence: [L42, node('claim-prop-no-arrangements-2', 'Proof of Proposition 4.5, splitting'), L23]
          },
          {
            id: 'pl-intervals',
            kind: 'claim',
            title: 'Group the pairs in intervals',
            ref: 'Lemma 4.3',
            statementNodeId: 'lem-planar-intervals',
            obstacle: 'Letters are paired one by one. Proposition 3.1 needs a bounded number of paired intervals.',
            idea: tex`If two neighboring arcs bound a two-sided region, the pairing continues from one letter to the next. Euler's formula on the sphere limits the places where it does not.`,
            outcome: tex`At most $6N'$ pairs of intervals describe the whole pairing, and each interval lies inside one piece.`,
            evidence: [L43, node('claim-lem-planar-intervals-3', 'Proof of Lemma 4.3, equation (4.2)')]
          },
          {
            id: 'pl-separate',
            kind: 'construction',
            title: 'Separate into small clusters',
            ref: 'Lemma 4.4',
            statementNodeId: 'lem-planar-separation',
            obstacle: tex`The $N'$ pieces may all be connected through their pairings.`,
            idea: tex`Treat pieces as vertices and arcs as edges. This graph is still planar. Applying the Lipton–Tarjan separator theorem repeatedly, delete at most $\eta N'$ pieces, with $\eta$ a small constant.`,
            outcome: tex`Clusters of at most $K$ pieces, for a constant $K$, with no pair joining two clusters. The deletion takes the partner from at most $2\eta UH_0$ surviving letters. Here $H_0$ is the original total length and each piece holds at most $UL$ original letters.`,
            evidence: [L44, node('claim-prop-no-arrangements-3', 'Proof of Proposition 4.5, planarity'), node('claim-prop-no-arrangements-4', 'Proof of Proposition 4.5, equations (4.8)–(4.9)')]
          },
          {
            id: 'pl-choose',
            kind: 'exclusion',
            title: 'Pick a forbidden cluster',
            ref: 'End of proof of 4.5',
            statementNodeId: 'claim-prop-no-arrangements-6',
            obstacle: 'The bounds so far are totals. One cluster has to meet every hypothesis of Proposition 3.1.',
            idea: tex`Discard clusters with too many unpaired letters, those with too many intervals, and the single possible cluster shorter than $L$. These cost at most $\frac1{16}$, $\frac1{16}$ and $\frac12$ of $H_0$, out of at least $\frac{15}{16}H_0$.`,
            outcome: tex`At least $\frac5{16}H_0$ is left, so a suitable cluster exists. It is one of the patterns that Proposition 3.1 makes improbable.`,
            evidence: [node('claim-prop-no-arrangements-5', 'Proof of Proposition 4.5, surviving length'), node('claim-prop-no-arrangements-6', 'Proof of Proposition 4.5, the chosen cluster')]
          }
        ],
        transitions: [
          {
            id: 'pl-t1',
            from: ['pl-split'],
            to: 'pl-intervals',
            kind: 'applies',
            label: 'count by pieces',
            question: 'What does the splitting do to the pairing?',
            explanation: tex`Only the original letters are paired, so closing a piece adds nothing to compare. The cuts can break an interval, and Lemma 4.3 counts them: with $N'$ pieces from at most $N'$ boundaries it needs at most $12N'$ cuts, hence at most $6N'$ interval pairs.`,
            evidence: [L43, passage('Proof of Lemma 4.3, the cut set', 'sections/planar.tex#L182-L209')]
          },
          {
            id: 'pl-t2',
            from: ['pl-split', 'pl-intervals'],
            to: 'pl-separate',
            kind: 'transforms',
            label: 'delete few pieces',
            question: 'Why does deleting pieces cost so little?',
            explanation: tex`Every piece holds at most $UL$ original letters, and $N'L\le2H_0$. Deleting $\eta N'$ pieces therefore removes at most $2\eta UH_0$ letters. Because each interval lies in one piece, an interval pair is kept or lost as a whole, so the total number of intervals does not grow.`,
            evidence: [passage('Proof of Proposition 4.5, deleting pieces', 'sections/planar.tex#L350-L374')]
          },
          {
            id: 'pl-t3',
            from: ['pl-split', 'pl-intervals', 'pl-separate'],
            to: 'pl-choose',
            kind: 'excludes',
            label: 'average over clusters',
            question: 'Why must a good cluster exist?',
            explanation: tex`The unpaired letters total at most $(2\eta U+3D/U)H_0\le\frac{\varepsilon}{16}H_0$, from the deletion and the closures. So clusters with more than an $\varepsilon$ share of unpaired letters hold at most $H_0/16$ of the length. The at most $6N'\le12H_0/L$ interval pairs give the same bound for clusters with too many intervals. A cluster shorter than $L$ contains no closed path, by girth, so it can only be one short path from a root. An arrangement also has an ordinary closed boundary, which keeps that cluster below half of $H_0$.`,
            evidence: [passage('Proof of Proposition 4.5, surviving length', 'sections/planar.tex#L376-L414')]
          }
        ]
      }
    },
    {
      id: 'topology',
      kind: 'claim',
      title: 'Secure both safeguards.',
      ref: 'Prop. 5.1, Cor. 5.3',
      statementNodeId: 'prop-topology',
      obstacle: tex`The factors must be nonzero and $G=\pi_1(X)$ must be torsion-free. Here $X$ is the complex built from the graphs $\Gamma$. Two things could spoil this: a path from a root $x_A$ or $x_B$ to a different vertex with trivial label in $G$, or a nonzero second homotopy group $\pi_2(X)$.`,
      idea: tex`Either failure gives a map of a disk or a sphere into $X$. Draw it as disks joined by arcs and take a picture of least total boundary length. If an arc joined two uses of the same edge of $\Gamma$, surgery would shorten the picture. So the minimal one is a reduced spherical arrangement, which the chosen graphs do not admit.`,
      outcome: tex`Every path in $\Gamma$ from a root to a different vertex has nontrivial label in $G$. Also $\pi_2(X)=0$. Corollary 5.3 uses only this second fact to derive that $X$ is a classifying space and $G$ is torsion-free. The first fact is what makes the factors nonzero.`,
      remaining: tex`The pieces still have to be put together for one choice of graphs. Whether two vertices other than the root can share a label is left open, and the paper does not need it.`,
      evidence: [P51, C53, L52, passage('Minimizing a failure picture, §5.2', 'sections/topology.tex#L30-L42')],
      detail: {
        moves: [
          {
            id: 'tp-picture',
            kind: 'construction',
            title: 'Draw the failure as disks',
            ref: 'Lemma 5.2',
            statementNodeId: 'lem-pictures',
            obstacle: tex`A continuous map into $X$ has no combinatorial structure to count.`,
            idea: tex`Swap each cone for its graph component with disks attached along basis loops. Both are contractible, by the Hurewicz and Whitehead theorems cited from Hatcher, so the swap is a homotopy equivalence that fixes the rose $F$. Make the map piecewise linear. Only finitely many points lie over a chosen point of each attached disk. Small disks around them become the inner disks, and the swap is then undone.`,
            outcome: tex`Any sphere in $X$ that cannot be contracted can be replaced by one with a picture. So can any disk showing that a path label is trivial, with the same boundary label. A picture has finitely many inner disks, each with a closed boundary path in $\Gamma$ and filled through one cone, while the rest of the surface maps to $F$.`,
            evidence: [L52, passage('Proof of Lemma 5.2', 'sections/topology.tex#L18-L28')]
          },
          {
            id: 'tp-minimal',
            kind: 'construction',
            title: 'Take a shortest picture',
            ref: '§5.2',
            statementNodeId: 'claim-prop-topology-2',
            obstacle: 'A picture can contain backtracking and other waste that hides its structure.',
            idea: tex`Minimize the total boundary length. For spheres, let the nonzero homotopy class vary. For disks, fix the root and the other endpoint, and let the path vary. Then trace preimages of a point in each rose edge.`,
            outcome: tex`Boundary paths without backtracking, and disjoint arcs that pair every letter with an inverse letter. For a disk failure, an extra exterior disk closes the surface to a sphere, with one marked break on its boundary.`,
            evidence: [node('claim-prop-topology-1', 'Proof of Proposition 5.1, tightening'), node('claim-prop-topology-2', 'Proof of Proposition 5.1, the pairing arcs')]
          },
          {
            id: 'tp-band',
            kind: 'claim',
            title: 'Cancel arcs over one edge',
            ref: '§5.3',
            statementNodeId: 'claim-prop-topology-3',
            obstacle: 'An arc might join two uses of the same graph edge. Definition 4.1 forbids that.',
            idea: tex`Cut along a band around the arc. The band lifts to that graph edge, so the inner disks it meets and the band go through one contractible cone and can be refilled. If a sphere splits in two, the classes of the parts add up to the original class in the universal cover, so one part is still essential.`,
            outcome: 'A failure of the same kind with boundary length smaller by at least two, against minimality. So no such arc exists.',
            evidence: [node('claim-prop-topology-3', 'Proof of Proposition 5.1, band surgery'), node('claim-prop-topology-4', 'Proof of Proposition 5.1, the split sphere')]
          },
          {
            id: 'tp-exclude',
            kind: 'exclusion',
            title: 'Meet the exclusion',
            ref: 'End of §5.3',
            statementNodeId: 'claim-prop-topology-5',
            obstacle: 'The minimal picture has to satisfy every clause of Definition 4.1.',
            idea: 'Check the clauses: an ordinary closed boundary, at most one path from a root with one break, a full planar pairing of inverse letters, and different edges in every pair.',
            outcome: 'The picture is a reduced spherical arrangement. The graphs were chosen to have none, so neither failure occurs.',
            evidence: [node('claim-prop-topology-5', 'Proof of Proposition 5.1, conclusion'), D41, P45]
          },
          {
            id: 'tp-torsion',
            kind: 'claim',
            title: 'Rule out torsion',
            ref: 'Cor. 5.3',
            statementNodeId: 'cor-torsion-free',
            obstacle: tex`$G$ is known only as the group of a complex, and an element of finite order would give zero divisors at once, which is no counterexample.`,
            idea: tex`The universal cover of $X$ is contractible, so its cellular chains resolve $\mathbb Z$ by free modules in length two. A subgroup of prime order $\ell$ has nonzero cohomology with coefficients $\mathbb F_\ell$ in every degree, which such a resolution forbids. The comparison of resolutions is cited from Brown's textbook.`,
            outcome: tex`$G=\pi_1(X)$ is torsion-free, and $X$ is a finite two-dimensional classifying space for it.`,
            evidence: [C53, passage('Proof of Corollary 5.3', 'sections/topology.tex#L96-L113'), passage('Finite-order elements, §1', 'paper.tex#L60-L60')]
          }
        ],
        transitions: [
          {
            id: 'tp-t1',
            from: ['tp-picture'],
            to: 'tp-minimal',
            kind: 'constructs',
            label: 'a minimum exists',
            question: 'Why is there a shortest picture?',
            explanation: tex`Suppose one conclusion of Proposition 5.1 fails. Lemma 5.2 says pictures of that failure exist. Their total boundary length counts edges, so it is a nonnegative integer and a minimum is attained.`,
            evidence: [passage('Minimizing a failure picture, §5.2', 'sections/topology.tex#L32-L36'), L52]
          },
          {
            id: 'tp-t2',
            from: ['tp-minimal'],
            to: 'tp-band',
            kind: 'applies',
            label: 'shorten if possible',
            question: 'Why does the surgery keep the failure alive?',
            explanation: tex`Four cases are checked: the arc joins two inner disks, an inner disk and the exterior, one inner disk to itself, or the exterior to itself. In the cases with the exterior, the new outer path keeps the same two distinct endpoints, so it still witnesses a trivial label. That path itself may change, and a split sphere may change its homotopy class, so the minimization lets both vary.`,
            evidence: [passage('The surgery table and cases, §5.3', 'sections/topology.tex#L50-L74'), passage('Essentiality and the decrease in length', 'sections/topology.tex#L83-L87')]
          },
          {
            id: 'tp-t3',
            from: ['tp-minimal', 'tp-band'],
            to: 'tp-exclude',
            kind: 'excludes',
            label: 'all clauses hold',
            question: 'What do the two steps supply?',
            explanation: tex`Minimality gives the disks, the non-backtracking boundaries and the complete pairing. The surgery gives the last clause, that paired letters lie on different edges of $\Gamma$. There is at least one ordinary inner disk, because a graph carries no essential sphere and a nonempty reduced word is nontrivial in the free group $\pi_1(F)$.`,
            evidence: [passage('Proof of Proposition 5.1, last paragraph', 'sections/topology.tex#L89-L89'), passage('At least one inner disk', 'sections/topology.tex#L36-L36')]
          },
          {
            id: 'tp-t4',
            from: ['tp-exclude'],
            to: 'tp-torsion',
            kind: 'applies',
            label: tex`$\pi_2(X)=0$`,
            question: tex`Why is $\pi_2(X)=0$ enough?`,
            explanation: tex`By construction $X$ is two-dimensional, so its universal cover has no homology above degree two. The vanishing of $\pi_2(X)$ removes degree two, through the Hurewicz theorem, and a simply connected space has none in degree one. Whitehead's theorem then makes the cover contractible. The paper cites both theorems from Hatcher.`,
            evidence: [C53, COMPLEX, passage('Proof of Corollary 5.3, first paragraph', 'sections/topology.tex#L97-L97')]
          }
        ]
      }
    },
    {
      id: 'conclude',
      kind: 'conclusion',
      title: 'A torsion-free group algebra has zero divisors.',
      statementNodeId: 'thm-main',
      obstacle: tex`Cancellation, nonzero factors and torsion-freeness must hold for the same group $G$.`,
      idea: tex`Fix one pair of graphs given by Proposition 4.5 and build $X$, $G=\pi_1(X)$, $\alpha$ and $\beta$ from them. The root contributes the identity of $G$ to each sum, and no other vertex does. So the identity has coefficient 1 in both $\alpha$ and $\beta$.`,
      outcome: tex`$\alpha\ne0$, $\beta\ne0$ and $\alpha\beta=0$ in $\mathbb F_2[G]$, with $G$ finitely presented and torsion-free. This is the paper's claimed disproof of the conjecture.`,
      remaining: tex`The construction is probabilistic. It shows that suitable matchings exist without specifying them, so no concrete presentation of $G$ or pair $\alpha,\beta$ can be read off. The theorem is stated for coefficients in $\mathbb F_2$.`,
      evidence: [T11, FACTORS, CANCEL, NOT_EXPLICIT]
    }
  ],

  transitions: [
    {
      id: 't-factors',
      from: ['graphs'],
      to: 'factors',
      kind: 'applies',
      label: 'odd degrees cancel',
      question: 'Why does the product vanish?',
      explanation: tex`Join $(x,y)$ to $(x',y')$ in $A'\times B'$ when one letter $t$ leads from $x$ to $x'$ and from $y$ to $y'$. The product does not change along such a step, because $(g_xt)(h_yt)^{-1}=g_xh_y^{-1}$.

The matchings give each vertex exactly one edge for each of its letters, so $(x,y)$ has degree $|S_x\cap S_y|$, which is odd. A finite graph has an even number of vertices of odd degree. So every connected component has an even number of vertices, all contributing the same group element, and the sum over $\mathbb F_2$ is zero. Large girth excludes loops. From the first step this uses only the label sets, the matchings and the girth. The word and probability estimates play no part.`,
      evidence: [CANCEL, TYPES, passage('Equation (1.2) and the degree argument, §1', 'paper.tex#L78-L82')]
    },
    {
      id: 't-bounded',
      from: ['graphs'],
      to: 'bounded',
      kind: 'bounds',
      label: 'rare words and edges',
      question: 'What makes a paired system unlikely?',
      explanation: tex`Two estimates meet. The label sets give the squared-word bound of Lemma 2.1, which limits how many words of a given turn weight there are. The conditioned matchings give Lemma 2.2, which bounds the probability of each new edge even after others are fixed and short cycles are forbidden. The paper asserts no independence after conditioning. Girth at least $L$ also keeps the image of a bounded system simple.`,
      evidence: [L21, L22, passage('After equation (2.7), §2.3', 'sections/types.tex#L146-L150'), passage('The image graph', 'sections/entropy.tex#L64-L126')]
    },
    {
      id: 't-planar',
      from: ['graphs', 'bounded'],
      to: 'planar',
      kind: 'excludes',
      label: tex`$\varepsilon$ is fixed first`,
      question: 'How can a bounded estimate exclude pictures of every size?',
      explanation: tex`The order of the constants carries the argument. Proposition 3.1 gives one tolerance $\varepsilon$ for unpaired letters that does not depend on the bounds $K,C,I$. The cutting length is chosen from $\varepsilon$, and only then do $K$, $C$ and $I$ follow. So every arrangement, however large, contains a pattern from one fixed class, and that class has probability tending to zero.

The graphs supply the rest: girth at least $L$ makes closed boundaries long, and the diameter bound lets cut segments be closed cheaply.`,
      evidence: [P31, ORDER, L23, passage('Proof of Proposition 4.5, last paragraph', 'sections/planar.tex#L416-L423')]
    },
    {
      id: 't-topology',
      from: ['factors', 'planar'],
      to: 'topology',
      kind: 'excludes',
      label: 'none exists',
      question: 'Why does excluding arrangements control the group?',
      explanation: tex`The complex $X$ is made from the rose by attaching cones on the components of $\Gamma$. A sphere or disk in $X$ is therefore made of regions in cones, whose boundaries are closed paths in $\Gamma$, and regions in the rose, which pair letters. Only $X$ and $G$ are taken from the step that builds the group. The cancellation $\alpha\beta=0$ is not used here.

Proposition 4.5 excludes one precise kind of picture. The proof shows that a shortest failure has each of its features.`,
      matchHeads: ['Excluded by 4.5', 'A shortest failure has'],
      matches: [
        {
          supplied: 'Finitely many disjoint disks with cyclically immersed closed boundary paths of positive length, at least one of them ordinary',
          required: 'Inner disks whose boundaries are tightened in their own graph component',
          note: 'Constant boundaries are removed. At least one inner disk remains, since a graph has no essential sphere and a nonempty reduced word is nontrivial in a free group.',
          evidence: [D41, node('claim-prop-topology-1', 'Proof of Proposition 5.1, tightening')]
        },
        {
          supplied: tex`At most one exceptional boundary: an immersed path starting at $x_A$ or $x_B$, with one break`,
          required: 'In the disk case, the outer path from the root to a different vertex. In the sphere case, none',
          note: 'This is why only paths starting at a root are controlled.',
          evidence: [D41, passage('The exterior disk, §5.2', 'sections/topology.tex#L36-L38')]
        },
        {
          supplied: 'Every letter paired by disjoint arcs outside the disks, with inverse letters at the two ends',
          required: 'Preimages of a point in each rose edge, which end once at every letter',
          evidence: [D41, node('claim-prop-topology-2', 'Proof of Proposition 5.1, the pairing arcs')]
        },
        {
          supplied: tex`Paired letters on different undirected edges of $\Gamma$, equation (3.1)`,
          required: 'No arc over a single graph edge, since surgery would give a shorter failure',
          evidence: [D41, node('claim-prop-topology-3', 'Proof of Proposition 5.1, band surgery')]
        }
      ],
      conclusion: tex`So a failure would produce an arrangement on graphs that have none. Both conclusions of Proposition 5.1 follow from the one exclusion. Torsion-freeness is a further step, Corollary 5.3, and rests on $\pi_2(X)=0$.`,
      evidence: [P45, P51, COMPLEX, passage('Proof of Proposition 5.1, last paragraph', 'sections/topology.tex#L89-L89')]
    },
    {
      id: 't-conclude',
      from: ['factors', 'planar', 'topology'],
      to: 'conclude',
      kind: 'applies',
      label: 'same graphs',
      question: 'Does every part of the theorem hold for one group?',
      explanation: tex`Proposition 4.5 gives actual graphs for a large enough $n$. The complex, the group and the two factors are built from those graphs, so each earlier step speaks about the same $G$. The table lists what the theorem asks for and where it comes from.`,
      matchHeads: ['Supplied by', 'Required by 1.1'],
      matches: [
        {
          supplied: tex`Graphs with odd overlaps, large girth and no arrangement exist, by Proposition 4.5`,
          required: tex`Some group $G$ exists`,
          note: 'Existence comes from a probability tending to one. No matching is exhibited.',
          evidence: [P45, NOT_EXPLICIT]
        },
        {
          supplied: tex`$X$ is a finite complex and $G=\pi_1(X)$`,
          required: tex`$G$ is finitely presented`,
          evidence: [COMPLEX, passage('Proof of Theorem 1.1, first paragraph', 'sections/factors.tex#L4-L4')]
        },
        {
          supplied: tex`The universal cover of the two-dimensional $X$ is contractible, by Corollary 5.3`,
          required: tex`$G$ is torsion-free and has a finite two-dimensional classifying space`,
          evidence: [C53]
        },
        {
          supplied: tex`A path from a root to a different vertex has nontrivial label, by Proposition 5.1`,
          required: tex`$\alpha\ne0$ and $\beta\ne0$`,
          note: tex`Only the root contributes the identity, so its coefficient is 1. Other labels may coincide.`,
          evidence: [P51, FACTORS]
        },
        {
          supplied: tex`Constant products on components with an even number of vertices`,
          required: tex`$\alpha\beta=0$ in $\mathbb F_2[G]$`,
          evidence: [CANCEL]
        }
      ],
      evidence: [T11, passage('Proof of Theorem 1.1', 'sections/factors.tex#L3-L29')]
    }
  ],

  traces: [
    {
      id: 'unpaired',
      name: 'Unpaired letters',
      about: tex`The share of path letters with no partner, and the tolerance $\varepsilon$ for it. The estimate allows a small share, cutting and deleting use part of it, and the topology starts with none.`,
      stops: [
        {
          moveId: 'bounded',
          note: tex`Up to $\varepsilon H$ unpaired letters are tolerated in a system of total length $H$. The value of $\varepsilon$ depends only on the label sets and turn weights.`,
          evidence: [P31]
        },
        {
          moveId: 'planar',
          note: tex`Closing segments and deleting pieces create unpaired letters. The constants keep their total to at most $\frac{\varepsilon}{16}$ of the original length.`,
          evidence: [ORDER, node('claim-prop-no-arrangements-4', 'Proof of Proposition 4.5, equation (4.9)')]
        },
        {
          moveId: 'topology',
          note: 'A shortest failure picture has no unpaired letters: every letter is the end of exactly one arc.',
          evidence: [node('claim-prop-topology-2', 'Proof of Proposition 5.1, the pairing arcs')]
        }
      ]
    }
  ]
}
