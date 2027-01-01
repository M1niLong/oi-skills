import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const helper=path.resolve(here,'../../tex_to_svg.js');
const cache=new Map(),metricCache=new Map();

function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function parseEx(raw,name,fallback){const m=raw.match(new RegExp(`\\b${name}="([0-9.+-]+)ex"`));return m?Number(m[1]):fallback;}

export function texSvgWithMetrics(tex,{display=false,color='#14213d'}={}){
  const key=JSON.stringify([tex,display,color]);if(metricCache.has(key))return metricCache.get(key);
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'oi-vis2-math-')),out=path.join(dir,'m.svg'),args=[helper,'--tex',tex,'--output',out];if(display)args.push('--display');
  const r=spawnSync(process.execPath,args,{encoding:'utf8',timeout:6000});
  if(r.status!==0||!fs.existsSync(out)){
    const widthEx=Math.max(.8,String(tex).length*.62),heightEx=1.35,descentEx=.25,svg=`<span class="math-fallback">${escapeHtml(tex)}</span>`,value={svg,widthEx,heightEx,ascentEx:heightEx-descentEx,descentEx,display,fallback:true};metricCache.set(key,value);cache.set(key,svg);return value;
  }
  let raw=fs.readFileSync(out,'utf8').replace(/<\?xml[^>]*>/g,'').replace(/<!DOCTYPE[^>]*>/g,'').trim();
  const widthEx=parseEx(raw,'width',Math.max(.8,String(tex).length*.62)),heightEx=parseEx(raw,'height',1.35),vm=raw.match(/style="vertical-align:\s*([0-9.+-]+)ex;?"/),verticalAlignEx=vm?Number(vm[1]):0,descentEx=Math.max(0,-verticalAlignEx),ascentEx=Math.max(.01,heightEx-descentEx);
  let svg=raw.replaceAll('currentColor',color).replace(/style="vertical-align:[^"]*"/g,'');
  const value={svg,widthEx,heightEx,ascentEx,descentEx,verticalAlignEx,display,fallback:false};metricCache.set(key,value);cache.set(key,svg);return value;
}
export function texSvg(tex,options={}){const key=JSON.stringify([tex,options.display??false,options.color??'#14213d']);if(cache.has(key))return cache.get(key);return texSvgWithMetrics(tex,options).svg;}
