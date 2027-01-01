// Optional, independently versioned presentation record. Only named controls are
// portable. A loaded project never inherits a reference pin or starts the clock.
export const domains=[
 ['Functional',['wakefulActivation','inhibitoryControlLoss','dividedAttentionLoad']],
 ['Subjective',['perceivedControl','confidencePerformanceMismatch','continuationPressure']]
];
export const defaultPlotView={start:0,width:6,fit:false};
const measures=new Set(domains.flatMap(([,keys])=>keys));
export function portableWorkspace(value){
 const v=value?.version===1?value:null;
 const plot=v?.plot;
 const valid=Number.isFinite(plot?.start)&&plot.start>=0&&plot.start<=8760&&
  Number.isFinite(plot.width)&&plot.width>=0.001&&plot.width<=8760&&typeof plot.fit==='boolean';
 return {
  version:1,
  tab:v?.tab==='experience'?'experience':'exposure',
  exposure:v?.exposure==='caffeineMgL'?'caffeineMgL':'bacGdL',
  experience:measures.has(v?.experience)?v.experience:'wakefulActivation',
  plot:valid?{start:plot.start,width:plot.width,fit:plot.fit,...(plot.hold===true?{hold:true}:{})}:{...defaultPlotView}
 };
}

export function workspaceNotice(saved,restored){
 if(saved==null)return '';
 if(saved.version!==1)return 'The saved workspace version is unavailable. Showing the default plots.';
 const issues=[];
 if(saved.tab!=null&&saved.tab!==restored.tab)issues.push('plot family');
 if(saved.experience!=null&&saved.experience!==restored.experience)issues.push('response (using Wakeful activation)');
 if(saved.exposure!=null&&saved.exposure!==restored.exposure)issues.push('concentration (using Blood alcohol)');
 if(saved.plot!=null&&['start','width','fit'].some(k=>saved.plot[k]!==restored.plot[k]))issues.push('plot window');
 return issues.length?'Some saved selections were unavailable. Defaults applied for '+issues.join(', ')+'.':'';
}
