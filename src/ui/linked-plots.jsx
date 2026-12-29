import {h,React,Fragment,controller,action} from './runtime.mjs';
import {v15TimeLabel,v15Interpolate,v15Number,v15ChartSamples} from '../session/core.mjs';
import {axes} from '../science/experience.mjs';
import {bacValue,bacUnit} from './units.mjs';
import {Icon} from './instruments.jsx';

const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const domains=[
 ['Functional',['wakefulActivation','inhibitoryControlLoss','dividedAttentionLoad']],
 ['Subjective',['perceivedControl','confidencePerformanceMismatch','continuationPressure']]
];
export function useBounds(horizon,time){
 const [window,set]=React.useState([0,6]);
 const width=Math.min(horizon,window[1]),left=clamp(window[0],0,horizon-width);
 const start=time<left?Math.max(0,time-width*.7):time>left+width?Math.min(time-width*.3,horizon-width):left;
 React.useEffect(()=>{if(start!==window[0])set([start,window[1]]);},[start]);
 const zoom=size=>{const span=Math.min(size,horizon);set([clamp(time-span/2,0,horizon-span),span]);};
 return {start,width,end:start+width,zoom,pan:(x,inspect)=>{const a=clamp(start+x*width/2,0,horizon-width);set([a,width]);inspect(clamp(time+a-start,0,horizon));}};
}
function Lane({data,column,label,colour,scale,unit,now,time,start,width,inspect,pin,select,doses,preview}){
 const ref=React.useRef(),drag=React.useRef(false),raf=React.useRef(0);
 React.useEffect(()=>()=>cancelAnimationFrame(raf.current),[]);
 const x=t=>1000*(t-start)/width,y=v=>97-94*clamp(v/scale,0,1);
 const path=React.useMemo(()=>data.map((r,i)=>(i?'L':'M')+x(r.tH).toFixed(2)+' '+y(r[column]).toFixed(2)).join(' '),[data,start,width,scale,column]);
 const scrub=e=>{
  const box=ref.current.getBoundingClientRect(),t=start+clamp((e.clientX-box.left)/box.width,0,1)*width;
  cancelAnimationFrame(raf.current);raf.current=requestAnimationFrame(()=>inspect(t));
 };
 return <div className="pk-track" style={{color:'var(--'+colour+')'}}>
 <div className="pk-trace-label">{select?<button type="button" className="pk-plain" onClick={select}>{label} ›</button>:<strong>{label}</strong>}<span className="pk-sub">0–{v15Number(scale,5)} {unit}</span></div>
 <div className="pk-graph" ref={ref} role="img" aria-label={label+' · '+v15TimeLabel(time)+' · '+v15Number(now,5)+' '+unit}
 onPointerDown={e=>{if(e.button!==0)return;drag.current=true;e.currentTarget.setPointerCapture(e.pointerId);scrub(e);}}
 onPointerMove={e=>{if(drag.current)scrub(e)}} onLostPointerCapture={()=>drag.current=false}>
 <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
 {doses.map(d=><rect key={d.id} x={x(d.startTimeH)} width={Math.max(2,1000*d.durationMin/60/width)} y="0" height="100" fill="var(--select)" opacity=".75"/>)}
 {[0,1,2,3,4,5,6].map(i=><path key={i} d={'M'+1000*i/6+' 0v100'} stroke="var(--soft)" vectorEffect="non-scaling-stroke"/>)}
 {[25,50,75,99].map(i=><path key={i} d={'M0 '+i+'h1000'} stroke="var(--soft)" vectorEffect="non-scaling-stroke"/>)}
 <path d={path+'L1000 100H0Z'} fill="currentColor" opacity=".09"/>
 <path d={path} fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke" strokeWidth="2.4" strokeDasharray={colour==='caf'?'7 3':undefined}/>
 {pin&&<path d={'M'+x(pin.time)+' 0v100'} stroke="var(--accent)" strokeDasharray="4 3" strokeWidth="2" vectorEffect="non-scaling-stroke"/>}
 {preview&&<rect x={x(preview.time)} y="0" width={Math.max(3,preview.duration/60*1000/width)} height="100" fill="var(--accent)" opacity=".3"/>}
 <path d={'M'+x(time)+' 0v100'} stroke="var(--ink)" strokeWidth="1.3" vectorEffect="non-scaling-stroke"/>
 </svg><i className="pk-point" style={{left:x(time)/10+'%',top:y(now)+'%'}}/></div></div>;
}
function EventStrip({doses,bounds,inspect,setPreview,preview,pick,horizon}){
 const {start,width,end}=bounds;
 const active=React.useRef(null),dragged=React.useRef(false);
 return <div className="pk-event-strip">
 {doses.filter(d=>d.startTimeH>=start&&d.startTimeH<=end).map((d,i)=>
 <button key={d.id} type="button" title={d.label+' · drag to shift in 5 min steps'} aria-label={'Inspect '+d.label+' at '+v15TimeLabel(d.startTimeH)}
 style={{left:'clamp(0px,'+100*(d.startTimeH-start)/width+'%,calc(100% - 24px))'}}
 onPointerDown={e=>{dragged.current=false;if(e.button!==0||!controller.canSave())return;e.currentTarget.setPointerCapture(e.pointerId);active.current={left:e.clientX,scale:width/e.currentTarget.parentElement.clientWidth,id:d.id};}}
 onPointerMove={e=>{const a=active.current;if(a?.id!==d.id||Math.abs(e.clientX-a.left)<4)return;
 const t=clamp(Math.round(12*(d.startTimeH+(e.clientX-a.left)*a.scale))/12,0,Math.max(0,horizon-d.durationMin/60));
 dragged.current=true;a.time=t;setPreview({time:t,duration:d.durationMin});}}
 onPointerCancel={()=>{setPreview(null);active.current=null;}}
 onPointerUp={e=>{const a=active.current;active.current=null;setPreview(null);
 if(a?.id===d.id&&a.time!=null&&a.time!==d.startTimeH&&controller.canSave()){
 action(()=>{controller.shift(['dose:'+d.id],a.time-d.startTimeH);inspect(a.time);});}}}
 onClick={e=>{if(e.detail===0||!dragged.current)pick(d);}}>{i+1}</button>)}
 <span>{preview?'Move to '+v15TimeLabel(preview.time):'Intakes · drag to move'}</span></div>;
}
export function LinkedPlots({session,ctxResponse,response,pin,mode,setMode,bounds,pick,select,narrow,inspectPanel,openInspector}){
 const {ctx,input,selection,inspect,horizon,time,p}=session;
 const {start,end,width,pan,zoom}=bounds,[preview,setPreview]=React.useState(null),[domain,setDomain]=React.useState(0);
 const psych=mode==='experience',chosen=domains[domain][1];
 const data=React.useMemo(()=>{
  if(psych)return Array.from({length:161},(_,i)=>{const tH=start+i*width/160;return {tH,...ctxResponse.at(tH,'profile',true).values};});
  const cropped=ctx.points.filter(t=>t.tH>start&&t.tH<end);
  return v15ChartSamples([v15Interpolate(ctx.points,start),...cropped,v15Interpolate(ctx.points,end)],700).map(t=>({...t,bacGdL:bacValue(t.bacGdL,p)}));
 },[ctx,ctxResponse,start,end,psych,p.bacDisplayUnit]);
 const lanes=psych?chosen.map(key=>[key,axes[key]+' · '+v15Number(response.values[key],2),'violet','index',response.values[key],100]):
 [['bacGdL','Blood alcohol','eth',bacUnit(p),bacValue(selection.state.bacGdL,p)],['caffeineMgL','Caffeine','caf','mg/L',selection.state.caffeineMgL]];
 return <section className="pk-pane pk-central" aria-label="Linked time plots">
 {p.detailMode!=='default'&&<div className="pk-tabs">{[['exposure','Concentrations','chart'],['experience','Responses','response']].map(([key,title,icon])=>
 <button key={key} type="button" aria-pressed={!inspectPanel&&key===mode} onClick={()=>{openInspector(false);setMode(key)}}><Icon name={icon}/>{title}</button>)}
 {narrow&&<button type="button" aria-pressed={inspectPanel} onClick={()=>openInspector(!inspectPanel)}>Inspector</button>}
 </div>}
 {psych&&<div className="pk-line pk-note">Speculative · <select aria-label="Response group" value={domain} onChange={e=>{setDomain(+e.target.value);select(domains[+e.target.value][1][0]);openInspector(false)}}>{domains.map(([d],i)=><option key={d} value={i}>{d}</option>)}</select>
 <a href="#session/profile">Profile {response.profile.applied?'on':'off'}</a></div>}
 {input.doseEvents.length>0&&<EventStrip {...{doses:input.doseEvents,bounds,inspect,preview,setPreview,pick,horizon}}/>}
 <div className={'pk-plots'+(psych?' pk-psych':'')}>{lanes.map(([key,label,colour,unit,now,ceiling])=>
 <Lane key={key} column={key} select={p.detailMode==='default'?null:()=>select(key)} doses={input.doseEvents} scale={ceiling||Math.max(key==='bacGdL'?.001:.1,...data.map(r=>r[key]))*1.1} {...{preview,data,now,label,colour,unit,time,start,width,inspect,pin}}/>)}</div>
 <div className="pk-scrub"><div className="pk-scale">{Array.from({length:7},(_,i)=><span key={i}>{v15Number(start+width*i/6,2)}h</span>)}</div>
 <input aria-label="Inspection time" type="range" min={start} max={end} step="any" value={time} aria-valuetext={v15TimeLabel(time)}
 onKeyDown={e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();inspect(clamp(time+(e.key==='ArrowRight'?1:-1)*(e.shiftKey?5:1)/60,0,horizon));}}}
 onChange={e=>inspect(+e.target.value)}/></div>
 <div className="pk-transport"><div className="pk-set"><button disabled={time<=0} onClick={()=>inspect(Math.max(0,time-5/60))}>−5 min</button><button disabled={time>=horizon} onClick={()=>inspect(Math.min(horizon,time+5/60))}>+5 min</button></div>
 <div className="pk-set"><button aria-label="Pan earlier" disabled={start<=0} onClick={()=>pan(-1,inspect)}>‹</button>
 <select aria-label="Plot window" value={width} onChange={e=>zoom(+e.target.value)}>{[...new Set([1,3,6,12,24,horizon,width])].filter(h=>h<=horizon).sort((a,b)=>a-b).map(hours=><option key={hours} value={hours}>{hours===horizon?'All · ':''}{hours} h</option>)}</select>
 <button aria-label="Pan later" disabled={end>=horizon-1e-8} onClick={()=>pan(1,inspect)}>›</button></div>
 <a href={psych?'#session/trajectory':'#session/overview'}>Full plots →</a></div>
 </section>;
}
