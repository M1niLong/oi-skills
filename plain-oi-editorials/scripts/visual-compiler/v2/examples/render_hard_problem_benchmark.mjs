#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {compile,validateSpec} from '../compile_semantic.mjs';

const here=path.dirname(fileURLToPath(import.meta.url));
const input=process.argv[2]??path.join(here,'hard-problem-complexity.json');
const outSvg=process.argv[3]??path.join(here,'hard-problem-complexity-v2.5.2.svg');
const outPng=process.argv[4]??path.join(here,'hard-problem-complexity-v2.5.2.png');
const outHtml=process.argv[5]??`${outSvg}.html`;
const scene=JSON.parse(fs.readFileSync(input,'utf8'));
const validated=validateSpec(scene),out=compile(validated);
fs.mkdirSync(path.dirname(path.resolve(outSvg)),{recursive:true});
fs.writeFileSync(outSvg,out.svg);fs.writeFileSync(outHtml,out.html);
let backend=null;
try{
  const {Resvg}=await import('@resvg/resvg-js');
  const r=new Resvg(fs.readFileSync(path.resolve(outSvg)),{font:{loadSystemFonts:true,defaultFontFamily:'Noto Sans CJK SC'}});
  fs.writeFileSync(path.resolve(outPng),r.render().asPng());
  if(fs.existsSync(outPng))backend='resvg';
}catch{}
const magick='/opt/imagemagick/bin/magick';
if(fs.existsSync(magick)){
  const m=spawnSync(magick,[path.resolve(outSvg),path.resolve(outPng)],{encoding:'utf8',timeout:15000,maxBuffer:8*1024*1024});
  if(m.status===0&&fs.existsSync(outPng))backend='imagemagick-svg';
}
if(!backend){
  const rsvg=['/usr/bin/rsvg-convert','/usr/local/bin/rsvg-convert'].find(fs.existsSync);
  if(rsvg){
    const r=spawnSync(rsvg,['-o',path.resolve(outPng),path.resolve(outSvg)],{encoding:'utf8',timeout:15000,maxBuffer:8*1024*1024});
    if(r.status===0&&fs.existsSync(outPng))backend='librsvg';
  }
}
if(!backend){
  const chromium=['/usr/bin/chromium','/usr/bin/chromium-browser','/usr/bin/google-chrome'].find(fs.existsSync);
  if(!chromium)throw new Error('No PNG renderer available');
  const r=spawnSync(chromium,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--hide-scrollbars',`--window-size=${out.canvas.width},${out.canvas.height}`,'--force-device-scale-factor=1','--virtual-time-budget=900','--run-all-compositor-stages-before-draw',`--screenshot=${path.resolve(outPng)}`,pathToFileURL(path.resolve(outHtml)).href],{encoding:'utf8',timeout:15000,maxBuffer:8*1024*1024});
  if(r.status!==0||!fs.existsSync(outPng))throw new Error(r.stderr||r.stdout||'Chromium screenshot failed');
  backend='chromium';
}
console.log(JSON.stringify({svg:path.resolve(outSvg),png:path.resolve(outPng),html:path.resolve(outHtml),render_backend:backend,semantic_qa:out.semanticDiagnostics.qa.pass,caption_ablation:out.semanticDiagnostics.qa.captionAblationPass,geometry_mode:validated.renderSpec.__semantic_compiler?.geometry_mode,composition:out.semanticDiagnostics.composition,view_tagging:out.semanticDiagnostics.viewTagging},null,2));
