import {h,React,Fragment,bridge,accepted,download,useScience} from './runtime.mjs';
import {Button,Table,Panel,Disclosure} from './common.jsx';
import {compareModel,defaultCandidate,candidateVersion} from '../science/candidate.mjs';
import {v15Number} from '../session/core.mjs';
const fmt=n=>typeof n==='number'?v15Number(n,2):n;
const diff=(a,b)=>a-b>0?'+'+fmt(a-b):fmt(a-b);
const choices=[['fraction','Rapid fraction',[0,.2,.35,.5,.75,1]],['rapid','Rapid emptying ×',[1,1.5,2,3,4,5]],['slow','Slow emptying ×',[.25,.5,.8,1]],['fedClearance','Fed Vmax ×',[.8,1,1.15,1.39,1.5]]];
function Overlay({series}){
 const max=series.reduce((y,p)=>Math.max(y,p.reference,p.bacGdL),.00001);
 const end=series.at(-1).tH;
 const line=k=>series.map(p=>(62+528*p.tH/end).toFixed(2)+','+(147-122*p[k]/max).toFixed(2)).join(' ');
 return <div className="v3-curve">
 <div className="v26-between"><strong>Blood ethanol · mg/dL</strong><span>━━ Reference　┄┄ Parallel pools</span></div>
 <svg role="img" aria-label="Blood ethanol under both model structures, with a shared concentration scale" viewBox="0 0 612 178">
 {[0,.5,1].map(n=><g key={n}><path d={'M62 '+(147-122*n)+'h560'} stroke="var(--v160-line)"/><text x="56" textAnchor="end" y={152-122*n}>{fmt(n*max*1000)}</text><text x={62+528*n} y="169" textAnchor="middle">{fmt(n*end)} h</text></g>)}
 <polyline fill="none" stroke="var(--v160-bac)" strokeWidth="2.5" points={line('reference')}/>
 <polyline fill="none" stroke="var(--v3-violet)" strokeDasharray="6 4" strokeWidth="2.5" points={line('bacGdL')}/>
 </svg></div>;
}
function ModelResult({data:d,input}){
 const units={ethanol:'mg/dL',caffeine:'mg/L'};
 return <Panel title="Parallel pools against reference" kicker={'Research only · '+candidateVersion}>
 <Overlay series={d.series}/>
 <Table caption="Accepted session · AUC uses minutes and the stated concentration units" headers={['Analyte','Quantity','Reference','Candidate','Δ']} rows={Object.entries(units).flatMap(([key,unit])=>
 [['peak','Peak · '+unit],['minutes','Peak time · min'],['early','AUC 0–60 min'],['auc','AUC full window']].map(([metric,title])=>{
 const a=d.reference[key][metric],b=d.candidate[key][metric];return [key,title,fmt(a),fmt(b),diff(b,a)];
 }))}/>
 <p>Maximum ethanol mass residual · {d.maxResidual.toExponential(2)} g. Plot reduced for display. Summary values use the full integration grid.</p>
 <h3>Published study check</h3>
 <p>Jones et al. (1997) · the same nine men in both conditions. One representative 75.8 kg participant, 15-minute intake, published sampling times and a heavy-meal proxy. Group means and peak-time ranges are descriptive checks. No fitting occurs.</p>
 <Table caption="Jones crossover · group observations and simulated samples" headers={['Condition','Quantity','Published','Reference','Candidate','Candidate error']} rows={d.study.flatMap(row=>[['peak','Cmax · mg/dL'],['minutes','Tmax · min'],['auc','AUC · mg·min/dL']].map(([k,label])=>[row.condition,label,fmt(row.observed[k]),fmt(row.reference[k]),fmt(row.candidate[k]),k==='minutes'?'Range':diff(row.candidate[k],row.observed[k])]))}/>
 <p><a href="https://doi.org/10.1046/j.1365-2125.1997.t01-1-00620.x" target="_blank" rel="noreferrer">Study methods and Table 1 ↗</a></p>
 <h3>Independent low-dose check · 12 participants</h3>
 <p>Magnúsdóttir and Jóhannesson (2000) · fasted, approximately 8.7 g over 15 minutes. Each simulation uses the published body mass and sex with the reference distribution assumptions. Bias is simulated minus observed. MAE is the mean absolute error across people.</p>
 <Table caption="Mean observed and participant-level errors" headers={['Quantity','Observed','Reference bias','Candidate bias','Reference MAE','Candidate MAE']} rows={d.lowDose.summary.map(r=>[{peak:'Cmax · mg/dL',minutes:'Tmax · min',auc:'AUC · mg·min/dL'}[r.key],fmt(r.observed),fmt(r.reference.bias),fmt(r.candidate.bias),fmt(r.reference.mae),fmt(r.candidate.mae)])}/>
 <Disclosure id="low-dose-detail" title="Participant comparisons and sampling"><p>Venous whole blood · sampled at {d.lowDose.times.join(', ')} minutes. Simulated areas use trapezoids through 135 minutes. The publication gives summary areas without a complete integration specification. Age, measured body water and beverage-specific absorption remain unresolved. These rows are excluded from fitting.</p>
 <Table caption="Peak concentrations (mg/dL) and peak timing (min)" headers={['ID','Mass · kg','Reported sex','Observed peak','Reference','Candidate','Observed time','Ref. time','Cand. time']} rows={d.lowDose.rows.map(r=>[r.id,r.massKg,r.sex,fmt(r.observed.peak),fmt(r.reference.peak),fmt(r.candidate.peak),r.observed.minutes,r.reference.minutes,r.candidate.minutes])}/>
 <a href={d.lowDose.source} target="_blank" rel="noreferrer">Study methods and participant summaries ↗</a></Disclosure>
 <Button onClick={()=>download('pkpd-model-comparison-v3.0.0.json',JSON.stringify({input,build:bridge.versions.buildFingerprint,referenceVersion:bridge.versions.modelEngineVersion,scope:'Exploratory comparison. Plot samples are decimated.',...d},null,2))}>Export model comparison</Button>
 </Panel>;
}
export function ModelLab(){
 const {input,snapshot,current}=accepted(),science=useScience(),[params,set]=React.useState(defaultCandidate);
 const [run,update]=React.useState(null),job=React.useRef(null);
 const tag=snapshot?.snapshotId;
 const stop=()=>{job.current?.terminate();job.current=null;};
 React.useEffect(()=>{update(null);return stop;},[tag,current,params]);
 const start=()=>{
  stop();update({busy:true});
  const done=data=>{stop();update({tag,params,data});};
  const fail=err=>{stop();update({error:err.message});};
  const local=()=>{try{done(compareModel(bridge.scienceCore,input,params));}catch(e){fail(e);}};
  try{
   const source=['pk-kernel-source','pk-science-worker-source'].map(id=>document.getElementById(id).textContent).join('\n');
   const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
   try{job.current=new Worker(url);}finally{URL.revokeObjectURL(url);}
   const w=job.current;
   w.onmessage=({data})=>{if(job.current===w){if(data.type==='result')done(data.result);else if(data.type==='error')fail(Error(data.message));}};
   w.onerror=e=>{if(job.current===w){e.preventDefault();stop();local();}};
   w.postMessage({id:1,request:{kind:'candidate',input,params}});
  }catch{stop();local();}
 };
 return <div className="v15-stack"><Panel title="Test a second absorption model" kicker="Reference 0.4.4 · experimental parallel gastric pools">
 <p>Split the same oral ethanol input between two gastric pools. Both feed one intestine. The reference keeps its original kinetics. All changes here stay inside this comparison.</p>
 <div className="v26-fields">{choices.map(([key,title,opts])=><label key={key}>{title}<select value={params[key]} onChange={e=>set({...params,[key]:+e.target.value})}>{opts.map(v=><option key={v} value={v}>{key==='fraction'?Math.round(100*v)+'%':v}</option>)}</select></label>)}</div>
 <div className="v26-between"><Button primary disabled={!current||run?.busy} onClick={start}>{run?.busy?'Computing…':'Run model comparison'}</Button>
 {run?.busy&&<Button onClick={()=>{stop();update(null);}}>Cancel run</Button>}
 <Button onClick={()=>set({fraction:0,rapid:1,slow:1,fedClearance:1})}>Match reference rates</Button>
 <Button onClick={()=>set(defaultCandidate)}>Restore example</Button></div>
 {!current&&<p role="status">Wait for a current calculation.</p>}{run?.error&&<p role="alert">{run.error}</p>}
 <Disclosure id="pool-method" title="Equations and limitations"><p>RK4 integrates total and rapid gastric mass in steps up to 0.25 min, split at meal and intake boundaries. Initial gastric content and incoming doses share the rapid fraction. The two emptying constants multiply the active meal rate. Both pools share gastric absorption. The fed multiplier scales saturable Vmax during non-fasted periods only. It is an exploratory parameter. The reference distribution, first pass, caffeine and paraxanthine equations are retained. The candidate requires saturable elimination.</p>
 <p>The example settings are hypothetical. Review timing, peak and area together before interpreting differences. The main state, response views, calibration and exports retain the reference model.</p></Disclosure></Panel>
 {current&&run?.tag===tag&&run?.params===params&&run.data&&<ModelResult data={run.data} input={input}/>}
 <Panel title="Scientific record history" kicker="Latest result per analysis type">
 {science.records.length?<Table caption="Session records" headers={['Analysis','Computed','Status','Record']} rows={science.records.map(r=>[r.kind,String(r.computedAt??'Unknown'),r.imported?'Imported':science.isCurrent(r)?'Current':'Previous',<Button onClick={()=>download('pkpd-'+r.kind+'-record.json',JSON.stringify(r,null,2))}>Export {r.kind}</Button>])}/>:<p>Run a benchmark, evaluation, calibration, convergence check or uncertainty analysis to retain its latest result with the session.</p>}
 </Panel></div>;
}
