# Prose holdout v1 — 2.5.10 same-context evaluation

Frozen prompt SHA256: `6953cd8ec3937c738ba27834866073f95682632439f33a5d0251dbd74debc4e6`.

Runtime note: generation used the current maintenance model with 2.5.10 release-source rules and the existing human brief calibration; no output was edited or regenerated before this evaluation.

## Per-case taxonomy

| case | correctness | route thesis | key jump | sufficiency / bridge | density | hard fragmentation | notation | verdict |
|---|---|---|---|---|---|---|---|---|
| H1 DAG DP | pass | pass | pass | pass | pass | pass | pass | PASS |
| H2 reroot top-two | pass | pass | pass | pass | pass | pass | pass | PASS |
| H3 one-coupon quotient | pass | pass | pass | pass | pass | pass | pass | PASS |
| H4 subset zeta | pass | pass | pass | pass | pass | pass | pass | PASS |
| H5 weighted intervals | pass | pass | pass | pass | pass | pass | pass | PASS |
| H6 SDR matching | pass | pass | pass | pass | pass | pass | pass | PASS |
| H7 block amortization | pass | pass | pass | pass | pass | pass | pass | PASS |
| H8 2D sweep | pass | pass | pass | pass | pass | pass | pass | PASS |
| H9 KMP occurrence propagation | pass | pass | pass | pass | pass | pass | pass | PASS |
| H10 CHT observable hull | pass | pass | pass | pass | pass | pass | pass | PASS |
| H11 Euler flattening | pass | pass | pass | pass | pass | pass | pass | PASS |
| H12 deadline greedy | pass | pass | pass | pass | pass | pass | pass | PASS |

## Cross-artifact failure analysis

Mechanical metrics:
- 12/12 outputs have exactly 2 paragraphs.
- 0 display blocks across all 12 outputs.
- 10/12 place routine complexity in the final paragraph.
- mean length 229 chars, stdev 29 chars.

Human brief calibration comparison: the 15 active brief excerpts have 2–5 paragraphs (mean about 3.3), often using short paragraph breaks as rhythm without creating mini-sections.

### Repeated systematic failure: soft-boundary overcompression

Earliest failing layer: **Surface Compaction**.

Current 2.5.10 treats paragraph breaks and display blocks as the same class of `visual interruption`. That successfully removes formula-by-formula mini-slides, but it also biases Render/Compaction toward fusing normal contestant-style short paragraphs. The result is cross-task surface regularization: almost every brief becomes `main reasoning paragraph + implementation/complexity paragraph`.

This is not fixed by adding lexical variety. Required architectural repair:
- distinguish **hard interruptions** (display math, heading, list/card/code block) from **soft rhythm boundaries** (ordinary paragraph breaks);
- constrain hard fragmentation against cognitive phases;
- allow soft paragraph breaks inside/between phases when they improve contestant rhythm and do not create ceremonial mini-sections;
- add a safety case so formula compaction does not flatten authentic paragraph cadence.

No other failure repeated often enough in v1 to justify a production change.
