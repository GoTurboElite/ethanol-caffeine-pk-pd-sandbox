import {responseContext,axes} from './experience.mjs';
import {v15Interpolate} from '../session/core.mjs';

export const dynamicsVersion='effect-history-1.0';
export const factors=['neutral','traits','situation','profile'];
export const facets=[
 ['extraversion','excitementSeeking','Excitement seeking'],['extraversion','warmth','Social warmth'],
 ['conscientiousness','deliberation','Deliberation'],['conscientiousness','selfDiscipline','Self-discipline'],
 ['neuroticism','anxiety','Anxiety vulnerability'],['agreeableness','compliance','Cooperativeness']
];
export function factorial(context,time){
 const cases=factors.map(mode=>context.at(time,mode));
 const contrast=v=>v[3]-v[2]-v[1]+v[0];
 return Object.entries(axes).map(([id,label])=>{
  const raw=cases.map(s=>{
   const d=s.decomposition[id];
   return ['subject','trait','context','interaction'].reduce((u,k)=>u+d[k+'Contributions'].reduce((v,z)=>v+z.magnitude,0),d.basePD);
  });
  const values=cases.map(s=>s.values[id]),beforeProjection=cases.map(s=>s.decomposition[id].finalValue);
  const structural=contrast(raw),bounded=contrast(beforeProjection),total=contrast(values);
  return {id,label,values,raw,structural,bounds:bounded-structural,projection:total-bounded,total};
 });
}
// Full Cartesian design on the six informal facets, with at most 3^6 points.
// Includes the supplied value even for asymmetric clipping near 0 and 100.
export function sensitivity(context,time,width){
 if(!Number.isFinite(width)||width<0||width>100)throw Error('Choose a range from 0 to 100.');
 const {ctx,input,result,profile,events}=context;
 const p=structuredClone(profile);
 if(!p.applied)throw Error('Enable the profile to vary entered traits.');
 const levels=facets.flatMap(([group,key,label])=>{
  const v=p.traits.bigFiveFacets[group]?.[key];
  return Number.isFinite(v)?[{group,key,label,grid:[...new Set([Math.max(0,v-width),v,Math.min(100,v+width)])]}]:[];
 });
 if(!levels.length)throw Error('Enter at least one of the six quick traits in Profile.');
 const ref=context.at(time,'neutral').values,base=context.at(time).values;
 const rows=Object.keys(axes).map(id=>({id,label:axes[id],base:base[id],min:Infinity,max:-Infinity,reference:ref[id]}));
 let count=0;
 function visit(i){
  if(i<levels.length){
   const {group,key,grid}=levels[i];
   for(const v of grid){p.traits.bigFiveFacets[group][key]=v;visit(i+1);}
   return;
  }
  const y=responseContext(ctx.core,input,result,p,events).at(time,'profile',true).values;
  for(const row of rows){row.min=Math.min(row.min,y[row.id]);row.max=Math.max(row.max,y[row.id]);}
  count++;
 }
 visit(0);
 return {levels,rows,count,time,width};
}

// Exact step for a first-order filter driven by a linear input over each PK interval.
function lag(old,a,b,h,tau){
 if(tau===0)return b;
 const q=h/tau,one=-Math.expm1(-q);
 return old+(a-old)*one+(b-a)*(q<1e-5?q/2-q*q/6:1-one/q);
}
export function historyContext(source,{delayMin=12,recoveryMin=90,attenuation=.25}={}){
 if(![delayMin,recoveryMin,attenuation].every(Number.isFinite)||delayMin<0||delayMin>120||recoveryMin<1||recoveryMin>720||attenuation<0||attenuation>1)throw Error('Invalid history parameters.');
 const {ctx,input,result,profile,events}=source;
 const {core,points,constants,subject}=ctx;
 const trajectory=[];
 for(let i=0;i<points.length;i++){
  const b=points[i],a=points[i-1]??b,old=trajectory.at(-1),dt=b.tH-a.tH;
  const filter=(id,key)=>old&&dt>0?lag(old[id],a[key]??0,b[key]??0,dt,delayMin/60):b[key]??0;
  const ethanol=filter('ethanol','bacGdL'),caffeine=filter('caffeine','caffeineMgL'),metabolite=filter('metabolite','paraxanthineRelativeConc');
  const drive=ethanol/(constants.ethanolEC50GdL+ethanol);
  const adaptation=old&&dt>0?lag(old.adaptation,old.drive,drive,dt,recoveryMin/60):0;
  trajectory.push({tH:b.tH,ethanol,caffeine,metabolite,adaptation,drive});
 }
 const stateAt=t=>v15Interpolate(trajectory,t);
 const transform=(p,t)=>{
  if(!delayMin&&!attenuation)return p;
  const s=stateAt(t);
  const q={...p,bacGdL:s.ethanol,caffeineMgL:s.caffeine,paraxanthineRelativeConc:s.metabolite,
   bacRateGdLPerH:delayMin?(p.bacGdL-s.ethanol)*60/delayMin:p.bacRateGdLPerH};
  const pd=core.EJ({...q,subject,constants});
  // Experimental attenuation of subjective ethanol stimulation only.
  pd.ethanolStimulationIndex*=1-attenuation*s.adaptation;
  return {...q,...pd};
 };
 return {...responseContext(core,input,result,profile,events,transform),stateAt,version:dynamicsVersion,params:{delayMin,recoveryMin,attenuation}};
}

export function pairedTrajectory(context,end,x,y){
 const times=new Set([0,end]);
 for(let m=1;m<end*60;m++)times.add(m/60);
 for(const e of context.events)for(const t of [e.timeH,e.timeH+e.durationH])if(t>=0&&t<=end){
  times.add(t);times.add(Math.max(0,t-1e-7));
 }
 for(const d of context.ctx.doses)for(const t of [d.startH,d.endH])if(t>=0&&t<=end)times.add(t);
 return [...times].sort((a,b)=>a-b).map(t=>{
  const v=context.at(t,'profile',true).values;
  return {tH:t,x:v[x],y:v[y]};
 });
}
