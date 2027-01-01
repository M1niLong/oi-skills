import {normalizeIdentityModel} from './semantic_identity.mjs';
import {normalizeInferenceModel} from './inference_abi.mjs';
import {normalizeSequences} from './sequence_semantics.mjs';
import {normalizeGraphConstraints,materializeGraphConstraints} from './graph_constraints.mjs';
import {normalizeStateModel} from './state_abi.mjs';
import {compileAnimationIR} from './animation_ir.mjs';
import {materializeAxisLanes,solveCompositionConstraints} from './constraint_layout.mjs';
import {planSemanticZoom} from './semantic_zoom.mjs';
import {runSemanticQA} from './semantic_qa.mjs';
export const SEMANTIC_SCENE_ABI_VERSION='1.0';
export function normalizeSemanticScene(raw){const identity=normalizeIdentityModel(raw),inference=normalizeInferenceModel(raw,identity),sequences=normalizeSequences(raw,identity),graphs=normalizeGraphConstraints(raw),state=normalizeStateModel(raw,identity),animation=compileAnimationIR(state,identity),zoom=planSemanticZoom(identity,raw.semantic_zoom??raw.semanticZoom??{}),qa=runSemanticQA({identity,inference,state,sequences,bridges:inference.bridges},{strictCrossPanel:raw.identity_policy?.require_cross_panel_bridge===true});return{version:SEMANTIC_SCENE_ABI_VERSION,identity,inference,sequences,graphs,state,animation,zoom,qa};}
function cloneScene(raw){return typeof structuredClone==='function'?structuredClone(raw):JSON.parse(JSON.stringify(raw));}
export function materializeSemanticScene(raw){
  const semantic=normalizeSemanticScene(raw);
  const gp=raw.geometry_policy??raw.geometryPolicy??{};
  // Semantic enrichment is geometry-preserving by default. Identity / inference /
  // animation metadata may annotate or validate an existing visual, but it must
  // not silently re-layout a production scene that was already visually stable.
  // Layout mutation is an explicit scene opt-in.
  const allowMutation=gp.mode==='semantic-layout'||gp.allow_semantic_layout_mutation===true||gp.allowSemanticLayoutMutation===true;
  let renderScene=cloneScene(raw),compositionDiagnostics={mode:'preserve-source',applied:false};
  if(allowMutation){
    renderScene=materializeGraphConstraints(renderScene,semantic.graphs);
    renderScene=materializeAxisLanes(renderScene);
    const comp=solveCompositionConstraints(renderScene);
    renderScene.composition=comp.composition;
    compositionDiagnostics={...comp.diagnostics,mode:'semantic-layout',applied:true};
  }
  renderScene.__semantic_compiler={abi:SEMANTIC_SCENE_ABI_VERSION,geometry_mode:allowMutation?'semantic-layout':'preserve-source',selected_views:semantic.zoom.selected,omitted_views:semantic.zoom.omitted};
  for(const key of ['semantic_objects','semanticObjects','views','view_occurrences','viewOccurrences','evidence','bridges','visual_bridges','inferences','sequences','states','transitions','state_machine','stateMachine','semantic_zoom','semanticZoom','identity_policy','composition_constraints','compositionConstraints','geometry_policy','geometryPolicy'])delete renderScene[key];
  return{renderScene,semantic,compositionDiagnostics};
}
