export const INFERENCE_ABI_VERSION='1.0';
const arr=x=>Array.isArray(x)?x:[];
const req=(x,w)=>{if(typeof x!=='string'||!x.trim())throw new Error(`${w} requires a non-empty id`);return x.trim();};
const uniq=xs=>[...new Set(xs)];

export function normalizeInferenceModel(scene={},identityModel=null){
  const evidence=[]; const evidenceIds=new Set();
  for(const [i,e0] of arr(scene.evidence).entries()){
    const e=e0??{}; const id=req(e.id,`evidence ${i}`);
    if(evidenceIds.has(id))throw new Error(`inference ABI: duplicate evidence ${id}`); evidenceIds.add(id);
    const viewIds=uniq(arr(e.view_ids??e.viewIds??(e.view_id?[e.view_id]:[])).map(String));
    if(identityModel)for(const v of viewIds)if(!identityModel.viewById.has(v))throw new Error(`inference ABI: evidence ${id} references unknown view ${v}`);
    evidence.push({id,kind:String(e.kind??'fact'),viewIds,visible:e.visible!==false,epistemic:String(e.epistemic??'verified'),meta:e.meta??{}});
  }
  const bridges=[]; const bridgeIds=new Set();
  for(const [i,b0] of arr(scene.bridges??scene.visual_bridges).entries()){
    const b=b0??{}; const id=req(b.id,`bridge ${i}`);
    if(bridgeIds.has(id))throw new Error(`inference ABI: duplicate bridge ${id}`); bridgeIds.add(id);
    const from=uniq(arr(b.from??b.premises).map(String)),to=uniq(arr(b.to??(b.conclusion?[b.conclusion]:[])).map(String));
    bridges.push({id,kind:String(b.kind??'correspondence'),from,to,viewIds:uniq(arr(b.view_ids??b.viewIds).map(String)),semanticIds:uniq(arr(b.semantic_ids??b.semanticIds).map(String)),visible:b.visible!==false,meta:b.meta??{}});
  }
  const inferences=[]; const ids=new Set();
  for(const [i,x0] of arr(scene.inferences).entries()){
    const x=x0??{}; const id=req(x.id,`inference ${i}`); if(ids.has(id))throw new Error(`inference ABI: duplicate inference ${id}`);ids.add(id);
    const premises=uniq(arr(x.premises).map(String)); const conclusion=req(x.conclusion,`inference ${id} conclusion`);
    for(const p of premises)if(!evidenceIds.has(p))throw new Error(`inference ABI: ${id} unknown premise ${p}`);
    if(!evidenceIds.has(conclusion))throw new Error(`inference ABI: ${id} unknown conclusion ${conclusion}`);
    const visualBridge=x.visual_bridge??x.visualBridge??null;
    if(visualBridge&&!bridgeIds.has(visualBridge))throw new Error(`inference ABI: ${id} unknown visual bridge ${visualBridge}`);
    inferences.push({id,premises,conclusion,visualBridge,mode:String(x.mode??'visual'),salience:String(x.salience??'support'),captionRole:String(x.caption_role??x.captionRole??'name-only'),meta:x.meta??{}});
  }
  const evidenceById=new Map(evidence.map(e=>[e.id,e])); const bridgeById=new Map(bridges.map(b=>[b.id,b]));
  return {abiVersion:INFERENCE_ABI_VERSION,evidence,bridges,inferences,evidenceById,bridgeById};
}

export function validateInferenceVisibility(model,identityModel=null){
  const issues=[];
  for(const inf of model.inferences){
    if(inf.mode!=='visual')continue;
    for(const id of inf.premises){const e=model.evidenceById.get(id);if(!e?.visible||!e.viewIds.length)issues.push({code:'premise-not-visible',inference:inf.id,evidence:id});}
    const c=model.evidenceById.get(inf.conclusion);
    if(!c?.visible||!c.viewIds.length)issues.push({code:'conclusion-not-visible',inference:inf.id,evidence:inf.conclusion});
    if(!inf.visualBridge)issues.push({code:'missing-visual-bridge',inference:inf.id});
    else {const b=model.bridgeById.get(inf.visualBridge); if(!b?.visible)issues.push({code:'bridge-not-visible',inference:inf.id,bridge:inf.visualBridge});}
    if(identityModel){
      for(const evId of [...inf.premises,inf.conclusion])for(const v of model.evidenceById.get(evId)?.viewIds??[])if(!identityModel.viewById.get(v)?.visible)issues.push({code:'evidence-view-hidden',inference:inf.id,evidence:evId,view:v});
    }
  }
  return {pass:issues.length===0,issues};
}
