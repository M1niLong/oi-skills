# Reasoning budget and agent strategy

This policy is orthogonal to `log / brief / short / full`. Output depth controls **what is emitted**; reasoning budget controls **how broadly routes are explored and how independently the chosen route is verified**. Never make a response longer merely because the reasoning budget is higher.

## User controls

Parse natural-language equivalents, not only literal syntax.

- `reasoning_budget`: `auto | fast | normal | deep | extreme`.
- `exploration_budget`: `inherit | off | fast | normal | deep | extreme`.
- `verification_budget`: `inherit | fast | normal | deep | extreme`.
- `agent_strategy`: `auto | single | multi`.

Useful aliases:

- `brief + deep`, `深度思考`, `多想几种再给我` -> raise `reasoning_budget` / exploration as appropriate;
- `explore=off`, `别找新做法`, `只检查这个方法` -> `exploration_budget=off`;
- `verify=deep/extreme`, `严格审核`, `多开几个 agent 检查` -> raise verification only;
- `single-agent`, `不要 subagent/multiagent` -> `agent_strategy=single`;
- `multiagent=normal/deep/extreme` -> `agent_strategy=multi` and set the corresponding reasoning budget unless a more specific exploration/verification override is present.

Precedence:

1. explicit `exploration_budget` / `verification_budget` overrides;
2. explicit `agent_strategy` constrains execution mechanism;
3. explicit `reasoning_budget` fills unspecified exploration/verification budgets;
4. `auto` chooses from task risk.

A user can therefore request combinations such as `brief + deep`, `full + fast`, `explore=off, verify=extreme`, or `single-agent + deep`. These are valid and must not be normalized back into one axis.

## Budget semantics

Treat the levels as targets for **independence and coverage**, not rigid worker counts.

### fast

- Exploration: one serious route; no mandatory independent alternative search.
- Verification: discharge the route certificate and obvious edge/resource checks in the same solving pass.
- Suitable for routine, standard, comfortably constrained problems or when the user explicitly prefers speed.

`fast` never waives correctness barriers. A nonstandard high-leverage lemma that cannot be discharged keeps the route provisional even under `fast`.

### normal

- Exploration: one primary route plus one deliberate qualitatively different challenge when the problem is nontrivial and method freedom is open.
- Verification: independently challenge decisive nonstandard obligations when practical; at minimum separate the proving/checking pass from the original derivation.
- This is the baseline for ordinary difficult OI tasks.

### deep

- Exploration: seek roughly 2-4 genuinely independent route attempts when method freedom is open. Prefer different representations or decomposition choices rather than cosmetic variants.
- Verification: use at least one fresh adversarial verifier for each finalist; split correctness from resource/implementation checking when those are independently risky. Use small brute force/property tests as falsification aids when cheap.
- Compare only admitted routes.

### extreme

- Exploration: broaden to several independent restarts/representations and actively search for a route that invalidates the current conceptual framing, not merely a local optimization.
- Verification: use multiple independent adversarial checks, normally separating proof/invariant, complexity/resource, and construction/output obligations; add exhaustive small-state checks or executable validators whenever they are cheap and relevant.
- Do not decide by majority vote. One valid counterexample or one undischarged decisive obligation defeats any number of approving agents.

`extreme` is a correctness/search budget, not permission to use outside same-problem material. Evidence access is still controlled solely by the task contract.

## Auto policy

Start from the cheapest budget consistent with the task, then escalate **verification** or **exploration** independently.

Escalate exploration when:

- the user explicitly asks for alternative / cleaner / more elegant solutions;
- the first admitted route uses several heavy subsystems, awkward states, or a weak resource margin;
- several natural representations appear plausible;
- a surprising novel route appears that is qualitatively different from the established route;
- a simpler route could plausibly remove a major state/search/data-structure layer.

Escalate verification when any of these appear:

- a high-leverage nonstandard lemma;
- amortized / charging / potential-function reasoning;
- a multi-stage composite route or opaque engine adapter;
- construction, adaptive strategy, or operation-count proof;
- boundary-critical integer logic;
- tight time/memory/query margin;
- disagreement between candidate routes or verifiers;
- a novel route whose later stages are less standard than its opening reduction suggests;
- the user asks `你确定吗`, `为什么这一步成立`, `检查这个做法`, or otherwise challenges a decisive claim.

For a method-locked rewrite/explanation, exploration is normally `off`; verification may still be `normal/deep/extreme` depending on the claim risk. For a local follow-up, keep exploration `off` unless targeted re-verification exposes a defect that forces route reopening.

## Independence protocol

The value of multiagent comes from independence, not headcount.

When independent solver workers are available:

- give each solver the same task contract and problem statement, but **do not show it other candidate routes before its initial attempt is committed**;
- avoid seeding all solvers with the same proposed representation unless the method is user-locked;
- keep external evidence policy identical across workers;
- ask for fact-level route certificates, not persuasive prose.

For verification:

- prefer a fresh verifier that did not author the candidate;
- when practical, have it list the obligations implied by the problem/route before reading the candidate's claimed proof details (`blind-first` verification);
- tell it to search for counterexamples, missing guards, wrong inequality directions, unclosed stage adapters, and resource gaps rather than to improve the prose;
- use specialized verifiers when proof correctness and resource/implementation correctness are distinct risks.

A comparator synthesizes only after verification. It compares **admitted** routes; it does not turn votes into proof.

## Runtime capability and fallback

`agent_strategy=multi` is an execution request, not a license to pretend workers exist.

- If the runtime exposes genuinely separate subagents/workers, use them according to the selected budget.
- If it does not, emulate the budget with deliberately separated restart/check passes and minimize cross-contamination, but do not describe this as real multiagent execution if the user asks what actually ran.
- `agent_strategy=single` is a hard constraint: do not spawn subagents. A `deep/extreme` budget then means more independent restarts, adversarial self-checks, and executable falsification inside the single-agent constraint; acknowledge the reduced independence only when relevant to the user's request.

Do not fail the task merely because the preferred execution mechanism is unavailable; degrade the mechanism while preserving as much verification coverage as possible.

## Stop rules

More agents are not automatically better. Stop spending exploration budget when:

- an admitted route is comfortably within constraints and additional attempts are converging to the same representation;
- remaining alternatives depend on unresolved high-leverage lemmas with no credible discharge path;
- the user explicitly prioritized speed.

Do not stop verification merely because several agents agree. Stop when every decisive obligation of the selected route has an adequate certificate at the requested verification budget.

## Output boundary

Reasoning-budget metadata is private by default. Do not add sections such as `I used 4 agents` or narrate internal debate unless the user asks about the process. Emit the requested `log/brief/short/full` surface exactly as before.
