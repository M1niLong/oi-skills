import {normalizeRichText} from './rich_text.mjs';
/** Ordered Structure ABI 1.1
 *
 * Semantic contract for visuals where the reader needs the full ordered
 * context, but the complexity measure counts only a distinguished subselection
 * and may charge those counted events to a separate semantic target.
 *
 * The split is deliberate:
 *   context structure != counted selection != semantic target.
 * Evidence may justify the count without redefining either the context or the
 * target.  Roles and target labels are arbitrary; this module has no knowledge
 * of problem-specific names such as p/x/y.
 */
export const ORDERED_STRUCTURE_ABI_VERSION='1.1';

const uniq=xs=>[...new Set(xs)];
function assertId(id,what){if(typeof id!=='string'||!id.trim())throw new Error(`ordered structure: ${what} id required`);return id;}

function normalizeItems(raw){
  if(!Array.isArray(raw)||raw.length<2)throw new Error('ordered structure: at least two items required');
  const ids=new Set();
  return raw.map((it,i)=>{
    const x=typeof it==='string'?{id:`item:${i}`,label:it}:it??{};
    const id=assertId(x.id??`item:${i}`,'item');if(ids.has(id))throw new Error(`ordered structure: duplicate item ${id}`);ids.add(id);
    const kind=x.kind==='ellipsis'?'ellipsis':'point';
    return{id,label:normalizeRichText(x.label??(kind==='ellipsis'?'⋯':id),{defaultMathMode:'label'}),role:x.role==null?null:String(x.role),kind,meta:x.meta??{}};
  });
}
function resolveMemberIds(items,selection,{allowEllipsis=false}={}){
  const live=new Set(items.map(x=>x.id));let ids=[];
  if(Array.isArray(selection?.ids))ids=selection.ids;
  else if(selection?.role!=null)ids=items.filter(x=>x.role===String(selection.role)&&(allowEllipsis||x.kind!=='ellipsis')).map(x=>x.id);
  else if(selection?.kind==='role'&&selection.role!=null)ids=items.filter(x=>x.role===String(selection.role)&&(allowEllipsis||x.kind!=='ellipsis')).map(x=>x.id);
  else if(selection?.kind==='all'||selection?.kind==='whole-structure'||selection==null)ids=items.filter(x=>allowEllipsis||x.kind!=='ellipsis').map(x=>x.id);
  else throw new Error('ordered structure: selection needs ids, role, kind=role, or kind=all');
  ids=uniq(ids);for(const id of ids)if(!live.has(id))throw new Error(`ordered structure: selection references unknown item ${id}`);
  return ids;
}
function normalizeEvidence(items,raw=[]){
  if(!Array.isArray(raw))throw new Error('ordered structure: evidence must be an array');
  const seen=new Set();
  return raw.map((e,i)=>{
    const id=assertId(e?.id??`evidence:${i}`,'evidence');if(seen.has(id))throw new Error(`ordered structure: duplicate evidence ${id}`);seen.add(id);
    const members=resolveMemberIds(items,e.selection);if(members.length<1)throw new Error(`ordered structure: evidence ${id} needs at least one member`);
    return{id,relation:String(e.relation??'ordered'),label:normalizeRichText(e.label??'',{defaultMathMode:'label'}),tex:e.tex==null?null:normalizeRichText({kind:'math',tex:String(e.tex),mode:'label'}),members,style:e.style??{},meta:e.meta??{}};
  });
}
function normalizeTarget(items,raw){
  if(raw==null)return null;
  const x=typeof raw==='string'?{id:raw,label:raw}:raw;
  const id=assertId(x.id??'target','target'),anchorItem=x.anchor_item??x.anchorItem??null;
  if(anchorItem!=null&&!items.some(it=>it.id===anchorItem))throw new Error(`ordered structure: target anchor references unknown item ${anchorItem}`);
  return{id,label:normalizeRichText(x.label??id,{defaultMathMode:'chip'}),anchorItem:anchorItem==null?null:String(anchorItem),relation:normalizeRichText(x.relation??'targets',{defaultMathMode:'label'}),kind:String(x.kind??'semantic-target'),meta:x.meta??{}};
}
function normalizeAggregate(items,evidence,raw={}){
  const source=raw.source??{kind:'whole-structure'};let sourceKind,sourceIds;
  if(source==='whole-structure'||source?.kind==='whole-structure'){sourceKind='whole-structure';sourceIds=items.filter(x=>x.kind!=='ellipsis').map(x=>x.id);}
  else if(source?.kind==='members'){sourceKind='members';sourceIds=resolveMemberIds(items,{ids:source.ids??[]});}
  else if(source?.kind==='role'){sourceKind='role';sourceIds=resolveMemberIds(items,{role:source.role});}
  else throw new Error('ordered structure: aggregate source must be whole-structure, members, or role');
  if(!sourceIds.length)throw new Error('ordered structure: aggregate source cannot be empty');
  const evIds=uniq(raw.evidence??[]),known=new Set(evidence.map(x=>x.id));for(const id of evIds)if(!known.has(id))throw new Error(`ordered structure: aggregate references unknown evidence ${id}`);
  const target=normalizeTarget(items,raw.target??null);
  return{id:String(raw.id??'aggregate'),sourceKind,sourceIds,label:normalizeRichText(raw.label??'counted members',{defaultMathMode:'label'}),resultTex:normalizeRichText({kind:'math',tex:String(raw.result_tex??raw.resultTex??'O(k)'),mode:'label'}),evidence:evIds,target,meta:raw.meta??{}};
}

export function normalizeOrderedStructure(block){
  const src=block?.structure??block??{},items=normalizeItems(src.items??block?.items),evidence=normalizeEvidence(items,src.evidence??block?.evidence??[]),aggregate=normalizeAggregate(items,evidence,src.aggregate??block?.aggregate??{});
  const contextIds=items.filter(x=>x.kind!=='ellipsis').map(x=>x.id),counted=new Set(aggregate.sourceIds);
  return{abiVersion:ORDERED_STRUCTURE_ABI_VERSION,id:String(block?.id??src.id??'ordered-structure'),items,evidence,aggregate,diagnostics:{
    wholeStructureAggregate:aggregate.sourceKind==='whole-structure',
    contextItemCount:contextIds.length,countedItemCount:aggregate.sourceIds.length,
    countedSubsetOfContext:aggregate.sourceIds.every(id=>contextIds.includes(id)),
    targetAnchorInContext:aggregate.target?.anchorItem==null||contextIds.includes(aggregate.target.anchorItem),
    targetDistinctFromCounted:aggregate.target?.anchorItem==null||!counted.has(aggregate.target.anchorItem),
    roleCount:new Set(items.map(x=>x.role).filter(Boolean)).size
  }};
}

/** Renderer-facing one-dimensional geometry.  `bounds` is the ordered context
 * band, not the whole card.  Aggregate geometry is derived only from the
 * counted source membership; the target is anchored independently.
 */
export function layoutOrderedStructure(model,bounds){
  if(model?.abiVersion!==ORDERED_STRUCTURE_ABI_VERSION)throw new Error(`ordered structure: normalized ABI ${ORDERED_STRUCTURE_ABI_VERSION} required`);
  const n=model.items.length,x1=Number(bounds.x),x2=x1+Number(bounds.w),y=Number(bounds.y)+Number(bounds.h)/2,step=n>1?(x2-x1)/(n-1):0;
  const items=model.items.map((it,i)=>({...it,x:x1+i*step,y,index:i})),byId=new Map(items.map(x=>[x.id,x]));
  const evidence=model.evidence.map(e=>({...e,points:e.members.map(id=>byId.get(id)).filter(Boolean)}));
  const sourcePoints=model.aggregate.sourceIds.map(id=>byId.get(id)).filter(Boolean);if(sourcePoints.length<1)throw new Error('ordered structure: aggregate source has no rendered members');
  const aggregate={...model.aggregate,x1:Math.min(...sourcePoints.map(p=>p.x)),x2:Math.max(...sourcePoints.map(p=>p.x)),y,target:model.aggregate.target?{...model.aggregate.target,anchorPoint:model.aggregate.target.anchorItem?byId.get(model.aggregate.target.anchorItem)??null:null}:null};
  const first=items.find(x=>x.kind!=='ellipsis')??items[0],last=[...items].reverse().find(x=>x.kind!=='ellipsis')??items.at(-1);
  return{abiVersion:ORDERED_STRUCTURE_ABI_VERSION,items,evidence,aggregate,context:{x1:first.x,x2:last.x,y},bounds:{...bounds},diagnostics:{
    aggregateCoversWholeStructure:model.aggregate.sourceKind==='whole-structure'&&model.aggregate.sourceIds.length===model.diagnostics.contextItemCount,
    aggregateCountsSubset:model.aggregate.sourceIds.length<model.diagnostics.contextItemCount,
    evidenceDoesNotRedefineAggregate:evidence.every(e=>e.members.every(id=>model.items.some(x=>x.id===id))),
    targetAnchored:!!aggregate.target?.anchorPoint,
    contextIncludesTarget:aggregate.target?.anchorItem==null||!!aggregate.target?.anchorPoint
  }};
}
