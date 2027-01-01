import {texSvgWithMetrics} from './math_v2.mjs';

/** Rich Text ABI 1.0
 *
 * Rich text is the universal textual content model for the visual compiler.
 * Plain strings remain accepted only as a backwards-compatible shorthand and
 * are immediately normalized to a one-run RichText value.
 *
 * Run kinds:
 *   text       ordinary prose/glyphs
 *   math       TeX, baseline-aligned with text by measured MathJax metrics
 *   space      semantic horizontal gap
 *   soft_break explicit line break (automatic wrapping may be added later)
 */
export const RICH_TEXT_ABI_VERSION='1.0';
export const RICH_TEXT_RUN_KINDS=Object.freeze(['text','math','space','soft_break']);
export const MATH_TEXT_MODES=Object.freeze(['inline','label','node','chip','display']);

const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=(x,d=0)=>Number.isFinite(Number(x))?Number(x):d;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));

const MODE_SCALE=Object.freeze({inline:.96,label:.90,node:.88,chip:.86,display:1.04});
const MODE_LINE=Object.freeze({inline:1,label:.98,node:.96,chip:.94,display:1.08});

function normalizeRun(run,defaultMathMode='inline'){
  if(run==null)return null;
  if(typeof run==='string'||typeof run==='number')return{kind:'text',text:String(run)};
  if(typeof run!=='object')throw new Error('rich text: run must be string/number/object');
  const kind=String(run.kind??(run.tex!=null?'math':'text'));
  if(!RICH_TEXT_RUN_KINDS.includes(kind))throw new Error(`rich text: unsupported run kind ${kind}`);
  if(kind==='text')return{kind,text:String(run.text??run.value??''),style:run.style??{}};
  if(kind==='math'){
    const mode=String(run.mode??defaultMathMode);
    if(!MATH_TEXT_MODES.includes(mode))throw new Error(`rich text: unsupported math mode ${mode}`);
    return{kind,tex:String(run.tex??''),mode,style:run.style??{}};
  }
  if(kind==='space')return{kind,widthEm:num(run.width_em??run.widthEm,.32),style:run.style??{}};
  return{kind:'soft_break'};
}

export function normalizeRichText(value,{defaultMathMode='inline'}={}){
  if(value?.richTextAbi===RICH_TEXT_ABI_VERSION)return value;
  let runs=[];
  if(value==null)runs=[];
  else if(typeof value==='string'||typeof value==='number')runs=[{kind:'text',text:String(value)}];
  else if(Array.isArray(value))runs=value.map(x=>normalizeRun(x,defaultMathMode)).filter(Boolean);
  else if(typeof value==='object'){
    if(value.kind==='rich_text'||Array.isArray(value.runs))runs=(value.runs??[]).map(x=>normalizeRun(x,value.default_math_mode??defaultMathMode)).filter(Boolean);
    else runs=[normalizeRun(value,defaultMathMode)].filter(Boolean);
  } else throw new Error('rich text: unsupported content value');
  return{richTextAbi:RICH_TEXT_ABI_VERSION,kind:'rich_text',runs,meta:(value&&typeof value==='object'&&!Array.isArray(value)?value.meta:null)??{}};
}

export const richText=(...runs)=>normalizeRichText({kind:'rich_text',runs});
export const mathRun=(tex,mode='inline',style={})=>({kind:'math',tex,mode,style});
export const textRun=(text,style={})=>({kind:'text',text,style});

export function richTextToPlain(value){
  const rt=normalizeRichText(value);let s='';
  for(const r of rt.runs){if(r.kind==='text')s+=r.text;else if(r.kind==='math')s+=r.tex;else if(r.kind==='space')s+=' ';else if(r.kind==='soft_break')s+='\n';}
  return s;
}
export function richTextHasMath(value){return normalizeRichText(value).runs.some(r=>r.kind==='math');}
export function richTextIsEmpty(value){return normalizeRichText(value).runs.every(r=>r.kind==='soft_break'||(r.kind==='text'&&!r.text)||(r.kind==='math'&&!r.tex));}

function glyphWidth(ch){
  const cp=ch.codePointAt(0);
  if(ch===' ')return .30;
  if(cp>=0x2e80)return 1.0; // CJK/full-width-ish
  if(/[ilI1.,:;!'`|]/.test(ch))return .28;
  if(/[mwMW@#%&]/.test(ch))return .82;
  if(/[A-Z0-9]/.test(ch))return .61;
  if(/[()\[\]{}<>+\-=\/\\]/.test(ch))return .48;
  return .54;
}
function estimateTextWidth(text,fontSize,letterSpacing=0){let em=0;for(const ch of String(text))em+=glyphWidth(ch);return em*fontSize+Math.max(0,String(text).length-1)*letterSpacing;}

function modeScale(mode,style={}){return num(style.math_scale??style.mathScale,MODE_SCALE[mode]??1);}
function measureRun(run,base){
  const size=num(run.style?.size,base.size),opacity=num(run.style?.opacity,base.opacity);
  if(run.kind==='space')return{...run,width:run.widthEm*size,ascent:.78*size,descent:.22*size,height:size,size,opacity};
  if(run.kind==='text'){
    const ls=num(run.style?.letter_spacing??run.style?.letterSpacing,base.letterSpacing);
    return{...run,width:estimateTextWidth(run.text,size,ls),ascent:.78*size,descent:.22*size,height:size,size,letterSpacing:ls,opacity};
  }
  if(run.kind==='math'){
    const scale=modeScale(run.mode,run.style),mathSize=size*scale,exPx=mathSize*.5,m=texSvgWithMetrics(run.tex,{display:run.mode==='display',color:run.style?.fill??base.fill});
    const width=m.widthEx*exPx,height=m.heightEx*exPx,ascent=m.ascentEx*exPx,descent=m.descentEx*exPx;
    return{...run,width,height,ascent,descent,size:mathSize,exPx,math:m,opacity};
  }
  return{...run,width:0,ascent:0,descent:0,height:0,size,opacity};
}

export function measureRichText(value,{size=16,fill='#172033',weight=600,family='Noto Sans CJK SC, Inter, system-ui, sans-serif',italic=false,opacity=1,letterSpacing=0,lineHeight=null,defaultMathMode='inline'}={}){
  const rt=normalizeRichText(value,{defaultMathMode});
  const base={size:num(size,16),fill,weight,family,italic,opacity:num(opacity,1),letterSpacing:num(letterSpacing,0)};
  const lines=[[]];for(const r of rt.runs){if(r.kind==='soft_break')lines.push([]);else lines.at(-1).push(measureRun(r,base));}
  const measuredLines=lines.map(rs=>{const ascent=Math.max(.78*base.size,...rs.map(r=>r.ascent)),descent=Math.max(.22*base.size,...rs.map(r=>r.descent));return{runs:rs,width:rs.reduce((a,r)=>a+r.width,0),ascent,descent,height:ascent+descent};});
  const lh=lineHeight==null?Math.max(base.size*1.18,...measuredLines.map(l=>l.height)):num(lineHeight,base.size*1.18);
  const width=Math.max(0,...measuredLines.map(l=>l.width)),height=measuredLines.length?measuredLines[0].height+(measuredLines.length-1)*lh:0;
  return{richText:rt,base,lines:measuredLines,width,height,lineHeight:lh,ascent:measuredLines[0]?.ascent??0,descent:measuredLines.at(-1)?.descent??0};
}

function mathSvgAt(measured,x,baseline,{fill}){
  const m=measured.math;if(!m?.svg?.startsWith('<svg'))return `<text x="${x}" y="${baseline}" fill="${fill}" font-size="${measured.size}" font-family="STIX Two Math, Times New Roman, serif" font-style="italic">${E(measured.tex)}</text>`;
  const y=baseline-measured.ascent,w=Math.max(.01,measured.width),h=Math.max(.01,measured.height);
  return m.svg.replace(/<svg\b([^>]*)>/,(_,attrs)=>{attrs=attrs.replace(/\s(?:x|y|width|height|preserveAspectRatio|style)="[^"]*"/g,'');return `<svg x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMinYMin meet"${attrs}>`;});
}

export function renderRichText(value,{x=0,y=0,size=16,weight=600,fill='#172033',anchor='start',family='Noto Sans CJK SC, Inter, system-ui, sans-serif',italic=false,opacity=1,letterSpacing=0,lineHeight=null,defaultMathMode='inline',className='',dataAttrs={}}={}){
  const m=measureRichText(value,{size,weight,fill,family,italic,opacity,letterSpacing,lineHeight,defaultMathMode});
  const attrs=Object.entries(dataAttrs??{}).map(([k,v])=>` data-${E(k)}="${E(v)}"`).join('');
  let g=`<g data-rich-text-abi="${RICH_TEXT_ABI_VERSION}"${className?` class="${E(className)}"`:''}${attrs}>`;
  const firstBaseline=num(y,0);
  for(let li=0;li<m.lines.length;li++){
    const line=m.lines[li],baseline=firstBaseline+li*m.lineHeight;
    let sx=num(x,0);if(anchor==='middle')sx-=line.width/2;else if(anchor==='end')sx-=line.width;
    let cx=sx;
    for(const r of line.runs){const rf=r.style?.fill??fill,ro=num(r.style?.opacity,r.opacity??opacity),rw=r.style?.weight??weight,ri=r.style?.italic??italic,rfam=r.style?.family??family;
      if(r.kind==='text')g+=`<text x="${cx}" y="${baseline}" text-anchor="start" fill="${rf}" font-size="${r.size}" font-weight="${rw}" font-family="${E(rfam)}"${ri?' font-style="italic"':''} opacity="${ro}" letter-spacing="${r.letterSpacing}">${E(r.text)}</text>`;
      else if(r.kind==='math')g+=`<g opacity="${ro}" data-rich-math-mode="${E(r.mode)}">${mathSvgAt(r,cx,baseline,{fill:rf})}</g>`;
      cx+=r.width;
    }
  }
  g+='</g>';
  return{svg:g,metrics:m};
}

/** Render rich text centered/aligned inside a box without stretching TeX SVG.
 * Font size is reduced only when the measured content exceeds the box.
 */
export function renderRichTextBox(value,bounds,{size=18,minSize=8,maxSize=null,weight=600,fill='#172033',align='center',valign='middle',family='Noto Sans CJK SC, Inter, system-ui, sans-serif',italic=false,opacity=1,letterSpacing=0,defaultMathMode='inline',paddingX=0,paddingY=0}={}){
  const x=Number(bounds.x),y=Number(bounds.y),w=Math.max(1,Number(bounds.w)),h=Math.max(1,Number(bounds.h));let fs=maxSize==null?Number(size):Math.min(Number(size),Number(maxSize));
  for(let k=0;k<8;k++){const m=measureRichText(value,{size:fs,weight,fill,family,italic,opacity,letterSpacing,defaultMathMode});const aw=Math.max(1,w-2*paddingX),ah=Math.max(1,h-2*paddingY);if(m.width<=aw+1e-6&&m.height<=ah+1e-6)break;const scale=Math.min(aw/Math.max(1,m.width),ah/Math.max(1,m.height));const next=Math.max(Number(minSize),fs*clamp(scale*.98,.65,.98));if(Math.abs(next-fs)<.2)break;fs=next;}
  const m=measureRichText(value,{size:fs,weight,fill,family,italic,opacity,letterSpacing,defaultMathMode});const ax=align==='left'?x+paddingX:align==='right'?x+w-paddingX:x+w/2,anchor=align==='left'?'start':align==='right'?'end':'middle';let baseline;
  if(valign==='top')baseline=y+paddingY+m.ascent;else if(valign==='bottom')baseline=y+h-paddingY-m.descent-(m.lines.length-1)*m.lineHeight;else baseline=y+h/2-(m.height/2)+m.ascent;
  const r=renderRichText(value,{x:ax,y:baseline,size:fs,weight,fill,anchor,family,italic,opacity,letterSpacing,defaultMathMode});
  return{...r,fontSize:fs,bounds:{x,y,w,h}};
}
