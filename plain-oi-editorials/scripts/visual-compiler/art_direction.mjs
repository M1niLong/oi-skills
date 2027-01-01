const clone=x=>JSON.parse(JSON.stringify(x));
const isObj=x=>x&&typeof x==='object'&&!Array.isArray(x);
const STRENGTH={none:0,low:0.25,medium:0.5,high:0.78,very_high:0.95};
const SPREAD={compact:0.32,medium:0.52,broad:0.76,very_broad:0.92};
const REGION={
  upper_left:[0.08,0.38,0.08,0.38], upper_center:[0.32,0.68,0.08,0.38], upper_right:[0.62,0.92,0.08,0.38],
  center_left:[0.08,0.40,0.32,0.68], center:[0.30,0.70,0.28,0.72], center_right:[0.60,0.92,0.32,0.68],
  lower_left:[0.08,0.40,0.62,0.92], lower_center:[0.32,0.68,0.62,0.92], lower_right:[0.60,0.92,0.62,0.92]
};
const ORIENTATION={vertical:90,mostly_vertical:82,down_right:68,down_left:112,horizontal:0};
const PRESENTATION_ALIAS={soft_tint:'underlay_tint',open_contour:'open_contour',loose_contour:'smooth_envelope',box:'rounded_rect',bracket:'side_bracket',halo:'halo'};
function fail(msg){throw new Error(`Art Direction IR error: ${msg}`);}
function num(x,fallback=0.5){if(typeof x==='number')return Math.max(0,Math.min(1,x));if(typeof x==='string'&&x in STRENGTH)return STRENGTH[x];return fallback;}
function spread(x){if(typeof x==='number')return Math.max(0.15,Math.min(1,x));return SPREAD[x]??SPREAD.medium;}
function region(x){if(Array.isArray(x)&&x.length===4)return{x1:+x[0],x2:+x[1],y1:+x[2],y2:+x[3]};const r=REGION[x]??REGION.center;return{x1:r[0],x2:r[1],y1:r[2],y2:r[3]};}
function orientation(x){if(typeof x==='number')return x;return ORIENTATION[x]??ORIENTATION.mostly_vertical;}
function presentNames(xs){return (Array.isArray(xs)?xs:[]).map(x=>PRESENTATION_ALIAS[x]??x);}
function knownTargets(ir){const s=new Set();for(const st of ir.model?.structures??[]){s.add(st.id);for(const n of st.nodes??[])s.add(n.id),s.add(`${st.id}::${n.id}`);}for(const r of ir.model?.refs??[])s.add(r.id);for(const r of ir.model?.relations??[])s.add(r.id);for(const e of ir.program?.encodings??[])s.add(e.id);return s;}
export function validateArtDirection(ir){
  const a=ir?.program?.art_direction;if(a==null)return ir;if(!isObj(a))fail('program.art_direction must be an object');
  if(a.mode!=null&&!['llm_directed','hybrid','compiler_auto'].includes(a.mode))fail(`unsupported mode ${a.mode}`);
  const known=knownTargets(ir);
  for(const [i,s] of (a.spatial??[]).entries()){
    if(!isObj(s)||typeof s.kind!=='string')fail(`spatial[${i}] needs kind`);
    if(s.kind==='spine'){
      if(typeof s.structure!=='string')fail(`spatial[${i}] spine needs structure`);
      if(!Array.isArray(s.nodes)||s.nodes.length<2)fail(`spatial[${i}] spine needs >=2 nodes`);
    }else if(s.kind==='subtree_family'){
      if(!Array.isArray(s.refs)||!s.refs.length)fail(`spatial[${i}] subtree_family needs refs`);
      for(const r of s.refs)if(!known.has(r))fail(`spatial[${i}] unknown subtree ref ${r}`);
    }else if(s.kind==='anchor'){
      if(typeof s.target!=='string'||!known.has(s.target))fail(`spatial[${i}] anchor target is unknown`);
    }else fail(`spatial[${i}] unsupported kind ${s.kind}`);
  }
  for(const [i,p] of (a.presentation??[]).entries()){
    if(!isObj(p)||typeof p.target!=='string')fail(`presentation[${i}] needs target`);
    if(!known.has(p.target))fail(`presentation[${i}] unknown target ${p.target}`);
  }
  return ir;
}
function lowerSpatial(a){
  const out={spines:[],subtree_families:[],anchors:[],composition:{}};
  for(const s of a.spatial??[]){
    if(s.kind==='spine')out.spines.push({
      id:s.id??`spine:${s.structure}:${s.nodes.join('-')}`,structure:s.structure,nodes:[...s.nodes],angle_deg:orientation(s.orientation),
      rigidity:num(s.rigidity,0.38),bend:num(s.bend,0.42),anchor_region:region(s.anchor_region??'center_left'),salience:num(s.salience,0.9)
    });
    else if(s.kind==='subtree_family')out.subtree_families.push({
      id:s.id??`family:${s.refs.join('-')}`,structure:s.structure??null,refs:[...s.refs],side:s.side??'right',spread:spread(s.spread),
      root_alignment_penalty:s.root_alignment==='avoid'?0.9:s.root_alignment==='prefer'?0.05:num(s.root_alignment,0.45),
      repetition_penalty:s.silhouette_repetition==='avoid'?0.9:s.silhouette_repetition==='prefer'?0.05:num(s.silhouette_repetition,0.45),
      preserve_tree_character:s.preserve_tree_character!==false,min_branch_points:Number(s.min_branch_points??2),
      schematic_continuation:s.schematic_continuation??'allow_if_incomplete',salience:num(s.salience,0.72)
    });
    else if(s.kind==='anchor')out.anchors.push({id:s.id??`anchor:${s.target}`,target:s.target,region:region(s.region),strength:num(s.strength,0.6)});
  }
  const c=a.composition??{};out.composition={
    symmetry_penalty:c.symmetry==='avoid'?0.85:c.symmetry==='prefer'?0.05:num(c.symmetry,0.35),
    whitespace:c.whitespace??'balanced',visual_mass:isObj(c.visual_mass)?{...c.visual_mass}:{},primary:c.primary??a.primary_structure??null
  };
  return out;
}
function applyPresentation(out,a){
  const byTarget=new Map((a.presentation??[]).map(p=>[p.target,p]));
  out.program.encodings=(out.program.encodings??[]).map(e=>{
    const p=byTarget.get(e.target)??(e.relation?byTarget.get(e.relation):null);if(!p)return e;
    const presentation={...(e.presentation??{})};
    if(p.family)presentation.family=PRESENTATION_ALIAS[p.family]??p.family;
    if(p.preferred)presentation.preferred=presentNames(p.preferred);
    if(p.avoid)presentation.avoid=presentNames(p.avoid);
    if(p.allowed)presentation.allowed=presentNames(p.allowed);
    if(p.padding_px!=null)presentation.padding_px=Number(p.padding_px);
    if(p.side)presentation.side=p.side;
    if(p.semantic_role)presentation.semantic_role=p.semantic_role;
    return {...e,presentation};
  });
}
export function lowerArtDirection(ir){
  if(ir?.version!=='0.2')return ir;const out=clone(ir),a=out.program?.art_direction;
  if(!a){out.program=out.program??{};out.program.art_constraints={mode:'compiler_auto',spines:[],subtree_families:[],anchors:[],presentation:[],composition:{symmetry_penalty:0.2,whitespace:'balanced',visual_mass:{},primary:null}};return out;}
  validateArtDirection(out);const lowered=lowerSpatial(a);out.program.art_constraints={mode:a.mode??'llm_directed',...lowered,presentation:(a.presentation??[]).map(p=>({...p,preferred:presentNames(p.preferred),avoid:presentNames(p.avoid),allowed:presentNames(p.allowed) }))};applyPresentation(out,a);return out;
}
