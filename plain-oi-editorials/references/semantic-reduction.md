# Semantic reduction

Use this for substantial **solve/write** tasks after obtaining a correct, verified solution and before searching for a nice representation. Its job is to shrink the mathematics itself, not the prose.

## Goal

Start from the complete verified solution and ask: **which objects, choices, cases, states, or intermediate claims independently affect the required answer or the executable algorithm?** Remove the rest only when a proof-level relation makes them redundant.

This is semantic minimization. Do not optimize wording yet.

## Reduction moves

Try only the moves that fit the problem; this is not a checklist.

- **equivalence**: merge states/cases that have the same future meaning;
- **implication / subsumption**: if one condition or case is already covered by another, keep the stronger usable statement;
- **dominance**: delete an action/transition/case that can never improve the objective or become decisive;
- **symmetry**: keep one representative plus the symmetry rule instead of duplicating mirrored reasoning;
- **monotonicity / boundary forcing**: remove a free parameter when a proved monotone/extremal argument fixes it at a boundary;
- **elimination**: remove an intermediate variable/state that is uniquely recoverable from surviving ones and is not needed operationally;
- **aggregation**: replace a family of mechanically separate quantities by the one aggregate actually queried later;
- **canonical representative**: when the task needs only one optimum among several tied choices, keep one easiest-to-use representative rather than the whole tie structure.

A reduction is valid only if it preserves every distinction required by the output, later transitions, proof, or implementation. If different values genuinely compete, a state is needed by a recurrence, or the problem asks for all optima/cases, keep them.

## Simplify only inside the chosen route

Route competition has already happened in Solve. Reduce may remove a search/optimization dimension **inside the chosen verified route** when a proof shows that a parameter, branch, transition, or policy family is redundant. It must not silently switch to a qualitatively different algorithm; that belongs to Solve. Conversely, do not invent monotonicity/dominance to force a simpler core.

The test is semantic, not stylistic: after deletion, can the same chosen algorithm still be reconstructed and proved?

## Stop condition

Stop reducing when every remaining object earns its place by at least one of these reasons:

- it is part of the problem-specific conceptual bridge;
- it carries information not recoverable from the rest;
- different values can change an optimal decision or later transition;
- it is required by the requested output;

Do not continue reducing just to minimize symbol count.

## Hand off to representation search

The result is a **reduced semantic core**: a fact-only set of indispensable distinctions and dependencies. It may still have several equally valid state definitions or formulations. That is the next stage's problem.

Do not choose wording, paragraph structure, or human style here. Do not keep discarded alternatives in the core.
