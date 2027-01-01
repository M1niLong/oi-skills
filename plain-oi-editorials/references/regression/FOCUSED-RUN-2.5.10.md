# 2.5.10 focused run

| Case | Verdict | Evidence |
|---|---|---|
| S1 default chat dialect | PASS | paren delimiters only; no displays needed |
| S2 explicit dollar override | PASS | deterministic finalizer emitted dollar dialect; no paren math remains |
| S3 serializer safety | PASS | 6 unit cases cover code, fence, escaped dollar, currency, two-way conversion, idempotence |
| F1 algebra/bitwise fragmentation | PASS | 3 prose phases, 2 justified display blocks; short atoms and complexity inline |
| F2 tree/DP fragmentation | PASS | 2 prose phases, 0 display blocks; update/complexity inline |
| C1 artifact continuation | PASS | three full passes: 226/215/223 chars, 0 displays each; no append-only growth |
| C2 local continuation safety | PASS | one 134-char local paragraph; no full regeneration |

Result: 7/7 focused cases PASS in same-context maintenance execution; serializer unit tests 6/6 PASS.
