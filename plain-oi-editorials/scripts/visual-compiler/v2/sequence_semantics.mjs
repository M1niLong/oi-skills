export const SEQUENCE_SEMANTICS_VERSION='1.0';
const arr=x=>Array.isArray(x)?x:[];
const uniq=xs=>[...new Set(xs)];
export function normalizeSequences(scene={},identityModel=null){
  const seqs=[]; const ids=new Set();
  for(const [i,s0] of arr(scene.sequences).entries()){
    const s=s0??{},id=String(s.id??`sequence:${i}`);if(ids.has(id))throw new Error(`sequence semantics: duplicate ${id}`);ids.add(id);
    const members=uniq(arr(s.members).map(String));if(members.length<2)throw new Error(`sequence semantics: ${id} needs >=2 members`);
    if(identityModel)for(const m of members)if(!identityModel.objectById.has(m))throw new Error(`sequence semantics: ${id} unknown semantic member ${m}`);
    const sampling=String(s.sampling??'full');if(!['full','representative'].includes(sampling))throw new Error(`sequence semantics: ${id} bad sampling ${sampling}`);
    const omittedBetween=arr(s.omitted_between??s.omittedBetween).map(pair=>arr(pair).map(String));
    for(const pair of omittedBetween){if(pair.length!==2||!members.includes(pair[0])||!members.includes(pair[1]))throw new Error(`sequence semantics: ${id} invalid omitted_between`);if(members.indexOf(pair[0])>=members.indexOf(pair[1]))throw new Error(`sequence semantics: ${id} omitted_between must follow member order`);}
    if(sampling==='full'&&omittedBetween.length)throw new Error(`sequence semantics: ${id} full sampling cannot omit members`);
    const channel=s.channel??{};const scale=String(channel.scale??'ordinal');if(!['ordinal','metric'].includes(scale))throw new Error(`sequence semantics: ${id} bad scale ${scale}`);
    if(scale==='ordinal'&&(channel.ticks||channel.metric_values||channel.metricValues))throw new Error(`sequence semantics: ${id} ordinal channel must not imply metric distances`);
    seqs.push({id,members,sampling,omittedBetween,order:String(s.order??'sequence'),channel:{name:String(channel.name??'value'),scale,unit:channel.unit??null},blockId:s.block_id??s.blockId??null,groupId:s.group_id??s.groupId??null,meta:s.meta??{}});
  }
  return {version:SEQUENCE_SEMANTICS_VERSION,sequences:seqs,byId:new Map(seqs.map(s=>[s.id,s]))};
}
export function sequenceSegments(sequence){const omitted=new Set(sequence.omittedBetween.map(([a,b])=>`${a}\u0000${b}`));const out=[];for(let i=1;i<sequence.members.length;i++){const a=sequence.members[i-1],b=sequence.members[i];out.push({from:a,to:b,kind:omitted.has(`${a}\u0000${b}`)?'omitted':'continuous'});}return out;}
