export const CONSTRAINT_LAYOUT_ABI_VERSION='1.0';
const arr=x=>Array.isArray(x)?x:[];
const num=(x,d=0)=>Number.isFinite(Number(x))?Number(x):d;

export function solveLocalLanes(items,{minGap=8,previous=null,continuityWeight=.35}={}){
  const normalized=arr(items).map((x,i)=>({id:String(x.id??`item:${i}`),side:x.side==='below'?'below':'above',height:Math.max(1,num(x.height,20)),priority:num(x.priority,0),preferredLane:Math.max(1,Math.floor(num(x.preferred_lane??x.preferredLane,1))),minGap:Math.max(0,num(x.min_gap??x.minGap,minGap))}));
  const prev=previous instanceof Map?previous:new Map(arr(previous).map(x=>[x.id,x]));
  const staged=[];
  for(const side of ['above','below']){
    const xs=normalized.filter(x=>x.side===side).sort((a,b)=>b.priority-a.priority||a.preferredLane-b.preferredLane||a.id.localeCompare(b.id));
    const lanes=[];
    for(const x of xs){let best=Math.max(0,x.preferredLane-1);const old=prev.get(x.id);if(old?.laneIndex!=null)best=Math.max(0,Math.round(best*(1-continuityWeight)+(old.laneIndex-1)*continuityWeight));while(lanes[best]!=null)best++;lanes[best]=x;staged.push({...x,laneIndex:best+1,lane:`${side}-${best+1}`});}
  }
  const result=[];const extents={above:0,below:0};
  for(const side of ['above','below']){let cursor=0;const xs=staged.filter(x=>x.side===side).sort((a,b)=>a.laneIndex-b.laneIndex);for(const x of xs){cursor+=x.height/2;const mag=cursor;cursor+=x.height/2+x.minGap;result.push({...x,offsetPx:side==='above'?-mag:mag});}extents[side]=Math.max(0,cursor-minGap);}
  return {abiVersion:CONSTRAINT_LAYOUT_ABI_VERSION,items:result,byId:new Map(result.map(x=>[x.id,x])),extents};
}

export function materializeAxisLanes(scene){
  const copy=structuredClone(scene);
  for(const b of arr(copy.blocks)){
    const cfg=b.local_layout?.axis_lanes??b.localLayout?.axisLanes;if(!cfg)continue;
    const solved=solveLocalLanes(cfg.items??[],cfg),laneStep=num(b.axis?.style?.lane_step,28);
    const apply=(list,key='id',allowOffset=false)=>{for(const x of list??[]){const hit=solved.byId.get(x.layout_id??x.layoutId??x[key]);if(hit){x.lane=hit.lane;if(allowOffset){const compatBase=(hit.side==='above'?-1:1)*hit.laneIndex*laneStep;x.offset=num(x.offset,0)+(hit.offsetPx-compatBase);}}}};
    apply(b.axis?.monotone_groups??b.axis?.monotoneGroups,'id',true);apply(b.axis?.relations);apply(b.axis?.aggregates);for(const s of b.axis?.selections??[]){const hit=solved.byId.get(s.layout_id??s.layoutId??s.id);if(hit){s.depiction=s.depiction??{};s.depiction.lane=hit.lane;}}
    b.__solved_local_layout={items:solved.items.map(({id,lane,laneIndex,side,offsetPx,height})=>({id,lane,laneIndex,side,offsetPx,height})),extents:solved.extents};
  }
  return copy;
}

export function continuityAwareLayout(current,previous,{weight=.72,locks=[]}={}){
  if(!previous)return current;const lock=new Set(locks);const prev=previous instanceof Map?previous:new Map(Object.entries(previous));const out=current instanceof Map?new Map():{};
  const entries=current instanceof Map?[...current.entries()]:Object.entries(current);
  for(const [id,p] of entries){const q=prev.get?prev.get(id):prev[id];if(!q||lock.has(id)){out instanceof Map?out.set(id,p):out[id]=p;continue;}const next={...p};for(const k of ['x','y'])if(Number.isFinite(p[k])&&Number.isFinite(q[k]))next[k]=q[k]*weight+p[k]*(1-weight);out instanceof Map?out.set(id,next):out[id]=next;}
  return out;
}

export function solveCompositionConstraints(scene){
  const c=scene.composition_constraints??scene.compositionConstraints;if(!c)return {composition:scene.composition??{},diagnostics:{active:false}};
  const comp={...(scene.composition??{})};
  if(c.feature?.min_height!=null)comp.feature_height=Math.max(num(comp.feature_height,0),num(c.feature.min_height));
  if(c.columns?.left_min_ratio!=null)comp.left_ratio=Math.max(num(comp.left_ratio,.5),num(c.columns.left_min_ratio));
  if(c.columns?.left_max_ratio!=null)comp.left_ratio=Math.min(num(comp.left_ratio,.5),num(c.columns.left_max_ratio));
  return {composition:comp,diagnostics:{active:true,constraints:c,resolved:{feature_height:comp.feature_height,left_ratio:comp.left_ratio}}};
}
