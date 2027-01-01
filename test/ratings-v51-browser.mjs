import assert from 'node:assert/strict';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium,firefox,webkit} from 'playwright';
import {root} from './helpers.mjs';
import {validateExperience} from '../src/science/experience.mjs';

const engine=process.env.TEST_BROWSER??'chromium';
const browser=await ({chromium,firefox,webkit})[engine].launch({headless:true,
 ...(engine==='chromium'&&process.env.PKPD_CHROME_PATH?{executablePath:process.env.PKPD_CHROME_PATH}:{})});
try{
 const page=await browser.newPage({viewport:{width:390,height:844}});
 const errors=[];
 page.on('pageerror',err=>errors.push(err.message));
 page.setDefaultTimeout(15000);
 const ready=()=>page.waitForFunction(()=>window.__PK_SANDBOX_V2__?.store.state.snapshots.relationToDraft==='current');
 const role=(role,name)=>page.getByRole(role,{name,exact:typeof name==='string'});
 const button=name=>role('button',name).click();
 const nav=name=>role('navigation','Main workspaces').getByRole('link',{name,exact:true}).click();
 const project=()=>page.evaluate(()=>window.__PK_SANDBOX_V2__.controller.project(false));
 const dialog=page.locator('dialog[open]');
 const masked=async()=>{
  assert.match(await dialog.innerText(),/previous look/i);
  assert.doesNotMatch(await dialog.innerText(),/Pressure to continue intake|4\.68|7\.71|21\.04/);
  assert.ok(await dialog.evaluate(el=>el.matches(':modal')));
 };
 await page.goto(pathToFileURL(path.join(root,'public/standalone-v5.1.0.html')).href);
 await ready();
 await button(/Vodka/);await ready();await page.locator('.pk-meter').waitFor();
 // Open the mask from the concentration-only Session, before visiting Responses.
 assert.equal(await page.locator('.pk-psych,.v3-watch,.v26-axis').count(),0);
 const original=await project();
 await button('Rate before reveal');
 await masked();
 await button('Rate a different time');
 const minutes=dialog.getByLabel('Minutes from session start');
 await minutes.fill('75');
 await dialog.getByLabel('Rating source').selectOption('synthetic');
 await dialog.getByLabel('My rating').selectOption('urge');
 await dialog.getByLabel('My score').fill('6');
 await masked();
 assert.match(await dialog.innerText(),/Example · rating time \+1 h 15 min/);
 await button('Save and reveal');
 await dialog.getByText('Synthetic saved',{exact:false}).waitFor();
 assert.match(await dialog.innerText(),/Urge to continue drinking · 6 \/ 10 · Synthetic/);
 assert.equal(await dialog.locator('.v26-between').filter({hasText:'Pressure to continue intake'}).locator('b').innerText(),'4.68');
 await button('Done');await ready();
 const saved=await project();
 const item={timeH:1.25,key:'urge',value:6,source:'synthetic'};
 assert.deepEqual(saved.frame.experience.ratings,[item]);
 assert.equal(saved.frame.presentation.selectedTimeH,original.frame.presentation.selectedTimeH);
 assert.deepEqual(saved.frame.document.mainScenario,original.frame.document.mainScenario);
 assert.throws(()=>validateExperience({events:[],ratings:[{...item,value:11}]}));
 assert.throws(()=>validateExperience({events:[],ratings:[{...item,source:'model'}]}));
 await page.evaluate(p=>window.__PK_SANDBOX_V2__.controller.importObject(p),saved);
 await ready();assert.deepEqual((await project()).frame.experience.ratings,[item]);

 await page.setViewportSize({width:1366,height:850});
 await button('Expert');
 await nav('Experience');await role('link','Profile').click();
 const excitement=role('combobox','Excitement seeking');
 await excitement.selectOption('80');
 await page.getByLabel('Apply traits and situation').check();await ready();
 await nav('Experience');
 const panel=page.locator('.v5-assumptions');
 const axis=panel.getByLabel('Response index'),reference=panel.getByLabel('Compare with');
 await axis.selectOption('wakefulActivation');
 await reference.selectOption('extraversion.excitementSeeking');
 const configured=await project();
 await nav('Session');await page.locator('.pk-meter').waitFor();
 await nav('Experience');await panel.waitFor();
 assert.equal(await axis.inputValue(),'wakefulActivation');
 assert.equal(await reference.inputValue(),'extraversion.excitementSeeking');
 assert.equal(await panel.locator('.v5-pair b').last().innerText(),'0');
 // After a profile edit the previous omission may no longer be valid.
 await role('link','Profile').click();
 await excitement.selectOption('');await ready();
 await nav('Experience');await panel.getByRole('status').waitFor();
 assert.equal(await axis.inputValue(),'wakefulActivation');
 assert.equal(await reference.inputValue(),'');
 await page.evaluate(p=>window.__PK_SANDBOX_V2__.controller.importObject(p),configured);
 await ready();await nav('Experience');await panel.waitFor();
 assert.equal(await axis.inputValue(),'continuationPressure');
 assert.equal(await reference.inputValue(),'');
 assert.deepEqual(errors,[]);
 console.log('PASS '+engine+' masked rating, response reveal, preserved session cursor and sensitivity review');
}finally{await browser.close()}
