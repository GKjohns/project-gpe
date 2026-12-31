// The strategy of "Paths, trees and grids separate Valiant's hierarchy" (Theorem 1.1; the graph classification, Theorem
// 7.1, reuses the same witnesses and is not drawn). Model-written and checked against the TeX: the overview in intro.tex
// (L105–162), the price comparison (cuts.tex), and the three lower bounds (grid.tex, tree.tex, path.tex). Statement text
// is never repeated here: it comes from the digest through `nodeId`. Prose is editorial; every entry points at what it
// rests on. Bump `version` when ids change.
import type { Evidence, Strategy } from '../strategy'

const tex = String.raw
const node = (nodeId: string, locator: string): Evidence => ({ basis: 'paper', nodeId, locator })
const passage = (locator: string, sourceRef: string): Evidence => ({ basis: 'paper', locator, sourceRef })

const T11 = node('thm-main', 'Theorem 1.1')
const L21 = node('lem-projection', 'Lemma 2.1')
const T31 = node('thm-width', 'Theorem 3.1')
const L32 = node('lem-single', 'Lemma 3.2')
const T41 = node('thm-grid', 'Theorem 4.1')
const L42 = node('lem-balanced', 'Lemma 4.2')
const T51 = node('thm-b', 'Theorem 5.1')
const L52 = node('lem-prefix', 'Lemma 5.2')
const T61 = node('thm-full-flat-graph', 'Theorem 6.1')
const L62 = node('lem-formula-splits', 'Lemma 6.2')
const L63 = node('lem-formula-placement', 'Lemma 6.3')
const T71 = node('thm-graph-classification', 'Theorem 7.1')
const INCLUSIONS = node('claim-thm-main-1', 'Inclusions between the classes, §2')
const GRID_PROJECT = node('claim-thm-main-2', 'Projection to a subgrid, end of §4')
const GRID_VNP = node('claim-thm-main-3', 'The grid family is in VNP, end of §4')
const TREE_PROJECT = node('claim-thm-main-4', 'Projection to a shorter tree, end of §5')
const PATH_PROJECT = node('claim-thm-main-5', 'Projection to a short path, end of §6')
const DET = node('claim-thm-main-6', 'Transfer to the determinant, end of §6')
const STATE_SUM = passage('Definition of the state sum, introduction', 'intro.tex#L65-L80')
const EDGE_WIRES = passage('Coefficients as equality wires, §3', 'cuts.tex#L3-L22')
const TERMINALS = passage('Fixed terminals and movable supply sites, §3', 'cuts.tex#L75-L110')
const PROOF_32 = passage('Proof of Lemma 3.2', 'cuts.tex#L126-L151')
const PROOF_41 = passage('Proof of Theorem 4.1', 'grid.tex#L90-L109')
const PROOF_51 = passage('Proof of Theorem 5.1', 'tree.tex#L63-L95')
const SUBGRAPHS = passage('Subgraphs and smaller alphabets, §2', 'models.tex#L58-L69')

export const pathsTreesAndGridsSeparateValiantsHierarchy: Strategy = {
  manuscriptId: 'Paths-trees-and-grids-separate-Valiants-hierarchy-November-24-2026',
  version: '1',
  question: 'How can one kind of polynomial, a sum over labelings of a graph, separate formulas, branching programs, circuits and VNP?',
  target: tex`Over every field, $\mathsf{VF}\subsetneq\mathsf{VBP}\subsetneq\mathsf{VP}\subsetneq\mathsf{VNP}$. With $n$ states per edge, state sums on the path, the binary tree and the square grid witness the three strict inclusions, with lower bounds that hold in degree-component border complexity.`,
  targetRef: 'Theorem 1.1',
  form: 'One price comparison, three graphs',
  summary: 'The graph tensor has a known price at fixed sites. A small computation splits it into terms that can be supplied for less, and one price bounds their sum.',
  reading: 'The top steps set up one comparison. It is then used three times, once per model of computation, and the three lower bounds are independent of each other. They meet again to give the chain of strict inclusions.',

  moves: [
    {
      id: 'price',
      kind: 'construction',
      title: 'Price the graph tensor',
      ref: 'Thm. 3.1',
      statementNodeId: 'thm-width',
      obstacle: tex`Let $Z_{G,q}$ be the state sum of a graph $G$: label each edge with one of $q$ states, multiply one table entry per vertex, and add over all labelings. A small computation writes its coefficients as a sum of simple terms, but the simplicity shows across a different cut of the vertices for each term. Matrix rank tests one cut at a time.`,
      idea: tex`Use a price for tensors whose indices sit at points of Euclidean space. Sharing a $q$-valued label among a set of sites costs $\log q$ times its Gaussian mean width, which for two sites is their distance. A coefficient of $Z_{G,q}$ is $1$ exactly when the two ends of every edge agree, so its tensor is one equality wire per edge. Give each edge its own axis and put its two ends at opposite unit vectors.`,
      outcome: tex`At these $2e$ fixed sites the graph tensor costs exactly $2ew$, where $e$ is the number of edges and $w=\log q$. A sum of $L$ terms costs at most the largest term plus $\delta\log L$, where $\delta$ is the mean width of the sites, and price bounds survive limits.`,
      remaining: 'Show that the terms of a small computation cost less.',
      evidence: [T31, STATE_SUM, EDGE_WIRES, TERMINALS]
    },
    {
      id: 'single',
      kind: 'claim',
      title: 'A low-rank cut costs less',
      ref: 'Lemma 3.2',
      statementNodeId: 'lem-single',
      obstacle: tex`Let the graph have $e$ edges with $q$ states each, and put $w=\log q$. Supplying any tensor of this format from the origin costs at most $2ew$, which is exactly the price of the graph tensor. The low rank of a term has to be turned into a strict saving.`,
      idea: 'Supply the two sides of the cut from two nearby points. The wire between them carries the rank. Moving one point towards the terminals of its side shortens the output wires, at a rate set by the number of crossing edges.',
      outcome: tex`If a limit of sums of at most $2^d$ terms gives the graph tensor, and each term has rank at most $R$ across a cut with at least $b$ crossing edges, then $\log R\ge\tfrac12w\sqrt b$. This holds for a graph with $d\le w^{1/3}$ vertices and at most $2d$ edges, and $w$ large.`,
      remaining: 'Find, for each model, cuts that many edges must cross.',
      evidence: [L32, PROOF_32, TERMINALS],
      detail: {
        moves: [
          {
            id: 'single-factor',
            kind: 'construction',
            title: 'Supply a term from two sites',
            ref: 'Proof of 3.2',
            obstacle: 'A term may depend on all of its indices in a complicated way. Only its rank across one cut is known.',
            idea: tex`Suppose $\log R<w\sqrt b/2$. Across its cut $C$ a term is $\sum_{i=1}^R U_i\otimes V_i$. Build the $U_i$ at one site $z$ and the $V_i$ at the origin, and share the index $i$ by one wire.`,
            outcome: tex`A supply of the term that pays $\|z\|\log R$ for the shared wire, plus the wires from the two sites to the fixed terminals.`,
            evidence: [passage('Proof of Lemma 3.2, supply of one summand', 'cuts.tex#L127-L135')]
          },
          {
            id: 'single-move',
            kind: 'claim',
            title: 'Move one site and save',
            ref: 'Proof of 3.2',
            obstacle: 'Moving a site shortens some output wires and lengthens others.',
            idea: tex`Let $a_C$ be the sum of the terminals belonging to $C$. The two ends of an edge inside $C$ cancel, and each crossing edge leaves one unit vector on its own axis, so $\|a_C\|=\sqrt{|\partial C|}$, where $\partial C$ is the set of crossing edges. Take $z$ in the direction of $a_C$ with length $\sqrt b/(4e)$.`,
            outcome: tex`The term costs at most $2ew-wb/(16e)$, where $e$ is the number of edges, $w=\log q$, and at least $b$ edges cross the cut.`,
            evidence: [TERMINALS, passage('Proof of Lemma 3.2, choice of the distance', 'cuts.tex#L134-L142')]
          },
          {
            id: 'single-sum',
            kind: 'exclusion',
            title: 'Add the terms at fixed sites',
            ref: 'Proof of 3.2',
            obstacle: tex`There can be $2^d$ terms, each with its own cut and its own supply sites.`,
            idea: tex`The supply sites are private to each term. The output sites are common to all, and only they enter the cost of adding, which is $O(d\sqrt{\log(2d)})$.`,
            outcome: tex`The sum, and any limit of such sums, costs at most $2ew-wb/(32e)$. The graph tensor costs $2ew$, so $\log R$ cannot be that small.`,
            evidence: [passage('Proof of Lemma 3.2, sum and closure', 'cuts.tex#L144-L150'), T31]
          }
        ],
        transitions: [
          {
            id: 'single-t1',
            from: ['single-factor'],
            to: 'single-move',
            kind: 'transforms',
            label: 'slide one supply site',
            question: 'Why does the saving beat the rank wire?',
            explanation: tex`At distance $\lambda$ from the origin the rank wire costs $\lambda\log R$, and the output wires save at least $\lambda w\sqrt b$ up to an error $ew\lambda^2$. The supposition $\log R<w\sqrt b/2$ leaves a net gain of first order, and $\lambda=\sqrt b/(4e)$ keeps the quadratic error below it.`,
            evidence: [passage('Proof of Lemma 3.2, choice of the distance', 'cuts.tex#L134-L142')]
          },
          {
            id: 'single-t2',
            from: ['single-move'],
            to: 'single-sum',
            kind: 'bounds',
            label: 'saving beats the sum',
            question: 'Why are the terms few enough?',
            explanation: tex`Adding $2^d$ terms costs $d$ times the mean width of $2e$ unit vectors, which is $O(d\sqrt{\log(2d)})$. The saving is $wb/(16e)$ with $b\ge1$ and $e\le2d$. The hypothesis $d\le w^{1/3}$ makes the cost of adding at most half the saving once $w$ is large. This is why the lower bounds are first proved for small graphs with many states.`,
            evidence: [passage('Proof of Lemma 3.2, sum and closure', 'cuts.tex#L144-L150'), passage('Small graphs with many states, introduction', 'intro.tex#L157-L162')]
          }
        ]
      }
    },
    {
      id: 'grid',
      kind: 'claim',
      title: 'Grids defeat circuits',
      ref: 'Thm. 4.1',
      statementNodeId: 'thm-grid',
      obstacle: 'A circuit can reuse and cancel intermediate values, so its terms follow no fixed order of the vertices.',
      idea: tex`Split the output at gates of intermediate degree. Each term then has low rank across a cut with at least a third of the vertices on each side. Every such cut of an $r\times r$ grid crosses at least $\lceil r/3\rceil$ edges.`,
      outcome: tex`On the $r\times r$ grid with $r^2\le(\log q)^{1/3}$, the state sum needs border circuits of size $q^{\Omega(\sqrt r)}$ for large $q$.`,
      remaining: tex`This is a small grid with many states. The theorem is about the $n\times n$ grid with $n$ states.`,
      evidence: [T41, L42, PROOF_41]
    },
    {
      id: 'tree',
      kind: 'claim',
      title: 'Trees defeat ABPs',
      ref: 'Thm. 5.1',
      statementNodeId: 'thm-b',
      obstacle: 'Balance is not enough on a tree: the subtree below a child of the root has nearly half the vertices and one boundary edge. Circuits do compute the tree sum cheaply, so the argument must use something special to branching programs.',
      idea: tex`An algebraic branching program (ABP) picks its variables in order along a path, so it can be cut after exactly $k$ vertices, for any $k$ we like. Sets with few boundary edges have only few possible sizes. Choose a $k$ that is none of them.`,
      outcome: tex`On the complete binary tree with $h$ levels and $2^h-1\le(\log q)^{1/3}$ vertices, the state sum needs border branching programs of size $q^{\Omega(\sqrt h)}$ for large $q$ and $h$.`,
      remaining: tex`The theorem is about the taller tree with $\lfloor\log_2(2n)\rfloor$ levels.`,
      evidence: [T51, L52, PROOF_51]
    },
    {
      id: 'path',
      kind: 'claim',
      title: 'Paths defeat formulas',
      ref: 'Thm. 6.1',
      statementNodeId: 'thm-full-flat-graph',
      obstacle: tex`Every size $k$ is attained by a prefix of the path with a single boundary edge. One cut per term gives nothing that grows with the length $d$.`,
      idea: tex`A formula never reuses a value, so it splits the vertices recursively along a binary tree. Charge its nested splits at all scales in one placement: each of about $\log d$ scales adds a constant to the saving rate, while the labels shared below a split stay cheap.`,
      outcome: tex`For any tree $G$ on $2\le d\le(\log q)^{1/3}$ vertices, in particular a path, the state sum needs border formulas of size $q^{c\log d}$, with $c>0$ absolute and $q$ large.`,
      remaining: tex`The theorem is about the path on $n$ vertices with $n$ states.`,
      evidence: [T61, L62, L63],
      detail: {
        moves: [
          {
            id: 'path-splits',
            kind: 'construction',
            title: 'Follow the splits down',
            ref: 'Lemma 6.2',
            statementNodeId: 'lem-formula-splits',
            obstacle: 'A formula may have any shape and intermediate terms of high degree.',
            idea: tex`Follow a group of vertices down the formula to the first product where both factors supply variables, split the group there, and repeat. The route to that product is an address that all vertices of the group share.`,
            outcome: tex`For depth $h$, at most $4^d\,d!\,(h+1)^{d-1}$ terms. Each is supplied by shared addresses, one per split of a binary tree, and the address lengths above any one vertex add up to at most $h$.`,
            evidence: [L62]
          },
          {
            id: 'path-place',
            kind: 'construction',
            title: 'Move at every scale',
            ref: 'Lemma 6.3',
            statementNodeId: 'lem-formula-placement',
            obstacle: tex`The displacements must shorten the output wires at every scale, but vertices that share a long address have to stay close together.`,
            idea: tex`For each power of two $k\le d/2$, group the vertices, in the leaf order of the binary tree, into clusters of roughly $k$. Move each cluster in the direction of the sum of its terminals, with weight $k/d$. In a connected graph every proper cluster has a boundary edge, so every scale contributes.`,
            outcome: tex`Displacements of length at most $1$ with total saving rate at least $c_0\log d$. The vertices below a split $s$ have mean width at most $C_0|B_s|/d$, where $B_s$ is the set of those vertices.`,
            evidence: [L63]
          },
          {
            id: 'path-price',
            kind: 'claim',
            title: 'Every term costs less',
            ref: 'Proof of 6.1',
            statementNodeId: 'claim-thm-full-flat-graph-2',
            obstacle: 'The shared addresses cost something, and there may be many of them.',
            idea: tex`Scale the displacements by $\lambda$ of order $(\log d)/d$. The addresses then cost at most $C_0\lambda h$ in total, against a saving of $c_0\lambda w\log d$, where $w=\log q$.`,
            outcome: tex`If $h\le c_1w\log d$ with $c_1$ small, every term costs at most $2ew-c_3w(\log d)^2/d$, where $e=d-1$ is the number of edges.`,
            evidence: [node('claim-thm-full-flat-graph-1', 'Proof of Theorem 6.1, price of one summand'), node('claim-thm-full-flat-graph-2', 'Proof of Theorem 6.1, choice of λ')]
          },
          {
            id: 'path-depth',
            kind: 'exclusion',
            title: 'Shallow formulas are too cheap',
            ref: 'Proof of 6.1',
            statementNodeId: 'claim-thm-full-flat-graph-3',
            obstacle: 'The placement depends on the binary tree of splits, which changes from term to term.',
            idea: tex`Only the terminals are common to all terms, and they never move. Adding the terms there costs $O(d\sqrt{\log(2d)}\,\log(d(h+2)))$, which is small against the saving when $d\le w^{1/3}$.`,
            outcome: tex`Sums of such terms and their limits stay below the price $2ew$ of the graph tensor. So the depth must exceed $c_1w\log d$.`,
            evidence: [node('claim-thm-full-flat-graph-3', 'Proof of Theorem 6.1, sum of the terms')]
          },
          {
            id: 'path-size',
            kind: 'claim',
            title: 'Turn depth into size',
            ref: 'Proof of 6.1',
            statementNodeId: 'claim-thm-full-flat-graph-4',
            obstacle: 'The bound so far is on depth. The theorem is about size.',
            idea: tex`By a known result of Brent, a formula of size $m$ can be rebalanced to depth $O(\log(m+2))$ over every field, computing the same polynomial.`,
            outcome: tex`Border formula size at least $q^{c\log d}$.`,
            evidence: [node('claim-thm-full-flat-graph-4', 'Proof of Theorem 6.1, balancing')]
          }
        ],
        transitions: [
          {
            id: 'path-t2',
            from: ['path-splits', 'path-place'],
            to: 'path-price',
            kind: 'bounds',
            label: 'addresses against saving',
            question: 'Why do the addresses not eat the saving?',
            explanation: tex`Lemma 6.3 works for any binary tree on the vertices, so each term gets the placement of its own tree of splits. Its width bound is for the sets $B_s$ below a split $s$, which are the sets that share an address in Lemma 6.2.

Let $\ell_s$ be the address length at split $s$. Its cost is at most $\lambda\ell_sC_0|B_s|/d$. Summing over splits is the same as averaging over the $d$ vertices the total address length above each one, and Lemma 6.2 bounds each total by $h$. So all addresses together cost at most $C_0\lambda h$, however the formula is shaped.`,
            evidence: [L62, L63, passage('Proof of Theorem 6.1, price profile', 'path.tex#L185-L216')]
          },
          {
            id: 'path-t3',
            from: ['path-splits', 'path-price'],
            to: 'path-depth',
            kind: 'excludes',
            label: 'add at the terminals',
            question: 'Why does the bound cover all terms and their limits?',
            explanation: tex`By the count in Lemma 6.2, the logarithm of the number of terms is $O(d\log(d(h+2)))$, and the terminals lie in the unit ball, so the cost of adding is a vanishing fraction of the saving, uniformly for $2\le d\le w^{1/3}$ and $h\le c_1w\log d$. Tensors below a fixed price form a closed set, so the graph polynomial is not even a limit of such formulas.`,
            evidence: [L62, passage('Proof of Theorem 6.1, premium and closure', 'path.tex#L218-L233'), T31]
          },
          {
            id: 'path-t4',
            from: ['path-depth'],
            to: 'path-size',
            kind: 'transforms',
            label: 'balance the formula',
            question: 'Why is balancing safe for border complexity?',
            explanation: tex`Balancing is applied to each approximating formula before any limit is taken, and it does not change the polynomial computed. So a small border formula would give a shallow one, which the depth bound excludes: $O(\log(m+2))$ must be at least a constant times $w\log d$.`,
            evidence: [passage('Proof of Theorem 6.1, last paragraph', 'path.tex#L235-L246')]
          }
        ]
      }
    },
    {
      id: 'project',
      kind: 'construction',
      title: 'Project to the full-size families',
      ref: 'Lemma 2.1',
      statementNodeId: 'lem-projection',
      obstacle: tex`The three bounds need graphs of size at most a small power of $\log q$. The witnesses have size polynomial in $n$, with $q=n$ states.`,
      idea: 'A large graph contains the small one. Fix the unused edges to one state and set the unused table entries to zero or one. What remains is the state sum of the small graph, so a cheap computation for the large graph gives one for the small graph.',
      outcome: tex`Lower bounds $n^{\Omega((\log n)^{1/12})}$ for circuits on the $n\times n$ grid, $n^{\Omega(\sqrt{\log\log n})}$ for branching programs on the tree, and $n^{\Omega(\log\log n)}$ for formulas on the $n$-vertex path.`,
      remaining: 'Check that each family lies in the larger class.',
      evidence: [L21, SUBGRAPHS, GRID_PROJECT, TREE_PROJECT, PATH_PROJECT]
    },
    {
      id: 'conclude',
      kind: 'conclusion',
      title: 'All three inclusions are strict.',
      statementNodeId: 'thm-main',
      obstacle: 'A lower bound in the smaller class separates nothing unless the same family is easy in the larger one.',
      idea: tex`The path sum is an entry of a product of matrices, which a layered branching program computes. The tree sum is computed from the leaves up by a circuit that reuses subtree sums. The grid sum is a Boolean sum over encoded labels of a polynomial-size circuit.`,
      outcome: tex`$\mathsf{VF}\subsetneq\mathsf{VBP}\subsetneq\mathsf{VP}\subsetneq\mathsf{VNP}$ over every field. The path bound also passes to the $n\times n$ determinant, since a path sum is a signed minor of a matrix of affine forms.`,
      remaining: 'Nothing for this theorem. Theorem 7.1 reuses the three witnesses, through graph minors, to classify which graph families have polynomial-size state sums.',
      evidence: [T11, INCLUSIONS, GRID_VNP, DET, T71]
    }
  ],

  transitions: [
    {
      id: 't-single',
      from: ['price'],
      to: 'single',
      kind: 'applies',
      label: 'price each term',
      question: 'How does a price compare terms with different cuts?',
      explanation: tex`Every term is priced at the same terminals, whichever cut it uses. The auxiliary sites that supply it can be chosen freely, term by term, because only the output sites enter the cost of adding. Matrix rank has no such freedom: it is tied to one cut.

The price theorem is quoted from a companion paper on Strassen's asymptotic spectrum. This paper uses it as given.`,
      evidence: [T31, passage('Free choice of auxiliary sites, §3', 'cuts.tex#L59-L65'), passage('Consequences of the Euclidean price theorem', 'cuts.tex#L24-L30')]
    },
    {
      id: 't-path',
      from: ['price'],
      to: 'path',
      kind: 'applies',
      label: 'many cuts per term',
      question: 'Why does the path not go through the one-cut lemma?',
      explanation: tex`On a path the one-cut lemma can only be used with $b=1$ for prefixes, which gives $\log R\ge w/2$ with no growth in the length. The formula argument therefore returns to the price itself. It uses the same terminals and the same total $2ew$, but supplies each term from many sites at once, and it needs the mean width of whole sets of sites, not only distances.`,
      evidence: [passage('The three models, introduction', 'intro.tex#L135-L155'), passage('Opening of §6', 'path.tex#L26-L33'), T31]
    },
    {
      id: 't-grid',
      from: ['single'],
      to: 'grid',
      kind: 'applies',
      label: 'balanced cuts',
      question: 'Why does the one-cut lemma apply to circuits?',
      explanation: tex`Suppose the state sum of the $r\times r$ grid has a border circuit of size $s$, and put $d=r^2$. Lemma 4.2 splits the coefficient tensor into terms with balanced cuts, and the shape of the grid makes every balanced cut large. These are the hypotheses of Lemma 3.2, with $b=\lceil r/3\rceil$.`,
      matchHeads: ['Supplied by 4.2 and the grid', 'Required by 3.2'],
      matches: [
        {
          supplied: tex`At most one term for each vertex set $U$ with $d/3<|U|\le2d/3$`,
          required: tex`At most $2^d$ terms, each with its own cut`,
          evidence: [L42, L32]
        },
        {
          supplied: tex`Each term has rank at most $C(s+1)(d+1)^2$ across its cut, with $C$ absolute`,
          required: tex`One rank bound $R$ for all terms`,
          evidence: [L42, L32]
        },
        {
          supplied: tex`If at least $r/3$ rows contain both sides, each has a crossing edge. Otherwise each side fills a whole row, and every column has one.`,
          required: tex`At least $b$ edges cross every cut that is used`,
          evidence: [PROOF_41, L32]
        },
        {
          supplied: tex`$d=r^2\le(\log q)^{1/3}$ with $r\ge2$, and $e=2r(r-1)$ edges`,
          required: tex`$2\le d\le w^{1/3}$ and $1\le e\le2d$, with $w=\log q$`,
          evidence: [T41, L32]
        },
        {
          supplied: 'The coefficient tensor lies in the closure of the set of such sums',
          required: 'Membership in the closure is enough',
          note: 'This is what makes the bound hold for border circuits.',
          evidence: [L42, L32]
        }
      ],
      conclusion: tex`Lemma 3.2 gives $\log(C(s+1)(d+1)^2)\ge\tfrac12\sqrt{\lceil r/3\rceil}\,\log q$. The factor $C(d+1)^2$ contributes only $O(\log\log q)$, so $s\ge q^{\Omega(\sqrt r)}$.`,
      evidence: [PROOF_41, L42, L32]
    },
    {
      id: 't-tree',
      from: ['single'],
      to: 'tree',
      kind: 'applies',
      label: tex`cuts of size $k$`,
      question: 'Why does the one-cut lemma apply to branching programs?',
      explanation: tex`Suppose the state sum of the tree with $h$ levels has a border branching program of size $s$. Lemma 5.2 lets us prescribe the size $k$ of one side of every cut. A counting argument picks $k$ so that every vertex set of that size has a large boundary.`,
      matchHeads: ['Supplied by 5.2 and the tree', 'Required by 3.2'],
      matches: [
        {
          supplied: tex`One term for each vertex set $U$ of size $k$, so at most $\binom dk$`,
          required: tex`At most $2^d$ terms, each with its own cut`,
          evidence: [L52, L32]
        },
        {
          supplied: tex`Each term has rank at most $s$, one for each vertex of the program where the path can be cut`,
          required: tex`One rank bound $R$ for all terms`,
          evidence: [L52, L32]
        },
        {
          supplied: tex`Some $k$ for which every $k$-vertex set has at least $\lfloor\gamma h\rfloor+1$ boundary edges, with $\gamma>0$ absolute`,
          required: tex`At least $b$ edges cross every cut that is used`,
          note: tex`A set with at most $u$ boundary edges has a size built from one of two root terms and at most $u$ numbers $\pm(2^j-1)$. For $u=\lfloor\gamma h\rfloor$ there are fewer such sizes than values of $k$. The paper credits this edge bound to Bharadwaj and Chandran and gives the count itself.`,
          evidence: [PROOF_51, L32]
        },
        {
          supplied: tex`$d=2^h-1\le(\log q)^{1/3}$ and $e=d-1$ edges`,
          required: tex`$2\le d\le w^{1/3}$ and $1\le e\le2d$, with $w=\log q$`,
          evidence: [T51, L32]
        },
        {
          supplied: tex`Reading off the coefficient tensor is linear on degree-$d$ components`,
          required: 'Membership in the closure of such sums is enough',
          evidence: [PROOF_51, L32]
        }
      ],
      conclusion: tex`Lemma 3.2 gives $\log s\ge\tfrac12(\log q)\sqrt{\lfloor\gamma h\rfloor+1}$, which is the bound $q^{\Omega(\sqrt h)}$.`,
      evidence: [PROOF_51, L52, L32]
    },
    {
      id: 't-project',
      from: ['grid', 'tree', 'path'],
      to: 'project',
      kind: 'transforms',
      label: tex`set $q=n$`,
      question: 'What do the small graphs say about the large ones?',
      explanation: tex`Take $q=n$ and the largest small graph each theorem allows, up to constants. The grid has side $\lfloor(\log n)^{1/6}\rfloor$, so $\sqrt r$ becomes $(\log n)^{1/12}$. The tree has $\lfloor(\log\log n)/3\rfloor$ levels. The path has $\lfloor(\log n)^{1/3}\rfloor$ vertices, so $\log d$ becomes a multiple of $\log\log n$.

Substituting constants lowers the degree, so the proof first isolates the full-degree part of the computation. This costs a polynomial factor for circuits and squares the size for formulas and branching programs. Either loss is absorbed in the exponent.`,
      evidence: [GRID_PROJECT, TREE_PROJECT, PATH_PROJECT, L21]
    },
    {
      id: 't-conclude',
      from: ['path', 'project'],
      to: 'conclude',
      kind: 'applies',
      label: 'add the upper bounds',
      question: 'Why do these bounds separate the classes?',
      explanation: tex`Each lower bound is $n$ to a power that tends to infinity, so it exceeds every polynomial in $n$. The path family is in $\mathsf{VBP}$ and has no polynomial-size formulas. The tree family is in $\mathsf{VP}$ and has no polynomial-size branching programs. The grid family is in $\mathsf{VNP}$ and has no polynomial-size circuits. The inclusions themselves are standard simulations.

The determinant bound in Theorem 1.1 comes from Theorem 6.1 directly. A short path sum, with about $\sqrt n$ states, is a projection of the $n\times n$ determinant.`,
      evidence: [T11, T61, INCLUSIONS, GRID_VNP, DET, passage('A circuit for the tree sum, §5', 'tree.tex#L3-L11'), passage('A branching program for the path sum, §6', 'path.tex#L3-L11')]
    }
  ],

  traces: [
    {
      id: 'saving',
      name: tex`The saving below $2ew$`,
      about: tex`The graph tensor costs $2ew$. How much less a term of a small computation costs, and where the saving comes from.`,
      stops: [
        { moveId: 'price', note: tex`The benchmark: $e$ wires of length two, each costing $2w$.`, evidence: [TERMINALS] },
        { moveId: 'single', note: tex`A term with $b$ crossing edges and small rank saves $wb/(16e)$. Adding the terms loses at most half of that.`, evidence: [PROOF_32] },
        { moveId: 'grid', note: tex`$b=\lceil r/3\rceil$, from balanced cuts of the grid.`, evidence: [PROOF_41] },
        { moveId: 'tree', note: tex`$b=\lfloor\gamma h\rfloor+1$, from sets of a well-chosen size.`, evidence: [PROOF_51] },
        { moveId: 'path', note: tex`About $\log d$ scales together save a constant times $w(\log d)^2/d$.`, evidence: [passage('Proof of Theorem 6.1, price profile', 'path.tex#L185-L216')] }
      ]
    }
  ]
}
