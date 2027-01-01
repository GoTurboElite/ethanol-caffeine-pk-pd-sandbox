import assert from 'node:assert/strict';
import {groupIntakes,responseGroup,domains,concentrationScales} from '../src/ui/linked-plot-model.mjs';

const events=times=>times.map((startTimeH,id)=>({startTimeH,id}));
const groups=(times,px=350,size=44)=>groupIntakes(events(times),0,6,px,size);
const members=clusters=>clusters.map(g=>g.entries.map(e=>e.dose.id));
assert.deepEqual(members(groups([0,0,5/60])),[[0,1,2]]);
assert.deepEqual(members(groups([2,0,0,5/60,6,5.75,-1,7])),[[1,2,3],[0],[5,4]]);
assert.deepEqual(members(groups([2,3],180)),[[0,1]]);
assert.deepEqual(members(groups([2,3],900)),[[0],[1]]);
assert.deepEqual(members(groups([0,1,4,6],29)),[[0,1,2,3]]);
assert.deepEqual(groups([0,1],0),[]);
const source=events([0,5/60,0,1,3,2,3.8,4,4.1,4.4,4.7,6,5.99]);
const original=structuredClone(source);
for(const px of [22,184,222.4,280,356,600,988,2134]){
 for(const size of [34,44,55.375]){
  const rows=groupIntakes(source,0,6,px,size);
  assert.equal(rows.flatMap(r=>r.entries).length,source.length);
  assert.deepEqual(rows.flatMap(r=>r.entries.map(e=>e.dose.id)),[0,2,1,3,5,4,6,7,8,9,10,12,11]);
  rows.forEach((g,i)=>{
   assert.ok(g.left>=0&&g.left+g.size<=px+1e-8);
   if(i)assert.ok(g.left>=rows[i-1].left+rows[i-1].size+3);
  });
 }
}
assert.deepEqual(source,original);
for(const [index,[,keys]] of domains.entries())for(const key of keys)assert.equal(responseGroup(key),index);
assert.equal(responseGroup(''),0);
const points=[{bacGdL:.003,caffeineMgL:2},{bacGdL:.012,caffeineMgL:1}];
const base=concentrationScales(points,{}),fitted=concentrationScales(points.slice(0,1),{});
assert.equal(base.caffeineMgL,2.2);
assert.equal(base.bacGdL,.012*1.1);
assert.equal(fitted.bacGdL,.003*1.1);
for(const bacDisplayUnit of ['g/L','permille']){
 const alt=concentrationScales(points,{bacDisplayUnit});
 assert.equal(alt.caffeineMgL,base.caffeineMgL);
 assert.ok(Math.abs(alt.bacGdL/base.bacGdL-10)<1e-10);
}
console.log('PASS linked plot domains, concentration scales, intake collisions and chronological order');
