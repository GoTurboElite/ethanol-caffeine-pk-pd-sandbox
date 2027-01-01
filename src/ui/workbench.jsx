import {h,React,Fragment,controller,bridge,action} from './runtime.mjs';
import {v15Id,v15TimeLabel,v15Number,v15FormatInstant} from '../session/core.mjs';
import {selectedState} from '../science/mechanism.mjs';
import {axes,responseContext} from '../science/experience.mjs';
import {ResponseLink} from './response-link.jsx';
import {scenarioDifferences} from '../session/differences.mjs';
import {Watch} from './watch.jsx';
import {bacValue,bacUnit,bacText,caffeineText} from './units.mjs';
import {Meter,Icon,signed} from './instruments.jsx';
import {portableWorkspace} from '../session/workspace.mjs';
import {initialWorkspace,workspaceReducer,pinChanges,makePin} from './workspace-state.mjs';
import {ProfileEffect,RateFirst} from './response-review.jsx';
import {LinkedPlots,useBounds,defaultPlotView,domains} from './linked-plots.jsx';

const presets=[
 ['Pint beer','568 mL · 5% ABV',568,5,0,30],['Coffee','250 mL · 95 mg caffeine',250,0,95,10],['Vodka + energy drink','50 mL spirit · 80 mg caffeine',50,40,80,20]
];
function preset([label,desc,ml,abv,caffeineMg,durationMin]){
 const f=controller.capture(),scenario=f.document.mainScenario;
 if(scenario.doseEvents.length||!controller.canSave())throw Error('Check the existing session first.');
 scenario.doseEvents.push({id:v15Id('dose'),startTimeH:0,label,durationMin,servings:1,beverageType:abv&&caffeineMg?'mixed-drink':'custom',
 servingVolumeMl:ml,ethanolVolumeMl:ml,...(abv&&caffeineMg?{spiritVolumeMl:ml}:{}),abvPercent:abv,doseBasis:'volume x ABV x density',caffeineDoseMode:'direct',caffeineMg});
 Object.assign(f.presentation,{exampleDoseIds:scenario.doseEvents.map(d=>d.id),recordedDoseIds:[],selectedTimeH:Math.min(1,scenario.subject.simulationDurationH),selectedTimeProvenance:'manual',selectedLandmarkId:null,followNow:false});
 controller.restore(f,'Added simulation example',true,false,true);
}
function Empty({ui,open,subject}){
 const descriptions=[
  ['Set up a timeline','Log a drink, then confirm the amount and time to see your current estimate.'],
  ['Build a session','Log a drink for a clock check or explore a simulated concentration curve.'],
  ['Build a scenario','Log timed intake or start from an example to inspect rates, responses and assumptions.']
 ];
 const [title,summary]=descriptions[['default','detailed','expert'].indexOf(bridge.store.state.presentation.detailMode)]??descriptions[0];
 return <section className="pk-empty">
  <div className="pk-start">
   <div><h2>{title}</h2><p>{summary}</p></div>
   <div className="v5-entry">
    <button className="pk-primary" onClick={()=>open('add')}><Icon name="glass"/>Log a drink</button>
    <a href="#session/projects">Open saved session</a>
   </div>
  </div>
  <div className="pk-empty-body">
   <div><h3><Icon name="chart"/>Explore an example <span className="v5-tag">Simulation</span></h3>
    <div className="pk-samples">{presets.map(row=><button key={row[0]} onClick={()=>action(()=>preset(row))}>
     <Icon name={row[3]?'glass':'time'}/><b>{row[0]}</b><span>{row[1]}</span></button>)}</div>
    <div className="pk-line"><button onClick={ui.add}>Custom intake</button><button onClick={ui.editors}>Full drink library</button></div>
   </div>
   <div><h3><Icon name="person"/>Starting assumptions</h3>
    <div className="pk-leaf">
     <b>{subject.bodyMassKg} kg · {subject.foodState}</b>
     <span>{subject.sexOrPhysiologyMode} · {subject.simulationDurationH} h horizon</span>
     <button onClick={ui.person}>Edit person</button><button onClick={ui.editors}>Physiology and meals</button>
    </div>
   </div>
  </div>
 </section>;
}
function SessionTree({input,inspect,pick,ui,id}){
 const s=input.subject;
 return <aside aria-label="Session navigator" className="pk-pane pk-sidebar"><h3><Icon name="session"/>Session</h3>
 <div className="pk-tree">{[...input.doseEvents].sort((a,b)=>a.startTimeH-b.startTimeH).map(d=>
 <button key={d.id} aria-pressed={id===d.id} onClick={()=>pick(d)} onDoubleClick={()=>ui.edit(d)}><span>{v15TimeLabel(d.startTimeH)}</span><b>{d.label}</b></button>)}
 {s.mealEvents?.map(d=><button key={d.id} onClick={()=>inspect(d.startTimeH)}><span>{v15TimeLabel(d.startTimeH)}</span> {d.label||'Meal'}</button>)}
 {controller.markers.map(m=><button key={m.id} disabled={m.timeH>s.simulationDurationH} onClick={()=>inspect(m.timeH)}>{m.label} · {v15TimeLabel(m.timeH)}</button>)}</div>
 <div className="pk-leaf"><button onClick={ui.add}>＋ Add intake</button><a href="#session/timeline">Schedule and markers →</a></div>
 <h3><Icon name="person"/>Person</h3><div className="pk-leaf">
 <b>{s.bodyMassKg} kg · {s.foodState}</b><span>{s.sexOrPhysiologyMode} · {s.simulationDurationH} h</span>
 <button onClick={ui.person}>Edit person</button><button onClick={ui.editors}>Full inputs</button></div>
 <h3><Icon name="inspect"/>Analysis</h3>
 <div className="pk-leaf"><a href="#session/profile">Profile and context</a><a href="#session/observations">Observations</a><a href="#session/experiment">Experiments</a><a href="#session/validation">Evaluation</a></div>
 </aside>;
}
function Recipe({item,input,ui,close}){
 return <><h3><Icon name="glass"/>Selected intake</h3><div className="pk-leaf">
 <b>{item.label}</b><span>{v15TimeLabel(item.startTimeH)} · {item.durationMin} min</span>
 <span className="pk-eth">{v15Number(bridge.ethanolAmount(item,input.constants),2)} g ethanol</span><span className="pk-caf">{v15Number(bridge.caffeineAmount(item),2)} mg caffeine</span>
 <button onClick={()=>ui.edit(item)}>Edit intake</button><button onClick={close}>Return to rates</button></div></>;
}
function Inspector({session,response,ctxResponse,state,pins,mode,focusKey,picked,close,ui}){
 const {input,ctx,time,p,selection,snapshot}=session,expert=p.detailMode==='expert',r=selection.rates;
 const prev=!expert&&mode==='exposure'?selectedState(ctx,Math.max(0,time-.5)).state:null;
 const previous=mode==='experience'&&time>=5/60?ctxResponse.at(time-5/60,'profile',true).values:null;

 return <aside className="pk-pane pk-inspector" aria-label="Contextual inspector">
 {picked?<Recipe item={picked} {...{input,ui,close}}/>:mode==='experience'?<>
 <h3><Icon name="response"/>Response · speculative</h3>
 <div className="pk-leaf"><b>{axes[focusKey]||'Wakeful activation'}</b>
 {Object.entries(response.values).filter(([key])=>key===(axes[focusKey]?focusKey:'wakefulActivation')).map(([key,v])=><Fragment key={key}>
 <b>{v15Number(v,2)} / 100 · {v15TimeLabel(time)}</b>
 <span>{previous?signed(v-previous[key])+' since '+v15TimeLabel(time-5/60):'5 min change unavailable'}</span>
 <ProfileEffect context={ctxResponse} selected={response} axis={key}/></Fragment>)}
 <ResponseLink to="factors" measure={focusKey}>Inspect assumptions →</ResponseLink><a href="#session/trajectory">Reported ratings →</a></div></>:expert?<>
 <h3><Icon name="sliders"/>Systemic rates</h3><table className="pk-tabular"><thead><tr><th>Flux</th><th className="pk-eth">EtOH<br/>g/h</th><th className="pk-caf">Caf<br/>mg/h</th></tr></thead>
 <tbody>{[['In',r.ethanolAppearance,r.caffeineAppearance],['Out',-r.ethanolElimination,-r.caffeineElimination],['Net',r.ethanolAppearance-r.ethanolElimination,r.caffeineAppearance-r.caffeineElimination]].map(([l,a,b])=><tr key={l}><td>{l}</td><td>{signed(a,3)}</td><td>{signed(b,3)}</td></tr>)}</tbody></table>
 {focusKey&&<div className="pk-detail">{focusKey==='bacGdL'?'Systemic ethanol · '+v15Number(selection.state.centralEthanolG,3)+' g':'Systemic caffeine · '+v15Number(selection.state.caffeineCentralMg,3)+' mg'}<a href="#session/explain">Inspect transfers →</a></div>}
 </>:<>
 <h3>Change over {v15Number(Math.min(time*60,30),1)} min</h3>
 {[['Ethanol','ethanol','g/h',bacValue(selection.state.bacGdL-prev.bacGdL,p),bacUnit(p)],['Caffeine','caffeine','mg/h',selection.state.caffeineMgL-prev.caffeineMgL,'mg/L']].map(([label,key,units,delta,u])=>{
 const a=r[key+'Appearance'],b=r[key+'Elimination'];return <div className="pk-detail" key={key} data-active={focusKey===(key==='ethanol'?'bacGdL':'caffeineMgL')}><b>{label} · {signed(delta,key==='ethanol'?4:2)} {u}</b>
 <span>{Math.abs(a-b)<.001?'Rates are balanced.':a>b?'Absorption exceeds elimination.':'Elimination exceeds absorption.'}</span>
 <span>In {v15Number(a,3)} {units}<br/>Out {v15Number(b,3)} {units}</span></div>})}
 <div className="pk-leaf"><a href="#session/explain">Explain these changes →</a></div></>}
 {expert&&<><h3>Watch · exploratory indices</h3><Watch state={state} pins={pins} embedded/></>}
 <div className="pk-note pk-lower">{snapshot.snapshotId} · {input.subject.solverInternalStepMin} min solver step</div>
 </aside>;
}
function Split({edge,size,resize}){
 const at=React.useRef(null),left=edge==='left',min=left?155:205,max=left?320:380;
 const move=n=>resize(Math.min(max,Math.max(min,Math.round(n))));
 return <div role="separator" aria-label={'Resize '+edge+' pane'} aria-orientation="vertical" aria-valuenow={size} aria-valuemin={min} aria-valuemax={max}
 tabIndex={0} className={'pk-split '+edge} onPointerDown={e=>{at.current=[e.clientX,size];e.currentTarget.setPointerCapture(e.pointerId)}}
 onPointerMove={e=>{if(at.current)move(at.current[1]+(e.clientX-at.current[0])*(left?1:-1))}}
 onLostPointerCapture={()=>at.current=null}
 onKeyDown={e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(size+(e.key==='ArrowRight'?1:-1)*(left?1:-1)*10)}}}/>;
}
function Ledger({input,ui,inspect}){
 return <div className="pk-ledger">{input.doseEvents.map(d=><div key={d.id} className="pk-line">
 <button onClick={()=>inspect(d.startTimeH)}>{v15TimeLabel(d.startTimeH)}</button>
 <b>{d.label}</b><span>{d.durationMin} min · {v15Number(bridge.ethanolAmount(d,input.constants),2)} g · {v15Number(bridge.caffeineAmount(d),1)} mg</span>
 <button className="pk-spacer" onClick={()=>ui.edit(d)}>Edit</button>
 <button onClick={()=>action(()=>{const f=controller.capture();f.document.mainScenario.doseEvents=f.document.mainScenario.doseEvents.filter(x=>x.id!==d.id);controller.restore(f,'Removed intake',true,false,true);})}>Remove</button></div>)}
 <div className="pk-line"><button onClick={ui.add}>Add intake</button><button onClick={ui.editors}>Full input editor</button><a href="#session/timeline">Open schedule</a></div></div>;
}

export function useWorkspace(setPin){
 const revision=controller.projectRevision;
 const [view,dispatch]=React.useReducer(workspaceReducer,controller.workspace,
  saved=>workspaceReducer(initialWorkspace,{type:'restore',saved}));
 const plot=React.useState(()=>controller.workspace.plot);
 const previous=React.useRef(revision);
 React.useLayoutEffect(()=>{
  if(previous.current!==revision){
   previous.current=revision;
   const saved=controller.workspace;
   dispatch({type:'restore',saved});
   plot[1](saved.plot);
   setPin(null);
   return;
  }
  const bookmark=portableWorkspace({...view,version:1,plot:plot[0]});
  if(JSON.stringify(bookmark)!==JSON.stringify(controller.workspace)){
   controller.workspace=bookmark;
   controller.scheduleRecovery();
  }
 },[revision,view,plot[0]]);
 return {view,dispatch,plot};
}

const exposures={bacGdL:'Blood alcohol',caffeineMgL:'Caffeine'};
function RecentChange({session,psych,focusKey,response,ctxResponse}){
 const {time,ctx,p,selection}=session;
 const then=time-5/60;
 if(then<0)return <span className="v51-recent">5 min change unavailable</span>;
 const alcohol=focusKey==='bacGdL';
 const previous=psych?ctxResponse.at(then,'profile',true).values:selectedState(ctx,then).state;
 const change=(psych?response.values:selection.state)[focusKey]-previous[focusKey];
 const value=psych||!alcohol?change:bacValue(change,p);
 const unit=psych?'pts':alcohol?bacUnit(p):'mg/L';
 const places=psych?2:alcohol?5:3;
 const amount=signed(value,places);
 return <span className="v51-recent"><b>{amount==='0'&&value!==0?'≈0':amount} {unit}</b> since {v15TimeLabel(then)}</span>;
}

function SelectionBar({mode,focus,focusKey,select,session,response,ctxResponse,pin,changes}){
 const {time,selection,p,inspect,horizon}=session;
 const psych=mode==='experience',alcohol=focusKey==='bacGdL';
 const title=psych?domains.find(([,keys])=>keys.includes(focusKey))?.[0]:'Concentrations';
 const name=psych?axes[focusKey]:exposures[focusKey];
 const value=psych?v15Number(response.values[focusKey],2)+' / 100':
  alcohol?bacText(selection.state.bacGdL,p,p.detailMode==='expert'?5:p.detailMode==='detailed'?4:3)+' '+bacUnit(p):
  caffeineText(selection.state.caffeineMgL)+' mg/L';
 const differences=React.useMemo(()=>pin&&changes?.inputs?scenarioDifferences(pin.input,session.input,bridge.parameters).filter(r=>!r.summary):[],[pin,changes?.inputs,session.input]);
 const labels=changes?.dimensions.map(d=>d==='inputs'&&differences.length?differences.slice(0,2).map(r=>r.label).join(', ')+(differences.length>2?' +'+(differences.length-2):''):d);
 return <div className="v5-context" aria-label="Selected result">
  <span className="v5-trail"><Icon name={psych?'response':'chart'}/>{title}</span>
  {focus?<select aria-label="Focus measure" value={focusKey} onChange={e=>select(e.target.value,false)}>
    {psych?domains.map(([group,keys])=><optgroup key={group} label={group}>{keys.map(k=><option key={k} value={k}>{axes[k]}</option>)}</optgroup>):
     Object.entries(exposures).map(([k,label])=><option key={k} value={k}>{label}</option>)}
   </select>:<strong>{name}</strong>}
  <b>{value}</b><span>{v15TimeLabel(time)}</span>
  {focus&&<RecentChange {...{session,psych,focusKey,response,ctxResponse}}/>}
  {psych&&<ProfileEffect context={ctxResponse} selected={response} axis={focusKey} compact/>}
  {pin&&<span className="v5-pin"><span>Pin {v15TimeLabel(pin.time)}{psych&&' · Δ '+signed(response.values[focusKey]-pin.values[focusKey])+' index points'}{(changes.inputs||changes.assumptions)&&<span className="v51-dimensions"> · {changes.mixed?'mixed comparison · ':''}{!changes.elapsed?'time matched · ':''}{labels.join(' + ')} changed</span>}</span>
   {changes.elapsed&&<button disabled={pin.time>horizon} onClick={()=>inspect(pin.time)}>Align {v15TimeLabel(pin.time)}</button>}</span>}
 </div>;
}

export function Workbench({state,ui,session,pins,compact}){
 const {input,ctx,result,current,time,horizon,selection,p,has,active,inspect,open,message,stop,safety,timing}=session;
 const quick=p.detailMode==='default',[pin,setPin]=pins;
 const profile=state.document.behaviourProfile,events=controller.experience.events;
 const {view,dispatch,plot}=ui.workspace;
 const {intake:id,focus,inspector:inspected}=view;
 const mode=quick?'exposure':view.tab,focusKey=view[mode],picked=input?.doseEvents.find(d=>d.id===id);
 const responseCtx=React.useMemo(()=>ctx&&current&&!compact&&has&&mode==='experience'?responseContext(bridge.scienceCore,input,result,profile,events):null,[ctx,current,profile,events,compact,has,mode]);
 const response=React.useMemo(()=>{
  const read=responseCtx?.prepare(time);
  if(!read)return null;
  const point=read();
  if(point.profile.applied)point.reference=read('neutral',true).values;
  return point;
 },[responseCtx,time]);
 const [ledger,showLedger]=React.useState(false);
 React.useEffect(()=>showLedger(false),[controller.projectRevision]);
 React.useEffect(()=>{
  if(!current||has)return;
  showLedger(false);
  dispatch({type:'reset'});
  plot[1](defaultPlotView);
  setPin(null);
 },[current,has]);
 const [narrow,setNarrow]=React.useState(()=>window.innerWidth<=630);
 const focusRequested=React.useRef(false),work=React.useRef(null);
 React.useLayoutEffect(()=>{
  if(!focusRequested.current)return;
  focusRequested.current=false;
  if(!focus||!narrow)return;
  // Only an explicit Focus action moves the document. Preserve scroll on return.
  const frame=requestAnimationFrame(()=>{
   const root=work.current,graph=root?.querySelector('.pk-track[data-selected=true] .pk-graph');
   const bar=root?.querySelector('.v5-context');
   if(!graph||!bar)return;
   const nav=document.querySelector('nav[aria-label="Main workspaces"]');
   const bottom=nav&&getComputedStyle(nav).position==='fixed'?nav.getBoundingClientRect().top:innerHeight-60;
   const rect=graph.getBoundingClientRect(),clearance=bar.offsetHeight+12;
   const distance=Math.min(rect.bottom-bottom+16,rect.top-clearance);
   if(distance>0)window.scrollBy({top:Math.ceil(distance),behavior:'instant'});
  });
  return ()=>cancelAnimationFrame(frame);
 },[focus,narrow]);
 const bounds=useBounds(horizon||24,time,plot);
 React.useEffect(()=>{const q=window.matchMedia('(max-width:630px)'),fn=()=>setNarrow(q.matches);q.addEventListener('change',fn);return()=>q.removeEventListener('change',fn);},[]);
 const changes=React.useMemo(()=>pin&&input?pinChanges(pin,time,input,profile,events):null,[pin,time,input,profile,events]);
 const sizes=ui.sizes,resize=(edge,n)=>ui.setSizes({...sizes,[edge]:n});
 const select=(key,inspect=true)=>dispatch({type:'select',mode,value:key,inspect});
 const pick=d=>{inspect(d.startTimeH);dispatch({type:'intake',value:d.id});if(quick)showLedger(true)};
 const setMode=value=>dispatch({type:'tab',value});
 const openInspector=value=>dispatch({type:'inspector',value});
 const panel=inspected&&narrow&&!quick&&!focus;
 if(compact)return has&&current?<div className="pk-frame pk-band"><div className="pk-app"><Meter {...session} pin={pin} compact/></div></div>:null;
 const valid=current&&selection&&input;
 const lock=()=>{
  const values=(response??responseContext(bridge.scienceCore,input,result,profile,events).at(time)).values;
  setPin(makePin({time,input,profile,events,snapshot:session.snapshot},{...values,bac:selection.state.bacGdL,caffeine:selection.state.caffeineMgL,net:selection.rates.ethanolAppearance-selection.rates.ethanolElimination}));
 };
 const inspector=()=> <Inspector {...{state,response,session,ui,mode,pins,focusKey,picked,close:()=>dispatch({type:'dismiss'})}} ctxResponse={responseCtx}/>;
 const log=<button className="pk-primary" disabled={!controller.canSave()} onClick={()=>open('add')}>＋ Log a drink</button>;
 if(!valid)return null;
 return <div ref={work} className="pk-frame pk-home"><div className={'pk-app '+(quick?'pk-quick':'pk-full')+(focus?' pk-focus':'')} style={{'--left':sizes.left+'px','--right':sizes.right+'px'}}>
 {!has?<Empty {...{ui,open}} subject={input.subject}/>:<>
 <Meter {...session} pin={pin}/>

 <div className="pk-actions pk-line v5-actions">{log}
 {active?<button onClick={()=>stop('Clock paused. The selected time is fixed.')}>Pause clock</button>:
 <button onClick={()=>open('check')} disabled={!controller.canSave()}>Check now</button>}
 <button aria-expanded={ledger} onClick={()=>showLedger(!ledger)}>Drink log ({input.doseEvents.length})</button>
 <button onClick={ui.add} className="pk-desktop">＋ Simulate</button>
 {timing.example&&<span className="v5-example">Check now to review and set times.</span>}
 {active&&<span className="pk-sub v5-now">{v15FormatInstant(Date.parse(p.scenarioAnchorInstant)+time*3600000,p.scenarioTimeZone)} · 15 s refresh</span>}
 <button className="pk-spacer" aria-pressed={!!pin} onClick={()=>pin?setPin(null):lock()}><Icon name="pin"/>{pin?'Unpin':'Pin'}</button>
 <button aria-pressed={focus} onClick={()=>{focusRequested.current=!focus;dispatch({type:'focus'})}}><Icon name={focus?'panel':'focus'}/>{focus?'Restore panes':'Focus plot'}</button>
 {!focus&&<RateFirst/>}
 </div>
 {(focus||!quick||pin)&&<SelectionBar {...{mode,focus,focusKey,select,session,response,ctxResponse:responseCtx,pin,changes}}/>}
 {controller.workspaceNotice&&<div className="pk-note v51-notice" role="status">{controller.workspaceNotice} <button type="button" onClick={()=>{controller.workspaceNotice='';controller.emit()}}>Dismiss plot notice</button></div>}
 {message&&<div role="status" className="pk-note">{message}</div>}
 {safety}
 {ledger&&<Ledger {...{input,ui,inspect}}/>}
 <div className={'pk-work'+(panel?' show-inspector':'')}>
 {!quick&&!focus&&<><SessionTree {...{input,ui,inspect,pick,id}}/><Split edge="left" size={sizes.left} resize={n=>resize('left',n)}/></>}
 <LinkedPlots edit={ui.edit} {...{focus,focusKey,session,response,pin,mode,setMode,bounds,pick,select,narrow:narrow&&!quick,inspectPanel:panel,openInspector}} ctxResponse={responseCtx}/>
 {!quick&&!focus&&<><Split edge="right" size={sizes.right} resize={n=>resize('right',n)}/>{inspector()}</>}
 {quick&&!focus&&<aside className="pk-pane pk-quick-aside"><h3><Icon name="person"/>Session settings</h3><div className="pk-leaf"><b>{input.subject.bodyMassKg} kg · {input.subject.foodState}</b><span>{input.subject.sexOrPhysiologyMode}</span>
 <button onClick={ui.person}>Edit person</button><button onClick={ui.editors}>Full inputs</button></div>
 <h3>Recorded intakes</h3><div className="pk-tree">{input.doseEvents.map(d=><button key={d.id} onClick={()=>ui.edit(d)}><span>{v15TimeLabel(d.startTimeH)}</span>{d.label}</button>)}</div>
 <div className="pk-note pk-lower">Select a point on either plot to inspect a simulated time.</div></aside>}
 </div></>}

 {has&&!focus&&<div className="pk-status"><button onClick={ui.editors}>Full inputs</button>
 <span>{input.subject.bodyMassKg} kg · {input.subject.foodState}</span><a href="#session/timeline">Schedule</a><a href="#session/observations">Observations</a><a href="#results/data">Numerical data</a><span>PK {bridge.versions.modelEngineVersion}</span></div>}
 </div></div>;
}
