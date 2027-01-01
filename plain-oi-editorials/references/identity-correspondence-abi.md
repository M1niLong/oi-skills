# Identity / Correspondence ABI 1.0

The visual compiler separates the **mathematical proof object** from each **visual occurrence** of that object.

A semantic object owns stable mathematical identity:

```json
{"id":"receiver:R2","kind":"receiver"}
```

A view occurrence says how that same object is shown in one context:

```json
{"id":"tree:R2","semantic_id":"receiver:R2","block_id":"receiver-growth","channel":"region","representation":"receiver-scope"}
```

A second view may use another channel without creating another proof object:

```json
{"id":"doubling:R2","semantic_id":"receiver:R2","block_id":"receiver-doubling","channel":"size-stage","representation":"doubling-stage"}
```

## Rules

- Stable `semantic_id` is the authority for sameness. Matching visible labels are not enough.
- `view_id` is stable DOM / animation identity for one occurrence.
- Multiple channels for one object must declare what they encode. For example `source:pj` may have one `position` view and one `value` view.
- Cross-panel reuse must be covered by an explicit correspondence bridge when `identity_policy.require_cross_panel_bridge=true`.
- Never claim two occurrences are the same object when the proof only needs two members of the same class.

The static compiler uses correspondence for semantic QA. The animation compiler additionally uses it to decide carry vs representation morph.
