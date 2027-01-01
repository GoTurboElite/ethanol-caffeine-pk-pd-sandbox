import {v15Clone,v15Finite,v15Id,v15Stable} from '../session/core.mjs';
import {intakeOrigin} from '../session/intake-origin.mjs';
export const HOUR=3600000;

function elapsedLabel(delta){
 const minutes=Math.abs(delta)*60;
 const duration=minutes<1?'<1 min':Math.floor(minutes+1e-8)+' min';
 if(minutes<1e-7)return 'First intake starts here';
 return duration+(delta<0?' before first intake':' since first intake');
}
export function clockContext(state,time,active=false){
 const doses=state.document.mainScenario.doseEvents;
 const {exampleDoseIds,recordedDoseIds}=intakeOrigin(state.presentation,doses);
 const example=exampleDoseIds.length>0,recorded=doses.length>0&&recordedDoseIds.length===doses.length;
 let first=Infinity,underway=0,future=0;
 for(const d of doses){
  first=Math.min(first,d.startTimeH);
  if(d.startTimeH>time+1e-9)future++;
  else if(d.startTimeH+d.durationMin/60>time+1e-9)underway++;
 }
 return {example,recorded,source:example?'Example':active?'Now':recorded?'Recorded':'Simulation',
  elapsed:Number.isFinite(first)&&Number.isFinite(time)?elapsedLabel(time-first):'',underway,future};
}

// Confirmation applies only to these inputs in this session. Cursor motion is independent.
export function clockKey(state){
 const p=state.presentation;
 return v15Stable(v15Clone([p.scenarioAnchorInstant,p.scenarioTimeZone,state.document.mainScenario,
  intakeOrigin(p,state.document.mainScenario.doseEvents)]));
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
// Restrict the compact editor to a standalone, direct-dose drink. Preserve
// custom mixtures, grams, multiple servings and linked study data verbatim.
export function editableExample(frame){
 const doses=frame.document.mainScenario.doseEvents,d=doses[0];
 if(doses.length!==1||!frame.presentation.exampleDoseIds?.includes(d.id)||!canMoveClock(frame))return null;
 if(d.servings!==1||d.ethanolGrams!=null||d.caffeineDoseMode!=='direct'||d.doseBasis!=='volume x ABV x density'||
   !['custom','mixed-drink'].includes(d.beverageType)||d.totalServeVolumeMl!=null||d.mixerVolumeMl!=null||
   d.servingVolumeMl!==d.ethanolVolumeMl||d.spiritVolumeMl!=null&&d.spiritVolumeMl!==d.ethanolVolumeMl)return null;
 return d;
}
export function prepareClock(source,inputs,now,id){
 const frame=v15Clone(source),p=frame.presentation,{subject,doseEvents}=frame.document.mainScenario;
 const horizon=subject.simulationDurationH;
 const {exampleDoseIds}=intakeOrigin(p,doseEvents);
 let anchor=Date.parse(p.scenarioAnchorInstant);
 if(!Number.isFinite(anchor)||!Number.isFinite(now))throw Error('Check the session date and time in Schedule.');
 // Keep the editor's focus target attached to the same rule used on commit.
 const fieldError=(field,message)=>Object.assign(Error(message),{field});
 const number=(field,label,min,max)=>{
  const s=inputs[field];
  if(!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(String(s).trim()))throw fieldError(field,'Use a decimal number for '+label.toLowerCase()+'.');
  const n=v15Finite(s,label);
  if(n<min||n>max)throw fieldError(field,label+' must be between '+min+' and '+max+'.');
  return n;
 };
 const move=canMoveClock(frame);
 // A preset has no inherent wall time. Neither Check now nor adding another
 // drink can implicitly adopt its placeholder calendar anchor.
 if(inputs.replaceExample){
  if(!inputs.add||!move||!exampleDoseIds.length||exampleDoseIds.length!==doseEvents.length)
   throw Error('Only a standalone example can be replaced when logging a drink.');
  doseEvents.length=0;
 }else if(exampleDoseIds.length&&!inputs.shift&&(move||!inputs.keepLinkedTime)){
  throw Error(move?'Enter when the first example intake began.':'Review and confirm the linked times.');
 }
 const first=doseEvents.reduce((v,d)=>Math.min(v,d.startTimeH),Infinity);
 if(inputs.shift){
  if(!move||!Number.isFinite(first))throw Error('Use Schedule to review linked times before moving this session.');
  const ago=number('firstAgo','Minutes since the first intake',0,horizon*60);
  anchor=now-(first+ago/60)*HOUR;
 }
 let amount;
 if(inputs.add||inputs.reviewAmount){
  const ml=number('ml','Volume in mL',1,5000),abv=number('abv','Alcohol by volume (%)',0,100);
  const caffeine=number('caffeine','Caffeine in mg',0,3000);
  const durationMin=number('duration','Drink duration in minutes',1,horizon*60);
  if(!abv&&!caffeine)throw fieldError('abv','Enter the alcohol strength or caffeine content.');
  amount={label:ml+' mL · '+abv+'% ABV'+(caffeine?' · '+caffeine+' mg caffeine':''),
   durationMin,servingVolumeMl:ml,ethanolVolumeMl:ml,abvPercent:abv,caffeineMg:caffeine};
 }
 if(inputs.reviewAmount){
  const d=editableExample(frame);
  if(!d||inputs.add)throw Error('Close this window and review the intake in the full editor.');
  if(d.ethanolVolumeMl!==amount.ethanolVolumeMl||d.abvPercent!==amount.abvPercent||d.caffeineMg!==amount.caffeineMg){
   Object.assign(d,amount);
   if(d.beverageType==='mixed-drink')d.spiritVolumeMl=amount.ethanolVolumeMl;
  }else d.durationMin=amount.durationMin;
 }
 if(inputs.add){
  if(doseEvents.length>=256)throw Error('This session already has 256 intakes.');
  const ago=number('ago','Minutes since starting this drink',0,horizon*60);
  const started=now-ago*60000;
  if(move&&!doseEvents.length)anchor=started;
  if(started<anchor){
   if(!move)throw Error('This starts before the session. Review the calendar and linked records in Schedule.');
   const shift=(anchor-started)/HOUR;
   for(const event of doseEvents)event.startTimeH+=shift;
   anchor=started;
  }
  if(amount.durationMin>ago)throw fieldError('duration','For a finished drink, the duration cannot exceed the time since you started. For a drink in progress, enter only the amount already consumed and elapsed minutes.');
  doseEvents.push({id:id??v15Id('dose'),...amount,startTimeH:(started-anchor)/HOUR,
   servings:1,beverageType:'custom',doseBasis:'volume x ABV x density',caffeineDoseMode:'direct'});
 }
 const timeH=(now-anchor)/HOUR;
 if(timeH<0||timeH>horizon)throw Error('Now falls outside this session. Review the start and duration in Schedule.');
 if(!doseEvents.some(d=>d.startTimeH<=timeH))throw Error('All intakes are in the future. Check the first intake time.');
 if(doseEvents.some(d=>d.startTimeH+d.durationMin/60>horizon+1e-8))throw Error('An intake extends beyond the calculation. Extend the session window first.');
 if(inputs.mass!=null)subject.bodyMassKg=number('mass','Body mass',1,Number.MAX_SAFE_INTEGER);
 if(inputs.food)subject.foodState=inputs.food;
 if(inputs.physiology)subject.sexOrPhysiologyMode=inputs.physiology;
 p.exampleDoseIds=[];
 p.recordedDoseIds=doseEvents.filter(d=>d.startTimeH<=timeH).map(d=>d.id);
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
