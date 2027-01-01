# Presentation spines

Use this only after the typed canonical mathematical spine is fixed and Select/Compress has produced a dependency-closed semantic subgraph for the requested reader contract. This file controls the **surface representation before prose** for every substantial presentation mode. It must not change the algorithm, invent false discovery, or add mathematical facts not already verified.

The purpose is to prevent Render from receiving a flat list of solution phases and then manufacturing presentation structure afterward. A surface transition is a **projection of selected semantic nodes/obligations**, not free-form planning prose. Keep an internal binding from every live problem / blocker / move / reason / payoff / delta to the selected semantic node(s) that justify it; literal IDs are unnecessary, but the binding must be unambiguous.

## Normal editorial: route thesis + reader trajectory

A normal editorial needs both a **global route thesis** and local reader-facing transitions. The thesis is the one compact statement of what the whole route is doing to the problem: the main representation change / compression axis / reversal that turns the original search into the final algorithm. It is an internal organizing object, not a mandatory opening sentence. Several local transitions may serve the same thesis.

Before prose:

1. freeze a `route_thesis`: the smallest global transformation chain that makes the chosen route recognizable;
2. identify the few **explanation peaks** where a strong reader must genuinely change mental model;
3. arrange the remaining selected bundles around those peaks into a reader trajectory.

A local transition may carry:

- `known_before`: what the intended reader can already use;
- `live_problem`: the concrete obstacle or missing interface that makes a move useful now;
- `move`: the selected definition / observation / reformulation / lemma / state / action;
- `local_reason`: the cheapest selected certificate when the move itself is not obvious;
- `payoff`: what becomes simpler, smaller, decidable, representable, or maintainable;
- `next_live`: the next unresolved obstacle when another transition is needed.

These fields are **optional internal roles, not six slots that every paragraph must fill**. A low-jump transition may be only a direct statement. Several transitions may merge. The route thesis, not repeated local causal phrases, supplies the global coherence.

### Semantic salience is not typographic salience

The presentation spine decides **what deserves explanation and which facts belong to one cognitive phase**. It does not decide whether an equation becomes a display block, a standalone paragraph, a heading, or any other visual interruption. An `explanation_peak`, `hinge`, `bridge`, or `direction_change` is semantically important; that importance must not be translated automatically into larger typography.

Before Render, group selected transitions into a small set of `cognitive_phase` bundles. Surface realization should normally keep one phase visually continuous unless a formula genuinely needs spatial reading. Several important formulas may still belong inline inside one prose unit. The later Surface Compaction pass owns the final visual boundaries.

### Authentic direction-change edges

Solve may optionally provide a verified `direction_change_trace` from `direction-change-reasoning.md`. When its repaired move survives surface selection and is an explanation peak, `live_problem` may be grounded in that trace's concrete blocker and `move` in the verified repair. This is the preferred way to explain why a strong contestant would change direction: name the exact interface that failed, then the property the new viewpoint makes local/determined/monotone/sparse/composable.

The trace is **provenance, not proof**. Mathematical claims still come from the selected semantic spine. If no authentic trace exists, use only the objective mathematical obstruction visible from the final route; do not invent a failed attempt, fake contest chronology, or retrospective “we tried X and failed” story.

### Setup with delayed payoff

Do not force every useful lemma or definition to pay off immediately. A move may be a `setup` when it establishes a language, closure property, canonical object, or invariant that several later steps will reuse. Such a setup is legitimate when its future use is concrete and near enough that the reader can understand why it is being prepared. Record `future_use` instead of inventing a fake immediate payoff.

Reject only **floating setup**: a fact introduced because it happens to be next in proof order, with neither a current obstruction nor an identifiable later role. A sentence such as “本题最关键的性质是……” is still not motivation by itself.

### Cognitive jumps and explanation peaks

Do not measure difficulty by node count. Mark a transition as a cognitive jump when it asks the reader to do at least one of these:

- `representation_shift`: replace the original objects by a qualitatively different model;
- `information_compression`: quotient many possibilities into a smaller state;
- `sufficiency`: accept that the compressed state has forgotten nothing needed later;
- `search_collapse`: reduce a large choice/event family to a small or structured one;
- `direction_change`: reverse time/order/optimization direction or reinterpret the process from another side;
- `enumeration_axis_change`: enumerate a different witness/extremal object so a previously free boundary becomes determined;
- `sufficiency_upgrade`: strengthen a necessary/partial characterization until it drives a construction or complete equivalence;
- `interface_repair`: redesign a state/order specifically because the previous interface did not compose/reuse within the required bound.

Boundary/tie details can be proof-critical without being an explanation peak; keep them exact but do not automatically spend prose on them. Likewise, **routine correctness of a standard engine, a textbook recurrence transition, or a routine asymptotic bound is not an explanation peak merely because the semantic spine contains a certificate for it**. Those certificates protect correctness; they do not automatically buy reader-facing prose.

For `brief`, a standard route may legitimately have **zero explanation peaks** beyond the route thesis. For a genuinely nontrivial route, normally choose only **2--4 explanation peaks**. This is a soft reconstruction budget, not a word-count rule: if more than a few peaks seem necessary, first try to bundle related jumps under one route-thesis phase or reconsider the representation. All decisive problem-specific hinges still need to be recoverable, but several hinges may share one explanation peak instead of receiving separate mini-explanations. Never manufacture a peak just to justify a standard BFS/DP/Fenwick/DSU/topological-order transition.

### State/object semantic sufficiency

Whenever a compact state or quotient representation deliberately discards information, establish its semantic job before relying on update formulas. The reader should be able to recover:

- what family of possibilities it summarizes;
- what information is kept;
- what information is forgotten;
- why the forgotten part can no longer affect future decisions.

For a repeated process (DP / greedy / sweep / bit scan / dynamic maintenance / iterative construction), also make clear what is already fixed versus still free before the first nontrivial update. This can be one sentence; it is not a demand for a formal invariant paragraph.

### Length behavior

- `log` is the deliberate exception: it may skip the thesis explanation and most reader trajectory, exposing mainly recall anchors.
- `brief` protects the route thesis and the small explanation-peak set. It should not narrate every transition's motivation/payoff separately.
- `short` keeps the same thesis/peaks and additionally makes the non-routine implementation frontier feel like a consequence of them.
- `full` closes every problem-specific branch, but still follows the same thesis rather than degrading into a theorem list.

The trajectory is explanatory necessity, not fake discovery history. Do not invent failed attempts or rhetorical questions merely to make a `live_problem` visible.

### Calibration boundary

The route thesis and explanation peaks are semantic/presentation decisions and must be frozen **before** reader-facing explanation exemplars influence wording. After they are frozen, structure-only explanation calibration may help decide how a selected peak is locally bridged -- for example whether to expose the old bottleneck before a state redesign, or whether a compressed state needs one sufficiency sentence before its recurrence. It must not create a new peak, change dependency order, add a lemma, or fabricate a discovery path. Contestant-surface calibration comes later still and controls terseness/rhythm rather than explanation necessity.

## Progressive Hint

Convert the selected bundles into a **reader-state spine**. Each transition has four semantic fields:

- `known_before`: what the reader can already use;
- `blocker`: the single live obstacle that prevents the next step, bound to the selected semantic node/obligation that is not yet available;
- `unlock`: the smallest verified clue / lemma / reformulation that removes that obstacle, bound to the selected semantic node/certificate that supplies it;
- `known_after`: the new state created by the unlock, including the next blocker when one is exposed.

Do not build the ladder by taking a finished editorial and cutting it into Hint-sized chunks. A Hint exists because there is a live blocker, not because another paragraph remains to be revealed. A definition plus its immediate observation/consequence may be one unlock when they answer the same blocker. Render may paraphrase the blocker, but must not weaken a concrete blocker into a vague prompt that loses the semantic distinction carried by its bound node.

## O&C

Convert the selected bundles into a **shared-state interaction spine** before assigning prose to speakers. Each transition has:

- `shared_before`: facts both contestants currently accept;
- `live`: one concrete proposal, defect, uncertainty, missing condition, or opportunity currently on the table, bound to the selected semantic node/obligation that makes it live;
- `move`: one verified contribution that reacts to `live` -- e.g. propose, test, object, counterexample, localize a failure, refine a condition, repair a representation, prove a needed local fact -- bound to the selected fact/certificate/obligation discharge it contributes;
- `delta`: exactly what changes in the shared mathematical state because of that move, bound to the semantic nodes that become established;
- `next_live`: the next unresolved selected node/obligation, if the selected content still needs one.

Build these transitions from the selected semantic dependencies, guards, proof obligations, and live obstructions, **not from solution-section labels** such as reduction / construction / proof / complexity. Speaker identity is assigned only after the transition sequence is coherent. A speaker owns a move, not a phase of the editorial.

Consequences:

- Consecutive turns must be linked by mathematical state: a later move reacts to something that is already live.
- Either speaker may speak twice in a row; turn alternation is not structural.
- Unequal contribution sizes are fine. Do not balance word count.
- Both peers should normally own at least one state-changing move in a nontrivial complete O&C, but never invent a mistake or disagreement solely to force symmetry.
- A generic request such as "然后呢？" or "为什么？" is not itself a transition unless the bound `live` genuinely has no more specific semantic content. If the typed spine exposes a concrete obligation (for example an incoming-edge preservation case, legality condition, or missing state), surface that vulnerability instead of erasing it into a generic proof prompt.
- Speaker assignment is **total over emitted O&C prose**: every emitted mathematical sentence belongs to one transition and therefore to one contestant move. There is no free narrator channel unless the user explicitly asks for mixed dialogue+narration.
- Routine implementation / complexity consequences that do not create a new blocker should normally remain inside the current speaker's transition or be omitted at brief length, rather than becoming a new turn or an unlabeled narrator tail.
- Stop when the selected mathematical obligations are resolved. Do not create a recap turn just to give the other speaker the last word.

## Why this layer exists

The typed canonical mathematical spine answers **what is true, under what conditions, and what verifies the nontrivial parts**. The presentation spine answers **what information state makes the next utterance necessary**. For normal editorials this means a reader-facing causal trajectory; for Hint/O&C it means explicit blocker/shared-state transitions. Render must write from the presentation spine, not re-segment the canonical mathematical spine on the fly.
