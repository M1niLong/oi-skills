# Mandatory rendered-output visual QA

This gate applies whenever the task creates or changes an editorial visual, scene, visual compiler, visual ABI, layout policy, or rendering policy. It is **mandatory**, not advisory.

## Completion contract

A visual is final iff all three layers pass:

1. **Mechanical QA** — compile succeeds; no unintended clipping/overflow/collision; semantic references resolve; layout/selection assertions pass.
2. **Semantic QA** — proof-critical identities, premises, inference bridges, conclusions, omissions, and cross-panel correspondences are represented as intended.
3. **Rendered-output Visual QA** — the agent has visually inspected the **latest rendered PNG itself** and found no material visual defect.

SVG source, DOM inspection, geometry dumps, compiler diagnostics, and passing tests are evidence for layers 1–2. They never substitute for layer 3.

## Mandatory state machine

`DRAFT -> RENDERED -> MECHANICAL_PASS -> VISUAL_REVIEW`

At `VISUAL_REVIEW`:

- `PASS -> FINAL`
- `FAIL -> REPAIR -> RENDERED`

Never jump from compile/test success directly to `FINAL`.

For ordinary autonomous repair, iterate up to four render-review-repair rounds unless the user explicitly asks to continue until satisfactory. If material defects remain after the allowed rounds, report `visual QA unresolved`; do not relabel the latest draft as PASS.

## Hard prohibitions

The agent MUST NOT say or imply that a figure is improved, clean, readable, polished, correct-looking, or PASS unless it has inspected the latest rendered PNG after the claimed change.

Do not approve a new architecture merely because the ABI or tests are cleaner. A previously-good visual region becoming visibly worse is a regression and therefore FAIL.

## Review checklist

Inspect the whole image at normal viewing scale, then inspect proof-critical regions closely. Check at least:

- **First-glance structure** — a tree reads as a tree, an axis as an axis, a graph as the intended relation rather than as layout scaffolding.
- **Proof causality** — every important conclusion has visible premises and a readable inference bridge; no complexity label floats free of its evidence.
- **Identity/correspondence** — the same proof object is recognizable across panels/channels; different channels state what they encode instead of duplicating ambiguous labels.
- **Containment/scope** — brackets, halos, envelopes, subtree regions, windows, and ranges actually correspond to their semantic footprint and have unambiguous label attachment.
- **Collision/clearance** — formulas, labels, nodes, edges, boundaries, arrows, and panel borders do not visually interfere.
- **Text/math rhythm** — inline/display/node/chip math has natural scale, baseline, padding, and hierarchy.
- **Visual hierarchy** — proof-critical evidence dominates helper captions and decorative structure.
- **False implication** — spacing, equal gaps, solid connections, alignment, color, or enclosure do not imply a mathematical fact that is not known. Ordinal channels must not look metric.
- **Regression** — compare with the latest stable/reference artifact when one exists. New semantic/animation metadata is geometry-preserving by default and must not silently degrade an already-good region.

## Caption-ablation check

For every primary visual inference, mentally remove helper captions/explanatory prose and ask whether the main relationship still reads from the visual encoding. Captions may name or disambiguate; they must not be the only place where a proof premise exists.

A primary visual inference fails caption ablation when removing helper text makes any premise, correspondence, or bridge disappear.

## Repair policy

On FAIL, identify the defect at the correct layer:

- bad semantics -> repair the verified scene/inference model;
- bad representation -> change visual channel/primitive;
- bad geometry -> repair layout/routing/enclosure locally;
- bad text/math -> repair Rich Text measurement/style;
- regression caused by semantic enrichment -> restore the stable geometry and keep semantic metadata attached without re-layout.

Prefer the smallest repair that addresses the visible defect. Do not invent a new universal architecture from one bad picture.

## Compiler/release benchmark rule

For every visual-architecture/compiler release:

1. run affected mechanical/semantic tests;
2. regenerate the current Hard Problem complexity benchmark through `cli.mjs / compile_semantic.mjs -> compile_v2.mjs`;
3. export matching SVG and PNG;
4. visually inspect the PNG using this checklist;
5. repair and repeat until PASS;
6. surface the latest PNG in the response and attach both the matching PNG and SVG.

A release with a visibly failed benchmark is unfinished even if all automated tests pass.
