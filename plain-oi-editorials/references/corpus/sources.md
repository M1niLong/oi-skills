# Style-source provenance

## Local corpus provenance

The base local style corpus is the user-provided corrected archive `洛谷参考文章(2).zip`, containing 37 article IDs. In addition, the user explicitly approved thirteen web-discovered Luogu articles for the Hint corpus on 2026-09-16. Twelve are Chinese surface-calibration sources and one (`lgvreyk1`) is structure-only English calibration. For those six, the maintained corpus stores only the short approved Hint windows needed for calibration, not full third-party articles. Every runtime exemplar must remain a contiguous verbatim substring of one maintained source file.

`bopw5whj` is **link-only legacy calibration**: its URL is retained for the definition-motivation note, but its Markdown is not present in the current 37-article local corpus. Do not quote it as a local exemplar or claim verbatim provenance unless the user later supplies that source text.

## Contents

- Log / brief / short / full normal samples
- Diagram-usage calibration
- Cross-length contestant-style samples
- Discovery-path / contest-reasoning samples
- Discovery-path literal anchors
- Hint and O&C presentation anchors
- Length calibration anchors
- Definition-motivation calibration

## Full + normal samples

- https://www.luogu.com.cn/article/siezv5xk
- https://www.luogu.com.cn/article/zotd4rls
- https://www.luogu.com.cn/article/tza1r7jp
- https://www.luogu.com.cn/article/cfoepchr
- https://www.luogu.com.cn/article/90im0xz1

Distilled traits: begin near the first useful observation; use compact contestant shorthand; spend detail on the hard structural claim; skip standard implementation once the maintained information is clear; use formulas as compression rather than decoration. Full is about completeness of the problem-specific reasoning chain rather than word count.

The two newer full samples add complementary calibration:

- `cfoepchr`: a full editorial may still be very compact. It can proceed almost entirely as a sequence of structural properties: recover the decomposition, characterize what the simulation determines, derive the ordering constraint between blocks, then perform the final greedy. Once the dependency is clear, there is no need to pad standard implementation.
- `90im0xz1`: for a solution whose structure is hard to see globally, it is natural to derive it through increasingly general subcases (one charger / two chargers / no updates / general updates). Each subcase should introduce a reusable cost function or path-shape fact, not exist merely for pedagogy. Small sketches may expose the schedule/path shape before it is encoded algebraically.

Visual calibration from `90im0xz1`: ASCII/monospace sketches are one convenient way to make a simple order or interval structure visible, **not a required house style**. Use them only when they are clear in the actual output environment. If characters become awkward, prefer a rendered schematic; when exact incidences matter, generate it deterministically from structured data. If prose already suffices, use no diagram. Learn the role of the visual, not its literal medium.

## Diagram-usage calibration samples

- https://www.luogu.com.cn/article/u7xmd4i2
- https://www.luogu.com.cn/article/o85jtnns

Use these **only to calibrate when a visual is worthwhile**, not to imitate their drawing style, colors, image layout, or article structure.

Distilled lesson: insert a diagram when the key claim depends on a configuration that is cumbersome to reconstruct from prose alone. In `u7xmd4i2`, the argument refers to several ordered regions around successive key points; the useful role of a figure is to make those intervals / determined-vs-undetermined regions visible at once. In `o85jtnns`, special biconnected-component shapes, attachments, cycles, and color constraints are easier to reason about from a picture than from a long verbal enumeration.

Generalize this beyond those two problems: visuals are especially useful for dense interval relations, unusual tree/graph topology, geometric placement, recursive partitions, multi-object state changes, many correspondences/arrows, or coloring/region constraints. Conversely, do not insert a picture when the same fact is already obvious from one or two sentences. Learn the **decision to visualize**, not the literal medium: a tiny fixed-width sketch is fine when the renderer preserves it; use a rendered schematic when characters become cramped or color/spatial layout carries meaning; use a deterministic exact diagram when incidences matter; use no figure when prose is clearer.

## Short + normal samples

- https://www.luogu.com.cn/article/wdwlk1i2
- https://www.luogu.com.cn/article/40wcgte2

Distilled traits: compact but still recognizably editorial-shaped. Keep the main reasoning chain and enough connective explanation to reconstruct the approach, while compressing standard details and routine implementation. These samples are shorter than full because they skip derivations that an experienced contestant can safely recover, but they are not as aggressively skeletal as brief notes.

## Log / multi-problem notebook samples

The `log` bank is drawn only from compact entries inside the multi-problem records, rather than from single-problem tutorials. Representative source IDs include `uywwcnhw`, `5s59wyuq`, `7pcykn4z`, `2oxlu3j0`, `ixk0bjdi`, `afqo7rl2`, `h6yhpm2r`, `xx2v202x`, `j1f43r6n`, `w073fczz`, `4h1apbed`, and `t828gv9r`.

Distilled traits: record the observation that was expensive to discover, the exact condition/formula that is easy to forget, and the final named machinery. Proofs that become routine after the conclusion is known are often absent. Standard theorem statements, data-structure wiring, and complexity derivations may disappear entirely. The target is a useful personal/peer notebook entry, not a self-contained editorial compressed to fewer words.

## Brief + normal samples

- https://www.luogu.com.cn/article/uywwcnhw
- https://www.luogu.com.cn/article/7pcykn4z
- https://www.luogu.com.cn/article/1p22g6n4
- https://www.luogu.com.cn/article/5s59wyuq
- https://www.luogu.com.cn/article/2oxlu3j0
- https://www.luogu.com.cn/article/ixk0bjdi
- https://www.luogu.com.cn/article/lvm3ie3w
- https://www.luogu.com.cn/article/q854puey
- https://www.luogu.com.cn/article/42bm3e9l
- https://www.luogu.com.cn/article/t828gv9r
- https://www.luogu.com.cn/article/mqyfwvce
- https://www.luogu.com.cn/article/afqo7rl2
- https://www.luogu.com.cn/article/w073fczz
- https://www.luogu.com.cn/article/j1f43r6n
- https://www.luogu.com.cn/article/xx2v202x
- https://www.luogu.com.cn/article/h6yhpm2r
- https://www.luogu.com.cn/article/4h1apbed

Distilled traits: highly compressed contestant notes rather than a tutorial. Start from the decisive observation, merge or omit deterministic steps, name standard techniques instead of teaching them, and keep only the problem-specific bridge that is worth remembering. Some samples are only a few sentences while others use several dense paragraphs; the common criterion is information selection, not literal word count. The target is “有理解就足够”, not self-contained reconstruction from zero.

## Additional cross-length contestant-style samples

- https://www.luogu.com.cn/article/s1p9d6lj
- https://www.luogu.com.cn/article/coig6rvb
- https://www.luogu.com.cn/article/zcfrsqsl

Distilled traits: property-first and reduction-first writing; often start from a special case, temporary simplification, or weaker formulation when it exposes the decisive structure; state a useful property in one compact sentence, justify it locally only when needed, then immediately convert it into the next algorithmic object. Standard machinery is named rather than taught. A partial/too-slow approach may appear in one line when it reveals the right model, but is dropped as soon as its bottleneck is clear. Parenthetical remarks may carry temporary assumptions or small caveats without breaking the main flow. The prose is comfortable with contestant shorthand and abrupt but logical transitions, while keeping the mathematical dependency chain intact.

Do not mechanically repeat an author's rare signature phrase. Otherwise, personal quirks—jokes, colloquial transitions, shorthand, uneven sentence rhythm, and occasional idiosyncratic wording—are valid calibration signals and need not be normalized away.

## Discovery-path / contest-reasoning calibration samples

- https://www.luogu.com.cn/article/mrri386r
- https://www.luogu.com.cn/article/n3y6bu49
- https://www.luogu.com.cn/article/7l0a3lud
- https://www.luogu.com.cn/article/ysgsq2pq
- https://www.luogu.com.cn/article/ylvhjztb
- https://www.luogu.com.cn/article/3wsk4b62

Use these to calibrate **how a contestant can plausibly arrive at a non-obvious idea**. Author-specific jokes or colloquial phrasing may remain part of the style signal; just do not let a memorable line become a repeated template.

Distilled patterns:

- `mrri386r`: begin from a natural game-theory association, test parity / special cases, notice the first interpretation is insufficient, then re-characterize one move in a way that exposes a deletion-budget invariant. The useful lesson is that dead ends can still reveal the quantity that the final solution should track.
- `n3y6bu49`: sample outputs being close to a natural maximum suggest counting the deficit; simple invariants first give partial progress, then the construction question becomes "are these invariants sufficient?" and induction exposes a small base-case obstruction. Guesses are allowed when they are immediately stress-tested.
- `7l0a3lud`: an overlooked interface detail (the send operation has a return value) changes the whole information model from offline to adaptive. Once this is noticed, majority structure suggests Moore voting, and the history of queries naturally becomes a forest for amortized recovery.
- `ysgsq2pq`: start from an easy necessary condition, strengthen it, then let a counterexample show exactly why it is still insufficient. The repaired condition is therefore motivated by the failure mode rather than appearing from nowhere.
- `ylvhjztb`: a forward DP has an uncontrollable choice, so reverse the process; the reversed states stay monotone, which makes a tableau-like representation plausible; only after that does transposition and counting become natural.
- `3wsk4b62`: if advanced named methods are not apparent, solve `n=1`, try to generalize, let `n=2` break the naive rule, inspect how marginal cost changes, and introduce a rollback / regret mechanism. It is perfectly acceptable to realize afterwards that the derived structure is a known trick such as slope trick.

General lesson: the editorial should preserve the **trigger-to-idea edge**. The trigger may be weak, empirical, or heuristic; it only needs to be a believable reason a contestant would try the next direction. Do not replace this with a theatrical "flash of inspiration", and do not invent a stronger motivation than the reasoning actually supports.

## Discovery-path literal anchors

These short excerpts are calibration anchors, not templates to copy. They preserve the contest-room trigger behind the next idea.

> “反思一下，为什么会和度数有关系？重新刻画一下操作。”

> “观察到样例输出都接近 $\binom{n}{2}$，猜测答案为 $\binom{n}{2}$ 减去算多的部分。”

> “整个通信的过程看似是离线的，但是我们一定要摆脱离线的思维定势。”

> “仔细想一下发现正着做并没有什么前途……不如试着倒着删除。”

> “最后发现写出来的代码好像和 slope trick 相同......”


What these demonstrate: a stalled approach can trigger re-characterization; sample scale can trigger a deficit view; an interface detail can change the information model; reversing a process may be justified by a concrete dependency obstacle; and a named technique may be recognized only after deriving its structure.

## Hint presentation samples

Existing base sample:
- https://www.luogu.com/article/l3sq4cek

User-approved web additions:
- https://www.luogu.com/article/3frkfgyz — **single / interactive** calibration; short question-shaped blocker.
- https://www.luogu.com/article/hbgowgbl — **single / interactive** calibration; asks for the next constraint/maintenance step without opening later layers.
- https://www.luogu.com/article/7xim1nds — **progressive Hint editorial**; sparse clue ladder where each clue narrows the construction.
- https://www.luogu.com/article/ozvkwr6n — **progressive Hint editorial**; question followed immediately by a tiny answer, then a new blocker.
- https://www.luogu.com/article/gceioy9n — **progressive Hint editorial**; solve a weakened problem first, then ask how to transfer the obtained property.
- https://www.luogu.com/article/qc7zd6rt — **progressive Hint editorial**; reduction, invariant, then a counterexample showing the invariant is not yet sufficient.
- https://www.luogu.com.cn/article/k4vh1ca7 — **progressive / discovery**; a natural base-construction fails a hard size bound, but the useful radix idea is retained and re-represented.
- https://www.luogu.com/article/dxx8w29q — **progressive Hint editorial**; blocker -> immediate local unlock -> next blocker.
- https://www.luogu.com/article/l9qopcgg — **single / interactive**; extremely small Hints with later paired explanation.
- https://www.luogu.com/article/2tc04lde — **progressive lemma reveal**; directly releases hard-to-discover lemmas instead of forcing every Hint into question form.
- https://www.luogu.com/article/8q234h6j — **single / clue ladder**; successive clues deliberately strengthen/reframe the model before the full construction.
- https://www.luogu.com/article/0190tryp — **single / interactive**; terse blocker naming: eliminate variables, split indices, then avoid rebuilds.
- https://www.luogu.com/article/lgvreyk1 — **structure-only auxiliary**; English source used only to calibrate weakened-problem / special-property release structure, never Chinese surface wording.

Distilled traits: `single / interactive` and `progressive editorial` are different banks. A single Hint reveals only one next conceptual step and then stops. A progressive editorial has state: after each Hint the reader knows something new, so the next Hint can address the newly exposed blocker. Hints do not have to be questions: a direct, hard-to-discover but easy-to-use lemma can be the best next release. When the reader already has a natural near-solution, prefer exposing exactly where it fails and preserving its valuable core before changing representation, rather than replacing it wholesale. A question-only sequence with all answers deferred to the end is not the target progressive structure.

## O&C presentation and dynamics samples

Raw Chinese surface sample:
- https://www.luogu.com/article/xz71lf1t

Main semantic/dynamics reference:
- https://www.cnblogs.com/purplevine/p/16822719.html — abc274F Fishing. Two peer voices contribute different indispensable pieces: analogy, structural objection, dimensionality reduction, a decisive optimum-structure lemma, then a relative-motion completion. The original facilitator framing is explicitly excluded from runtime O&C behavior.

Auxiliary-only dialogue-dynamics sources:
- https://kntychance.hatenablog.jp/entry/2022/07/09/124237 — ICPC 2022 domestic qualifier, D discussion. Proposal -> state-insufficiency objection -> precise failure localization -> contraction/representation repair -> smaller DP state. Japanese; structure only.
- https://www.luogu.com.cn/article/vtppk4rg — LNCPC 2025 team record. Hack/counterexample/differential-test loops repeatedly falsify and repair candidate algorithms. Raw transcript formatting is excluded.
- https://www.luogu.com.cn/article/w1jzlj7v — ZJCPC 2026 team record. Competing greedy/DP beliefs persist in parallel before evidence causes convergence; useful for non-instant agreement. Travelogue formatting is excluded.

Distilled traits: dialogue is used for actual intellectual tension—subtasks, guesses, objections, counterexamples, condition refinement, representation repair, and complexity repair. Both speakers should be able to change the shared mathematical state. Surface wording and formatting come only from the raw Chinese O&C style bank; auxiliary records are never formatting templates.

## Presentation-mode calibration anchors

The excerpts below are **literal, short anchors for presentation behavior**, not lines to copy. Use them to feel how information is released or challenged. Do not reuse their wording mechanically.

### Hint mode anchors

From `l3sq4cek`:

> “你能编出一个多项式复杂度做法吗？”

> “直接二分为什么不可行？”

What this demonstrates: a Hint can first lower the target to a reachable subproblem, then name the exact obstacle in the current approach. The question should create a real next task for the reader, not merely introduce an answer that is immediately stated. Later Hints may become more explicit, but only after the prerequisite structure has been exposed.

### O&C mode anchors

From `xz71lf1t`:

> “有一个部分分 $a_i=i$ 看起来很有意思。”

> “只剩下唯一的一个问题了：”

What this demonstrates: dialogue should move because one speaker notices something concrete—a subtask, a failed model, or the last unresolved bottleneck—and the other speaker reacts to that information. Good O&C therefore has state: after each exchange, the pair knows something new or has ruled something out. Do not alternate speakers just to decorate a normal editorial.

## Length calibration anchors

The excerpts below are **literal, short anchors for information density**, not templates to copy. Use them to calibrate what each length keeps or deletes. Preserve the idea of the compression choice, not the original wording.

### Brief anchors

From `ixk0bjdi`:

> “F2 把转移记进矩阵即可。”

> “二维数点即可。”

What this demonstrates: once the problem-specific reduction is already visible, a brief note may name the standard continuation in one sentence and stop. It does not reteach matrix optimization, 2D counting, or implementation details merely for completeness.

From `xx2v202x`:

> “一个基础解是所有点选最小出边保留，形成一颗基环树。”

What this demonstrates: brief can state a decisive intermediate model directly, with no warm-up paragraph, when that model itself is the useful thing to remember.

### Short anchors

From `40wcgte2`:

> “由于只涉及加法，可以分下 / 右两部分转移出 dp。”

What this demonstrates: short keeps the small causal bridge that explains *why* the transition is natural, but does not expand it into a textbook derivation once the state and operation are clear.

From `wdwlk1i2`:

> “发现 l_i,r_i 只和前驱后继有关”

What this demonstrates: short should retain the structural observation that makes the optimization work, then move quickly to the resulting data-structure or sweep implementation instead of spelling out every routine update.

### Full anchors

From `cfoepchr`:

> “一直迭代下去，就可以通过 p 求出原串的 Lyndon 分解。”

What this demonstrates: full keeps enough connective reasoning to show how one structural fact feeds the next; it should not jump straight from the input object to the final greedy when the reconstruction chain itself is problem-specific.

From `90im0xz1`:

> “考虑简单一点的情况： n=1 并且唯一的充电桩坐标在 0 时怎么做”

> “考虑简单五点的情况：无特殊限制。”

What this demonstrates: full may deliberately walk through increasingly general subcases when each stage introduces a reusable cost function / structural fact that the final solution actually depends on. The extra length is justified by new insight at each stage, not by narrating every algebraic or coding detail.

Across all three lengths, do not count paragraphs mechanically. Calibrate by **which reasoning survives**: brief keeps the memory trigger, short keeps the reconstructible bridge, and full keeps the complete problem-specific discovery / correctness chain.


## Definition-motivation calibration sample

- https://www.luogu.com/article/bopw5whj

Use this sample to calibrate **how a difficult definition is introduced**, not to teach dominator trees specifically.

Distilled pattern: do not begin from the polished term. First identify the concrete path / state ambiguity that the current viewpoint cannot summarize; inspect how many raw objects would need to be considered; notice that only an extremal / canonical representative matters; then introduce the named quantity as that compression. The definition should feel like the answer to a question the reader already has.

Short anchors:

> “半支配点究竟是从哪里冒出来的？”

> “我们实际上要找的就是这条链上，最深的没被这样的 $[x,y]$ 覆盖的点。”

> “只需要保留最浅的一个 $x$ 即可。于是引出了半支配点。”

What this demonstrates: the source first turns the vague theoretical object into a concrete search target, then notices that the raw candidates can be compressed, and only then gives the compressed representative a name. A non-intuitive object becomes understandable when the editorial first derives **what role the object must play**. Learn the order `problem -> missing information -> compressed representative -> definition`, not the exact wording or dominator-tree notation.
