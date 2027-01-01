# O&C dialogue dynamics

Use this only after the solution route and canonical mathematical spine are already fixed. This file calibrates plausible **transition shapes** for the O&C interaction spine: who contributes what and how the shared state changes. The actual interaction spine is built by Select/Compress according to [presentation spines](presentation-spines.md). This file is evidence/calibration, not a second turn-planning rule engine. It does not calibrate Chinese wording, punctuation, speaker labels, paragraphing, or chat-log formatting.

## Main semantic reference

### abc274F Fishing — purplevine

Source: https://www.cnblogs.com/purplevine/p/16822719.html

Treat the two peer voices as the useful signal; ignore the facilitator framing in the original article.

Dialogue skeleton:

1. One contestant proposes a natural analogy to a previously known moving-object problem.
2. The other contestant rejects the analogy for a concrete structural reason: the relation needed by the old model is not transitive here.
3. The first contestant re-identifies the real obstacle as having two continuous degrees of freedom at once.
4. The other uses the small constraint to suggest fixing one degree of freedom and solving the remaining one-dimensional problem.
5. The first contributes the decisive structural lemma that an optimum can be chosen with the net boundary attached to one fish.
6. The other changes to relative motion, making that boundary fixed and completing the algorithm.

What to learn: both voices contribute indispensable pieces; an objection may legitimately kill an entire analogy; after a failure, the next turn should identify the surviving useful structure rather than restart from zero. Do not reproduce the original facilitator/teacher role in generated O&C.

## Auxiliary-only dynamics sources

These sources are useful because they record real team reasoning, but they are **not surface-style exemplars**. Never imitate their language, raw line breaks, timestamps, speaker-tag conventions, parenthetical stage directions, jokes, or travelogue formatting.

### ICPC 2022 domestic qualifier, Problem D discussion

Source: https://kntychance.hatenablog.jp/entry/2022/07/09/124237

Dynamics:

- proposal: construct the target backwards and try a DP;
- objection: the apparent small state is insufficient because a buried minimum cannot be updated from the retained information;
- failure localization: identify exactly which placement makes the missing update unavoidable;
- repair hypothesis: pre-contract a certain monotone/contiguous structure;
- challenge the repair itself, then test why the contraction is safe;
- consequence: after contraction the relevant sequence becomes monotone;
- state reduction: the troublesome minimum disappears, so the DP only needs the number of columns.

What to learn: a good objection should sharpen the missing state, not merely say “the DP is wrong”; representation repair can emerge from the precise reason a state update fails. This source is Japanese and must never influence Chinese surface phrasing.

### LNCPC 2025 team record

Source: https://www.luogu.com.cn/article/vtppk4rg

Dynamics:

- a teammate proposes a greedy or ad-hoc rule;
- another immediately tries to hack it rather than accepting it ceremonially;
- failed algorithms are replaced or patched, then re-tested;
- brute-force differential testing supplies new evidence when hand-made counterexamples stall;
- later turns revisit assumptions such as ordering direction, matching orientation, or possible cycles.

What to learn: empirical falsification is part of the dialogue state; “I found a counterexample” should materially change the next model. Do not imitate the source's fragmented chat transcript, stage directions, one-line reactions, or joke-heavy formatting.

### ZJCPC 2026 team record

Source: https://www.luogu.com.cn/article/w1jzlj7v

Dynamics:

- two teammates hold competing models, e.g. greedy versus DP;
- skepticism can persist for several turns instead of vanishing after one explanation;
- one contestant continues developing the DP while another explores the competing route;
- once concrete evidence and a workable transition appear, the skeptic can switch roles and help optimize the accepted model.

What to learn: the two voices do not need synchronized beliefs. Real O&C may contain sustained disagreement and parallel exploration before convergence. Do not copy the travelogue's narration, timing markers, or informal transcript layout.

## Contribution balance gate

Before rendering a dialogue, map each protected bridge in the locked solution spine to a speaker turn. The goal is not 50/50 word count; it is two active reasoners.

- Each speaker should contribute at least one state-changing move in a nontrivial O&C: a useful proposal, a concrete objection/counterexample, a new structural observation, a repair, or a proof challenge that exposes a specific missing condition.
- A turn that only restates the previous sentence, asks a generic "and then?" / "why?", or summarizes the answer after the other speaker has solved everything is connective tissue, not a contribution.
- Do not lock one voice into the questioner role and the other into the solver role. If several protected bridges exist, assign substantive bridges across both voices where the verified reasoning naturally permits it.
- Do not invent a false counterexample, fake disagreement, or implausible dead end merely to satisfy this gate. When no genuine disagreement is needed, let one contestant notice one structural fact and the other derive or challenge the next.

Failure pattern: `A asks -> B explains -> A asks -> B explains -> A recaps`. Even if every sentence is mathematically correct, this is a disguised tutorial rather than contestant-to-contestant O&C.

## Runtime firewall

- Surface voice and formatting come only from the authentic Chinese windows under `style/oc/`.
- This file may influence turn function, disagreement, repair, and information-state progression only.
- Generated O&C should normally use two contestant peers. Do not add a teacher, moderator, narrator, or facilitator unless the user explicitly asks for one.
- A turn should react to the current mathematical state: propose, test, object, localize a failure, refine a condition, repair a representation, or close a remaining blocker. Avoid decorative alternation.
- Track substantive ownership, not alternating labels. The same speaker may take consecutive turns, but the other speaker must eventually contribute a nontrivial mathematical move rather than remain a prompt/recap device.
- Do not force instant agreement. Preserve a disagreement when the method genuinely has not resolved it yet, but stop once the useful reasoning is complete.
