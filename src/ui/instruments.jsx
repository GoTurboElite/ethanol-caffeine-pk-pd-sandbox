import {h,React,Fragment,controller,bridge,action,requestSurface,navigate} from './runtime.mjs';
import {v15TimeLabel,v15FormatInstant,v15Number,v15Stable} from '../session/core.mjs';
import {bacText,bacValue,bacUnit,caffeineText} from './units.mjs';
import {Emergency} from './emergency.jsx';
import {changeLabel} from './session-clock.mjs';
const icons={
time:"M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 6v6l4 2",
person:"M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21c0-9 16-9 16 0",
chart:"M3 3v17h18M5 16C8 16 7 5 11 5S14 16 21 16",
response:"M2 12h5l3-9 4 18 3-9h5",
session:"M3 6h7l2 2h9v12H3ZM3 6V4h7l2 2",
pin:"M7 3h10M9 3l-1 8-3 3v1h14v-1l-3-3-1-8M12 15v7",
panel:"M3 4h18v16H3ZM9 4v16M15 4v16",
focus:"M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5",
warn:"M12 3 2 21h20ZM12 9v5M12 17v.4",
back:"M15 5l-7 7 7 7",forward:"M9 5l7 7-7 7",
inspect:"M14 4H3v16h11M16 4h5v16h-5M6 9h5M6 13h5",
glass:"M5 3h14l-2 18H7ZM6 9h12",
sliders:"M3 6h6m4 0h8M3 12h11m4 0h3M3 18h3m4 0h11M9 4h4v4H9zM14 10h4v4h-4zM6 16h4v4H6z"
};
export const Icon=({name})=><svg className="pk-icon" aria-hidden="true" viewBox="0 0 24 24"><path d={icons[name]}/></svg>;
export const signed=(x,n=2)=>Math.abs(x)<.5*10**(-n)?'0':(x>0?'+':'−')+Math.abs(x).toFixed(n);
export function useLayout(){
 const [layout,set]=React.useState(()=>{
  const url=new URL(location.href),key=url.searchParams.get('layout');
  if(['classic','workbench'].includes(key))return key;
  try{if(localStorage.getItem('pkpd.layout')==='classic')return 'classic';}catch{}
  return 'workbench';
 });
 return [layout,v=>{
  set(v);
  try{localStorage.setItem('pkpd.layout',v);}catch{}
  try{const u=new URL(location.href);if(u.searchParams.has('layout')){u.searchParams.set('layout',v);history.replaceState(history.state,'',u.href);}}catch{}
 }];
}
export function LayoutChoice({layout,onLayout}){
 return <div className="pk-layout" role="group" aria-label="Interface layout">
 {[['workbench','Workbench'],['classic','Classical HTML']].map(([value,label])=>
 <button key={value} type="button" aria-pressed={layout===value} title={layout===value?label+' is active':'Switch to '+label}
 onClick={()=>{if(layout!==value)onLayout(value)}}>
 <span aria-hidden="true" className="pk-tick">✓</span>{label}</button>)}
 </div>;
}
function Menu({title,items}){
 const ref=React.useRef();
 React.useEffect(()=>{
  const close=e=>{if(!ref.current?.contains(e.target)&&ref.current)ref.current.open=false;};
  document.addEventListener('pointerdown',close);document.addEventListener('focusin',close);
  return ()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('focusin',close);};
 },[]);
 return <details ref={ref} className="pk-menu" onKeyDown={e=>{if(e.key==='Escape'){ref.current.open=false;ref.current.querySelector('summary').focus();}}}>
 <summary>{title}</summary><div onClick={()=>{ref.current.open=false;}}>
 {items.map(([label,run,off])=>typeof run==='string'?<a key={label} href={run} download={!run.startsWith('#')||undefined}>{label}</a>:
 <button key={label} type="button" disabled={off} onClick={run}>{label}</button>)}</div></details>;
}
export function CommandBar({state,ui,nav,layoutChoice,openDialog,exportSession}){
 const depth=state.presentation.detailMode,undo=()=>action(()=>controller.undo()),redo=()=>action(()=>controller.redo());
 const disabled=!controller.canSave(),menus=[
 ['File',[['Saved sessions','#session/projects'],['Session JSON',exportSession,disabled],['Analysis report','#session/report'],['Export data','#export'],['Standalone HTML','./standalone-v5.0.0.html']]],
 ['Edit',[['Undo',undo,!controller.history.canUndo],['Redo',redo,!controller.history.canRedo],['Find a control · Ctrl K',()=>openDialog('search')],['Person and horizon',ui.person],['New intake',ui.add,disabled]]],
 ['Session',[['Workbench inputs',ui.home],['Full inputs',ui.editors],['Schedule','#session/timeline'],['Observations','#session/observations']]],
 ['View',[['Quick check',()=>controller.setDetailMode('default')],['Detailed',()=>controller.setDetailMode('detailed')],['Expert',()=>controller.setDetailMode('expert')],['Settings',()=>openDialog('settings')]]],
 ['Analysis',[['Exposure','#session/overview'],['Explain state','#session/explain'],['Parameters','#session/parameters'],['Experiments','#session/experiment'],['Comparison','#session/compare']]],
 ['Experience',[['State','#session/experience'],['Trajectory','#session/trajectory'],['Profile','#session/profile'],['Factors','#session/factors'],['Dynamics','#session/dynamics'],['Counterfactuals','#session/contrast']]],
 ['Research',[['Evaluation','#session/validation'],['Calibration','#session/calibration'],['Uncertainty','#session/uncertainty'],['Evidence','#session/evidence'],['Model lab','#session/models']]],
 ['Tools',[['Diagnostics','#expert'],['Numerical data','#results/data'],['Reset pane sizes',ui.reset],['Settings',()=>openDialog('settings')]]],
 ['Help',[['Guide',()=>navigate('help',depth)],['Model sources',()=>bridge.openSurface('about')]]]
 ];
 return <header className="pk-frame pk-header"><div className="pk-app">
 <div className="pk-title"><a href="#calculate" onClick={ui.home} aria-label="PK/PD Sandbox session home">
 <svg className="pk-logo" aria-hidden="true" viewBox="0 0 32 32"><rect x="1" y="1" width="30" height="30" rx="6" fill="#24183f" stroke="#9583bf"/><path d="M5 24C10 24 7 6 13 6S15 23 27 23" fill="none" stroke="#ffc46e" strokeWidth="2.3"/><path d="M5 24Q7 14 14 14T27 16" stroke="#75ceff" strokeWidth="2.2" fill="none"/></svg>
 <strong>PK/PD<span className="pk-long-name"> Sandbox</span></strong></a><span className="pk-description">5.0.0　·　{state.document.title||'Untitled session'}</span><span className="pk-horizon" aria-hidden="true"/>{layoutChoice}
 <Menu title="Menu" items={[['Appearance',()=>openDialog('appearance')],...menus[0][1],...menus[1][1],...menus[2][1],...menus[7][1],...menus[8][1]]}/></div>
 <div className="pk-menu-row">{menus.map(([title,items])=><Menu key={title} title={title} items={items}/>)}
 <button className="pk-spacer pk-appearance" type="button" onClick={()=>openDialog('appearance')}><i aria-hidden="true"/>Appearance</button>
 <button type="button" onClick={()=>openDialog('search')}>Find　Ctrl K</button>
 <button disabled={!controller.history.canUndo} onClick={undo} type="button">↶ Undo</button>
 <button disabled={!controller.history.canRedo} onClick={redo} type="button">↷ Redo</button></div>
 <div className="pk-tools"><div className="pk-set" role="group" aria-label="Scientific depth">
 {['Quick check','Detailed','Expert'].map((name,i)=>{const mode=['default','detailed','expert'][i];return <button key={name} type="button" aria-pressed={depth===mode} onClick={()=>controller.setDetailMode(mode)}>{name}</button>})}</div>
 <Emergency/>{nav}</div></div></header>;
}
export function Meter({selection,has,time,current,active,input,p,pin,compact,timing}){
 const at=Date.parse(p.scenarioAnchorInstant)+time*3600000,pt=selection?.state;
 const depth=p.detailMode,ok=has&&current&&!!pt;
 const tile=(alc)=>{
  const raw=ok?(alc?pt.bacGdL:pt.caffeineMgL):null;
  const n=alc?(depth==='expert'?5:depth==='detailed'?4:3):2;
  const unit=alc?bacUnit(p):'mg/L';
  const empty=ok&&!raw&&(alc?!selection.expected.ethanolG&&!pt.gastricEthanolG&&!pt.intestinalEthanolG:!selection.expected.caffeineMg&&!pt.caffeineGutMg);
  const direction=ok&&changeLabel(alc?pt.bacRateGdLPerH:selection.rates.caffeineAppearance-selection.rates.caffeineElimination,alc ? .00001 : .001);
  const delta=pin&&ok?(alc?bacValue(raw-pin.values.bac,p):raw-pin.values.caffeine):null;
  return <div className={alc?'pk-eth':'pk-caf'}>
   <div className="pk-m-head"><i/>{alc?'Estimated BAC':'Caffeine'}</div>
   <div className="pk-value">{ok&&!empty?(alc?bacText(raw,p,n):caffeineText(raw)):'—'} <small>{unit}</small></div>
   <div className="pk-m-foot"><span>{!current?'Paused':!ok?'No input':empty?'No intake yet':(direction==='Rising'?'↗ ':direction==='Falling'?'↘ ':'→ ')+direction}</span>
   {delta!=null&&!empty?<span className="pk-delta">Δ {signed(delta,n)} {unit} vs pin {v15TimeLabel(pin.time)}</span>:alc&&depth==='default'&&ok&&!empty&&!compact?<span className="pk-sub">{raw>0&&raw<.001?'<1':v15Number(raw*1000,0)} mg/dL</span>:null}</div>
  </div>;
 };
 return <div className={'pk-meter'+(compact?' compact':'')} aria-label="Main scenario instruments">
 <div data-origin={timing.source} className={'pk-at'+(active?' live':'')}><div className="pk-m-head"><Icon name="time"/>{!current?'Estimate paused':active?'Now':timing.example?'Example':timing.source==='Recorded'?'Record · selected':compact?'Main simulation':'Simulation'}</div>
 <div className="pk-value">{!current?'—':active?v15FormatInstant(at,p.scenarioTimeZone).match(/\d{1,2}:\d{2}/)?.[0]??v15TimeLabel(time):v15TimeLabel(time)}</div>
 <div className="pk-m-foot">{current&&timing.elapsed}{current&&timing.underway>0&&<b>{timing.underway} in progress</b>}</div></div>
 {tile(true)}{tile(false)}</div>;
}
