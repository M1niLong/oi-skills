import {compile,validateSpec} from './compile_v2.mjs';

const hero={id:'hero',kind:'graph',zone:'hero',topology:'rooted-tree',root:'r',nodes:[{id:'r'},{id:'a'},{id:'b'}],edges:[{from:'r',to:'a'},{from:'r',to:'b'}]};
const axis={id:'axis',kind:'ordered_axis',zone:'right_top',heading:'secondary axis',axis:{id:'a',items:[{id:'l',position:0},{id:'r',position:1}],selections:[{id:'span',kind:'axis_interval',from:'l',to:'r',label:'I'}]}};
const base={version:'2.0',meta:{title:'composition test'},canvas:{width:1000,height:760},thesis_tex:'T',blocks:[hero,axis]};
let out=compile(validateSpec(structuredClone(base)));
if(out.diagnostics.featureBlock!==null)throw new Error('ordered_axis must not auto-promote by component kind');
if(!out.svg.includes('data-composition-zone="right_top"'))throw new Error('explicit right_top assignment was not preserved');

const chosen=structuredClone(base);chosen.canvas.height=980;chosen.blocks[1].zone='feature';chosen.blocks[1].layout={height:220};chosen.composition={feature_height:220};
out=compile(validateSpec(chosen));
if(out.diagnostics.featureBlock!=='axis')throw new Error('explicit scene-selected feature block was not honored');
if(!out.svg.includes('data-composition-zone="feature"'))throw new Error('feature zone not emitted');

const graphFeature=structuredClone(base);graphFeature.canvas.height=980;graphFeature.blocks[1]={id:'feature-graph',kind:'graph',zone:'feature',layout:{height:220},topology:'rooted-tree',root:'x',nodes:[{id:'x'},{id:'y'}],edges:[{from:'x',to:'y'}]};graphFeature.composition={feature_height:220};
out=compile(validateSpec(graphFeature));
if(out.diagnostics.featureBlock!=='feature-graph')throw new Error('feature zone must be carrier-agnostic');
if(out.svg.includes('data-ordered-axis-id="feature-graph"'))throw new Error('generic feature zone leaked ordered-axis assumptions');
console.log('ok composition intent — scene-selected placement, no component-kind promotion');
