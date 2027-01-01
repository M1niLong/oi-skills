import {makeBounds} from './layout_abi.mjs';

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const boxCenter=b=>({x:b.cx??(b.x1+b.x2)/2,y:b.cy??(b.y1+b.y2)/2});
const expand=(b,p)=>makeBounds(b.x1-p,b.y1-p,b.x2+p,b.y2+p);
const intersects=(a,b,p=0)=>!(a.x2+p<=b.x1||b.x2+p<=a.x1||a.y2+p<=b.y1||b.y2+p<=a.y1);

function closestPointOnSegment(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,L2=dx*dx+dy*dy;if(L2<1e-9)return{x:a.x,y:a.y};const t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/L2,0,1);return{x:a.x+t*dx,y:a.y+t*dy};}
function pointInPoly(p,poly){if(!poly?.length)return false;let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j],q=closestPointOnSegment(p,a,b);if(dist(p,q)<=1.1)return true;if(((a.y>p.y)!==(b.y>p.y))&&(p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y+1e-12)+a.x))c=!c;}return c;}
function boxSamples(b){return[{x:b.x1,y:b.y1},{x:b.x2,y:b.y1},{x:b.x2,y:b.y2},{x:b.x1,y:b.y2},{x:b.cx,y:b.cy},{x:b.cx,y:b.y1},{x:b.cx,y:b.y2},{x:b.x1,y:b.cy},{x:b.x2,y:b.cy}];}
function insideContainer(b,c,pad=4){return !c||(b.x1>=c.x1+pad&&b.y1>=c.y1+pad&&b.x2<=c.x2-pad&&b.y2<=c.y2-pad);}
function rectBoundaryToward(b,p){const c=boxCenter(b),dx=p.x-c.x,dy=p.y-c.y,hw=Math.max(.5,b.w/2),hh=Math.max(.5,b.h/2);if(Math.abs(dx)+Math.abs(dy)<1e-9)return{x:b.x2,y:c.y};const tx=Math.abs(dx)<1e-9?Infinity:hw/Math.abs(dx),ty=Math.abs(dy)<1e-9?Infinity:hh/Math.abs(dy),t=Math.min(tx,ty);return{x:c.x+dx*t,y:c.y+dy*t};}
function segmentBounds(a,b,pad=0){return makeBounds(Math.min(a.x,b.x)-pad,Math.min(a.y,b.y)-pad,Math.max(a.x,b.x)+pad,Math.max(a.y,b.y)+pad);}
function orient(a,b,c){return(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);}
function segmentsCross(a,b,c,d){const ab1=orient(a,b,c),ab2=orient(a,b,d),cd1=orient(c,d,a),cd2=orient(c,d,b);return(ab1===0||ab2===0||ab1*ab2<=0)&&(cd1===0||cd2===0||cd1*cd2<=0);}
function segmentHitsRect(a,b,r,pad=0){const rr=expand(r,pad),sb=segmentBounds(a,b);if(!intersects(sb,rr))return false;if(a.x>=rr.x1&&a.x<=rr.x2&&a.y>=rr.y1&&a.y<=rr.y2)return true;if(b.x>=rr.x1&&b.x<=rr.x2&&b.y>=rr.y1&&b.y<=rr.y2)return true;const edges=[[{x:rr.x1,y:rr.y1},{x:rr.x2,y:rr.y1}],[{x:rr.x2,y:rr.y1},{x:rr.x2,y:rr.y2}],[{x:rr.x2,y:rr.y2},{x:rr.x1,y:rr.y2}],[{x:rr.x1,y:rr.y2},{x:rr.x1,y:rr.y1}]];return edges.some(([u,v])=>segmentsCross(a,b,u,v));}
function polylineLength(ps){let L=0;for(let i=0;i+1<ps.length;i++)L+=dist(ps[i],ps[i+1]);return L;}
function routeCollisions(ps,obstacles,reserved,{clearance=4,ignoreNear=null}={}){let hits=0;const boxes=[...(obstacles??[]),...(reserved??[])];for(let i=0;i+1<ps.length;i++)for(const b of boxes){if(ignoreNear&&dist(boxCenter(b),ignoreNear)<16)continue;if(segmentHitsRect(ps[i],ps[i+1],b,clearance))hits++;}return hits;}
function routeCrossings(ps,placed){let hits=0;for(const q of placed??[]){const other=q.leaderPoints??[];for(let i=0;i+1<ps.length;i++)for(let j=0;j+1<other.length;j++){if(dist(ps[i],other[j])<2||dist(ps[i+1],other[j+1])<2)continue;if(segmentsCross(ps[i],ps[i+1],other[j],other[j+1]))hits++;}}return hits;}
function routeFor(box,anchor,obstacles,reserved,placed,clearance){const start=rectBoundaryToward(box,anchor),routes=[[start,anchor],[start,{x:anchor.x,y:start.y},anchor],[start,{x:start.x,y:anchor.y},anchor]];let best=null;for(const points of routes){const collisions=routeCollisions(points,obstacles,reserved,{clearance,ignoreNear:anchor}),crossings=routeCrossings(points,placed),length=polylineLength(points),bends=Math.max(0,points.length-2),score=collisions*1e6+crossings*2e5+length+bends*9;if(!best||score<best.score)best={points,collisions,crossings,length,bends,score};}return best;}
function pathD(ps){return ps?.length?`M ${ps.map(p=>`${p.x} ${p.y}`).join(' L ')}`:'';}
function preferredSidePenalty(box,regionBounds,side){if(!side||side==='auto'||!regionBounds)return 0;if(side==='right')return box.cx>=regionBounds.x2?0:90;if(side==='left')return box.cx<=regionBounds.x1?0:90;if(side==='top')return box.cy<=regionBounds.y1?0:90;if(side==='bottom')return box.cy>=regionBounds.y2?0:90;return 0;}
function unionBounds(items){const bs=(items??[]).map(i=>i.regionBounds).filter(Boolean);if(!bs.length)return null;const x1=Math.min(...bs.map(b=>b.x1)),y1=Math.min(...bs.map(b=>b.y1)),x2=Math.max(...bs.map(b=>b.x2)),y2=Math.max(...bs.map(b=>b.y2));return makeBounds(x1,y1,x2,y2);}
function laneCoords(container,family,item,{edgeInset=8,laneGap=18,laneStep=34}={}){
  const w=item.width,h=item.height,lanes=[];
  if(!container||!family)return lanes;
  const right0=Math.min(container.x2-w-edgeInset,Math.max(container.x1+edgeInset,family.x2+laneGap));
  const left0=Math.max(container.x1+edgeInset,Math.min(container.x2-w-edgeInset,family.x1-w-laneGap));
  const bottom0=Math.min(container.y2-h-edgeInset,Math.max(container.y1+edgeInset,family.y2+laneGap));
  const top0=Math.max(container.y1+edgeInset,Math.min(container.y2-h-edgeInset,family.y1-h-laneGap));
  for(let k=0;k<3;k++){
    lanes.push({side:'right',axis:'y',coord:clamp(right0+k*laneStep,container.x1+edgeInset,container.x2-w-edgeInset),rank:k});
    lanes.push({side:'left',axis:'y',coord:clamp(left0-k*laneStep,container.x1+edgeInset,container.x2-w-edgeInset),rank:k});
    lanes.push({side:'bottom',axis:'x',coord:clamp(bottom0+k*laneStep,container.y1+edgeInset,container.y2-h-edgeInset),rank:k});
    lanes.push({side:'top',axis:'x',coord:clamp(top0-k*laneStep,container.y1+edgeInset,container.y2-h-edgeInset),rank:k});
  }
  return lanes;
}
function candidateBoxes(item,container,family,{gridStep=26,edgeInset=8,maxCandidates=2600,laneGap=18,laneStep=34}={}){
  const w=item.width,h=item.height,c=[];if(!container)return c;
  // Structured gutters around the whole laminar family. These are preferred
  // over arbitrary blank-space samples because aligned labels read as a system.
  for(const lane of laneCoords(container,family,item,{edgeInset,laneGap,laneStep})){
    if(lane.axis==='y')for(let y=container.y1+edgeInset;y<=container.y2-h-edgeInset;y+=gridStep)c.push({box:makeBounds(lane.coord,y,lane.coord+w,y+h),side:lane.side,laneKey:`${lane.side}:${lane.rank}`,kind:'family-lane',laneRank:lane.rank});
    else for(let x=container.x1+edgeInset;x<=container.x2-w-edgeInset;x+=gridStep)c.push({box:makeBounds(x,lane.coord,x+w,lane.coord+h),side:lane.side,laneKey:`${lane.side}:${lane.rank}`,kind:'family-lane',laneRank:lane.rank});
  }
  // Periphery + global scan are fallbacks, not the first choice.
  const xs=[container.x1+edgeInset,container.x1+edgeInset+36,container.x2-w-edgeInset-36,container.x2-w-edgeInset],ys=[container.y1+edgeInset,container.y1+edgeInset+34,container.y2-h-edgeInset-34,container.y2-h-edgeInset];
  for(let y=container.y1+edgeInset;y<=container.y2-h-edgeInset;y+=gridStep)for(const x of xs)c.push({box:makeBounds(x,y,x+w,y+h),side:x<(container.x1+container.x2)/2?'left':'right',laneKey:'periphery',kind:'periphery',laneRank:9});
  for(let x=container.x1+edgeInset;x<=container.x2-w-edgeInset;x+=gridStep)for(const y of ys)c.push({box:makeBounds(x,y,x+w,y+h),side:y<(container.y1+container.y2)/2?'top':'bottom',laneKey:'periphery',kind:'periphery',laneRank:9});
  for(let y=container.y1+edgeInset;y<=container.y2-h-edgeInset;y+=gridStep)for(let x=container.x1+edgeInset;x<=container.x2-w-edgeInset;x+=gridStep)c.push({box:makeBounds(x,y,x+w,y+h),side:'auto',laneKey:'global',kind:'global',laneRank:14});
  return c.slice(0,maxCandidates);
}
function boxObstacleHits(box,obstacles,reserved,clearance){let hits=0;for(const o of [...(obstacles??[]),...(reserved??[])])if(intersects(box,o,clearance))hits++;return hits;}
function boxOutsideRegion(box,poly){return !(boxSamples(box).some(p=>pointInPoly(p,poly)));}
function anchorPoint(a){return a?.point??a;}
function orderPenalty(candidate,item,placed){
  let p=0;const a=item.primaryAnchor;
  for(const q of placed??[]){if(!q.anchor||!a)continue;const sameVertical=candidate.side==='left'||candidate.side==='right',sameHorizontal=candidate.side==='top'||candidate.side==='bottom';if(!sameVertical&&!sameHorizontal)continue;if(q.side!==candidate.side)continue;
    if(sameVertical){const desired=Math.sign(a.y-q.anchor.y),actual=Math.sign(candidate.box.cy-q.box.cy);if(desired&&actual&&desired!==actual)p+=220;}
    else{const desired=Math.sign(a.x-q.anchor.x),actual=Math.sign(candidate.box.cx-q.box.cx);if(desired&&actual&&desired!==actual)p+=220;}
  }
  return p;
}

/**
 * Global collision-safe callout layout for laminar region families.
 *
 * v2.2.17 adds family-level gutters/lanes. Labels are still free to live far
 * from a boundary, but they now prefer shared aligned lanes, preserve the
 * spatial order of their semantic anchors, and hard-reject leader crossings.
 * The planner stays selection-kind agnostic.
 */
export function planLaminarCallouts(items,{containerBounds,obstacles=[],reservedBounds=[],clearance=6,gridStep=24,minLeaderLength=34,laneGap=18,laneStep=34}={}){
  const family=unionBounds(items),placed=[],reserved=[...(reservedBounds??[])],ordered=[...(items??[])].map(i=>({...i,primaryAnchor:anchorPoint((i.anchors??[])[0])})).sort((a,b)=>(b.level??0)-(a.level??0)||String(a.id).localeCompare(String(b.id)));
  let maxLeaderLength=0,totalCandidates=0,lanePlacements=0,leaderCrossings=0,orderViolations=0;
  for(const item of ordered){
    if(!item?.label)continue;const anchors=(item.anchors??[]).filter(a=>anchorPoint(a)&&Number.isFinite(anchorPoint(a).x)&&Number.isFinite(anchorPoint(a).y));if(!anchors.length)throw new Error(`laminar callout ${item.id}: no semantic anchor candidates`);
    const candidates=candidateBoxes(item,containerBounds,family,{gridStep,laneGap,laneStep}),cands=[];totalCandidates+=candidates.length*anchors.length;
    for(const cand of candidates){const box=cand.box;if(!insideContainer(box,containerBounds,4)||!boxOutsideRegion(box,item.regionPoly))continue;if(boxObstacleHits(box,obstacles,reserved,clearance))continue;
      for(const anchorSpec of anchors){const anchor=anchorPoint(anchorSpec),route=routeFor(box,anchor,obstacles,reserved,placed,clearance);if(!route||route.collisions||route.crossings)continue;const sidePenalty=preferredSidePenalty(box,item.regionBounds,item.preferredSide),anchorPenalty=Number(anchorSpec.priority??0)*25,shortPenalty=Math.max(0,Number(minLeaderLength)-route.length)*6,lanePenalty=cand.kind==='family-lane'?cand.laneRank*7:(cand.kind==='periphery'?45:85),ordPenalty=orderPenalty({...cand,box},item,placed);const score=route.length+route.bends*8+sidePenalty+anchorPenalty+shortPenalty+lanePenalty+ordPenalty;cands.push({box,anchor,anchorKind:anchorSpec.kind??'scope-boundary',route,score,side:cand.side,laneKey:cand.laneKey,laneKind:cand.kind,orderPenalty:ordPenalty});}
    }
    cands.sort((a,b)=>a.score-b.score);const best=cands[0];if(!best)throw new Error(`laminar callout ${item.id}: no collision-free global callout position`);
    const placement={id:item.id,label:item.label,box:best.box,anchor:best.anchor,anchorKind:best.anchorKind,leaderPoints:best.route.points,leaderPathD:pathD(best.route.points),leaderLength:best.route.length,collisions:0,crossings:best.route.crossings,preferredSide:item.preferredSide??'auto',side:best.side,laneKey:best.laneKey,laneKind:best.laneKind,style:item.style??{}};
    placed.push(placement);reserved.push(best.box);for(let i=0;i+1<best.route.points.length;i++)reserved.push(segmentBounds(best.route.points[i],best.route.points[i+1],1.8));maxLeaderLength=Math.max(maxLeaderLength,best.route.length);if(best.laneKind==='family-lane')lanePlacements++;leaderCrossings+=best.route.crossings;orderViolations+=best.orderPenalty>0?1:0;
  }
  const minActualLeaderLength=placed.length?Math.min(...placed.map(p=>p.leaderLength)):0;
  return{placements:placed,diagnostics:{count:placed.length,collisionFree:placed.every(p=>p.collisions===0),leaderRoutesDisjoint:leaderCrossings===0,leaderCrossings,orderViolations,lanePlacements,usesFamilyLanes:lanePlacements>0,minLeaderLengthTarget:Number(minLeaderLength),minActualLeaderLength,maxLeaderLength,totalCandidates,globalBlankSearch:true,semanticAnchors:true,familyLaneLayout:true}};
}

export function obstacleRectsFromRegionEntries(entries,{nodeClearance=1,edgeClearance=2}={}){const out=[],seen=new Set();for(const entry of entries??[]){for(const f of entry.geometry?.nodeFootprints??[]){const k=`n:${f.id}`;if(seen.has(k))continue;seen.add(k);out.push(expand(f.bounds,nodeClearance));}for(const f of entry.geometry?.edgeFootprints??[]){const ps=f.centerline??[],r=Math.max(1,Number(f.radius??0)+edgeClearance);for(let i=0;i+1<ps.length;i++){const a=ps[i],b=ps[i+1],k=`e:${f.id}:${i}`;if(seen.has(k))continue;seen.add(k);out.push(segmentBounds(a,b,r));}}}return out;}
