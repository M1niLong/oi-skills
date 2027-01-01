# Layout ABI 1.0

All graph-like layout backends terminate at one normalization boundary before rendering.

`semantic graph -> topology router -> backend -> LayoutResult 1.0 -> selection/style/annotation/render/QA`

The renderer must never consume raw `d3-flextree`, Graphviz, ELK, or Penrose coordinates directly.

## Common result

Every backend returns:

```text
LayoutResult {
  abiVersion: "1.0"
  nodes: Map<SemanticId, NodeGeometry>
  edges: Map<SemanticId, EdgeGeometry>
  extents: Bounds
  capabilities: {...}
  metadata: { engine, topology, orientation }
}
```

`metadata.engine` is diagnostics-only. Normal rendering, selection, enclosure, annotation, animation, and QA code must not branch on it.

### NodeGeometry

A normalized node uses screen coordinates only:

```text
id
cx, cy
x1, y1, x2, y2
width, height
bounds
ports: center / left / right / top / bottom
meta
```

After this boundary, `x` always means screen-horizontal and `y` means screen-vertical. Backend-native meanings such as flextree breadth/depth must not leak across the ABI.

### EdgeGeometry

A normalized edge provides:

```text
id
source, target
pathD
points
bounds
sourcePort, targetPort
meta
```

The renderer consumes `pathD`. It does not reconstruct an edge differently for each backend.

## Optional capabilities

Do not flatten valuable topology-specific information into the lowest common denominator. Put it under optional capabilities instead:

```text
capabilities.tree {
  root
  parent
  children
  depth
  subtreeExtents
}
```

Tree-only operations may read `capabilities.tree`. Generic operations must not require it.

Future DAG backends may expose port/layer/rank capabilities in the same way without changing common geometry.

## Topology routing

A canonical semantic `Graph` is routed by topology:

- rooted tree -> d3-flextree;
- DAG -> layered graph backend (current: Graphviz dot; future: ELK is compatible with the same ABI);
- general graph -> graph backend appropriate to the representation.

Tree is a graph topology, not a second render-world. `spine_receivers` is a representation/style pattern that compiles to one rooted graph before layout.

## Invariants

1. No backend-specific coordinate object may cross into the final renderer.
2. No final renderer branch such as `if (engine === "d3-flextree")` is allowed for ordinary node/edge rendering.
3. Selection/envelope code resolves semantic IDs against normalized node/edge footprints, not backend data.
4. Backend override must be topology-compatible; a rooted tree may not be forced through a layered DAG backend merely for convenience.
5. Every production backend must have ABI conformance tests for nodes, edges, bounds, ports, semantic ID preservation, and optional capabilities.
