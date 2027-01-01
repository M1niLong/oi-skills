# Representation search

Use this for substantial **solve/write** tasks after [semantic reduction](semantic-reduction.md). Its input is already a reduced semantic core from one chosen verified route. Its job is to choose the cleanest mathematical interface for that core, not to change routes or delete genuinely necessary semantics.

## Generate a few fact-only representations

When the core is nontrivial or several formulations are plausible, privately generate 2-4 equivalent fact-only representations. Do not draft prose. Try alternatives such as:

- a different state definition that makes transitions direct;
- one invariant or standard object instead of several dependent bookkeeping quantities;
- a direct structural condition instead of a threshold/crossing formulation when they are equivalent;
- a standard named primitive instead of custom machinery, when it does not hide the problem-specific bridge;
- notation aligned with the operations/query interface actually needed by the algorithm.

Do not manufacture variants for variety. Stop when one representation is clearly dominant or further variants do not simplify the conceptual interface.

## Choose by conceptual description complexity

Among **verified equivalent** representations meeting the required asymptotic bound, prefer the one an experienced contestant can reconstruct with fewer new conceptual commitments. Useful costs include:

- dependent auxiliary states/functions;
- independent lemmas needed only to decode the chosen state;
- extra case splits or boundary exceptions;
- stronger machinery or a more complicated query interface;
- one-use notation that only translates one intermediate quantity into another.

Do not minimize raw token count. A problem-specific conceptual bridge is not a cost to erase. A classic named fact/primitive has low cost when the target reader can reasonably recognize it.

Never use representation search to remove a distinction that survived semantic reduction. If a candidate only looks cleaner because it silently forgets a genuine state, choice, tie structure, or output requirement, reject it.

## External retrieval

Internal representation search must work on its own; do not make Represent depend on finding the original editorial. External material may contribute a candidate fact or representation only when lookup is genuinely needed under the task contract. Abstract and verify the mathematics locally. Put source metadata in the separate evidence ledger; never put source wording, URLs, paragraph structure, or stylistic phrasing into the canonical spine.

## Lock the typed canonical spine

After comparing representations, read [typed semantic spine](semantic-spine.md). Build that typed spine from the chosen representation instead of handing Write a flat fact list. In particular, encode nontrivial dependencies, guards, epistemic status, compact verified certificates, and operation/preservation obligations **before** Write begins.

The spine is still terse and mathematical. Do not annotate routine algebra for its own sake, include discarded representations/dead notation, or turn the schema into a verbose pseudo-editorial. Later surface selection may hide mechanical nodes, but it must not redesign or re-prove the mathematics.

## Diagnose the failing layer

When an output is bad, classify the earliest failure:

- **task-contract failure**: scope, method freedom, shared context, presentation, evidence access, or citation policy was wrong before solving/writing began;
- **solve failure**: the mathematical method is wrong/incomplete, or a materially better verified route was never considered when route competition was warranted;
- **reduction failure**: redundant distinctions/search/cases survived, or a genuine distinction was deleted;
- **representation failure**: the reduced core is right, but its state/notation/interface is needlessly awkward;
- **semantic-spine handoff failure**: the representation is right, but a needed dependency, guard, epistemic status, certificate, or operation obligation was not encoded before Write;
- **surface-selection/presentation failure**: the typed spine is right, but Write selected the wrong semantic subgraph or built the wrong discourse/state spine;
- **rendering failure**: the surface spine is right, but prose/serialization/source hygiene drifted.

Fix the earliest failing layer. Do not add a later-stage prohibition to hide an upstream contract, semantic, or presentation failure.
