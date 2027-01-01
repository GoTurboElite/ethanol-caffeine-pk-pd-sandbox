import assert from 'node:assert/strict';
import {HOUR,clockKey,clockContext,prepareClock} from '../src/ui/session-clock.mjs';
import {intakeOrigin} from '../src/session/intake-origin.mjs';

const now=Date.parse('2026-10-25T01:15:00Z');
const example={presentation:{scenarioAnchorInstant:new Date(now-27000).toISOString(),
 scenarioTimeZone:'Europe/London',selectedTimeH:1,exampleDoseIds:['demo']},
 document:{mainScenario:{subject:{simulationDurationH:24,bodyMassKg:90},
 doseEvents:[{id:'demo',label:'Example drink',startTimeH:0,durationMin:20}]}}};
const add={add:true,ago:60,duration:20,ml:330,abv:5,caffeine:0,mass:72.5};
const source=JSON.stringify(example);
assert.equal(clockContext(example,1).source,'Example');
assert.equal(clockContext(example,1).elapsed,'60 min since first intake');
assert.equal(clockContext(example,27/3600).elapsed,'<1 min since first intake');
assert.equal(clockContext(example,27/3600).underway,1);
const unmarked=structuredClone(example);
delete unmarked.presentation.exampleDoseIds;
assert.equal(clockContext(unmarked,1).source,'Simulation');
assert.equal(prepareClock(unmarked,{},now).presentation.selectedTimeH,27/3600);
assert.throws(()=>prepareClock(example,{},now),/first example intake/);
assert.throws(()=>prepareClock(example,add,now),/first example intake/);
assert.throws(()=>prepareClock(example,{keepLinkedTime:true},now),/first example intake/);
assert.throws(()=>prepareClock(example,{shift:true,firstAgo:''},now),/decimal/);
const converted=prepareClock(example,{shift:true,firstAgo:'45'},now);
assert.equal(converted.presentation.selectedTimeH,.75);
assert.equal(Date.parse(converted.presentation.scenarioAnchorInstant),now-.75*HOUR);
assert.equal(clockContext(converted,.75).source,'Recorded');
assert.equal(clockContext(converted,.75,true).source,'Now');
assert.deepEqual(converted.document.mainScenario,example.document.mainScenario);
assert.notEqual(clockKey(converted),clockKey(example));
const replaced=prepareClock(example,{...add,replaceExample:true},now,'actual');
assert.deepEqual(replaced.document.mainScenario.doseEvents.map(d=>d.id),['actual']);
assert.deepEqual(replaced.presentation.exampleDoseIds,[]);
assert.deepEqual(replaced.presentation.recordedDoseIds,['actual']);
const combined=prepareClock(example,{...add,shift:true,firstAgo:'30'},now,'actual');
assert.equal(combined.document.mainScenario.doseEvents.length,2);
assert.equal(combined.document.mainScenario.doseEvents[0].startTimeH,.5);
assert.equal(clockContext(combined,.25).future,1);
assert.equal(clockContext(combined,.25).underway,1);
assert.equal(clockContext(combined,.25).elapsed,'15 min since first intake');
const mixed=structuredClone(example);
mixed.document.mainScenario.doseEvents.push({id:'extra',startTimeH:.1,durationMin:10});
assert.throws(()=>prepareClock(mixed,{...add,replaceExample:true},now),/standalone/);
for(const patch of [{markers:[{}]},{experience:{ratings:[{}]}},{science:{observations:[{}]}},{experiment:{}}]){
 const linked={...example,...patch};
 assert.throws(()=>prepareClock(linked,{},now),/linked times/);
 assert.throws(()=>prepareClock(linked,{...add,replaceExample:true},now),/standalone/);
 assert.throws(()=>prepareClock(linked,{shift:true,firstAgo:45},now),/linked/);
 const fixed=prepareClock(linked,{keepLinkedTime:true},now);
 assert.equal(fixed.presentation.scenarioAnchorInstant,example.presentation.scenarioAnchorInstant);
 assert.equal(fixed.presentation.selectedTimeH,27/3600);
}
assert.equal(JSON.stringify(example),source);
assert.deepEqual(intakeOrigin({exampleDoseIds:['other','demo'],recordedDoseIds:['demo']},example.document.mainScenario.doseEvents),
 {exampleDoseIds:['demo'],recordedDoseIds:[]});
assert.deepEqual(intakeOrigin({},[]),{exampleDoseIds:[],recordedDoseIds:[]});
assert.throws(()=>intakeOrigin({exampleDoseIds:1},[]),/origin list/);
assert.throws(()=>intakeOrigin({recordedDoseIds:Array(257).fill('a')},[]),/origin list/);
console.log('PASS Distinct sample and record origins, explicit clock mapping, replacement and locked dates');
