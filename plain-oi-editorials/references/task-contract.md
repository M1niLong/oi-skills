# Task contract

Establish this private contract before substantial work. It fixes **what may change, what the answer owes, what context is shared, and whether outside evidence may enter the run**. Length and presentation do not renegotiate it later.

Use only the fields that matter:

- `intent`: solve/write | rewrite | explain | review | local-follow-up;
- `scope`: full task | named section/claim | conversational delta;
- `method_freedom`: open | locked to supplied method | locked unless a correctness defect is found;
- `notation_freedom`: preserve | exposition-flexible. This controls presentation notation only; it never licenses changing an algorithmic state, recurrence, invariant, guard, or method;
- `shared_state`: definitions, route, algorithmic state semantics, notation, code, earlier surfaced conclusions, and proof/certificate facts actually present in the conversation. Do **not** assume hidden certificates from an earlier turn persist merely because their compressed conclusion was surfaced;
- `output_surface`: editorial | hint | o&c | code explanation | diagnosis | visual explanation;
- `delivery_envelope`: exact-message | writing-block | host-required. This controls the outer message/container, not the editorial content. Resolve by strict precedence: explicit user request for a container > non-overridable host requirement > skill default. The skill default for editorials/hints/O&C is `exact-message`: the entire assistant message is exactly the requested artifact, with no assistant preamble, postamble, validation note, offer to revise, title outside the requested artifact, or writing block/container. Use `writing-block` only when the user explicitly requests a writing block/document-like artifact. Use `host-required` only when the runtime itself requires a wrapper that the skill cannot override; in that case keep all substantive artifact text inside the required wrapper and add no optional prose outside it.
- `math_serialization`: auto | chat-paren | dollar | preserve. This controls only the final math delimiter dialect, not whether a formula is inline or display. Resolve it by strict precedence: explicit user instruction > destination/host requirement > skill default. For ordinary ChatGPT chat with no override, default to `chat-paren`; if the user explicitly asks for `$...$` / `$$...$$`, use `dollar`; if a rewrite must preserve an existing delimiter dialect, use `preserve`.
- `visual_requirement`: optional | required. Use `required` only for an explicit visual request; it locks presence, not semantic scope;
- `evidence_access`: closed | open | required;
- `citation_policy`: none | requested | required/native;
- `reasoning_budget`: auto | fast | normal | deep | extreme;
- `exploration_budget`: inherit | off | fast | normal | deep | extreme;
- `verification_budget`: inherit | fast | normal | deep | extreme;
- `agent_strategy`: auto | single | multi.

Evidence access, citation, reasoning controls, math serialization, and delivery envelope are separate axes. Do not use one as a substitute for another. Inline-vs-display belongs to Surface Compaction; delimiter dialect belongs to final serialization.

## Default contracts

- **solve/write from a complete static statement**: `method_freedom=open`, `notation_freedom=exposition-flexible`, `delivery_envelope=exact-message`, `math_serialization=auto`, `evidence_access=closed`, `citation_policy=none`, `visual_requirement=optional`, `reasoning_budget=auto`, `agent_strategy=auto`; solve and verify the requested task locally before Write.
- **rewrite**: preserve the supplied correct route, algorithmic state semantics, scope, and useful voice. Default `method_freedom=locked to supplied method` and `notation_freedom=exposition-flexible` unless the user explicitly asks to preserve notation. Exposition-flexible means a one-to-one rename, inlining of a disposable alias, or deletion of redundant presentation notation is allowed when recurrence/invariant/guards/implementation meaning stay identical. Do not silently optimize or replace the method/state.
- **explain code/solution**: explain the supplied semantics/invariants. Preserve identifiers when they are code-facing or explicitly referenced; otherwise exposition aliases may be simplified without changing the program/method. External lookup is not implied.
- **review/diagnose**: return the verdict and smallest decisive reason inside the requested diagnostic scope; replacement solution and external research are not implied.
- **local-follow-up**: inherit the active route, algorithmic state semantics, reader contract, presentation, and evidence access from `shared_state`; emit only the missing delta unless recap was requested. If the delta challenges a nonstandard lemma/hinge/invariant/charging/boundary claim, keep output local but reopen that exact obligation for verification. Correct an earlier claim if it cannot be discharged.

`log / brief / short / full` and `normal / hint / o&c` mainly change Write. Reasoning/exploration/verification mainly change Solve. These axes are orthogonal: higher reasoning must not expand output scope, and shorter output must not lower solve quality.

Read [reasoning budget](reasoning-budget.md) for explicit reasoning controls and `auto` escalation. `single-agent` is a hard no-subagent constraint. Never claim multiagent execution when the runtime does not provide genuinely separate workers.

## Evidence and citation boundary

Open/require external evidence only when the user asks for outside research/verification, or when a genuinely missing external fact is part of the task. Difficulty solving a self-contained OI problem is **not** permission to search the same problem/editorial/accepted solutions.

If `evidence_access=closed`, do not browse/search/fetch outside material for the task.

If access is `open/required`, keep external evidence outside the mathematical and presentation spines. Record only which verified claim it supports in a separate evidence ledger. Source wording, URLs, paragraph structure, and stylistic phrasing never become mathematical/style material.

`citation_policy=none` keeps source metadata out of final prose. `requested/required/native` may surface citations from the evidence ledger/native citation mechanism, never from style exemplars or mathematical nodes.
