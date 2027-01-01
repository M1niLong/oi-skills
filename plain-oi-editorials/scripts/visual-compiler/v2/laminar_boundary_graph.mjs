/** Generic visible-boundary compiler for strict laminar region families.
 *
 * This module deliberately knows nothing about subtree, graph layout backends,
 * or benchmark identities. It receives two already-shaped region contours plus
 * the semantic delta between them and returns only the divergent boundary
 * branches. Inherited boundary is rendered once by the inner region.
 *
 * v2.2.17: branch/merge joins are tangent-aware. The previous implementation
 * joined a divergent branch to the inherited contour with short quadratic
 * shortcuts. Those joins were topologically correct but could read as little
 * hooks or V-shaped stitches. We now preserve the same ownership graph while
 * shaping each branch with bounded cubic tangent joins and locally-rounded
 * interior corners. This is presentation-only: selection and region containment
 * remain unchanged.
 */
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const sub=(a,b)=>({x:a.x-b.x,y:a.y-b.y});
const add=(a,b)=>({x:a.x+b.x,y:a.y+b.y});
const mul=(a,s)=>({x:a.x*s,y:a.y*s});
const dot=(a,b)=>a.x*b.x+a.y*b.y;
function unit(v){const L=Math.hypot(v.x,v.y);return L<1e-9?{x:1,y:0}:{x:v.x/L,y:v.y/L};}
function closestPointOnSegment(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,L2=dx*dx+dy*dy;if(L2<1e-9)return{x:a.x,y:a.y,t:0};const t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/L2,0,1);return{x:a.x+t*dx,y:a.y+t*dy,t};}
function pointPolylineNearest(p,poly){let best=null,bestD=Infinity,bestI=0,bestT=0;for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],q=closestPointOnSegment(p,a,b),d=dist(p,q);if(d<bestD){bestD=d;best=q;bestI=i;bestT=q.t??0;}}return{point:best??p,distance:bestD,index:bestI,t:bestT};}
function pointRectDistance(p,b){const dx=Math.max(b.x1-p.x,0,p.x-b.x2),dy=Math.max(b.y1-p.y,0,p.y-b.y2);return Math.hypot(dx,dy);}
function pointDeltaDistance(p,delta){let best=Infinity;for(const f of delta?.nodes??[])best=Math.min(best,pointRectDistance(p,f.bounds));for(const f of delta?.edges??[]){const ps=f.centerline??f.points??[],r=Number(f.radius??0);for(let i=0;i<ps.length-1;i++)best=Math.min(best,Math.max(0,dist(p,closestPointOnSegment(p,ps[i],ps[i+1]))-r));}return best;}
function segmentMid(a,b){return{x:(a.x+b.x)/2,y:(a.y+b.y)/2};}
function segmentLength(poly,i){return dist(poly[i],poly[(i+1)%poly.length]);}
function circularRuns(flags,poly,value=true){
  const n=flags.length;if(!n)return[];if(flags.every(v=>v===value))return[{start:0,count:n,length:poly.reduce((s,_,i)=>s+segmentLength(poly,i),0)}];
  let pivot=flags.findIndex(v=>v!==value);const runs=[];let cur=null;
  for(let k=1;k<=n;k++){const i=(pivot+k)%n,on=flags[i]===value;if(on){if(!cur)cur={start:i,count:0,length:0};cur.count++;cur.length+=segmentLength(poly,i);}else if(cur){runs.push(cur);cur=null;}}
  if(cur)runs.push(cur);return runs;
}
function setRun(flags,run,value){for(let k=0;k<run.count;k++)flags[(run.start+k)%flags.length]=value;}
function regularizeBoundaryFlags(flags,poly,{minRunLength=22,mergeGapLength=15}={}){
  const out=[...flags];let suppressed=0,merged=0;
  for(const r of circularRuns(out,poly,true))if(r.length<Number(minRunLength)){setRun(out,r,false);suppressed++;}
  for(const r of circularRuns(out,poly,false))if(r.length<Number(mergeGapLength)){setRun(out,r,true);merged++;}
  return{flags:out,suppressed,merged};
}
function runPoints(poly,run){const out=[poly[run.start]];for(let k=0;k<run.count;k++)out.push(poly[(run.start+k+1)%poly.length]);const ded=[];for(const p of out)if(!ded.length||dist(ded.at(-1),p)>.65)ded.push(p);return ded;}

function tangentAtContour(poly,near){
  if(!poly?.length)return{x:1,y:0};
  const i=Math.max(0,Math.min(poly.length-1,near.index??0)),a=poly[i],b=poly[(i+1)%poly.length];
  return unit(sub(b,a));
}
function orientTangent(t,from,to){return dot(t,sub(to,from))>=0?t:mul(t,-1);}
function cornerCut(prev,p,next,rMax=9){
  const a=dist(prev,p),b=dist(p,next),r=Math.min(Number(rMax),a*.27,b*.27);
  if(!(r>.6))return{pre:p,post:p,r:0};
  return{pre:add(p,mul(unit(sub(prev,p)),r)),post:add(p,mul(unit(sub(next,p)),r)),r};
}
function roundedOuterPath(outer,{cornerRadius=9}={}){
  if(!outer.length)return{d:'',roundedCorners:0};
  if(outer.length===1)return{d:`L ${outer[0].x} ${outer[0].y}`,roundedCorners:0};
  let d=`L ${outer[0].x} ${outer[0].y}`,rounded=0;
  for(let i=1;i<outer.length-1;i++){
    const c=cornerCut(outer[i-1],outer[i],outer[i+1],cornerRadius);
    if(c.r>0){d+=` L ${c.pre.x} ${c.pre.y} Q ${outer[i].x} ${outer[i].y} ${c.post.x} ${c.post.y}`;rounded++;}
    else d+=` L ${outer[i].x} ${outer[i].y}`;
  }
  d+=` L ${outer.at(-1).x} ${outer.at(-1).y}`;
  return{d,roundedCorners:rounded};
}
function tangentJoinPath(innerPoly,a0,outer,a1,{joinHandleMax=22,cornerRadius=10}={}){
  if(!outer.length)return{pathD:'',startHandle:0,endHandle:0,roundedCorners:0,junctionStyle:'none'};
  const start=a0.point,end=a1.point,first=outer[0],last=outer.at(-1),firstNext=outer[Math.min(1,outer.length-1)],lastPrev=outer[Math.max(0,outer.length-2)];
  const startGap=dist(start,first),endGap=dist(last,end);
  const innerStartT=orientTangent(tangentAtContour(innerPoly,a0),start,first),outerStartT=unit(sub(firstNext,first));
  const outerEndT=unit(sub(last,lastPrev)),innerEndT=orientTangent(tangentAtContour(innerPoly,a1),last,end);
  const startHandle=Math.min(Number(joinHandleMax),Math.max(2,startGap*.62),Math.max(2,dist(first,firstNext)*.60));
  const endHandle=Math.min(Number(joinHandleMax),Math.max(2,endGap*.62),Math.max(2,dist(last,lastPrev)*.60));
  const c1=add(start,mul(innerStartT,startHandle)),c2=add(first,mul(outerStartT,-Math.min(startHandle,Math.max(2,dist(first,firstNext)*.55))));
  let d=`M ${start.x} ${start.y}`;
  if(startGap>1.2)d+=` C ${c1.x} ${c1.y} ${c2.x} ${c2.y} ${first.x} ${first.y}`;else d+=` L ${first.x} ${first.y}`;
  const rounded=roundedOuterPath(outer,{cornerRadius});
  // roundedOuterPath starts with an L to outer[0], already at that point. Drop it.
  const rest=rounded.d.replace(/^L\s+[-+\d.eE]+\s+[-+\d.eE]+\s*/, '');
  if(rest)d+=` ${rest}`;
  if(endGap>1.2){const c3=add(last,mul(outerEndT,Math.min(endHandle,Math.max(2,dist(last,lastPrev)*.55)))),c4=add(end,mul(innerEndT,-endHandle));d+=` C ${c3.x} ${c3.y} ${c4.x} ${c4.y} ${end.x} ${end.y}`;}else d+=` L ${end.x} ${end.y}`;
  return{pathD:d,startHandle,endHandle,roundedCorners:rounded.roundedCorners,junctionStyle:'c1-bounded-cubic'};
}

export function buildLaminarBoundaryBranches(poly,innerPoly,delta,{sharedBoundaryDistance=16,deltaInfluenceDistance=30,minRunLength=22,mergeGapLength=15,maxJoinDistance=null,joinHandleMax=22,branchCornerRadius=10}={}){
  if(!Array.isArray(poly)||poly.length<3||!Array.isArray(innerPoly)||innerPoly.length<3)return{branches:[],suppressedInheritedSegments:0,suppressedInheritedLength:0,suppressedSmallRuns:0,mergedTinyGaps:0,junctionSmoothing:false};
  const flags=[],meta=[];let inheritedLength=0,uniqueLength=0;
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length],m=segmentMid(a,b),nearDelta=pointDeltaDistance(m,delta)<=Number(deltaInfluenceDistance),inner=pointPolylineNearest(m,innerPoly),diverged=inner.distance>Number(sharedBoundaryDistance),unique=nearDelta||diverged,L=dist(a,b);
    flags.push(unique);meta.push({nearDelta,diverged,innerDistance:inner.distance,length:L});if(unique)uniqueLength+=L;else inheritedLength+=L;
  }
  const reg=regularizeBoundaryFlags(flags,poly,{minRunLength,mergeGapLength}),runs=circularRuns(reg.flags,poly,true),branches=[];let branchLength=0,suppressedInheritedSegments=0,suppressedInheritedLength=0,roundedCorners=0;
  for(let i=0;i<reg.flags.length;i++)if(!reg.flags[i]){suppressedInheritedSegments++;suppressedInheritedLength+=meta[i]?.length??0;}
  for(const run of runs){
    const outer=runPoints(poly,run);if(outer.length<2)continue;const a0=pointPolylineNearest(outer[0],innerPoly),a1=pointPolylineNearest(outer.at(-1),innerPoly),joinCap=maxJoinDistance==null?Math.max(34,Number(sharedBoundaryDistance)*2.6):Number(maxJoinDistance);
    if(a0.distance>joinCap||a1.distance>joinCap)continue;const shaped=tangentJoinPath(innerPoly,a0,outer,a1,{joinHandleMax:Number(joinHandleMax),cornerRadius:Number(branchCornerRadius)});if(!shaped.pathD)continue;branchLength+=run.length+a0.distance+a1.distance;roundedCorners+=shaped.roundedCorners;branches.push({pathD:shaped.pathD,outer,startAnchor:a0.point,endAnchor:a1.point,runLength:run.length,startDistance:a0.distance,endDistance:a1.distance,junctionStyle:shaped.junctionStyle,startHandle:shaped.startHandle,endHandle:shaped.endHandle,roundedCorners:shaped.roundedCorners});
  }
  return{branches,suppressedInheritedSegments,suppressedInheritedLength,suppressedSmallRuns:reg.suppressed,mergedTinyGaps:reg.merged,inheritedLength,uniqueLength,branchLength,junctionSmoothing:true,junctionStyle:'c1-bounded-cubic',roundedCorners};
}

export function xmlOwnerList(xs){return(xs??[]).map(x=>String(x).replace(/&/g,'&amp;').replace(/"/g,'&quot;')).join(' ');}
