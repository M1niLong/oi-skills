export const SEMANTIC_ZOOM_VERSION='1.0';
const rank={primary:100,proof:90,support:50,context:20,decorative:0};
export function planSemanticZoom(identityModel,{budget=Infinity,requiredViewIds=[],requiredSemanticIds=[]}={}){
  const requiredV=new Set(requiredViewIds),requiredS=new Set(requiredSemanticIds);
  const scored=identityModel.views.filter(v=>v.visible).map(v=>({v,score:(v.proofCritical?200:0)+(rank[v.salience]??30)+(requiredV.has(v.id)?1000:0)+(requiredS.has(v.semanticId)?1000:0)})).sort((a,b)=>b.score-a.score||a.v.id.localeCompare(b.v.id));
  const selected=[],omitted=[];for(const x of scored){if(selected.length<budget||requiredV.has(x.v.id)||requiredS.has(x.v.semanticId)||x.v.proofCritical)selected.push(x.v.id);else omitted.push(x.v.id);}return{version:SEMANTIC_ZOOM_VERSION,selected,omitted,budget};
}
