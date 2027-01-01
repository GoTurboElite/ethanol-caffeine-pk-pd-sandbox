import assert from 'node:assert/strict';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium,firefox,webkit} from 'playwright';
import {root} from './helpers.mjs';
import {domains} from '../src/session/workspace.mjs';
import {axes} from '../src/science/experience.mjs';

const engine=process.env.TEST_BROWSER??'chromium';
const browser=await ({chromium,firefox,webkit})[engine].launch({headless:true,
 ...(engine==='chromium'&&process.env.PKPD_CHROME_PATH?{executablePath:process.env.PKPD_CHROME_PATH}:{})});
try{
 const page=await browser.newPage({viewport:{width:1366,height:850}}),errors=[];
 page.setDefaultTimeout(15000);
 page.on('pageerror',err=>errors.push(err.message));
 const role=(role,name)=>page.getByRole(role,{name,exact:typeof name==='string'});
 const button=name=>role('button',name).click();
 const go=name=>role('link',name).click();
 const select=name=>role('combobox',name);
 const cursor=()=>page.evaluate(()=>window.__PK_SANDBOX_V2__.controller.capture().presentation.selectedTimeH);
 const current=()=>page.waitForFunction(()=>window.__PK_SANDBOX_V2__?.store.state.snapshots.relationToDraft==='current');
 const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' versus '+b);
 const slider=role('slider','Inspection time');
 const returnToPlot=async()=>{await go('Return to Session');await page.locator('.pk-psych').waitFor();};
 await page.goto(pathToFileURL(path.join(root,'public','standalone-v5.1.0.html')).href);
 await current();await button('Expert');await button(/Vodka/);await current();await page.locator('.pk-meter').waitFor();
 await button('Pin');
 for(let i=0;i<3;i++)await button('+5 min');
 await button('Responses');
 await select('Plot window').selectOption('3');
 close(await cursor(),1.25);
 assert.equal(await select('Pan behaviour').inputValue(),'move');
 assert.match(await role('button','Pan later').getAttribute('title'),/90 min.*move time to \+2 h 45 min/);
 await button('Pan later');close(await cursor(),2.75);
 await button('Pan earlier');close(await cursor(),1.25);
 await select('Pan behaviour').selectOption('hold');
 await button('Pan later');close(await cursor(),1.25);
 close(Number(await slider.getAttribute('min')),1.25);
 assert.ok(await role('button','Pan later').isDisabled());
 await button('Pan earlier');close(await cursor(),1.25);
 await select('Plot window').selectOption('1');
 const [start,end]=await slider.evaluate(el=>[+el.min,+el.max]);
 close(start,.75);close(end,1.75);
 // The destination has its own saved choices. A link from Session is temporary.
 await go('Experience');await go('Trajectory');
 await select('Trace 1').selectOption('memoryEncodingFragility');
 await go('Factors');await select('Response to decompose').selectOption('motorReactionUnreliability');
 await go('Session');await page.locator('.pk-psych').waitFor();
 for(const [group,measures] of domains){
  await select('Response group').selectOption({label:group});
  for(const key of measures){
   const label=axes[key];
   await page.locator('.pk-track .pk-plain').filter({hasText:label}).click();
   await go(/Inspect assumptions/);
   assert.equal(await select('Response to decompose').inputValue(),key);
   await returnToPlot();
   await go(/Full plots/);
   assert.equal(await select('Trace 1').inputValue(),key);
   const target=role('slider',label+' inspection time');
   close(Number(await target.getAttribute('min')),start);
   close(Number(await target.getAttribute('max')),end);
   close(await cursor(),1.25);
   await returnToPlot();
   assert.ok((await page.locator('.pk-track[data-selected=true]').innerText()).includes(label));
  }
 }
 await go(/Inspect assumptions/);
 await select('Response to decompose').selectOption('socialExpressivity');
 await button('Restore my response');
 assert.equal(await select('Response to decompose').inputValue(),'motorReactionUnreliability');
 await go('Session');await page.locator('.pk-psych').waitFor();
 await button('Focus plot');
 const reading=page.locator('.pk-track .pk-reading'),before=await reading.innerText();
 await select('Response scale').selectOption('local');
 assert.match(await page.locator('.pk-track .pk-sub').innerText(),/Local/);
 assert.equal(await reading.innerText(),before);
 for(const width of [320,390]){
  await page.setViewportSize({width,height:844});
  assert.ok(await select('Plot window').evaluate(el=>el.offsetWidth>=44),'Keep the picker usable at '+width);
  assert.ok(await page.locator('.pk-transport').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
 }
 await page.setViewportSize({width:1366,height:850});
 await go(/Full plots/);
 assert.equal(await select('Trace 1').inputValue(),'continuationPressure');
 await select('Trace 1').selectOption('socialExpressivity');
 await button('Restore my traces');
 assert.equal(await select('Trace 1').inputValue(),'memoryEncodingFragility');
 assert.equal(Number(await page.locator('.v26-track input').first().getAttribute('max')),24);
 await go('Session');await page.locator('.pk-psych').waitFor();
 assert.equal(await select('Focus measure').inputValue(),'continuationPressure');
 assert.equal(await select('Response scale').inputValue(),'fixed');
 assert.equal(await select('Plot window').inputValue(),'1');
 assert.equal(await reading.innerText(),before);
 assert.ok(await role('button','Unpin').isVisible());
 close(await cursor(),1.25);
 assert.deepEqual(errors,[]);
 console.log('PASS '+engine+' six response transfers, temporary views, pan modes and local scale');
}finally{await browser.close()}
