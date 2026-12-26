import {v15Clone,v15Finite,v15Id,v15Stable} from '../session/core.mjs';
export const HOUR=3600000;

// Confirmation applies only to these inputs in this session. Cursor motion is independent.
export function clockKey(state){
 const p=state.presentation;
 return v15Stable(v15Clone([p.scenarioAnchorInstant,p.scenarioTimeZone,state.document.mainScenario]));
}
export function elapsed(anchor,now,horizon){
 const t=(now-Date.parse(anchor))/HOUR;
 return Number.isFinite(t)&&t>=0&&t<=horizon?t:null;
}
export function canMoveClock(frame){
 const s=frame.document.mainScenario.subject;
 return !(s.mealEvents?.length||frame.markers?.length||frame.experience?.events?.length||frame.experience?.ratings?.length||
   frame.science?.observations?.length||frame.science?.datasetContext||frame.document.comparisonEnabled||frame.experiment||Object.values(s.initialConditions??{}).some(v=>v>0));
}
export function prepareClock(source,inputs,now,id){
 const frame=v15Clone(source),p=frame.presentation,{subject,doseEvents}=frame.document.mainScenario;
 const horizon=subject.simulationDurationH;
 const first=doseEvents.reduce((v,d)=>Math.min(v,d.startTimeH),Infinity);
 let anchor=Date.parse(p.scenarioAnchorInstant);
 if(!Number.isFinite(anchor)||!Number.isFinite(now))throw Error('Check the session date and time in Schedule.');
 const number=(s,label,min,max)=>{
  if(!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(String(s).trim()))throw Error('Use a decimal number for '+label.toLowerCase()+'.');
  const n=v15Finite(s,label);
  if(n<min||n>max)throw Error(label+' must be between '+min+' and '+max+'.');
  return n;
 };
 const move=canMoveClock(frame);
 if(inputs.shift){
  if(!move||!Number.isFinite(first))throw Error('Use Schedule to review linked times before moving this session.');
  const ago=number(inputs.firstAgo,'Minutes since the first intake',0,horizon*60);
  anchor=now-(first+ago/60)*HOUR;
 }
 if(inputs.add){
  if(doseEvents.length>=256)throw Error('This session already has 256 intakes.');
  const ago=number(inputs.ago,'Minutes since starting this drink',0,horizon*60);
  const started=now-ago*60000;
  if(move&&!doseEvents.length)anchor=started;
  if(started<anchor){
   if(!move)throw Error('This starts before the session. Review the calendar and linked records in Schedule.');
   const shift=(anchor-started)/HOUR;
   for(const event of doseEvents)event.startTimeH+=shift;
   anchor=started;
  }
  const ml=number(inputs.ml,'Volume in mL',1,5000),abv=number(inputs.abv,'Alcohol by volume (%)',0,100);
  const caffeine=number(inputs.caffeine,'Caffeine in mg',0,3000);
  const duration=number(inputs.duration,'Drink duration in minutes',1,horizon*60);
  if(!abv&&!caffeine)throw Error('Enter the alcohol strength or caffeine content.');
  if(duration>ago)throw Error('For a finished drink, the duration cannot exceed the time since you started. For a drink in progress, enter only the amount already consumed and elapsed minutes.');
  doseEvents.push({id:id??v15Id('dose'),label:ml+' mL · '+abv+'% ABV'+(caffeine?' · '+caffeine+' mg caffeine':''),
   startTimeH:(started-anchor)/HOUR,durationMin:duration,servings:1,beverageType:'custom',servingVolumeMl:ml,
   ethanolVolumeMl:ml,abvPercent:abv,doseBasis:'volume x ABV x density',caffeineDoseMode:'direct',caffeineMg:caffeine});
 }
 const timeH=(now-anchor)/HOUR;
 if(timeH<0||timeH>horizon)throw Error('Now falls outside this session. Review the start and duration in Schedule.');
 if(!doseEvents.some(d=>d.startTimeH<=timeH))throw Error('All intakes are in the future. Check the first intake time.');
 if(doseEvents.some(d=>d.startTimeH+d.durationMin/60>horizon+1e-8))throw Error('An intake extends beyond the calculation. Extend the session window first.');
 if(inputs.mass!=null)subject.bodyMassKg=number(inputs.mass,'Body mass',1,Number.MAX_SAFE_INTEGER);
 if(inputs.food)subject.foodState=inputs.food;
 if(inputs.physiology)subject.sexOrPhysiologyMode=inputs.physiology;
 Object.assign(p,{scenarioAnchorInstant:new Date(anchor).toISOString(),selectedTimeH:timeH,selectedTimeProvenance:'manual',selectedLandmarkId:null,followNow:false});
 return frame;
}
export function changeLabel(n,limit=1e-5){
 return n>limit?'Rising':n< -limit?'Falling':'Nearly flat';
}
export function nextLandmarks(ctx,end,time){
 const times=new Set([0,end]);
 for(const d of [...ctx.doses,...ctx.meals]){
  const start=d.startH??d.startTimeH,stop=d.endH??(start+d.durationH);
  if(start>=0&&start<=end)times.add(start);
  if(stop>=0&&stop<=end)times.add(stop);
 }
 const sorted=[...times].sort((a,b)=>a-b);
 return [sorted.filter(v=>v<time-1e-7).at(-1),sorted.find(v=>v>time+1e-7)];
}
