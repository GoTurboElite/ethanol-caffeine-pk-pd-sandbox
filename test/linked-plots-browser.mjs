import assert from 'node:assert/strict';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium,firefox,webkit} from 'playwright';
import {root} from './helpers.mjs';

const engine=process.env.TEST_BROWSER??'chromium';
const browser=await ({chromium,firefox,webkit})[engine].launch({headless:true,
 ...(engine==='chromium'&&process.env.PKPD_CHROME_PATH?{executablePath:process.env.PKPD_CHROME_PATH}:{})});
try{
 const page=await browser.newPage({viewport:{width:1366,height:920},hasTouch:true});
 page.setDefaultTimeout(15000);
 const errors=[];
 page.on('pageerror',err=>errors.push(err.message));
 const ready=()=>page.waitForFunction(()=>window.__PK_SANDBOX_V2__?.store.state.snapshots.relationToDraft==='current');
 const button=name=>page.getByRole('button',{name,exact:typeof name==='string'});
 const select=name=>page.getByRole('combobox',{name,exact:true});
 const header=page.locator('.pk-header'),plots=page.locator('.pk-central');
 const nav=name=>header.getByRole('link',{name,exact:true}).click();
 const tab=name=>plots.locator('.pk-tabs').getByRole('button',{name,exact:true}).click();
 const labels=()=>page.evaluate(()=>window.__PK_SANDBOX_V2__.controller.capture().document.mainScenario.doseEvents.map(d=>d.label));
 await page.goto(pathToFileURL(path.join(root,'public','standalone-v5.0.0.html')).href);
 await ready();
 await button(/Vodka/).click();await ready();
 await header.locator('.pk-set').getByRole('button',{name:'Expert',exact:true}).click();
 await page.evaluate(()=>window.__PK_SANDBOX_V2__.controller.inspect(3));
 const first=plots.locator('.pk-track').first();
 const read=async()=>[await first.locator('.pk-reading').innerText(),await first.locator('.pk-sub').innerText(),await first.locator('.pk-point').evaluate(n=>n.style.top)];
 const scale=select('Concentration scale'),span=select('Plot window');
 assert.equal(await scale.inputValue(),'fixed');
 const before=await read();
 await span.selectOption('1');
 assert.deepEqual(await read(),before,'Zoom keeps value, units, axis ceiling and relative position');
 await scale.selectOption('fit');
 const fitted=await read();
 assert.equal(fitted[0],before[0]);
 assert.notEqual(fitted[1],before[1]);
 assert.notEqual(fitted[2],before[2]);
 await span.selectOption('3');
 await tab('Responses');
 await select('Response group').selectOption({label:'Subjective'});
 await plots.getByRole('button',{name:/Pressure to continue/}).click();
 await nav('Experience');await page.locator('.pk-band').waitFor();
 await nav('Session');await page.locator('.pk-home').waitFor();
 assert.equal(await select('Response group').inputValue(),'1');
 assert.equal(await span.inputValue(),'3');
 assert.match(await plots.locator('.pk-track[data-selected=true]').innerText(),/Pressure to continue/);
 assert.match(await page.locator('.pk-inspector').innerText(),/Pressure to continue/);
 await button('Focus plot').click();
 assert.equal(await plots.locator('.pk-track').count(),1);
 await select('Focus measure').selectOption('wakefulActivation');
 assert.equal(await select('Response group').count(),0);
 assert.match(await plots.locator('.pk-track').innerText(),/Wakeful activation/);
 await button('Restore panes').click();
 assert.equal(await select('Response group').inputValue(),'0');
 await tab('Concentrations');
 assert.equal(await scale.inputValue(),'fit');
 await span.selectOption('6');
 await page.evaluate(()=>{
  const c=window.__PK_SANDBOX_V2__.controller,f=c.capture(),s=f.document.mainScenario;
  s.doseEvents=[0,0,5/60].map((startTimeH,i)=>({...s.doseEvents[0],id:'linked-'+i,label:'Identical label',startTimeH}));
  f.presentation.exampleDoseIds=s.doseEvents.map(d=>d.id);
  f.presentation.selectedTimeH=1;
  c.restore(f,'Prepare three overlapping intakes',true,false,true);
 });
 await ready();
 const cluster=button(/Choose from 3 intakes/),picker=page.getByRole('group',{name:'Choose an intake'});
 for(const width of [320,390]){
  await page.setViewportSize({width,height:844});
  await cluster.press('Enter');await picker.waitFor();
  assert.equal(await picker.getByRole('button',{name:/^Edit /}).count(),3);
  assert.ok(await picker.evaluate(el=>el.contains(document.activeElement)));
  await page.keyboard.press('Escape');
  assert.ok(await cluster.evaluate(el=>el===document.activeElement));
  for(let n=1;n<=3;n++){
   const old=await labels(),updated=old.slice();
   updated[n-1]='Entry '+n+' at '+width;
   if(width===320)await cluster.tap();else await cluster.press('Enter');
   const edit=picker.getByRole('button',{name:new RegExp('^Edit '+n+'[.]')});
   if(width===320)await edit.tap();else await edit.press('Enter');
   await page.getByLabel('Intake label').fill(updated[n-1]);
   await button('Apply intake changes').click();await ready();
   assert.deepEqual(await labels(),updated);
   if(await picker.isVisible())await button('Close intake list').click();
  }
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 }
 assert.deepEqual(errors,[]);
 console.log('PASS '+engine+' linked scale stability, subjective restoration, focus and independent touch/keyboard intake edits');
}finally{await browser.close();}
