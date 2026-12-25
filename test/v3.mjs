import assert from 'node:assert/strict';
import {core} from './helpers.mjs';
import {benchmarkScenario} from '../src/science/evidence.mjs';
import {simulate} from '../src/science/analysis.mjs';
import {responseContext,responseSeries} from '../src/science/experience.mjs';
import {historyContext,factorial,sensitivity} from '../src/science/dynamics.mjs';
import {compareModel,defaultCandidate} from '../src/science/candidate.mjs';
const k=core(),a=benchmarkScenario(k,{id:'audit',cohort:'Example',massKg:90,sex:'male default',food:'light meal',durationMin:20,caffeineMg:80});
a.doseEvents[0].ethanolGrams=15.78;
const p=k.hn();
p.applied=true;
p.traits.bigFiveFacets.extraversion={excitementSeeking:80};
p.context.stoppingPlan='explicit';
const r=simulate(k,a),c=responseContext(k,a,r,p);

import {candidate,measures} from '../src/science/candidate.mjs';
import {validateExperience,profileAt} from '../src/science/experience.mjs';
import {pairedTrajectory} from '../src/science/dynamics.mjs';
const near=(x,y,tol=1e-8)=>assert.ok(Math.abs(x-y)<tol,x+' != '+y);
const rows=factorial(c,1);
assert.equal(rows.length,18);
for(const row of rows)near(row.total,row.structural+row.bounds+row.projection);
const pressure=rows.find(x=>x.id==='continuationPressure');
near(pressure.structural,0);near(pressure.bounds,-1.8926886200947246);
assert.equal(pressure.values[2],0);
const before=JSON.stringify(p),grid=sensitivity(c,1,25);
assert.equal(grid.count,3);
for(const z of grid.rows)assert.ok(z.min<=z.base+1e-8&&z.max>=z.base-1e-8);
assert.equal(before,JSON.stringify(p));
const events=[{key:'acuteStress',timeH:.25,value:'high',source:'observer',durationH:.5}];
const record={events,ratings:[],sources:{'extraversion.excitementSeeking':{score:80,source:'self-report'}}};
assert.deepEqual(validateExperience(record),record);
assert.throws(()=>validateExperience({...record,events:[{...events[0],durationH:-1}]}));
assert.throws(()=>validateExperience({...record,sources:{'bad':{score:NaN}}}));
assert.equal(profileAt(p,events,.5).context.acuteStress,'high');
assert.equal(profileAt(p,events,.75).context.acuteStress,p.context.acuteStress);
const dyn=historyContext(c),identity=historyContext(c,{delayMin:0,attenuation:0});
for(const t of [0,.5,1,2.25,8,12]){
 assert.deepEqual(identity.at(t).values,c.at(t).values);
 const s=dyn.stateAt(t);
 assert.ok(s.adaptation>=0&&s.adaptation<=1);
 assert.ok(Object.values(dyn.at(t).values).every(v=>v>=0&&v<=100));
}
assert.ok(dyn.stateAt(.5).ethanol<c.at(.5).point.bacGdL);
assert.ok(pairedTrajectory(dyn,12,'perceivedControl','taskPersistenceDrive').length>=721);
const peaks=[6,24,72].map(H=>{
 const scenario=structuredClone(a);scenario.subject.simulationDurationH=H;
 const ctx=responseContext(k,scenario,simulate(k,scenario),k.hn());
 return responseSeries(ctx,H,[], 'profile',['taskPersistenceDrive']).reduce((a,b)=>a.values.taskPersistenceDrive>b.values.taskPersistenceDrive?a:b);
});
for(const peak of peaks){near(peak.time,peaks[0].time,1e-5);near(peak.values.taskPersistenceDrive,16.25715,.0001);}
const equal={fraction:0,rapid:1,slow:1,fedClearance:1};
const base=compareModel(k,a,equal);
near(base.reference.ethanol.peak,base.candidate.ethanol.peak,1e-6);
near(base.reference.caffeine.peak,base.candidate.caffeine.peak,1e-6);
const test=compareModel(k,a,defaultCandidate);
assert.ok(test.maxResidual<1e-8);assert.equal(test.study.length,2);
assert.equal(test.lowDose.rows.length,12);assert.equal(test.lowDose.times.at(-1),135);
near(test.lowDose.summary[0].observed,16.1,.05);
for(const row of test.lowDose.summary)assert.ok(row.candidate.mae+1e-8>=Math.abs(row.candidate.bias));
near(test.study[1].reference.peak,8.71847741,.00001);
near(test.study[1].candidate.peak,10.029633,.00001);
assert.throws(()=>candidate(k,a,r,{...equal,fraction:2}));
for(const durationMin of [0,8.25]){
 const q=structuredClone(a);q.doseEvents.push({...q.doseEvents[0],id:'second',startTimeH:1.034,durationMin});
 q.subject.initialConditions.gastricEthanolG=1;
 q.subject.mealEvents=[{id:'m',label:'food',foodState:'heavy meal',startTimeH:.815,durationH:2.17,gastricEmptyingModifier:1}];
 const ref=simulate(k,q),z=candidate(k,q,ref),half=candidate(k,q,ref,defaultCandidate,.125);
 assert.ok(z.maxResidual<1e-8);
 near(measures(z.points).peak,measures(half.points).peak,.001);
 near(measures(z.points).auc,measures(half.points).auc,.01);
}
console.log('PASS v3 factorial decomposition, bounds, provenance, expiry, history identity, sensitivity, horizon, mass and step refinement');
