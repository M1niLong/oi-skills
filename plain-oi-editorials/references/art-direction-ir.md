# Structured Art-Direction IR

The compiler must not infer visual taste from semantics alone. For nontrivial proof figures, the LLM first chooses composition and visual character, then lowers that design into **typed art-direction intent**. The deterministic compiler is a geometry assistant: it realizes soft spatial constraints, measures text, routes connectors, fits contours, preserves identity, and rejects mechanical violations.

The production path is:

`verified semantics -> VPP -> semantic model -> LLM visual composition -> Art-Direction IR -> Normalized Visual Plan -> geometry compiler -> actual render -> visual critic`

`compiler_auto` is a fallback for simple diagrams, not the preferred path for complex proof illustrations.

## Spatial intent

Use typed fields, not prose such as “make it organic”. Current executable forms are:

```json
{
  "program": {
    "art_direction": {
      "mode": "llm_directed",
      "spatial": [
        {
          "kind": "spine",
          "structure": "T",
          "nodes": ["u3","u2","u1","u0","q"],
          "orientation": "mostly_vertical",
          "rigidity": "low",
          "bend": "medium",
          "anchor_region": "center_left"
        },
        {
          "kind": "subtree_family",
          "refs": ["R3","R2","R1","R0"],
          "side": "right",
          "spread": "broad",
          "root_alignment": "avoid",
          "silhouette_repetition": "avoid",
          "preserve_tree_character": true,
          "min_branch_points": 2,
          "schematic_continuation": "allow_if_incomplete"
        },
        {
          "kind": "anchor",
          "target": "q",
          "region": "lower_center",
          "strength": "medium"
        }
      ]
    }
  }
}
```

These are not SVG coordinates. The lowerer converts them to normalized regions, angles, penalties, spread coefficients, and soft-anchor strengths.

## Presentation intent

For complex visuals the LLM should usually narrow the presentation vocabulary rather than letting geometry choose from every family:

```json
{
  "target": "S2",
  "preferred": ["open_contour", "soft_tint"],
  "avoid": ["box"]
}
```

Aliases lower to executable families (`soft_tint -> underlay_tint`, `box -> rounded_rect`, etc.). Semantic safety still dominates preference: an exact boundary cannot be replaced by a decorative contour.

## Schematic continuation

A partial/schematic canonical graph may omit routine descendants. `preserve_tree_character` allows the renderer to add **presentation-only continuation branches** ending in ellipses when the visible subtree would otherwise collapse into a line or icon. These marks carry `presentationOnly=true` and omission provenance; they never become graph vertices or proof relations.

This is allowed only when `structure.completeness.elements` is not `closed`.

## Design boundary

The LLM owns:

- visual hierarchy and dominant object;
- approximate direction/region/visual mass;
- asymmetry vs symmetry;
- which subtree needs visible branching;
- presentation preferences/avoidances;
- color/style relationships and abstraction level.

The compiler owns:

- numeric coordinates inside those intents;
- measurement and collision handling;
- deterministic branch placement;
- contour fitting and routing;
- hard semantic/authority checks;
- stable IDs, diagnostics, responsive/camera mechanics.

Do not simulate art direction by accumulating renderer heuristics. If a rendered figure is compositionally wrong, revise Art-Direction IR or the semantic model before adding a geometry special case.
