import {simulate} from './analysis.mjs';
import {mechanismContext} from './mechanism.mjs';
import {BENCHMARKS,benchmarkScenario} from './evidence.mjs';
import {v15Interpolate} from '../session/core.mjs';

export const candidateVersion='parallel-gastric-1.0';
export const defaultCandidate={fraction:.35,rapid:3,slow:.8,fedClearance:1};
const fields=['gastricEthanolG','intestinalEthanolG','centralEthanolG','eliminatedEthanolG','firstPassEthanolG','caffeineGutMg','caffeineCentralMg','paraxanthineCentralMg','fast'];
const advance=(a,d,h)=>a.map((v,i)=>v+h*d[i]);
// The rapid pool is a subset of total gastric mass. All input, including a
// discrete bolus, is counted once. Rates are held on the correct event side.
export function candidate(core,input,reference,params=defaultCandidate,stepMin=.25){
 const {fraction,rapid,slow,fedClearance}=params;
 if(![fraction,rapid,slow,fedClearance,stepMin].every(Number.isFinite)||fraction<0||fraction>1||rapid<1||rapid>5||slow<.2||slow>1||fedClearance<.7||fedClearance>1.5||stepMin<.05||stepMin>.5)throw Error('Unsupported candidate parameters.');
 const ctx=mechanismContext(core,input,reference),{subject,constants,distribution,doses,meals}=ctx;
 if(subject.ethanolEliminationMode==='zero-order')throw Error('The experimental model requires saturable ethanol elimination.');
 const init=subject.initialConditions,end=subject.simulationDurationH;
 const boundaries=new Set([0,end]);
 for(const d of doses){boundaries.add(d.startH);boundaries.add(d.endH);}
 for(const m of meals){boundaries.add(m.startTimeH);boundaries.add(m.startTimeH+m.durationH);}
 const times=[...boundaries].filter(t=>t>=0&&t<=end).sort((a,b)=>a-b);
 const baseline=init.gastricEthanolG+init.intestinalEthanolG+init.centralEthanolG;
 let maxResidual=0,s=fields.map(k=>init[k]??0),out=[];
 s[8]=s[0]*fraction;
 function record(t){
  const mass=s[0]+s[1]+s[2]+s[3]+s[4];
  maxResidual=Math.max(maxResidual,Math.abs(mass-baseline-core.$J(doses,t).ethanolG));
  if(!s.every(Number.isFinite)||s.some(x=>x< -1e-7)||s[8]>s[0]+1e-7||maxResidual>1e-5)throw Error('Candidate failed mass or stability checks. No comparison was retained.');
  out.push({tH:t,bacGdL:Math.max(0,s[2])*core.RJ(distribution),caffeineMgL:Math.max(0,s[6])/(subject.bodyMassKg*constants.caffeineVdLPerKg),
   paraxanthineMgL:Math.max(0,s[7])/(subject.bodyMassKg*constants.paraxanthineVdLPerKg),gastricFastG:s[8],gastricSlowG:s[0]-s[8]});
 }
 for(let i=0;i<times.length;i++){
  const start=times[i],stop=times[i+1];
  for(const d of doses)if(d.bolus&&d.startH===start){s[0]+=d.ethanolG;s[8]+=d.ethanolG*fraction;s[5]+=d.caffeineMg;}
  record(start);
  if(stop===undefined)break;
  const mid=(start+stop)/2,forcing=core.EM(doses,mid),meal=core.AM(subject,meals,mid);
  const k=core.MM(meal.foodState,constants).gastricEmptyingRatePerH*subject.gastricEmptyingModifier*meal.gastricModifier;
  const spec={...ctx,forcing,absorptionContext:meal,tH:mid,vmaxGPerH:ctx.vmaxGPerH*(meal.foodState==='fasted'?1:fedClearance)};
  const deriv=v=>{
   const state={gastricEthanolG:v[0],intestinalEthanolG:v[1],centralEthanolG:v[2],caffeineGutMg:v[5],caffeineCentralMg:v[6],paraxanthineCentralMg:v[7]};
   const d=core.Pf({...spec,state});
   const extra=k*((rapid-1)*v[8]+(slow-1)*(v[0]-v[8]));
   d.gastricEthanolG-=extra;d.intestinalEthanolG+=extra;
   d.fast=fraction*forcing.ethanolGPerH-(k*rapid+constants.gastricAbsorptionRatePerH)*v[8];
   return fields.map(key=>d[key]);
  };
  const n=Math.ceil((stop-start)*60/stepMin),h=(stop-start)/n;
  for(let j=1;j<=n;j++){
   const a=deriv(s),b=deriv(advance(s,a,h/2)),c=deriv(advance(s,b,h/2)),d=deriv(advance(s,c,h));
   s=s.map((v,l)=>v+h*(a[l]+2*b[l]+2*c[l]+d[l])/6);
   if(j<n)record(start+j*h);
  }
 }
 return {points:out,maxResidual};
}
export function measures(points,key='bacGdL',scale=1000){
 const peak=points.reduce((a,b)=>a[key]>=b[key]?a:b);
 const area=limit=>points.slice(1).reduce((sum,b,i)=>{
  const a=points[i],dt=Math.min(b.tH,limit)-a.tH;
  if(dt<=0)return sum;
  const y=b.tH<=limit?b[key]:a[key]+(b[key]-a[key])*dt/(b.tH-a.tH);
  return sum+(a[key]+y)*.5*dt*60*scale;
 },0);
 return {peak:peak[key]*scale,minutes:peak.tH*60,auc:area(Infinity),early:area(1)};
}
// Magnúsdóttir & Jóhannesson 2000, doi:10.1034/j.1600-0773.2000.pto870610.x
// Table 1, numeric summaries only. Sex, weight (kg), time (min), peak
// (mg/dL), reported area (mg min/dL). Source units g/L multiplied by 100.
const lowDose=[
 ['F',51,35,18.9,1557],['F',55,45,14.5,1032],['M',73,25,12.2,448],
 ['M',100,35,8.5,397],['F',72,25,21.2,963],['F',52,35,13.9,808],
 ['F',47,25,27.7,1838],['M',67,35,12.5,739],['F',65,35,14.3,739],
 ['F',72,25,23.3,1236],['F',80,35,14.5,896],['M',100,25,11.4,456]
];
export function lowDoseCheck(core,params){
 const times=[0,15,25,35,45,60,75,95,115,135];
 const rows=lowDose.map(([sex,massKg,minutes,peak,auc],i)=>{
  const input=benchmarkScenario(core,{id:'low-dose-'+(i+1),cohort:'Fasted low-dose beer',massKg,sex:sex==='F'?'female default':'male default',durationMin:15,food:'fasted',ethanolGPerKg:8.7/massKg});
  input.subject.simulationDurationH=3;
  const r=simulate(core,input),alt=candidate(core,input,r,params);
  const sample=q=>measures(times.map(t=>v15Interpolate(q,t/60)));
  return {id:i+1,sex,massKg,observed:{minutes,peak,auc},reference:sample(r.analysisPoints),candidate:sample(alt.points)};
 });
 const mean=fn=>rows.reduce((s,r)=>s+fn(r),0)/rows.length;
 const summary=['peak','minutes','auc'].map(key=>{
  const stats=name=>({mean:mean(r=>r[name][key]),bias:mean(r=>r[name][key]-r.observed[key]),mae:mean(r=>Math.abs(r[name][key]-r.observed[key]))});
  return {key,observed:mean(r=>r.observed[key]),reference:stats('reference'),candidate:stats('candidate')};
 });
 return {source:'https://doi.org/10.1034/j.1600-0773.2000.pto870610.x',times,rows,summary};
}
export function compareModel(core,input,params){
 const ref=simulate(core,input),alt=candidate(core,input,ref,params);
 const points=ref.analysisPoints??ref.points;
 const metrics=q=>({ethanol:measures(q),caffeine:measures(q,'caffeineMgL',1)});
 const study=[];
 for(const b of BENCHMARKS.filter(x=>x.id.startsWith('jones1997-'))){
  const m=benchmarkScenario(core,{...b,massKg:75.8,durationMin:15,age:24.6}),r=simulate(core,m),z=candidate(core,m,r,params);
  const sample=q=>measures([0,10,20,30,45,60,90,120,150,180,210].map(t=>v15Interpolate(q,t/60)));
  study.push({condition:b.cohort,observed:{peak:b.observed*1000,minutes:b.food==='fasted'?'30–60':'30–90',auc:b.food==='fasted'?3210:1767},
   reference:sample(r.analysisPoints),candidate:sample(z.points)});
 }
 const stride=Math.ceil(alt.points.length/480);
 const series=alt.points.filter((p,i)=>i%stride===0||i===alt.points.length-1).map(p=>({...p,reference:v15Interpolate(points,p.tH).bacGdL}));
 return {version:candidateVersion,reference:metrics(points),candidate:metrics(alt.points),maxResidual:alt.maxResidual,params,study,series,lowDose:lowDoseCheck(core,params)};
}
