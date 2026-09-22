const assert = require('node:assert/strict');
// Protocol model only: Azure atomic insert/conflict and Merge, not a live store.
const inert = {key_id:'fixture', revoked_at:'revoked', consumed_audio_seconds:0};
const live = {...inert, revoked_at:null, consumed_audio_seconds:7, extension:'preserve'};
function sequences(a,b){if(!a.length)return[b];if(!b.length)return[a];return [...sequences(a.slice(1),b).map(x=>[a[0],...x]),...sequences(a,b.slice(1)).map(x=>[b[0],...x])];}
let count=0;
for(const initial of [undefined, live]) {
 for(const order of sequences(['create'],['revoke-insert','revoke-merge'])) {
  let row=initial && {...initial}; let conflict=false;
  for(const op of order){
   if(op==='create'){if(!row)row={...live};}
   if(op==='revoke-insert'){conflict=!!row;if(!row)row={...inert};}
   if(op==='revoke-merge'&&conflict){row.revoked_at='revoked';}
  }
  assert.equal(row.revoked_at,'revoked');
  const consumed=row.consumed_audio_seconds;
  // Worker consumption merge arriving after revocation cannot clear the fence.
  row={...row,consumed_audio_seconds:consumed+2};
  assert.equal(row.revoked_at,'revoked');
  if(initial){assert.equal(row.extension,'preserve');assert.equal(row.consumed_audio_seconds,9);}
  count++;
 }
}
console.log(`PASS: ${count} create/revoke interleavings retain revocation and consumption; protocol model only`);
