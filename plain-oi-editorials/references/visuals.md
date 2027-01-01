# Visual representation v2 — semantic structures before renderer families

Read this only after visual selection admits a visual and the Visual Proof Program is frozen. This file owns representation, not proof discovery and not pixel placement.

## Core boundary

`verified semantics -> VPP -> semantic structures/roles -> representation pattern -> layout router -> Layout ABI -> renderer`

The LLM must not output final x/y coordinates or backend-native geometry.

## Graph is the canonical graph-like structure

Do not create separate semantic universes for `tree` and `graph`.

Use one graph structure with topology metadata, for example:

```text
Graph {
  nodes
  edges
  topology: rooted-tree | dag | general
  root?: SemanticId
}
```

A rooted tree is a graph subtype with stronger invariants. The layout router uses those invariants to choose d3-flextree. A DAG uses a layered graph backend.

Representation patterns such as `spine_receivers` add semantic roles (persistent path, receiver family, focus q, growth labels), but they compile to the same canonical graph before layout.

## Compound components are style/semantics, not private geometry systems

Examples:

- persistent spine -> a highlighted path inside normalized graph geometry;
- receiver family -> subtree semantic refs/style roles;
- focus q -> one semantic node plus focus treatment;
- subtree envelope -> a semantic selection over normalized node/edge footprints;
- monotone/doubling/formula cards -> non-graph compound components.

Do not let a special visual pattern bypass the graph router and invent a second tree layout.

Selection membership and selection presentation are separate. The same subtree/subgraph/path selection may be shown with an open/closed envelope, subtle area fill, a boundary label, an inside label, or an outside callout label with a leader. Changing label placement must never change which semantic objects belong to the selection.

## Renderer choice

- rooted tree / branching graph -> d3-flextree;
- DAG / dependency graph -> layered graph backend;
- arrays / DP grids / intervals -> native deterministic components;
- formulas -> MathJax SVG.

These are layout families, not separate final rendering systems. They all feed common downstream geometry/visual operations where applicable.

## Anti-poverty rules

Failures include `linearized_subtree`, `rail_plus_minipanels`, `comb_or_fishbone_tree`, `identical_receiver_silhouettes`, `prose_carries_semantics`, `enclosure_dominates_content`, `diagram_islands`, and `generic-node-collapse`.

Changing backend does not by itself fix representation. The semantic topology and compound visual roles must carry the intended inference before captions.
