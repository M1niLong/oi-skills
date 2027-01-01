# Algebraic / transform interface

Use for GF, transforms, polynomial states, or algebraic rewrites where the main explanation burden is **why the representation or manipulation matches the required operation**.

## Make an infinite extension legal before using it — YamadaRyou, P10007 童话

A tempting finite-to-infinite sum is illegal because negative/unbounded degrees can contaminate the target coefficient. Move the coefficient-extraction anchor so later terms carry enough positive degree; only then extend to infinity and state why the tail cannot affect the requested coefficient.

## If a formalism reaches an unsupported extraction interface, return to semantics — YamadaRyou, CF1844H Multiple of Three Cycles

An elegant EGF is not progress if the next required operation is still expensive repeated coefficient extraction. Trace the formula back to insertion/deletion combinatorics and look for local symmetric recurrences that expose a sparse path of states.

## Choose a representation aligned with the frequent operation — YamadaRyou, ULR Again Counting Stars

The recurrence repeatedly multiplies by `(1+x)^k`. Maintaining the expanded polynomial makes every step a convolution; representing `F=f(x)(1+x)^a` turns the dominant operation into `a += k`, leaving only cheap coefficient-level edits to `f`. The representation is justified by the operation profile, not aesthetic algebra.

## Transpose the interface when “one answer for every endpoint” is easier than “one endpoint at a time” — YamadaRyou, ARC120 F2 Wine Thief / Again Counting Stars

If the target is a linear functional of a whole output vector, use transposition to compute the dual quantity for all positions in one pass. This can turn repeated queries into one structured recurrence and unlock GF machinery that was too expensive per endpoint.

## Recognize a known polynomial family inside a correct slow DP — YamadaRyou, CF715E Complete the Permutations

After deriving an `O(n^2)` combinatorial DP, inspect each block's polynomial: rows are shifted products `prod(x+i)`, i.e. translated unsigned Stirling rows. Replace step-by-step transitions with polynomial shift + doubling/convolution. The algebraic optimization comes from identifying the family already produced by the DP.

## Localize a dense matrix by finite differences — YamadaRyou, AGC060F

First quotient symmetric rows/columns until only interval types remain. Then apply two-dimensional second differences so each row becomes a local `2x2` stencil; interior degrees of freedom cancel, leaving only boundary variables. Use as a specialized exemplar for `global dense relation -> local operator after basis change`.
