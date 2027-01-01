import {measureRichText,renderRichTextBox,richTextIsEmpty} from './rich_text.mjs';
import {makeBounds} from './layout_abi.mjs';

const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cross=(o,a,b)=>(a.x-o.x)*(b.y-o.y)-(a.y-o.y)*(b.x-o.x);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const lerp=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});

function convexHull(points){
  const p=[...points].filter(q=>Number.isFinite(q.x)&&Number.isFinite(q.y)).map(q=>({x:+q.x,y:+q.y})).sort((a,b)=>a.x-b.x||a.y-b.y);
  const unique=p.filter((q,i)=>i===0||q.x!==p[i-1].x||q.y!==p[i-1].y);if(unique.length<=2)return unique;
  const lo=[];for(const q of unique){while(lo.length>=2&&cross(lo.at(-2),lo.at(-1),q)<=0)lo.pop();lo.push(q);}const hi=[];for(let i=unique.length-1;i>=0;i--){const q=unique[i];while(hi.length>=2&&cross(hi.at(-2),hi.at(-1),q)<=0)hi.pop();hi.push(q);}lo.pop();hi.pop();return lo.concat(hi);
}
function centroid(ps){return{x:ps.reduce((s,p)=>s+p.x,0)/Math.max(1,ps.length),y:ps.reduce((s,p)=>s+p.y,0)/Math.max(1,ps.length)};}
function expandHull(hull,pad){if(hull.length<3)return hull;const c=centroid(hull);return hull.map(p=>{const dx=p.x-c.x,dy=p.y-c.y,L=Math.hypot(dx,dy)||1;return{x:p.x+dx/L*pad,y:p.y+dy/L*pad};});}
function roundedClosedPath(ps,r=12){
  if(ps.length<3)return'';const n=ps.length;let d='';for(let i=0;i<n;i++){const prev=ps[(i-1+n)%n],cur=ps[i],next=ps[(i+1)%n];const rp=Math.min(r,dist(prev,cur)*.28,dist(cur,next)*.28);const a=lerp(cur,prev,rp/Math.max(dist(cur,prev),1)),b=lerp(cur,next,rp/Math.max(dist(cur,next),1));if(i===0)d=`M ${a.x} ${a.y}`;else d+=` L ${a.x} ${a.y}`;d+=` Q ${cur.x} ${cur.y} ${b.x} ${b.y}`;}return d+' Z';
}
function hullBounds(h){if(!h.length)return makeBounds(0,0,0,0);return makeBounds(Math.min(...h.map(p=>p.x)),Math.min(...h.map(p=>p.y)),Math.max(...h.map(p=>p.x)),Math.max(...h.map(p=>p.y)));}
function polylinePath(points){return points.length?`M ${points.map(p=>`${p.x} ${p.y}`).join(' L ')}`:'';}
function closedPolylinePath(points){return points.length?`${polylinePath(points)} Z`:'';}
function localPoint(origin,growth,perp,u,v){return{x:origin.x+perp.x*u+growth.x*v,y:origin.y+perp.y*u+growth.y*v};}
function simplifyPolyline(ps){
  if(ps.length<=2)return ps;const out=[ps[0]];for(let i=1;i<ps.length-1;i++){const a=out.at(-1),b=ps[i],c=ps[i+1];const abx=b.x-a.x,aby=b.y-a.y,bcx=c.x-b.x,bcy=c.y-b.y;if(Math.abs(abx*bcy-aby*bcx)<1e-7)continue;out.push(b);}out.push(ps.at(-1));return out;
}
function fillEmptyIntervals(intervals){
  for(let i=0;i<intervals.length;i++)if(!Number.isFinite(intervals[i].minU)){
    let l=i-1;while(l>=0&&!Number.isFinite(intervals[l].minU))l--;
    let r=i+1;while(r<intervals.length&&!Number.isFinite(intervals[r].minU))r++;
    const src=l>=0&&r<intervals.length?(i-l<=r-i?intervals[l]:intervals[r]):l>=0?intervals[l]:r<intervals.length?intervals[r]:{minU:-8,maxU:8};
    intervals[i].minU=src.minU;intervals[i].maxU=src.maxU;
  }
}
function projectedHalfExtent(bounds,axis){
  if(!bounds)return 0;
  return Math.abs(axis.x)*bounds.w/2+Math.abs(axis.y)*bounds.h/2;
}
function localCubicControls(a,b){
  const dv=(b.v-a.v)/3;
  return[{u:a.u,v:a.v+dv},{u:b.u,v:b.v-dv}];
}
function attachmentProfile(points,attachment,{padding=12,gapLength=20,bins=9,cornerRadius=16,notchClearance=3}={}){
  const origin=attachment.point,out=attachment.outward??{x:0,y:-1},growth={x:-out.x,y:-out.y},perp={x:-growth.y,y:growth.x};
  const local=points.map(p=>{const dx=p.x-origin.x,dy=p.y-origin.y;return{u:dx*perp.x+dy*perp.y,v:dx*growth.x+dy*growth.y,p};});
  const rawMinV=Math.min(...local.map(q=>q.v)),rawMaxV=Math.max(...local.map(q=>q.v));
  const span=Math.max(1,rawMaxV-rawMinV),count=Math.max(5,Math.min(14,Math.round(bins))),dv=span/count;
  const intervals=Array.from({length:count},(_,i)=>({v0:rawMinV+i*dv,v1:i===count-1?rawMaxV:rawMinV+(i+1)*dv,minU:Infinity,maxU:-Infinity}));
  for(const q of local){const i=Math.max(0,Math.min(count-1,Math.floor((q.v-rawMinV)/(span+1e-9)*count)));const b=intervals[i];b.minU=Math.min(b.minU,q.u);b.maxU=Math.max(b.maxU,q.u);}
  fillEmptyIntervals(intervals);
  for(const b of intervals){b.minU-=padding;b.maxU+=padding;}

  // For every depth bin both endpoint values dominate the whole selected
  // footprint in that bin. The visible side curve uses a cubic smoothstep
  // between those endpoints (zero transverse slope at each boundary). Such a
  // segment stays between its endpoint u-values, so it cannot move inward past
  // the bin's certified outer bound. This gives actual smooth curves without
  // sacrificing containment correctness.
  const leftU=[],rightU=[];
  for(let j=0;j<=count;j++){
    if(j===0){leftU.push(intervals[0].minU);rightU.push(intervals[0].maxU);}
    else if(j===count){leftU.push(intervals.at(-1).minU);rightU.push(intervals.at(-1).maxU);}
    else{leftU.push(Math.min(intervals[j-1].minU,intervals[j].minU));rightU.push(Math.max(intervals[j-1].maxU,intervals[j].maxU));}
  }
  const vAt=j=>rawMinV+span*j/count;
  const rootHalfBreadth=projectedHalfExtent(attachment.rootBounds,perp);
  const rootHalfDepth=projectedHalfExtent(attachment.rootBounds,growth);
  // The opening is a small notch just large enough for the real attachment
  // edge/root shoulder. `gapLength` is now a requested minimum, not permission
  // to remove a large chunk of the contour.
  const halfGap=Math.max(Number(gapLength)/2,rootHalfBreadth+notchClearance);
  const notchV=Math.min(rawMinV-Math.max(2,padding*.22),-rootHalfDepth-notchClearance);
  const endV=rawMaxV+padding;
  const capBulge=Math.max(4,Math.min(Number(cornerRadius),padding*.9));

  const leftLocal=[{u:-halfGap,v:notchV},{u:leftU[0],v:rawMinV}];
  for(let j=1;j<=count;j++)leftLocal.push({u:leftU[j],v:vAt(j)});
  leftLocal.push({u:leftU[count],v:endV});
  const rightLocal=[{u:rightU[count],v:endV}];
  for(let j=count;j>=0;j--)rightLocal.push({u:rightU[j],v:vAt(j)});
  rightLocal.push({u:halfGap,v:notchV});

  const toScreen=q=>localPoint(origin,growth,perp,q.u,q.v);
  const left=leftLocal.map(toScreen),right=rightLocal.map(toScreen);
  let pathD=`M ${left[0].x} ${left[0].y}`;
  // Rounded notch shoulder: turn outward before joining the certified side.
  const leftShoulderCtl=toScreen({u:leftLocal[1].u,v:notchV});
  pathD+=` Q ${leftShoulderCtl.x} ${leftShoulderCtl.y} ${left[1].x} ${left[1].y}`;
  for(let i=1;i<leftLocal.length-1;i++){
    const a=leftLocal[i],b=leftLocal[i+1],[c1,c2]=localCubicControls(a,b),C1=toScreen(c1),C2=toScreen(c2),B=toScreen(b);
    pathD+=` C ${C1.x} ${C1.y}, ${C2.x} ${C2.y}, ${B.x} ${B.y}`;
  }
  // Rounded far cap always bulges outward, never into the selected region.
  const lEnd=leftLocal.at(-1),rEnd=rightLocal[0];
  const cap1=toScreen({u:lEnd.u,v:endV+capBulge}),cap2=toScreen({u:rEnd.u,v:endV+capBulge}),rEndP=toScreen(rEnd);
  pathD+=` C ${cap1.x} ${cap1.y}, ${cap2.x} ${cap2.y}, ${rEndP.x} ${rEndP.y}`;
  for(let i=0;i<rightLocal.length-2;i++){
    const a=rightLocal[i],b=rightLocal[i+1],[c1,c2]=localCubicControls(a,b),C1=toScreen(c1),C2=toScreen(c2),B=toScreen(b);
    pathD+=` C ${C1.x} ${C1.y}, ${C2.x} ${C2.y}, ${B.x} ${B.y}`;
  }
  const rBefore=rightLocal.at(-2),rNotch=rightLocal.at(-1),rNotchP=toScreen(rNotch),rightShoulderCtl=toScreen({u:rBefore.u,v:notchV});
  pathD+=` Q ${rightShoulderCtl.x} ${rightShoulderCtl.y} ${rNotchP.x} ${rNotchP.y}`;

  // Conceptual containment stays polygonal/certified. The visible outline is a
  // smooth presentation of that same outer profile. Fill uses the smooth path
  // plus the short invisible notch closure.
  const conceptualPolygon=[...left,...right];
  const capPoints=[cap1,cap2];
  const bounds=hullBounds([...conceptualPolygon,...capPoints]);
  const closedPathD=`${pathD} L ${left[0].x} ${left[0].y} Z`;
  return{pathD,closedPathD,bounds,contour:conceptualPolygon,left,right,growth,perp,origin,conceptualPolygon,rawMinV,rawMaxV,notchWidth:halfGap*2,notchV,smoothed:true};
}
function intersects(a,b,p=0){return!(a.x2+p<=b.x1||b.x2+p<=a.x1||a.y2+p<=b.y1||b.y2+p<=a.y1);}
function pointOnSegment(p,a,b,eps=1.5){
  const dx=b.x-a.x,dy=b.y-a.y,L2=dx*dx+dy*dy;if(L2<1e-9)return dist(p,a)<=eps;const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/L2));return Math.hypot(p.x-(a.x+t*dx),p.y-(a.y+t*dy))<=eps;
}
function pointInOrOnPoly(p,poly){
  for(let i=0,j=poly.length-1;i<poly.length;j=i++)if(pointOnSegment(p,poly[j],poly[i],1.25))return true;
  let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if(((a.y>p.y)!==(b.y>p.y))&&(p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y+1e-12)+a.x))c=!c;}return c;
}
function boxCenter(b){return{x:b.cx,y:b.cy};}
function boxCorners(b){return[{x:b.x1,y:b.y1},{x:b.x2,y:b.y1},{x:b.x2,y:b.y2},{x:b.x1,y:b.y2}];}
function insideContainer(b,c,pad=0){if(!c)return true;return b.x1>=c.x1+pad&&b.y1>=c.y1+pad&&b.x2<=c.x2-pad&&b.y2<=c.y2-pad;}
function overlapArea(a,b){const w=Math.max(0,Math.min(a.x2,b.x2)-Math.max(a.x1,b.x1)),h=Math.max(0,Math.min(a.y2,b.y2)-Math.max(a.y1,b.y1));return w*h;}
function pointRectDistance(p,b){const dx=Math.max(b.x1-p.x,0,p.x-b.x2),dy=Math.max(b.y1-p.y,0,p.y-b.y2);return Math.hypot(dx,dy);}
function closestPointOnSegment(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,L2=dx*dx+dy*dy;if(L2<1e-9)return{x:a.x,y:a.y};const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/L2));return{x:a.x+t*dx,y:a.y+t*dy};}
function closestPointOnPolyline(p,pts,{closed=false}={}){
  if(!pts?.length)return{x:p.x,y:p.y};if(pts.length===1)return{...pts[0]};let best=null,bestD=Infinity;
  const n=closed?pts.length:pts.length-1;
  for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%pts.length],q=closestPointOnSegment(p,a,b),d=dist(p,q);if(d<bestD){bestD=d;best=q;}}
  return best??{...pts[0]};
}
function rectBoundaryToward(b,p){
  const c=boxCenter(b),dx=p.x-c.x,dy=p.y-c.y,hw=Math.max(.5,b.w/2),hh=Math.max(.5,b.h/2);
  if(Math.abs(dx)<1e-9&&Math.abs(dy)<1e-9)return{x:b.x2,y:c.y};
  const tx=Math.abs(dx)<1e-9?Infinity:hw/Math.abs(dx),ty=Math.abs(dy)<1e-9?Infinity:hh/Math.abs(dy),t=Math.min(tx,ty);
  return{x:c.x+dx*t,y:c.y+dy*t};
}
function obstacleBounds(geometry,avoidBounds=[]){return[...geometry.nodeFootprints.map(f=>f.bounds),...geometry.edgeFootprints.map(f=>f.bounds),...avoidBounds.filter(Boolean)];}
function scoreBox(box,obstacles,{containerBounds=null,preferredPoint=null}={}){
  let score=0;for(const o of obstacles)score+=overlapArea(box,o)*120+((intersects(box,o,2)?1:0)*5000);
  if(!insideContainer(box,containerBounds,2))score+=50000;
  if(preferredPoint)score+=pointRectDistance(preferredPoint,box)*.8;
  return score;
}
function chooseBoundaryLabelBox(boundaryPts,geometry,{labelWidth=64,labelHeight=26,avoidBounds=[],containerBounds=null}={}){
  const obstacles=obstacleBounds(geometry,avoidBounds),pts=boundaryPts??[],targetY=geometry.bounds.y1+geometry.bounds.h*.28;
  const candidates=[];
  for(const p of pts){const box=makeBounds(p.x-labelWidth*.42,p.y-labelHeight*.52,p.x-labelWidth*.42+labelWidth,p.y-labelHeight*.52+labelHeight);const upperRightBias=Math.abs(p.y-targetY)*.45-(p.x-geometry.bounds.x1)*.08;candidates.push({box,score:scoreBox(box,obstacles,{containerBounds})+upperRightBias});}
  if(!candidates.length){const b=geometry.bounds,box=makeBounds(b.x2-labelWidth,b.y1-labelHeight*.4,b.x2,b.y1+labelHeight*.6);return{box,score:scoreBox(box,obstacles,{containerBounds})};}
  candidates.sort((a,b)=>a.score-b.score);return candidates[0];
}
function chooseInsideLabelBox(poly,geometry,{labelWidth=64,labelHeight=26,avoidBounds=[],containerBounds=null}={}){
  const obstacles=obstacleBounds(geometry,avoidBounds),b=hullBounds(poly),candidates=[];
  for(const fx of [.22,.38,.5,.62,.78])for(const fy of [.2,.34,.5,.66,.8]){
    const cx=b.x1+b.w*fx,cy=b.y1+b.h*fy,box=makeBounds(cx-labelWidth/2,cy-labelHeight/2,cx+labelWidth/2,cy+labelHeight/2);
    if(!boxCorners(box).every(p=>pointInOrOnPoly(p,poly)))continue;
    let clearance=Infinity;for(const o of obstacles)clearance=Math.min(clearance,pointRectDistance(boxCenter(box),o));
    const score=scoreBox(box,obstacles,{containerBounds})-Math.min(clearance,80)*2+candidates.length*.001;candidates.push({box,score});
  }
  candidates.sort((a,b)=>a.score-b.score);return candidates[0]??null;
}
function outsideCandidates(bounds,w,h,side,offset){
  const sides=side&&side!=='auto'?[side]:['right','left','top','bottom'],out=[];
  for(const s of sides){
    const fracs=[.28,.5,.72];
    for(const f of fracs){
      let x,y;
      if(s==='right'){x=bounds.x2+offset;y=bounds.y1+bounds.h*f-h/2;}
      else if(s==='left'){x=bounds.x1-offset-w;y=bounds.y1+bounds.h*f-h/2;}
      else if(s==='top'){x=bounds.x1+bounds.w*f-w/2;y=bounds.y1-offset-h;}
      else{x=bounds.x1+bounds.w*f-w/2;y=bounds.y2+offset;}
      out.push({side:s,box:makeBounds(x,y,x+w,y+h)});
    }
  }
  return out;
}
function chooseOutsideLabelBox(boundaryPts,geometry,{labelWidth=64,labelHeight=26,labelSide='auto',labelOffset=18,avoidBounds=[],containerBounds=null,closedBoundary=false}={}){
  const obstacles=obstacleBounds(geometry,avoidBounds),cands=outsideCandidates(hullBounds(boundaryPts),labelWidth,labelHeight,labelSide,labelOffset),center={x:geometry.bounds.cx,y:geometry.bounds.cy};
  for(const c of cands){const target=closestPointOnPolyline(boxCenter(c.box),boundaryPts,{closed:closedBoundary});c.boundaryAnchor=target;c.score=scoreBox(c.box,obstacles,{containerBounds,preferredPoint:target})+dist(boxCenter(c.box),center)*.025;}
  cands.sort((a,b)=>a.score-b.score);return cands[0]??null;
}
function leaderPath(labelBox,boundaryAnchor,{style='straight',side='auto'}={}){
  if(!labelBox||!boundaryAnchor||style==='none')return{pathD:'',labelAnchor:null,boundaryAnchor};
  const a=rectBoundaryToward(labelBox,boundaryAnchor),b=boundaryAnchor;
  if(style==='elbow'){
    const horizontal=side==='left'||side==='right'||(side==='auto'&&Math.abs(a.x-b.x)>=Math.abs(a.y-b.y));
    if(horizontal){const mx=(a.x+b.x)/2;return{pathD:`M ${a.x} ${a.y} L ${mx} ${a.y} L ${mx} ${b.y} L ${b.x} ${b.y}`,labelAnchor:a,boundaryAnchor:b};}
    const my=(a.y+b.y)/2;return{pathD:`M ${a.x} ${a.y} L ${a.x} ${my} L ${b.x} ${my} L ${b.x} ${b.y}`,labelAnchor:a,boundaryAnchor:b};
  }
  return{pathD:`M ${a.x} ${a.y} L ${b.x} ${b.y}`,labelAnchor:a,boundaryAnchor:b};
}


// ---- Bounded-offset envelope -------------------------------------------------
// Open subtree envelopes are derived from the actual rendered footprints, not
// from a convex/global hull.  A small raster distance field approximates the
// Minkowski dilation F ⊕ B(padding); the extracted contour is simplified and
// only locally smoothed.  Every smoothed candidate is then checked against
// containment, maximum outward distance and area inflation.  If smoothing
// fails, the certified offset polygon is used instead.  This prevents the
// "large droplet / balloon" failure mode by construction.
function polygonArea(poly){
  if(!poly?.length)return 0;let a=0;for(let i=0,j=poly.length-1;i<poly.length;j=i++)a+=poly[j].x*poly[i].y-poly[i].x*poly[j].y;return Math.abs(a)/2;
}
function pointRectOutsideDistance(p,b){
  const dx=Math.max(b.x1-p.x,0,p.x-b.x2),dy=Math.max(b.y1-p.y,0,p.y-b.y2);return Math.hypot(dx,dy);
}
function pointSegmentDistance(p,a,b){return dist(p,closestPointOnSegment(p,a,b));}
function distanceToSelection(p,geometry){
  let best=Infinity;
  for(const f of geometry.nodeFootprints??[])best=Math.min(best,pointRectOutsideDistance(p,f.bounds));
  for(const f of geometry.edgeFootprints??[]){
    const ps=f.centerline??f.points??[];const r=Number(f.radius??0);
    if(ps.length===1)best=Math.min(best,Math.max(0,dist(p,ps[0])-r));
    for(let i=0;i<ps.length-1;i++)best=Math.min(best,Math.max(0,pointSegmentDistance(p,ps[i],ps[i+1])-r));
  }
  for(const q of geometry.guardPoints??[])best=Math.min(best,dist(p,q));
  return Number.isFinite(best)?best:Infinity;
}
function expandedBounds(b,p){return makeBounds(b.x1-p,b.y1-p,b.x2+p,b.y2+p);}
function traceMaskBoundary(geometry,{padding=12,step=2}={}){
  step=Math.max(1,Math.min(4,Number(step)||2));
  const margin=padding+step*3,b=expandedBounds(geometry.bounds,margin);
  const x0=Math.floor(b.x1/step)*step,y0=Math.floor(b.y1/step)*step;
  const nx=Math.max(2,Math.ceil((b.x2-x0)/step)),ny=Math.max(2,Math.ceil((b.y2-y0)/step));
  const occ=Array.from({length:ny},()=>new Uint8Array(nx));let filled=0;
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    const p={x:x0+(i+.5)*step,y:y0+(j+.5)*step};
    if(distanceToSelection(p,geometry)<=padding+step*2.0){occ[j][i]=1;filled++;}
  }
  const edges=[];
  const on=(i,j)=>i>=0&&j>=0&&i<nx&&j<ny&&occ[j][i];
  // Directed clockwise cell-boundary edges.  Internal edges cancel because
  // they are never emitted when the neighbour is occupied.
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)if(occ[j][i]){
    if(!on(i,j-1))edges.push([[i,j],[i+1,j]]);
    if(!on(i+1,j))edges.push([[i+1,j],[i+1,j+1]]);
    if(!on(i,j+1))edges.push([[i+1,j+1],[i,j+1]]);
    if(!on(i-1,j))edges.push([[i,j+1],[i,j]]);
  }
  const key=p=>`${p[0]},${p[1]}`,adj=new Map();
  for(let k=0;k<edges.length;k++){const a=key(edges[k][0]);if(!adj.has(a))adj.set(a,[]);adj.get(a).push(k);}
  const used=new Uint8Array(edges.length),loops=[];
  for(let seed=0;seed<edges.length;seed++)if(!used[seed]){
    const loop=[];let ei=seed,guard=0,start=key(edges[seed][0]);
    while(ei!==undefined&&!used[ei]&&guard++<edges.length+8){
      used[ei]=1;const [a,c]=edges[ei];loop.push({x:x0+a[0]*step,y:y0+a[1]*step});const ck=key(c);
      if(ck===start)break;
      const next=(adj.get(ck)??[]).find(k=>!used[k]);ei=next;
    }
    if(loop.length>=4)loops.push(loop);
  }
  loops.sort((a,b)=>polygonArea(b)-polygonArea(a));
  return{polygon:loops[0]??[],maskArea:filled*step*step,step,filled};
}
function perpDistance(p,a,b){
  const dx=b.x-a.x,dy=b.y-a.y;if(Math.abs(dx)+Math.abs(dy)<1e-9)return dist(p,a);
  return Math.abs(dy*p.x-dx*p.y+b.x*a.y-b.y*a.x)/Math.hypot(dx,dy);
}
function rdpOpen(ps,eps){
  if(ps.length<=2)return ps.slice();let max=0,idx=-1;for(let i=1;i<ps.length-1;i++){const d=perpDistance(ps[i],ps[0],ps.at(-1));if(d>max){max=d;idx=i;}}
  if(max<=eps)return[ps[0],ps.at(-1)];const a=rdpOpen(ps.slice(0,idx+1),eps),b=rdpOpen(ps.slice(idx),eps);return a.slice(0,-1).concat(b);
}
function simplifyClosed(poly,eps=2.4){
  if(poly.length<8)return poly.slice();let a=0,b=1,best=0;
  for(let i=0;i<poly.length;i+=Math.max(1,Math.floor(poly.length/24)))for(let j=i+1;j<poly.length;j+=Math.max(1,Math.floor(poly.length/24))){const d=dist(poly[i],poly[j]);if(d>best){best=d;a=i;b=j;}}
  const arc=(i,j)=>{const out=[poly[i]];while(i!==j){i=(i+1)%poly.length;out.push(poly[i]);}return out;};
  const p1=rdpOpen(arc(a,b),eps),p2=rdpOpen(arc(b,a),eps);return p1.slice(0,-1).concat(p2.slice(0,-1));
}
function cubicPoint(p0,p1,p2,p3,t){const s=1-t;return{x:s*s*s*p0.x+3*s*s*t*p1.x+3*s*t*t*p2.x+t*t*t*p3.x,y:s*s*s*p0.y+3*s*s*t*p1.y+3*s*t*t*p2.y+t*t*t*p3.y};}
function catmullClosed(poly,tension=.34){
  const n=poly.length;if(n<4)return{pathD:closedPolylinePath(poly),samples:poly.slice()};
  let d=`M ${poly[0].x} ${poly[0].y}`,samples=[];
  for(let i=0;i<n;i++){
    const p0=poly[(i-1+n)%n],p1=poly[i],p2=poly[(i+1)%n],p3=poly[(i+2)%n];
    const k=Number(tension)/6,c1={x:p1.x+(p2.x-p0.x)*k,y:p1.y+(p2.y-p0.y)*k},c2={x:p2.x-(p3.x-p1.x)*k,y:p2.y-(p3.y-p1.y)*k};
    d+=` C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${p2.x} ${p2.y}`;
    for(let q=0;q<8;q++)samples.push(cubicPoint(p1,c1,c2,p2,q/8));
  }
  return{pathD:d+' Z',samples};
}
function catmullOpen(poly,tension=.34){
  const n=poly.length;if(n<3)return{pathD:polylinePath(poly),samples:poly.slice()};
  let d=`M ${poly[0].x} ${poly[0].y}`,samples=[];
  for(let i=0;i<n-1;i++){
    const p0=poly[Math.max(0,i-1)],p1=poly[i],p2=poly[i+1],p3=poly[Math.min(n-1,i+2)],k=Number(tension)/6;
    const c1={x:p1.x+(p2.x-p0.x)*k,y:p1.y+(p2.y-p0.y)*k},c2={x:p2.x-(p3.x-p1.x)*k,y:p2.y-(p3.y-p1.y)*k};
    d+=` C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${p2.x} ${p2.y}`;
    for(let q=0;q<8;q++)samples.push(cubicPoint(p1,c1,c2,p2,q/8));
  }
  samples.push(poly.at(-1));return{pathD:d,samples};
}
function rotateGap(poly,attachment,gapLength){
  if(!attachment?.point||poly.length<6)return{visible:poly.slice(),gapWidth:0};
  let idx=0,best=Infinity;for(let i=0;i<poly.length;i++){const d=dist(poly[i],attachment.point);if(d<best){best=d;idx=i;}}
  const target=Math.max(10,Number(gapLength)||18)/2;
  let l=idx,r=idx,dl=0,dr=0;
  while(dl<target&&l!==((r+1)%poly.length)){const nl=(l-1+poly.length)%poly.length;dl+=dist(poly[l],poly[nl]);l=nl;}
  while(dr<target&&r!==((l-1+poly.length)%poly.length)){const nr=(r+1)%poly.length;dr+=dist(poly[r],poly[nr]);r=nr;}
  const out=[];let i=r;while(true){i=(i+1)%poly.length;if(i===l)break;out.push(poly[i]);if(out.length>poly.length)break;}
  // The kept path goes from just after the notch around the far side to just
  // before the notch; the omitted arc is the only intentional opening.
  return{visible:[poly[(r+1)%poly.length],...out,poly[l]].filter((p,i,a)=>i===0||p!==a[i-1]),gapWidth:dl+dr};
}
function offsetCandidateChecks(samples,poly,geometry,{padding,maxOffsetSlack=4,areaInflationLimit=1.12,referenceArea=1}={}){
  const containmentFailures=(geometry.boundaryPoints??[]).filter(p=>!pointInOrOnPoly(p,poly));
  let maxBoundaryDistance=0;for(const p of samples)maxBoundaryDistance=Math.max(maxBoundaryDistance,distanceToSelection(p,geometry));
  const area=polygonArea(poly),ratio=area/Math.max(1,referenceArea),offsetLimit=Number(padding)+Number(maxOffsetSlack);
  return{ok:!containmentFailures.length&&maxBoundaryDistance<=offsetLimit+1e-6&&ratio<=Number(areaInflationLimit)+1e-6,containmentFailures:containmentFailures.length,maxBoundaryDistance,offsetLimit,areaInflationRatio:ratio,area};
}
function simplifyCollinearClosed(poly){
  if(poly.length<4)return poly.slice();let cur=poly.slice(),changed=true,guard=0;
  while(changed&&cur.length>=4&&guard++<4){changed=false;const out=[];for(let i=0;i<cur.length;i++){const a=cur[(i-1+cur.length)%cur.length],b=cur[i],c=cur[(i+1)%cur.length];const cr=(b.x-a.x)*(c.y-b.y)-(b.y-a.y)*(c.x-b.x);if(Math.abs(cr)<1e-7){changed=true;continue;}out.push(b);}cur=out.length>=3?out:cur;}
  return cur;
}
function chaikinClosed(poly,passes=1){
  let cur=poly.slice();for(let pass=0;pass<passes;pass++){const out=[];for(let i=0;i<cur.length;i++){const a=cur[i],b=cur[(i+1)%cur.length];out.push({x:a.x*.75+b.x*.25,y:a.y*.75+b.y*.25},{x:a.x*.25+b.x*.75,y:a.y*.25+b.y*.75});}cur=out;}return cur;
}
function boundedOffsetEnvelope(geometry,{padding=12,gapLength=18,gridStep=2,maxOffsetSlack=4,areaInflationLimit=1.08}={}){
  const traced=traceMaskBoundary(geometry,{padding,step:gridStep});if(traced.polygon.length<4)return null;
  const exact=simplifyCollinearClosed(traced.polygon),referenceArea=Math.max(1,polygonArea(exact));
  let chosen=exact,checks=offsetCandidateChecks(exact,exact,geometry,{padding,maxOffsetSlack:maxOffsetSlack+traced.step,areaInflationLimit:1.01,referenceArea}),passes=0,fallback='exact-raster-offset';
  if(!checks.ok)throw new Error(`SelectionEnvelope ${geometry.selectionId}: bounded-offset certification failed (contain=${checks.containmentFailures}, maxDist=${checks.maxBoundaryDistance.toFixed(2)}, limit=${checks.offsetLimit.toFixed(2)}, areaRatio=${checks.areaInflationRatio.toFixed(3)})`);
  // Chaikin is deliberately local: every new point is a convex combination of
  // two neighbouring certified offset vertices.  It cannot create a remote
  // global bulge.  We still validate containment + distance + area after each
  // pass; if a pass cuts inward, the compiler falls back to the previous pass.
  for(const k of [2,1]){
    const cand=chaikinClosed(exact,k),chk=offsetCandidateChecks(cand,cand,geometry,{padding,maxOffsetSlack:maxOffsetSlack+traced.step,areaInflationLimit,referenceArea});
    if(chk.ok){chosen=cand;checks=chk;passes=k;fallback=null;break;}
  }
  let pathD='',closedPathD=closedPolylinePath(chosen),notchWidth=0;
  if(geometry.attachment?.point){
    const gap=rotateGap(chosen,geometry.attachment,gapLength);pathD=polylinePath(gap.visible);notchWidth=gap.gapWidth;
  }else pathD=closedPathD;
  return{pathD,closedPathD,bounds:hullBounds(chosen),contour:chosen,conceptualPolygon:chosen,smoothed:passes>0,notchWidth,diagnostics:{geometryMode:'bounded-offset',gridStep:traced.step,maskArea:traced.maskArea,maxBoundaryDistance:checks.maxBoundaryDistance,offsetLimit:checks.offsetLimit,areaInflationRatio:checks.areaInflationRatio,areaInflationLimit:Number(areaInflationLimit),waterdropSafe:true,smoothingPasses:passes,fallbackUsed:fallback}};
}

export function buildSelectionEnvelope(geometry,{family='open_envelope',padding=12,cornerRadius=13,gapLength=20,label='',labelWidth=null,stroke='#5aa68f',strokeWidth=1.55,strokeOpacity=.72,dash='6 6',fill='#9fd8c5',fillOpacity=.055,labelFill='#eaf7f2',labelText='#19755f',labelPlacement='auto',labelSide='auto',labelOffset=18,leader='straight',leaderStroke=null,leaderWidth=1.2,avoidBounds=[],containerBounds=null,dashOffset=0,nestedLevel=null,nestedFamily=null}={}){
  if(!geometry?.boundaryPoints?.length)return{family:'none',underlaySvg:'',overlaySvg:'',pathD:'',bounds:geometry?.bounds??makeBounds(0,0,0,0),hull:[]};
  let pathD='',bounds=null,hull=[],profile=null,hasAttachmentGap=false;
  if(family==='open_envelope'){profile=boundedOffsetEnvelope(geometry,{padding,gapLength,gridStep:2,maxOffsetSlack:4,areaInflationLimit:1.08});if(!profile&&geometry.attachment?.point)profile=attachmentProfile(geometry.boundaryPoints,geometry.attachment,{padding,gapLength,bins:18,cornerRadius});if(profile){pathD=profile.pathD;bounds=profile.bounds;hull=profile.conceptualPolygon;hasAttachmentGap=!!geometry.attachment?.point;}else{hull=expandHull(convexHull(geometry.boundaryPoints),padding);bounds=hullBounds(hull);pathD=roundedClosedPath(hull,cornerRadius);}}
  else{hull=expandHull(convexHull(geometry.boundaryPoints),padding);bounds=hullBounds(hull);pathD=roundedClosedPath(hull,cornerRadius);}

  const containmentFailures=geometry.boundaryPoints.filter(p=>!pointInOrOnPoly(p,hull));
  if(containmentFailures.length)throw new Error(`SelectionEnvelope ${geometry.selectionId}: boundary excludes ${containmentFailures.length} selected footprint samples`);

  const sid=E(geometry.selectionId),fillPathD=family==='open_envelope'?(profile?.closedPathD??closedPolylinePath(hull)):pathD;
  const fillSvg=fillOpacity>0?`<path data-selection-fill-for="${sid}" d="${fillPathD}" fill="${fill}" fill-opacity="${fillOpacity}" stroke="none"/>`:'';
  const nestedAttrs=`${nestedFamily!==null?` data-nested-family="${E(nestedFamily)}"`:``}${nestedLevel!==null?` data-nested-level="${nestedLevel}"`:``}`;
  // A thin paper-coloured casing under inner nested rails prevents adjacent
  // dashed contours from visually fusing. It does not change membership or
  // contour geometry; it only gives each level its own readable lane.
  const casingSvg=nestedLevel!==null&&nestedLevel<3?`<path data-selection-casing-for="${sid}"${nestedAttrs} d="${pathD}" fill="none" stroke="#ffffff" stroke-width="${strokeWidth+2.25}" stroke-dasharray="${dash}" stroke-dashoffset="${dashOffset}" stroke-linecap="round" stroke-linejoin="round" opacity="0.86"/>`:'';
  const outlineSvg=`<path data-selection-id="${sid}" data-selection-abi="${geometry.abiVersion}" data-envelope-family="${family}"${nestedAttrs} d="${pathD}" fill="none" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-dasharray="${dash}" stroke-dashoffset="${dashOffset}" stroke-linecap="round" stroke-linejoin="round" opacity="${strokeOpacity}"/>`;
  const underlaySvg=fillSvg+casingSvg+outlineSvg;
  let overlaySvg='',connectorSvg='',labelBox=null,labelMode='none',leaderPathD='',boundaryAnchor=null;
  if(!richTextIsEmpty(label)){
    const lm=measureRichText(label,{size:14,weight:760,defaultMathMode:'chip'}),w=labelWidth??Math.max(54,lm.width+24),h=Math.max(26,lm.height+10),boundaryPts=profile?.contour??hull,closedBoundary=!profile;
    let choice=null;
    if(labelPlacement==='inside'){
      choice=chooseInsideLabelBox(hull,geometry,{labelWidth:w,labelHeight:h,avoidBounds,containerBounds});
      if(!choice)throw new Error(`SelectionEnvelope ${geometry.selectionId}: inside label placement is infeasible`);
      labelMode='inside';
    }else if(labelPlacement==='outside'){
      choice=chooseOutsideLabelBox(boundaryPts,geometry,{labelWidth:w,labelHeight:h,labelSide,labelOffset,avoidBounds,containerBounds,closedBoundary});labelMode='outside';
    }else{
      const boundaryChoice=chooseBoundaryLabelBox(boundaryPts,geometry,{labelWidth:w,labelHeight:h,avoidBounds,containerBounds});
      if(labelPlacement==='boundary'||boundaryChoice.score<4500){choice=boundaryChoice;labelMode='boundary';}
      else{choice=chooseOutsideLabelBox(boundaryPts,geometry,{labelWidth:w,labelHeight:h,labelSide,labelOffset,avoidBounds,containerBounds,closedBoundary});labelMode='outside';}
    }
    labelBox=choice?.box??null;
    if(!labelBox)throw new Error(`SelectionEnvelope ${geometry.selectionId}: cannot place label`);
    const {x,y}=labelBox;
    if(labelMode==='outside'){
      boundaryAnchor=choice.boundaryAnchor??closestPointOnPolyline(boxCenter(labelBox),boundaryPts,{closed:closedBoundary});
      const lp=leaderPath(labelBox,boundaryAnchor,{style:leader,side:choice.side??labelSide});leaderPathD=lp.pathD;
      if(leaderPathD)connectorSvg=`<g data-selection-leader-for="${sid}"><path d="${leaderPathD}" fill="none" stroke="${leaderStroke??stroke}" stroke-width="${leaderWidth}" stroke-linecap="round" stroke-linejoin="round" opacity="0.72"/><circle cx="${boundaryAnchor.x}" cy="${boundaryAnchor.y}" r="2.2" fill="${leaderStroke??stroke}" opacity="0.82"/></g>`;
    }
    overlaySvg=`<g data-selection-label-for="${sid}" data-label-placement="${labelMode}" data-label-content="rich-text"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="11" fill="${labelFill}" stroke="none"/>${renderRichTextBox(label,{x,y,w,h},{size:14,minSize:9,maxSize:14,weight:760,fill:labelText,defaultMathMode:'chip'}).svg}</g>`;
  }
  return{family,underlaySvg,connectorSvg,overlaySvg,pathD,fillPathD,bounds,hull,labelBox,labelPlacement:labelMode,leaderPathD,boundaryAnchor,diagnostics:{selectionId:geometry.selectionId,memberNodes:geometry.nodeFootprints.length,memberEdges:geometry.edgeFootprints.length,hasAttachmentGap,containsAllSelected:true,checkedBoundarySamples:geometry.boundaryPoints.length,fillOpacity,labelPlacement:labelMode,leader:labelMode==='outside'?leader:'none',smoothed:!!profile?.smoothed,notchWidth:profile?.notchWidth??0,dashOffset,nestedLevel,nestedFamily,geometryMode:profile?.diagnostics?.geometryMode??'legacy-profile',maxBoundaryDistance:profile?.diagnostics?.maxBoundaryDistance??null,offsetLimit:profile?.diagnostics?.offsetLimit??null,areaInflationRatio:profile?.diagnostics?.areaInflationRatio??null,areaInflationLimit:profile?.diagnostics?.areaInflationLimit??null,waterdropSafe:profile?.diagnostics?.waterdropSafe??false,smoothingPasses:profile?.diagnostics?.smoothingPasses??null,fallbackUsed:profile?.diagnostics?.fallbackUsed??null}};
}
