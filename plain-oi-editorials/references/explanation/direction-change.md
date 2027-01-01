# Direction change and interface repair

Use when a serious route has a useful core but a concrete interface fails. Preserve the blocker, then the smallest repair that makes something local/determined/composable.

## Reverse future dependence — Flamire, USACO Mana Collection

Forward contribution depends on the last future visit. Reverse time so that event is already known; only then define the DP. The explanation is which future dependency became local, not “do it backwards”.

## Redesign a doubling state because halves do not compose — Flamire, USACO Infinite Adventure

An almost-working doubling loses the level parameter after the first half, so the second half cannot reuse the same table and an extra log appears. Redefine the jump endpoint so the level is preserved through composition.

## Let a failed complexity expose monotonicity — Flamire, CF1787I Treasure Hunt

A divide-and-conquer/split search pays an extra factor because the best boundary is rediscovered independently. Find the monotone movement of that boundary and scan/reuse it instead of optimizing the old implementation mechanically.

## Counterexample repairs the *meaning* of a greedy state — YamadaRyou, ABC275Ex Monster

A natural multiset of chosen subinterval costs fails: two intervals from one child plus one from the other may together justify a parent operation even though neither child can locally replace them. The counterexample says the multiset must represent bundles equivalent to at most one whole-subtree action, not individual actions. Repair semantics before data structure.

## A classic hard problem analogy should trigger a search for extra structure — YamadaRyou, P5163 WD与地图

After reversing deletions to insertions, dynamic SCC still resembles a famously hard generic problem. Instead of forcing a generic dynamic-SCC structure, ask what this instance has that the classic problem lacks. Here an edge matters only on a time suffix ending when its endpoints first enter one SCC; that one-way lifetime enables offline parallel binary search.

## Change construction order because fixed positions break the natural order — YamadaRyou, CF2066D2

Building from `n` downwards is natural for the unconstrained version but cannot absorb pre-fixed positions. Reverse insertion order; then the number already placed gives an explicit prefix where the next item may go. The direction change is caused by the interface to fixed constraints.

## Abandon a high partial route when its state has no extension slot — YamadaRyou, NOI2023 桂花树

A sophisticated `k=0` polynomial solution may score highly yet expose no state coordinate corresponding to the missing `k` freedom. Prefer a simpler `k=0` view whose invariant (“virtual tree size equals selected count”) generalizes by allowing `k` extra virtual points; extensibility is a route-quality criterion.

## Return from a formalism whose required interface is still expensive — YamadaRyou, CF1988F / CF1844H

An EGF/transform can be mathematically elegant but still useless if each step needs repeated integral/derivative or coefficient/point conversion. Name that exact unsupported operation, return to the combinatorial process, and derive a recurrence whose primitive matches the computation. Do not treat “GF” as a commitment.
