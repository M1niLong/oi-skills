export const LAYOUT_ABI_VERSION = '1.0';

function finite(x,name){
  if(!Number.isFinite(x)) throw new Error(`layout ABI: ${name} must be finite`);
  return Number(x);
}

export function makeBounds(x1,y1,x2,y2){
  x1=finite(x1,'x1'); y1=finite(y1,'y1'); x2=finite(x2,'x2'); y2=finite(y2,'y2');
  if(x2<x1)[x1,x2]=[x2,x1];
  if(y2<y1)[y1,y2]=[y2,y1];
  return {x1,y1,x2,y2,x:x1,y:y1,w:x2-x1,h:y2-y1,cx:(x1+x2)/2,cy:(y1+y2)/2};
}

export function boundsFromCenter(cx,cy,width,height){
  cx=finite(cx,'cx'); cy=finite(cy,'cy'); width=Math.max(0,finite(width,'width')); height=Math.max(0,finite(height,'height'));
  return makeBounds(cx-width/2,cy-height/2,cx+width/2,cy+height/2);
}

export function unionBounds(items){
  const xs=[...items].filter(Boolean);
  if(!xs.length) return makeBounds(0,0,0,0);
  return makeBounds(
    Math.min(...xs.map(b=>b.x1)), Math.min(...xs.map(b=>b.y1)),
    Math.max(...xs.map(b=>b.x2)), Math.max(...xs.map(b=>b.y2))
  );
}

function defaultPorts(b){
  return {
    center:{x:b.cx,y:b.cy},
    left:{x:b.x1,y:b.cy}, right:{x:b.x2,y:b.cy},
    top:{x:b.cx,y:b.y1}, bottom:{x:b.cx,y:b.y2}
  };
}

export function makeNodeGeometry({id,cx,cy,width=0,height=0,ports=null,meta={}}){
  if(typeof id!=='string'||!id) throw new Error('layout ABI: node id required');
  const bounds=boundsFromCenter(cx,cy,width,height);
  return {
    kind:'node', id,
    cx:bounds.cx, cy:bounds.cy,
    x:bounds.x, y:bounds.y, x1:bounds.x1, y1:bounds.y1, x2:bounds.x2, y2:bounds.y2,
    width:bounds.w, height:bounds.h, bounds,
    ports:{...defaultPorts(bounds),...(ports??{})},
    meta:{...meta}
  };
}

function pathBounds(points,strokeWidth=0){
  const ps=(points??[]).filter(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y));
  if(!ps.length) return makeBounds(0,0,0,0);
  const pad=Math.max(0,Number(strokeWidth)||0)/2;
  return makeBounds(
    Math.min(...ps.map(p=>p.x))-pad, Math.min(...ps.map(p=>p.y))-pad,
    Math.max(...ps.map(p=>p.x))+pad, Math.max(...ps.map(p=>p.y))+pad
  );
}

export function makeEdgeGeometry({id,source,target,pathD,points=[],strokeWidth=2,sourcePort=null,targetPort=null,meta={}}){
  if(typeof id!=='string'||!id) throw new Error('layout ABI: edge id required');
  if(typeof source!=='string'||typeof target!=='string') throw new Error(`layout ABI: edge ${id} needs source/target`);
  if(typeof pathD!=='string'||!pathD.length) throw new Error(`layout ABI: edge ${id} needs pathD`);
  const bounds=pathBounds(points,strokeWidth);
  return {kind:'edge',id,source,target,pathD,points:[...points],strokeWidth,bounds,sourcePort,targetPort,meta:{...meta}};
}

export function makeLayoutResult({engine,topology,nodes,edges,extents=null,capabilities={},orientation='TB',metadata={}}){
  const result={
    abiVersion:LAYOUT_ABI_VERSION,
    nodes:nodes instanceof Map?nodes:new Map(nodes??[]),
    edges:edges instanceof Map?edges:new Map(edges??[]),
    extents:extents??unionBounds([...[...(nodes instanceof Map?nodes.values():[])].map(n=>n.bounds),...[...(edges instanceof Map?edges.values():[])].map(e=>e.bounds)]),
    capabilities:{...capabilities},
    metadata:{engine,topology,orientation,...metadata}
  };
  validateLayoutResult(result);
  return result;
}

export function validateLayoutResult(r){
  if(!r||r.abiVersion!==LAYOUT_ABI_VERSION) throw new Error(`layout ABI: expected ${LAYOUT_ABI_VERSION}`);
  if(!(r.nodes instanceof Map)||!(r.edges instanceof Map)) throw new Error('layout ABI: nodes/edges must be Maps');
  for(const [id,n] of r.nodes){
    if(id!==n.id) throw new Error(`layout ABI: node map key mismatch for ${id}`);
    for(const k of ['cx','cy','x1','y1','x2','y2','width','height']) if(!Number.isFinite(n[k])) throw new Error(`layout ABI: node ${id}.${k} invalid`);
    for(const p of ['center','left','right','top','bottom']) if(!n.ports?.[p]||!Number.isFinite(n.ports[p].x)||!Number.isFinite(n.ports[p].y)) throw new Error(`layout ABI: node ${id} missing port ${p}`);
  }
  for(const [id,e] of r.edges){
    if(id!==e.id) throw new Error(`layout ABI: edge map key mismatch for ${id}`);
    if(!r.nodes.has(e.source)||!r.nodes.has(e.target)) throw new Error(`layout ABI: edge ${id} references unknown node`);
    if(typeof e.pathD!=='string'||!e.pathD.length) throw new Error(`layout ABI: edge ${id} missing pathD`);
  }
  return r;
}
