# Semantic Selection vs Visual Depiction

Use this rule before creating any grouping/highlight visual:

> Selection answers **which semantic objects belong?** Depiction answers **what visual metaphor best communicates that membership?**

Do not force every selection into the same blob/envelope geometry.

## Families

### Region

Use when the claim is about a whole mass, scope, component, subtree canopy, DP area, or receiver region. A region may bridge small internal gaps and should read as one semantic area rather than a pixel-tight outline.

Production region geometry is **mesoscopic**, not a stroke offset. It rasterizes a coarse semantic support from nodes plus sparse edge anchors, applies a bounded local closing radius, extracts the outer contour, simplifies it, then performs local smoothing only when containment still holds. The closing radius is the semantic scale: gaps smaller than it may disappear into the same region; large empty bays remain visible.

For `subtree -> region`, default policy is `canopy`: do not chase every edge corridor or leaf gap. For `subgraph -> region`, use a smaller component-scale closing radius. `grid_region -> region` uses a much smaller closing scale so cell geometry stays legible.

Anti-balloon safety is region-level rather than pixel-tight: the compiler caps closing radius and area gain and never uses convex/global hull fitting as the production subtree region. A larger local blank pocket is allowed when it is the natural interior of one subtree canopy; what is forbidden is an unbounded remote bulge unrelated to the semantic closing scale.

### Corridor

Use when the claim is about an ordered path, proof spine, trace, transition chain, or route. It should preserve direction and path-ness instead of swelling into a region.

### Bracket

Use when the important fact is a range/span and enclosing the full interior would add visual mass without information.

### Halo

Use for lightweight attention on arbitrary explicit members. Halo does not claim those members form a topological region.

## Compiler rule

```text
Selection ABI 1.1
   ↓
Depiction Intent 1.0
   ↓
family backend
   ↓
family-local optimization
```

A region optimizer cannot turn a region into a corridor to reduce area. A corridor optimizer cannot balloon into a region to smooth corners. Family crossing requires an explicit semantic/author decision.


## Region vs corridor invariant

Two selections with identical rendered geometry may legitimately compile differently because their semantics differ. A subtree scope is normally a `region`; a path is normally a `corridor`. Unification happens at Selection ABI and Depiction Intent, not by forcing one boundary algorithm onto both. Optimizers stay inside the chosen family.

## Spine-aware nested subtree regions

A laminar chain of subtree regions that shares a persistent proof path needs a
family-level shape prior. Do not let each region independently negotiate a
small contour around `q`, `u_i`, and every local branch: that produces bubbles,
onion rings, and label pressure on the spine side.

When the representation exposes a persistent path guide, the nested-region
compositor may use `spine-aware` shaping:

- infer which side of the path contains the receiver/canopy mass;
- place one low-curvature outer rail on the opposite side;
- reuse that rail for the inherited part of every nested subtree scope;
- preserve the mesoscopic subtree contour on the canopy/delta side;
- suppress tiny local lobes around path vertices instead of treating each lobe
  as a new semantic region;
- prefer outside callout labels for the small inner scopes when boundary labels
  would crowd the path cluster.

This is **not** a new Selection kind. The selections remain `subtree`; the
family-level compositor only uses semantic guidance already present in the
representation. A `path -> corridor` depiction remains a different visual
family even when it contains exactly the same rendered objects.

The shared rail is allowed to be less locally tight than the base mesoscopic
region. Correctness comes from the certified region/fill geometry; the visible
family boundary must remain outside the selected topology, continuous, and
low-curvature on the spine side. The rail must not be synthesized as a convex
hull across the canopy side.


## Semantic boundary graph for laminar regions

Nested region families must not be rendered as several complete dashed contours
laid on top of one another. Coincident dash phases can fill each other's gaps,
and repeated inherited perimeter produces visual noise along leaves/floors.

The compositor therefore compiles every strict laminar region family to one
**semantic boundary graph**:

- the smallest region contributes one base contour;
- every outer region contributes only boundary runs near its semantic delta or
  where it genuinely diverges from the immediate inner contour;
- each delta run reconnects to the inner boundary at explicit branch/merge
  vertices;
- inherited/shared boundary is rendered exactly once;
- tiny delta runs and tiny gaps are regularized by arc length, not by selection
  kind;
- fill/containment remains owned by the certified closed region and stays
  independent from this visible boundary graph.

This rule is **selection-kind agnostic**. It applies to any strict laminar chain
of `region` depictions (nested subgraphs, subtree scopes, grid regions, etc.). A
subtree may additionally provide a persistent-spine guide, but that is optional
semantic guidance inside the region family, not a new compositor or a hard-coded
QOJ-4881 exception. If a fix only improves `subtree` IDs or named benchmark
geometry, it does not belong in the boundary-graph layer.


## Layered fill compositing for laminar regions

Visible boundary ownership and fill ownership are separate. A semantic boundary
graph must render shared dashed boundary segments only once, but the closed
certified regions may still be painted as independent translucent layers.

`fill_composite = layered-alpha` paints every nested region once using the same
low-opacity semantic fill. Normal alpha compositing then makes overlap encode
nesting depth automatically: a point covered by more scopes is darker. Do not
achieve this by increasing a level's hard-coded color or by duplicating boundary
strokes. The default benchmark uses a uniform per-layer alpha so darkness comes
from overlap count itself. `delta-ring` remains available when constant visual
density is desired instead.

The fill path follows the final presentation polygon (including family-level
rail shaping), while containment remains inherited from the certified region.
This rule is selection-kind agnostic and applies to any strict laminar family of
`region` depictions.


## Nested fill contrast and callout safety

For `layered-alpha`, each nested region is painted exactly once. Use a per-layer alpha high enough for overlap depth to be visible but still subordinate to topology; around `0.05–0.065` is the normal editorial range on a white canvas. The darkest overlap comes from normal alpha compositing, not a special darker color assigned to deeper levels.

Outside region labels are hard obstacles, not decorative overlays. Candidate placement searches the preferred side first, then other sides and larger offsets when needed. A production outside label must have zero overlap with visible node/edge footprints and previously placed labels; if no collision-free candidate exists, rendering fails rather than covering proof-critical geometry.


## Semantic global callouts for nested regions

Nested-region labels are not boundary stickers. A label may occupy any clear
blank pocket inside the owning panel, including space well away from the
region, provided the association is unambiguous.

For a strict laminar family, the family compositor owns callout placement:

- outer scopes anchor leaders to **scope-owned delta-boundary branches** from
  the semantic boundary graph;
- the innermost scope anchors to an explicit base-scope boundary point;
- label boxes are searched globally over the panel, not only near the region
  bounding box;
- boxes and routed leaders must avoid visible nodes, edges, earlier labels, and
  earlier leader routes;
- a preferred side is a soft preference, never a reason to cover proof
  structure;
- a small endpoint dot marks the exact owned boundary anchor, so long leaders
  remain semantically readable;
- very short leaders are discouraged, preventing the layout from collapsing
  back into boundary-attached chips merely because that is geometrically
  shortest.

This layout is selection-kind agnostic. It consumes region polygons and
semantic boundary anchors; `subtree`, `subgraph`, and future laminar region
selections use the same planner.


## Tangent-aware boundary junctions and callout lanes

A semantic boundary graph is not visually finished merely because its ownership topology is correct. Branch/merge vertices must not read as hooks, V-notches, or stitched polylines. Delta branches therefore use bounded cubic joins whose endpoint tangents follow the inherited contour, while local interior corners are rounded at a small bounded feature scale. This is presentation geometry only; selection membership and certified region containment do not change.

Laminar callouts are laid out as a family rather than as independent nearest-free labels. Prefer shared outer gutters/lanes around the family, preserve the spatial order of the semantic anchors, and reject leader crossings. `preferredSide` remains a soft preference: a farther aligned gutter is better than a closer ambiguous sticker. Every outer-scope label should terminate on a scope-owned delta-boundary anchor when one exists.
