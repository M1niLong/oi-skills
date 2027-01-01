import {TOKENS} from './tokens.mjs';

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const attr=(k,v)=>v===undefined||v===null||v===''?'':` ${k}="${esc(v)}"`;

function styleForClass(c='',m={}){
  const fill=m.fill?`fill:${m.fill};`:'';
  if(c==='title') return `font-size:${TOKENS.titleSize}px;font-weight:720;${fill}`;
  if(c==='section-label') return `font-size:16px;font-weight:690;fill:${m.fill??TOKENS.muted};letter-spacing:.02em;`;
  if(c==='scope-label') return `font-size:${TOKENS.labelSize}px;font-weight:650;fill:${m.fill??TOKENS.scopeStroke};`;
  if(c==='conclusion') return `font-size:20px;font-weight:680;fill:${m.fill??TOKENS.text};`;
  if(c==='range-label') return `font-size:18px;font-weight:650;fill:${m.fill??TOKENS.text};`;
  return `font-size:${TOKENS.labelSize}px;font-weight:560;fill:${m.fill??TOKENS.text};`;
}
function provenanceAttr(p){
  if(!p)return ''; try{return JSON.stringify(p);}catch{return '';}
}
function common(m){
  return `${attr('data-id',m.id)}${attr('data-instance-id',m.instanceId)}${attr('data-role',m.role)}${attr('data-semantic-id',m.semanticId)}${attr('data-layer',m.layer)}${attr('data-presentation-only',m.presentationOnly?'true':null)}${attr('data-attach',m.attachTo)}${attr('data-members',(m.groupMembers??[]).join(','))}${attr('data-provenance',provenanceAttr(m.provenance))}`;
}
function renderMark(m){
  const z=m.z??0,wrap=body=>`<g${common(m)} data-z="${z}">${body}</g>`;
  switch(m.kind){
    case 'node':return wrap(`<circle cx="${m.x}" cy="${m.y}" r="${m.r}" fill="${m.fill}" stroke="${m.stroke}" stroke-width="${m.strokeWidth}"/>`+`<text x="${m.x}" y="${m.y+5.5}" text-anchor="middle" style="font-size:${Math.max(13,m.r*0.92)}px;font-weight:700;fill:${m.labelFill??TOKENS.text};pointer-events:none">${esc(m.label??'')}</text>`);
    case 'line':return wrap(`<line x1="${m.x1}" y1="${m.y1}" x2="${m.x2}" y2="${m.y2}" fill="none" stroke="${m.stroke??TOKENS.structural}" stroke-width="${m.strokeWidth??2}"${attr('stroke-dasharray',m.dash)} stroke-linecap="round"/>`);
    case 'rect':return wrap(`<rect x="${m.x}" y="${m.y}" width="${m.w}" height="${m.h}" rx="${m.rx??0}" fill="${m.fill??'none'}" stroke="${m.stroke??'none'}" stroke-width="${m.strokeWidth??0}"${m.opacity!=null?` opacity="${m.opacity}"`:''}/>`);
    case 'path':return wrap(`<path d="${esc(m.d)}" fill="${m.fill??'none'}" stroke="${m.stroke??TOKENS.structural}" stroke-width="${m.strokeWidth??2}"${attr('stroke-dasharray',m.dash)} stroke-linecap="round" stroke-linejoin="round"${m.arrowEnd?' marker-end="url(#arrow)"':''}${m.opacity!=null?` opacity="${m.opacity}"`:''}/>`);
    case 'text':return wrap(`<text x="${m.x}" y="${m.y}" text-anchor="${m.anchor??'middle'}" style="${styleForClass(m.className,m)}">${esc(m.text)}</text>`);
    case 'math-svg':{
      const vb=m.viewBox,fs=m.className==='conclusion'?22:m.className==='scope-label'?20:19,h=fs*1.35,w=h*(vb.w/vb.h);let x=m.x,y=m.y-h*0.82;if((m.anchor??'middle')==='middle')x-=w/2;else if(m.anchor==='end')x-=w;
      return wrap(`<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb.x} ${vb.y} ${vb.w} ${vb.h}" overflow="visible" style="color:${m.fill??(m.className==='scope-label'?TOKENS.scopeStroke:TOKENS.text)}">${m.innerSvg}</svg>`);
    }
    default:return '';
  }
}

function runtimeScript(scene){
  const anim=JSON.stringify(scene.animation??null).replace(/</g,'\\u003c');
  const plan=JSON.stringify(scene.normalizedPlan??null).replace(/</g,'\\u003c');
  const cams=JSON.stringify(scene.semantic?.cameras??[]).replace(/</g,'\\u003c');
  return `
  const MIN_GAP=${TOKENS.minimumGap};
  const ANIMATION=${anim}; const NORMALIZED_PLAN=${plan}; const CAMERAS=${cams};
  const svg=document.getElementById('visual-root');
  const byId=id=>svg.querySelector('[data-id="'+CSS.escape(id)+'"]');
  const bySemantic=id=>[...svg.querySelectorAll('[data-semantic-id="'+CSS.escape(id)+'"]')];
  function rectOf(el){try{const b=el.getBBox();return{x:b.x,y:b.y,x2:b.x+b.width,y2:b.y+b.height,w:b.width,h:b.height};}catch{return null;}}
  function inter(a,b,g=0){return a&&b&&!(a.x2+g<=b.x||b.x2+g<=a.x||a.y2+g<=b.y||b.y2+g<=a.y)}
  function gap(a,b){const dx=Math.max(a.x-b.x2,b.x-a.x2,0),dy=Math.max(a.y-b.y2,b.y-a.y2,0);return Math.hypot(dx,dy)}
  function attached(a,b){return a.dataset.attach===b.dataset.id||b.dataset.attach===a.dataset.id}
  function familyLicensed(a,b){const am=(a.dataset.members||'').split(',').filter(Boolean),bm=(b.dataset.members||'').split(',').filter(Boolean);return am.includes(b.dataset.semanticId)||bm.includes(a.dataset.semanticId)||am.includes(b.dataset.id)||bm.includes(a.dataset.id)}
  function samplePathIntrusions(pathEl,obstacles,issues){const path=pathEl.querySelector('path');if(!path||!path.getTotalLength)return;const role=pathEl.dataset.role||'';if(['enclosure','structural'].includes(role))return;const L=path.getTotalLength(),steps=Math.max(16,Math.ceil(L/16));for(const ob of obstacles){if(attached(pathEl,ob))continue;const b=rectOf(ob);if(!b)continue;let hit=false;for(let i=1;i<steps;i++){const p=path.getPointAtLength(L*i/steps);if(p.x>b.x-3&&p.x<b.x2+3&&p.y>b.y-3&&p.y<b.y2+3){hit=true;break;}}if(hit)issues.push({type:'foreground-intrusion',relation:pathEl.dataset.id,object:ob.dataset.id});}}
  function validate(){
    const issues=[],warnings=[]; const textish=[...svg.querySelectorAll('[data-id]')].filter(e=>e.querySelector(':scope > text')||e.querySelector(':scope > svg')); const nodes=[...svg.querySelectorAll('[data-role="tree-node"],[data-role="persistent-focus"],[data-role="state-object"]')];
    for(let i=0;i<textish.length;i++)for(let j=i+1;j<textish.length;j++){const a=textish[i],b=textish[j];if(attached(a,b)||familyLicensed(a,b))continue;const A=rectOf(a),B=rectOf(b);if(inter(A,B,0))issues.push({type:'text-overlap',a:a.dataset.id,b:b.dataset.id});else if(gap(A,B)<MIN_GAP*0.45)warnings.push({type:'tight-text-gap',a:a.dataset.id,b:b.dataset.id,gap:+gap(A,B).toFixed(1)});}
    for(const t of textish)for(const n of nodes){if(attached(t,n)||t===n)continue;const A=rectOf(t),B=rectOf(n);if(inter(A,B,2))issues.push({type:'label-node-overlap',label:t.dataset.id,node:n.dataset.id});}
    for(const p of svg.querySelectorAll('[data-role="annotation"],[data-role="mapping"],[data-role="correspondence"],[data-role="transition"]'))samplePathIntrusions(p,nodes.concat(textish),issues);
    for(const enc of svg.querySelectorAll('[data-role="enclosure"]')){const path=enc.querySelector('path');if(!path||!path.getTotalLength)continue;const members=(enc.dataset.members||'').split(',').filter(Boolean).flatMap(x=>bySemantic(x).length?bySemantic(x):[byId(x)].filter(Boolean));const L=path.getTotalLength(),steps=Math.max(24,Math.ceil(L/12));for(const m of members){const b=rectOf(m);if(!b)continue;let hit=false;for(let i=0;i<steps;i++){const p=path.getPointAtLength(L*i/steps);if(p.x>b.x-5&&p.x<b.x2+5&&p.y>b.y-5&&p.y<b.y2+5){hit=true;break;}}if(hit)issues.push({type:'enclosure-border-intrusion',enclosure:enc.dataset.id,member:m.dataset.id});}}
    const result={status:issues.length?'invalid':'valid',hard_issues:issues,warnings,measured_at:{width:svg.viewBox.baseVal.width,height:svg.viewBox.baseVal.height},stable_ids:[...svg.querySelectorAll('[data-id]')].map(e=>e.dataset.id),semantic_ids:[...new Set([...svg.querySelectorAll('[data-semantic-id]')].map(e=>e.dataset.semanticId))],normalized_plan:NORMALIZED_PLAN};
    let carrier=document.getElementById('visual-diagnostics');if(!carrier){carrier=document.createElement('script');carrier.id='visual-diagnostics';carrier.type='application/json';document.body.appendChild(carrier);}carrier.textContent=JSON.stringify(result);document.documentElement.dataset.visualReady='true';window.__VISUAL_DIAGNOSTICS__=result;return result;
  }
  function resolveTargets(t){if(t==='tree')return[...svg.querySelectorAll('[data-role="tree-node"],[data-role="persistent-focus"],[data-role="structural"]')];if(t==='all-scopes')return[...svg.querySelectorAll('[data-role="enclosure"]')];const e=byId(t);if(e)return[e];const sem=bySemantic(t);return sem.length?sem:[];}
  function buildGsapTimeline(gsap){if(!ANIMATION?.timeline)return gsap.timeline();const tl=gsap.timeline({paused:true});for(const s of ANIMATION.timeline){const ts=(s.targets??(s.target?[s.target]:[])).flatMap(resolveTargets),dur=s.duration??0.45;if(s.op==='reveal'||s.op==='reveal_mapping')tl.fromTo(ts,{opacity:0},{opacity:1,duration:dur,stagger:s.stagger??0.04});else if(s.op==='hide')tl.to(ts,{opacity:0,duration:dur});else if(s.op==='emphasize'||s.op==='follow_identity')tl.to(ts,{scale:s.scale??1.12,transformOrigin:'center center',duration:dur/2}).to(ts,{scale:1,duration:dur/2});else if(s.op==='dim')tl.to(ts,{opacity:s.opacity??0.28,duration:dur});else if(s.op==='restore')tl.to(ts,{opacity:1,duration:dur});else if(s.op==='transition'||s.op==='expand_scope'){const a=resolveTargets(s.from),b=resolveTargets(s.to);tl.to(a,{opacity:s.keepGhost?0.25:0,duration:dur/2}).fromTo(b,{opacity:0},{opacity:1,duration:dur/2},'<');}else if(s.op==='zoom_ref'){const z=resolveTargets(s.target);if(z.length){const b=z[0].getBBox(),pad=s.padding??30;tl.to(svg,{attr:{viewBox:(b.x-pad)+' '+(b.y-pad)+' '+(b.width+2*pad)+' '+(b.height+2*pad)},duration:dur});}}}return tl;}
  async function playNative(){if(!ANIMATION?.timeline)return;for(const s of ANIMATION.timeline){const ts=(s.targets??(s.target?[s.target]:[])).flatMap(resolveTargets),dur=(s.duration??0.45)*1000;if(s.op==='reveal'){for(const e of ts)e.style.opacity=0;await Promise.all(ts.map((e,i)=>e.animate([{opacity:0},{opacity:1}],{duration:dur,delay:i*(s.stagger??.04)*1000,fill:'forwards',easing:'ease-out'}).finished));}else if(s.op==='emphasize'||s.op==='follow_identity')await Promise.all(ts.map(e=>e.animate([{transform:'scale(1)'},{transform:'scale('+(s.scale??1.12)+')'},{transform:'scale(1)'}],{duration:dur,easing:'ease-in-out'}).finished));else if(s.op==='dim')await Promise.all(ts.map(e=>e.animate([{opacity:getComputedStyle(e).opacity},{opacity:s.opacity??.28}],{duration:dur,fill:'forwards'}).finished));else if(s.op==='restore')await Promise.all(ts.map(e=>e.animate([{opacity:getComputedStyle(e).opacity},{opacity:1}],{duration:dur,fill:'forwards'}).finished));}}
  function focusSemantic(id,padding=28){const xs=bySemantic(id);if(!xs.length)return false;let b=null;for(const e of xs){const r=rectOf(e);if(!r)continue;b=b?{x:Math.min(b.x,r.x),y:Math.min(b.y,r.y),x2:Math.max(b.x2,r.x2),y2:Math.max(b.y2,r.y2)}:{...r};}if(!b)return false;svg.setAttribute('viewBox',(b.x-padding)+' '+(b.y-padding)+' '+(b.x2-b.x+2*padding)+' '+(b.y2-b.y+2*padding));return true;}
  window.VisualPlan=NORMALIZED_PLAN; window.VisualCamera={spec:CAMS,focusSemantic,reset:()=>svg.setAttribute('viewBox','0 0 ${scene.canvas.width} ${scene.canvas.height}')}; window.VisualAnimation={spec:ANIMATION,buildGsapTimeline,playNative}; document.fonts.ready.then(()=>requestAnimationFrame(()=>validate()));
  `;
}

export function renderSvg(scene){
  const marks=[...scene.marks].sort((a,b)=>(a.z??0)-(b.z??0)).map(renderMark).join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${scene.canvas.width}" height="${scene.canvas.height}" viewBox="0 0 ${scene.canvas.width} ${scene.canvas.height}" style="background:${scene.canvas.background};text-rendering:geometricPrecision;shape-rendering:geometricPrecision" font-family="Inter,system-ui,sans-serif"><defs><marker id="arrow" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto" markerUnits="strokeWidth"><path d="M0,0 L9,4.5 L0,9 Z" fill="context-stroke"/></marker></defs>${marks}</svg>`;
}
export function renderHtml(scene){
  const marks=[...scene.marks].sort((a,b)=>(a.z??0)-(b.z??0)).map(renderMark).join('\n');
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;background:${scene.canvas.background};width:100%;height:100%;overflow:hidden}body{display:grid;place-items:start;font-family:${TOKENS.fontFamily}}svg{display:block;background:${scene.canvas.background};font-family:${TOKENS.fontFamily};text-rendering:geometricPrecision;shape-rendering:geometricPrecision}[data-role="enclosure"]{pointer-events:none}.debug [data-id]{outline:1px solid #f0f}</style></head><body><svg id="visual-root" xmlns="http://www.w3.org/2000/svg" width="${scene.canvas.width}" height="${scene.canvas.height}" viewBox="0 0 ${scene.canvas.width} ${scene.canvas.height}" role="img" aria-label="${esc(scene.meta.title||scene.meta.target||'algorithm visual')}"><defs><marker id="arrow" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto" markerUnits="strokeWidth"><path d="M0,0 L9,4.5 L0,9 Z" fill="context-stroke"/></marker></defs>${marks}</svg><script>${runtimeScript(scene)}</script></body></html>`;
}
