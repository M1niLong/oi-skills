import {flextreeLayout} from './flextree_layout.mjs';
import {graphvizLayout} from './graphviz_layout.mjs';
import {makeNodeGeometry,makeEdgeGeometry,makeLayoutResult,unionBounds} from './layout_abi.mjs';

function edgeId(e,i){return e.id??`${e.from}->${e.to}#${i}`;}

function treeInfo(graph,rootHint=null){
  const nodes=graph.nodes??[],edges=graph.edges??[];
  if(!nodes.length||edges.length!==nodes.length-1)return null;
  const ids=new Set(nodes.map(n=>n.id)),indeg=new Map(nodes.map(n=>[n.id,0])),children=new Map(nodes.map(n=>[n.id,[]])),parent=new Map();
  for(const e of edges){
    if(!ids.has(e.from)||!ids.has(e.to))return null;
    indeg.set(e.to,(indeg.get(e.to)??0)+1); if(indeg.get(e.to)>1)return null;
    children.get(e.from).push(e.to); parent.set(e.to,e.from);
  }
  const roots=[...indeg].filter(([,d])=>d===0).map(([id])=>id);
  const root=rootHint??roots[0]; if(roots.length!==1||!root||!ids.has(root))return null;
  const seen=new Set(),depth=new Map();
  const dfs=(u,d)=>{if(seen.has(u))return false;seen.add(u);depth.set(u,d);for(const v of children.get(u)??[])if(!dfs(v,d+1))return false;return true;};
  if(!dfs(root,0)||seen.size!==nodes.length)return null;
  return {root,parent,children,depth};
}

function isDag(graph){
  const nodes=graph.nodes??[],edges=graph.edges??[],indeg=new Map(nodes.map(n=>[n.id,0])),out=new Map(nodes.map(n=>[n.id,[]]));
  for(const e of edges){if(!indeg.has(e.from)||!indeg.has(e.to))return false;indeg.set(e.to,indeg.get(e.to)+1);out.get(e.from).push(e.to);}
  const q=[...indeg].filter(([,d])=>d===0).map(([id])=>id);let seen=0;
  for(let i=0;i<q.length;i++){const u=q[i];seen++;for(const v of out.get(u)){indeg.set(v,indeg.get(v)-1);if(indeg.get(v)===0)q.push(v);}}
  return seen===nodes.length;
}

export function classifyGraphTopology(graph,{root=null}={}){
  const explicit=graph.topology;
  if(explicit==='rooted-tree'||explicit==='tree')return {topology:'rooted-tree',tree:treeInfo(graph,root??graph.root)};
  if(explicit==='dag')return {topology:'dag',tree:null};
  if(explicit==='general')return {topology:'general',tree:null};
  const tree=treeInfo(graph,root??graph.root); if(tree)return {topology:'rooted-tree',tree};
  return {topology:isDag(graph)?'dag':'general',tree:null};
}

function screenTreePositions(raw,graph,box,{orientation='TB',rootAnchor=null,breadthStretch=1.08,depthStretch=1.72,padding=10}={}){
  const ex=raw.extents,root=raw.root;
  const breadth=Math.max(1,ex.right-ex.left),depth=Math.max(1,ex.bottom-ex.top);
  let sb,sd,anchorX,anchorY;
  if(rootAnchor){
    if(orientation==='TB'){
      sb=Math.min(breadthStretch,(box.w-2*padding)/breadth); sd=Math.min(depthStretch,(box.h-2*padding)/depth);
      anchorX=rootAnchor.x; anchorY=rootAnchor.y;
    }else{
      sb=Math.min(breadthStretch,(box.h-2*padding)/breadth); sd=Math.min(depthStretch,(box.w-2*padding)/depth);
      anchorX=rootAnchor.x; anchorY=rootAnchor.y;
    }
  }else{
    if(orientation==='TB'){
      sb=Math.min(breadthStretch,(box.w-2*padding)/breadth); sd=Math.min(depthStretch,(box.h-2*padding)/depth);
      const usedW=breadth*sb,usedH=depth*sd;
      anchorX=box.x+(box.w-usedW)/2+(root.x-ex.left)*sb;
      anchorY=box.y+padding+(root.y-ex.top)*sd;
    }else{
      sb=Math.min(breadthStretch,(box.h-2*padding)/breadth); sd=Math.min(depthStretch,(box.w-2*padding)/depth);
      const usedW=depth*sd,usedH=breadth*sb;
      anchorX=box.x+padding+(root.y-ex.top)*sd;
      anchorY=box.y+(box.h-usedH)/2+(root.x-ex.left)*sb;
    }
  }
  const out=new Map(),by=new Map((graph.nodes??[]).map(n=>[n.id,n]));
  for(const n of raw.nodes){
    const src=by.get(n.data.id)??n.data;
    const cx=orientation==='TB'?anchorX+(n.x-root.x)*sb:anchorX+(n.y-root.y)*sd;
    const cy=orientation==='TB'?anchorY+(n.y-root.y)*sd:anchorY+(n.x-root.x)*sb;
    const visual=src.visualSize??src.renderSize??[src.width??24,src.height??24];
    out.set(src.id,makeNodeGeometry({id:src.id,cx,cy,width:Number(visual[0]??24),height:Number(visual[1]??24),meta:{...src,depth:n.depth}}));
  }
  return out;
}

function treePath(a,b,orientation='TB'){
  if(orientation==='TB'){
    const dy=b.cy-a.cy, c1={x:a.cx,y:a.cy+dy*.42},c2={x:b.cx,y:b.cy-dy*.42};
    return {d:`M ${a.cx} ${a.cy} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${b.cx} ${b.cy}`,points:[{x:a.cx,y:a.cy},c1,c2,{x:b.cx,y:b.cy}]};
  }
  const dx=b.cx-a.cx,c1={x:a.cx+dx*.42,y:a.cy},c2={x:b.cx-dx*.42,y:b.cy};
  return {d:`M ${a.cx} ${a.cy} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${b.cx} ${b.cy}`,points:[{x:a.cx,y:a.cy},c1,c2,{x:b.cx,y:b.cy}]};
}

function straightPath(a,b){return {d:`M ${a.cx} ${a.cy} L ${b.cx} ${b.cy}`,points:[{x:a.cx,y:a.cy},{x:b.cx,y:b.cy}]};}

function subtreeBounds(tree,nodes){
  const memo=new Map();
  const dfs=u=>{if(memo.has(u))return memo.get(u);const own=nodes.get(u)?.bounds;const child=(tree.children.get(u)??[]).map(dfs);const b=unionBounds([own,...child]);memo.set(u,b);return b;};
  dfs(tree.root);return memo;
}

function layoutRootedTree(graph,box,{root=null,orientation='TB',tree={},engine='d3-flextree'}={}){
  const ti=treeInfo(graph,root??graph.root); if(!ti)throw new Error('layoutGraph: rooted-tree topology is invalid');
  const raw=flextreeLayout(graph,{root:ti.root,nodeSize:tree.nodeSize??[16,46],spacing:Number(tree.spacing??13)});
  const nodes=screenTreePositions(raw,graph,box,{orientation,rootAnchor:tree.rootAnchor??null,breadthStretch:Number(tree.breadthStretch??1.08),depthStretch:Number(tree.depthStretch??1.72),padding:Number(tree.padding??10)});
  const edges=new Map();
  for(const [i,e] of (graph.edges??[]).entries()){
    const a=nodes.get(e.from),b=nodes.get(e.to);const p=treePath(a,b,orientation);const id=edgeId(e,i);
    edges.set(id,makeEdgeGeometry({id,source:e.from,target:e.to,pathD:p.d,points:p.points,strokeWidth:Number(e.strokeWidth??2),sourcePort:a.ports.center,targetPort:b.ports.center,meta:{...e}}));
  }
  const treeCap={root:ti.root,parent:ti.parent,children:ti.children,depth:ti.depth,subtreeExtents:subtreeBounds(ti,nodes)};
  return makeLayoutResult({engine,topology:'rooted-tree',orientation,nodes,edges,capabilities:{tree:treeCap,ports:true},metadata:{backendFamily:'tree'}});
}

function layoutLayeredGraph(graph,box,{orientation='LR',dag={},engine='graphviz-dot'}={}){
  const rankdir=dag.rankdir??orientation;
  const raw=graphvizLayout(graph,{rankdir,nodesep:Number(dag.nodesep??0.30),ranksep:Number(dag.ranksep??0.48)});
  const iw=Math.max(1,raw.width),ih=Math.max(1,raw.height),pad=Number(dag.padding??8);
  const scale=Math.min((box.w-2*pad)/iw,(box.h-2*pad)/ih),ox=box.x+(box.w-iw*scale)/2,oy=box.y+(box.h-ih*scale)/2;
  const srcBy=new Map((graph.nodes??[]).map(n=>[n.id,n])),nodes=new Map();
  for(const [id,p] of raw.nodes){const src=srcBy.get(id)??{id};const visual=src.visualSize??src.renderSize??[src.width??24,src.height??24];nodes.set(id,makeNodeGeometry({id,cx:ox+p.x*scale,cy:oy+p.y*scale,width:Number(visual[0]??24),height:Number(visual[1]??24),meta:{...src}}));}
  const edges=new Map();
  for(const [i,e] of (graph.edges??[]).entries()){
    const a=nodes.get(e.from),b=nodes.get(e.to);if(!a||!b)continue;const p=straightPath(a,b),id=edgeId(e,i);
    edges.set(id,makeEdgeGeometry({id,source:e.from,target:e.to,pathD:p.d,points:p.points,strokeWidth:Number(e.strokeWidth??2),sourcePort:a.ports.center,targetPort:b.ports.center,meta:{...e}}));
  }
  return makeLayoutResult({engine,topology:isDag(graph)?'dag':'general',orientation:rankdir,nodes,edges,capabilities:{ports:true},metadata:{backendFamily:'layered-graph'}});
}

export function layoutGraph(graph,box,options={}){
  const cls=classifyGraphTopology(graph,{root:options.root??graph.root});
  const requested=options.backend??graph.layout_engine??null;
  if(cls.topology==='rooted-tree'){
    if(requested&&requested!=='d3-flextree'&&requested!=='tree')throw new Error(`layoutGraph: rooted tree cannot use incompatible backend ${requested}`);
    return layoutRootedTree({...graph,topology:'rooted-tree'},box,{...options,root:options.root??graph.root??cls.tree?.root});
  }
  if(requested==='d3-flextree'||requested==='tree')throw new Error('layoutGraph: d3-flextree requires rooted-tree topology');
  return layoutLayeredGraph({...graph,topology:cls.topology},box,options);
}
