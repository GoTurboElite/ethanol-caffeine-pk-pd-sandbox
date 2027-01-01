import {mechanismContext,selectedState} from './mechanism.mjs';

export const origins=['self-report','observer','instrument','hypothetical','inferred','unknown'];
export const responseVersion='experience-1.0';
export const axes={
 inhibitoryControlLoss:'Inhibitory control loss',judgmentRiskDrift:'Judgement drift',
 dividedAttentionLoad:'Divided attention load',motorReactionUnreliability:'Motor inconsistency',
 memoryEncodingFragility:'Encoding difficulty',wakefulActivation:'Wakeful activation',
 sedativeFatigueLoad:'Sedative load',anxiousActivation:'Anxious activation',taskPersistenceDrive:'Task persistence',
 perceivedControl:'Perceived control',confidencePerformanceMismatch:'Confidence–performance mismatch',
 selfMonitoringDegradation:'Self-monitoring difficulty',stoppingRuleResistance:'Resistance to stopping',
 continuationPressure:'Pressure to continue intake',protectiveRegulatoryStrength:'Regulatory restraint',
 socialExpressivity:'Social expression',affectiveVolatility:'Affective volatility',conflictReactivity:'Conflict sensitivity'
};
export const ratings={stimulation:'Stimulation',sedation:'Sedation',anxiety:'Tension',control:'Perceived control',intoxication:'Perceived intoxication',engagement:'Social engagement',urge:'Urge to continue drinking'};
export const situations={
 socialScale:['unknown','alone','small','large'],socialFamiliarity:['unknown','familiar','mixed','unfamiliar'],
 environmentalStimulation:['unknown','low','moderate','high'],accountability:['unknown','none','peer','formal','supervised'],
 conflictLoad:['unknown','low','moderate','high'],taskDemand:['unknown','low','moderate','high'],
 sessionIntent:['unknown','no-further-intake','planned-limit','open-ended','heavy-session'],
 stoppingPlan:['unknown','none','implicit','explicit'],acuteStress:['unknown','low','moderate','high'],
 substanceFamiliarity:['unknown','low','moderate','high']
};
export const words=id=>String(id).replace(/([a-z])([A-Z])/g,'$1 $2').replaceAll('-',' ').toLowerCase().replace(/^./,x=>x.toUpperCase());
export function validateExperience(value={events:[],ratings:[]}){
 const check=(items,type)=>{
  if(!Array.isArray(items)||items.length>100)throw Error('Use up to 100 '+type+' records.');
  const used=new Set();
  return items.map(({timeH,key,value,source,durationH})=>{
   if(!Number.isFinite(timeH)||timeH<0||timeH>8760||typeof key!=='string')throw Error('Enter a valid elapsed time.');
   if(type==='context'){
    if(!Object.hasOwn(situations,key)||!situations[key].includes(value))throw Error('Invalid context change.');
    if(used.has(key+'@'+timeH))throw Error('Remove the existing change at this time first.');
    used.add(key+'@'+timeH);
    if(durationH!=null&&(!Number.isFinite(durationH)||durationH<=0||durationH>8760))throw Error('Use a positive context duration in hours.');
    if(source!=null&&!origins.includes(source))throw Error('Invalid setting source.');
    return {timeH,key,value,...(durationH!=null?{durationH}:{}),...(source?{source}:{})};
   }
   if(!Object.hasOwn(ratings,key)||!Number.isFinite(value)||value<0||value>10||!['self-report','observer','synthetic','published'].includes(source))throw Error('Enter a rating from 0 to 10 and a valid source.');
   return {timeH,key,value,source};
  }).sort((a,b)=>a.timeH-b.timeH);
 };
 const data={events:check(value.events,'context'),ratings:check(value.ratings,'rating')};
 if(value.sources!=null){
  const entries=Object.entries(value.sources);
  if(entries.length>60||entries.some(([key,x])=>!/^([a-zA-Z]+)\.([a-zA-Z]+)$/.test(key)||key.length>100||!origins.includes(x?.source)||!Number.isFinite(x.score)||x.score<0||x.score>100))throw Error('Invalid facet provenance.');
  data.sources=Object.fromEntries(entries.map(([key,{source,score}])=>[key,{source,score}]));
 }
 return data;
}

// Find independent passages at the same concentration. Exact knots count once.
// Plateaus are ambiguous. A second passage must have the opposite slope.
export function oppositePassages(points,time,level){
 if(!(level>1e-10))return [];
 const knot=points.findIndex(p=>Math.abs(p.tH-time)<1e-10);
 if(knot>0&&knot<points.length-1&&(level-points[knot-1].bacGdL)*(points[knot+1].bacGdL-level)<=0)return [];
 const output=[];
 let direction=0;
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],dy=b.bacGdL-a.bacGdL;
  if(time>=a.tH&&time<b.tH||i===points.length-1&&time===b.tH)direction=Math.sign(dy);
  if(!dy)continue;
  const f=(level-a.bacGdL)/dy;
  if(f<0||f>=1&&i!==points.length-1||f>1)continue;
  if(f===0&&i>1&&Math.sign(a.bacGdL-points[i-2].bacGdL)!==Math.sign(dy))continue;
  const t=a.tH+f*(b.tH-a.tH);
  if(Math.abs(t-time)>1e-7)output.push({time:t,sign:Math.sign(dy)});
 }
 return output.filter((m,i)=>m.sign===-direction&&
  ![output[i-1],output[i+1]].some(n=>n&&Math.abs(n.time-m.time)<1e-7))
  .map(m=>m.time).sort((a,b)=>Math.abs(a-time)-Math.abs(b-time));
}

export function profileAt(profile,events,time){
 if(!profile.applied||!events.length)return profile;
 const context={...profile.context};
 for(const item of events){if(item.timeH>time)break;context[item.key]=item.durationH!=null&&time>=item.timeH+item.durationH?profile.context[item.key]:item.value;}
 return {...profile,context};
}
export function alternative(core,p,mode){
 const q=p.applied?structuredClone(p):core.hn();
 if(mode==='neutral')return core.hn();
 if(mode==='traits'){q.context=core.OZ();return q;}
 if(mode==='situation'){q.traits=core.hn().traits;return q;}
 if(mode==='stress'){q.applied=true;q.context.acuteStress='high';}
 if(mode==='plan'){q.applied=true;q.context.stoppingPlan='explicit';}
 if(mode==='deliberation'){
  q.applied=true;q.traits.sourceBasis='informal-estimate';
  const f=q.traits.bigFiveFacets;
  f.conscientiousness={...f.conscientiousness,deliberation:90};
 }
 return q;
}

// Preserve the historical kernel for portable comparisons. The interpretation
// projects baseline-relative responses with continuous onset near zero exposure.
export function responseContext(core,input,result,profile,events=[],transform=null){
 const ctx=mechanismContext(core,input,result),subject=input.subject;
 const baseAlertness=100*subject.baselineAlertnessIndex;
 const baseControl=core.So((75+.25*(baseAlertness-50))*subject.perceivedControlCalibration);
 const cache=new Map();
 // One selected PK state can support the entire factorial or trait grid.
 // Keep full decompositions and changing trait combinations out of the cache.
 function prepare(t){
  const selection=selectedState(ctx,t);if(!selection)return null;
  const p=transform?transform(selection.state,t):selection.state;
  const active=profileAt(profile,events,t);
  // Smooth the legacy switch for traces below one percent of reference EC50.
  const gate=x=>{const u=Math.max(0,Math.min(1,x));return u*u*(3-2*u);};
  const ethanol=gate(p.bacGdL/Math.max(1e-12,.01*input.constants.ethanolEC50GdL));
  const caffeine=gate((p.caffeineMgL+(p.paraxanthineRelativeConc||0)*input.constants.paraxanthineRelativePotency)/Math.max(1e-12,.01*input.constants.caffeineEC50MgL));
  const exposure=Math.max(ethanol,caffeine);
  // Recompose both indices after gating each substance independently.
  // This avoids the raw alcohol onset step when caffeine is already present.
  const stim=p.ethanolStimulationIndex*ethanol,sed=p.ethanolSedationIndex*ethanol;
  const caf=p.caffeineAlertnessIndex*caffeine,imp=p.ethanolImpairmentIndex;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const alertness=100*clamp(baseAlertness/100+.35*caf+.2*stim-.35*sed);
  const control=clamp(clamp(.75+.25*(baseAlertness/100-.5)+.25*caf+.15*stim-.45*imp-.25*sed)*subject.perceivedControlCalibration);
  const projected={...p,ethanolStimulationIndex:stim,ethanolSedationIndex:sed,caffeineAlertnessIndex:caf,
   combinedAlertnessIndex:Math.max(0,(alertness-baseAlertness)/100),perceivedControlIndex:control,
   mismatchIndex:clamp(imp*(alertness/100+control)/2)};
  const drive=Math.max(imp,sed,stim,caf);
  return function read(mode='profile',compact=false,traits=null){
   const key=traits?null:mode+'|'+JSON.stringify(active.context);
   let spec=key&&cache.get(key);
   if(!spec){
    const source=traits?{...active,traits}:active;
    const q=mode==='profile'?source:alternative(core,source,mode);
    spec={profile:q,basis:core.KZ(q),resolution:core.qZ(q)};
    if(key)cache.set(key,spec);
   }
   const raw=core.JZ(projected,result,subject,spec.profile,spec.basis,spec.resolution,compact);
   const values={...raw.axisValues};
   const adjustments={};
   function adjust(k,value){adjustments[k]=value-values[k];values[k]=value;}
   const appliedControl=drive>.001?values.perceivedControl:100*control;
   adjust('perceivedControl',100*control+gate((drive-.001)/.001)*(appliedControl-100*control));
   // These constructs explicitly refer to ethanol. A caffeine-only profile
   // cannot create either alcohol-linked mismatch or pressure to keep drinking.
   for(const k of ['confidencePerformanceMismatch','continuationPressure','stoppingRuleResistance'])adjust(k,values[k]*ethanol);
   if(compact)return {time:t,values};
   return {time:t,values,adjustments,point:p,profile:spec.profile,resolution:spec.resolution.resolution,
    decomposition:raw.axisDecomposition,phase:raw.phaseId,alertness,baseAlertness,baseControl,
    ethanolPresent:ethanol>0,exposed:exposure>0};
  };
 }
 const at=(t,mode,compact)=>prepare(t)?.(mode,compact)??null;
 return {at,prepare,ctx,profile,events,input,result};
}

// Anchor samples to the session clock. Search local extrema before reducing the plot.
export function responseSeries(context,end,events,mode='profile',fields=Object.keys(axes)){
 const times=new Set([0,end]);
 for(let m=1;m<end*60;m++)times.add(m/60);
 for(const event of [...context.ctx.doses,...context.ctx.meals]){
  const start=event.startH??event.startTimeH,stop=event.endH??(start+event.durationH);
  for(const t of [start,stop])if(t>=0&&t<=end)times.add(t);
 }
 for(const e of events)for(const t of [e.timeH,e.timeH+e.durationH])if(t>=0&&t<=end){
  times.add(t);if(t>0)times.add(Math.max(0,t-1e-7));
 }
 const grid=[...times].sort((a,b)=>a-b).map(t=>context.at(t,mode,true)).filter(Boolean);
 // Several axes can peak in the same interval. Reuse an exact refinement
 // time within this call, with an explicit cap for very long trajectories.
 const refinements=new Map();
 function read(t){
  if(refinements.has(t))return refinements.get(t);
  const value=context.at(t,mode,true);
  if(refinements.size<2048)refinements.set(t,value);
  return value;
 }
 const extra=new Map();
 for(const key of fields){
  let best=grid.reduce((a,b)=>a.values[key]>=b.values[key]?a:b);
  for(let i=1;i<grid.length-1;i++){
   const a=grid[i-1],b=grid[i],c=grid[i+1];
   if(b.values[key]<best.values[key]-0.05||b.values[key]<=a.values[key]||b.values[key]<c.values[key])continue;
   let lo=a.time,hi=c.time;
   for(let j=0;j<14;j++){
    const dx=(hi-lo)/3,x=read(lo+dx),y=read(hi-dx);
    for(const z of [x,y])if(z.values[key]>best.values[key])best=z;
    if(x.values[key]<y.values[key])lo+=dx;else hi-=dx;
   }
  }
  if(!times.has(best.time))extra.set(best.time,best);
 }
 return [...grid,...extra.values()].sort((a,b)=>a.time-b.time);
}
