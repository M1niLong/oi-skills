# Visual modality and surface selection

Read this when a **verified** explanation might benefit from a visual or when the user explicitly asks for one. Before this file, run Phase A of `visual-proof-program.md` and freeze the reader gap / Aha Contract from verified semantics. This file then owns the upstream decisions that change **what semantic content may be shown, how much of it should be shown, and whether text / a tiny witness / a fuller visual should win**. After admission, return to Phase B of `visual-proof-program.md` before `visuals.md`; representation must consume both the admitted surface and the compiled proof program rather than reopening them.

## Contents

1. Lock the request, verified target, and Reader-Aha Contract
2. Build the visual surface contract
3. Search text / tiny / fuller candidates
4. Run modality competition against the target inference
5. Freeze the admitted visual contract
6. Recheck leverage and aha after rendering

## 1. Lock the request, verified target, and Reader-Aha Contract

Read `intent`, `scope`, `shared_state`, and `visual_requirement` from the task contract.

- `visual_requirement=optional`: the final answer may contain no figure.
- `visual_requirement=required`: the user explicitly asked for a diagram/visual/figure. Text remains a comparison baseline but cannot be the final sole output unless the host cannot render any faithful visual.

Presence and scope are different axes. `visual_requirement` says whether some visual must survive; `scope` and the user's wording say **which claim is allowed to become the visual target**. A downstream renderer must not widen a local question into a whole-solution poster.

Before comparing modalities, consume Phase A of `visual-proof-program.md`. Keep its `allowed_prerequisites`, `reader_gap`, `likely_wrong_model` when relevant, `target_inference`, and Visual Inference Obligations fixed while selection runs. Selection may decide that text/tiny/full is the better medium, but it may not quietly replace the intended aha with an easier-to-draw fact.

Then bind only verified semantic material:

- `visual_question`: the one mathematical question the candidate should make easier;
- `target_nodes`: the verified typed-spine / recovered-certificate nodes needed to answer it;
- `reconstruction_cost`: what topology/order/motion/correspondence/accounting the reader would otherwise have to simulate;
- `native_relation`: the relation a visual medium could carry directly, such as a cut, overlap, containment, state delta, aligned correspondence, recursive interface, or charging map;
- `text_baseline`: the shortest dependency-closed textual explanation that closes the same relation.

For a fresh solve, use already-verified typed-spine nodes. For a local follow-up to a previously surfaced nonstandard claim, run `follow-up-recovery.md` first. An earlier compressed sentence is only a locator, not proof material. If verification corrects the earlier claim, the corrected claim becomes the target; no visual layer may fossilize the old one.

When the user names an exact point (`为什么这里...`, `这个式子怎么来的`, `为什么只枚举这些`, `画图解释这一点`), bind that point directly. When the user asks only `画图解释` / `画个图` / `可视化一下`, prefer the smallest verified nonstandard hinge / adapter / proof relation with the highest reconstruction cost; do not default to the first chronological step or easiest drawable object.

For a local question also record:

- `stuck_question`;
- `decisive_contrast`: the smallest pair/sequence of states that resolves it;
- `minimum_objects`: the fewest objects needed for that contrast to be valid;
- `residual_text`: what still needs one short sentence outside the visual, if anything.

If the user explicitly proposes a tempting alternative (`为什么不是 X`, `我觉得这里应该是...`, `这个不等号是不是反了`), consume the verified counterfactual/discriminator from `follow-up-recovery.md` (or the current verified solve) and make it part of the target contract rather than leaving it to the renderer:

- `tempting_state`;
- `valid_state`;
- `discriminator`: the first verified condition on which they differ.

The admitted visual must expose that discriminator. A correct-only picture is not an acceptable substitute for a requested wrong/right contrast.

## 2. Build the visual surface contract

Before choosing a primitive or layout, select the **semantic surface** the visual is allowed to contain. This is the visual analogue of surface selection in prose.

Classify candidate content into:

- `primary`: the one relation/witness that directly answers the current question;
- `support`: only definitions/guards needed to interpret the primary relation correctly;
- `closure`: downstream consequence, implementation detail, recap, or later formula that is true but not needed to see why the primary relation holds.

Keep the primary plus dependency-required support. Omit closure by default for a local question. A fuller visual may include a later consequence only when it is itself part of the requested visual dependency chain.

Also freeze these upstream constraints:

- `reader_aha_contract`: the Phase-A target inference, reader gap, visual/textual/prerequisite obligations, and caption-ablation targets;
- `authority_need`: `exact` | `schematic` | `mixed`. Use `exact` when correctness depends on concrete cells, coordinates, edges, endpoint conventions, states, capacities, visit order, or incidences; use `schematic` only when small positional variation cannot change the claim; use `mixed` when exact and schematic panels are both useful and their boundary is explicit.
- `persistent_identities`: recurring objects whose semantic identity must survive across panels/views;
- `forbidden_implications`: tempting stronger claims, quantitative cues, or shortcuts the visual must not suggest;
- `dependency_chain`: if several visual relations are genuinely necessary, their semantic order;
- `proof_bottleneck`: for a fuller proof/complexity visual, the highest-reconstruction-cost edge in that chain;
- `factor_or_term_provenance`: when a final complexity expression is part of the requested visual, **inherit** the resource-composition provenance from the typed semantic spine: exact source node for each factor/term plus the verified aggregation operator. Do not derive this in the visual layer.

Do **not** choose color, glyphs, arrow style, panel geometry, or a concrete visual primitive here. Those are representation decisions in `visuals.md`. The upstream contract should be stable even if the renderer later changes from a tree to a cut view, or from a full poster to a smaller admitted witness.

## 3. Search at three granularities

Keep these representation candidates in competition:

### Text candidate

Use the `text_baseline`. This is the reference decoding cost; a visual must remove reconstruction work rather than merely look polished.

### Tiny-witness candidate

Preserve exactly one domain-faithful native relation from the surface contract: one tree cut, interval overlap, before/after transition, gap crossing, source/target correspondence, stack event, etc. Rebuild around the witness; do not shrink a whole-solution poster mechanically.

### Fuller-visual candidate

Admit this only when one witness is insufficient because the selected semantic surface contains several **dependent visual relations** that benefit from staying visible together. Typical shapes are `local bound -> verified receiver/cover -> multiplicity`, recursive interface plus external correspondence, or a state sequence whose persistent identities matter across transitions.

A fuller visual is not automatically better because it contains more of the proof. If the second panel is only closure text or a routine definition, it does not justify the fuller candidate.

## 4. Modality competition

Compare candidates by **reconstruction saved versus decoding introduced**. Do not assign fake numeric scores.

Use these counterfactual tests:

- **aha-target:** does the candidate make the frozen `target_inference` easier to reconstruct, or merely place correct facts around it? A candidate that cleanly displays setup but leaves the reader gap untouched does not win.
- **text-substitution:** if replacing the candidate with the text baseline adds almost no mental simulation, prefer text when visuals are optional; when visuals are required, prefer the smallest faithful witness rather than a poster.
- **native-relation:** can the viewer point to the decisive topology/order/motion/correspondence/accounting relation that would otherwise need mental simulation? If no candidate can, text is the natural baseline winner.
- **granularity:** does the fuller candidate expose a second necessary visual dependency that the tiny witness cannot? If not, prefer tiny.
- **caption dependence:** if the candidate only becomes meaningful after paragraph-sized prose, demote it or redesign the candidate before admission. For a Phase-A `visual` inference obligation, a caption that simply states the claim is not evidence that the candidate closes the reader gap.
- **correspondence cost:** stable alignment, enclosure, or visible motion can justify a visual when it removes a real matching task.
- **reader contract:** in `log/brief`, large-figure decoding cost is higher; in an explicit local visual request, a tiny witness may be the complete answer.

Selection outcomes:

- `optional + text wins` -> emit no figure;
- `optional + tiny wins` -> admit only the tiny witness;
- `optional + full wins` -> admit the fuller visual;
- `required + text baseline wins` -> satisfy the request with the smallest faithful visual candidate, normally tiny;
- `required + full wins` -> admit the fuller visual.

## 5. Freeze the admitted visual contract

When a visual wins, freeze a compact **Admitted Visual Contract**. Then return to Phase B of `visual-proof-program.md` and compile the Visual Proof Program before `visuals.md`:

- `candidate_class`: tiny | fuller;
- `reader_aha_contract`: allowed prerequisites, reader gap, target inference, visual inference obligations, and caption-ablation targets;
- `visual_question` and `target_nodes`;
- `primary` and required `support`; omitted `closure`;
- `native_relation` and `reconstruction_cost`;
- `authority_need`;
- `persistent_identities`;
- `forbidden_implications`;
- `decisive_contrast` and, when relevant, `tempting_state / valid_state / discriminator`;
- `dependency_chain`, `proof_bottleneck`, and `factor_or_term_provenance` when applicable;
- `text_baseline` for the later leverage recheck.

After this handoff, Phase B of `visual-proof-program.md` owns the **reader-facing inference sequence**: proof steps, persistent identity bridges, visible deltas, salience, and caption-ablation obligations. `visuals.md` may then choose primitives, visual channels, medium, typography authority, and scene-graph realization, but it may **not** silently widen the semantic surface, change the target, reorder the proof into unrelated topical panels, add closure merely to fill space, or invent a proof relation absent from the contract/program. `visual-layout.md` owns measured placement/routing/rendering. If the contract/program is insufficient or inconsistent, return upstream instead of improvising downstream.

## 6. Reversible visual commitment

Visual commitment remains provisional until the actual pixels are reviewed. After representation search, scene-graph construction, constraint layout, color/typography realization, rendering, and Pixel QA, compare the **actual final candidate** again against the text baseline and the smallest plausible witness.

Ask:

1. Did the final geometry still carry the admitted native relation, or did captions/labels take it back?
2. Did the final pixels still realize the frozen `target_inference` and Visual Proof Program, including any persistent identity bridge, or did the figure become a clean infographic of adjacent facts?
3. Did a fuller visual acquire enough setup, formulas, legends, or panels that the tiny witness is now faster?
4. Did rendering hide the intended delta/correspondence/accounting relation so that the visual no longer saves reconstruction?
5. Did any omitted closure creep back into the final image and compete with the primary relation?
6. For optional visuals, would deleting the figure make the answer essentially no harder to reconstruct?

Allow only downward revision in this recheck:

- full -> tiny;
- full -> text when optional;
- tiny -> text when optional.

Do not oscillate by re-expanding a demoted candidate in the same pass. For `visual_requirement=required`, demotion stops at the smallest faithful visual; it cannot silently become text-only.

This post-transform leverage recheck prevents a useful visual idea from being polished into a diagram-shaped form of prose.
