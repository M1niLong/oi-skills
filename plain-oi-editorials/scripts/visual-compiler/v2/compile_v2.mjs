import {layoutGraph} from './graph_layout.mjs';
import {LAYOUT_ABI_VERSION} from './layout_abi.mjs';
import {resolveSelection,collectSelectionGeometry,SELECTION_ABI_VERSION} from './selection_abi.mjs';
import {resolveDepictionIntent,DEPICTION_INTENT_VERSION} from './depiction_policy.mjs';
import {buildNestedScopeEnvelopes} from './nested_scope_optimizer.mjs';
import {composeNestedScopeFamily} from './nested_scope_compositor.mjs';
import {normalizeRichText,renderRichText,renderRichTextBox,measureRichText,richTextToPlain,richTextIsEmpty,RICH_TEXT_ABI_VERSION} from './rich_text.mjs';
import {normalizeOrderedStructure,layoutOrderedStructure,ORDERED_STRUCTURE_ABI_VERSION} from './ordered_structure.mjs';
import {normalizeOrderedAxis,renderOrderedAxis,ORDERED_AXIS_ABI_VERSION,AXIS_SELECTION_ABI_VERSION} from './ordered_axis.mjs';

const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const T={
  bg:'#f8fafc', paper:'#ffffff', text:'#172033', muted:'#667085', faint:'#98a2b3', line:'#d7deea', navy:'#173b63', navySoft:'#eaf1f8',
  teal:'#19755f', teal2:'#2e9279', tealSoft:'#eaf7f2', violet:'#6e55c7', violetSoft:'#f0edff', amber:'#b36b00', amberSoft:'#fff5dc',
  red:'#b54747', redSoft:'#fff0ef', shadow:'rgba(20,32,51,.08)'
};

function svgLine(x1,y1,x2,y2,{stroke=T.navy,w=2,opacity=1,dash=''}={}){return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" opacity="${opacity}"${dash?` stroke-dasharray="${dash}"`:''}/>`;}
function svgPath(d,{stroke=T.navy,w=2,fill='none',opacity=1,dash=''}={}){return `<path d="${d}" stroke="${stroke}" stroke-width="${w}" fill="${fill}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}"${dash?` stroke-dasharray="${dash}"`:''}/>`;}
function rr(x,y,w,h,{r=18,fill='white',stroke=T.line,sw=1.3,opacity=1,dash=''}={}){return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" opacity="${opacity}"${dash?` stroke-dasharray="${dash}"`:''}/>`;}
function txt(x,y,content,{size=18,weight=600,fill=T.text,anchor='start',family='Noto Sans CJK SC, Inter, system-ui, sans-serif',italic=false,opacity=1,ls=0,mathMode='inline'}={}){return renderRichText(content,{x,y,size,weight,fill,anchor,family,italic,opacity,letterSpacing:ls,defaultMathMode:mathMode}).svg;}
function circle(cx,cy,r,{fill='white',stroke=T.navy,sw=2}={}){return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;}
function chip(x,y,content,{fill=T.tealSoft,stroke='none',textFill=T.teal,w=null,h=34,size=18}={}){const m=measureRichText(content,{size,weight:760,fill:textFill,defaultMathMode:'chip'});w=w??Math.max(58,m.width+28);return rr(x,y,w,h,{r:12,fill,stroke,sw:stroke==='none'?0:1})+renderRichTextBox(content,{x,y,w,h},{size,minSize:10,maxSize:size,weight:760,fill:textFill,defaultMathMode:'chip'}).svg;}
function mathFO(x,y,w,h,value,{display=false,color=T.text,align='center',size=null}={}){const mode=display?'display':'inline',content=value?.richTextAbi||value?.kind==='rich_text'||value?.kind==='math'?value:normalizeRichText({kind:'math',tex:String(value??''),mode});const fs=size??(display?clamp(h*.55,22,32):clamp(h*.46,12,19));return renderRichTextBox(content,{x,y,w,h},{size:fs,minSize:9,maxSize:fs,fill:color,align,defaultMathMode:mode}).svg;}
function arrowMarker(color=T.navy){return `<marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="strokeWidth"><path d="M0,0 L8,4 L0,8 Z" fill="${color}"/></marker>`;}

function zoneLayout(canvas,spec={}){
  const p=44,gap=Number(spec.composition?.gap??22),thesisH=Number(spec.composition?.thesis_height??(spec.thesis_note?82:66)),thesis={x:p,y:88,w:canvas.width-2*p,h:thesisH};
  const featureBlock=(spec.blocks??[]).find(b=>b.zone==='feature')??null;
  const featureGap=Number(spec.composition?.feature_gap??18);
  const featureHeight=featureBlock?Number(featureBlock.layout?.height??spec.composition?.feature_height??220):0;
  const feature=featureBlock?{x:p,y:thesis.y+thesis.h+featureGap,w:canvas.width-2*p,h:featureHeight}:null;
  const bodyY=feature?feature.y+feature.h+gap:210;
  const bodyH=canvas.height-bodyY-p;
  if(bodyH<260)throw new Error(`composition: body height ${bodyH} too small; enlarge canvas or reduce feature height`);
  const leftRatio=clamp(Number(spec.composition?.left_ratio??.56),.34,.72);
  const leftW=Math.round((canvas.width-2*p-gap)*leftRatio),rightW=canvas.width-2*p-gap-leftW;
  return{
    title:{x:p,y:32,w:canvas.width-2*p,h:44},
    thesis,feature,
    hero:{x:p,y:bodyY,w:leftW,h:bodyH},
    right:{x:p+leftW+gap,y:bodyY,w:rightW,h:bodyH},
    gap,p
  };
}

function stackZones(container,blocks,gap=18){
  if(!blocks.length)return[];
  const weights=blocks.map(b=>Math.max(.1,Number(b.layout?.weight??1))),sum=weights.reduce((a,b)=>a+b,0),usable=container.h-gap*(blocks.length-1);
  let y=container.y;
  return blocks.map((b,i)=>{const h=i===blocks.length-1?container.y+container.h-y:Math.round(usable*weights[i]/sum);const z={x:container.x,y,w:container.w,h};y+=h+gap;return z;});
}

function receiverTopology(rec){
  if(rec.nodes?.length&&rec.edges?.length)return {nodes:rec.nodes,edges:rec.edges};
  const n=Math.max(3,Number(rec.node_count??5)); const nodes=Array.from({length:n},(_,i)=>({id:`n${i}`})); const edges=[];
  for(let i=1;i<n;i++) edges.push({from:`n${Math.floor((i-1)/2)}`,to:`n${i}`});
  return {nodes,edges};
}

function renderSpineReceivers(block,z,ctx=null){
  const {x,y,w,h}=z; let under='',leadersSvg='',edgesSvg='',nodesSvg='',labelsSvg='';
  let s=rr(x,y,w,h,{r:24,fill:T.paper,stroke:'#dfe5ee',sw:1.1});
  const step=block.step==null?null:String(block.step),titleX=step?x+58:x+26;
  if(step){s+=`<circle cx="${x+32}" cy="${y+31}" r="16" fill="${T.teal}"/>`;s+=txt(x+32,y+37,step,{size:step.length>1?12:16,weight:800,fill:'#fff',anchor:'middle'});}
  s+=txt(titleX,y+34,block.heading??'主链与侧子树',{size:19,weight:760,fill:T.navy});
  if(block.subheading)s+=txt(x+26,y+58,block.subheading,{size:13,weight:560,fill:T.muted});

  // Build one semantic graph. `spine_receivers` is a representation/style
  // pattern, not a second tree renderer. Geometry goes through layoutGraph and
  // returns the same Layout ABI used by every graph block.
  const nodes=[],edges=[];
  const spine=block.spine??[];
  for(const n of spine){
    const label=n.label??n.id,fontSize=n.focus?20:16,lm=measureRichText(label,{size:fontSize,weight:n.focus?800:760,defaultMathMode:'node'}),min=n.focus?36:34,visualW=Math.max(min,lm.width+14),visualH=Math.max(min,lm.height+12);
    nodes.push({id:n.id,label,kind:'spine',focus:!!n.focus,labelFontSize:fontSize,size:[visualW+4,Math.max(52,visualH+18)],visualSize:[visualW,visualH]});
  }
  for(let i=0;i<spine.length-1;i++)edges.push({id:`spine:${spine[i].id}->${spine[i+1].id}`,from:spine[i].id,to:spine[i+1].id,kind:'spine',strokeWidth:4.1});
  for(const rec of block.receivers??[]){
    const topo=receiverTopology(rec), prefix=`${rec.id}::`;
    for(const n of topo.nodes)nodes.push({id:prefix+n.id,kind:'receiver',receiver:rec.id,size:[16,46],visualSize:[13.2,13.2]});
    edges.push({id:`receiver:${rec.id}:attach`,from:rec.attach,to:prefix+(rec.root??topo.nodes[0].id),kind:'receiver',receiver:rec.id,strokeWidth:Number(rec.stroke_width??2.25)});
    for(const [i,e] of topo.edges.entries())edges.push({id:`receiver:${rec.id}:${i}`,from:prefix+e.from,to:prefix+e.to,kind:'receiver',receiver:rec.id,strokeWidth:Number(rec.stroke_width??2.25)});
  }

  const content={x:x+38,y:y+86,w:w-76,h:h-126};
  const hasNestedScopeHints=(block.receivers??[]).filter(r=>r.range?.selection).length>=2;
  const rootBias=hasNestedScopeHints?.53:.49;
  const layout=layoutGraph({nodes,edges,topology:'rooted-tree',root:spine[0]?.id},content,{
    root:spine[0]?.id,
    orientation:'TB',
    tree:{
      nodeSize:[16,46],spacing:13,
      rootAnchor:{x:content.x+content.w*rootBias,y:content.y+8},
      breadthStretch:1.08,depthStretch:1.72,padding:10
    }
  });
  if(ctx?.anchors){
    for(const n of spine){
      const g=layout.nodes.get(n.id);
      if(g)ctx.anchors.set(`${block.id}:spine:${n.id}`,{x:g.cx,y:g.cy,bounds:g.bounds,blockId:block.id,kind:'spine-node',objectId:n.id});
    }
  }

  // Semantic ranges are resolved *after* layout through Selection ABI 1.1.
  // The selection layer sees only normalized Layout ABI geometry, never raw
  // d3-flextree/Graphviz coordinates. A subtree is just one resolver over the
  // same generic Selection -> Geometry -> Envelope pipeline.
  const envelopeDiagnostics=[];
  const rangeEntries=[];
  const rangeContainer={x1:x+12,y1:y+70,x2:x+w-12,y2:y+h-44};
  const nestedCfg=block.nested_scope??{};
  const deferNestedCallouts=hasNestedScopeHints&&nestedCfg.callout_layout!=='legacy-boundary';
  for(const rec of block.receivers??[]){
    // Range membership is semantic input, independent of the branch used to
    // draw the receiver silhouette. Nested proof scopes are compiled jointly
    // after Selection ABI resolution so their contours can be ordered rather
    // than independently crossing in shared regions.
    const localRootId=`${rec.id}::${rec.root??receiverTopology(rec).nodes[0].id}`;
    const rangeSelection=rec.range?.selection??{kind:'subtree',root:localRootId};
    const selection=resolveSelection(layout,{id:`receiver-range:${rec.id}`,...rangeSelection,meta:{...(rangeSelection.meta??{}),receiver:rec.id}});
    // Selection answers only "which semantic objects?". Depiction intent answers
    // "how should that selection read?". Quantitative subtree scopes are
    // regions by default, but the two contracts stay independent.
    const depiction=resolveDepictionIntent(selection,{
      family:rec.range?.depiction?.family??'region',
      role:rec.range?.depiction?.role??'quantitative-scope',
      label:rec.size_label??'',
      presentation:rec.range?.depiction?.presentation??{}
    });
    if(depiction.family!=='region')throw new Error(`spine_receivers nested range ${rec.id}: depiction family ${depiction.family} is incompatible with nested region compositor`);
    const geometry=collectSelectionGeometry(selection,layout,{nodePadding:Number(rec.range?.node_padding??2),edgePadding:Number(rec.range?.edge_padding??2.5)});
    const selectedNodes=new Set(selection.nodeIds),selectedEdges=new Set(selection.edgeIds);
    // Selected node/edge geometry is already in `geometry`; add every other
    // visible graph primitive so an outside label can never cover a sibling
    // node or an unselected branch.
    const avoidBounds=[
      ...[...layout.nodes].filter(([id])=>!selectedNodes.has(id)).map(([,n])=>n.bounds),
      ...[...layout.edges].filter(([id])=>!selectedEdges.has(id)).map(([,e])=>e.bounds)
    ];
    const labelCfg=rec.range?.label??{};
    rangeEntries.push({
      id:rec.id,selection,geometry,depiction,options:{
        family:rec.range?.family??(geometry.attachment?'open_envelope':'smooth_envelope'),
        depictionFamily:depiction.family,
        padding:Number(rec.range?.padding??9),
        closingRadius:Number(rec.range?.closing_radius??24),
        maxClosingRadius:Number(rec.range?.max_closing_radius??30),
        gridStep:Number(rec.range?.grid_step??2.5),
        simplifyTolerance:Number(rec.range?.simplify_tolerance??3.2),
        smoothingPasses:Number(rec.range?.smoothing_passes??2),
        maxAreaGainRatio:Number(rec.range?.max_area_gain_ratio??2.10),
        gapLength:Number(rec.range?.gap_length??20),
        label:deferNestedCallouts?'':(rec.size_label??''),
        calloutLabel:rec.size_label??'',
        callout:{
          side:labelCfg.side??rec.range?.label_side??'auto',
          width:Number(rec.range?.label_width??64),
          height:26,
          fill:rec.range?.label_fill??T.tealSoft,
          text:rec.range?.label_text??T.teal,
          leaderStroke:labelCfg.leader_stroke??rec.range?.leader_stroke??null,
          leaderWidth:Number(labelCfg.leader_width??rec.range?.leader_width??1.2)
        },
        labelWidth:Number(rec.range?.label_width??64),
        stroke:rec.range?.stroke??'#5aa68f',
        strokeWidth:Number(rec.range?.stroke_width??1.45),
        strokeOpacity:Number(rec.range?.stroke_opacity??.72),
        dash:rec.range?.dash??'6 6',
        fill:rec.range?.fill??'#9fd8c5',
        fillOpacity:Number(rec.range?.fill_opacity??.055),
        labelFill:rec.range?.label_fill??T.tealSoft,
        labelText:rec.range?.label_text??T.teal,
        labelPlacement:labelCfg.placement??rec.range?.label_placement??'auto',
        labelSide:labelCfg.side??rec.range?.label_side??'auto',
        labelOffset:Number(labelCfg.offset??rec.range?.label_offset??18),
        leader:labelCfg.leader??rec.range?.leader??'straight',
        leaderStroke:labelCfg.leader_stroke??rec.range?.leader_stroke??null,
        leaderWidth:Number(labelCfg.leader_width??rec.range?.leader_width??1.2),
        avoidBounds,containerBounds:rangeContainer
      }
    });
  }
  const family=buildNestedScopeEnvelopes(rangeEntries,{
    familyId:block.id??'nested-scope-family',
    minGap:Number(nestedCfg.min_gap??5),
    maxNestedPadding:Number(nestedCfg.max_padding??8),
    normalizePadding:nestedCfg.normalize_padding!==false,
    containerBounds:rangeContainer
  });
  // Compose the whole laminar family as one visual system. Shared descendant
  // regions use one contour trunk; fill compositing is independently selectable
  // reappear where their delta geometry genuinely diverges from the inner
  // scope. Labels/leaders remain individually owned by each range.
  const spineGuide=spine.map(n=>{const g=layout.nodes.get(n.id);return g?{id:n.id,x:g.cx,y:g.cy,bounds:g.bounds}:null;}).filter(Boolean);
  const compositor=composeNestedScopeFamily(rangeEntries,family,{
    familyId:block.id??'nested-scope-family',
    sharedBoundaryDistance:Number(nestedCfg.shared_boundary_distance??18),
    deltaInfluenceDistance:Number(nestedCfg.delta_influence_distance??30),
    containerBounds:rangeContainer,
    spineGuide,
    spineAware:nestedCfg.spine_aware!==false,
    railBaseOffset:Number(nestedCfg.rail_offset??32),
    railMargin:Number(nestedCfg.rail_margin??8),
    railMaxOffset:Number(nestedCfg.rail_max_offset??58),
    railInfluenceDistance:Number(nestedCfg.rail_influence_distance??72),
    minDeltaRunLength:Number(nestedCfg.min_delta_run_length??22),
    mergeGapLength:Number(nestedCfg.merge_gap_length??15),
    maxJoinDistance:nestedCfg.max_join_distance==null?null:Number(nestedCfg.max_join_distance),
    fillComposite:nestedCfg.fill_composite??'delta-ring',
    layerFillOpacity:nestedCfg.layer_fill_opacity==null?null:Number(nestedCfg.layer_fill_opacity),
    fillBlendMode:nestedCfg.fill_blend_mode??'normal',
    calloutLayout:nestedCfg.callout_layout??'semantic-global',
    calloutClearance:Number(nestedCfg.callout_clearance??6),
    calloutGridStep:Number(nestedCfg.callout_grid_step??24),
    calloutMinLeaderLength:Number(nestedCfg.callout_min_leader_length??34),
    calloutLaneGap:Number(nestedCfg.callout_lane_gap??18),
    calloutLaneStep:Number(nestedCfg.callout_lane_step??34)
  });
  under+=compositor.underlaySvg;
  if(compositor.diagnostics.calloutsOwned){leadersSvg+=compositor.connectorSvg??'';labelsSvg+=compositor.overlaySvg??'';}
  for(const rec of block.receivers??[]){
    const env=family.envelopes.get(rec.id);if(!env)continue;
    if(!compositor.diagnostics.calloutsOwned){leadersSvg+=env.connectorSvg;labelsSvg+=env.overlaySvg;}
    envelopeDiagnostics.push({...env.diagnostics,compositor:compositor.diagnostics});
  }

  // The renderer consumes normalized EdgeGeometry only. It never asks which
  // layout engine produced the path.
  for(const e of layout.edges.values()){
    const isSpine=e.meta.kind==='spine';
    if(isSpine){
      edgesSvg+=svgPath(e.pathD,{stroke:'#e4ebf5',w:10,opacity:1});
      edgesSvg+=svgPath(e.pathD,{stroke:T.navy,w:4.1,opacity:.98});
    }else edgesSvg+=svgPath(e.pathD,{stroke:T.teal2,w:Number(e.strokeWidth??2.25),opacity:.96});
  }

  for(const n of nodes){
    const p=layout.nodes.get(n.id);if(!p)continue;
    if(n.kind==='spine'){
      const [vw,vh]=n.visualSize??[34,34],bx=p.cx-vw/2,by=p.cy-vh/2,isRound=Math.abs(vw-vh)<4;
      if(n.focus){
        if(isRound)nodesSvg+=`<circle cx="${p.cx}" cy="${p.cy}" r="${Math.max(vw,vh)/2+9}" fill="${T.violetSoft}" stroke="none"/>`;
        else nodesSvg+=rr(bx-8,by-7,vw+16,vh+14,{r:(vh+14)/2,fill:T.violetSoft,stroke:'none',sw:0});
        if(isRound)nodesSvg+=circle(p.cx,p.cy,Math.max(vw,vh)/2,{fill:T.violet,stroke:'#5741b0',sw:2.6});
        else nodesSvg+=rr(bx,by,vw,vh,{r:vh/2,fill:T.violet,stroke:'#5741b0',sw:2.6});
        nodesSvg+=renderRichTextBox(n.label,{x:bx+4,y:by+3,w:vw-8,h:vh-6},{size:n.labelFontSize??20,minSize:10,maxSize:n.labelFontSize??20,weight:800,fill:'#fff',defaultMathMode:'node'}).svg;
      }else{
        if(isRound)nodesSvg+=circle(p.cx,p.cy,Math.max(vw,vh)/2,{fill:'#fff',stroke:T.navy,sw:2.5});
        else nodesSvg+=rr(bx,by,vw,vh,{r:vh/2,fill:'#fff',stroke:T.navy,sw:2.5});
        nodesSvg+=renderRichTextBox(n.label,{x:bx+4,y:by+3,w:vw-8,h:vh-6},{size:n.labelFontSize??16,minSize:9,maxSize:n.labelFontSize??16,weight:760,fill:T.navy,defaultMathMode:'node'}).svg;
      }
    }else{
      const leaf=!(layout.capabilities.tree?.children.get(n.id)?.length);
      nodesSvg+=circle(p.cx,p.cy,leaf?5.8:6.6,{fill:leaf?'#fff':'#f2faf6',stroke:T.teal2,sw:leaf?1.9:2.1});
    }
  }

  s+=under+leadersSvg+edgesSvg+nodesSvg+labelsSvg;
  const capY=y+h-20;
  if(block.caption_top)s+=txt(x+28,capY,block.caption_top,{size:13,weight:650,fill:'#5146a8'});
  if(block.caption_bottom)s+=txt(x+w-28,capY,block.caption_bottom,{size:14,weight:800,fill:T.violet,anchor:'end'});
  return `<g data-layout-abi="${layout.abiVersion}" data-selection-abi="${SELECTION_ABI_VERSION}" data-selection-count="${envelopeDiagnostics.length}" data-depiction-intent-version="${DEPICTION_INTENT_VERSION}" data-nested-scope-optimizer="${family.diagnostics.nested?'active':'inactive'}" data-nested-scope-compositor="${compositor.diagnostics.nested?'semantic-boundary-graph':'independent'}" data-region-geometry="${envelopeDiagnostics.every(d=>d.geometryMode==='mesoscopic-region')?'mesoscopic':'mixed'}" data-tree-layout="unified-graph-abi" data-tree-shape="single-rooted-tree">${s}</g>`;
}

function cardBase(z,accent,title,index){let s=rr(z.x,z.y,z.w,z.h,{r:22,fill:T.paper,stroke:'#dfe5ee',sw:1.1});const step=String(index??'');s+=`<circle cx="${z.x+32}" cy="${z.y+32}" r="16" fill="${accent}"/>`;s+=txt(z.x+32,z.y+38,step,{size:step.length>1?12:16,weight:800,fill:'#fff',anchor:'middle'});s+=txt(z.x+58,z.y+39,title,{size:18,weight:780,fill:T.text});return s;}
function renderMonotone(block,z){
  let s=cardBase(z,T.amber,block.heading??'单调序列',block.step??1);
  const items=block.items??['a₁','a₂','…'],y=z.y+80,gap=12,bw=(z.w-54-gap*(items.length-1))/Math.max(1,items.length);
  for(let i=0;i<items.length;i++){const bx=z.x+27+i*(bw+gap);s+=rr(bx,y,bw,42,{r:11,fill:'#fff',stroke:'#ccd7e6',sw:1.4});s+=txt(bx+bw/2,y+27,items[i],{size:18,weight:760,fill:T.navy,anchor:'middle',family:'Noto Serif CJK SC, serif',italic:true});if(i+1<items.length){const ax=bx+bw+3,ay=y+21;s+=svgLine(ax,ay,ax+gap-3,ay,{stroke:T.amber,w:2});s+=`<path d="M ${ax+gap-5} ${ay-4} L ${ax+gap} ${ay} L ${ax+gap-5} ${ay+4}" fill="none" stroke="${T.amber}" stroke-width="2"/>`;}}
  if(block.caption)s+=txt(z.x+27,z.y+145,block.caption,{size:15,weight:650,fill:T.muted});
  if(block.conclusion_tex)s+=mathFO(z.x+z.w-142,z.y+128,112,48,block.conclusion_tex,{color:T.amber});
  return s;
}

function arrowHead(x,y,{color=T.amber,size=4}={}){return `<path d="M ${x-size} ${y-size} L ${x} ${y} L ${x-size} ${y+size}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;}
function renderOrderedStructure(block,z,index=1){
  const model=normalizeOrderedStructure(block),title=block.heading??'有序结构与计数';
  let s=cardBase(z,T.amber,title,index);
  if(block.context_note)s+=txt(z.x+27,z.y+65,block.context_note,{size:12,weight:620,fill:T.muted});
  const evidenceTop=z.y+(block.context_note?70:58),evidenceHeight=block.context_note?22:28;
  const texEvidence=model.evidence.filter(e=>e.tex);
  if(texEvidence.length){
    const ev=texEvidence[0];
    s+=`<g data-evidence-id="${E(ev.id)}" data-evidence-relation="${E(ev.relation)}" data-evidence-members="${E(ev.members.join(' '))}">`;
    s+=mathFO(z.x+27,evidenceTop,z.w-54,evidenceHeight,ev.tex,{color:T.amber,align:'center'});
    s+='</g>';
  }else if(model.evidence[0]){const ev=model.evidence[0],label=richTextIsEmpty(ev.label)?normalizeRichText(ev.relation):ev.label;s+=txt(z.x+27,evidenceTop+17,label,{size:12,weight:720,fill:T.amber});}

  // The backbone is context, not the counted object.  It deliberately includes
  // target/landmark items that may be excluded from the aggregate count.
  const band={x:z.x+38,y:z.y+99,w:z.w-76,h:34},g=layoutOrderedStructure(model,band),cy=g.context.y;
  s+=`<g data-ordered-structure-abi="${ORDERED_STRUCTURE_ABI_VERSION}" data-ordered-structure-id="${E(model.id)}" data-aggregate-source="${E(model.aggregate.sourceKind)}" data-aggregate-result="${E(richTextToPlain(model.aggregate.resultTex))}" data-context-count="${model.diagnostics.contextItemCount}" data-counted-count="${model.diagnostics.countedItemCount}">`;
  s+=svgLine(g.context.x1,cy,g.context.x2,cy,{stroke:'#c9d4e2',w:2.2});
  const counted=new Set(model.aggregate.sourceIds),targetAnchorId=model.aggregate.target?.anchorItem??null;
  for(const it of g.items){
    if(it.kind==='ellipsis'){
      s+=txt(it.x,cy+5,it.label,{size:19,weight:760,fill:T.faint,anchor:'middle',family:'Noto Serif CJK SC, serif'});
      continue;
    }
    const isCounted=counted.has(it.id),isTarget=it.id===targetAnchorId;
    const stroke=isTarget?T.teal:isCounted?T.amber:T.navy,fill=isTarget?T.tealSoft:isCounted?T.amberSoft:'#fff',r=isTarget?8:isCounted?7:6.5;
    s+=`<g data-ordered-item-id="${E(it.id)}" data-ordered-item-role="${E(it.role??'')}" data-counted-member="${isCounted?'true':'false'}" data-target-anchor="${isTarget?'true':'false'}">`;
    s+=circle(it.x,cy,r,{fill,stroke,sw:isTarget?2.4:isCounted?2.1:1.8});
    s+=txt(it.x,cy-13,it.label,{size:isTarget?15:14,weight:isTarget?820:760,fill:stroke,anchor:'middle',family:'Noto Serif CJK SC, serif',italic:true});
    s+='</g>';
  }

  // The aggregate bracket covers only the semantic counted selection.  Context
  // landmarks such as a semantic target remain visible on the same backbone but
  // are intentionally outside this bracket.
  const by=cy+27,mid=(g.aggregate.x1+g.aggregate.x2)/2;
  s+=`<g data-aggregate-id="${E(g.aggregate.id)}" data-aggregate-span="${E(g.aggregate.sourceKind)}" data-aggregate-evidence="${E(g.aggregate.evidence.join(' '))}" data-counted-source-ids="${E(g.aggregate.sourceIds.join(' '))}">`;
  const bracketX1=g.aggregate.x1-5,bracketX2=g.aggregate.x2+5;
  s+=svgPath(`M ${bracketX1} ${by-6} L ${bracketX1} ${by} L ${bracketX2} ${by} L ${bracketX2} ${by-6}`,{stroke:T.amber,w:1.55,opacity:.82});
  s+=txt(mid,by-8,g.aggregate.label,{size:11,weight:680,fill:T.muted,anchor:'middle'});
  s+=mathFO(mid-38,by+2,76,28,g.aggregate.resultTex,{color:T.amber,align:'center'});

  // A semantic target is separate from the counted source.  Anchor it to its
  // context item, then route the counted result toward the target.  This makes
  // a counted source may point to a distinct semantic target without counting the
  // target itself.
  const target=g.aggregate.target;
  if(target?.anchorPoint){
    const tx=target.anchorPoint.x,targetMeasure=measureRichText(target.label,{size:12,weight:760,defaultMathMode:'chip'}),tw=Math.max(66,targetMeasure.width+24),th=Math.max(25,targetMeasure.height+10),ty=by+2,tbx=clamp(tx-tw/2,z.x+12,z.x+z.w-tw-12);
    s+=`<g data-aggregate-target-id="${E(target.id)}" data-aggregate-target-anchor="${E(target.anchorItem??'')}" data-aggregate-target-relation="${E(richTextToPlain(target.relation))}">`;
    s+=svgLine(tx,cy+9,tx,ty-2,{stroke:T.teal,w:1.25,opacity:.62,dash:'3 4'});
    s+=rr(tbx,ty,tw,th,{r:10,fill:T.tealSoft,stroke:'#b9dfcf',sw:1});
    s+=txt(tbx+tw/2,ty+17,target.label,{size:12,weight:760,fill:T.teal,anchor:'middle',family:'STIX Two Math, Noto Serif CJK SC, serif',italic:true});
    const startX=bracketX2+7,arrowY=ty+th/2,endX=tbx-6;
    if(endX-startX>12){s+=svgLine(startX,arrowY,endX-3,arrowY,{stroke:T.amber,w:1.55,opacity:.88});s+=arrowHead(endX,arrowY,{color:T.amber,size:3.2});const rel=target.relation??'';s+=txt((startX+endX)/2,arrowY-5,rel,{size:9,weight:700,fill:T.amber,anchor:'middle'});}
    s+='</g>';
  }
  s+='</g></g>';
  return s;
}
function renderOrderedAxisCard(block,z,index=1){
  const title=block.heading??'有序轴';
  let s=cardBase(z,T.amber,title,index);
  if(block.context_note)s+=txt(z.x+27,z.y+63,block.context_note,{size:12,weight:620,fill:T.muted});
  const top=Number(block.layout?.axis_top??(block.context_note?72:56)),axisBounds={x:z.x+34,y:z.y+top,w:z.w-68,h:Math.max(96,z.h-top-14)};
  const rendered=renderOrderedAxis(block.axis??block,axisBounds,{theme:{axisStroke:'#64748b'}});
  s+=rendered.svg;
  return `<g data-composition-block-kind="ordered-axis" data-ordered-axis-abi="${ORDERED_AXIS_ABI_VERSION}" data-axis-selection-abi="${AXIS_SELECTION_ABI_VERSION}">${s}</g>`;
}

function renderDoubling(block,z,index=2,ctx=null){
  let s=cardBase(z,T.teal,block.heading??'几何增长',index);
  if(block.caption)s+=txt(z.x+27,z.y+72,block.caption,{size:13,weight:600,fill:T.muted});
  const labs=block.labels??[],keys=block.stage_keys??block.stageKeys??[],stageIds=block.stage_ids??block.stageIds??labs.map((_,i)=>`stage-${i}`),alignRefs=block.align_to_anchors??block.alignToAnchors??[],cols=block.fills??['#eaf7f2'],cs=block.colors??[T.teal];
  const aligned=alignRefs.length===labs.length&&alignRefs.every(ref=>ctx?.anchors?.has(ref));
  if(aligned){
    const rowH=38,chipX=z.x+98,chipW=Math.max(150,z.w-222),keyX=z.x+62,arrowX=z.x+z.w-55;
    const minRowY=z.y+104,maxRowY=z.y+z.h-94;
    const corrStyle=block.correspondence_style??block.correspondenceStyle??{};
    const corrWidth=Number(corrStyle.width??1.0),corrOpacity=Number(corrStyle.opacity??.46),corrDash=String(corrStyle.dash??'');
    const corrColors=block.correspondence_colors??block.correspondenceColors??['#c9892b','#4e9d79','#6f96d7','#9b7bdc'];
    const sourcePad=Number(corrStyle.source_pad??3),targetX=z.x+4,curveA=Number(corrStyle.source_curve_ratio??.42),curveB=Number(corrStyle.target_curve_ratio??.24);
    const endpointRadius=Number(corrStyle.endpoint_radius??2.2);
    const centers=[];
    for(let i=0;i<labs.length;i++){
      const source=ctx.anchors.get(alignRefs[i]);
      const cy=clamp(source.y,minRowY+rowH/2,maxRowY-rowH/2),ry=cy-rowH/2,fill=cols[i%cols.length],color=cs[i%cs.length];
      centers.push(cy);
      // Proof-critical cross-panel identity must be visible as an actual
      // source->target relation. Alignment is retained as support, while the
      // connector itself stays below the native tree in visual salience.
      const corrColor=corrColors[i%corrColors.length],sourceX=Number(source.bounds?.x2??source.x)+sourcePad,sourceY=Number(source.y),span=Math.max(1,targetX-sourceX);
      const c1x=sourceX+Math.min(150,span*Math.max(.12,Math.min(.72,curveA))),c2x=targetX-Math.min(95,span*Math.max(.08,Math.min(.55,curveB)));
      const corrPath=`M ${sourceX} ${sourceY} C ${c1x} ${sourceY}, ${c2x} ${cy}, ${targetX} ${cy}`;
      s+=`<g data-correspondence-stage-id="${E(stageIds[i])}" data-correspondence-edge-id="${E(stageIds[i])}" data-correspondence-source-anchor="${E(alignRefs[i])}" data-correspondence-aligned-y="${cy}" data-correspondence-stroke-width="${corrWidth}" data-correspondence-opacity="${corrOpacity}">`;
      s+=svgPath(corrPath,{stroke:corrColor,w:corrWidth,opacity:corrOpacity,dash:corrDash});
      s+=circle(sourceX,sourceY,endpointRadius,{fill:corrColor,stroke:'#fff',sw:.7});
      s+=circle(targetX,cy,endpointRadius+0.2,{fill:'#fff',stroke:corrColor,sw:.95});
      if(keys[i])s+=mathFO(keyX-32,cy-13,64,26,keys[i],{color:corrColor,align:'center',size:12});
      s+=rr(chipX,ry,chipW,rowH,{r:11,fill,stroke:'#c7e5da',sw:1});
      s+=mathFO(chipX+6,ry+2,chipW-12,rowH-4,labs[i],{color,align:'center',size:16});
      s+='</g>';
      if(ctx?.anchors)ctx.anchors.set(`${block.id}:stage:${stageIds[i]}`,{x:chipX,y:cy,bounds:{x1:chipX,y1:ry,x2:chipX+chipW,y2:ry+rowH,cx:chipX+chipW/2,cy},blockId:block.id,kind:'doubling-stage',objectId:stageIds[i]});
    }
    if(centers.length>1){
      const top=Math.min(...centers),bottom=Math.max(...centers);
      s+=svgLine(arrowX,bottom-9,arrowX,top+9,{stroke:T.teal,w:1.6,opacity:.8});
      s+=`<path d="M ${arrowX-4} ${top+13} L ${arrowX} ${top+7} L ${arrowX+4} ${top+13}" fill="none" stroke="${T.teal}" stroke-width="1.6"/>`;
      s+=txt(arrowX-8,(top+bottom)/2+4,block.transition_label??'每层 ×2',{size:11,weight:720,fill:T.teal,anchor:'end'});
    }
    const proofY=z.y+z.h-66;
    if(block.derivation_tex)s+=mathFO(z.x+27,proofY-4,Math.max(190,z.w-245),38,block.derivation_tex,{color:T.teal,align:'left',size:14});
    if(block.ceiling_tex)s+=mathFO(z.x+z.w-212,proofY-26,180,28,block.ceiling_tex,{color:T.navy,align:'center',size:12});
    if(block.conclusion_tex)s+=mathFO(z.x+z.w-190,proofY+2,158,34,block.conclusion_tex,{color:T.teal,align:'center',size:16});
    return `<g data-doubling-layout="correspondence-aligned" data-object-level-correspondence="true">${s}</g>`;
  }
  const gap=10,y=z.y+(keys.length?112:96),bw=labs.length?(z.w-54-gap*(labs.length-1))/labs.length:0;
  for(let i=0;i<labs.length;i++){
    const bx=z.x+27+i*(bw+gap),fill=cols[i%cols.length],color=cs[i%cs.length];
    s+=`<g data-correspondence-stage-id="${E(stageIds[i])}">`;
    if(keys[i])s+=mathFO(bx,y-24,bw,22,keys[i],{color:T.navy,align:'center',size:11});
    s+=rr(bx,y,bw,40,{r:11,fill,stroke:'none',sw:0});
    s+=mathFO(bx+5,y+3,bw-10,34,labs[i],{color});
    if(i+1<labs.length)s+=txt(bx+bw+gap/2,y+25,'→',{size:16,weight:800,fill:T.faint,anchor:'middle'});
    s+='</g>';
  }
  const infoY=y+58;
  if(block.transition_label)s+=txt(z.x+27,infoY,block.transition_label,{size:13,weight:700,fill:T.muted});
  if(block.ceiling_tex)s+=mathFO(z.x+z.w-178,infoY-18,146,32,block.ceiling_tex,{color:T.navy,align:'center',size:13});
  const proofY=infoY+30;
  if(block.derivation_tex)s+=mathFO(z.x+27,proofY-18,Math.max(180,z.w-250),42,block.derivation_tex,{color:T.teal,align:'left',size:15});
  if(block.conclusion_tex)s+=mathFO(z.x+z.w-190,proofY-18,158,42,block.conclusion_tex,{color:T.teal,align:'center',size:17});
  return s;
}

function renderFinal(block,z,index=3){
  let s=rr(z.x,z.y,z.w,z.h,{r:22,fill:'#f2faf6',stroke:'#b9dfcf',sw:1.2});
  const step=String(index??3);s+=`<circle cx="${z.x+32}" cy="${z.y+31}" r="16" fill="${T.teal}"/>`;
  s+=txt(z.x+32,z.y+37,step,{size:step.length>1?12:16,weight:800,fill:'#fff',anchor:'middle'});
  s+=txt(z.x+58,z.y+38,block.heading??'结论',{size:18,weight:780,fill:T.text});
  let top=z.y+58;
  if(block.caption){s+=txt(z.x+27,top+16,block.caption,{size:12,weight:620,fill:T.muted});top+=26;}
  const notes=block.factor_notes??block.factorNotes??[];
  if(notes.length){const gap=8,bw=(z.w-54-gap*(notes.length-1))/notes.length;for(let i=0;i<notes.length;i++){const bx=z.x+27+i*(bw+gap);s+=rr(bx,top,bw,34,{r:10,fill:'#e7f5ef',stroke:'none',sw:0});s+=renderRichTextBox(notes[i],{x:bx+5,y:top+3,w:bw-10,h:28},{size:11,minSize:8,maxSize:11,weight:700,fill:T.teal,defaultMathMode:'label'}).svg;}top+=42;}
  const finalContent=block.content??(block.tex?normalizeRichText({kind:'math',tex:String(block.tex),mode:'display'}):null);
  if(finalContent)s+=renderRichTextBox(finalContent,{x:z.x+25,y:top,w:z.w-50,h:Math.max(54,z.y+z.h-top-18)},{size:27,minSize:16,maxSize:29,weight:650,fill:'#155b49',defaultMathMode:'display'}).svg;
  return s;
}
function renderGenericGraph(block,z){
  let s=rr(z.x,z.y,z.w,z.h,{r:22,fill:T.paper,stroke:'#dfe5ee',sw:1.1});
  const normalizedNodes=(block.nodes??[]).map(n=>{
    const content=n.label??n.content??n.id,fontSize=Number(n.text_size??13),m=measureRichText(content,{size:fontSize,weight:Number(n.text_weight??700),defaultMathMode:'node'}),vw=Math.max(24,Number(n.visualSize?.[0]??m.width+16)),vh=Math.max(24,Number(n.visualSize?.[1]??m.height+12));
    return{...n,label:content,richMetrics:m,visualSize:[vw,vh],size:n.size??[vw+10,Math.max(46,vh+20)]};
  });
  const graph={nodes:normalizedNodes,edges:(block.edges??[]).map((e,i)=>({id:e.id??`edge:${i}`,...e})),topology:block.topology,root:block.root,layout_engine:block.layout_engine};
  const layout=layoutGraph(graph,{x:z.x+30,y:z.y+48,w:z.w-60,h:z.h-78},{backend:block.layout_engine,root:block.root,orientation:block.rankdir??'TB',tree:{nodeSize:[18,68],spacing:14,breadthStretch:1.2,depthStretch:1.2,padding:10},dag:{rankdir:block.rankdir??'TB',padding:8}});
  for(const e of layout.edges.values())s+=svgPath(e.pathD,{stroke:T.navy,w:2});
  for(const n of normalizedNodes){const q=layout.nodes.get(n.id);if(!q)continue;const [vw,vh]=n.visualSize,bx=q.cx-vw/2,by=q.cy-vh/2,round=(n.shape??'auto')==='circle'||((n.shape??'auto')==='auto'&&Math.abs(vw-vh)<4);if(round)s+=circle(q.cx,q.cy,Math.max(vw,vh)/2,{fill:n.fill??'#fff',stroke:n.stroke??T.navy,sw:Number(n.stroke_width??2)});else s+=rr(bx,by,vw,vh,{r:Number(n.radius??Math.min(12,vh/2)),fill:n.fill??'#fff',stroke:n.stroke??T.navy,sw:Number(n.stroke_width??2)});s+=renderRichTextBox(n.label,{x:bx+5,y:by+3,w:vw-10,h:vh-6},{size:Number(n.text_size??13),minSize:8,maxSize:Number(n.text_size??13),weight:Number(n.text_weight??700),fill:n.text_fill??T.navy,defaultMathMode:'node'}).svg;}
  if(block.heading)s+=txt(z.x+24,z.y+32,block.heading,{size:18,weight:760,fill:T.text});
  return `<g data-layout-abi="${layout.abiVersion}" data-layout-topology="${layout.metadata.topology}" data-layout-engine="${layout.metadata.engine}" data-node-content="rich-text">${s}</g>`;
}
function renderBlock(block,z,index=1,ctx=null){
  if(block.kind==='ordered_axis')return renderOrderedAxisCard(block,z,block.step??index);
  if(block.kind==='ordered_structure')return renderOrderedStructure(block,z,block.step??index);
  if(block.kind==='monotone')return renderMonotone(block,z);
  if(block.kind==='doubling')return renderDoubling(block,z,block.step??index,ctx);
  if(block.kind==='formula_result')return renderFinal(block,z,block.step??index);
  if(block.kind==='graph')return renderGenericGraph(block,z);
  if(block.kind==='spine_receivers')return renderSpineReceivers(block,z,ctx);
  throw new Error(`unsupported block kind ${block.kind}`);
}

export function validateSpec(spec){
  if(spec?.version!=='2.0')throw new Error('Visual v2 spec requires version "2.0"');
  if(!spec.meta?.title)throw new Error('meta.title required');
  if(!Array.isArray(spec.blocks)||!spec.blocks.length)throw new Error('blocks required');
  const ids=new Set();for(const b of spec.blocks){if(!b.id||ids.has(b.id))throw new Error(`duplicate/missing block id ${b.id}`);ids.add(b.id);}
  const hero=spec.blocks.find(b=>b.zone==='hero');if(!hero)throw new Error('one hero-zone block is required');
  if(hero.kind==='spine_receivers'){
    const sp=new Set((hero.spine??[]).map(n=>n.id));for(const r of hero.receivers??[])if(!sp.has(r.attach))throw new Error(`receiver ${r.id} attaches to unknown spine node ${r.attach}`);
  }
  if(spec.blocks.filter(b=>b.zone==='feature').length>1)throw new Error('composition supports at most one feature-zone block');
  for(const b of spec.blocks){if(b.kind==='ordered_structure')normalizeOrderedStructure(b);if(b.kind==='ordered_axis')normalizeOrderedAxis(b.axis??b);}
  return spec;
}

export function compile(spec){
  validateSpec(spec);
  const canvas={width:Number(spec.canvas?.width??1400),height:Number(spec.canvas?.height??900),background:spec.canvas?.background??T.bg};
  const Z=zoneLayout(canvas,spec),ctx={anchors:new Map()};let body='';
  body+=txt(Z.title.x,Z.title.y+31,spec.meta.title,{size:30,weight:820,fill:T.text});
  if(spec.meta.subtitle){const subtitle=normalizeRichText({kind:'rich_text',runs:[{kind:'text',text:'· '},...normalizeRichText(spec.meta.subtitle).runs]});body+=txt(Z.title.x+Math.min(340,richTextToPlain(spec.meta.title).length*18+16),Z.title.y+31,subtitle,{size:20,weight:660,fill:T.muted});}
  body+=rr(Z.thesis.x,Z.thesis.y,Z.thesis.w,Z.thesis.h,{r:20,fill:T.navySoft,stroke:'none',sw:0});
  const thesisContent=spec.thesis??normalizeRichText({kind:'math',tex:String(spec.thesis_tex??''),mode:'display'});
  if(spec.thesis_note){body+=renderRichTextBox(thesisContent,{x:Z.thesis.x+24,y:Z.thesis.y+2,w:Z.thesis.w-48,h:48},{size:27,minSize:18,maxSize:27,fill:T.navy,defaultMathMode:'display'}).svg;body+=txt(Z.thesis.x+Z.thesis.w/2,Z.thesis.y+68,spec.thesis_note,{size:12,weight:650,fill:T.muted,anchor:'middle'});}else body+=renderRichTextBox(thesisContent,{x:Z.thesis.x+24,y:Z.thesis.y+6,w:Z.thesis.w-48,h:Z.thesis.h-12},{size:30,minSize:18,maxSize:30,fill:T.navy,defaultMathMode:'display'}).svg;

  const feature=spec.blocks.find(b=>b.zone==='feature');
  if(feature)body+=`<g data-composition-zone="feature" data-block-id="${E(feature.id)}">${renderBlock(feature,Z.feature,feature.step??1,ctx)}</g>`;

  const hero=spec.blocks.find(b=>b.zone==='hero');
  if(hero)body+=`<g data-composition-zone="hero" data-block-id="${E(hero.id)}">${renderBlock(hero,Z.hero,hero.step??1,ctx)}</g>`;

  const right=spec.blocks.filter(b=>b.zone?.startsWith('right_')).sort((a,b)=>({right_top:0,right_middle:1,right_bottom:2}[a.zone]??9)-({right_top:0,right_middle:1,right_bottom:2}[b.zone]??9));
  const rz=stackZones(Z.right,right,Number(spec.composition?.right_gap??18));
  right.forEach((b,i)=>{body+=`<g data-composition-zone="${E(b.zone)}" data-block-id="${E(b.id)}">${renderBlock(b,rz[i],b.step??(i+1+(feature?1:0)),ctx)}</g>`;});

  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${canvas.width}" height="${canvas.height}" viewBox="0 0 ${canvas.width} ${canvas.height}" role="img" aria-label="${E(richTextToPlain(spec.meta.title))}" data-rich-text-abi="${RICH_TEXT_ABI_VERSION}" style="background:${canvas.background};text-rendering:geometricPrecision;shape-rendering:geometricPrecision"><defs>${arrowMarker()}</defs><rect width="100%" height="100%" fill="${canvas.background}"/>${body}</svg>`;
  const html=`<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:${canvas.background};overflow:hidden}.math-fallback{font-family:STIX Two Math,Times New Roman,serif;font-style:italic;color:${T.text}}svg{display:block}</style></head><body>${svg}<script>document.fonts.ready.then(()=>{document.documentElement.dataset.visualReady='true';const svg=document.querySelector('svg');const texts=[...svg.querySelectorAll('text')];const overlap=[];for(let i=0;i<texts.length;i++){const a=texts[i].getBBox();for(let j=i+1;j<texts.length;j++){const b=texts[j].getBBox();if(!(a.x+a.width+2<b.x||b.x+b.width+2<a.x||a.y+a.height+2<b.y||b.y+b.height+2<a.y))overlap.push([i,j]);}}window.__VISUAL_DIAGNOSTICS__={status:'valid',text_overlap_pairs:overlap.length,engine:'layout-abi-1.0+selection-abi-${SELECTION_ABI_VERSION}+depiction-intent-${DEPICTION_INTENT_VERSION}+ordered-axis-${ORDERED_AXIS_ABI_VERSION}+rich-text-${RICH_TEXT_ABI_VERSION}+semantic-composition',layout_abi:'1.0',selection_abi:'${SELECTION_ABI_VERSION}',depiction_intent:'${DEPICTION_INTENT_VERSION}',ordered_axis_abi:'${ORDERED_AXIS_ABI_VERSION}',version:'2.3.6'};});</script></body></html>`;
  return{canvas,svg,html,diagnostics:{version:'2.3.6',featureBlock:feature?.id??null,compositionSource:feature?'scene-spec':'default-zones'}};
}
