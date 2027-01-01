# Ordered Axis ABI 1.1

Use an `ordered_axis` when a verified proof is fundamentally one-dimensional and the reader benefits from seeing positions, intervals, selected points, and relations on one continuous carrier. It is a first-class carrier alongside tree/graph/grid; it is not a decorative number line.

## Semantic layers

An axis keeps four concepts separate:

1. **axis items** — positions, ticks, landmarks, clusters, projected points, and gaps;
2. **axis selections** — intervals, windows, member sets, or compressed gaps;
3. **relations** — arrows, bundled many-to-one links, monotonicity/annotation;
4. **aggregates** — an explicitly counted selection and its result token.

Do not infer a counted set from color or proximity. An aggregate names its source explicitly.

## Axis items

Production node types:

- `plain` — ordinary point;
- `focus` — current pivot / proof focus;
- `target` — semantic target of relations;
- `counted` — member of a counted event set;
- `boundary` — interval/domain boundary tick, not an ordinary element;
- `projected` — an off-axis point with a projection stem;
- `interval-end` — endpoint that is both a semantic object and a range end;
- `cluster` — compact representative of several nearby members.

Every point may use a discrete `lane` (`axis`, `above-1`, `above-2`, ..., `below-1`, ...) and a continuous `height` offset. Off-axis nodes use a thin projection stem by default. `kind: gap` is a semantic compressed gap, not literal punctuation.

## Axis Selection ABI 1.0

Axis selections are carrier-specific and intentionally do not expand the graph Selection ABI.

Core kinds:

- `axis_interval` — continuous span between two semantic axis items;
- `axis_members` — arbitrary discrete members;
- `axis_window` — soft feasible/candidate window;
- `axis_gap` — compressed/omitted segment.

### Interval depiction

Interval fill is a first-class channel. Supported families include `span_band`, `underlay`, and `halo-band`. Boundary styles include `soft-span`, `span-with-outline`, `bracket`, `underbrace`, `cap`, and `dashed-range`.

Intervals may choose open/closed endpoints independently. Fill layers use alpha compositing by default, so overlapping ranges may communicate overlap without hard-coded darker colors. Labels may be inline or external; external labels use leaders back to their owned span.

## Relations and aggregates

Use `kind: bundle` when several members share one semantic target. The renderer should bundle the relation rather than draw a forest of nearly parallel arrows.

An aggregate names either a source member set or a source selection. Context landmarks can remain visible without being counted.

## Density and zoom

Long domains may use semantic gap items. A `zoom` may reference a selection and create a local inset. Zoom connectors are secondary and must not obscure the carrier.

## Composition is not part of the Axis ABI

The axis ABI says **what the one-dimensional semantic carrier contains**. It does not say where that carrier belongs on the page.

The AI selects page placement per problem after the Visual Proof Program is frozen. An axis may be `feature`, side-column support, or another named zone depending on the proof bottleneck. The compiler must never auto-promote an axis merely because it is an axis, and benchmark-specific labels/interval names must never become renderer defaults.
## Monotone value channel

A positional axis and a value order are different semantic channels.  When the
proof needs both, keep the horizontal coordinate owned by the ordered carrier
and add a `monotone_group` over existing axis items instead of moving the axis
nodes themselves.

Each group names its `members`, a strict `direction`, and uses the members'
`value_rank` values to produce a secondary vertical channel.  The renderer may
show projection stems, a light monotone polyline, member labels, and an optional
TeX inequality.  A `value_window` may add upper/lower guide values and a subtle
band; this is useful when a count bound comes from a strictly monotone integer
sequence inside a bounded value range.

The compiler validates the declared monotonicity.  A scene that declares an
increasing group while supplying decreasing `value_rank`s fails instead of
silently flipping the visual proof.  `value_rank` is a relative semantic rank;
it need not equal the original numeric value.

The base axis node remains at its positional location.  The elevated value
marker is a second view of the same semantic identity, joined by a projection
stem.  This lets a focus/target/boundary point remain meaningful on the main
axis while also participating in a value-order proof.

## Composition boundary

Composition is not part of the Axis ABI.  The AI/scene chooses whether an axis
belongs in `feature`, `hero`, or a side zone according to the current proof
bottleneck and available visual surface.  The compiler must not infer page
prominence from the fact that a block is an `ordered_axis`.


## Text and math content

Axis labels, interval labels, relation annotations, aggregate labels, value-window
labels, and value-channel member labels are Rich Text ABI values. Use `math` runs
for symbols such as `p_i`, `a_x-k`, or `O(k)`; do not fake subscripts with Unicode
or render a separate oversized formula. Rich math uses `label`/`chip` modes on the
axis and shares the baseline/typographic scale of surrounding prose.
