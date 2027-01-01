import {normalizeOrderedAxis,layoutOrderedAxis,renderOrderedAxis,resolveAxisSelection,ORDERED_AXIS_ABI_VERSION,AXIS_SELECTION_ABI_VERSION,AXIS_SELECTION_KINDS,AXIS_NODE_TYPES,MONOTONE_GROUP_DIRECTIONS} from './ordered_axis.mjs';

const axis=normalizeOrderedAxis({
  id:'axis-exhaustive',domain_kind:'index',style:{lane_step:24},
  items:[
    {id:'a',label:'a',node_type:'plain',position:.03,value_rank:1,axis_label:false},
    {id:'b',label:'b',node_type:'focus',position:.15,lane:'above-1',height:-3,value_rank:2,axis_label:false},
    {id:'c',label:'c',node_type:'target',position:.28},
    {id:'d',label:'d',node_type:'counted',position:.41,lane:'below-1',height:4,value_rank:3,axis_label:false},
    {id:'e',label:'e',node_type:'boundary',position:.54},
    {id:'f',label:'f',node_type:'projected',position:.66,lane:'above-2'},
    {id:'g',label:'g',node_type:'interval-end',position:.78},
    {id:'h',label:'H',node_type:'cluster',position:.89,lane:'below-2'},
    {id:'gap',kind:'gap',label:'⋯',position:.95}
  ],
  selections:[
    {id:'band',kind:'axis_interval',from:'a',to:'c',label:'band',endpoint:{left:'open',right:'closed'},depiction:{family:'span_band',boundary:'span-with-outline',lane:'below-1',height:16},style:{fill:'#dceafe',stroke:'#426b96',opacity:.24}},
    {id:'under',kind:'axis_interval',from:'b',to:'d',label:'under',depiction:{family:'underlay',boundary:'bracket',lane:'above-2',height:14,label_placement:'external'},style:{fill:'#ffe9bb',stroke:'#a66300',opacity:.18}},
    {id:'halo',kind:'axis_interval',from:'c',to:'f',label:'halo',depiction:{family:'halo-band',boundary:'underbrace',lane:'below-2',height:18},style:{fill:'#d9efe7',stroke:'#19755f',opacity:.20}},
    {id:'caps',kind:'axis_interval',from:'e',to:'g',label:'cap',depiction:{family:'span_band',boundary:'cap',lane:'above-1',height:12},style:{fill:'#f0edff',stroke:'#6e55c7',opacity:.20}},
    {id:'dash',kind:'axis_window',from:'f',to:'h',depiction:{family:'soft-window',boundary:'dashed-range',lane:'below-1',height:12},style:{fill:'#eef2f7',stroke:'#64748b',opacity:.14,dash:'4 4'}},
    {id:'members',kind:'axis_members',ids:['b','d','h'],style:{fill:'#fff5dc',stroke:'#b36b00',opacity:.18}},
    {id:'gap-sel',kind:'axis_gap',gap:'gap'}
  ],
  monotone_groups:[{id:'values',members:['a','b','d'],direction:'increasing',lane:'above-3',span:62,inequality_tex:'v_a<v_b<v_d',value_window:{lower_rank:0,upper_rank:4,lower_tex:'L',upper_tex:'U',label:'value window'}}],
  relations:[
    {id:'bundle',kind:'bundle',sources:['b','d','h'],target:'c',label:'bundle',lane:'above-1'},
    {id:'ann',kind:'annotation',selection:'band',label:'annotation',lane:'below-3'}
  ],
  aggregates:[{id:'agg',source:{selection:'members'},label:'counted set',result_tex:'O(m)',target:'c',relation:'to target',lane:'below-3'}],
  zooms:[{id:'zoom',selection:'band',label:'zoom'}]
});
if(axis.abiVersion!==ORDERED_AXIS_ABI_VERSION||axis.selectionAbiVersion!==AXIS_SELECTION_ABI_VERSION)throw new Error('axis ABI mismatch');
if(ORDERED_AXIS_ABI_VERSION!=='1.1'||AXIS_SELECTION_KINDS.length!==4||AXIS_NODE_TYPES.length<8||MONOTONE_GROUP_DIRECTIONS.length!==2)throw new Error('axis vocabulary incomplete');
const g=layoutOrderedAxis(axis,{x:10,y:10,w:700,h:300});
if(!g.diagnostics.hasTintedIntervals||!g.diagnostics.hasHeightOffsets||!g.diagnostics.hasGap||!g.diagnostics.hasZoom||!g.diagnostics.hasBundle||!g.diagnostics.hasMonotoneValueChannel)throw new Error('axis diagnostics incomplete');
const r=renderOrderedAxis(axis,{x:10,y:10,w:700,h:300});
for(const token of [
  'data-ordered-axis-abi="1.1"','data-axis-selection-abi="1.0"','data-axis-selection-id="band"','data-axis-selection-id="under"','data-axis-selection-id="halo"','data-axis-selection-id="caps"','data-axis-selection-id="dash"','data-axis-selection-id="members"',
  'data-axis-endpoint="open"','data-axis-endpoint="closed"','data-axis-node-type="plain"','data-axis-node-type="focus"','data-axis-node-type="target"','data-axis-node-type="counted"','data-axis-node-type="boundary"','data-axis-node-type="projected"','data-axis-node-type="interval-end"','data-axis-node-type="cluster"',
  'data-axis-gap-id="gap"','data-axis-relation-kind="bundle"','data-axis-aggregate-id="agg"','data-axis-zoom-id="zoom"','data-axis-monotone-group-id="values"','data-axis-monotone-direction="increasing"','data-axis-value-window="true"'
])if(!r.svg.includes(token))throw new Error(`missing ${token}`);
const extra=resolveAxisSelection(axis,{id:'extra',kind:'axis_members',ids:['a','g']});
if(extra.ids.join(',')!=='a,g')throw new Error('axis selection resolver failed');
console.log('ok ordered axis ABI 1.1 exhaustive feature test');
