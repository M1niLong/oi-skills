export function clamp(x, lo, hi) { return Math.max(lo, Math.min(hi, x)); }

export function bboxOfPoints(points) {
  if (!points.length) return {x:0,y:0,w:0,h:0,x2:0,y2:0,cx:0,cy:0};
  let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
  for (const p of points) { x1=Math.min(x1,p.x); y1=Math.min(y1,p.y); x2=Math.max(x2,p.x); y2=Math.max(y2,p.y); }
  return {x:x1,y:y1,w:x2-x1,h:y2-y1,x2,y2,cx:(x1+x2)/2,cy:(y1+y2)/2};
}

export function expandBox(b, px, py=px) {
  return {x:b.x-px,y:b.y-py,w:b.w+2*px,h:b.h+2*py,x2:b.x2+px,y2:b.y2+py,cx:b.cx,cy:b.cy};
}

export function unionBoxes(boxes) {
  const pts = [];
  for (const b of boxes) pts.push({x:b.x,y:b.y},{x:b.x2,y:b.y2});
  return bboxOfPoints(pts);
}

export function boxesIntersect(a,b,gap=0) {
  return !(a.x2+gap <= b.x || b.x2+gap <= a.x || a.y2+gap <= b.y || b.y2+gap <= a.y);
}

export function distanceBoxToBox(a,b) {
  const dx = Math.max(a.x-b.x2, b.x-a.x2, 0);
  const dy = Math.max(a.y-b.y2, b.y-a.y2, 0);
  return Math.hypot(dx,dy);
}

export function roundedRectPath(x,y,w,h,r=24) {
  r = Math.min(r,w/2,h/2);
  return `M ${x+r} ${y} H ${x+w-r} Q ${x+w} ${y} ${x+w} ${y+r} V ${y+h-r} Q ${x+w} ${y+h} ${x+w-r} ${y+h} H ${x+r} Q ${x} ${y+h} ${x} ${y+h-r} V ${y+r} Q ${x} ${y} ${x+r} ${y} Z`;
}

// Low-complexity smooth enclosure. The member bounds constrain coverage, but do not
// dictate the silhouette. A fixed eight-segment envelope avoids tight-hull dents.
export function smoothEnvelopePath(box, {round=30, skew=0, bulge=12}={}) {
  const {x,y,w,h} = box;
  const r = Math.min(round, w*0.18, h*0.24);
  const s = clamp(skew, -0.15, 0.15) * w;
  const b = clamp(bulge, 0, Math.min(28,w*0.08));
  const x0=x, x1=x+w, y0=y, y1=y+h;
  const topL=x0+r+s*0.25, topR=x1-r+s*0.25;
  const botL=x0+r-s*0.25, botR=x1-r-s*0.25;
  return [
    `M ${topL} ${y0}`,
    `C ${topL+r*0.4} ${y0-b*0.18}, ${topR-r*0.4} ${y0-b*0.18}, ${topR} ${y0}`,
    `C ${x1+b*0.15} ${y0+r*0.4}, ${x1+b*0.15} ${y1-r*0.5}, ${x1} ${y1-r}`,
    `C ${x1} ${y1-r*0.25}, ${botR+r*0.35} ${y1+b*0.12}, ${botR} ${y1}`,
    `C ${botR-r*0.35} ${y1+b*0.10}, ${botL+r*0.35} ${y1+b*0.10}, ${botL} ${y1}`,
    `C ${x0-b*0.15} ${y1-r*0.35}, ${x0-b*0.15} ${y0+r*0.55}, ${x0} ${y0+r}`,
    `C ${x0} ${y0+r*0.25}, ${topL-r*0.35} ${y0}, ${topL} ${y0}`,
    'Z'
  ].join(' ');
}

export function cubicRoute(a,b,{bend=0.5}={}) {
  const dx=b.x-a.x, dy=b.y-a.y;
  if (Math.abs(dx) > Math.abs(dy)) {
    const c1={x:a.x+dx*bend,y:a.y}, c2={x:b.x-dx*bend,y:b.y};
    return `M ${a.x} ${a.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${b.x} ${b.y}`;
  }
  const c1={x:a.x,y:a.y+dy*bend}, c2={x:b.x,y:b.y-dy*bend};
  return `M ${a.x} ${a.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${b.x} ${b.y}`;
}

export function orthogonalRoute(a,b,{mid=null}={}) {
  const m = mid ?? (a.x+b.x)/2;
  return `M ${a.x} ${a.y} H ${m} V ${b.y} H ${b.x}`;
}

export function endpointOnBox(box,target) {
  const cx=box.cx, cy=box.cy;
  const dx=target.x-cx, dy=target.y-cy;
  if (dx===0 && dy===0) return {x:cx,y:cy};
  const sx=(box.w/2)/(Math.abs(dx)||1e-9), sy=(box.h/2)/(Math.abs(dy)||1e-9);
  const t=Math.min(sx,sy);
  return {x:cx+dx*t,y:cy+dy*t};
}

export function layoutTree(nodes, edges, frame, opts={}) {
  const byId=new Map(nodes.map(n=>[n.id,n]));
  const children=new Map(nodes.map(n=>[n.id,[]]));
  const parent=new Map();
  for(const e of edges){
    if(!children.has(e.from)||!children.has(e.to)) continue;
    children.get(e.from).push(e.to); parent.set(e.to,e.from);
  }
  let roots=nodes.filter(n=>!parent.has(n.id)).map(n=>n.id);
  if(!roots.length) roots=[nodes[0].id];
  const root=opts.root && byId.has(opts.root)?opts.root:roots[0];
  const order=[]; let leafCounter=0; const pos=new Map();
  function dfs(id,depth){
    const cs=children.get(id)??[];
    if(!cs.length){ pos.set(id,{unitX:leafCounter++,depth}); order.push(id); return pos.get(id).unitX; }
    const xs=cs.map(c=>dfs(c,depth+1));
    const ux=xs.reduce((a,b)=>a+b,0)/xs.length; pos.set(id,{unitX:ux,depth}); order.push(id); return ux;
  }
  dfs(root,0);
  // place disconnected leftovers in a small side lane rather than dropping them.
  for(const n of nodes) if(!pos.has(n.id)) pos.set(n.id,{unitX:leafCounter++,depth:0});
  const maxDepth=Math.max(...[...pos.values()].map(p=>p.depth),1);
  const leaves=Math.max(leafCounter,2);
  const marginX=opts.marginX??40, marginY=opts.marginY??28;
  const usableW=frame.w-2*marginX, usableH=frame.h-2*marginY;
  const out=new Map();
  for(const [id,p] of pos){
    out.set(id,{
      x:frame.x+marginX+(leaves===1?0.5:p.unitX/(leaves-1))*usableW,
      y:frame.y+marginY+(p.depth/maxDepth)*usableH,
      depth:p.depth
    });
  }
  return {positions:out,root,parent,children,maxDepth};
}

export function pathSamplesFromBox(box,n=16){
  const pts=[];
  for(let i=0;i<n;i++){
    const t=i/n;
    if(t<0.25) pts.push({x:box.x+box.w*(t/0.25),y:box.y});
    else if(t<0.5) pts.push({x:box.x2,y:box.y+box.h*((t-0.25)/0.25)});
    else if(t<0.75) pts.push({x:box.x2-box.w*((t-0.5)/0.25),y:box.y2});
    else pts.push({x:box.x,y:box.y2-box.h*((t-0.75)/0.25)});
  }
  return pts;
}
