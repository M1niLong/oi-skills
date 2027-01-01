# Amortization and saturation

Use when a primitive looks expensive locally but repeated expensive events consume a finite resource, kill candidates, merge states, or decrease potential.

## Dominated candidates die permanently — YamadaRyou, UOJ Round #28 环环相扣

From `z1 >= 2 z0`, prove `z0` can never beat `z1` for the objective. During a sweep, after enough dominating elements appear to the right, `z0` is permanently useless and deleted. Except for a constant number of live candidates, every visit advances a bounded counter, giving linear total work. Explain the “permanent death” resource.

## A complicated function update can be cheap by gap potential — YamadaRyou, CF1876G

Rather than composing all floor-affine functions symbolically, merge equal current values and track a potential such as the log of adjacent gaps. Applying `floor((x+a)/2)` shrinks gaps by a constant factor when large; tiny gaps either merge or can be grouped into bounded local cases. The right optimization may be a proof that brute updates are amortized, not a faster data structure.

## Repeated rebuild after threshold progress — YamadaRyou, monitoring-threshold note

If querying/rebuilding a structure reduces its remaining slack by a constant factor, charge rebuilds to multiplicative slack decay. This is useful when updates look globally expensive but every rebuild certifies constant-factor progress toward a terminal threshold.
