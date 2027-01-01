import {bacValue} from './units.mjs';

import {domains} from '../session/workspace.mjs';
export {domains};
export const responseGroup=key=>Math.max(0,domains.findIndex(([,keys])=>keys.includes(key)));

// Keep scales in the same units as the plotted samples. The minimum visible
// ethanol range is defined in g/dL, even when the display is in g/L or ‰.
export function concentrationScales(points,presentation){
 let bac=.001,caf=.1;
 for(const point of points){
  if(point.bacGdL>bac)bac=point.bacGdL;
  if(point.caffeineMgL>caf)caf=point.caffeineMgL;
 }
 return {bacGdL:bacValue(bac,presentation)*1.1,caffeineMgL:caf*1.1};
}

// Form connected components of the actual button hit areas. First clamp both
// ends to the rendered strip. Equal start times retain their original order.
export function groupIntakes(doses,start,end,pixels,target){
 if(pixels<=0||target<=0||end<=start)return [];
 const groups=[],size=Math.min(pixels,target);
 const sorted=[...doses].sort((a,b)=>a.startTimeH-b.startTimeH);
 sorted.forEach((dose,index)=>{
  const time=dose.startTimeH;
  if(time<start||time>end)return;
  const centre=(time-start)*pixels/(end-start);
  const left=Math.max(0,Math.min(pixels-size,centre-size/2));
  const last=groups.at(-1),entry={dose,number:index+1};
  if(last&&left<last.right+3){
   last.entries.push(entry);
   last.right=left+size;
   last.left=(last.first+left)/2;
  }else groups.push({first:left,left,right:left+size,size,entries:[entry]});
 });
 return groups;
}
