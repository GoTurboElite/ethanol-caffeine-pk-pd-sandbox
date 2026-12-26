import assert from 'node:assert/strict';
import {HOUR,clockKey,elapsed,canMoveClock,prepareClock,nextLandmarks,changeLabel} from '../src/ui/session-clock.mjs';

const now=Date.parse('2026-10-25T01:15:00Z');
const fresh={presentation:{scenarioAnchorInstant:new Date(now+360000).toISOString(),scenarioTimeZone:'Europe/London'},
 document:{mainScenario:{subject:{simulationDurationH:24,bodyMassKg:90},doseEvents:[]}}};
const data={add:true,ago:'60',duration:'20',ml:'330',abv:'5',caffeine:'0',mass:'72.5'};
const a=prepareClock(fresh,data,now,'a');
assert.equal(Date.parse(a.presentation.scenarioAnchorInstant),now-HOUR);
assert.equal(a.presentation.selectedTimeH,1);
assert.equal(a.document.mainScenario.subject.bodyMassKg,72.5);
assert.equal(fresh.document.mainScenario.doseEvents.length,0);
const b=prepareClock(a,{...data,ago:'120'},now,'b');
const instant=(f,i)=>Date.parse(f.presentation.scenarioAnchorInstant)+f.document.mainScenario.doseEvents[i].startTimeH*HOUR;
assert.equal(instant(a,0),instant(b,0));
assert.equal(instant(b,1),now-2*HOUR);
const c=prepareClock(b,{shift:true,firstAgo:180},now);
assert.equal(instant(c,0),now-2*HOUR);
assert.equal(instant(c,1),now-3*HOUR);
assert.equal(elapsed(c.presentation.scenarioAnchorInstant,now,24),3);
assert.equal(elapsed(c.presentation.scenarioAnchorInstant,now,2),null);
assert.equal(elapsed(fresh.presentation.scenarioAnchorInstant,now,24),null);
assert.equal(elapsed('invalid',now,24),null);
assert.equal(changeLabel(-1),'Falling');
assert.equal(changeLabel(0),'Nearly flat');
assert.equal(changeLabel(0.1),'Rising');
assert.deepEqual(nextLandmarks({doses:[{startH:.5,endH:.75}],meals:[{startH:1,durationH:1}]},6,1),[.75,2]);
const key=clockKey(b);
b.presentation.detailMode='expert';b.presentation.selectedTimeH=0;
assert.equal(key,clockKey(b));
b.document.mainScenario.subject.bodyMassKg=85;
assert.notEqual(key,clockKey(b));
for(const field of [{markers:[{}]},{experience:{events:[{}]}},{experience:{ratings:[{}]}},{science:{observations:[{}]}},{experiment:{}},{science:{datasetContext:{}}}]){
 const locked={...a,...field};
 assert.equal(canMoveClock(locked),false);
 assert.throws(()=>prepareClock(locked,{...data,ago:180},now),/linked/);
 assert.throws(()=>prepareClock(locked,{shift:true,firstAgo:90},now),/linked/);
}
for(const patch of [{duration:61},{ml:''},{abv:'0.0'},{abv:'100.01'},{caffeine:-5},{ago:1441},{mass:'0x40'},{ago:'Infinity'},{ml:'1e2'}]){
 assert.throws(()=>prepareClock(fresh,{...data,...patch},now));
}
assert.throws(()=>prepareClock(a,{shift:true,firstAgo:1441},now));
console.log('PASS Clock arithmetic over UK autumn transition, input validation, anchors, protected records, direction and landmarks');
