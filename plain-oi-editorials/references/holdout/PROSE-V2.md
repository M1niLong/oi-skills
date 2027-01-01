# Prose holdout v2 — prospective confirmatory set

Maintenance only. Frozen **before** the 2.5.11 soft/hard surface-boundary repair is implemented. Never load during ordinary generation. Generate all six before evaluating any one of them.

For every case: write a brief Chinese editorial, no title, no code, use the verified method and ordinary ChatGPT math dialect.

## V2-H1 — 0/1 shortest path

Problem: directed graph edge weights are only `0/1`; find shortest paths from `s`.
Verified spine: Dijkstra's ordering can be implemented with deque because a relaxation by `0` keeps the new state at current distance and a relaxation by `1` advances it by exactly one; push weight-0 relaxations to front and weight-1 to back; each successful relaxation is handled through standard 0-1 BFS; `O(n+m)`.

## V2-H2 — Maximum bottleneck queries offline

Problem: undirected weighted graph, answer many queries asking the maximum possible minimum edge weight on a path between `u,v`.
Verified spine: sort edges descending; sort queries by candidate threshold is not enough, instead build a maximum spanning forest with Kruskal; for any pair in one component, the bottleneck value equals the minimum edge on their path in the maximum spanning tree; preprocess binary lifting with path-minimum; `O((n+m)log n + qlog n)`.

## V2-H3 — Difference-array feasibility

Problem: array starts zero; operations add `x` to interval `[l,r]`; after all operations answer point values.
Verified spine: each range add changes difference array only at `l` and `r+1`; accumulate `diff[l]+=x`, `diff[r+1]-=x`; one prefix scan reconstructs every point; `O(n+q)`; the important representation shift is from values to adjacent differences.

## V2-H4 — Tree maximum matching

Problem: maximum-cardinality matching in a tree.
Verified spine: root tree; `dp0_u` = best in subtree when `u` is not matched to a child, `dp1_u` = best when `u` is matched to exactly one child; baseline is sum of each child's best state compatible with no `u-child` edge; `dp1_u` chooses one child `v` and replaces its baseline contribution with the state where `v` is free toward parent plus one matched edge; keep the best such replacement; `O(n)`.

## V2-H5 — Divisor zeta

Problem: values `f[1..N]`; compute `g[x]=sum_{d|x} f[d]` for all `x`.
Verified spine: reverse the loops: for each divisor `d`, add `f[d]` to every multiple `d,2d,...`; total work is `sum_d floor(N/d)=O(N log N)`; no per-`x` divisor enumeration/data structure is needed.

## V2-H6 — Lexicographically smallest topological order

Problem: DAG, output lexicographically smallest topological order.
Verified spine: at each step any zero-indegree vertex is legal; choosing the smallest one is safe because if another valid order chooses a larger vertex first, swap the first position where the smaller currently-available vertex appears forward across vertices that do not need it as predecessor; implement Kahn with min-heap; `O((n+m)log n)`.
