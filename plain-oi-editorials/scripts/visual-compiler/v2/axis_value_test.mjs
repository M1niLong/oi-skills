import {normalizeOrderedAxis,layoutOrderedAxis,renderOrderedAxis,ORDERED_AXIS_ABI_VERSION,MONOTONE_GROUP_DIRECTIONS} from './ordered_axis.mjs';

const raw={
  id:'generic-value-axis',domain_kind:'index',style:{lane_step:28},
  items:[
    {id:'alpha',label:'α',position:.12,node_type:'counted',axis_label:false,value_rank:1,value_label:'v₁'},
    {id:'beta',label:'β',position:.35,node_type:'counted',axis_label:false,value_rank:2,value_label:'v₂'},
    {id:'gamma',label:'γ',position:.62,node_type:'counted',axis_label:false,value_rank:4,value_label:'v₃'},
    {id:'target',label:'t',position:.84,node_type:'target'}
  ],
  selections:[{id:'members',kind:'axis_members',ids:['alpha','beta','gamma']}],
  monotone_groups:[{
    id:'evidence',members:['alpha','beta','gamma'],direction:'increasing',lane:'above-2',span:70,
    inequality_tex:'v_1<v_2<v_3',
    value_window:{lower_rank:0,upper_rank:5,lower_tex:'L',upper_tex:'U',label:'window'}
  }],
  aggregates:[{id:'agg',source:{selection:'members'},target:'target',result_tex:'O(m)',lane:'below-2'}]
};
const axis=normalizeOrderedAxis(raw);
if(axis.abiVersion!==ORDERED_AXIS_ABI_VERSION||ORDERED_AXIS_ABI_VERSION!=='1.1')throw new Error('Ordered Axis ABI 1.1 expected');
if(MONOTONE_GROUP_DIRECTIONS.join(',')!=='increasing,decreasing')throw new Error('monotone direction vocabulary incomplete');
if(!axis.diagnostics.hasMonotoneValueChannel)throw new Error('monotone value-channel diagnostic missing');
const layout=layoutOrderedAxis(axis,{x:0,y:0,w:800,h:280});
const pts=layout.monotoneGroups[0].points;
if(!(pts[0].valueY>pts[1].valueY&&pts[1].valueY>pts[2].valueY))throw new Error('increasing values must rise visually');
const rendered=renderOrderedAxis(axis,{x:0,y:0,w:800,h:280});
for(const token of ['data-axis-has-monotone-value-channel="true"','data-axis-monotone-group-id="evidence"','data-axis-monotone-direction="increasing"','data-axis-value-window="true"','data-axis-value-point-id="alpha"','data-axis-monotone-inequality="true"'])if(!rendered.svg.includes(token))throw new Error(`missing ${token}`);
let failed=false;
try{normalizeOrderedAxis({...raw,monotone_groups:[{id:'bad',members:['alpha','beta','gamma'],direction:'decreasing'}]});}catch{failed=true;}
if(!failed)throw new Error('monotonicity mismatch must fail rather than silently flip the proof channel');
console.log('ok ordered axis ABI 1.1 monotone value-channel regression');
