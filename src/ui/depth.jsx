import {h,React,Fragment,bridge,controller,accepted,action} from './runtime.mjs';
import {ClockDialog} from './clock-dialog.jsx';
import {v15TimeLabel,v15FormatInstant,v15Number,v15ChartSamples} from '../session/core.mjs';
import {HOUR,clockKey,elapsed,changeLabel,nextLandmarks} from './session-clock.mjs';
import {mechanismContext,selectedState} from '../science/mechanism.mjs';
import {bacUnit,bacValue,bacText,caffeineText} from './units.mjs';

const modes=[
 ['default','Quick check','Record drinks and see the estimated concentrations at a confirmed time.'],
 ['detailed','Detailed','Follow absorption, clearance and changes over time.'],
 ['expert','Expert','Inspect rates, model provenance and differences from a pinned state.']
];
export function DepthChoice({depth}){
 return <label className="q31-depth" title={modes.find(v=>v[0]===depth)?.[2]}>
 <span>View</span><select aria-label="Scientific depth" value={depth} onChange={e=>controller.setDetailMode(e.target.value)}>
 {modes.map(([id,label,help])=><option key={id} value={id} title={help}>{label}</option>)}</select></label>;
}
function Safety({empty=false}){
 return <div className="q31-safety">
 {!empty&&<span><b>Estimate only.</b> Blood alcohol can be much higher. Do not use this to decide whether to drive or drink more.</span>}
 <details><summary>Suspect alcohol poisoning? Call 999 in the UK</summary>
 <p>Get emergency help immediately for unconsciousness, a seizure or slow or irregular breathing. Stay with the person and follow the call handler’s instructions. Outside the UK, call your local emergency number. <a href="https://www.nhs.uk/conditions/alcohol-poisoning/" rel="noreferrer" target="_blank">NHS guidance ↗</a></p>
 <a href="tel:999">Call 999 (UK)</a></details></div>;
}
const number=v=>v15Number(v,3);
const signed=(v,d=3)=>Math.abs(v)<.5*10**(-d)?'0':(v>0?'+':'')+v15Number(v,d);
function Direction({label}){
 return <span className="q31-direction"><span aria-hidden="true">{label==='Rising'?'↗':label==='Falling'?'↘':'→'}</span> {label}</span>;
}
function Reading({alcohol,selection,ctx,time,end,p,peak,peakTime,samples,Trace,inspect}){
 const quick=p.detailMode==='default',expert=p.detailMode==='expert';
 const field=alcohol?'bacGdL':'caffeineMgL',key=alcohol?'ethanol':'caffeine';
 const {rates,state}=selection,a=rates[key+'Appearance'],b=rates[key+'Elimination'],net=a-b;
 const value=state[field],unit=alcohol?bacUnit(p):'mg/L',rate=alcohol?'g/h':'mg/h';
 const shown=v=>alcohol?bacText(v,p,quick?3:expert?5:4):caffeineText(v);
 const direction=changeLabel(alcohol?state.bacRateGdLPerH:net,alcohol ? .00001 : .001);
 const t=Math.max(0,time-.5),previous=!quick&&time>0?selectedState(ctx,t).state[field]:null;
 const scheduled=alcohol?!selection.expected.ethanolG&&!value&&!state.gastricEthanolG&&!state.intestinalEthanolG:!selection.expected.caffeineMg&&!value&&!state.caffeineGutMg;
 const equivalent=alcohol&&quick&&unit!=='mg/dL'?(value>0&&value<.001?'<1':v15Number(1000*value,0))+' mg/dL':'';
 return <section className={'q31-reading '+(alcohol?'ethanol':'caffeine')} aria-label={alcohol?'Blood alcohol estimate':'Caffeine estimate'}>
 <div className="q31-top"><strong>{alcohol?'Estimated BAC':quick?'Estimated caffeine':'Caffeine · plasma'}</strong>
 {scheduled?<span className="q31-direction">No intake yet</span>:<Direction label={direction}/>}</div>
 <div className="q31-value">{scheduled&&quick?<strong>—</strong>:<><strong>{shown(value)}</strong> <span>{unit}</span>{equivalent&&<small>≈ {equivalent}</small>}</>}</div>
 {!quick&&<>
 {expert?<div className="q31-rates">{[['In',a],['Out',-b],['Net',net]].map(([label,v])=><div key={label}>{label} <b>{signed(v)}</b> {rate}</div>)}</div>:
 <div className="q31-explain"><div>{scheduled?'The selected time precedes absorption.':direction==='Nearly flat'?'Entry and removal are close to balance.':direction==='Rising'?'Absorption is outpacing elimination.':'Elimination is outpacing absorption.'}</div><b>{number(a)} {rate}</b> entering circulation · <b>{number(b)} {rate}</b> leaving.
 {previous!=null&&<> Change over {v15Number((time-t)*60,1)} min <b>{signed(alcohol?bacValue(value-previous,p):value-previous,alcohol?4:2)} {unit}</b>.</>}</div>}
 <Trace samples={samples} field={field} end={end} time={time} colour={alcohol?'var(--v160-bac)':'var(--v160-caf)'} ceiling={peak} onTime={inspect} label={alcohol?'BAC':'Caffeine'}/>
 <div className="q31-top"><small>0–{end} h</small><button type="button" className="v160-link" onClick={()=>inspect(peakTime)}>Peak {shown(peak)} {unit} · {v15TimeLabel(peakTime)}</button></div></>}
 </section>;
}
export function SessionReadout({state,Trace,renderDesk,desk}){
 const {input,time,result,horizon,current,snapshot}=accepted(),p=state.presentation;
 const quick=p.detailMode==='default',expert=p.detailMode==='expert';
 const [modal,open]=React.useState(null),[clock,track]=React.useState(null),[message,notice]=React.useState('');
 const ref=React.useRef(null),before=React.useRef(false);
 const s=result?.summary,has=!!(s&&(s.peakBACGdL||s.peakCaffeineMgL||input?.doseEvents?.length));
 const ctx=React.useMemo(()=>result&&input?mechanismContext(bridge.scienceCore,input,result):null,[result,input]);
 const samples=React.useMemo(()=>ctx&&!quick?v15ChartSamples(ctx.points,300):[],[ctx,quick]);
 const selection=ctx&&current?selectedState(ctx,time):null;
 const key=clock?clockKey(state):null;
 const matches=clock&&clock.key===key;
 const active=!!(current&&matches&&clock.ready&&Math.abs(time-clock.time)<1e-8);
 function stop(reason=''){track(null);notice(reason);}
 function inspect(t){stop();action(()=>controller.inspect(t));}
 React.useEffect(()=>{if(renderDesk&&!desk&&clock)stop();},[desk,!!renderDesk]);
 function confirm(identity,t){open(null);notice('');track({key:identity,time:t,ready:false});}
 React.useEffect(()=>{
  if(!clock)return;
  if(!matches||(!current&&clock.ready)){stop('Inputs changed. Check the times again.');return;}
  if(!current)return;
  if(clock.ready&&Math.abs(time-clock.time)>1e-8){stop();return;}
  const tick=()=>{
   const live=accepted();
   if(!live.current||clockKey(bridge.store.state)!==clock.key){stop('Check the edited inputs before using the clock.');return;}
   if(clock.ready&&Math.abs(live.time-clock.time)>1e-8){stop();return;}
   const t=elapsed(p.scenarioAnchorInstant,Date.now(),horizon);
   if(t==null){stop('The clock is outside the simulated window. Review Schedule.');return;}
   track({key:clock.key,time:t,ready:true});controller.inspect(t);
  };
  if(!clock.ready){tick();return;}
  const id=setInterval(tick,15000);
  const resume=()=>{if(!document.hidden)tick();};
  document.addEventListener('visibilitychange',resume);window.addEventListener('pageshow',resume);
  return ()=>{clearInterval(id);document.removeEventListener('visibilitychange',resume);window.removeEventListener('pageshow',resume);};
 },[clock,matches,current,time,horizon,p.scenarioAnchorInstant]);
 React.useLayoutEffect(()=>{
  if(!current)return;
  const first=!before.current&&has;before.current=has;
  if(!first||!matchMedia('(max-width:760px)').matches)return;
  const id=requestAnimationFrame(()=>{const el=ref.current;if(el&&(el.getBoundingClientRect().top<0||el.getBoundingClientRect().bottom>window.innerHeight-64)&&!document.querySelector('dialog[open],[aria-modal=true]')&&!document.activeElement?.matches('input,textarea,select'))el.scrollIntoView({block:'start',behavior:'instant'});});
  return ()=>cancelAnimationFrame(id);
 },[current,has]);
 const controls=modal&&<ClockDialog add={modal==='add'} onClose={()=>open(null)} onConfirm={confirm}/>;
 const log=<button type="button" className="q31-log-button" disabled={!current||!controller.canSave()} onClick={()=>open('add')}>＋ Log a drink</button>;
 if(renderDesk)return <>{renderDesk({input,time,result,horizon,current,snapshot,selection,ctx,p,has,active,open,stop,inspect,message,safety:<Safety empty={!has||!current}/>})}{controls}</>;
 if(!current||!selection)return <section className="q31-wait" role="status"><b>Estimate paused</b> · Complete the inputs and recalculate before checking the time.<Safety empty/>{controls}</section>;
 if(!has)return <section className="q31-empty" aria-label="Start a clock check">
 <div><b>{quick?'Blood alcohol (BAC)':'Start a timed session'}</b><span>{quick?'Log what you drank and when.':expert?'Inspect an event, then pin quantities to compare.':'Follow how absorption and clearance change the curves.'}</span></div>
 {log}<Safety empty/>{controls}</section>;
 const eth=!!(s.peakBACGdL||input.doseEvents.some(d=>bridge.ethanolAmount(d,input.constants)>0)),caf=!!(s.peakCaffeineMgL||input.doseEvents.some(d=>bridge.caffeineAmount(d)>0));
 const [prev,next]=nextLandmarks(ctx,horizon,time);
 const at=Date.parse(p.scenarioAnchorInstant)+time*HOUR;
 const underway=input.doseEvents.filter(d=>d.startTimeH<=time&&d.startTimeH+d.durationMin/60>time).length;
 const future=input.doseEvents.filter(d=>d.startTimeH>time+1e-8).length;
 return <section className={'v26-quick q31-card'+(active?' live':'')} aria-label="Session time course" ref={ref}>
 <div className="q31-top q31-clock"><div className="q31-label" role="status">
 <strong>{active?'◷ Now':'◇ Simulation'}</strong>
 <b>{active?v15FormatInstant(at,p.scenarioTimeZone):v15TimeLabel(time)}</b>
 {!quick&&active&&<small>{v15TimeLabel(time)}</small>}
 </div>
 <div className="q31-actions">{active?<button type="button" onClick={()=>stop('Clock paused. The selected time is fixed.')}>Pause clock</button>:
 <button type="button" className="q31-primary" disabled={!controller.canSave()} onClick={()=>open('check')}>Check now</button>}{log}</div></div>
 {message&&<div role="status">{message}</div>}
 {!active&&quick&&<div className="q31-hint">Selected time after session start. Check your entries to use the clock.</div>}
 <div className="q31-readings">
 {eth&&<Reading alcohol {...{ctx,p,time,samples,selection,Trace,inspect}} end={horizon} peak={s.peakBACGdL} peakTime={s.timeOfPeakBACH}/>}
 {caf&&<Reading {...{ctx,p,time,samples,selection,Trace,inspect}} end={horizon} peak={s.peakCaffeineMgL} peakTime={s.timeOfPeakCaffeineH}/>}
 {!eth&&!caf&&<p>No active dose entered.</p>}
 </div>
 {expert&&<div className="q31-steps">
 <div><b>{snapshot.snapshotId}</b> · reference {bridge.versions.modelEngineVersion} · {input.subject.solverInternalStepMin} min solver setting</div>
 <div>{[[prev,prev===0?'← Start':'← Event'],[Math.max(0,time-5/60),'−5 min'],[Math.min(horizon,time+5/60),'+5 min'],[next,next===horizon?'End →':'Event →']].map(([t,label])=><button type="button" key={label} title={t==null?undefined:v15TimeLabel(t)} disabled={t==null||time===t} onClick={()=>inspect(t)}>{label}</button>)}</div></div>}
 <div className="q31-top q31-meta"><span>{input.doseEvents.length} {input.doseEvents.length===1?'entry':'entries'}{underway?' · '+underway+' in progress':''}{future?' · '+future+' later':''} · {input.subject.bodyMassKg} kg · {input.subject.foodState}{active?' · Clock updates every 15 s':''}</span>
 <a href="#session/timeline">Review times →</a></div>
 {eth&&<Safety/>}
 {!quick&&<div className="q31-top q31-footer"><a href="#session/overview">Explore exposure →</a><a href="#session/experience">Explore experience →</a></div>}
 {controls}</section>;
}
