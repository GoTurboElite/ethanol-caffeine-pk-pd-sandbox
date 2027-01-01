import {h,React,Fragment,controller,bridge,useExperiment,action,download,accepted} from './runtime.mjs';
import {Button,Table,Panel,Disclosure} from './common.jsx';
import {Trace} from './orientation.jsx';
import {axes,words,origins,responseContext} from '../science/experience.mjs';
import {facets,factorial,historyContext,dynamicsVersion,pairedTrajectory,sensitivity} from '../science/dynamics.mjs';
import {v15TimeLabel,v15Number} from '../session/core.mjs';
import {useChoice,fieldList} from './watch.jsx';
import {ResponseOrigin,useResponseLink} from './response-link.jsx';

const f=n=>v15Number(n,2),sign=n=>Math.abs(n)<.005?'0':(n>0?'+':'')+f(n);
function output(name,ctx,time,data){
 const {snapshot}=accepted();
 const record={name,release:bridge.versions.buildFingerprint,snapshot:snapshot.snapshotId,time,input:ctx.input,profile:ctx.profile,events:ctx.events,
  scope:'Exploratory scenario indices. Includes potentially sensitive assumptions. No measured individual performance.',...data};
 download('pkpd-'+name+'-v5.1.0.json',JSON.stringify(record,null,2));
}
export function SourceFields({profile,change}){
 const entered=facets.filter(([group,key])=>Number.isFinite(profile.traits.bigFiveFacets[group]?.[key]));
 if(!entered.length)return null;
 return <Disclosure id="v3-facet-source" title="Sources for individual traits">
 <p>These annotations describe the origin of each quick trait. The score and its source travel together in a saved session. Evidence quality is independent of the number of fields supplied.</p>
 <div className="v26-fields">{entered.map(([group,key,label])=>{
  const id=group+'.'+key,score=profile.traits.bigFiveFacets[group][key],saved=controller.experience.sources?.[id];
  return <label key={id}>{label} · {score}<select aria-label={label+' source'} value={saved?.score===score?saved.source:''}
   onChange={e=>{const source=e.target.value;change('Updated trait source',data=>{data.sources??={};if(source)data.sources[id]={score,source};else delete data.sources[id];});}}>
  <option value="">Profile · {words(profile.traits.sourceBasis||'unknown')}</option>
  {origins.map(o=><option key={o} value={o}>{words(o)}</option>)}</select></label>;
 })}</div></Disclosure>;
}
function ExperimentResponses({time,context}){
 const api=useExperiment(),run=api.current?api.result:null;
 const a=run?.record.reference.scenario,b=run?.record.draft;
 const rows=React.useMemo(()=>{
  if(!run||!context.profile.applied||time>Math.min(a.subject.simulationDurationH,b.subject.simulationDurationH))return null;
  const get=(input,numerical)=>{
   const ctx=responseContext(bridge.scienceCore,input,numerical,context.profile,context.events);
   return [ctx.at(time,'neutral').values,ctx.at(time).values];
  };
  const [a0,a1]=get(a,run.A.numerical),[b0,b1]=get(b,run.B.numerical);
  return Object.entries(axes).map(([id,label])=>({id,label,a0:a0[id],a1:a1[id],b0:b0[id],b1:b1[id],off:b0[id]-a0[id],on:b1[id]-a1[id],
   joint:(b1[id]-a1[id])-(b0[id]-a0[id])}));
 },[context,run,time]);
 return <Panel title="Does the profile change the experimental difference?" kicker="Captured experiment × active profile">
 {!rows?<p>{!run?<a href="#session/experiment">Calculate an A/B experiment</a>:!context.profile.applied?<a href="#session/profile">Enable the interpretation profile</a>:'Select a time inside both experiment windows.'}</p>:<>
 <p>{run.record.name} · {v15TimeLabel(time)}. Both captured inputs use the same current profile and timed context. Each column compares B − A. The final column shows the change in that difference when the profile is enabled, including any scale limits.</p>
 <Table caption="Effect of the current profile on the captured experiment" headers={['Response','Profile off','Profile on','Change']} rows={rows.map(r=>[r.label,sign(r.off),sign(r.on),sign(r.joint)])}/>
 <Button onClick={()=>output('experiment-responses',context,time,{A:a,B:b,rows})}>Export paired responses</Button></>}
 </Panel>;
}
export function Factors({context,time}){
 const rows=React.useMemo(()=>factorial(context,time),[context,time]);
 const [intent,restore]=useResponseLink('factors');
 const [preferred,changePreferred]=useChoice('factor','continuationPressure',v=>Object.hasOwn(axes,v));
 const [temporary,changeTemporary]=React.useState(intent?.measure);
 const [id,select]=intent?[temporary,changeTemporary]:[preferred,changePreferred];
 const [width,setWidth]=React.useState(15),[run,setRun]=React.useState(null);
 const s=run?.ctx===context&&run.time===time&&run.width===width?run.result:null;
 const y=rows.find(r=>r.id===id);
 return <div className="v15-stack"><Panel kicker={'Fixed exposure · '+v15TimeLabel(time)} title="Traits × situation">
 {intent&&<ResponseOrigin {...{intent,time,restore}}/>}
 <p>Each tile uses the same pharmacological state. Read across to add traits and down to apply the situation. All values are illustrative index points.</p>
 {!context.profile.applied&&<p className="v3-note">Profile off. All four conditions use the reference. <a href="#session/profile">Set assumptions</a></p>}
 <div className="v26-fields"><Axis title="Response to decompose" value={id} set={select}/></div>
 <div className="v3-factor">{['Reference','Traits only','Situation only','Both'].map((name,i)=><div key={name}><span>{name}</span><b>{f(y.values[i])}</b><span>{i===0?'Shared baseline':'Δ '+sign(y.values[i]-y.values[0])}</span>
 <div className="v3-gauge"><i style={{width:y.values[i]+'%'}}/></div></div>)}</div>
 <h3>Joint change beyond addition · {sign(y.total)}</h3>
 <div className="v3-break">{[['Before bounds',y.structural],['Bounds',y.bounds],['Final projection',y.projection]].map(([k,v])=><div key={k}><span>{k}</span><strong>{sign(v)}</strong></div>)}</div>
 <p>{Math.abs(y.bounds)>.005?'A scale limit changes this contrast. ':''}Both − traits only − situation only + reference. A nonzero result describes model arithmetic. It cannot establish a psychological interaction in an individual.</p>
 <Disclosure id="factor-table" title="All 18 response dimensions"><Table caption="Conditional differences in fixed order" headers={['Response','Reference','Traits','Situation','Both','Before bounds','Bounds','Projection','Total']} rows={rows.map(r=>[r.label,...r.values.map(f),...[r.structural,r.bounds,r.projection,r.total].map(sign)])}/></Disclosure>
 <Button onClick={()=>output('factors',context,time,{rows})}>Export decomposition</Button></Panel>
 <Panel title="How dependent is this on the profile?" kicker="Assumption sensitivity">
 <p>Vary each supplied quick trait over its lower, entered and upper value, clipped to 0–100. The envelope covers the tested combinations. It has no probability interpretation.</p>
 <div className="v26-fields"><label>Variation either side<select value={width} onChange={e=>setWidth(+e.target.value)}>{[5,10,15,20,30,50].map(n=><option key={n} value={n}>±{n} points</option>)}</select></label>
 <Button primary onClick={()=>action(()=>setRun({ctx:context,time,width,result:sensitivity(context,time,width)}))}>Test trait sensitivity</Button></div>
 {s&&<><p>{s.count} combinations · {s.levels.map(l=>l.label+' '+l.grid.join('/')).join(' · ')}</p>
 <Table caption="Sensitivity relative to profile off" headers={['Response','Minimum','Entered','Maximum','Direction across grid']} rows={s.rows.map(r=>[r.label,f(r.min),f(r.base),f(r.max),r.min>r.reference+.005?'↑ Above':r.max<r.reference-.005?'↓ Below':r.min<r.reference-.005&&r.max>r.reference+.005?'↕ Reverses':r.max-r.min<.005?'Unchanged':'Includes reference'])}/>
 <Button onClick={()=>output('sensitivity',context,time,{sensitivity:s})}>Export sensitivity grid summary</Button></>}
 </Panel><ExperimentResponses context={context} time={time}/></div>;
}
function Axis({title,value,set,other}){
 return <label>{title}<select value={value} onChange={e=>set(e.target.value)}>{Object.entries(axes).map(([k,label])=><option disabled={k===other} key={k} value={k}>{label}</option>)}</select></label>;
}
const presets=[['Activation and inhibition','wakefulActivation','inhibitoryControlLoss'],['Control and motor consistency','perceivedControl','motorReactionUnreliability'],['Expression and self-monitoring','socialExpressivity','selfMonitoringDegradation'],['Pressure and restraint','continuationPressure','protectiveRegulatoryStrength'],['Sedation and tension','sedativeFatigueLoad','anxiousActivation'],['Persistence and attention','taskPersistenceDrive','dividedAttentionLoad']];
function Phase({path,refPath,now,x,y}){
 const all=path.concat(refPath),max=k=>Math.min(100,Math.max(5,Math.ceil(all.reduce((v,p)=>Math.max(v,p[k]),now[k])/5)*5));
 const mx=max('x'),my=max('y'),X=p=>48+p.x/mx*424,Y=p=>218-p.y/my*185;
 const line=arr=>arr.map(p=>X(p).toFixed(2)+','+Y(p).toFixed(2)).join(' ');
 return <div className="v3-phase">
 <b>↑ {axes[y]}</b>
 <svg role="img" aria-label={'Phase space. '+axes[x]+' horizontal, '+axes[y]+' vertical. Numeric values appear alongside.'} viewBox="0 0 510 262">
 {[0,.25,.5,.75,1].map(n=><g key={n}><path d={'M48 '+(218-n*185)+'h424 M'+(48+424*n)+' 33v185'} fill="none" stroke="var(--v160-line)"/>
 <text x="40" y={222-n*185} textAnchor="end">{f(my*n)}</text><text x={48+n*424} y="241" textAnchor="middle">{f(mx*n)}</text></g>)}
 <polyline fill="none" stroke="var(--v160-muted)" strokeDasharray="5 5" strokeWidth="4" opacity=".8" points={line(refPath)}/>
 <polyline fill="none" stroke="var(--v3-violet)" strokeWidth="2.6" points={line(path)}/>
 {[.1,.25,.5,.75].map(t=>{const i=Math.floor((path.length-1)*t),a=path[i],b=path[i+1];if(!b||Math.hypot(X(a)-X(b),Y(a)-Y(b))<.04)return null;return <path key={t} d="M-5 -4L5 0L-5 4Z" fill="var(--v3-violet)" transform={'translate('+X(a)+' '+Y(a)+') rotate('+Math.atan2(Y(b)-Y(a),X(b)-X(a))*180/Math.PI+')'}/>;})}
 <rect x={X(path[0])-4} y={Y(path[0])-4} width="8" height="8" fill="var(--v160-text)"/>
 <circle cx={X(now)} cy={Y(now)} r="6" stroke="var(--v160-text)" strokeWidth="2" fill="var(--v160-soft)"/>
 </svg><b>{axes[x]} →</b></div>;
}
export function Dynamics({context,time,end}){
 const [[x,y],pair]=useChoice('phase',presets[0].slice(1),fieldList(axes,2,2));
 const [params,update]=React.useState({delayMin:12,recoveryMin:90,attenuation:.25});
 const dynamic=React.useMemo(()=>historyContext(context,params),[context,params]);
 const path=React.useMemo(()=>pairedTrajectory(dynamic,end,x,y),[dynamic,end,x,y]);
 const ref=React.useMemo(()=>pairedTrajectory(context,end,x,y),[context,end,x,y]);
 const s=dynamic.at(time),base=context.at(time),ce=dynamic.stateAt(time),now={x:s.values[x],y:s.values[y]};
 const idx=presets.findIndex(row=>row[1]===x&&row[2]===y);
 return <div className="v15-stack"><Panel title="Response history" kicker="Experimental · effect site and adaptation">
 <p>The dashed path uses the v2.6 response. The solid path tests a delay between circulating concentrations and effects, with optional adaptation of ethanol stimulation. The session and measured ratings stay unchanged.</p>
 <div className="v26-fields"><label>Relationship<select value={idx} onChange={e=>pair(presets[+e.target.value].slice(1))}><option value="-1" disabled>Custom pair</option>{presets.map(([n],i)=><option key={n} value={i}>{n}</option>)}</select></label>
 <Axis title="Horizontal" value={x} other={y} set={v=>pair([v,y])}/><Axis title="Vertical" value={y} other={x} set={v=>pair([x,v])}/></div>
 <div className="v3-history"><Phase path={path} refPath={ref} now={now} x={x} y={y}/>
 <div><h3>{v15TimeLabel(time)}</h3>
 {['x','y'].map((k,i)=>{const key=i?y:x;return <div className="v3-signal" key={k}><span>{axes[key]}</span><b>{f(now[k])} <small>Δ {sign(now[k]-base.values[key])}</small></b>
 <Trace samples={path} field={k} end={end} time={time} colour="var(--v3-violet)" ceiling={Math.max(1,path.reduce((m,p)=>Math.max(m,p[k]),0)*1.1)} onTime={t=>controller.inspect(t)} label={axes[key]+' history'}/></div>;})}
 <p>□ Start · ○ Selected time<br/>Arrows follow time. Drag either trace to inspect. Axes and traces scale independently.</p></div></div>
 <div className="v26-fields">{[['delayMin','Effect time constant (min)',[0,5,12,20,30,60]],['recoveryMin','Adaptation time constant (min)',[30,60,90,120,180]],['attenuation','Stimulation attenuation ceiling',[0,.1,.25,.5,.75]]].map(([key,title,values])=><label key={key}>{title}<select value={params[key]} onChange={e=>update({...params,[key]:+e.target.value})}>{values.map(v=><option key={v} value={v}>{key==='attenuation'?v*100+'%':v}</option>)}</select></label>)}</div>
 <p>Effect site · ethanol {v15Number(ce.ethanol,5)} g/dL · caffeine {f(ce.caffeine)} mg/L · adaptation {f(ce.adaptation*100)} / 100</p>
 <Disclosure title="Model assumptions and all responses" id="history-details"><p>Each effect-site concentration follows dCe/dt = (C − Ce)/τ, initialised at C. Adaptation starts at zero and tracks Ce/(EC50 + Ce) with a separate time constant. Only ethanol stimulation receives the attenuation factor 1 − ceiling × adaptation. Both transformations are hypothetical. Context changes apply at their recorded time. Set delay and attenuation to zero to recover the reference.</p>
 <Table caption="Response indices at the cursor" headers={['Response','Reference','History','Δ']} rows={Object.entries(axes).map(([k,name])=>[name,f(base.values[k]),f(s.values[k]),sign(s.values[k]-base.values[k])])}/></Disclosure>
 <Button onClick={()=>output('history',context,time,{version:dynamicsVersion,params,x,y,selectedEffect:ce,reference:base.values,dynamic:s.values,referencePath:ref,path})}>Export both paths</Button>
 </Panel></div>;
}
