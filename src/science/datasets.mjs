import {v15Clone,v15Stable} from '../session/core.mjs';
import {validateScience,emptyScience,MODEL_PROFILE,validateObservation} from './schema.mjs';
export const DATASET_SCHEMA='pkpd-evaluation-dataset';
// Stage a validated reconstruction as a single undoable replacement. A
// matching event ID in another project conveys no information about origin.
export function applyDataset(frame,{context,observations}){
 frame.document.mainScenario=v15Clone(context.scenario);
 frame.document.activePresetMetadata=null;
 frame.presentation.exampleDoseIds=[];
 frame.presentation.recordedDoseIds=[];
 frame.presentation.selectedTimeH=Math.min(frame.presentation.selectedTimeH,context.scenario.subject.simulationDurationH);
 frame.science.observations=observations;
 frame.science.datasetContext=context;
 frame.science.legacyConversionNotes='';
 frame.science.observationSource=(context.citation+' '+context.source+' '+context.statistics).slice(0,2000);
 return frame;
}
// Curated numeric facts, not simulated observations. The original publication's
// stated 8 h concentration (2480 ng/mL) differs slightly from digitisation (2470.59).
export const TANAKA_2014={id:'tanaka2014-caffeine',title:'Tanaka et al. 2014 — caffeine in a CYP-probe cocktail',citation:'Tanaka S et al. Biological and Pharmaceutical Bulletin 37 (2014), 18–25. DOI 10.1248/bpb.b13-00401; Figure 3 and Application of the Assay.',source:'https://www.jstage.jst.go.jp/article/bpb/37/1/37_b13-00401/_html/-char/en',dataSource:'https://testing.sysmo-db.org/data_files/542',participants:4,population:'Four healthy male volunteers aged 34–41 years. Body masses were not extracted. Repeated group means at nine times are not nine independent participants.',administration:'Oral caffeine 100 mg, losartan 50 mg, omeprazole 20 mg, dextromethorphan 30 mg and midazolam 1 mg. Requested caffeine abstinence for 72 h. Plasma LC-MS/MS; samples at 0, 0.5, 1, 1.5, 2, 3, 4, 6 and 8 h.',statistics:'Group arithmetic means; digitised SEM used only as a declared descriptive error scale, not individual measurement SD.',assumptions:'PK-DB curator CSV (Tanaka2014), digitised from Figure 3; ng/mL retained. Values and SEM transcribed at the curator precision from its indexed preview. The raw curator endpoint could not be retrieved for this release; the figure was not independently redigitised. The publication states 2480 ng/mL at 8 h; curator digitisation is 2470.59 ng/mL (~0.38% lower). No interpolation or baseline subtraction of observations. Reconstruction assumes 70 kg, 37.5 years, direct 5 h half-life, reference distribution volume and light-meal defaults, instantaneous oral input and initial central caffeine matching the observed predose mean. The predose row is marked calibration for initialisation; the eight postdose rows are reserved for evaluation. Weight, food and ingestion duration were not reported here. Other cocktail drugs and their interactions are not modelled. This is a qualified reconstruction and descriptive transportability check, not validation of individual predictions or a reason to revise the reference equations.',rows:[[0,1270.59,588.24],[.5,3247.06,1905.88],[1,3929.41,1505.88],[1.5,4047.06,1105.88],[2,3788.24,1105.88],[3,3858.82,1529.41],[4,3529.41,1152.94],[6,3152.94,1011.76],[8,2470.59,1082.35]]};
export function publishedDataset(core){
 const b=TANAKA_2014,subject=v15Clone(core.St),constants=core.bt(70);subject.bodyMassKg=70;subject.ageYears=37.5;subject.sexOrPhysiologyMode='male default';subject.simulationDurationH=8;subject.foodState='light meal';subject.caffeineHalfLifeH=5;subject.caffeineParameterMode='direct effective half-life';subject.mealEvents=[];subject.initialConditions.caffeineCentralMg=b.rows[0][1]*.001*constants.caffeineVdLPerKg*70;
 const scenario={subject,constants,doseEvents:[{id:'tanaka-caffeine',label:'100 mg oral caffeine; other probes unmodelled',startTimeH:0,durationMin:0,caffeineMg:100,ethanolGrams:0,servings:1}]},observations=b.rows.map(([timeH,value,sd],i)=>validateObservation({id:'tanaka2014-'+i,label:'Tanaka group mean '+timeH+' h',timeH,value,sd,analyte:'caffeine',unit:'ng/mL',matrix:'plasma',role:i===0?'calibration':'evaluation',qualifier:'='}));
 const {rows,...metadata}=b;return{schema:DATASET_SCHEMA,schemaVersion:'1.0.0',modelProfile:MODEL_PROFILE.id,observations,context:{...metadata,schemaVersion:'1.0.0',scenario,dataKey:v15Stable(observations)}};
}
export function validateDatasetPackage(value,validate){
 if(value?.schema!==DATASET_SCHEMA||value.schemaVersion!=='1.0.0'||value.modelProfile!==MODEL_PROFILE.id)throw Error('Unsupported evaluation dataset package.');
 const doc=emptyScience();doc.observations=(value.observations??[]).map((o,i)=>validateObservation(o,i));doc.datasetContext=v15Clone(value.context??null);if(doc.datasetContext&&doc.datasetContext.dataKey==null)doc.datasetContext.dataKey=v15Stable(doc.observations);const safe=validateScience(doc);if(!safe.datasetContext||safe.datasetContext.dataKey!==v15Stable(safe.observations)||validate(safe.datasetContext.scenario).status!=='valid')throw Error('Dataset observations, identity or reconstructed scenario do not match.');
 return{...v15Clone(value),observations:safe.observations,context:safe.datasetContext};
}
