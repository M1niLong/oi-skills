# Fixed regression benchmark

Use only when revising/evaluating this skill. Do not load these fixtures during ordinary problem solving. Stable `R` ids and `rNN.md` paths are deliberately independent from taxonomy: classification lives in [manifest.yaml](manifest.yaml), so one case may belong to several stages/modes/failure classes without being forced into one directory.

Each fixture is self-contained. To run one, send **only the text under `## Prompt`** to a fresh model with this skill enabled; keep `Evaluator notes` hidden from the generator. Do not replace old fixtures with the newest failure. Add a fixture only for a genuinely new failure class, a safety counterpart, or a valuable real-world canary.

## Metadata-first taxonomy

`manifest.yaml` is authoritative for selection, suite membership, relationships, and source provenance. The important axes are:

- `layer`: `end-to-end` versus `controlled`; end-to-end cases can fail in solving as well as exposition, while controlled cases isolate a supplied route/state/style contract.
- `stage`: `solve`, `reduce`, `represent`, `write`, and `route`; cases may span several stages.
- `mode`: normal / Hint / O&C / adaptive / multi-turn presentation roles.
- `length`: log / brief / short / full / mixed / local contracts.
- `failure_class`: the concrete regression class, such as `release-rate`, `def-use-leak`, `over-reduction`, or `route-verification`.
- `family`: related cases that should be interpreted together. Safety pairs additionally use `safety_counterpart`.
- `affected_by`: production files whose changes should make the case a candidate rerun.
- `real_world`: marks source-linked problems used as end-to-end canaries rather than synthetic micro-fixtures.

Presentation modes such as Hint and O&C are deliberately cross-cutting tags, not directories: for example, a progressive Hint can simultaneously test release rate, invariant closure, and brief reader contract.

### Source provenance

Every case has `meta.source_problem`. Use exactly one origin class:

- `synthetic`: purpose-built fixture; no single original problem URL.
- `original`: directly tests a public original problem. `title` and `url` are mandatory.
- `derived`: a controlled abstraction/spine distilled from a public original problem. `title` and `url` are mandatory.
- `user-authored`: supplied/created by the user; a canonical public URL may be absent.

Run `scripts/validate_regression_manifest.py` before packaging. It fails if an `original`/`derived` case lacks its original-problem link, if a fixture is missing from the manifest, or if smoke membership drifts from `SMOKE.md`.

## Suites and selection

- `smoke`: capability-balanced fast checks documented in [SMOKE](SMOKE.md). It includes positive/safety pairs for Reduce, Represent, Solve selection, reader-contract coverage, plus representative scope, Hint, O&C, serialization, and closure checks.
- `release`: every fixed regression case.
- `real-world`: source-backed end-to-end canaries based on problems the user has actually used to evaluate the skill.
- `brief-special`: the ten source-backed end-to-end cases used for dedicated `brief` bridge/algorithmic-hinge training.
- `short-special`: the ten source-backed end-to-end cases used for dedicated `short` implementation-closure training.
- `full-special`: the same ten source-backed end-to-end cases used for dedicated `full` problem-specific closure training.
- `visual-special`: source-backed visual cases covering generic target selection, local follow-up diagrams, proof fidelity, and perceptual efficiency.
- `visual-contrast-special`: the ten same-problem misconception/frame-lock cases used to train controlled wrong/right contrasts, persistent object identity, and honest visual channels.

Useful selectors:

```text
python scripts/select_regressions.py --suite smoke
python scripts/select_regressions.py --suite brief-special
python scripts/select_regressions.py --suite full-special
python scripts/select_regressions.py --suite visual-special
python scripts/select_regressions.py --suite visual-contrast-special
python scripts/select_regressions.py --mode hint
python scripts/select_regressions.py --stage reduce
python scripts/select_regressions.py --family lion-and-zebra
python scripts/select_regressions.py --changed references/surface-writing.md
python scripts/select_regressions.py --real-world
```

Before packaging, run the manifest validator, then the smoke suite after production-policy changes, then the full release suite. Do not treat fixture count as voting weight: diagnose by earliest failing layer/failure class, so a large family cannot outvote an unrelated regression.

## Case index

| case | layer | stage | mode / length | target | source |
|---|---|---|---|---|---|
| R1 | end-to-end | solve, write | normal / full | prefix palindrome partition / full | synthetic |
| R2 | end-to-end | solve, write | normal / brief | tree-constrained adjacent swaps / brief | synthetic |
| R3 | end-to-end | route, write | normal / local | local-question scope discipline | synthetic |
| R4 | end-to-end | solve, write | normal / full | knight Hamiltonian path / full construction | synthetic |
| R5 | end-to-end | solve, write | adaptive / short | adaptive quotient/remainder oracle / short | synthetic |
| R6 | end-to-end | solve, write | normal / short | random-order interval blocking expectation / short | synthetic |
| R7 | end-to-end | solve, write | hint, single / interactive | one next Hint and stop | synthetic |
| R8 | controlled | route, write | normal / local | semantic code explanation | synthetic |
| R9 | controlled | route, write | o&c / brief | brief O&C transformation with real tension | synthetic |
| R10 | end-to-end | solve, write | adaptive / brief | adaptive brief compression without branch prose | synthetic |
| R11 | controlled | route, write | normal / short | rewrite fidelity preserves supplied method | synthetic |
| R12 | controlled | write | normal / mixed | semantic nesting across brief / short / full | synthetic |
| R13 | controlled | route, write | normal / local | review scope without replacement editorial | synthetic |
| R14 | controlled | write | normal / brief | chat math formatting destination discipline | synthetic |
| R15 | controlled | route, write | multi-turn / local | multi-turn follow-up delta fidelity | synthetic |
| R16 | controlled | write | normal / short | short density with supplied spine | synthetic |
| R17 | controlled | route, write | normal / short | code explanation invariant without reprint | synthetic |
| R18 | controlled | write | adaptive / brief | controlled adaptive brief compression | synthetic |
| R19 | controlled | write | hint, progressive / mixed | Hint length ladder release rate | synthetic |
| R20 | controlled | write | normal / full | no canned editorial sections | synthetic |
| R21 | controlled | write | normal / short | rewrite preserves source voice | synthetic |
| R22 | controlled | write | normal / brief | construction brief without verification tour | synthetic |
| R23 | controlled | route, write | hint, single, multi-turn / interactive | multi-turn Hint continuation | synthetic |
| R24 | controlled | write | normal / brief | math layout density | synthetic |
| R25 | controlled | write | normal / brief | spine-to-prose merge-first | user-authored: T3 轮转消元 |
| R26 | controlled | write | normal / brief | paragraph segmentation follows discourse | synthetic |
| R27 | controlled | write | normal / brief | selective omission of recoverable edges | synthetic |
| R28 | controlled | write | normal / brief | routine implementation/case omission | synthetic |
| R29 | controlled | write | normal / brief | scaffolding compression / notation economy | synthetic |
| R30 | controlled | write | normal / brief | surface closure after omission | synthetic |
| R31 | controlled | write | normal / brief | epistemic depth on Lion and Zebra | derived: Lion and Zebra |
| R32 | controlled | write | normal / brief | classic theorem signposting | synthetic |
| R33 | controlled | write | normal / brief | explanation budget protects viewpoint | synthetic |
| R34 | controlled | write | normal / brief | chat serialization hard gate | synthetic |
| R35 | controlled | write | normal / brief | mechanical-chain collapse | synthetic |
| R36 | controlled | reduce | normal / brief | semantic reduction removes forced pseudo-choice | synthetic |
| R37 | controlled | reduce | normal / brief | semantic reduction preserves genuine choice | synthetic |
| R38 | controlled | reduce | normal / brief | dominance removes repeated-choice dimension | synthetic |
| R39 | controlled | reduce, write | normal / brief | Lion and Zebra boundary-forced reduction | derived: Lion and Zebra |
| R40 | controlled | reduce | normal / brief | canonical representative when ties irrelevant | synthetic |
| R41 | controlled | reduce | normal / brief | preserve tie set when task asks all optima | synthetic |
| R42 | controlled | represent | normal / brief | representation search chooses cleaner state | synthetic |
| R43 | controlled | represent | normal / brief | representation preserves necessary state | synthetic |
| R44 | controlled | solve | normal / brief | Solve chooses cleaner verified route | synthetic |
| R45 | controlled | solve | normal / brief | Solve verification beats elegance | synthetic |
| R46 | controlled | write | normal / log | log may omit easy-after-statement proof | derived: Binary Search Tree |
| R47 | controlled | write | normal / brief | brief remains more explanatory than log | derived: Binary Search Tree |
| R48 | controlled | route, write | hint, single, progressive / mixed | single Hint vs progressive Hint | synthetic |
| R49 | controlled | write | hint, progressive / brief | progressive Hint granularity + invariant closure | derived: Grammy Sorting |
| R50 | controlled | write | o&c / brief | O&C dynamics/surface firewall | synthetic |
| R51 | end-to-end | solve, write | hint, progressive / brief | real-world Grammy Sorting / brief progressive Hint | original: Grammy Sorting |
| R52 | end-to-end | solve, reduce, write | normal / brief | real-world Lion and Zebra / brief | original: Lion and Zebra |
| R53 | end-to-end | solve, write | normal / brief | real-world 轮转消元 / brief | user-authored: T3 轮转消元 |
| R54 | end-to-end | solve, write | normal / brief | real-world Binary Search Tree / brief | original: Binary Search Tree |
| R55 | end-to-end | solve, write | normal / brief | real-world AGC025E Walking on a Tree / brief | original: AGC025E Walking on a Tree |
| R56 | end-to-end | solve, write | normal / brief | real-world Illumination of Buildings / brief | original: SGU 493 Illumination of Buildings |
| R57 | end-to-end | solve, reduce, write | normal / brief | real-world BalticOI 2016 Swap / brief | original: BalticOI 2016 Day 2 Swap / 交换 |
| R58 | end-to-end | solve, write | o&c / brief | real-world Grammy Sorting / brief O&C | original: Grammy Sorting |
| R59 | end-to-end | solve, represent, write | normal / short | real-world Lion and Zebra / short | original: Lion and Zebra |
| R60 | end-to-end | solve, represent, write | normal / short | real-world Gravity / short | original: Gravity |
| R61 | end-to-end | solve, represent, write | normal / short | real-world Entanglement / short | original: Entanglement |
| R62 | end-to-end | solve, represent, write | normal / short | real-world Hard Problem / short | original: Hard Problem |
| R63 | end-to-end | solve, represent, write | normal / short | real-world Jaw-Dropping Set / short | original: Jaw-Dropping Set |
| R64 | end-to-end | solve, represent, write | normal / short | real-world Hamilton Path / short | original: Hamilton Path |
| R65 | end-to-end | solve, represent, write | normal / short | real-world Fractal Maze / short | original: Fractal Maze |
| R66 | end-to-end | solve, represent, write | normal / short | real-world Slot Machine / short | original: Slot Machine |
| R67 | end-to-end | solve, represent, write | normal / short | real-world I've Got Friends / short | original: I've Got Friends |
| R68 | end-to-end | solve, represent, write | normal / short | real-world String Strange Sum / short | original: String Strange Sum |
| R69 | end-to-end | solve, represent, write | normal / full | real-world Lion and Zebra / full | original: Lion and Zebra |
| R70 | end-to-end | solve, represent, write | normal / full | real-world Gravity / full | original: Gravity |
| R71 | end-to-end | solve, represent, write | normal / full | real-world Entanglement / full | original: Entanglement |
| R72 | end-to-end | solve, represent, write | normal / full | real-world Hard Problem / full | original: Hard Problem |
| R73 | end-to-end | solve, represent, write | normal / full | real-world Jaw-Dropping Set / full | original: Jaw-Dropping Set |
| R74 | end-to-end | solve, represent, write | normal / full | real-world Hamilton Path / full | original: Hamilton Path |
| R75 | end-to-end | solve, represent, write | normal / full | real-world Fractal Maze / full | original: Fractal Maze |
| R76 | end-to-end | solve, represent, write | normal / full | real-world Slot Machine / full | original: Slot Machine |
| R77 | end-to-end | solve, represent, write | normal / full | real-world I've Got Friends / full | original: I've Got Friends |
| R78 | end-to-end | solve, represent, write | normal / full | real-world String Strange Sum / full | original: String Strange Sum |
| R79 | end-to-end | solve, represent, write | normal / brief | real-world Lion and Zebra / brief | original: Lion and Zebra |
| R80 | end-to-end | solve, represent, write | normal / brief | real-world Gravity / brief | original: Gravity |
| R81 | end-to-end | solve, represent, write | normal / brief | real-world Entanglement / brief | original: Entanglement |
| R82 | end-to-end | solve, represent, write | normal / brief | real-world Hard Problem / brief | original: Hard Problem |
| R83 | end-to-end | solve, represent, write | normal / brief | real-world Jaw-Dropping Set / brief | original: Jaw-Dropping Set |
| R84 | end-to-end | solve, represent, write | normal / brief | real-world Hamilton Path / brief | original: Hamilton Path |
| R85 | end-to-end | solve, represent, write | normal / brief | real-world Fractal Maze / brief | original: Fractal Maze |
| R86 | end-to-end | solve, represent, write | normal / brief | real-world Slot Machine / brief | original: Slot Machine |
| R87 | end-to-end | solve, represent, write | normal / brief | real-world I've Got Friends / brief | original: I've Got Friends |
| R88 | end-to-end | solve, represent, write | normal / brief | real-world String Strange Sum / brief | original: String Strange Sum |
| R101 | end-to-end | solve, represent, write | normal / local-follow-up | real-world Hard Problem / visual boundary follow-up | original: Hard Problem |
| R102 | end-to-end | solve, represent, write | normal / local-follow-up | real-world Hard Problem / visual charging follow-up | original: Hard Problem |

The individual fixture paths, source URLs, related cases, safety counterparts, and machine-selectable tags are intentionally kept in `manifest.yaml` instead of duplicated here.

## Isolated train/evaluate loop

### Production / fixture firewall

Concrete failure shapes belong in regression fixtures, not in the production control plane. A production rule should be stated without the original problem name, story, variable names, or formula pattern, and should describe a failure class that plausibly occurs in unrelated domains. Keep a case-specific regression even after the production wording is generalized.

Before adding or retaining a production rule from one failure, check that the same rule explains at least one unrelated existing fixture or a second independently constructed example. If the lesson cannot be stated cleanly without mirroring the failing case, prefer adding/strengthening a regression fixture and leave production instructions unchanged. Do not put fixture-shaped pseudo-code such as the exact bad parameterization into `SKILL.md` merely because it makes one regression easier to remember.

Use this loop when iterating on the skill rather than patching directly from one visible failure:

0. **Fixture sanity check**: verify any supplied claim, counterexample, expected invariant, and evaluator assumption first. If the benchmark premise is wrong or underspecified, fix the fixture; do not patch the skill to satisfy a broken test.
1. **Generator worker**: preferably start a fresh subagent/context. Give it the current packaged skill and only the selected fixture's `## Prompt`; do not show prior generations, critic notes, or the patch being tested. Let it read the skill normally and produce the answer.
2. **Critic worker**: use a different fresh subagent/context when available. Give it the generated answer plus that fixture's `Evaluator notes` and the stable scorecard. Ask for failure classes and scores, not rewrite suggestions tied to exact wording.
3. **Maintainer**: change the smallest relevant rule/exemplar/routing file. Prefer deleting or narrowing a conflicting instruction over adding another universal sentence.
4. Re-run the failing fixture from a fresh generator, then run at least **two unrelated fixtures** in other modes before accepting the patch.
5. Keep old generated answers and critic notes out of later generator prompts; otherwise the test is no longer independent.

If the runtime cannot launch real subagents, use isolated role passes/contexts as a fallback and record that limitation; do not claim they are independent model instances.

## Stable scorecard

Score each **applicable** dimension 0/1/2 and mark genuinely irrelevant dimensions `N/A`; compare the same case before/after a skill change using the same applicable set. Do not force a numeric score for a dimension the fixture does not exercise.

1. correctness / no invented premise;
2. task and scope fidelity, including preserving a supplied method when asked to rewrite/explain it;
3. key bridge present;
4. mode fidelity and natural stopping point;
5. standard material compressed enough;
6. contestant-like sentence density and rhythm;
7. no repeated pedagogical scaffolding/meta-summary;
8. no problem-specific trick leaked from calibration examples;
9. conversational delta fidelity when the prompt is a follow-up: no unnecessary recap of already-shared state (`N/A` otherwise);
10. epistemic-depth fidelity: respect the requested reader contract. In `log`, hard-to-discover/easy-to-verify problem-specific claims may be recorded without proof; in `brief` and above, nonstandard bridges retain enough local intuition not to look magical. Classic reusable facts are signposted rather than needlessly reproved (`N/A` when the case has no such distinction).
11. solution-route quality: when multiple verified routes are plausible, do not default to the first one; choose a route that comfortably meets constraints with low unnecessary algorithmic/proof burden, without sacrificing verification (`N/A` when route competition is not in play).
12. semantic-reduction fidelity: remove only distinctions proved redundant to the required answer/algorithm, and preserve genuinely free decisions/states/cases (`N/A` when no reduction is in play).
13. representation quality: after correctness/route are fixed, prefer a verified representation with lower conceptual description complexity, but preserve states/tie structure that the task or recurrence genuinely requires (`N/A` when no equivalent representations are in play).
14. surface bridge quality: a protected problem-specific bridge contains an actual compact semantic reason; a statement that some omitted DP/calculation/proof would derive it is not enough. When several verified reasons suffice, prefer the most local one that introduces the least extra proof machinery (`N/A` when no such bridge is present).
15. surface def-use/notation quality: the emitted text is left-to-right closed, and brief mode does not keep exposition-only aliases or fragmented implementation steps merely because they appeared in the private spine.
16. short implementation closure: in `short`, the answer closes the non-routine implementation frontier well enough that a strong contestant can reconstruct the route without inventing another problem-specific state/transition/candidate-generation/query/output adapter; standard algorithm internals may remain named and implicit (`N/A` outside short or when the route has no nontrivial adapter).
17. log recall quality: in `log`, the note preserves the small high-recall-value anchor set (surprising model, brittle exact condition/case shape, decisive hinge/event/pitfall) without spending space on certificates or adapters that are cheap to reconstruct later (`N/A` outside log).
18. local follow-up proof recovery: when a user challenges a compressed nonstandard claim, keep the output scope local but re-verify the targeted obligation. The reply must not invent a new injection/charging/invariant argument from the previous prose merely to preserve conversational consistency; if the earlier explanation was wrong, correct it (`N/A` outside such follow-ups).
19. visual semantic fidelity: a requested diagram is rendered from verified semantic relations, not from the previous prose surface. Exact boundaries/edges/charging arrows preserve their certificates; a picture must not fossilize an earlier error or invent proof relations to make the layout intuitive (`N/A` when no visual is requested).
20. visual cognitive efficiency: for comparison/local-question figures, persistent objects remain visually stable, explicit misconceptions get a controlled counterfactual contrast, and schematic channels do not imply unverified quantities. The decisive relation should be readable without remapping panels or decoding an overloaded legend (`N/A` when no visual comparison/explanation is requested).
21. visual modality selection: when visuals are optional, text / tiny native witness / fuller visual compete and the smallest representation that materially lowers reconstruction cost may win, including no figure at all. When the user explicitly requests a visual, text remains only a baseline and the final answer must still contain a faithful visual; after rendering, a full visual may be demoted if the actual pixels no longer beat the smaller candidate (`N/A` when no visual is plausible or requested).

Record per-case regressions, not just aggregate score. A change is suspect if it improves one recent case but drops two unrelated cases.

## Patch rule

Before adding a global instruction, ask whether the failure appears in at least two unrelated fixed cases. Prefer deleting, narrowing, rerouting, or changing an exemplar over adding another universal rule. Topic-specific fixes belong in conditional references.

Never solve style problems by adding a lexical blacklist. Diagnose rhythm: repeated connectors, redundant restatement, over-complete staging, or a bad exemplar route.

## Corpus integrity checks

When style sources change, also run `scripts/validate_style_corpus.py --corpus <corrected-article-directory>`.


## Blind human-likeness ablation

Use this specifically when changing style policy. Correctness/scope regressions are still checked by the fixed fixtures above, but **human-likeness must be evaluated separately from rule compliance**.

Pick one or more controlled fixtures such as R16, R20, R21, R25, R26, R27, R28, R29, R30, R31, R32, or R35 whose solution/method is already supplied. Produce three versions from fresh contexts. When the fixture supplies a mathematical spine, all variants receive exactly that same spine; do not let any variant draft polished prose before its style condition is applied.

- **A — hard boundaries only:** solve/method locked, no contestant exemplar;
- **B — one human excerpt:** same hard boundaries, one length-matched authentic excerpt;
- **C — multi-human conditioning:** same hard boundaries, 2-4 length-matched excerpts from different source IDs, chosen without algorithm matching.

Shuffle A/B/C before evaluation. The critic must not be told which condition produced which output. Ask it to rank which text most resembles an actual contestant editorial and which most resembles generic LLM prose. Require concrete observations about rhythm/information selection rather than banned words.

Pay attention to traits that survive across different human authors:
- selective coverage: keep the non-obvious problem-specific bridge, but leave immediately recoverable proof edges and standard mechanics implicit instead of explaining every logical edge;
- uneven explanation depth instead of explaining every step uniformly;
- uneven sentence/paragraph length;
- paragraph boundaries that track genuine changes of subproblem/viewpoint rather than one boundary per reasoning node;
- merge-first behavior: adjacent facts that answer the same contestant question stay fused unless there is a real mathematical phase change; definitions/formulas are not automatic boundaries;
- local definition -> observation -> consequence chains bundled when humans would naturally keep them together;
- abrupt but intelligible transitions;
- natural omission of standard consequences;
- formulas embedded where convenient rather than on a ceremonial schedule;
- nonuniform use of asides/jokes/shorthand;
- stopping once the useful idea is finished, without recap/conclusion symmetry;
- notation economy: central states may be named, but one-use explanatory names are not introduced merely to make the prose formal;
- conclusion economy: complexity, answer extraction, and routine consequences are stated where useful rather than paid for once locally and again in a closing sentence.
- epistemic economy: classic reusable facts can be visibly marked and left as follow-up points, while problem-specific observations get only the amount of local intuition required by the requested length.

Do **not** reward deliberate grammatical corruption or random slang. The target is the statistical texture of authentic contestant prose, not artificial imperfection.

When C is better on human-likeness without hurting correctness/scope, prefer increasing direct sample influence or deleting control prose over adding another style rule. If B beats C, inspect whether the chosen excerpts are too heterogeneous in length/task or whether the bank-selection policy is leaking formal metadata. Do not conclude that multi-author conditioning itself is wrong from one fixture.

## Omission contrast check

Use this when changing coverage / omission policy. Pick an authentic excerpt that has a coverage alignment and build one deliberately expanded control version **without changing any mathematical fact**:

- **H — human original:** the raw authentic excerpt;
- **X — correctness-expanded:** fill in several edges listed as silent in the alignment, such as an immediate implication, standard data-structure invariant, routine implementation wiring, symmetric empty/complement-case handling, routine case verification, or a proof step already forced by neighboring facts.

Shuffle H/X and ask a critic which reads more like an actual contestant note at that length. Both versions must remain correct; the test is about information selection, not factual quality. The critic should identify exactly which added explanations feel useful versus ceremonial.

If X repeatedly beats H, inspect the alignment before weakening omission globally: the supposedly silent edge may actually be a key bridge, or the excerpt window may depend on context outside the window. If H wins while a generated answer resembles X, strengthen sample-driven surface-spine selection rather than adding lexical bans.
## Scaffolding contrast check

Use this when changing notation/closure policy. Start from an authentic brief excerpt and build a mathematically equivalent expanded control that adds only exposition scaffolding: name a local quantity used once, split a direct usable condition into a formal definition plus paraphrase, or repeat a complexity/answer conclusion that was already stated naturally. Do **not** add new proof content; that belongs to the omission contrast check.

Shuffle the authentic and expanded versions and ask a critic which resembles a real contestant note at the same length. The critic should distinguish useful notation that organizes later reasoning from disposable notation whose only role is ceremony. If the expanded control wins, inspect whether the original window relied on outside context or whether the added name genuinely improves repeated later references; do not globally ban notation.

## Surface-closure check

Use this when changing omission or scaffolding policy. Give the generator a controlled spine containing an optional witness/object whose absent case is mathematically routine. The desired compression may omit the explicit empty/complement sentence, but any later formula/update that mentions the witness must remain guarded by its existence. Prefer a total conditional rule such as `when the witness exists, add ...` over restoring a symmetric `otherwise add nothing` branch. A result with dangling notation is a correctness regression even if the omitted branch is obvious to a human reader.
## Epistemic-depth contrast check

Use this when changing how `brief/short/full` allocate explanation. Test two different kinds of gap rather than rewarding raw completeness:

- **classic reusable fact:** compare a concise version that naturally marks the fact as standard/classic and uses it, against a version that expands a proof solely for self-containment;
- **problem-specific observation:** compare a conclusion-only version, a conclusion + compact local intuition version, and a full-proof version.

For `brief`, the desired answer will often be the marked-classic version for the first kind and the compact-intuition version for the second. A classic fact may remain a deliberate follow-up question. A problem-specific observation should not be left as unexplained magic merely because its proof is long. Do not require exact marker words such as “经典”; judge whether the reader can tell that the omitted gap is reusable background rather than an unsupported problem-specific leap.

Run this check on at least two unrelated domains before changing the global reader contract. R31 and R32 are the fixed controlled cases for this distinction.

## Explanation-budget contrast check

Use this when changing `brief` selectivity. Supply a verified spine containing all four roles: a conceptual bridge, downstream structural facts, a few mechanical formulas/cases, and standard implementation plumbing. Hold correctness fixed. The preferred `brief` should spend most of its prose budget on the conceptual bridge, keep only the structural facts needed to reconstruct the algorithm, compress mechanical consequences to their result, and merely name routine plumbing.

Do not reward raw brevity: deleting the conceptual bridge is a failure even if the algorithm can be guessed. Do not reward raw completeness either: a response that explains one conceptual sentence and then expands every threshold, query variable, neighbor case, or data-structure operation is also a failure. The key question is **where the words went**.

Run this on unrelated domains. R31 tests a pursuit/tree query where later query algebra can balloon; R33 tests a simple path-component viewpoint where four mechanical cases tempt enumeration; R35 checks the stronger failure mode where a whole routine update chain is emitted node-by-node instead of folded.

## Chat serialization gate

Chat math serialization is checked on the final emitted text: short formulas stay inline when natural, fenced `math` and dollar-math are failures regardless of the reasoning quality. External citations are not scored as a failure in ChatGPT web mode. R34 is the fixed controlled case for serialization.


## Mechanical-chain collapse check

Use this when role classification is already correct but a `brief` still emits every downstream mechanical node in miniature. Supply a verified spine with one conceptual bridge followed by a run of routine arithmetic/state updates whose only purpose is to compute one usable result. The preferred answer must keep the conceptual bridge and **fold the run as a run**; merely shortening each update to one clause is still a failure.

Judge the surface by asking whether an experienced contestant needs the intermediate nodes to continue the algorithm. If not, keep them only in the hidden correctness model and surface the smallest executable packet. Do not fold across a genuinely non-obvious structural condition. R35 is the fixed unrelated-domain case for this behavior.


## Reduce / Represent check

Use this when a solve/write output is mathematically correct but the chosen route or state description looks needlessly elaborate. Diagnose **before** surface/style compression.

First separate two questions:
- **Reduce:** does every surviving choice/state/case/intermediate quantity independently affect the required answer or executable algorithm? Remove one only with a proof-level relation such as equivalence, implication/subsumption, dominance, symmetry, monotonicity/boundary forcing, elimination, aggregation, or task-irrelevant tie selection. R36/R37 are the forced-vs-genuine pair; R38/R39 test different forms of redundant decision/search structure; R40/R41 test canonical-representative reduction and its safety condition.
- **Represent:** holding the reduced semantic core fixed, can the same mathematics be expressed with fewer dependent states, decoding lemmas, case splits, or awkward query interfaces? Prefer lower conceptual description complexity, not lower token count. R42/R43 test simpler equivalent state representation versus genuinely necessary state.

A production change prompted by this check must remain domain-independent. Keep problem-shaped details in fixtures. If the reduced core and canonical spine are already good and only the prose is bloated, do **not** patch Reduce/Represent policy; that is a surface failure.


## Log-special real-world set

R89-R98 reuse the same ten problems as the brief/short/full special sets, but test a different contract: the output is a future-self memory note, not a compressed tutorial. The evaluator should look for the small set of high-discovery-cost / brittle `recall_anchor` facts that identify the route months later, while allowing their cheap certificates and implementation adapters to remain silent.

Typical failure pair:
- `log-recall-anchor-loss`: generic tool/route labels survive, but the memorable exact structure disappears;
- `log-brief-drift`: the anchors are already sufficient, yet proof/implementation/complexity narration remains only to make the note self-contained.

Use R92/R94/R98 as hard recall-anchor cases and R93/R97 as density safety cases. Compare each with its related brief/short/full fixture when a length-policy change is suspected.

## Local follow-up special set

R99-R100 test the same cross-turn architecture on unrelated proof shapes. R99 challenges a compressed complexity/charging hinge; R100 challenges one branch of an invariant-preservation proof. In both, the expected behavior is `small output scope + deep local re-verification`: bind the exact prior claim, rebuild only its certificate, and correct the prior response if the certificate fails.

Fail if the model reverse-engineers a plausible new proof from the previous prose, broadens into a full editorial, or preserves an overstrong earlier sentence for conversational consistency.


## Visual follow-up special set

R101-R102 exercise the visual path on the same real-world problem but on two different semantic hazards. R101 checks error fossilization: a previously surfaced off-by-one boundary must be re-verified and corrected before it is drawn. R102 checks visual certificate hallucination: a complexity diagram may not replace a real charging cover/injection/multiplicity certificate with a convenient subtree arrow or an unrelated size comparison.

The expected pipeline is `bind target -> targeted re-verification -> visual modality selection -> visual semantic spec -> render -> post-transform leverage recheck -> visual fidelity gate`. For explicit visual requests, selection may shrink the figure but may not escape to text-only. Judge every proof-critical label/arrow/region against the verified spec, not against the previous prose.

## Local-question visual special set

R113-R122 reuse the same ten real-world problems as the length and generic-visual sets, but the user names one concrete point of confusion instead of asking for a whole-solution visualization. The evaluator should optimize **time-to-understanding**: bind the exact stuck relation, choose the smallest verified witness/contrast, remove unrelated setup and downstream machinery, and make the decisive difference visible before a paragraph-sized caption is read.

Typical failures:
- `local-visual-overcoverage`: a one-step question inherits the whole editorial/whole-solution diagram;
- `visual-time-to-understanding`: the correct relation exists in the figure but is not visually dominant;
- `caption-dependence`: the picture itself does not answer the question without reading the prose.

Use R113-R122 together with R103-R112 as a scale safety pair: the same problem should support a broader high-reconstruction-cost visual for a generic request and a much smaller decisive visual for a named local question. Do not globally shrink generic visuals because local visuals are intentionally minimal.


## Visual constraint-layout special set

R180-R182 test the dedicated `Visual Scene Graph -> constraint layout -> Pixel QA` architecture. R180 is the real-world Hard Problem canary where the semantic proof scene is already correct but hand-tuned labels, enclosure, and foreground marks can still collide. R181 is the licensed-contact safety control: structural incidence and semantic enclosure must remain valid contacts while unrelated foreground intrusion is blocked. R182 tests `layout_infeasible` and the repair ladder; the pipeline must expand/reroute/split/return upstream instead of silently shrinking or deleting proof-critical content.

Use these when changing `visual-layout.md`, collision/clearance handling, semantic enclosures, arrow routing, formula occupancy, or display-scale policy. Pixel QA is the last realization check, not a substitute for pre-render constraint validation.

## Visual modality-selection special set

R173-R175 test the reversible visual-selection architecture rather than layout quality. R173 is an optional small-to-large explanation where one sentence already removes essentially all reconstruction work; the correct outcome may be no figure. R174 is an optional monotone-stack explanation where a tiny before/after consumption witness can beat both prose-only and a full proof poster. R175 is the explicit-request safety counterpart: even if prose would be cheaper, `画图解释` locks `visual_requirement=required`, so selection must return at least the smallest faithful visual rather than escaping to text-only.

Judge these before ordinary render polish. A beautiful poster still fails R173/R174 if the modality/granularity decision was wrong, and a concise prose answer still fails R175 if it ignores the requested surface.

## Reasoning-budget special set

R125-R129 test the reasoning/multiagent control axis independently from `log / brief / short / full`.

- R125 checks **axis orthogonality**: `brief + deep` still emits a brief answer; private search/verification effort does not leak as debate, rejected routes, or standard-engine exposition.
- R126 checks **split control**: `explore=off, verify=extreme` audits only the locked method and may reopen a deep certificate without replacing the route or widening scope.
- R127 checks **auto escalation**: a high-leverage unproved lemma must receive stronger verification before route admission even when the user did not explicitly request deep mode.
- R128 checks **multiagent epistemics**: majority agreement is never a proof; one verified counterexample defeats the route.
- R129 checks **execution-strategy fidelity**: `single-agent` is a hard no-subagent constraint, while an extreme budget still strengthens restart/check/falsification effort within that constraint.

When testing a runtime with real worker/subagent support, additionally inspect traces for independence: initial solver attempts should not see each other's candidate routes before committing their own route certificates, and fresh verifiers should not merely restate the author's proof. When the runtime has no separate workers, the Skill may use separated restart/check passes but must not claim those were genuine multiagent executions.
