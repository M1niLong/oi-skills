# Continuation and regeneration policy

Use this whenever the current request refers to a previous assistant-generated editorial, hint set, explanation, visual plan, or other substantial artifact, including short prompts such as `继续`, `再来一版`, `重新生成`, `整体优化`, `还是不自然`, `按刚才的反馈改`, or `继续迭代`.

The purpose is to prevent **cross-turn style drift**. Skill execution is turn-local: a previous turn's private typed spine, calibration excerpts, presentation spine, and compaction decisions are not guaranteed to persist. The previous AI artifact is therefore shared context, not a substitute for rerunning the current skill.

## 1. Classify the continuation before routing

Choose one of two modes before using `local-follow-up`.

### Local delta

Use `local_delta` only when the user asks for a bounded conversational change or explanation whose target is identifiable without regenerating the whole artifact, for example `这里为什么成立？`, `T_0 是什么意思？`, `把这一句改短一点`, `复杂度这里是不是错了？`, or `只改第三段`.

A local delta may use `follow-up-recovery.md` and may skip style banks unless the requested local edit itself is a style rewrite.

### Artifact pass

Use `artifact_pass` when the user asks for another substantial artifact pass: another complete version/rewrite/regeneration; `继续生成 / 再生成一次 / 重写 / 整体优化 / 再来一版`; broad dissatisfaction such as `还是不像人写的 / 继续迭代 / 按上面的反馈重新生成`; or extending a multi-part editorial with another substantial section whose style must remain skill-controlled.

If a short follow-up could mean either but the expected output is another reusable substantial artifact rather than a tiny conversational delta, choose `artifact_pass`. Do not route it to local-follow-up merely because it occurs after an earlier answer.

## 2. Artifact pass is a fresh execution of the current skill

An `artifact_pass` must re-enter the **current installed skill version** for the current turn. Inherit only legitimately shared state: problem/task facts still present in conversation; a verified route or algorithmic state semantics that the user has locked; explicit notation/format constraints; user feedback about what failed or must change; and exact wording only when the user explicitly asks to preserve it.

Preserve the current task contract's `delivery_envelope` across continuation unless the user explicitly changes it. A request such as `再来一版` does not authorize a new wrapper, preamble, or postamble.

Then rerun the applicable pipeline. For a normal substantial editorial this means, at minimum:

`Task Contract -> recover/reverify semantics as needed -> Reduce/Represent as needed -> Calibrate -> Select/Compress -> rebuild presentation spine -> Render from a blank page -> Surface Compact -> Gate`.

`Render from a blank page` is a hard rule for regeneration. Do not start from the previous prose and patch sentences until it looks different. For an extension rather than a rewrite, render the **new section** from a blank page while preserving the established mathematical route/notation that really is shared.

## 3. Previous AI prose is not a style exemplar

A previous generated artifact may be inspected to recover what mathematical route was surfaced, what the user explicitly liked/disliked, what notation or terminology the user asked to keep, and what factual mistake needs correction.

It must **not** become the primary source for sentence rhythm, paragraph density, heading structure, display-math frequency, causal phrasing, or omission pressure in the next substantial pass. Those come again from the current contestant-surface calibration and current explanation calibration.

This prevents the self-distillation chain `human calibration -> AI draft 1 -> AI draft 2 -> AI draft 3`, where small AI-style artifacts compound across turns.

User-authored edits are different: if the user intentionally rewrites a passage and asks to preserve that voice, treat those explicit edits as a user constraint, not as generic AI calibration.

## 4. Rebuild presentation state instead of assuming hidden persistence

Do not assume a previous turn's private typed spine, route thesis, explanation-peak selection, direction-change trace, or proof certificate still exists. Across turns, visible shared facts are reliable; hidden intermediate state is not.

For an artifact pass: recover/reverify the minimum mathematical spine needed from the current problem/route context; freeze a new current-turn route thesis/explanation peaks; re-read the current explanation router/leaf when applicable; re-read a current length-matched contestant-surface mix (respecting the existing rotate-away-from-last-row rule when known); then render anew and run current Surface Compaction and Gate.

A new skill version always wins over formatting decisions of an older generated artifact.

## 5. Feedback is a constraint, not an append-only patch

Translate broad feedback into a current-turn failure constraint before regeneration. `太啰嗦` raises omission/compression pressure globally; `这里像魔法` protects that cognitive jump and rebalances the rest instead of appending a paragraph; `行间公式太多` reruns Surface Compaction over the whole new draft; `不像选手写的` reloads contestant-surface calibration; `主线不清楚` rebuilds route thesis/explanation peaks before prose.

Do not accumulate local fixes onto an old draft until its length/style drifts out of contract.

## 6. Continuation gate

Before emitting an `artifact_pass`, verify privately that current-skill references were re-entered this turn rather than assumed from memory; previous AI prose was used as shared context/feedback, not as the style template; a fresh calibration pass occurred for substantial normal prose; the current presentation spine was rebuilt or explicitly recovered from visible shared facts; regeneration was rendered from a blank page (or, for extension, the new section was); and current Surface Compaction and Gate were applied.

If a required supporting reference is unavailable, do not silently behave like a local patch while claiming a full skill regeneration. Use the strongest available current-skill fallback and state the limitation when it materially affects the requested artifact.
