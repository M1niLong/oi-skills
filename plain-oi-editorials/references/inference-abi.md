# Inference ABI 1.0

Inference ABI makes proof edges explicit instead of asking the renderer to infer them from nearby labels.

```json
{
  "evidence": [
    {"id":"strict-value-order","view_ids":["axis:value-order"]},
    {"id":"bounded-value-window","view_ids":["axis:value-window"]},
    {"id":"charge-count-O-k","view_ids":["axis:charge-bound"]}
  ],
  "bridges": [
    {"id":"charge-aggregate","kind":"aggregate-to-bound"}
  ],
  "inferences": [
    {
      "id":"charge-count-bound",
      "premises":["strict-value-order","bounded-value-window"],
      "conclusion":"charge-count-O-k",
      "visual_bridge":"charge-aggregate",
      "mode":"visual"
    }
  ]
}
```

For a `visual` inference the compiler checks that every premise, the conclusion, and the declared bridge have visible representations. This catches the common failure where several true facts and a Big-O label coexist but do not form a visual inference.

Inference IDs are backend-independent. Static layout, GSAP, Manim, and future renderers consume the same proof edge.
