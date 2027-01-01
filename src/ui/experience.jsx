import {h,React,Fragment,bridge,controller,useSession,accepted,action,download} from './runtime.mjs';
import {Table,Button,Panel,Disclosure,Inspector,EmptyResult} from './common.jsx';
import {RateFirst,AssumptionReview,profileSource} from './response-review.jsx';
import {SourceFields,Factors,Dynamics} from './dynamics.jsx';
import {useChoice,fieldList} from './watch.jsx';
import {ResponseOrigin,useResponseLink} from './response-link.jsx';
import {Trace} from './orientation.jsx';
import {v15TimeLabel,v15Number} from '../session/core.mjs';
import {bacText,bacUnit} from './units.mjs';
import {responseContext,responseSeries,responseVersion,axes,ratings,situations,origins,words,oppositePassages} from '../science/experience.mjs';

const fmt=v=>v15Number(v,2);
const signed=v=>(v>0?'+':'')+fmt(v);

const change=(label,fn)=>action(()=>{
 if(!controller.canSave())throw Error('Complete pending edits before changing this session.');
 const next=controller.capture();fn(next.experience,next.document.behaviourProfile);controller.restore(next,label,true,false,true);
});
function Go({href,children}){return <a className="v26-go" href={'#session/'+href}>{children} <span aria-hidden="true">→</span></a>;}
function RecordEditor({type,time,end}){
 const context=type==='events',items=controller.experience[type],options=context?situations:ratings;
 const [key,setKey]=React.useState(context?'acuteStress':'stimulation'),[value,setValue]=React.useState(context?'high':'5'),
 [at,setAt]=React.useState(''),[duration,setDuration]=React.useState(''),[source,setSource]=React.useState(context?'hypothetical':'self-report');
 const save=()=>change(context?'Changed situation':'Recorded response',data=>{
  const timeH=at===''?time:Number(at);
  if(!Number.isFinite(timeH)||timeH<0||timeH>end||value==='')throw Error('Complete the value and choose a time inside this simulation.');
  data[type].push({key,timeH,value:context?value:Number(value),source,...(context&&duration!==''?{durationH:Number(duration)}:{})});
 });
 return <Panel title={context?'Changes during the session':'Recorded responses'} className="v26-record">
 <p>{context?'Changes apply when the profile is enabled. An expiry restores the starting setting. A newer change replaces the previous one.':'Separate 0–10 ratings, from absent to strongest. Select a record to inspect the model at that time. Ratings remain independent of concentration fitting.'}</p>
 <div className="v26-fields">
 <label>Elapsed hours<input aria-label={context?'Context time':'Rating time'} type="number" step="any" min="0" max={end} placeholder={'Cursor · '+v15Number(time,4)} value={at} onChange={e=>setAt(e.target.value)}/></label>
 <label>{context?'Context field':'Rating'}<select value={key} onChange={e=>{setKey(e.target.value);if(context)setValue('unknown');}}>{Object.entries(options).map(([id,name])=><option key={id} value={id}>{context?words(id):name}</option>)}</select></label>
 <label>{context?'New setting':'Score / 10'}{context?<select value={value} onChange={e=>setValue(e.target.value)}>{options[key].map(v=><option key={v} value={v}>{words(v)}</option>)}</select>:<input type="number" min="0" max="10" step=".1" value={value} onChange={e=>setValue(e.target.value)}/>}</label>
 {context&&<><label>Duration (h)<input aria-label="Context duration" placeholder="Until replaced" type="number" step="any" min="0" value={duration} onChange={e=>setDuration(e.target.value)}/></label>
 <label>Setting source<select value={source} onChange={e=>setSource(e.target.value)}>{origins.map(o=><option key={o} value={o}>{words(o)}</option>)}</select></label></>}
 {!context&&<label>Source<select value={source} onChange={e=>setSource(e.target.value)}>{['self-report','observer','synthetic','published'].map(v=><option key={v} value={v}>{words(v)}</option>)}</select></label>}
 <Button primary onClick={save}>{context?'Add context change':'Record rating'}</Button></div>
 {items.map((e,i)=><div className="v26-between v26-recordrow" key={i}>
 <Button disabled={e.timeH>end} onClick={()=>controller.inspect(e.timeH)}>{v15TimeLabel(e.timeH)}{e.timeH>end?' · outside window':''}</Button>
 <span>{context?words(e.key)+' · '+words(e.value)+' · '+words(e.source??'unknown')+(e.durationH?' · '+e.durationH+' h':''):ratings[e.key]+' · '+e.value+'/10 · '+words(e.source)}</span>
 <Button aria-label={'Remove '+type+' record '+(i+1)} onClick={()=>change('Removed record',data=>data[type].splice(i,1))}>Remove</Button></div>)}
 </Panel>;
}

function Profile({profile:p,depth,time,end}){
 const edit=(fn,label='Edited interpretation profile')=>change(label,(_,draft)=>fn(draft));
 const trait=(group,name,label)=>{const current=p.traits.bigFiveFacets[group]?.[name];
 return <label key={name}>{label}<select aria-label={label} value={current??''} onChange={e=>{const val=e.target.value;edit(q=>{
  const traits=q.traits;
  if(traits.sourceBasis==='external-score-report'||traits.sourceBasis==='imported-profile')throw Error('Use the full trait editor to preserve the source of imported scores.');
  traits.sourceBasis='informal-estimate';traits.bigFiveFacets[group]??={};
  if(val==='')delete traits.bigFiveFacets[group][name];else traits.bigFiveFacets[group][name]=+val;
 })}}>
 <option value="">Unspecified</option>{[[20,'Low'],[50,'Midpoint'],[80,'High']].map(([n,l])=><option key={n} value={n}>{l}{depth==='default'?'':' · '+n}</option>)}
 {current!=null&&![20,50,80].includes(current)&&<option value={current}>Entered · {current}</option>}
 </select></label>;};
 return <div className="v15-stack">
 <Panel title="Interpretation profile">
 <div className="v26-between"><label className="v15-checkbox"><input type="checkbox" checked={p.applied} onChange={()=>edit(q=>q.applied=!q.applied,'Toggled interpretation profile')}/> Apply traits and situation</label>
 <a href="#behaviour">Full trait editor and legacy interpretation →</a></div>
 <p>Changes affect exploratory responses only. Source · {words(p.traits.sourceBasis||'unknown')}. {p.applied?'Profile enabled.':'Profile saved and inactive.'}</p>
 <h3>Enduring tendencies</h3>
 <p>These are informal scenario assumptions. Low, midpoint and high use model inputs 20, 50 and 80. The full editor also accepts instrument scores and records their source.</p>
 <div className="v26-fields">{trait('extraversion','excitementSeeking','Excitement seeking')}{trait('extraversion','warmth','Social warmth')}{trait('conscientiousness','deliberation','Deliberation')}{trait('conscientiousness','selfDiscipline','Self-discipline')}{trait('neuroticism','anxiety','Anxiety vulnerability')}{trait('agreeableness','compliance','Cooperativeness')}</div>
 <SourceFields profile={p} change={change}/><h3>Starting situation</h3>
 <div className="v26-fields">{Object.entries(situations).map(([key,list])=><label key={key}>{words(key)}<select value={p.context[key]??'unknown'} onChange={e=>edit(q=>q.context[key]=e.target.value)}>{list.map(v=><option key={v} value={v}>{words(v)}</option>)}</select></label>)}</div>
 <p>Unknown fields supply no adjustment. Session intent is an assumption. Intake events alone determine administered amounts.</p>
 </Panel>
 <RecordEditor type="events" time={time} end={end}/>
 <Go href="contrast">Compare these assumptions</Go><Go href="factors">Test trait sensitivity</Go>
 </div>;
}

function State({selected:s,depth,context}){
 const ref=s.profile.applied?context.at(s.time,'neutral',true).values:s.values;
 const delta=id=>s.values[id]-ref[id];
 const effects=Object.keys(axes).filter(id=>Math.abs(delta(id))>=.005).sort((a,b)=>Math.abs(delta(b))-Math.abs(delta(a)));
 const strongest=effects[0];
 const v=s.values, detailed=depth!=='default';
 const earlier=depth==='expert'&&s.time>=5/60?context.at(s.time-5/60)?.values:null;
 const lead=v.wakefulActivation>=v.sedativeFatigueLoad?'Activation':'Sedative load';
 const headline=!s.exposed?'No active exposure at this time':s.ethanolPresent&&v.wakefulActivation>v.sedativeFatigueLoad?'Activation and alcohol-related task load coexist':lead+' is the larger arousal signal';
 const drive=v.continuationPressure,restraint=v.protectiveRegulatoryStrength;
 const rows=[
 ['Arousal',s.exposed?lead+' leads at this time. The model tracks tension independently.':'The scenario is at the model baseline.', ['wakefulActivation','sedativeFatigueLoad','anxiousActivation']],
 ['Functional reliability',s.ethanolPresent?'Ethanol contributes to the task-load estimates. Feeling alert cannot establish intact performance.':'No ethanol-linked task load is assigned.', ['dividedAttentionLoad','inhibitoryControlLoss','motorReactionUnreliability']],
 ['Self-appraisal',s.ethanolPresent?'The mismatch index tracks coexisting confidence and impairment assumptions.':'Alcohol-linked mismatch is inactive.', ['perceivedControl','confidencePerformanceMismatch','selfMonitoringDegradation']],
 ['Judgement and memory',s.ethanolPresent?'These rules link judgement and encoding difficulty to alcohol exposure.':'The scenario assigns no alcohol-related change to judgement or memory.', ['judgmentRiskDrift','memoryEncodingFragility']],
 ['Motivation',!s.ethanolPresent?'Task persistence can vary independently of alcohol exposure.':drive>0&&restraint>0?'The rules give weight to both continued intake and restraint.':drive>0?'The model assigns some continuation pressure. No counterweight is active on the restraint axis.':'No net pressure to continue intake is assigned.', ['taskPersistenceDrive','continuationPressure','protectiveRegulatoryStrength','stoppingRuleResistance']],
 ['Affect and expression',s.profile.applied?'These estimates combine the active situation, mapped traits and pharmacological inputs.':'The profile is off. Only reference assumptions are active.', ['socialExpressivity','affectiveVolatility','conflictReactivity']]
 ];
 if(!detailed)return <div className="v15-stack"><Panel title={s.ethanolPresent?'Feeling alert can coexist with impairment':s.exposed?'What might you notice?':'Before any modelled effect'} kicker="Possible effects · speculative">
 <p>These are illustrations based on the entries at this time. The app cannot assess your judgement, coordination or fitness to drive.</p>
 <div className="v26-stategrid q31-simple-effects">
 <section><h3>Alertness</h3><p>{!s.exposed?'The model is at baseline.':lead==='Activation'?'Wakefulness is the leading signal in this scenario.':'Drowsiness is the leading signal in this scenario.'}</p></section>
 <section><h3>Attention and reactions</h3><p>{s.ethanolPresent?'Alcohol can affect divided attention and reaction time, even if you feel awake.':'This scenario shows no current alcohol contribution. Other influences on attention may be missing.'}</p></section>
 <section><h3>Assumptions</h3><p>{s.profile.applied?'Your profile and situation affect this illustration.':'This illustration uses the model’s reference assumptions.'} Your own observations stay separate.</p></section>
 </div>
 <div className="v26-between"><Go href="trajectory">Record how you feel</Go><Go href="profile">Review assumptions</Go></div>
 </Panel></div>;
 return <div className="v15-stack"><Panel title={headline} kicker="Speculative response model">
 <div className="v26-effect">
 <span>Alertness proxy <b>{fmt(s.alertness)} / 100</b> · {signed(s.alertness-s.baseAlertness)} from baseline</span>
 {s.profile.applied&&<span>{strongest?<><b>{axes[strongest]} {signed(delta(strongest))}</b> · largest numerical shift · independent scales</>:'Profile on · no change at displayed precision'}</span>}</div>
 <p>Bars show 0–100 model indices. {s.profile.applied?'Ticks mark the profile-off value at the same time. Signed changes show the profile contribution.':''} These are separate scales, without probability or clinical cut-offs.</p>
 {depth==='expert'&&<div className="q31-axis-key">Δ5 = change over the preceding five minutes, including any context changes. {earlier?'':'A full interval is unavailable. '}{s.profile.applied?'ΔP = change against the profile-off state at the selected time.':''}</div>}
 {s.profile.applied&&<AssumptionReview context={context} selected={s}/>}
 <div className="v26-stategrid">{rows.map(([label,body,keys])=><section key={label}><h3>{label}</h3><p>{body}</p>
 {keys.map(id=><div className="v26-axis" key={id}>
 <div className="v26-between"><span>{axes[id]}</span><strong>{depth!=='expert'&&s.profile.applied&&Math.abs(delta(id))>=.005&&<small aria-label="Change with profile">{signed(delta(id))}</small>} {fmt(v[id])}</strong></div>
 <div className="v26-meter" aria-hidden="true"><div style={{width:v[id]+'%'}}/>{s.profile.applied&&<i style={{left:ref[id]+'%'}}/>}</div>
 {depth==='expert'&&<div className="q31-deltas"><span>Δ5 <b>{earlier?signed(v[id]-earlier[id]):'—'}</b> {earlier?'vs '+v15TimeLabel(s.time-5/60):''}</span>{s.profile.applied&&<span>ΔP <b>{signed(delta(id))}</b> vs off {fmt(ref[id])}</span>}</div>}
 </div>)}</section>)}</div>
 </Panel><div className="v26-between"><Go href="profile">Edit assumptions</Go><Go href="trajectory">Inspect the timeline</Go><Go href="contrast">Compare profiles</Go><Go href="dynamics">Follow two responses</Go></div></div>;
}

function Trajectory({context,time,end,selected,events}){
 const [intent,restore]=useResponseLink('trajectory');
 const [preferred,changePreferred]=useChoice('traces',['wakefulActivation','sedativeFatigueLoad','dividedAttentionLoad'],fieldList(axes,2,4));
 const [temporary,changeTemporary]=React.useState(()=>intent&&[intent.measure,...preferred.filter(id=>id!==intent.measure)].slice(0,4));
 const [chosen,setChosen]=intent?[temporary,changeTemporary]:[preferred,changePreferred];
 const inWindow=intent&&intent.start<=time&&time<=intent.end&&intent.end<=end;
 const start=inWindow?intent.start:0,finish=inWindow?intent.end:end;
 const samples=React.useMemo(()=>{
  // Keep the original time basis for the model. Include the exact left edge
  // when the carried window starts between the regular trajectory samples.
  const points=responseSeries(context,finish,events,'profile',chosen).filter(p=>p.time>=start).map(p=>({tH:p.time,...p.values}));
  if(points[0]?.tH!==start)points.unshift({tH:start,...context.at(start,'profile',true).values});
  return points;
 },[context,start,finish,events,chosen]);
 return <div className="v15-stack">
 <Panel title="Response trajectories" kicker="Shared time · illustrative 0–100 indices">
 {intent&&<ResponseOrigin {...{intent,time,restore}}> · {inWindow?v15TimeLabel(start)+' to '+v15TimeLabel(finish):'Outside the original window · showing the full session'}</ResponseOrigin>}
 <div className="v26-fields">{chosen.map((id,i)=><label key={i}>Trace {i+1}<select value={id} onChange={e=>setChosen(chosen.map((v,j)=>j===i?e.target.value:v))}>{Object.entries(axes).map(([k,v])=><option key={k} value={k} disabled={chosen.includes(k)&&k!==id}>{v}</option>)}</select></label>)}</div>
 <div className="v26-between">{chosen.length<4&&<Button onClick={()=>setChosen([...chosen,Object.keys(axes).find(k=>!chosen.includes(k))])}>Add trace</Button>}{chosen.length>2&&<Button onClick={()=>setChosen(chosen.slice(0,-1))}>Remove last trace</Button>}</div>
 {chosen.map(id=>{
  const peak=samples.reduce((a,b)=>a[id]>=b[id]?a:b,{tH:time,[id]:selected.values[id]});
  return <section className="v26-track" key={id}><div className="v26-between"><b>{axes[id]} · {fmt(selected.values[id])}</b><button className="v160-link" onClick={()=>controller.inspect(peak.tH)}>Sampled maximum {fmt(peak[id])} · {v15TimeLabel(peak.tH)}</button></div>
  <Trace samples={samples} field={id} start={start} end={finish} time={time} colour="var(--v160-accent)" ceiling={100} onTime={t=>controller.inspect(t)} label={axes[id]} markers={events.flatMap(e=>e.durationH?[e,{timeH:e.timeH+e.durationH}]:[e])}/>
  </section>;
 })}
 <div className="v26-between"><small>{v15Number(start,4)} h</small><span>{v15TimeLabel(time)}</span><small>{v15Number(finish,4)} h</small></div>
 {controller.experience.ratings.length>0&&<div className="v26-reports">
 <strong>Independent ratings · 0–10 · full session</strong>
 {Object.entries(ratings).map(([key,label])=>{
 const records=controller.experience.ratings.filter(e=>e.key===key&&e.timeH<=end);
 if(!records.length)return null;
 return <div key={key}><p>{label} · {records.length} recorded</p><div className="v26-strip" aria-hidden="true">
 {records.map((e,i)=><i key={i} style={{left:100*e.timeH/end+'%',bottom:100*e.value/10+'%'}}/>)}
 <span style={{left:100*time/end+'%'}}/></div></div>;})}
 <div className="v26-between"><small>0 h</small><span>Time of rating</span><small>{end} h</small></div>
 {controller.experience.ratings.filter(e=>e.timeH<=end).map((e,i)=><Button key={i} onClick={()=>controller.inspect(e.timeH)}>{v15TimeLabel(e.timeH)} · {ratings[e.key]} {e.value}/10 · {words(e.source)}</Button>)}
 </div>}
 <p>Dashed marks indicate active context changes. Traces sample each minute, schedule and context boundaries, then refine peak candidates. The cursor is evaluated separately. Sub-minute features may still be missed.</p>
 </Panel>
 <RecordEditor type="ratings" time={time} end={end}/>
 </div>;
}

const noEvents=[];
const comparisons={neutral:'Remove all profile inputs',traits:'Keep traits only',situation:'Keep situation only',stress:'Assume high acute stress',plan:'Assume an explicit stopping plan',deliberation:'Set deliberation to 90',matched:'Match BAC on another limb'};
function Contrast({context,time,selected:a,mode,setMode,state}){
 const times=React.useMemo(()=>oppositePassages(context.ctx.points,time,a.point.bacGdL),[context,time,a.point.bacGdL]);
 const [choice,choose]=React.useState(null);
 const match=times.includes(choice)?choice:times[0];
 const paired=mode==='matched',b=paired?(match!=null?context.at(match):null):context.at(time,mode);
 const ordered=b?Object.entries(axes).map(([k,name])=>({name,k,before:a.values[k],after:b.values[k],delta:b.values[k]-a.values[k]})):[];
 const rows=ordered.slice().sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta));
 const changed=rows.filter(r=>Math.abs(r.delta)>.005),p=state.presentation;
 return <Panel title="What changes under a different assumption?" kicker="A · Session   /   B · Temporary comparison">
 <label className="v15-field">Change in B<select aria-label="Experience comparison" value={mode} onChange={e=>setMode(e.target.value)}>{Object.entries(comparisons).map(([key,name])=><option key={key} value={key}>{name}</option>)}</select></label>
 {paired?<p>Matching BAC leaves elapsed time, concentration slope, caffeine and context free to differ. The comparison cannot isolate one causal effect.</p>:<p>The original dose and concentration curves are locked. {['stress','plan','deliberation'].includes(mode)&&!a.profile.applied?'B applies this single assumption to a blank profile.':''}</p>}
 {paired&&times.length>1&&<label className="v15-field">Other passage<select value={match} onChange={e=>choose(Number(e.target.value))}>{times.map(t=><option key={t} value={t}>{v15Number(t,5)} h</option>)}</select></label>}
 {!b?<p role="status">No distinct opposite crossing in this window. Inspect a point between the start and the BAC peak.</p>:<>
 <div className="v26-twins">{[a,b].map((item,i)=><div key={i} className="v26-case"><b>{i?'B · Comparison':'A · Reference'} · {v15TimeLabel(item.time)}</b>
 <span className="et">BAC {bacText(item.point.bacGdL,p)} {bacUnit(p)} · {item.point.bacRateGdLPerH>0?'rising':item.point.bacRateGdLPerH<0?'falling':'flat'}</span><span className="cf">Caffeine {fmt(item.point.caffeineMgL)} mg/L</span></div>)}</div>
 <h3 aria-live="polite">{changed.length?changed[0].name+' · largest numerical shift · '+signed(changed[0].delta)+' points':'No change at the displayed precision'}</h3>
 <Table caption="Response indices · 0–100, independent scales" headers={['Dimension','A','B','B − A']} rows={(p.detailMode==='default'?rows.slice(0,5):ordered).map(r=>[r.name,fmt(r.before),fmt(r.after),Math.abs(r.delta)<.005?'—':signed(r.delta)])}/>
 {paired&&<Button onClick={()=>controller.inspect(match)}>Inspect B time</Button>}
 </>}
 </Panel>;
}
function Mechanisms({selected:s}){
 const resolution=s.resolution;
 const impactful=Object.keys(axes).filter(k=>['trait','context'].some(t=>s.decomposition[k][t+'Contributions'].some(c=>c.magnitude!==0)));
 const layers=['subject','trait','context','interaction'];
 return <div className="v15-stack"><Panel title="What shaped this interpretation?">
 <p>Source · {words(s.profile.traits.sourceBasis||'unknown')}. {resolution.facetCoverage.supplied} of {resolution.facetCoverage.total} facets supplied. {impactful.length} of 18 axes have a nonzero trait or context contribution before clipping.</p>
 <p>Coverage describes entered data. Each weight is exploratory. A profile containing many entries may have no active pathways.</p>
 <Table caption="Response decomposition · index points" headers={['Dimension','Base','Subject','Traits','Context','Interaction','Bounds and projection','Result']} rows={Object.entries(axes).map(([k,label])=>{
  const d=s.decomposition[k],vals=layers.map(key=>d[key+'Contributions'].reduce((sum,v)=>sum+v.magnitude,0));
  return [label,fmt(d.basePD),...vals.map(fmt),fmt(s.values[k]-d.basePD-vals.reduce((a,b)=>a+b,0)),fmt(s.values[k])];
 })}/>
 <p>Baseline alertness {fmt(s.baseAlertness)} · baseline control {fmt(s.baseControl)}. Experience smooths the historical zero-exposure switch below 1% of the respective EC50 with a cubic transition. Alcohol-linked continuation, stopping resistance and mismatch require ethanol. <a href="#behaviour">Legacy detail</a> retains the earlier conventions.</p>
 <Disclosure id="v26-pathways" title="Resolved personality pathways"><Table headers={['Pathway','Value','Source','Active']} rows={Object.values(resolution.pathways).map(q=>[q.id,q.value==null?'—':fmt(q.value),words(q.source),q.material?'Yes':'No'])}/></Disclosure>
 </Panel></div>;
}
export function Experience({view}){
 const state=useSession(),info=accepted(),{snapshot,input,result,horizon,time,current}=info,depth=state.presentation.detailMode;
 const [mode,setMode]=React.useState(state.document.behaviourProfile.applied?'neutral':'stress');
 const profile=state.document.behaviourProfile,events=controller.experience.events;
 const context=React.useMemo(()=>current&&result?responseContext(bridge.scienceCore,input,result,profile,events):null,[current,input,result,profile,events]);
 if(view==='profile')return <Profile profile={profile} depth={depth} time={time} end={horizon}/>;
 if(!result)return <EmptyResult/>;
 if(!current)return <Panel title="Experience paused"><p>Finish the current edit and recalculate to align exposure and profile.</p><Go href="overview">Inspect previous exposure</Go></Panel>;
 if(!result.summary.peakBACGdL&&!result.summary.peakCaffeineMgL&&!input.subject.initialConditions.paraxanthineCentralMg)return <Panel title="Start with a scenario"><p>Add an intake to see the response projection.</p><a href="#calculate">Open Session →</a></Panel>;
 const selected=context.at(time);
 if(!selected)return <EmptyResult/>;
 const save=()=>action(()=>download('pkpd-experience-v5.1.0.json',JSON.stringify({version:responseVersion,build:bridge.versions.buildFingerprint,snapshot:snapshot.snapshotId,input,profile,experience:controller.experience,time,values:selected.values,
  assumptions:{source:profileSource(profile,controller.experience),profileApplied:profile.applied,
   reference:'Profile off at the same time and intake',profileOff:context.at(time,'neutral',true).values,
   units:'Exploratory index 0–100',ratingUnits:'Independent ratings 0–10'},referencePD:selected.point,adjustments:selected.adjustments,interpretation:'Exploratory indices. Individual performance and behaviour are unmeasured.'},null,2)));
 return <div className="v26-workspace">
 <div className="v26-mobile-summary"><b>Exploratory · Profile {profile.applied?'on':'off'}</b><span>Hypotheses only. Cannot establish impairment or fitness.</span></div>
 <aside className="v26-side"><strong>Exploratory model</strong>
 <p>These indices describe assumptions. They cannot establish personal impairment, behaviour or fitness for an activity.</p>
 <Inspector state={state} result={result}/>
 <div className="v26-between"><span>Profile</span><b>{profile.applied?'On':'Off'}</b></div>
 <div className="v26-between"><span>Context changes</span><b>{profile.applied?events.filter(e=>e.timeH<=time).length:0} / {events.length}</b></div>
 {profile.applied&&<div>{Object.entries(selected.profile.context).filter(([,v])=>v!=='unknown').map(([key,v])=><div key={key} className="v26-between"><span>{words(key)}</span><b>{words(v)}</b></div>)}</div>}
 <Go href="profile">Profile and context</Go>
 <Button onClick={save}>Export state and profile</Button></aside>
 <div className="v26-main"><div className="v5-reviewbar"><RateFirst/><span>Independent rating · 0–10</span></div>{view==='dynamics'?<Dynamics {...{context,time}} end={horizon}/>:view==='factors'?<Factors {...{context,time}}/>:view==='trajectory'?<Trajectory {...{context,time,selected}} end={horizon} events={profile.applied?events:noEvents}/>:view==='contrast'?<Contrast {...{context,time,mode,setMode,state,selected}}/>:view==='mechanisms'?<Mechanisms selected={selected}/>:<State selected={selected} depth={depth} context={context}/>}</div>
 </div>;
}
