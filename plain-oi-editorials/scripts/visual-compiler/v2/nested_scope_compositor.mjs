import {renderRichTextBox,richTextIsEmpty} from './rich_text.mjs';
import {buildLaminarBoundaryBranches,xmlOwnerList} from './laminar_boundary_graph.mjs';
import {planLaminarCallouts,obstacleRectsFromRegionEntries} from './laminar_callout_layout.mjs';
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function setOf(xs){return new Set(xs??[]);}
function subset(a,b){for(const x of a)if(!b.has(x))return false;return true;}
function strictSubsetSelection(a,b){const an=setOf(a.nodeIds),bn=setOf(b.nodeIds),ae=setOf(a.edgeIds),be=setOf(b.edgeIds);return subset(an,bn)&&subset(ae,be)&&(an.size<bn.size||ae.size<be.size);}
function memberWeight(s){return(s.nodeIds?.length??0)*4+(s.edgeIds?.length??0);}
function immediateInner(entry,sorted){const c=sorted.filter(x=>x!==entry&&strictSubsetSelection(x.selection,entry.selection));if(!c.length)return null;return c.filter(a=>!c.some(b=>a!==b&&strictSubsetSelection(a.selection,b.selection))).sort((a,b)=>memberWeight(b.selection)-memberWeight(a.selection))[0]??null;}
function nestedChain(entries){if(entries.length<2)return false;for(let i=0;i<entries.length;i++)for(let j=i+1;j<entries.length;j++){const a=entries[i].selection,b=entries[j].selection;if(!strictSubsetSelection(a,b)&&!strictSubsetSelection(b,a))return false;}return true;}
function styleOf(entry,env){const p=env.presentation??entry.options??{};return{stroke:p.stroke??'#5aa68f',strokeWidth:Number(p.strokeWidth??1.45),dash:p.dash??'6 6',fill:p.fill??'#9fd8c5',fillOpacity:Number(p.fillOpacity??env.diagnostics?.fillOpacity??.055),nestedLevel:Number(p.nestedLevel??env.diagnostics?.nestedLevel??0)};}
function deltaGeometry(entry,innerEntry){if(!innerEntry)return{nodes:entry.geometry?.nodeFootprints??[],edges:entry.geometry?.edgeFootprints??[]};const inNodes=setOf(innerEntry.selection.nodeIds),inEdges=setOf(innerEntry.selection.edgeIds);return{nodes:(entry.geometry?.nodeFootprints??[]).filter(f=>!inNodes.has(f.id)),edges:(entry.geometry?.edgeFootprints??[]).filter(f=>!inEdges.has(f.id))};}
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}
function clamp(x,a,b){return Math.max(a,Math.min(b,x));}
function dot(a,b){return a.x*b.x+a.y*b.y;}
function normalize(v){const L=Math.hypot(v.x,v.y)||1;return{x:v.x/L,y:v.y/L};}
function pointRectDistance(p,b){const dx=Math.max(b.x1-p.x,0,p.x-b.x2),dy=Math.max(b.y1-p.y,0,p.y-b.y2);return Math.hypot(dx,dy);}
function closestPointOnSegment(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,L2=dx*dx+dy*dy;if(L2<1e-9)return{x:a.x,y:a.y,t:0};const t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/L2,0,1);return{x:a.x+t*dx,y:a.y+t*dy,t};}
function pointPolylineNearest(p,poly,{closed=true}={}){let best=null,bestD=Infinity,bestI=0,bestT=0;const n=closed?poly.length:Math.max(0,poly.length-1);for(let i=0;i<n;i++){const a=poly[i],b=poly[(i+1)%poly.length],q=closestPointOnSegment(p,a,b),d=dist(p,q);if(d<bestD){bestD=d;best=q;bestI=i;bestT=q.t??0;}}return{point:best??p,distance:bestD,index:bestI,t:bestT};}
function pointDeltaDistance(p,delta){let best=Infinity;for(const f of delta.nodes??[])best=Math.min(best,pointRectDistance(p,f.bounds));for(const f of delta.edges??[]){const ps=f.centerline??f.points??[],r=Number(f.radius??0);for(let i=0;i<ps.length-1;i++)best=Math.min(best,Math.max(0,dist(p,closestPointOnSegment(p,ps[i],ps[i+1]))-r));}return best;}
function polylinePath(ps,close=false){return ps.length?`M ${ps.map(p=>`${p.x} ${p.y}`).join(' L ')}${close?' Z':''}`:'';}
function polyBounds(poly){if(!poly?.length)return null;const xs=poly.map(p=>p.x),ys=poly.map(p=>p.y);const x1=Math.min(...xs),x2=Math.max(...xs),y1=Math.min(...ys),y2=Math.max(...ys);return{x1,y1,x2,y2,w:x2-x1,h:y2-y1,cx:(x1+x2)/2,cy:(y1+y2)/2};}
function sampleContourAnchors(poly,{kind='scope-boundary',priority=2,count=12}={}){if(!poly?.length)return[];const out=[],step=Math.max(1,Math.floor(poly.length/count));for(let i=0;i<poly.length;i+=step)out.push({point:{x:poly[i].x,y:poly[i].y},kind,priority});return out;}
function branchAnchors(branches){const out=[];for(const b of branches??[]){const ps=b.outer??[];if(!ps.length)continue;for(const f of [.25,.5,.75]){const i=Math.max(0,Math.min(ps.length-1,Math.round((ps.length-1)*f)));out.push({point:{x:ps[i].x,y:ps[i].y},kind:'delta-boundary',priority:0});}}return out;}
function pointInPoly(p,poly){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];const q=closestPointOnSegment(p,a,b);if(dist(p,q)<=1.25)return true;if(((a.y>p.y)!==(b.y>p.y))&&(p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y+1e-12)+a.x))c=!c;}return c;}
function chaikinClosed(poly){const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];out.push({x:a.x*.75+b.x*.25,y:a.y*.75+b.y*.25},{x:a.x*.25+b.x*.75,y:a.y*.25+b.y*.75});}return out;}
function chaikinOpen(poly,passes=2){let cur=poly.map(p=>({...p}));for(let k=0;k<passes;k++){if(cur.length<3)break;const out=[cur[0]];for(let i=0;i<cur.length-1;i++){const a=cur[i],b=cur[i+1];out.push({x:a.x*.75+b.x*.25,y:a.y*.75+b.y*.25},{x:a.x*.25+b.x*.75,y:a.y*.25+b.y*.75});}out.push(cur.at(-1));cur=out;}return cur;}
function locallySmoothIfSafe(poly,geometry){if(poly.length<6)return{poly,smoothed:false,passes:0};let cur=poly;for(const passes of [2,1]){let cand=poly;for(let k=0;k<passes;k++)cand=chaikinClosed(cand);const ok=(geometry?.boundaryPoints??[]).every(p=>pointInPoly(p,cand));if(ok)return{poly:cand,smoothed:true,passes};}return{poly:cur,smoothed:false,passes:0};}
function openAtAttachment(poly,geometry,gapLength=18){if(!geometry?.attachment?.point||poly.length<8)return{points:poly,closed:true,gapWidth:0};const a=geometry.attachment.point;let idx=0,best=Infinity;for(let i=0;i<poly.length;i++){const d=dist(poly[i],a);if(d<best){best=d;idx=i;}}const target=Math.max(10,Number(gapLength)||18)/2;let l=idx,r=idx,dl=0,dr=0;while(dl<target){const nl=(l-1+poly.length)%poly.length;dl+=dist(poly[l],poly[nl]);l=nl;}while(dr<target){const nr=(r+1)%poly.length;dr+=dist(poly[r],poly[nr]);r=nr;}const out=[];let i=(r+1)%poly.length;while(i!==l){out.push(poly[i]);i=(i+1)%poly.length;if(out.length>poly.length)break;}out.push(poly[l]);return{points:out,closed:false,gapWidth:dl+dr};}
function snapSharedBoundary(poly,innerPoly,delta,{snapDistance=11,deltaInfluenceDistance=28}={}){let snapped=0;const out=poly.map(p=>{if(pointDeltaDistance(p,delta)<=deltaInfluenceDistance)return p;const q=pointPolylineNearest(p,innerPoly);if(q.distance<=snapDistance){snapped++;return q.point;}return p;});return{poly:out,snapped};}
function centerOfBounds(b){return{x:b.cx??(b.x1+b.x2)/2,y:b.cy??(b.y1+b.y2)/2};}
function footprintCenter(f){return centerOfBounds(f.bounds);}
function geometryPointCloud(geometry){const out=[];for(const f of geometry?.nodeFootprints??[])out.push(...(f.boundaryPoints?.length?f.boundaryPoints:[footprintCenter(f)]));for(const f of geometry?.edgeFootprints??[])out.push(...(f.boundaryPoints??[]));return out;}

function nearestGuideSegment(p,guide,railSign=1){let best=null,bestD=Infinity;for(let i=0;i<guide.length-1;i++){const a=guide[i],b=guide[i+1],q=closestPointOnSegment(p,a,b),d=dist(p,q);if(d>=bestD)continue;const t=normalize({x:b.x-a.x,y:b.y-a.y});let n={x:-t.y,y:t.x};if(railSign<0)n={x:-n.x,y:-n.y};best={point:q,index:i,t:q.t??0,tangent:t,normal:n,distance:d,signed:dot({x:p.x-q.x,y:p.y-q.y},n)};bestD=d;}return best;}
function estimateRailSide(guide,outer,guideIds){
  const a=guide[0],b=guide.at(-1),t=normalize({x:b.x-a.x,y:b.y-a.y}),n={x:-t.y,y:t.x},idSet=new Set(guideIds??[]);
  let sum=0,w=0;for(const f of outer?.geometry?.nodeFootprints??[]){if(idSet.has(f.id))continue;const p=footprintCenter(f),q=closestPointOnSegment(p,a,b);sum+=dot({x:p.x-q.x,y:p.y-q.y},n);w++;}
  if(!w){for(const f of outer?.geometry?.edgeFootprints??[]){const ps=f.centerline??[];if(!ps.length)continue;const p=ps[Math.floor(ps.length/2)],q=closestPointOnSegment(p,a,b);sum+=dot({x:p.x-q.x,y:p.y-q.y},n);w++;}}
  // The shared rail belongs on the side opposite the semantic mass.
  return(sum/w||0)>=0?-1:1;
}
function localGuideNormal(guide,i,railSign){const prev=guide[Math.max(0,i-1)],next=guide[Math.min(guide.length-1,i+1)],t=normalize({x:next.x-prev.x,y:next.y-prev.y});let n={x:-t.y,y:t.x};if(railSign<0)n={x:-n.x,y:-n.y};return n;}
function buildSpineRail(sorted,spineGuide,{baseOffset=32,railMargin=8,maxOffset=58,smoothingPasses=2}={}){
  if(!Array.isArray(spineGuide)||spineGuide.length<2)return null;
  const guide=spineGuide.map(p=>({id:p.id,x:Number(p.x),y:Number(p.y),bounds:p.bounds??null})).filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y));if(guide.length<2)return null;
  const outer=sorted.at(-1),guideIds=guide.map(p=>p.id),railSign=estimateRailSide(guide,outer,guideIds),required=Array(guide.length).fill(Number(baseOffset));
  const cloud=geometryPointCloud(outer?.geometry);
  for(const p of cloud){const q=nearestGuideSegment(p,guide,railSign);if(!q||q.signed<=0)continue;const need=q.signed+Number(railMargin);required[q.index]=Math.max(required[q.index],need);required[q.index+1]=Math.max(required[q.index+1],need);}
  let smoothReq=required.slice();for(let pass=0;pass<2;pass++){const next=smoothReq.slice();for(let i=1;i<smoothReq.length-1;i++)next[i]=(smoothReq[i-1]+2*smoothReq[i]+smoothReq[i+1])/4;smoothReq=next;}
  const offsets=required.map((r,i)=>Math.min(Number(maxOffset),Math.max(r,smoothReq[i]))),raw=[];
  for(let i=0;i<guide.length;i++){const n=localGuideNormal(guide,i,railSign),extra=guide[i].bounds?Math.max(0,Math.min(8,Math.min(guide[i].bounds.w,guide[i].bounds.h)*.08)):0,off=offsets[i]+extra;raw.push({x:guide[i].x+n.x*off,y:guide[i].y+n.y*off,guideIndex:i});}
  // Extend the rail a little beyond both ends so the contour can turn around a
  // root/focus node without producing a tiny bubble at the endpoint.
  const startT=normalize({x:guide[1].x-guide[0].x,y:guide[1].y-guide[0].y}),endT=normalize({x:guide.at(-1).x-guide.at(-2).x,y:guide.at(-1).y-guide.at(-2).y});
  raw.unshift({x:raw[0].x-startT.x*16,y:raw[0].y-startT.y*16,guideIndex:-.25});raw.push({x:raw.at(-1).x+endT.x*20,y:raw.at(-1).y+endT.y*20,guideIndex:guide.length-.75});
  const rail=chaikinOpen(raw,Math.max(0,Number(smoothingPasses)|0));
  return{guide,rail,railSign,offsets,baseOffset:Number(baseOffset),maxOffset:Number(maxOffset),railMargin:Number(railMargin)};
}
function rootGuideIndex(entry,spineGuide){const root=entry.selection?.capabilities?.treeScope?.root;const i=spineGuide?.findIndex(p=>p.id===root)??-1;return i<0?0:i;}
function isRailSidePoint(p,railModel,rootIndex,{influenceDistance=72,innerSlack=4}={}){
  const g=nearestGuideSegment(p,railModel.guide,railModel.railSign);if(!g)return false;
  // Scope rooted at guide[rootIndex] owns only the descendant portion of the
  // persistent path, so never rewrite the rail above that semantic root.
  if(g.index+g.t<rootIndex-.18)return false;
  if(g.signed<-Number(innerSlack))return false;
  const r=pointPolylineNearest(p,railModel.rail,{closed:false});return r.distance<=Number(influenceDistance);
}
function longestCircularRun(flags){const n=flags.length;if(!n)return null;let best=null,start=null,len=0;for(let k=0;k<2*n;k++){const i=k%n;if(flags[i]){if(start===null)start=k;len++;if(len<=n&&(!best||len>best.len))best={start:start%n,end:i,len};}else{start=null;len=0;}}return best&&best.len<n?best:null;}
function dedupePoly(poly,eps=.8){const out=[];for(const p of poly){if(!out.length||dist(out.at(-1),p)>eps)out.push(p);}if(out.length>2&&dist(out[0],out.at(-1))<=eps)out.pop();return out;}
function replaceRailSideArc(poly,entry,railModel,{influenceDistance=72}={}){
  if(!railModel||poly.length<8)return{poly,replaced:false,suppressedLobes:0,railPoints:0};const rootIndex=rootGuideIndex(entry,railModel.guide),flags=poly.map(p=>isRailSidePoint(p,railModel,rootIndex,{influenceDistance})),run=longestCircularRun(flags);if(!run||run.len<2)return{poly,replaced:false,suppressedLobes:0,railPoints:0};
  const n=poly.length,runIdx=[];for(let k=0;k<run.len;k++)runIdx.push((run.start+k)%n);const first=poly[runIdx[0]],last=poly[runIdx.at(-1)],nf=pointPolylineNearest(first,railModel.rail,{closed:false}),nl=pointPolylineNearest(last,railModel.rail,{closed:false});
  const a=nf.index+nf.t,b=nl.index+nl.t,segment=[nf.point];
  if(a<=b){for(let i=Math.ceil(a);i<=Math.floor(b)&&i<railModel.rail.length;i++)if(i>a&&i<b)segment.push({...railModel.rail[i]});}
  else{for(let i=Math.floor(a);i>=Math.ceil(b)&&i>=0;i--)if(i<a&&i>b)segment.push({...railModel.rail[i]});}
  segment.push(nl.point);
  // Keep the non-rail arc exactly as certified by the mesoscopic region, and
  // replace only the noisy spine-side run by one shared low-curvature rail.
  const keep=[];let i=(run.end+1)%n;while(i!==run.start){keep.push(poly[i]);i=(i+1)%n;if(keep.length>n)break;}
  const candidate=dedupePoly([...segment,...keep]);const contains=(entry.geometry?.boundaryPoints??[]).every(p=>pointInPoly(p,candidate));if(!contains)return{poly,replaced:false,suppressedLobes:0,railPoints:segment.length};
  const moved=runIdx.filter((idx,k)=>dist(poly[idx],pointPolylineNearest(poly[idx],railModel.rail,{closed:false}).point)>3).length;
  return{poly:candidate,replaced:true,suppressedLobes:moved,railPoints:segment.length};
}

/** Semantic laminar boundary graph compositor.
 *
 * Generic inherited-boundary suppression lives in laminar_boundary_graph.mjs.
 * This file only orchestrates certified region geometry and optional semantic
 * guides such as a persistent spine.
 */
export function composeNestedScopeFamily(entries,family,{
  familyId='nested-scopes',sharedBoundaryDistance=11,deltaInfluenceDistance=28,containerBounds=null,
  spineGuide=null,spineAware=false,railBaseOffset=32,railMargin=8,railMaxOffset=58,railInfluenceDistance=72,
  minDeltaRunLength=22,mergeGapLength=15,maxJoinDistance=null,
  fillComposite='delta-ring',layerFillOpacity=null,fillBlendMode='normal',
  calloutLayout='semantic-global',calloutClearance=6,calloutGridStep=24,calloutMinLeaderLength=34
}={}){
  const envelopes=family?.envelopes??new Map();if(!entries?.length)return{underlaySvg:'',diagnostics:{familyId,count:0,nested:false}};
  const sorted=[...entries].sort((a,b)=>memberWeight(a.selection)-memberWeight(b.selection)||String(a.id).localeCompare(String(b.id))),nested=!!family?.diagnostics?.nested&&nestedChain(sorted);
  if(!nested)return{underlaySvg:sorted.map(e=>envelopes.get(e.id)?.underlaySvg??'').join(''),connectorSvg:'',overlaySvg:'',diagnostics:{familyId,count:sorted.length,nested:false,nonAdditiveFill:false,semanticBoundaryGraph:false,spineAware:false,calloutsOwned:false}};

  const railModel=spineAware?buildSpineRail(sorted,spineGuide,{baseOffset:railBaseOffset,railMargin,maxOffset:railMaxOffset,smoothingPasses:2}):null;
  const fills=[],renderedPolys=new Map(),styles=new Map();let deltaRings=0,fillLayers=0,snappedPoints=0,smoothedScopes=0,railScopes=0,suppressedLobes=0;

  // First pass: build one presentation polygon per semantic scope.  These stay
  // closed/certified and continue to own labels/fills.  No visible stroke is
  // emitted here.
  for(const entry of sorted){
    const env=envelopes.get(entry.id);if(!env)continue;const style=styleOf(entry,env),innerEntry=immediateInner(entry,sorted),inner=innerEntry?envelopes.get(innerEntry.id):null,depictionFamily=entry.depiction?.family??entry.options?.depictionFamily??'region',attrs=`data-nested-family="${familyId}" data-nested-level="${style.nestedLevel}" data-depiction-family="${depictionFamily}"`;
    styles.set(entry.id,{style,attrs,env});
    let poly=(env.hull??env.contour??[]).map(p=>({...p}));
    if(innerEntry){const innerPoly=renderedPolys.get(innerEntry.id)??inner?.hull??[],delta=deltaGeometry(entry,innerEntry),r=snapSharedBoundary(poly,innerPoly,delta,{snapDistance:Number(sharedBoundaryDistance),deltaInfluenceDistance:Number(deltaInfluenceDistance)});poly=r.poly;snappedPoints+=r.snapped;}
    if(railModel){const r=replaceRailSideArc(poly,entry,railModel,{influenceDistance:Number(railInfluenceDistance)});if(r.replaced){poly=r.poly;railScopes++;suppressedLobes+=r.suppressedLobes;}}
    const smooth=locallySmoothIfSafe(poly,entry.geometry);poly=smooth.poly;if(smooth.smoothed)smoothedScopes++;
    renderedPolys.set(entry.id,poly);
  }


  // Fill pass is deliberately independent from visible boundary ownership.
  // `delta-ring` preserves the old non-additive behavior. `layered-alpha`
  // paints every certified/presentation region exactly once with a faint fill;
  // strict nesting then makes shared areas accumulate alpha naturally. This is
  // semantic layering, not a darker per-level color hack, and it remains
  // selection-kind agnostic.
  const fillMode=fillComposite==='layered-alpha'?'layered-alpha':'delta-ring';
  let maxCompositeAlpha=0;
  if(fillMode==='layered-alpha'){
    let alphaProduct=1;
    for(const entry of [...sorted].reverse()){
      const pack=styles.get(entry.id),env=pack?.env,poly=renderedPolys.get(entry.id)??[];if(!env||poly.length<3)continue;
      const st=pack.style,attrs=pack.attrs,alpha=layerFillOpacity==null?Number(st.fillOpacity):Number(layerFillOpacity);if(!(alpha>0))continue;
      const blend=fillBlendMode&&fillBlendMode!=='normal'?` style="mix-blend-mode:${fillBlendMode}"`:'';
      fills.push(`<path data-selection-fill-for="${env.diagnostics.selectionId}" data-fill-composite="layer" data-fill-level="${st.nestedLevel}" ${attrs} d="${polylinePath(poly,true)}" fill="${st.fill}" fill-opacity="${alpha}" stroke="none"${blend}/>`);
      fillLayers++;alphaProduct*=1-Math.max(0,Math.min(1,alpha));
    }
    maxCompositeAlpha=1-alphaProduct;
  }else{
    for(const entry of sorted){
      const pack=styles.get(entry.id),env=pack?.env,poly=renderedPolys.get(entry.id)??[];if(!env||poly.length<3)continue;
      const st=pack.style,attrs=pack.attrs,innerEntry=immediateInner(entry,sorted),innerPoly=innerEntry?(renderedPolys.get(innerEntry.id)??[]):[];
      if(!(st.fillOpacity>0))continue;
      if(innerEntry&&innerPoly.length>=3){fills.push(`<path data-selection-fill-for="${env.diagnostics.selectionId}" data-fill-composite="delta-ring" ${attrs} d="${polylinePath(poly,true)} ${polylinePath(innerPoly,true)}" fill="${st.fill}" fill-opacity="${st.fillOpacity}" fill-rule="evenodd" clip-rule="evenodd" stroke="none"/>`);deltaRings++;}
      else fills.push(`<path data-selection-fill-for="${env.diagnostics.selectionId}" data-fill-composite="base" ${attrs} d="${polylinePath(poly,true)}" fill="${st.fill}" fill-opacity="${st.fillOpacity}" stroke="none"/>`);
    }
  }

  // Second pass: compile the visible contour as one laminar boundary graph.
  // The innermost scope supplies the base trunk once.  Every outer scope adds
  // only delta/divergent branches that rejoin its immediate inner contour.
  const strokes=[],scopeAnchors=new Map();let baseSegments=0,deltaBranches=0,suppressedInheritedSegments=0,suppressedInheritedLength=0,suppressedSmallRuns=0,mergedTinyGaps=0,renderedStrokePaths=0;
  const base=sorted[0],baseEnv=envelopes.get(base.id),basePoly=renderedPolys.get(base.id)??[];
  if(baseEnv&&basePoly.length){
    const st=styles.get(base.id)?.style??styleOf(base,baseEnv),opened=openAtAttachment(basePoly,base.geometry,base.options?.gapLength??18),pathD=polylinePath(opened.points,opened.closed),owners=sorted.map(e=>e.id);
    strokes.push(`<path data-boundary-segment-kind="base" data-boundary-owners="${xmlOwnerList(owners)}" data-selection-id="${baseEnv.diagnostics.selectionId}" data-envelope-family="${baseEnv.family}" data-nested-family="${familyId}" data-nested-level="0" data-depiction-family="region" data-semantic-boundary-graph="true"${railModel?' data-spine-aware-rail="true"':''} d="${pathD}" fill="none" stroke="#9bcfbe" stroke-width="${st.strokeWidth}" stroke-dasharray="${st.dash}" stroke-dashoffset="0" stroke-linecap="round" stroke-linejoin="round" opacity="1"/>`);
    baseSegments++;renderedStrokePaths++;
    scopeAnchors.set(base.id,sampleContourAnchors(basePoly,{kind:'innermost-boundary',priority:1,count:16}));
  }

  for(let ix=1;ix<sorted.length;ix++){
    const entry=sorted[ix],env=envelopes.get(entry.id),innerEntry=immediateInner(entry,sorted);if(!env||!innerEntry)continue;
    const poly=renderedPolys.get(entry.id)??[],innerPoly=renderedPolys.get(innerEntry.id)??[],delta=deltaGeometry(entry,innerEntry);if(poly.length<3||innerPoly.length<3)continue;
    const built=buildLaminarBoundaryBranches(poly,innerPoly,delta,{sharedBoundaryDistance:Number(sharedBoundaryDistance),deltaInfluenceDistance:Number(deltaInfluenceDistance),minRunLength:Number(minDeltaRunLength),mergeGapLength:Number(mergeGapLength),maxJoinDistance:maxJoinDistance==null?null:Number(maxJoinDistance)});
    const st=styles.get(entry.id)?.style??styleOf(entry,env),level=st.nestedLevel,owners=sorted.slice(ix).map(e=>e.id);
    suppressedSmallRuns+=built.suppressedSmallRuns;mergedTinyGaps+=built.mergedTinyGaps;suppressedInheritedSegments+=built.suppressedInheritedSegments;suppressedInheritedLength+=built.suppressedInheritedLength;
    for(const [bi,b] of built.branches.entries()){
      strokes.push(`<path data-boundary-segment-kind="delta" data-boundary-branch="${entry.id}:${bi}" data-boundary-owners="${xmlOwnerList(owners)}" data-selection-id="${env.diagnostics.selectionId}" data-envelope-family="${env.family}" data-nested-family="${familyId}" data-nested-level="${level}" data-depiction-family="region" data-semantic-boundary-graph="true" d="${b.pathD}" fill="none" stroke="#9bcfbe" stroke-width="${st.strokeWidth}" stroke-dasharray="${st.dash}" stroke-dashoffset="0" stroke-linecap="round" stroke-linejoin="round" opacity="1"/>`);
      deltaBranches++;renderedStrokePaths++;
    }
    let anchors=branchAnchors(built.branches);
    if(!anchors.length){const ranked=[...poly].sort((a,b)=>pointDeltaDistance(a,delta)-pointDeltaDistance(b,delta)).slice(0,10);anchors=ranked.map(p=>({point:{x:p.x,y:p.y},kind:'delta-near-boundary',priority:1}));}
    scopeAnchors.set(entry.id,anchors);
  }

  // Family-level semantic callouts. Labels are free to live in distant blank
  // space; association is carried by a routed leader ending at a scope-owned
  // boundary anchor. Outer scopes prefer anchors on their unique delta branch,
  // which removes ambiguity even when the label is nowhere near the contour.
  let connectorSvg='',overlaySvg='',calloutDiagnostics={count:0,collisionFree:true,globalBlankSearch:false,semanticAnchors:false};
  if(calloutLayout==='semantic-global'){
    const obstacles=obstacleRectsFromRegionEntries(entries,{nodeClearance:1,edgeClearance:1.5}),items=[];
    for(const entry of sorted){const env=envelopes.get(entry.id),poly=renderedPolys.get(entry.id)??[],st=styles.get(entry.id)?.style??styleOf(entry,env),cfg=entry.options?.callout??{},label=entry.options?.calloutLabel??entry.options?.label??'';if(!env||!label||poly.length<3)continue;items.push({id:entry.id,label,level:st.nestedLevel,regionPoly:poly,regionBounds:polyBounds(poly),anchors:scopeAnchors.get(entry.id)??sampleContourAnchors(poly),width:Number(cfg.width??entry.options?.labelWidth??64),height:Number(cfg.height??26),preferredSide:cfg.side??entry.options?.labelSide??'auto',style:{fill:cfg.fill??entry.options?.labelFill??'#eaf7f2',text:cfg.text??entry.options?.labelText??'#19755f',stroke:cfg.leaderStroke??entry.options?.leaderStroke??st.stroke,leaderWidth:Number(cfg.leaderWidth??entry.options?.leaderWidth??1.15)}});}
    const planned=planLaminarCallouts(items,{containerBounds,obstacles,clearance:Number(calloutClearance),gridStep:Number(calloutGridStep),minLeaderLength:Number(calloutMinLeaderLength)});calloutDiagnostics=planned.diagnostics;
    for(const p of planned.placements){const entry=sorted.find(e=>e.id===p.id),env=envelopes.get(p.id),fill=p.style.fill??'#eaf7f2',text=p.style.text??'#19755f',stroke=p.style.stroke??'#5aa68f',lw=Number(p.style.leaderWidth??1.15),sid=env?.diagnostics?.selectionId??p.id,b=p.box;connectorSvg+=`<g data-selection-leader-for="${E(sid)}" data-callout-scope="${E(p.id)}" data-callout-anchor-kind="${E(p.anchorKind)}" data-callout-collisions="0" data-callout-distance="${p.leaderLength.toFixed(2)}"><path d="${p.leaderPathD}" fill="none" stroke="${stroke}" stroke-width="${lw}" stroke-linecap="round" stroke-linejoin="round" opacity="0.78"/><circle cx="${p.anchor.x}" cy="${p.anchor.y}" r="2.5" fill="${stroke}" opacity="0.9"/></g>`;overlaySvg+=`<g data-selection-label-for="${E(sid)}" data-label-placement="outside" data-callout-layout="semantic-global" data-callout-scope="${E(p.id)}" data-label-collisions="0" data-label-content="rich-text"><rect x="${b.x1}" y="${b.y1}" width="${b.w}" height="${b.h}" rx="11" fill="${fill}"/>${renderRichTextBox(p.label,{x:b.x1,y:b.y1,w:b.w,h:b.h},{size:14,minSize:9,maxSize:14,weight:760,fill:text,defaultMathMode:'chip'}).svg}</g>`;}
  }

  // By construction there is no geometric stroke duplication: shared segments
  // are represented by the already-rendered inner graph, not by an overlapping
  // outer path.  This is the invariant that prevents dashed overlap becoming a
  // visually solid line.
  const singleRenderSharedBoundary=true;
  return{
    underlaySvg:`<g data-nested-fill-compositor="${fillMode}" data-layer-fill-count="${fillLayers}">${fills.join('')}</g><g data-nested-boundary-compositor="semantic-boundary-graph" data-single-render-shared-boundary="true"${railModel?' data-spine-aware-family="true"':''}>${strokes.join('')}</g>`,
    connectorSvg,overlaySvg,
    diagnostics:{familyId,count:sorted.length,nested:true,calloutsOwned:calloutLayout==='semantic-global',calloutLayout,callouts:calloutDiagnostics,nonAdditiveFill:fillMode==='delta-ring',layeredFill:fillMode==='layered-alpha',fillComposite:fillMode,fillLayers,maxCompositeAlpha,fillBlendMode,semanticBoundaryGraph:true,singleRenderSharedBoundary,deltaAware:true,deltaRings,snappedPoints,sharedBoundaryDistance:Number(sharedBoundaryDistance),deltaInfluenceDistance:Number(deltaInfluenceDistance),smoothedScopes,spineAware:!!railModel,railScopes,suppressedLobes,railSide:railModel?.railSign??null,railBaseOffset:railModel?.baseOffset??null,railMaxOffset:railModel?.maxOffset??null,baseSegments,deltaBranches,renderedStrokePaths,suppressedInheritedSegments,suppressedInheritedLength,suppressedSmallRuns,mergedTinyGaps,minDeltaRunLength:Number(minDeltaRunLength),mergeGapLength:Number(mergeGapLength),selectionKindAgnostic:true}
  };
}
