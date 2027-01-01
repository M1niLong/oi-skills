# Empirical / computational state discovery

Use when a human-readable finite state is not obvious but the problem strongly suggests bounded local memory. Computation may generate a conjectural quotient; verification must still be mathematical or exhaustive over the required finite state space.

## Enumerate reachable local states, minimize, then read semantics — YamadaRyou, NOI 2022 移除石子

First prove operations can be normalized to bounded interval length / bounded local coverage, so truncating values is safe. Enumerate the resulting automaton, minimize `179 -> 18` states, inspect transitions, and infer an even smaller semantic truncation. For larger `k`, repeat dominance/minimization and keep only the minimum added-cost coordinate. The computation is a state-discovery instrument, not a substitute for the locality proof.

## Do not reject a state family as “obviously exponential” before testing its quotient — YamadaRyou, X4

A recursive-stack interpretation looks exponential, but the transition only cares about a multiset/count. When uncertain, build the minimal DFA for fixed parameter `k`; a small automaton can reveal exactly which history distinctions are fake. Use this as a trigger to test equivalence classes, not as permission to ship a giant hard-coded table without proof.

## Counterexamples should refine the conjecture, not merely kill it — YamadaRyou, AT_1202contest_d

A natural generalization from an easy matching case fails only on a parity/last-step boundary. Isolate that boundary, refine the conjecture, and test the refined condition again. This is useful calibration for small-case computation when the failure identifies one missing discrete invariant.

## Parameter tables can reveal the intended finite dimension — YamadaRyou, CF1973F

Discovering the hard bound `tau(x) <= 768` for `x<=1e8` should immediately trigger “can the whole problem be represented over divisor features?” before more elaborate random/structural guesses. Empirical bounds are useful when they expose a directly enumerable dimension.
