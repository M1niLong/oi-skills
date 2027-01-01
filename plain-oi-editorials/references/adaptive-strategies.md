# Adaptive and adversarial strategies

Read this only when later actions genuinely depend on replies, opponent moves, or oracle/interactor output.

## Check privately

Before writing, verify the whole strategy: state meaning, every possible reply, transition preconditions, legal action values, invariant preservation, terminal decoder, arithmetic/range/overflow facts, and total query/time complexity. When choosing a parameter, reason against all replies; symbolic constraints or backward design from a terminal condition are often useful.

These are proof obligations, **not an output template**. Record the nontrivial reply/precondition/invariant/terminal obligations in the typed canonical spine; later Write should select from verified obligations rather than rediscover them.

After the strategy is correct, apply the same generic [semantic reduction](semantic-reduction.md) used for every other problem: merge equivalent states, remove dominated/subsumed choices or replies, eliminate recoverable bookkeeping, and keep a decision only when it can genuinely affect later optimal play or the required output. Do not preserve an entire strategy tree merely because its branches are possible; preserve the distinctions that are mathematically decisive. Then use [representation search](representation-search.md) only to choose a clean state/interface for the reduced strategy.

## Emit by length

- `full`: invariant + why the non-obvious actions were chosen + complete strategy + only branch checks carrying real problem-specific content.
- `short`: common update/terminal rule + finished strategy; explain only opaque action choices.
- `brief`: normally just **one compact state/update paragraph, one decision tree/table, one closing sentence**. Literal branch arithmetic stays hidden unless it is the trick.

For `brief`, once a reusable update is stated, treat the literal tree as data. If the tree already says `reply -> next action`, do not narrate the same branches in prose.

Stop a branch at the first state satisfying an already-stated terminal rule and write `finish`; do not instantiate the same final query/decoder at every leaf. Collapse any mechanical subtree covered by one reusable rule.

A tiny state annotation such as `A -> q1 (c<=m,d=s)` is fine when it explains the next action. Repeated inequalities, gcd checks, CRT merges, or decoder steps are not.

Among strategies with the same objective/range, `brief` may prefer lower description complexity after correctness and semantic reduction are fixed. Never trade away correctness or score merely to make the tree prettier.
