import assert from 'node:assert/strict';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium,firefox,webkit} from 'playwright';
import {root} from './helpers.mjs';

const engine=process.env.TEST_BROWSER??'chromium';
const browser=await ({chromium,firefox,webkit})[engine].launch({headless:true,
 ...(engine==='chromium'&&process.env.PKPD_CHROME_PATH?{executablePath:process.env.PKPD_CHROME_PATH}:{})});
try{
 const page=await browser.newPage({viewport:{width:1366,height:850},colorScheme:'dark'});
 const errors=[];
 page.on('pageerror',err=>errors.push(err.message));
 page.setDefaultTimeout(15000);
 const ready=()=>page.waitForFunction(()=>window.__PK_SANDBOX_V2__?.store.state.snapshots.relationToDraft==='current');
 const role=(role,name)=>page.getByRole(role,{name,exact:typeof name==='string'});
 const button=name=>role('button',name).click();
 const select=name=>role('combobox',name);
 const layout=name=>role('group','Interface layout').getByRole('button',{name,exact:true}).click();
 const active=async (modern=true)=>{
  const info=await page.evaluate(()=>{
   const app=document.querySelector('.v160-app'),legacy=app.querySelector('.v160-legacy-slot');
   return [app.dataset.layout,app.dataset.desk,!!app.querySelector('.pk-home')?.getClientRects().length,
    legacy.hidden,!!legacy.getClientRects().length,app.querySelector('.pk-layout [aria-pressed=true]')?.innerText.includes('Workbench')];
  });
  assert.deepEqual(info,modern?['workbench','true',true,true,false,true]:['classic','false',false,false,true,false]);
 };
 const palette=name=>page.waitForFunction(value=>document.documentElement.dataset.v160Palette===value,name);
 const expected=async()=>await page.evaluate(()=>window.__PK_SANDBOX_V2__.controller.project(false).workspace);
 await page.goto(pathToFileURL(path.join(root,'public/standalone-v5.1.0.html')).href);
 await ready();await page.locator('.pk-empty').waitFor();
 await active();await palette('royal-vapor-light');
 await button(/Vodka/);await ready();await button('Expert');await button('Pin');
 for(let i=0;i<3;i++)await button('+5 min');
 await button('Responses');await select('Response group').selectOption({label:'Subjective'});
 await button(/Pressure to continue intake/);await select('Plot window').selectOption('3');
 await button('Focus plot');
 const before=await expected();
 // In 5.0 opening this portal left the underlying page on the full input form.
 await button('Model sources and release identity');
 await page.locator('.modal-backdrop').waitFor();await active();
 await page.keyboard.press('Escape');
 await page.locator('.modal-backdrop').waitFor({state:'hidden'});await active();
 await button('Appearance');
 const gallery=role('group','Theme previews');
 const keys=await select('Colour theme').locator('option').evaluateAll(nodes=>nodes.map(n=>n.value));
 assert.equal(keys.length,12);
 for(const key of keys){
  await select('Colour theme').selectOption(key);await palette(key);await active();
 }
 await gallery.getByRole('button',{name:'Royal Vaporwave dark',exact:true}).click();await palette('royal-vapor-dark');
 await button('Done');await active();assert.deepEqual(await expected(),before);
 const strip=page.locator('.v5-context');
 assert.match(await strip.innerText(),/−0.05 pts since \+1 h 10 min/);
 assert.match(await strip.innerText(),/−0.06 index points/);
 assert.equal(await select('Focus measure').inputValue(),'continuationPressure');
 await button('Restore panes');
 await page.setViewportSize({width:390,height:844});await page.evaluate(()=>window.scrollTo(0,0));
 await button('Focus plot');
 await page.waitForFunction(()=>{
  const point=document.querySelector('.pk-track[data-selected=true] .pk-point')?.getBoundingClientRect();
  return point&&point.bottom<document.querySelector('nav[aria-label="Main workspaces"]').getBoundingClientRect().top
   &&point.top>document.querySelector('.v5-context').getBoundingClientRect().bottom;
 });
 await page.locator('.pk-title summary').click();await page.locator('.pk-title').getByRole('button',{name:'Appearance'}).click();
 await select('Colour theme').selectOption('clinical');await button('Done');await active();await palette('clinical');
 await page.setViewportSize({width:1366,height:850});await layout('Classical HTML');
 await page.locator('#calculator-drinks').waitFor();await active(false);
 await button('Settings');await role('group','Preference categories').getByRole('button',{name:'Appearance'}).click();
 await select('Colour theme').selectOption('clarity-system');await button('Done');await palette('clarity-system');await active(false);
 await layout('Workbench');await page.locator('.pk-home').waitFor();await active();assert.deepEqual(await expected(),before);
 await button('Restore panes');
 await page.evaluate(()=>{
  const a=window.__PK_SANDBOX_V2__,f=a.controller.capture();
  f.document.mainScenario.subject.bodyMassKg=92;
  a.controller.restore(f,'Review input changes',true,false,true);
 });
 await ready();
 await role('navigation','Main workspaces').getByRole('link',{name:'Experience',exact:true}).click();
 await role('link','Profile').click();
 await select('Excitement seeking').selectOption('80');
 await page.getByLabel('Apply traits and situation').check();await ready();
 await role('navigation','Main workspaces').getByRole('link',{name:'Session',exact:true}).click();
 await button('Align +1 h 00 min');
 await page.waitForFunction(()=>document.querySelector('.v51-dimensions')?.innerText.includes('time matched'));
 assert.match(await strip.innerText(),/mixed comparison.*time matched.*Body mass.*profile/);
 await page.evaluate(()=>{
  const c=window.__PK_SANDBOX_V2__.controller,s=c.project(false);
  s.workspace.experience='unknown-axis';c.importObject(s);
 });
 await ready();await page.locator('.v51-notice').waitFor();
 assert.match(await page.locator('.v51-notice').innerText(),/Wakeful activation/);
 await button('Dismiss plot notice');await page.locator('.v51-notice').waitFor({state:'hidden'});
 await page.reload();await ready();await palette('clarity-system');await active();
 await button('Appearance');await button('Reset appearance preferences');await palette('royal-vapor-light');await button('Done');await active();
 assert.deepEqual(errors,[]);
 console.log('PASS '+engine+' default theme, all palettes, modal and layout isolation, mobile Focus, mixed references and fallback notices');
}finally{await browser.close()}
