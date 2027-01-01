# Visual compiler v2 — specialized layout, unified geometry

Production visuals use `v2/cli.mjs`.

Graph/tree path:

`semantic Graph -> topology router -> specialized layout -> Layout ABI 1.0 -> Selection ABI 1.1 -> Depiction Intent 1.0 -> common SVG renderer`

Ordered-axis path:

`ordered semantic carrier -> Ordered Axis ABI 1.1 -> Axis Selection ABI 1.0 -> axis renderer -> scene-selected composition zone`

## Composition ownership

The compiler does **not** promote, demote, resize, or relocate a component merely because it is an `ordered_axis`, tree, graph, grid, formula, or any other carrier type. Page prominence is a semantic decision made upstream by the AI after the Visual Proof Program is frozen.

The scene spec chooses named composition zones such as `feature`, `hero`, and `right_*`. A `feature` zone is carrier-agnostic: an axis, graph, grid, or another supported block may occupy it when the current proof needs that block to dominate the page. Width/height values in benchmark scenes are fixture data, never production defaults inferred from component kind.

This prevents one successful problem-specific layout from becoming a universal rule. The same ordered-axis component may be a full-width primary proof carrier in one problem, a narrow side context in another, or absent entirely.

Run `node composition_test.mjs` to guard this boundary and `node axis_test.mjs` for axis-feature regressions.

## Backend routing

- rooted tree -> d3-flextree;
- DAG -> Graphviz `dot` today (ELK can be added behind the same ABI later);
- formulas -> MathJax SVG;
- arrays/grids -> deterministic native components;
- positional/index/value/time proofs -> Ordered Axis ABI 1.1.

A production run is not complete until the actual PNG is inspected.

## Rich Text ABI 1.0

All user-visible textual content now passes through `v2/rich_text.mjs`. Plain
strings are only backwards-compatible shorthand for a one-run rich-text value.
The canonical content model is a sequence of `text`, `math`, `space`, and
`soft_break` runs. Math runs are measured from the generated MathJax SVG, keep
its ascent/descent information, and align to the same baseline as prose instead
of being stretched into a separate formula box.

Use math modes by semantic context: `inline`, `label`, `node`, `chip`, or
`display`. Small containers should use `node`/`chip`; only a true standalone
formula uses `display`. Graph/tree node boxes and chips are content-measured, so
TeX such as `u_i`, `a_p`, or `\ge 2s` is ordinary node/label content rather
than a special overlay. `renderRichTextBox()` may shrink content to fit but must
never scale TeX to fill the available box.
