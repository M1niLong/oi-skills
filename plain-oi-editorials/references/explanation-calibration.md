# Reader-facing explanation calibration router

This is the **router** for a structure-only, multi-author explanation corpus used by normal `brief/short/full` editorials. It is not a wording corpus and never supplies mathematical facts. Use it only after verified semantics, the route thesis, and explanation peaks are frozen.

Flamire contributes stable post-contest compression; YamadaRyou / 山田リョウ contributes explicit blocker -> diagnosis -> direction-change traces, including routes he learned elsewhere but rewrote in his own words. Mathematical authorship and prose authorship are separate: a self-written retelling is valid explanation/style evidence even when the algorithm was learned from another editorial.

## Runtime routing

Match the **cognitive role of the selected peak**, never the topic/algorithm/problem name. Then read only the linked leaf needed for that role.

- changing what object/axis/output is represented -> [representation and observables](explanation/representation.md)
- quotient state, forgotten history, sufficient coordinates -> [compression and sufficiency](explanation/compression-sufficiency.md)
- shrink candidate/state families by dominance/parameters/extremes -> [search collapse](explanation/search-collapse.md)
- a nearly-working route fails at a concrete interface -> [direction change and interface repair](explanation/direction-change.md)
- necessary conditions, optimum shape, constructive sufficiency -> [construction and characterization](explanation/construction-characterization.md)
- GF/transform/polynomial manipulations or algebraic interfaces -> [algebraic interface](explanation/algebraic-interface.md)
- expensive repeated work becomes cheap only globally -> [amortization and saturation](explanation/amortization.md)
- the right state is discovered by brute force/minimization/computation -> [empirical state discovery](explanation/empirical-discovery.md)

At `brief`, normally read **one leaf and only 1--2 exemplar records inside it**. At `short`, use at most two leaves. `Full` may use more only when distinct closure-frontier jumps require them. `Log` skips this bank by default.

The authority order stays: `verified semantic spine -> presentation spine -> selected explanation exemplar(s) -> contestant-surface calibration`.

## Selection rule

Prefer an exemplar whose **failure/bridge shape** is closest, but never import its mathematics. If no exemplar matches cleanly, explain directly from the current presentation spine. Similar topic names are negative evidence for routing: do not choose an exemplar merely because both problems use DP, flow, FWT, trees, or generating functions.

## Anti-imitation / contamination rules

- Leaf entries are distilled structural observations, not text templates.
- Do not quote signature wording, jokes, fillers, or source-specific notation.
- Do not fetch a listed source during a closed-evidence solve.
- Do not let a source solution substitute for local verification.
- A failed approach may appear in output only if it corresponds to an authentic direction-change trace or an objective obstruction in the final semantics.
- Explanation calibration buys a missing causal/sufficiency bridge, not extra tutorial length.
