import {h,Fragment} from './runtime.mjs';

// The urgent route stays available before a scenario exists and inside the clock dialog.
export function Emergency({actionsFirst=false}){
 const actions=<><a href="tel:999">Call 999 (UK)</a>
  <a href="https://www.nhs.uk/conditions/alcohol-poisoning/" rel="noreferrer" target="_blank">NHS guidance ↗</a></>;
 return <details className="v5-emergency">
  <summary>Suspect alcohol poisoning? <strong>Call 999 in the UK</strong></summary>
  <div>
   {actionsFirst&&actions}
   <p>Get emergency help immediately. Outside the UK call your local emergency number. You can call without an estimate or a drink history.</p>
   <p>Stay with the person and follow the call handler’s instructions.</p>
   {!actionsFirst&&actions}
  </div>
 </details>;
}
