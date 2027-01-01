# plain-oi-editorials

Local-development snapshot of the current ChatGPT plugin/skill.

## Snapshot

- Plugin version: **2.5.16**
- Plugin release: `pluginrel_6abdd91d43988191904d2287e40288be`
- Exported from: `Plugin_ccdb98328fe88191a7c520eb6d71e885`
- Canonical skill entry: `SKILL.md`
- Intended use: local OMP development, fresh-context regression, corpus experiments, and visual-compiler work.

The repository is a flattened source view of `skills/plain-oi-editorials/` plus the plugin manifests. Thus plugin path `skills/plain-oi-editorials/references/...` appears here as `references/...`.

## Reproducibility policy

Generated visual outputs under `scripts/visual-compiler/out/` are intentionally not mirrored; regenerate them locally from the checked-in compiler and scene fixtures. Python bytecode and plugin-internal binary PNG artifacts are also omitted from this source snapshot.

The editable skill/compiler source, regression manifest, text corpus, holdouts, focused regression fixtures, semantic/visual ABI source, and test programs are included.

## Training baseline

This snapshot includes the current continuation stability, user-authoritative math serialization, surface compaction, paragraph-rhythm, causal-selectivity, and Solve-side route de-complexification work. Use this commit as the baseline before further OMP training.
