export const CORRESPONDENCE_ROUTER_VERSION='1.0';
const intersects=(a,b)=>!(a.x2<=b.x1||a.x1>=b.x2||a.y2<=b.y1||a.y1>=b.y2);
const segBox=(a,b,pad=2)=>({x1:Math.min(a.x,b.x)-pad,y1:Math.min(a.y,b.y)-pad,x2:Math.max(a.x,b.x)+pad,y2:Math.max(a.y,b.y)+pad});
const len=pts=>pts.slice(1).reduce((s,p,i)=>s+Math.hypot(p.x-pts[i].x,p.y-pts[i].y),0);
function score(points,obstacles){let s=len(points);for(let i=1;i<points.length;i++){const box=segBox(points[i-1],points[i]);for(const o of obstacles)if(intersects(box,o))s+=10000;}return s;}
export function routeCorrespondence({from,to,obstacles=[],margin=12}){
  if(!from||!to)throw new Error('correspondence router: from/to required');
  const a={x:from.x??(from.x1+from.x2)/2,y:from.y??(from.y1+from.y2)/2},b={x:to.x??(to.x1+to.x2)/2,y:to.y??(to.y1+to.y2)/2};
  const midX=(a.x+b.x)/2,midY=(a.y+b.y)/2;
  const candidates=[[a,{x:midX,y:a.y},{x:midX,y:b.y},b],[a,{x:a.x,y:midY},{x:b.x,y:midY},b],[a,{x:a.x+Math.sign(b.x-a.x)*margin,y:a.y},{x:a.x+Math.sign(b.x-a.x)*margin,y:b.y},b]];
  candidates.sort((p,q)=>score(p,obstacles)-score(q,obstacles));const points=candidates[0];return{version:CORRESPONDENCE_ROUTER_VERSION,points,pathD:points.map((p,i)=>`${i?'L':'M'} ${p.x} ${p.y}`).join(' '),score:score(points,obstacles)};
}
export function routeBridgeSet(bridges,viewBounds,obstacles=[]){return (bridges??[]).map(b=>{const a=viewBounds.get?.(b.fromView??b.from_view)??viewBounds[b.fromView??b.from_view],c=viewBounds.get?.(b.toView??b.to_view)??viewBounds[b.toView??b.to_view];return{id:b.id,...routeCorrespondence({from:a,to:c,obstacles}),fromView:b.fromView??b.from_view,toView:b.toView??b.to_view};});}
