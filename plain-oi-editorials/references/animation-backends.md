# Animation IR and backends

The core pipeline is:

`proof semantics -> identity graph -> inference graph -> view graph -> states/transitions -> layout per state -> Animation IR -> backend`

A static figure is the one-state special case.

## SVG + GSAP

`animation_gsap.mjs` exports a timeline skeleton keyed by `[data-view-id]`. Enter/exit operations are directly expressible. Representation morph operations intentionally stay semantic until adjacent LayoutResults provide geometry.

## Manim

`animation_manim.mjs` exports a Manim scene skeleton using the same Animation IR. Manim is an exporter, not the core object model; it must not leak Manim-specific geometry into semantic scene specs.

## Layout continuity

The animation planner never stores absolute pixel keyframes in the semantic IR. A transition may request continuity weights / locks, then each state is laid out independently under those constraints and the motion planner connects the resulting geometry.

## Rich text continuity

Rich Text ABI identity remains stable across states. Initial production behavior is carry for unchanged content, cross-fade for changed content, and enter/exit for new/removed content. Glyph-level TeX morphing is an optional future backend feature, not a semantic requirement.
