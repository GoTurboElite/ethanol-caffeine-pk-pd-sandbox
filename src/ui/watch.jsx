import {h,React,Fragment,controller,bridge,accepted,action} from './runtime.mjs';
import {axes,responseContext} from '../science/experience.mjs';
import {v15TimeLabel,v15Stable,v15Number} from '../session/core.mjs';
import {scenarioDifferences} from '../session/differences.mjs';
import {bacValue,bacUnit} from './units.mjs';

export function useChoice(id,initial,valid){
 const key='pkpd.v3.layout.'+id;
 const [v,set]=React.useState(()=>{try{const x=JSON.parse(localStorage.getItem(key));if(valid(x))return x;}catch{}return initial;});
 const change=value=>{set(value);try{localStorage.setItem(key,JSON.stringify(value));}catch{}};
 return [v,change];
}
export const fieldList=(labels,lo,hi)=>v=>Array.isArray(v)&&v.length>=lo&&v.length<=hi&&new Set(v).size===v.length&&v.every(k=>typeof k==='string'&&Object.hasOwn(labels,k));
const names={bac:'BAC',caffeine:'Caffeine',net:'Net ethanol',...axes};
const signed=(n,d=2)=>Math.abs(n)<.5*10**(-d)?'0':(n>0?'+':'')+v15Number(n,d);
export function Watch({state,pins,embedded=false}){
 const {result,input,time,current,snapshot}=accepted(),p=state.presentation,profile=state.document.behaviourProfile;
 const events=controller.experience.events;
 const [keys,choose]=useChoice('watch',['net','wakefulActivation','inhibitoryControlLoss','perceivedControl'],fieldList(names,1,6));
 const local=React.useState(null),[pin,setPin]=pins??local,[config,configure]=React.useState(false);
 const ctx=React.useMemo(()=>result&&current?responseContext(bridge.scienceCore,input,result,profile,events):null,[input,result,current,profile,events]);
 const differences=React.useMemo(()=>pin?scenarioDifferences(pin.input,input,bridge.parameters):[],[pin,input]);
 const altered=pin&&pin.profileKey!==v15Stable([profile,events]);
 const s=ctx?.at(time);
 if(!s||p.detailMode==='default'||(!input.doseEvents.length&&!result.summary.peakBACGdL&&!result.summary.peakCaffeineMgL))return null;
 const values={...s.values,bac:s.point.bacGdL,caffeine:s.point.caffeineMgL,net:s.point.bacRateGdLPerH/bridge.scienceCore.RJ(ctx.ctx.distribution)};
 const lock=()=>setPin({time,values,input,profileKey:v15Stable([profile,events]),snapshot:snapshot.snapshotId});
 const fmt=(v,k,delta=false)=>{
  const n=k==='bac'?bacValue(v,p):v,d=k==='bac'?4:k==='net'?3:2;
  return delta||k==='net'?signed(n,d):v15Number(n,d);
 };
 return <section className="v3-watch" aria-label="Main scenario watch">
 <div className="v3-pins"><div className="v3-tools"><button type="button" aria-expanded={config} onClick={()=>configure(!config)}>Watch · {keys.length} {config?'−':'+'}</button>
 {!embedded&&<button type="button" onClick={lock}>{pin?'Replace pin':'Pin current state'}</button>}</div>
 {(p.detailMode==='expert'||config||pin)&&keys.map(k=><div key={k} className={'v3-read '+(k==='bac'||k==='net'?'et':k==='caffeine'?'cf':'')}>
 <span>{names[k]}{Object.hasOwn(axes,k)?' · model':''}</span>
 <b>{fmt(values[k],k)} {k==='bac'?bacUnit(p):k==='net'?'g/h':k==='caffeine'?'mg/L':''}</b>
 {pin&&<small className={fmt(values[k]-pin.values[k],k,true)==='0'?'':'q31-change'}>Δ {fmt(values[k]-pin.values[k],k,true)}</small>}</div>)}</div>
 {pin&&<div className="v3-pinned"><b>Δ from pinned main state · {v15TimeLabel(pin.time)}</b>
 <span>{pin.snapshot} · {differences.filter(r=>!r.summary).length} input changes{altered?' · profile or context changed':''}{pin.time!==time?' · time changed':''}</span>
 <button type="button" disabled={pin.time>input.subject.simulationDurationH} onClick={()=>action(()=>controller.inspect(pin.time))}>Align time</button>
 <button type="button" onClick={()=>setPin(null)}>Clear pin</button>
 {differences.length>0&&<details><summary>Review changes</summary>{differences.map((r,i)=><div key={i}>{r.label} · {r.accepted} → {r.draft} {r.unit}</div>)}</details>}</div>}
 {config&&<div className="v3-choices"><p>Choose up to six. Selection order sets position. A pin keeps the main values in this open tab. Behavioural scales are exploratory.</p>
 {Object.entries(names).map(([k,label])=><label key={k}><input type="checkbox" checked={keys.includes(k)} disabled={keys.includes(k)?keys.length===1:keys.length>=6} onChange={()=>choose(keys.includes(k)?keys.filter(x=>x!==k):[...keys,k])}/>{label}</label>)}</div>}
 </section>;
}
