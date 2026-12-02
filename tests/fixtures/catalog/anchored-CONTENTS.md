# Mathematics manuscript collection

Excerpt of openai/math CONTENTS.md at main on 2026-12-01: families 378 and 380, verbatim (380 carries the leading anchor).

<table>
<thead><tr><th>Result</th></tr></thead>
<tbody><tr>
<td>

**378. Disproof of the Exponential Time Hypothesis.** For every fixed $`k\ge2`$, a deterministic algorithm counts the satisfying assignments of a $`k`$-CNF with $`n`$ variables and $`m`$ clauses in time $`(n+m)^{O_k(1)}2^{n/(\log n)^{1/2+o(1)}}`$. This yields superlinear circuit lower bounds for a language in $`\mathsf{E}^{\mathsf{NP}}`$ on infinitely many input lengths. ([Lean](lean/docs/378.md))

</td>
</tr></tbody>
<tbody><tr>
<td>

&emsp;[The Exponential Time Hypothesis is False](preprints/The-Exponential-Time-Hypothesis-is-False-October-25-2026/paper.pdf)

We give a deterministic algorithm for exactly counting the satisfying assignments of an arbitrary $`k`$-CNF formula. For every fixed $`k\ge2`$, on a formula with $`n`$ variables and $`m`$ clauses, our algorithm uses space polynomial in $`n`$ and $`m`$ and runs in time $`(n+m)^{O_k(1)}2^{n/(\log n)^{1/2+o(1)}}`$. Our algorithm refutes the Exponential Time Hypothesis (ETH), which postulates that deciding 3-SAT on $`n`$ variables requires $`2^{\Omega(n)}`$ time in the worst case.

</td>
</tr></tbody>
<tbody><tr>
<td>

<a name="family-380"></a>**380. Strongly polynomial-time linear programming.** A deterministic algorithm solves linear programs with arbitrary real coefficients in a number of steps polynomial in the numbers of variables and constraints, answering Smale’s ninth problem. Bounded simple rational polytopes can have graph diameter superpolynomial in their facet count, refuting the polynomial Hirsch conjecture. For any prescribed subpolynomial bound on face dimension, the examples can be chosen so that even moves across such faces require superpolynomially many steps. ([Lean](lean/docs/380.md))

</td>
</tr></tbody>
<tbody><tr>
<td>

&emsp;[Strongly polynomial linear programming](preprints/Strongly-polynomial-linear-programming-November-24-2026/paper.pdf)

We give a deterministic strongly polynomial algorithm for linear programming, answering Smale’s ninth problem. For arbitrary real coefficients, the number of steps is bounded by a polynomial in the numbers of variables and constraints. For rational data, every intermediate number has bit length polynomial in the binary input length. The method also gives a strongly polynomial algorithm for convex quadratic programming. For finite turn-based mean-payoff games with perfect information, it gives strongly polynomial time for deterministic games and polynomial bit time for stochastic games with binary rational data.

</td>
</tr></tbody>
<tbody><tr>
<td>

&emsp;[Superpolynomial graph diameter of simple polytopes](preprints/Superpolynomial-graph-diameter-of-simple-polytopes-November-24-2026/paper.pdf)

We disprove the polynomial Hirsch conjecture. For every sufficiently large $`n`$, we construct a bounded simple rational polytope with exactly $`n`$ facets whose graph diameter grows faster than every fixed power of $`n`$. Its dimension grows more slowly than every positive power of $`n`$. For any prescribed subpolynomial $`s(n)`$, two vertices can remain superpolynomially far apart even when a single step may cross any face of dimension at most $`s(n)`$.

</td>
</tr></tbody>
</table>
