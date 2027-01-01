# Visual Semantic IR 0.2

This is the preferred semantic interface for new deterministic visuals. It replaces the old assumption that a whole figure must be expressed as one monolithic `grammar` such as `aligned_cover` or `fixed_identity_growth`.

The central rule is:

`canonical semantic model -> semantic refs + typed relations -> visual intent/channel -> layout adapters -> presentation family -> pixels`

Do not collapse these layers.

## 1. Why 0.2 exists

The 0.1 grammar interface proved useful as an executable MVP, but it has three architectural failure modes:

1. a grammar can become a miniature renderer for one proof shape, causing grammar proliferation;
2. composition of two grammars tends to create two unrelated coordinate worlds and infographic-like collage;
3. a semantic object such as a subtree may get redrawn as an independent icon instead of remaining a view of one canonical structure.

0.2 therefore makes canonical structures and semantic identity primary. Old 0.1 grammars remain compatibility macros and regression fixtures; do not add a new monolithic grammar when 0.2 structures/refs/relations can express the job.

## 2. Four semantic layers

### A. Canonical structures

Store mathematical objects once. Current structure families are:

- `graph` — tree, DAG, bipartite graph, unicyclic graph, functional graph, and general graph are graph traits/layout choices rather than different storage formats;
- `grid` — matrices, DP tables, boards;
- `sequence` — intervals, value progress, timelines with semantic items;
- `geometry` — problem geometry whose coordinates themselves may be authoritative.

A graph contains one canonical node/edge set. A subtree, path, cycle, component, matching, cut side, etc. should normally reference this graph rather than duplicate it.

### B. Semantic refs / selector algebra

A ref identifies a semantic subset/view without creating a new copy of the underlying object.

Convenience forms include `subtree_ref`, `path_ref`, `cycle_ref`, `subgraph_ref`, `grid_rect_ref`, and `interval_ref`.

For combinations, prefer `selection_ref` plus selector algebra instead of inventing a new ref kind for every case. Supported conceptual operators are:

- `members`
- `descendants`
- `path`
- `cycle`
- `rect`
- `interval`
- `union`
- `intersection`
- `difference`

Example:

```json
{
  "id": "interesting",
  "kind": "selection_ref",
  "of": "T",
  "selector": {
    "op": "difference",
    "left": {"op":"descendants","root":"u"},
    "right": "forbidden_path"
  }
}
```

The point is compositionality: combinations are expressions over canonical semantic objects, not new renderer classes.

### C. Typed relations with explicit roles

Relations are not unordered member lists. Roles are explicit and relation-specific:

```json
{"id":"m","kind":"mapping","roles":{"source":"A","target":"B"}}
{"id":"c","kind":"containment","roles":{"container":"R","contained":"q"}}
{"id":"o","kind":"ordering","roles":{"before":"S0","after":"S1"}}
{"id":"p","kind":"partition","roles":{"whole":"B","parts":["C0","C1","C2"]}}
```

For common relation kinds the validator checks both required role names and role cardinality. A custom relation must explicitly declare which visual channels are safe for it.

### D. Visual encodings

The LLM/VPP owns proof meaning and visual channel. The compiler owns local geometric realization.

An encoding therefore separates:

- `intent` — what the reader should perceive (`grouping`, `follow-same-identity`, `show-correspondence`, `measure-growth`, ...);
- `channel` — the semantic visual mechanism (`enclose`, `connect`, `track`, `compare`, `focus`, ...);
- `presentation.family` — concrete geometry (`smooth_envelope`, `rounded_rect`, curved connector, bracket, halo, ...), often `auto`.

Example:

```json
{
  "id":"show-R2",
  "kind":"selection",
  "target":"R2",
  "intent":"grouping",
  "channel":"enclose",
  "presentation":{"family":"auto"}
}
```

The compiler may choose a smooth envelope instead of a rounded rectangle. It may not silently replace `enclose` with an arrow and thereby change the proof semantics.

## 3. Semantic identity vs visual instances

A semantic object can have more than one visual instance, e.g. an in-place subtree plus a zoom callout. This must not create a new mathematical identity.

Keep separate:

- semantic identity: `T::q`, `R2`, `cut_S`;
- visual instance identity: the concrete DOM/scene mark in a frame.

Any duplicated visual instance must declare an `identity_bridge` such as `transform`, `leader`, `shared_label`, `alignment`, `morph`, or `explicit_link`.

This distinction is required for future GSAP/Flip transitions.

## 4. Authority is per property, not per object

Do not mark a whole object merely `exact` or `schematic`. Different properties can have different authority:

```json
"authority": {
  "topology": "exact",
  "membership": "exact",
  "order": "exact",
  "metric": "schematic",
  "shape": "schematic"
}
```

This matters for selections. If membership is exact but shape is schematic, a low-complexity grouping envelope may be fine only when it does not falsely absorb outsiders. If the boundary itself is exact, regularization must not round or simplify it into a different mathematical region.

## 5. VPP traceability

The IR must not lose the causal proof order frozen by the Visual Proof Program. When a visual has more than one nontrivial inference step, use `program.flow` to map proof edges to encodings:

```json
"flow": [
  {"id":"s1","proof_edge":"source -> receiver","encodings":["map-C-R"],"bridge_to_next":"R2"},
  {"id":"s2","proof_edge":"receiver contains q","encodings":["show-R2","focus-q"],"bridge_to_next":"q"}
]
```

`bridge_to_next` names the semantic identity that makes the next step continuous. This layer is not a timeline animation script; it is a proof-to-visual traceability spine from which static reading order and later animation can be derived.

## 6. Shared-world composition

Default to:

```json
"composition":{"world_policy":"single_shared_world"}
```

A single world may contain several canonical structures only when explicit semantic/layout bridges connect them. This prevents `grammar A + grammar B` from turning into unrelated infographic islands.

Use `explicit_multi_world` only when the proof genuinely needs separate coordinate worlds. Cross-world identity must then use declared view instances and identity bridges.

## 7. Layout constraints are not proof relations

Keep generic layout constraints separate from semantic relations. Examples:

- `align`
- `order`
- `near`
- `separate`
- `same_baseline`
- `anchor`
- `keep_together`
- `shared_origin`
- `same_scale`

This avoids overloading a proof relation with presentation mechanics.

## 8. Selection Geometry Protocol

Every rendered primitive should eventually expose paint geometry through one protocol:

- `footprint` — occupied / semantically relevant region;
- `ports` — legal relation attachment locations;
- `centerline` when meaningful;
- `boundary` when mathematically meaningful;
- `occlusion` / protected region.

Selection rendering consumes these geometries rather than object-type-specific box code.

Generic pipeline:

`semantic selection -> footprints -> required region -> candidate family -> authority filter -> collision/ambiguity filter -> regularized presentation`

Native presenters are optional optimizations, not separate semantic models. Examples:

- `grid_rect_ref` prefers a rectangle;
- `subtree_ref` prefers a low-complexity branch envelope;
- `path_ref` with `track` prefers a stroke halo.

Fallback remains footprint-based.

## 9. Presentation choice and safety

`family: auto` means automatic choice only within the channel's semantics. The compiler may compare candidate families using mechanical costs such as:

- collision / forbidden intrusion;
- boundary complexity;
- wasted area;
- occlusion;
- shape mismatch;
- ambiguity introduced by enclosing nonmembers.

Do not use one scalar aesthetic score as proof of quality. Hard semantic constraints dominate; diagnostics should preserve the chosen family and reason. If candidates are near-tied, report ambiguity for visual review rather than pretending certainty.

## 10. Addressing and ambiguity

Canonical elements may be addressed as `Structure::element`. Unqualified IDs are allowed only when unique across the semantic model. The validator must reject ambiguous unqualified IDs rather than choosing one by accident.

## 11. Animation contract

Animation consumes the same semantic IDs and view instances. A timeline should say which semantic relation/state change is being exposed; the GSAP adapter decides transforms, opacity, path drawing, Flip, or crossfade.

Prefer stable semantic identity over respawning copies. Do not flatten semantic groups into anonymous SVG paths.

## 12. Current executable scope

IR 0.2 validation is broader than the first renderer implementation. The current compiler executes:

- graph + `rooted_tree` / `tree` layouts;
- grid layout;
- sequence layout;
- semantic selections using the shared selection engine;
- a subset of typed relation encodings.

Other declared adapters are architecture targets and must fail explicitly when not implemented; never silently fall back to a misleading layout.
