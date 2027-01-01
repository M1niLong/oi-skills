# Prose dev-set findings after 2.5.12

Maintenance only. V1 + V2 are now development/training material, not holdout.

Observed on 18 controlled brief outputs:
- 17/18 ended with a routine complexity/resource sentence;
- generated mean length was about 226 Chinese characters versus about 147 for the active human brief excerpts; sentence count was similar, so the drift was mostly longer, more fully justified sentences rather than more ideas;
- causal connective use was higher than the human surface sample;
- several standard routes surfaced textbook transition/order proofs even when no problem-specific cognitive jump existed.

Diagnosis: earliest failing layer is Select/Compress + presentation-peak eligibility, not math correctness or typography. Two repeated failure classes:
1. `ceremonial-closure-tail`: routine answer/complexity is surfaced because the spine contains it, then emitted as a terminal completeness sentence;
2. `routine-proof-inflation`: a standard engine transition/invariant is promoted into reader-facing explanation without being a genuine cognitive jump.

Repair principle for 2.5.13:
- routine resource bounds stay private at brief length unless requested, nontrivial, feasibility-critical, route-discriminating, or naturally fused;
- standard-engine correctness does not create an explanation peak;
- preserve all problem-specific bridges, sufficiency arguments, amortization/charging, boundary-critical facts, and explicit user requests.

Do not use the raw character-count gap as a hard length quota. It is evidence of systematic surface pressure, not a target number.
