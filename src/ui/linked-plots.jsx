import {h,React,Fragment,controller,action,bridge} from './runtime.mjs';
import {v15TimeLabel,v15Interpolate,v15Number,v15ChartSamples} from '../session/core.mjs';
import {axes} from '../science/experience.mjs';
import {bacValue,bacUnit,bacText,caffeineText} from './units.mjs';
import {Icon} from './instruments.jsx';
import {defaultPlotView} from '../session/workspace.mjs';
import {ResponseLink} from './response-link.jsx';
import {domains,responseGroup,concentrationScales,groupIntakes} from './linked-plot-model.mjs';
export {domains};

const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
export {defaultPlotView};
export function useBounds(horizon,time,controlled){
 const local=React.useState(defaultPlotView),[view,set]=controlled??local;
 const width=Math.min(horizon,view.width),left=clamp(view.start,0,horizon-width);
 const start=time<left?Math.max(0,time-width*.7):time>left+width?Math.min(time-width*.3,horizon-width):left;
 React.useEffect(()=>{if(start!==view.start)set(v=>({...v,start}));},[start,view.start]);
 const zoom=size=>{const span=Math.min(size,horizon);set(v=>({...v,start:clamp(time-span/2,0,horizon-span),width:span}));};
 // A held cursor stays inside the visible window. Shorten the last step
 // at either boundary and advertise the actual movement on each control.
 const hold=!!view.hold;
 const setHold=hold=>set(v=>({...v,hold}));
 const step=x=>{
  const left=hold?Math.max(0,time-width):0,right=hold?Math.min(time,horizon-width):horizon-width;
  const target=clamp(start+x*width/2,left,right);
  return {target,delta:target-start,next:hold?time:clamp(time+(target-start),0,horizon)};
 };
 const pan=({target,next},inspect)=>{
  set(v=>({...v,start:target,width}));
  if(next!==time)inspect(next);
 };
 const setFit=fit=>set(v=>({...v,fit}));
 return {start,width,end:start+width,zoom,pan,step,hold,setHold,fit:view.fit,setFit};
}
function Lane({data,column,label,colour,scale,unit,now,reading,time,start,width,inspect,pin,select,doses,preview,selected,local}){
 const ref=React.useRef(),drag=React.useRef(false),raf=React.useRef(0);
 React.useEffect(()=>()=>cancelAnimationFrame(raf.current),[]);
 const low=local?.low??0,high=local?.high??scale;
 const x=t=>1000*(t-start)/width,y=v=>97-94*clamp((v-low)/(high-low),0,1);
 const path=React.useMemo(()=>data.map((r,i)=>(i?'L':'M')+x(r.tH).toFixed(2)+' '+y(r[column]).toFixed(2)).join(' '),[data,start,width,low,high,column]);
 const scrub=e=>{
  const box=ref.current.getBoundingClientRect(),t=start+clamp((e.clientX-box.left)/box.width,0,1)*width;
  cancelAnimationFrame(raf.current);raf.current=requestAnimationFrame(()=>inspect(t));
 };
 return <div className="pk-track" data-selected={selected} style={{color:'var(--'+colour+')'}}>
 <div className="pk-trace-label">
 {select?<button type="button" className="pk-plain" aria-pressed={selected} onClick={select}>{label}&nbsp;›</button>:<strong>{label}</strong>}
 <b className="pk-reading">{reading} {unit}</b><span className="pk-sub">{local&&'Local · '}{low}–{v15Number(high,column==='caffeineMgL'?2:5)} {unit}</span></div>
 <div className="pk-graph" ref={ref} role="img" aria-label={label+' · '+v15TimeLabel(time)+' · '+reading+' '+unit}
 onPointerDown={e=>{if(e.button!==0)return;drag.current=true;e.currentTarget.setPointerCapture(e.pointerId);scrub(e);}}
 onPointerMove={e=>{if(drag.current)scrub(e)}} onLostPointerCapture={()=>drag.current=false}>
 <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
 {doses.map(d=><rect key={d.id} x={x(d.startTimeH)} width={Math.max(2,1000*d.durationMin/60/width)} y="0" height="100" fill="var(--select)" opacity=".75"/>)}
 {[0,1,2,3,4,5,6].map(i=><path key={i} d={'M'+1000*i/6+' 0v100'} stroke="var(--soft)" vectorEffect="non-scaling-stroke"/>)}
 {[25,50,75,99].map(i=><path key={i} d={'M0 '+i+'h1000'} stroke="var(--soft)" vectorEffect="non-scaling-stroke"/>)}
 {!local&&<path d={path+'L1000 100H0Z'} fill="currentColor" opacity=".09"/>}
 <path d={path} fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke" strokeWidth="2.4" strokeDasharray={colour==='caf'?'7 3':undefined}/>
 {pin&&<path d={'M'+x(pin.time)+' 0v100'} stroke="var(--accent)" strokeDasharray="4 3" strokeWidth="2" vectorEffect="non-scaling-stroke"/>}
 {preview&&<rect x={x(preview.time)} y="0" width={Math.max(3,preview.duration/60*1000/width)} height="100" fill="var(--accent)" opacity=".3"/>}
 <path d={'M'+x(time)+' 0v100'} stroke="var(--ink)" strokeWidth="1.3" vectorEffect="non-scaling-stroke"/>
 </svg><i className="pk-point" style={{left:x(time)/10+'%',top:y(now)+'%'}}/></div></div>;
}
function IntakeChoices({entries,constants,pick,edit,close}){
 const ref=React.useRef(null);
 React.useLayoutEffect(()=>{ref.current.querySelector('button')?.focus();},[]);
 return <div id="pk-intake-picker" className="pk-intake-picker" role="group" aria-label="Choose an intake" ref={ref}
 onKeyDown={e=>{if(e.key==='Escape'){e.preventDefault();close();}}}>
 {entries.map(({dose,number})=>{
  const label=number+'. '+dose.label,at=v15TimeLabel(dose.startTimeH);
  return <div className="pk-intake-row" key={dose.id}>
   <button type="button" className="pk-intake-inspect" aria-label={'Inspect '+label+' at '+at} onClick={()=>{close();pick(dose);}}>
    <b>{label}</b>
    <span>{at} · {dose.durationMin} min</span>
    <span><span className="pk-eth">{v15Number(bridge.ethanolAmount(dose,constants),2)} g ethanol</span> · <span className="pk-caf">{v15Number(bridge.caffeineAmount(dose),2)} mg caffeine</span></span>
   </button>
   <button type="button" aria-label={'Edit '+label+' at '+at} disabled={!controller.canSave()} onClick={()=>edit(dose)}>Edit</button>
  </div>;
 })}
 <button type="button" onClick={close}>Close intake list</button>
 </div>;
}

function EventStrip({doses,constants,bounds,inspect,setPreview,pick,edit,horizon}){
 const {start,width,end}=bounds;
 const strip=React.useRef(null),active=React.useRef(null),dragged=React.useRef(false),trigger=React.useRef(null);
 const [open,setOpen]=React.useState(null),[[pixels,target],resize]=React.useState([0,0]);
 React.useLayoutEffect(()=>{
  const measure=()=>{
   const {width,height}=strip.current.getBoundingClientRect();
   resize(old=>old[0]===width&&old[1]===height?old:[width,height]);
  };
  measure();
  const observer=new ResizeObserver(measure);observer.observe(strip.current);
  return ()=>observer.disconnect();
 },[]);
 const groups=React.useMemo(()=>groupIntakes(doses,start,end,pixels,target),[doses,start,end,pixels,target]);
 const opened=groups.find(g=>g.entries.length>1&&g.entries[0].dose.id===open);
 React.useEffect(()=>{if(open&&!opened)setOpen(null);},[open,opened]);
 const close=()=>{setOpen(null);trigger.current?.focus();};
 const cancel=()=>{setPreview(null);active.current=null;};
 return <>
 <div className="pk-event-strip" ref={strip} role="group" aria-label="Intake timeline">
 {!groups.length&&pixels>0&&<span>No intake starts in this window</span>}
 {groups.map(({left,size,entries})=>{
  const {dose:d,number}=entries[0],count=entries.length;
  const style={left,width:size};
  if(count>1){
   const label='Choose from '+count+' intakes starting at '+v15TimeLabel(d.startTimeH);
   return <button key={'cluster-'+d.id} type="button" style={style} className="pk-intake-cluster"
    aria-label={label} title={label} aria-expanded={open===d.id} aria-controls={open===d.id?'pk-intake-picker':undefined}
    onClick={e=>{trigger.current=e.currentTarget;setOpen(open===d.id?null:d.id);}}>×{count>99?'99+':count}</button>;
  }
  return <button key={'event-'+d.id} type="button" title={d.label+' · drag to shift in 5 min steps'} aria-label={'Inspect '+d.label+' at '+v15TimeLabel(d.startTimeH)}
   style={style}
   onPointerDown={e=>{
    if(e.button!==0||!e.isPrimary||!controller.canSave())return;
    dragged.current=false;setOpen(null);e.currentTarget.setPointerCapture(e.pointerId);
    active.current={left:e.clientX,scale:width/pixels,id:d.id,pointer:e.pointerId};
   }}
   onPointerMove={e=>{
    const a=active.current;
    if(a?.id!==d.id||a.pointer!==e.pointerId||(!dragged.current&&Math.abs(e.clientX-a.left)<4))return;
    const t=clamp(Math.round(12*(d.startTimeH+(e.clientX-a.left)*a.scale))/12,0,Math.max(0,horizon-d.durationMin/60));
    dragged.current=true;a.time=t;setPreview({time:t,duration:d.durationMin});
   }}
   onPointerCancel={cancel} onLostPointerCapture={cancel}
   onPointerUp={e=>{
    const a=active.current;
    if(a?.id!==d.id||a.pointer!==e.pointerId)return;
    cancel();
    if(a.time!=null&&a.time!==d.startTimeH&&controller.canSave()){
     action(()=>{controller.shift(['dose:'+d.id],a.time-d.startTimeH);inspect(a.time);});
    }
   }}
   onClick={e=>{if(e.detail===0||!dragged.current){setOpen(null);pick(d);}}}>{number}</button>;
 })}
 </div>
 {opened&&<IntakeChoices key={open} entries={opened.entries} {...{constants,pick,edit,close}}/>}
 </>;
}
export function LinkedPlots({session,ctxResponse,response,pin,mode,setMode,bounds,pick,edit,select,focus,focusKey,narrow,inspectPanel,openInspector}){
 const {ctx,input,selection,inspect,horizon,time,p}=session;
 const {start,end,width,pan,step,hold,setHold,zoom,fit,setFit}=bounds,[preview,setPreview]=React.useState(null);
 const psych=mode==='experience',domain=responseGroup(focusKey),chosen=domains[domain][1];
 const samples=React.useMemo(()=>{
  if(psych)return Array.from({length:161},(_,i)=>{const tH=start+i*width/160;return {tH,...ctxResponse.at(tH,'profile',true).values};});
  const cropped=ctx.points.filter(t=>t.tH>start&&t.tH<end);
  return v15ChartSamples([v15Interpolate(ctx.points,start),...cropped,v15Interpolate(ctx.points,end)],700);
 },[ctx,psych?ctxResponse:null,start,end,psych]);
 const scalePoints=psych?null:fit?samples:ctx.points;
 const scales=React.useMemo(()=>scalePoints&&concentrationScales(scalePoints,p),[scalePoints,p.bacDisplayUnit]);
 const data=React.useMemo(()=>psych?samples:samples.map(t=>({...t,bacGdL:bacValue(t.bacGdL,p)})),[samples,psych,p.bacDisplayUnit]);
 const {bacGdL,caffeineMgL}=selection.state;
 const lanes=psych?chosen.map(key=>[key,axes[key],'violet','index',response.values[key],v15Number(response.values[key],2)]):
 [['bacGdL','Blood alcohol','eth',bacUnit(p),bacValue(bacGdL,p),bacText(bacGdL,p,p.detailMode==='expert'?5:p.detailMode==='detailed'?4:3)],
 ['caffeineMgL','Caffeine','caf','mg/L',caffeineMgL,caffeineText(caffeineMgL)]];
 const single=focus&&lanes.some(([key])=>key===focusKey);
 const shown=single?lanes.filter(([key])=>key===focusKey):lanes;
 const [localKey,setLocalKey]=React.useState(null);
 React.useEffect(()=>{setLocalKey(null);},[focus,focusKey,controller.projectRevision]);
 const local=React.useMemo(()=>{
  if(!psych||!single||localKey!==focusKey)return null;
  const values=data.map(p=>p[focusKey]);
  // Whole-point padding prevents a nearly flat trace filling the chart.
  return {low:Math.max(0,Math.floor(Math.min(...values,response.values[focusKey]))-1),
   high:Math.min(100,Math.ceil(Math.max(...values,response.values[focusKey]))+1)};
 },[psych,single,localKey,focusKey,data,response]);
 const panButton=direction=>{
  const movement=step(direction),amount=Math.abs(movement.delta),earlier=direction<0;
  const label=earlier?'Pan earlier':'Pan later';
  const hint=label+' by '+v15Number(amount*60,3)+' min · '+(hold?'hold time at ':'move time to ')+v15TimeLabel(movement.next);
  return <button aria-label={label} aria-description={hint} title={hint} disabled={amount<1e-8}
   onClick={()=>pan(movement,inspect)}>{earlier?'‹':'›'}</button>;
 };
 const options=psych?<div className="pk-plot-options" data-fit={!!local}>
 <span>Speculative</span>
 {focus&&<select aria-label="Response scale" value={local?'local':'fixed'} onChange={e=>setLocalKey(e.target.value==='local'?focusKey:null)}>
  <option value="fixed">Fixed 0–100</option><option value="local">Fit local range</option></select>}
 {!focus&&<select aria-label="Response group" value={domain} onChange={e=>select(domains[+e.target.value][1][0],false)}>{domains.map(([d],i)=><option key={d} value={i}>{d}</option>)}</select>}
 <a href="#session/profile">Profile {response.profile.applied?'on':'off'}</a>
 {preview&&<span>Move to {v15TimeLabel(preview.time)}</span>}</div>:
 <div className="pk-plot-options" data-fit={fit}>
 {input.doseEvents.length>0&&<span>{preview?'Move to '+v15TimeLabel(preview.time):'Intakes · select or drag'}</span>}
 <select aria-label="Concentration scale" value={fit?'fit':'fixed'} onChange={e=>setFit(e.target.value==='fit')}>
 <option value="fixed">Fixed scales</option><option value="fit">Fit visible range</option></select>
 </div>;
 return <section className="pk-pane pk-central" aria-label="Linked time plots">
 {p.detailMode==='default'?options:<div className="pk-tabs pk-plot-tabs">{[['exposure','Concentrations','chart'],['experience','Responses','response']].map(([key,title,icon])=>
 <button key={key} type="button" aria-pressed={!inspectPanel&&key===mode} onClick={()=>{openInspector(false);setMode(key)}}><Icon name={icon}/>{title}</button>)}
 {narrow&&<button type="button" aria-pressed={inspectPanel} onClick={()=>openInspector(!inspectPanel)}>Inspector</button>}
 {!inspectPanel&&options}
 </div>}
 {input.doseEvents.length>0&&<EventStrip {...{doses:input.doseEvents,constants:input.constants,bounds,inspect,setPreview,pick,edit,horizon}}/>}
 <div className={'pk-plots'+(psych?' pk-psych':'')+(single?' pk-single':'')}>{shown.map(([key,label,colour,unit,now,reading])=>
 <Lane key={key} column={key} select={p.detailMode==='default'||single?null:()=>select(key)} selected={key===focusKey} doses={input.doseEvents} scale={psych?100:scales[key]} {...{local,preview,data,now,reading,label,colour,unit,time,start,width,inspect,pin}}/>)}</div>
 <div className="pk-scrub"><div className="pk-scale">{Array.from({length:7},(_,i)=><span key={i}>{v15Number(start+width*i/6,2)}h</span>)}</div>
 <input aria-label="Inspection time" type="range" min={start} max={end} step="any" value={time} aria-valuetext={v15TimeLabel(time)}
 onKeyDown={e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();inspect(clamp(time+(e.key==='ArrowRight'?1:-1)*(e.shiftKey?5:1)/60,0,horizon));}}}
 onChange={e=>inspect(+e.target.value)}/></div>
 <div className="pk-transport"><div className="pk-set"><button disabled={time<=0} onClick={()=>inspect(Math.max(0,time-5/60))}>−5 min</button><button disabled={time>=horizon} onClick={()=>inspect(Math.min(horizon,time+5/60))}>+5 min</button></div>
 <select aria-label="Pan behaviour" title="Move the selected time with the window or keep it in view" value={hold?'hold':'move'} onChange={e=>setHold(e.target.value==='hold')}>
 <option value="move">Pan + time</option><option value="hold">Pan · hold time</option></select>
 <div className="pk-set">{panButton(-1)}
 <select aria-label="Plot window" value={width} onChange={e=>zoom(+e.target.value)}>{[...new Set([1,3,6,12,24,horizon,width])].filter(h=>h<=horizon).sort((a,b)=>a-b).map(hours=><option key={hours} value={hours}>{hours===horizon?'All · ':''}{hours} h</option>)}</select>
 {panButton(1)}</div>
 {psych?<ResponseLink to="trajectory" measure={focusKey} bounds={bounds}>Full plots →</ResponseLink>:<a href="#session/overview">Full plots →</a>}</div>
 </section>;
}
