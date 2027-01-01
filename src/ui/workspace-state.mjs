import {v15Stable} from '../session/core.mjs';

// A workspace outlives each individual plot, including switches to Classical HTML.
// Keep one selection per plot family. Quick check only borrows the exposure view.
export const initialWorkspace={
 tab:'exposure', exposure:'bacGdL', experience:'wakefulActivation',
 focus:false, inspector:false, intake:null
};
export function workspaceReducer(state,action){
 switch(action.type){
  case 'tab':return {...state,tab:action.value,inspector:false,intake:null};
  case 'select':return {...state,[action.mode]:action.value,intake:null,inspector:!state.focus&&action.inspect};
  case 'focus':return {...state,focus:!state.focus,inspector:false,intake:null};
  case 'inspector':return {...state,inspector:action.value,focus:action.value?false:state.focus};
  case 'intake':return {...state,intake:action.value,inspector:true,focus:false};
  case 'dismiss':return {...state,intake:null};
  case 'restore':{
   const {tab,exposure,experience}=action.saved;
   return {...initialWorkspace,tab,exposure,experience};
  }
  case 'reset':return initialWorkspace;
  default:return state;
 }
}

// Snapshot identity also changes for non-numerical edits. Compare the actual inputs.
export function makePin({time,input,profile,events,snapshot},values){
 return {time,input,values,snapshot:snapshot.snapshotId,profileKey:v15Stable(profile),eventsKey:v15Stable(events)};
}
export function pinChanges(pin,time,input,profile,events){
 if(!pin)return null;
 const inputs=pin.input!==input&&v15Stable(pin.input)!==v15Stable(input);
 const traits=pin.profileKey!==v15Stable(profile),context=pin.eventsKey!==v15Stable(events);
 const assumptions=traits||context;
 const elapsed=Math.abs(pin.time-time)>1e-8;
 const dimensions=[elapsed&&'time',inputs&&'inputs',traits&&'profile',context&&'context'].filter(Boolean);
 return {inputs,assumptions,elapsed,dimensions,mixed:dimensions.length>1};
}
