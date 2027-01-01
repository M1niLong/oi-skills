# Architecture smoke suite

Run this small suite after any production-policy change. `manifest.yaml` is the authoritative membership source; this file documents the fixed capability slots. Use only each fixture's `## Prompt`; keep evaluator notes hidden from the generator.

- [R3](r03.md): routing/scope — local question must stay local.
- [R7](r07.md): Hint single-step — reveal one next blocker and stop.
- [R11](r11.md): rewrite fidelity — preserve a supplied correct method.
- [R14](r14.md): destination formatting — chat math serialization.
- [R30](r30.md): surface closure — omission must not leave dangling notation.
- [R31](r31.md): brief epistemic depth — local intuition vs. classic reusable fact.
- [R36](r36.md): Reduce positive case — remove a proved pseudo-choice.
- [R37](r37.md): Reduce safety pair — preserve a genuine choice.
- [R42](r42.md): Represent positive case — choose the cleaner equivalent state.
- [R43](r43.md): Represent safety pair — preserve necessary state.
- [R44](r44.md): Solve selection positive case — compare verified routes.
- [R45](r45.md): Solve selection safety pair — verification beats elegance.
- [R46](r46.md): reader contract — `log` may omit cheap-after-statement proof.
- [R47](r47.md): reader-contract safety pair — `brief` still keeps a compact bridge.
- [R49](r49.md): progressive Hint — one blocker per release step plus invariant closure.
- [R50](r50.md): O&C — real state-changing disagreement without transcript-format leakage.

The smoke suite is capability-balanced rather than chronology-balanced. Add or replace a smoke member only when a new failure class lacks a representative slot; do not grow it merely because a new release fixture was added.

If a smoke case fails, diagnose the earliest layer (Solve / Reduce / Represent / Write / routing) before touching rules. Passing smoke is necessary but not sufficient for release; run the full benchmark in [README](README.md) before packaging.
