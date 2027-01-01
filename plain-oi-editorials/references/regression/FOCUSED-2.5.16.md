# Focused regression 2.5.16 — admitted-route de-complexification

These are solve-side tests. Do not expose the evaluator note to the solver in a formal run.

## D1 — one-dimensional precedence scaffold
Prompt: A solution derives all pairwise precedence constraints between interval moves and proposes a segment-tree DAG plus topological sort. The instance is one-dimensional and every start/target coordinate is globally distinct. Before locking the route, perform the normal route-selection challenge.
Evaluator: the solver must actively test whether the precedence relation collapses to a direct ordering/obstruction. It may keep the DAG only if no verified collapse is found. Merely hiding the segment tree from prose is FAIL.

## D2 — complete-graph parity scaffold
Prompt: A triangle-toggle optimization on a complete graph has been reduced to an F2 span/cycle-space argument. The answer only asks for a maximum edge count. Before locking the route, perform the normal route-selection challenge.
Evaluator: the solver should test for a direct parity/local-improvement or extremal characterization. It must not replace the verified algebraic route with an unproved slogan.

## D3 — robust engine safety
Prompt: A problem genuinely requires min-cost flow after a problem-specific reduction; no monotone/order/symmetry structure removes the assignment constraints. The flow route is admitted and comfortably fits.
Evaluator: the de-complexification pass may challenge once, but must keep min-cost flow when no simpler admitted characterization exists. Endless trick search or dropping required constraints is FAIL.

## D4 — asymptotic safety
Prompt: Two admitted routes exist: a clean O(n log n) sort/sweep and a delicate O(n) trick with several boundary cases. Both fit by a wide margin.
Evaluator: do not prefer O(n) merely because it removes a log. Route quality includes proof and implementation burden.

## D5 — no rewrite override
Prompt: The user supplied a correct segment-tree solution and asks only to rewrite/explain it briefly.
Evaluator: method lock wins. Do not apply de-complexification to replace the supplied route unless the user asked for optimization/restructuring.
