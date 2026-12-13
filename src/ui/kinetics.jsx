import {h,React,Fragment,bridge,controller} from './runtime.mjs';
import {mechanismContext,mechanismAt} from '../science/mechanism.mjs';
import {v15TimeLabel,v15Number} from '../session/core.mjs';
const number=x=>Math.abs(x)>0&&Math.abs(x)<.001?x.toExponential(2):v15Number(x,3);
const flow={
 ethanol:[['Stomach','gastricEthanolG','Oral input enters here. Emptying transfers material to the intestine. Both sites can absorb ethanol.'],
 ['Intestine','intestinalEthanolG','Gastric emptying supplies this pool. First-pass loss reduces the absorbed amount reaching the circulation.'],
 ['Systemic','centralEthanolG','Systemic appearance already accounts for first-pass loss. Concentration rises while appearance exceeds elimination.']],
 caffeine:[['Gut','caffeineGutMg','Oral input enters the gut. The absorption rate controls transfer to the circulation.'],
 ['Systemic','caffeineCentralMg','Parent caffeine appearance and elimination determine its net rate. Metabolite formation is part of parent elimination.'],
 ['Paraxanthine','paraxanthineCentralMg','Formation from parent caffeine and elimination of the metabolite determine the size of this pool.']]
};
function Track({agent,values:v,peak}){
 const et=agent==='ethanol',unit=et?'g':'mg',u=unit+'/h';
 const input=v[agent+'Appearance'],output=v[agent+'Elimination'],net=input-output;
 const [pool,select]=React.useState(et?2:1),nodes=flow[agent].filter(([,key])=>Number.isFinite(v[key]));
 const direction=Math.abs(net)<1e-8?'→ Stable':net>0?'↑ Rising':'↓ Falling';
 return <section className={'v26-flow '+(et?'et':'cf')}>
 <div className="v26-between"><strong>{et?'Ethanol':'Caffeine'}</strong>
 <b>{direction}</b></div>
 <div className="v26-pools" style={nodes.length===2?{gridTemplateColumns:"1fr auto 1fr"}:undefined}>{nodes.map(([title,key],i)=><Fragment key={key}>
 {i>0&&<span aria-hidden="true">→</span>}<button type="button" aria-pressed={i===pool} onClick={()=>select(i)}><span>{title}</span><b>{number(v[key])} {unit}</b></button></Fragment>)}</div>
 <div className="v26-rate"><span>Appearance</span><strong>+{number(input)} {u}</strong>
 <span>Elimination</span><strong>−{number(output)} {u}</strong>
 <b>Net systemic</b><strong>{net>0?'+':''}{number(net)} {u}</strong></div>
 <p>{(nodes[pool]??nodes[1])[2]}</p>
 <button type="button" className="v160-link" onClick={()=>controller.inspect(peak)}>Inspect {agent} peak · {v15TimeLabel(peak)}</button>
 </section>;
}
export function Kinetics({input,result,time,dock=false,current}){
 const ctx=React.useMemo(()=>mechanismContext(bridge.scienceCore,input,result),[input,result]);
 const selected=mechanismAt(ctx,time),s=result.summary;
 const [wide,setWide]=React.useState(false);
 if(!selected||!s.peakBACGdL&&!s.peakCaffeineMgL)return null;
 return <aside className={'v26-kinetics'+(dock?' v26-dock':'')+(wide?' expanded':'')} aria-label="Compartment flow">
 <div className="v26-between"><h2>{current?'Mass flow':'Previous mass flow'}</h2><b>{v15TimeLabel(time)}</b></div>
 <div className="v26-lanes">{s.peakBACGdL>0&&<Track agent="ethanol" values={selected.values} peak={s.timeOfPeakBACH}/>}
 {s.peakCaffeineMgL>0&&<Track agent="caffeine" values={selected.values} peak={s.timeOfPeakCaffeineH}/>}</div>
 <div className="v26-between">{dock&&<button type="button" className="v160-link v26-expand" aria-pressed={wide} onClick={()=>setWide(!wide)}>{wide?'Narrow panel':'Widen panel'}</button>}
 <a href={dock?'#session/explain':'#session/experiment'}>{dock?'All fluxes':'Change a parameter'} →</a></div>
 </aside>;
}
