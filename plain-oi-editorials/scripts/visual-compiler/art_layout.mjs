function hash01(s){let h=2166136261>>>0;for(const ch of String(s)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0;}return(h%100000)/100000;}
function orientTree(s,root){const adj=new Map(s.nodes.map(n=>[n.id,[]]));for(const e of s.edges){adj.get(e.from)?.push(e.to);adj.get(e.to)?.push(e.from);}const parent=new Map([[root,null]]),children=new Map(s.nodes.map(n=>[n.id,[]])),q=[root];for(let i=0;i<q.length;i++){const u=q[i];for(const v of adj.get(u)??[])if(!parent.has(v)){parent.set(v,u);children.get(u).push(v);q.push(v);}}return{parent,children};}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function regionPoint(r,frame){return{x:frame.x+frame.w*(r.x1+r.x2)/2,y:frame.y+frame.h*(r.y1+r.y2)/2};}
function nodeTarget(target,sid){if(typeof target!=='string')return null;if(target.includes('::')){const [s,n]=target.split('::');return s===sid?n:null;}return target;}
export function layoutArtDirectedTree(s,layout,frame,art){
  const spine=(art?.spines??[]).find(x=>x.structure===s.id);if(!spine)return null;
  const root=layout.root??s.root??spine.nodes[0],{parent,children}=orientTree(s,root),positions=new Map();
  const nodes=spine.nodes.filter(x=>s.nodes.some(n=>n.id===x));if(nodes.length<2)return null;
  const theta=spine.angle_deg*Math.PI/180,rig=spine.rigidity,bend=spine.bend,anchor=regionPoint(spine.anchor_region,frame);
  const length=Math.min(frame.h*0.72/Math.max(0.25,Math.abs(Math.sin(theta))),frame.w*0.48/Math.max(0.2,Math.abs(Math.cos(theta))||0.2));
  const start={x:anchor.x-Math.cos(theta)*length*0.38,y:anchor.y-Math.sin(theta)*length*0.38};
  const end={x:start.x+Math.cos(theta)*length,y:start.y+Math.sin(theta)*length};
  const nx=-Math.sin(theta),ny=Math.cos(theta);const amp=(1-rig)*bend*Math.min(frame.w,frame.h)*0.085;
  for(let i=0;i<nodes.length;i++){const t=i/(nodes.length-1),wave=Math.sin(Math.PI*t)*Math.sin((t*1.8+0.15)*Math.PI)*amp;positions.set(nodes[i],{x:start.x+(end.x-start.x)*t+nx*wave,y:start.y+(end.y-start.y)*t+ny*wave});}
  // soft anchors move their target without making the whole drawing rigid.
  for(const a of art?.anchors??[]){const id=nodeTarget(a.target,s.id);if(!id||!positions.has(id))continue;const p=positions.get(id),want=regionPoint(a.region,frame),w=a.strength;positions.set(id,{x:p.x*(1-w)+want.x*w,y:p.y*(1-w)+want.y*w});}
  const familyByRoot=new Map();
  for(const fam of art?.subtree_families??[])for(let i=0;i<fam.refs.length;i++){const ref=fam.__refs?.[i];if(ref?.root)familyByRoot.set(ref.root,{fam,index:i,refId:fam.refs[i]});}
  const spineIndex=new Map(nodes.map((x,i)=>[x,i]));
  function placeBranch(u,p,baseDir,depth,ctx){
    const cs=(children.get(u)??[]).filter(v=>!spineIndex.has(v));if(!cs.length)return;
    const fan=Math.min(1.25,0.50+ctx.spread*0.75),L=Math.max(34,Math.min(frame.w,frame.h)*(0.105/(1+depth*0.28))*(0.75+ctx.spread*0.5));
    for(let j=0;j<cs.length;j++){const v=cs[j],phase=(j-(cs.length-1)/2)*fan+(hash01(`${ctx.refId}:${v}`)-0.5)*ctx.repetition*0.95;const ang=baseDir+phase;const q={x:clamp(p.x+Math.cos(ang)*L,frame.x+18,frame.x+frame.w-18),y:clamp(p.y+Math.sin(ang)*L,frame.y+18,frame.y+frame.h-18)};positions.set(v,q);placeBranch(v,q,ang,depth+1,ctx);}
  }
  // place non-spine children of each spine node with deliberate, deterministic variation.
  for(let i=0;i<nodes.length;i++){const u=nodes[i],p=positions.get(u);for(const v of children.get(u)??[]){if(spineIndex.has(v))continue;const tagged=familyByRoot.get(v);const fam=tagged?.fam??{side:'right',spread:0.55,root_alignment_penalty:0.5,repetition_penalty:0.5};const side=fam.side==='left'?-1:1;const base=theta-side*Math.PI/2;const variation=(hash01(tagged?.refId??v)-0.5)*0.85*fam.repetition_penalty;const alignShift=(hash01(`align:${tagged?.refId??v}`)-0.5)*frame.h*0.10*fam.root_alignment_penalty;const L=Math.min(frame.w,frame.h)*(0.115+0.08*fam.spread);const q={x:clamp(p.x+Math.cos(base+variation)*L,frame.x+18,frame.x+frame.w-18),y:clamp(p.y+Math.sin(base+variation)*L+alignShift,frame.y+18,frame.y+frame.h-18)};positions.set(v,q);placeBranch(v,q,base+variation,1,{spread:fam.spread,repetition:fam.repetition_penalty,refId:tagged?.refId??v});}}
  // Any remaining nodes get a conservative radial placement near their parent, never a second global tree layout.
  for(const n of s.nodes){if(positions.has(n.id))continue;const par=parent.get(n.id),pp=positions.get(par);if(!pp)continue;const a=theta+(hash01(n.id)-0.5)*2.4,L=52;positions.set(n.id,{x:clamp(pp.x+Math.cos(a)*L,frame.x+18,frame.x+frame.w-18),y:clamp(pp.y+Math.sin(a)*L,frame.y+18,frame.y+frame.h-18)});}
  return{positions,meta:{adapter:'art_directed_tree',spine:nodes,root}};
}
export function schematicContinuationMarks(ir,s,positions,art,{stroke='#657085',z=27}={}){
  const out=[],refs=new Map((ir.model.refs??[]).map(r=>[r.id,r])),incomplete=s.completeness?.elements!=='closed';if(!incomplete)return out;
  for(const fam of art?.subtree_families??[]){if(!fam.preserve_tree_character||fam.schematic_continuation==='never')continue;for(const refId of fam.refs){const ref=refs.get(refId);if(!ref||ref.of!==s.id||!ref.root)continue;const root=ref.root,rp=positions.get(root);if(!rp)continue;const branchCount=(s.edges??[]).filter(e=>e.from===root||e.to===root).length-1;if(branchCount>=fam.min_branch_points)continue;const side=fam.side==='left'?-1:1,need=Math.max(1,Math.min(3,fam.min_branch_points-branchCount+1));for(let j=0;j<need;j++){const phase=(j-(need-1)/2)*0.58+(hash01(`${refId}:${j}`)-0.5)*0.22,dx=side*(52+18*j),dy=Math.sin(phase)*48+(j%2?18:-14),x2=rp.x+dx,y2=rp.y+dy;out.push({id:`presentation:${refId}:continuation:${j}`,instanceId:`presentation:${refId}:continuation:${j}`,semanticId:refId,kind:'path',role:'schematic-continuation',d:`M ${rp.x} ${rp.y} Q ${rp.x+dx*0.48} ${rp.y+dy*0.20} ${x2} ${y2}`,stroke,strokeWidth:1.6,dash:'4 5',fill:'none',opacity:0.55,z,layer:'structure',presentationOnly:true,provenance:{kind:'schematic-omission',reason:'preserve-tree-character'}});out.push({id:`presentation:${refId}:ellipsis:${j}`,instanceId:`presentation:${refId}:ellipsis:${j}`,semanticId:refId,kind:'text',role:'schematic-omission',text:'…',x:x2+side*8,y:y2+4,anchor:side>0?'start':'end',fill:stroke,z:z+1,layer:'annotation',presentationOnly:true,provenance:{kind:'schematic-omission'}});}}
  }
  return out;
}
