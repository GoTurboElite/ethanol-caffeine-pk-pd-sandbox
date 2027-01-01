import {h,React,Fragment,controller,bridge,accepted} from './runtime.mjs';
import {Dialog} from './dialog.jsx';
import {Button} from './common.jsx';
import {v15Number,v15TimeLabel,v15Stable} from '../session/core.mjs';
import {ratings,words,axes,responseContext} from '../science/experience.mjs';
import {clockContext} from './session-clock.mjs';
import {signed} from './instruments.jsx';

const fmt=v=>v15Number(v,2);
export function profileSource(profile,experience){
 const facets=[];
 for(const [group,fields] of Object.entries(profile.traits.bigFiveFacets??{})){
  for(const [key,score] of Object.entries(fields??{})){
   if(!Number.isFinite(score))continue;
   const source=experience.sources?.[group+'.'+key];
   facets.push({group,key,score,source:source?.score===score?source.source:profile.traits.sourceBasis||'unknown'});
  }
 }
 return facets;
}

export function ProfileEffect({context,selected,axis,compact=false}){
 const {profile,time,values}=selected;
 if(!profile.applied)return <span className="v5-source">Exploratory · profile off</span>;
 const facets=profileSource(profile,controller.experience);
 const off=(selected.reference??context.at(time,'neutral',true).values)[axis];
 const sources=[...new Set(facets.map(x=>words(x.source)))];
 return <span className="v5-source">
  <span>Profile off <b>{fmt(off)}</b> · <b>{signed(values[axis]-off)}</b> with profile</span>
  <span>{facets.length===1?words(facets[0].key)+' '+facets[0].score+' · ':''}{sources.join(', ')||'Profile settings'}</span>
  {!compact&&<span>Same time and intake. Index points, 0–100.</span>}
 </span>;
}

// Keep only control IDs in memory. An import starts a new project revision even
// when the imported profile has the same facets as the previous one.
const reviewChoices=new WeakMap();

// The user can exclude one supplied facet without mutating the profile, cursor or PK run.
export function AssumptionReview({context,selected}){
 const revision=controller.projectRevision;
 const [saved,update]=React.useState(()=>reviewChoices.get(controller));
 const active=saved?.revision===revision?saved:null;
 const axis=Object.hasOwn(axes,active?.axis)?active.axis:'continuationPressure';
 const choice=active?.choice??'';
 const facets=profileSource(selected.profile,controller.experience);
 const facet=facets.find(f=>f.group+'.'+f.key===choice);
 const choose=(axis,choice,unavailable=false)=>{
  const next={revision,axis,choice,unavailable};
  reviewChoices.set(controller,next);
  update(next);
 };
 React.useLayoutEffect(()=>{
  if(choice&&!facet)choose(axis,'',true);
 },[choice,!!facet,revision]);
 const compare=React.useMemo(()=>{
  if(!facet)return context.at(selected.time,'neutral',true);
  const p=structuredClone(context.profile);
  delete p.traits.bigFiveFacets[facet.group][facet.key];
  return responseContext(bridge.scienceCore,context.input,context.result,p,context.events).at(selected.time,'profile',true);
 },[context,selected.time,facet?.group,facet?.key]);
 const current=selected.values[axis],base=compare.values[axis];
 return <section className="v5-assumptions" aria-label="Profile sensitivity">
  <div className="v26-between"><h3>What depends on my assumptions?</h3><span>{v15TimeLabel(selected.time)} · same intake</span></div>
  <div className="v26-fields">
   <label>Response index<select value={axis} onChange={e=>choose(e.target.value,choice)}>{Object.entries(axes).map(([k,label])=><option key={k} value={k}>{label}</option>)}</select></label>
   <label>Compare with<select value={facet?choice:''} onChange={e=>choose(axis,e.target.value)}>
    <option value="">Entire profile off</option>
    {facets.map(f=><option key={f.group+'.'+f.key} value={f.group+'.'+f.key}>Omit {words(f.key)} ({f.score})</option>)}
   </select></label>
  </div>
  {active?.unavailable&&<p role="status">The selected facet is no longer available. The reference now has the whole profile switched off.</p>}
  <div className="v5-pair">
   <span>{facet?'Facet omitted':'Profile off'}<b>{fmt(base)}</b></span>
   <span>Profile on<b>{fmt(current)}</b></span>
   <span>On − reference<b>{signed(current-base)}</b></span>
  </div>
  <p>{facet?words(facet.key)+' · '+words(facet.source)+'. Other fields stay fixed. ':facets.length?facets.map(f=>words(f.key)+' '+f.score+' · '+words(f.source)).join(' / ')+'. ':''}These exploratory index points show sensitivity to inputs. The result cannot corroborate a trait or predict an individual decision.</p>
 </section>;
}

export function RateFirst(){
 const [entry,start]=React.useState(null);
 function begin(){
  const {input,time,result,snapshot,current,horizon}=accepted();
  if(!current||!result)return;
  const profile=bridge.store.state.document.behaviourProfile,events=controller.experience.events;
  start({time,horizon,origin:clockContext(bridge.store.state,time).source,snapshot:snapshot.snapshotId,revision:controller.projectRevision,
   context:responseContext(bridge.scienceCore,input,result,profile,events),key:v15Stable([profile,events])});
 }
 return <><button type="button" className="v15-button v5-rate" disabled={!controller.canSave()} onClick={begin}>Rate before reveal</button>
 {entry&&<Rating entry={entry} close={()=>start(null)}/>}</>;
}

function Rating({entry,close}){
 const [key,setKey]=React.useState('stimulation'),[score,setScore]=React.useState('');
 const [record,setRecord]=React.useState(null),[error,setError]=React.useState('');
 const [source,setSource]=React.useState('self-report');
 const [other,setOther]=React.useState(false),[minutes,setMinutes]=React.useState('');
 const summary=React.useRef(null);
 React.useLayoutEffect(()=>{if(record)summary.current?.focus();},[record]);
 const {context,horizon}=entry;
 const limit=Math.floor(horizon*60);
 const time=record?.timeH??(other?(minutes.trim()?Number(minutes)/60:NaN):entry.time);
 const validTime=Number.isFinite(time)&&time>=0&&time<=horizon&&(!other||Number.isInteger(Number(minutes)));
 function save(e){
  e.preventDefault();
  try{
   const next=controller.capture(),now=accepted();
   if(!now.current||!controller.canSave()||now.snapshot.snapshotId!==entry.snapshot||controller.projectRevision!==entry.revision||
    clockContext(bridge.store.state,entry.time).source!==entry.origin||
    v15Stable([next.document.behaviourProfile,next.experience.events])!==entry.key)throw Error('The session changed. Reopen this rating to use the current scenario.');
   if(!validTime)throw Error('Choose a whole minute between 0 and '+limit+'.');
   if(!score.trim()||!Number.isFinite(+score)||+score<0||+score>10)throw Error('Enter a rating from 0 to 10.');
   const item={timeH:time,key,value:+score,source};
   next.experience.ratings.push(item);
   controller.restore(next,'Recorded rating before reveal',true,false,true);
   setRecord(item);
  }catch(err){setError(err.message);}
 }
 const ref=record&&context.at(time);
 return <Dialog title="Rate before reveal" onClose={close}>
  <div className="v5-rating">
   <p ref={summary} tabIndex={-1}>{entry.origin} · rating time <strong>{validTime?v15TimeLabel(time):'Choose a time'}</strong>{record?' · '+words(record.source)+' saved':validTime?' · Time held for this rating':''}</p>
   {!record?<form onSubmit={save}>
    <p>Model values are hidden while you rate. A previous look at the model may still influence your rating.</p>
    <Button aria-expanded={other} onClick={()=>setOther(!other)}>{other?'Use the original time '+v15TimeLabel(entry.time):'Rate a different time'}</Button>
    {other&&<div>
     <label>Minutes from session start<input type="number" step="1" min="0" max={limit} inputMode="numeric" required value={minutes} onChange={e=>setMinutes(e.target.value)}/></label>
     <p>Choose an unseen time from 0 to {limit} minutes. This leaves the session cursor unchanged.</p>
    </div>}
    <p>{entry.origin==='Example'?'You are viewing an example. ':''}Undo or remove the saved rating in Trajectory.</p>
    <div className="v26-fields"><label>Rating source<select value={source} onChange={e=>setSource(e.target.value)}>
     {['self-report','observer','synthetic'].map(k=><option key={k} value={k}>{words(k)}</option>)}
    </select></label>
    <label>My rating<select value={key} onChange={e=>setKey(e.target.value)}>
     {Object.entries(ratings).map(([id,title])=><option key={id} value={id}>{title}</option>)}
    </select></label>
    <label>My score (0–10)<input type="number" step="0.1" min="0" max="10" inputMode="decimal" required value={score} onChange={e=>setScore(e.target.value)}/></label></div>
    <p>0 means absent. 10 means strongest.</p>
    {error&&<p role="alert">{error}</p>}
    <Button primary type="submit">Save and reveal</Button> <Button onClick={close}>Cancel</Button>
   </form>:<div role="status">
    <strong>{ratings[record.key]} · {record.value} / 10 · {words(record.source)}</strong>
    <h3>Exploratory model · independent 0–100 indices</h3>
    {record.key==='urge'&&<div>
     <div className="v26-between"><span>{axes.continuationPressure}</span><b>{fmt(ref.values.continuationPressure)}</b></div>
     <ProfileEffect context={context} selected={ref} axis="continuationPressure"/>
     <p>This index cannot establish a trait or predict a decision to drink.</p>
    </div>}
    {['wakefulActivation','sedativeFatigueLoad','anxiousActivation','perceivedControl','socialExpressivity'].map(k=><div className="v26-between" key={k}><span>{axes[k]}</span><b>{fmt(ref.values[k])}</b></div>)}
    <p>Profile {ref.profile.applied?'on':'off'}. The scales describe different quantities. Your rating stays separate from the model.</p>
    <Button onClick={close}>Done</Button>
   </div>}
  </div>
 </Dialog>;
}
