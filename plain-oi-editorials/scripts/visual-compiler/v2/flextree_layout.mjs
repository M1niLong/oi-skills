// Tree layout adapted from Klortho/d3-flextree 2.1.2 (WTFPL), itself a
// JavaScript implementation of A.J. van der Ploeg's non-layered tidy-tree
// algorithm. We keep the algorithm local so the skill works without npm.
// Original project: https://github.com/Klortho/d3-flextree

class FlexNode {
  constructor(data,parent=null){
    this.data=data; this.parent=parent; this.children=null;
    this.depth=parent?parent.depth+1:0; this.height=0; this.length=1;
    this.x=0; this.y=0;
    this.relX=0; this.prelim=0; this.shift=0; this.change=0;
    this.lExt=this; this.lExtRelX=0; this.lThr=null;
    this.rExt=this; this.rExtRelX=0; this.rThr=null;
  }
  get size(){return this.data.size??[14,58];}
  get xSize(){return this.size[0];}
  get ySize(){return this.size[1];}
  get top(){return this.y;}
  get bottom(){return this.y+this.ySize;}
  get left(){return this.x-this.xSize/2;}
  get right(){return this.x+this.xSize/2;}
  get numChildren(){return this.children?.length??0;}
  get hasChildren(){return this.numChildren>0;}
  get noChildren(){return !this.hasChildren;}
  get firstChild(){return this.hasChildren?this.children[0]:null;}
  get lastChild(){return this.hasChildren?this.children[this.children.length-1]:null;}
  ancestors(){const a=[];for(let n=this;n;n=n.parent)a.push(n);return a;}
  path(other){
    const aa=this.ancestors(),bb=other.ancestors(); let i=aa.length-1,j=bb.length-1,lca=null;
    while(i>=0&&j>=0&&aa[i]===bb[j]){lca=aa[i];i--;j--;}
    const p=[];for(let n=this;n&&n!==lca;n=n.parent)p.push(n);if(lca)p.push(lca);
    const q=[];for(let n=other;n&&n!==lca;n=n.parent)q.push(n);return p.concat(q.reverse());
  }
  each(fn){const st=[this];while(st.length){const n=st.pop();fn(n);for(let i=(n.children?.length??0)-1;i>=0;i--)st.push(n.children[i]);}return this;}
  descendants(){const out=[];this.each(n=>out.push(n));return out;}
  get extents(){
    let e={top:this.top,bottom:this.bottom,left:this.left,right:this.right};
    for(const k of this.children??[]){const q=k.extents;e={top:Math.min(e.top,q.top),bottom:Math.max(e.bottom,q.bottom),left:Math.min(e.left,q.left),right:Math.max(e.right,q.right)};}
    return e;
  }
  spacing(other){
    const base=Number(this.data.spacing??10);
    const cousin=this.parent===other.parent?0:Math.min(16,Math.max(4,this.path(other).length*2));
    return base+cousin;
  }
}

function wrap(data,parent=null){
  const n=new FlexNode(data,parent); const kids=data.children??[];
  n.children=kids.length?kids.map(k=>wrap(k,n)):null;
  if(n.children){
    n.height=Math.max(...n.children.map(k=>k.height+1));
    n.length=1+n.children.reduce((s,k)=>s+k.length,0);
  }
  return n;
}

const layoutChildren=(w,y=0)=>{
  w.y=y;
  (w.children??[]).reduce((acc,kid)=>{
    const [i,lastLows]=acc;
    layoutChildren(kid,w.y+w.ySize);
    const lowY=(i===0?kid.lExt:kid.rExt).bottom;
    if(i!==0)separate(w,i,lastLows);
    return [i+1,updateLows(lowY,i,lastLows)];
  },[0,null]);
  shiftChange(w); positionRoot(w); return w;
};

const resolveX=(w,prevSum,parentX)=>{
  if(prevSum===undefined){prevSum=-w.relX-w.prelim;parentX=0;}
  const sum=prevSum+w.relX; w.relX=sum+w.prelim-parentX; w.prelim=0; w.x=parentX+w.relX;
  for(const k of w.children??[])resolveX(k,sum,w.x); return w;
};
const shiftChange=w=>{(w.children??[]).reduce((acc,child)=>{const [ss,cs]=acc,ns=ss+child.shift,nc=cs+ns+child.change;child.relX+=nc;return[ns,nc];},[0,0]);};
const separate=(w,i,lows)=>{
  const lSib=w.children[i-1],cur=w.children[i];let r=lSib,rSum=lSib.relX,l=cur,lSum=cur.relX,first=true;
  while(r&&l){
    if(r.bottom>lows.lowY)lows=lows.next;
    const dist=(rSum+r.prelim)-(lSum+l.prelim)+r.xSize/2+l.xSize/2+r.spacing(l);
    if(dist>0||(dist<0&&first)){lSum+=dist;moveSubtree(cur,dist);distributeExtra(w,i,lows.index,dist);}first=false;
    const rb=r.bottom,lb=l.bottom;
    if(rb<=lb){r=nextRContour(r);if(r)rSum+=r.relX;}
    if(rb>=lb){l=nextLContour(l);if(l)lSum+=l.relX;}
  }
  if(!r&&l)setLThr(w,i,l,lSum);else if(r&&!l)setRThr(w,i,r,rSum);
};
const moveSubtree=(s,d)=>{s.relX+=d;s.lExtRelX+=d;s.rExtRelX+=d;};
const distributeExtra=(w,curI,leftI,dist)=>{const cur=w.children[curI],n=curI-leftI;if(n>1){const delta=dist/n;w.children[leftI+1].shift+=delta;cur.shift-=delta;cur.change-=dist-delta;}};
const nextLContour=w=>w.hasChildren?w.firstChild:w.lThr;
const nextRContour=w=>w.hasChildren?w.lastChild:w.rThr;
const setLThr=(w,i,lContour,lSum)=>{const first=w.firstChild,lExt=first.lExt,cur=w.children[i];lExt.lThr=lContour;const diff=lSum-lContour.relX-first.lExtRelX;lExt.relX+=diff;lExt.prelim-=diff;first.lExt=cur.lExt;first.lExtRelX=cur.lExtRelX;};
const setRThr=(w,i,rContour,rSum)=>{const cur=w.children[i],rExt=cur.rExt,lSib=w.children[i-1];rExt.rThr=rContour;const diff=rSum-rContour.relX-cur.rExtRelX;rExt.relX+=diff;rExt.prelim-=diff;cur.rExt=lSib.rExt;cur.rExtRelX=lSib.rExtRelX;};
const positionRoot=w=>{if(w.hasChildren){const a=w.firstChild,b=w.lastChild,pre=(a.prelim+a.relX-a.xSize/2+b.relX+b.prelim+b.xSize/2)/2;Object.assign(w,{prelim:pre,lExt:a.lExt,lExtRelX:a.lExtRelX,rExt:b.rExt,rExtRelX:b.rExtRelX});}};
const updateLows=(lowY,index,last)=>{while(last!==null&&lowY>=last.lowY)last=last.next;return{lowY,index,next:last};};

function toNested(nodes,edges,{root=null,nodeSize=[14,58]}={}){
  const by=new Map(nodes.map((n,i)=>[n.id,{...n,size:n.size??nodeSize,_order:i,children:[]}]))
  const indeg=new Map(nodes.map(n=>[n.id,0]));
  for(const e of edges){if(!by.has(e.from)||!by.has(e.to))throw new Error(`flextree: unknown edge ${e.from}->${e.to}`);by.get(e.from).children.push(by.get(e.to));indeg.set(e.to,(indeg.get(e.to)??0)+1);}
  for(const [id,d] of indeg)if(d>1)throw new Error(`flextree: ${id} has multiple parents`);
  const rid=root??nodes.find(n=>(indeg.get(n.id)??0)===0)?.id;if(!rid||!by.has(rid))throw new Error('flextree: root not found');
  const seen=new Set();(function dfs(n){if(seen.has(n.id))throw new Error('flextree: cycle');seen.add(n.id);for(const k of n.children)dfs(k);})(by.get(rid));
  if(seen.size!==nodes.length)throw new Error('flextree: disconnected tree');
  return by.get(rid);
}

export function flextreeLayout(tree,{root=null,nodeSize=[14,58],spacing=10}={}){
  const data=toNested(tree.nodes,tree.edges,{root,nodeSize});
  (function set(n){n.spacing=spacing;for(const c of n.children??[])set(c);})(data);
  const r=wrap(data);layoutChildren(r);resolveX(r);
  const nodes=r.descendants();const ext=r.extents;
  return {root:r,nodes,extents:ext,width:ext.bottom-ext.top,height:ext.right-ext.left};
}

export function fitFlextree(result,box,{padding=8,stretchX=1,stretchY=1}={}){
  // Flextree's y is depth; x is breadth. Render left-to-right: X <- y, Y <- x.
  const ex=result.extents;
  const rawW=ex.bottom-ex.top,rawH=ex.right-ex.left;
  const sx=Math.min(stretchX,(box.w-2*padding)/Math.max(rawW,1));
  const sy=Math.min(stretchY,(box.h-2*padding)/Math.max(rawH,1));
  const s=Math.min(sx,sy);
  const usedW=rawW*s,usedH=rawH*s;
  const ox=box.x+padding+(box.w-2*padding-usedW)/2-ex.top*s;
  const oy=box.y+padding+(box.h-2*padding-usedH)/2-ex.left*s;
  const out=new Map();
  for(const n of result.nodes){out.set(n.data.id,{x:ox+n.y*s,y:oy+n.x*s,r:Math.max(4.8,Math.min(7.5,6.2*s)),depth:n.depth,data:n.data});}
  return {positions:out,scale:s,used:{x:box.x+(box.w-usedW)/2,y:box.y+(box.h-usedH)/2,w:usedW,h:usedH}};
}

export function anchorFlextree(result,{rootX,rootY,maxWidth,maxHeight,padding=6,horizontalStretch=1,verticalStretch=1.35}={}){
  const root=result.root, ex=result.extents;
  const depthSpan=Math.max(1, ex.bottom-root.y);
  const upper=Math.max(1, root.x-ex.left), lower=Math.max(1, ex.right-root.x);
  const breadthSpan=Math.max(1, upper+lower);
  const sx=Math.min(horizontalStretch, (maxWidth-padding*2)/depthSpan);
  const sy=Math.min(verticalStretch, (maxHeight-padding*2)/breadthSpan);
  const out=new Map();
  for(const n of result.nodes){
    out.set(n.data.id,{
      x:rootX+(n.y-root.y)*sx,
      y:rootY+(n.x-root.x)*sy,
      r:Math.max(5,Math.min(7.8,6.4*Math.min(1.15,(sx+sy)/2))),
      depth:n.depth,
      data:n.data
    });
  }
  return {positions:out,scaleX:sx,scaleY:sy,used:{x:rootX,y:rootY-upper*sy,w:depthSpan*sx,h:breadthSpan*sy}};
}
