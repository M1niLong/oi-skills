# Search-space collapse

Use when the main insight is why a huge candidate/event/state family becomes small enough to enumerate.

## Local dominance -> survivor separation -> cardinality bound — Flamire, USACO Watching Cowflix

Compare two local choices, derive when one is never worse, then apply that threshold contrapositively to every survivor. Separation of survivors yields the small candidate bound. Do not surface only the final `O(n/k)` number.

## Forced high degree -> parameter kernel — YamadaRyou, P9036 挑战 NPC III

In vertex cover, degree `>k` forces the vertex. After repeatedly taking forced vertices, every degree is at most `k`; if more than `k^2` edges remain, no `k` vertices can cover them. The expensive search is legal only after this kernelization chain is explicit.

## Pair dominance leaves only linear candidates — YamadaRyou, OIFC “用于试题标题的中文名称”

For a pair `(x,y)`, if an interior point has value at least the smaller endpoint, the pair is dominated. Therefore after orienting by endpoint value, the second endpoint is forced to the first greater position; only `O(n)` pairs survive. This is a clean `local domination -> canonical successor -> linear family` pattern.

## Monotone feasibility means only the extremal parameter needs testing — YamadaRyou, CF1887F

After deriving lower/upper bounds for the number of colors, observe the actual failure mode is monotone: larger color count can only help the shortage constraint, while interval length already guarantees enough distinct choices. Hence existence over all counts collapses to testing the maximum feasible count. Use only when monotonicity is proved, not as a guess.

## A small divisor-count bound is already a state-space certificate — YamadaRyou, CF1973F

Once every value has at most `768` divisors, that parameter may be the intended finite dimension. The useful lesson is negative: do not keep searching for a clever structural sparsification if a direct high-dimensional prefix/DP over the bounded feature set already fits. A numeric upper bound can itself be the search collapse.
