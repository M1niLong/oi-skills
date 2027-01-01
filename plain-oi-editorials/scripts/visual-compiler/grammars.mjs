import {TOKENS} from './tokens.mjs';
import {layoutTree, bboxOfPoints, expandBox, unionBoxes, smoothEnvelopePath, roundedRectPath, cubicRoute, endpointOnBox} from './geometry.mjs';

const textMark=(id,text,x,y,extra={})=>({id,kind:'text',text,x,y,...extra});
const mathMark=(id,tex,x,y,extra={})=>({id,kind:'math',tex,x,y,...extra});

export function compileGrammar(ir, canvas) {
  switch(ir.grammar){
    case 'fixed_identity_growth': return fixedIdentityGrowth(ir,canvas);
    case 'aligned_cover': return alignedCover(ir,canvas);
    case 'before_after': return beforeAfter(ir,canvas);
    case 'source_to_receiver': return sourceToReceiver(ir,canvas);
    default: throw new Error(`No compiler for grammar ${ir.grammar}`);
  }
}

function baseScene(ir,canvas){
  return {version:'0.1',grammar:ir.grammar,canvas,marks:[],relations:[],regions:[],animation:ir.animation??null,meta:{title:ir.meta?.title??'',target:ir.meta?.target??''}};
}

function fixedIdentityGrowth(ir,canvas){
  const out=baseScene(ir,canvas); const d=ir.design??{};
  const titleH=ir.meta?.title?48:10;
  const labelLane=Number(d.label_lane_width??185);
  const mainW=canvas.width-2*canvas.padding-labelLane;
  const treeW=mainW*Number(d.tree_width_ratio??0.74);
  const frame={x:canvas.padding+(mainW-treeW)/2,y:canvas.padding+titleH,w:treeW,h:canvas.height-2*canvas.padding-titleH-28};
  const tree=layoutTree(ir.scene.nodes,ir.scene.edges,frame,{root:d.root,marginX:36,marginY:24});
  const positions=tree.positions;
  const byId=new Map(ir.scene.nodes.map(n=>[n.id,n]));
  const focus=d.focus;

  // Scope marks are intentionally regularized low-complexity envelopes; member
  // bounds constrain coverage, not the silhouette.
  let previous=null;
  const groups=[...ir.scene.groups].sort((a,b)=>(a.level??0)-(b.level??0));
  const scopeBoxes=new Map();
  for(let i=0;i<groups.length;i++){
    const g=groups[i];
    const pts=g.members.map(id=>positions.get(id)).filter(Boolean);
    let b=bboxOfPoints(pts);
    const pad=Number(g.padding??(26+i*5));
    b=expandBox(b,pad+TOKENS.focusRadius,pad*0.66+TOKENS.focusRadius);
    if(previous){
      const u=unionBoxes([b,previous]);
      // Force perceptible nested growth so successive boundaries never visually collapse.
      const growth=Number(d.minimum_scope_growth??14);
      b=expandBox(u,growth*0.45,growth*0.35);
    }
    // Reserve a clean label lane on the right. Do not form dents around labels.
    const maxX=canvas.width-canvas.padding-labelLane*0.22;
    if(b.x2>maxX){ const shift=b.x2-maxX; b={...b,x:b.x-shift,x2:b.x2-shift,cx:b.cx-shift}; }
    scopeBoxes.set(g.id,b); previous=b;
  }

  // outer scopes first, then edges/nodes so structural geometry stays legible.
  for(let i=groups.length-1;i>=0;i--){
    const g=groups[i], b=scopeBoxes.get(g.id);
    const skew=((i%2?1:-1)*0.022);
    out.marks.push({
      id:g.id,kind:'path',role:'enclosure',groupMembers:g.members,
      d:smoothEnvelopePath(b,{round:30+Math.min(i,3)*4,skew,bulge:10}),
      stroke:g.stroke??TOKENS.scopeStroke,fill:g.fill??TOKENS.scopeFill,
      strokeWidth:Number(g.stroke_width??TOKENS.scopeWidth),dash:g.dash??(d.scope_dash??'7 7'),
      bbox:b,z:10+i
    });
  }

  for(const e of ir.scene.edges){
    const a=positions.get(e.from),b=positions.get(e.to); if(!a||!b) continue;
    out.marks.push({id:e.id,kind:'line',role:'structural',x1:a.x,y1:a.y,x2:b.x,y2:b.y,
      stroke:e.emphasis?'#263654':TOKENS.structural,strokeWidth:e.emphasis?3.5:TOKENS.edgeWidth,z:30});
  }

  for(const n of ir.scene.nodes){
    const p=positions.get(n.id); if(!p) continue;
    const isFocus=n.id===focus; const r=Number(n.radius??(isFocus?TOKENS.focusRadius:TOKENS.nodeRadius));
    out.marks.push({id:n.id,kind:'node',role:isFocus?'persistent-focus':'tree-node',x:p.x,y:p.y,r,
      fill:n.fill??(isFocus?TOKENS.accent:'#ffffff'),stroke:n.stroke??(isFocus?TOKENS.accent:TOKENS.structural),
      strokeWidth:isFocus?3:2.2,label:n.label??n.id,labelFill:isFocus?'#ffffff':TOKENS.text,
      identityPocket:{x:p.x-r-12,y:p.y-r-12,w:2*r+24,h:2*r+24},z:50});
  }

  // Scope progression labels live in a coherent lane rather than floating on each contour.
  const laneX=canvas.width-canvas.padding-labelLane+18;
  for(let i=0;i<groups.length;i++){
    const g=groups[i], b=scopeBoxes.get(g.id);
    const labelBase=canvas.height-canvas.padding-142;
    const y=labelBase-i*60;
    const mark=g.tex?mathMark(`${g.id}:label`,g.tex,laneX,y,{anchor:'start',className:'scope-label',attachTo:g.id,z:70}):
      textMark(`${g.id}:label`,g.label??g.id,laneX,y,{anchor:'start',className:'scope-label',attachTo:g.id,z:70});
    out.marks.push(mark);
    out.marks.push({id:`${g.id}:leader`,kind:'line',role:'annotation',x1:b.x2+5,y1:y-5,x2:laneX-8,y2:y-5,
      stroke:TOKENS.scopeStroke,strokeWidth:1.4,dash:'3 5',z:65});
  }

  if(ir.meta?.title) out.marks.push(textMark('figure-title',ir.meta.title,canvas.padding,canvas.padding+8,{anchor:'start',className:'title',z:90}));
  if(d.conclusion?.tex){
    out.marks.push(mathMark('conclusion',d.conclusion.tex,canvas.width-canvas.padding,canvas.height-canvas.padding+2,{anchor:'end',className:'conclusion',z:90}));
  } else if(d.conclusion?.text){
    out.marks.push(textMark('conclusion',d.conclusion.text,canvas.width-canvas.padding,canvas.height-canvas.padding+2,{anchor:'end',className:'conclusion',z:90}));
  }

  out.regions.push({id:'tree-region',bbox:frame,role:'primary'});
  out.regions.push({id:'progression-lane',bbox:{x:laneX-12,y:frame.y,w:labelLane-18,h:frame.h,x2:canvas.width-canvas.padding,y2:frame.y+frame.h},role:'support'});
  return out;
}

function alignedCover(ir,canvas){
  const out=baseScene(ir,canvas); const d=ir.design??{};
  const x0=canvas.padding+30, x1=canvas.width-canvas.padding-30, W=x1-x0;
  const ySource=canvas.padding+110, sourceH=54;
  const weights=ir.scene.ranges.map(r=>Number(r.weight??1)); const total=weights.reduce((a,b)=>a+b,0)||1;
  let cursor=x0; const rangeBoxes=new Map();
  for(let i=0;i<ir.scene.ranges.length;i++){
    const r=ir.scene.ranges[i], w=W*weights[i]/total;
    const b={x:cursor,y:ySource,w,h:sourceH,x2:cursor+w,y2:ySource+sourceH,cx:cursor+w/2,cy:ySource+sourceH/2};
    rangeBoxes.set(r.id,b); cursor+=w;
    out.marks.push({id:r.id,kind:'rect',role:'source-range',...b,rx:12,fill:r.fill??TOKENS.sourceSoft,stroke:r.stroke??TOKENS.source,strokeWidth:2,z:20});
    out.marks.push(r.tex?mathMark(`${r.id}:label`,r.tex,b.cx,b.cy+6,{anchor:'middle',className:'range-label',attachTo:r.id,z:40}):textMark(`${r.id}:label`,r.label??r.id,b.cx,b.cy+6,{anchor:'middle',attachTo:r.id,z:40}));
  }
  if(ir.scene.source_label) out.marks.push(textMark('source-label',ir.scene.source_label,x0,ySource-28,{anchor:'start',className:'section-label',z:50}));

  const recY=canvas.height*0.55, recH=88, gap=18;
  const count=ir.scene.receivers.length; const recW=Math.min(190,(W-gap*(count-1))/count);
  const totalRec=count*recW+(count-1)*gap; let rx=x0+(W-totalRec)/2;
  const recBoxes=new Map();
  for(const r of ir.scene.receivers){
    const b={x:rx,y:recY,w:recW,h:recH,x2:rx+recW,y2:recY+recH,cx:rx+recW/2,cy:recY+recH/2}; recBoxes.set(r.id,b); rx+=recW+gap;
    out.marks.push({id:r.id,kind:'rect',role:'receiver',...b,rx:18,fill:r.fill??TOKENS.receiverSoft,stroke:r.stroke??TOKENS.receiver,strokeWidth:2,z:30});
    out.marks.push(r.tex?mathMark(`${r.id}:label`,r.tex,b.cx,b.cy+6,{anchor:'middle',attachTo:r.id,z:45}):textMark(`${r.id}:label`,r.label??r.id,b.cx,b.cy+6,{anchor:'middle',attachTo:r.id,z:45}));
  }
  const family=unionBoxes([...recBoxes.values()]); const enclosure=expandBox(family,28,32);
  out.marks.push({id:'receiver-family',kind:'path',role:'enclosure',groupMembers:[...recBoxes.keys()],d:smoothEnvelopePath(enclosure,{round:26,skew:0.01,bulge:8}),bbox:enclosure,
    stroke:TOKENS.receiver,fill:'none',strokeWidth:1.8,dash:'6 6',z:15});
  if(ir.scene.receiver_family_label) out.marks.push(textMark('receiver-family:label',ir.scene.receiver_family_label,enclosure.x+16,enclosure.y-14,{anchor:'start',className:'section-label',attachTo:'receiver-family',z:50}));

  for(const m of ir.scene.mapping??[]){
    const sb=rangeBoxes.get(m.from), rb=recBoxes.get(m.to); if(!sb||!rb) continue;
    const a={x:sb.cx,y:sb.y2+5}, b={x:rb.cx,y:rb.y-5};
    out.marks.push({id:m.id??`map:${m.from}:${m.to}`,kind:'path',role:'correspondence',d:cubicRoute(a,b,{bend:0.28}),stroke:m.stroke??TOKENS.accent,strokeWidth:2.3,fill:'none',arrowEnd:true,z:35});
  }
  if(ir.meta?.title) out.marks.push(textMark('figure-title',ir.meta.title,canvas.padding,canvas.padding+8,{anchor:'start',className:'title',z:90}));
  if(d.cover_tex) out.marks.push(mathMark('cover-formula',d.cover_tex,canvas.width/2,canvas.height-canvas.padding+4,{anchor:'middle',className:'conclusion',z:80}));
  return out;
}

function beforeAfter(ir,canvas){
  const out=baseScene(ir,canvas); const objs=ir.scene.objects; const gap=20;
  const panelW=(canvas.width-2*canvas.padding-80)/2, panelH=canvas.height-2*canvas.padding-70;
  const panels=[{id:'before',x:canvas.padding,y:canvas.padding+48,w:panelW,h:panelH},{id:'after',x:canvas.padding+panelW+80,y:canvas.padding+48,w:panelW,h:panelH}];
  for(const p of panels){ p.x2=p.x+p.w;p.y2=p.y+p.h;p.cx=p.x+p.w/2;p.cy=p.y+p.h/2; out.marks.push({id:`panel:${p.id}`,kind:'rect',role:'panel',...p,rx:TOKENS.panelRadius,fill:TOKENS.panelFill,stroke:TOKENS.panelStroke,strokeWidth:1.5,z:5}); out.marks.push(textMark(`panel:${p.id}:label`,ir.states[p.id]?.label??p.id,p.x+24,p.y+34,{anchor:'start',className:'section-label',z:50})); }
  const states=['before','after'];
  for(let s=0;s<2;s++){
    const p=panels[s], st=ir.states[states[s]]; const usable=p.w-70; const step=objs.length>1?usable/(objs.length-1):0;
    for(let i=0;i<objs.length;i++){
      const o=objs[i], x=p.x+35+i*step, y=p.cy+10; const state=st.values?.[o.id]??o.state??'normal';
      const changed=(ir.states.before.values?.[o.id]??'normal')!==(ir.states.after.values?.[o.id]??'normal');
      out.marks.push({id:`${states[s]}:${o.id}`,semanticId:o.id,kind:'node',role:'state-object',x,y,r:18,fill:state==='active'?TOKENS.accent:TOKENS.accentSoft,stroke:TOKENS.accent,strokeWidth:changed?3:2,label:o.label??o.id,labelFill:state==='active'?'#fff':TOKENS.text,z:30});
    }
  }
  out.marks.push({id:'state-transition',kind:'path',role:'transition',d:cubicRoute({x:panels[0].x2+15,y:panels[0].cy},{x:panels[1].x-15,y:panels[1].cy}),stroke:TOKENS.accent,strokeWidth:3,fill:'none',arrowEnd:true,z:40});
  if(ir.meta?.title) out.marks.push(textMark('figure-title',ir.meta.title,canvas.padding,canvas.padding+8,{anchor:'start',className:'title',z:90}));
  return out;
}

function sourceToReceiver(ir,canvas){
  const out=baseScene(ir,canvas); const objs=ir.scene.objects; const sources=objs.filter(o=>o.role==='source'), receivers=objs.filter(o=>o.role==='receiver');
  const leftX=canvas.padding+50,rightX=canvas.width/2+80,top=canvas.padding+100;
  const boxW=Math.min(260,canvas.width*0.27),boxH=72,rowGap=24;
  const boxes=new Map();
  for(let i=0;i<sources.length;i++){
    const o=sources[i], b={x:leftX,y:top+i*(boxH+rowGap),w:boxW,h:boxH};b.x2=b.x+b.w;b.y2=b.y+b.h;b.cx=b.x+b.w/2;b.cy=b.y+b.h/2; boxes.set(o.id,b);
    out.marks.push({id:o.id,kind:'rect',role:'source',...b,rx:18,fill:TOKENS.sourceSoft,stroke:TOKENS.source,strokeWidth:2,z:20});
    out.marks.push(textMark(`${o.id}:label`,o.label??o.id,b.cx,b.cy+6,{anchor:'middle',attachTo:o.id,z:40}));
  }
  for(let i=0;i<receivers.length;i++){
    const o=receivers[i], b={x:rightX,y:top+i*(boxH+rowGap),w:boxW,h:boxH};b.x2=b.x+b.w;b.y2=b.y+b.h;b.cx=b.x+b.w/2;b.cy=b.y+b.h/2; boxes.set(o.id,b);
    out.marks.push({id:o.id,kind:'rect',role:'receiver',...b,rx:18,fill:TOKENS.receiverSoft,stroke:TOKENS.receiver,strokeWidth:2,z:20});
    out.marks.push(textMark(`${o.id}:label`,o.label??o.id,b.cx,b.cy+6,{anchor:'middle',attachTo:o.id,z:40}));
  }
  for(const e of ir.scene.edges){ const a=boxes.get(e.from),b=boxes.get(e.to);if(!a||!b)continue; const p1=endpointOnBox(a,b),p2=endpointOnBox(b,a); out.marks.push({id:e.id,kind:'path',role:e.role??'mapping',d:cubicRoute(p1,p2,{bend:0.35}),stroke:e.stroke??TOKENS.accent,strokeWidth:2.4,fill:'none',arrowEnd:true,z:30}); }
  if(ir.meta?.title) out.marks.push(textMark('figure-title',ir.meta.title,canvas.padding,canvas.padding+8,{anchor:'start',className:'title',z:90}));
  return out;
}
