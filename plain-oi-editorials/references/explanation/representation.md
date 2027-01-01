# Representation and observables

Use when the hard jump is **what to represent / enumerate / maintain**, not how to optimize an already-correct state.

## Canonical objects instead of literal process — Flamire, JOISC 2023 Passport

An interval-expansion process is awkward because intermediate intervals seem arbitrary. Normalize each useful step to a canonical input interval first; only then make those canonical intervals graph vertices. The explanation should expose the equivalence that licenses the new objects, not merely say “build a graph”.

## Change the enumeration axis until a boundary is forced — YamadaRyou, CF1887D Split

Fixing the obvious split point leaves another boundary moving in an inconvenient direction. Enumerating the position of the left maximum instead makes the split point uniquely determined by the next greater element; the remaining `(l,r)` family becomes a rectangle. Preserve the edge `old axis leaves freedom -> new witness forces old boundary -> standard geometric query`.

## Anchor on a global extremum to split a messy interval condition — YamadaRyou, CF1868E

A weakened no-zero version reveals structure but does not extend because zero satisfies both signs. Returning to prefix sums, choose endpoints attaining global maximum/minimum so all cross-boundary sums get one-sided signs automatically; the hard global condition decomposes into smaller subproblems. This is a useful `special anchor weakens many constraints` pattern.

## Compute only the traversal actually requested — YamadaRyou, 白井黑子

A parent array makes a full topological order hard. The output needs only DFS preorder, so first switch to left-child/right-sibling, then weaken again: for preorder, a right subtree may be spliced onto the tail of the left traversal. Two successive reductions remove intermediate objects that the final output never asked for.

## Maintain the observable, not the full algebraic object — YamadaRyou, QOJ8407

The answer depends only on pair-orbits of a permutation group, not on reconstructing the whole group. The key abstraction is that many different groups induce the same orbit partition; once only orbits are observable, random generated elements can suffice to recover that weaker object. Explain what information the answer actually observes before introducing the weaker representation.

## Project to the part future queries can see — YamadaRyou, X5

A DP produces a non-convex function `f_i`, but all later queries are minima of `c*i+f_i`, so only its lower convex envelope is observable. Replace “maintain the whole DP array then query it” with “project each intermediate state to the envelope and combine projections”. Use when an intermediate object is stronger than every future query.
