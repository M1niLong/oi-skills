# Construction and structural characterization

Use when the difficult step is proving what all feasible/optimal objects look like, or upgrading a necessary condition into a complete construction.

## Rule out shapes before inventing DP — Flamire, CF1368H Breadboard Capacity / IOI 2023 Soccer

Start from a broad cut/connected-region formulation, eliminate one or two decisive forbidden shapes, and define the DP only after the surviving family has a low-dimensional description.

## Local impossibility certificates accumulate into a global shape — YamadaRyou, AGC065F Always Perfect

Parity/matching behavior inside each biconnected component first forces uniform activity. Then a degree-`>=3` certificate constructs incompatible spanning trees, leaving only even cycles in an active block. The final counting structure should appear after these local obstructions.

## Necessary Hall condition -> matching -> witness — YamadaRyou, AGC029F Construction of a Tree

Recognize the necessary set inequality as Hall. Then deliberately ask how a matching creates the requested tree: give the unmatched element a root role, traverse matched structure, and show getting stuck contradicts Hall. This closes necessity into constructive sufficiency.

## Connected regular bipartite graph -> matching -> cycle forest -> arborescence — YamadaRyou, QOJ20259

Turn triples into a connected 3-regular bipartite graph. Delete one perfect matching to get even cycles, contract them, orient restored matching edges, and use equal in/out degree plus weak connectivity to obtain strong connectivity and an outward spanning tree. Each standard theorem has a concrete constructive role.

## Strengthen a true but unusable characterization — YamadaRyou, 颠倒歌

A weaker test family may yield a mathematically correct condition that still has no algorithmic interface. Keep the failure mode, strengthen the tested objects/condition until a canonical graph/object emerges, then prove sufficiency. The final definition should feel demanded by the previous condition's inadequacy.

## Necessary relative-order constraints are already sufficient — YamadaRyou, USACO Counting Haybales P

First derive that values differing by more than one preserve relative order. Then notice same-parity values form fixed orders; interleaving two fixed orders is exactly the remaining freedom, giving a small grid DP. This is a compact `necessary relation -> prove no hidden constraints -> count interleavings` example.
