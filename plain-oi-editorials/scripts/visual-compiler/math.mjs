import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const here=path.dirname(fileURLToPath(import.meta.url));
const helper=path.resolve(here,'../tex_to_svg.js');

function esc(s){return String(s).replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,40);}

export function resolveMathMarks(scene,{strict=false}={}){
  const cache=new Map();
  for(const m of scene.marks){
    if(m.kind!=='math') continue;
    const key=m.tex;
    if(cache.has(key)){ Object.assign(m,cache.get(key)); continue; }
    const dir=fs.mkdtempSync(path.join(os.tmpdir(),'oi-vis-math-'));
    const out=path.join(dir,`${esc(key)}.svg`);
    const r=spawnSync(process.execPath,[helper,'--tex',key,'--output',out],{encoding:'utf8'});
    if(r.status!==0 || !fs.existsSync(out)){
      m.kind='text'; m.text=key; m.mathFallback=true;
      if(strict) throw new Error(`Math renderer failed for ${key}: ${r.stderr||r.stdout}`);
      continue;
    }
    const svg=fs.readFileSync(out,'utf8');
    const vm=svg.match(/viewBox="([^"]+)"/); const inner=svg.replace(/^.*?<svg[^>]*>/s,'').replace(/<\/svg>\s*$/s,'');
    if(!vm){ m.kind='text';m.text=key;m.mathFallback=true;continue; }
    const [vx,vy,vw,vh]=vm[1].split(/\s+/).map(Number);
    const resolved={kind:'math-svg',innerSvg:inner,viewBox:{x:vx,y:vy,w:vw,h:vh}};
    cache.set(key,resolved); Object.assign(m,resolved);
  }
  return scene;
}
