#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {compile,validateSpec} from './compile_semantic.mjs';
import {SELECTION_ABI_VERSION} from './selection_abi.mjs';
import {DEPICTION_INTENT_VERSION} from './depiction_policy.mjs';
import {RICH_TEXT_ABI_VERSION} from './rich_text.mjs';
import {exportGsap} from './animation_gsap.mjs';
import {exportManim} from './animation_manim.mjs';
import {IDENTITY_ABI_VERSION} from './semantic_identity.mjs';
import {INFERENCE_ABI_VERSION} from './inference_abi.mjs';
import {STATE_ABI_VERSION,TRANSITION_ABI_VERSION} from './state_abi.mjs';
import {ANIMATION_IR_VERSION} from './animation_ir.mjs';

function parse(){const a={};for(let i=2;i<process.argv.length;i++){const k=process.argv[i];if(k.startsWith('--'))a[k.slice(2)]=process.argv[++i];}return a;}
function chromium(explicit){if(explicit&&fs.existsSync(explicit))return explicit;for(const p of ['/usr/bin/chromium','/usr/bin/chromium-browser','/usr/bin/google-chrome'])if(fs.existsSync(p))return p;return null;}
function ensure(file){fs.mkdirSync(path.dirname(path.resolve(file)),{recursive:true});}

const a=parse();
if(!a.input||(!a.html&&!a.svg&&!a.png&&!a.diagnostics&&!a['animation-json']&&!a.gsap&&!a.manim)){
  console.error('Usage: node cli.mjs --input scene.json [--html out.html] [--svg out.svg] [--png out.png] [--diagnostics out.json] [--animation-json animation.json] [--gsap animation.js] [--manim animation.py]');
  process.exit(2);
}
const source=JSON.parse(fs.readFileSync(a.input,'utf8'));
const validated=validateSpec(source),out=compile(validated),spec=validated.renderSpec;
if(a.html){ensure(a.html);fs.writeFileSync(a.html,out.html);}if(a.svg){ensure(a.svg);fs.writeFileSync(a.svg,out.svg);}let renderBackend=null;
const diag={status:'valid',engine:`semantic-scene-1.0+identity-${IDENTITY_ABI_VERSION}+inference-${INFERENCE_ABI_VERSION}+state-${STATE_ABI_VERSION}+transition-${TRANSITION_ABI_VERSION}+animation-${ANIMATION_IR_VERSION}+layout-abi-1.0+selection-abi-${SELECTION_ABI_VERSION}+depiction-intent-${DEPICTION_INTENT_VERSION}+rich-text-${RICH_TEXT_ABI_VERSION}`,layout_abi:'1.0',selection_abi:SELECTION_ABI_VERSION,depiction_intent:DEPICTION_INTENT_VERSION,rich_text_abi:RICH_TEXT_ABI_VERSION,identity_abi:IDENTITY_ABI_VERSION,inference_abi:INFERENCE_ABI_VERSION,state_abi:STATE_ABI_VERSION,transition_abi:TRANSITION_ABI_VERSION,animation_ir:ANIMATION_IR_VERSION,version:'2.5.0',semantic_qa:out.semanticDiagnostics.qa,animation:out.semanticDiagnostics.animation,semantic_zoom:out.semanticDiagnostics.zoom};
if(a.png){
  ensure(a.png);
  const svgFile=a.svg??`${a.png}.svg`; if(!a.svg)fs.writeFileSync(svgFile,out.svg);
  const magick='/opt/imagemagick/bin/magick';
  if(fs.existsSync(magick)){
    const m=spawnSync(magick,[path.resolve(svgFile),path.resolve(a.png)],{encoding:'utf8',timeout:12000,maxBuffer:8*1024*1024});
    if(m.status===0&&fs.existsSync(a.png))renderBackend='imagemagick-svg';
  }
  if(!renderBackend){
    const c=chromium(a.chromium);if(!c)throw new Error('No PNG renderer available (ImageMagick/Chromium)');
    const html=a.html??`${a.png}.html`;if(!a.html)fs.writeFileSync(html,out.html);
    const r=spawnSync(c,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--hide-scrollbars',`--window-size=${out.canvas.width},${out.canvas.height}`,'--force-device-scale-factor=1','--virtual-time-budget=800','--run-all-compositor-stages-before-draw',`--screenshot=${path.resolve(a.png)}`,pathToFileURL(path.resolve(html)).href],{encoding:'utf8',timeout:9000,maxBuffer:8*1024*1024});
    if(r.status!==0||!fs.existsSync(a.png))throw new Error(r.stderr||r.stdout||'Chromium screenshot failed');renderBackend='chromium';
  }
}
if(a['animation-json']){ensure(a['animation-json']);fs.writeFileSync(a['animation-json'],JSON.stringify(validated.semantic.animation,null,2));}
if(a.gsap){ensure(a.gsap);fs.writeFileSync(a.gsap,exportGsap(validated.semantic.animation));}
if(a.manim){ensure(a.manim);fs.writeFileSync(a.manim,exportManim(validated.semantic.animation));}
if(a.diagnostics){ensure(a.diagnostics);diag.render_backend=renderBackend;diag.blocks=spec.blocks.map(b=>({id:b.id,kind:b.kind,zone:b.zone,local_layout:b.__solved_local_layout??null}));fs.writeFileSync(a.diagnostics,JSON.stringify(diag,null,2));}
console.log(JSON.stringify({version:'2.5.0',html:a.html?path.resolve(a.html):null,svg:a.svg?path.resolve(a.svg):null,png:a.png?path.resolve(a.png):null,animation_json:a['animation-json']?path.resolve(a['animation-json']):null,gsap:a.gsap?path.resolve(a.gsap):null,manim:a.manim?path.resolve(a.manim):null,render_backend:renderBackend,diagnostics:diag},null,2));
