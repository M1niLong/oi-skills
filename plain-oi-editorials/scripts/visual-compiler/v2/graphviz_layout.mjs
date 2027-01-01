import {spawnSync} from 'node:child_process';

function q(s){return JSON.stringify(String(s));}

export function graphvizLayout(graph,{engine='dot',rankdir='LR',nodesep=0.30,ranksep=0.48}={}){
  const nodes=graph.nodes??[];
  const edges=graph.edges??[];
  if(!nodes.length) return {nodes:new Map(),width:1,height:1,engine:'none'};
  const nodeLines=nodes.map(n=>`${q(n.id)} [shape=circle,fixedsize=true,width=${n.dotWidth??0.24},height=${n.dotHeight??0.24},label=""];`).join('\n');
  const edgeLines=edges.map(e=>`${q(e.from)} -> ${q(e.to)};`).join('\n');
  const dot=`digraph G {
    graph [margin=0,pad=0,nodesep=${nodesep},ranksep=${ranksep},bgcolor="transparent",outputorder="edgesfirst"];
    rankdir=${rankdir};
    node [shape=circle,fixedsize=true,width=.24,height=.24,label=""];
    edge [arrowsize=.45];
    ${nodeLines}
    ${edgeLines}
  }`;
  const r=spawnSync(engine,['-Tjson'],{input:dot,encoding:'utf8',maxBuffer:8*1024*1024,timeout:5000});
  if(r.error || r.status!==0) throw new Error(`Graphviz ${engine} failed: ${r.error?.message??r.stderr??r.stdout}`);
  const j=JSON.parse(r.stdout);
  const [x0,y0,x1,y1]=(j.bb??'0,0,1,1').split(',').map(Number);
  const out=new Map();
  for(const o of j.objects??[]){
    const [x,y]=String(o.pos??'0,0').split(',').map(Number);
    out.set(o.name,{x:x-x0,y:(y1-y),w:Number(o.width??.24)*72,h:Number(o.height??.24)*72});
  }
  return {nodes:out,width:Math.max(1,x1-x0),height:Math.max(1,y1-y0),engine};
}

export function fitGraphviz(layout,box,{pad=8,preserveAspect=true}={}){
  const iw=Math.max(1,layout.width), ih=Math.max(1,layout.height);
  const sx=(box.w-2*pad)/iw, sy=(box.h-2*pad)/ih;
  const scale=preserveAspect?Math.min(sx,sy):null;
  const ax=preserveAspect?scale:sx, ay=preserveAspect?scale:sy;
  const ox=box.x+(box.w-iw*ax)/2;
  const oy=box.y+(box.h-ih*ay)/2;
  const out=new Map();
  for(const [id,p] of layout.nodes) out.set(id,{x:ox+p.x*ax,y:oy+p.y*ay,r:preserveAspect?Math.max(5,Math.min(9,8*scale)):7.2});
  return out;
}
