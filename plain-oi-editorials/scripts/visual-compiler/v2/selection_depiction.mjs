import {measureRichText,renderRichTextBox} from './rich_text.mjs';
import {buildMesoscopicRegion} from './mesoscopic_region.mjs';
import {resolveDepictionIntent} from './depiction_policy.mjs';

const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function polyline(points){return points?.length?`M ${points.map(p=>`${p.x} ${p.y}`).join(' L ')}`:'';}
function labelChip(x,y,content,{fill='#eef7f4',color='#19755f'}={}){const m=measureRichText(content,{size:13,weight:700,defaultMathMode:'chip'}),w=Math.max(48,m.width+22),h=Math.max(24,m.height+8);return `<g data-label-content="rich-text"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${fill}"/>${renderRichTextBox(content,{x,y,w,h},{size:13,minSize:9,maxSize:13,weight:700,fill:color,defaultMathMode:'chip'}).svg}</g>`;}

function regionDepiction(selection,geometry,intent,options){
  const semanticDefaults=selection.kind==='subtree'?{closingRadius:20,maxClosingRadius:26,maxAreaGainRatio:1.95}:selection.kind==='grid_region'?{closingRadius:7,maxClosingRadius:12,maxAreaGainRatio:1.35}:{closingRadius:14,maxClosingRadius:22,maxAreaGainRatio:1.70};
  const p={...semanticDefaults,...(intent.presentation??{}),...(options??{})};
  const region=buildMesoscopicRegion(geometry,{label:intent.label??p.label??'',...p});
  return {...region,depictionFamily:'region',intent,diagnostics:{...region.diagnostics,depictionFamily:'region',selectionKind:selection.kind,semanticRegionPolicy:selection.kind==='subtree'?'canopy':selection.kind==='grid_region'?'cell-area':'component'}};
}

function corridorDepiction(selection,geometry,intent,options){
  const p={bandWidth:18,fill:'#9fd8c5',fillOpacity:.10,stroke:'#5aa68f',strokeWidth:1.2,dash:'',...intent.presentation,...options};
  const centerlines=geometry.edgeFootprints.map(f=>f.centerline).filter(ps=>ps?.length>=2);
  if(!centerlines.length)throw new Error(`selection depiction ${selection.id}: corridor requires selected path edges`);
  let underlaySvg='',overlaySvg='';
  for(const ps of centerlines){const d=polyline(ps);underlaySvg+=`<path data-selection-corridor-for="${E(selection.id)}" d="${d}" fill="none" stroke="${p.fill}" stroke-width="${Number(p.bandWidth)}" stroke-linecap="round" stroke-linejoin="round" opacity="${Number(p.fillOpacity)}"/>`;overlaySvg+=`<path d="${d}" fill="none" stroke="${p.stroke}" stroke-width="${Number(p.strokeWidth)}" stroke-linecap="round" stroke-linejoin="round"${p.dash?` stroke-dasharray="${p.dash}"`:''}/>`;}
  if(intent.label){const b=geometry.bounds;overlaySvg+=labelChip(b.x2+8,b.y1-12,intent.label,{fill:p.labelFill??'#eef7f4',color:p.labelText??'#19755f'});}
  return{depictionFamily:'corridor',intent,underlaySvg,connectorSvg:'',overlaySvg,pathD:centerlines.map(polyline).join(' '),bounds:geometry.bounds,hull:[],labelBox:null,diagnostics:{selectionId:selection.id,depictionFamily:'corridor',edgeCount:centerlines.length,continuous:true}};
}

function bracketDepiction(selection,geometry,intent,options){
  const p={side:'bottom',offset:10,tick:9,stroke:'#5aa68f',strokeWidth:1.5,labelFill:'#eef7f4',labelText:'#19755f',...intent.presentation,...options};
  const b=geometry.bounds,side=p.side==='auto'?(b.w>=b.h?'bottom':'right'):p.side;let d='',lx=b.cx,ly=b.cy;
  if(side==='bottom'){const y=b.y2+Number(p.offset),t=Number(p.tick);d=`M ${b.x1} ${y-t} L ${b.x1} ${y} L ${b.x2} ${y} L ${b.x2} ${y-t}`;lx=b.cx;ly=y+6;}
  else if(side==='top'){const y=b.y1-Number(p.offset),t=Number(p.tick);d=`M ${b.x1} ${y+t} L ${b.x1} ${y} L ${b.x2} ${y} L ${b.x2} ${y+t}`;lx=b.cx;ly=y-30;}
  else if(side==='left'){const x=b.x1-Number(p.offset),t=Number(p.tick);d=`M ${x+t} ${b.y1} L ${x} ${b.y1} L ${x} ${b.y2} L ${x+t} ${b.y2}`;lx=x-58;ly=b.cy-12;}
  else {const x=b.x2+Number(p.offset),t=Number(p.tick);d=`M ${x-t} ${b.y1} L ${x} ${b.y1} L ${x} ${b.y2} L ${x-t} ${b.y2}`;lx=x+8;ly=b.cy-12;}
  let overlaySvg=`<path data-selection-bracket-for="${E(selection.id)}" d="${d}" fill="none" stroke="${p.stroke}" stroke-width="${Number(p.strokeWidth)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  if(intent.label)overlaySvg+=labelChip(lx-(side==='bottom'||side==='top'?28:0),ly,intent.label,{fill:p.labelFill,color:p.labelText});
  return{depictionFamily:'bracket',intent,underlaySvg:'',connectorSvg:'',overlaySvg,pathD:d,bounds:b,hull:[],labelBox:null,diagnostics:{selectionId:selection.id,depictionFamily:'bracket',side}};
}

function haloDepiction(selection,geometry,intent,options){
  const p={color:'#8abfaf',opacity:.14,nodePad:7,edgeWidth:10,...intent.presentation,...options};let underlaySvg='';
  for(const f of geometry.nodeFootprints){const b=f.bounds,pad=Number(p.nodePad);underlaySvg+=`<rect data-selection-halo-for="${E(selection.id)}" x="${b.x1-pad}" y="${b.y1-pad}" width="${b.w+2*pad}" height="${b.h+2*pad}" rx="${Math.min(16,(Math.min(b.w,b.h)+2*pad)/2)}" fill="${p.color}" opacity="${Number(p.opacity)}"/>`;}
  for(const f of geometry.edgeFootprints){const d=polyline(f.centerline);if(d)underlaySvg+=`<path data-selection-halo-for="${E(selection.id)}" d="${d}" fill="none" stroke="${p.color}" stroke-width="${Number(p.edgeWidth)}" stroke-linecap="round" stroke-linejoin="round" opacity="${Number(p.opacity)}"/>`;}
  let overlaySvg='';if(intent.label){const b=geometry.bounds;overlaySvg=labelChip(b.x2+8,b.y1-12,intent.label,{fill:p.labelFill??'#eef7f4',color:p.labelText??'#19755f'});}
  return{depictionFamily:'halo',intent,underlaySvg,connectorSvg:'',overlaySvg,pathD:'',bounds:geometry.bounds,hull:[],labelBox:null,diagnostics:{selectionId:selection.id,depictionFamily:'halo',nodeCount:geometry.nodeFootprints.length,edgeCount:geometry.edgeFootprints.length}};
}

export function renderSelectionDepiction(selection,geometry,intentSpec={},options={}){
  const intent=intentSpec?.version?intentSpec:resolveDepictionIntent(selection,intentSpec);
  if(intent.family==='region')return regionDepiction(selection,geometry,intent,options);
  if(intent.family==='corridor')return corridorDepiction(selection,geometry,intent,options);
  if(intent.family==='bracket')return bracketDepiction(selection,geometry,intent,options);
  if(intent.family==='halo')return haloDepiction(selection,geometry,intent,options);
  throw new Error(`selection depiction: unsupported family ${intent.family}`);
}
