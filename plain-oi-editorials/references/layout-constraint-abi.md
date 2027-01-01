# Constraint Layout ABI 1.0

Semantic scene authors describe layout relations; geometry solvers choose concrete offsets.

## Local lanes

Axis-local evidence can request a side, measured height, priority, and preferred lane. `solveLocalLanes` allocates non-conflicting lanes and can bias toward the previous state's allocation for animation continuity. Scene shorthand such as `above-3` remains a compatibility target produced by the solver, not the preferred authoring interface.

## Global composition

`composition_constraints` owns semantic size requirements such as feature minimum height and allowed column-ratio ranges. Renderer kind must not promote itself into a larger zone.

## Continuity-aware layout

`continuityAwareLayout(current, previous, {weight, locks})` stabilizes persistent occurrences between states. It is deliberately backend-neutral: graph/tree/axis renderers may all use the same continuity contract.

## Graph constraints

`graph_constraints` carries representation-level intent such as preferred branch side, branch direction, stable sibling ordering, alignment groups, and continuous subtree footprint. Layout backends may change without changing this semantic contract.
