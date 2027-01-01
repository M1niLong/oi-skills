# Reasoning patterns for hard jumps

Read this only when a definition, discovery, parameter, abstraction, or proof step would otherwise appear magical. These are primarily **private derivation checks**. Expose only the amount needed by the requested length.

## 1. Give a hard idea an honest entry point

Possible entry points include a direct choice being uncontrollable, a small case exposing reusable structure, a counterexample isolating a missing condition, a natural extremal bound suggesting a deficit view, or a transformed state becoming monotone/convex/path-like.

The final prose need not enumerate this whole trigger. At `short`, one clause may be enough; at `brief`, omit it if the next step is still a plausible memory trigger.

Never invent historical discovery. Prefer “可以尝试……” to a fabricated “我们比赛时发现……”.

## 2. Let definitions grow from a need

Privately check:

`current obstacle -> missing information -> smallest sufficient object -> definition -> use`.

This is not a mandatory paragraph sequence. If the role of the object is already obvious, define it directly. If the object is the main trick, expose enough of the need that it does not look arbitrary.

## 3. Treat brute force and tabulation as reproducible evidence

If empirical discovery is decisive, know what was enumerated, what uncertainty was tested, what quantities were compared, what pattern survived, and how it leads to the final claim.

Output by length:

- `full`: enough to reproduce the decisive experiment when discovery itself is instructive;
- `short`: name the enumeration/comparison and the resulting conjecture;
- `brief`: a micro-cue such as “打小表观察到……” is enough when the table is not the main idea.

Do not fabricate a hindsight-tailored experiment.

## 4. Motivate unusual parameters only as much as needed

Privately derive what an unusual modulus, threshold, block size, base, split point, or constant must satisfy.

- `full`: show the relevant constraints or search criterion if the parameter choice is non-obvious;
- `short`: one compact feasibility condition often suffices;
- `brief`: state the value directly when its derivation is routine and not the trick.

Separate selection from mere verification internally even when the output compresses them.

## 5. Prefer local certificates for local obstructions

When only a few cases are impossible or exceptional, look for a short checkable obstruction before building a global theorem used nowhere else. The final text should present the certificate, not the search that found it, unless the search path itself is useful.

## 6. Separate the rule from mechanical expansion

When the final method has many symmetric cases, coordinates, transitions, or repeated updates, derive the common rule once and show only the genuinely different interfaces. Present the final table/tree/formula once if needed.

## 7. Topic-specific guidance

For genuinely interactive/adversarial/branch-heavy adaptive strategies, read `adaptive-strategies.md`.

For nontrivial constructive families, gadgets, coordinate/path outputs, tilings, or interface composition, read `constructions.md`.

Do not apply those checks to unrelated problems.
