import {validateCorrespondence} from './semantic_identity.mjs';
import {validateInferenceVisibility} from './inference_abi.mjs';
import {diffStates} from './state_abi.mjs';
export const SEMANTIC_QA_VERSION='1.0';
const TEXT_ONLY_CHANNELS=new Set(['caption','text','prose','formula-only']);
export function runSemanticQA({identity,inference,state,sequences,bridges=[]},{strictCrossPanel=false}={}){const issues=[];const corr=validateCorrespondence(identity,{requireCrossPanelBridge:strictCrossPanel,bridges});issues.push(...corr.issues);const inf=validateInferenceVisibility(inference,identity);issues.push(...inf.issues);
  for(const edge of inference.inferences){if(edge.mode!=='visual')continue;for(const evId of edge.premises){const ev=inference.evidenceById.get(evId),views=(ev?.viewIds??[]).map(id=>identity.viewById.get(id)).filter(Boolean);if(views.length&&views.every(v=>TEXT_ONLY_CHANNELS.has(v.channel)))issues.push({code:'caption-ablation-fail',inference:edge.id,evidence:evId,reason:'premise-has-only-textual-views'});}}
  for(const t of state.transitions){const d=diffStates(state,identity,t);for(const sid of t.continuity){const present=[...new Set([...d.carry.map(v=>identity.viewById.get(v)?.semanticId),...d.morph.map(x=>x.semanticId)])];if(!present.includes(sid))issues.push({code:'continuity-id-not-carried',transition:t.id,semanticId:sid});}}
  for(const s of sequences.sequences){if(s.channel.scale==='ordinal'&&s.sampling==='representative'&&!s.omittedBetween.length)issues.push({code:'representative-sequence-has-no-omission-cues',sequence:s.id});}
  return{version:SEMANTIC_QA_VERSION,pass:issues.length===0,issues,correspondence:corr,inference:inf,captionAblationPass:!issues.some(x=>x.code==='caption-ablation-fail')};}
export function geometryQA(rects,{clearance=2}={}){const issues=[];for(let i=0;i<rects.length;i++)for(let j=i+1;j<rects.length;j++){const a=rects[i],b=rects[j];if(a.allowOverlap||b.allowOverlap)continue;const overlap=!(a.x+a.w+clearance<=b.x||b.x+b.w+clearance<=a.x||a.y+a.h+clearance<=b.y||b.y+b.h+clearance<=a.y);if(overlap)issues.push({code:'geometry-overlap',a:a.id,b:b.id});}return{pass:issues.length===0,issues};}
