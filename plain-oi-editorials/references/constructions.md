# Constructive solutions

Read this only when the main difficulty is designing an explicit family of outputs: paths, permutations, coordinates, tilings, gadgets, local replacements, repeated blocks, or similar constructions.

## Explain design before emission

Before presenting a long output rule, state the obligations the construction must satisfy: what must be covered, avoided, connected, ordered, or preserved. Then explain the regular pieces and the interface between them.

A useful causal order is:

`global obligations -> regular pieces -> exposed interface -> connector/local rule -> final emission`.

The “interface” can be endpoints, parity, residue, boundary state, unmatched objects, or any other small summary that controls composition. Do not force endpoint language when another summary is more natural.


## Emit by length

Do all legality/coverage/interface checks internally, but expose only what the requested length needs.

- `full`: explain the global obligations, the regular pieces, the interface/connector, exceptional cases, and the non-obvious verification needed to reconstruct the construction.
- `short`: give the family rule, the small interface/boundary condition that makes pieces compose, genuine exceptions, and complexity; omit routine per-piece checks.
- `brief`: normally give solvable/impossible cases plus **one compact emission rule/formula/table** and at most one key invariant. If a table/formula already specifies every case, do not narrate it case by case.

A construction may require detailed private checking even when the visible brief answer is only a few lines. Record nontrivial legality, coverage, interface, and preservation obligations in the typed canonical spine so Write receives verified obligations rather than reconstructing them from prose.

## Prefer reconstructible representations

If several constructions work, compare the complete description burden, not only asymptotic runtime. Prefer fewer unrelated constants, hardcoded blocks, residue-specific programs, or special connectors when a common rule is equally clear.

Do not require a universal periodic gadget. Sometimes a direct formula is simplest; sometimes a local extension or finite-state interface is better; sometimes genuine parity/residue cases are unavoidable. Explain the invariant that makes the chosen representation natural.

Once one verified representation has a compact family rule, manageable boundary data, and direct implementation, stop searching for theoretical minimality unless the problem asks for it.

## If a small search finds the construction

Say what was searched and what success meant. Depending on the problem, a state might contain an exposed boundary, unused intervals, endpoints, partial degrees, or a local signature; transitions extend the partial construction while respecting legality.

For a small hardcoded base or connector, “逐项检查能过” explains verification but not discovery. In `full`, give at least the finite search/hand-search target or the local constraints that produced it. In shorter modes, a brief note that it was found by bounded search is enough when the details are routine.

## Verify exactly what matters

Check only the relevant properties, such as:

- every emitted object is legal;
- coverage is complete and without forbidden duplication;
- required connectivity/order/path conditions hold;
- interfaces compose between repeated pieces;
- all residue/parity/boundary cases are covered;
- coordinates or indices are translated into the legal range;
- output order does not accidentally duplicate shared boundary objects.

If exact incidences are hard to reconstruct from prose, use `visuals.md` and generate a deterministic figure or compact interface table.
