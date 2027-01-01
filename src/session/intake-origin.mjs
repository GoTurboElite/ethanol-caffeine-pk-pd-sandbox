// Origin belongs to the session, never to the numerical solver input. A reviewed
// record retains its origin when paused. Only a separate, live clock can say Now.
export function intakeOrigin(presentation,doses){
 const read=field=>{
  const ids=presentation[field];
  if(ids==null)return new Set();
  if(!Array.isArray(ids)||ids.length>256||ids.some(id=>typeof id!=='string'))throw Error('Invalid intake origin list.');
  return new Set(ids);
 };
 const examples=read('exampleDoseIds'),records=read('recordedDoseIds');
 const exampleDoseIds=[],recordedDoseIds=[];
 for(const {id} of doses){
  if(examples.has(id))exampleDoseIds.push(id);
  else if(records.has(id))recordedDoseIds.push(id);
 }
 return {exampleDoseIds,recordedDoseIds};
}
