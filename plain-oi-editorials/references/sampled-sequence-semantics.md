# Sampled sequence and value-scale semantics

A displayed subsequence must not accidentally claim adjacency.

```json
{
  "id":"charge-sources",
  "members":["source:p1","source:p2","source:pj","source:pt"],
  "sampling":"representative",
  "omitted_between":[["source:p2","source:pj"],["source:pj","source:pt"]],
  "channel":{"name":"a_p","scale":"ordinal"}
}
```

`representative` sequences require explicit omission cues. Renderers should use ellipsis, dashed continuation, or another non-adjacent segment grammar. A continuous polyline between sampled members is forbidden unless the scene asserts adjacency.

`ordinal` value channels encode only order/rank. Equal screen-space height gaps must not imply equal numerical differences. `metric` channels may expose quantitative ticks/spacing when the scene actually supplies metric values.
