import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {core,root} from './helpers.mjs';
import {simulate,runScience} from '../src/science/analysis.mjs';
import {emptyScience,validateObservation} from '../src/science/schema.mjs';
import {responseContext,responseSeries,axes} from '../src/science/experience.mjs';
import {sensitivity,facets,factorial} from '../src/science/dynamics.mjs';
import {v15Interpolate} from '../src/session/core.mjs';

// Use the checked-in release as a reference worker. Measure kernel work, not
// elapsed time, so that slower CI machines expose the same regressions.
const archive=fs.readFileSync(path.join(root,'public','standalone-v4.1.0.html'),'utf8');
const source=id=>archive.split('<script id="'+id+'" type="text/plain">')[1].split('</script>')[0];
const previous=new Function(source('pk-kernel-source')+';return PKCore;')(),kernel=core();
const installWorker=new Function('self','PKCore','setTimeout',source('pk-science-worker-source'));
const input={
 subject:{...structuredClone(kernel.St),simulationDurationH:3,caffeineHalfLifeH:5},
 constants:kernel.bt(90),
 doseEvents:[{id:'one',label:'Mixed',startTimeH:0,durationMin:15,caffeineMg:100,ethanolGrams:12,servings:1}]
};
const numerical=simulate(kernel,input);
async function compare(request,label){
 const initial=structuredClone(request);
 let oldCount=0,count=0,expected;
 const oldProgress=[],progress=[];
 const worker={postMessage(m){
  if(m.type==='error')throw Error(m.message);
  if(m.type==='result')expected=m.result;
  if(m.type==='progress')oldProgress.push([m.done,m.total,m.phase]);
 }};
 installWorker(worker,{...previous,Mr(...args){oldCount++;return previous.Mr(...args);}},queueMicrotask);
 await worker.onmessage({data:{request:structuredClone(request),id:1}});
 const result=await runScience({...kernel,Mr(...args){count++;return kernel.Mr(...args);}},request,{
  yield:async()=>{},progress:(done,total,phase)=>progress.push([done,total,phase])
 });
 assert.deepEqual(request,initial);
 assert.deepEqual(progress,oldProgress);
 assert.deepEqual({...result,computedAt:null},{...expected,computedAt:null});
 console.log('PASS '+label+' matches v4.1. Solver calls '+oldCount+' -> '+count);
 return {oldCount,count,result};
}

for(const t of [-1,0,.001,.25,.641,1,3,3.01]){
 const all=v15Interpolate(numerical.analysisPoints,t);
 const projected=v15Interpolate(numerical.analysisPoints,t,['bacGdL','caffeineMgL']);
 assert.deepEqual(projected,all&&{tH:t,bacGdL:all.bacGdL,caffeineMgL:all.caffeineMgL});
}
const document=emptyScience();
const truth=structuredClone(input);
truth.subject.caffeineHalfLifeH=6.75;
const observed=simulate(kernel,truth).analysisPoints;
document.observations=[.2,.35,.5,.75,1,1.25,1.5,2,2.5,3].map((timeH,index)=>validateObservation({
 id:'r'+index,timeH,analyte:'caffeine',unit:'mg/L',matrix:'plasma',sd:.04,
 value:v15Interpolate(observed,timeH).caffeineMgL,role:index===3?'evaluation':'calibration',
 qualifier:index===7?'<':'='
},index));
const fit=await compare({kind:'fit',input,document},'Single-parameter fit with held-out and censored observations');
assert.ok(fit.count<fit.oldCount/2);
const joint=structuredClone(document);
joint.fit.parameters.push({id:'caffeineVdLPerKg',lower:.4,upper:.95});
const two=await compare({kind:'fit',input,document:joint},'Joint fit and nuisance profiles');
assert.ok(two.count<two.oldCount);
let cancel=false;
await assert.rejects(runScience(kernel,{kind:'fit',input,document},{
 progress:(done,total,phase)=>{if(phase==='Optimising'&&done===20)cancel=true;},
 cancelled:()=>cancel,yield:async()=>{}
}),/cancelled/);

Object.assign(document.uncertainty,{
 paired:true,samples:16,correlation:[[1,.35],[.35,1]],
 parameters:[...document.uncertainty.parameters,{id:'caffeineVdLPerKg',lower:.4,upper:.95,distribution:'lognormal',cv:.18}],
 observationError:{model:'additive',ethanol:.001,caffeine:.04}
});
const B=structuredClone(input);
const request={kind:'uncertainty',input,document,comparison:{A:input,B}};
const paired=await compare(request,'Identical paired uncertainty with independent measurement errors');
assert.equal(paired.count,paired.oldCount/2);
assert.ok(paired.result.predictiveGrid.some(r=>r.difference.caffeine.p95!==0));
const captured=await runScience(kernel,request,{yield:async()=>{B.doseEvents[0].startTimeH=.125;}});
assert.equal(captured.comparison.B.doseEvents[0].startTimeH,0);
assert.deepEqual(captured.pairedGrid,paired.result.pairedGrid);
const shifted=await compare(request,'Different paired intake times');
assert.equal(shifted.count,shifted.oldCount);
assert.ok(shifted.result.pairedGrid.some(r=>r.bacDifference.p50!==0));

// Brute force the old independent-state strategy for all six traits.
const profile=kernel.hn(),events=[{timeH:.25,key:'acuteStress',value:'high',durationH:1}];
profile.applied=true;
for(const [group,key] of facets){
 profile.traits.bigFiveFacets[group]??={};
 profile.traits.bigFiveFacets[group][key]=50;
}
const before=structuredClone(profile);
let states=0;
const counted={...kernel,Pf(...args){states++;return kernel.Pf(...args);}};
const ctx=responseContext(counted,input,numerical,profile,events);
const grid=sensitivity(ctx,1,20);
assert.equal(grid.count,729);
assert.equal(states,1);
assert.deepEqual(profile,before);
states=0;
const neutral=ctx.at(1,'neutral').values,base=ctx.at(1).values;
const rows=Object.entries(axes).map(([id,label])=>({id,label,base:base[id],min:Infinity,max:-Infinity,reference:neutral[id]}));
for(let n=0;n<729;n++){
 const p=structuredClone(profile);
 facets.forEach(([group,key],i)=>{p.traits.bigFiveFacets[group][key]=[30,50,70][Math.floor(n/3**i)%3];});
 const y=responseContext(counted,input,numerical,p,events).at(1,'profile',true).values;
 for(const row of rows){row.min=Math.min(row.min,y[row.id]);row.max=Math.max(row.max,y[row.id]);}
}
assert.equal(states,731);
assert.deepEqual(grid.rows,rows);
states=0;
const factors=factorial(ctx,1);
assert.equal(states,1);
for(const row of factors)assert.deepEqual(row.values,['neutral','traits','situation','profile'].map(mode=>ctx.at(1,mode).values[row.id]));
console.log('PASS Six-trait grid matches independent states across all 18 axes. PK state evaluations 731 -> 1, factorial 4 -> 1');

// Two coincident peaks can share refinement samples at exactly equal times.
let calls=0;
const coincident={ctx:{doses:[],meals:[]},at(time){
 calls++;
 const value=1-(time-.508)**2;
 return {time,values:{a:value,b:value}};
}};
const oneAxis=responseSeries(coincident,1,[],'profile',['a']),oneCount=calls;
calls=0;
assert.deepEqual(responseSeries(coincident,1,[],'profile',['a','b']),oneAxis);
assert.equal(calls,oneCount);
assert.ok(oneCount>61);
console.log('PASS Identical response peaks share refinement evaluations within a single series');
