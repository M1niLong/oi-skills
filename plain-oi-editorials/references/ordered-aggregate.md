# Ordered structures, counted subselections, and semantic targets

Use this representation when a proof needs an ordered context but the complexity bound counts only some events/points inside it, possibly charging those events to a separate target.

The compiler must keep four concepts distinct:

1. **context structure** — every important landmark needed to understand the local order;
2. **counted selection** — exactly the items whose number contributes to the bound;
3. **evidence** — relations that prove the count bound;
4. **semantic target** — the object receiving/owning those counted events, if any.

A target may be visually central and still be outside the counted selection. Evidence may select exactly the counted items, a subset of them, or a different supporting subset; none of those choices may silently redefine the context.

## Ordered Structure ABI 1.1

`v2/ordered_structure.mjs` normalizes this contract. `aggregate.source` supports `whole-structure`, explicit `members`, or a semantic `role`. `aggregate.target` is optional and contains its own id/label plus an `anchor_item` in the context. Roles are arbitrary strings; the ABI has no built-in knowledge of problem-specific names.

Production rendering exposes:

- one backbone for the full ordered context;
- separate styling/annotation for proof evidence;
- one aggregate bracket spanning only the counted source;
- an optional target callout anchored to its context landmark;
- a visible relation from the counted result to that target.

## Hard Problem complexity instance

For a fixed right-side landmark `x`, draw the actual positional context

```text
p1 — p2 — p3 — … — pt — x
```

The counted items are `p1..pt`; `x` remains in the context because it is the shared target/landmark. The evidence is that the values of these `p` candidates are strictly ordered while lying in a width-`k` value window, giving only `O(k)` candidates. The `O(k)` count is then shown charging the semantic target associated with `x` (for the current proof, `light(x)`).

Do **not** invent alternating `x_i/y_i` points or bracket the entire context as though `x` itself were one of the counted charge events.

## Anti-overfit rule

Never create a `HardProblemPSequence` component. Use the generic `ordered_structure + aggregate.source + evidence + aggregate.target` contract. The same primitive should work for event streams with sentinels, path landmarks with counted transitions, operation traces charged to a state, or any other ordered proof object.
