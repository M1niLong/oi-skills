# QOJ 4881 — Hard Problem complexity visual regression

This is the release benchmark for the tree-centric complexity grammar.

The hero must read as **one rooted tree at first glance**. The path `u3 -> u2 -> u1 -> u0 -> q` is a persistent identity path inside the tree; each receiver is a real branching subtree attached to that path. The four side receiver families increase in topology / depth / canopy mass. The quantitative labels `>= s, >= 2s, >= 4s, >= 8s` refer to **nested ancestor scopes** on the persistent path, not merely to those side branches.

Production rendering uses the vendored d3-flextree algorithm over the **integrated canonical tree**, normalized through Layout ABI 1.0. Graphviz is not used for this hero. The growth scopes are resolved through Selection ABI 1.1 as `subtree(u0)`, `subtree(u1)`, `subtree(u2)`, and `subtree(u3)`. Thus `>= 4s` contains `u1`, `u0`, `q`, and all branches below them as well as the side branch attached at `u2`; the other labels follow the same nested semantics. All four quantitative scopes use Depiction Intent `region` with mesoscopic canopy geometry: local closing may bridge narrow branch gaps, while large bays remain. Attached scopes keep a small attachment notch; the outermost `subtree(u3)` closes naturally.

Because the ranges are nested, the range may use only a very light teal fill below the tree; outer scopes should usually be weaker so overlapping fills/contours do not overpower the topology. Labels are presentation-independent from membership: the benchmark keeps compact boundary labels for smaller ranges and exercises an outside callout with a leader for `>= 8s`. A callout line points to the envelope, not to an arbitrary node.

Release FAIL patterns:

- vertical rail + four receiver cards;
- horizontal combs / fishbones;
- identical receiver silhouettes;
- receiver grouping boundaries more salient than the branches;
- a contour swallowing an unrelated node or cutting the parent attachment;
- a range label floating without a clear range owner;
- a soft range fill becoming card-like / more salient than the tree;
- an outside label whose leader crosses important nodes/branches or points to the wrong range;
- the `O(log n)` inference exists only in prose rather than visible growth.

The sibling PNG is a rendered-output regression artifact, not a style mockup.

## Right-side complexity correspondence (2.3.x)

The top-right `O(k)` panel must follow the actual fixed-`x` charge argument. Its ordered context is `p1 < p2 < ... < pt < x`; the counted source is `p1..pt`, while `x` is a visible landmark/target and is **not** counted. The value evidence is rendered as a strict chain inside the width-`k` window, e.g. `a_x-k <= a_{p_t} < ... < a_{p_1} <= a_x`. The aggregate bracket therefore spans only the `p` candidates and the result is routed to the semantic target `light(x)`.

Release FAIL patterns additionally include:

- inventing an alternating `x_i/y_i` sequence not present in the proof;
- attaching `O(k)` only to an arbitrary evidence subset while omitting the fixed target `x`;
- spanning the `O(k)` bracket across `x` as though the target were one of the counted charge events;
- showing `x`/`light(x)` without a visible relation to the counted `p` events.


## Object-level receiver correspondence (2.5.17)

The receiver identity bridge is a **visible geometry requirement**, not metadata-only QA. For the four identities `R0..R3`, the tree view must resolve to the exact nested receiver range and the doubling view must resolve to the exact stage. Repeated `u_i` labels, hidden semantic identity, or one panel-level `↔` cue are insufficient.

For the Hard Problem benchmark, row alignment is only a support channel. The production realization must draw an explicit per-object source-to-target connector from the real tree-path node `u_i` to the corresponding `R_i` doubling stage, while retaining the shared y coordinate to keep routing simple. These connectors are proof-critical but visually secondary: use thin, low-opacity curves with small endpoints, clearly lighter than native tree branches and much lighter than the persistent spine. The growth direction is then read directly as `u0 / >=s -> u1 / >=2s -> u2 / >=4s -> u3 / >=8s`.

Release FAIL patterns additionally include:

- semantic correspondence groups passing while all four view locators still point to whole panels;
- four compact doubling labels with no per-object visible continuity to the tree;
- one panel-to-panel bridge standing in for the four required object mappings;
- relying on alignment alone when the cross-panel identity is itself a proof obligation;
- correspondence curves so thick, opaque, or saturated that they compete with the tree topology;
- ambiguous connectors without clear source and target endpoints.


## Connector salience refinement (2.5.18)

Explicit correspondence lines are required here, but they are **secondary proof scaffolding**, not the native object being explained. The default benchmark uses roughly 1 px strokes at this canvas scale, opacity around 0.46, small endpoint dots, and soft per-stage hues. This keeps the one-to-one mapping immediately visible without letting the correspondence layer dominate the tree.
