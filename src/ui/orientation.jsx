import {h,React,Fragment,bridge,controller,accepted,action} from './runtime.mjs';
import {v15TimeLabel,v15Interpolate,v15Number,v15ChartSamples} from '../session/core.mjs';
import {bacText,bacUnit,caffeineText} from './units.mjs';
import {EXPERIENCE_ROUTES,SCIENTIFIC_VIEWS} from './routes.mjs';
import {Watch} from './watch.jsx';
import {mechanismContext,selectedState} from '../science/mechanism.mjs';

export const destinations=[
 ['Session','session','#calculate','M4 5h16M4 12h16M4 19h16M9 2v6m6 1v6m-7 1v6'],
 ['Exposure','analysis','#session/overview','M3 19h18M3 15c5 0 3-11 7-11s3 11 11 11'],
 ['Experience','experience','#session/experience','M2 12h4l3-8 5 16 3-8h5'],
 ['Experiments','compare','#session/experiment','M3 5h10M3 19h10M10 2l3 3-3 3m0 8 3 3-3 3M17 5h4M17 19h4M19 5v14'],
 ['Research','research','#session/validation','M3 20h18M6 16v-5m6 5V4m6 12V8']
];
export function WorkspaceNav({group}){
 return <nav aria-label="Main workspaces">{destinations.map(([title,key,href,d],i)=><a key={key} href={href} aria-keyshortcuts={'Alt+'+(i+1)} title={'Alt+'+(i+1)} aria-current={key===group?'page':undefined}><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d}/></svg>{title}</a>)}</nav>;
}
export function navGroup(place){
 if(SCIENTIFIC_VIEWS.includes(place.view)||place.view==='observations')return 'research';
 if(place.view==='behaviour')return 'experience';
 return place.group;
}
export function subRoutes(group){
 if(group==='session')return [['Inputs','calculate',''],['Schedule','session','timeline'],['Observations','session','observations']];
 if(group==='analysis')return [['Overview','session','overview'],['Explain','session','explain'],['Parameters','session','parameters'],['Diagnostics','expert',''],['Numerical data','results','data']];
 if(group==='experience')return [...Object.entries(EXPERIENCE_ROUTES).map(([v,n])=>[n,'session',v])];
 if(group==='research')return [['Observations','session','observations'],['Evaluation','session','validation'],['Calibration','session','calibration'],['Uncertainty','session','uncertainty'],['Evidence','session','evidence'],['Model lab','session','models']];
 if(group==='compare')return [['Experiments','session','experiment'],['Comparison','session','compare'],['Full editor','explore','compare'],['Legacy sensitivity','explore','sweep']];
 return [];
}
export function ribbonData(input){
 const sum=(fn)=>input.doseEvents.reduce((s,d)=>s+fn(d,input.constants),0);
 return [v15Number(sum(bridge.ethanolAmount),2)+' g ethanol',v15Number(sum(bridge.caffeineAmount),1)+' mg caffeine'];
}
export function Orientation({state,place,children}){
 const {result,input,time,horizon,current}=accepted(),p=state.presentation;
 const ctx=React.useMemo(()=>result&&input?mechanismContext(bridge.scienceCore,input,result):null,[result,input]);
 const point=ctx&&selectedState(ctx,time)?.state;
 const totals=input&&ribbonData(input);
 const present=point&&(input.doseEvents.length||result.summary.peakBACGdL||result.summary.peakCaffeineMgL);
 const show=(['experience','analysis','session'].includes(navGroup(place))||p.detailMode==='expert')&&!!present;
 const ribbon=React.useRef(null);
 React.useLayoutEffect(()=>{
  const el=ribbon.current,root=el.closest('main');
  if(!root)return;
  const sync=()=>root.style.setProperty('--v3-header-h',Math.ceil(el.getBoundingClientRect().height+12)+'px');
  const observer=new ResizeObserver(sync);observer.observe(el);sync();return ()=>{observer.disconnect();root.style.removeProperty('--v3-header-h');};
 },[]);
 const stamp=()=>input&&bridge.referenceTime(p,input);
 const now=stamp(),jump=t=>action(()=>controller.inspect(t));
 const items=result&&[
  ['Reference time',now],['BAC peak',result.summary.peakBACGdL>0?result.summary.timeOfPeakBACH:null],
  ['Caffeine peak',result.summary.peakCaffeineMgL>0?result.summary.timeOfPeakCaffeineH:null],
  ...input.doseEvents.map(e=>[e.label||'Intake',e.startTimeH]),...controller.markers.map(m=>[m.label,m.timeH]),['Horizon',horizon]
 ].filter(([,t])=>Number.isFinite(t)&&t>=0&&t<=horizon);
 return <div ref={ribbon} className={'v26-ribbon'+(current?'':' flagged')} aria-label="Calculation and selected time">
  {children}
  {input&&<span className="v26-dose">{!current?'Previous · ':''}{input.subject.bodyMassKg} kg · {totals.join(' · ')} · {horizon} h</span>}
  {show&&<div className="v26-instant">
   <label>{['compare','research'].includes(navGroup(place))?'Inspect main':'Inspect'} <select aria-label="Jump to time" value="" onChange={e=>jump(Number(e.target.value))}><option value="" disabled>{v15TimeLabel(time)}</option>{items.map(([name,t],i)=><option key={i} value={t}>{name} · {v15TimeLabel(t)}</option>)}</select></label>
   <span className="et">BAC {bacText(point.bacGdL,p)} {bacUnit(p)} {point.bacRateGdLPerH>.00001?'↑':point.bacRateGdLPerH<-.00001?'↓':'→'}</span>
   <span className="cf">Caffeine {caffeineText(point.caffeineMgL)} mg/L</span>
  </div>}
  <Watch state={state}/>
 </div>;
}
export function Trace({samples,field,end,time,colour,ceiling,onTime,label,markers=[]}){
 const width=520,height=58,x=t=>Math.max(0,Math.min(width,width*t/end));
 const y=n=>height-4-Math.min(1,Math.max(0,n/(ceiling||1)))*(height-8);
 const coordinates=samples.map(p=>x(p.tH).toFixed(2)+','+y(p[field]).toFixed(2)).join(' ');
 const point=v15Interpolate(samples,time);
 return <div className="v26-trace" style={{color:colour}}>
 <svg role="img" aria-label={label} viewBox={'0 0 '+width+' '+height} preserveAspectRatio="none">
  {[.25,.5,.75].map(f=><path key={f} d={'M'+width*f+' 0v58'} stroke="var(--v160-line)" fill="none"/>)}
  <polygon points={'0,58 '+coordinates+' 520,58'} fill="currentColor" opacity=".08"/>
  <polyline points={coordinates} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" vectorEffect="non-scaling-stroke"/>
  {markers.map((m,i)=><path key={i} d={'M'+x(m.timeH)+' 0v58'} stroke="var(--v160-muted)" strokeDasharray="3 3"/>)}
  <path d={'M'+x(time)+' 0v58'} stroke="var(--v160-text)" strokeWidth="1.5" vectorEffect="non-scaling-stroke"/>
  {point&&<circle cx={x(time)} cy={y(point[field])} r="3.5" fill="var(--v160-text)"/>}
 </svg>
 <input aria-label={label+' inspection time'} type="range" min="0" max={end} step={Math.min(.01,end/200)} value={time} aria-valuetext={v15TimeLabel(time)} onChange={e=>onTime(+e.target.value)}/>
 </div>;
}
export function QuickExposure({state}){
 const {input,time,result,horizon,current}=accepted(),p=state.presentation;
 const samples=React.useMemo(()=>result?v15ChartSamples(result.analysisPoints??result.points,240):[],[result,horizon]);
 const visible=!!(result&&input&&(result.summary.peakBACGdL||result.summary.peakCaffeineMgL));
 const section=React.useRef(null),previous=React.useRef(null);
 React.useLayoutEffect(()=>{
  if(!current)return;
  const first=previous.current===false&&visible;
  previous.current=visible;
  if(!first||!matchMedia('(max-width:760px)').matches)return;
  const id=requestAnimationFrame(()=>{
   const el=section.current;
   if(el&&el.getBoundingClientRect().top<0&&!document.querySelector('[aria-modal=true]')&&!document.activeElement?.matches('input,textarea,select'))el.scrollIntoView({block:'start',behavior:'instant'});
  });
  return ()=>cancelAnimationFrame(id);
 },[current,visible]);
 if(!visible)return null;
 const t=bridge.referenceTime(p,input),jump=h=>action(()=>controller.inspect(h)),s=result.summary;
 return <section ref={section} className="v26-quick" aria-label="Session time course">
  <div className="v26-between"><strong>{current?'Selected time':'Previous result'} · {v15TimeLabel(time)}</strong>
   <button className="v160-link" disabled={!Number.isFinite(t)||t<0||t>horizon} onClick={()=>jump(t)}>Inspect reference {t>=0&&t<=horizon?v15TimeLabel(t):'outside window'}</button>
  </div>
  <div className="v26-twins">
  {[[s.peakBACGdL,s.timeOfPeakBACH,'bacGdL','BAC',bacText(s.peakBACGdL,p)+' '+bacUnit(p),'bac'],[s.peakCaffeineMgL,s.timeOfPeakCaffeineH,'caffeineMgL','Caffeine',caffeineText(s.peakCaffeineMgL)+' mg/L','caf']].map(([peak,peakTime,field,label,value,tone])=>peak>0?<div key={field}>
   <button className="v26-peak" style={{color:'var(--v160-'+tone+')'}} onClick={()=>jump(peakTime)}>{label} peak · {value} at {v15TimeLabel(peakTime)}</button>
   <Trace {...{samples,field,time,label}} end={horizon} ceiling={peak} colour={'var(--v160-'+tone+')'} onTime={jump}/>
   <div className="v26-between"><small>0 h</small><small>{horizon} h</small></div>
  </div>:null)}
  </div><div className="v26-between"><a href="#session/overview">Explore exposure →</a><a href="#session/experience">Explore experience →</a></div>
 </section>;
}
