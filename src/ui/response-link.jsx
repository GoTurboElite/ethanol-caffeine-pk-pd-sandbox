import {h,React,controller} from './runtime.mjs';
import {axes} from '../science/experience.mjs';
import {v15TimeLabel} from '../session/core.mjs';

// A direct link borrows the selection for one visit. A normal navigation,
// project import or a new tab must see the destination's own preferences.
let pending=null;
function clear(){
 pending=null;
 window.removeEventListener('hashchange',checkRoute);
}
function checkRoute(){
 if(pending?.href!==window.location.hash)clear();
}
export function ResponseLink({to,measure,bounds,children}){
 const href='#session/'+to;
 const carry=e=>{
  if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  pending={to,href,measure,revision:controller.projectRevision,start:bounds?.start,end:bounds?.end};
  window.addEventListener('hashchange',checkRoute);
 };
 return <a href={href} onClick={carry}>{children}</a>;
}

export function useResponseLink(to){
 const [intent,setIntent]=React.useState(()=>pending?.to===to&&Object.hasOwn(axes,pending.measure)?pending:null);
 React.useLayoutEffect(()=>{if(intent&&pending===intent)clear();},[intent]);
 return [intent?.revision===controller.projectRevision?intent:null,()=>setIntent(null)];
}

export function ResponseOrigin({intent,time,restore,children}){
 return <div className="v26-between v3-note">
  <span>Temporary view from Session · <b>{axes[intent.measure]}</b> · {v15TimeLabel(time)}{children}</span>
  <a href="#calculate">Return to Session</a>
  <button type="button" className="v160-link" onClick={restore}>Restore my {intent.to==='trajectory'?'traces':'response'}</button>
 </div>;
}
