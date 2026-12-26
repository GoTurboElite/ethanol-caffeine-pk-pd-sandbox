import {h,React,Fragment,controller,bridge} from './runtime.mjs';
import {Dialog} from './dialog.jsx';
import {Button} from './common.jsx';
import {v15FormatInstant,v15Number} from '../session/core.mjs';
import {HOUR,canMoveClock,clockKey,prepareClock} from './session-clock.mjs';

export function ClockDialog({add,onClose,onConfirm}){
 const [initial]=React.useState(()=>({frame:controller.capture(),key:clockKey(bridge.store.state)}));
 const frame=initial.frame,p=frame.presentation,{doseEvents,subject,constants}=frame.document.mainScenario;
 const move=canMoveClock(frame),simple=subject.bodyCompositionMode==='default demographic TBW fraction'&&['male default','female default'].includes(subject.sexOrPhysiologyMode);
 const [data,set]=React.useState({add,shift:false,firstAgo:'',ago:'',duration:'',ml:'',abv:'',caffeine:'0',
  mass:simple?String(subject.bodyMassKg):null,food:subject.foodState,physiology:subject.sexOrPhysiologyMode});
 const [error,warn]=React.useState('');
 const update=changes=>{set(v=>({...v,...changes,checked:false}));warn('');};
 const first=doseEvents.reduce((v,d)=>Math.min(v,d.startTimeH),Infinity);
 const stamp=(date)=>v15FormatInstant(date,p.scenarioTimeZone);
 const anchor=data.shift&&data.firstAgo!==''&&Number.isFinite(+data.firstAgo)?Date.now()-first*HOUR-60000*Number(data.firstAgo):Date.parse(p.scenarioAnchorInstant);
 const field=(k,title,placeholder='')=><label>{title}<input type="text" inputMode="decimal" autoComplete="off" placeholder={placeholder} value={data[k]} required onChange={e=>update({[k]:e.target.value.replace(',','.')})}/></label>;
 const minutes=(k,title,times=[15,30,60,120])=><div className="q31-ago">{field(k,title,'Minutes')}<div className="q31-options">{times.map(n=><button type="button" aria-pressed={data[k]===String(n)} key={n} onClick={()=>update({[k]:String(n)})}>{n<60?n+' min':n/60+' h'}</button>)}</div></div>;
 function apply(e){
  e.preventDefault();
  try{
   if(!controller.canSave()||initial.key!==clockKey(bridge.store.state))throw Error('The session has changed. Close this window and review it again.');
   if(data.shift&&!data.firstAgo.trim())throw Error('Enter when the first intake began.');
   const next=prepareClock(controller.capture(),data,Date.now());
   controller.restore(next,add?'Logged a drink at clock time':'Confirmed session timing and person',true,false,true);
   onConfirm(clockKey(bridge.store.state),next.presentation.selectedTimeH);
  }catch(err){warn(err.message);}
 }
 return <Dialog title={add?'Log a drink':'Check the session clock'} onClose={onClose}>
 <form className="q31-form" onSubmit={apply}>
 {add&&<><fieldset><legend>What did you drink?</legend>
 <p>Use the amount already consumed. Check the strength on the label.</p>
 <div className="q31-options">{[['Pint',568,5],['Can',330,5],['Wine',175,12],['Spirit',25,40]].map(([label,volume,strength])=>
 <button type="button" data-initial-focus={label==='Pint'||undefined} key={label} aria-pressed={data.ml===String(volume)&&data.abv===String(strength)} onClick={()=>update({ml:String(volume),abv:String(strength)})}>{label}<small>{volume} mL · {strength}%</small></button>)}</div>
 <div className="q31-fields">{field('ml','Volume (mL)')}{field('abv','Alcohol (% ABV)')}{field('caffeine','Caffeine (mg)')}</div>
 {+data.ml>0&&+data.abv>0&&+data.abv<=100&&<p>One entry · {v15Number(+data.ml*data.abv/100*constants.ethanolDensityGPerMl,1)} g ethanol. For a mixed drink, use the spirit volume and its strength.</p>}
 </fieldset>
 <fieldset><legend>When?</legend>{minutes('ago','Started how many minutes ago?')}
 {minutes('duration','Minutes spent drinking it',[5,10,15,30])}
 </fieldset></>}
 {doseEvents.length>0&&<fieldset><legend>Check existing entries</legend>
 {!add&&move&&<label className="q31-check"><input type="checkbox" checked={data.shift} onChange={()=>update({shift:!data.shift})}/>Set the first intake relative to now</label>}
 {data.shift&&<>{minutes('firstAgo','Minutes since the first intake started')}<p>This moves the whole intake schedule together.</p></>}
 {!move&&<p>Linked records lock the session start here. Use Schedule to review the calendar.</p>}
 <div className="q31-log">{[...doseEvents].sort((a,b)=>a.startTimeH-b.startTimeH).map(d=><div key={d.id}>
 <b>{d.servings??1} × {d.label}</b><span>{stamp(anchor+d.startTimeH*HOUR)} · {d.durationMin} min</span>
 <span>{v15Number(bridge.ethanolAmount(d,constants),1)} g alcohol · {v15Number(bridge.caffeineAmount(d),1)} mg caffeine{anchor+d.startTimeH*HOUR>Date.now()?' · Future entry':anchor+(d.startTimeH+d.durationMin/60)*HOUR>Date.now()?' · In progress':''}</span></div>)}</div>
 </fieldset>}
 <fieldset><legend>Check your details</legend>
 {simple?<div className="q31-fields">{field('mass','Weight (kg)')}
 <label>Body water model<select value={data.physiology} onChange={e=>update({physiology:e.target.value})}><option value="male default">Male default</option><option value="female default">Female default</option></select></label>
 <label>Food at start<select value={data.food} onChange={e=>update({food:e.target.value})}>{[...new Set(['fasted','light meal','heavy meal',subject.foodState])].map(s=><option key={s}>{s}</option>)}</select></label></div>:
 <p>{subject.bodyMassKg} kg · {subject.bodyCompositionMode} · {subject.foodState}. Review advanced assumptions in Person.</p>}
 <p>The model can substantially underestimate blood alcohol. Check the starting settings, including any defaults.</p>
 <label className="q31-check"><input type="checkbox" required checked={!!data.checked} onChange={e=>set(v=>({...v,checked:e.target.checked}))}/>I checked the amounts, times and personal settings.</label>
 </fieldset>
 <div className="q31-submit">{error&&<p className="v160-error" role="alert">{error}</p>}
 <Button primary type="submit">{add?'Save drink and check now':'Confirm times and check now'}</Button>
 <Button onClick={onClose}>Cancel</Button></div></form></Dialog>;
}
