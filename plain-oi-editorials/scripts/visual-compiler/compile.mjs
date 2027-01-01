import {compileGrammar} from './grammars.mjs';
import {compileSemanticIR} from './semantic_compile.mjs';
import {normalizeVisualPlan} from './normalized_plan.mjs';
export function compileVisualIR(ir,canvas){if(ir.version==='0.2')return compileSemanticIR(normalizeVisualPlan(ir,canvas),canvas);return compileGrammar(ir,canvas);}
