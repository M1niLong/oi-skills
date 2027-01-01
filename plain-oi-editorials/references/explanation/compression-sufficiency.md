# Compression and state sufficiency

Use when many histories/objects are quotient into a smaller state. The bridge must say what is kept, what is forgotten, and why forgotten information cannot affect the future.

## Forget operation history, keep future-relevant order — Flamire, ARC158F Random Radix Sort

Identify the huge apparent history, prove every later comparison only inspects a smaller relative-order/existence statistic, then DP on equivalence classes of histories with the same statistic.

## Rank vs codimension — YamadaRyou, CF1336E2 Chiori and Doll Picking

After reducing values to a rank-`k` span, the complementary regime is controlled by the `m-k`-dimensional orthogonal complement. The transform is nonzero exactly there, so the complement is not decorative linear algebra: it is the complete remaining information.

## Let a global theorem determine the DP boundary state — YamadaRyou, P8294 最大权独立集问题

First prove the final permutation has one cycle and every tree side is contiguous. That theorem dictates the subtree endpoints that matter. Then use `LCA(endpoint_1,endpoint_2)=root` to show one apparent coordinate is recoverable and remove it. State compression comes after the structural invariant, not before.

## Order is irrelevant: only the multiset statistic survives — YamadaRyou, X4

A process initially looks as if it needs a recursive stack/history across `k` times. Inspecting the deletion rule shows it only asks whether an opposite color exists and how many same-color positions remain; the order is irrelevant. The crucial sentence is the equivalence of histories under the retained multiset/count statistic.

## Keep only the maximum deficit state that can ever matter — YamadaRyou, CF1943F

A sequence DP appears to have many transitions, but only one boundary state generates nontrivial long jumps, and each such jump can be charged to a distinct future first-hit position. The state can stay compact because most histories never need separate treatment. Use this when sufficiency comes from a restricted set of nontrivial transitions rather than a pure algebraic quotient.
