import {boxesIntersect, distanceBoxToBox} from './geometry.mjs';
import {TOKENS} from './tokens.mjs';

function markBox(m){
  if(m.bbox) return m.bbox;
  if(m.kind==='rect') return {x:m.x,y:m.y,x2:m.x+m.w,y2:m.y+m.h,w:m.w,h:m.h,cx:m.x+m.w/2,cy:m.y+m.h/2};
  if(m.kind==='node') return {x:m.x-m.r,y:m.y-m.r,x2:m.x+m.r,y2:m.y+m.r,w:2*m.r,h:2*m.r,cx:m.x,cy:m.y};
  if(m.kind==='text'){
    const fs=m.className==='title'?TOKENS.titleSize:m.className==='section-label'?16:m.className==='conclusion'?20:TOKENS.labelSize;
    const w=Math.max(fs*0.8,String(m.text??'').length*fs*0.58),h=fs*1.25;
    const x=m.anchor==='start'?m.x:m.anchor==='end'?m.x-w:m.x-w/2;
    return {x,y:m.y-h*0.82,x2:x+w,y2:m.y-h*0.82+h,w,h,cx:x+w/2,cy:m.y-h*0.82+h/2};
  }
  if(m.kind==='math-svg'){
    const fs=m.className==='conclusion'?22:m.className==='scope-label'?20:19,h=fs*1.35,w=h*(m.viewBox.w/m.viewBox.h);
    const x=m.anchor==='start'?m.x:m.anchor==='end'?m.x-w:m.x-w/2,y=m.y-h*0.82;
    return {x,y,x2:x+w,y2:y+h,w,h,cx:x+w/2,cy:y+h/2};
  }
  return null;
}

export function validateStaticScene(scene){
  const issues=[],warnings=[]; const byId=new Map(scene.marks.map(m=>[m.id,m]));
  const boxes=new Map(scene.marks.map(m=>[m.id,markBox(m)]));
  for(const m of scene.marks){
    if(m.role==='enclosure'&&m.bbox&&m.groupMembers){
      for(const id of m.groupMembers){const b=boxes.get(id);if(!b)continue;if(b.x<m.bbox.x||b.x2>m.bbox.x2||b.y<m.bbox.y||b.y2>m.bbox.y2)issues.push({type:'member-outside-enclosure',enclosure:m.id,member:id});}
    }
  }
  const labels=scene.marks.filter(m=>['text','math-svg'].includes(m.kind));
  for(let i=0;i<labels.length;i++)for(let j=i+1;j<labels.length;j++){
    const a=labels[i],b=labels[j]; if(a.attachTo===b.id||b.attachTo===a.id)continue; const A=boxes.get(a.id),B=boxes.get(b.id); if(!A||!B)continue;
    if(boxesIntersect(A,B))warnings.push({type:'approx-text-overlap',a:a.id,b:b.id});
    else {const g=distanceBoxToBox(A,B);if(g<TOKENS.minimumGap*0.35)warnings.push({type:'approx-tight-gap',a:a.id,b:b.id,gap:+g.toFixed(1)});}
  }
  return {status:issues.length?'invalid':'valid',hard_issues:issues,warnings,mode:'static-approximation'};
}
