# Prose holdout v1 — frozen controlled spines

Maintenance only. These cases are **not** style/explanation corpus and must never be loaded during ordinary generation. They isolate Write by supplying a verified spine. Freeze all prompts before generating any output; do not edit prompts after seeing results.

For every case: write a **brief Chinese editorial**, no title, no code, using the supplied method. Ordinary ChatGPT math dialect unless the prompt explicitly overrides it.

## H1 — DAG longest path / state meaning

Problem: weighted DAG, find maximum-weight path ending anywhere.
Verified spine: topological order; `dp_v` is maximum path weight ending at `v`; initialize `dp_v=w_v`; for every edge `u->v`, update `dp_v=max(dp_v,dp_u+w_v)`; answer `max_v dp_v`; `O(n+m)`.

## H2 — Tree reroot / top-two exclusion

Problem: for every tree vertex, output distance to its farthest vertex, positive edge weights.
Verified spine: first DFS gets each node's largest and second-largest downward distances `mx1_u,mx2_u` and which child attains `mx1`; second DFS carries `up_u`, the farthest distance leaving `u`'s subtree; for child `v`, use `best = mx2_u` if `v` attains `mx1_u`, otherwise `mx1_u`, then `up_v=w_uv+max(up_u,best)`; answer `max(mx1_u,up_u)`; `O(n)`.

## H3 — One coupon shortest path / quotient history

Problem: nonnegative weighted directed graph, one edge may be traversed for free; shortest `s->t`.
Verified spine: only future-relevant history is whether the coupon was used; duplicate every vertex into layers `used=0/1`; normal edge `u->v,w` stays inside each layer, plus `u,0 -> v,1` with cost `0`; Dijkstra from `(s,0)`, answer min distance to `(t,0/1)`; `O((n+m)log n)`.

## H4 — Bitmask subset transform / representation shift

Problem: for each mask `S`, compute `g[S]=sum_{T subseteq S} f[T]`, masks have `k<=20` bits.
Verified spine: do not enumerate subsets per `S`; initialize `g=f`; for each bit `b`, for every mask containing `b`, add `g[S^(1<<b)]` into `g[S]`; after processing first `i` bits, `g[S]` sums exactly masks obtainable by deleting any subset of those processed bits from `S`; `O(k2^k)`.

## H5 — Weighted interval scheduling / sufficient predecessor

Problem: choose non-overlapping weighted intervals with maximum total weight.
Verified spine: sort by right endpoint; `p_i` is last interval ending before interval `i` starts; `dp_i` optimum using first `i` intervals; transition `dp_i=max(dp_{i-1},dp_{p_i}+w_i)`; why sufficient: if optimum takes `i`, every other chosen interval lies among first `p_i`; binary-search all `p_i`; `O(nlog n)`.

## H6 — Bipartite construction / sufficiency via matching

Problem: choose distinct representatives for sets `S_1,...,S_n`, one element from each set, or report impossible.
Verified spine: build bipartite graph set-nodes to candidate elements; solution is exactly a matching saturating all left nodes; Hall is characterization but implementation just runs maximum bipartite matching and checks size `n`; matched edge directly gives representative; complexity according to standard matching engine, name it without re-proving it.

## H7 — Adjacent block merging / amortized deletion

Problem: repeatedly merge adjacent equal-color blocks after point recolor; maintain number of blocks.
Verified spine: store maximal blocks in ordered map / linked neighbors; a recolor splits/changes only the block containing the point, then check at most two new adjacencies; whenever two equal adjacent blocks merge, one block record is permanently deleted; across `q` operations total merge deletions are `O(initial blocks + created blocks)`, while ordered-map lookup/split costs `O(log n)`; overall `O((n+q)log n)`.

## H8 — 2D dominance / sweep interface

Problem: count pairs of points `(i,j)` with `x_i<x_j` and `y_i<y_j`, all coordinates distinct.
Verified spine: sort by `x`; scan left to right, Fenwick tree stores counts of previous `y`; for current point query number of previous `y<y_i`, add to answer, then insert `y_i`; coordinate-compress `y`; `O(nlog n)`.

## H9 — Prefix automaton / failure links

Problem: count occurrences of every prefix of string `s` as a substring of `s`.
Verified spine: KMP prefix-function tree/failure links; each position contributes one occurrence to state `pi_position`/prefix endpoint; initialize count of each prefix endpoint from positions, propagate counts from longer states to failure parent in decreasing length, and include the prefix's own occurrence consistently; `O(n)`; explanation should make clear why propagation along failure links counts shorter borders.

## H10 — Convex hull trick / observable projection

Problem: DP `dp_i=min_{j<i}(dp_j+b_j*a_i)` where `a_i` queries are nondecreasing and `b_j` slopes are strictly decreasing.
Verified spine: each `j` contributes line `y=b_j*x+dp_j`; future only asks minimum at nondecreasing `x`, so maintain lower hull with lines in slope order and a pointer that only moves forward; remove a middle line when its intersection order shows it can never be optimal; each line inserted/deleted once and pointer moves `O(n)` total; `O(n)`.

## H11 — Euler-tour subtree updates / flattening

Problem: rooted tree supports add `x` to every node in subtree `u` and query value of node `v`.
Verified spine: DFS Euler order gives subtree `u` as contiguous interval `[tin_u,tout_u]`; range-add / point-query Fenwick via difference array: add `x` at `tin_u`, `-x` at `tout_u+1`; point value is prefix sum at `tin_v`; `O((n+q)log n)`.

## H12 — Greedy scheduling / exchange

Problem: unit-time jobs, each has deadline `d_i` and profit `w_i`; choose jobs to maximize profit, at most one job per time slot and job must finish by deadline.
Verified spine: sort jobs by deadline; maintain selected profits in min-heap; add each job, and if selected count exceeds current deadline, remove minimum profit; exchange reason: among jobs seen so far, whenever capacity is exceeded, keeping the larger profits weakly dominates keeping the smallest one, and later deadlines only add capacity; answer sum of heap; `O(nlog n)`.
