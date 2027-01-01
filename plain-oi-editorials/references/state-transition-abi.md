# State / Transition ABI 1.0

Animation is modeled as semantic state change, not as hard-coded pixel keyframes.

A state lists active view occurrences. A transition declares the semantic change and the proof identities that should remain continuous.

```json
{
  "states": [
    {"id":"S0","active_views":["axis:pj:position"]},
    {"id":"S1","active_views":["axis:pj:position","axis:pj:value"]}
  ],
  "transitions": [
    {
      "id":"T01",
      "from":"S0",
      "to":"S1",
      "operator":"reveal",
      "continuity":["source:pj"],
      "layout_continuity":{"weight":0.85}
    }
  ]
}
```

Supported semantic operators include `reveal`, `hide`, `move`, `reparent`, `expand`, `collapse`, `split`, `merge`, `abstract`, `concretize`, `focus`, `aggregate`, `change-selection`, `advance-frontier`, `morph`, and `carry`.

The compiler derives Animation IR by comparing adjacent states. Same `view_id` becomes `carry`; different views with the same `semantic_id` become representation `morph`; unmatched views become enter/exit.

Timeline code never owns geometry. Motion endpoints come from the two adjacent LayoutResults.
