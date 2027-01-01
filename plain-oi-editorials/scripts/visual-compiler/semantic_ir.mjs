const STRUCTURE_KINDS = new Set(['graph','grid','sequence','geometry']);
const REF_KINDS = new Set([
  'selection_ref','subgraph_ref','subtree_ref','path_ref','cycle_ref','component_ref',
  'grid_rect_ref','grid_cells_ref','interval_ref','item_ref','point_set_ref'
]);
const ENCODING_KINDS = new Set(['selection','relation','annotation']);
const CHANNELS = new Set([
  'enclose','highlight','track','connect','align','compare','partition','measure','focus','label'
]);
const ADAPTERS = {graph:new Set(['rooted_tree','tree','cycle_with_trees','layered_dag','bipartite','general_graph']),grid:new Set(['grid']),sequence:new Set(['sequence']),geometry:new Set(['geometry_exact'])};
const RELATION_CHANNELS = {
  mapping:new Set(['connect','align','compare']), correspondence:new Set(['connect','align','compare']),
  containment:new Set(['enclose','highlight','focus']), ordering:new Set(['connect','align','compare']),
  equivalence:new Set(['compare','align','connect']), contrast:new Set(['compare','align']),
  partition:new Set(['partition','enclose','align']), nested_growth:new Set(['track','enclose','compare','measure']),
  same_identity:new Set(['track','focus','align','highlight'])
};
const IDENTITY_BRIDGES = new Set(['transform','leader','shared_label','alignment','morph','explicit_link']);
const LAYOUT_CONSTRAINTS = new Set(['align','order','near','separate','same_baseline','anchor','keep_together','shared_origin','same_scale']);
const WORLD_POLICIES = new Set(['single_shared_world','explicit_multi_world']);
const AUTHORITY_LEVELS = new Set(['exact','schematic','derived','not_applicable']);
const COMMON_RELATION_ROLES = {
  mapping: ['source','target'],
  correspondence: ['source','target'],
  containment: ['container','contained'],
  ordering: ['before','after'],
  equivalence: ['left','right'],
  contrast: ['left','right'],
  partition: ['whole','parts'],
  nested_growth: ['sequence','anchor'],
  same_identity: ['entity','views']
};

function fail(msg){ throw new Error(`Visual IR 0.2 error: ${msg}`); }
function assert(cond,msg){ if(!cond) fail(msg); }
function isObj(x){ return x && typeof x === 'object' && !Array.isArray(x); }
function arr(x){ return Array.isArray(x) ? x : []; }

function checkAuthority(authority, where){
  if(authority == null) return;
  assert(isObj(authority), `${where}.authority must be an object`);
  for(const [k,v] of Object.entries(authority)){
    assert(AUTHORITY_LEVELS.has(v), `${where}.authority.${k} must be exact|schematic|derived|not_applicable`);
  }
}

function roleRefs(value){
  if(typeof value === 'string') return [value];
  if(Array.isArray(value)) return value.flatMap(roleRefs);
  if(isObj(value) && typeof value.ref === 'string') return [value.ref];
  return [];
}

function checkCommonRoleCardinality(rel, where){
  const r=rel.roles;
  const scalar=(k)=>assert(typeof r[k]==='string'||(isObj(r[k])&&typeof r[k].ref==='string'), `${where}.roles.${k} must be one explicit ref`);
  if(['mapping','correspondence'].includes(rel.kind)){scalar('source');scalar('target');}
  else if(rel.kind==='containment'){scalar('container');scalar('contained');}
  else if(rel.kind==='ordering'||rel.kind==='equivalence'||rel.kind==='contrast'){scalar(rel.kind==='ordering'?'before':'left');scalar(rel.kind==='ordering'?'after':'right');}
  else if(rel.kind==='partition'){scalar('whole');assert(Array.isArray(r.parts)&&r.parts.length>0,`${where}.roles.parts must be a non-empty array`);}
  else if(rel.kind==='nested_growth'){assert(Array.isArray(r.sequence)&&r.sequence.length>1,`${where}.roles.sequence must contain at least two refs`);scalar('anchor');}
  else if(rel.kind==='same_identity'){scalar('entity');assert(Array.isArray(r.views)&&r.views.length>1,`${where}.roles.views must contain at least two refs/instances`);}
}

export function validateSemanticIR(ir){
  assert(isObj(ir), 'root must be an object');
  assert(ir.version === '0.2', 'version must be "0.2"');
  assert(isObj(ir.model), 'model is required');
  assert(Array.isArray(ir.model.structures) && ir.model.structures.length > 0, 'model.structures must be non-empty');

  const ids = new Map();
  const structureById = new Map();
  const elementOwner = new Map();
  const claimId = (id, where, kind) => {
    assert(typeof id === 'string' && id.length > 0, `${where} needs a stable id`);
    if(ids.has(id)) fail(`duplicate stable id ${id} (${where}; already used by ${ids.get(id).where})`);
    ids.set(id,{where,kind});
  };

  for(const [i,s] of ir.model.structures.entries()){
    const where=`model.structures[${i}]`;
    assert(isObj(s), `${where} must be an object`);
    claimId(s.id,where,'structure');
    assert(STRUCTURE_KINDS.has(s.kind), `${where}.kind unsupported: ${s.kind}`);
    structureById.set(s.id,s);
    checkAuthority(s.authority,where);

    if(s.kind === 'graph'){
      assert(Array.isArray(s.nodes) && s.nodes.length > 0, `${where}.nodes must be non-empty`);
      assert(Array.isArray(s.edges), `${where}.edges must be an array`);
      const local = new Set();
      for(const [j,n] of s.nodes.entries()){
        assert(isObj(n) && typeof n.id === 'string' && n.id.length, `${where}.nodes[${j}] needs id`);
        assert(!local.has(n.id), `${where} duplicate node id ${n.id}`); local.add(n.id);
        elementOwner.set(`${s.id}::${n.id}`,{structure:s.id,kind:'node',id:n.id});
      }
      const edgeIds=new Set();
      for(const [j,e] of s.edges.entries()){
        assert(isObj(e) && typeof e.id === 'string' && e.id.length, `${where}.edges[${j}] needs id`);
        assert(!edgeIds.has(e.id), `${where} duplicate edge id ${e.id}`); edgeIds.add(e.id);
        assert(local.has(e.from) && local.has(e.to), `${where}.edge ${e.id} references unknown endpoint`);
        elementOwner.set(`${s.id}::${e.id}`,{structure:s.id,kind:'edge',id:e.id});
      }
    } else if(s.kind === 'grid'){
      assert(Number.isInteger(s.rows) && s.rows > 0, `${where}.rows must be positive integer`);
      assert(Number.isInteger(s.cols) && s.cols > 0, `${where}.cols must be positive integer`);
      for(let r=0;r<s.rows;r++) for(let c=0;c<s.cols;c++) elementOwner.set(`${s.id}::cell:${r}:${c}`,{structure:s.id,kind:'cell',row:r,col:c});
    } else if(s.kind === 'sequence'){
      assert(Array.isArray(s.items) && s.items.length > 0, `${where}.items must be non-empty`);
      const local=new Set();
      for(const [j,item] of s.items.entries()){
        assert(isObj(item) && typeof item.id === 'string' && item.id.length, `${where}.items[${j}] needs id`);
        assert(!local.has(item.id), `${where} duplicate item id ${item.id}`); local.add(item.id);
        elementOwner.set(`${s.id}::${item.id}`,{structure:s.id,kind:'item',id:item.id,index:j});
      }
    }
  }

  const refs=arr(ir.model.refs); const refById=new Map();
  for(const [i,ref] of refs.entries()){
    const where=`model.refs[${i}]`;
    assert(isObj(ref), `${where} must be an object`); claimId(ref.id,where,'ref');
    assert(REF_KINDS.has(ref.kind), `${where}.kind unsupported: ${ref.kind}`);
    if(ref.of != null) assert(structureById.has(ref.of), `${where}.of references unknown structure ${ref.of}`);
    checkAuthority(ref.authority,where);
    refById.set(ref.id,ref);
  }

  const relations=arr(ir.model.relations); const relationById=new Map();
  for(const [i,rel] of relations.entries()){
    const where=`model.relations[${i}]`;
    assert(isObj(rel), `${where} must be an object`); claimId(rel.id,where,'relation');
    assert(typeof rel.kind === 'string' && rel.kind.length, `${where}.kind is required`);
    assert(isObj(rel.roles), `${where}.roles must be an object with explicit semantic roles`);
    const required=COMMON_RELATION_ROLES[rel.kind];
    if(required) for(const k of required) assert(rel.roles[k] !== undefined, `${where} (${rel.kind}) missing role ${k}`);
    for(const [role,val] of Object.entries(rel.roles)){
      const refsHere=roleRefs(val);
      assert(refsHere.length > 0, `${where}.roles.${role} must contain one or more explicit refs`);
    }
    checkCommonRoleCardinality(rel,where);
    checkAuthority(rel.authority,where); relationById.set(rel.id,rel);
  }

  assert(isObj(ir.program), 'program is required');
  assert(Array.isArray(ir.program.layouts) && ir.program.layouts.length > 0, 'program.layouts must be non-empty');
  const frameIds=new Set(['main']);
  for(const [i,f] of arr(ir.program.frames).entries()){
    assert(isObj(f),`program.frames[${i}] must be object`); claimId(f.id,`program.frames[${i}]`,'frame'); frameIds.add(f.id);
  }
  const laidOutStructures=new Set();
  for(const [i,l] of ir.program.layouts.entries()){
    const where=`program.layouts[${i}]`; assert(isObj(l),`${where} must be object`);
    assert(structureById.has(l.structure),`${where}.structure unknown: ${l.structure}`);
    assert(typeof l.adapter === 'string' && l.adapter.length,`${where}.adapter required`);
    assert(ADAPTERS[structureById.get(l.structure).kind]?.has(l.adapter),`${where}.adapter ${l.adapter} is not valid for ${structureById.get(l.structure).kind}`);
    if(l.frame != null) assert(frameIds.has(l.frame),`${where}.frame unknown: ${l.frame}`);
    validateLayoutSemantics(structureById.get(l.structure),l,where);
    laidOutStructures.add(l.structure);
  }

  const constraintIds=new Set();
  for(const [i,cst] of arr(ir.program.constraints).entries()){
    const where=`program.constraints[${i}]`; assert(isObj(cst),`${where} must be object`);
    assert(typeof cst.id==='string'&&cst.id.length,`${where}.id required`); assert(!constraintIds.has(cst.id),`${where} duplicate id ${cst.id}`); constraintIds.add(cst.id);
    assert(LAYOUT_CONSTRAINTS.has(cst.kind),`${where}.kind unsupported: ${cst.kind}`);
    assert(isObj(cst.roles),`${where}.roles must explicitly name constrained objects`);
    for(const [role,val] of Object.entries(cst.roles)) assert(roleRefs(val).length>0,`${where}.roles.${role} needs refs`);
  }

  for(const cst of arr(ir.program.constraints)) for(const [role,val] of Object.entries(cst.roles)) for(const id of roleRefs(val)) validateUnambiguous(id,structureById,refById,`layout constraint ${cst.id} role ${role}`);

  const encodings=arr(ir.program.encodings);
  const encodingIds=new Set();
  for(const [i,e] of encodings.entries()){
    const where=`program.encodings[${i}]`; assert(isObj(e),`${where} must be object`);
    assert(typeof e.id === 'string' && e.id.length,`${where}.id required`); assert(!encodingIds.has(e.id),`${where} duplicate encoding id ${e.id}`); encodingIds.add(e.id);
    assert(ENCODING_KINDS.has(e.kind),`${where}.kind unsupported: ${e.kind}`);
    assert(typeof e.intent==='string'&&e.intent.length,`${where}.intent is required; compiler may choose geometry, not proof meaning`);
    assert(CHANNELS.has(e.channel),`${where}.channel unsupported: ${e.channel}`);
    if(e.kind==='selection') assert(typeof e.target==='string',`${where}.target required for selection`);
    if(e.kind==='relation'){
      assert(typeof e.relation==='string' && relationById.has(e.relation),`${where}.relation must reference a known relation`);
      const rel=relationById.get(e.relation), allowed=RELATION_CHANNELS[rel.kind];
      if(allowed) assert(allowed.has(e.channel),`${where}: channel ${e.channel} is semantically unsafe for relation kind ${rel.kind}; allowed: ${[...allowed].join(', ')}`);
      else assert(Array.isArray(rel.visual_channels)&&rel.visual_channels.includes(e.channel),`${where}: custom relation ${rel.kind} must explicitly whitelist channel ${e.channel} via visual_channels`);
    }
    if(e.kind==='annotation') assert(typeof e.target==='string',`${where}.target required for annotation`);
    if(e.presentation?.family !== undefined) assert(typeof e.presentation.family==='string',`${where}.presentation.family must be string`);
  }

  const flowIds=new Set();
  for(const [i,step] of arr(ir.program.flow).entries()){
    const where=`program.flow[${i}]`; assert(isObj(step),`${where} must be object`);
    assert(typeof step.id==='string'&&step.id.length,`${where}.id required`); assert(!flowIds.has(step.id),`${where} duplicate step id ${step.id}`); flowIds.add(step.id);
    assert(typeof step.proof_edge==='string'&&step.proof_edge.length,`${where}.proof_edge required to preserve VPP traceability`);
    assert(Array.isArray(step.encodings)&&step.encodings.length>0,`${where}.encodings must be non-empty`);
    for(const e of step.encodings) assert(encodingIds.has(e),`${where} references unknown encoding ${e}`);
    if(step.bridge_to_next!=null) validateUnambiguous(step.bridge_to_next,structureById,refById,`${where}.bridge_to_next`);
  }

  const c=ir.program.composition ?? {};
  const worldPolicy=c.world_policy ?? 'single_shared_world';
  assert(WORLD_POLICIES.has(worldPolicy),`program.composition.world_policy unsupported: ${worldPolicy}`);
  if(worldPolicy==='single_shared_world'){
    const usedFrames=new Set(ir.program.layouts.map(x=>x.frame??'main'));
    assert(usedFrames.size===1, 'single_shared_world forbids independent layout frames; use view instances/callouts only when explicitly bridged');
    if(laidOutStructures.size>1){
      assert(Array.isArray(c.bridges)&&c.bridges.length>0,'single_shared_world with multiple canonical structures requires explicit composition.bridges; do not create unrelated infographic islands');
      for(const b of c.bridges) assert(relationById.has(b)||constraintIds.has(b),`composition bridge ${b} must reference a relation or layout constraint`);
    }
  }

  validateRefDefinitions(refs,structureById);
  validateRelationReferences(relations,structureById,refById);
  validateEncodingReferences(encodings,structureById,refById,relationById);
  validateViewInstances(ir.program.view_instances,structureById,refById,frameIds);
  validateAnimation(ir.animation, encodingIds, structureById, refById, relationById);
  return ir;
}

function validateLayoutSemantics(s,l,where){
  if(s.kind==='graph'&&['rooted_tree','tree'].includes(l.adapter)){
    const parent=new Map(), children=new Map(s.nodes.map(n=>[n.id,[]]));
    for(const e of s.edges){
      assert(!parent.has(e.to),`${where}: rooted_tree adapter requires one parent per non-root node; ${e.to} has multiple parents`);
      parent.set(e.to,e.from); children.get(e.from)?.push(e.to);
    }
    const root=l.root??s.root; assert(typeof root==='string'&&children.has(root),`${where}: rooted_tree adapter requires a valid root`);
    const visiting=new Set(),done=new Set();
    const dfs=u=>{assert(!visiting.has(u),`${where}: rooted_tree adapter cannot lay out a cycle; choose another graph adapter`);if(done.has(u))return;visiting.add(u);for(const v of children.get(u)??[])dfs(v);visiting.delete(u);done.add(u);};
    dfs(root); assert(done.size===s.nodes.length,`${where}: rooted_tree adapter requires one connected rooted arborescence; disconnected/cyclic graph needs another adapter`);
  }
}

function validateRefDefinitions(refs,structures){
  for(const ref of refs){
    const s=ref.of?structures.get(ref.of):null;
    if(ref.kind==='subtree_ref'){
      assert(s?.kind==='graph',`ref ${ref.id}: subtree_ref requires graph structure`);
      assert(typeof s.root==='string' && s.nodes.some(n=>n.id===s.root),`ref ${ref.id}: subtree_ref requires canonical graph root/orientation; use component_ref for unrooted attached components`);
      assert(typeof ref.root==='string' && s.nodes.some(n=>n.id===ref.root),`ref ${ref.id}: subtree_ref root unknown`);
    } else if(ref.kind==='path_ref' || ref.kind==='cycle_ref'){
      assert(s?.kind==='graph',`ref ${ref.id}: ${ref.kind} requires graph structure`);
      assert(Array.isArray(ref.vertices) && ref.vertices.length>1,`ref ${ref.id}: ${ref.kind} needs vertices`);
      for(const v of ref.vertices) assert(s.nodes.some(n=>n.id===v),`ref ${ref.id}: unknown vertex ${v}`);
      for(let i=0;i<ref.vertices.length-1;i++){const a=ref.vertices[i],b=ref.vertices[i+1];assert(s.edges.some(e=>(e.from===a&&e.to===b)||(!s.directed&&e.from===b&&e.to===a)),`ref ${ref.id}: ${a}, ${b} are not adjacent`);}
      if(ref.kind==='cycle_ref'){const a=ref.vertices.at(-1),b=ref.vertices[0];assert(s.edges.some(e=>(e.from===a&&e.to===b)||(!s.directed&&e.from===b&&e.to===a)),`ref ${ref.id}: cycle does not close`);}
    } else if(ref.kind==='subgraph_ref' || ref.kind==='component_ref'){
      assert(s?.kind==='graph',`ref ${ref.id}: ${ref.kind} requires graph structure`);
      assert(Array.isArray(ref.nodes) && ref.nodes.length>0,`ref ${ref.id}: ${ref.kind} needs nodes`);
    } else if(ref.kind==='grid_rect_ref'){
      assert(s?.kind==='grid',`ref ${ref.id}: grid_rect_ref requires grid structure`);
      assert(Array.isArray(ref.rows)&&ref.rows.length===2&&Array.isArray(ref.cols)&&ref.cols.length===2,`ref ${ref.id}: grid_rect_ref needs rows:[a,b], cols:[a,b]`);
    } else if(ref.kind==='grid_cells_ref'){
      assert(s?.kind==='grid',`ref ${ref.id}: grid_cells_ref requires grid structure`);
      assert(Array.isArray(ref.cells)&&ref.cells.length>0,`ref ${ref.id}: grid_cells_ref needs cells`);
    } else if(ref.kind==='interval_ref'){
      assert(s?.kind==='sequence',`ref ${ref.id}: interval_ref requires sequence structure`);
      assert(ref.from!==undefined && ref.to!==undefined,`ref ${ref.id}: interval_ref needs from/to`);
    } else if(ref.kind==='selection_ref'){
      const hasMembers=Array.isArray(ref.members)&&ref.members.length>0, hasSelector=isObj(ref.selector)&&typeof ref.selector.op==='string';
      assert(hasMembers||hasSelector,`ref ${ref.id}: selection_ref needs members or selector algebra`);
      if(hasSelector) validateSelector(ref.selector,ref.id);
    }
  }
}

function validateSelector(sel, refId){
  const OPS=new Set(['descendants','path','cycle','rect','interval','union','intersection','difference','members']);
  assert(OPS.has(sel.op),`ref ${refId}: selector op unsupported: ${sel.op}`);
  if(['union','intersection'].includes(sel.op)) assert(Array.isArray(sel.args)&&sel.args.length>1,`ref ${refId}: ${sel.op} needs args`);
  if(sel.op==='difference') assert(sel.left&&sel.right,`ref ${refId}: difference needs left/right`);
}

function semanticMatches(id, structures, refs){
  if(refs.has(id) || structures.has(id)) return [{kind:refs.has(id)?'ref':'structure',id}];
  const q=id.match(/^([^:]+)::(.+)$/);
  if(q){
    const s=structures.get(q[1]); if(!s) return [];
    const local=q[2], out=[];
    if(s.kind==='graph'){if(s.nodes.some(n=>n.id===local))out.push({kind:'node',structure:s.id,id:local});if(s.edges.some(e=>e.id===local))out.push({kind:'edge',structure:s.id,id:local});}
    if(s.kind==='sequence'&&s.items.some(x=>x.id===local))out.push({kind:'item',structure:s.id,id:local});
    if(s.kind==='grid'&&/^cell:\d+:\d+$/.test(local))out.push({kind:'cell',structure:s.id,id:local});
    return out;
  }
  const out=[];
  for(const s of structures.values()){
    if(s.kind==='graph'){if(s.nodes.some(n=>n.id===id))out.push({kind:'node',structure:s.id,id});if(s.edges.some(e=>e.id===id))out.push({kind:'edge',structure:s.id,id});}
    if(s.kind==='sequence'&&s.items.some(x=>x.id===id))out.push({kind:'item',structure:s.id,id});
  }
  return out;
}
function semanticExists(id, structures, refs){return semanticMatches(id,structures,refs).length>0;}
function validateUnambiguous(id, structures, refs, where){
  const m=semanticMatches(id,structures,refs); assert(m.length>0,`${where} references unknown semantic object ${id}`);
  assert(m.length===1,`${where} uses ambiguous unqualified id ${id}; qualify as Structure::element`);
}

function validateRelationReferences(relations, structures, refs){
  for(const rel of relations){
    for(const [role,val] of Object.entries(rel.roles)) for(const id of roleRefs(val)){
      validateUnambiguous(id,structures,refs,`relation ${rel.id} role ${role}`);
    }
  }
}
function validateEncodingReferences(encodings, structures, refs, relations){
  for(const e of encodings){
    if(e.kind==='relation') continue;
    if(e.target) validateUnambiguous(e.target,structures,refs,`encoding ${e.id} target`);
  }
}
function validateViewInstances(instances, structures, refs, frameIds){
  for(const [i,v] of arr(instances).entries()){
    const where=`program.view_instances[${i}]`; assert(isObj(v),`${where} must be object`);
    assert(typeof v.id==='string'&&v.id.length,`${where}.id required`);
    assert(typeof v.semantic_ref==='string',`${where}.semantic_ref required`); validateUnambiguous(v.semantic_ref,structures,refs,`${where}.semantic_ref`);
    if(v.frame!=null) assert(frameIds.has(v.frame),`${where}.frame unknown`);
    assert(IDENTITY_BRIDGES.has(v.identity_bridge),`${where}.identity_bridge must explicitly preserve identity (${[...IDENTITY_BRIDGES].join(', ')})`);
  }
}
function validateAnimation(animation, encodingIds, structures, refs, relations){
  if(!animation) return;
  assert(isObj(animation),'animation must be object');
  for(const [i,s] of arr(animation.timeline).entries()){
    assert(isObj(s)&&typeof s.op==='string',`animation.timeline[${i}] needs op`);
    const targets=arr(s.targets).concat(s.target?[s.target]:[]).concat(s.from?[s.from]:[]).concat(s.to?[s.to]:[]);
    for(const t of targets) assert(typeof t==='string',`animation.timeline[${i}] targets must be strings`);
  }
}

export function resolveSemanticRef(ir, refId){
  const structures=new Map(ir.model.structures.map(s=>[s.id,s]));
  const refs=new Map(arr(ir.model.refs).map(r=>[r.id,r]));
  if(structures.has(refId)) return {kind:'structure',structure:refId};
  const ref=refs.get(refId); if(!ref) return null;
  const s=ref.of?structures.get(ref.of):null;
  if(ref.kind==='subtree_ref'){
    const children=new Map(s.nodes.map(n=>[n.id,[]])); for(const e of s.edges) children.get(e.from)?.push(e.to);
    const nodes=[]; const stack=[ref.root]; const seen=new Set();
    while(stack.length){const u=stack.pop(); if(seen.has(u))continue;seen.add(u);nodes.push(u); for(const v of children.get(u)??[]) stack.push(v);}
    const nodeSet=new Set(nodes); const edges=s.edges.filter(e=>nodeSet.has(e.from)&&nodeSet.has(e.to)).map(e=>e.id);
    return {kind:'selection',structure:s.id,nodes,edges,ref};
  }
  if(ref.kind==='path_ref' || ref.kind==='cycle_ref'){
    const vertices=[...ref.vertices], edges=[];
    for(let i=0;i<vertices.length-1;i++){const e=s.edges.find(x=>(x.from===vertices[i]&&x.to===vertices[i+1])||(!s.directed&&x.from===vertices[i+1]&&x.to===vertices[i])); if(e)edges.push(e.id);}
    if(ref.kind==='cycle_ref'&&vertices.length>2){const e=s.edges.find(x=>(x.from===vertices.at(-1)&&x.to===vertices[0])||(!s.directed&&x.from===vertices[0]&&x.to===vertices.at(-1))); if(e)edges.push(e.id);}
    return {kind:'selection',structure:s.id,nodes:vertices,edges,ref};
  }
  if(ref.kind==='subgraph_ref'||ref.kind==='component_ref') return {kind:'selection',structure:s.id,nodes:[...ref.nodes],edges:[...(ref.edges??[])],ref};
  if(ref.kind==='grid_rect_ref'){
    const cells=[]; for(let r=ref.rows[0];r<=ref.rows[1];r++)for(let c=ref.cols[0];c<=ref.cols[1];c++)cells.push([r,c]);
    return {kind:'selection',structure:s.id,cells,ref};
  }
  if(ref.kind==='grid_cells_ref') return {kind:'selection',structure:s.id,cells:[...ref.cells],ref};
  if(ref.kind==='interval_ref'){
    const index=x=>Number.isInteger(x)?x:s.items.findIndex(it=>it.id===x); let a=index(ref.from),b=index(ref.to); if(a>b)[a,b]=[b,a];
    return {kind:'selection',structure:s.id,items:s.items.slice(a,b+1).map(x=>x.id),ref};
  }
  if(ref.kind==='selection_ref'){
    if(ref.selector) return {kind:'selection',members:[...evaluateSelector(ir,ref.selector,ref.of)],ref};
    return {kind:'selection',members:[...ref.members],ref};
  }
  return {kind:'ref',ref};
}

function qualifyMember(ir,id,defaultStructure=null){
  if(id.includes('::')) return id;
  if(defaultStructure){
    const s=ir.model.structures.find(x=>x.id===defaultStructure);
    if(s?.kind==='graph'&&(s.nodes.some(n=>n.id===id)||s.edges.some(e=>e.id===id))) return `${s.id}::${id}`;
    if(s?.kind==='sequence'&&s.items.some(x=>x.id===id)) return `${s.id}::${id}`;
  }
  const structures=new Map(ir.model.structures.map(s=>[s.id,s])), refs=new Map(arr(ir.model.refs).map(r=>[r.id,r]));
  const m=semanticMatches(id,structures,refs); if(m.length!==1)return id; const x=m[0]; return x.structure?`${x.structure}::${x.id}`:id;
}
function evaluateSelector(ir,sel,defaultStructure=null){
  const structures=new Map(ir.model.structures.map(s=>[s.id,s]));
  const refs=new Map(arr(ir.model.refs).map(r=>[r.id,r]));
  const evalArg=(a)=>{
    if(typeof a==='string'){
      if(refs.has(a)){const r=resolveSemanticRef(ir,a);return new Set((r?.members??[]).concat((r?.nodes??[]).map(x=>`${r.structure}::${x}`),(r?.edges??[]).map(x=>`${r.structure}::${x}`),(r?.items??[]).map(x=>`${r.structure}::${x}`),(r?.cells??[]).map(([x,y])=>`${r.structure}::cell:${x}:${y}`)));}
      return new Set([qualifyMember(ir,a,defaultStructure)]);
    }
    return new Set(evaluateSelector(ir,a,defaultStructure));
  };
  const structureId=sel.of??defaultStructure, s=structureId?structures.get(structureId):null;
  if(sel.op==='members') return (sel.members??[]).map(x=>qualifyMember(ir,x,structureId));
  if(sel.op==='descendants'){
    if(!s||s.kind!=='graph') fail('selector descendants requires graph `of`');
    const children=new Map(s.nodes.map(n=>[n.id,[]]));for(const e of s.edges)children.get(e.from)?.push(e.to);
    const out=[],stack=[sel.root],seen=new Set();while(stack.length){const u=stack.pop();if(seen.has(u))continue;seen.add(u);out.push(`${s.id}::${u}`);for(const v of children.get(u)??[])stack.push(v);}const ns=new Set([...seen]);for(const e of s.edges)if(ns.has(e.from)&&ns.has(e.to))out.push(`${s.id}::${e.id}`);return out;
  }
  if(sel.op==='path'||sel.op==='cycle'){
    if(!s||s.kind!=='graph') fail(`selector ${sel.op} requires graph of`);const out=(sel.vertices??[]).map(v=>`${s.id}::${v}`);for(let i=0;i<(sel.vertices??[]).length-1;i++){const a=sel.vertices[i],b=sel.vertices[i+1],e=s.edges.find(x=>(x.from===a&&x.to===b)||(!s.directed&&x.from===b&&x.to===a));if(e)out.push(`${s.id}::${e.id}`);}if(sel.op==='cycle'&&sel.vertices?.length>2){const a=sel.vertices.at(-1),b=sel.vertices[0],e=s.edges.find(x=>(x.from===a&&x.to===b)||(!s.directed&&x.from===b&&x.to===a));if(e)out.push(`${s.id}::${e.id}`);}return out;
  }
  if(sel.op==='rect'){
    if(!s||s.kind!=='grid') fail('selector rect requires grid of');const out=[];for(let r=sel.rows[0];r<=sel.rows[1];r++)for(let c=sel.cols[0];c<=sel.cols[1];c++)out.push(`${s.id}::cell:${r}:${c}`);return out;
  }
  if(sel.op==='interval'){
    if(!s||s.kind!=='sequence') fail('selector interval requires sequence of');const idx=x=>Number.isInteger(x)?x:s.items.findIndex(it=>it.id===x);let a=idx(sel.from),b=idx(sel.to);if(a>b)[a,b]=[b,a];return s.items.slice(a,b+1).map(x=>`${s.id}::${x.id}`);
  }
  if(sel.op==='union'||sel.op==='intersection'){
    const sets=sel.args.map(evalArg);if(sel.op==='union')return [...new Set(sets.flatMap(x=>[...x]))];let out=new Set(sets[0]);for(const q of sets.slice(1))out=new Set([...out].filter(x=>q.has(x)));return [...out];
  }
  if(sel.op==='difference'){const a=evalArg(sel.left),b=evalArg(sel.right);return [...a].filter(x=>!b.has(x));}
  fail(`selector op unsupported: ${sel.op}`);
}

export const SemanticIRCapabilities = {
  structures:[...STRUCTURE_KINDS], refs:[...REF_KINDS], channels:[...CHANNELS], adapters:Object.fromEntries(Object.entries(ADAPTERS).map(([k,v])=>[k,[...v]])),
  relation_roles:COMMON_RELATION_ROLES, relation_channels:Object.fromEntries(Object.entries(RELATION_CHANNELS).map(([k,v])=>[k,[...v]]))
};
