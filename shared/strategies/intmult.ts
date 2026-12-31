// The strategy of "Integer multiplication below n log n" (openai/math). Model-written and checked against the TeX, mainly
// the introduction (00-introduction.tex, L38–177), the layer recurrence (05-layers.tex, L473–686) and the closing proof
// of Theorem 1 (08-assembly.tex). Statement text is never repeated here: it comes from the digest through `nodeId`.
// Prose is editorial; every entry points at what it rests on. Bump `version` when ids change.
import type { Evidence, Strategy } from '../strategy'

const tex = String.raw
const node = (nodeId: string, locator: string): Evidence => ({ basis: 'paper', nodeId, locator })
const passage = (locator: string, sourceRef: string, page?: number): Evidence => ({ basis: 'paper', locator, sourceRef: `sections/${sourceRef}`, ...(page ? { page } : {}) })
const reading = (locator: string): Evidence => ({ basis: 'interpretation', locator })

const T1 = node('thm-main', 'Theorem 1')
const L5 = node('lem-scalar-motifs', 'Lemma 5')
const L6 = node('lem-motif-residuals', 'Lemma 6')
const P7 = node('prop-bit-motif-interface', 'Proposition 7')
const P8 = node('prop-complex-motif-interface', 'Proposition 8')
const L10 = node('lem-matrix-shear', 'Lemma 10')
const P11 = node('prop-power-interchange', 'Proposition 11')
const L12 = node('lem-chunk-swap', 'Lemma 12')
const L13 = node('lem-packed-selected-bit-rectangle', 'Lemma 13')
const P14 = node('prop-simultaneous-layer', 'Proposition 14')
const L16 = node('lem-synthetic-transform-cost', 'Lemma 16')
const L17 = node('lem-signed-ring-product', 'Lemma 17')
const P18 = node('prop-synthetic-convolution', 'Proposition 18')
const L19 = node('lem-no-sort-resampling', 'Lemma 19')
const L20 = node('lem-tensor-resampling', 'Lemma 20')
const L21 = node('lem-chirp-permutation', 'Lemma 21')
const TWO_OPERATIONS = passage('The two tape operations, §1', '00-introduction.tex#L38-L80')
const SAVING = passage('Linear networks and the recursive saving, §1', '00-introduction.tex#L82-L143')
const FRAMES = passage('From scalar values to arrays, §3', '03-motifs.tex#L146-L186')
const LABELS = passage('Subspaces attached to the gates, §3', '03-motifs.tex#L199-L349')
const EXPONENTS = passage('Explicit bounds for the two recurrences, §3', '03-motifs.tex#L671-L700')
const LAYER_RECURRENCE = passage('Unrolling the recurrence, §5', '05-layers.tex#L631-L686')
const SIZES = passage('The padded box and working precision, §9', '08-assembly.tex#L61-L113')
const PRIMES = passage('Prime source lengths, §9', '08-assembly.tex#L115-L191')
const CRT = passage('An explicit cyclic-convolution layout, §9', '08-assembly.tex#L207-L308')
const TWIST = passage('Complex convolution by a coefficient twist, §9', '08-assembly.tex#L310-L359')
const PRECISION = passage('Scales and disk margins, §9', '08-assembly.tex#L558-L675')
const ROUNDING = passage('The final integer coefficients, §9', '08-assembly.tex#L677-L743')
const COSTS = passage('The complete time bound, §9', '08-assembly.tex#L820-L923')
const CLOSING = passage('End of §9', '08-assembly.tex#L995-L1007')

export const intmult: Strategy = {
  manuscriptId: 'Integer-multiplication-below-n-log-n-September-23-2026',
  version: '1',
  question: tex`How can two $n$-bit integers be multiplied in fewer than about $n\log n$ steps on a tape machine?`,
  target: tex`One fixed multitape Turing machine multiplies any two $n$-bit integers exactly in time $O\bigl(n(\log n)^{1-\kappa}\bigr)$ with $\kappa=2^{-182}$.`,
  targetRef: 'Theorem 1',
  form: 'Reduction, plus two recursive speedups',
  summary: tex`Reduce the product to Fourier transforms, as earlier methods do. Then speed up the two things a transform spends its time on, moving data and combining it, with two small networks that save a constant factor at every level of a recursion.`,
  reading: 'The left side is where the saving comes from. The right side turns a product into the kind of convolution that can use it. They meet where the error and the running time are added up.',

  moves: [
    {
      id: 'network',
      kind: 'construction',
      title: 'Build a network that saves work.',
      ref: '§3',
      context: tex`Two networks are built from one plan, one for bits (Proposition 7) and one for complex numbers (Proposition 8). Each has its own $W$ and $s$.`,
      obstacle: tex`A transform on $\Theta(n)$ stored bits has about $\log n$ levels. Reading all the data once per level already costs $n\log n$.`,
      idea: tex`Build a fixed network of $W$ wires that swaps two banks of values and restores every other wire. Attach to each of its gates a subspace of one $m$-dimensional space, with $m=10^6$, so that the work along a wire is measured by the change in dimension.`,
      outcome: tex`The total work is $s$ units with $s<Wm$. Used inside a recursion, this makes a task of size $m$ times larger cost only $s/W<m$ times more per stored bit.`,
      remaining: tex`The gain is tiny: $s$ falls short of $Wm$ by about $1.5$ parts in $10^{11}$ for bits and $0.4$ for complex numbers. It has to survive every overhead that follows.`,
      evidence: [L6, P7, P8, SAVING, EXPONENTS, reading('Rounded from the two exact deficits: about 1.5 and 0.4 parts in 10^11')],
      detail: {
        moves: [
          {
            id: 'net-exchange',
            kind: 'construction',
            title: 'Swap two banks, restore the rest',
            ref: 'Lemma 5',
            statementNodeId: 'lem-scalar-motifs',
            obstacle: 'Helper wires will carry real data, so whatever they hold at the start must come back unchanged.',
            idea: tex`Index values by triples of three-element subsets of $\{1,\dots,100\}$. Add one bank to the other through a few central wires, and correct the unwanted terms through side wires. Subtract the effect of the old helper values first, and undo the additions afterwards. Three such rounds swap the banks.`,
            outcome: tex`The network sends each pair $(X_a,Y_a)$ to $(-Y_a,X_a)$ and restores every helper wire, for any starting values.`,
            evidence: [L5, passage('Scalar operations and restored auxiliary values, §3', '03-motifs.tex#L29-L87')]
          },
          {
            id: 'net-labels',
            kind: 'construction',
            title: 'Attach subspaces',
            ref: '§3',
            obstacle: 'Swapping two banks is not itself useful work. The useful work must happen along the wires.',
            idea: tex`Let every wire carry a whole array, stored in a changed form. The form at a gate is given by a subspace, the same for all wires meeting there. Gates still work, and the changes of form add up to one fixed operation from start to end.`,
            outcome: tex`Every wire, helpers included, receives the full operation of size $m$, after simple corrections at the ends in the complex case. Moving between two nested subspaces costs one smaller operation per dimension of difference.`,
            evidence: [FRAMES, LABELS]
          },
          {
            id: 'net-count',
            kind: 'claim',
            title: 'Count the dimension changes',
            ref: 'Lemma 6',
            statementNodeId: 'lem-motif-residuals',
            obstacle: tex`Subspaces may shrink along the way, and shrinking costs as much as growing.`,
            idea: tex`Dimensions never fall, except on one segment of each central wire, where the loss is $100$. There are few central wires. Let $N$ be the number of pairs $(X_a,Y_a)$ and $L$ the total loss. The changes sum to $Wm-2N+2L$.`,
            outcome: tex`$L<N/2$ in both networks. The complex network needs $Wm-2N+2L$ smaller operations and the bit network needs $N$ more, so both stay below $Wm$.`,
            evidence: [L6, P7, P8, passage('The loss ratios, §3', '03-motifs.tex#L459-L465')]
          }
        ],
        transitions: [
          {
            id: 'net-t1',
            from: ['net-exchange'],
            to: 'net-labels',
            kind: 'applies',
            label: 'gates ignore the form',
            question: 'Why can the stored form change without breaking the network?',
            explanation: tex`A gate only adds multiples of whole arrays. If all arrays at a gate are stored in the same linear form, adding the stored arrays gives the stored form of the sum. So the network still swaps the banks, and each wire picks up only the change from its first form to its last.`,
            evidence: [FRAMES]
          },
          {
            id: 'net-t2',
            from: ['net-exchange', 'net-labels'],
            to: 'net-count',
            kind: 'bounds',
            label: 'neighbours are orthogonal',
            question: 'Why do the subspaces shrink so rarely?',
            explanation: tex`Two three-element sets joined by a side wire have orthogonal indicator vectors, for the bilinear form chosen in each network. So the line of one lies inside the complement of the other, and the subspaces along a side wire can keep growing. Only a central wire has to step back, once. The count needs the network itself for this: how many wires are central, and which gates each wire passes.`,
            evidence: [LABELS, passage('Proof of Lemma 6', '03-motifs.tex#L402-L425')]
          }
        ]
      }
    },
    {
      id: 'swap',
      kind: 'claim',
      title: 'Swap address fields cheaply.',
      ref: 'Lemma 12',
      statementNodeId: 'lem-chunk-swap',
      obstacle: tex`On a tape, data that must be combined has to be brought together. Swapping two $u$-bit fields of every address, one bit pair at a time, takes about $u$ passes over the data.`,
      idea: tex`A swap of two fields is three additions of one field to the other, and only one of them is expensive. Run that one through the bit network. Existing rows of the array serve as the $W$ wires, and each unit of work along a wire is a swap of fields $m$ times shorter.`,
      outcome: tex`The swap takes time $O(Vu^\tau)$ on $V$ stored bits, with $\tau=1-2^{-50}$. It is exact and works on arbitrary data.`,
      remaining: 'This moves data. The arithmetic on the data still needs its own saving.',
      evidence: [L12, P11, L10, EXPONENTS]
    },
    {
      id: 'layer',
      kind: 'claim',
      title: 'Do many butterflies at once.',
      ref: 'Prop. 14',
      statementNodeId: 'prop-simultaneous-layer',
      obstacle: tex`A butterfly replaces a pair $(u,v)$ by $\bigl(\tfrac{u+v}2,\tfrac{u-v}2\bigr)$. A layer does this along up to $d$ coordinate directions. One direction at a time, that is $d$ passes over the data.`,
      idea: tex`Run the whole layer through the complex network. Each unit of work along a wire is a layer on $m$ times fewer directions. Between them only address bits change, and the fast swap handles those.`,
      outcome: tex`A layer costs $O(Vd^{\lambda'})$ on $V$ stored bits, with $\lambda'=1-2^{-54}$ in the final choice. It is computed exactly and rounded once at the end, with error below $\sqrt2\cdot2^{-p}$ at precision $p$.`,
      remaining: 'The layer needs a special arrangement of the data, and coefficients that are long polynomials.',
      evidence: [P14, TWO_OPERATIONS, passage('A fixed rational choice, §9', '08-assembly.tex#L16-L48')],
      detail: {
        moves: [
          {
            id: 'layer-frames',
            kind: 'construction',
            title: 'Use phase frames',
            ref: '§5',
            obstacle: 'The complex network produces its own two-point operation, not a butterfly.',
            idea: tex`The two differ only by multiplications by powers of $i$ and one simple scale. Each dimension of difference along a wire becomes the same operation on one group of directions, after a fixed change of basis on selected address bits.`,
            outcome: tex`A layer on $e$ directions becomes $s$ layers on $e/m$ directions, plus a fixed number of changes of address bits. Here $s$ counts the units of work in the complex network, and $m=10^6$.`,
            evidence: [passage('Phase frames, §5', '05-layers.tex#L44-L178'), P8]
          },
          {
            id: 'layer-packed',
            kind: 'claim',
            title: 'Change bits in bulk',
            ref: 'Lemma 13',
            statementNodeId: 'lem-packed-selected-bit-rectangle',
            obstacle: tex`One change of basis adds many separate address bits to many others. Doing them singly would use up the saving.`,
            idea: tex`Eight shifts of whole address fields do all but one of these additions together, using the spare bits between the selected ones as a buffer against carries. The few addresses where a carry escapes are known in advance. Extract those records, sort them, and put them back.`,
            outcome: tex`The cost is that of a fixed number of fast swaps. With $K$ address bits per direction and $f$ directions, at most a fraction $80(f-1)2^{-K}$ of the addresses needs repair.`,
            evidence: [L13]
          },
          {
            id: 'layer-recurse',
            kind: 'claim',
            title: 'Solve the recurrence',
            ref: '§5',
            obstacle: 'The network needs its helper wires filled with data of the right shape, and it must run on a fixed number of tapes.',
            idea: tex`Do a few directions singly, and use their address bits to number rows. Deal the rows out to the $W$ wires, so every call works on $1/W$ of the data. Stop when about $\sqrt d$ directions are left.`,
            outcome: tex`Let $F(e)$ be the time per stored bit on $e$ directions, with $K$ address bits per direction and $\tau<1$ the exponent of the fast swap. Then $F(e)\le\tfrac sWF(e/m)+O\bigl((eK)^\tau+1\bigr)$ with $s/W<m$, which gives $O(d^{\lambda'})$ for a fixed $\lambda'<1$.`,
            evidence: [LAYER_RECURRENCE, passage('Where the rows come from, §5', '05-layers.tex#L544-L584')]
          },
          {
            id: 'layer-round',
            kind: 'claim',
            title: 'Round only once, at the end',
            ref: 'Prop. 14',
            statementNodeId: 'prop-simultaneous-layer',
            obstacle: 'Values inside the network can grow, so rounding there could magnify errors.',
            idea: tex`Keep every intermediate value exactly. The number of extra digits is at most a constant times $d^{20}$, and $d$ is a tiny power of the precision $p$, so numbers still have $O(p)$ bits.`,
            outcome: tex`One rounding per layer, with error below $\sqrt2\cdot2^{-p}$. The layer itself never increases the largest coefficient.`,
            evidence: [P14, passage('An explicit guard-width bound, §5', '05-layers.tex#L688-L824')]
          }
        ],
        transitions: [
          {
            id: 'layer-t1',
            from: ['layer-frames', 'layer-packed'],
            to: 'layer-recurse',
            kind: 'applies',
            label: tex`$s$ calls on $V/W$`,
            question: 'Where does the saving enter?',
            explanation: tex`The rewriting gives $s$ smaller calls, each on $1/W$ of the data, so their total weight is $s/W<m$. The changes of address bits cost $O\bigl((eK)^\tau+1\bigr)$ per stored bit, by the fast swap. $K$ is a very small power of $d$, so this overhead stays below the recursive term's budget.`,
            evidence: [LAYER_RECURRENCE, L13, P8]
          },
          {
            id: 'layer-t2',
            from: ['layer-frames', 'layer-recurse'],
            to: 'layer-round',
            kind: 'bounds',
            label: 'shallow recursion',
            question: 'Why do the numbers not grow too long?',
            explanation: tex`The recursion has only about $\log_m d$ levels, each of fixed size. So any value is reached by a chain of at most a fixed power of $d$ arithmetic operations, and each one adds at most one digit on either end of a number. The phase frames enter twice. Their fixed size bounds the work per level, and their final change of phase and scale turns the exact result back into a butterfly layer.`,
            evidence: [passage('An explicit guard-width bound, §5', '05-layers.tex#L759-L824'), passage('Proof of Proposition 14, conversion and rounding', '05-layers.tex#L976-L999')]
          }
        ]
      }
    },
    {
      id: 'convolve',
      kind: 'claim',
      title: 'Convolve over polynomials.',
      ref: 'Prop. 18',
      statementNodeId: 'prop-synthetic-convolution',
      obstacle: 'The fast layer does only butterflies. A transform must also multiply by roots of unity between them.',
      idea: tex`Let coefficients be polynomials in $y$ modulo $y^r+1$. Then powers of $y$ are the roots of unity, and multiplying by one only shifts a list and flips signs. The rest of a transform is butterflies, done by fast layers. Multiply the results pointwise with the $O(n\log n)$ integer multiplier of Harvey and van der Hoeven, cited as known work.`,
      outcome: tex`A convolution of $T$ complex coefficients at precision $p$ costs $O\bigl(Tp\,[dK+pK^{\tau-1}+\ell d^{\lambda'}+\log(rp)]\bigr)$. Here $r=2^\ell$, there are $d$ coordinate directions counting $y$, and $K$ is a tiny power of $d$.`,
      remaining: tex`This works only when every side length is a power of two.`,
      evidence: [P18, L16, L17]
    },
    {
      id: 'reduce',
      kind: 'construction',
      title: 'Rewrite as convolutions.',
      ref: '§§8–9',
      context: tex`This side extends the Gaussian resampling method of Harvey and van der Hoeven, whose $O(n\log n)$ algorithm is the starting point.`,
      obstacle: tex`Multiplying integers is a convolution of their digits along one long line. The fast convolution wants many short directions whose lengths are powers of two.`,
      idea: tex`Fold the line into a box whose sides are distinct primes. Move each transform on that box to a slightly larger box whose sides are powers of two. Then write the transform on the larger box as a convolution there.`,
      outcome: tex`The product becomes three transforms on the prime box, and each needs one convolution on the power-of-two box.`,
      remaining: 'The reduction magnifies errors and adds work of its own. Both have to be paid for.',
      evidence: [L20, L21, CRT, PRIMES, passage('From transforms to the exact product, §1', '00-introduction.tex#L145-L177')],
      detail: {
        moves: [
          {
            id: 'red-fold',
            kind: 'construction',
            title: 'Fold digits into a prime box',
            ref: '§9',
            obstacle: tex`Splitting one cyclic direction into several requires side lengths with no common factor, so powers of two will not do.`,
            idea: tex`Cut each integer into digits of $b\approx\log_2n$ bits. Choose distinct odd primes $s_1,\dots,s_d$, each slightly below a power of two $t_i$, and spread the digits by the Chinese remainder theorem.`,
            outcome: tex`A convolution on a box with sides $s_i$ that wraps nothing around, reached by shifts and field swaps.`,
            evidence: [PRIMES, CRT, passage('The radix-digit polynomials, §9', '08-assembly.tex#L193-L205')]
          },
          {
            id: 'red-resample',
            kind: 'construction',
            title: 'Resample to powers of two',
            ref: 'Lemma 20',
            statementNodeId: 'lem-tensor-resampling',
            obstacle: tex`A transform of prime length is not built from butterflies.`,
            idea: tex`Spread the data with a Gaussian onto the larger box with sides $t_i$, transform there, and compress back. The Gaussian identity, its inverse estimate and the numerical routines are cited from Harvey and van der Hoeven. Their method also sorts twice per direction. Here both permutations are left inside the formula.`,
            outcome: tex`The transform on the prime box equals the transform on the power-of-two box, placed between two maps that never increase sizes, times $2^\gamma$ with $\gamma=2d\alpha^2$. Both transforms carry a permutation. Here $\alpha$ is the width parameter of the Gaussian.`,
            evidence: [L20, L19]
          },
          {
            id: 'red-chirp',
            kind: 'construction',
            title: 'Write it as a convolution',
            ref: 'Lemma 21',
            statementNodeId: 'lem-chirp-permutation',
            obstacle: 'The transform now carries one of the unexecuted permutations.',
            idea: tex`Use Bluestein's identity: multiply by a quadratic phase, convolve with a phase, multiply again. A suitable phase produces the permuted transform directly.`,
            outcome: tex`One cyclic convolution on the power-of-two box and two phase multiplications. The other permutation cancels when three transforms are combined into a convolution.`,
            evidence: [L21]
          },
          {
            id: 'red-twist',
            kind: 'construction',
            title: tex`Fold one direction into $y^r+1$`,
            ref: '§9',
            obstacle: 'The fast convolution has polynomial coefficients, while this one has complex numbers.',
            idea: tex`Give one direction the length $r$ and store it as the coefficient list of a polynomial in $y$. Multiplying the $k$-th coefficient by $e^{\pi ik/r}$ turns the cyclic wrap into the sign change of $y^r=-1$.`,
            outcome: tex`Exactly the convolution over polynomials modulo $y^r+1$, on the remaining $d-1$ directions.`,
            evidence: [TWIST]
          }
        ],
        transitions: [
          {
            id: 'red-t1',
            from: ['red-fold'],
            to: 'red-resample',
            kind: 'applies',
            label: 'primes near powers',
            question: 'What must the primes satisfy?',
            explanation: tex`Resampling needs $s_i$ and $t_i$ to have no common factor, and a gap $t_i/s_i-1>p/\alpha^4$. The primes are taken with $\bigl(1-\tfrac1{2d}\bigr)t_i<s_i\le\bigl(1-\tfrac1{4d}\bigr)t_i$. That leaves a gap above $\tfrac1{4d}$, enough for the chosen $\alpha$, while the prime box still fills more than half of the larger one. Enough such primes exist by a cited lemma of Harvey and van der Hoeven, and the machine finds them by trial division in time $n^{o(1)}$.`,
            evidence: [PRIMES, L19]
          },
          {
            id: 'red-t2',
            from: ['red-resample'],
            to: 'red-chirp',
            kind: 'transforms',
            label: 'permutation stays inside',
            question: 'Why not sort the data into order?',
            explanation: tex`Sorting on every direction would cost too much here. The phase in the chirp uses the numbers $s_i$, and this alone makes the identity output the frequencies in the permuted order that resampling asks for. No separate permutation of the array is carried out.`,
            evidence: [L21, passage('Opening of §8', '07-resampling.tex#L4-L9'), reading('That sorting is too costly is our reading of why it is avoided')]
          },
          {
            id: 'red-t3',
            from: ['red-chirp'],
            to: 'red-twist',
            kind: 'transforms',
            label: 'one direction becomes $y$',
            question: 'Is this change exact?',
            explanation: tex`Yes. With $\zeta=e^{\pi i/r}$, the substitution $x\mapsto\zeta y$ respects $x^r=1$, because $\zeta^r=-1$ and $y^r=-1$. It multiplies each coefficient by a number of modulus $1$, so it keeps sizes unchanged. Only the rounded values of the phases add error.`,
            evidence: [TWIST]
          }
        ]
      }
    },
    {
      id: 'assemble',
      kind: 'claim',
      title: 'Check the error and the cost.',
      ref: '§9',
      context: tex`This is the body of the proof of Theorem 1, not a separate statement in the paper.`,
      obstacle: tex`The answer must be exact, although every transform is rounded. And the saving is so small that any other term of order $n\log n$ would hide it.`,
      idea: tex`Fix all parameters at once. With $b=\lceil\log_2n\rceil$, use precision $p=6b$ and about $b^{\epsilon}$ directions, where $\epsilon=2^{-75}$. Follow the error through every step, and list the cost of every operation divided by the data size.`,
      outcome: tex`Each integer coefficient is known with error below $\tfrac12$, so rounding and carrying give the exact product. Every cost per stored bit is at most $p^{1-2\kappa}$ up to powers of $\log p$, with $\kappa=2^{-182}$.`,
      remaining: 'Only small inputs and the bookkeeping of constants.',
      evidence: [node('claim-thm-main-9', 'Final error below 1/2, §9'), node('claim-thm-main-10', 'Cost table, §9'), ROUNDING, COSTS]
    },
    {
      id: 'conclude',
      kind: 'conclusion',
      title: tex`So $n$-bit products cost $O(n(\log n)^{1-\kappa})$.`,
      statementNodeId: 'thm-main',
      obstacle: 'The parameter choices work only for large inputs.',
      idea: tex`Below a fixed cutoff use schoolbook multiplication. There are finitely many such lengths, so they only change the constant.`,
      outcome: tex`A single deterministic machine with a fixed number of tapes, exact for every $n\ge1$. The paper concludes that no lower bound of order $n\log n$ can hold for all multiplication machines of this kind.`,
      remaining: 'Nothing for this theorem. The paper warns that its constants and thresholds are extremely large.',
      evidence: [T1, CLOSING, passage('Remark after Theorem 1', '00-introduction.tex#L32-L36')]
    }
  ],

  transitions: [
    {
      id: 't-swap',
      from: ['network'],
      to: 'swap',
      kind: 'applies',
      label: 'bit network',
      question: 'How does a count of dimensions become a faster swap?',
      explanation: tex`Cut each field into $m$ pieces. In the bit network, the operation completed on every wire adds one group of $m$ pieces to the other. A wire segment whose matrix changes by rank $a$ costs $a$ swaps of single pieces and some linear work.

So one swap becomes $s$ swaps of fields $m$ times shorter, each on $1/W$ of the data. As $s/W<m^\tau$, the recursion gives $u^\tau$ in place of $u$. The rows needed as wires come from the leading digits of the fields themselves.`,
      evidence: [P7, L10, P11, passage('Proof of Lemma 12', '04-swap.tex#L303-L374')]
    },
    {
      id: 't-layer',
      from: ['network', 'swap'],
      to: 'layer',
      kind: 'applies',
      label: 'complex network, fast swaps',
      question: 'Why does the layer need both?',
      explanation: tex`The complex network reduces a layer to $s<Wm$ smaller layers. But each smaller layer acts in a changed basis of the selected address bits, so addresses must be rearranged before and after it. With slow movement, that overhead alone would use up the gain. The fast swap makes it cheaper than the arithmetic it serves.`,
      evidence: [P8, L12, L13, LAYER_RECURRENCE]
    },
    {
      id: 't-reduce',
      from: ['swap'],
      to: 'reduce',
      kind: 'bounds',
      label: 'moving axes',
      question: 'Why does the reduction need fast swaps?',
      explanation: tex`The Gaussian maps work along one direction of the box at a time, so the data for that direction has to be brought together first. That means moving one address field past its neighbours. Exposing and restoring all $d$ directions takes $O(d^2)$ swaps of neighbouring fields, each about $\ell$ bits wide, where $2^\ell$ is the longest side. With the fast swap, each costs $O\bigl(1+\ell^\tau\bigr)$ per stored bit in place of about $\ell$. The rearrangement by the Chinese remainder theorem uses the same swaps.`,
      evidence: [L12, L20, passage('Moving axes, §8', '07-resampling.tex#L380-L395'), passage('Reversing the axes, §9', '08-assembly.tex#L293-L303')]
    },
    {
      id: 't-convolve',
      from: ['swap', 'layer'],
      to: 'convolve',
      kind: 'applies',
      label: 'swaps and layers',
      question: 'Does a transform really consist of such layers?',
      explanation: tex`Each of the $d-1$ directions besides $y$ has length $2^\ell$ or $2^{\ell-1}$. A round does one butterfly level at once on all directions that take part in it, then one shift of each polynomial. For this, the bits used in a round must sit at the same offset in consecutive address chunks of $K$ bits. Fast swaps arrange that at the start, and a few leftover bits are done singly.

There are at most $\ell$ rounds with one rounding each, so a transform has error below $\sqrt2\,\ell\,2^{-p}$. The order the forward transforms leave behind is the one the inverse transform reads, so nothing is reordered in between.`,
      evidence: [L16, passage('A layout on which the parallel layers apply, §6', '06-transforms.tex#L158-L169'), passage('Proof of Proposition 18', '06-transforms.tex#L656-L737')]
    },
    {
      id: 't-assemble',
      from: ['swap', 'layer', 'convolve', 'reduce'],
      to: 'assemble',
      kind: 'bounds',
      label: 'add errors and costs',
      question: 'Does the saving survive, and is the answer exact?',
      explanation: tex`Write $T$ for the number of coefficients in the power-of-two box. The data size is $V=Tp=\Theta(n)$ and $p=\Theta(\log n)$. The theorem therefore needs every cost to be at most $V$ times a power of $p$ below $1$, and every coefficient to be known within $\tfrac12$.

The number of directions $d=\Theta(p^\epsilon)$ has to serve several purposes. More directions mean fewer rounds per transform. But the resampling cost grows with $d$, and so does its scale factor.

The cost table prices the fast swap and the parallel layer directly, next to the convolution and the reduction that use them.`,
      matchHeads: ['Supplied', 'Required'],
      matches: [
        {
          supplied: tex`Convolution error at most $\sqrt2\,M(3\ell+1)2^{-p}$, where $M=T/r$. The reduction magnifies errors by $2^\gamma$ and by further factors that restore scale.`,
          required: tex`Final error below $\tfrac12$ in each integer coefficient`,
          note: tex`With $p=6b$ and $\gamma<28\,b^{2/3}$, the total is below $448\,b\,2^{-b+\gamma}$, which tends to $0$.`,
          evidence: [P18, SIZES, PRECISION, ROUNDING]
        },
        {
          supplied: tex`At most $\ell=\Theta(p/d)$ rounds of layers per transform, each costing $O(Vd^{\lambda'})$`,
          required: tex`Total $V$ times a power of $p$ below $1$`,
          note: tex`$\ell d^{\lambda'}=\Theta\bigl(p\,d^{-(1-\lambda')}\bigr)$. With $\lambda'=1$ this would be $p$ again, so the complex network's saving is needed exactly here.`,
          evidence: [P14, L16, COSTS]
        },
        {
          supplied: tex`About $p/K$ swaps of $K$-bit fields, each costing $O(VK^\tau)$`,
          required: tex`Total $V$ times a power of $p$ below $1$`,
          note: tex`The total is $V\cdot pK^{\tau-1}$. This is the tightest line of the cost table. It leaves an exponent margin of $2^{-181}=2\kappa$, which sets the value of $\kappa$.`,
          evidence: [L12, COSTS]
        },
        {
          supplied: tex`The reduction's own work per stored bit: about $d^2\ell^\tau$ for moving directions, and $d\,p^{1/2+\delta}\alpha$ with $\delta=\tfrac1{16}$ for Gaussian maps`,
          required: tex`The same bound`,
          note: tex`Here $\alpha=\Theta(p^{1/4+\epsilon/2})$. Both powers of $p$ are below $1$ because $\epsilon=2^{-75}$ is so small.`,
          evidence: [L20, COSTS]
        },
        {
          supplied: tex`Polynomial products by the cited Harvey and van der Hoeven multiplier, on inputs of $O(rp)$ bits`,
          required: tex`No circular use of the new algorithm, and the same bound`,
          note: tex`These inputs are much shorter than $n$, so the cost per stored bit is only $\log(rp)=O(p^{1-\epsilon})$.`,
          evidence: [L17, COSTS]
        }
      ],
      conclusion: tex`All costs are at most $V$ times $p^{1-2\kappa}$ and powers of $\log p$, so the total is $O(Vp^{1-\kappa})=O\bigl(n(\log n)^{1-\kappa}\bigr)$. All coefficients round to the right integers.`,
      evidence: [SIZES, ROUNDING, COSTS, CLOSING]
    },
    {
      id: 't-close',
      from: ['assemble'],
      to: 'conclude',
      kind: 'applies',
      label: 'one cutoff',
      question: 'What is left after the estimates?',
      explanation: tex`Finitely many conditions were required only for sufficiently large $n$. One cutoff beyond all of them is fixed. Primes, lengths and all other parameters are computed by the machine itself in time $o(n)$, so nothing depends on outside advice and one machine serves every length.`,
      evidence: [CLOSING, passage('Prime search and setup, §9', '08-assembly.tex#L172-L191')]
    }
  ],

  traces: [
    {
      id: 'saving',
      name: 'The saved exponent',
      about: tex`One tiny gain is passed along and shrinks at each stage. These stops show how it ends as $\kappa=2^{-182}$.`,
      stops: [
        { moveId: 'network', note: tex`Each network misses $Wm$ by a relative amount above $20\cdot2^{-50}$. This allows the exponent $1-2^{-50}$.`, evidence: [EXPONENTS] },
        { moveId: 'swap', note: tex`Swapping $u$-bit fields costs $u^\tau$ per stored bit, with $1-\tau=2^{-50}$.`, evidence: [L12, EXPONENTS] },
        { moveId: 'layer', note: tex`A layer on $d$ directions costs $d^{\lambda'}$ per stored bit, with $1-\lambda'=2^{-54}$.`, evidence: [P14, passage('A fixed rational choice, §9', '08-assembly.tex#L16-L48')] },
        { moveId: 'assemble', note: tex`Since $d\approx p^{\epsilon}$ and $K\approx p^{\epsilon c}$, with $\epsilon=2^{-75}$ and $c=2^{-56}$, the gains in $p$ are $2^{-129}$ from layers and $2^{-181}$ from swaps. The smaller one decides.`, evidence: [COSTS] },
        { moveId: 'conclude', note: tex`Half of $2^{-181}$ absorbs powers of $\log p$. The other half is $\kappa=2^{-182}$.`, evidence: [CLOSING] }
      ]
    }
  ]
}
