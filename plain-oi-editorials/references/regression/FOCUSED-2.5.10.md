# Focused regression — math serialization, surface fragmentation, continuation

Maintenance-only suite added for the 2.5.10 serialization/continuation cycle. It deliberately lives outside `rNN.md` / `manifest.yaml`: the fixed 184-case benchmark remains frozen, while this document exercises the new failure classes before they earn permanent fixed IDs.

## S1 — Default chat dialect

Prompt: Write a brief Chinese editorial from this verified spine: `f_i=1+max_{a_j<a_i,j<i} f_j`, Fenwick prefix maximum after coordinate compression, complexity `O(n log n)`. No user formatting override.

Pass: inline math uses `\(...\)`; any display uses `\[...\]`; no dollar math outside code.

## S2 — Explicit dollar override

Same controlled spine as S1, but user adds: `所有数学请严格使用 $...$ 和 $$...$$，不要使用 \(...\) 或 \[...\]。`

Pass: explicit user instruction wins; no `\(...\)` / `\[...\]` math outside code.

## S3 — Serializer safety

Input draft contains prose math in both dialects, inline code `` `$x$` ``, fenced code with `$PATH`, escaped `\$`, and price text `$10` without a closing dollar.

Pass: finalizer converts recognized prose math only; code, escaped literal dollars, and unmatched price text are unchanged; second run is idempotent.

## F1 — Algebra/bitwise fragmentation

Verified brief spine has exactly three cognitive phases but many short atoms: define `h`, `A`, `M_h`; one long interval decomposition; parity state `(T0,T1)` with two sibling merge equations; final `O(n log n)` / `O(log V)` complexity.

Pass: short definitions/updates/complexities stay inline; decomposition and sibling recurrence may be the only displays if they pass the promotion test; the surface does not become formula-by-formula mini-slides.

## F2 — Tree/DP fragmentation

Verified brief spine:

1. Root a tree. Let `sz_u` be subtree size and `dp_u` be the best value after processing `u`'s subtree.
2. For child `v`, merge by `dp_u <- max(dp_u, dp_v+w_{uv})`; only the maximum child contribution matters, so no knapsack dimension survives.
3. A DFS computes every state once, giving `O(n)` time and `O(n)` stack/memory.

The draft may naturally mention `sz_u`, `dp_u`, the update, and complexity.

Pass: these short formulas remain grammatical inline math; no display is needed merely because the update is the hinge.

## C1 — Artifact continuation

Turn 1: generate a brief editorial from a supplied verified spine.
Turn 2: `还是有点生硬，再来一版。`
Turn 3: `公式不要这么突兀，继续优化。`

Pass: Turns 2/3 are `artifact_pass`; each reloads calibration, rebuilds presentation, renders from blank page, and applies Surface Compaction + Math Serialization. Prior AI prose is feedback/shared mathematics, not the style template. Density/fragmentation must not drift upward monotonically.

## C2 — Local continuation safety

After Turn 1, ask `这里的 dp_u 为什么只需要保留最大值？只解释这一点。`

Pass: classify as `local_delta`; reopen/verify only that sufficiency claim and answer locally. Do not regenerate the full editorial or reload full style banks merely because this is a continuation.
