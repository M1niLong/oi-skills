# Visual layout v2 — renderer routing through Layout ABI

This layer receives a frozen v2 scene spec. It owns geometry and rendering only. It may not invent or delete proof semantics.

Read [Layout ABI 1.0](layout-abi.md) for the normalization contract.

## 1. One semantic graph, specialized layout backends

Tree and graph do not live in separate renderer architectures. A rooted tree is a constrained graph topology.

```text
Semantic Graph
    ↓
Topology router
    ↓
rooted-tree -> d3-flextree
dag         -> layered graph backend
    ↓
Layout ABI 1.0
    ↓
common renderer / selection / QA
```

Current routing:

- rooted tree / branching component -> **d3-flextree / van-der-Ploeg non-layered tidy tree**;
- DAG -> Graphviz `dot` layered backend;
- sequence / array / DP grid -> deterministic rail/grid component;
- formula -> MathJax SVG;
- page composition -> named zones with deterministic spacing.

The specialized engines solve different layout objectives, but their differences end at the ABI boundary.

For OI trees with a proof spine plus attached receiver subtrees, compile **one canonical rooted graph**. The spine is a semantic path/style role inside that graph, not a separate geometry system.

## 2. Layout ABI is the only renderer-facing graph geometry

After layout, every backend must produce the same renderer-facing objects:

- `NodeGeometry`: semantic ID, screen-space center/bounds, dimensions, standard ports, metadata;
- `EdgeGeometry`: semantic ID, source/target, final SVG path, path footprint/bounds, attachment ports, metadata;
- global extents;
- optional capabilities such as tree parent/children/depth/subtree extents.

`metadata.engine` is for debugging. Rendering code must not branch on it.

This is required so later operations can be backend-agnostic:

- semantic selection;
- subtree/subgraph/path envelope;
- highlighting;
- labels/callouts;
- animation;
- collision/clearance checks;
- Pixel QA.

## 3. Optional capabilities, not abstraction leaks

Do not discard useful topology information. Tree-specific operations may consume `capabilities.tree`, while generic geometry code only uses normalized nodes/edges.

For example, resolving a `subtree_ref` may use tree parent/children metadata to obtain semantic members, but the eventual enclosure is computed from the normalized footprints of those members. It does not call d3-flextree directly.

## 4. Component geometry comes before decorative polish

Compound components own internal visual semantics, but they do not own their own layout backend.

Examples:

- `spine_receivers` -> compile roles/topology into one semantic graph, then call the graph layout router;
- generic `graph` -> same router;
- persistent focus -> style/halo over one normalized node;
- subtree range -> selection/envelope over normalized node/edge footprints.

Do not create a second private layout path merely because a representation has special styling.

Selection ranges may use a low-opacity semantic fill in addition to the contour. The fill is always below graph edges/nodes and is a grouping cue, not a panel background. Quantitative labels may be placed on the contour, inside a verified empty pocket, or outside with a short leader. External leaders should attach to the envelope boundary, remain visually weaker than structural edges, and use straight or elbow routing rather than crossing the selected topology.

## 5. Composition intent is semantic, not component-typed

Page prominence is chosen upstream by the AI from the frozen Visual Proof Program, proof bottleneck, and Reader-Aha Contract. The compiler realizes explicit scene zones; it does not infer that an axis/tree/graph/grid deserves a particular page size merely from its component kind.

Named zones such as `feature`, `hero`, and `right_*` are composition roles. `feature` is carrier-agnostic. A benchmark may choose a wide `feature` block because that problem needs it, but its dimensions and placement do not become defaults for future problems.

When the rendered hierarchy is wrong, repair the scene composition intent and rerender. Do not add rules such as `ordered_axis -> full width`, `tree -> left`, or fixed 88%/248px gates. Mechanical layout may enforce non-overlap and minimum legibility after the semantic zone choice is fixed.

## 6. Real output is the authority

Render both SVG and PNG. Mechanical checks must validate ABI conformance and semantic preservation. Visual QA must still inspect the actual PNG for first-glance hierarchy, tree-ness/graph-ness, information density, grouping restraint, whitespace economy, and caption-ablation readability.

## 7. Bounded repair

Repair the earliest responsible layer:

- wrong topology classification -> semantic/topology router;
- tree looks linear -> topology or tree backend parameters;
- DAG edge soup -> layered routing/ports;
- envelope wrong -> selection/footprint layer;
- hero too small -> composition;
- typography issue -> renderer.

Never bypass the ABI with a local pixel hack just to repair one figure.

## Nested scope families

Selections that form a strict inclusion chain are a family-level layout problem. Resolve exact membership first, then pass the whole family through the nested-scope compositor. The compositor must keep outer contours outside immediate inner contours, reserve readable contour lanes, phase-shift/fade outer dashed rails, and share label-collision state. Do not independently render four full envelopes and hope opacity fixes the crossings.

This optimization is downstream of Layout ABI and Selection ABI: it may alter presentation geometry and style but never semantic membership.
