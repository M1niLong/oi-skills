import {TOKENS} from './tokens.mjs';

const HUES={
  navy:{soft:'#edf2f8',medium:'#4a607f',strong:'#27364d',dark:'#152033'},
  orange:{soft:'#fff2e5',medium:'#d88743',strong:'#a15c24',dark:'#6d3e16'},
  green:{soft:'#e9f7f1',medium:'#4f9a80',strong:'#2d7d67',dark:'#1f5c4c'},
  violet:{soft:'#efefff',medium:'#8a82dd',strong:'#7469c9',dark:'#5147a5'},
  red:{soft:'#ffeded',medium:'#d96b6b',strong:'#ad3d3d',dark:'#7f2828'},
  cyan:{soft:'#e8f7fb',medium:'#55a8ba',strong:'#2b7c91',dark:'#1d5867'},
  gray:{soft:'#f3f5f8',medium:'#aab3c2',strong:'#657085',dark:'#3f4b60'}
};

const THEMES={
  paper_light:{
    background:'#ffffff', text:TOKENS.text, muted:TOKENS.muted, panelStroke:TOKENS.panelStroke,
    roles:{
      main_structure:{stroke:TOKENS.structural,fill:'#ffffff'},
      source:{stroke:TOKENS.source,fill:TOKENS.sourceSoft},
      receiver:{stroke:TOKENS.receiver,fill:TOKENS.receiverSoft},
      focus:{stroke:TOKENS.accent,fill:TOKENS.accent},
      scope:{stroke:TOKENS.scopeStroke,fill:'none'},
      mapping:{stroke:TOKENS.accent,fill:'none'},
      annotation:{stroke:TOKENS.muted,fill:TOKENS.text},
      muted:{stroke:TOKENS.faint,fill:TOKENS.muted}
    }
  },
  monochrome:{
    background:'#ffffff', text:'#162033', muted:'#6b7280', panelStroke:'#d7dce4',
    roles:{
      main_structure:{stroke:'#27364d',fill:'#ffffff'},
      source:{stroke:'#5c6678',fill:'#f4f5f7'}, receiver:{stroke:'#5c6678',fill:'#f4f5f7'},
      focus:{stroke:'#27364d',fill:'#27364d'}, scope:{stroke:'#697386',fill:'none'},
      mapping:{stroke:'#3f4b60',fill:'none'}, annotation:{stroke:'#697386',fill:'#162033'},
      muted:{stroke:'#aab3c2',fill:'#6b7280'}
    }
  }
};

const clone=x=>JSON.parse(JSON.stringify(x));
function hueStyle(spec,base){
  if(!spec||typeof spec!=='object') return base;
  const out={...base};
  if(spec.hue&&HUES[spec.hue]){
    const h=HUES[spec.hue], strength=spec.strength??'strong';
    out.stroke=h[strength]??h.strong;
    out.fill=spec.fill==='none'?'none':(strength==='soft'?h.soft:(spec.fill??out.fill));
    out.soft=h.soft; out.medium=h.medium; out.strong=h.strong; out.dark=h.dark;
  }
  if(spec.stroke) out.stroke=spec.stroke;
  if(spec.fill) out.fill=spec.fill;
  if(spec.opacity!=null) out.opacity=Number(spec.opacity);
  return out;
}

export function resolveStyle(ir){
  const req=ir.style??ir.program?.style??{};
  const theme=clone(THEMES[req.theme]??THEMES.paper_light);
  const semantic=req.semantic_colors??{};
  const resolved={theme:req.theme??'paper_light',background:req.background??theme.background,text:req.text??theme.text,muted:req.muted??theme.muted,panelStroke:req.panelStroke??theme.panelStroke,roles:{...theme.roles},overrides:req.overrides??{},relations:req.color_relations??[]};
  // Resolve inheritance between semantic roles before applying concrete hue requests.
  const pending=new Set(Object.keys(semantic));
  for(let rounds=0;rounds<8&&pending.size;rounds++){
    for(const role of [...pending]){
      const spec=semantic[role]??{}; const parent=spec.inherit_from;
      if(parent&&pending.has(parent)) continue;
      const base=parent?(resolved.roles[parent]??resolved.roles.main_structure):(resolved.roles[role]??resolved.roles.main_structure);
      resolved.roles[role]=hueStyle(spec,base); pending.delete(role);
    }
  }
  for(const role of pending) resolved.roles[role]=hueStyle(semantic[role],resolved.roles[role]??resolved.roles.main_structure);
  return resolved;
}

export function styleForRole(style,role,semanticId=null,local={}){
  const base={...(style?.roles?.[role]??style?.roles?.main_structure??{})};
  const byId=semanticId&&style?.overrides?.[semanticId]?style.overrides[semanticId]:{};
  return {...base,...byId,...local};
}

function hexRgb(hex){
  if(typeof hex!=='string'||!/^#[0-9a-f]{6}$/i.test(hex)) return null;
  return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
}
function lum(hex){
  const rgb=hexRgb(hex); if(!rgb)return null;
  const f=c=>c<=0.03928?c/12.92:Math.pow((c+0.055)/1.055,2.4);
  const [r,g,b]=rgb.map(f); return 0.2126*r+0.7152*g+0.0722*b;
}
export function contrastRatio(a,b){
  const A=lum(a),B=lum(b); if(A==null||B==null)return null;
  const hi=Math.max(A,B),lo=Math.min(A,B); return (hi+0.05)/(lo+0.05);
}
export function readableText(fill,preferred='#ffffff',fallback='#152033'){
  const rp=contrastRatio(fill,preferred),rf=contrastRatio(fill,fallback);
  if(rp==null||rf==null)return preferred;
  return rp>=4.5||rp>=rf?preferred:fallback;
}
