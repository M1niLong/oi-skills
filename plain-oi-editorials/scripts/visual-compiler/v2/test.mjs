import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {compile,validateSpec} from './compile_v2.mjs';
import {layoutGraph,classifyGraphTopology} from './graph_layout.mjs';
import {LAYOUT_ABI_VERSION,validateLayoutResult,makeBounds} from './layout_abi.mjs';
import {SELECTION_ABI_VERSION,SELECTION_KINDS,resolveSelection,collectSelectionGeometry} from './selection_abi.mjs';
import {DEPICTION_INTENT_VERSION,defaultDepictionFamily,resolveDepictionIntent} from './depiction_policy.mjs';
import {renderSelectionDepiction} from './selection_depiction.mjs';
import {buildSelectionEnvelope} from './selection_envelope.mjs';
import {buildNestedScopeEnvelopes} from './nested_scope_optimizer.mjs';
import {composeNestedScopeFamily} from './nested_scope_compositor.mjs';
import {normalizeOrderedStructure,layoutOrderedStructure,ORDERED_STRUCTURE_ABI_VERSION} from './ordered_structure.mjs';
import {normalizeOrderedAxis,layoutOrderedAxis,renderOrderedAxis,resolveAxisSelection,ORDERED_AXIS_ABI_VERSION,AXIS_SELECTION_ABI_VERSION,AXIS_SELECTION_KINDS,AXIS_NODE_TYPES,MONOTONE_GROUP_DIRECTIONS} from './ordered_axis.mjs';
import {RICH_TEXT_ABI_VERSION} from './rich_text.mjs';

const here=path.dirname(fileURLToPath(import.meta.url));
const spec=validateSpec(JSON.parse(fs.readFileSync(path.join(here,'examples/hard-problem-complexity.json'),'utf8')));
const out=compile(spec);
if(out.svg.length<10000)throw new Error('unexpectedly thin SVG');
if(!out.svg.includes(`data-rich-text-abi=\"${RICH_TEXT_ABI_VERSION}\"`))throw new Error('production SVG must expose Rich Text ABI');
if(!out.svg.includes('data-rich-math-mode=\"node\"'))throw new Error('node math must render through rich text math runs');
if(!out.svg.includes(`data-ordered-axis-abi="${ORDERED_AXIS_ABI_VERSION}"`))throw new Error('Hard Problem proof must use Ordered Axis ABI');
if(!out.svg.includes(`data-axis-selection-abi="${AXIS_SELECTION_ABI_VERSION}"`))throw new Error('Hard Problem proof must expose Axis Selection ABI');
if(!out.svg.includes('data-ordered-axis-id="hard-position-axis"'))throw new Error('Hard Problem positional proof axis missing');
if(!out.svg.includes('data-axis-has-tinted-intervals="true"'))throw new Error('A/B/C intervals must be tinted');
if(!out.svg.includes('data-axis-has-gap="true"'))throw new Error('axis benchmark must exercise compressed gaps');
if(!out.svg.includes('data-axis-has-monotone-value-channel="true"'))throw new Error('Hard Problem must expose the p-value monotone evidence channel');
for(const id of ['A','B','C'])if(!out.svg.includes(`data-axis-selection-id="${id}"`))throw new Error(`missing axis interval ${id}`);
if(!out.svg.includes('data-axis-node-id="x"')||!out.svg.includes('data-axis-node-type="target"'))throw new Error('x must be a target node on the position axis');
if(!out.svg.includes('data-axis-monotone-group-id="fixed-x-p-values"'))throw new Error('fixed-x p-value monotone group missing');
if(!out.svg.includes('data-axis-monotone-direction="decreasing"'))throw new Error('fixed-x p values must decrease toward x in positional order');
if(!out.svg.includes('data-axis-monotone-members="p1 p2 p pt"'))throw new Error('monotone evidence must include the current p and the other charge sources');
if(!out.svg.includes('data-axis-value-window="true"'))throw new Error('the width-k p-value window must be visible');
if(!out.svg.includes('data-axis-monotone-inequality="true"'))throw new Error('the monotone a_p inequality must be rendered');
for(const id of ['p1','p2','p','pt'])if(!out.svg.includes(`data-axis-value-point-id="${id}"`))throw new Error(`missing value-channel point for ${id}`);
if(!out.svg.includes('data-axis-aggregate-id="charges-to-x"')||!out.svg.includes('data-axis-aggregate-target="x"'))throw new Error('O(k) aggregate must count sources and target x separately');
if(!out.svg.includes('data-axis-aggregate-target-connector="none"'))throw new Error('Hard Problem scene should keep target semantics without drawing a redundant crossing connector');
const axisBlock=spec.blocks.find(b=>b.id==='position-axis');
const axisModel=normalizeOrderedAxis(axisBlock.axis);
if(axisModel.abiVersion!==ORDERED_AXIS_ABI_VERSION||axisModel.monotoneGroups.length!==1)throw new Error('Hard Problem axis model did not normalize through ABI 1.1');
const mg=axisModel.monotoneGroups[0];
if(mg.direction!=='decreasing'||mg.members.join(' ')!=='p1 p2 p pt')throw new Error('Hard Problem monotone group semantics corrupted');
const hero=spec.blocks.find(b=>b.kind==='spine_receivers');
const counts=hero.receivers.map(r=>r.nodes.length);
if(!counts.every((x,i)=>i===0||counts[i-1]>x))throw new Error('benchmark receiver topology must visibly decrease down the q-path');

// The quantitative ranges are nested ancestor scopes, not the four disjoint
// side receiver branches. This is a proof-semantic invariant of the benchmark.
const declaredScopeRoots=new Map(hero.receivers.map(r=>[r.id,r.range?.selection?.root]));
for(const [id,root] of [['R0','u0'],['R1','u1'],['R2','u2'],['R3','u3']])
  if(declaredScopeRoots.get(id)!==root)throw new Error(`${id}: range must select nested subtree(${root}), not the local side receiver branch`);

// Reconstruct the full semantic tree exactly as the representation layer does.
// Tree is a graph topology, not a separate geometry/rendering world.
const allNodes=hero.spine.map(n=>({id:n.id,size:[36,52],visualSize:n.focus?[36,36]:[34,34],kind:'spine'}));
const allEdges=[];
for(let i=0;i<hero.spine.length-1;i++)allEdges.push({id:`spine:${i}`,from:hero.spine[i].id,to:hero.spine[i+1].id,kind:'spine'});
for(const r of hero.receivers){
  for(const n of r.nodes)allNodes.push({id:`${r.id}::${n.id}`,size:[16,46],visualSize:[13.2,13.2],kind:'receiver'});
  allEdges.push({id:`${r.id}:attach`,from:r.attach,to:`${r.id}::${r.root}`,kind:'receiver'});
  for(const [i,e] of r.edges.entries())allEdges.push({id:`${r.id}:${i}`,from:`${r.id}::${e.from}`,to:`${r.id}::${e.to}`,kind:'receiver'});
}
const treeGraph={nodes:allNodes,edges:allEdges,topology:'rooted-tree',root:hero.spine[0].id};
if(classifyGraphTopology(treeGraph,{root:treeGraph.root}).topology!=='rooted-tree')throw new Error('tree topology classifier regressed');
const treeLayout=validateLayoutResult(layoutGraph(treeGraph,{x:0,y:0,w:760,h:620},{orientation:'TB',tree:{nodeSize:[16,46],spacing:13,padding:12}}));
if(treeLayout.abiVersion!==LAYOUT_ABI_VERSION)throw new Error('tree Layout ABI version mismatch');
if(treeLayout.metadata.engine!=='d3-flextree')throw new Error('rooted tree did not route to d3-flextree');
if(treeLayout.nodes.size!==allNodes.length||treeLayout.edges.size!==allEdges.length)throw new Error('tree ABI dropped semantic geometry');
if(!treeLayout.capabilities.tree)throw new Error('tree ABI lost tree capability metadata');
if(treeLayout.capabilities.tree.root!==hero.spine[0].id)throw new Error('tree ABI root mismatch');
if(!treeLayout.capabilities.tree.subtreeExtents.get('u2'))throw new Error('tree ABI missing subtree extents capability');

const benchmarkScopes=new Map();
for(const rec of hero.receivers){
  const sel=resolveSelection(treeLayout,{id:`benchmark-scope:${rec.id}`,...rec.range.selection});
  benchmarkScopes.set(rec.id,sel);
}
const r2Scope=benchmarkScopes.get('R2');
for(const id of ['u2','u1','u0','q','R2::a','R1::a','R0::a'])
  if(!r2Scope.nodeIds.includes(id))throw new Error(`>=4s scope must include ${id}`);
if(r2Scope.nodeIds.some(id=>id.startsWith('R3::')))throw new Error('>=4s scope must not include the u3 side receiver branch');
for(const [inner,outer] of [['R0','R1'],['R1','R2'],['R2','R3']]){
  const a=new Set(benchmarkScopes.get(inner).nodeIds),b=new Set(benchmarkScopes.get(outer).nodeIds);
  for(const id of a)if(!b.has(id))throw new Error(`${inner} scope is not nested inside ${outer}: missing ${id}`);
}

const nestedEntries=hero.receivers.map(rec=>{
  const selection=benchmarkScopes.get(rec.id);
  const geometry=collectSelectionGeometry(selection,treeLayout);
  const depiction=resolveDepictionIntent(selection,{family:'region',role:'nested-proof-scope'});
  return{id:rec.id,selection,geometry,depiction,options:{padding:rec.range?.padding??10,closingRadius:rec.range?.closing_radius??24,maxClosingRadius:rec.range?.max_closing_radius??30,maxAreaGainRatio:rec.range?.max_area_gain_ratio??2.1,gapLength:rec.range?.gap_length??18,label:'',strokeOpacity:rec.range?.stroke_opacity??.72,fillOpacity:rec.range?.fill_opacity??.02}};
});
const nestedFamily=buildNestedScopeEnvelopes(nestedEntries,{familyId:'test-family',minGap:5,maxNestedPadding:14,containerBounds:makeBounds(-100,-100,1200,900)});
if(!nestedFamily.diagnostics.nested||nestedFamily.envelopes.size!==4)throw new Error('nested scope optimizer did not recognize the benchmark chain');
const spineGuide=hero.spine.map(n=>{const g=treeLayout.nodes.get(n.id);return{id:n.id,x:g.cx,y:g.cy,bounds:g.bounds};});
const nestedComposite=composeNestedScopeFamily(nestedEntries,nestedFamily,{familyId:'test-family',sharedBoundaryDistance:16,deltaInfluenceDistance:30,containerBounds:makeBounds(-100,-100,1200,900),spineGuide,spineAware:true,railBaseOffset:31,railMargin:8,railMaxOffset:54,railInfluenceDistance:82,fillComposite:'layered-alpha',layerFillOpacity:.06});
if(!nestedComposite.diagnostics.nested||!nestedComposite.diagnostics.layeredFill||nestedComposite.diagnostics.nonAdditiveFill||!nestedComposite.diagnostics.semanticBoundaryGraph||!nestedComposite.diagnostics.singleRenderSharedBoundary||!nestedComposite.diagnostics.deltaAware)throw new Error('nested scope compositor did not enable semantic-boundary-graph/layered-fill mode');
if(nestedComposite.diagnostics.baseSegments!==1||nestedComposite.diagnostics.fillLayers!==4)throw new Error('nested boundary graph must have one base segment set and four fill layers');
if(!(nestedComposite.diagnostics.maxCompositeAlpha>.21&&nestedComposite.diagnostics.maxCompositeAlpha<.23))throw new Error('layered alpha fill did not accumulate to the expected visible darkest overlap');
if(!(nestedComposite.diagnostics.deltaBranches>=3))throw new Error('nested boundary graph did not expose the semantic deltas');
if(!(nestedComposite.diagnostics.suppressedInheritedSegments>0)||!(nestedComposite.diagnostics.suppressedInheritedLength>0))throw new Error('nested boundary graph did not suppress repeated inherited perimeter');
if(!(nestedComposite.diagnostics.snappedPoints>0))throw new Error('nested scope compositor did not coalesce any inherited shared-boundary samples');
if(!nestedComposite.diagnostics.spineAware||nestedComposite.diagnostics.railScopes!==4)throw new Error('spine-aware nested region did not replace all scope-side contour arcs');
if(!(nestedComposite.diagnostics.suppressedLobes>20))throw new Error('spine-aware region failed to suppress local q/u_i contour lobes');
if((nestedComposite.underlaySvg.match(/data-boundary-segment-kind="base"/g)??[]).length!==1)throw new Error('nested compositor emitted duplicate base boundary');
if(nestedComposite.underlaySvg.includes('data-continuous-scope="true"'))throw new Error('semantic boundary graph regressed to full per-scope contours');
if(nestedComposite.underlaySvg.includes('data-shared-boundary-mask='))throw new Error('semantic boundary graph regressed to fragment masks');
if((nestedComposite.underlaySvg.match(/data-fill-composite="layer"/g)??[]).length!==4)throw new Error('nested compositor did not emit four independently blending fill layers');
for(const [id,level] of [['R0',0],['R1',1],['R2',2],['R3',3]]){
  const env=nestedFamily.envelopes.get(id);
  if(env?.diagnostics?.nestedLevel!==level)throw new Error(`${id}: wrong nested contour level`);
  if(level>0&&!(env.diagnostics.nestedGuardPoints>0))throw new Error(`${id}: outer nested contour was not guarded by its inner scope`);
}

// The same renderer-facing geometry contract must come from a DAG backend.
const dagGraph={
  nodes:[{id:'a',visualSize:[24,24]},{id:'b',visualSize:[24,24]},{id:'c',visualSize:[24,24]},{id:'d',visualSize:[24,24]}],
  edges:[{id:'ab',from:'a',to:'b'},{id:'ac',from:'a',to:'c'},{id:'bd',from:'b',to:'d'},{id:'cd',from:'c',to:'d'}],
  topology:'dag'
};
const dagLayout=validateLayoutResult(layoutGraph(dagGraph,{x:0,y:0,w:520,h:300},{orientation:'LR',dag:{rankdir:'LR'}}));
if(dagLayout.abiVersion!==LAYOUT_ABI_VERSION)throw new Error('DAG Layout ABI version mismatch');
if(dagLayout.metadata.engine!=='graphviz-dot')throw new Error('DAG did not route to layered graph backend');
if(dagLayout.capabilities.tree)throw new Error('DAG must not expose tree-only capability metadata');
if(dagLayout.nodes.size!==dagGraph.nodes.length||dagLayout.edges.size!==dagGraph.edges.length)throw new Error('DAG ABI dropped semantic geometry');

// Anti-overfit regression: the semantic boundary graph is a laminar-region
// compositor, not a subtree-only patch.  A nested pair of DAG subgraphs must
// use the same single-render inherited-boundary machinery with no spine guide.
const genericRegionSpecs=[
  {id:'generic-inner',nodes:['a','b']},
  {id:'generic-outer',nodes:['a','b','c','d']}
];
const genericRegionEntries=genericRegionSpecs.map(x=>{
  const selection=resolveSelection(dagLayout,{id:x.id,kind:'subgraph',nodes:x.nodes,edgeMode:'induced'});
  const geometry=collectSelectionGeometry(selection,dagLayout);
  const depiction=resolveDepictionIntent(selection,{family:'region',role:'generic-laminar-test'});
  return{id:x.id,selection,geometry,depiction,options:{padding:8,closingRadius:16,maxClosingRadius:22,maxAreaGainRatio:2.5,label:'',fillOpacity:.02}};
});
const genericRegionFamily=buildNestedScopeEnvelopes(genericRegionEntries,{familyId:'generic-region-test',minGap:4,maxNestedPadding:10,containerBounds:makeBounds(-100,-100,900,700)});
const genericRegionComposite=composeNestedScopeFamily(genericRegionEntries,genericRegionFamily,{familyId:'generic-region-test',sharedBoundaryDistance:18,deltaInfluenceDistance:28,containerBounds:makeBounds(-100,-100,900,700),spineAware:false,fillComposite:'layered-alpha',layerFillOpacity:.02});
if(!genericRegionComposite.diagnostics.semanticBoundaryGraph||!genericRegionComposite.diagnostics.singleRenderSharedBoundary||!genericRegionComposite.diagnostics.selectionKindAgnostic)throw new Error('semantic boundary graph overfit to subtree scopes');
if(genericRegionComposite.diagnostics.spineAware||genericRegionComposite.diagnostics.baseSegments!==1||genericRegionComposite.diagnostics.deltaBranches<1)throw new Error('generic nested subgraph regions did not compile through the laminar boundary graph');
if(!genericRegionComposite.diagnostics.layeredFill||genericRegionComposite.diagnostics.fillLayers!==2)throw new Error('layered fill compositing overfit to subtree scopes');

// Ordered Structure ABI is role-agnostic: context, counted source, evidence,
// and semantic target are separate contracts.  A target landmark may appear on
// the backbone without becoming part of the counted aggregate.
const genericOrdered=normalizeOrderedStructure({id:'generic-ordered',structure:{
  items:[{id:'a1',label:'a₁',role:'alpha'},{id:'b1',label:'b₁',role:'beta'},{id:'a2',label:'a₂',role:'alpha'},{id:'b2',label:'b₂',role:'beta'},{id:'t',label:'t',role:'target'}],
  evidence:[{id:'beta-order',selection:{role:'beta'},relation:'strictly-increasing',tex:'b_1<b_2'}],
  aggregate:{source:{kind:'role',role:'beta'},label:'count beta events',result_tex:'O(m)',evidence:['beta-order'],target:{id:'sink',label:'sink(t)',anchor_item:'t',relation:'charged-to'}}
}});
if(genericOrdered.abiVersion!==ORDERED_STRUCTURE_ABI_VERSION||genericOrdered.aggregate.sourceIds.join(',')!=='b1,b2')throw new Error('Ordered Structure ABI lost counted-subselection semantics');
if(genericOrdered.evidence[0].members.join(',')!=='b1,b2')throw new Error('Ordered Structure evidence role selection regressed');
if(genericOrdered.aggregate.target?.anchorItem!=='t'||!genericOrdered.diagnostics.targetDistinctFromCounted)throw new Error('Ordered Structure target/context separation regressed');
const genericOrderedLayout=layoutOrderedStructure(genericOrdered,{x:10,y:20,w:300,h:40});
if(!genericOrderedLayout.diagnostics.aggregateCountsSubset||!genericOrderedLayout.diagnostics.targetAnchored||!genericOrderedLayout.diagnostics.contextIncludesTarget)throw new Error('Ordered Structure count/context/target layout separation regressed');
const b1=genericOrderedLayout.items.find(x=>x.id==='b1'),b2=genericOrderedLayout.items.find(x=>x.id==='b2'),tItem=genericOrderedLayout.items.find(x=>x.id==='t');
if(genericOrderedLayout.aggregate.x1!==b1.x||genericOrderedLayout.aggregate.x2!==b2.x||genericOrderedLayout.aggregate.target.anchorPoint.x!==tItem.x)throw new Error('counted bracket or semantic target anchor resolved to wrong context geometry');

// Selection ABI 1.1 keeps membership semantics small and orthogonal to visual
// depiction. The six core resolver kinds must all reduce to the same resolved
// membership contract.
if(JSON.stringify(SELECTION_KINDS)!==JSON.stringify(['members','path','subtree','subgraph','interval','grid_region']))throw new Error('Selection ABI core kind set drifted');
const kindSamples={};
kindSamples.members=resolveSelection(dagLayout,{id:'kind-members',kind:'members',nodes:['a','c'],edges:['ac']});
kindSamples.path=resolveSelection(dagLayout,{id:'kind-path',kind:'path',nodes:['a','b','d']});
kindSamples.subtree=resolveSelection(treeLayout,{id:'kind-subtree',kind:'subtree',root:'u1'});
kindSamples.subgraph=resolveSelection(dagLayout,{id:'kind-subgraph',kind:'subgraph',nodes:['a','b','d'],edgeMode:'induced'});
kindSamples.interval=resolveSelection(dagLayout,{id:'kind-interval',kind:'interval',order:['a','b','d'],from:'b',to:'d',edgeMode:'path'});
kindSamples.grid_region=resolveSelection(dagLayout,{id:'kind-grid',kind:'grid_region',grid:[['a','b'],['c','d']],rowRange:[0,1],colRange:[1,1],edgeMode:'induced'});
for(const [kind,sel] of Object.entries(kindSamples)){
  if(sel.kind!==kind||sel.abiVersion!==SELECTION_ABI_VERSION||!Array.isArray(sel.nodeIds)||!Array.isArray(sel.edgeIds)||typeof sel.capabilities!=='object')throw new Error(`${kind}: resolved Selection ABI contract invalid`);
}
if(kindSamples.path.edgeIds.length!==2||!kindSamples.path.capabilities.path||kindSamples.path.capabilities.path.closed)throw new Error('path selection lost ordered path capability');
const cycle=resolveSelection(dagLayout,{id:'kind-cycle-helper',kind:'path',nodes:['a','b','d','c'],closed:true});
if(!cycle.capabilities.path.closed||cycle.edgeIds.length!==4)throw new Error('closed path helper failed');
if(kindSamples.interval.nodeIds.join(',')!=='b,d'||kindSamples.interval.edgeIds.join(',')!=='bd')throw new Error('interval selection did not resolve ordered slice');
if(kindSamples.grid_region.nodeIds.join(',')!=='b,d'||kindSamples.grid_region.edgeIds.join(',')!=='bd')throw new Error('grid_region selection did not resolve rectangular cells');

// Depiction intent is a separate contract: same selection may choose a
// different visual family without changing membership.
const defaults={members:'halo',path:'corridor',subtree:'region',subgraph:'region',interval:'bracket',grid_region:'region'};
for(const [kind,family] of Object.entries(defaults))if(defaultDepictionFamily(kind)!==family)throw new Error(`${kind}: wrong default depiction family`);
const pathIntent=resolveDepictionIntent(kindSamples.path,{});
if(pathIntent.family!=='corridor'||pathIntent.version!==DEPICTION_INTENT_VERSION)throw new Error('path did not route to corridor depiction');
const pathAsRegion=resolveDepictionIntent(kindSamples.path,{family:'region',role:'explicit-area'});
if(pathAsRegion.family!=='region'||!pathAsRegion.diagnostics.overridesDefault||kindSamples.path.nodeIds.join(',')!=='a,b,d')throw new Error('depiction override altered semantic selection');

// Base renderers exist for all four depiction families. These smoke tests are
// intentionally backend-independent and consume Selection ABI geometry only.
const pathGeo=collectSelectionGeometry(kindSamples.path,dagLayout);
const corridor=renderSelectionDepiction(kindSamples.path,pathGeo,pathIntent);
if(corridor.depictionFamily!=='corridor'||!corridor.underlaySvg.includes('data-selection-corridor-for='))throw new Error('corridor depiction renderer missing');
const intervalGeo=collectSelectionGeometry(kindSamples.interval,dagLayout);
const bracket=renderSelectionDepiction(kindSamples.interval,intervalGeo,{});
if(bracket.depictionFamily!=='bracket'||!bracket.overlaySvg.includes('data-selection-bracket-for='))throw new Error('bracket depiction renderer missing');
const membersGeo=collectSelectionGeometry(kindSamples.members,dagLayout);
const halo=renderSelectionDepiction(kindSamples.members,membersGeo,{});
if(halo.depictionFamily!=='halo'||!halo.underlaySvg.includes('data-selection-halo-for='))throw new Error('halo depiction renderer missing');
const gridGeo=collectSelectionGeometry(kindSamples.grid_region,dagLayout);
const region=renderSelectionDepiction(kindSamples.grid_region,gridGeo,{label:'grid'});
if(region.depictionFamily!=='region'||!region.underlaySvg.includes('data-envelope-family="mesoscopic_region"')||region.diagnostics.geometryMode!=='mesoscopic-region')throw new Error('region depiction renderer is not mesoscopic');


// Renderer-facing nodes/edges have the same shape regardless of backend.
for(const layout of [treeLayout,dagLayout]){
  for(const n of layout.nodes.values()){
    for(const k of ['id','cx','cy','x1','y1','x2','y2','width','height','bounds','ports','meta'])if(!(k in n))throw new Error(`ABI node missing ${k}`);
    for(const p of ['center','left','right','top','bottom'])if(!n.ports[p])throw new Error(`ABI node missing ${p} port`);
  }
  for(const e of layout.edges.values())for(const k of ['id','source','target','pathD','points','bounds','meta'])if(!(k in e))throw new Error(`ABI edge missing ${k}`);
}

// Both topologies must also pass through the same renderer-facing graph block.
for(const [name,graph] of [['tree',treeGraph],['dag',dagGraph]]){
  const mini=validateSpec({version:'2.0',meta:{title:`ABI ${name}`},canvas:{width:800,height:520},thesis_tex:'',blocks:[{id:`${name}-hero`,kind:'graph',zone:'hero',nodes:graph.nodes,edges:graph.edges,topology:graph.topology,root:graph.root,rankdir:name==='tree'?'TB':'LR'}]});
  const rendered=compile(mini).svg;
  if(!rendered.includes(`data-layout-abi="${LAYOUT_ABI_VERSION}"`))throw new Error(`${name}: common graph renderer lost ABI marker`);
  if(!rendered.includes(`data-layout-topology="${name==='tree'?'rooted-tree':'dag'}"`))throw new Error(`${name}: common graph renderer topology marker wrong`);
}


// Selection ABI is backend-independent. The subtree resolver may use an
// optional tree capability, while arbitrary members/subgraphs work on any
// Layout ABI result.
const r2Root=`R2::${hero.receivers.find(r=>r.id==='R2').root}`;
const r2Sel=resolveSelection(treeLayout,{id:'test:R2',kind:'subtree',root:r2Root});
if(r2Sel.abiVersion!==SELECTION_ABI_VERSION)throw new Error('Selection ABI version mismatch');
if(!r2Sel.attachment||r2Sel.attachment.parent!=='u2')throw new Error('subtree selection lost its attachment parent');
if(r2Sel.edgeIds.some(id=>treeLayout.edges.get(id)?.source==='u2'))throw new Error('subtree selection incorrectly swallowed its attachment edge');
const r2Geo=collectSelectionGeometry(r2Sel,treeLayout);
if(r2Geo.nodeFootprints.length!==hero.receivers.find(r=>r.id==='R2').nodes.length)throw new Error('subtree selection dropped nodes');
const r2Env=buildSelectionEnvelope(r2Geo,{family:'open_envelope',label:'≥ 4s'});
if(!r2Env.pathD||!r2Env.diagnostics.hasAttachmentGap)throw new Error('subtree open envelope lost attachment-aware gap');
if(r2Env.labelBox&&r2Geo.nodeFootprints.some(f=>!(r2Env.labelBox.x2+2<=f.bounds.x1||f.bounds.x2+2<=r2Env.labelBox.x1||r2Env.labelBox.y2+2<=f.bounds.y1||f.bounds.y2+2<=r2Env.labelBox.y1)))throw new Error('selection label pocket overlaps a selected node');
if(!r2Env.underlaySvg.includes('data-selection-fill-for=')||r2Env.diagnostics.fillOpacity<=0)throw new Error('SelectionEnvelope soft fill is not active');
if(!r2Env.diagnostics.smoothed||!(r2Env.diagnostics.smoothingPasses>0))throw new Error('open envelope did not use certified local smoothing');
if(r2Env.diagnostics.geometryMode!=='bounded-offset'||!r2Env.diagnostics.waterdropSafe)throw new Error('open envelope did not use bounded-offset anti-balloon geometry');
if(!(r2Env.diagnostics.maxBoundaryDistance<=r2Env.diagnostics.offsetLimit+1e-6))throw new Error('bounded-offset max-distance gate failed');
if(!(r2Env.diagnostics.areaInflationRatio<=r2Env.diagnostics.areaInflationLimit+1e-6))throw new Error('bounded-offset area-inflation gate failed');
if(r2Env.diagnostics.notchWidth>32)throw new Error(`attachment notch is too wide: ${r2Env.diagnostics.notchWidth}`);

const outsideEnv=buildSelectionEnvelope(r2Geo,{family:'open_envelope',label:'≥ 4s',labelPlacement:'outside',labelSide:'right',leader:'elbow',containerBounds:makeBounds(-100,-100,1200,900)});
if(outsideEnv.labelPlacement!=='outside'||!outsideEnv.leaderPathD||!outsideEnv.connectorSvg.includes('data-selection-leader-for='))throw new Error('outside label callout did not produce a leader');
if(!(outsideEnv.labelBox.x1>outsideEnv.bounds.x2))throw new Error('explicit outside-right label was not placed outside the envelope');

const boundaryEnv=buildSelectionEnvelope(r2Geo,{family:'open_envelope',label:'≥ 4s',labelPlacement:'boundary'});
if(boundaryEnv.labelPlacement!=='boundary'||boundaryEnv.leaderPathD)throw new Error('boundary label mode regressed');

const syntheticGeo={abiVersion:SELECTION_ABI_VERSION,selectionId:'synthetic-label',kind:'members',nodeFootprints:[],edgeFootprints:[],bounds:makeBounds(0,0,180,120),boundaryPoints:[{x:0,y:0},{x:180,y:0},{x:180,y:120},{x:0,y:120}],attachment:null};
const insideEnv=buildSelectionEnvelope(syntheticGeo,{family:'smooth_envelope',label:'S',labelPlacement:'inside',padding:10,containerBounds:makeBounds(-40,-40,240,180)});
if(insideEnv.labelPlacement!=='inside'||insideEnv.leaderPathD)throw new Error('inside label mode regressed');

const dagSel=resolveSelection(dagLayout,{id:'dag-subgraph',kind:'subgraph',nodes:['a','b','d']});
const dagGeo=collectSelectionGeometry(dagSel,dagLayout);
if(dagGeo.nodeFootprints.length!==3||dagGeo.edgeFootprints.length!==2)throw new Error('DAG selection does not share the common geometry collector');
const dagEnv=buildSelectionEnvelope(dagGeo,{family:'smooth_envelope',label:'S'});
if(!dagEnv.pathD)throw new Error('generic subgraph selection cannot build an envelope');

const pathSel=resolveSelection(treeLayout,{id:'spine-path',kind:'path',nodes:['u3','u2','u1','u0','q']});
if(pathSel.edgeIds.length!==4)throw new Error('path selection failed to resolve graph edges');

// Production region regression: semantic subtree scopes use a mesoscopic
// region, not the old pixel-tight bounded offset. Local closing may bridge
// small bays, but the compiler caps closing scale and total area gain.
function pointInPoly(p,poly){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if(((a.y>p.y)!==(b.y>p.y))&&(p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y+1e-9)+a.x))c=!c;}return c;}
let nontrivialClosing=0;
for(const rec of hero.receivers){
  const sel=resolveSelection(treeLayout,{id:`range:${rec.id}`,...rec.range.selection});
  const geo=collectSelectionGeometry(sel,treeLayout);
  const intent=resolveDepictionIntent(sel,{family:'region',role:'nested-proof-scope',label:rec.size_label??''});
  const env=renderSelectionDepiction(sel,geo,intent,{padding:rec.range?.padding??10,closingRadius:rec.range?.closing_radius??24,maxClosingRadius:rec.range?.max_closing_radius??30,maxAreaGainRatio:rec.range?.max_area_gain_ratio??2.1,gapLength:rec.range?.gap_length??18,label:rec.size_label??''});
  if(!env.diagnostics.containsAllSelected)throw new Error(`${rec.id}: mesoscopic region failed containment`);
  if(env.diagnostics.geometryMode!=='mesoscopic-region'||env.diagnostics.antiBalloonMode!=='bounded-closing-scale'||!env.diagnostics.waterdropSafe)throw new Error(`${rec.id}: subtree scope bypassed mesoscopic region policy`);
  if(env.diagnostics.closingRadius>env.diagnostics.maxClosingRadius+1e-6)throw new Error(`${rec.id}: semantic closing radius exceeded hard cap`);
  if(env.diagnostics.areaGainRatio>env.diagnostics.areaGainLimit+1e-6)throw new Error(`${rec.id}: mesoscopic closing area gain exceeded hard cap`);
  if(env.diagnostics.areaGainRatio>1.03)nontrivialClosing++;
  if(env.diagnostics.checkedBoundarySamples<geo.nodeFootprints.length*4)throw new Error(`${rec.id}: region containment check sampled too little geometry`);
  const members=new Set(sel.nodeIds);
  for(const [id,n] of treeLayout.nodes){if(members.has(id)||id===sel.attachment?.parent)continue;if(pointInPoly({x:n.cx,y:n.cy},env.hull))throw new Error(`${rec.id}: mesoscopic region swallows unrelated node ${id}`);}
}
if(nontrivialClosing<2)throw new Error('Hard Problem region renderer regressed to a near-pixel-tight offset; expected mesoscopic gap closing');

// A backend override must not violate topology semantics.
let incompatible=false;
try{layoutGraph(treeGraph,{x:0,y:0,w:400,h:300},{backend:'graphviz-dot'});}catch{incompatible=true;}
if(!incompatible)throw new Error('rooted tree accepted an incompatible layered backend override');

// Guard the abstraction boundary: the final compiler consumes layoutGraph,
// not raw backend geometry APIs.
const compilerSource=fs.readFileSync(path.join(here,'compile_v2.mjs'),'utf8');
if(/\bgraphvizLayout\b|\bfitGraphviz\b|\bflextreeLayout\b|\bfitFlextree\b|\banchorFlextree\b/.test(compilerSource))throw new Error('renderer leaked a raw layout backend across the ABI boundary');

console.log('ok visual compiler v2.3.6 — Rich Text ABI 1.0 + ordered-axis value channel + fixed-x charge proof + laminar region system');
