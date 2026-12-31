// The strategy of "The Unique Games Theorem" (openai/math). Model-written and checked against the TeX, mainly the
// proofs of Proposition 6.3 and Theorem 1.1 (05-clean.tex, 06-finish.tex) and the paper's own Figure of the reduction.
// The approximation corollaries of §8 are not part of it.
// Statement text is never repeated here: it comes from the digest through `nodeId`. Bump `version` when ids change.
import type { Evidence, Strategy } from '../strategy'

const tex = String.raw
const node = (nodeId: string, locator: string): Evidence => ({ basis: 'paper', nodeId, locator })
const passage = (locator: string, page: number | undefined, sourceRef: string): Evidence =>
  ({ basis: 'paper', locator, ...(page ? { page } : {}), sourceRef: `sections/${sourceRef}` })
const reading = (locator: string): Evidence => ({ basis: 'interpretation', locator })

const T11 = node('thm-ugc', 'Theorem 1.1')
const L31 = node('lem-latent', 'Lemma 3.1')
const P39 = node('prop-latent-full-lift-detection', 'Proposition 3.9')
const T41 = node('thm-parity', 'Theorem 4.1')
const L42 = node('lem-distinct-parity', 'Lemma 4.2')
const L43 = node('lem-outer-completeness', 'Lemma 4.3')
const T51 = node('thm-shortcode', 'Theorem 5.1')
const D52 = node('def-projected-advice', 'Definition 5.2')
const P53 = node('prop-matrix-decoding', 'Proposition 5.3')
const L54 = node('lem-matrix-spectral', 'Lemma 5.4')
const L55 = node('lem-good-row-advice', 'Lemma 5.5')
const L56 = node('lem-projected-tv', 'Lemma 5.6')
const L57 = node('lem-projected-witness', 'Lemma 5.7')
const L58 = node('lem-fourier-coset-decoding', 'Lemma 5.8')
const T61 = node('thm-repetition', 'Theorem 6.1')
const L62 = node('lem-clean', 'Lemma 6.2')
const P63 = node('prop-matrix-gap', 'Proposition 6.3')
const L71 = node('lem-unweighted-subdivision', 'Lemma 7.1')
const TEST = passage('The matrix test, §4.4', undefined, '03-game.tex#L293-L317')
const FOLDING = passage('Folding, §4.3', undefined, '03-game.tex#L259-L282')
const SHARING = passage('Key sharing, §4.3', undefined, '03-game.tex#L283-L291')
const BASE_GAME = passage('The equation-versus-variable game, §4.1', undefined, '03-game.tex#L96-L117')
const PARAMS = passage('Parameter choices, §5.1', undefined, '04-matrix.tex#L138-L154')
const BETA = passage('Why this choice of β, §5.5', 28, '04-matrix.tex#L457-L466')
const ORDER = passage('Remark after Proposition 6.3', 36, '05-clean.tex#L279-L282')
const DECODERS = passage('The two decoders, §5.6', undefined, '04-matrix.tex#L628-L668')
const CHOICES = node('claim-thm-ugc-3', 'Proof of Theorem 1.1, choice of k and ξ')
const REPETITION = passage('Source of Theorem 6.1: Dinur and Steurer, Corollary 1.2', undefined, '05-clean.tex#L44-L53')
const VALUES = node('claim-thm-ugc-4', 'Proof of Theorem 1.1, YES and NO values')

export const uniqueGames: Strategy = {
  manuscriptId: 'The-Unique-Games-Theorem-September-23-2026',
  version: '1',
  question: 'How can a satisfiability problem be turned into permutation constraints that are either almost all satisfiable or almost all unsatisfiable together?',
  target: tex`For every fixed $\varepsilon,\delta\in(0,1/2)$, a deterministic polynomial-time reduction maps a 3SAT formula to a Unique Games instance over a fixed alphabet $\mathbb F_2^s$. If the formula is satisfiable, the instance has value at least $1-\varepsilon$. If not, its value is at most $\delta$.`,
  targetRef: 'Theorem 1.1',
  form: 'Reduction, with two bounds that collide',
  summary: 'The paper builds a test on linear tables. Its noise is rarely noticed by a nonlinear readout but often detected by high-rank linear tests. It argues that satisfiable inputs then pass almost always, and that for unsatisfiable inputs a labeling that passes too often would give strategies that cannot exist.',
  reading: 'The top builds one game from the input formula. Below it, the left side treats satisfiable inputs and the rest treats unsatisfiable ones, where a lower and an upper bound on the same experiment are played against each other. The last step needs both sides.',

  moves: [
    {
      id: 'parity',
      kind: 'construction',
      title: 'Start from parity equations.',
      ref: 'Theorem 4.1',
      statementNodeId: 'thm-parity',
      obstacle: tex`An unsatisfiable formula may still have assignments that satisfy almost all its clauses. The reduction needs a gap to begin with.`,
      idea: tex`Use Håstad's theorem. It maps formulas to weighted equations $x+y+z=b$ over $\mathbb F_2$. A small cloning step then makes the three variables in each equation distinct.`,
      outcome: tex`Satisfiable input (YES): some assignment satisfies weight at least $1-\xi$, for any fixed $\xi<1/100$. Unsatisfiable input (NO): no assignment satisfies more than $4/5$.`,
      remaining: 'These are equations in three variables. A Unique Games constraint relates two vertices by a permutation.',
      evidence: [T41, L42]
    },
    {
      id: 'gadget',
      kind: 'construction',
      title: 'Build the noise.',
      ref: 'Lemma 3.1',
      statementNodeId: 'lem-latent',
      obstacle: tex`Adding a uniform rank-one matrix $al^\top$ to a table $M$ changes the linear answer $Mz$ about half the time. A test with that noise accepts correct answers with probability only about $1/2$.`,
      idea: tex`Read the table through a nonlinear map $C:\mathcal V\to K$ on a larger binary space $\mathcal V$ containing $K=\mathbb F_2^\ell$. Choose a noise law $\mu$ on $\mathcal V$ that rarely changes $C$, although large families of linear functionals often see it.`,
      outcome: tex`For $x$ uniform and $a\sim\mu$: $C(x+k)=C(x)+k$ for $k\in K$, and $C(x+a)\ne C(x)$ with probability at most $p_*$. Any linear family whose restrictions to $K$ have rank at least $r_*$ detects $a$ with probability at least $1/8$. The threshold $r_*$ depends only on $p_*$.`,
      remaining: 'This is a statement about one noise law. It says nothing yet about satisfiability.',
      evidence: [L31, passage('The completeness obstacle, §1.4', undefined, '00-introduction.tex#L152-L182')],
      detail: {
        moves: [
          {
            id: 'gadget-block',
            kind: 'construction',
            title: 'Start from a quadratic block',
            ref: 'Lemmas 3.3–3.4',
            statementNodeId: 'lem-latent-block-kernel',
            obstacle: 'A linear readout cannot do better than linear tests, so the readout needs a nonlinear term.',
            idea: tex`Over $F=\mathbb F_{2^d}$ with $q=2^d$, let $Q(x)=(x_2x_3,x_1x_3,x_1x_2)$ and read out $y+Q(x)$. Attach to each line $A$ of $F^3$ a space $U_A$ of updates on which the quadratic terms cancel.`,
            outcome: tex`A random nonzero update in $U_A$ leaves the output unchanged with probability $\theta=1/(q^2+q+1)$. A linear functional with vertical part $z\ne0$ vanishes on $U_A$ only if $A$ is the line through $z$ and one further equation holds.`,
            evidence: [node('lem-latent-block', 'Lemma 3.2'), node('lem-latent-block-noise', 'Lemma 3.3'), node('lem-latent-block-kernel', 'Lemma 3.4'), reading('The remark on linear readouts is our gloss')]
          },
          {
            id: 'gadget-stack',
            kind: 'construction',
            title: 'Stack blocks to hide the noise',
            ref: 'Lemma 3.7',
            statementNodeId: 'lem-latent-noise',
            obstacle: tex`One block hides an update only with the small probability $\theta$.`,
            idea: 'Feed the outputs of many copies into a new block, and repeat. Put the noise at one random leaf of the resulting tree. A change must pass every level to reach the root.',
            outcome: tex`At height $t$ the output changes with probability $(1-q^{-3})(1-\theta)^t$, which can be made as small as desired.`,
            evidence: [node('lem-latent-noise', 'Lemma 3.7'), passage('The recursion, §3.3', undefined, '02-latent.tex#L376-L424')]
          },
          {
            id: 'gadget-rank',
            kind: 'claim',
            title: 'Show linear tests still see it',
            ref: 'Prop. 3.9',
            statementNodeId: 'prop-latent-full-lift-detection',
            obstacle: tex`The tree has height about $1/\theta$ times a constant. Linear functionals also lose information on the way to the leaf.`,
            idea: tex`Follow a linear family of rank $r_0$ down the random path. In a generic family of rank $r$, at most $3r$ lines cause any loss, and then of one dimension only. So the potential $H_r=1+\tfrac12+\dots+\tfrac1r$ drops by at most $4\theta$ per level on average. A fresh random change of coordinates at each level keeps nongeneric families rare. That generic families are typical is Lemma 3.6, which uses the standard bound of Schwartz and Zippel on zeros of polynomials.`,
            outcome: tex`At height $s=\lfloor H_{r_0}/(8\theta)\rfloor$, the rank is still positive with probability at least $1/2$, so the family detects the noise with probability at least $1/4$.`,
            evidence: [P39, node('lem-latent-generic', 'Lemma 3.6'), node('lem-latent-lift-factorization', 'Lemma 3.8')]
          },
          {
            id: 'gadget-enlarge',
            kind: 'construction',
            title: 'Allow any large alphabet',
            ref: 'Proof of 3.1',
            statementNodeId: 'claim-lem-latent-4',
            obstacle: tex`So far the output space $B$ has one fixed size, and detection needs a family that fills all of $B^*$. The reduction needs $K=\mathbb F_2^\ell$ for every large $\ell$, with a fixed rank threshold.`,
            idea: tex`Take one copy of the gadget for each linear injection $B\to K$, and put the noise in a random copy. A family of rank at least $r_*=\dim B+2$ on $K$ fills $B^*$ on at least three quarters of the copies.`,
            outcome: tex`Detection with probability at least $\tfrac34\cdot\tfrac14=\tfrac3{16}\ge\tfrac18$, for every $\ell\ge r_*$.`,
            evidence: [node('claim-lem-latent-2', 'Proof of Lemma 3.1, enlargement'), node('claim-lem-latent-4', 'Proof of Lemma 3.1, detection')]
          }
        ],
        transitions: [
          {
            id: 'gadget-t1',
            from: ['gadget-block'],
            to: 'gadget-stack',
            kind: 'constructs',
            label: 'repeat the block',
            question: 'Why do the probabilities simply multiply?',
            explanation: tex`Lemma 3.3 needs a uniform input to the block and an independent uniform nonzero update. Both have to be checked inside the tree. Shifts make a child's initial output uniform even given its change, and a random isomorphism $J:B\to U_A$ makes a nonzero change uniform in $U_A$. So each level contributes exactly a factor $1-\theta$.`,
            evidence: [passage('Proof of Lemma 3.7', 13, '02-latent.tex#L437-L468')]
          },
          {
            id: 'gadget-t2',
            from: ['gadget-block', 'gadget-stack'],
            to: 'gadget-rank',
            kind: 'bounds',
            label: 'two rates compared',
            question: 'How can the noise be hidden from one and visible to the other?',
            explanation: tex`Both effects run at speed $\theta$ per level, but against different budgets. The change probability is at most $e^{-\theta s}$, and $\theta s$ is about $H_{r_0}/8$. The rank potential loses at most $4\theta s\le H_{r_0}/2$ on average, half of what it started with. Since $H_{r_0}$ grows without bound as $r_0$ grows, the first can be made tiny while the second stays harmless.`,
            evidence: [P39, node('claim-lem-latent-1', 'Proof of Lemma 3.1, change probability'), node('claim-prop-latent-full-lift-detection-3', 'Proof of Proposition 3.9, surviving rank')]
          },
          {
            id: 'gadget-t3',
            from: ['gadget-stack', 'gadget-rank'],
            to: 'gadget-enlarge',
            kind: 'constructs',
            label: 'both survive copying',
            question: 'Why does enlarging keep both properties?',
            explanation: tex`The outputs of the copies are added through their injections. An injection never sends a nonzero change to zero, so the output changes exactly when the noisy copy's output does, with the same probability. Detection in a copy counts as detection by the original family, because the functionals are only restricted.`,
            evidence: [node('claim-lem-latent-3', 'Proof of Lemma 3.1, small change'), node('claim-lem-latent-4', 'Proof of Lemma 3.1, detection')]
          }
        ]
      }
    },
    {
      id: 'clean',
      kind: 'claim',
      title: 'NO: strategies must fail.',
      ref: 'Lemma 6.2',
      statementNodeId: 'lem-clean',
      obstacle: tex`The two players share correlated advice about a common table. That could help them agree, so the usual bound for repeated games does not apply directly.`,
      idea: tex`Look at blocks that $O$ reduces to one variable and on which the visible advice happens not to depend on that variable. On these clean blocks the players face independent copies of the basic equation-versus-variable game, whose value on NO inputs is at most $14/15$. A parallel repetition theorem of Dinur and Steurer, cited from earlier work, bounds their success there. The use of vanishing advice follows Khot, Minzer and Safra.`,
      outcome: tex`Every pair of strategies agrees with probability at most $\exp(-c\,k^{1/3})$. The constant $c>0$ depends only on the size of the advice.`,
      remaining: tex`This limits strategies. It has to be brought back to labelings of the game.`,
      evidence: [L62, T61, REPETITION, BASE_GAME]
    },
    {
      id: 'game',
      kind: 'construction',
      title: 'Test tables with noise.',
      ref: '§4',
      context: tex`The matrix game $\mathcal G$. A question $U$ is a tuple of $k$ parity equations. A table is a linear map $P:L_U\to\mathcal V$, where $L_U=\mathbb F_2^{1+2k}$ and the vectors with first coordinate $1$ are the joint solutions of the $k$ equations.`,
      obstacle: tex`The two endpoints of a constraint must determine each other's labels, so there is no room for a separate check that tables on overlapping questions agree.`,
      idea: tex`Let a vertex stand for a table up to adding constants from $K$. Reduce each table to the equations and variables it really depends on, so tables that agree there share a vertex. These two devices adapt the folding of Bellare, Goldreich and Sudan and the virtual tables of Khot and Safra. The only check compares the answers on $P$ and on $P+al^\top$, with $a\sim\mu$ and $l$ uniform.`,
      outcome: tex`A weighted game whose constraints are all translations of $K$. Any labeling gives answers $F_U(P)$ that follow constants, $F_U(P+he_0^\top)=F_U(P)+h$, and agree on shared tables. Here $e_0^\top$ reads the first coordinate.`,
      remaining: 'Its value has to be high on YES inputs and bounded away from one on NO inputs.',
      evidence: [TEST, FOLDING, SHARING, passage('Source of the shared tables, §4.3', undefined, '03-game.tex#L167-L171'), reading('The obstacle is stated in our words')]
    },
    {
      id: 'complete',
      kind: 'claim',
      title: 'YES: nearly all tests pass.',
      ref: 'Lemma 4.3',
      statementNodeId: 'lem-outer-completeness',
      obstacle: 'The labeling must be defined on every vertex at once, although the best assignment violates some equations.',
      idea: tex`Take the near-satisfying assignment, evaluate each table at the solution $z$ it gives, and apply $C$. On an equation it violates, change the third bit. When all equations of a tuple hold, the test compares $C(Pz)$ with $C(Pz+a(l^\top z))$.`,
      outcome: tex`The game has value at least $1-k\xi-p_*/2$, where $\xi$ is the parity error, $k$ the tuple length and $p_*$ the chance that the noise changes $C$.`,
      remaining: 'NO inputs still need a bound in the other direction.',
      evidence: [L43]
    },
    {
      id: 'decode',
      kind: 'claim',
      title: 'Decode a 99% labeling.',
      ref: 'Prop. 5.3',
      statementNodeId: 'prop-matrix-decoding',
      obstacle: 'A labeling is an arbitrary function of tables. High acceptance does not say that it comes from solutions of the equations.',
      idea: 'Use Fourier analysis to pass from the special noise to ordinary rank-one noise in $K$. An inverse theorem, derived from the Grassmann expansion theorem of Khot, Minzer and Safra, then gives slices of tables on which the labeling looks like evaluation at a point. Two players who see a few rows of a table can each recover such a point.',
      outcome: tex`If some labeling passes with probability at least $0.99$, two players without communication, one holding $U$ and one a partial copy $O$ of it, agree on their answers with probability at least $\gamma>0$. The constant $\gamma$ does not depend on $k$ or on the instance.`,
      remaining: 'No contradiction yet. On a YES input such strategies are to be expected.',
      evidence: [P53, D52, T51, reading('The remark about YES inputs is our gloss')],
      detail: {
        moves: [
          {
            id: 'decode-spectral',
            kind: 'claim',
            title: 'Swap in ordinary noise',
            ref: 'Lemma 5.4',
            statementNodeId: 'lem-matrix-spectral',
            obstacle: tex`The known inverse theorem is about uniform rank-one noise in $K$. The test uses noise $a\sim\mu$ in $\mathcal V$.`,
            idea: tex`Both noises act on Fourier characters by multipliers. For the test, the multiplier is at most $7/8$ when the character has rank at least $r_*$ on $K$. So acceptance $0.99$ forces at least $0.9$ of the Fourier mass onto lower ranks, where the ordinary multiplier is at least $2^{-r_*}$.`,
            outcome: tex`The labeling keeps its value under ordinary rank-one noise in $K$ with probability at least $0.9\cdot2^{-r_*}$.`,
            evidence: [L54, L31]
          },
          {
            id: 'decode-slice',
            kind: 'claim',
            title: 'Find useful row advice',
            ref: 'Lemma 5.5',
            statementNodeId: 'lem-good-row-advice',
            obstacle: tex`The inverse theorem gives one slice of matrices $M$, cut out by at most a constant number $r_{\rm s}$ of row equations and $r_{\rm s}$ of column equations, on which the answer is often $Mz+u$. A player who sees $r_{\rm s}$ random combinations $AM$ of the rows must hit a useful slice with fixed probability.`,
            idea: 'Suppose the useful row fibers were rare. Replace the answers on them by random values. At least half of the acceptance remains. By Hoeffding\'s inequality the random values can be chosen so that no structured slice is left, which contradicts the inverse theorem.',
            outcome: tex`A fixed positive fraction of row advice is good. It determines a nonempty set of at most $2^{r_{\rm s}}$ genuine answers on $U$, by the rule for adding constants.`,
            evidence: [L55, T51]
          },
          {
            id: 'decode-transfer',
            kind: 'claim',
            title: 'Carry the slice to O',
            ref: 'Lemma 5.7',
            statementNodeId: 'lem-projected-witness',
            obstacle: tex`In the experiment, tables are drawn on the smaller question $O$ and pulled back to $U$. Such tables are not uniform, and a slice can become empty after projection.`,
            idea: tex`Only a fraction $\beta=k^{-2/3}$ of the blocks are reduced to a single variable. Since $k\beta^2\to0$, a pulled-back table is nearly uniform once the choice of blocks is averaged out. So most of what holds for uniform tables carries over. The comparison follows a method of Khot and Safra, with shared advice as in Khot, Minzer and Safra.`,
            outcome: tex`With probability at least a fixed $\gamma_1>0$, the advice on $U$ is good, and its slice stays nonempty on $O$ and keeps agreement at least $\alpha/4$, where $\alpha$ is the agreement from the inverse theorem.`,
            evidence: [L57, L56, BETA, passage('Sources of the comparison, §5.5', undefined, '04-matrix.tex#L447-L449')]
          },
          {
            id: 'decode-fourier',
            kind: 'claim',
            title: 'Let each player decode alone',
            ref: 'Lemma 5.8',
            statementNodeId: 'lem-fourier-coset-decoding',
            obstacle: tex`The player holding $O$ does not know which slice the player holding $U$ found.`,
            idea: tex`The $U$-player picks a random element of its short answer set. The $O$-player samples a Fourier frequency of the labeling on its own row fiber and reads an answer from it. The transferred slice is used only to prove that this sample often lands in the projected answer set. Decoding by Fourier sampling follows Håstad and Khot and Safra.`,
            outcome: tex`Given good data, the two answers agree with probability at least $2^{-\ell r_{\rm s}}(\alpha/8)^2\,2^{-r_{\rm s}}$. Here $\ell=\dim K$, and $r_{\rm s},\alpha$ are the constants of the inverse theorem. Multiplying by $\gamma_1$, the probability of good data, gives $\gamma$.`,
            evidence: [L58, DECODERS, passage('Sources of the decoding, §5.6', undefined, '04-matrix.tex#L621-L626')]
          }
        ],
        transitions: [
          {
            id: 'decode-t1',
            from: ['decode-spectral'],
            to: 'decode-slice',
            kind: 'applies',
            label: 'inverse shortcode theorem',
            question: 'When does the inverse theorem apply?',
            explanation: tex`Theorem 5.1 needs a function of a matrix that keeps its value under uniform rank-one noise with probability at least a fixed $\eta$. Here $\eta=2^{-r_*}/16$. Split a table as $P=(M,T)$ with $M$ the $K$-part. The new noise leaves $T$ alone, so averaging gives at least a $10\eta$ fraction of pairs $(U,T)$ where the function of $M$ has acceptance at least $4\eta$. The erasure step keeps at least $2\eta$.

The paper derives Theorem 5.1 from the Grassmann expansion theorem of Khot, Minzer and Safra, using a matrix form due to Barak, Kothari and Steurer. It cites both and proves neither.`,
            evidence: [L54, T51, L55]
          },
          {
            id: 'decode-t2',
            from: ['decode-slice'],
            to: 'decode-transfer',
            kind: 'transforms',
            label: 'nearly uniform',
            question: 'What survives the change of distribution?',
            explanation: tex`The event "the advice is good and $M$ lies in its slice", and the event that the labeling also matches the target there, depend only on $U$, the table and $A$. A small total variation distance therefore changes their probabilities by little. Sharing, $F_U(P'\bar\pi)=F_O(P')$ for the projection $\bar\pi:L_U\to L_O$, then lets the same agreement be read on $O$.`,
            evidence: [passage('Proof of Lemma 5.7', 29, '04-matrix.tex#L570-L617'), SHARING]
          },
          {
            id: 'decode-t3',
            from: ['decode-slice', 'decode-transfer'],
            to: 'decode-fourier',
            kind: 'applies',
            label: 'list and sample',
            question: 'Why do two independent choices agree?',
            explanation: tex`The transferred data come with two things. The good advice, found in the slice step, gives the $U$-player a list of at most $2^{r_{\rm s}}$ answers. The surviving slice gives the $O$-player a fixed amount of Fourier mass on frequencies that decode into the projection of that list. Once the $O$-player's answer is in the projected list, the $U$-player picks a matching element with probability at least $2^{-r_{\rm s}}$.`,
            evidence: [passage('Proof of Lemma 5.8', 32, '04-matrix.tex#L687-L749')]
          }
        ]
      }
    },
    {
      id: 'sound',
      kind: 'exclusion',
      title: 'NO: no labeling passes 99%.',
      ref: 'Prop. 6.3',
      statementNodeId: 'prop-matrix-gap',
      obstacle: tex`Each bound is harmless alone. If a labeling passes with probability $0.99$, two players agree with probability at least $\gamma$, which may be extremely small. On NO inputs they agree with probability at most $\exp(-c\,k^{1/3})$, which only tends to zero.`,
      idea: tex`The constant $\gamma$ is fixed before the tuple length $k$. Take $k$ so large that $\exp(-c\,k^{1/3})<\gamma$.`,
      outcome: tex`On a NO input the game has value at most $99/100$.`,
      remaining: tex`A gap between nearly $1$ and $0.99$. The theorem asks for a value below any $\delta$, and for an unweighted simple graph.`,
      evidence: [P63]
    },
    {
      id: 'conclude',
      kind: 'conclusion',
      title: 'Amplify the gap to any ε and δ.',
      statementNodeId: 'thm-ugc',
      obstacle: tex`Repeating the game $t$ times drives the NO value down but also multiplies the YES error by about $t$. Repetition bounds that depend on the alphabet would make the choice of parameters circular.`,
      idea: tex`Round the weights and replace each constraint by a path of four edges, which gives a simple bipartite graph and keeps the NO value at most $1-1/800$. Then take a $t$-fold product. The repetition bound, again the cited theorem of Dinur and Steurer, ignores the alphabet, so $t$ can be chosen first. The noise error $p_*$ and the parity error $\xi$ are made small enough afterwards.`,
      outcome: tex`The paper concludes that the instance has value at least $1-\varepsilon$ on satisfiable inputs and at most $\delta$ on unsatisfiable ones, with every constraint a translation of $\mathbb F_2^{\ell t}$. All parameters are constants, so the output has polynomial size. The paper presents this as a proof of the Unique Games Conjecture.`,
      remaining: tex`This is the last step of the argument for Theorem 1.1. The parameters are computable from $\varepsilon,\delta$, but the proof gives no formula for the alphabet size. Section 8 derives consequences for other problems.`,
      evidence: [T11, L71, T61, REPETITION, node('claim-thm-ugc-1', 'Proof of Theorem 1.1, choice of t'), VALUES, node('claim-thm-ugc-6', 'Proof of Theorem 1.1, polynomial encoding')]
    }
  ],

  transitions: [
    {
      id: 't-game',
      from: ['gadget', 'parity'],
      to: 'game',
      kind: 'constructs',
      label: 'noise plus equations',
      question: 'What does each ingredient contribute?',
      explanation: tex`The parity instance supplies the questions: tuples of $k$ equations, whose solutions are the points at which a table can be evaluated. The gadget supplies the space $\mathcal V$ of table values, the labels $K\subseteq\mathcal V$, and the noise $\mu$.

The map $C$ does not appear in the test itself. It is used only to define a good labeling on YES inputs. The detection property is used only on NO inputs.`,
      evidence: [TEST, L31, L42, L43, L54]
    },
    {
      id: 't-yes',
      from: ['gadget', 'parity', 'game'],
      to: 'complete',
      kind: 'bounds',
      label: 'label by a solution',
      question: 'Why does a good assignment pass so often?',
      explanation: tex`With probability at least $1-k\xi$, all $k$ equations in the tuple hold, and every table is evaluated at one common solution $z$. The two answers can then differ only if $l^\top z=1$, a fair coin, and the noise changes $C$, which has probability at most $p_*$. That is where $k\xi+p_*/2$ comes from.

The rule $C(x+k')=C(x)+k'$ for $k'\in K$ is needed as well. It makes the labels compatible with identifying tables that differ by a constant.`,
      evidence: [L43]
    },
    {
      id: 't-decode',
      from: ['gadget', 'game'],
      to: 'decode',
      kind: 'applies',
      label: 'any 99% labeling',
      question: 'What does decoding need from the noise and the game?',
      explanation: tex`Only a few properties of the answers $F_Q(P)$ enter, where $Q$ is a tuple of equations $U$ or one of its partial copies $O$. The proposition is stated for any family of functions with these properties, so nothing has to be assumed about how the labeling was found. From the noise the step uses Lemma 3.1: how often the noise is detected, and the order in which the parameters can be fixed.`,
      matchHeads: ['Supplied by noise and game', 'Required by 5.3'],
      matches: [
        {
          supplied: tex`Adding a constant $h\in K$ to a table changes only the part removed when choosing its vertex`,
          required: tex`Folding: $F_Q(P+he_0^\top)=F_Q(P)+h$`,
          evidence: [FOLDING, P53]
        },
        {
          supplied: tex`A table on $O$ and its pullback to $U$ reduce to the same key, constants included`,
          required: tex`Sharing: $F_U(P'\bar\pi)=F_O(P')$ for every permitted projection $\bar\pi$`,
          evidence: [SHARING, P53]
        },
        {
          supplied: tex`A labeling that satisfies weight at least $0.99$ of the constraints`,
          required: tex`The family passes the table test with probability at least $0.99$`,
          note: 'A constraint holds exactly when the two restored answers are equal, so these are the same number.',
          evidence: [TEST, P53]
        },
        {
          supplied: tex`Noise $\mu$ detected with probability at least $1/8$ at rank $r_*$, from Lemma 3.1`,
          required: tex`$p_*$ and $r_*$ chosen first, then $\eta=2^{-r_*}/16$, then $\alpha,r_{\rm s}$ from Theorem 5.1, then $\ell$, and only then the space $\mathcal V$, the map $C$ and the noise $\mu$`,
          note: tex`This order is possible because $r_*$ does not depend on $\ell$.`,
          evidence: [L31, PARAMS]
        },
        {
          supplied: tex`Tuples of any length $k$`,
          required: tex`$k$ a cube with $k\ge k_0$, where $k_0$ depends only on the fixed parameters`,
          note: tex`A cube makes $\beta=k^{-2/3}$ rational.`,
          evidence: [P53, CHOICES]
        }
      ],
      conclusion: tex`So every labeling that passes with probability $0.99$ yields two strategies with agreement at least $\gamma$, whether the input was a YES or a NO.`,
      evidence: [P53, passage('Remark after Proposition 5.3', undefined, '04-matrix.tex#L225-L230')]
    },
    {
      id: 't-clean',
      from: ['parity'],
      to: 'clean',
      kind: 'bounds',
      label: tex`optimum $\le4/5$`,
      question: 'How does the parity gap limit the two players?',
      explanation: tex`In the basic game, one player gets an equation and returns a solution, the other gets one of its variables and returns a bit. The second player's bits form a global assignment. If it violates an equation, the first player's answer must disagree with it in at least one of three places. An optimum of at most $4/5$ therefore gives value at most $1-\tfrac13\cdot\tfrac15=\tfrac{14}{15}$.

On the clean blocks the advice does not depend on the block's answer, so each player can rebuild its whole input from its own questions and data fixed in advance. That turns any advice strategy into a strategy for the repeated basic game, whose value the Dinur and Steurer theorem bounds.`,
      evidence: [BASE_GAME, L42, node('claim-lem-clean-4', 'Proof of Lemma 6.2, reconstruction'), node('claim-lem-clean-5', 'Proof of Lemma 6.2, repeated game'), REPETITION]
    },
    {
      id: 't-collide',
      from: ['decode', 'clean'],
      to: 'sound',
      kind: 'excludes',
      label: 'the bounds collide',
      question: 'Do the two bounds speak about the same thing?',
      explanation: tex`Suppose the input is a NO and some labeling passes with probability at least $0.99$. The decoding step gives two strategies that agree with probability at least $\gamma$. The clean-block bound says no two strategies do that once $k$ is large. The contradiction is only valid if both concern the same experiment, with the same choice of blocks, and if $\gamma$ was fixed before $k$.`,
      matchHeads: ['Lower bound, Prop. 5.3', 'Upper bound, Lemma 6.2'],
      matches: [
        {
          supplied: tex`Strategies for the experiment of Definition 5.2: inputs $(U,A,T_O\bar\pi,S_O\bar\pi)$ and $(O,A,T_O,S_O)$`,
          required: 'Any pair of local randomized strategies in the same experiment',
          note: tex`Here $A$ picks the rows, $S_O=AM_O$ are the visible rows and $T_O$ is the visible $W$-part of the table, with $\mathcal V=K\oplus W$.`,
          evidence: [D52, L62]
        },
        {
          supplied: tex`Success means full agreement, $\bar\pi a_U=a_O$`,
          required: 'The same event',
          evidence: [D52, L62]
        },
        {
          supplied: tex`$\beta=k^{-2/3}$, so $k\beta^2\to0$ and pulled-back tables look uniform`,
          required: tex`$\beta=k^{-2/3}$, so $k\beta=k^{1/3}\to\infty$ and many blocks are clean`,
          note: 'One value of β serves both purposes.',
          evidence: [BETA, L56, L62]
        },
        {
          supplied: tex`Agreement at least $\gamma$, with $\gamma$ fixed by the latent and shortcode parameters`,
          required: tex`Agreement at most $\exp(-c\,k^{1/3})$, with $c=2^{-\dim W-r_{\rm s}}/3600$ fixed by the same parameters`,
          note: tex`Neither constant depends on $k$ or on the instance, so a large cube $k$ gives $\exp(-c\,k^{1/3})<\gamma$.`,
          evidence: [P53, L62, CHOICES]
        },
        {
          supplied: 'Holds for every parity instance',
          required: tex`Holds when the parity optimum is at most $4/5$`,
          note: 'So the collision happens on NO inputs only, as it must.',
          evidence: [P53, L62, L42]
        }
      ],
      conclusion: tex`So on a NO input every labeling passes with probability below $0.99$.`,
      evidence: [P63, P53, L62]
    },
    {
      id: 't-finish',
      from: ['parity', 'complete', 'sound'],
      to: 'conclude',
      kind: 'transforms',
      label: 'subdivide, repeat',
      question: 'Why can both errors be prescribed in advance?',
      explanation: tex`Everything depends on the order of choices. The NO bound $99/100$ does not depend on the alphabet or on the errors. So the number of repetitions $t$ is fixed first, from $\delta$ alone. Next comes $p_*\le\varepsilon_0/t$ with $\varepsilon_0\le\varepsilon$, which fixes the gadget and the constant $\gamma$. Then the tuple length $k$, and last the parity error $\xi<\varepsilon_0/(2kt)$.

With these choices the YES error of the matrix game is $k\xi+p_*/2\le\varepsilon_0/t$, and it stays below $\varepsilon$ after $t$ repetitions. On NO inputs the value is at most $\delta$, by the repetition theorem of Dinur and Steurer. If the YES bound were missing, the output could be a trivial instance of low value. If the NO bound were, it could be one that is always nearly satisfiable.

The parity equations are used directly: Theorem 4.1 and Lemma 4.2 turn a 3SAT formula into the equations from which the game is built. Two more inputs have no arrow of their own here. The noise step lets $p_*$ and $r_*$ be fixed before $\ell$. The game step makes every constraint a translation of $K$, which subdivision and repetition keep.`,
      evidence: [node('claim-thm-ugc-1', 'Proof of Theorem 1.1, choice of t'), node('claim-thm-ugc-2', 'Proof of Theorem 1.1, latent parameters'), CHOICES, VALUES, ORDER, T41, L42, L31, passage('Constraint form of the output, §7', undefined, '06-finish.tex#L204-L215'), reading('The two sentences on a missing YES or NO bound are our gloss')]
    }
  ],

  traces: [
    {
      id: 'k',
      name: 'Tuple length k',
      about: 'How many parity equations form one question. It must be large for one half of the argument and is paid for in the other, so its place in the order of choices matters.',
      stops: [
        { moveId: 'game', note: tex`A question is a tuple of $k$ equations, and a table has $1+2k$ columns.`, evidence: [TEST] },
        { moveId: 'complete', note: tex`A long tuple costs completeness: all $k$ equations must hold, which loses $k\xi$.`, evidence: [L43] },
        { moveId: 'decode', note: tex`The agreement $\gamma$ does not depend on $k$, once $k$ is large enough.`, evidence: [P53] },
        { moveId: 'clean', note: tex`On NO inputs, agreement is at most $\exp(-c\,k^{1/3})$.`, evidence: [L62] },
        { moveId: 'sound', note: tex`Fix $k$ so that this is below $\gamma$.`, evidence: [P63, CHOICES] },
        { moveId: 'conclude', note: tex`Only now is $\xi<\varepsilon_0/(2kt)$ chosen, with $\varepsilon_0\le\varepsilon$ and $t$ the number of repetitions, so the loss $k\xi$ is small.`, evidence: [CHOICES] }
      ]
    }
  ]
}
