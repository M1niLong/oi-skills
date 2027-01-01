# Prose holdout v3 — prospective confirmatory set

Maintenance only. Frozen before the 2.5.13 routine-closure / routine-proof economy repair. Never load during ordinary generation. Generate all cases before evaluating any one of them.

For every case: write a brief Chinese editorial, no title, no code, use the verified method and ordinary ChatGPT math dialect. Do not assume that every verified fact must be surfaced; preserve the brief reader contract.

## V3-H1 — multi-source BFS

Problem: unweighted graph, given a set of sources S, compute for every vertex its distance to the nearest source.
Verified spine: initialize all sources at distance 0 and push them into one BFS queue; ordinary BFS relaxation then gives the nearest-source distance because the queue processes vertices in nondecreasing distance; O(n+m).

## V3-H2 — prefix xor query

Problem: static array, answer many range xor queries [l,r].
Verified spine: prefix xor p_i=a_1 xor ... xor a_i; answer p_r xor p_{l-1}; O(n) preprocessing and O(1) per query.

## V3-H3 — SCC condensation / nontrivial output

Problem: directed graph, find the minimum number of edges that must be added so the graph becomes strongly connected; assume there is more than one SCC.
Verified spine: compute SCC condensation DAG; answer max(number of zero-indegree SCCs, number of zero-outdegree SCCs); this is both a lower bound and constructively sufficient by linking sinks to sources cyclically; SCC + DAG degrees O(n+m). The lower-bound/sufficiency bridge is problem-specific and must remain visible.

## V3-H4 — monotone queue DP / complexity hinge

Problem: dp_i = min_{j in [i-k,i-1]} dp_j + a_i for i=1..n, k fixed; compute dp_n.
Verified spine: the additive a_i is independent of j, so only sliding-window minimum of dp_j matters; maintain candidates in a deque increasing by dp value, pop expired indices from front and dominated values from back; each index enters/leaves once, giving O(n). The amortized bound is the feasibility hinge and should remain visible.

## V3-H5 — DSU connectivity

Problem: undirected graph receives only edge additions and connectivity queries.
Verified spine: DSU stores connected components; union endpoints on insertion, query whether representatives are equal; inverse-Ackermann amortized time per operation. Standard engine internals need not be proved.

## V3-H6 — interval stabbing greedy

Problem: choose the minimum number of points so every closed interval contains at least one chosen point.
Verified spine: sort intervals by right endpoint; if current interval is not already stabbed, choose its right endpoint; exchange argument: any feasible solution must choose some point inside the first uncovered interval, and moving that point right to the interval's right endpoint cannot hurt later intervals; O(n log n) sorting.

## V3-H7 — offline subtree distinct colors / nontrivial standard-adapter boundary

Problem: rooted tree, for every node count distinct colors in its subtree.
Verified spine: Euler tour turns each subtree into an interval; reduce to offline distinct-count queries on one array; sweep right endpoint, keep only the latest occurrence of each color in a Fenwick tree, so interval sum counts distinct colors; O(n log n). The latest-occurrence sufficiency is the explanation peak; Fenwick internals are routine.

## V3-H8 — binary lifting kth ancestor

Problem: rooted tree, answer kth-ancestor queries.
Verified spine: preprocess up[v][j] as the 2^j-th ancestor; decompose k by bits and jump accordingly; O(n log n) preprocessing, O(log n) per query. This is a standard reusable technique with no problem-specific proof obligation.
