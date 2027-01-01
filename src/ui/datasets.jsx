import {h,React,Fragment,controller,bridge,science,action,download,navigate,useScience} from './runtime.mjs';
import {Panel,Button,Disclosure,Table} from './common.jsx';
import {Dialog} from './dialog.jsx';
import {publishedDataset,validateDatasetPackage,applyDataset} from '../science/datasets.mjs';
import {BENCHMARKS,coverageInventory} from '../science/evidence.mjs';
import {v15SafeParse,v15Stable} from '../session/core.mjs';
import {tickText} from '../science/metrics.mjs';

export function ValidationCoverage({candidate=publishedDataset(bridge.scienceCore)}){
 const {context,observations}=candidate,rows=science.document.observations;
 const coverage=coverageInventory(BENCHMARKS,[candidate]);
 const roles=role=>rows.filter(row=>row.role===role).length;
 return <Panel title="Validation coverage">
  <p>The built-in evidence comprises {BENCHMARKS.length} published peak summaries and {observations.length} repeated concentration observations. The working dataset contains {roles('calibration')} calibration and {roles('evaluation')} held-out rows.</p>
  <Table caption="Published evidence coverage" headers={['Source','Participant and observation structure','Analyte / matrix','Administration and coverage','Error representation']} rows={coverage.map(c=>[<a href={c.source} target="_blank" rel="noreferrer">{c.title}</a>,c.structure,c.matrix,c.coverage,c.error])}/>
  <Disclosure id="benchmark-assumptions" title="Cohort reconstruction and evidence limits">
   <Table caption="Published benchmark definitions" headers={['Study / condition','n','Reported Cmax ± SD','Matrix','Source and reconstruction']} rows={BENCHMARKS.map(b=>[b.study+' / '+b.cohort,b.n,tickText(b.observed)+' ± '+tickText(b.sd)+' '+b.unit,b.matrix,<><p>{b.location} {b.provenance}</p><a href={b.source} target="_blank" rel="noreferrer">Primary publication</a></>])}/>
   <p>{context.assumptions}</p>
  </Disclosure>
 </Panel>;
}
export function DatasetContext({context,observations,kind='current'}){
 if(!context)return null;const matches=context.dataKey===v15Stable(observations);return <Disclosure id={'dataset-study-context-'+kind} title="Study population, administration and reconstruction"><p role="status">{matches?'Source context matches these observation values':'Source context is historical: observation values have changed since import'}.</p><h3>{context.title}</h3><p>Source study: {context.participants} participants. Dataset: {observations.length} rows{matches?" from the recorded source":" after editing"}. {context.population}</p><p>{context.administration}</p><p>{context.statistics}</p><p>{context.assumptions}</p><p><a href={context.source} target="_blank" rel="noreferrer">Primary publication</a> · <a href={context.dataSource} target="_blank" rel="noreferrer">Curated data source</a></p></Disclosure>;
}
export function DatasetLibrary(){
 useScience();const file=React.useRef(null),[pending,setPending]=React.useState(null),[error,setError]=React.useState(''),candidate=publishedDataset(bridge.scienceCore);
 const review=value=>{try{setPending(validateDatasetPackage(value,s=>bridge.validate(s)));setError('');}catch(e){setError(e.message);}};
 const load=()=>action(()=>{
  const value=validateDatasetPackage(pending,s=>bridge.validate(s));
  const frame=applyDataset(controller.capture(),value);
  controller.restore(frame,'Loaded independent evaluation dataset',true,false,true);
  setPending(null);navigate('session','observations');
 },'Dataset and reconstructed scenario loaded; Undo restores both.');
 return <Panel title="External concentration–time datasets"><p>Review the source, population and reconstruction before loading. Loading replaces the main scenario and observation dataset in one Undo operation. Group means are empirical summaries; they are neither synthetic data nor independent participant trajectories.</p><Table caption="Curated trajectory datasets" headers={['Dataset','Participants / samples','Evidence scope','Action']} rows={[[candidate.context.title,candidate.context.participants+' participants / '+candidate.observations.length+' repeated group means','Qualified reconstruction; cocktail coadministrations unmodelled',<Button onClick={()=>review(candidate)}>Review Tanaka 2014 dataset</Button>]]}/><div className="v15-actions"><Button onClick={()=>file.current.click()}>Import evaluation dataset package</Button><Button onClick={()=>download('pkpd-evaluation-dataset-example.json',JSON.stringify(candidate,null,2))}>Download dataset package example</Button><input type="file" hidden accept=".json,application/json" ref={file} onChange={async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;try{if(f.size>1000000)throw Error('Evaluation packages are limited to 1 MB.');review(v15SafeParse(await f.text()));}catch(e){setError(e.message);}}}/></div><p>Imported scientific claims are not independently verified. Packages retain a validated reconstructed scenario, observations, source URLs, participant count, population, administration, uncertainty meaning and preprocessing assumptions. Full metadata travel in scientific document 1.3.0. Import validates the complete package before any state changes.</p>{error&&<p role="alert" className="v160-error">{error}</p>}{pending&&<Dialog title="Review independent evaluation dataset" wide onClose={()=>setPending(null)}><DatasetContext kind="review" context={pending.context} observations={pending.observations}/><p><b>{pending.observations.length} observations will replace {science.document.observations.length} rows. The main scenario will also be replaced by the stated reconstruction.</b></p><p>{pending.context.assumptions}</p><Table caption="External observations before loading" headers={['Elapsed h','Analyte','Original value','Error scale','Role']} rows={pending.observations.map(o=>[o.timeH,o.analyte,o.qualifier+' '+o.value+' '+o.unit,(o.sd??'Default')+' '+o.unit,o.role])}/><div className="v15-actions"><Button onClick={()=>setPending(null)}>Cancel dataset load</Button><Button primary onClick={load}>Load dataset and reconstructed scenario</Button></div></Dialog>}</Panel>;
}
