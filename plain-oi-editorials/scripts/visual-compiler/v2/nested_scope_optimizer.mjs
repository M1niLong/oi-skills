import {makeBounds} from './layout_abi.mjs';
import {renderSelectionDepiction} from './selection_depiction.mjs';

function setOf(xs){return new Set(xs??[]);}
function subset(a,b){for(const x of a)if(!b.has(x))return false;return true;}
function strictSubsetSelection(a,b){
  const an=setOf(a.nodeIds),bn=setOf(b.nodeIds),ae=setOf(a.edgeIds),be=setOf(b.edgeIds);
  return subset(an,bn)&&subset(ae,be)&&(an.size<bn.size||ae.size<be.size);
}
function memberWeight(s){return (s.nodeIds?.length??0)*4+(s.edgeIds?.length??0);}
function boundsOfPoints(points,fallback){
  if(!points.length)return fallback;
  return makeBounds(
    Math.min(...points.map(p=>p.x)),Math.min(...points.map(p=>p.y)),
    Math.max(...points.map(p=>p.x)),Math.max(...points.map(p=>p.y))
  );
}
function guardRingPoints(points,gap){
  if(!points?.length)return [];
  // Do not inflate every point in eight directions: the envelope builder
  // already applies its own certified outward padding. Feeding the immediate
  // inner contour itself as a guard is enough to make the next scope wrap it,
  // while avoiding the huge multi-rail flare that a second geometric dilation
  // produced near shared descendants.
  const stride=points.length>32?2:1,out=[];
  for(let i=0;i<points.length;i+=stride)out.push({x:points[i].x,y:points[i].y});
  if(points.length&&out.at(-1)!==points.at(-1))out.push({...points.at(-1)});
  return out;
}
function immediateInnerEntries(entry,built){
  const candidates=built.filter(x=>strictSubsetSelection(x.selection,entry.selection));
  return candidates.filter(a=>!candidates.some(b=>a!==b&&strictSubsetSelection(a.selection,b.selection)));
}
function augmentGeometry(geometry,guardPoints){
  if(!guardPoints.length)return geometry;
  const boundaryPoints=[...geometry.boundaryPoints,...guardPoints];
  return {...geometry,boundaryPoints,guardPoints:[...(geometry.guardPoints??[]),...guardPoints],bounds:boundsOfPoints(boundaryPoints,geometry.bounds)};
}
function levelFor(entry,built){
  let level=0;
  for(const b of built)if(strictSubsetSelection(b.selection,entry.selection))level=Math.max(level,(b.level??0)+1);
  return level;
}
function familyIsNested(entries){
  if(entries.length<2)return false;
  for(let i=0;i<entries.length;i++)for(let j=i+1;j<entries.length;j++){
    const a=entries[i].selection,b=entries[j].selection;
    if(!strictSubsetSelection(a,b)&&!strictSubsetSelection(b,a))return false;
  }
  return true;
}

/**
 * Jointly compile a nested selection family.
 *
 * Each scope still owns its exact semantic Selection ABI membership. The
 * optimizer only changes presentation geometry: an outer scope is forced to
 * contain a small guard ring around the already-built immediate inner scope.
 * That converts independently crossing contours into ordered nested rails.
 */
export function buildNestedScopeEnvelopes(entries,{
  familyId='nested-scopes',
  minGap=5,
  maxNestedPadding=8,
  containerBounds=null,
  normalizePadding=true
}={}){
  if(!Array.isArray(entries)||!entries.length)return{envelopes:new Map(),diagnostics:{familyId,count:0,nested:false}};
  const sorted=[...entries].sort((a,b)=>memberWeight(a.selection)-memberWeight(b.selection)||String(a.id).localeCompare(String(b.id)));
  const nested=familyIsNested(sorted);
  const envelopes=new Map(),built=[],placedLabelBounds=[];

  for(const entry of sorted){
    const level=nested?levelFor(entry,built):0;
    const immediate=nested?immediateInnerEntries(entry,built):[];
    const guardPoints=[];
    for(const inner of immediate){
      const env=envelopes.get(inner.id);
      guardPoints.push(...guardRingPoints(env?.hull??[],Number(minGap)));
    }
    const geometry=augmentGeometry(entry.geometry,guardPoints);
    const options={...(entry.options??{})};
    if(normalizePadding&&guardPoints.length){
      const p=Number(options.padding??12);
      options.padding=Math.max(Number(minGap),Math.min(p,Number(maxNestedPadding)));
    }
    options.avoidBounds=[...(options.avoidBounds??[]),...placedLabelBounds];
    options.containerBounds=options.containerBounds??containerBounds;
    // Nested scopes should read as ordered contour levels, not four equally
    // loud dashed polygons fighting for attention. Keep the innermost scope
    // crisp and progressively soften inherited outer scopes. Explicit scene
    // values remain upper bounds, so authors can ask for even quieter lines.
    if(nested){
      const opacityCap=Math.max(.30,.72-level*.13);
      const fillCap=Math.max(.008,.030-level*.007);
      options.strokeOpacity=Math.min(Number(options.strokeOpacity??.72),opacityCap);
      options.fillOpacity=Math.min(Number(options.fillOpacity??.055),fillCap);
    }
    options.dashOffset=Number(options.dashOffset??(level*2.75));
    options.nestedLevel=level;
    options.nestedFamily=familyId;
    const depictionSpec=entry.depiction??{family:'region',role:'nested-scope',label:options.label??null};
    const env=renderSelectionDepiction(entry.selection,geometry,depictionSpec,options);
    if(env.depictionFamily!=='region')throw new Error(`nested scope ${entry.id}: laminar scope compositor currently requires region depiction`);
    env.presentation={...options};
    env.diagnostics={...env.diagnostics,nestedFamily:familyId,nestedLevel:level,nestedGuardPoints:guardPoints.length,immediateInner:immediate.map(x=>x.id)};
    envelopes.set(entry.id,env);
    if(env.labelBox)placedLabelBounds.push(env.labelBox);
    built.push({...entry,level});
  }

  return{
    envelopes,
    diagnostics:{familyId,count:entries.length,nested,levels:Object.fromEntries(built.map(x=>[x.id,x.level]))}
  };
}

export function selectionsFormNestedChain(entries){return familyIsNested(entries);}
