# Solution selection

Use this only for substantial **solve/write** tasks. Its job is to choose a good **admitted** route before semantic reduction. Do not use it to rewrite or explain a supplied correct method unless the user asks for optimization.

## Apply the reasoning budget before route search

Route admission standards do not change with budget; only **search width and verification independence** do. Read [reasoning budget](reasoning-budget.md) before generating alternatives or assigning verifier passes.

- `exploration=off` means do not search for a replacement route unless targeted verification proves the active one defective.
- higher exploration budgets mean more genuinely independent route attempts / representations, not more cosmetic variations of the same idea.
- higher verification budgets mean fresher and more adversarial certificate checks, not longer prose.
- when real subagents are available, keep solver attempts isolated until their initial route certificate is committed; keep verifiers independent from route authors when possible.
- never use majority agreement as a correctness certificate. One counterexample or one decisive undischarged obligation wins.

If the runtime lacks separate workers, use separated restart/check passes as a fallback, but do not represent them as true multiagent execution.

## Candidate routes are provisional

Finding a plausible idea is not the same as verifying a route. Treat every new route as `provisional` first, including an alternative that looks dramatically cleaner than the current one.

For each serious candidate, build a compact **route certificate** in facts rather than prose. Record only what is needed to decide whether the route is actually executable:

- the target state / answer condition;
- the core state, operation, recurrence, or construction;
- every nonstandard lemma/equivalence the route relies on;
- the progress / termination argument;
- legality and invariant obligations for constructive or adaptive steps;
- the actual time / memory / query / operation bound;
- when the task asks for an output object or operation sequence, a constructive witness for how that output is generated;
- every **boundary-critical** derivation whose strict/non-strict inequality, open/closed endpoint, floor/ceil, integer division, or `+-1` changes the discrete feasible/candidate set.

Turn each decisive nonstandard claim into a verification obligation. A route becomes **admitted** only after every obligation needed for correctness and the stated resource bound has a real discharge. A slogan, analogy, name, small-case experiment, or phrase such as “DFS 消环 / 类似插入排序 / 显然可以构造” is not a discharge for a problem-specific high-leverage lemma.

Small brute force or random testing may be used privately as a falsification aid, but it is not a proof of a general route unless it exhausts the relevant state space required by the problem.

### Boundary-critical obligation barrier

Do not classify a derivation as routine algebra when an endpoint choice changes which discrete states/candidates are legal. If correctness depends on transforming an interval or inequality over integer indices, discharge the exact boundary statement before route admission: preserve strict versus non-strict comparison, open versus closed endpoints, floor/ceil semantics, and every necessary `+-1`.

For example, from `c-i+1 <= h-c-1` the admitted fact is the exact integer bound `2c <= i+h-2`; replacing it by a nearby real-valued-looking inequality is not an equivalent discharge unless equivalence over the integer domain is proved. The final editorial may omit this algebra when it is cheap, but the route certificate may not.

Boundary checks are correctness obligations, not exposition obligations. Do not make `brief` longer merely to display them.

### High-leverage lemma barrier

Be especially strict when one new lemma would erase a large construction/state family, improve an operation/query bound by a large factor, or reduce a known difficult subproblem to a one-line routine. Such a lemma may well be true, but **its leverage is exactly why it must be verified before route comparison**.

For a constructive/output problem, an existence or group-generation argument is insufficient if the route must actually print the construction. The certificate must contain an algorithm that produces the required object/operations and a proved bound that fits the statement.

If a candidate's decisive lemma remains unproved, keep it provisional and do not let later Reduce/Represent/Write stages repair it. Prefer the already-admitted route until the new candidate crosses the barrier.

### Composite-route interface barrier

A route can fail even when each individual idea sounds plausible: several reductions/adapters may compose into a pipeline whose **interfaces** were never verified. Be strict whenever a candidate chains multiple non-routine stages such as `reformulation -> event generation -> dynamic maintenance -> offline queries -> convolution/flow/DP engine`.

For each non-routine stage boundary, record an interface certificate with four facts:

- **input object**: exactly what family of states/events/queries enters the stage and how many there are;
- **semantic contract**: what quantity/result the stage preserves or computes, including guards/boundaries;
- **engine adapter**: why this exact query/state family matches the named standard engine, rather than merely resembling it;
- **resource contract**: the total time/memory contribution of the stage after accounting for the number of objects and every logarithmic/parameter factor.

The final route bound must be recomputed from these stage bounds. An unresolved stage makes the whole route provisional. Phrases such as `the O(n) queries can be handled offline by NTT/CDQ/segment tree`, `maintain it dynamically`, or `then use a standard divide-and-conquer optimization` are **not** admission certificates when the query-to-engine mapping is problem-specific or the hidden stage dominates complexity. A standard engine may stay black-boxed only after its problem-specific input/output adapter and total object count are exact.

This barrier is about composition, not novelty. A genuinely new multi-stage route is welcome if every interface closes; do not reject it merely because a more familiar route exists.

## Do not canonize the first admitted route

Find one admitted candidate and verify its proof obligations, operations, edge cases, and complexity. Then spend only the exploration budget that the task contract allows:

- `off`: do not search for a replacement route unless verification exposes a correctness defect;
- `fast`: normally stop at the first admitted, comfortably sufficient route;
- `normal`: make one deliberate qualitatively different challenge before committing;
- `deep`: seek roughly 2-4 independent serious route attempts / representations when the problem warrants it;
- `extreme`: broaden further and deliberately challenge the current conceptual framing, not merely its constants or data structure.

Each alternative starts provisional and gets its own route certificate. Independent attempts should not inherit the current candidate's representation before committing their initial route. Stop early when additional attempts are converging to the same representation or no credible alternative can cross admission; do not spend workers merely to hit a numerical quota.

### Bounded de-complexification challenge

A correct generic engine can still be only **proof scaffolding** rather than the canonical solution. Before route lock, perform one bounded simplification challenge when the current admitted route uses substantial generic machinery and the input exposes unusually strong structure, for example:

- an auxiliary DAG / segment-tree graph / generic reachability construction;
- flow, matching, linear algebra, heavy offline machinery, or a multi-layer data-structure pipeline;
- while the original instance is one-dimensional, a permutation/order problem, a complete graph, strongly monotone, highly symmetric, or has a very small structural parameter.

Ask exactly once at `fast/normal` (more only when the exploration budget already permits it):

> **Is the generic engine the mathematical object the answer depends on, or is it only an implementation scaffold for a simpler characterization?**

Try to eliminate the engine by deriving a direct obstruction/characterization, local improvement, exchange, canonical order, monotonicity statement, or closed-form extremal structure from the already verified semantics. Typical successful collapses are:

- a dense precedence DAG whose acyclicity is equivalent to one monotone ordering test;
- a large operation span whose optimum follows from a preserved local invariant plus a local improvement argument;
- a generic graph/search state that collapses because all relevant objects are intervals on one line or points in one total order;
- an auxiliary optimization whose only observable is an extremal/count statistic.

This is **not** a license to hunt for tricks indefinitely. The existing admitted route remains the fallback. A simpler candidate participates in comparison only after crossing the same admission barriers; do not replace a robust route with an unproved one-line claim. Stop the challenge immediately when the supposed simplification merely renames the same engine, introduces a higher-leverage unproved lemma, or no direct characterization emerges.

The challenge is especially valuable when the current route feels much more general than the statement: solving arbitrary interval-to-point precedence when the endpoints come from one global order, invoking cycle-space/linear-algebra language for a local parity optimization, or maintaining a generic dynamic object whose special instance has one-way monotonicity. Prefer **removing machinery from the mathematical model** over merely hiding it from the editorial.

## Compare only admitted routes

Correctness and the actual constraints are hard requirements. An unadmitted route does not participate in the comparison, no matter how elegant it looks.

Among admitted routes that comfortably meet the task, prefer the one with the cleaner **algorithmic idea**, not the one with fewer words. Useful comparisons are:

- fewer independent conceptual commitments or special cases;
- weaker / more standard machinery when it gives the same usable bound;
- fewer auxiliary optimization or search layers;
- a shorter, more robust correctness argument;
- lower implementation burden when asymptotics are already comfortably sufficient;
- better asymptotics when the improvement matters for the constraints or does not buy complexity elsewhere.

Do not impose a universal ordering such as `O(n)` always beats `O(n log n)`. If both are safely fast, a standard robust route can be preferable to a fragile bespoke trick. The choice is about solution quality under the actual problem, not cosmetic minimalism.

When an admitted candidate requires several independent heavy subsystems or a sophisticated offline engine, treat that implementation/proof burden as a real cost. Before committing, deliberately challenge it with a route that exploits stronger local structure, a small parameter, or a simpler enumeration if the problem suggests one. Do not prefer a pipeline merely because its first algebraic reduction is elegant; compare the entire verified route, including adapter count, proof surface, and resource margin.

## Targeted re-verification for later follow-ups

A later local question may challenge one protected claim after the original editorial compressed away its proof. Do **not** rerun route discovery by default, and do not treat the previous prose as a route certificate. Reopen only the targeted nonstandard obligation and build a micro-certificate strong enough to discharge that claim under its exact guard.

If the micro-certificate succeeds, keep the admitted route and answer only that delta. If it exposes that the earlier claim was false/too strong or that the route's resource bound depended on an undischarged lemma, this is a correctness defect: reopen admission for the affected route branch and correct the earlier answer. Conversational consistency never outranks route admission.

For amortization/charging follow-ups, the micro-certificate must contain both the local work bound and the global accounting object (receiver/map/cover plus multiplicity). A bare size comparison in the wrong direction cannot discharge a charge.

## Handoff

Commit to one **admitted** route, then pass only that route to semantic reduction. Its discharged nonstandard obligations later become facts/obligations in the typed semantic spine. Do not carry provisional/discarded routes, comparison prose, or discovery history into the later pipeline.

External same-problem material is not a style-conditioning source and must not substitute for route admission. If lookup is genuinely needed under the task contract, abstract it to claims and discharge the route obligations locally. Record only claim-to-source provenance in the separate evidence ledger; do not carry source metadata or retrieved wording into the mathematical spine. Final citation behavior is controlled by the task contract, not by route selection.
