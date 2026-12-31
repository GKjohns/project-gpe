// The strategy of "An explicit noncoordinate polynomial with affine three-space zero fibre". Model-written and checked
// against the TeX (paper.tex: Lemma 2.1 at L164–246, the proof of Theorem 1.1 at L254–330). Statement text is never
// repeated here: it comes from the digest through `nodeId`. Prose is editorial; every entry points at what it rests on.
// Bump `version` when ids change.
import type { Evidence, Strategy } from '../strategy'

const tex = String.raw
const node = (nodeId: string, locator: string): Evidence => ({ basis: 'paper', nodeId, locator })
const passage = (locator: string, sourceRef: string, page?: number): Evidence => ({ basis: 'paper', locator, sourceRef, ...(page ? { page } : {}) })
const reading = (locator: string): Evidence => ({ basis: 'interpretation', locator })

const T11 = node('thm-main', 'Theorem 1.1')
const L21 = node('lem-lift', 'Lemma 2.1')
const DEF_XYZ = passage('Equation (1.1), §1', 'paper.tex#L84-L95')
const DEF_F = passage('Equation (1.2), §1', 'paper.tex#L96-L101')
const IDENTITIES = node('claim-thm-main-1', 'Proof of Theorem 1.1, equations (3.1)–(3.3)')
const PLANE = node('claim-thm-main-2', 'Proof of Theorem 1.1, equations (3.4)–(3.6)')
const FIBRE = node('claim-thm-main-3', 'Proof of Theorem 1.1, equation (3.7)')
const CRITICAL = node('claim-thm-main-4', 'Proof of Theorem 1.1, equation (3.8)')
const JACOBIAN = node('claim-thm-main-5', 'Proof of Theorem 1.1, last paragraph')
const UNIT = passage('Unit ideal in B, proof of Theorem 1.1', 'paper.tex#L288-L290', 5)
const ELIMINATE = passage('Elimination of x, y, s, proof of Theorem 1.1', 'paper.tex#L292-L304', 5)
const COORDINATE = passage('Definition of a coordinate, §1', 'paper.tex#L34-L45')

export const noncoordinate: Strategy = {
  manuscriptId: 'An-explicit-noncoordinate-polynomial-with-affine-three-space-zero-fibre-September-24-2026',
  version: '1',
  question: 'Can a hypersurface be a copy of affine space and still not be straightened by any polynomial change of the surrounding coordinates?',
  target: tex`An explicit polynomial $F$ in $R=\mathbb C[h,u,v,w]$ has $R/(F)$ isomorphic to a polynomial ring in three variables, and its gradient vanishes at $(2,0,-1/2,1/2)$. So $F$ is not a coordinate of $R$.`,
  targetRef: 'Theorem 1.1',
  form: 'Explicit counterexample, argued on two sides',
  summary: tex`The paper writes down one polynomial. It argues that the zero fibre is affine three-space, and that a critical point on a different fibre rules out a coordinate.`,
  reading: 'The figure forks after the construction. The left branch is about one fibre taken by itself and returns to the construction at its end, the right branch is about the polynomial on the whole space. The theorem needs both at once.',

  moves: [
    {
      id: 'cusp',
      kind: 'construction',
      title: 'Build F by perturbing a cusp.',
      ref: '(1.1)–(1.2)',
      statementNodeId: 'claim-thm-main-1',
      obstacle: tex`A coordinate is the first component of a polynomial automorphism. The example needs a zero fibre that looks exactly like that of a coordinate, together with something visible elsewhere that no coordinate has.`,
      idea: tex`The pair $(u^3,-u^2)$ satisfies $x^2+y^3=0$. Perturb it to $x=u^3+hv$, $y=-u^2+hw$. Now $x^2+y^3$ is divisible by $h$; call the quotient $s$. Set $p=-2s^2x+3sy^2-3s^3y$ and $F=h-p-1$.`,
      outcome: tex`Two polynomial identities: $x^2+y^3=hs$, and $(x+s^3)^2+(y-s^2)^3=x^2+y^3-sp$. Both branches use them.`,
      remaining: 'Both halves of the claim: what the zero fibre is, and why F is not a coordinate.',
      evidence: [DEF_XYZ, DEF_F, IDENTITIES]
    },
    {
      id: 'plane',
      kind: 'construction',
      title: 'Find a plane under the fibre.',
      ref: '(3.5)',
      statementNodeId: 'claim-thm-main-2',
      obstacle: tex`The equation $F=0$, written out in $h,u,v,w$, does not display three free parameters.`,
      idea: tex`Forget $u,v,w$ for a moment. Let $h,x,y,s$ be independent and impose only $h=1+p(x,y,s)$ and $x^2+y^3=hs$. Call this ring $B$. Eliminate $h$ and put $X=x+s^3$, $Y=y-s^2$. The two relations collapse to $s=X^2+Y^3$.`,
      outcome: tex`$B\cong\mathbb C[X,Y]$, a polynomial ring in two variables. Also, $h$ and $y$ generate the unit ideal of $B$.`,
      remaining: tex`The fibre has dimension three, so one more parameter is needed, and $u,v,w$ have to come back.`,
      evidence: [PLANE, UNIT]
    },
    {
      id: 'lift',
      kind: 'claim',
      title: 'Gain one free variable.',
      ref: 'Lemma 2.1',
      statementNodeId: 'lem-lift',
      obstacle: tex`Putting $U,V,W$ back over $B$ means three new unknowns and three nonlinear relations. The obvious way to solve them divides by $h$ or by $y$, and neither has to be invertible.`,
      idea: tex`Use the unit ideal instead of division. From $\alpha h+\beta y=1$ one gets explicit formulas that solve the relations by polynomials in one parameter $T$.`,
      outcome: tex`The algebra $C=B[U,V,W]/(U^3+hV-x,\ -U^2+hW-y,\ S(h,U,V,W)-s)$ is isomorphic to $B[T]$. Here $S$ is the formula that defines $s$.`,
      remaining: tex`$C$ still has to be recognized as the coordinate ring of $F=0$.`,
      evidence: [L21],
      detail: {
        moves: [
          {
            id: 'lift-linear',
            kind: 'claim',
            title: 'Make a relation linear',
            ref: '(2.3)',
            statementNodeId: 'claim-lem-lift-1',
            obstacle: tex`The relation $S(h,U,V,W)=s$ is a polynomial of higher degree in all three unknowns.`,
            idea: tex`Substitute $G=V+UW$, which is invertible. Modulo $hW=y+U^2$, the last relation becomes $y^2W=s-hG^2+2UyG$ and the first becomes $hG-yU=x$.`,
            outcome: tex`Two equations for $W$, each linear in $W$, with coefficients $h$ and $y^2$. They sit over $A=B[U,G]/(hG-yU-x)$.`,
            evidence: [node('claim-lem-lift-1', 'Proof of Lemma 2.1, equation (2.3)')]
          },
          {
            id: 'lift-compatible',
            kind: 'claim',
            title: 'Check the two agree',
            ref: '(2.4)–(2.5)',
            statementNodeId: 'claim-lem-lift-2',
            obstacle: tex`Write the equations as $hW=a$ and $y^2W=b$. Two equations for one unknown may have no common solution.`,
            idea: tex`Compute $y^2a-hb=(hG-yU)^2+y^3-hs=x^2+y^3-hs=0$. Also, $\alpha h+\beta y=1$ gives $rh+qy^2=1$ with $r=\alpha(1+\beta y)$ and $q=\beta^2$.`,
            outcome: tex`The equations are compatible, and $W_0=ra+qb$ solves both.`,
            evidence: [node('claim-lem-lift-2', 'Proof of Lemma 2.1, equations (2.4)–(2.5)')]
          },
          {
            id: 'lift-eliminate',
            kind: 'claim',
            title: 'Eliminate W',
            ref: 'Proof of 2.1',
            statementNodeId: 'claim-lem-lift-3',
            obstacle: tex`A solution is not enough. In a ring with zero divisors, the relations might allow more than $W=W_0$.`,
            idea: tex`Each relation is a multiple of $W-W_0$, and $W-W_0=r(hW-a)+q(y^2W-b)$. So the two relations generate exactly the ideal $(W-W_0)$.`,
            outcome: tex`$C\cong A$. The unknown $W$ is gone, with no division.`,
            evidence: [node('claim-lem-lift-3', 'Proof of Lemma 2.1, elimination of W')]
          },
          {
            id: 'lift-parameter',
            kind: 'construction',
            title: 'Name the parameter T',
            ref: '(2.6)',
            statementNodeId: 'claim-lem-lift-4',
            obstacle: tex`$A$ still has two unknowns $U,G$ and one linear relation $hG-yU=x$.`,
            idea: tex`Its solutions are $U=hT-\beta x$ and $G=yT+\alpha x$. In the other direction, $T=\alpha U+\beta G$.`,
            outcome: tex`Mutually inverse maps between $A$ and $B[T]$, so $C\cong B[T]$.`,
            evidence: [node('claim-lem-lift-4', 'Proof of Lemma 2.1, equation (2.6)')]
          }
        ],
        transitions: [
          {
            id: 'lift-t1',
            from: ['lift-linear'],
            to: 'lift-compatible',
            kind: 'reduces',
            label: 'two linear equations',
            question: 'Why is linearity the point?',
            explanation: tex`Once $W$ appears only as $hW=a$ and $y^2W=b$, solving is a matter of combining the two equations with suitable multipliers. The hypothesis $x^2+y^3=hs$ enters here, as the compatibility condition $y^2a=hb$.`,
            evidence: [passage('Equations (2.3)–(2.4), proof of Lemma 2.1', 'paper.tex#L190-L205', 3)]
          },
          {
            id: 'lift-t2',
            from: ['lift-linear', 'lift-compatible'],
            to: 'lift-eliminate',
            kind: 'applies',
            label: 'unit-ideal identity',
            question: 'Why does no division occur?',
            explanation: tex`Compatibility and $rh+qy^2=1$ give $hW_0=(rh+qy^2)a=a$ and $y^2W_0=(rh+qy^2)b=b$. The same identity recovers $W-W_0$ from the two relations. This is where the hypothesis $(h,y)=B$ replaces invertibility of $h$ or $y$. Applied to the linear form of $C$ from the first step, it removes $W$ and leaves $A$.`,
            evidence: [passage('Proof of Lemma 2.1, after equation (2.5)', 'paper.tex#L206-L225', 3)]
          },
          {
            id: 'lift-t3',
            from: ['lift-eliminate'],
            to: 'lift-parameter',
            kind: 'transforms',
            label: 'one relation left',
            question: 'Why is what remains a polynomial ring?',
            explanation: tex`Only $hG-yU=x$ is left. Since $\alpha h+\beta y=1$, one solution is $(U,G)=(-\beta x,\alpha x)$, and adding $T(h,y)$ gives all of them. The paper verifies both composites directly: $h(\alpha U+\beta G)=U+\beta x$ and $y(\alpha U+\beta G)=G-\alpha x$ hold in $A$.`,
            evidence: [passage('Equation (2.6) and the checks after it', 'paper.tex#L227-L246', 4)]
          }
        ]
      }
    },
    {
      id: 'fibre',
      kind: 'claim',
      title: 'Recognize the zero fibre.',
      ref: '(3.7)',
      statementNodeId: 'claim-thm-main-3',
      obstacle: tex`$C$ was built from independent symbols $x,y,s$. In $R=\mathbb C[h,u,v,w]$ they are specific polynomials.`,
      idea: tex`The three relations of $C$ say exactly that $x,y,s$ equal those polynomials, so they can be eliminated. The relation $x^2+y^3=hs$ then holds identically, and $h=1+p$ becomes $F=0$.`,
      outcome: tex`$R/(F)\cong C\cong B[T]\cong\mathbb C[X,Y,T]$. The zero fibre is affine three-space.`,
      remaining: 'This describes one fibre. It gives no automorphism of the surrounding four-dimensional space.',
      evidence: [FIBRE, node('claim-thm-main-1', 'Proof of Theorem 1.1, equation (3.1)')]
    },
    {
      id: 'critical',
      kind: 'claim',
      title: 'Find where dF is 0.',
      ref: '(3.8)',
      statementNodeId: 'claim-thm-main-4',
      obstacle: tex`A coordinate has no critical points. The zero fibre is smooth, since it is affine space, so a critical point of $F$ has to be found on another fibre.`,
      idea: tex`Back in $R$, the two identities combine to $X^2+Y^3=s(1+F)$, with $X=x+s^3$ and $Y=y-s^2$. Look where $X=Y=0$ and $1+F=0$ but $s\ne0$.`,
      outcome: tex`At $P=(2,0,-1/2,1/2)$, on the fibre $F=-1$, the gradient of $F$ is zero.`,
      remaining: 'Why a critical point anywhere is fatal.',
      evidence: [CRITICAL, passage('Remark after Theorem 1.1', 'paper.tex#L113-L114', 2)],
      detail: {
        moves: [
          {
            id: 'critical-identity',
            kind: 'claim',
            title: 'Combine the identities',
            ref: '(3.8)',
            obstacle: tex`Differentiating $F$ from its definition in $h,u,v,w$ is possible but shows no reason for a zero.`,
            idea: tex`Start from $X^2+Y^3=x^2+y^3-sp$. Replace $x^2+y^3$ by $hs$ and use $h-p=1+F$.`,
            outcome: tex`$X^2+Y^3=s(1+F)$ as an identity of polynomials in $h,u,v,w$.`,
            evidence: [passage('Equation (3.8), proof of Theorem 1.1', 'paper.tex#L306-L312', 5), IDENTITIES]
          },
          {
            id: 'critical-point',
            kind: 'construction',
            title: 'Evaluate at one point',
            ref: 'Proof of 1.1',
            obstacle: tex`The point must kill $X$, $Y$ and $1+F$ together, without killing $s$.`,
            idea: tex`Take $(h,u,v,w)=(2,0,-1/2,1/2)$. Then $x=-1$, $y=1$, $s=1$ and $p=2$.`,
            outcome: tex`$X=Y=0$, $F=-1$, and $s=1$.`,
            evidence: [passage('Values at P, proof of Theorem 1.1', 'paper.tex#L313-L317', 5)]
          },
          {
            id: 'critical-differentiate',
            kind: 'claim',
            title: 'Differentiate the identity',
            ref: 'Proof of 1.1',
            obstacle: tex`Zero values of $X$, $Y$ and $1+F$ are not yet a statement about derivatives of $F$.`,
            idea: tex`The differential is $2X\,dX+3Y^2\,dY=(1+F)\,ds+s\,dF$. At $P$ every term but the last vanishes, and there $s=1$.`,
            outcome: tex`$dF(P)=0$.`,
            evidence: [passage('Differential of (3.8), proof of Theorem 1.1', 'paper.tex#L318-L322', 5)]
          }
        ],
        transitions: [
          {
            id: 'critical-t1',
            from: ['critical-identity'],
            to: 'critical-point',
            kind: 'reduces',
            label: 'tells where to look',
            question: 'Why this point?',
            explanation: tex`The left side $X^2+Y^3$ has zero differential wherever $X=Y=0$. So a point with $X=Y=0$, $F=-1$ and $s\ne0$ is what is needed. The paper gives the point and its values. It does not say how the point was found; reading it off the identity this way is ours.`,
            evidence: [CRITICAL, reading('How the identity suggests the point')]
          },
          {
            id: 'critical-t2',
            from: ['critical-identity', 'critical-point'],
            to: 'critical-differentiate',
            kind: 'applies',
            label: 'three terms vanish',
            question: tex`Why does only $dF$ survive?`,
            explanation: tex`On the left, $2X\,dX$ and $3Y^2\,dY$ vanish because $X=Y=0$. On the right, $(1+F)\,ds$ vanishes because $F=-1$. What is left is $0=s\,dF(P)$ with $s=1$.`,
            evidence: [passage('Differential of (3.8), proof of Theorem 1.1', 'paper.tex#L318-L322', 5)]
          }
        ]
      }
    },
    {
      id: 'block',
      kind: 'exclusion',
      title: 'Rule out a coordinate.',
      ref: 'Proof of 1.1',
      statementNodeId: 'claim-thm-main-5',
      obstacle: 'Being a coordinate is about the existence of three more polynomials, so there is no finite list of candidates to check.',
      idea: tex`Suppose some polynomial automorphism had $F$ as first component. By the chain rule with its polynomial inverse, its Jacobian matrix is invertible at every point. At $P$ the first row is $\nabla F(P)=0$.`,
      outcome: tex`No automorphism has $F$ as a component, so $F$ is not a coordinate.`,
      remaining: 'This half says nothing about the zero fibre.',
      evidence: [JACOBIAN]
    },
    {
      id: 'conclude',
      kind: 'conclusion',
      title: 'Affine zero fibre, yet not a coordinate.',
      statementNodeId: 'thm-main',
      obstacle: tex`The Abhyankar–Sathaye conjecture asks whether a polynomial whose quotient ring is a polynomial ring in one variable fewer must be a coordinate. A counterexample has to satisfy the hypothesis and fail the conclusion with the same $F$.`,
      idea: tex`Put the two branches together. The isomorphism $R/(F)\cong\mathbb C[X,Y,T]$ is the hypothesis. The vanishing gradient at $P$ defeats the conclusion.`,
      outcome: tex`The paper concludes that $F$ is a counterexample in four variables. Adding unused variables keeps both properties, which gives one in every dimension at least four (Corollary 1.2).`,
      remaining: 'The three-variable case is not addressed.',
      evidence: [T11, node('cor-dimension', 'Corollary 1.2'), COORDINATE, passage('Scope of the counterexample, §1', 'paper.tex#L81-L82')]
    }
  ],

  transitions: [
    {
      id: 't-plane',
      from: ['cusp'],
      to: 'plane',
      kind: 'transforms',
      label: 'free the symbols',
      question: 'Why does the translation simplify the relations?',
      explanation: tex`The polynomial $p$ is exactly what the shift produces: $(x+s^3)^2+(y-s^2)^3=x^2+y^3-sp$, because the two $s^6$ terms cancel. In $B$ we have $x^2+y^3=hs$ and $h-p=1$, so the right side is $s(h-p)=s$. Hence $s=X^2+Y^3$, and $X,Y$ alone determine $s,x,y,h$.`,
      evidence: [IDENTITIES, PLANE]
    },
    {
      id: 't-lift',
      from: ['plane'],
      to: 'lift',
      kind: 'applies',
      label: tex`$B$ meets the hypotheses`,
      question: tex`Why does the lifting lemma apply to $B$?`,
      explanation: tex`Lemma 2.1 works over any commutative ring with four elements satisfying two conditions: one equation and one unit ideal. The equation is built into $B$. The unit ideal has to be checked, and it is where the second relation $h=1+p$ is used.`,
      matchHeads: ['Supplied by B', 'Required by Lemma 2.1'],
      matches: [
        {
          supplied: tex`$B=\mathbb C[h,x,y,s]/(h-1-p,\ x^2+y^3-sh)$, with the classes of $h,x,y,s$`,
          required: tex`A commutative ring with identity and elements $h,x,y,s$`,
          note: 'The lemma allows zero divisors in the ring. This B, a polynomial ring, has none.',
          evidence: [passage('Equation (3.4), proof of Theorem 1.1', 'paper.tex#L269-L276', 4), L21]
        },
        {
          supplied: tex`$x^2+y^3-sh=0$, the second defining relation`,
          required: tex`$x^2+y^3=hs$`,
          evidence: [passage('Equation (3.4), proof of Theorem 1.1', 'paper.tex#L269-L276', 4), L21]
        },
        {
          supplied: tex`Modulo $(h,y)$ the relations read $x^2=0$ and $1=2s^2x$. Squaring the second gives $1=0$, so $B/(h,y)=0$.`,
          required: tex`$(h,y)=B$`,
          note: tex`The appendix also gives explicit $\alpha,\beta$ with $\alpha h+\beta y=1$ in $B$.`,
          evidence: [UNIT, L21, passage('Equations (A.1)–(A.2), Appendix A', 'paper.tex#L348-L359')]
        }
      ],
      conclusion: tex`So the algebra $C$ over this $B$ is $B[T]$. With $B\cong\mathbb C[X,Y]$, that makes $C$ a polynomial ring in $X,Y,T$.`,
      evidence: [L21, UNIT, FIBRE]
    },
    {
      id: 't-fibre',
      from: ['cusp', 'plane', 'lift'],
      to: 'fibre',
      kind: 'transforms',
      label: tex`eliminate $x,y,s$`,
      question: tex`Why is $C$ the ring of the zero fibre?`,
      explanation: tex`Read the presentation of $C$ in the other order. Its last three relations solve for $x,y,s$ in terms of $h,u,v,w$, with the same formulas used to define $F$. That leaves the two relations of $B$. One becomes $0=0$ by the cusp identity (3.1). The other becomes $F$. So $C\cong R/(F)$.

The plane is used once more at the end. Lemma 2.1 gives $C\cong B[T]$, and $B\cong\mathbb C[X,Y]$ turns this into $\mathbb C[X,Y,T]$.`,
      evidence: [ELIMINATE, DEF_XYZ, IDENTITIES, PLANE, FIBRE]
    },
    {
      id: 't-critical',
      from: ['cusp'],
      to: 'critical',
      kind: 'transforms',
      label: tex`identities in $R$`,
      question: 'How do the same identities serve the other branch?',
      explanation: tex`On the left branch $x,y,s$ were made independent and $F$ was set to zero. Here they stay the original polynomials in $h,u,v,w$, and $F$ is left free. The same two identities then describe all fibres at once: $X^2+Y^3=s(1+F)$.`,
      evidence: [passage('Return to the ambient ring, proof of Theorem 1.1', 'paper.tex#L306-L312', 5), IDENTITIES]
    },
    {
      id: 't-block',
      from: ['critical'],
      to: 'block',
      kind: 'excludes',
      label: 'zero Jacobian row',
      question: 'Why is one critical point enough?',
      explanation: tex`An automorphism has an invertible Jacobian matrix at every point of the space, not just on the fibre $F=0$. A single point where a component has zero gradient contradicts that. It does not matter that $P$ lies on the fibre $F=-1$. The paper cites Shpilrain and Yu for emphasizing this obstruction.`,
      evidence: [JACOBIAN, passage('Critical-point obstruction, proof of Theorem 1.1', 'paper.tex#L324-L329', 5)]
    },
    {
      id: 't-conclude',
      from: ['fibre', 'block'],
      to: 'conclude',
      kind: 'applies',
      label: 'same polynomial, both facts',
      question: 'Why do the two facts not conflict?',
      explanation: tex`If $F$ were a coordinate, every fibre would be affine three-space. An isomorphism for the zero fibre alone gives no control of the others. The left branch uses the ring $R/(F)$, which sees only $F=0$. The right branch uses the gradient of $F$ at a point with $F=-1$. Neither result implies or contradicts the other, and the counterexample needs the pair.`,
      evidence: [FIBRE, JACOBIAN, passage('Fibres of a coordinate, §1', 'paper.tex#L49-L55')]
    }
  ],

  traces: [
    {
      id: 's',
      name: 'The quotient s',
      about: tex`How one element $s$ ties the two branches together.`,
      stops: [
        { moveId: 'cusp', note: tex`Defined as the polynomial $(x^2+y^3)/h$ in $h,u,v,w$.`, evidence: [DEF_XYZ] },
        { moveId: 'plane', note: tex`Treated as a free symbol, then recovered as $s=X^2+Y^3$.`, evidence: [PLANE] },
        { moveId: 'fibre', note: tex`Turned back into its polynomial by the third relation of $C$.`, evidence: [ELIMINATE] },
        { moveId: 'critical', note: tex`Equal to $1$ at $P$. Because it is nonzero there, $s\,dF=0$ forces $dF=0$.`, evidence: [CRITICAL] }
      ]
    }
  ]
}
