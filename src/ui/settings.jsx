import {h,React,Fragment,bridge,controller,pwa,preferences,action,useSession,usePreferences,usePWA,download,navigate} from './runtime.mjs';
import {Button,Panel} from './common.jsx';
import {Dialog} from './dialog.jsx';
const themes=[
 ['clarity-system','System'],['clarity-light','Clarity light'],['clarity-dark','Clarity dark'],
 ['clinical','Clinical'],['workbench-light','Workbench light'],['workbench-dark','Workbench dark'],
 ['midnight','Midnight'],['royal-vapor-light','Royal Vaporwave light'],['royal-vapor-dark','Royal Vaporwave dark'],
 ['manuscript','Manuscript'],['chromatic','Chromatic'],['spectral','Spectral']
];
function ThemeGallery({theme,choose}){
 return <div className="pk-gallery" role="group" aria-label="Theme previews">{themes.map(([id,label])=>
  <button type="button" key={id} aria-pressed={theme===id} onClick={()=>choose(id)}>
   <span aria-hidden="true" className="pk-sample" data-preview={id}>
    <span className="pk-sample-head"/><span className="pk-sample-rail"/>
    <svg viewBox="0 0 120 25" preserveAspectRatio="none" fill="none" strokeWidth="2">
     <path stroke="var(--preview-eth)" d="M0 24 C12 24 11 2 24 3S54 24 105 24"/>
     <path stroke="var(--preview-caf)" strokeDasharray="5 2" d="M0 24 Q22 24 38 11T79 6L120 12"/>
    </svg>
   </span>
   <span className="pk-sample-name"><span aria-hidden="true" className="pk-tick">✓</span>{label}</span>
  </button>)}</div>;
}
export function PreferencesDialog({onClose,initialTab='Reading'}){
 const state=useSession(),p=usePreferences(),offline=usePWA(),[tab,setTab]=React.useState(initialTab),file=React.useRef(null),[message,setMessage]=React.useState('');
 const set=(key,value)=>preferences.set({[key]:value});
 const field=(label,key,options)=><label className="v15-field">{label}<select value={p[key]} onChange={e=>set(key,key==='textSize'?Number(e.target.value):e.target.value)}>{options.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>;
 const check=(label,key)=><label className="v15-checkbox"><input type="checkbox" checked={p[key]} onChange={e=>set(key,e.target.checked)}/>{label}</label>;
 const setting=(key,value)=>bridge.store.field('settings',{...bridge.store.state.presentation,[key]:value});
 return <Dialog title="Interface preferences" onClose={onClose} wide><p className="v160-help">Changes preview immediately. Scientific depth, explanation support and spacing can be selected independently.</p>
  <div className="v160-settings-tabs" role="group" aria-label="Preference categories">{['Reading','Appearance','Interaction','Units','Profiles'].map(t=><Button key={t} aria-pressed={t===tab} onClick={()=>setTab(t)}>{t}</Button>)}</div>
  {tab==='Reading'&&<section aria-label="Reading preferences"><div className="v15-form-grid">
   <label className="v15-field">Scientific depth<select value={state.presentation.detailMode} onChange={e=>controller.setDetailMode(e.target.value)}><option value="default">Quick check</option><option value="detailed">Detailed</option><option value="expert">Expert</option></select></label>
   {field('Explanation support','explanations',[['concise','Concise'],['expanded','Expanded'],['guided','Step-by-step support']])}
   {field('Spacing','density',[['comfortable','Comfortable'],['compact','Compact']])}
   {field('Text size','textSize',[[16,'Standard · 16 px'],[18,'Large · 18 px'],[20,'Larger · 20 px']])}
   {field('Line spacing','lineSpacing',[['standard','Standard'],['relaxed','Relaxed']])}
  </div>{check('Focus layout: collapse optional context','focus')}<p className="v160-help">Focus layout preserves calculation status, errors, units and result scope. Browser zoom remains available.</p><Button onClick={()=>preferences.reset('reading')}>Reset reading preferences</Button></section>}
  {tab==='Appearance'&&<section aria-label="Appearance preferences">{field('Colour theme','theme',themes)}<ThemeGallery theme={p.theme} choose={value=>set('theme',value)}/><div className="v15-form-grid">{field('Chart traces','palette',[['standard','Distinct colour and line pattern'],['restrained','Restrained colour and line pattern']])}{field('Concentration layout','chartLayout',[['stacked','Aligned separate plots'],['overlay','Overlay with two labelled scales']])}</div>{check('Enhanced interface contrast','contrast')}<p className="v160-help">System follows your device. Each theme applies to both layouts. Concentration layout applies to the full Exposure view. The Session plots keep alcohol and caffeine on separate scales.</p><Button onClick={()=>preferences.reset('appearance')}>Reset appearance preferences</Button></section>}
  {tab==='Interaction'&&<section aria-label="Interaction preferences"><div className="v15-form-grid">{field('Interface motion','motion',[['system','Follow device preference'],['reduced','Reduce motion']])}{field('Routine notifications','notifications',[['quiet','Quiet'],['all','Show confirmations']])}</div>
   <label className="v15-checkbox"><input type="checkbox" checked={state.presentation.autoRecalculate} onChange={e=>setting('autoRecalculate',e.target.checked)}/>Recalculate automatically after committed edits</label><p className="v160-help">With automatic recalculation off, choose Update calculation after editing. Previous results remain explicitly labelled.</p><Button onClick={()=>preferences.reset('interaction')}>Reset interaction preferences</Button><div className="v160-disclosure"><h3>Installation and updates</h3><p className="v160-help">Offline status: {offline.status}. {offline.message}</p><div className="v15-actions">{offline.prompt&&<Button onClick={()=>action(()=>pwa.install())}>Install app</Button>}{offline.registration&&<Button onClick={()=>action(()=>pwa.check())}>Check for update</Button>}{offline.waiting&&<Button onClick={()=>action(()=>pwa.activate())}>Save session and update</Button>}</div></div></section>}
  {tab==='Units'&&<section aria-label="Unit preferences"><div className="v15-form-grid">
   <label className="v15-field">BAC display<select value={state.presentation.bacDisplayUnit} onChange={e=>setting('bacDisplayUnit',e.target.value)}>{['g/dL','% BAC','g/L','permille'].map(u=><option key={u} value={u}>{u==='permille'?'‰':u}</option>)}</select></label>
   <label className="v15-field">Body and volume units<select value={state.presentation.unitDisplay} onChange={e=>setting('unitDisplay',e.target.value)}><option value="metric">Metric</option><option value="metric-plus-imperial">Metric + imperial reference</option></select></label>
   <label className="v15-field">Time display<select value={state.presentation.timeDisplayMode} onChange={e=>setting('timeDisplayMode',e.target.value)}><option value="elapsed">Elapsed time</option><option value="clock">Calendar and elapsed time</option></select></label>
  </div><p className="v160-help">Interactive BAC values follow this selection. Numerical exports and frozen reports declare their own canonical units. Change model zero and time zone in Session → Schedule.</p><Button onClick={()=>preferences.reset('units')}>Reset unit preferences</Button></section>}
  {tab==='Profiles'&&<section aria-label="Interface profiles"><div className="v15-actions"><Button onClick={()=>{preferences.set({explanations:'concise',focus:true,density:'comfortable',motion:'reduced'});controller.setDetailMode('expert');setMessage('Expert focus profile applied.');}}>Use expert focus profile</Button><Button onClick={()=>download('pkpd-interface-profile.json',JSON.stringify(preferences.export(),null,2))}>Export interface profile</Button><Button onClick={()=>file.current.click()}>Import interface profile</Button><input ref={file} hidden type="file" accept=".json" onChange={async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;try{if(f.size>65536)throw Error('Profile exceeds 64 KiB.');preferences.import(await f.text());setMessage('Interface profile imported.');}catch(err){setMessage(err.message);}}}/></div><p className="v160-help">Profiles contain reading, appearance, interaction and unit preferences, plus scientific depth. Scenario inputs and results are stored separately.</p><div className="v15-actions"><Button onClick={()=>preferences.reset('panels')}>Reset remembered panels</Button><Button onClick={()=>{preferences.reset();setMessage('Interface defaults restored. Analytical inputs retained.');}}>Restore interface defaults</Button></div></section>}
  {message&&<p role="status">{message}</p>}{preferences.error&&<p className="v160-error" role="alert">{preferences.error}</p>}
  <footer className="v160-settings-footer"><span>Preference storage: {preferences.status==='saved'?'saved in this browser':'not saved'}</span><Button primary onClick={onClose}>Done</Button></footer>
 </Dialog>;
}
