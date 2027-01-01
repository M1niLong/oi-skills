export const GRAPH_CONSTRAINT_ABI_VERSION='1.0';
const arr=x=>Array.isArray(x)?x:[];
export function normalizeGraphConstraints(scene={}){
  const out=[];
  for(const b of arr(scene.blocks)){
    const g=b.graph_constraints??b.graphConstraints;if(!g)continue;
    const side=String(g.preferred_side??g.preferredSide??'auto');if(!['auto','left','right','balanced'].includes(side))throw new Error(`graph constraints: ${b.id} bad preferred_side ${side}`);
    const direction=String(g.branch_direction??g.branchDirection??'natural');if(!['natural','left','right','radial','balanced'].includes(direction))throw new Error(`graph constraints: ${b.id} bad branch_direction ${direction}`);
    const footprint=String(g.subtree_footprint??g.subtreeFootprint??'continuous');if(!['continuous','free'].includes(footprint))throw new Error(`graph constraints: ${b.id} bad subtree_footprint ${footprint}`);
    out.push({blockId:b.id,preferredSide:side,branchDirection:direction,preserveOrder:g.preserve_order!==false&&g.preserveOrder!==false,siblingOrder:arr(g.sibling_order??g.siblingOrder).map(String),align:arr(g.align).map(x=>({...x})),subtreeFootprint:footprint,meta:g.meta??{}});
  }
  return {abiVersion:GRAPH_CONSTRAINT_ABI_VERSION,constraints:out,byBlock:new Map(out.map(x=>[x.blockId,x]))};
}
export function graphLayoutHints(model,blockId){const g=model.byBlock.get(blockId);if(!g)return{};return{preferredSide:g.preferredSide,branchDirection:g.branchDirection,preserveOrder:g.preserveOrder,siblingOrder:g.siblingOrder,subtreeFootprint:g.subtreeFootprint};}
export function materializeGraphConstraints(scene,model){const copy=structuredClone(scene);for(const b of copy.blocks??[]){const g=model.byBlock.get(b.id);if(!g)continue;b.__graph_constraint_hints=graphLayoutHints(model,b.id);if(g.preserveOrder&&g.siblingOrder.length&&Array.isArray(b.receivers)){const rank=new Map(g.siblingOrder.map((x,i)=>[x,i]));b.receivers=[...b.receivers].sort((a,c)=>(rank.get(a.id)??1e9)-(rank.get(c.id)??1e9));}if(b.kind==='spine_receivers'&&g.preferredSide!=='auto'){b.nested_scope=b.nested_scope??{};b.nested_scope.preferred_side=g.preferredSide;b.nested_scope.branch_direction=g.branchDirection;}}
return copy;}
