import {h,React,Fragment,controller,bridge} from './runtime.mjs';
import {Dialog} from './dialog.jsx';
import {Emergency} from './emergency.jsx';
import {Button} from './common.jsx';
import {v15FormatInstant,v15Number,v15TimeLabel} from '../session/core.mjs';
import {HOUR,canMoveClock,clockContext,clockKey,editableExample,prepareClock} from './session-clock.mjs';

export function ClockDialog({add,onClose,onConfirm}){
 const [initial]=React.useState(()=>({frame:controller.capture(),key:clockKey(bridge.store.state)}));
 const frame=initial.frame,p=frame.presentation,{doseEvents,subject,constants}=frame.document.mainScenario;
 const move=canMoveClock(frame),simple=subject.bodyCompositionMode==='default demographic TBW fraction'&&['male default','female default'].includes(subject.sexOrPhysiologyMode);
 const selected=clockContext(frame,p.selectedTimeH);
 const sample=add?null:editableExample(frame);
 const choose=add&&move&&selected.example&&p.exampleDoseIds.length===doseEvents.length;
 const [data,set]=React.useState({add,shift:selected.example&&move,replaceExample:choose?null:false,firstAgo:'',ago:'',duration:'',ml:'',abv:'',caffeine:'0',
  ...(sample?{reviewAmount:true,ml:String(sample.ethanolVolumeMl),abv:String(sample.abvPercent),caffeine:String(sample.caffeineMg),duration:String(sample.durationMin)}:{}),
  mass:simple?String(subject.bodyMassKg):null,food:subject.foodState,physiology:subject.sexOrPhysiologyMode});
 const form=React.useRef(null);
 const [error,warn]=React.useState(null);
 const update=changes=>{set(v=>({...v,...changes,checked:false}));warn(null);};
 React.useLayoutEffect(()=>{
  if(!error)return;
  const target=form.current.querySelector('[aria-invalid="true"]')??form.current.querySelector('[role="alert"]');
  target?.focus({preventScroll:true});
  target?.scrollIntoView({block:'center',inline:'nearest'});
 },[error]);
 const validity=k=>error?.field===k?{'aria-invalid':true,'aria-describedby':'clock-error'}:{};
 const feedback=k=>error?.field===k&&<span className="v51-clock-error" id="clock-error" role="alert">{error.message}</span>;
 const first=doseEvents.reduce((v,d)=>Math.min(v,d.startTimeH),Infinity);
 const stamp=(date)=>v15FormatInstant(date,p.scenarioTimeZone);
 const now=Date.now();
 const anchor=data.shift?(data.firstAgo.trim()!==''&&+data.firstAgo>=0&&+data.firstAgo<=subject.simulationDurationH*60?now-first*HOUR-60000*Number(data.firstAgo):null):Date.parse(p.scenarioAnchorInstant);
 const preview=anchor===null?null:clockContext(frame,(now-anchor)/HOUR);
 const field=(k,title,placeholder='')=><label>{title}<input name={k} aria-label={title} {...validity(k)} type="text" inputMode="decimal" autoComplete="off" placeholder={placeholder} value={data[k]} required onChange={e=>update({[k]:e.target.value.replace(',','.')})}/>{feedback(k)}</label>;
 const minutes=(k,title,times=[15,30,60,120])=><div className="q31-ago">{field(k,title,'Minutes')}<div className="q31-options">{times.map(n=><button type="button" aria-pressed={data[k]===String(n)} key={n} onClick={()=>update({[k]:String(n)})}>{n<60?n+' min':n/60+' h'}</button>)}</div></div>;
 function apply(e){
  e.preventDefault();
  // A browser validation bubble can focus an input behind the dialog title.
  // Use native constraints, then reveal one labelled error inside the scroll area.
  const missing=e.currentTarget.querySelector('input:invalid');
  if(missing){
   const message=missing.name==='firstAgo'?'Enter when the first intake began.':
    missing.name==='keepLinkedTime'?'Confirm the linked dates and times first.':
    missing.name==='checked'?'Check the amounts, times and personal settings, then tick to confirm.':
    'Enter a value for '+missing.getAttribute('aria-label')+'.';
   warn({field:missing.name,message});
   return;
  }
  try{
   if(!controller.canSave()||initial.key!==clockKey(bridge.store.state))throw Error('The session has changed. Close this window and review it again.');
   if(data.replaceExample===null)throw Error('Choose how to handle the example first.');
   const next=prepareClock(controller.capture(),data,Date.now());
   controller.restore(next,add?'Logged a drink at clock time':'Confirmed session timing and person',true,false,true);
   const transition=selected.example?(data.replaceExample?'Example replaced with your log. Undo restores the example.':
    'Example · '+selected.elapsed+'. The estimate now uses your intake times.'):'';
   onConfirm(clockKey(bridge.store.state),next.presentation.selectedTimeH,transition);
  }catch(err){warn({field:err.field,message:err.message});}
 }
 return <Dialog title={add?'Log a drink':selected.example?'Use my intake times':'Check the session clock'} onClose={onClose}>
 <form ref={form} className="q31-form v51-clock" onSubmit={apply} noValidate>
 <div className="v51-clock-help" data-initial-focus tabIndex={-1}><Emergency actionsFirst/></div>
 <div className="v51-clock-fields">
 {choose&&<fieldset className="v5-clock-choice"><legend>What should happen to the example?</legend>
 {[true,false].map(replace=><label key={String(replace)}>
 <input type="radio" name="example-action" required checked={data.replaceExample===replace}
  onChange={()=>update({replaceExample:replace,shift:!replace,firstAgo:''})}/>
 {replace?'Replace the example with my drink':'Use the example and add another drink'}</label>)}
 {data.replaceExample&&<p>The example will be removed when you save. Undo restores it.</p>}
 </fieldset>}
 {data.replaceExample!==null&&<>
 {doseEvents.length>0&&!data.replaceExample&&<fieldset><legend>{selected.example?'Review the example':'Check existing entries'}</legend>
 <div className="v5-clock-preview">
 <span><b>{selected.source} · selected time</b>{selected.elapsed}</span>
 <span><b>Clock · {stamp(now)}</b>{preview?preview.elapsed:'Set the start time below'}</span>
 </div>
 {!add&&move&&!selected.example&&<label className="q31-check"><input type="checkbox" checked={data.shift} onChange={()=>update({shift:!data.shift,keepLinkedTime:false})}/>Set the first intake relative to now</label>}
 {data.shift&&<>{minutes('firstAgo','Minutes since the first intake started')}{doseEvents.length>1&&<p>This moves the whole intake schedule together.</p>}</>}
 {!move&&<p>Linked records lock the session start here. Use Schedule to review the calendar.</p>}
 {sample?<>{preview&&<p>First intake · {stamp(anchor+first*HOUR)}</p>}
 <p><b>{sample.label}</b> · Adjust the example to match your drink.</p>
 <div className="q31-fields v5-sample-fields">{field('ml',sample.beverageType==='mixed-drink'?'Spirit volume (mL)':'Volume (mL)')}{field('abv','Alcohol (% ABV)')}{field('caffeine','Caffeine (mg)')}{field('duration','Total duration (min)')}</div>
 </>:<>{selected.example&&<p>Use this example only if the amounts, durations and spacing match your intake. Cancel to edit them first.</p>}
 <div className="q31-log" role="region" aria-label="Intake times and amounts" tabIndex={0}>{[...doseEvents].sort((a,b)=>a.startTimeH-b.startTimeH).map(d=><div key={d.id}>
 <b>{d.servings??1} × {d.label}</b><span>{anchor===null?v15TimeLabel(d.startTimeH-first)+' from first intake':stamp(anchor+d.startTimeH*HOUR)} · {d.durationMin} min</span>
 <span>{v15Number(bridge.ethanolAmount(d,constants),1)} g alcohol · {v15Number(bridge.caffeineAmount(d),1)} mg caffeine{preview&&(anchor+d.startTimeH*HOUR>now?' · Future entry':anchor+(d.startTimeH+d.durationMin/60)*HOUR>now?' · In progress':'')}</span></div>)}</div></>}
 {preview&&(sample?+data.firstAgo<+data.duration:preview.underway>0)&&<p><b>Still in progress.</b> Only the elapsed portion is included at the clock time.</p>}
 {!move&&selected.example&&<label className="q31-check"><input type="checkbox" name="keepLinkedTime" {...validity('keepLinkedTime')} required checked={!!data.keepLinkedTime} onChange={e=>update({keepLinkedTime:e.target.checked})}/>Use these exact dates and times for my log.</label>}
 {feedback('keepLinkedTime')}
 </fieldset>}
 {add&&<><fieldset><legend>What did you drink?</legend>
 <p>Use the amount already consumed. Check the strength on the label.</p>
 <div className="q31-options">{[['Pint',568,5],['Can',330,5],['Wine',175,12],['Spirit',25,40]].map(([label,volume,strength])=>
 <button type="button" key={label} aria-pressed={data.ml===String(volume)&&data.abv===String(strength)} onClick={()=>update({ml:String(volume),abv:String(strength)})}>{label}<small>{volume} mL · {strength}%</small></button>)}</div>
 <div className="q31-fields">{field('ml','Volume (mL)')}{field('abv','Alcohol (% ABV)')}{field('caffeine','Caffeine (mg)')}</div>
 {+data.ml>0&&+data.abv>0&&+data.abv<=100&&<p>One entry · {v15Number(+data.ml*data.abv/100*constants.ethanolDensityGPerMl,1)} g ethanol. For a mixed drink, use the spirit volume and its strength.</p>}
 </fieldset>
 <fieldset><legend>When?</legend>{minutes('ago','Started how many minutes ago?')}
 {minutes('duration','Minutes spent drinking it',[5,10,15,30])}
 </fieldset></>}
 <fieldset><legend>Check your details</legend>
 {simple?<div className="q31-fields">{field('mass','Weight (kg)')}
 <label>Body water model<select value={data.physiology} onChange={e=>update({physiology:e.target.value})}><option value="male default">Male default</option><option value="female default">Female default</option></select></label>
 <label>Food at start<select value={data.food} onChange={e=>update({food:e.target.value})}>{[...new Set(['fasted','light meal','heavy meal',subject.foodState])].map(s=><option key={s}>{s}</option>)}</select></label></div>:
 <p>{subject.bodyMassKg} kg · {subject.bodyCompositionMode} · {subject.foodState}. Review advanced assumptions in Person.</p>}
 <p>The model can substantially underestimate blood alcohol. Check the starting settings, including any defaults.</p>
 <label className="q31-check"><input type="checkbox" name="checked" {...validity('checked')} required checked={!!data.checked} onChange={e=>{set(v=>({...v,checked:e.target.checked}));if(error?.field==='checked')warn(null);}}/>I checked the amounts, times and personal settings.{doseEvents.length>0&&!data.shift&&!data.replaceExample&&!selected.recorded&&!selected.example?' Use the listed dates and times for my log.':''}</label>
 {feedback('checked')}
 </fieldset></>}
 <div className="q31-submit">{error&&!error.field&&<p className="v160-error" role="alert" tabIndex={-1}>{error.message}</p>}
 {data.replaceExample!==null&&<Button primary type="submit">{add?'Save drink and check now':'Confirm times and check now'}</Button>}
 <Button onClick={onClose}>Cancel</Button></div></div></form></Dialog>;
}
