# Surface compaction

Use this after Render and before Gate for substantial prose outputs. Its job is to compile a semantically correct rendered draft into a **continuous human reading surface**. It may change syntax and typography, but it must not change mathematics, selected explanation peaks, guards, dependencies, or the reader trajectory.

This layer exists because semantic compression and visual compression are different operations. A draft can contain only three cognitive phases and still look like fourteen fragments if every equation is promoted to a display block. The reverse failure also exists: a draft can contain several natural contestant beats and still be flattened into one or two large AI-shaped paragraphs.

## 1. Preserve semantics; compact realization

Allowed operations:

- fuse neighboring prose sentences that serve the same cognitive phase;
- **insert or remove an ordinary paragraph break at an existing sentence boundary** when doing so better matches the calibrated contestant rhythm without changing semantic order;
- move a short formula into the grammatical sentence that introduces/uses it;
- combine sibling equations into one display when spatial comparison is genuinely useful;
- merge adjacent paragraphs that were separated only by a formula boundary;
- remove duplicated lead-ins such as a prose statement immediately restated by an isolated equation;
- simplify exposition-only notation under the active notation contract when meaning is unchanged;
- choose punctuation and sentence shape so math behaves like ordinary rich text;
- remove a redundant local discourse connective (`所以/因此/于是/这样/关键是/...`) when adjacency or punctuation already carries the relation;
- split an overloaded multi-clause sentence at an existing semantic boundary when the clauses do not need an explicit causal bridge to remain understandable.

Forbidden operations:

- delete or weaken a protected semantic bridge/hinge merely to reduce visual blocks;
- change a recurrence, invariant, guard, case split, state meaning, or complexity claim;
- introduce a new explanation/discovery story;
- turn one mathematical phase into several headings or bullets solely for neatness;
- split one sentence into several artificial micro-paragraphs merely to imitate a corpus paragraph count.

A paragraph break is surface punctuation, not a new semantic node. If density/rhythm cannot be improved without violating a forbidden operation, keep the semantics and accept the necessary visual complexity.

## 2. Hard interruptions vs soft rhythm boundaries

Do **not** treat every blank line as equivalent to a display equation. Human contestant notes often use several short paragraphs for rhythm even when the mathematical phase is continuous. Distinguish two levels.

### Hard visual interruptions

These consume real visual attention and should roughly track cognitive fragmentation:

- a display-math block, regardless of delimiter dialect (`\[...\]` or `$$...$$`);
- a heading;
- a standalone bullet/numbered item used as exposition structure;
- a blockquote/code block when used in explanatory prose.

Inline math is not a hard interruption.

### Soft rhythm boundaries

An ordinary paragraph break is a **soft** boundary. It may separate setup from consequence, one compact observation from the next, a representation from its payoff, or a construction from its recovery. Several short paragraphs may belong to one cognitive phase; conversely, one paragraph may cross a low-cost phase boundary when the prose remains natural.

The mapping is deliberately **many-to-many**:

> `cognitive_phase` is not a paragraph template.

Do not fuse paragraphs merely to minimize their count. Fuse them only when the break is ceremonial, formula-induced, produces a one-sentence mini-section with no rhythm benefit, or repeats the same discourse move. Conversely, when Render has packed two or more distinct discourse beats into one large paragraph, Surface Compaction may restore one or more soft paragraph breaks at existing sentence boundaries if the selected contestant excerpts use comparable terse cadence.

Typical legitimate soft-break sites include:

- representation / characterization -> how it is exploited;
- local observation -> resulting data structure or DP interface;
- construction -> output recovery;
- setup -> one nonstandard guard/caveat;
- one structural lemma -> a later implementation consequence.

These are **candidates**, not mandatory slots. Do not force all of them to become breaks.

The key invariant is therefore:

> **hard fragmentation should approximately follow cognitive fragmentation; soft paragraph rhythm should follow the calibrated human surface.**

A display equation remains a hard paragraph-level visual decision even when Markdown technically embeds it between prose lines. A blank line by itself is not evidence of over-fragmentation.


## 3. Causal compression: explicit bridges are scarce surface objects

Reader-facing correctness does **not** require verbalizing every dependency edge. The typed spine keeps the full dependency graph; prose should explicitly bridge only relations whose omission would make a strong reader reconstruct a nontrivial step.

Preserve an explicit local causal bridge when it carries one of these jobs:

- a problem-specific sufficiency claim (`why this compressed state is enough`);
- a direction-change blocker -> repair edge;
- a nonstandard exchange / dominance / charging / amortization argument;
- a boundary/guard whose exact direction changes correctness;
- a non-routine construction/recovery legality reason;
- another selected explanation peak.

For low-cost downstream consequences, standard-engine steps, and mechanical plumbing, **adjacency is often enough**. Prefer either direct juxtaposition or a new short sentence over repeatedly writing `所以 / 因此 / 于是 / 这样 / 关键是`. Example shape:

`前缀异或记为 px。区间 [l,r] 直接取 px[r] xor px[l-1]。`

rather than expanding the same cheap relation into a motivation sentence plus a conclusion sentence.

This is not a lexical blacklist. A connective is fine when it earns a real bridge. Do not mechanically replace banned words, and do not insert corpus catchphrases such as `考虑 / 显然 / 套路` merely to look human. The target is **causal selectivity**, not vocabulary imitation.

Also avoid the opposite failure: turning every sentence into an abrupt note can erase a selected explanation peak. If the reader would otherwise have to rediscover the sufficiency/exchange/charging reason, keep one compact explicit sentence even when it increases average sentence length.

## 4. Math layout classes (inline vs display only)

Classify every mathematical atom by **reading need**, not by importance. This section chooses only `inline` versus `display`; it does **not** choose delimiter syntax. Delimiter syntax is applied later by `math-serialization.md`.

### Inline-default

Keep these inline unless they become unreadably long:

- local definitions such as `h = msb(l xor r)` or `M_h = 2^{h+1}-1`;
- one-line assignments and update rules;
- short equalities/inequalities/bounds;
- complexity expressions;
- a symbol plus its semantic meaning;
- short case statements that fit naturally into prose;
- a central fact whose formula is short enough to read without spatial scanning.

Conceptual centrality does **not** promote an inline-default formula.

### Display-eligible

Use a display when it independently improves spatial reading, for example:

- a long decomposition with several operators/terms whose structure matters;
- two or more sibling recurrences that should be visually compared;
- a multi-part identity whose grouping would be hard to parse inline;
- a central equation that is referenced as a whole and would make the sentence syntactically overloaded.

Eligibility is not obligation. If the same formula reads naturally inline inside its sentence, prefer inline in `log/brief`.

### Display-required

Display by default when the mathematics actually needs two-dimensional/spatial structure:

- matrices/determinants;
- aligned multi-line derivations;
- case systems;
- large sums/products/fractions whose inline form is materially harder to parse;
- equation arrays where alignment itself carries meaning.

## 5. Promotion test

Before keeping any display block, ask **why this formula needs a visual pause independent of its semantic importance**. Valid reasons include spatial alignment, long parse structure, comparison of sibling formulas, or a genuinely overloaded sentence.

Invalid reasons include:

- “this is the key observation”;
- “this is an explanation peak”;
- “the formula is used later”;
- “display looks cleaner”;
- “it is the complexity/result”;
- “the previous sentence introduced it.”

If no independent spatial-reading reason exists, demote it to inline.

## 6. Coalescing and grammatical integration

Prefer:

`令 h=...，A=...，则区间可拆成 ...。`

over:

`令 h=...。`

`\[h=...\]`

`再令 A=...。`

`\[A=...\]`

Likewise, when two formulas are one operation, either write both inline in one sentence or use **one** display block containing both. Do not create one display per state coordinate.

A short formula should normally participate in Chinese grammar: subject, predicate, comparison, consequence, or parenthetical clarification. Math is first-class text, not an exhibit inserted between sentences.

## 7. Length-sensitive compaction

### `log`

Maximize continuity. Standalone display is exceptional: usually only when the formula itself is a recall anchor and inline would materially obscure it. A one-paragraph log is common, but several terse lines/paragraphs are valid when they are separate recall beats.

### `brief`

Prefer a few mathematical phases, but do not force each phase into exactly one paragraph and do not default to a `main idea paragraph + implementation paragraph` template. Most definitions, assignments, bounds, updates, and the final complexity stay inline. A phase may contain a display only when the formula itself needs spatial reading. If the draft contains several displays inside one cognitive phase, actively try to inline/coalesce them.

Paragraph rhythm is calibrated independently from phase count. A brief may naturally be one dense paragraph, two uneven paragraphs, or several short contestant-style paragraphs. What matters is that each break corresponds to a real change in local discourse beat, not that the count hits a target.

### `short`

More displays are acceptable for non-routine state/transition interfaces, but routine formulas still stay inline. Implementation-frontier completeness is not a license to fragment the page. Short mode may need more soft paragraph breaks than brief when each break exposes a distinct implementation interface.

### `full`

Use displays freely when they genuinely support proofs/derivations, but still avoid `sentence -> single-line display -> sentence -> single-line display` rhythm when the formulas belong to one argument.

These are behavioral targets, not hard numeric quotas. A rare formula-heavy brief may legitimately need several displays; each one must pass the promotion test.

## 8. Fragmentation, rhythm, and causal audit

On the compacted draft **before delimiter finalization**:

1. identify the presentation spine's cognitive phases;
2. count/locate **hard** interruptions separately from ordinary paragraph breaks;
3. for every display, run the promotion test;
4. identify the draft's **soft discourse beats** (observation, consequence, adapter, recovery, caveat) without inventing new semantics;
5. compare paragraph boundaries to those beats and to the selected contestant excerpts;
6. if Render produced one/two large paragraphs that contain several independent beats, consider inserting a soft break at an existing sentence boundary;
7. if Render produced many tiny paragraphs that merely restate one beat, fuse them;
8. scan explicit causal connectives: keep those that discharge a selected nontrivial bridge, but remove/fold ones that merely verbalize an already-obvious mechanical dependency;
9. inspect long sentences with several causal clauses; split them when the clauses remain clear by adjacency, but preserve a compact bridge where sufficiency/charging/exchange would otherwise disappear;
10. check that explanation calibration did not create typography merely to emphasize a protected peak;
11. compare the final rhythm to the selected contestant-surface excerpts, especially their formula/prose mixing, sentence cadence, and uneven paragraph weights.

Reject and compact again when hard visual objects make the draft resemble a sequence of mini-slides despite having only a few cognitive phases. Also reject a **uniform two-block template** when the actual discourse has more or fewer natural beats. Do **not** reject a brief merely for having several ordinary short paragraphs when they match authentic contestant rhythm, and do not split a naturally one-paragraph solution just to avoid the two-block failure class.

## 9. Failure modes this layer prevents

Two opposite regressions are common:

`stronger semantic architecture -> more explicitly marked important facts -> each important fact gets its own display -> brief becomes visually fragmented`,

and

`stronger compression -> every route becomes one/two large paragraphs -> authentic contestant rhythm disappears`,

and

`reader-facing explanation -> every dependency edge gets 所以/因此/于是 -> prose becomes uniformly over-smoothed`.

The correction is not to weaken semantics, chase a paragraph quota, or ban connective words. Keep the same verified explanation, but let hard typography follow reading need, ordinary paragraph breaks follow local discourse cadence, and explicit causal language concentrate on the few relations that genuinely cost reconstruction work.
