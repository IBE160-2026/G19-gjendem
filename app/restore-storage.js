// All browser consumers read this immutable-generation pair, never live storage.
export const taskKey='smart-todo.v1',appearanceKey='smart-todo.appearance.v1',journalKey='smart-todo.restore.v1';
let pair=null,publishedPair=null,activeStorage=null,activeLocks=null,writing=false;
export const calendarStorage={
 getItem(key){if(!pair)throw Error('Kalenderen er ikke klar.');if(key===journalKey)return null;return key===taskKey?pair.tasks:key===appearanceKey?pair.appearance:null;},
 setItem(key,value){if(!writing)throw Error('Lagring krever kalenderlåsen.');activeStorage.setItem(key,value);pair={...pair,[key===taskKey?'tasks':'appearance']:value};}
};
export function journal(storage){
 const raw=storage.getItem(journalKey);if(raw===null)return null;
 let value;try{value=JSON.parse(raw);}catch{throw Error('Gjenopprettingsloggen er skadet. Ingen data er endret.');}
 if(!value||value.version!==1||!Object.hasOwn(value,'tasks')||!Object.hasOwn(value,'appearance')||![value.tasks,value.appearance].every(v=>v===null||typeof v==='string'))throw Error('Gjenopprettingsloggen er skadet. Ingen data er endret.');
 return value;
}
export function assertWritable(storage){if(storage.getItem(journalKey)!==null)throw Error('Gjenoppretting må fullføres før du kan lagre. Last siden på nytt for å prøve igjen.');}
export function snapshot(storage){assertWritable(storage);return {tasks:storage.getItem(taskKey),appearance:storage.getItem(appearanceKey)};}
const put=(storage,key,value)=>value===null?storage.removeItem(key):storage.setItem(key,value);
export function recover(storage){
 const before=journal(storage);if(!before)return false;
 // Free both replaceable values first: old tasks plus new images may exceed quota.
 // The journal remains the authoritative before-image throughout every failure.
 storage.removeItem(taskKey);storage.removeItem(appearanceKey);
 put(storage,taskKey,before.tasks);put(storage,appearanceKey,before.appearance);
 storage.removeItem(journalKey);return true;
}
export function withCalendarLocks(locks,operation){return locks.request('smart-todo-save',()=>locks.request('smart-todo-appearance',operation));}
function publish(storage,key=null,source='local'){
 if(storage!==activeStorage)return;
 pair=Object.freeze(snapshot(storage));
 const changed=[taskKey,appearanceKey].filter(key=>pair[key===taskKey?'tasks':'appearance']!==publishedPair?.[key===taskKey?'tasks':'appearance']);
 publishedPair=pair;
 if(changed.length)window.dispatchEvent(new CustomEvent('saved-state',{detail:{key:changed.length===1?changed[0]:null,changed,source}}));
}
export async function initializeStorage(storage,locks,initialize){
 activeStorage=storage;activeLocks=locks;
 const start=()=>{if(locks)recover(storage);else assertWritable(storage);pair=Object.freeze(snapshot(storage));publishedPair=pair;initialize();};
 return locks?withCalendarLocks(locks,start):start();
}
export async function refreshStorage(key=null){
 const refresh=()=>{if(activeLocks)recover(activeStorage);else assertWritable(activeStorage);publish(activeStorage,key,'external');};
 return activeLocks?withCalendarLocks(activeLocks,refresh):refresh();
}
export async function calendarWrite(operation){
 const write=()=>{
  try{if(activeLocks)recover(activeStorage);else assertWritable(activeStorage);}
  catch(failure){window.dispatchEvent(new CustomEvent('recovery-failed',{detail:failure}));throw failure;}
  pair=Object.freeze(snapshot(activeStorage));writing=true;
  try{return operation();}finally{writing=false;publish(activeStorage);}
 };
 return activeLocks?withCalendarLocks(activeLocks,write):write();
}
export async function replaceSaved(storage,locks,expected,next,canApply=()=>true){
 if(!locks)throw Error('Trygg gjenoppretting krever en nettleser med Web Locks, for eksempel nyere Edge eller Chrome. Du kan fortsatt laste ned og forhåndsvise.');
 return withCalendarLocks(locks,()=>{
  assertWritable(storage);
  if(!canApply())throw Error('Lagre eller avbryt åpne utkast og vent til bildene er ferdige før du erstatter kalenderen.');
  const current=snapshot(storage);
  if(current.tasks!==expected.tasks||current.appearance!==expected.appearance)throw Error('Kalenderen er endret siden forhåndsvisningen. Velg filen på nytt.');
  storage.setItem(journalKey,JSON.stringify({version:1,...current}));
  try{
   put(storage,taskKey,next.tasks);put(storage,appearanceKey,next.appearance);storage.removeItem(journalKey);
  }catch(failure){
   try{recover(storage);}catch{throw Object.assign(Error('Gjenoppretting ble avbrutt, og tidligere data kunne ikke hentes tilbake. Lagring er sperret. Frigjør plass og last siden på nytt for å prøve igjen.'),{code:'recovery'});}
   publish(storage);
   if(failure.name==='QuotaExceededError')throw Error('Ikke nok lagringsplass. Den tidligere kalenderen er beholdt. Frigjør plass og prøv igjen.');
   throw Error('Kunne ikke lagre sikkerhetskopien. Den tidligere kalenderen er beholdt. Prøv igjen.');
  }
  publish(storage);
 });
}
