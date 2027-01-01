# Blocker-driven direction-change reasoning

Use this during **Solve**, not prose polishing, when a serious route has real progress but one specific interface prevents correctness, composition, or the required complexity. A strong-contestant direction change should be causal: identify what is broken, then alter the viewpoint only enough to repair it.

This is a hypothesis generator, never mathematical authority. Every repaired route remains provisional and must cross `solution-selection.md` admission barriers.

## 1. Preserve the working core

Record privately:

- `working_core`: verified reduction/lemma/state still worth keeping;
- `target_interface`: the next operation/query/composition/construction/bound required;
- `blocker_signature`: the **first** reason that interface fails.

Do not discard a useful mathematical core because its first implementation is bad. Do not keep optimizing a core equivalence that is itself unproved.

## 2. Diagnose the first broken interface

Prefer one concrete signature over “this seems hard”. Common signatures:

- `uncontrolled_choice`: a transition depends on a choice whose future effect is not locally summarized;
- `future_dependency`: current value depends on the last/next unknown event or boundary;
- `history_explosion`: state remembers a whole history though future tests inspect only a quotient;
- `non_composable_state`: solved halves cannot merge because a boundary invariant is lost;
- `state_semantic_collision`: a counterexample shows two situations merged by the current state have different future possibilities;
- `bad_enumeration_axis`: fixing the obvious variable leaves another dimension free or makes monotonicity worse;
- `candidate_explosion`: too many survivors/transitions/cases remain;
- `complexity_factor`: one identifiable factor remains because reuse/monotonicity fails at a specific step;
- `operation_misalignment`: the representation makes the **frequent** update/query expensive even though another equivalent basis/factorization might trivialize it;
- `amortizable_churn`: local updates look expensive, but expensive events may permanently kill/merge objects or consume a bounded potential;
- `necessary_not_sufficient`: a clean condition has no construction/equivalence proof;
- `engine_adapter_mismatch`: the desired query family does not exactly match the named engine;
- `hard_problem_analogy_mismatch`: the problem resembles a known hard dynamic/general problem and generic machinery looks impossible; the missing question is what extra one-way/monotone structure this instance has;
- `output_overmodeling`: the route computes a stronger intermediate object than any final/future query observes;
- `formalism_interface_dead_end`: a transform/GF/closed form exists, but the next required coefficient/update/conversion remains too expensive;
- `partial_route_not_extensible`: a high-scoring/easy-subcase solution has no state coordinate that can absorb the missing parameter/constraint;
- `latent_finite_state`: constraints suggest bounded local memory, but the semantic quotient is not visible by inspection.

If several failures appear, repair the earliest one; later failures often disappear after representation changes.

## 3. Targeted repair families

Ask: **what could become determined, local, monotone, sparse, composable, observable, or constructible after one viewpoint change?**

- `uncontrolled_choice` -> reverse/dualize, condition on an extremal/canonical witness, or make the choice an output of the state;
- `future_dependency` -> reverse time/order so the future event becomes known;
- `history_explosion` -> quotient histories by the smallest statistic inspected by all future tests, then prove sufficiency;
- `non_composable_state` -> find the missing boundary invariant and include/preserve exactly it;
- `state_semantic_collision` -> use the counterexample to identify which forgotten distinction changes future legality/value; redefine the state around that distinction, not around a larger bag of data;
- `bad_enumeration_axis` -> enumerate a witness/extremum that **forces** the old free variable; test whether the remaining feasible family becomes interval/rectangle/monotone;
- `candidate_explosion` -> seek dominance, exchange, separation, parameter kernelization, canonical representatives, or an extremal parameter that subsumes all smaller ones;
- `complexity_factor` -> locate why reuse fails and redesign state/order around the parameter required for reuse;
- `operation_misalignment` -> factor/change basis/store a lazy exponent/difference/complement so the dominant operation becomes constant/simple, even if a rarer operation becomes slightly harder;
- `amortizable_churn` -> look for permanent deletion/merge/saturation, multiplicative slack decay, or a potential that drops by a constant amount per expensive event before inventing a faster primitive;
- `necessary_not_sufficient` -> find the smallest failure, strengthen around it, then actively search for matching/induction/exchange/traversal that constructs every object satisfying the condition;
- `engine_adapter_mismatch` -> change event/query representation until the standard primitive is exact, or abandon the engine;
- `hard_problem_analogy_mismatch` -> compare with the classic hard problem and list **extra restrictions here**: offline time, only insertions, suffix lifetimes, bounded degree, fixed topological order, small parameter, monotone weights, etc.; try to derive tractability from the difference;
- `output_overmodeling` -> write down the weakest observable required by the answer/future transition (preorder instead of full topology, orbit partition instead of group, convex envelope instead of full function, relevant coefficients instead of polynomial) and maintain only that projection;
- `formalism_interface_dead_end` -> return to the combinatorial semantics or transpose/raise the generating function so the required primitive is native; an elegant formula with the wrong interface is not a route;
- `partial_route_not_extensible` -> compare candidate subcase solutions by which invariant exposes the missing parameter. A simpler partial solution can be superior if it has an obvious extension slot;
- `latent_finite_state` -> first prove a locality/truncation bound, then enumerate reachable states / minimize automata / compute equivalence classes to conjecture the quotient; only afterward derive or verify a human semantic state.

A repair is cosmetic if it changes notation or names a technique without stating what newly becomes local/determined/monotone/sparse/composable/observable.

## 4. Strengthen vs weaken constraints deliberately

A useful special position/value can work in two opposite ways:

- **strengthen**: condition on an extremal/canonical witness until the global object has almost unique shape;
- **weaken locally**: choose an anchor that makes all cross-boundary constraints automatic, splitting the problem into smaller independent subproblems.

When a special-case characterization refuses to extend because an equality/tie belongs to both cases, do not merely add tie flags. Ask whether an extremal anchor can make the troublesome constraints irrelevant across a cut.

## 5. Use failed approaches only when failure exposes information

Useful retained edges look like:

- split point leaves endpoint motion adversarial -> enumerate extremal value position that forces the split;
- doubling loses level across the first half -> redefine jump so level survives composition;
- individual-operation multiset has a counterexample involving three operations across children -> redefine what one multiset element semantically represents;
- dynamic SCC resembles a generic hard problem -> identify suffix lifetime / one-way merging absent from the generic version;
- repeated multiplication by `(1+x)^k` dominates runtime -> store the exponent separately;
- full topology/order/group/function is hard -> ask whether the output observes only preorder/orbits/envelope;
- subset inclusion-exclusion has uncontrolled closure -> switch to an axis with canonical closure;
- a `k=0` method has no state dimension corresponding to `k` -> stop optimizing it and choose an extensible invariant;
- finite local behavior is suspected but state is opaque -> enumerate/minimize the finite automaton and inspect the quotient.

Do not retain unrelated dead ends or emotional diary detail. Learn the causal edge, not the chronology.

## 6. Verify the repaired route

After a repair proposal:

1. state the new invariant/state/equivalence in facts;
2. state exactly which blocker it removes;
3. recompute real state/event count and resource bound;
4. reopen every affected nonstandard correctness/interface obligation;
5. admit only through `solution-selection.md`.

Corpus resemblance never counts as a certificate.

## 7. Optional direction-change trace

When a blocker-driven repair genuinely contributed to the admitted route, retain a tiny trace **beside**, not inside, the mathematical spine:

- `working_core`;
- `blocker`;
- `repair_move`;
- `new_property`: what became local/determined/monotone/sparse/composable/observable;
- `status`: `verified` only after route admission.

This is provenance for presentation, not proof. If the final route was obtained directly, keep no trace and never reverse-engineer one from hindsight.

## 8. Reasoning-budget behavior

- `fast`: at most one targeted repair when an obvious blocker exists;
- `normal`: before spawning an unrelated route, attempt one blocker-targeted repair if the current core is useful;
- `deep/extreme`: multiple routes may each get blocker diagnosis, but abandon a core when repeated repairs move the failure upstream or require unrelated patches.

The goal is not to simulate a contest diary. It is to spend search effort where the current failure provides information about the next representation.
