# Visual proof program: reader gap -> aha contract -> visible inference sequence

Read this for any proof/complexity/invariant visual whose value depends on helping a reader **infer** something, not merely seeing the same facts arranged cleanly. It sits around visual selection:

- **Phase A (before selection):** model the allowed reader state and freeze the `Reader-Aha Contract` that `visual-selection.md` must optimize for.
- **Phase B (after a visual is admitted):** compile the admitted semantic surface into a `Visual Proof Program` before `visuals.md` chooses glyphs or a scene graph.

This layer owns the reader-facing inference path. It does not rediscover mathematics, choose final coordinates, or repair collisions.

## Contents

1. Phase A: reader gap and misconception model
2. Phase A: aha contract and visual inference obligations
3. Phase B: compile the Visual Proof Program
4. Persistent identity and cross-panel bridges
5. State-change operators and causal geometry
6. Caption ablation and proof-to-ink density
7. Salience and blind-reader acceptance
8. Return paths and safety controls

## 1. Phase A: reader gap and misconception model

Start only from verified semantic-spine nodes / recovered certificates. Record the smallest reader model that matters for the current request:

- `allowed_prerequisites`: standard facts the intended reader may already know;
- `reader_knows`: problem-specific facts already established in the conversation;
- `reader_gap`: the first nonstandard relation the reader is expected not to be able to reconstruct cheaply;
- `likely_wrong_model`: a tempting but incorrect interpretation when one is relevant;
- `first_missing_inference`: the exact bridge prose would otherwise have to supply.

Do not turn this into a tutorial syllabus. The purpose is to locate the **one reconstruction burden** a visual may remove.

For a simple local witness, this may be one line. For a fuller charging/complexity proof it may be a short chain such as:

`work source -> actual receiver -> family cover -> same receiver identity -> multiplicity/progress -> final factor`.

If the reader gap cannot be stated from verified semantics, return upstream. Do not let the picture become a discovery mechanism.

## 2. Phase A: aha contract and visual inference obligations

Freeze one **Aha Contract** before modality competition:

- `target_inference`: the sentence the reader should be able to say after looking at the visual, in its own words;
- `reader_should_see`: the relation/change/correspondence that must be perceptible without reconstructing it from a caption;
- `reader_may_read`: tiny support labels/formulas that name already-visible objects or close a routine algebraic consequence;
- `reader_must_not_need_caption_for`: proof relations that must be carried by geometry, repeated identity, alignment, containment, motion, or another native visual channel;
- `success_reconstruction`: what a first-pass reader must recover to count as the intended aha rather than theorem parroting.

Then classify every non-routine proof edge in the admitted candidate as a **Visual Inference Obligation (VIO)**:

- `visual`: the figure itself must make this edge recoverable;
- `textual`: one short sentence/formula may carry it because visualizing it gives little leverage;
- `prerequisite`: the target reader is allowed to know it already.

Each `visual` VIO must contain:

- `claim`;
- `visible_evidence` required to support the claim;
- `persistent_identities` needed to follow it;
- `forbidden_caption_substitute`: wording that would merely state the result instead of visualizing it;
- `ablation_test`: what text can be hidden while the intended relation should still be recoverable.

Example for amortized doubling:

- claim: the same receiver point can be charged only logarithmically often;
- visible evidence: keep one exact point `q` alive across successive receiver containers and show container scale growing by at least `2x` between charge events;
- fail: draw unrelated nested boxes next to a new red point and write `O(log n)`.

The Aha Contract constrains selection. It must not yet choose a triangle, panel size, color, or coordinates.

## 3. Phase B: compile the Visual Proof Program

After `visual-selection.md` admits `tiny` or `fuller`, compile the admitted surface into a **Visual Proof Program (VPP)** before building a scene graph.

A VPP is an ordered inference program, not a list of things to draw. Each step should contain:

- `proof_edge`: which verified dependency / VIO this step realizes;
- `reader_action`: what the eye is expected to compare, follow, group, or observe changing;
- `input_identities` and `output_identities`;
- `visible_delta`: what becomes newly inferable after this step;
- `caption_role`: `name-only | routine-closure | none`; never `proof-substitute` for a visual VIO;
- `salience`: primary / support;
- `bridge_to_next`: the identity, alignment, repeated frame, or transform that makes the next step feel causally continuous.

Useful VPP operators include:

- `expose-source`;
- `map/correspond`;
- `group-as-family`;
- `follow-same-identity`;
- `before->after`;
- `repeat-event`;
- `scale-grow`;
- `move-cut/frontier`;
- `contrast-counterfactual`;
- `zoom-out-to-family` / `zoom-in-to-one-member`;
- `aggregate-to-bound`.

Panels, when needed, should normally correspond to **inference steps**, not to topical buckets such as “definition / recurrence / complexity”. A one-step proof remains one witness; do not manufacture a storyboard when one relation is enough.

For a fuller proof visual, require one obvious causal path through the VPP. If the proposed program is merely `show setup; show objects; show conclusion`, return to representation planning: that is an infographic outline, not a visual proof program.

## 4. Persistent identity and cross-panel bridges

A proof often becomes hard to follow because the figure silently swaps from one abstract object to another. Treat identity continuity as a first-class contract.

For every `persistent_identity`, record:

- where it is introduced;
- which VPP steps it survives;
- which visual attributes must remain stable (label, color when auxiliary/allowed, shape, baseline, relative frame);
- which attribute may change because that change is the proof point.

When a later panel reasons about an object introduced earlier, do not respawn an unrelated generic copy. Use an explicit **identity bridge**: repeated exact glyph/label, carried alignment, a visible continuation cue, or a transform that makes “same object, new context” immediate.

For repeated-state / amortization visuals, anchor the tracked identity in a **domain-real source object before abstraction begins**. For example, if a later doubling witness follows a receiver point `q`, first show `q` inside one actual verified receiver `R_i`; only then may the program lift that same `q` into simplified repeated containers. A generic `q` that first appears inside the abstract multiplicity panel is identity discontinuity even when the later boxes are correct.

A cross-panel bridge is required whenever a first-pass reader could reasonably ask “where did this `q` / interval / frontier / receiver come from?”.

Do not over-interpret identity: if only a type/class persists, say so. Never imply the same concrete object when the proof only needs another member of the same class.

## 5. State-change operators and causal geometry

Prefer geometry that demonstrates **change or causality** over static object inventory.

For a dynamic/nonstandard edge, ask whether the VPP can expose:

- before -> after;
- one event -> next event;
- source -> mapped receiver;
- member -> containing family;
- one charge -> the next possible charge for the same identity;
- tempting state -> discriminator -> valid state.

The reader should be able to point to what changed and why that change implies the next proof edge. A static panel with several correct labels is insufficient when the actual hinge is temporal/repeated.

For complexity proofs, make resource composition causal. A final factor such as `log n` should be visually downstream of its multiplicity/progress witness, not a detached footer entry.

## 6. Caption ablation and proof-to-ink density

Before scene-graph construction, run **caption ablation** on every `visual` VIO:

1. hide the sentence that states the intended conclusion;
2. keep only short object names / formulas allowed by `reader_may_read`;
3. ask whether the relation is still visible from native geometry and identity continuity.

If not, redesign the VPP. Do not patch it by making the caption longer.

Also run a qualitative **proof-to-ink / inference-density** check:

- what non-routine inference does each major visual region buy?
- could the same region be replaced by one short sentence with almost no additional reconstruction?
- is a large setup panel consuming more area than the proof bottleneck?

Low-density setup/closure should be compacted or returned to text. Do not assign fake numeric scores; use the comparison to remove decorative or summary-heavy regions.

## 7. Salience and blind-reader acceptance

Before final rendering, predict the **5-second glance answer**: if a reader only registers one relation, which one should it be? That relation should normally be the proof bottleneck / target inference, not setup notation or the final Big-O formula.

After Pixel QA, `visual-render-training.md` may run the independent fresh-reader pass. Separate two questions:

- **glance salience:** what does the reader think the picture is mainly proving?
- **reconstruction:** can the reader recover the VPP chain and identify the first missing inference?

A mathematically correct, collision-free figure still fails the explanation architecture when the reader sees a clean collection of facts but cannot reconstruct the causal chain without captions.

## 8. Return paths and safety controls

Route failures to the earliest responsible layer:

- wrong reader gap / target inference -> semantic spine or Phase A here;
- wrong amount of visual surface -> `visual-selection.md`;
- missing causal step / identity bridge / visual VIO -> Phase B here;
- wrong primitive/channel -> `visuals.md`;
- collision/clearance/routing -> `visual-layout.md`;
- font/downsampling/z-order -> Pixel QA.

Safety controls:

- **Do not over-storyboard.** A tiny interval cut, one before/after swap, or one local tree witness may have a one-step VPP.
- **Do not visualise a standard prerequisite just to make the program longer.**
- **Do not duplicate proof edges across multiple panels unless repetition itself is the proof.**
- **Do not fabricate persistent identity.** Preserve one object only when the verified proof does.
- **Do not let Aha QA silently widen the mathematical claim.** Reader comprehension is evaluated against the same verified surface.
