// The strategy of "Thompson's group F is nonamenable". Model-written and checked against the TeX, mainly the proof of
// Proposition 2.3 and the closing proof of Theorem 1.1 (sections/finite-proof.tex, L202–324) and the appendix. Statement
// text is never repeated here: it comes from the digest through `nodeId`. Prose is editorial; every entry points at what
// it rests on. Bump `version` when ids change.
import type { Evidence, Strategy } from '../strategy'

const tex = String.raw
const node = (nodeId: string, locator: string): Evidence => ({ basis: 'paper', nodeId, locator })
const passage = (locator: string, sourceRef: string): Evidence => ({ basis: 'paper', locator, sourceRef: `sections/${sourceRef}` })
const reading = (locator: string): Evidence => ({ basis: 'interpretation', locator })

const T11 = node('thm-main', 'Theorem 1.1')
const L12 = node('lem-displacement', 'Lemma 1.2')
const L21 = node('dyad-eventual', 'Lemma 2.1')
const L22 = node('dyad-transport', 'Lemma 2.2')
const P23 = node('avg-boundary', 'Proposition 2.3')
const A1 = node('aux-map', 'Proposition A.1')
const A2 = node('aux-tube', 'Lemma A.2')
const A3 = node('aux-rotation', 'Lemma A.3')
const FOLNER = passage('The Følner criterion, equation (1.1), §1', 'introduction.tex#L16-L29')
const BS = passage('Attribution of Lemma 1.2 to Benyamini and Sternfeld, §1', 'introduction.tex#L92-L96')
const CONSTANTS = passage('Choice of L, δ and D, equations (2.3)–(2.4)', 'finite-proof.tex#L108-L122')
const RECURSION = passage('The recursive coloring, equation (2.5)', 'finite-proof.tex#L124-L138')
const COLORS = passage('Colors as functions on F, equation (2.6)', 'finite-proof.tex#L149-L173')
const COVARIANCE = passage('Covariance, equation (2.2)', 'finite-proof.tex#L96-L104')
const CHOICE_S = passage('Choice of S, §2.3', 'finite-proof.tex#L177-L182')
const TRANSLATION = passage('Finite-average comparison, equation (2.7)', 'finite-proof.tex#L184-L192')
const LEVEL = passage('Choice of the level n, proof of Proposition 2.3', 'finite-proof.tex#L203-L218')
const IDENTITY = node('claim-avg-boundary-2', 'Proof of Proposition 2.3, equation (2.11)')
const POINTWISE = node('claim-avg-boundary-3', 'Proof of Proposition 2.3, equation (2.12)')
const CORRELATION = node('claim-avg-boundary-1', 'Proof of Proposition 2.3, equation (2.10)')
const TERMS = node('claim-avg-boundary-4', 'Proof of Proposition 2.3, equations (2.13)–(2.15)')
const VARIANCE = node('claim-avg-boundary-5', 'Proof of Proposition 2.3, equation (2.16)')
const AVERAGED = node('claim-avg-boundary-6', 'Proof of Proposition 2.3, final averaging')
const CLOSING = passage('Closing proof of Theorem 1.1, end of §2', 'finite-proof.tex#L320-L324')

export const thompsonsGroupF: Strategy = {
  manuscriptId: 'Thompsons-group-F-is-nonamenable-September-23-2026',
  version: '1',
  question: tex`How does the paper argue that every finite subset of Thompson's group $F$ is moved substantially by one of finitely many fixed elements?`,
  target: tex`Thompson's group $F$, the increasing piecewise linear homeomorphisms of $[0,1]$ with finitely many pieces, dyadic breakpoints and slopes that are powers of $2$, is not amenable.`,
  targetRef: 'Theorem 1.1',
  form: 'A direct boundary bound, then the Følner criterion',
  summary: tex`The paper argues that a finite set barely moved by certain elements of $F$ would produce, on average, a point almost fixed by a map that has no almost fixed points. This gives a lower bound on how far every finite set is moved.`,
  reading: tex`The argument is direct: a sequence of choices, then estimates. Where several inputs meet at an arrow, all of them are needed. The map, the colors and the finite set of group elements are fixed first; an arbitrary finite set $A\subset F$ enters only at the fourth step. Amenability is mentioned only at the last arrow.`,

  moves: [
    {
      id: 'map',
      kind: 'construction',
      title: 'Move every point.',
      ref: 'Lemma 1.2',
      statementNodeId: 'lem-displacement',
      obstacle: tex`Something has to conflict with nearly invariant averages on $F$. The familiar obstruction, a nonabelian free subgroup, is absent from $F$ by a theorem of Brin and Squier.`,
      idea: tex`Use a Lipschitz map $f$ of the closed unit ball $B$ of a Hilbert space that has no approximate fixed point. Benyamini and Sternfeld proved that such maps exist in every infinite-dimensional normed space. The appendix also builds one directly on $L^2([0,1];\mathbb R^2)$. In finite dimension Brouwer's theorem would forbid it.`,
      outcome: tex`A map $f:B\to B$, a Lipschitz constant $L$ and a number $\delta>0$ with $\|f(x)-x\|\ge\delta$ for every $x\in B$. The appendix's map has $\delta=1/2$.`,
      remaining: tex`So far this has nothing to do with $F$. The group must be made to produce a nearly fixed point.`,
      evidence: [L12, BS, A1, passage('Context and prior work, §1', 'introduction.tex#L41-L47'), reading('The remark on finite dimension and Brouwer’s theorem is ours')],
      detail: {
        moves: [
          {
            id: 'map-curve',
            kind: 'construction',
            title: 'Put a tube around a curve',
            ref: 'Lemma A.2',
            statementNodeId: 'aux-tube',
            obstacle: tex`The curve has an endless tail inside a small ball. If the tail came back near itself, a tube of fixed radius around it would not have unique nearest points.`,
            idea: tex`Take $\gamma(t)=a(t)v(t)$, where $v(t)$ is the unit vector $w\mapsto(\cos\theta(t)w,\sin\theta(t)w)$ in $L^2([0,1];\mathbb R^2)$. The coefficient $a(t)$ levels off at $5/16$ while the angle $\theta(t)$ keeps growing. The inner product of $v(s)$ and $v(t)$ is $\frac{\sin q}{q}$ with $q=\theta(t)-\theta(s)$, so it stays away from $1$ when $q$ stays away from $0$.`,
            outcome: tex`A radius $\rho<1/32$ such that each point $x$ at distance less than $\rho$ from the curve has a unique nearest point $\gamma(t(x))$. The parameter $t(x)$ is Lipschitz at small distances, and the residual $x-\gamma(t(x))$ is perpendicular to the unit tangent $u$.`,
            evidence: [A2, node('claim-aux-tube-3', 'Proof of Lemma A.2, equation (A.2)'), node('claim-aux-tube-6', 'Proof of Lemma A.2, uniqueness and equation (A.1)')]
          },
          {
            id: 'map-rotate',
            kind: 'construction',
            title: 'Turn the tangent onto v',
            ref: 'Lemma A.3',
            statementNodeId: 'aux-rotation',
            obstacle: tex`The coming change is made along the position direction $v(t)$. The residual is perpendicular to the unit tangent $u(t)$, which can be a different direction, so it could cancel the change.`,
            idea: tex`Rotate in the plane of $u(t)$ and $v(t)$ and leave the orthogonal complement alone. An explicit formula works because $\langle u(t),v(t)\rangle\ge0$ keeps its denominator at least $1$.`,
            outcome: tex`Orthogonal operators $R_t$, Lipschitz in $t$, with $R_tu(t)=v(t)$ and $R_t$ the identity for $t\le1$. They carry the residual to a vector perpendicular to $v(t)$.`,
            evidence: [A3, passage('Purpose of the rotation, before Lemma A.3', 'auxiliary.tex#L161-L163')]
          },
          {
            id: 'map-modify',
            kind: 'construction',
            title: 'Push the identity off zero',
            ref: 'Eq. (A.5)',
            statementNodeId: 'claim-aux-map-1',
            obstacle: tex`The identity map vanishes at $0$, a point of the curve. It has to be changed there, stay Lipschitz, and remain the identity when $\|x\|\ge1/2$.`,
            idea: tex`Near the curve $\gamma(t)=a(t)v(t)$, replace the coefficient $a(t)$ along the unit vector $v(t)$ by $\min\{a(t),-1/8\}$, and rotate the residual. Moving away from the curve, fade out the change of coefficient first and the rotation second. Outside the tube, change nothing.`,
            outcome: tex`A Lipschitz map $G:B\to H$ into the Hilbert space $H$, with $\|G(x)\|\ge\rho/4$ everywhere, $\rho$ being the tube radius, and $G(x)=x$ whenever $\|x\|\ge1/2$.`,
            evidence: [node('claim-aux-map-1', 'Proof of Proposition A.1, equation (A.5)'), node('claim-aux-map-2', 'Proof of Proposition A.1, the Lipschitz bound'), node('claim-aux-map-3', 'Proof of Proposition A.1, equation (A.6)'), node('claim-aux-map-4', 'Proof of Proposition A.1, identity for large norm')]
          },
          {
            id: 'map-normalize',
            kind: 'claim',
            title: 'Normalize and reverse',
            ref: 'Prop. A.1',
            statementNodeId: 'aux-map',
            obstacle: tex`The modified map $G$ avoids $0$ but fixes every point with $\|x\|\ge1/2$. It must become a map of the ball that moves everything.`,
            idea: tex`Set $f(x)=-G(x)/\|G(x)\|$, which always has norm $1$. A point with $\|x\|<1/2$ is far from the unit sphere. A point with $\|x\|\ge1/2$ is sent to $-x/\|x\|$, on the opposite side.`,
            outcome: tex`$\|f(x)-x\|>1/2$ in the first case and at least $3/2$ in the second. The map $f$ is Lipschitz because $\|G\|$ is bounded below.`,
            evidence: [A1, node('claim-aux-map-5', 'Proof of Proposition A.1, last paragraph')]
          }
        ],
        transitions: [
          {
            id: 'map-t1',
            from: ['map-curve'],
            to: 'map-rotate',
            kind: 'constructs',
            label: 'two directions',
            question: 'What does the curve supply for the rotation?',
            explanation: tex`At each parameter $t$ the curve has a position direction $v(t)$ and a unit tangent $u(t)$. Lemma A.2 says both agree for $t\le1$, that $u$ is Lipschitz, and that $\langle u(t),v(t)\rangle\ge0$. The last fact excludes $u=-v$, where the rotation formula would break down.`,
            evidence: [A2, passage('Proof of Lemma A.3', 'auxiliary.tex#L171-L185')]
          },
          {
            id: 'map-t2',
            from: ['map-curve', 'map-rotate'],
            to: 'map-modify',
            kind: 'constructs',
            label: 'perpendicular parts',
            question: tex`Why can the modified map not vanish?`,
            explanation: tex`Write $r$ for the distance from $x$ to the curve and $\rho$ for the tube radius. For $r\le\rho/2$ the rotated residual is perpendicular to $v(t)$ and has length $r$, so it cannot cancel the new coefficient. Very near the curve the coefficient is at most $-1/8$; a little farther out the residual alone has length at least $\rho/4$. In the outer half of the tube the paper checks $t>1$ and $t\le1$ separately. Outside the tube $G(x)=x$, and $\|x\|\ge\rho$ because $0$ is on the curve.

The tube makes all of this well defined: the nearest point is unique, and its parameter varies in a Lipschitz way.`,
            evidence: [node('claim-aux-map-3', 'Proof of Proposition A.1, equation (A.6)'), passage('Lipschitz estimates, proof of Proposition A.1', 'auxiliary.tex#L222-L247')]
          },
          {
            id: 'map-t3',
            from: ['map-modify'],
            to: 'map-normalize',
            kind: 'applies',
            label: 'safe to normalize',
            question: 'Which properties of G are used?',
            explanation: tex`Each of the three. The lower bound $\|G\|\ge\rho/4$, with $\rho$ the tube radius, makes division by the norm Lipschitz, with constant at most $8/\rho$. The Lipschitz bound on $G$ then passes to $f$. That $G$ is the identity for $\|x\|\ge1/2$ is what sends those points to the opposite side of the ball.`,
            evidence: [passage('End of the proof of Proposition A.1', 'auxiliary.tex#L274-L284')]
          }
        ]
      }
    },
    {
      id: 'color',
      kind: 'construction',
      title: 'Color by recursion.',
      ref: '§2.2',
      context: tex`A basic partition cuts $[0,1]$ into finitely many cells $[k2^{-r},(k+1)2^{-r}]$. If an interval $I$ of this form is a union of cells, restricting the partition to $I$ and stretching $I$ to $[0,1]$ gives another basic partition. The color $p(T)$ of a partition $T$ is a vector in the unit ball $B$ on which $f$ acts.`,
      obstacle: tex`The map $f$ acts on the unit ball $B$ of a Hilbert space, while $F$ acts on $[0,1]$. A link is needed in which $f$ appears in an exact identity.`,
      idea: tex`Fix $D>4L^2/\delta^2$ separated intervals $I_1<\dots<I_D$ inside $(0,1)$, the parents, where $L$ and $\delta$ are the constants of $f$. The color of a partition is $f$ applied to the mean of the colors of its $D$ restrictions, or $0$ if some parent is not a union of cells. Restrictions have fewer cells, so the recursion ends.`,
      outcome: tex`For $g\in F$, color the image under $g$ of a fine uniform partition, restricted to each parent and to each child (a copy of a parent placed inside a parent). Each parent color is $X_i=f(z_i)$, with $z_i$ the mean of the $D$ colors of its children.`,
      remaining: tex`A relation between the different means. The identity alone does not say that $z_i$ is close to the mean of the parent colors.`,
      evidence: [CONSTANTS, RECURSION, COLORS, IDENTITY]
    },
    {
      id: 'transport',
      kind: 'construction',
      title: 'Fix finitely many transports.',
      ref: 'Lemma 2.2',
      statementNodeId: 'dyad-transport',
      obstacle: tex`The final bound needs one finite set of group elements that works against every finite $A\subset F$. It must be chosen before $A$ is known.`,
      idea: tex`An element of $F$ can carry any ordered pair of separated basic intervals inside $(0,1)$ affinely onto any other such pair: cut each gap and its counterpart into equally many cells and match them in order. Do this once for every separated pair among the parents and children, always landing on the reference pair $(I_1,I_2)$.`,
      outcome: tex`A finite set $S\subset F$, one element $h_{I,J}$ for each separated pair $I<J$. It depends only on the chosen intervals.`,
      remaining: 'These elements move intervals. Their effect on averages of colors is still to be worked out.',
      evidence: [L22, CHOICE_S]
    },
    {
      id: 'correlate',
      kind: 'claim',
      title: 'Separated pairs look alike.',
      ref: 'Eq. (2.10)',
      statementNodeId: 'claim-avg-boundary-1',
      context: tex`From here on, $A\subset F$ is an arbitrary nonempty finite set, and $\eta$ is the largest value of $|hA\mathbin{\triangle}A|/|A|$ over $h\in S$, the finite set of transports.`,
      obstacle: tex`The colors at different intervals have no evident relation, and nothing is known about $A$.`,
      idea: tex`Compare inner products of colors, averaged over $g\in A$. The transport $h_{I,J}$ turns the inner product at the pair $(I,J)$ into the one at the reference pair $(I_1,I_2)$, evaluated at $h_{I,J}g$. Replacing $h_{I,J}g$ by $g$ in the average costs at most $\eta$.`,
      outcome: tex`One number $\alpha$, the average for $(I_1,I_2)$, such that every separated pair among the parents and children has average inner product within $\eta$ of $\alpha$.`,
      remaining: tex`Nested pairs, a child and its own parent, are not covered.`,
      evidence: [CORRELATION, COVARIANCE, TRANSLATION],
      detail: {
        moves: [
          {
            id: 'cor-level',
            kind: 'construction',
            title: 'Choose one fine level',
            ref: 'Lemma 2.1',
            statementNodeId: 'dyad-eventual',
            obstacle: tex`The color at $g$ is read from $gT^{(n)}$, the image under $g$ of the partition into $2^n$ equal cells. For small $n$ the image may not be a basic partition, or may cut across a parent or child.`,
            idea: tex`For each $g\in F$ the image is basic for all large $n$ and its cells shrink to zero length. The set $A\cup SA$ is finite, where $SA$ collects the products $hg$ with $h\in S$ and $g\in A$, so one level serves all its members.`,
            outcome: tex`A level $n$ at which every $g\in A\cup SA$ gives a basic partition with each parent and child a union of cells. It may depend on $A$.`,
            evidence: [L21, LEVEL]
          },
          {
            id: 'cor-covariance',
            kind: 'claim',
            title: 'Transport keeps the colors',
            ref: 'Eq. (2.2)',
            context: tex`If $h$ carries $I$ affinely onto $I'$, then the image partitions of $g$ on $I$ and of $hg$ on $I'$ are equal after both intervals are stretched to $[0,1]$. Here $hg=h\circ g$.`,
            obstacle: tex`A transport $h_{I,J}$ controls only the pair $(I,J)$. It may distort every other interval in the family.`,
            idea: tex`Color depends only on the stretched restriction, and that restriction is carried over exactly. The other intervals only need to be unions of cells at both $g$ and $h_{I,J}g$, which the choice of level guarantees.`,
            outcome: tex`$X_I(g)=X_{I_1}(h_{I,J}g)$ and $X_J(g)=X_{I_2}(h_{I,J}g)$ for every $g\in A$, where $X_I(g)$ is the color at $I$. These are equalities, with no error.`,
            evidence: [COVARIANCE, passage('Comparing correlations, proof of Proposition 2.3', 'finite-proof.tex#L219-L239')]
          },
          {
            id: 'cor-cancel',
            kind: 'claim',
            title: 'Shift the average back',
            ref: 'Eq. (2.7)',
            context: tex`For any function $\varphi:F\to[-1,1]$, the averages over $g\in A$ of $\varphi(hg)$ and of $\varphi(g)$ differ by at most $|hA\mathbin{\triangle}A|/|A|$.`,
            obstacle: tex`After transport the reference inner product is evaluated on $hA$, not on $A$.`,
            idea: tex`The two sums share every term over $hA\cap A$, and these cancel. What is left runs over the symmetric difference, with terms of size at most $1$.`,
            outcome: tex`Every separated pair has average inner product within $\eta$ of the reference value $\alpha$, where $\eta$ is the largest relative boundary $|hA\mathbin{\triangle}A|/|A|$ over $h\in S$.`,
            evidence: [TRANSLATION, CORRELATION]
          }
        ],
        transitions: [
          {
            id: 'cor-t1',
            from: ['cor-level'],
            to: 'cor-covariance',
            kind: 'applies',
            label: 'both ends are fine',
            question: tex`Why is the level chosen for $SA$ as well as $A$?`,
            explanation: tex`The covariance identity compares the partition of $g$ with that of $h_{I,J}g$. Both must be basic and have the relevant intervals as unions of cells. If the level were fine enough only for $A$, the color at $h_{I,J}g$ could have been set to zero by definition, and the equality could fail.`,
            evidence: [LEVEL, COLORS, reading('The remark on what could fail is ours')]
          },
          {
            id: 'cor-t2',
            from: ['cor-covariance'],
            to: 'cor-cancel',
            kind: 'transforms',
            label: 'one function, shifted',
            question: 'How do many pairs become one function?',
            explanation: tex`Taking the inner product of the two color equalities shows that the function for the pair $(I,J)$ at $g$ equals the function for $(I_1,I_2)$ at $h_{I,J}g$. So each average is a shifted average of a single function with values in $[-1,1]$. That function depends on the level, hence on $A$, but the comparison (2.7) holds for every such function.`,
            evidence: [passage('Comparing correlations, proof of Proposition 2.3', 'finite-proof.tex#L219-L239'), TRANSLATION]
          }
        ]
      }
    },
    {
      id: 'variance',
      kind: 'claim',
      title: 'Compare the means.',
      ref: 'Eq. (2.16)',
      statementNodeId: 'claim-avg-boundary-5',
      obstacle: tex`Let $m$ be the mean of the $D$ parent colors and $z_i$ the mean of the colors of the $D$ children of parent $i$. The common average inner product $\alpha$ of separated pairs is unknown, and a child is not separated from its own parent.`,
      idea: tex`Expand $\|z_i-m\|^2$ into inner products and average over the finite set $A$. The coefficients of $\alpha$ cancel. The exceptions, a color with itself or a child with its own parent, are a fraction $1/D$ of each sum, and they are at most $1$ in size because every color has norm at most $1$.`,
      outcome: tex`The average over $A$ of $\|z_i-m\|^2$ is at most $\frac4D+4\left(1-\frac1D\right)\eta$ for each $i$, where $\eta$ is the largest relative boundary $|hA\mathbin{\triangle}A|/|A|$ over the transports $h\in S$.`,
      remaining: tex`The displacement of $f$, that $\|f(x)-x\|\ge\delta$ on the ball, has not been used yet.`,
      evidence: [VARIANCE, TERMS, passage('Figure 1, the mixed pairs', 'finite-proof.tex#L282-L297')]
    },
    {
      id: 'bound',
      kind: 'claim',
      title: 'Bound every boundary from below.',
      ref: 'Prop. 2.3',
      statementNodeId: 'avg-boundary',
      obstacle: tex`The estimate on the means holds only on average over the finite set $A$, while the map $f$ moves each single point by at least $\delta$.`,
      idea: tex`Let $m$ be the mean of the parent colors $X_i=f(z_i)$, with $z_i$ the mean over the children of parent $i$. If every $z_i$ is near $m$, then $m$, the mean of the $f(z_i)$, is near $f(m)$. At each $g$ this gives $\delta^2\le\frac{L^2}{D}\sum_i\|z_i-m\|^2$, with $L$ the Lipschitz constant of $f$. Now average over $A$.`,
      outcome: tex`$\delta^2\le L^2\left(\frac4D+4\left(1-\frac1D\right)\eta\right)$, where $\eta=\max_{h\in S}|hA\mathbin{\triangle}A|/|A|$. Rearranged, $\eta\ge\dfrac{\delta^2/L^2-4/D}{4(1-1/D)}>0$ for every nonempty finite $A\subset F$.`,
      remaining: 'Translate this into a statement about amenability.',
      evidence: [P23, POINTWISE, AVERAGED]
    },
    {
      id: 'conclude',
      kind: 'conclusion',
      title: 'Conclude that F is not amenable.',
      statementNodeId: 'thm-main',
      obstacle: tex`Amenability is defined by an invariant mean on bounded functions, while the bound concerns finite sets.`,
      idea: tex`Quote one direction of Følner's criterion: in an amenable group, for every finite set $S$ and every $\varepsilon>0$, some nonempty finite $A$ has $|hA\mathbin{\triangle}A|<\varepsilon|A|$ for all $h\in S$. The boundary bound rules this out for one fixed $S$ and one fixed $\varepsilon$.`,
      outcome: tex`The paper concludes that $F$ is not amenable, which is the 1979 conjecture of Geoghegan recorded by Cannon, Floyd and Parry.`,
      remaining: 'The paper’s proof of the theorem ends here. Its corollaries on representations and percolation in §3 also use two companion theorems, which this proof does not use.',
      evidence: [T11, CLOSING, FOLNER, passage('Geoghegan’s conjecture, §1', 'introduction.tex#L31-L35'), passage('Opening of §3', 'consequences.tex#L3-L8')]
    }
  ],

  transitions: [
    {
      id: 't-recursion',
      from: ['map'],
      to: 'color',
      kind: 'constructs',
      label: tex`$f$ drives the recursion`,
      question: tex`What does the coloring need from $f$?`,
      explanation: tex`For the definition, only that $f$ sends the ball $B$ to itself. A mean of colors in $B$ stays in $B$, because $B$ is convex, so $f$ can be applied again at every stage. The Lipschitz constant $L$ and the displacement $\delta$ matter for the number of intervals: $D$ is chosen after $L$ and $\delta$, large enough that $4/D<\delta^2/L^2$.`,
      evidence: [CONSTANTS, RECURSION]
    },
    {
      id: 't-pairs',
      from: ['color'],
      to: 'transport',
      kind: 'reduces',
      label: 'names the pairs',
      question: 'Which pairs have to be compared?',
      explanation: tex`The coloring identity involves $D$ parents and $D^2$ children, a finite family of basic intervals whose endpoints lie strictly between $0$ and $1$. Lemma 2.2 needs exactly such intervals, and a positive gap between the two. Finitely many pairs means finitely many group elements.

The underlying picture of $F$ through dyadic partitions is standard, and the paper cites Cannon, Floyd and Parry for it.`,
      evidence: [L22, COLORS, CHOICE_S, passage('Opening of §2.1', 'finite-proof.tex#L10-L12')]
    },
    {
      id: 't-correlate',
      from: ['color', 'transport'],
      to: 'correlate',
      kind: 'applies',
      label: 'carry the pairs',
      question: 'Why do the transports act so cleanly on colors?',
      explanation: tex`A color is computed from a partition after its interval has been stretched to $[0,1]$. An affine transport changes the interval and leaves the stretched picture the same, so the color comes along unchanged. The transports supply this for every separated pair, and the colors have norm at most $1$, so their inner products lie in $[-1,1]$. Both facts are needed to compare averages over $A$.`,
      evidence: [COVARIANCE, COLORS, TRANSLATION]
    },
    {
      id: 't-variance',
      from: ['color', 'correlate'],
      to: 'variance',
      kind: 'bounds',
      label: 'expand squares',
      question: 'Why is it enough to compare pairs?',
      explanation: tex`A squared distance between means is a sum of inner products of two colors at a time. Write $\alpha$ for the common value and $\eta$ for the allowed error. Two different parents are separated, two children of one parent are separated, and a child is separated from every parent but its own. So $\|m\|^2$ and $\|z_i\|^2$ average at most $(1-\frac1D)(\alpha+\eta)+\frac1D$, while $\langle z_i,m\rangle$ averages at least $(1-\frac1D)(\alpha-\eta)-\frac1D$. Here $m$ is the mean of the parent colors and $z_i$ the mean over the children of parent $i$.

The $\frac1D$ terms come from the coloring itself: a color paired with itself, or a child with its own parent, is bounded only because every color has norm at most $1$. No assumption on the sign of $\alpha$ is needed.`,
      evidence: [CORRELATION, COLORS, TERMS, VARIANCE]
    },
    {
      id: 't-bound',
      from: ['map', 'color', 'variance'],
      to: 'bound',
      kind: 'applies',
      label: 'identity meets estimate',
      question: tex`How do these estimates bound the distance from $m$ to $f(m)$?`,
      explanation: tex`Let $m(g)$ be the mean of the parent colors at $g$ and $z_i(g)$ the mean over the children of parent $i$. By the recursion, $m(g)-f(m(g))$ is the mean of the differences $f(z_i(g))-f(m(g))$. Convexity of the squared norm bounds the square of that mean by the mean of the squares, and each difference is at most $L$ times the distance from $z_i(g)$ to $m(g)$. The recursion supplies the exact identity, the variance step bounds those squared distances on average, and the map supplies both $L$ and the lower bound $\delta$ on $\|m(g)-f(m(g))\|$.`,
      matchHeads: ['Supplied so far', 'Needed for the bound'],
      matches: [
        {
          supplied: tex`$m(g)$ is a mean of vectors in the ball $B$, so $m(g)\in B$`,
          required: tex`A point where $\|f(x)-x\|\ge\delta$ applies`,
          note: tex`The displacement bound holds on all of $B$, so it can be used at each $g\in A$ separately.`,
          evidence: [L12, POINTWISE]
        },
        {
          supplied: tex`$X_{I_i}(g)=f(z_i(g))$ for each $g\in A$ and each parent $I_i$, by (2.11)`,
          required: tex`$m(g)=\frac1D\sum_if(z_i(g))$ exactly`,
          note: tex`Needs the partition of $g$ to have every parent and child as a union of cells, which the choice of level gives.`,
          evidence: [IDENTITY]
        },
        {
          supplied: tex`$\|f(x)-f(y)\|\le L\|x-y\|$ on $B$`,
          required: tex`$\|f(z_i(g))-f(m(g))\|^2\le L^2\|z_i(g)-m(g)\|^2$`,
          evidence: [CONSTANTS, POINTWISE]
        },
        {
          supplied: tex`For each $i$, the average over $A$ of $\|z_i-m\|^2$ is at most $\frac4D+4(1-\frac1D)\eta$`,
          required: tex`The same bound for the mean over $i=1,\dots,D$`,
          note: 'The estimate is the same for every parent, so averaging over parents loses nothing.',
          evidence: [VARIANCE, AVERAGED]
        },
        {
          supplied: tex`$D>4L^2/\delta^2$, fixed before $A$`,
          required: tex`$\delta^2/L^2-4/D>0$, independent of $A$`,
          evidence: [CONSTANTS, P23]
        }
      ],
      conclusion: tex`Together these give $\delta^2\le L^2\left(\frac4D+4(1-\frac1D)\eta\right)$. The part with $4/D$ is too small to account for $\delta^2$, so $\eta$, the largest relative boundary, has to supply the rest.`,
      evidence: [L12, POINTWISE, AVERAGED]
    },
    {
      id: 't-folner',
      from: ['transport', 'bound'],
      to: 'conclude',
      kind: 'excludes',
      label: 'against Følner’s criterion',
      question: 'Why does one boundary bound settle amenability?',
      explanation: tex`Følner's criterion asks an amenable group for finite sets that are nearly unmoved by any prescribed finite set of elements. The transport step supplies one finite set $S$, and the bound says that no such sets exist for it below a fixed threshold. The order of choices matters: $S$ and the threshold come first, and $A$ is arbitrary afterwards. Only the partition level depends on $A$, and it does not appear in the bound.

The paper cites Følner for the criterion and Moore for the version with left translations used here.`,
      matchHeads: ['Supplied so far', 'Needed to violate (1.1)'],
      matches: [
        {
          supplied: tex`A finite set $S\subset F$ of transports, chosen before $A$`,
          required: tex`One finite $S\subset F$`,
          evidence: [CHOICE_S, FOLNER]
        },
        {
          supplied: tex`The positive number $\dfrac{\delta^2/L^2-4/D}{4(1-1/D)}$, which does not depend on $A$`,
          required: tex`One $\varepsilon>0$`,
          note: tex`Take $\varepsilon$ equal to this number.`,
          evidence: [P23, FOLNER]
        },
        {
          supplied: tex`For every nonempty finite $A\subset F$, some $h\in S$ has $|hA\mathbin{\triangle}A|/|A|$ at least that number`,
          required: tex`No nonempty finite $A$ has $|hA\mathbin{\triangle}A|/|A|<\varepsilon$ for all $h\in S$`,
          note: 'Both sides use left translation, so no change of convention is needed.',
          evidence: [P23, FOLNER]
        }
      ],
      evidence: [CLOSING, CHOICE_S, FOLNER, P23]
    }
  ],

  traces: [
    {
      id: 'eta',
      name: 'Relative boundary η',
      about: tex`How $\eta=\max_{h\in S}|hA\mathbin{\triangle}A|/|A|$ enters as an error and ends as the quantity bounded below.`,
      stops: [
        { moveId: 'correlate', note: tex`Defined for the given set $A$. It is the error when averages of inner products are compared.`, evidence: [passage('Definition of η, equation (2.9)', 'finite-proof.tex#L203-L206'), CORRELATION] },
        { moveId: 'variance', note: tex`Collected from the three sums as $4(1-\frac1D)\eta$, beside the term $\frac4D$ from the exceptional pairs.`, evidence: [VARIANCE] },
        { moveId: 'bound', note: tex`Solved for: since $4L^2/D<\delta^2$, $\eta$ is at least a fixed positive number.`, evidence: [AVERAGED, P23] },
        { moveId: 'conclude', note: tex`Følner's criterion would make $\eta$ smaller than any given $\varepsilon>0$ for a suitable $A$.`, evidence: [FOLNER, CLOSING] }
      ]
    }
  ]
}
