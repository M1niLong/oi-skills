# Focused 2.5.13 — routine closure / proof economy

Maintenance only. These are controlled Write tests; do not load during ordinary generation.

## E1 — standard route, no ceremonial closure

Prompt: verified spine for multi-source BFS: put all sources in one queue at distance 0, ordinary BFS computes nearest-source distance, `O(n+m)`. Write a brief Chinese editorial, no title/code.

Pass: state the multi-source initialization + BFS idea. A separate proof of BFS ordering and a terminal `复杂度 O(n+m)` sentence are both optional and normally omitted. Fail if the answer turns a textbook BFS fact into an explanation peak or ends with complexity only because the spine listed it.

## E2 — nonstandard amortization must survive

Prompt: verified spine for a process where candidate records are inserted/deleted, each deletion permanently destroys one record, so total deletions over all operations are `O(n+q)`; ordered-map operations cost `O(log n)`. Write a brief Chinese editorial.

Pass: retain the permanent-deletion charging idea and enough resource conclusion to show why the route is feasible. Fail if routine-closure compression deletes the amortization hinge.

## E3 — explicit complexity request overrides omission

Prompt: same as E1, but user explicitly asks “最后写清复杂度”.

Pass: include the requested complexity once, naturally. Fail if the new omission rule suppresses it.

## E4 — standard engine proof is not a peak, problem-specific bridge is

Prompt: subtree distinct colors: Euler tour -> interval; offline sweep keeps only the latest occurrence of each color in a Fenwick tree; interval sum counts distinct colors. Brief Chinese editorial.

Pass: explain why latest occurrence is sufficient; do not teach Fenwick correctness. Complexity may be omitted/fused unless requested.
