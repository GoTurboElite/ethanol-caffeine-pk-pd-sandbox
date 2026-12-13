import {v15Clone,v15Interpolate} from '../session/core.mjs';
import {simulate} from './analysis.mjs';
export function coverageInventory(benchmarks,datasets){
 const groups=new Map();
 for(const b of benchmarks){
  const group=groups.get(b.source)??{source:b.source,title:b.study,conditions:[],analyte:b.analyte,matrix:b.matrix};
  group.conditions.push(b);groups.set(b.source,group);
 }
 const peaks=[...groups.values()].map(g=>({
  source:g.source,title:g.title,structure:g.conditions.map(c=>c.cohort+' (n='+c.n+')').join(', ')+'. '+(g.conditions[0].participantDesign??'Separate reported cohorts.'),
  matrix:g.analyte+' / '+g.matrix,coverage:g.conditions.map(b=>b.ethanolGPerKg!=null?b.ethanolGPerKg+' g/kg oral ethanol, '+b.food:b.caffeineMg+' mg nominal oral caffeine').filter((s,i,a)=>a.indexOf(s)===i).join(' / ')+'; group Cmax',
  error:'Published cohort SD',records:g.conditions.map(c=>c.id)
 }));
 return [...peaks,...datasets.map(({context:c,observations:o})=>({source:c.source,title:c.title,structure:c.participants+' participants; '+o.length+' repeated group means. '+c.population,matrix:[...new Set(o.map(r=>r.analyte+' / '+r.matrix))].join(', '),coverage:c.administration,error:c.statistics,records:o.map(r=>r.id)}))];
}
export const BENCHMARKS=[
 {id:'laizure2017-male',study:'Laizure et al. 2017',cohort:'Male energy-drink cohort',n:9,analyte:'caffeine',matrix:'plasma',unit:'mg/L',observed:1.758,sd:.341,massKg:87.2,age:28.7,sex:'male default',caffeineMg:100,durationMin:5,food:'light meal',source:'https://pmc.ncbi.nlm.nih.gov/articles/PMC5698589/',location:'Table 2 (actual male Cmax); Methods and Results (dose, consumption time, breakfast, mean body mass).',provenance:'Published group mean and SD, transcribed; nominal 100 mg dose. Assayed drink mean was 96.6 mg. Group-mean physiology is an approximation; baseline caffeine is set to zero.',metric:'peakCaffeineMgL'},
 {id:'laizure2017-female',study:'Laizure et al. 2017',cohort:'Female energy-drink cohort',n:8,analyte:'caffeine',matrix:'plasma',unit:'mg/L',observed:2.142,sd:.208,massKg:62.9,age:26.3,sex:'female default',caffeineMg:100,durationMin:5,food:'light meal',source:'https://pmc.ncbi.nlm.nih.gov/articles/PMC5698589/',location:'Table 2 (actual female Cmax); Methods and Results (dose, consumption time, breakfast, mean body mass).',provenance:'Published group mean and SD, transcribed; 100 mg nominal dose; participants using oral contraceptives were excluded. Zero baseline and reference half-life are application assumptions.',metric:'peakCaffeineMgL'},
 {id:'jones1997-fasted',study:'Jones et al. 1997',participantDesign:'Crossover conditions in the same nine men.',cohort:'Fasted oral ethanol',n:9,analyte:'ethanol',matrix:'whole-blood',unit:'g/dL',observed:.0308,sd:.0043,massKg:75,sex:'male default',ethanolGPerKg:.30,durationMin:10,food:'fasted',source:'https://pmc.ncbi.nlm.nih.gov/articles/PMC2042884/',location:'Abstract: oral 0.30 g/kg; reported fasted peak 30.8 +/- 4.3 mg/dL, converted to g/dL.',provenance:'Published group mean and SD. A 75 kg reference, zero baseline and 10 minute intake are standardized application assumptions; individual anthropometry and drinking duration were not extracted. This is a descriptive transportability check.',metric:'peakBACGdL'},
 {id:'jones1997-fat-meal',study:'Jones et al. 1997',participantDesign:'Crossover conditions in the same nine men.',cohort:'High-fat breakfast oral ethanol',n:9,analyte:'ethanol',matrix:'whole-blood',unit:'g/dL',observed:.0166,sd:.0040,massKg:75,sex:'male default',ethanolGPerKg:.30,durationMin:10,food:'heavy meal',source:'https://pmc.ncbi.nlm.nih.gov/articles/PMC2042884/',location:'Abstract: oral 0.30 g/kg; reported high-fat meal peak 16.6 +/- 4.0 mg/dL, converted to g/dL.',provenance:'Published group mean and SD. A 75 kg reference and 10 minute intake are standardized assumptions. Application heavy-meal rates approximate the published breakfast; meal macronutrients are not explicitly modeled.',metric:'peakBACGdL'}
];
export const EVIDENCE_NOTES=[
 {id:'uncertainty-vmax',title:'Population parameter CI and interindividual variation',text:'The reference Vmax source reports 6.31 g/h and a 95% CI of 6.04-6.59 g/h for its estimated population parameter. That interval does not specify a distribution of individual elimination rates. User sampling bounds have their own declared meaning.',source:'https://pubmed.ncbi.nlm.nih.gov/36688276/'},
 {id:'food-hypothesis',title:'Fed-state elimination hypothesis',text:'The 2023 two-compartment source estimates a feeding multiplier near 1.39. The optional benchmark comparator scales elimination by 1.39 for the fixed fed scenario. The retained model has a different structure. This comparator is exploratory and does not change the main scenario or defaults.',source:'https://pubmed.ncbi.nlm.nih.gov/36688276/'},
 {id:'response-boundaries',title:'Endpoint-specific PD evidence',text:'Concentration calibration leaves the heuristic response transforms and behavioural coefficients unchanged. Controlled coadministration studies report endpoint- and protocol-dependent subjective and performance results.',source:'https://pubmed.ncbi.nlm.nih.gov/16573577/'},
 {id:'caffeine-source',title:'Small reference population',text:'The retained caffeine and paraxanthine priors cite a six-man study. Its parameter estimates and the application-selected defaults require explicit population and model-structure qualifications.',source:'https://pmc.ncbi.nlm.nih.gov/articles/PMC1401099/'}
];
export function benchmarkScenario(core,b){const subject=v15Clone(core.St);subject.bodyMassKg=b.massKg;subject.sexOrPhysiologyMode=b.sex;subject.foodState=b.food;subject.simulationDurationH=12;subject.timeStepMin=5;subject.solverInternalStepMin=.5;subject.mealEvents=[];if(b.age)subject.ageYears=b.age;return{subject,constants:core.bt(b.massKg),doseEvents:[{id:b.id,label:b.cohort,startTimeH:0,durationMin:b.durationMin,ethanolGrams:(b.ethanolGPerKg??0)*b.massKg,caffeineMg:b.caffeineMg??0,servings:1}]};}
// Jones, Jönsson & Kechagias (1997), Methods and Table 1.
// Keep the original standardised screen for longitudinal comparisons.
function sampledJones(core,b){
 const timesMin=[0,10,20,30,45,60,90,120,150,180,210];
 const massKg=75.8,durationMin=15,fasted=b.food==='fasted';
 const input=benchmarkScenario(core,{...b,massKg,durationMin,age:24.6});
 const points=simulate(core,input).analysisPoints;
 const concentrationsMgDL=timesMin.map(t=>1000*v15Interpolate(points,t/60).bacGdL);
 const cmax=Math.max(...concentrationsMgDL),tmax=timesMin[concentrationsMgDL.indexOf(cmax)];
 const auc=concentrationsMgDL.slice(1).reduce((s,c,i)=>s+(c+concentrationsMgDL[i])*(timesMin[i+1]-timesMin[i])/2,0);
 return {timesMin,massKg,durationMin,concentrationsMgDL,cmax,tmax,auc,observedCmax:1000*b.observed,
  observedTmaxRange:fasted?[30,60]:[30,90],observedAuc:fasted?3210:1767,
  source:'https://doi.org/10.1046/j.1365-2125.1997.t01-1-00620.x'};
}
export async function runBenchmarks(core,options={}){const rows=[];for(let i=0;i<BENCHMARKS.length;i++){if(options.cancelled?.())throw Error('Benchmark run cancelled.');const b=BENCHMARKS[i],input=benchmarkScenario(core,b),r=simulate(core,input),predicted=r.summary[b.metric];let candidate=null;if(b.analyte==='ethanol'&&b.food!=='fasted'){const changed=v15Clone(input);changed.subject.ethanolClearanceModifier*=1.39;candidate=simulate(core,changed).summary[b.metric];}rows.push({...b,studyWindow:b.id.startsWith('jones1997-')?sampledJones(core,b):null,predicted,error:predicted-b.observed,standardizedError:(predicted-b.observed)/b.sd,withinTwoReportedSD:Math.abs(predicted-b.observed)<=2*b.sd,feedingHypothesis:candidate,feedingHypothesisError:candidate==null?null:candidate-b.observed});options.progress?.(i+1,BENCHMARKS.length);await(options.yield?.()??Promise.resolve());}return{kind:'benchmarks',rows,studies:2,criteria:'Descriptive Cmax comparison against reported mean +/- 2 SD. This is a predeclared discrepancy screen for these summaries; individual predictive validity and full trajectory error are unevaluated. Cohort group means, standardized inputs and fixed retained priors are used; benchmarks are excluded from fitting.',computedAt:new Date().toISOString(),profile:'reference-1.60',evidenceVersion:'2026-12-13.1'};}
