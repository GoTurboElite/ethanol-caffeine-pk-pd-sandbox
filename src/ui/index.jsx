import {Emergency} from './emergency.jsx';
import {useWorkspace,Workbench} from './workbench.jsx';
import {useChoice} from './watch.jsx';
import {LayoutChoice,useLayout,CommandBar} from './instruments.jsx';
import {DepthChoice,SessionReadout} from './depth.jsx';
import {ModelLab} from './model-lab.jsx';
import {Experience} from './experience.jsx';
import {WorkspaceNav,navGroup,subRoutes,Orientation,Trace} from './orientation.jsx';
import {ExperimentalWorkbench} from './experiment.jsx';
import {h,React,Fragment,bridge,controller,pwa,preferences,surfaces,v15InitUI,useSession,usePWA,usePreferences,navigate,action,announce,download} from './runtime.mjs';
import {Button} from './common.jsx';
import {V15Timeline} from './timeline.jsx';
import {V15Explain} from './explain.jsx';
import {V15Projects} from './projects.jsx';
import {V15Comparison} from './comparison.jsx';
import {V15Report} from './report-view.jsx';
import {V15Help} from './help.jsx';
import {Overview} from './overview.jsx';
import {IntakeDialog,PersonDialog,ParameterDialog} from './editors.jsx';
import {PreferencesDialog} from './settings.jsx';
import {SearchDialog,Parameters} from './search.jsx';
import {Observations,ScienceWorkspace} from './science.jsx';
import {SCIENTIFIC_VIEWS,locationFor,routeActive,calculationState} from './routes.mjs';
import {ModelContext,RingGuide,PreviewCaption} from './context.jsx';
import {CalculationContext} from './calculation-context.jsx';
function CalculationState({state,scope,desk}){
 const info=calculationState(state),busy=info.kind==='pending',invalid=info.kind==='invalid';
 const actions=busy?<Button onClick={()=>bridge.store.cancel()}>Cancel calculation</Button>:!invalid&&info.kind!=='current'?<Button onClick={()=>bridge.store.calculate()}>Update calculation</Button>:invalid?<Button onClick={()=>navigate('calculate')}>Review inputs</Button>:null;
 return <CalculationContext className={'v160-calculation-state v21-state-'+info.kind} kind={info.kind} label={scope?scope+' · '+info.label:info.label} description={info.kind==='current'?undefined:desk&&busy?'The estimates will appear when the calculation completes.':desk&&invalid?'Review the inputs to resume the calculation.':info.description} metadata={state.presentation.detailMode==='expert'&&state.snapshots.currentSnapshotId&&<small>Snapshot {state.snapshots.currentSnapshotId}</small>} actions={actions}/>;
}
export function createV15UI(value){
 const integration=v15InitUI(value);
 function Shell({legacy}){
  const state=useSession(),offline=usePWA(),prefs=usePreferences(),place=locationFor(state),[dialog,setDialog]=React.useState(null),[parameter,setParameter]=React.useState(null),[event,setEvent]=React.useState(null),[systemDark,setSystemDark]=React.useState(()=>window.matchMedia('(prefers-color-scheme: dark)').matches);
  const [layout,onLayout]=useLayout(),modern=layout==='workbench',pins=React.useState(null);
  const workspace=useWorkspace(pins[1]);
  const [full,setFull]=React.useState(false),defaults={left:212,right:265};
  const [sizes,setSizes]=useChoice('paneSizes',defaults,v=>v?.left>=155&&v.left<=320&&v.right>=205&&v.right<=380);
  const home=()=>{setFull(false);navigate('calculate')},editors=()=>{setFull(true);navigate('calculate')};
  const desk=modern&&place.view==='inputs'&&!full;
  React.useEffect(()=>{if(place.view!=='inputs'||!modern)setFull(false);},[place.view,modern]);
  React.useEffect(()=>{const fn=e=>{if(modern&&e.detail?.action!=='close'&&['person','intake','timeline'].includes(e.detail?.surface))setFull(true);};
   window.addEventListener('pkpd-ui-action',fn);return()=>window.removeEventListener('pkpd-ui-action',fn);},[modern]);
  const native=place.native,depth=state.presentation.detailMode,calc=calculationState(state);
  const activationRevision=React.useSyncExternalStore(surfaces.subscribe,surfaces.snapshot,surfaces.snapshot);
  const previousView=React.useRef(place.view);
  React.useLayoutEffect(()=>{if(previousView.current===place.view)return;previousView.current=place.view;const focused=document.activeElement;if(focused===document.body||!focused?.isConnected||!focused.getClientRects().length){const heading=document.querySelector('#main-content > .v160-page-heading h1');heading?.focus();heading?.scrollIntoView({block:'start'});}},[place.view]);
  React.useEffect(()=>{surfaces.location(window.location.hash);if(place.view==='inputs'&&window.location.hash==='#calculate')surfaces.consume('#calculate');},[place.view,activationRevision]);
  React.useEffect(()=>{if(!window.location.hash)window.location.replace('#calculate');},[]);
  React.useEffect(()=>{const media=window.matchMedia('(prefers-color-scheme: dark)'),change=()=>setSystemDark(media.matches);media.addEventListener('change',change);return()=>media.removeEventListener('change',change);},[]);
  React.useLayoutEffect(()=>{
   const root=document.documentElement,theme=prefs.theme==='clarity-system'?(systemDark?'dark':'light'):/dark|midnight/.test(prefs.theme)?'dark':'light';
   root.dataset.v160Theme=theme;root.dataset.v160Palette=prefs.theme;root.dataset.v160Density=prefs.density;root.dataset.v160Contrast=String(prefs.contrast);root.dataset.v160Motion=prefs.motion;root.dataset.v160LineSpacing=prefs.lineSpacing;root.dataset.v160Focus=String(prefs.focus);root.dataset.v160Explanations=prefs.explanations;root.dataset.v160Signals=prefs.palette;root.dataset.v160Text=String(prefs.textSize);root.style.setProperty('--v160-text-size',prefs.textSize+'px');root.style.setProperty('--v160-scale',String(prefs.textSize/16));
   document.body.dataset.v160Legacy=String(!native);document.body.dataset.v160Page=place.view;document.body.dataset.v21State=calc.kind;
   delete document.body.dataset.v15Workspace;document.title=place.title+' · PK/PD Sandbox v5.1.0';
  },[prefs,systemDark,native,place.view,place.title,calc.kind]);
  React.useEffect(()=>{const fn=e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setDialog('search');}};window.addEventListener('keydown',fn);return()=>window.removeEventListener('keydown',fn);},[]);
  React.useEffect(()=>{const flush=()=>{if(controller.recoveryEnabled)controller.flushRecovery().catch(()=>{});},visibility=()=>{if(document.visibilityState==='hidden')flush();};window.addEventListener('pagehide',flush);document.addEventListener('visibilitychange',visibility);return()=>{window.removeEventListener('pagehide',flush);document.removeEventListener('visibilitychange',visibility);};},[]);
  const close=()=>{setDialog(null);setParameter(null);setEvent(null);};
  const add=()=>{setEvent(null);setDialog('intake');},person=()=>setDialog('person'),edit=e=>{setEvent(e);setDialog('intake');},param=e=>{setParameter(e);setDialog('parameter');};
  const exportSession=()=>action(()=>download('pkpd-session-v5.1.0.json',JSON.stringify(controller.project(true),null,2)),'Session JSON prepared.');
  const status=offline.status==='ready'?(offline.online?'Offline ready':'Offline · cached release'):offline.status==='standalone'?'Standalone build':offline.status==='failed'?'Offline setup unavailable':'Preparing offline cache';
  const notification=controller.notice,showNotification=notification&&(notification.kind==='error'||prefs.notifications==='all');
  const group=navGroup(place),subnav=subRoutes(group);
  React.useEffect(()=>{
   const onKey=e=>{
    if(!e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.repeat||dialog||document.querySelector('[aria-modal=true]')||e.target.closest?.('input,select,textarea,[contenteditable=true]'))return;
    const dest=['calculate','session/overview','session/experience','session/experiment','session/validation'][Number(e.key)-1];
    if(dest){e.preventDefault();if(dest==='calculate')setFull(false);navigate(...dest.split('/'));}
   };
   window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey);
  },[dialog]);
  const ui={home,workspace,editors,person,add,edit,sizes,setSizes,reset:()=>setSizes(defaults)};
  const changingLayout=React.useRef(false);
  React.useLayoutEffect(()=>{
   if(!changingLayout.current)return;
   changingLayout.current=false;
   document.querySelector('.pk-layout [aria-pressed=true]')?.focus({preventScroll:true});
  },[layout]);
  const choice=<LayoutChoice layout={layout} onLayout={v=>{
   if(v==='workbench')setFull(false);
   if(layout!==v){changingLayout.current=true;onLayout(v);}
  }}/>;
  return <div className="v160-app" data-layout={layout} data-desk={desk} data-depth={depth} data-group={group}>
   <a className="v160-skip" href="#main-content" onClick={e=>{e.preventDefault();document.getElementById('main-content')?.focus();}}>Skip to workspace</a>
   {modern?<CommandBar {...{state,ui,exportSession}} layoutChoice={choice} openDialog={setDialog} nav={<WorkspaceNav group={group} onSession={()=>setFull(false)}/>}/>:<>
   <header className="v160-header"><div className="v160-brand"><a href="#calculate" aria-label="PK/PD Sandbox session home"><span className="v160-mark" aria-hidden="true">pk</span><span>PK/PD<span className="pk-long-name"> Sandbox</span> <small>5.1.0</small></span></a><span className="v160-session-name" title={state.document.title}>{state.document.title||'Untitled session'}</span>{choice}</div><div className="v160-header-actions"><Button aria-label="Find a control or parameter" onClick={()=>setDialog('search')}><span aria-hidden="true">⌕</span> Find<span className="v26-long"> control</span> <kbd>Ctrl K</kbd></Button><a className="v26-saved" href="#session/projects" aria-current={place.group==='saved'?'page':undefined} aria-label="Saved sessions">Saved<span className="v26-long"> sessions</span></a><Button onClick={()=>navigate('session','report')}>Report</Button><details className="v160-document-menu"><summary>Export</summary><div><button type="button" disabled={!controller.canSave()} onClick={exportSession}>Session JSON</button><a href="#export">Analytical data</a><a href="./standalone-v5.1.0.html" download>Standalone HTML</a></div></details><Button onClick={()=>navigate('help',depth)}>Help</Button><Button onClick={()=>setDialog('settings')}>Settings</Button></div></header>
   <div className="v160-navigation"><WorkspaceNav group={group}/><div className="v160-view-controls"><div className="v160-undo-controls" role="group" aria-label="Editing history"><Button aria-label="Undo committed scenario edit" aria-disabled={!controller.history.canUndo} onClick={()=>{if(controller.history.canUndo)action(()=>controller.undo());}}>↶ <span>Undo</span></Button><Button aria-label="Redo committed scenario edit" aria-disabled={!controller.history.canRedo} onClick={()=>{if(controller.history.canRedo)action(()=>controller.redo());}}>↷ <span>Redo</span></Button></div><DepthChoice depth={depth}/></div></div></>}
    <main id="main-content" tabIndex="-1">
    <div className="v160-page-heading"><h1 tabIndex="-1">{place.title}</h1>{!modern&&<Emergency/>}{!desk&&subnav.length>0&&<nav aria-label={group==='session'?'Session views':group==='compare'?'Comparison views':group==='research'?'Scientific workbench views':group==='experience'?'Experience views':'Analysis views'}>{subnav.map(([label,route,view])=><a key={label} href={'#'+route+(view?'/'+view:'')} aria-current={(route==='session'?place.view===view:route==='explore'?state.presentation.selectedWorkspace===route&&state.presentation.exploreView===view:routeActive(state,route,view))?'page':undefined}>{label}</a>)}</nav>}</div>
    <Orientation state={state} place={place} pins={pins} desk={desk} modern={modern}><CalculationState state={state} desk={desk} scope={place.view==='experiment'?'Main scenario':undefined}/></Orientation>
    {modern&&full&&place.view==='inputs'&&<button className="pk-return" onClick={home}>← Back to workbench</button>}
    {(modern||place.view==='inputs')&&<SessionReadout key={controller.projectRevision} state={state} Trace={Trace} renderDesk={modern?session=><Workbench {...{state,ui,pins,session}} compact={!desk}/>:null} desk={desk}/>}
    {place.view==='inputs'&&calc.kind!=='current'&&(desk?
     <div className="v5-updating">{calc.kind!=='pending'&&<button className="v15-button" onClick={editors}>Review inputs</button>}</div>:
     <ModelContext inputMode/> )}
    {showNotification&&<div className={'v160-feedback '+notification.kind} role={notification.kind==='error'?'alert':'status'}><span>{notification.text}</span><button type="button" aria-label="Dismiss message" onClick={()=>{controller.notice=null;controller.emit();}}>×</button></div>}
    {!showNotification&&notification&&<span className="v160-sr" role="status">{notification.text}</span>}
    {offline.waiting&&<div className="v160-update"><span>An application update is ready.</span><Button onClick={()=>action(()=>pwa.activate())}>Save session and update</Button></div>}
    {native&&<div className="v160-workspace v15-main" data-detail-mode={depth}>
     {place.view==='models'?<ModelLab/>:group==='experience'?<Experience view={place.view}/>:place.view==='overview'?<Overview onAdd={add} onEditPerson={person} onEditIntake={edit}/>:place.view==='timeline'?<V15Timeline/>:place.view==='observations'?<Observations/>:['calibration','uncertainty','validation','evidence'].includes(place.view)?<ScienceWorkspace view={place.view}/>:place.view==='explain'?<V15Explain/>:place.view==='experiment'?<ExperimentalWorkbench/>:place.view==='compare'?<V15Comparison/>:place.view==='projects'?<V15Projects/>:place.view==='report'?<V15Report/>:place.view==='parameters'?<Parameters onParameter={param}/>:<V15Help/>}
    </div>}
    <div className="v160-legacy-slot" hidden={native||desk}>{legacy}</div>
    {!desk&&place.view==='inputs'&&calc.kind==='current'&&<ModelContext inputMode/>}
   </main>
   <footer className="v160-footer"><span>Educational model · modelled concentrations and heuristic response indices</span><span>{status}{controller.recoveryEnabled?' · recovery '+controller.storageStatus:''}</span><button type="button" className="v160-link" onClick={()=>bridge.openSurface('about')}>Model sources and release identity</button></footer>
   {dialog==='search'&&<SearchDialog onClose={close} onParameter={param} onAdd={add} onPerson={person}/>}
   {(dialog==='settings'||dialog==='appearance')&&<PreferencesDialog initialTab={dialog==='appearance'?'Appearance':'Reading'} onClose={close}/>}
   {dialog==='intake'&&<IntakeDialog event={event} onClose={close} full={modern?editors:null}/>}
   {dialog==='person'&&<PersonDialog onClose={close}/>}
   {dialog==='parameter'&&parameter&&<ParameterDialog entry={parameter} onClose={close}/>}
  </div>;
 }
 return{...integration,Shell,RingGuide,PreviewCaption};
}

