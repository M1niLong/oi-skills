export const IDENTITY_ABI_VERSION='1.0';
export const VIEW_ABI_VERSION='1.0';

const asArray=x=>Array.isArray(x)?x:[];
const nonEmpty=(x,what)=>{if(typeof x!=='string'||!x.trim())throw new Error(`${what} requires a non-empty string`);return x.trim();};
const uniq=xs=>[...new Set(xs)];

export function normalizeIdentityModel(scene={}){
  const strict=scene.identity_policy?.strict!==false;
  const rawObjects=asArray(scene.semantic_objects??scene.semanticObjects);
  const rawViews=asArray(scene.views??scene.view_occurrences??scene.viewOccurrences);
  const objects=[]; const objectIds=new Set();
  for(const [i,o0] of rawObjects.entries()){
    const o=typeof o0==='string'?{id:o0}:o0??{};
    const id=nonEmpty(o.id??o.semantic_id??o.semanticId,`semantic object ${i}`);
    if(objectIds.has(id))throw new Error(`identity ABI: duplicate semantic object ${id}`);
    objectIds.add(id);
    objects.push({
      id,
      kind:String(o.kind??'object'),
      label:o.label??null,
      role:o.role??null,
      proofCritical:o.proof_critical!==false&&o.proofCritical!==false,
      meta:o.meta??{}
    });
  }
  const views=[]; const viewIds=new Set();
  for(const [i,v0] of rawViews.entries()){
    const v=v0??{};
    const id=nonEmpty(v.id??v.view_id??v.viewId,`view ${i}`);
    const semanticId=nonEmpty(v.semantic_id??v.semanticId,`view ${id} semantic_id`);
    if(viewIds.has(id))throw new Error(`identity ABI: duplicate view ${id}`);
    viewIds.add(id);
    if(!objectIds.has(semanticId)){
      if(strict)throw new Error(`identity ABI: view ${id} references unknown semantic object ${semanticId}`);
      objectIds.add(semanticId); objects.push({id:semanticId,kind:'implicit',label:null,role:null,proofCritical:true,meta:{implicit:true}});
    }
    views.push({
      id,semanticId,
      blockId:v.block_id??v.blockId??null,
      channel:String(v.channel??'generic'),
      representation:String(v.representation??v.depiction??'generic'),
      visible:v.visible!==false,
      salience:String(v.salience??'support'),
      proofCritical:v.proof_critical!==false&&v.proofCritical!==false,
      stateIds:uniq(asArray(v.states??v.state_ids??v.stateIds).map(String)),
      locator:v.locator??v.dom_locator??v.domLocator??null,
      meta:v.meta??{}
    });
  }
  const objectById=new Map(objects.map(o=>[o.id,o]));
  const viewById=new Map(views.map(v=>[v.id,v]));
  const viewsBySemanticId=new Map();
  for(const v of views){if(!viewsBySemanticId.has(v.semanticId))viewsBySemanticId.set(v.semanticId,[]);viewsBySemanticId.get(v.semanticId).push(v);}
  const correspondenceGroups=[...viewsBySemanticId.entries()].filter(([,vs])=>vs.length>1).map(([semanticId,vs])=>({semanticId,viewIds:vs.map(v=>v.id),channels:uniq(vs.map(v=>v.channel)),blockIds:uniq(vs.map(v=>v.blockId).filter(Boolean))}));
  return {abiVersion:IDENTITY_ABI_VERSION,viewAbiVersion:VIEW_ABI_VERSION,strict,objects,views,objectById,viewById,viewsBySemanticId,correspondenceGroups};
}

export function validateCorrespondence(model,{requireCrossPanelBridge=false,bridges=[]}={}){
  const issues=[];
  for(const g of model.correspondenceGroups){
    const crossPanel=g.blockIds.length>1;
    if(crossPanel&&requireCrossPanelBridge){
      const covered=bridges.some(b=>asArray(b.semantic_ids??b.semanticIds).includes(g.semanticId)||asArray(b.view_ids??b.viewIds).some(id=>g.viewIds.includes(id)));
      if(!covered)issues.push({code:'missing-cross-panel-bridge',semanticId:g.semanticId,viewIds:g.viewIds});
    }
  }
  return {pass:issues.length===0,issues,groups:model.correspondenceGroups};
}

export function semanticViews(model,semanticId){return model.viewsBySemanticId.get(semanticId)??[];}
export function sameSemanticObject(model,aViewId,bViewId){const a=model.viewById.get(aViewId),b=model.viewById.get(bViewId);return !!a&&!!b&&a.semanticId===b.semanticId;}
