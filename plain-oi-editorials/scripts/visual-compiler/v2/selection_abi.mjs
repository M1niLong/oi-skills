import {unionBounds,makeBounds} from './layout_abi.mjs';

export const SELECTION_ABI_VERSION='1.1';
export const SELECTION_KINDS=Object.freeze(['members','path','subtree','subgraph','interval','grid_region']);

function assertLayout(layout){
  if(!layout||layout.abiVersion!=='1.0'||!(layout.nodes instanceof Map)||!(layout.edges instanceof Map)) throw new Error('selection ABI: Layout ABI 1.0 result required');
}
function uniq(xs){return [...new Set(xs)];}
function edgeBetween(layout,a,b){
  for(const [id,e] of layout.edges) if((e.source===a&&e.target===b)||(e.source===b&&e.target===a)) return id;
  return null;
}
function descendants(layout,root){
  const tree=layout.capabilities?.tree;
  if(!tree) throw new Error('selection ABI: subtree requires layout.capabilities.tree');
  if(!layout.nodes.has(root)) throw new Error(`selection ABI: unknown subtree root ${root}`);
  const out=[],stack=[root],seen=new Set();
  while(stack.length){const u=stack.pop();if(seen.has(u))continue;seen.add(u);out.push(u);for(const v of tree.children.get(u)??[])stack.push(v);}
  return out;
}
function internalEdges(layout,nodeSet){
  const out=[];for(const [id,e] of layout.edges)if(nodeSet.has(e.source)&&nodeSet.has(e.target))out.push(id);return out;
}
function attachmentForSubtree(layout,root,nodeSet){
  const tree=layout.capabilities?.tree,parent=tree?.parent?.get(root);if(!parent||nodeSet.has(parent))return null;
  const rootNode=layout.nodes.get(root),parentNode=layout.nodes.get(parent);if(!rootNode||!parentNode)return null;
  let edgeId=null;for(const [id,e] of layout.edges)if((e.source===parent&&e.target===root)||(e.source===root&&e.target===parent)){edgeId=id;break;}
  const vx=parentNode.cx-rootNode.cx,vy=parentNode.cy-rootNode.cy,len=Math.hypot(vx,vy)||1;
  return {root,parent,edgeId,point:{x:rootNode.cx,y:rootNode.cy},outward:{x:vx/len,y:vy/len}};
}
function ensureKnownNodes(layout,id,nodeIds){for(const n of nodeIds)if(!layout.nodes.has(n))throw new Error(`selection ABI: ${id} unknown node ${n}`);}
function ensureKnownEdges(layout,id,edgeIds){for(const e of edgeIds)if(!layout.edges.has(e))throw new Error(`selection ABI: ${id} unknown edge ${e}`);}
function parseIndex(value,ordered,{name,id}){
  if(Number.isInteger(value)){
    if(value<0||value>=ordered.length)throw new Error(`selection ABI: ${id} ${name} index out of range`);
    return value;
  }
  if(typeof value==='string'){
    const i=ordered.indexOf(value);if(i<0)throw new Error(`selection ABI: ${id} ${name} id ${value} is not in the declared order`);return i;
  }
  throw new Error(`selection ABI: ${id} ${name} must be an index or semantic id`);
}
function resolvePath(layout,spec,id){
  const ordered=[...(spec.nodes??[])];if(ordered.length<2)throw new Error(`selection ABI: ${id} path needs >=2 nodes`);
  if(new Set(ordered).size!==ordered.length)throw new Error(`selection ABI: ${id} path nodes must be unique; use closed=true for a cycle`);
  const edgeIds=[];for(let i=0;i<ordered.length-1;i++){const e=edgeBetween(layout,ordered[i],ordered[i+1]);if(!e)throw new Error(`selection ABI: ${id} path has no edge ${ordered[i]} -> ${ordered[i+1]}`);edgeIds.push(e);}
  const closed=!!spec.closed;if(closed){const e=edgeBetween(layout,ordered.at(-1),ordered[0]);if(!e)throw new Error(`selection ABI: ${id} closed path has no edge ${ordered.at(-1)} -> ${ordered[0]}`);edgeIds.push(e);}
  return {nodeIds:ordered,edgeIds,capabilities:{path:{orderedNodes:[...ordered],closed}}};
}
function resolveSubgraph(layout,spec,id){
  const nodeIds=uniq(spec.nodes??[]),explicit=uniq(spec.edges??[]),edgeMode=spec.edgeMode??(explicit.length?'explicit':'induced');
  if(!['explicit','induced','none'].includes(edgeMode))throw new Error(`selection ABI: ${id} invalid subgraph edgeMode ${edgeMode}`);
  const edgeIds=edgeMode==='none'?[]:edgeMode==='explicit'?explicit:internalEdges(layout,new Set(nodeIds));
  return {nodeIds,edgeIds,capabilities:{subgraph:{edgeMode}}};
}
function resolveInterval(layout,spec,id){
  const ordered=[...(spec.order??spec.items??[])];if(!ordered.length)throw new Error(`selection ABI: ${id} interval requires order/items`);
  if(new Set(ordered).size!==ordered.length)throw new Error(`selection ABI: ${id} interval order must contain unique ids`);
  ensureKnownNodes(layout,id,ordered);
  const a=parseIndex(spec.from??spec.start??0,ordered,{name:'from',id}),b=parseIndex(spec.to??spec.end??ordered.length-1,ordered,{name:'to',id});
  const lo=Math.min(a,b),hi=Math.max(a,b),nodeIds=ordered.slice(lo,hi+1),edgeMode=spec.edgeMode??'induced';let edgeIds=[];
  if(edgeMode==='induced')edgeIds=internalEdges(layout,new Set(nodeIds));
  else if(edgeMode==='path'){for(let i=0;i<nodeIds.length-1;i++){const e=edgeBetween(layout,nodeIds[i],nodeIds[i+1]);if(!e)throw new Error(`selection ABI: ${id} interval path has no edge ${nodeIds[i]} -> ${nodeIds[i+1]}`);edgeIds.push(e);}}
  else if(edgeMode!=='none')throw new Error(`selection ABI: ${id} invalid interval edgeMode ${edgeMode}`);
  return {nodeIds,edgeIds,capabilities:{interval:{order:[...ordered],startIndex:lo,endIndex:hi,direction:a<=b?1:-1,edgeMode}}};
}
function resolveGridRegion(layout,spec,id){
  const grid=spec.grid;if(!Array.isArray(grid)||!grid.length||!grid.every(r=>Array.isArray(r)))throw new Error(`selection ABI: ${id} grid_region requires grid: semantic-id[][]`);
  const rows=grid.length,cols=Math.max(...grid.map(r=>r.length));
  const rr=spec.rowRange??[0,rows-1],cr=spec.colRange??[0,cols-1];
  if(!Array.isArray(rr)||rr.length!==2||!Array.isArray(cr)||cr.length!==2)throw new Error(`selection ABI: ${id} grid_region rowRange/colRange must be [lo,hi]`);
  const r0=Math.max(0,Math.min(rows-1,Number(rr[0]))),r1=Math.max(0,Math.min(rows-1,Number(rr[1]))),c0=Math.max(0,Number(cr[0])),c1=Math.max(0,Number(cr[1]));
  const ra=Math.min(r0,r1),rb=Math.max(r0,r1),ca=Math.min(c0,c1),cb=Math.max(c0,c1),nodeIds=[],cells=[];
  for(let r=ra;r<=rb;r++)for(let c=ca;c<=cb;c++){const semanticId=grid[r]?.[c];if(semanticId==null)continue;nodeIds.push(semanticId);cells.push({row:r,col:c,id:semanticId});}
  const unique=uniq(nodeIds);ensureKnownNodes(layout,id,unique);const edgeMode=spec.edgeMode??'induced';let edgeIds=[];
  if(edgeMode==='induced')edgeIds=internalEdges(layout,new Set(unique));
  else if(edgeMode!=='none')throw new Error(`selection ABI: ${id} invalid grid_region edgeMode ${edgeMode}`);
  return {nodeIds:unique,edgeIds,capabilities:{gridRegion:{rows,cols,rowRange:[ra,rb],colRange:[ca,cb],cells,edgeMode}}};
}

export function resolveSelection(layout,spec){
  assertLayout(layout);if(!spec||typeof spec!=='object')throw new Error('selection ABI: selection spec required');
  const id=spec.id??'selection',kind=spec.kind??'members';if(!SELECTION_KINDS.includes(kind))throw new Error(`selection ABI: unsupported kind ${kind}`);
  let nodeIds=[],edgeIds=[],attachment=null,capabilities={};
  if(kind==='subtree'){
    if(typeof spec.root!=='string')throw new Error(`selection ABI: ${id} subtree.root required`);
    nodeIds=descendants(layout,spec.root);const set=new Set(nodeIds);edgeIds=internalEdges(layout,set);attachment=attachmentForSubtree(layout,spec.root,set);capabilities={treeScope:{root:spec.root}};
  }else if(kind==='path')({nodeIds,edgeIds,capabilities}=resolvePath(layout,spec,id));
  else if(kind==='subgraph')({nodeIds,edgeIds,capabilities}=resolveSubgraph(layout,spec,id));
  else if(kind==='interval')({nodeIds,edgeIds,capabilities}=resolveInterval(layout,spec,id));
  else if(kind==='grid_region')({nodeIds,edgeIds,capabilities}=resolveGridRegion(layout,spec,id));
  else {nodeIds=uniq(spec.nodes??[]);edgeIds=uniq(spec.edges??[]);capabilities={members:{explicit:true}};}
  ensureKnownNodes(layout,id,nodeIds);ensureKnownEdges(layout,id,edgeIds);
  return {abiVersion:SELECTION_ABI_VERSION,id,kind,nodeIds,edgeIds,attachment,capabilities,meta:{...(spec.meta??{})}};
}

function expandBounds(b,p=0){return makeBounds(b.x1-p,b.y1-p,b.x2+p,b.y2+p);}
function corners(b){return[{x:b.x1,y:b.y1},{x:b.x2,y:b.y1},{x:b.x2,y:b.y2},{x:b.x1,y:b.y2}];}
function cubic(p0,p1,p2,p3,t){
  const s=1-t,s2=s*s,t2=t*t;
  return {x:s2*s*p0.x+3*s2*t*p1.x+3*s*t2*p2.x+t2*t*p3.x,y:s2*s*p0.y+3*s2*t*p1.y+3*s*t2*p2.y+t2*t*p3.y};
}
function segmentSamples(a,b,maxStep=7){
  const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/maxStep)),out=[];
  for(let i=0;i<=n;i++){const t=i/n;out.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});}return out;
}
function sampleEdgeCenterline(edge){
  const ps=(edge.points??[]).filter(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y));
  if(ps.length===4&&/\bC\b/.test(edge.pathD??'')){
    const approx=Math.hypot(ps[1].x-ps[0].x,ps[1].y-ps[0].y)+Math.hypot(ps[2].x-ps[1].x,ps[2].y-ps[1].y)+Math.hypot(ps[3].x-ps[2].x,ps[3].y-ps[2].y);
    const n=Math.max(18,Math.min(64,Math.ceil(approx/6))),out=[];
    for(let i=0;i<=n;i++)out.push(cubic(ps[0],ps[1],ps[2],ps[3],i/n));
    return out;
  }
  if(ps.length>=2){const out=[];for(let i=0;i<ps.length-1;i++){const seg=segmentSamples(ps[i],ps[i+1]);if(i)seg.shift();out.push(...seg);}return out;}
  return [];
}
function diskPoints(p,r,count=8){const out=[];for(let i=0;i<count;i++){const a=2*Math.PI*i/count;out.push({x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r});}return out;}
function boundsOfPoints(ps){if(!ps.length)return makeBounds(0,0,0,0);return makeBounds(Math.min(...ps.map(p=>p.x)),Math.min(...ps.map(p=>p.y)),Math.max(...ps.map(p=>p.x)),Math.max(...ps.map(p=>p.y)));}

export function collectSelectionGeometry(selection,layout,{nodePadding=1.5,edgePadding=2.5}={}){
  assertLayout(layout);if(selection?.abiVersion!==SELECTION_ABI_VERSION)throw new Error(`selection geometry: expected Selection ABI ${SELECTION_ABI_VERSION}`);
  const nodeFootprints=[],edgeFootprints=[],points=[];
  for(const id of selection.nodeIds){const n=layout.nodes.get(id),b=expandBounds(n.bounds,nodePadding),bp=corners(b);nodeFootprints.push({id,kind:'node',bounds:b,boundaryPoints:bp});points.push(...bp);}
  for(const id of selection.edgeIds){
    const e=layout.edges.get(id),centerline=sampleEdgeCenterline(e),radius=Math.max(0.5,Number(edgePadding)+Number(e.strokeWidth??0)/2);
    const bp=[];for(const p of centerline)bp.push(...diskPoints(p,radius,8));const b=bp.length?boundsOfPoints(bp):expandBounds(e.bounds,radius);
    edgeFootprints.push({id,kind:'edge',bounds:b,centerline,radius,boundaryPoints:bp,pathD:e.pathD});points.push(...bp);
  }
  const allBounds=[...nodeFootprints,...edgeFootprints].map(x=>x.bounds),bounds=unionBounds(allBounds);const attachment=selection.attachment?{...selection.attachment}:null;
  if(attachment){const root=layout.nodes.get(attachment.root),parent=layout.nodes.get(attachment.parent);attachment.rootBounds=root?.bounds??null;attachment.parentBounds=parent?.bounds??null;}
  return {abiVersion:SELECTION_ABI_VERSION,selectionId:selection.id,kind:selection.kind,nodeFootprints,edgeFootprints,bounds,boundaryPoints:points,attachment,capabilities:{...(selection.capabilities??{})}};
}
