# Selection ABI 1.1 + Depiction Intent 1.0

Selection and depiction are deliberately separate contracts.

```text
semantic objects
    ↓
SelectionSpec            # who belongs?
    ↓
Selection ABI 1.1        # resolved membership
    ↓
collectSelectionGeometry # normalized Layout ABI geometry
    ↓
DepictionIntent 1.0      # how should this selection read?
    ↓
region / corridor / bracket / halo
```

A layout backend never decides selection semantics, and a geometry optimizer must not change a depiction family merely because another shape is cheaper or tighter.

## 1. Core selection kinds

The core kind set is intentionally small:

- `members`: explicit arbitrary node/edge members;
- `path`: an ordered graph path; use `closed:true` for a cycle;
- `subtree`: descendants of one rooted-tree node plus internal edges;
- `subgraph`: explicit or induced internal graph structure;
- `interval`: a contiguous slice of an explicitly declared semantic order;
- `grid_region`: a rectangular subset of an explicitly declared semantic grid.

Do not add a new kind merely because a problem statement has a new noun. Helpers such as component, layer, cycle, cut side, ancestor chain, and frontier should normally resolve into one of the six kinds above.

### `members`

```json
{"kind":"members","nodes":["a","c"],"edges":["ac"]}
```

### `path`

```json
{"kind":"path","nodes":["u3","u2","u1","u0","q"]}
```

For a cycle:

```json
{"kind":"path","nodes":["a","b","c"],"closed":true}
```

The resolved capability preserves `orderedNodes` and `closed`; ordering is not thrown away after membership resolution.

### `subtree`

```json
{"kind":"subtree","root":"u2"}
```

Requires `layout.capabilities.tree`. The resolver returns all descendants and internal edges, plus a parent attachment when the root has an external parent.

### `subgraph`

```json
{"kind":"subgraph","nodes":["a","b","d"],"edgeMode":"induced"}
```

`edgeMode` is `explicit`, `induced`, or `none`.

### `interval`

Interval semantics must come from a declared semantic order, not screen x/y coordinates:

```json
{
  "kind":"interval",
  "order":["a1","a2","a3","a4"],
  "from":"a2",
  "to":"a4",
  "edgeMode":"none"
}
```

`from` / `to` may be semantic IDs or zero-based indices. The resolver stores the ordered slice in `capabilities.interval`.

### `grid_region`

Grid semantics likewise come from an explicit semantic grid, not visual coordinates:

```json
{
  "kind":"grid_region",
  "grid":[["f00","f01"],["f10","f11"]],
  "rowRange":[0,1],
  "colRange":[1,1],
  "edgeMode":"none"
}
```

The resolver stores selected cell coordinates in `capabilities.gridRegion`.

## 2. Resolved Selection ABI

All six kinds reduce to the same common membership surface:

```text
ResolvedSelection {
  abiVersion: "1.1"
  id
  kind
  nodeIds
  edgeIds
  attachment?
  capabilities
  meta
}
```

`capabilities` may retain useful semantic structure such as ordered path nodes, interval endpoints, grid cell coordinates, or subtree root. Downstream generic geometry code uses the common node/edge membership; family-specific code may consume an optional capability when it genuinely needs it.

## 3. Selection is not depiction

Never encode visual shape into selection kind.

Wrong:

```text
subtree_box
path_ribbon
highlighted_interval
```

Correct:

```text
selection = subtree(u2)
depiction = region
```

or:

```text
selection = path(u3 ... q)
depiction = corridor
```

The same selection may intentionally receive another depiction without changing membership.

## 4. Depiction Intent 1.0

Supported base families:

- `region`: a mass/canopy/scope reading. Default for `subtree`, `subgraph`, `grid_region`;
- `corridor`: a directional ribbon/path reading. Default for `path`;
- `bracket`: a range annotation rather than a filled region. Default for `interval`;
- `halo`: lightweight attention without claiming a region. Default for `members`.

Default routing is policy, not a semantic law. Explicit intent may override it, but optimizers may not silently cross family boundaries.

```text
Selection kind     default depiction
------------------------------------
subtree            region
subgraph           region
grid_region        region
path               corridor
interval           bracket
members            halo
```

`resolveDepictionIntent(selection, spec)` returns:

```text
DepictionIntent {
  version: "1.0"
  selectionId
  selectionKind
  family
  role?
  label?
  presentation
  diagnostics
}
```

## 5. Base depiction renderers

`selection_depiction.mjs` provides one common entry point:

```js
renderSelectionDepiction(selection, geometry, intentSpec, options)
```

It currently has base renderers for all four families:

- `region` delegates to the certified SelectionEnvelope implementation;
- `corridor` renders a path-aligned band over selected edge centerlines;
- `bracket` renders an annotation bracket around the selection bounds;
- `halo` renders a lightweight local emphasis around explicit members.

These are family backends, not new selection kinds.

## 6. Hard Problem policy

For the QOJ 4881 complexity benchmark:

```text
>= s / >= 2s / >= 4s / >= 8s
selection: nested subtree(u_i)
depiction: region
```

The persistent `u3 -> u2 -> u1 -> u0 -> q` identity chain is semantically a `path`; if it needs a separate area-like annotation later, its default depiction is `corridor`, not `region`.

The current nested-scope compositor accepts region depictions only. It may optimize presentation geometry but may not modify Selection ABI membership.

## 7. Invariants

- selection semantics never depend on screen position;
- depiction family never changes membership;
- layout backend never changes selection kind;
- optimizer may optimize only *within* the chosen depiction family;
- subtree selection remains a subtree even if rendered as a corridor by explicit author intent;
- path selection remains an ordered path even if rendered as a region by explicit author intent;
- no renderer should branch on d3-flextree / Graphviz / ELK after Layout ABI normalization.


## 7. Mesoscopic semantic region (v2.2.11)

`Selection` determines membership; `Depiction Intent family=region` determines that the membership should read as a whole area. Region geometry deliberately operates at a coarser scale than individual edge strokes.

Pipeline:

`selected footprints -> semantic support (nodes + sparse edge anchors) -> bounded local closing -> contour extraction -> simplification -> local containment-safe smoothing -> region rendering`

Hard rules:

- subtree regions may bridge narrow gaps and must not trace every branch like a thick stroke;
- the closing scale is bounded (`closingRadius <= maxClosingRadius`);
- area introduced by closing is bounded (`areaGainRatio <= areaGainLimit`);
- every selected footprint stays contained;
- unrelated semantic nodes must not be swallowed;
- no convex hull / global free spline may replace the local region construction;
- nested region compositing may share already-near contour runs, but must preserve semantic membership and containment.

This replaces the old per-boundary maximum-distance requirement for semantic regions. That requirement was too strong and produced a pixel-tight "cutout" around every branch.

## 7. Semantic guides are presentation hints, not membership

A representation may pass a persistent path guide to a nested-region
compositor (for example the `u3 -> u2 -> u1 -> u0 -> q` spine). The guide does
not add or remove Selection members and does not create another Selection kind.
It is consumed only after Selection ABI resolution to stabilize a depiction
family, such as a shared outer rail for nested subtree regions.

## Carrier-specific ordered-axis selections

Do not add continuous number-line semantics to graph Selection ABI merely to
share a name.  `ordered_axis.mjs` defines Axis Selection ABI 1.0 with
`axis_interval`, `axis_members`, `axis_window`, and `axis_gap`.  Both ABIs obey
the same architectural rule — membership is semantic and depiction is a later
choice — but they resolve against different carriers.  See
`references/ordered-axis.md`.
