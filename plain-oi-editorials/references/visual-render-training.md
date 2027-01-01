# Actual-render visual training

Use this only for visual-skill maintenance/training, not ordinary editorial generation.

Every **visual candidate** must be judged from a real render, not a visual spec or placeholder card. Modality-selection training may legitimately choose text-only; that is a selection result, not a failed render.

For each case:

1. bind and verify one explanation target and lock `visual_requirement`;
2. run Phase A of [visual proof program](visual-proof-program.md) and freeze the reader gap / Aha Contract;
3. read [visual modality and surface selection](visual-selection.md), compare text/tiny/full against that target inference, and freeze an **Admitted Visual Contract** for each surviving visual candidate;
4. run Phase B of [visual proof program](visual-proof-program.md) and freeze the **Visual Proof Program**: ordered inference steps, visible inference obligations, persistent identities/bridges, caption roles, and salience;
5. use `visuals.md` to realize that program with primitives/channels and emit a **Visual Scene Graph**; do not add closure, change the target, or rebuild the proof path as topical summary panels;
6. read [visual layout compilation](visual-layout.md): measure actual text/math/glyph boxes, compile semantic groups/ports/licensed contacts, place and route the scene without breaking the VPP, and require hard-constraint validation before rendering;
7. render the validated layout and inspect the actual image at the size a user will see;
8. replace any prototype ASCII/raw-TeX math with deterministic TeX-style/vector math for the final candidate when supported; keep the verified TeX/math source as the authority and re-run layout measurement after typography changes;
9. record the earliest failure layer separately: reader-gap/aha contract, visual selection, proof-program compilation, representation, layout-constraint compilation, or Pixel QA. Do not call every explanation failure a generic render bug;
10. repair only candidates with a concrete failure, routing causal/identity failures back to the Visual Proof Program and geometric conflicts through the layout repair ladder before hand-tuning coordinates;
11. run the post-transform leverage / aha recheck against the text baseline and smallest plausible witness; allow full -> tiny -> text demotion when visuals are optional, but never escape an explicit visual request;
12. inspect the selected redraw at user scale, including formula glyphs, enclosure membership, relation routing, attachment to geometry, and persistent identity bridges;
13. only then compose a contact sheet from the actual final visual outputs.

Do not claim that a spec-only exercise trained rendering. Distinguish:

- reader-gap / aha planning: choosing what the intended reader must infer rather than merely what facts are true;
- visual selection: choosing what relation should be shown and at what granularity;
- proof-program compilation: ordering the reader-facing inference steps, persistent identities, visible deltas, and caption-ablation obligations;
- representation: choosing the domain-faithful primitive/channels and emitting the scene graph;
- layout compilation: measured placement, enclosure, ports/routing, licensed contacts, and infeasible-layout handling;
- Pixel QA: validating what the final rendered pixels actually show.

Promote a new production rule only when the same render-only failure appears across unrelated visual primitives/problems. Otherwise keep the lesson in the case evaluator.


## Modality-advantage contrast pass

When a figure is mathematically correct but its usefulness is uncertain, run one controlled A/B render before adding more labels:

- **A: generic schematic** — preserve the same facts using generic circles/cards/arrows;
- **B: smallest domain-faithful witness** — restore only the native topology, gap, interval order, state delta, or source/target correspondence needed by the visual question.

Inspect both at user scale and then perform the text-substitution test: cover the picture and restate its labels in two short sentences. Prefer B only when its geometry removes a genuine reconstruction step. If A and B are equally easy, the image may not earn its place at all.

Keep control cases where the mathematically native representation is already abstract (for example a number line for interval overlap). These cases must **not** be pushed toward story-literal drawings merely because the domain-faithful rule exists. The training target is visual leverage, not concreteness.

Record failures as `modality-disadvantage / generic-abstraction-collapse` when the render is correct but the decisive relation migrated from geometry into prose. Treat clipping, collisions, bad salience, or illegible labels found during the same A/B review as ordinary render-only failures; do not turn them into new modality rules.


## Semantic-color role / ablation pass

Before running any grayscale test, classify color as **auxiliary** or **authoritative**.

- **Auxiliary color** exists to lower grouping, search, motion-tracking, or correspondence cost. Compare identical geometry in grayscale and color. Grayscale tests whether the underlying proof remains recoverable; color tests whether hue actually accelerates perception.
- **Authoritative color** is itself part of the verified mathematics: a coloring, class/state assignment, red/blue edge type, ownership category, or another explicitly defined discrete variable. Do **not** fail such a figure merely because grayscale removes the distinction. Instead test the exact color-to-class mapping and the correctness of every shown assignment.

For auxiliary color, inspect the A/B pair at user scale:

1. **grayscale survival:** can a viewer still recover every proof-critical distinction without hue? If not, add a redundant non-color encoding rather than merely choosing stronger colors;
2. **color gain:** does the color version make the intended group/correspondence substantially faster to locate? If not, remove the color layer;
3. **single-duty check:** is one hue/palette being asked to mean two independent things, such as object identity and validity? Split the channels;
4. **identity stability:** do persistent objects keep the same hue across panels/views unless their semantic identity changes?
5. **palette economy:** are there extra colors with no semantic job? Delete them before adding saturation or a legend.

For authoritative color, inspect instead:

1. **semantic declaration:** is the color-to-state/class meaning explicit enough that the viewer knows what each color denotes?
2. **assignment fidelity:** does every colored object actually satisfy the verified coloring/classification rule?
3. **class separability:** are distinct mathematical colors perceptually distinguishable in the intended medium?
4. **channel discipline:** is the same palette reused for an unrelated variable in a way that makes the mathematical color ambiguous?
5. **fallback only when needed:** if monochrome/color-vision robustness matters, add patterns, symbols, shapes, or labels as a secondary identifier; do not rewrite the proof merely to make hue nonessential.

Keep at least one auxiliary-color safety control whose geometry is already self-explanatory, and at least one authoritative-color control where the mathematics genuinely is a coloring. Training must neither reward color for its own sake nor penalize mathematically meaningful color dependence.

Record an auxiliary figure that relies on undeclared hue as `unlicensed-color-dependence`; record a genuine coloring whose hue mapping is wrong or ambiguous as `authoritative-color-integrity`. Keep `color-channel-collision`, `identity-hue-drift`, and `decorative-rainbow` for their existing roles. Treat ordinary clipping, z-order, label occlusion, and typography defects found during the same review as render-only failures rather than new color policy.


## Co-location / composite-glyph pass

Use this pass when two or more semantic roles land at the same coordinates. The training question is not “can the pixels overlap?” but “are these roles attached to one underlying object or to several distinct objects?”

For a **single underlying object with several roles**, render an A/B pair:

- **A: mechanical stack** — draw each role with its normal full glyph at the shared coordinate;
- **B: composite glyph** — keep one base-object glyph and distribute secondary roles across border/fill/badge/hatch/direct label while preserving the base identity.

Inspect B at user scale. Fail it if the cleanup erases the object's label/identity or makes one role undecodable. The composite wins only when it lowers pixel/correspondence noise without reducing semantic content.

Keep an unrelated control (for example selected-state + token occupancy) so the rule is not tied to tree pursuits. Also keep a **distinct-object overlap safety case**: two intervals, paths, tokens, or other separate mathematical objects may genuinely coincide/intersect. In that case do not merge them into one glyph. Preserve multiplicity/overlap using offset, transparency, micro-layout, counts, or another exact encoding when needed.

Record failures as `semantic-glyph-stacking`, `composite-information-loss`, or `false-object-merge`. Ordinary z-order/text collisions that do not reflect a recurring semantic-object pattern remain render-only bugs.


## Foreground-clearance pass

Use this pass when a final render is locally dense around a node/block/state even after glyph stacking has been repaired. Separate marks into:

- **structural incidence:** graph/tree edges and other contacts whose touching is part of the represented mathematics;
- **foreground semantics:** motion/transition/charging arrows, direction cues, callouts, and annotation labels layered over that structure.

Train with three actual renders: (1) a failure where a foreground arrow/stroke/label invades the object identity pocket, (2) an unrelated state/graph example repaired by boundary anchoring or a reserved label pocket, and (3) a safety control where a structural edge is supposed to meet its node and adding a cosmetic gap would be wrong.

Prefer boundary-anchored arrows for relations between glyphs. If a direction cue runs along an existing structural edge, compare a duplicated full arrow against a small mid-edge arrowhead/short clipped overlay; prefer the latter when it preserves the same semantics with less occlusion. Inspect at user scale: the base label and role accents must remain readable, while semantically required incidence still visibly connects.

Record recurring failures as `foreground-glyph-intrusion` when a secondary mark obscures an object, and `false-clearance-gap` when cleanup detaches a contact that should remain incident. A one-off bad label coordinate remains a render-only bug unless the same layering pattern recurs across unrelated primitives.


## Constraint-layout architecture pass

Use this pass when training collisions, crowding, labels/formulas, arrows, or semantic enclosures. The target is the **layout compiler**, not hand-tuned final coordinates.

For each case, keep the Admitted Visual Contract and representation fixed, then build a Visual Scene Graph that includes objects, groups/enclosures, labels/math, relation types, identity pockets, and contact classes. Before rendering:

1. measure or conservatively bound proof-critical text/math/glyph occupancy using the actual renderer/font path;
2. derive group/enclosure bounds from members plus padding instead of hand-drawing a box at guessed coordinates;
3. expose boundary/label/group ports and route foreground relations through them;
4. validate `geometric intersections - licensed semantic intersections`;
5. require an empty hard-constraint warning set before final rendering.

Train at least one **licensed-contact safety control** together with anti-collision examples: a graph edge must still meet its node, an enclosure must contain its members, or a genuine interval/path overlap must remain visible. The architecture must learn that contact is classified, not universally forbidden.

When the layout is crowded, apply the repair ladder from `visual-layout.md`. A training case should fail if the renderer solves crowding by shrinking proof-critical text below user-scale readability, deleting required objects, severing incidence, merging distinct objects, or accepting overlaps. If the ladder reaches `layout_infeasible`, return upstream and record the exact conflicting objects/constraints.

Pixel QA happens **after** this pass and should mostly catch realization artifacts such as font fallback, clipping, stroke growth, z-order, and downsampling. If the same structural collision would have been detectable from measured boxes/ports before rendering, classify it as a layout-constraint failure rather than a Pixel-QA discovery.

## Cross-primitive batch pass

When training several unrelated visual cases in one batch, do not treat each bad render as a new failure class. First map every case to the closest existing actual-render regression/evaluator, then review the final pixels against that existing contract. Prefer reusing an existing failure class when it already explains the defect.

Deliberately span different visual primitives (for example state delta, interval intersection, moving cut, recursive interface, dominance, and event merge) so a lesson that survives the batch is more likely to be structural rather than one layout habit. A case that initially fails an existing regression should be redrawn until that regression is satisfied; the failure alone is not evidence for another production rule.

Add a new fixed regression or promote a new production rule only when the batch exposes a genuinely uncovered semantic/render failure that recurs across unrelated primitives or when a safety counterpart is needed to prevent overcorrection. Record one-off clipping, title length, label coordinates, and similar local pixel defects in the training notes instead of growing the control plane.


## Math rendering pass

A training figure may use ASCII placeholders during geometry iteration, but the final reviewed artifact must not be graded on placeholder typography. Before final review:

- replace proof-critical ASCII math with deterministic TeX-style math when supported;
- regenerate formulas from the same verified source strings used by the semantic spec;
- keep mathematical fragments and natural-language annotations on separate layers unless the math renderer is verified for that script; do not grade a `\text{中文}` formula that actually rendered as tofu boxes as a pass;
- render mathematical identifiers/subscripts through the math layer instead of relying on Unicode pseudo-math in ordinary text;
- fit each formula to a known box; if it is too wide, decompose it into locally attached formulas before shrinking it below comfortable reading size;
- if formula assets are cached, key them by an exact content hash of source + render options, never by a sanitizer that can erase operators and collide distinct formulas;
- inspect `<`/`<=`, `+-1`, subscripts, superscripts, floors/ceilings, parentheses, and complexity notation in the actual pixels;
- treat every final formula as an occupied layout rectangle: reserve formula lanes/pockets before final placement and fail overlaps with the witness, endpoint labels, arrows, portals, or case headers;
- review a downsampled copy near expected chat width in addition to the source-resolution image; the decisive relation must remain legible without zoom;
- if no reliable renderer exists, move the exact formula to authoritative surrounding text and keep the figure schematic rather than inventing/generating the formula as pixels.

A contact sheet composed from final figures must therefore show the same math typography users would actually receive, not a prototype/debug font layer.

## Semantic-density pass

After correctness, typography, and collision checks, review the final image once more for semantic density at user scale. This pass asks whether every visible item still earns attention.

For each reviewed figure, identify the `primary relation`, `support`, and `closure`. The primary relation should remain visually dominant. Remove duplicated closure text/formulas when the geometry already answers the question. In a local explanation, do not keep a downstream DP assignment, total-sum identity, or restated interval formula merely because it is true.

Use an actual A/B render when uncertain: compare the full version against a version with one secondary element removed. Prefer the simpler render only when it reduces time-to-understanding without losing a guard or changing the mathematical claim. Do not optimize for minimal element count in isolation.

A final training contact sheet must therefore be made from the chosen reviewed variants, not from the denser drafts.

## Complexity-proof hierarchy A/B pass

Use this maintenance pass when training a multi-panel proof of an amortized or product complexity bound. Start from a verified accounting decomposition, not from the final big-O label. Typical shapes are `local work -> receiver/cover -> multiplicity/progress -> aggregate`, a doubling migration, or a one-time-consumption charge.

Render an A/B/C contrast when hierarchy is uncertain:

- **A: flat poster** — keep the mathematics correct but give setup, standard definitions, implementation notes, the hard accounting step, and the final bound similar visual weight.
- **B: proof hierarchy** — consume the frozen dependency chain/bottleneck, shrink routine support, make the highest-reconstruction-cost accounting witness dominate, and make the final bound a visible consequence of that witness.
- **C: non-poster baseline** — the shortest correct text explanation and, when distinct, the smallest native witness that depicts only the one relation prose makes the reader simulate.

First compare A vs B to test hierarchy. Then compare the surviving B against C to test **whether a full proof visual earns its place at all**. Review B at user scale in two levels: **between-panel hierarchy** (one causal reading path) and **within the dominant panel** (geometry carries the receiver/cover/doubling/one-time-consumption relation rather than a large caption). Finally run the post-transform leverage recheck: if C is faster with no lost reconstruction value, demote B. For optional visuals, text may be the correct final winner; for explicit visual requests, demotion stops at the smallest faithful witness.

For charging, draw a receiver only when the verified proof supplies the map/cover/capacity and multiplicity needed to justify it. A local upper bound does not license a charging arrow by itself. Prefer visible work-to-receiver correspondence or capacity cover over a sentence saying that the work is "charged" somewhere.

For the final complexity, preserve the actual accounting operator. A nested repetition may justify a product such as `items x charges-per-item x value-layers`; disjoint operation classes may justify a sum such as `pushes + pops`. Attach every term/factor to the panel that bounded it instead of forcing every complexity proof into a product template.

Do not keep a proof poster merely because B looks better than A; C may legitimately win and remove/demote the visual. Do not promote a new production rule merely because B looks better in one problem. Reuse existing `proof-salience-inversion`, `complexity-charging-certificate`, and `factor-provenance-loss` regressions when they already explain the failure; add a new class only for an uncovered pattern that repeats across unrelated accounting shapes.

## End-to-end architecture-path training pass

Use this maintenance pass after changes to `task-contract.md`, `semantic-spine.md`, `follow-up-recovery.md`, or `visual-selection.md`. The training target is the **routing path**, not just the quality of rendered pixels.

For a small batch, deliberately include cases whose correct outcomes differ:

- `optional -> text` when prose already removes the reconstruction cost;
- `required -> tiny visual` when the user asked for a picture but one witness closes the question;
- `optional/required -> tiny dynamic or contrast visual` when motion/correspondence/discriminator is the real leverage;
- `required -> fuller visual` only when multiple dependent native relations genuinely need to remain visible together.

For every case, record a compact **selection ledger** before rendering:

`request contract -> verified target/certificate -> primary/support/closure -> text/tiny/full candidates -> admitted candidate`.

Do not create a placeholder image for a case where text wins. A text-only outcome is evidence that modality selection worked, not a missing training artifact. Keep such cases in the ledger even though they do not appear in the visual contact sheet.

For every admitted visual, render the actual candidate and then run the post-transform leverage recheck against the stored text baseline and smallest witness. When a fuller visual is demoted after rendering, preserve the provisional candidate and the final winner side by side in the maintenance artifacts; this distinguishes **selection/granularity failure** from ordinary layout failure. Do not keep the larger visual merely because rendering work has already been spent.

When a render contradicts the frozen contract (for example a work unit has no receiver, a persistent object disappears, or a wrong/right discriminator is not actually shown), classify it first as a **contract-realization failure** and repair the render. Do not reopen the mathematical target or invent a new proof relation downstream unless the frozen contract itself is inconsistent; in that case return upstream explicitly.

The batch passes only when different cases naturally terminate at different allowed surfaces. If every case ends as a polished multi-panel figure, suspect selection bias even if every individual figure is attractive.

For a **real rejected visual artifact** (for example a whole-editorial poster that should have been a two-relation visual), preserve the rejected artifact as a negative sample but do not train by editing it panel-by-panel. Re-run selection from the verified target/certificate and write a fresh selection ledger. Compare the rejected artifact against the newly admitted surface only after selection. The lesson is architectural contraction, not a recipe such as “always use fewer panels.” Keep a safety counterpart where two dependent visual relations genuinely justify a small fuller visual, so anti-overcoverage training does not collapse everything to one tiny witness.



## Visual-proof-program / aha compiler pass

Use this maintenance pass after changes to `visual-proof-program.md`, when a collision-free figure still feels like a clean infographic, or when the fresh reader can repeat conclusions but cannot reconstruct the decisive inference. The target is **explanatory causality**, not prettier layout.

Use at least two contrasting cases:

1. a real high-value proof/complexity visual where a later argument depends on an object introduced earlier (for example a receiver point that must remain the same through a doubling/multiplicity argument);
2. a tiny/static safety control whose whole job is one local relation, so the architecture must not force a multi-panel storyboard.

For each high-value case, keep a private **proof-program certificate** containing:

- allowed reader prerequisites and the first nonstandard `reader_gap`;
- one `target_inference`;
- every non-routine edge classified as `visual / textual / prerequisite`;
- the ordered VPP operators / steps;
- persistent identities and the exact steps they survive;
- the intended 5-second glance relation;
- caption-ablation targets and the expected reconstruction if those conclusion captions are hidden.

Fail a candidate even when it is mathematically correct and collision-free if:

- panels are topical buckets (`setup / proof / complexity`) rather than one causal path;
- a later panel introduces a fresh generic `q`, frontier, receiver, interval, or state that the proof requires to be the same object as one introduced earlier;
- a family/cover/doubling claim exists mainly as a title or caption instead of native geometry;
- the final Big-O/factor summary visually dominates the actual multiplicity/progress witness;
- caption ablation removes the proof relation rather than merely the wording;
- a large panel has little or no non-routine inference responsibility.

Prefer repairs that change the proof program before changing pixels: expose one event, follow one identity, show the next event/delta, then zoom out/aggregate only when the reader already has the local causal model. Do not add more captions as the default repair.

The safety case passes only if a one-step witness stays one-step. `Visual Proof Program` does not mean “always make a sequence”; it means every visible region has an explicit inference job.

After actual rendering, perform two separate checks:

- **glance salience:** after a very short look, what does the figure appear to be proving?
- **reconstruction:** can the reader recover the VPP chain and identify the first missing inference?

A figure can pass Pixel QA and still fail this pass. Route that failure to `visual-proof-program.md`, not to layout.

Real-world Hard Problem canary: a collision-free `source / receiver family / nested O(log n) boxes` infographic still failed because the red `q` was respawned only in the last panel. The successful repair introduced `q` inside one actual receiver, carried that exact identity into successive charge states, and made `s -> >=2s -> >=4s` the dominant path. A caption-ablation render kept that bridge readable after conclusion phrases were removed. Treat this as a proof-program lesson, not a Hard-Problem-specific layout recipe. Caption ablation is a structural maintenance test; it does not substitute for an independent fresh-reader pass.


## Constraint-layout compiler pass

Use this maintenance pass after changes to `visual-layout.md` or when Pixel QA repeatedly finds collisions that should have been predictable before rendering. The training target is not prettier coordinates; it is whether the compiler can reject/repair bad layouts **before** pixels are emitted.

Use at least three actual cases:

1. a dense real proof visual with measured text/math, a semantic enclosure, foreground relations, and enough content that an initially compact layout may be infeasible;
2. a licensed-contact safety control where a structural edge must touch a node and an enclosure must contain its members;
3. an intentionally infeasible panel that should trigger the repair ladder / split rather than unreadable shrinking.

For every candidate, keep a pre-render **layout certificate** with measured occupancy, containment regions, licensed contacts, routed ports, repairs taken, and `hard_issues`. Do not render a final candidate while `hard_issues` is nonempty. Then run Pixel QA on the actual output at user scale.

When the compiler reports many collisions, distinguish **true collisions** from a bad occupancy model before moving coordinates. Panels/enclosures are containment regions whose interiors are normally free; only their border band and label pocket occupy collision space. Routed relations occupy the stroke corridor/arrowhead, not their whole AABB. Ownership/licensed-contact semantics propagate to member identity/role accents inside a legal enclosure. A broad AABB may be used only to find possible contacts; the reject decision should use the narrow-phase occupied geometry.

Do not implement ownership propagation as ancestor closure. Contact permission is exact-scoped and typed: a shared panel/container never makes two siblings mutually collision-safe. Maintain a negative control where two unrelated children of the same panel overlap; the compiler must still reject them. Also check **positive clearance at the final user width**, not only set intersection at source resolution. A tiny nonzero source gap that disappears after downsampling is a failure.

Before expanding the canvas, perform semantic compaction on duplicated labels/encodings of the same frozen fact. For instance, `B=x-p`, `work source`, and a bracket may sometimes be represented by one bracket plus one compact attached label. This is not scope deletion: the same semantic object remains, but its redundant visual realizations are merged.

If a dense panel still has true conflicts after label moves/reroutes/lane expansion, execute the repair ladder. A successful `split panel` repair is preferable to a nominal one-panel pass that depends on tiny fonts or overlaps. The pass succeeds only when the final pre-render certificate has zero hard issues **and** Pixel QA finds no new avoidable collision.

Treat a Pixel-QA collision as a compiler failure when its occupied boxes/strokes were known before rendering. Treat font fallback, anti-aliasing, export clipping, or downsample-only merging as true last-mile Pixel-QA failures.

## Fresh-reader aha / blind-comprehension pass

Use this maintenance pass for a high-value proof visual whose goal is not merely correctness but a genuine **reader reconstruction shortcut**. Prefer it for nonstandard charging, invariants, case geometry, or multi-panel proof figures where the maintainer is at risk of understanding the picture only because they already know the proof.

When the runtime exposes real subagents/workers, launch a **fresh reader worker** that did not generate the figure and has not seen the proof notes, evaluator notes, previous failed renders, or answer key. Give it only:

- the final rendered figure at intended user scale;
- the minimal standard prerequisites the target reader is allowed to know (for example “knows Cartesian trees and standard heavy/light facts”);
- a short reconstruction questionnaire derived from the frozen Reader-Aha Contract and Visual Proof Program.

First run a brief **glance-salience** question before the full reconstruction: “What do you think this picture is mainly trying to prove?” Compare that answer with the frozen `target_inference`. Then do not ask “is this clear?” or accept a confidence rating. Make the reader **reconstruct the proof relation in its own words**. The questionnaire should normally ask it to identify the proof objects, the decisive map/cover/delta, the multiplicity/progress argument when relevant, and the provenance of the final conclusion. Also ask for the **first missing inference**: the first place it had to trust a caption or invent a relation not visible in the geometry.

For a complexity/charging visual, a useful reader test is:

1. what is the local work unit/bound, and **which visible source object/range/event generates it**?
2. who are the actual receivers and why is their capacity/cover sufficient? Can the reader distinguish source from receiver rather than treating the bounded parameter itself as a charging object?
3. if the receiver is a family/set of objects, can the reader identify that family as one proof object and recover the family-level cover, rather than merely naming isolated members?
4. why can one fixed receiver object participate only the claimed number of times?
5. where does each final complexity factor/term come from?
6. what was the first non-visible inference, if any?

Pass only when the reader's glance answer points at the intended proof bottleneck (or a faithful immediate paraphrase) **and** the reader recovers the intended relation rather than parroting labels. In particular, “the caption says capacity is enough” is not evidence that the cover is visually explained. If the reader can state the theorem/big-O but cannot identify the map, receiver family, state delta, or multiplicity witness, treat that as a visual-leverage failure even when the figure is mathematically correct.

Use the reader's **first pass only** for the acceptance decision. Do not coach it, reveal the answer, or iterate hints until it passes; that would measure tutoring, not first-view comprehension. Exact wall-clock timing is optional and often noisy. Prefer structural evidence: whether the reader can reconstruct immediately without clarification, and where its first missing inference occurs.

If no real subagent/worker is available, use a deliberately isolated role pass as a fallback and record it as **non-independent**. Never call that fallback a subagent result. The fallback may catch obvious caption dependence or missing mappings, but it does not provide the independence signal this pass is designed to measure.

When the fresh reader fails, repair the **earliest missing relation**, not the prose around it. If the reader cannot locate where work originates, expose the source range/event without inventing a receiver of the same size. If it can name individual receivers but misses that they form one covering family, use a mathematically licensed enclosure/bracket/alignment to make the family-level object perceptible. If it cannot see why one domain object maps to another, expose that correspondence geometrically; if it cannot see multiplicity, keep one identity fixed across the repeated containers/states; if it only misses a standard prerequisite, add the smallest support label rather than expanding the figure into a tutorial.


## Multi-object cross-panel identity pass

When the proof reuses several distinct semantic objects across panels, hidden identity metadata or repeated labels are not sufficient. If recovering the one-to-one mapping is itself part of the proof workload, **alignment alone is also insufficient**: render an explicit source-to-target connector for every required object pair, then use row/column alignment as a secondary channel that keeps those connectors easy to trace.

Connector salience must remain subordinate to the native structure. As a default at a ~1400 px editorial canvas, use about 0.8–1.2 px strokes and roughly 0.35–0.55 opacity, or equivalently keep the connector clearly thinner/lighter than ordinary structural branches and far below a highlighted spine. Use small endpoint marks; avoid large arrowheads, saturated heavy strokes, or opaque bands unless direction itself is the proof-critical variable.

Route the shortest smooth path that preserves readability. Cross native structure only when the direct mapping would otherwise be unclear, and lower stroke contrast rather than replacing an important mapping with a panel-level arrow. If the mapping is merely decorative/supporting rather than a visible inference obligation, shared alignment or a short boundary guide may still be enough.

Regression locators should resolve to each concrete object occurrence, and rendered-output QA must check both directions: the mapping must be recoverable at user scale, while the connector layer must not become more salient than the mathematical objects it relates.
