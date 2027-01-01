import assert from 'node:assert/strict';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium,firefox,webkit} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import {root} from './helpers.mjs';

const engine=process.env.TEST_BROWSER??'chromium';
const browser=await ({chromium,firefox,webkit})[engine].launch({headless:true,
 ...(engine==='chromium'&&process.env.PKPD_CHROME_PATH?{executablePath:process.env.PKPD_CHROME_PATH}:{})});
try{
 const context=await browser.newContext({viewport:{width:390,height:844}});
 const page=await context.newPage(),errors=[];
 page.setDefaultTimeout(15000);
 page.on('pageerror',err=>errors.push(err.message));
 const ready=()=>page.waitForFunction(()=>window.__PK_SANDBOX_V2__?.store.state.snapshots.relationToDraft==='current');
 const role=(role,name)=>page.getByRole(role,{name,exact:typeof name==='string'});
 const button=name=>role('button',name).click();
 const nav=name=>role('navigation','Main workspaces').getByRole('link',{name,exact:true}).click();
 const layout=name=>role('group','Interface layout').getByRole('button',{name,exact:true}).click();
 const select=name=>role('combobox',name);
 const frame=()=>page.evaluate(()=>window.__PK_SANDBOX_V2__.controller.capture());
 const project=()=>page.evaluate(()=>window.__PK_SANDBOX_V2__.controller.project(false));
 const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Document width');
 const audit=async label=>{
  const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
  for(const v of result.violations)console.log(label,v.id,v.nodes.slice(0,3).map(n=>n.target+' '+n.failureSummary));
  assert.equal(result.violations.length,0,label);
 };
 await page.goto(pathToFileURL(path.join(root,'public/standalone-v5.1.0.html')).href);
 await ready();await page.locator('.pk-empty').waitFor();
 const emergency=async()=>{
  await page.evaluate(()=>window.scrollTo(0,0));
  const help=page.locator('.v5-emergency summary');
  assert.match(await help.innerText(),/999/);
  assert.ok(await help.evaluate(el=>{
   const r=el.getBoundingClientRect();
   return r.y>=0&&r.bottom<innerHeight-55&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
  }),'Emergency route must be directly reachable without scrolling');
 };
 for(const width of [320,390]){
  await page.setViewportSize({width,height:844});
  for(const mode of ['Quick check','Detailed','Expert']){
   await page.locator('.pk-set').first().getByRole('button',{name:mode,exact:true}).click();
   await emergency();await fit();
  }
  await layout('Classical HTML');
  await emergency();await fit();
  await layout('Workbench');
 }
 await button('Quick check');
 await button(/Vodka/);await ready();await page.locator('.pk-meter').waitFor();
 const original=await frame();
 await button('Focus plot');await select('Focus measure').selectOption('caffeineMgL');
 assert.equal(await page.locator('.pk-graph').count(),1);
 await button('Expert');
 await button('Restore panes');
 await page.setViewportSize({width:1366,height:850});
 await button('Pin');for(let i=0;i<3;i++)await button('+5 min');
 await button('Responses');
 assert.match(await page.locator('.pk-inspector').innerText(),/0\.19 since \+1 h 10 min/);
 assert.match(await page.locator('.v3-watch').innerText(),/0\.92 vs pin \+1 h 00 min/);
 await select('Response group').selectOption({label:'Subjective'});
 await button(/Pressure to continue intake/);
 await select('Plot window').selectOption('3');
 await nav('Experience');await role('link','Profile').click();
 await select('Excitement seeking').selectOption('80');
 await page.getByLabel('Apply traits and situation').check();await ready();
 await nav('Experience');
 const paired=page.locator('.v5-pair');
 await paired.waitFor();
 const results=()=>paired.locator('b').allTextContents();
 assert.deepEqual(await results(),['4.68','7.71','+3.03']);
 await page.locator('.v5-assumptions select').last().selectOption({index:1});
 assert.deepEqual(await results(),['4.68','7.71','+3.03']);
 assert.deepEqual((await frame()).document.mainScenario,original.document.mainScenario);
 await page.setViewportSize({width:320,height:844});await fit();
 await page.setViewportSize({width:1366,height:850});
 await nav('Session');await page.locator('.pk-psych').waitFor();
 assert.match(await page.locator('.v5-context').innerText(),/Pressure to continue intake/);
 assert.match(await page.locator('.v5-context').innerText(),/mixed comparison/);
 assert.match(await page.locator('.v5-context').innerText(),/Informal estimate/);
 assert.equal(await select('Plot window').inputValue(),'3');
 await layout('Classical HTML');await layout('Workbench');
 assert.equal(await select('Response group').inputValue(),'1');
 assert.equal(await select('Plot window').inputValue(),'3');
 await button('Rate before reveal');
 const dialog=page.locator('dialog[open]');
 assert.doesNotMatch(await dialog.innerText(),/7\.71|4\.68|20\.12/);
 await dialog.getByLabel('My score').fill('6');
 await button('Cancel');assert.equal((await frame()).experience.ratings.length,0);
 await button('Rate before reveal');
 await dialog.getByLabel('My score').fill('6');
 await button('Save and reveal');await dialog.getByText('Self report saved',{exact:false}).waitFor();
 assert.match(await dialog.innerText(),/6 \/ 10/);
 await button('Done');await ready();
 const saved=await project();
 assert.ok(Math.abs(saved.frame.presentation.selectedTimeH-1.25)<1e-10);
 assert.deepEqual(saved.frame.experience.ratings,[{timeH:saved.frame.presentation.selectedTimeH,key:'stimulation',value:6,source:'self-report'}]);
 assert.equal(saved.workspace.experience,'continuationPressure');
 assert.equal(saved.workspace.plot.width,3);
 await button('Concentrations');await select('Plot window').selectOption('6');
 await page.evaluate(s=>window.__PK_SANDBOX_V2__.controller.importObject(s),saved);
 await ready();await page.locator('.pk-psych').waitFor();
 assert.equal(await select('Plot window').inputValue(),'3');
 assert.match(await page.locator('.v5-context').innerText(),/Pressure to continue intake/);
 assert.equal(await role('button','Unpin').count(),0);
 await role('button','Check now').waitFor();
 await audit('Restored workspace');
 await page.setViewportSize({width:390,height:844});await fit();await emergency();
 await button('Focus plot');await fit();await audit('Focus on a phone');
 assert.deepEqual(errors,[]);
 console.log('PASS '+engine+' urgency, time references, ratings, fixed-input sensitivity, workspace portability and accessibility');
}finally{await browser.close()}
