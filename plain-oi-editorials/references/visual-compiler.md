# Executable visual compiler v2.5.2

Production visuals use `scripts/visual-compiler/cli.mjs`. The CLI now routes through `v2/compile_semantic.mjs`, which validates semantic proof structure and animation-ready identity before delegating static geometry to the existing v2 component compiler.

The older 0.1/0.2 self-authored geometry stack is not a production path.

## Production pipeline

`VPP -> Semantic Scene ABI -> Identity/View graph + Inference graph + Sequence semantics -> State/Transition graph -> constraint materialization -> {graph | ordered structure | ordered axis | native grid/array} -> Layout/Selection/Depiction ABIs -> component SVG -> view tagging/layout snapshot -> PNG + semantic/structural/visual QA`

For animation, continue from the same semantic scene:

`State layouts -> Animation IR -> Motion Plan -> {SVG+GSAP | Manim | frame exporter}`

A static figure is the one-state special case. Timeline code never owns proof identity or absolute geometry.

## Semantic layer

Read these before adding problem-specific compiler behavior:

- [Identity / Correspondence ABI](identity-correspondence-abi.md): separates mathematical objects from their visual occurrences and owns cross-panel sameness.
- [Inference ABI](inference-abi.md): binds visible evidence and visual bridges to derived conclusions.
- [sampled sequence semantics](sampled-sequence-semantics.md): distinguishes full vs representative sequences and ordinal vs metric value channels.
- [State / Transition ABI](state-transition-abi.md): owns active views, semantic state changes, and continuity.
- [Constraint Layout ABI](layout-constraint-abi.md): turns semantic placement requests into concrete lane/composition constraints.
- [animation backends](animation-backends.md): keeps GSAP/Manim as exporters from common Animation IR.

`semantic_scene.mjs` normalizes those contracts. `semantic_qa.mjs` runs correspondence, inference visibility, caption-ablation, sequence, and state-continuity checks. A semantic failure is upstream of geometry and must not be repaired by pixel nudging.

### Geometry-preserving semantic enrichment

Identity / inference / state / transition metadata is observational by default: normalizing it may validate, tag, export, or prepare animation state, but it must not perturb an already-stable static layout. `materializeSemanticScene` therefore starts from the source visual scene and preserves its blocks/composition unless the scene explicitly opts into `geometry_policy.mode = "semantic-layout"` (or the equivalent boolean opt-in). Graph constraints, automatic lane packing, and composition solving are semantic-layout features, not implicit upgrades.

This separation is a regression barrier: adding an animation-ready semantic layer must not make a proven-good tree, enclosure, or panel composition worse.


## Ownership boundary

- **LLM / VPP:** verified proof meaning, topology, persistent identity, inference edges, representation family, semantic emphasis, composition intent;
- **Identity/View ABI:** what mathematical object an occurrence depicts and which visual channel it uses;
- **Inference ABI:** which visible premises justify which visible conclusion and through which bridge;
- **State/Transition ABI:** what is visible at each proof stage and what semantic change occurs;
- **constraint layer:** local lane packing, global composition bounds, graph hints, and continuity bias;
- **topology router / layout backend:** concrete graph/tree coordinates and routing substrate;
- **Layout ABI:** normalized screen-space geometry;
- **Selection ABI 1.1:** semantic membership (`members`, `path`, `subtree`, `subgraph`, `interval`, `grid_region`);
- **Depiction Intent 1.0:** presentation of resolved membership (`region`, `corridor`, `bracket`, `halo`);
- **Ordered Structure / Ordered Axis:** carrier-specific deterministic component grammar;
- **Rich Text ABI 1.0:** universal prose/math content and measurement;
- **QA:** semantic + structural + actual-render artifact checks.

## View tagging and animation geometry

Every animation-relevant view should declare a DOM locator. `compile_semantic.mjs` resolves locators after static rendering and tags the matching SVG element with tokenized `data-view-ids` plus `data-view-id` when unique. The emitted HTML captures `getBBox()` geometry into `window.__SEMANTIC_VIEW_LAYOUT__` after fonts are ready.

This is the bridge from static layout to animation: adjacent state snapshots can be passed to `motion_plan.mjs`. Same `view_id` becomes carry motion; different views sharing one `semantic_id` become representation morphs; unmatched views become enter/exit. Motion plans contain geometry, but semantic scene specs and timelines do not.

## Renderer routing

- rooted/branching tree -> d3-flextree through Layout ABI;
- DAG/dependency graph -> layered graph backend (currently Graphviz `dot`);
- formulas -> MathJax SVG;
- counted/ordered proof structures -> Ordered Structure ABI + deterministic native layout;
- positional/index/value/time proofs -> Ordered Axis ABI + deterministic axis layout;
- simple arrays/grids -> deterministic native layout.

Do not improvise proof-critical coordinates in ad-hoc scene SVG. Raw backend objects must not cross into final component rendering.

## Composition and local constraints

Composition remains explicit scene intent. Renderer kind must never promote itself to `feature` or another zone. Problem-specific dimensions stay in scene fixtures, not generic renderers.

Within a component, prefer constraint inputs over fixed lane numbers. `solveLocalLanes` accepts side, measured/declared height, priority, preferred lane, minimum gap, and optional previous allocation. It returns compatibility lane names plus resolved pixel offsets/extents. Legacy `above-N` / `below-N` fields remain materialized output, not the ideal authoring model.

`composition_constraints` can bound feature height and column ratios without assigning component-specific page policy. `graph_constraints` carries preferred branch side/direction, stable sibling order, and subtree-footprint requirements; current compatibility materialization preserves receiver order and forwards hints for backends that consume them.

## Selection/depiction separation

Selection is semantic membership, not a drawing primitive. Resolve membership first, then choose depiction.

Default routing remains:

- `subtree`, `subgraph`, `grid_region` -> `region`;
- `path` -> `corridor`;
- `interval` -> `bracket`;
- `members` -> `halo`.

Optimizers may not silently change selection semantics or depiction family.

## Ordered evidence and sampled sequences

For a bound that belongs to a sequence/trace, its evidence subset and aggregate source must remain explicit.

When one-dimensional objects carry a second value order, horizontal position stays the positional carrier and elevated markers encode the value channel. The channel must declare `scale: ordinal | metric`.

For `sampling: representative`, every omitted adjacency must be declared in `omitted_between`. Renderers should use ellipsis/dashed continuation or another non-adjacent grammar. A continuous polyline through representative samples is not allowed to imply unseen adjacency.

## Graph/tree unification

A rooted tree remains a semantic graph with `topology: rooted-tree`; `spine_receivers` is a representation pattern, not a second layout system. Ordinary rendering consumes normalized Layout ABI geometry. Graph constraint hints may influence ordering/side/orientation, but may not bypass the ABI with hand-tuned coordinates.

## Rich text is universal

All visible text uses Rich Text ABI 1.0. Raw strings are shorthand that normalize immediately. Mixed prose/math is a run sequence, not a separately pasted formula image. Math runs declare semantic mode (`inline | label | node | chip | display`) and use measured ascent/descent/baseline.

Nodes, axis labels, callouts, cards, captions, and results must measure content before final geometry. Formula boxes may fit down; they must not stretch TeX to fill space.

## QA gates

A release must pass all applicable gates:

1. **semantic QA** — identities resolve; visual inference premises/conclusion/bridge are visible; caption ablation does not erase a proof premise; representative sequences expose omissions; declared transition continuity is real;
2. **ABI/structural tests** — common geometry fields, stable IDs, ports/pathD, backend compatibility, and deterministic normalization;
3. **rendered-output QA** — inspect the actual PNG, not only SVG/DOM/tests. Tree figures fail if they read as a chain/comb/fishbone; graph figures fail if routing destroys the relation; formulas fail if mixed-text baselines or scale are visually wrong;
4. **Hard Problem benchmark** — every visual-architecture/compiler release regenerates the current Hard Problem complexity image, exports matching SVG + PNG, and runs the mandatory render-review-repair loop in [rendered-output visual QA](visual-qa.md). A visible regression is an unfinished release. The benchmark must run through the same production compiler as ordinary scenes; custom one-off SVG drawing scripts are forbidden for release validation.

Repair the earliest responsible layer. Do not fix semantic failures with layout hacks or visual failures with longer captions.
