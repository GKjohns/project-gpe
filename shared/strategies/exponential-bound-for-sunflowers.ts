// The strategy of "An exponential bound for sunflowers". Model-written and checked against the TeX, mainly the closing
// proof of Theorem 1.1 (recurrence.tex, L229–257) and the paper's own overview in §1 and §6. Statement text is never
// repeated here: it comes from the digest through `nodeId`. Prose is editorial; every entry points at what it rests on.
// Bump `version` when ids change.
import type { Evidence, Strategy } from '../strategy'

const tex = String.raw
const node = (nodeId: string, locator: string): Evidence => ({ basis: 'paper', nodeId, locator })
const passage = (locator: string, sourceRef: string, page?: number): Evidence => ({ basis: 'paper', locator, sourceRef, ...(page ? { page } : {}) })
const reading = (locator: string): Evidence => ({ basis: 'interpretation', locator })

const T11 = node('thm-main', 'Theorem 1.1')
const P21 = node('prop-comparison', 'Proposition 2.1')
const T22 = node('thm-flat', 'Theorem 2.2')
const T31 = node('thm-filter', 'Theorem 3.1')
const L71 = node('lem-diagonal', 'Lemma 7.1')
const L72 = node('lem-broadcast', 'Lemma 7.2')
const L73 = node('lem-oracle', 'Lemma 7.3')
const L82 = node('lem-vote', 'Lemma 8.2')
const L91 = node('lem-layout', 'Lemma 9.1')
const L102 = node('lem-guard', 'Lemma 10.2')
const L111 = node('lem-mask-recursion', 'Lemma 11.1')
const L121 = node('lem-two-rates', 'Lemma 12.1')
const L122 = node('lem-uniform-mask', 'Lemma 12.2')
const CLOSING = passage('Closing proof of Theorem 1.1, §12.3', 'recurrence.tex#L229-L257')
const COLORING = passage('The transversal reduction, §2.1', 'words.tex#L3-L29')
const PLANAR = passage('End of §3, the planar bound', 'plane.tex#L171-L180')
const PARAMETERS = passage('Parameters of the recursion, §12.1', 'recurrence.tex#L15-L28')

export const exponentialBoundForSunflowers: Strategy = {
  manuscriptId: 'An-exponential-bound-for-sunflowers-November-24-2026',
  version: '1',
  question: tex`Why can a family of $k$-element sets with no $r$-sunflower grow only exponentially in $k$, however large the ground set is?`,
  target: tex`For each $r\ge3$ there is a constant $B_r$ such that every family of distinct sets of size at most $k$ with no $r$-sunflower has at most $B_r^k$ members. One may take $\log_2B_r=CH^4L^{5/2}$ with $H=\log_2(2r)$ and $L=\log_2(2H)$.`,
  targetRef: 'Theorem 1.1',
  form: 'Price comparison, then a bounded-cost test',
  summary: 'Sharing one word among separated groups of sites has a price that grows with the size of the family. A test applied to each coordinate forces that sharing, and the work is to keep its cost bounded for every alphabet.',
  reading: 'The first step turns the count into a demand: one test per coordinate, at a cost that ignores the alphabet. The middle steps build that test, and the last step puts the two together. The equality test and the layout are also used directly further down. Nothing here is a proof by contradiction.',

  moves: [
    {
      id: 'compare',
      kind: 'claim',
      title: 'Make a large family expensive.',
      ref: 'Lemma 7.1',
      statementNodeId: 'lem-diagonal',
      obstacle: 'Deleting one element at a time, the classical argument, loses a factorial in the set size. Something has to charge every coordinate the same amount.',
      idea: tex`Write sets as words of length $k$, one symbol per color class. Give each of $r$ groups of sites its own word from a family of $N$. In every coordinate apply a test that kills a column where some symbol repeats but not all agree. With no sunflower, only the $N$ tuples repeating a single word survive. So independent labels have become one shared label.`,
      outcome: tex`Let $w(P)$ be the price per bit of sharing a label across a set $P$ of sites, scaled so that all groups together have $w=1$. If the groups have surplus $s=1-\sum_iw(P_i)>0$, and testing coordinate $j$ has net cost at most $f_j$, then $s\log_2N\le\sum_jf_j$.`,
      remaining: 'A placement with positive surplus, and a test whose cost does not depend on the alphabet.',
      evidence: [L71, P21, COLORING, passage('The obstruction in one coordinate, §1.1', 'intro.tex#L91-L122')]
    },
    {
      id: 'filter',
      kind: 'construction',
      title: 'Test equality at low cost.',
      ref: 'Thm. 3.1',
      statementNodeId: 'thm-filter',
      obstacle: tex`Two groups of sites $P$ and $T$ each hold a $b$-bit label. Comparing the labels directly costs more as $b$ grows.`,
      idea: tex`Pair the alphabet as $\{x,x+p\}$ for every nonzero $p$, and run the shorter test on the pair names. Different labels are confused by exactly one pairing, $p=x+y$. Rebuild that one false match by two broadcasts and subtract it.`,
      outcome: tex`With $g=w(P)+w(T)-w(P\cup T)>0$, the test costs at most a constant times $w(P\cup T)^2\log_2(2|P\cup T|)/g$, whatever $b$ is. In a planar placement this already gives $\log B_r=O(r^5)$.`,
      remaining: tex`Theorem 1.1 has $\log B_r$ polynomial in $\log r$. For that, the paper replaces the separate tests of symbol pairs by one test of the whole column.`,
      evidence: [T31, node('claim-thm-filter-2', 'Proof of Theorem 3.1, the matching identity'), node('claim-thm-filter-5', 'Proof of Theorem 3.1, the price recursion'), PLANAR]
    },
    {
      id: 'layout',
      kind: 'construction',
      title: 'Place the groups in space.',
      ref: 'Lemma 9.1',
      statementNodeId: 'lem-layout',
      obstacle: tex`The surplus must be positive, and two votes from separated classes must reach their destinations cheaply. Both are conditions on one set of points.`,
      idea: tex`Prices can be taken to be normalized Gaussian mean widths of point sets (Theorem 2.2). Put two anchor groups $A,B$ on opposite faces of a prism and the other $r-2$ symbols at single points, the satellites, near its center. A binary code on the satellites supplies a few ways to split them into two balanced classes.`,
      outcome: tex`A scale $\rho$ with $\rho^{-1}\asymp d\sqrt{\log(2dq)}$, where $q=2$, $H=\log_2(2r)$ and $d=\lceil12H\rceil$. Anchors with surplus $\rho$ or $2\rho$, splits with a spare width of $4\rho$, and slightly enlarged groups with surplus $9\rho/10$.`,
      remaining: 'The test itself.',
      evidence: [L91, T22, passage('Setting the anchor widths, proof of Lemma 9.1', 'geometry.tex#L163-L216')]
    },
    {
      id: 'guard',
      kind: 'construction',
      title: 'Kill two bad kinds of column.',
      ref: 'Lemma 10.2',
      statementNodeId: 'lem-guard',
      obstacle: 'The recursion wants a repeated letter that sits only on satellites and does not fill almost all of them. Other columns would not lead to a smaller problem.',
      idea: tex`Two checks deal with an anchor letter that repeats. For a letter held by almost all active satellites, split the satellites into two classes, let each class vote, and compare the two votes with the anchors. Each vote pays for one wire per output bit (Lemma 8.2).`,
      outcome: tex`A gate of net cost $g_0=O(H+\log(2|S|)+\ell/\rho)$ for every letter length $b$, where $S$ is the set of sites, $H=\log_2(2r)$, $\rho$ is the scale from the layout and $\ell=O(\log(2H))$. A violating column that survives has distinct, unrepeated anchor letters, a repeated satellite letter, and no letter on more than $(1-p_0)n$ of the $n$ active satellites, $p_0=1/256$.`,
      remaining: 'Violations of the ordinary kind still pass.',
      evidence: [L102, L82, L73, passage('What survives the guard, end of §10', 'guard.tex#L163-L169')]
    },
    {
      id: 'recursion',
      kind: 'construction',
      title: 'Shorten, cancel false ties.',
      ref: 'Lemma 11.1',
      statementNodeId: 'lem-mask-recursion',
      obstacle: 'A shorter letter is cheaper to test, but shortening can make a bad column look constant. Those false agreements have to be removed exactly.',
      idea: tex`Split a letter into a head of $l$ bits and a tail of $b'=b-l$ bits, and shift each tail by a mask that depends only on the head, summing over all masks. A bad column passes only when all shifted tails tie. Rebuild those mask choices and subtract them, paying for them with a smaller test at a head that holds a repeat.`,
      outcome: tex`A recursive bound for the cost $f_s(b,n)$ of a test on $b$-bit letters with $n$ active satellites and anchor surplus $s$. It calls tests on shorter letters only: either with the same $n$ and $s$, or with at most $(1-p_0)n$ active satellites and surplus $2\rho$.`,
      remaining: tex`An inequality between costs. It must still be solved for a bound in $b$.`,
      evidence: [L111, passage('Overview of the shortening step, §6', 'design.tex#L21-L107')],
      detail: {
        moves: [
          {
            id: 'rec-shift',
            kind: 'construction',
            title: 'Shift tails by a mask',
            ref: 'Proof of 11.1',
            statementNodeId: 'claim-lem-mask-recursion-3',
            obstacle: tex`Dropping the head bits outright would lose the difference between letters that share a tail.`,
            idea: tex`Supply one independent mask $m_a$ of $b'$ bits for every head $a$. Run the shorter test on the shifted tails $v+m_a$, and keep the masks. Equal letters stay equal for every choice of masks.`,
            outcome: tex`On agreement every mask choice passes. On a violation that survives the guard, a choice passes only if all shifted tails equal one value $z$, which forces $m_a=v+z$ at each occupied head.`,
            evidence: [node('claim-lem-mask-recursion-3', 'Proof of Lemma 11.1, equation (11.2)')]
          },
          {
            id: 'rec-exact',
            kind: 'construction',
            title: 'Rebuild the bad masks',
            ref: 'Proof of 11.1',
            statementNodeId: 'claim-lem-mask-recursion-4',
            obstacle: tex`The common value $z$ of the shifted tails is unknown. Tails have $b'$ bits, so supplying $z$ to every site costs $b'$.`,
            idea: tex`At a tie each anchor is alone in its head, so it can compute its own mask from $z$ and broadcast it. That is cheaper than a full set of masks by $w(A)b'$ or $w(B)b'$.`,
            outcome: tex`The two anchors pay for $(1-s)b'$ of the $b'$ bits of $z$. A debt of $sb'$ remains.`,
            evidence: [node('claim-lem-mask-recursion-4', 'Proof of Lemma 11.1, the cost of a repeat')]
          },
          {
            id: 'rec-smaller',
            kind: 'construction',
            title: 'Swap in a smaller test',
            ref: 'Eq. (11.3)',
            statementNodeId: 'claim-lem-mask-recursion-6',
            obstacle: tex`Something must save more than the debt $sb'$, and the saving must come from the repeated letter.`,
            idea: tex`Give the satellites of one head $a$ their required masks as letters, and give two inner anchors independent dummy labels $u,t$. A repeat inside the head makes this smaller test pass only when $u$, $t$ and all the masks agree. The anchors then broadcast the common mask.`,
            outcome: tex`An operation $T_a$ equal to the exact one, up to a fixed factor, at every non-anchor head containing a repeat. The dummies cost $(1-2\rho)b'$, so $2\rho b'$ is saved before paying for the smaller test.`,
            evidence: [node('claim-lem-mask-recursion-5', 'Proof of Lemma 11.1, construction of the operation'), node('claim-lem-mask-recursion-6', 'Proof of Lemma 11.1, equation (11.3)'), node('claim-lem-mask-recursion-7', 'Proof of Lemma 11.1, equation (11.4)')]
          },
          {
            id: 'rec-cancel',
            kind: 'claim',
            title: 'Cancel over all heads',
            ref: 'Eq. (11.5)',
            statementNodeId: 'claim-lem-mask-recursion-8',
            obstacle: 'No site knows which head contains the repeat.',
            idea: tex`Write $\widehat I_a$ for the exact operation at head $a$, padded by that fixed factor. Use $\bigotimes_a\widehat I_a-\bigotimes_a(\widehat I_a-T_a)$ over the non-anchor heads. One repeat anywhere makes a factor of the second product zero.`,
            outcome: 'The correction equals the false ties on every surviving violation, and is zero on agreement. After subtraction the test vanishes on every violation.',
            evidence: [node('claim-lem-mask-recursion-8', 'Proof of Lemma 11.1, equation (11.5)')]
          },
          {
            id: 'rec-cost',
            kind: 'claim',
            title: 'Add up the cost',
            ref: 'Eq. (11.1)',
            statementNodeId: 'claim-lem-mask-recursion-9',
            obstacle: tex`The product over heads expands into many terms, and an all-exact term would leave the debt $sb'$ unpaid.`,
            idea: tex`The all-exact term cancels in the expansion. Every other term uses $T_a$ on some $j\ge1$ heads. Choosing those heads and the two anchor heads costs at most $3jl$ bits.`,
            outcome: tex`The recursion (11.1): the correction costs $sb'$ plus $j$ copies of $3l+g_0+G+f_{2\rho}(b',n')-2\rho b'$, where $G$ pays for a new split of the satellites and $n'\le(1-p_0)n$.`,
            evidence: [node('claim-lem-mask-recursion-9', 'Proof of Lemma 11.1, equation (11.1)'), L111]
          }
        ],
        transitions: [
          {
            id: 'rec-t1',
            from: ['rec-shift'],
            to: 'rec-exact',
            kind: 'reduces',
            label: 'only ties',
            question: 'What exactly has to be subtracted?',
            explanation: tex`Each surviving choice of masks determines one common value $z$ and appears once. So the error is a sum over $z$ of products, one factor per head. An absent head leaves its mask free, and a head with two different tails contributes zero.`,
            evidence: [passage('Equation (11.2) and the lines around it', 'masks.tex#L74-L99')]
          },
          {
            id: 'rec-t2',
            from: ['rec-shift'],
            to: 'rec-smaller',
            kind: 'constructs',
            label: 'new letters',
            question: 'Why can a smaller test produce the masks?',
            explanation: tex`The required masks $v+z$ are themselves $b'$-bit letters, equal exactly when the tails $v$ are. The guard keeps the smaller test small: a repeated letter's head either has at most $(1-p_0)n$ active satellites, or contains two different tails and contributes zero.`,
            evidence: [passage('Comparison of the two operations, proof of Lemma 11.1', 'masks.tex#L137-L151'), L102]
          },
          {
            id: 'rec-t3',
            from: ['rec-shift', 'rec-exact', 'rec-smaller'],
            to: 'rec-cancel',
            kind: 'applies',
            label: 'equal at a repeat',
            question: 'Why are two versions of the same operation needed?',
            explanation: tex`The exact version is right at every head but saves nothing at the non-anchor heads. The cheaper version is guaranteed right only at a head with a repeat. A surviving violation that can tie has such a head, away from the anchors, so combining them gives the exact answer while every term left after expansion contains a cheaper factor. Summed over $z$, that answer is the list of false ties found when the tails were shifted.`,
            evidence: [passage('Cancellation across heads, proof of Lemma 11.1', 'masks.tex#L166-L189')]
          },
          {
            id: 'rec-t4',
            from: ['rec-exact', 'rec-smaller', 'rec-cancel'],
            to: 'rec-cost',
            kind: 'bounds',
            label: 'expand the product',
            question: 'How does the identity become an inequality?',
            explanation: tex`A sum of gates costs at most the logarithm of the sum of their exponentiated costs. So the number of terms enters only through its logarithm, and that is absorbed in $3l$ per chosen head and in the guard overhead $g_0$. The exact anchor masks leave the debt $sb'$, and each cheaper factor brings its own saving of $2\rho b'$. The main term, the shorter test on shifted tails, costs $f_s(b',n)$ and enters the recursion separately.`,
            evidence: [passage('End of the proof of Lemma 11.1', 'masks.tex#L187-L198'), passage('Equation (7.1), §7.1', 'gates.tex#L48-L54')]
          }
        ]
      }
    },
    {
      id: 'rates',
      kind: 'claim',
      title: 'Solve for a logarithmic cost.',
      ref: 'Lemma 12.1',
      statementNodeId: 'lem-two-rates',
      obstacle: tex`The exact comparison of the anchors costs $sb$, which grows with the letter length $b$. The recursion must do better.`,
      idea: tex`Work twice. First, on the anchors of surplus $2\rho$, induct to a linear bound with the small slope $\rho/4$. Then use those tests inside the recursion for surplus $\rho$. Each call saves $2\rho$ per bit and costs only $\rho/4$, which pays the debt of $\rho$ per bit left by the anchors.`,
      outcome: tex`$f_\rho(b,n)\ll A_*+(g_0/\rho)\log(2+\rho b/A_*)$, where $g_0$ is the cost of the guard and $A_*$ depends on $r$ and not on $b$.`,
      remaining: tex`The logarithm of $b$. The alphabet is unbounded, so even slow growth is too much.`,
      evidence: [L121, PARAMETERS]
    },
    {
      id: 'uniform',
      kind: 'construction',
      title: 'Remove the alphabet\'s cost.',
      ref: 'Lemma 12.2',
      statementNodeId: 'lem-uniform-mask',
      obstacle: tex`The cost still grows like $\log b$, and Lemma 7.1 needs one bound for every alphabet.`,
      idea: tex`Widen each of the $r$ groups by $\alpha=\rho/(10r)$ and remove one bit at a time. Going from $t$ to $t+1$ bits, the wider groups save $\alpha t$ in the correction. That beats the logarithmic cost of the test on the original groups, so the corrections add up to a convergent sum.`,
      outcome: tex`A gate for $b$-bit letters of net cost $F(b)\ll A_*$, uniformly in $b$, where $A_*$ is the constant of Lemma 12.1 and depends only on $r$. It returns a fixed nonzero tensor on constant columns, and zero when a letter repeats but the column is not constant.`,
      remaining: 'Put this gate into the count.',
      evidence: [L122, L91],
      detail: {
        moves: [
          {
            id: 'uni-shift',
            kind: 'construction',
            title: 'Remove one bit',
            ref: 'Proof of 12.2',
            statementNodeId: 'claim-lem-uniform-mask-1',
            obstacle: 'The guard and the recursion were built for the original groups. The wider groups need their own induction.',
            idea: tex`Write a $(t+1)$-bit letter as one head bit $a$ and a $t$-bit tail. Shift the tail by a mask $m_a$, supply both masks in full, and call the shorter gate on the wider groups.`,
            outcome: 'On a bad column, a mask pair survives only if all shifted tails agree, and then both head bits occur.',
            evidence: [node('claim-lem-uniform-mask-1', 'Proof of Lemma 12.2, the shortened gate'), reading('The reason given for a separate induction is ours')]
          },
          {
            id: 'uni-exact',
            kind: 'construction',
            title: 'Save at every head',
            ref: 'Proof of 12.2',
            statementNodeId: 'claim-lem-uniform-mask-2',
            obstacle: 'With no guard, the repeated letter may involve an anchor, and a head may contain no anchor at all.',
            idea: tex`Broadcast a head's tail from an enlarged anchor in that head, or from an enlarged satellite if there is none. If both anchors share the head, compare them first and then broadcast from their union.`,
            outcome: tex`The exact mask output at head $a$ costs at most $(1-u_a-\alpha)t$, where $u_a$ is the total width of the original anchors with head $a$.`,
            evidence: [node('claim-lem-uniform-mask-2', 'Proof of Lemma 12.2, the two occupied heads'), L72]
          },
          {
            id: 'uni-alt',
            kind: 'construction',
            title: 'Use the logarithmic test',
            ref: 'Proof of 12.2',
            statementNodeId: 'claim-lem-uniform-mask-4',
            obstacle: tex`The exact outputs alone leave a cost for the common tail that grows with $t$.`,
            idea: tex`On the original groups, give the members of head $a$ their masks and every other member an independent dummy letter. Run the test of Lemma 12.1, whose cost is $f(t)$, and broadcast the result from the anchors.`,
            outcome: tex`An output $T_a$ of net cost at most $(1-\rho-u_a)t+f(t)+O(\log(2|S|))$, where $u_a$ is the total width of the original anchors with head $a$. It equals the exact one, up to a fixed factor, whenever head $a$ contains a repeated letter.`,
            evidence: [node('claim-lem-uniform-mask-3', 'Proof of Lemma 12.2, the alternative output'), node('claim-lem-uniform-mask-4', 'Proof of Lemma 12.2, agreement at a repeat'), L121]
          },
          {
            id: 'uni-cancel',
            kind: 'claim',
            title: 'Cancel over two heads',
            ref: 'Proof of 12.2',
            statementNodeId: 'claim-lem-uniform-mask-5',
            obstacle: 'The repeat is in one of the two heads, and no site knows which.',
            idea: tex`Write $\widehat I_a$ for the exact output at head $a$, padded by the fixed factor. Use $\widehat I_0\otimes\widehat I_1-(\widehat I_0-T_0)\otimes(\widehat I_1-T_1)$. A repeat in either head makes the second product zero.`,
            outcome: 'The surviving false terms are removed on every bad column, and the return on a constant column is a fixed tensor.',
            evidence: [node('claim-lem-uniform-mask-5', 'Proof of Lemma 12.2, the two-head correction')]
          },
          {
            id: 'uni-sum',
            kind: 'claim',
            title: 'Sum the corrections',
            ref: 'Eq. (12.3)',
            statementNodeId: 'claim-lem-uniform-mask-7',
            obstacle: tex`There is one correction for each of the $b$ bits, and $b$ is not bounded.`,
            idea: tex`Relative to the returned tensors, a correction costs at most an overhead plus $\max\{f(t)-\alpha t,\,2f(t)-\rho t\}$. Since $f(t)\le C_1A_*+\alpha t/8$, this is at most $C_2A_*-\alpha t/2$.`,
            outcome: tex`$2^{F(b)}\le1+2^{C_2A_*}\sum_{t<b}2^{-\alpha t/2}$, a geometric series with sum $O(1/\alpha)$. Since $\log(1/\alpha)=O(A_*)$, this gives $F(b)=O(A_*)$ for every $b$.`,
            evidence: [node('claim-lem-uniform-mask-6', 'Proof of Lemma 12.2, equation (12.3)'), node('claim-lem-uniform-mask-7', 'Proof of Lemma 12.2, the final sum')]
          }
        ],
        transitions: [
          {
            id: 'uni-t1',
            from: ['uni-shift'],
            to: 'uni-exact',
            kind: 'reduces',
            label: 'two heads',
            question: 'What does removing one bit leave to correct?',
            explanation: tex`If only one head bit occurs, a single mask is added to every tail and the original disagreement remains, so nothing false survives. When both occur, the surviving mask pairs are those with $m_a=v+z$ for one common value $z$, and each such pair occurs once.`,
            evidence: [passage('Proof of Lemma 12.2, before and under "The two occupied heads"', 'recurrence.tex#L108-L126')]
          },
          {
            id: 'uni-t2',
            from: ['uni-shift'],
            to: 'uni-alt',
            kind: 'constructs',
            label: 'new letters',
            question: 'Why may the original groups be used here?',
            explanation: tex`The masks are $t$-bit letters, so any test for $t$-bit letters can receive them. The test of Lemma 12.1 lives on the original groups, which sit inside the enlarged ones. All $r-2$ satellites are active, so its split is fixed and needs no new payment.`,
            evidence: [passage('An alternative output at a repeated head, proof of Lemma 12.2', 'recurrence.tex#L140-L169'), passage('Setup before Lemma 12.2', 'recurrence.tex#L82-L89')]
          },
          {
            id: 'uni-t3',
            from: ['uni-shift', 'uni-exact', 'uni-alt'],
            to: 'uni-cancel',
            kind: 'applies',
            label: 'equal at a repeat',
            question: 'Why does the correction hit every bad column?',
            explanation: tex`A bad column repeats some full letter, and that letter lies in one of the two heads. There the two outputs coincide, whatever happens at the other head. The remaining product of exact outputs, summed over $z$, is the false part of the main branch, as found when the bit was removed.`,
            evidence: [passage('The two-head correction, proof of Lemma 12.2', 'recurrence.tex#L171-L186')]
          },
          {
            id: 'uni-t4',
            from: ['uni-exact', 'uni-alt', 'uni-cancel'],
            to: 'uni-sum',
            kind: 'bounds',
            label: tex`$\alpha t$ beats $\log t$`,
            question: 'Where does the extra width pay?',
            explanation: tex`The product of two exact outputs cancels, so every remaining term uses one or two cheaper outputs. With one, the anchors and the call leave $f(t)$, and the exact head on the wider groups contributes the saving $\alpha t$. Without the widening that term would cost $f(t)$ with no decay, and the sum over bits would not converge. The main branch, the shorter gate, adds its own cost $F(t)$ to the recurrence.`,
            evidence: [passage('Summing the costs, proof of Lemma 12.2', 'recurrence.tex#L188-L224'), reading('The remark on what happens without the widening is ours')]
          }
        ]
      }
    },
    {
      id: 'conclude',
      kind: 'conclusion',
      title: 'Sunflower-free families are exponential.',
      statementNodeId: 'thm-main',
      obstacle: tex`The test is built for $r\ge4$ and for words. The theorem covers $r=3$ and sets of size at most $k$.`,
      idea: tex`For $r\ge4$ insert the uniform test in the price comparison. For $r=3$ use the planar construction. A random coloring turns at least an $e^{-k}$ fraction of a $k$-uniform family into words, and smaller sets are padded with private new elements.`,
      outcome: tex`For $r\ge4$, a word family of size $N$ has $(9\rho/10)\log_2N\ll kA_*$. With $\rho^{-1}\ll H\sqrt L$ and $A_*\ll H^3L^2$ this is $\log_2N\ll kH^4L^{5/2}$. The passage to sets multiplies the bound by at most $e^k$.`,
      remaining: tex`Nothing in the proof. Whether the best base is $O(r)$ is left open.`,
      evidence: [T11, CLOSING, COLORING]
    }
  ],

  transitions: [
    {
      id: 't-tests',
      from: ['compare'],
      to: 'filter',
      kind: 'reduces',
      label: 'needs cheap tests',
      question: 'Why look at equality of two labels?',
      explanation: tex`Every coordinate is charged the cost of its test, so that cost must not grow with the alphabet. The simplest route checks a list of rules of the form "if these two symbols agree, so does the third". Most of these rules compare a symbol shared on one set of sites with a symbol shared on another, which is an equality test. The rest are handled by copying a symbol to a point between two others (Lemma 3.2). Proposition 2.1 is this version of the comparison, and it is the one used for $r=3$.`,
      evidence: [P21, node('lem-segment', 'Lemma 3.2'), passage('Rules and tests, §2.3', 'words.tex#L89-L98'), passage('From rules to equality tests, §3.1', 'plane.tex#L36-L43')]
    },
    {
      id: 't-place',
      from: ['compare'],
      to: 'layout',
      kind: 'reduces',
      label: 'needs surplus',
      question: 'Where does geometry enter?',
      explanation: tex`The comparison needs prices for which sharing a label across all groups costs strictly more than sharing it inside each group. Theorem 2.2, taken from a companion paper, provides them: for any finite set of distinct points there is a single price function whose rates are normalized mean widths. Choosing prices becomes choosing where to put points.`,
      evidence: [T22, L71, passage('Choosing the prices by a Euclidean placement, §2.4', 'words.tex#L134-L164')]
    },
    {
      id: 't-guard',
      from: ['filter', 'layout'],
      to: 'guard',
      kind: 'applies',
      label: 'tools meet geometry',
      question: 'What do the equality test and the layout each contribute?',
      explanation: tex`The equality test and its broadcasts become reusable gates (Lemma 7.2). From them Lemma 7.3 tests full letters when only projections of them can be delivered, provided the widths of the receiving groups add up to more than one plus the delivery rate.

The layout supplies that margin. For each split, the two vote destinations are farther apart than the two longest wires combined, by at least $4\rho$ in width. Subtracting the anchor surplus $s\le2\rho$ still leaves more than the $\rho$ that is used.`,
      evidence: [L72, L73, L91, passage('A large satellite majority, proof of Lemma 10.2', 'guard.tex#L117-L147')]
    },
    {
      id: 't-recurse',
      from: ['filter', 'layout', 'guard'],
      to: 'recursion',
      kind: 'applies',
      label: 'usable repeats',
      question: 'What does the guard make possible?',
      explanation: tex`After the guard, a bad column has a repeated letter among the satellites and each anchor letter occurs once. That lets each anchor compute its own mask at a tie. No letter fills more than $(1-p_0)n$ active satellites, so whenever the correction needs a smaller test, the number of active satellites drops by a fixed fraction.

The layout supplies the two pairs of anchors, of surplus $\rho$ and $2\rho$. The recursion calls the $2\rho$ pair, and the gap between the two pays for the correction. The equality test and its broadcasts (Lemma 7.2) give the starting bound $sb$, by comparing the two anchors directly, and they send the masks from the anchors to all sites.`,
      evidence: [L72, L91, passage('The exact comparison, proof of Lemma 11.1', 'masks.tex#L44-L49'), passage('Surviving violations, proof of Lemma 11.1', 'masks.tex#L51-L57'), L102]
    },
    {
      id: 't-solve',
      from: ['recursion'],
      to: 'rates',
      kind: 'bounds',
      label: 'iterate the bound',
      question: 'Why does the recursion stop cheaply?',
      explanation: tex`Two quantities shrink. The number of active satellites can drop only $O(\log r)$ times, because each drop is by a fixed fraction. The letter length shrinks by a fixed factor per step in the final stage, which gives $O(\rho^{-1}\log(2+\rho b/A_*))$ steps, each costing $g_0$. The starting point is the exact comparison of the anchors, at cost $sb$.`,
      evidence: [L111, passage('Proof of Lemma 12.1', 'recurrence.tex#L40-L78'), PARAMETERS]
    },
    {
      id: 't-widen',
      from: ['filter', 'layout', 'rates'],
      to: 'uniform',
      kind: 'applies',
      label: tex`$\log b$ is slow enough`,
      question: 'Why is a logarithmic cost good enough here?',
      explanation: tex`The last induction saves $\alpha t$ at bit length $t$, with $\alpha=\rho/(10r)$ very small. A cost that grew linearly with a larger slope would swallow it. The logarithmic bound gives $f(t)\le C_1A_*+\alpha t/8$, which leaves room. The widening itself comes from part 3 of Lemma 9.1. The broadcasts and equality tests of Lemma 7.2 then run on the wider groups, where each saves $\alpha$ per bit.`,
      evidence: [L72, L121, L91, passage('Summing the costs, proof of Lemma 12.2', 'recurrence.tex#L206-L224'), reading('The comparison with a linear cost is ours')]
    },
    {
      id: 't-count',
      from: ['compare', 'layout', 'uniform', 'filter'],
      to: 'conclude',
      kind: 'applies',
      label: tex`one test per coordinate`,
      question: 'Does the test meet every demand of the count?',
      explanation: tex`This is the case $r\ge4$. Lemma 7.1 turns a test for one coordinate into a bound on the family. Lemma 12.2 provides the test. The point to check is that its cost is bounded for all alphabets at once, because nothing limits how many symbols a coordinate uses.

Lemma 9.1 enters directly as well. It gives the surplus $9\rho/10$ that the count divides by, and the bound $\rho^{-1}\ll H\sqrt L$. With the cost $g_0$ of the guard, this turns $A_*$ into a power of $\log r$. The test needs $r\ge4$, which gives at least two satellites. For $r=3$ the planar construction of §3 takes its place: a bounded number of rules, each tested at a cost independent of the alphabet, and a fixed positive surplus. Proposition 2.1 then gives $\log_2N=O(k)$.`,
      matchHeads: ['Supplied', 'Required by 7.1'],
      matches: [
        {
          supplied: tex`$r$ enlarged groups, disjoint, whose union has width one`,
          required: tex`Disjoint nonempty groups $P_1,\ldots,P_r$ with $w(\bigcup_iP_i)=1$`,
          evidence: [L91, L71]
        },
        {
          supplied: tex`Surplus $9\rho/10$ for the enlarged groups`,
          required: tex`$s=1-\sum_iw(P_i)>0$`,
          note: tex`Widening costs a tenth of the original surplus $\rho$.`,
          evidence: [L91, L71]
        },
        {
          supplied: tex`For every bit length $b$, a gate of net cost $F(b)\ll A_*$`,
          required: tex`For each coordinate $j$, a gate of net cost at most $f_j$`,
          note: tex`Each alphabet is embedded in a binary cube, with a length chosen separately per coordinate. The bound does not see the length.`,
          evidence: [L122, CLOSING]
        },
        {
          supplied: tex`Domain: all columns of $b$-bit letters, each replicated through its group`,
          required: 'Domain: the columns of every ordered tuple of words, one symbol replicated through each group',
          evidence: [L122, L71]
        },
        {
          supplied: 'A fixed nonzero tensor on a constant column',
          required: 'The same',
          evidence: [L122, L71]
        },
        {
          supplied: 'Zero when a letter repeats and at least two letters differ',
          required: 'The same',
          note: 'Neither side says anything about columns whose symbols are all different. The count does not need it.',
          evidence: [L122, L71]
        },
        {
          supplied: 'Words read off a randomly colored set family with no sunflower',
          required: 'A sunflower-free family of distinct words',
          note: 'Distinct transversals form a sunflower exactly when every column is constant or has distinct symbols.',
          evidence: [COLORING, L71]
        }
      ],
      conclusion: tex`So $(9\rho/10)\log_2N\ll kA_*$ for a word family of size $N$. The alphabet has disappeared, and $k$ enters only as the number of coordinates.`,
      evidence: [CLOSING, L71, L122, PLANAR, P21]
    }
  ],

  traces: [
    {
      id: 'surplus',
      name: 'Surplus ρ',
      about: tex`The extra width gained by joining the groups. It is what the count divides by, and it also pays for the test. Only the main uses are listed.`,
      stops: [
        { moveId: 'compare', note: tex`Appears as $s=1-\sum_iw(P_i)$, the extra price per bit of sharing one word across all groups instead of one inside each.`, evidence: [L71] },
        { moveId: 'layout', note: tex`Fixed as a scale $\rho$, with $\rho^{-1}\ll H\sqrt L$. Anchors come in two versions, of surplus $\rho$ and $2\rho$.`, evidence: [L91, CLOSING] },
        { moveId: 'guard', note: tex`The vote destinations have $4\rho$ to spare, so the equality test runs with margin $\rho$.`, evidence: [passage('A large satellite majority, proof of Lemma 10.2', 'guard.tex#L131-L147')] },
        { moveId: 'rates', note: tex`A call on the $2\rho$ anchors saves more per bit than the debt $\rho$ left by the others.`, evidence: [L121] },
        { moveId: 'uniform', note: tex`A tenth of $\rho$ is spent on widening the $r$ groups by $\alpha=\rho/(10r)$ each.`, evidence: [L91, L122] },
        { moveId: 'conclude', note: tex`The remaining $9\rho/10$ divides the cost: $\log_2N\ll kA_*/\rho$.`, evidence: [CLOSING] }
      ]
    }
  ]
}
