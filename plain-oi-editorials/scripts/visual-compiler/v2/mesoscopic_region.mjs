import {measureRichText,renderRichTextBox,richTextIsEmpty} from './rich_text.mjs';
import {makeBounds} from './layout_abi.mjs';

const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

function pointRectOutsideDistance(p,b){
  const dx=Math.max(b.x1-p.x,0,p.x-b.x2),dy=Math.max(b.y1-p.y,0,p.y-b.y2);
  return Math.hypot(dx,dy);
}
function closestPointOnSegment(p,a,b){
  const dx=b.x-a.x,dy=b.y-a.y,L2=dx*dx+dy*dy;if(L2<1e-9)return{x:a.x,y:a.y};
  const t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/L2,0,1);return{x:a.x+t*dx,y:a.y+t*dy};
}
function pointSegmentDistance(p,a,b){return dist(p,closestPointOnSegment(p,a,b));}
function distanceToGeometry(p,geometry,{edgeMode='full',edgeAnchorStride=3}={}){
  let best=Infinity;
  for(const f of geometry.nodeFootprints??[])best=Math.min(best,pointRectOutsideDistance(p,f.bounds));
  if(edgeMode!=='none')for(const f of geometry.edgeFootprints??[]){
    const ps=f.centerline??f.points??[],r=Number(f.radius??0);
    if(edgeMode==='anchors'){const stride=Math.max(1,Number(edgeAnchorStride)|0);for(let i=0;i<ps.length;i+=stride)best=Math.min(best,Math.max(0,dist(p,ps[i])-r));if(ps.length)best=Math.min(best,Math.max(0,dist(p,ps.at(-1))-r));}
    else{if(ps.length===1)best=Math.min(best,Math.max(0,dist(p,ps[0])-r));for(let i=0;i<ps.length-1;i++)best=Math.min(best,Math.max(0,pointSegmentDistance(p,ps[i],ps[i+1])-r));}
  }
  for(const q of geometry.guardPoints??[])best=Math.min(best,dist(p,q));
  return Number.isFinite(best)?best:Infinity;
}
function expandedBounds(b,p){return makeBounds(b.x1-p,b.y1-p,b.x2+p,b.y2+p);}
function maskCount(mask){let n=0;for(const row of mask)for(const v of row)n+=v?1:0;return n;}
function cloneMask(mask){return mask.map(r=>Uint8Array.from(r));}
function dilate3(mask){
  const h=mask.length,w=mask[0]?.length??0,out=Array.from({length:h},()=>new Uint8Array(w));
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    let on=0;for(let dy=-1;dy<=1&&!on;dy++)for(let dx=-1;dx<=1;dx++){const yy=y+dy,xx=x+dx;if(yy>=0&&xx>=0&&yy<h&&xx<w&&mask[yy][xx]){on=1;break;}}
    out[y][x]=on;
  }
  return out;
}
function erode3(mask){
  const h=mask.length,w=mask[0]?.length??0,out=Array.from({length:h},()=>new Uint8Array(w));
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    let on=1;for(let dy=-1;dy<=1&&on;dy++)for(let dx=-1;dx<=1;dx++){const yy=y+dy,xx=x+dx;if(yy<0||xx<0||yy>=h||xx>=w||!mask[yy][xx]){on=0;break;}}
    out[y][x]=on;
  }
  return out;
}
function closeMask(base,r){
  let m=cloneMask(base);for(let i=0;i<r;i++)m=dilate3(m);for(let i=0;i<r;i++)m=erode3(m);return m;
}
function makeBaseMask(geometry,{padding=9,step=2.5,margin=36,edgeMode='anchors'}={}){
  step=clamp(Number(step)||2.5,1.5,4);const b=expandedBounds(geometry.bounds,margin);
  const x0=Math.floor(b.x1/step)*step,y0=Math.floor(b.y1/step)*step;
  const nx=Math.max(3,Math.ceil((b.x2-x0)/step)),ny=Math.max(3,Math.ceil((b.y2-y0)/step));
  const mask=Array.from({length:ny},()=>new Uint8Array(nx));
  for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
    const p={x:x0+(x+.5)*step,y:y0+(y+.5)*step};
    if(distanceToGeometry(p,geometry,{edgeMode})<=Number(padding)+step*.8)mask[y][x]=1;
  }
  return{mask,x0,y0,nx,ny,step};
}
function polygonArea(poly){if(!poly?.length)return 0;let a=0;for(let i=0,j=poly.length-1;i<poly.length;j=i++)a+=poly[j].x*poly[i].y-poly[i].x*poly[j].y;return Math.abs(a)/2;}
function traceLargestLoop(mask,x0,y0,step){
  const h=mask.length,w=mask[0]?.length??0,on=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&mask[y][x],edges=[];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(mask[y][x]){
    if(!on(x,y-1))edges.push([[x,y],[x+1,y]]);
    if(!on(x+1,y))edges.push([[x+1,y],[x+1,y+1]]);
    if(!on(x,y+1))edges.push([[x+1,y+1],[x,y+1]]);
    if(!on(x-1,y))edges.push([[x,y+1],[x,y]]);
  }
  const key=p=>`${p[0]},${p[1]}`,adj=new Map();
  for(let i=0;i<edges.length;i++){const k=key(edges[i][0]);if(!adj.has(k))adj.set(k,[]);adj.get(k).push(i);}
  const used=new Uint8Array(edges.length),loops=[];
  for(let seed=0;seed<edges.length;seed++)if(!used[seed]){
    const loop=[];let ei=seed,guard=0,start=key(edges[seed][0]);
    while(ei!==undefined&&!used[ei]&&guard++<edges.length+8){used[ei]=1;const[a,b]=edges[ei];loop.push({x:x0+a[0]*step,y:y0+a[1]*step});const bk=key(b);if(bk===start)break;ei=(adj.get(bk)??[]).find(k=>!used[k]);}
    if(loop.length>=4)loops.push(loop);
  }
  loops.sort((a,b)=>polygonArea(b)-polygonArea(a));return loops[0]??[];
}
function perpendicularDistance(p,a,b){const dx=b.x-a.x,dy=b.y-a.y;if(Math.abs(dx)+Math.abs(dy)<1e-9)return dist(p,a);return Math.abs(dy*p.x-dx*p.y+b.x*a.y-b.y*a.x)/Math.hypot(dx,dy);}
function rdpOpen(ps,eps){
  if(ps.length<=2)return ps.slice();let max=0,idx=-1;for(let i=1;i<ps.length-1;i++){const d=perpendicularDistance(ps[i],ps[0],ps.at(-1));if(d>max){max=d;idx=i;}}
  if(max<=eps)return[ps[0],ps.at(-1)];const a=rdpOpen(ps.slice(0,idx+1),eps),b=rdpOpen(ps.slice(idx),eps);return a.slice(0,-1).concat(b);
}
function simplifyClosed(poly,eps=3.2){
  if(poly.length<10)return poly.slice();let a=0,b=1,best=0,stride=Math.max(1,Math.floor(poly.length/32));
  for(let i=0;i<poly.length;i+=stride)for(let j=i+1;j<poly.length;j+=stride){const d=dist(poly[i],poly[j]);if(d>best){best=d;a=i;b=j;}}
  const arc=(i,j)=>{const out=[poly[i]];while(i!==j){i=(i+1)%poly.length;out.push(poly[i]);}return out;};
  return rdpOpen(arc(a,b),eps).slice(0,-1).concat(rdpOpen(arc(b,a),eps).slice(0,-1));
}
function chaikinClosed(poly,passes=1){let cur=poly.slice();for(let k=0;k<passes;k++){const out=[];for(let i=0;i<cur.length;i++){const a=cur[i],b=cur[(i+1)%cur.length];out.push({x:a.x*.75+b.x*.25,y:a.y*.75+b.y*.25},{x:a.x*.25+b.x*.75,y:a.y*.25+b.y*.75});}cur=out;}return cur;}
function pointOnSegment(p,a,b,eps=1.3){const q=closestPointOnSegment(p,a,b);return dist(p,q)<=eps;}
function pointInOrOnPoly(p,poly){
  for(let i=0,j=poly.length-1;i<poly.length;j=i++)if(pointOnSegment(p,poly[j],poly[i]))return true;
  let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if(((a.y>p.y)!==(b.y>p.y))&&(p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y+1e-12)+a.x))c=!c;}return c;
}
function containsSelection(poly,geometry){return(geometry.boundaryPoints??[]).every(p=>pointInOrOnPoly(p,poly));}
function polyBounds(poly){return makeBounds(Math.min(...poly.map(p=>p.x)),Math.min(...poly.map(p=>p.y)),Math.max(...poly.map(p=>p.x)),Math.max(...poly.map(p=>p.y)));}
function polylinePath(poly,close=false){return poly.length?`M ${poly.map(p=>`${p.x} ${p.y}`).join(' L ')}${close?' Z':''}`:'';}
function rotateGap(poly,attachment,gapLength){
  if(!attachment?.point||poly.length<8)return{visible:poly,closed:true,gapWidth:0};
  let idx=0,best=Infinity;for(let i=0;i<poly.length;i++){const d=dist(poly[i],attachment.point);if(d<best){best=d;idx=i;}}
  const target=Math.max(10,Number(gapLength)||18)/2;let l=idx,r=idx,dl=0,dr=0;
  while(dl<target&&dl<1e4){const nl=(l-1+poly.length)%poly.length;dl+=dist(poly[l],poly[nl]);l=nl;if(l===r)break;}
  while(dr<target&&dr<1e4){const nr=(r+1)%poly.length;dr+=dist(poly[r],poly[nr]);r=nr;if(r===l)break;}
  const out=[];let i=(r+1)%poly.length;while(i!==l&&out.length<=poly.length){out.push(poly[i]);i=(i+1)%poly.length;}out.push(poly[l]);
  return{visible:out,closed:false,gapWidth:dl+dr};
}
function nearestPointOnPolyline(p,poly){let best=poly[0],bestD=Infinity;for(let i=0;i<poly.length;i++){const q=closestPointOnSegment(p,poly[i],poly[(i+1)%poly.length]),d=dist(p,q);if(d<bestD){bestD=d;best=q;}}return best;}
function intersects(a,b,p=0){return!(a.x2+p<=b.x1||b.x2+p<=a.x1||a.y2+p<=b.y1||b.y2+p<=a.y1);}
function boxCenter(b){return{x:b.cx,y:b.cy};}
function insideContainer(b,c,pad=0){if(!c)return true;return b.x1>=c.x1+pad&&b.y1>=c.y1+pad&&b.x2<=c.x2-pad&&b.y2<=c.y2-pad;}
function obstacleBounds(geometry,avoidBounds=[]){return[...(geometry.nodeFootprints??[]).map(f=>f.bounds),...(geometry.edgeFootprints??[]).map(f=>f.bounds),...avoidBounds.filter(Boolean)];}
function scoreBox(box,obstacles,containerBounds){let s=0;for(const o of obstacles)if(intersects(box,o,2))s+=4000;return s+(insideContainer(box,containerBounds,2)?0:50000);}
function chooseBoundaryBox(poly,geometry,w,h,avoidBounds,containerBounds){
  const obstacles=obstacleBounds(geometry,avoidBounds),step=Math.max(1,Math.floor(poly.length/50)),cands=[];for(let i=0;i<poly.length;i+=step){const p=poly[i],b=makeBounds(p.x-w*.42,p.y-h*.52,p.x-w*.42+w,p.y-h*.52+h),bias=Math.abs(p.y-(geometry.bounds.y1+geometry.bounds.h*.3))*.3-(p.x-geometry.bounds.x1)*.06;cands.push({box:b,score:scoreBox(b,obstacles,containerBounds)+bias});}cands.sort((a,b)=>a.score-b.score);return cands[0]??null;
}
function chooseOutsideBox(poly,bounds,geometry,w,h,side,offset,avoidBounds,containerBounds){
  const obstacles=obstacleBounds(geometry,avoidBounds),sides=side&&side!=='auto'?[side]:['right','left','top','bottom'],c=[];
  for(const s of sides)for(const f of [.3,.5,.7]){let x,y;if(s==='right'){x=bounds.x2+offset;y=bounds.y1+bounds.h*f-h/2;}else if(s==='left'){x=bounds.x1-offset-w;y=bounds.y1+bounds.h*f-h/2;}else if(s==='top'){x=bounds.x1+bounds.w*f-w/2;y=bounds.y1-offset-h;}else{x=bounds.x1+bounds.w*f-w/2;y=bounds.y2+offset;}const b=makeBounds(x,y,x+w,y+h),anchor=nearestPointOnPolyline(boxCenter(b),poly);c.push({box:b,side:s,anchor,score:scoreBox(b,obstacles,containerBounds)+dist(boxCenter(b),anchor)*.08});}
  c.sort((a,b)=>a.score-b.score);return c[0]??null;
}
function chooseInsideBox(poly,bounds,geometry,w,h,avoidBounds,containerBounds){
  const obstacles=obstacleBounds(geometry,avoidBounds),c=[];for(const fx of [.25,.4,.55,.7])for(const fy of [.25,.4,.55,.7]){const cx=bounds.x1+bounds.w*fx,cy=bounds.y1+bounds.h*fy,b=makeBounds(cx-w/2,cy-h/2,cx+w/2,cy+h/2);const corners=[{x:b.x1,y:b.y1},{x:b.x2,y:b.y1},{x:b.x2,y:b.y2},{x:b.x1,y:b.y2}];if(!corners.every(p=>pointInOrOnPoly(p,poly)))continue;c.push({box:b,score:scoreBox(b,obstacles,containerBounds)});}c.sort((a,b)=>a.score-b.score);return c[0]??null;
}
function rectBoundaryToward(b,p){const c=boxCenter(b),dx=p.x-c.x,dy=p.y-c.y,hw=Math.max(.5,b.w/2),hh=Math.max(.5,b.h/2);if(Math.abs(dx)+Math.abs(dy)<1e-9)return{x:b.x2,y:c.y};const tx=Math.abs(dx)<1e-9?Infinity:hw/Math.abs(dx),ty=Math.abs(dy)<1e-9?Infinity:hh/Math.abs(dy),t=Math.min(tx,ty);return{x:c.x+dx*t,y:c.y+dy*t};}
function leaderPath(box,anchor,style,side){if(!box||!anchor||style==='none')return'';const a=rectBoundaryToward(box,anchor),b=anchor;if(style==='elbow'){const horizontal=side==='left'||side==='right'||(side==='auto'&&Math.abs(a.x-b.x)>=Math.abs(a.y-b.y));if(horizontal){const mx=(a.x+b.x)/2;return`M ${a.x} ${a.y} L ${mx} ${a.y} L ${mx} ${b.y} L ${b.x} ${b.y}`;}const my=(a.y+b.y)/2;return`M ${a.x} ${a.y} L ${a.x} ${my} L ${b.x} ${my} L ${b.x} ${b.y}`;}return`M ${a.x} ${a.y} L ${b.x} ${b.y}`;}

export function buildMesoscopicRegion(geometry,{
  padding=8,closingRadius=20,maxClosingRadius=26,gridStep=2.5,simplifyTolerance=3.2,smoothingPasses=2,maxAreaGainRatio=1.95,
  gapLength=18,label='',labelWidth=null,stroke='#5aa68f',strokeWidth=1.45,strokeOpacity=.62,dash='5 7',fill='#9fd8c5',fillOpacity=.022,
  labelFill='#eaf7f2',labelText='#19755f',labelPlacement='auto',labelSide='auto',labelOffset=16,leader='straight',leaderStroke=null,leaderWidth=1.15,
  avoidBounds=[],containerBounds=null,dashOffset=0,nestedLevel=null,nestedFamily=null
}={}){
  if(!geometry?.boundaryPoints?.length)return{family:'mesoscopic_region',underlaySvg:'',connectorSvg:'',overlaySvg:'',pathD:'',fillPathD:'',bounds:geometry?.bounds??makeBounds(0,0,0,0),hull:[],diagnostics:{geometryMode:'mesoscopic-region'}};
  const hardClosing=clamp(Number(closingRadius)||20,4,Number(maxClosingRadius)||26),margin=Number(padding)+hardClosing+12;
  const base=makeBaseMask(geometry,{padding,step:gridStep,margin,edgeMode:'anchors'}),baseCount=maskCount(base.mask);
  let closeCells=Math.max(1,Math.round(hardClosing/base.step)),chosenMask=null,chosenRadius=0,areaGainRatio=1;
  for(let r=closeCells;r>=1;r--){const m=closeMask(base.mask,r),ratio=maskCount(m)/Math.max(1,baseCount);if(r===1||ratio<=Number(maxAreaGainRatio)){chosenMask=m;chosenRadius=r*base.step;areaGainRatio=ratio;break;}}
  let raw=traceLargestLoop(chosenMask,base.x0,base.y0,base.step);if(raw.length<4)throw new Error(`MesoscopicRegion ${geometry.selectionId}: no boundary loop`);
  raw=simplifyClosed(raw,Number(simplifyTolerance));
  let chosen=raw,smoothUsed=0;
  for(let p=Math.max(0,Number(smoothingPasses)|0);p>=0;p--){const cand=p?chaikinClosed(raw,p):raw;if(containsSelection(cand,geometry)){chosen=cand;smoothUsed=p;break;}}
  if(!containsSelection(chosen,geometry))throw new Error(`MesoscopicRegion ${geometry.selectionId}: region excludes selected footprint`);
  const finalArea=polygonArea(chosen),baseArea=baseCount*base.step*base.step,convexityArea=polygonArea((()=>{ // diagnostic-only convex hull
    const pts=[...chosen].sort((a,b)=>a.x-b.x||a.y-b.y);if(pts.length<3)return pts;const cross=(o,a,b)=>(a.x-o.x)*(b.y-o.y)-(a.y-o.y)*(b.x-o.x),lo=[],hi=[];for(const q of pts){while(lo.length>=2&&cross(lo.at(-2),lo.at(-1),q)<=0)lo.pop();lo.push(q);}for(let i=pts.length-1;i>=0;i--){const q=pts[i];while(hi.length>=2&&cross(hi.at(-2),hi.at(-1),q)<=0)hi.pop();hi.push(q);}lo.pop();hi.pop();return lo.concat(hi);
  })());
  const bounds=polyBounds(chosen),fillPathD=polylinePath(chosen,true),gap=rotateGap(chosen,geometry.attachment,gapLength),pathD=polylinePath(gap.visible,gap.closed),sid=E(geometry.selectionId);
  const nestedAttrs=`${nestedFamily!==null?` data-nested-family="${E(nestedFamily)}"`:''}${nestedLevel!==null?` data-nested-level="${nestedLevel}"`:''}`;
  const fillSvg=Number(fillOpacity)>0?`<path data-selection-fill-for="${sid}" data-region-geometry="mesoscopic" d="${fillPathD}" fill="${fill}" fill-opacity="${fillOpacity}" stroke="none"/>`:'';
  const outlineSvg=`<path data-selection-id="${sid}" data-envelope-family="mesoscopic_region" data-depiction-family="region"${nestedAttrs} d="${pathD}" fill="none" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-dasharray="${dash}" stroke-dashoffset="${dashOffset}" stroke-linecap="round" stroke-linejoin="round" opacity="${strokeOpacity}"/>`;
  let labelBox=null,labelMode='none',overlaySvg='',connectorSvg='',leaderPathD='',boundaryAnchor=null;
  if(!richTextIsEmpty(label)){const lm=measureRichText(label,{size:14,weight:760,defaultMathMode:'chip'}),w=labelWidth??Math.max(54,lm.width+24),h=Math.max(26,lm.height+10);let choice=null;if(labelPlacement==='inside'){choice=chooseInsideBox(chosen,bounds,geometry,w,h,avoidBounds,containerBounds);if(!choice)throw new Error(`MesoscopicRegion ${geometry.selectionId}: inside label infeasible`);labelMode='inside';}else if(labelPlacement==='outside'){choice=chooseOutsideBox(chosen,bounds,geometry,w,h,labelSide,labelOffset,avoidBounds,containerBounds);labelMode='outside';}else{const b=chooseBoundaryBox(chosen,geometry,w,h,avoidBounds,containerBounds);if(labelPlacement==='boundary'||(b&&b.score<4500)){choice=b;labelMode='boundary';}else{choice=chooseOutsideBox(chosen,bounds,geometry,w,h,labelSide,labelOffset,avoidBounds,containerBounds);labelMode='outside';}}if(!choice)throw new Error(`MesoscopicRegion ${geometry.selectionId}: cannot place label`);labelBox=choice.box;if(labelMode==='outside'){boundaryAnchor=choice.anchor??nearestPointOnPolyline(boxCenter(labelBox),chosen);leaderPathD=leaderPath(labelBox,boundaryAnchor,leader,choice.side??labelSide);if(leaderPathD)connectorSvg=`<g data-selection-leader-for="${sid}"><path d="${leaderPathD}" fill="none" stroke="${leaderStroke??stroke}" stroke-width="${leaderWidth}" stroke-linecap="round" stroke-linejoin="round" opacity="0.72"/><circle cx="${boundaryAnchor.x}" cy="${boundaryAnchor.y}" r="2.2" fill="${leaderStroke??stroke}" opacity="0.82"/></g>`;}overlaySvg=`<g data-selection-label-for="${sid}" data-label-placement="${labelMode}" data-label-content="rich-text"><rect x="${labelBox.x1}" y="${labelBox.y1}" width="${labelBox.w}" height="${labelBox.h}" rx="11" fill="${labelFill}"/>${renderRichTextBox(label,{x:labelBox.x1,y:labelBox.y1,w:labelBox.w,h:labelBox.h},{size:14,minSize:9,maxSize:14,weight:760,fill:labelText,defaultMathMode:'chip'}).svg}</g>`;}
  const diagnostics={selectionId:geometry.selectionId,geometryMode:'mesoscopic-region',mesoscopic:true,depictionFamily:'region',basePadding:Number(padding),requestedClosingRadius:hardClosing,closingRadius:chosenRadius,maxClosingRadius:Number(maxClosingRadius),gridStep:base.step,areaGainRatio,areaGainLimit:Number(maxAreaGainRatio),baseArea,finalArea,convexityRatio:convexityArea>0?finalArea/convexityArea:null,smoothingPasses:smoothUsed,containsAllSelected:true,checkedBoundarySamples:geometry.boundaryPoints.length,antiBalloonMode:'bounded-closing-scale',waterdropSafe:chosenRadius<=Number(maxClosingRadius)+1e-6&&areaGainRatio<=Number(maxAreaGainRatio)+1e-6,smallGapClosing:chosenRadius>0,notchWidth:gap.gapWidth,fillOpacity:Number(fillOpacity),labelPlacement:labelMode,leader:labelMode==='outside'?leader:'none',nestedLevel,nestedFamily};
  return{family:'mesoscopic_region',underlaySvg:fillSvg+outlineSvg,connectorSvg,overlaySvg,pathD,fillPathD,bounds,hull:chosen,contour:chosen,labelBox,labelPlacement:labelMode,leaderPathD,boundaryAnchor,diagnostics};
}
