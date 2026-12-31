// The strategy of "Exact Derandomization of Logarithmic Space: L = RL = BPL" (openai/math). Model-written and checked
// against the TeX, mainly the proof strategy (introduction.tex, L195–366) and the closing proofs of Theorems 12.1 and 1.1
// (conclusion.tex, L148–297). Statement text is never repeated here: it comes from the digest through `nodeId`.
// Prose is editorial; every entry points at what it rests on. Bump `version` when ids change.
import type { Evidence, Strategy } from '../strategy'

const tex = String.raw
const node = (nodeId: string, locator: string): Evidence => ({ basis: 'paper', nodeId, locator })
const passage = (locator: string, sourceRef: string, page?: number): Evidence => ({ basis: 'paper', locator, sourceRef: `sections/${sourceRef}`, ...(page ? { page } : {}) })
const reading = (locator: string): Evidence => ({ basis: 'interpretation', locator })

const T11 = node('thm-main', 'Theorem 1.1')
const L21 = node('lem-model-reduction', 'Lemma 2.1')
const L31 = node('lem-env-ranks', 'Lemma 3.1')
const L43 = node('lem-hier-column-test', 'Lemma 4.3')
const L44 = node('lem-hier-residual', 'Lemma 4.4')
const P45 = node('prop-hier-copy-step', 'Proposition 4.5')
const P47 = node('prop-hier-reward-target', 'Proposition 4.7')
const L62 = node('lem-env-gap', 'Lemma 6.2')
const L71 = node('lem-est-true-means', 'Lemma 7.1')
const L77 = node('lem-est-raw-difference', 'Lemma 7.7')
const L78 = node('lem-est-prefix', 'Lemma 7.8')
const L81 = node('lem-buf-update', 'Lemma 8.1')
const L84 = node('lem-buf-rarity', 'Lemma 8.4')
const P85 = node('prop-buf-error', 'Proposition 8.5')
const P87 = node('prop-est-clean', 'Proposition 8.7')
const L91 = node('lem-fp-hash', 'Lemma 9.1')
const L92 = node('lem-fp-clean', 'Lemma 9.2')
const L93 = node('lem-fp-envelope', 'Lemma 9.3')
const L94 = node('lem-fp-escape', 'Lemma 9.4')
const L96 = node('lem-fp-direct', 'Lemma 9.6')
const P97 = node('prop-fp-coupling', 'Proposition 9.7')
const T98 = node('thm-fp-estimators', 'Theorem 9.8')
const L99 = node('lem-fp-catalytic', 'Lemma 9.9')
const T109 = node('thm-arith-interface', 'Theorem 10.9')
const T111 = node('thm-ctrl-realization', 'Theorem 11.1')
const L1111 = node('lem-ctrl-replay', 'Lemma 11.11')
const T121 = node('thm-fixed-precision', 'Theorem 12.1')
const L122 = node('lem-final-majority', 'Lemma 12.2')
const OVERVIEW = passage('Proof strategy, §1.2', 'introduction.tex#L195-L273')
const SCHEDULE = passage('The additive schedule, §7', 'estimation.tex#L428-L467')
const SALTS = passage('Salts and the access rule, §9', 'fingerprints.tex#L91-L136')
const UPDATE_RULE = passage('The update rule, §9', 'fingerprints.tex#L138-L171')
const MEDIAN = passage('Proof of Theorem 12.1, enumeration and median', 'conclusion.tex#L194-L245')
const SPACE = passage('Proof of Theorem 12.1, memory and time', 'conclusion.tex#L247-L275')
const CLOSING = passage('Proof of Theorem 1.1, §12', 'conclusion.tex#L279-L297')

export const logspace: Strategy = {
  manuscriptId: 'Exact-Derandomization-of-Logarithmic-Space-L-equals-RL-equals-BPL-September-23-2026',
  version: '1',
  question: 'How can a machine with only logarithmic memory, and no coins, find the acceptance probability of a randomized one?',
  target: tex`$\mathsf L=\mathsf{RL}=\mathsf{BPL}$: polynomial-time randomized logarithmic-space machines with bounded error decide no more than deterministic logarithmic-space machines.`,
  targetRef: 'Theorem 1.1',
  form: 'Direct construction, then a median',
  summary: 'Rewrite the acceptance probability as an easier target, estimate it from a random seed short enough to enumerate, and show separately that most seeds are accurate and that every seed can be run in logarithmic space.',
  reading: 'A direct construction. After the estimator is defined the figure forks into two proofs about the same algorithm, one about its error and one about its memory. One link crosses between them: the error proof uses a rule about which keys a task may read, and the memory side checks that the implementation obeys it. The median needs both, along with the reward from the hierarchy and the estimator’s list of random environments.',

  moves: [
    {
      id: 'model',
      kind: 'construction',
      title: 'Write acceptance as a matrix inverse.',
      ref: 'Lemma 2.1',
      statementNodeId: 'lem-model-reduction',
      obstacle: 'The acceptance probability averages over polynomially many coin flips. A logarithmic-space machine can neither store them nor enumerate them.',
      idea: tex`Put a clock into every configuration. One step of the machine becomes a matrix $S$ on a polynomial-size set $V_0$, and every nonzero entry goes forward in time. Let $e$ mark the accepting configurations at the final time.`,
      outcome: tex`$p_0=(I-S)^{-1}e$ is a finite sum that lists the acceptance probability from every configuration. Its value at the start $x_0$ is the number we want.`,
      remaining: 'The sum has polynomially many terms. Evaluating it directly in this little memory is the whole difficulty.',
      evidence: [L21, passage('Proof of Lemma 2.1', 'model.tex#L75-L88')]
    },
    {
      id: 'hierarchy',
      kind: 'construction',
      title: 'Trade transitions for rewards.',
      ref: 'Prop. 4.7',
      statementNodeId: 'prop-hier-reward-target',
      obstacle: tex`$(I-S)^{-1}$ follows long chains of transitions. The aim is a target that can be reached in $O(\log n)$ rounds of bounded work.`,
      idea: tex`Go through stages $l=0,1,\dots$, with a transition matrix $C_l$ and a vector of rewards $W_l$ already collected. Each stage divides the largest possible transition entry by $2^H$, where $H\ge4$ is a fixed integer, and at most doubles the number of vertices that take part. What leaves the transitions moves into the rewards.`,
      outcome: tex`At the copy $z_l$ of the start, $0\le p_0(x_0)-W_l(z_l)\le|V_0|\,2^{-(H-1)l}$. So $L=O(\log n)$ stages make $W_L(z_L)$ as accurate as any fixed inverse polynomial.`,
      remaining: tex`$W_L$ is an exact mathematical target. Its matrices are never stored, so its value still has to be estimated.`,
      evidence: [P47, P45, L44, passage('End of §4', 'hierarchy.tex#L733-L740')],
      detail: {
        moves: [
          {
            id: 'hier-detect',
            kind: 'construction',
            title: 'Detect overloaded columns',
            ref: 'Lemma 4.3',
            statementNodeId: 'lem-hier-column-test',
            obstacle: tex`A later step needs a bounded number of incoming corrections per sampled vertex. A column with many large entries would break that.`,
            idea: tex`Let $f$ be the entry bound at this stage. For each column $y$, define a number $U_i(y)$ as an expected score in a random sample of rows. It is near $1$ when more than about $1/f$ entries are large, and small when few are. A cutoff of $U_i$ gives a multiplier $g(y)\in[0,1]$.`,
            outcome: tex`If $g(y)>0$, column $y$ has at most $R_*/f$ large entries, for a fixed $R_*$. If $U_i(y)>1/4$, it has at least a fixed multiple of $1/f$ of them, so such columns are few.`,
            evidence: [L43, passage('The pilot and its multiplier, §4', 'hierarchy.tex#L178-L261')]
          },
          {
            id: 'hier-correct',
            kind: 'construction',
            title: 'Remove most of each entry',
            ref: 'Lemma 4.4',
            statementNodeId: 'lem-hier-residual',
            obstacle: 'Shrinking transitions changes the probability they encode, unless the removed part is accounted for exactly.',
            idea: tex`For a correction $E\ge0$ set $D=C-E+EC$. Then $I-D=(I+E)(I-C)$, so the same vector $p$ is represented by $D$ with an updated reward. Build $E$ by a fixed number of iterations, switched off in column $y$ by the multiplier $g(y)$.`,
            outcome: tex`$D$ is nonnegative with row sums at most $1$. Its entries are at most a constant times $f$, and below $f/(16\cdot2^H)$ in columns where $g(y)=1$.`,
            evidence: [L44, node('lem-hier-fixed-point', 'Lemma 4.1'), passage('Opening of §4', 'hierarchy.tex#L4-L16')]
          },
          {
            id: 'hier-copy',
            kind: 'construction',
            title: 'Split the rest among copies',
            ref: 'Prop. 4.5',
            statementNodeId: 'prop-hier-copy-step',
            obstacle: tex`Columns with $g(y)<1$ can still hold large entries.`,
            idea: tex`Give every vertex a fixed number $D_0$ of copies and divide each large entry evenly among the copies of its destination. Extra copies are active only where the detector is above $1/4$.`,
            outcome: tex`New entries are at most $f/2^H$, and the number of active vertices at most doubles. A weighted projection identity ties the new matrix to $D$.`,
            evidence: [P45]
          },
          {
            id: 'hier-iterate',
            kind: 'claim',
            title: 'Repeat and sum what is left',
            ref: 'Prop. 4.7',
            statementNodeId: 'prop-hier-reward-target',
            obstacle: 'Small entries alone do not make a row sum small. Their number matters too.',
            idea: tex`After $l$ stages at most $2^l|V_0|$ columns are active and each entry is at most $2^{-Hl}$. So a row of $C_l$ sums to at most $|V_0|2^{-(H-1)l}$, and this is all the reward still missing at the primary copies.`,
            outcome: tex`The error decays geometrically in the number of stages. It is an error from below, so probability $0$ gives reward $0$.`,
            evidence: [P47, passage('Proof of Proposition 4.7', 'hierarchy.tex#L705-L731')]
          }
        ],
        transitions: [
          {
            id: 'hier-t1',
            from: ['hier-detect'],
            to: 'hier-correct',
            kind: 'constructs',
            label: 'fixes the multiplier',
            question: 'Is this circular?',
            explanation: tex`The detector looks at a trial run of the correction, called the pilot. The multiplier $g$ is fixed from the finished pilot, and the actual correction then uses that one $g$ in all its steps. The iteration count works for every multiplier between $0$ and $1$, so it is chosen before any detector exists.`,
            evidence: [passage('The pilot and the actual correction, §4', 'hierarchy.tex#L173-L256'), node('rem-hier-constant-order', 'Remark 4.6')]
          },
          {
            id: 'hier-t2',
            from: ['hier-detect', 'hier-correct'],
            to: 'hier-copy',
            kind: 'applies',
            label: 'large means detected',
            question: 'Why are the extra copies affordable?',
            explanation: tex`An entry is split only if it is still large after correction. Lemma 4.4 then forces $g(y)<1$, so the detector is above $1/2$ in that column. Lemma 4.3 says a column with detector above $1/4$ contains many substantial entries. Row sums are bounded, so there are few such columns, and their copies at most double the active count.`,
            evidence: [passage('Proof of Proposition 4.5', 'hierarchy.tex#L555-L603'), L43, L44]
          },
          {
            id: 'hier-t3',
            from: ['hier-correct', 'hier-copy'],
            to: 'hier-iterate',
            kind: 'bounds',
            label: tex`$2^l$ against $2^{Hl}$`,
            question: 'Why does the reward converge?',
            explanation: tex`The correction step gives the exact identity $D=I-(I+E)(I-C)$ for what is left over, and the copying step gives the sizes. Each stage gains a factor $2^H$ in entry size and loses at most a factor $2$ in the number of active vertices. Since $H\ge4$, the gain wins. The projection identity carries the reward from stage to stage exactly, so nothing else is lost.`,
            evidence: [P45, passage('Proof of Proposition 4.7', 'hierarchy.tex#L679-L717')]
          }
        ]
      }
    },
    {
      id: 'estimator',
      kind: 'construction',
      title: 'Define one recursive estimator.',
      ref: '§§3–9',
      context: tex`A definition, not a theorem. The algorithm is spread over Sections 3 to 9: random channels, sampled tables, an additive schedule over budgets, short row lists, and short keys for comparing vertices.`,
      obstacle: tex`The entries of the hierarchy are defined through one another. Estimating each with fresh randomness would use far too many random bits.`,
      idea: tex`Write $B=\Theta(\log n)$. Draw one shared random string $\sigma$, the environment, of $O(B)$ bits. It decides which vertices are sampled. Bounded sparse tables on the sampled vertices have the wanted entries as conditional averages. A task of budget $M$ adds up averaged differences between estimates of budgets $m$ and $m-1$, for $m<M$.`,
      outcome: tex`For each environment $\sigma$, one definite number $\bar W_L(z_L)$, meant to be close to the target $W_L(z_L)$.`,
      remaining: tex`Two things are unproved: that $\bar W_L$ is usually accurate, and that it can be computed in $O(B)$ space.`,
      evidence: [L31, L71, SCHEDULE, UPDATE_RULE, OVERVIEW]
    },
    {
      id: 'clean',
      kind: 'claim',
      title: 'Bound the sampling error.',
      ref: 'Prop. 8.7',
      statementNodeId: 'prop-est-clean',
      obstacle: tex`All estimates share one environment, so their errors are dependent. Each row must also be cut down to a short list, and a large raw entry need not have a small error.`,
      idea: tex`Suppose for now that vertices are compared exactly. Split the error into a deterministic error in the mean and random noise. Averaging makes the noise tiny. Shortening a list does harm only when the list overflows, and that is shown to be rare or already paid for.`,
      outcome: tex`If earlier tasks have error at most $C_b2^{-p'}$ at their precisions $p'$, this one has error at most $\tfrac12C_b2^{-p}$ at its own precision $p$. Half the allowance is unspent.`,
      remaining: 'The real algorithm compares short keys, which can collide. The unspent half has to cover that.',
      evidence: [P87, P85, L78],
      detail: {
        moves: [
          {
            id: 'clean-diff',
            kind: 'claim',
            title: 'Average small differences',
            ref: 'Lemma 7.7',
            statementNodeId: 'lem-est-raw-difference',
            obstacle: tex`Reducing noise takes long averaging walks, and a walk's description must be stored. Averaging the full estimate at full length costs too much.`,
            idea: tex`Sum the differences between estimates at budgets $m$ and $m-1$. Both approximate the same sampled quantity, so each difference is already small. Use a walk of length proportional to the slack $M-m$.`,
            outcome: tex`Before averaging, a difference at slack about $d$ has norm at most $2^{-p+O(d)}$ up to a small constant.`,
            evidence: [L77, SCHEDULE]
          },
          {
            id: 'clean-prefix',
            kind: 'claim',
            title: 'Separate mean from noise',
            ref: 'Lemma 7.8',
            statementNodeId: 'lem-est-prefix',
            obstacle: 'Partial sums taken before the last budget are much less accurate than the final one, and the list must be shortened after each of them.',
            idea: tex`The means telescope, leaving the error of the last budget reached. The walk shrinks noise by a factor exponential in its length, enough to beat the $2^{O(d)}$ size of the differences.`,
            outcome: tex`After the group of slack $d$: mean error at most $c_*2^{-p+B_1d}$ and noise at most $c_*2^{-p-K_nd}$. Here $B_1$ is fixed, $K_n$ is as large as we like and $c_*$ as small as we like.`,
            evidence: [L78, L62, node('lem-est-mean-prefix', 'Lemma 7.6')]
          },
          {
            id: 'clean-rare',
            kind: 'claim',
            title: 'Rare overflow',
            ref: 'Lemma 8.4',
            statementNodeId: 'lem-buf-rarity',
            obstacle: tex`At slack $d$ the row keeps at most $n_d=2^{c_2d}$ exceptions to a default value. If more entries matter, some information is lost.`,
            idea: tex`Let $\rho_d=2^{-c_1d}$ be the size below which entries are ignored. The true row has bounded total mass, so few entries exceed $\rho_d/4$, and each is sampled rarely. This stays true after conditioning on one sampled endpoint.`,
            outcome: tex`Many truly large sampled entries occur with probability at most $C/(n_d\rho_d)$.`,
            evidence: [L84, L31, L81]
          },
          {
            id: 'clean-compress',
            kind: 'claim',
            title: 'Shorten rows within budget',
            ref: 'Prop. 8.5',
            statementNodeId: 'prop-buf-error',
            obstacle: 'There is a loss at each slack level, and these losses must not add up to more than one task is allowed.',
            idea: tex`Look at the first overflow only. Either the large entries are real, which is rare, or the errors themselves caused it, and then those errors pay. Choosing $c_1$, then $c_2$, then $K_n$ large makes every sum converge.`,
            outcome: tex`Shortening keeps the row error at a constant times $c_*2^{-p}$, with no factor for the number of levels or the width of the row. A small $c_*$ then leaves half the allowance.`,
            evidence: [P85, P87]
          }
        ],
        transitions: [
          {
            id: 'clean-t1',
            from: ['clean-diff'],
            to: 'clean-prefix',
            kind: 'bounds',
            label: 'walks beat noise',
            question: 'Why does one walk length suffice at each slack?',
            explanation: tex`A difference at slack $d$ may be as large as $2^{-p+O(d)}$, so it needs a reduction by $2^{-\Omega(d)}$. A walk of length proportional to $d$ gives one, at a rate that does not depend on the size of the environment. The paper derives this uniform rate from known results on property (T). The walk acts on the whole difference at once, so no independence between errors is used.`,
            evidence: [L62, node('lem-env-affine', 'Lemma 6.1'), passage('Proof of Lemma 7.8', 'estimation.tex#L677-L710')]
          },
          {
            id: 'clean-t2',
            from: ['clean-prefix', 'clean-rare'],
            to: 'clean-compress',
            kind: 'applies',
            label: 'rarity pays for the mean',
            question: 'Why are the two kinds of error treated differently?',
            explanation: tex`At a fixed row and endpoint the mean error is a fixed number, so it can be multiplied by the small conditional probability of an overflow. Noise depends on the same randomness as the overflow, so that step would be invalid for it. Noise is bounded outright instead, and Lemma 7.8 makes it small enough to survive this.`,
            evidence: [passage('Proof of Lemma 8.4', 'compression.tex#L445-L467'), passage('Proof of Proposition 8.5', 'compression.tex#L508-L551')]
          }
        ]
      }
    },
    {
      id: 'keys',
      kind: 'claim',
      title: 'Short keys do little harm.',
      ref: 'Thm. 9.8',
      statementNodeId: 'thm-fp-estimators',
      obstacle: tex`Vertex names have $O(B)$ bits, where $B=\Theta(\log n)$. When the budget falls only slightly, a step cannot afford even a position counter for comparing two names bit by bit. Keys from $\{1,\dots,B\}$ collide with probability up to a constant times $1/B$, and which vertices get compared depends on earlier comparisons.`,
      idea: tex`Cut the budgets into blocks of about $\epsilon\log_2B$ consecutive values, each with its own key. Inside one block, compare the real run with a run using exact comparison. That run ignores the block's key, so its candidates are fixed before the key is drawn.`,
      outcome: tex`The real estimator has error at most $C_b2^{-p}$ in an average over sampled vertices. In particular $\frac1N\,\mathbb E_\sigma\sum_v\frac{X_f(v)}f|\bar W_L(v)-W_L(v)|^8\le C_b^8\,2^{-8p}$, where $X_f(v)=1$ if $v$ is sampled at rate $f$ and $N$ bounds the number of vertices.`,
      remaining: 'The bound is an average over vertices, and only one vertex matters. Nothing here says the estimator fits in memory.',
      evidence: [T98, P97, L92, SALTS],
      detail: {
        moves: [
          {
            id: 'keys-clean',
            kind: 'construction',
            title: 'Run a key-free twin',
            ref: 'Lemma 9.2',
            statementNodeId: 'lem-fp-clean',
            obstacle: 'A collision bound holds for two vertices fixed in advance. Here the vertices depend on earlier key comparisons.',
            idea: tex`In a block, replace key comparison by exact comparison, but keep the real algorithm for all lower blocks. The algorithm is defined so that a task may read only the keys of its own and lower blocks.`,
            outcome: tex`The twin's values and choices are independent of the block's key. It also satisfies the averaging hypothesis of Proposition 8.7.`,
            remaining: 'That the implementation obeys the reading rule is shown later, in Lemma 11.11. Its proof uses fixed evaluation orders and budgets that never rise, and no accuracy bound, so we read this as a forward reference and not a circle.',
            evidence: [L92, L1111, SALTS, reading('Our reading of how Lemmas 9.2 and 11.11 depend on each other')]
          },
          {
            id: 'keys-envelope',
            kind: 'construction',
            title: 'Fix a small set',
            ref: 'Lemma 9.3',
            statementNodeId: 'lem-fp-envelope',
            obstacle: 'The real run may visit vertices the twin never visits.',
            idea: tex`For each row collect every endpoint the twin can reach in the block, using slightly widened supports called witnesses. Let $h_*\approx\epsilon\log_2B$ be the block width.`,
            outcome: tex`A set of size $2^{O(h_*)}$, fixed before the key. Some two of its members share a key with probability at most $2^{O(h_*)}B^{-1/2}$.`,
            evidence: [L93, L91]
          },
          {
            id: 'keys-escape',
            kind: 'claim',
            title: 'Charge escapes',
            ref: 'Lemma 9.4',
            statementNodeId: 'lem-fp-escape',
            obstacle: 'Outside the set there is no control over collisions.',
            idea: tex`If a real path leaves the set, some witness is $1$ in the real run and $0$ in the twin. That is a discrepancy of size $1$ in a call of smaller budget, so the error of that call pays for it.`,
            outcome: 'Escapes cost no more than errors already bounded for smaller budgets, times a factor exponential in the slack.',
            evidence: [L94]
          },
          {
            id: 'keys-collide',
            kind: 'claim',
            title: 'Charge collisions',
            ref: 'Lemma 9.6',
            statementNodeId: 'lem-fp-direct',
            obstacle: 'One collision could mix up a very large stored value.',
            idea: 'Only new increments are ever added by key. Stored values are never merged. The increments of the twin are independent of the key, so their size and the collision probability multiply.',
            outcome: tex`Collisions cost at most $2^{-p}\,2^{O(h_*)}B^{-1/16}$.`,
            evidence: [L96, node('lem-fp-buckets', 'Lemma 9.5')]
          },
          {
            id: 'keys-close',
            kind: 'claim',
            title: 'Close the induction',
            ref: 'Prop. 9.7',
            statementNodeId: 'prop-fp-coupling',
            obstacle: 'Errors of smaller budgets come back multiplied, over many levels.',
            idea: tex`Allow the gap between the two runs to grow by a fixed factor $2^{D_2}$ per unit of budget inside a block. Calls at slack $d$ are then smaller by $2^{-D_2d}$, which beats their multiplier. Choose $\epsilon$ last, so small that $B^{-1/16}$ beats $2^{O(h_*)}$.`,
            outcome: tex`The gap fits in the unspent half, so the real run has error at most $C_b2^{-p}$. The next block starts afresh.`,
            evidence: [P97]
          }
        ],
        transitions: [
          {
            id: 'keys-t1',
            from: ['keys-clean'],
            to: 'keys-envelope',
            kind: 'constructs',
            label: 'independent of the key',
            question: 'What does independence buy?',
            explanation: tex`The candidate set is built from the twin alone, so it is settled before the block's key is revealed. The bound for a fixed pair of vertices can then be summed over all pairs in the set. For the candidates of the real run this would be invalid, since they depend on the key.`,
            evidence: [L92, L93]
          },
          {
            id: 'keys-t2',
            from: ['keys-envelope'],
            to: 'keys-escape',
            kind: 'transforms',
            label: 'path leaves the set',
            question: 'What if the real run goes elsewhere?',
            explanation: tex`A path from the real run that ends outside the set must use an entry whose widened support differs between the two runs. The charge is to this whole unit difference, even when the path itself carries weight zero. The bounded number of incoming entries in the real run keeps the count under control.`,
            evidence: [L94, node('lem-atom-ports', 'Lemma 5.6')]
          },
          {
            id: 'keys-t3',
            from: ['keys-clean', 'keys-envelope'],
            to: 'keys-collide',
            kind: 'transforms',
            label: 'path inside',
            question: 'Why not condition on staying inside?',
            explanation: tex`The twin and the candidate set do not depend on the key of the current block, so a collision between two fixed candidates has a small chance. Whether the real run stays inside the set does depend on the key, so conditioning on it could destroy the independence. The paper bounds the error on that event by the collision indicator times the twin's increments, and then averages over everything.`,
            evidence: [passage('Proof of Lemma 9.6', 'fingerprints.tex#L577-L597')]
          },
          {
            id: 'keys-t4',
            from: ['keys-clean', 'keys-escape', 'keys-collide'],
            to: 'keys-close',
            kind: 'bounds',
            label: 'add both charges',
            question: 'Do these two charges cover everything?',
            explanation: tex`The twin satisfies the clean error bound by Lemma 9.2, so only its gap to the real run is missing. Either some candidate leaves the set or none does. In the second case the runs differ through collisions or through errors of smaller-budget calls. Calls below the block are identical in both runs and cost nothing. So the gap obeys a recurrence with one collision term and one sum over smaller budgets in the same block.`,
            evidence: [passage('Proof of Proposition 9.7', 'fingerprints.tex#L641-L701'), L94, L96]
          }
        ]
      }
    },
    {
      id: 'controller',
      kind: 'construction',
      title: tex`Evaluate it in $O(B)$ space.`,
      ref: 'Thm. 11.1',
      statementNodeId: 'thm-ctrl-realization',
      obstacle: tex`The recursion can be $O(B)$ levels deep, with $B=\Theta(\log n)$. Keeping one vertex name or key per level would already take more than $O(B)$ bits.`,
      idea: tex`Keep a single current vertex. Move along a correction entry and come back by a bounded return label, or find incoming entries by walking around the tree of a deterministic program's configurations. Compare keys through one shared vector of $B$ bits that is always restored. Numbers are asked for one digit at a time.`,
      outcome: tex`Each suspended caller stores at most $A(w-w')+D(t-j)$ bits, where the allowance falls from $w$ to $w'$ and the requested digit moves from place $t$ to $j$. These differences telescope to $O(B)$. Every query halts on every environment.`,
      remaining: 'This says nothing about accuracy, and does not need it.',
      evidence: [T111, T109, L99, node('lem-ctrl-tour', 'Lemma 11.5'), passage('Proof of Theorem 11.1, stack segments', 'implementation.tex#L1292-L1338')]
    },
    {
      id: 'median',
      kind: 'claim',
      title: 'Take the median over all environments.',
      ref: 'Thm. 12.1',
      statementNodeId: 'thm-fixed-precision',
      obstacle: 'Some environments give a wrong value, and nothing marks which ones.',
      idea: tex`Run through every environment in which the start vertex $z_L$ is sampled. More than three quarters give a value near the truth, so the median is near the truth. Find it by binary search, recounting from scratch each time and storing only counters.`,
      outcome: tex`For any fixed $d$, a deterministic machine computes the acceptance probability within $(n+2)^{-d}$, in $O(\log n)$ space and polynomial time.`,
      remaining: 'Turning an approximate probability into a yes or no answer.',
      evidence: [T121, L122, MEDIAN, SPACE]
    },
    {
      id: 'conclude',
      kind: 'conclusion',
      title: tex`Compare with $1/2$, so $\mathsf L=\mathsf{RL}=\mathsf{BPL}$.`,
      statementNodeId: 'thm-main',
      obstacle: 'The approximation theorem is about numbers. The theorem is about classes of languages.',
      idea: tex`A $\mathsf{BPL}$ machine accepts with probability at most $1/3$ or at least $2/3$. An error of $1/8$ leaves at most $11/24$ or at least $13/24$, so comparing with $1/2$ decides. The inclusions $\mathsf L\subseteq\mathsf{RL}\subseteq\mathsf{BPL}$ are elementary: ignore the coins, or run twice.`,
      outcome: tex`$\mathsf{BPL}\subseteq\mathsf L$, so all three classes are equal.`,
      remaining: 'Nothing for this theorem. The paper goes on to variable precision, promise problems, search and an explicit compiler.',
      evidence: [T11, CLOSING]
    }
  ],

  transitions: [
    {
      id: 't-hierarchy',
      from: ['model'],
      to: 'hierarchy',
      kind: 'transforms',
      label: 'forward matrix, bounded vector',
      question: 'What does the hierarchy need from the machine?',
      explanation: tex`Only that $S$ is nonnegative with row sums at most $1$, that it moves strictly forward in time, and that $0\le p_0\le1$ at every configuration. The gap between $1/3$ and $2/3$ is not used here. That is why the method approximates any acceptance probability.`,
      evidence: [L21, P47, passage('Remark after Lemma 2.1', 'model.tex#L90-L94')]
    },
    {
      id: 't-estimator',
      from: ['hierarchy'],
      to: 'estimator',
      kind: 'constructs',
      label: 'entries become averages',
      question: 'How does an exact target become something to sample?',
      explanation: tex`Each stage is built from a fixed number of matrix products, cutoffs and column scores. Each of these is written as a conditional average of a bounded table over the environment. With exact inputs the averages are exactly right (Lemma 7.1). The algorithm feeds in its own earlier estimates instead, and the error this causes is bounded separately.`,
      evidence: [L71, node('lem-atom-dense', 'Lemma 5.1'), node('lem-atom-correction', 'Lemma 5.3'), passage('Opening of §5', 'atoms.tex#L4-L20')]
    },
    {
      id: 't-clean',
      from: ['estimator'],
      to: 'clean',
      kind: 'bounds',
      label: 'is it accurate?',
      question: 'Why study a version the algorithm does not run?',
      explanation: tex`Two kinds of error are mixed in the real estimator: from sampling and list shortening, and from key collisions. Exact comparison isolates the first kind. It also makes the conditional averages independent of the current key, and the argument for the mean error needs that. This version is a tool of the proof, and no space bound is claimed for it.`,
      evidence: [passage('End of §8', 'compression.tex#L697-L701'), passage('The clean calculation, §9', 'fingerprints.tex#L173-L191')]
    },
    {
      id: 't-keys',
      from: ['estimator', 'clean'],
      to: 'keys',
      kind: 'applies',
      label: 'half the allowance left',
      question: 'How does the bound pass to the real algorithm?',
      explanation: tex`By induction on the budget. Lower blocks already satisfy the full bound for the real algorithm, so Proposition 8.7 applies to the exact-comparison run in the current block and gives $\tfrac12C_b2^{-p}$. If the real run stays within the other half of it, the full bound holds in this block too, and the induction goes on.

The comparison also uses a rule of the estimator itself. It caps the entries arriving at each column, including those of weight zero. That is what lets the error proof drop the sum over sources when a candidate escapes or collides.`,
      evidence: [P87, passage('Proof of Proposition 9.7, first paragraph', 'fingerprints.tex#L629-L639'), passage('The incoming cap, §9', 'fingerprints.tex#L278-L284'), T98]
    },
    {
      id: 't-controller',
      from: ['estimator'],
      to: 'controller',
      kind: 'constructs',
      label: 'does it fit?',
      question: 'Which features of the estimator make it fit?',
      explanation: tex`Two are built in from the start. Sampled corrections have a bounded number of outgoing and incoming entries, so a move can be undone from a short label. And at slack $d$ a sample path is described by $O(d)$ bits, while the budget falls by at least $d$, so the storage is charged to the fall.

These properties hold for every environment, including those with bad estimates. That is why the space bound does not wait for the error bound.`,
      evidence: [node('lem-atom-ports', 'Lemma 5.6'), node('lem-est-paths', 'Lemma 7.5'), T111, passage('Opening of §11', 'implementation.tex#L9-L44')]
    },
    {
      id: 't-median',
      from: ['hierarchy', 'estimator', 'keys', 'controller'],
      to: 'median',
      kind: 'applies',
      label: 'accurate, total, small',
      question: 'Why can all environments be tried in logarithmic space?',
      explanation: tex`Four results about different things meet here. The hierarchy says the target $W_L(z_L)$ is near the acceptance probability. The error bound says the estimate is usually near the target. The space bound says every estimate can be computed. The definition of the estimator says what there is to enumerate: environments of $O(B)$ random bits each.

The first step is used directly too, with no arrow of its own here. Lemma 2.1 is applied to the given machine with no promise on its acceptance probability.

Enumeration must finish even on environments that give a wrong value, so the last one has to hold without exception. Fix the exponent $d$ of the accuracy wanted, and let $\Delta=2^{-r}\le(n+2)^{-d}$ with $r=O(B)$ and $B=\Theta(\log n)$.`,
      matchHeads: ['Supplied', 'Required by the median'],
      matches: [
        {
          supplied: tex`$0\le p_0(x_0)-W_L(z_L)\le|V_0|\,2^{-(H-1)L}$, for any acceptance probability`,
          required: tex`A target within $\Delta/8$ of the acceptance probability`,
          note: tex`Since $|V_0|=2^{O(B)}$ and $r=O(B)$, a number of stages $L=O(B)$ is enough.`,
          evidence: [P47, passage('Proof of Theorem 12.1, opening', 'conclusion.tex#L149-L164')]
        },
        {
          supplied: tex`An eighth-moment bound $C_b^8\,2^{-8p}$, averaged over all $N$ possible vertices`,
          required: tex`Error at most $\Delta/8$ at the one vertex $z_L$, on at least $7/8$ of the environments where it is sampled`,
          note: tex`Lemma 12.2 keeps a single term of the average, which costs a factor $N$. As $N=2^{O(B)}$, a larger budget that is still $O(B)$ makes $p$ big enough to pay.`,
          evidence: [T98, L122, passage('Proof of Theorem 12.1, choice of precision', 'conclusion.tex#L166-L192')]
        },
        {
          supplied: 'Every query halts and returns its defined value on every environment, with no accuracy promise',
          required: 'Every environment in the list can be processed, including the inaccurate ones',
          evidence: [T111, SPACE]
        },
        {
          supplied: tex`$O(B)$ space for a query of one digit, when budget and digit place are $O(B)$`,
          required: tex`The first $r+7$ digits of each value, asked for one at a time`,
          note: 'The counters for the enumeration and the binary search are added once, outside the recursion.',
          evidence: [T111, T109, SPACE]
        },
        {
          supplied: tex`An environment is a fixed number of matrices of fixed size with $O(B)$-bit entries, and $O(B)$ bits of keys`,
          required: tex`An index of $O(B)$ bits that runs through all environments with the right multiplicity`,
          note: 'The raw key bits are enumerated, not the keys they produce, so the original probabilities are reproduced exactly.',
          evidence: [SALTS, MEDIAN]
        }
      ],
      conclusion: tex`Rounding to finitely many digits costs less than another $\Delta/8$. So more than three quarters of the listed values are within $3\Delta/8$ of the acceptance probability, and so is their median. A halting machine with $O(B)$ bits of memory has $2^{O(B)}$ configurations, which also gives polynomial time.`,
      evidence: [T121, L122, MEDIAN, SPACE]
    },
    {
      id: 't-close',
      from: ['median'],
      to: 'conclude',
      kind: 'applies',
      label: tex`accuracy $1/8$`,
      question: 'Is so much accuracy needed for the theorem?',
      explanation: tex`Taking the exponent $d=3$ gives error at most $(n+2)^{-3}\le1/8$ for every input length. That is already below the distance $1/6$ from $1/3$ or $2/3$ to $1/2$. The argument goes straight to two-sided error, so the one-sided class $\mathsf{RL}$ needs no separate treatment.`,
      evidence: [CLOSING, T121, reading('The distance 1/6 is our arithmetic; the paper states 11/24 and 13/24')]
    }
  ],

  traces: [
    {
      id: 'B',
      name: tex`The memory bound $B$`,
      about: tex`Everything must fit in $O(B)$ bits, $B=\Theta(\log n)$. These stops show what uses the allowance. A selection, not a full account.`,
      stops: [
        { moveId: 'model', note: tex`$B$ is a power of two comparable with $\log_2(n+2)$. A configuration takes $O(B)$ bits.`, evidence: [passage('Size convention, §2', 'model.tex#L96-L120')] },
        { moveId: 'hierarchy', note: tex`$L=O(B)$ stages, each adding one symbol of fixed size to a vertex name. Names stay $O(B)$ bits long.`, evidence: [P47] },
        { moveId: 'estimator', note: tex`The random environment has $O(B)$ bits and the top budget is $O(B)$.`, evidence: [SALTS, OVERVIEW] },
        { moveId: 'keys', note: tex`$O(B/\log B)$ blocks, each with $O(\log B)$ random bits to define its keys: $O(B)$ in total.`, evidence: [SALTS, L91] },
        { moveId: 'controller', note: tex`The records of all suspended callers telescope to $O(B)$.`, evidence: [T111] },
        { moveId: 'median', note: tex`$2^{O(B)}$ environments are tried one after another. Only an $O(B)$-bit index and counters are kept.`, evidence: [SPACE] }
      ]
    }
  ]
}
