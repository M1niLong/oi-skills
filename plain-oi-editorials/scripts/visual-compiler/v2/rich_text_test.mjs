import {normalizeRichText,measureRichText,renderRichText,renderRichTextBox,richTextToPlain,richTextHasMath,RICH_TEXT_ABI_VERSION} from './rich_text.mjs';
import {texSvgWithMetrics} from './math_v2.mjs';
import {compile,validateSpec} from './compile_v2.mjs';

const mixed=normalizeRichText({kind:'rich_text',runs:[
  {kind:'text',text:'fixed '},{kind:'math',tex:'x',mode:'inline'},{kind:'text',text:' has '},{kind:'math',tex:'O(k)',mode:'inline'},{kind:'text',text:' events'}
]});
if(mixed.richTextAbi!==RICH_TEXT_ABI_VERSION||!richTextHasMath(mixed))throw new Error('mixed rich text normalization failed');
if(richTextToPlain(mixed)!=='fixed x has O(k) events')throw new Error('rich text plain projection failed');
const mm=measureRichText(mixed,{size:16});
if(!(mm.width>80&&mm.ascent>0&&mm.descent>0))throw new Error('rich text measurement failed');
const rendered=renderRichText(mixed,{x:20,y:30,size:16});
if(!rendered.svg.includes('data-rich-text-abi="1.0"')||!rendered.svg.includes('data-rich-math-mode="inline"'))throw new Error('rich text SVG contract missing');
const node=renderRichTextBox({kind:'math',tex:'a_{p_i}',mode:'node'},{x:0,y:0,w:54,h:28},{size:16,minSize:8,maxSize:16,defaultMathMode:'node'});
if(node.fontSize>16||!node.svg.includes('data-rich-math-mode="node"'))throw new Error('node math fitting failed');
const tm=texSvgWithMetrics('a_{p_i}',{});if(!(tm.widthEx>0&&tm.ascentEx>0&&tm.descentEx>=0))throw new Error('math baseline metrics missing');

// Compiler integration: a generic graph node can contain mixed prose/math and
// must be content-measured rather than forced into a fixed 24px circle.
const spec=validateSpec({version:'2.0',meta:{title:{kind:'rich_text',runs:[{kind:'text',text:'Rich node'}]}},canvas:{width:760,height:520,background:'#f8fafc'},thesis:{kind:'rich_text',runs:[{kind:'text',text:'state '},{kind:'math',tex:'a_i<b_i',mode:'inline'}]},blocks:[{id:'g',kind:'graph',zone:'hero',topology:'rooted-tree',root:'r',nodes:[{id:'r',label:{kind:'rich_text',runs:[{kind:'text',text:'dp['},{kind:'math',tex:'i',mode:'node'},{kind:'text',text:']'}]}},{id:'v',label:{kind:'math',tex:'a_{p_i}',mode:'node'}}],edges:[{from:'r',to:'v'}]}]});
const out=compile(spec);
if(!out.svg.includes('data-node-content="rich-text"'))throw new Error('generic graph nodes did not use rich content sizing');
if(!out.svg.includes('data-rich-math-mode="node"'))throw new Error('generic graph node math missing');
if(!out.svg.includes('data-rich-text-abi="1.0"'))throw new Error('scene root must advertise Rich Text ABI');
console.log('ok Rich Text ABI 1.0 — universal prose/math carrier + baseline metrics + node fitting');
