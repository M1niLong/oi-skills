# Normalized Visual Plan

The Normalized Visual Plan is the freeze boundary between semantic visual design and geometric realization.

The LLM may use a compact semantic DSL or author Visual Semantic IR 0.2 directly. Before layout, the compiler normalizes that input into one deterministic plan. **After this point the renderer may choose local geometry, but it must not redesign the proof.**

Pipeline:

`semantic model -> refs/relations/states -> proof intent -> composition -> presentation constraints -> NORMALIZED PLAN -> layout/selection/routing -> visual instances -> render/animation`

## What the normalized plan must settle

Before layout starts, the plan must make these points unambiguous:

- canonical structures and completeness (`closed`, `partial`, or `schematic`);
- semantic refs/selectors, without duplicating canonical nodes/edges;
- typed relation roles;
- semantic states and identity transformations (`same`, `derived_from`, `merge`, `split`, `corresponds_to`, `same_role`);
- proof-to-visual provenance for encodings;
- authority per property;
- non-semantic channels such as area/distance/angle that must not accidentally imply mathematical meaning;
- world/composition policy and continuity requirements;
- constraint severity/source/priority;
- presentation channel, with local family optionally left `auto`;
- style intent and semantic color roles;
- LOD / visible-instance budget;
- responsive profiles;
- camera/view declarations;
- layer/occlusion policy.

The plan contains no hand-authored final pixel coordinates.

## Completeness is explicit

A canonical structure defaults to `elements: closed`. If an illustration intentionally omits routine structure, mark it `partial` or `schematic`. Silent deletion is not allowed to masquerade as mathematical nonexistence.

## Geometry must not create facts

Use `model.non_semantic_channels` when visual quantities such as Euclidean distance, area, angle, edge length, or absolute position have no mathematical meaning. Layout should avoid making those channels salient enough to suggest a false quantitative relation.

## Identity is not Boolean

State transitions may express:

- one-to-one same identity;
- derived-from;
- many-to-one merge/contraction;
- one-to-many split;
- correspondence without identity;
- same role/type without same object.

Animation consumes this semantic transformation graph; it must not infer identity from similar appearance.

## Constraints have provenance

Each layout constraint normalizes to:

- severity: `hard | semantic-hard | presentation-hard | soft`;
- source: `user | proof | grammar | style | heuristic`;
- numeric priority.

When a plan cannot be realized, prefer `layout_infeasible` / `request_lod_reduction` plus the conflicting requirements over squeezing the figure into a misleading layout.

## Style is semantic, not a bag of hex values

The LLM controls art direction and color semantics. The resolver converts semantic roles into concrete tokens and preserves identity across static and animated states. Exact user overrides remain possible.

Recommended hierarchy:

`theme -> semantic role -> grammar/state role -> local override -> exact user override`.

Color must not be the sole carrier of a proof-critical distinction.

## Presentation auto-selection

`family: auto` is allowed only after the semantic channel is fixed. Candidate selection follows:

`semantic compatibility -> authority/membership safety -> geometric feasibility -> local scoring -> small global diversity penalty`.

The compiler records the chosen family, alternatives, and confidence. A near tie is surfaced as `presentation_ambiguous`; it is not silently presented as certainty.

## Responsive and camera semantics

Do not solve narrow displays by uniformly shrinking everything. Responsive profiles may request reflow while preserving the primary semantic world. Camera/view operations are separate from semantic geometry, so zoom/pan can animate without relayout.

## Determinism

With the same normalized plan and compiler version, layout should be reproducible. The normalizer emits a stable `plan_id` hash for regression tracking. Schema/IR migrations should happen before normalization so old fixtures can continue to compare against a stable target.
