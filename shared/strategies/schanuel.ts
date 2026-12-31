// The strategy of "Schanuel's conjecture" (openai/math, December 2026). Model-written and checked against the TeX, mainly
// the closing proof (main.tex, L1729–1765), the deduction of Theorem 1.5 (L653–729) and the paper's own outline in §1.2.
// The argument rests on a companion preprint, cited as [Est] in the paper; each use of it is named where it occurs, and
// its proofs were not checked here. Statement text is never repeated: it comes from the digest through `nodeId`.
// Prose is editorial; every entry points at what it rests on. Bump `version` when ids change.
import type { Evidence, Strategy } from '../strategy'

const tex = String.raw
const node = (nodeId: string, locator: string): Evidence => ({ basis: 'paper', nodeId, locator })
const passage = (locator: string, lines: string): Evidence => ({ basis: 'paper', locator, sourceRef: `main.tex#${lines}` })
const reading = (locator: string): Evidence => ({ basis: 'interpretation', locator })

const T11 = node('sc', 'Theorem 1.1')
const T15 = node('diff', 'Theorem 1.5')
const P21 = node('germ', 'Proposition 2.1')
const L31 = node('density', 'Lemma 3.1')
const P32 = node('constant', 'Proposition 3.2')
const L51 = node('contact', 'Lemma 5.1')
const L52 = node('slice', 'Lemma 5.2')
const P61 = node('mean', 'Proposition 6.1')
const DEDUCE = passage('Deduction of Theorem 1.1 from Theorem 1.5, §1.1', 'L416-L422')
const MINIMAL = passage('Minimal counterexample, opening of §2', 'L572-L586')
const PHI = passage(tex`The map $\Phi$ and its differential, §2`, 'L588-L618')
const NO_TRANSLATION = passage('No rational translation, §2', 'L620-L637')
const TWO = passage('Equation (4.1), §4', 'L1033-L1052')
const GAP = passage('The gap on the fine sheet, §4.1, citing [Est, §4.1 and Lemma 4.1]', 'L1078-L1111')
const RETURNS = passage('Returns on a sheet, §4.1, citing [Est, Lemma 4.2]', 'L1113-L1142')
const ORBIT = passage('Actual orbit estimate, §4.1, citing [Est, Theorem 6.1]', 'L1144-L1169')
const PLANE = passage('Small equations for the group, §4.2', 'L1178-L1205')
const EXACT = passage('Approximate relations become exact, §4.2', 'L1207-L1225')
const HODGE = passage('The Hodge structure on the quotient, §4.2', 'L1227-L1246')
const JET = passage('Equation (5.1) and the filtration, §5.1', 'L1338-L1393')
const COUNT = passage('Opening of §6', 'L1438-L1457')
const MEAN_BOUND = passage('The cited mean order bound, §6.1, [Est, Proposition 7.1]', 'L1472-L1516')
const FINISH = passage('Proof of Proposition 2.1, the inclusion', 'L1729-L1747')
const TRANSFER = passage('Proof of Proposition 2.1, passing to the original point', 'L1749-L1758')
const CLOSING = passage('Closing paragraph of §7', 'L1760-L1765')

export const schanuel: Strategy = {
  manuscriptId: 'Schanuels-conjecture-December-11-2026',
  version: '1',
  question: 'Why must a list of numbers, together with their exponentials, contain at least as many algebraically independent numbers as the list has rationally independent ones?',
  target: tex`For any complex numbers $z_1,\ldots,z_m$, the field $\mathbb Q(z_1,\ldots,z_m,e^{z_1},\ldots,e^{z_m})$ has transcendence degree over $\mathbb Q$ at least the dimension of the rational span of the $z_j$.`,
  targetRef: 'Theorem 1.1',
  form: 'Shortest counterexample, two cases',
  summary: 'The paper argues for a stronger statement about field derivations. It takes a shortest counterexample, treats algebraic exponentials through the Galois action on paths, and in the remaining case looks for a direction that minimality forbids. Several decisive results are quoted without proof from the companion preprint "Monodromy and algebraic relations among periods", so the argument is conditional on them.',
  reading: 'The figure starts from a temporary assumption and splits into two cases, and both have to fail. Steps that depend on the companion preprint "Monodromy and algebraic relations among periods" say so, and its proofs are not part of this figure. Lemma 3.1, on the Galois action on paths, is drawn inside the algebraic case, but it does not depend on that case and the other case uses it too.',

  moves: [
    {
      id: 'suppose',
      kind: 'assumption',
      title: 'Take a shortest counterexample.',
      ref: '§2',
      context: tex`A temporary assumption, against Theorem 1.5. Write $w(z)=dz-d(e^z)/e^z$, where $d$ is the universal field differential on $\mathbb C$. The theorem says that rationally independent numbers have linearly independent $w(z_j)$ over $\mathbb C$. Suppose this fails.`,
      obstacle: tex`Theorem 1.1 counts algebraically independent numbers. A failure of that count gives no direction to work with.`,
      idea: tex`Work with the stronger Theorem 1.5, which is linear algebra. Put $\theta=2\pi i$ first in the list and take the shortest failing list $\theta,z_1,\ldots,z_s$. Let $y_i=e^{z_i}$, and let $W$ be the variety of all algebraic relations over $\overline{\mathbb Q}$ at the point $x=(\theta,z,y)$. The map $\Phi=\left(\frac t\theta,\frac{z-\log y}\theta\right)$, with $t$ the coordinate equal to $\theta$ at $x$ and $\log y$ chosen to equal $z$ there, turns the $w(z_j)$ into its derivative.`,
      outcome: tex`The space $A_x$ of tangent directions of $\Phi$ at $x$ is a proper subspace of $\mathbb C^{s+1}$. By minimality it contains no $(0,m)$ with $m\in\mathbb Q^s$ nonzero.`,
      remaining: tex`Finding such a forbidden vector $(0,m)$ in $A_x$, or excluding the counterexample another way.`,
      evidence: [T15, MINIMAL, PHI, NO_TRANSLATION, reading('The reason given for preferring Theorem 1.5 is ours')]
    },
    {
      id: 'algebraic',
      kind: 'exclusion',
      title: 'Close the algebraic case.',
      ref: 'Prop. 3.2',
      statementNodeId: 'constant',
      obstacle: tex`If every $y_i=e^{z_i}$ is algebraic, then $w(z_i)=dz_i$. One must show that $\theta,z_1,\ldots,z_s$ satisfy no polynomial relation at all.`,
      idea: tex`View each $z_i$ as the integral of $du/u$ along a path from $1$ to $y_i$, and let Galois act on these paths. The action turns out to be as large as possible. The paper then quotes the fixed line test, Corollary 7.2 of the companion preprint "Monodromy and algebraic relations among periods", which under this condition rules out a polynomial relation among the integrals.`,
      outcome: tex`Granting the cited test, $\theta,z_1,\ldots,z_s$ are algebraically independent, so $d\theta,dz_1,\ldots,dz_s$ are linearly independent. The counterexample cannot be of this kind.`,
      remaining: tex`The case where some $y_i$ is transcendental. This step relies on the companion's test, which is not proved in this paper.`,
      evidence: [P32, L31, passage('Proof of Proposition 3.2, citing [Est, Corollary 7.2]', 'L1007-L1029'), MINIMAL],
      detail: {
        moves: [
          {
            id: 'algebraic-action',
            kind: 'claim',
            title: 'Compute the action on paths',
            ref: 'Lemma 3.1',
            statementNodeId: 'density',
            obstacle: tex`Galois acts $2$-adically on paths from $1$ to $y_i=e^{z_i}$. It scales the loop around $0$ by $a$ and adds $b_i$ loops to the $i$th path. All equations between $a$ and the $b_i$ have to be known.`,
            idea: tex`Read $b_i$ from the action on $2^j$th roots of $y_i$, using Artin's comparison theorem (SGA 4). If a row $u$ kills all translations, an argument as in Sah's lemma puts roots of products of the $y_i$ in the function field at every level $2^j$. These roots lie in one finitely generated group, by a divisor argument and Dirichlet's $S$-unit theorem. So $u$ comes from relations "$y^\lambda$ is a root of unity".`,
            outcome: tex`The Zariski closure of the Galois image is the group $H$ given by $\lambda b=r_\lambda(a-1)$, one equation for each $\lambda$ with $y^\lambda$ a root of unity. Here $r_\lambda=\lambda\cdot\log y/\theta$ is rational. Finite extensions do not change $H$. The lemma does not assume that the $y_i$ are algebraic. It is stated for families, and the other case uses it in that form.`,
            evidence: [L31, passage('The Galois action on roots of the endpoints, §3.2', 'L797-L837'), node('claim-density-3', 'Proof of Lemma 3.1, finite generation'), node('claim-density-5', 'Proof of Lemma 3.1, the closure')]
          },
          {
            id: 'algebraic-span',
            kind: 'claim',
            title: 'Translates span every functional',
            ref: 'Proof of 3.2',
            obstacle: tex`The cited test needs a single functional whose Galois translates span the whole dual space, also after every finite extension of the number field.`,
            idea: tex`Take polynomials of degree at most $d$ in the scaling $a$ and translations $b$, with the functional "evaluate at the identity". Its translates are evaluations at Galois elements.`,
            outcome: tex`A polynomial killed by all translates vanishes on a Zariski dense set, so it is zero. The translates span, for every $d$.`,
            evidence: [passage('Proof of Proposition 3.2, the spanning condition', 'L1018-L1024'), passage('Translation on polynomials, §3.3', 'L950-L967')]
          },
          {
            id: 'algebraic-test',
            kind: 'exclusion',
            title: 'Apply the fixed line test',
            ref: 'Prop. 3.2',
            statementNodeId: 'constant',
            obstacle: tex`Spanning is a statement about Galois. The relation to exclude is between complex integrals.`,
            idea: tex`Comparing paths with their integrals turns "evaluate at the identity" into "evaluate at $(\theta,z)$". Corollary 7.2 of the companion preprint says that a functional with the spanning property, carried through this comparison, kills no nonzero vector with algebraic coordinates.`,
            outcome: tex`If $p(\theta,z)=0$ for a polynomial $p$ with algebraic coefficients, then $p=0$.`,
            evidence: [P32, passage('Proof of Proposition 3.2, the test and its use', 'L1008-L1028')]
          }
        ],
        transitions: [
          {
            id: 'algebraic-t1',
            from: ['algebraic-action'],
            to: 'algebraic-span',
            kind: 'applies',
            label: 'no equations left',
            question: 'Why is the Galois image dense in the full group?',
            explanation: tex`An equation of $H$ needs a nonzero $\lambda$ with $y^\lambda$ a root of unity. Then $\lambda z$ would be a rational multiple of $\theta=2\pi i$, against rational independence. So $H$ is the whole group of pairs $(a,b)$. Lemma 3.1 gives the same closure after finite extensions.`,
            evidence: [passage('Proof of Proposition 3.2, the spanning condition', 'L1018-L1024'), L31]
          },
          {
            id: 'algebraic-t2',
            from: ['algebraic-span'],
            to: 'algebraic-test',
            kind: 'applies',
            label: 'the test applies',
            question: 'What carries Galois information over to the integrals?',
            explanation: tex`This is the content of the cited Corollary 7.2, and this paper does not reprove it. What is checked here is its hypothesis, the spanning condition after every finite extension, and that the polynomial spaces belong to the class of systems the companion allows (§3.3).`,
            evidence: [passage('Compatibly presented systems, §3.3, citing [Est, §8.1]', 'L969-L997'), passage('The fixed line test as quoted', 'L1008-L1016')]
          }
        ]
      }
    },
    {
      id: 'branch',
      kind: 'construction',
      title: 'Place a branch in a group.',
      ref: '§4',
      obstacle: tex`With $y_1$ transcendental, $x=(\theta,z,y)$ is not an algebraic point, so the arithmetic does not apply at $x$ itself. Nearby varieties can carry extra relations, with coefficients of unknown size.`,
      idea: tex`Section 4.1 and Lemma 4.1 of the companion preprint "Monodromy and algebraic relations among periods" supply small analytic branches $S$, at scales $k\to\infty$, closer to $x$ than $e^{-Ck}$ for every fixed $C$. On $S$, a polynomial of bounded degree with coefficients of small height is either $0$ or at least $e^{-k^\gamma}$ in size, $\gamma<1$. The Galois action on paths gives each branch a group $H$ with equations $\lambda b=r_\lambda(a-1)$ (Lemma 3.1), and Theorem 6.1 of the companion gives such equations with small coefficients. Then $\lambda z-r_\lambda t$ is smaller than $e^{-Ck}$ on $S$, so it is exactly $0$.`,
      outcome: tex`$\Phi(S)\subset H$ for the map $\Phi=\left(\frac t\theta,\frac{z-\log y}\theta\right)$, and $y_1$ varies along $S$. Also, evaluations at Galois elements span all functionals on polynomials of degree at most $d$ on $H$.`,
      remaining: tex`This places the branch inside $H$. The residue argument needs $H$ inside the image of the whole variety $W$ of algebraic relations at $x$.`,
      evidence: [L31, GAP, ORBIT, PLANE, EXACT, TWO]
    },
    {
      id: 'contain',
      kind: 'claim',
      title: 'Find a group in the image.',
      ref: 'Prop. 2.1',
      statementNodeId: 'germ',
      obstacle: tex`Let $W$ be the variety of all algebraic relations at $x=(\theta,z,y)$. The comparison map $\Phi$, from $W$ to scalings and translations, sends the branch $S$ into its group $H$. This says nothing about whether $H$ lies in the image of $W$, and both $S$ and $H$ keep changing on the way to $x$.`,
      idea: tex`Suppose $H$ is not inside the image near a point of $S$. Then their intersection is thin. In a suitable basis, most polynomials of degree at most $d$ on $H$ vanish on it to very high order. An arithmetic bound, quoted from Proposition 7.1 of the companion preprint "Monodromy and algebraic relations among periods", caps the average order at a constant times $d$. So $H$ is inside. The existence of such a group then passes to $x$.`,
      outcome: tex`At $x$ itself: an algebraic subgroup $H$ whose germ at the identity lies in the image of $\Phi$, and a tangent vector $v$ that $d\Phi$ sends into the Lie algebra of $H$, with $dy_1(v)\ne0$.`,
      remaining: tex`A contradiction with the shortest counterexample.`,
      evidence: [P21, P61, FINISH, TRANSFER, MEAN_BOUND],
      detail: {
        moves: [
          {
            id: 'contain-contact',
            kind: 'claim',
            title: 'Bound the intersection',
            ref: 'Lemma 5.1',
            statementNodeId: 'contact',
            obstacle: tex`Let $H$ be the group of a branch, $p$ a point on it, and $Y_p$ the image near $p$ of the whole variety $W$ under $\Phi$, moved so that $p$ goes to the identity. Even a small $H\cap Y_p$ can have high multiplicity: on a line, $u^r=0$ leaves $r$ Taylor coefficients. The bound must also hold for all $p$ and $H$ at once.`,
            idea: tex`Restrict the equations of $Y_p$ to $H$. Their Taylor coefficients are polynomials in finitely many parameters over the coordinate ring of $W$, which is Noetherian. So one order $C$ decides containment for every $p$ and $H$. If containment fails, some restricted equation has order at most $C$.`,
            outcome: tex`If $H\not\subset Y_p$ and $h=\dim H$, at most $C_1j^{h-1}$ independent Taylor coefficients of order below $j$ survive on $H\cap Y_p$, with $C_1$ independent of $p$, $H$ and $j$.`,
            evidence: [L51, passage('Proof of Lemma 5.1', 'L1288-L1336'), passage('The example of a line, §5', 'L1256-L1261')]
          },
          {
            id: 'contain-filter',
            kind: 'construction',
            title: 'Filter by vanishing',
            ref: 'Lemma 5.2',
            statementNodeId: 'slice',
            obstacle: tex`The aim is to filter polynomials on the branch group $H$ by their order of vanishing on $H\cap Y_p$, where $Y_p$ is the image of $W$ near a point $p$ of the branch, moved to the identity. The arithmetic estimate needs one algebraic filtration over the fixed variety $W$, but $H$ changes with the branch.`,
            idea: tex`Add one auxiliary copy of the polynomials for each monomial of low degree on $W$, to serve as multipliers for the equations of $H$. Define the filtration before choosing a branch. Require the auxiliary parts to vanish on $H$ only afterwards.`,
            outcome: tex`Let $Q_d$ be the polynomials of degree at most $d$ on $H$. For $j$ up to the chosen cutoff, step $j$ of the induced filtration on $Q_d$ consists exactly of those vanishing to order at least $j$ on $H\cap Y_p$ at the identity. The filtration over $W$ that induces it is algebraic, and differentiation lowers its steps by at most one.`,
            evidence: [L52, JET]
          },
          {
            id: 'contain-upper',
            kind: 'claim',
            title: 'Cap the mean order',
            ref: 'Prop. 6.1',
            statementNodeId: 'mean',
            obstacle: tex`Let $Q_d$ be the polynomials of degree at most $d$ on the branch group $H$, filtered by order of vanishing on its intersection with the image of $W$. Evaluation at the identity kills the first step. The Galois translates of this evaluation span all functionals on $Q_d$, but they need not kill that step.`,
            idea: tex`Keep the evaluation and move the point. Two results of the companion preprint "Monodromy and algebraic relations among periods" prepare this. Theorem 6.1 bounds the index of the module the translates generate, and Lemma 4.2 gives one algebraic point with conjugates realizing several markings of the paths. Evaluating at such a conjugate equals applying a translate at the start, to a limited $2$-adic precision. With this the paper checks the hypotheses of the companion's Proposition 7.1, the mean order bound, and quotes its conclusion.`,
            outcome: tex`Granting the cited bound, the mean order on $Q_d$, with orders cut off at $n$, is at most $\frac{3-\eta_0}{2\eta_0}\,2d$ along late branches. The constant $\eta_0>0$ depends on neither $d$ nor $n$.`,
            evidence: [P61, node('claim-mean-4', 'Proof of Proposition 6.1, transport of evaluation'), ORBIT, RETURNS, MEAN_BOUND, node('claim-mean-5', 'Proof of Proposition 6.1, uniformity on the sheet')]
          },
          {
            id: 'contain-compare',
            kind: 'exclusion',
            title: 'Compare the two bounds',
            ref: '§7',
            obstacle: tex`Suppose the branch group $H$ is not contained in $Y_p$, the image of $W$ near a point $p$ of the branch, moved to the identity. The mean order of vanishing on $H\cap Y_p$ then has a lower and an upper bound. The upper one is Proposition 6.1, which rests on the companion preprint's mean order bound. Both are linear in the degree $d$, so the constants decide.`,
            idea: tex`Cut off at $n=Ld$. With $h=\dim H$, thinness makes the mean order at least $Ld-C_1h!\,L^h$. Choose an integer $L>(3-\eta_0)/\eta_0$ first, then $d$ large, then $k$ large.`,
            outcome: tex`The lower bound exceeds the upper bound, so $H\subset Y_p$ near the identity.`,
            evidence: [FINISH, COUNT]
          },
          {
            id: 'contain-transfer',
            kind: 'claim',
            title: 'Pass to the original point',
            ref: 'Prop. 2.1',
            statementNodeId: 'germ',
            obstacle: tex`The group $H$ changes with the branch, so there is no reason for these groups to converge as the branches approach $x=(\theta,z,y)$.`,
            idea: tex`Transfer only the existence of a group. The points of $W$ that admit some $H$ inside the local image, with a tangent direction that maps into $H$ and moves $y_1$, form a constructible set over $\overline{\mathbb Q}$. It contains points converging to $x$, and $x$ lies in no smaller subvariety of $W$ over $\overline{\mathbb Q}$.`,
            outcome: tex`The point $x$ belongs to that set, so it has a group $H$ and a tangent vector $v$ of the required kind.`,
            evidence: [P21, TRANSFER, L51]
          }
        ],
        transitions: [
          {
            id: 'contain-t1',
            from: ['contain-filter'],
            to: 'contain-upper',
            kind: 'bounds',
            label: 'cited mean bound',
            question: 'Why change points and not functionals?',
            explanation: tex`By Lemma 5.2 the first step is the kernel of evaluation at the identity, at every point of the branch. A translated evaluation loses this property at the starting point. At the conjugate point the original evaluation still has it, so the vanishing condition is imposed there.

How such rows give the inequality is not proved in this paper. It sketches how the index of the rows enters and refers to the companion preprint's proof of Proposition 7.1, which uses its Theorems 5.2 and 5.5. The markings control only short blocks of binary digits. The procedure for covering a longer range with such blocks is also taken from that proof.`,
            evidence: [L52, passage('Figure 1 and its caption, §6.2', 'L1687-L1714'), MEAN_BOUND, passage('How the index enters, a sketch citing [Est], §6.1', 'L1518-L1547'), passage('The block procedure, citing the proof of [Est, Proposition 7.1], §6.2', 'L1693-L1697')]
          },
          {
            id: 'contain-t2',
            from: ['contain-contact', 'contain-filter', 'contain-upper'],
            to: 'contain-compare',
            kind: 'excludes',
            label: 'mean too large',
            question: 'How does a thin intersection raise the mean?',
            explanation: tex`By Lemmas 5.1 and 5.2, step $j$ has codimension at most $C_1j^{h-1}$ in $Q_d$. The space $Q_d$ itself has dimension $\binom{d+h}{h}\ge d^h/h!$. So all but a proportion of order $1/d$ of an adapted basis vanishes to the full order $Ld$.

The order of choices matters: $\eta_0$ is fixed before $L$, and $L$ before $d$.`,
            evidence: [COUNT, FINISH]
          },
          {
            id: 'contain-t3',
            from: ['contain-contact', 'contain-compare'],
            to: 'contain-transfer',
            kind: 'transforms',
            label: 'existence is testable',
            question: 'Why can existence pass to the limit?',
            explanation: tex`The comparison puts $H$ inside the image at points of late branches. Because $\Phi(S)\subset H$ and $y_1$ varies along $S$, some tangent to $S$ maps into $H$ and moves $y_1$. So these points have the property.

Lemma 5.1 also shows that containment is decided by finitely many algebraic conditions on the point. Together with Chevalley's theorem this makes the set of such points constructible, and a constructible set that is dense in $W$ contains the generic point $x$.`,
            evidence: [FINISH, TRANSFER, L51]
          }
        ]
      }
    },
    {
      id: 'residue',
      kind: 'exclusion',
      title: 'Extract a forbidden direction.',
      ref: 'Proof of 1.5',
      obstacle: tex`Minimality forbids nonzero rational vectors $(0,m)$ in $A_x$, the tangent directions of the comparison map $\Phi$ at $x$. An integral vector would come from orders of zeros and poles of the $y_i$, but near $x$ every $y_i$ is a unit.`,
      idea: tex`Follow the subgroup $H$ out to a projective variety on which $y_1$ is not constant, so it has a zero or pole somewhere. The residue of $dy/y$ there is the integral vector $m$ of orders. A fixed space of directions carries it back to $x$.`,
      outcome: tex`$(0,m)\in A_x$ with $m\in\mathbb Z^s$ nonzero, which minimality excludes. So no shortest counterexample has a transcendental $y_i$.`,
      remaining: 'The two cases have to be combined, and Theorem 1.1 deduced.',
      evidence: [passage('Deduction of Theorem 1.5 from Propositions 3.2 and 2.1', 'L653-L729'), NO_TRANSLATION],
      detail: {
        moves: [
          {
            id: 'residue-closure',
            kind: 'construction',
            title: 'Pass to an algebraic variety',
            ref: 'Proof of 1.5',
            statementNodeId: 'claim-diff-1',
            obstacle: tex`The part $B$ of $W$ that $\Phi$ sends into $H$ near $x$ is only an analytic germ. It has no divisors at infinity.`,
            idea: tex`Take the graph of $\Phi$ on $B$ inside $W\times H$, and let $G$ be its Zariski closure. Keeping the point $(a,b)$ of $H$ as a coordinate records the constraint.`,
            outcome: tex`An irreducible variety $G$ in which every open piece of the graph is dense. Since $dy_1(v)\ne0$ for a tangent $v$ to $B$, the function $y_1$ is not constant on $G$.`,
            evidence: [node('claim-diff-1', 'Deduction of Theorem 1.5, the variety G')]
          },
          {
            id: 'residue-fixed',
            kind: 'claim',
            title: 'Find a fixed space of directions',
            ref: 'Proof of 1.5',
            statementNodeId: 'claim-diff-2',
            obstacle: tex`A zero or pole of $y_1$ lies far from $x$. What happens there must say something at $x$.`,
            idea: tex`Consider $F=\frac{z-\log y}\theta-b$ on $G$, the closure of the graph of $\Phi$ over the group $H$. $F$ vanishes on the graph, and $dF$ is algebraic although $\log y$ is not. Near a graph point of maximal rank, the image of $dF$ is the tangent space at $0$ of one image manifold. The paper adapts this from Lemma 3.10 of Blázquez-Sanz, Casale, Freitag and Nagloo.`,
            outcome: tex`Wherever $dF$ has maximal rank, its image is the same subspace $D\subset\mathbb C^s$.`,
            evidence: [node('claim-diff-2', 'Deduction of Theorem 1.5, the fixed subspace'), passage('The function F, §2', 'L672-L681')]
          },
          {
            id: 'residue-integral',
            kind: 'claim',
            title: 'Read off an integral vector',
            ref: 'Proof of 1.5',
            statementNodeId: 'claim-diff-3',
            obstacle: tex`The space $D$ of values of $dF$, for $F=\frac{z-\log y}\theta-b$, is a complex subspace. It need not contain any integral vector.`,
            idea: tex`On a projective model, choose a divisor where $y_1$ has a zero or pole. Exact terms $dz$ and $db$ have no residue, and $dy_i/y_i$ has residue $m_i$, the order of $y_i$. This is Rosenlicht's simple-pole argument. A linear form that kills $D$ kills $-\theta\,dF$, hence its residue.`,
            outcome: tex`$m=(m_1,\ldots,m_s)$ is a nonzero integral vector in $D$.`,
            evidence: [node('claim-diff-3', 'Deduction of Theorem 1.5, the residue')]
          },
          {
            id: 'residue-back',
            kind: 'exclusion',
            title: 'Return to the original point',
            ref: 'Proof of 1.5',
            statementNodeId: 'claim-diff-4',
            obstacle: tex`The vector $m$ lies in the values of $dF$. The forbidden space $A_x$ is made of values of $d\Phi$ at $x$, and the two differ by the motion in $H$ and by a conjugation.`,
            idea: tex`Directions in $H$ already lie in $A_p$, the tangent directions of $\Phi$ at a nearby $p$, because $\Phi$ maps onto $H$ near $x$. Conjugation by $(a,b)$ only multiplies $(0,m)$ by the scalar $a$. So $(0,m)\in A_p$ at graph points arbitrarily close to $x$.`,
            outcome: tex`The spaces $A_p$ have constant dimension, so the fixed vector $(0,m)$ lies in their limit $A_x$. Minimality forbids that.`,
            evidence: [node('claim-diff-4', 'Deduction of Theorem 1.5, the contradiction'), NO_TRANSLATION]
          }
        ],
        transitions: [
          {
            id: 'residue-t1',
            from: ['residue-closure'],
            to: 'residue-fixed',
            kind: 'transforms',
            label: 'the graph is dense',
            question: 'Why is the image the same everywhere?',
            explanation: tex`Near a graph point of maximal rank, all graph points give the same image of $dF$, because $F=0$ at each of them. The image depends algebraically on the point of $G$. An algebraic map that is constant on a Zariski dense set is constant.`,
            evidence: [node('claim-diff-2', 'Deduction of Theorem 1.5, the fixed subspace')]
          },
          {
            id: 'residue-t2',
            from: ['residue-closure', 'residue-fixed'],
            to: 'residue-integral',
            kind: 'applies',
            label: tex`$y_1$ has a zero or pole`,
            question: 'What does each input contribute?',
            explanation: tex`Because $y_1$ is not constant on $G$, it has nonzero order along some divisor of a normal projective model, so $m_1\ne0$. Because $D$ is one fixed space, a constant linear form that annihilates it annihilates $dF$ as a rational differential, even at that distant divisor.`,
            evidence: [node('claim-diff-3', 'Deduction of Theorem 1.5, the residue')]
          },
          {
            id: 'residue-t3',
            from: ['residue-closure', 'residue-fixed', 'residue-integral'],
            to: 'residue-back',
            kind: 'excludes',
            label: 'same space near x',
            question: 'How does a distant residue reach the original point?',
            explanation: tex`The residue puts $m$ in $D$, and $D$ is also the image of $dF$ at graph points near $x$. Such points of maximal rank exist arbitrarily close to $x$, since every open piece of the graph is dense in $G$. There the identity $(0,dF)=\mathrm{Ad}(u)(\omega-u^{-1}du)$, with $u=(a,b)$ and $\omega=\Phi^{-1}d\Phi$, moves $m$ into $A_p$.`,
            evidence: [node('claim-diff-4', 'Deduction of Theorem 1.5, the contradiction')]
          }
        ]
      }
    },
    {
      id: 'conclude',
      kind: 'conclusion',
      title: 'Both cases excluded: deduce the bound.',
      ref: 'Theorem 1.1',
      statementNodeId: 'sc',
      obstacle: tex`The two exclusions concern the differentials $w(z)=dz-d(e^z)/e^z$. The target is a transcendence degree.`,
      idea: tex`With no shortest counterexample left, the paper concludes Theorem 1.5: the $w(z_j)$ span a space of dimension equal to the rational rank of $z$. For $K=\mathbb Q(z,e^z)$, the complex span of $dK$ has dimension equal to the transcendence degree of $K$, and it contains every $w(z_j)$.`,
      outcome: tex`The paper concludes that the transcendence degree of $K$ is at least the rational rank of $z$, which is Theorem 1.1. The temporary assumption is discharged.`,
      remaining: tex`The paper's argument ends here. It is conditional on the results it quotes, above all those of the companion preprint "Monodromy and algebraic relations among periods".`,
      evidence: [T11, T15, DEDUCE, CLOSING, reading('The remark on what the argument depends on is ours')]
    }
  ],

  transitions: [
    {
      id: 't-algebraic',
      from: ['suppose'],
      to: 'algebraic',
      kind: 'splits',
      label: 'all algebraic',
      condition: tex`Every $e^{z_i}$ is algebraic`,
      question: 'What does this case take from the counterexample?',
      explanation: tex`Only that $\theta,z_1,\ldots,z_s$ are rationally independent and every $e^{z_i}$ is algebraic. Then $d(e^{z_i})=0$, so the differentials in question are simply $d\theta,dz_1,\ldots,dz_s$, and algebraic independence of the $z_i$ and $\theta$ is enough to make them independent. Minimality is not used in this case. The list $\theta$ alone, $s=0$, also belongs here.`,
      evidence: [P32, MINIMAL]
    },
    {
      id: 't-branch',
      from: ['suppose'],
      to: 'branch',
      kind: 'splits',
      label: 'some transcendental',
      condition: tex`At least one $e^{z_i}$ is transcendental, numbered so that it is $y_1$`,
      question: 'What do the nearby branches inherit?',
      explanation: tex`The point $x=(\theta,z,y)$ is generic on $W$ and $y_1(x)$ is transcendental, as the companion's construction of branches requires. The branches can satisfy multiplicative relations that $x$ does not. Lemma 3.1, on the Galois action on paths, is stated for families for this reason: it gives a group $H$ for each branch. The lemma is drawn inside the algebraic case, but its proof does not use that case. The spanning argument drawn there is repeated for each branch group $H$, so the exclusion of the first case is not an input here.

Because $z-\log y$ and $\theta-t$ vanish at $x$, the equations of $H$ hold very nearly on the branch. The companion's gap estimate, that a polynomial value this small on the branch must be $0$, then makes them exact.`,
      evidence: [passage('Why families are needed, §3', 'L743-L745'), L31, TWO, PLANE, GAP, EXACT]
    },
    {
      id: 't-contain',
      from: ['branch'],
      to: 'contain',
      kind: 'applies',
      label: 'cited mean bound',
      question: 'Do the branches meet the hypotheses of the cited bound?',
      explanation: tex`The upper bound on orders of vanishing is Proposition 7.1 of the companion preprint. This paper restates its hypotheses and checks them for $Q_d$, the polynomials of degree at most $d$ on the group $H$ of the branch. The table follows that check.`,
      matchHeads: ['Supplied for the branch', 'Required by the cited bound'],
      matches: [
        {
          supplied: tex`The polynomials vanishing on $H$ have a rational basis of small height, are stable under Galois, and form a sub-mixed Hodge structure along $S$`,
          required: tex`A chain of two rational subspaces of small height with the same stability and Hodge properties`,
          note: tex`The weights and Hodge indices of $Q_d$ are at most $2d$, by strictness from Deligne's Hodge theory. This is where the factor $d$ in the bound comes from. The small height comes from Theorem 6.1 of the companion.`,
          evidence: [ORBIT, PLANE, HODGE, node('claim-mean-1', 'Proof of Proposition 6.1, the chain and its lattices'), MEAN_BOUND]
        },
        {
          supplied: tex`An algebraic filtration by order of vanishing, whose ranks are constant on $S$ and whose frames are bounded by $\exp(O(k^\gamma))$`,
          required: tex`A transverse filtration, changed by at most $o(e^{-Ck})$, with a frame of that size adapted to it and the chain`,
          note: tex`The companion's gap on $S$ is used again: a minor that is nearly zero is zero.`,
          evidence: [JET, node('claim-mean-3', 'Proof of Proposition 6.1, the jet filtration'), MEAN_BOUND]
        },
        {
          supplied: tex`Evaluation at the identity, whose Galois translates generate a module of index at most $k^{o(1)}$`,
          required: tex`One integral row that kills the first step, with translates of subpower index in the dual lattice`,
          note: tex`The index bound is itself quoted, from Theorem 6.1 of the companion.`,
          evidence: [ORBIT, L52, node('claim-mean-4', 'Proof of Proposition 6.1, transport of evaluation')]
        },
        {
          supplied: tex`Packets of conjugates of one algebraic point, with $(1+h+\log k)/\delta\le k^\alpha$ and $\alpha<1$`,
          required: tex`Packets for the original marking and $q=\dim Q_d$ translates, with the same inequality`,
          note: tex`Here $h$ is the height of the point and $\delta$ the least share of conjugates in a packet. The packets come from Lemma 4.2 of the companion.`,
          evidence: [RETURNS, node('claim-mean-4', 'Proof of Proposition 6.1, transport of evaluation'), MEAN_BOUND]
        }
      ],
      conclusion: tex`The paper concludes that the mean order is at most a constant times $d$, independently of the cutoff. The table matches hypotheses only. The proof of the cited bound is in the companion preprint and was not checked for this figure.`,
      evidence: [P61, MEAN_BOUND, reading('The last remark is ours')]
    },
    {
      id: 't-residue',
      from: ['suppose', 'contain'],
      to: 'residue',
      kind: 'excludes',
      label: 'against minimality',
      question: 'What turns the subgroup into a contradiction?',
      explanation: tex`Proposition 2.1 supplies a subgroup and a direction at $x$. The shortest counterexample supplies the prohibition. Neither is contradictory alone.`,
      matchHeads: ['Supplied', 'Required by the residue argument'],
      matches: [
        {
          supplied: tex`The germ of $H$ lies in the image of $\Phi$ at $x$, and $\Phi$ has constant rank there`,
          required: tex`The part of $W$ over $H$ is smooth at $x$ and maps onto $H$`,
          note: tex`This also puts the directions of $H$ inside $A_p$ for nearby $p$.`,
          evidence: [P21, PHI, node('claim-diff-1', 'Deduction of Theorem 1.5, the variety G')]
        },
        {
          supplied: tex`A tangent vector $v$ at $x$ that maps into the Lie algebra of $H$, with $dy_1(v)\ne0$`,
          required: tex`$y_1$ is not constant over $H$, so it has a zero or pole on a projective model`,
          evidence: [P21, node('claim-diff-3', 'Deduction of Theorem 1.5, the residue')]
        },
        {
          supplied: tex`$A_x$ contains no $(0,m)$ with $m\in\mathbb Q^s$ nonzero`,
          required: tex`A statement that the integral vector $(0,m)\in A_x$ violates`,
          note: tex`This is the only use of the shortest list.`,
          evidence: [NO_TRANSLATION, node('claim-diff-4', 'Deduction of Theorem 1.5, the contradiction')]
        }
      ],
      conclusion: tex`The residue argument produces $(0,m)\in A_x$ with $m$ integral and nonzero, against the last row.`,
      evidence: [P21, NO_TRANSLATION, CLOSING]
    },
    {
      id: 't-conclude',
      from: ['algebraic', 'residue'],
      to: 'conclude',
      kind: 'closes-cases',
      label: 'no counterexample',
      question: 'Why do these two cases cover everything?',
      explanation: tex`Any failure of Theorem 1.5 survives adjoining $\theta=2\pi i$, so it would give a shortest list $\theta,z_1,\ldots,z_s$. Either every $e^{z_i}$ is algebraic, which includes the list $\theta$ alone, or at least one is transcendental and can be numbered first. Proposition 3.2 excludes the first case. The residue argument excludes the second.

Both exclusions pass through results of the companion preprint: the fixed line test in the first, the branches, the orbit estimate and the mean order bound in the second.`,
      evidence: [CLOSING, MINIMAL, P32, P21]
    }
  ],

  traces: [
    {
      id: 'group',
      name: 'Group H',
      about: tex`The algebraic group $H$ of scalings $a$ and translations $b$ that describes how Galois moves paths. The second case needs it inside the local image of $\Phi$.`,
      stops: [
        { moveId: 'algebraic', note: tex`Lemma 3.1 defines it, for both cases, as the closure of the Galois image, cut out by $\lambda b=r_\lambda(a-1)$. In this case there are no equations, so $H$ is the whole group of pairs $(a,b)$.`, evidence: [L31, P32] },
        { moveId: 'branch', note: tex`Lemma 3.1 again, applied afresh and not to the group of the first case: one group for each branch $S$, with small equations, and $\Phi(S)\subset H$.`, evidence: [PLANE, EXACT] },
        { moveId: 'contain', note: tex`Placed inside the image of $W$ near late branches. Only its existence passes to $x$, and the group found there need not be a limit of the earlier ones.`, evidence: [FINISH, TRANSFER, L51] },
        { moveId: 'residue', note: tex`Used as a constraint. Its directions lie in the tangent directions of $\Phi$, so they can be subtracted.`, evidence: [node('claim-diff-4', 'Deduction of Theorem 1.5, the contradiction')] }
      ]
    }
  ]
}
