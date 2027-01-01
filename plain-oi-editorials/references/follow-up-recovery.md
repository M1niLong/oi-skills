# Local follow-up recovery

Use this for a narrow follow-up that asks **why/how a previously surfaced nonstandard claim is true**, especially a lemma, invariant, charging/amortization bound, construction legality claim, or discrete boundary. The answer scope stays local, but the verification depth may increase.

The key rule is: **do not derive a proof from the previous prose merely because the prose stated the conclusion.** A compressed surface claim is a locator, not a certificate.

## 1. Bind the target before reasoning

Identify the exact earlier claim being challenged, together with the notation and guard it used. Keep the conversational scope on that node. Do not reopen unrelated phases or silently switch routes.

Classify the target:

- **definition / routine algebra:** derive directly from the visible premises;
- **standard reusable fact:** name the standard fact and explain only the requested local implication;
- **protected problem-specific claim:** bridge, hinge, obligation, invariant, complexity/charging claim, construction claim, or boundary-critical condition. Reopen this target for local verification before answering.

Do not assume a private typed spine or certificate from an earlier turn still exists. Across turns, only facts actually present in the conversation are guaranteed shared state. If a previous response compressed away the proof, reconstruct and verify the minimum local certificate from the active route/problem facts rather than reverse-engineering one from its wording.

If the user proposes a specific alternative (`为什么不是 X`, `是不是应该反过来`, `这里能不能这样`), treat it as a **counterfactual verification target** before any visual design. Reproduce the alternative faithfully enough to test it, then identify the first verified condition on which it diverges from the valid state. Record that local `discriminator` with the recovered certificate. Do not leave discovery of the discriminator to a later visual/layout stage; a wrong/right figure may render it, but must not invent it.

## 2. Reopen only the target obligation

For a protected problem-specific target, build the smallest local verification slice that would discharge it. Preserve the active route unless the slice reveals a correctness defect.

Typical certificates:

- **inequality / candidate bound:** identify the two sets/ranges being intersected or mapped, derive the exact bound with correct integer endpoints;
- **charging / amortization:** name the charged work units, the receiving objects, the map/cover that makes the charge legal, and the multiplicity bound showing how often one receiver/unit can be charged;
- **invariant preservation:** enumerate the relation/state classes changed by the operation and discharge each relevant class;
- **construction:** show the produced object/operation is legal, makes progress, and meets the promised count/resource bound;
- **case split:** establish why the cases are exhaustive and give the actual certificate for the active branch.

A phrase such as `charge to this subtree`, `inject into this set`, `this side is light`, or `the remaining part is bounded by C` is **not** a certificate by itself. The inequality direction and the capacity/coverage relation must support the claimed charge. In particular, `|X| <= C` does not justify charging `C` work units to `X`; either prove an injection/cover in the needed direction or use the correct family of receivers.

For a complexity proof, distinguish:

1. a **local work bound** (for example, one iteration enumerates at most `min(B, A+C)` candidates), from
2. the **global accounting certificate** (why those candidates can be assigned to light subtrees/events/states with only `O(log n)` multiplicity).

Do not let the first silently substitute for the second.


## Visual follow-ups are still proof follow-ups

If the user asks to `draw`, `diagram`, or `visualize` a previously surfaced protected claim, do **not** treat the request as a pure formatting transform. First recover or rebuild the same micro-certificate required for a textual `why/how` follow-up. Only after that verification may the visual be designed.

A visual request can fail in two opposite ways:

- **error fossilization:** copying an earlier wrong boundary/inequality/guard into a polished diagram;
- **visual certificate hallucination:** inventing an edge, containment, charging receiver, subtree-size relation, monotonicity claim, or case simplification merely because it makes the picture easier to draw.

After the target obligation is verified, hand only the verified objects/relations (plus any verified counterfactual discriminator) to `visual-selection.md`. Let selection freeze the visual semantic surface before `visuals.md` chooses a primitive/layout. If verification corrects an earlier claim, surface the correction before or with the figure; never make the picture consistent with a known-wrong earlier sentence.

## 3. Recovery outcomes

After local verification, exactly one of these should happen:

- **certificate recovered:** answer only the requested proof slice;
- **earlier claim was right but the earlier explanation was insufficient:** say the missing reason directly and give the corrected certificate;
- **earlier claim/proof step is wrong or too strong:** correct it explicitly instead of defending it for conversational consistency;
- **current shared context is insufficient to discharge the claim under the locked evidence policy:** state that the previous surface statement is not justified from the available premises. Do not invent a certificate or silently browse when evidence access is closed.

Scope remains a conversational delta. Re-verification is not permission to restate the full editorial.

## 4. Follow-up output gate

Before emission, check:

- the answer addresses the exact challenged node, not a nearby easier claim;
- every new nonstandard assertion used in the explanation was locally verified;
- charging/injection inequalities point in the direction actually needed;
- no omitted branch is required for the claimed aggregate result;
- if the previous answer was flawed, the correction is visible rather than hidden behind new wording;
- the reply stops once the missing delta is supplied.
