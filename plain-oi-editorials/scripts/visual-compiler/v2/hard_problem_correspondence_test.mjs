import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import assert from 'node:assert/strict';
import {normalizeSemanticScene} from './semantic_scene.mjs';
import {compile,validateSpec} from './compile_semantic.mjs';
const here=dirname(fileURLToPath(import.meta.url));
const scene=JSON.parse(await readFile(join(here,'examples','hard-problem-complexity.json'),'utf8'));
const block=id=>scene.blocks.find(b=>b.id===id);
const axis=block('position-axis').axis,byId=new Map(axis.items.map(x=>[x.id,x]));
for(const id of ['p1','p2','pj','pt']){const item=byId.get(id);assert(item);assert.equal(item.axis_label,true);assert(item.value_label);}
assert.equal(byId.get('pj').value_label,'a_{p_j}');
assert.equal(axis.selections.find(x=>x.id==='A').to,'pj');
assert.equal(axis.selections.find(x=>x.id==='B').from,'pj');
const mono=axis.monotone_groups.find(x=>x.id==='fixed-x-p-values');
assert.deepEqual(mono.members,['p1','p2','pj','pt']);assert.match(mono.inequality_text,/p_j/);assert.equal(mono.show_member_labels,false);

const semantic=normalizeSemanticScene(scene);
for(let i=0;i<4;i++){
  const id=`receiver:R${i}`,views=semantic.identity.views.filter(v=>v.semanticId===id);
  assert(views.some(v=>v.id===`tree:R${i}`),`${id} tree view missing`);
  assert(views.some(v=>v.id===`doubling:R${i}`),`${id} doubling view missing`);
  const treeView=views.find(v=>v.id===`tree:R${i}`),dblView=views.find(v=>v.id===`doubling:R${i}`);
  assert.equal(treeView.locator.attribute,'data-selection-id');
  assert.equal(treeView.locator.value,`receiver-range:R${i}`);
  assert.equal(dblView.locator.attribute,'data-correspondence-stage-id');
  assert.equal(dblView.locator.value,`R${i}`);
}

const tree=block('receiver-growth'),dbl=block('receiver-doubling');
for(const r of tree.receivers){const math=r.size_label.runs.find(x=>x.kind==='math');assert.match(math.tex,/^\\ge /,'tree visual label should stay geometry-stable and not grow R_i text');}
assert.deepEqual(dbl.stage_ids,['R0','R1','R2','R3']);
assert.deepEqual(dbl.align_to_anchors,[
  'receiver-growth:spine:u0','receiver-growth:spine:u1',
  'receiver-growth:spine:u2','receiver-growth:spine:u3'
]);
for(const lab of dbl.labels)assert(!/R_/.test(lab.tex),'doubling visual label should stay compact; visible identity is carried by alignment, not duplicated R_i prose');
const out=compile(validateSpec(scene));
assert.match(out.svg,/data-doubling-layout="correspondence-aligned"/);
assert.match(out.svg,/data-object-level-correspondence="true"/);
for(let i=0;i<4;i++){
  assert.match(out.svg,new RegExp(`data-correspondence-stage-id="R${i}"`));
  assert.match(out.svg,new RegExp(`data-correspondence-edge-id="R${i}"`));
  assert.match(out.svg,new RegExp(`data-view-id="tree:R${i}"`));
  assert.match(out.svg,new RegExp(`data-view-id="doubling:R${i}"`));
}
const widths=[...out.svg.matchAll(/data-correspondence-stroke-width="([^"]+)"/g)].map(m=>Number(m[1]));
const opacities=[...out.svg.matchAll(/data-correspondence-opacity="([^"]+)"/g)].map(m=>Number(m[1]));
assert.equal(widths.length,4);assert(widths.every(x=>x>0&&x<=1.2),'correspondence lines must remain thinner than native tree branches');
assert.equal(opacities.length,4);assert(opacities.every(x=>x>=.3&&x<=.58),'correspondence lines must remain visible but secondary');
assert.match(out.svg,/ C /,'correspondence should use a direct smooth source-target path');
console.log('ok explicit low-salience object-level correspondence + exact semantic view locators');
