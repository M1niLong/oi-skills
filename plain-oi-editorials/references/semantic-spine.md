# Typed canonical mathematical spine

Build this after Solve -> Reduce -> Represent. It is the semantic handoff to Write: **what is true, why the nontrivial parts are justified, and under exactly which conditions**. It is not prose, a section outline, or discovery history.

Do not force literal YAML or annotate trivial algebra. Use these types only where they carry real information.

## Node semantics

A nontrivial node may carry:

- `kind`: object | fact | operation | obligation | result;
- `role`: bridge | hinge | structural | mechanical | implementation;
- `epistemic`: problem-specific | standard;
- `depends_on`: semantic prerequisites needed to state/use it correctly;
- `guard`: the exact domain/condition under which the claim is valid;
- `certificate`: the cheapest already-verified local reason that can justify a protected problem-specific claim.

For a nontrivial operation/construction, first record the relation/state classes it can change. Then represent each non-routine correctness requirement as an **obligation node**, not merely prose metadata:

- `changes`: the materially affected relation/state classes;
- each `obligation` names one changed class or legality/interface condition that must be discharged;
- each obligation carries its exact guard and a verified local `certificate`/discharge when nonstandard;
- a result such as `operation is legal`, `invariant is preserved`, or `construction is valid` has `depends_on` edges to **every obligation needed for that result**.

This makes proof coverage part of the dependency graph. Write may merge several obligation discharges into one sentence, but Select cannot keep the aggregate preservation result while dropping one of its required branches.

For adaptive strategies, obligation nodes may encode reply-dependent transitions and terminal conditions. For constructive problems, they may encode coverage, interface, path/range legality, and preservation obligations. Do not create a new pipeline stage for these domains; record the verified obligations here.


## Follow-up recoverability

Compression may hide a certificate from the emitted prose, but it must not blur the semantic identity of the protected claim. For every surfaced problem-specific bridge/hinge/obligation/result, keep its exact guard and dependency target distinct enough that a later local question can identify **which obligation would need to be reopened**.

Do not model this as guaranteed cross-turn hidden memory. A later turn may only have the conversation surface, not the private spine. The spine therefore provides two things during the current solve/write run:

- a clean semantic binding from each surfaced protected claim to the obligation/result it summarizes;
- a verified local certificate shape that can be recomputed/rechecked if that claim is challenged later.

A certificate should expose the proof object that actually carries the claim: an exact boundary relation, an invariant branch, an injection/cover, a charging map plus multiplicity bound, a progress measure, or a case-specific construction. Avoid certificates that are only slogans (`small-to-large`, `charge to the light subtree`, `standard exchange`).

For amortization/charging claims, separate the **local work bound** from the **global accounting certificate**. A local inequality such as `work <= min(B, A+C)` does not by itself prove the total bound; the aggregate result must also depend on nodes encoding which work units are assigned to which receivers and why each receiver is used only the stated number of times.

For every nontrivial final time/memory bound that combines several dimensions, also preserve a compact **resource-composition provenance** in the spine. Record the real aggregation operator (`sum`, nested `product`, `max`, amortized one-time consumption, etc.), and bind every visible term/factor to the exact node that bounds it plus the reason those dimensions compose in that way. For example, `O(n k log n)` is not three floating labels: the spine should identify the `n` family/count, the `k` progress/value layer, the `log n` multiplicity, and the nesting that multiplies them. Likewise `n pushes + n pops` is additive because the operation classes are separately bounded; do not force it into a product. This provenance is mathematical structure shared by prose and visuals, not presentation metadata.

## Boundary-critical obligations

A discrete endpoint derivation that changes the feasible set is an `obligation` node even when the surrounding algebra is otherwise mechanical. Record the exact integer-domain result and its local certificate whenever correctness depends on any of: strict versus non-strict inequality, open/closed interval endpoint, floor/ceil, integer division/rounding, parity-dependent endpoint, or an index `+-1`.

Do not downgrade such a node to `role: mechanical` merely because the symbolic manipulation is short. A later node that uses the transformed range/bound must depend on this exact boundary node. If Render chooses to surface the transformed condition, it must reproduce an equivalent discrete condition; if the reader contract allows the derivation to stay hidden, the verified node still remains in the private dependency graph.

This is about candidate-set identity, not verbosity: harmless continuous algebra remains mechanical.

## Log recall anchors

`log` does not need another proof frontier; it needs a **memory selection** over the already-verified spine. After the canonical route is locked, mark only the few nodes whose omission would make a future strong-reader note forget *what was hard to discover*. Call these `recall_anchor` nodes.

A recall anchor is usually one of:

- the surprising model/reduction or exact condition that identifies the route;
- a brittle formula/bound/case split that is easy to misremember even though cheap to re-verify once stated;
- the decisive hinge/event/charging shape when a generic tool name would not recover the method;
- a nonstandard pitfall/tie convention whose omission would make the remembered claim false.

Do not mark routine implementation plumbing, standard theorem internals, generic complexity restatements, or every bridge/hinge by default. A node can be important for `brief/short/full` yet still have low recall value in `log`. Conversely, a problem-specific conclusion may be a recall anchor even when its certificate is intentionally omitted in `log`.

Prefer a **small anchor set, usually 1--3 items**. Each anchor should pass the test: *if I reread only this claim months later, does it restore a non-obvious part of the route without forcing me to rediscover it?* Exact guards and boundary-critical caveats remain attached when they change the claim.

## Algorithmic hinge frontier

A conceptual model may be correct yet still leave the accepted algorithm unidentified. Record an `role: hinge` node for the **smallest nonstandard fact that makes the chosen route algorithmically viable**: it collapses a search space, turns a naive recurrence into a monotone/frontier form, exposes an event structure, or supplies the complexity-saving structural restriction.

A hinge is stronger than routine implementation glue and different from the initial semantic bridge:

- `bridge`: why the problem is equivalent to / modeled by this mathematical object;
- `hinge`: why this particular model can now be solved within the constraints, or why only a small/structured family remains;
- `implementation`: how to instantiate the admitted route with concrete states/events/queries/output plumbing.

Examples include “forced chain contractions leave only a tiny candidate family”, “reverse the minimax DP by budget so one side becomes a monotone reach frontier”, or “as the length threshold grows, only adjacent-gap merge events matter”. Do not label a generic tool name (`segment tree`, `Dijkstra`, `DSU on tree`) as a hinge.

Collect all decisive hinges as the route's **algorithmic hinge frontier**. `brief` must surface enough of every decisive problem-specific hinge to make the chosen route identifiable and non-magical, with one compact verified certificate when needed. It may stop before the execution adapter. `short` continues through the implementation frontier; `full` through the closure frontier.


## Composite-route interfaces

When the admitted route is a pipeline of several non-routine transformations/engines, represent each stage boundary explicitly instead of flattening it into one hinge sentence. A stage interface may be an `obligation` or `implementation` node carrying:

- the exact input family and its count;
- the output family/quantity;
- the equivalence/invariant that connects them;
- the adapter showing why the next named engine accepts exactly this family;
- the stage time/memory bound after multiplying by the number of generated objects.

The final feasibility/result node must depend on **every feasibility-critical interface and resource certificate**. If one stage is only `use offline NTT/CDQ`, `maintain with DSU/set`, or another engine name without an exact problem-specific adapter, the spine is not semantically closed and the route must return to Solve. Standard engine internals remain standard; what cannot be skipped is the nonstandard mapping into/out of that engine.

For routes with several layers, distinguish `local object-count hinge` from `global engine feasibility`. Proving `there are O(n) events` does not prove `all event queries can be answered in O(n log n)`; those are separate dependency nodes.

## Implementation frontier

The mathematical route and the implementation interface are not the same thing. For every nonstandard stage whose omission would leave a competent contestant knowing *what theorem/DP/graph model is used* but not *how to instantiate it on this problem*, record a small `role: implementation` handoff node. Collect these nodes as the route's **implementation frontier**.

A frontier node should encode only the problem-specific adapter that survives after standard machinery is treated as known. Depending on the problem, this may be:

- what concrete states/keys are stored and what one transition/update/query consumes and produces;
- how problem objects generate graph edges, events, constraints, candidate states, or data-structure operations;
- which cases/candidates actually need to be enumerated and how their range is represented;
- how a standard engine's output is converted back into the requested answer/construction;
- the nonstandard complexity charging argument that makes an otherwise-obvious brute enumeration legal.

Do **not** expand a known algorithm's internal boilerplate merely to populate the frontier. `run Dijkstra`, `use Roussopoulos line-graph recognition`, or `binary lift along the path` can remain standard nodes; the frontier records the non-obvious input/output adapter around them. Conversely, naming several standard tools is not a frontier if the glue between them is still missing.

The frontier is part of the semantic handoff, not a prose outline. `brief` may omit much of it; `short` normally needs every non-routine frontier node required to reconstruct the chosen route; `full` may additionally surface edge cases and routine coding detail when useful.


## Full closure frontier

`short` closes the non-routine implementation frontier. `full` has one stronger requirement: every **problem-specific loose end** needed for a self-contained reconstruction must already be explicit in the spine. Collect these nodes as the route's **full closure frontier**.

A closure-frontier node is not a request for more prose. It marks a nonstandard dependency that a reader would otherwise still have to invent after understanding the main idea and implementation interface. Typical members are:

- a decisive problem-specific lemma/certificate that is only alluded to by the route;
- a nontrivial case split where different branches need different actions/answers;
- an edge/boundary condition that changes the algorithm rather than only syntax;
- the exact answer/construction reconstruction from maintained states;
- a nonstandard complexity or amortization/charging argument on which feasibility depends;
- a constructive/output step whose witness generation is not immediate from the stated invariant.

Represent these as ordinary typed nodes and dependency edges; do not create a new pipeline stage. The final answer/result node should have dependency paths through every such nonstandard branch needed for correctness. Standard black-box internals, routine loops, mechanical algebra, and familiar theorem proofs are **not** closure-frontier material merely because a fully executable program contains them.

`full` must surface enough of every closure-frontier branch that a strong contestant can reconstruct it without inventing a new problem-specific lemma, case rule, adapter, or charging argument. Several branches may still be compressed together when the dependency remains clear.
A closure-frontier node is discharged by a **selected verified certificate/adapter**, not by listing several unfinished alternatives. If multiple implementations are known, lock one that is already verified and carry that branch through; an `A/B/C could work` menu does not close the dependency unless at least one branch is complete.

## Spine invariants

The spine must be semantically closed:

1. every surviving nonstandard object has a reason to exist and a dependency path from the problem/input state;
2. a guarded fact or obligation never silently loses its guard;
3. a protected problem-specific bridge has at least one verified certificate before Write begins;
4. every aggregate legality/preservation/correctness result depends on all materially necessary obligation nodes, one for each changed relation/state class or required interface condition;
5. each nonstandard obligation has a verified discharge before the aggregate result may exist;
6. every boundary-critical derivation that changes a discrete feasible/candidate set is represented by an exact obligation node before any transformed bound/range is used;
7. standard reusable facts are marked as such rather than given fake problem-specific proofs;
8. mechanical facts may remain as dependencies without being destined for surface prose;
9. every decisive nonstandard step that turns the conceptual model into a constraint-safe route is represented in the algorithmic hinge frontier, with a verified certificate when problem-specific;
10. every nonstandard step from the mathematical model/hinge to a standard algorithm/data structure/output has an implementation-frontier node when that adapter is not immediate;
11. every remaining problem-specific proof/case/answer/complexity/output loose end required for self-contained reconstruction is represented in the full closure frontier and has a verified dependency path to the final result.
12. every feasibility-critical boundary between non-routine route stages has a closed interface/resource certificate; naming the next engine is not a substitute for the adapter.
13. for `log`, the route has a small set of recall anchors when needed; these encode high-discovery-cost or brittle facts worth remembering, not a second explanation/proof frontier.

If any of these is missing, fix Solve/Reduce/Represent. Do not ask Write or Gate to invent the missing mathematics.

## Evidence ledger

The evidence ledger exists only when the task contract allows external evidence. It is a separate optional mapping such as `verified claim -> source`; it is not part of the canonical mathematical spine and never enters style calibration. A claim must still be locally understood/verified to the degree required by the task.

If `evidence_access=closed`, no ledger is created. If access is open/required, source metadata is surfaced only according to `citation_policy` or a host requirement.

## Handoff to Write

Write receives:

1. the typed semantic spine;
2. the task contract;
3. only when allowed, a separate evidence ledger.

Select/Compress chooses a dependency-closed semantic subgraph for the requested reader contract, then converts it into the appropriate presentation spine. Dependency closure includes obligation dependencies: selecting an aggregate correctness/preservation result selects every required obligation discharge semantically, even when their prose is later compressed together. For `log`, selection starts from the small recall-anchor set and only adds prerequisites needed to state those anchors correctly. For `brief`, selection includes the route's decisive algorithmic hinge frontier. For `short`, selection also closes the route's non-routine implementation frontier. For `full`, selection additionally closes the full problem-specific closure frontier. Write must not rediscover an adapter, proof branch, case rule, answer reconstruction, or complexity argument after the semantic handoff. Render must not reconstruct omitted prerequisites, broaden guards, invent a new proof path, or improvise missing implementation glue.
