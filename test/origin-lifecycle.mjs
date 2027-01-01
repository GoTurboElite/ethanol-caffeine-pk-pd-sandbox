import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {core,root} from './helpers.mjs';
import {V15Controller} from '../src/session/controller.mjs';
import {ExperimentController} from '../src/session/experiment.mjs';
import {v15Clone,v15Reanchor,v15ShiftFrame} from '../src/session/core.mjs';
import {applySeries,planSeries} from '../src/science/schedule.mjs';
import {publishedDataset,validateDatasetPackage,applyDataset} from '../src/science/datasets.mjs';
import {emptyScience,parseObservations} from '../src/science/schema.mjs';
import {canMoveClock,clockContext,prepareClock} from '../src/ui/session-clock.mjs';

const k=core(),anchor='2026-03-03T08:00:00.000Z',earlier='2026-03-03T07:00:00.000Z';
const dose=(id,startTimeH)=>({id,label:id,startTimeH,durationMin:15,ethanolGrams:0,caffeineMg:90,servings:1});
const mainScenario={subject:v15Clone(k.St),constants:k.bt(90),doseEvents:[dose('tanaka-caffeine',0),dose('b',.5)]};
const document={title:'Saved',notes:'',mainScenario,comparisonScenarios:{A:v15Clone(mainScenario),B:v15Clone(mainScenario)},
 comparisonEnabled:false,behaviourProfile:k.hn(),comparisonBehaviourProfiles:{A:k.hn(),B:k.hn()}};
const presentation={scenarioAnchorInstant:anchor,scenarioTimeZone:'UTC',selectedTimeH:1,recordedDoseIds:['tanaka-caffeine','b']};
const observations=parseObservations('time_iso,analyte,value,unit,matrix\n2026-03-03T09:00:00Z,caffeine,1,mg/L,plasma',anchor);
const original={document,presentation,science:{...emptyScience(),observations},markers:[]};
const shifted=v15Reanchor(original,earlier,'UTC','absolute');
assert.equal(shifted.document.mainScenario.doseEvents[0].startTimeH,1);
assert.equal(shifted.science.observations[0].timeH,2);
assert.equal(v15Reanchor(original,earlier,'UTC','elapsed').science.observations[0].timeH,1);
assert.throws(()=>v15Reanchor(original,'2026-03-03T10:00:00Z','UTC','absolute'),/observation/);
assert.equal(original.science.observations[0].timeH,1);
const data=validateDatasetPackage(publishedDataset(k),k.cheapValidation);
const linked=applyDataset(v15Clone(original),data);
assert.equal(clockContext(linked,1).source,'Simulation');
assert.throws(()=>v15Reanchor(linked,earlier,'UTC','absolute'),/dataset.*sampling times/);
assert.deepEqual(v15Reanchor(linked,earlier,'UTC','elapsed').science,linked.science);
assert.deepEqual(v15Reanchor(linked,anchor,'Europe/London','absolute').science,linked.science);
console.log('PASS Absolute reanchoring retains calendar observations and protects linked dataset timing');

const mixed=v15Clone(original);
mixed.presentation.recordedDoseIds=['tanaka-caffeine'];
mixed.presentation.exampleDoseIds=['b'];
const keys=['dose:b','dose:tanaka-caffeine'];
let copies=0;
const id=()=>String(++copies);
const duplicate=v15ShiftFrame(mixed,keys,1,true,id);
const series=applySeries(v15Clone(mixed),planSeries(mixed.document.mainScenario,keys,'repeat',2,1,id));
for(const [f,n] of [[duplicate,1],[series,2]]){
 assert.deepEqual(f.presentation.recordedDoseIds,['tanaka-caffeine']);
 const d=f.document.mainScenario;
 d.doseEvents=d.doseEvents.filter(row=>row.id!=='b');
 assert.equal(f.presentation.exampleDoseIds.length,n+1);
 assert.equal(clockContext(f,1).example,true);
 assert.throws(()=>prepareClock(f,{},Date.parse(anchor)),/confirm/);
}
assert.deepEqual(mixed.presentation.exampleDoseIds,['b']);
assert.deepEqual(applyDataset(v15Clone(mixed),data).presentation.exampleDoseIds,[]);
console.log('PASS Direct and repeated duplicates retain example origin and never manufacture a recorded intake');

// Use the production bridge and controller with an in-memory field store.
const aliases={profile:'behaviourProfile',comparisonProfiles:'comparisonBehaviourProfiles',
 comparisons:'comparisonScenarios',separateProfiles:'useSeparateBehaviourProfiles',preset:'activePresetMetadata',
 supersededPreset:'supersededPresetId',comparisonTemplate:'comparisonTemplateId',sweepConfig:'sweepConfiguration',autosave:'autosaveEnabled'};
const state={...v15Clone(original),draft:{validation:{status:'valid'}},snapshots:{relationToDraft:'current'}};
const store={state,depth:0,documentExport:()=>({}),transaction(label,fn){this.depth++;try{fn();}finally{this.depth--;}},
 field(key,value){
  if(key==='settings')Object.assign(state.presentation,value);
  else if(['subject','constants','doses'].includes(key))state.document.mainScenario[key==='doses'?'doseEvents':key]=value;
  else state.document[aliases[key]??key]=value;
 }};
const runtime={validateDraft:k.cheapValidation,validateScenarioFile:value=>({ok:true,value}),
 getSnapshot:()=>({snapshotId:'s1',canonicalScenario:state.document.mainScenario})};
const deps={PKPDV15:{createV15UI:bridge=>({controller:new V15Controller(bridge,{})})},M:{},qt:{...k.qt,buildFingerprint:'test'},
 PKCore:k,XJ:[],QJ:[],canonicalStore:store,simulationRuntime:runtime,window:{},St:k.St,It:v15Clone,bt:k.bt,hn:k.hn,Bm:k.Bm,TN:v=>v};
const bridgeSource=fs.readFileSync(path.join(root,'src/bridge.js'),'utf8');
const session=new Function(...Object.keys(deps),bridgeSource+'\nreturn V15Integration.controller;')(...Object.values(deps));
await session.ready;
session.restore(v15Clone(original),'Initial measurements');
const experiments=new ExperimentController(session,session.bridge);
experiments.create();
const draft=v15Clone(experiments.record.draft);
draft.doseEvents[0].caffeineMg=120;
experiments.edit(draft);
experiments.result={key:experiments.key()};
experiments.apply();
assert.deepEqual(session.capture().presentation.recordedDoseIds,['b']);
session.undo();
assert.deepEqual(session.capture().presentation.recordedDoseIds,presentation.recordedDoseIds);
assert.equal(session.capture().document.mainScenario.doseEvents[0].caffeineMg,90);
session.restore(applyDataset(session.capture(),data),'Load dataset',true,false,true);
assert.equal(clockContext(session.capture(),1).recorded,false);
session.undo();
assert.equal(clockContext(session.capture(),1).recorded,true);
const before=session.capture();
session.bridge.loadDemo('coffee');
assert.equal(canMoveClock(session.capture()),true);
assert.equal(clockContext(session.capture(),1).example,true);
session.undo();
assert.deepEqual(session.capture(),before);
session.importObject({title:'Legacy',notes:'',...mainScenario,settings:presentation,comparisonScenarios:document.comparisonScenarios,
 behaviourProfile:k.hn(),comparisonBehaviourProfiles:document.comparisonBehaviourProfiles});
assert.equal(session.experiment,null);
assert.deepEqual(session.scienceDocument,emptyScience());
assert.equal(canMoveClock(session.capture()),true);
assert.equal(clockContext(session.capture(),1).source,'Simulation');
session.undo();
assert.deepEqual(session.capture(),before);
console.log('PASS Experiment apply, dataset replacement, demo and legacy import have distinct origins and reversible changes');
