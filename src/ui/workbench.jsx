import {h,React,Fragment,controller,bridge,action,requestSurface} from './runtime.mjs';
import {v15Id,v15Stable,v15TimeLabel,v15Number,v15FormatInstant} from '../session/core.mjs';
import {selectedState} from '../science/mechanism.mjs';
import {axes,responseContext} from '../science/experience.mjs';
import {Watch,useChoice} from './watch.jsx';
import {bacValue,bacUnit} from './units.mjs';
import {Meter,Icon,signed} from './instruments.jsx';
import {LinkedPlots,useBounds} from './linked-plots.jsx';

const presets=[
 ['Pint beer','568 mL · 5% ABV',568,5,0,30],['Coffee','250 mL · 95 mg caffeine',250,0,95,10],['Vodka + energy drink','50 mL spirit · 80 mg caffeine',50,40,80,20]
];
function preset([label,desc,ml,abv,caffeineMg,durationMin]){
 const f=controller.capture(),scenario=f.document.mainScenario;
 if(scenario.doseEvents.length||!controller.canSave())throw Error('Check the existing session first.');
 scenario.doseEvents.push({id:v15Id('dose'),startTimeH:0,label,durationMin,servings:1,beverageType:abv&&caffeineMg?'mixed-drink':'custom',
 servingVolumeMl:ml,ethanolVolumeMl:ml,...(abv&&caffeineMg?{spiritVolumeMl:ml}:{}),abvPercent:abv,doseBasis:'volume x ABV x density',caffeineDoseMode:'direct',caffeineMg});
 Object.assign(f.presentation,{selectedTimeH:Math.min(1,scenario.subject.simulationDurationH),selectedTimeProvenance:'manual',selectedLandmarkId:null,followNow:false});
 controller.restore(f,'Added simulation example',true,false,true);
}
function Empty({ui,open,subject}){
 return <section className="pk-empty"><div className="pk-start">
 <div><h2>Start a session</h2><p>Enter what you drank and when. Review your details before checking the clock.</p></div>
 <button className="pk-primary" onClick={()=>open('add')}>＋ Log a drink</button></div>
 <div className="pk-empty-body"><div><h3><Icon name="chart"/>Simulate an intake</h3>
 <div className="pk-samples">{presets.map(row=><button key={row[0]} onClick={()=>action(()=>preset(row))}>
 <Icon name={row[3]?'glass':'time'}/><b>{row[0]}</b><span>{row[1]}</span></button>)}</div>
 <div className="pk-line"><button onClick={ui.add}>Custom intake</button><button onClick={ui.editors}>Full drink library</button><a href="#session/projects">Open saved session</a></div></div>
 <div><h3><Icon name="person"/>Starting assumptions</h3><div className="pk-leaf"><b>{subject.bodyMassKg} kg · {subject.foodState}</b>
 <span>{subject.sexOrPhysiologyMode} · {subject.simulationDurationH} h horizon</span>
 <button onClick={ui.person}>Edit person</button><button onClick={ui.editors}>Physiology and meals</button></div></div></div>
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
 const prev=selectedState(ctx,Math.max(0,time-.5)).state;
 const previous=mode==='experience'&&time>=5/60?ctxResponse.at(time-5/60,'profile',true).values:null;
 const base=mode==='experience'&&response.profile.applied?ctxResponse.at(time,'neutral',true).values:null;
 return <aside className="pk-pane pk-inspector" aria-label="Contextual inspector">
 {picked?<Recipe item={picked} {...{input,ui,close}}/>:mode==='experience'?<>
 <h3><Icon name="response"/>Response · speculative</h3>
 <div className="pk-leaf"><b>{axes[focusKey]||'Wakeful activation'}</b>
 {Object.entries(response.values).filter(([key])=>key===(axes[focusKey]?focusKey:'wakefulActivation')).map(([key,v])=><Fragment key={key}>
 <b>{v15Number(v,2)} / 100</b>
 <span>Δ 5 min　{previous?signed(v-previous[key]):'—'}</span><span>Δ profile　{base?signed(v-base[key]):'Off'}</span></Fragment>)}
 <a href="#session/factors">Inspect assumptions →</a><a href="#session/trajectory">Reported ratings →</a></div></>:expert?<>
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

export function Workbench({state,ui,session,pins,compact}){
 const {input,ctx,result,current,time,horizon,selection,p,has,active,inspect,open,message,stop,safety}=session;
 const quick=p.detailMode==='default',[pin,setPin]=pins;
 const profile=state.document.behaviourProfile,events=controller.experience.events;
 const responseCtx=React.useMemo(()=>ctx&&current&&!compact&&has?responseContext(bridge.scienceCore,input,result,profile,events):null,[ctx,current,profile,events,compact,has]);
 const response=responseCtx?.at(time),[tab,tabSet]=React.useState('exposure');
 const [id,choose]=React.useState(null),[focusKey,selectKey]=React.useState(''),[focus,maximise]=React.useState(false),[ledger,showLedger]=React.useState(false);
 const [narrow,setNarrow]=React.useState(()=>window.innerWidth<=630),[inspected,openInspector]=React.useState(false);
 const bounds=useBounds(horizon||24,time);
 React.useEffect(()=>{const q=window.matchMedia('(max-width:630px)'),fn=()=>{setNarrow(q.matches);openInspector(false);maximise(false)};q.addEventListener('change',fn);return()=>q.removeEventListener('change',fn);},[]);
 const mode=quick?'exposure':tab,picked=input?.doseEvents.find(d=>d.id===id);
 const sizes=ui.sizes,resize=(edge,n)=>ui.setSizes({...sizes,[edge]:n});
 const select=key=>{choose(null);selectKey(key);openInspector(true);maximise(false);};
 const pick=d=>{inspect(d.startTimeH);maximise(false);choose(d.id);selectKey('');openInspector(true);if(quick)showLedger(true)};
 const setMode=m=>{tabSet(m);choose(null);selectKey('');};
 const panel=inspected&&narrow&&!quick;
 if(compact)return has?<div className="pk-frame pk-band"><div className="pk-app"><Meter {...session} pin={pin} compact/></div></div>:null;
 const valid=current&&selection&&input;
 const lock=()=>setPin({time,values:{...response.values,bac:selection.state.bacGdL,caffeine:selection.state.caffeineMgL,net:selection.rates.ethanolAppearance-selection.rates.ethanolElimination},input,profileKey:v15Stable([profile,events]),snapshot:session.snapshot.snapshotId});
 const inspector=()=> <Inspector {...{state,response,session,ui,mode,pins,focusKey,picked,close:()=>choose(null)}} ctxResponse={responseCtx}/>;
 const log=<button className="pk-primary" disabled={!controller.canSave()} onClick={()=>open('add')}>＋ Log a drink</button>;
 return <div className="pk-frame pk-home"><div className={'pk-app '+(quick?'pk-quick':focus?'pk-focus':'pk-full')} style={{'--left':sizes.left+'px','--right':sizes.right+'px'}}>
 {!valid?<div className="pk-timing" role="status"><b>Estimate paused</b><span>Review edits and update the calculation to inspect this session.</span><button onClick={ui.editors}>Review inputs</button></div>:!has?<Empty {...{ui,open}} subject={input.subject}/>:<>
 <Meter {...session} pin={pin}/>
 <div className="pk-actions pk-line">{log}
 {active?<button onClick={()=>stop('Clock paused. The selected time is fixed.')}>Pause clock</button>:
 <button onClick={()=>open('check')} disabled={!controller.canSave()}>Check now</button>}
 <button aria-expanded={ledger} onClick={()=>showLedger(!ledger)}>Drink log ({input.doseEvents.length})</button>
 <button onClick={ui.add} className="pk-desktop">＋ Simulate</button>
 {active&&<span className="pk-sub">{v15FormatInstant(Date.parse(p.scenarioAnchorInstant)+time*3600000,p.scenarioTimeZone)} · 15 s refresh</span>}
 <button className="pk-spacer" aria-pressed={!!pin} onClick={()=>pin?setPin(null):lock()}><Icon name="pin"/>{pin?'Unpin':'Pin'}</button>
 {pin&&<button disabled={pin.time>horizon} onClick={()=>inspect(pin.time)}>Align {v15TimeLabel(pin.time)}</button>}
 {!quick&&!narrow&&<button aria-pressed={focus} onClick={()=>maximise(!focus)}><Icon name={focus?'panel':'focus'}/>{focus?'Restore panes':'Focus plot'}</button>}
 </div>
 {message&&<div role="status" className="pk-note">{message}</div>}
 {quick&&safety}
 {ledger&&<Ledger {...{input,ui,inspect}}/>}
 <div className={'pk-work'+(panel?' show-inspector':'')}>
 {!quick&&!focus&&<><SessionTree {...{input,ui,inspect,pick,id}}/><Split edge="left" size={sizes.left} resize={n=>resize('left',n)}/></>}
 <LinkedPlots {...{session,response,pin,mode,setMode,bounds,pick,select,narrow:narrow&&!quick,inspectPanel:panel,openInspector}} ctxResponse={responseCtx}/>
 {!quick&&!focus&&<><Split edge="right" size={sizes.right} resize={n=>resize('right',n)}/>{inspector()}</>}
 {quick&&<aside className="pk-pane pk-quick-aside"><h3><Icon name="person"/>Session settings</h3><div className="pk-leaf"><b>{input.subject.bodyMassKg} kg · {input.subject.foodState}</b><span>{input.subject.sexOrPhysiologyMode}</span>
 <button onClick={ui.person}>Edit person</button><button onClick={ui.editors}>Full inputs</button></div>
 <h3>Recorded intakes</h3><div className="pk-tree">{input.doseEvents.map(d=><button key={d.id} onClick={()=>ui.edit(d)}><span>{v15TimeLabel(d.startTimeH)}</span>{d.label}</button>)}</div>
 <div className="pk-note pk-lower">Select a point on either plot to inspect a simulated time.</div></aside>}
 </div></>}
 {(!valid||!quick||!has)&&safety}
 {valid&&has&&<div className="pk-status"><button onClick={ui.editors}>Full inputs</button>
 <span>{input.subject.bodyMassKg} kg · {input.subject.foodState}</span><a href="#session/timeline">Schedule</a><a href="#session/observations">Observations</a><a href="#results/data">Numerical data</a><span>PK {bridge.versions.modelEngineVersion}</span></div>}
 </div></div>;
}
