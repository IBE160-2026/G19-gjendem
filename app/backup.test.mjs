import test from 'node:test';
import assert from 'node:assert/strict';
import {addTask,addSeries,changeTask,stopSeries,editCategory,readState,resolveTasks} from './model.js';
import {defaultAppearance,saveAppearance} from './appearance-state.js';
import {exportBackup,parseBackup,replacement,readBackupFile,maxBackupBytes} from './backup.js';
import {taskKey,appearanceKey,journalKey,snapshot,replaceSaved,recover,journal,assertWritable} from './restore-storage.js';
const locks={request:async(name,operation)=>operation()};
const memory=()=>{const data=new Map();let writes=0,fail=new Set();return {data,getItem:key=>data.get(key)??null,setItem(key,value){if(fail.has(++writes))throw new DOMException('quota','QuotaExceededError');data.set(key,value);},removeItem(key){if(fail.has(++writes))throw new DOMException('quota','QuotaExceededError');data.delete(key);},failAt(...steps){writes=0;fail=new Set(steps);}};};
const task=(id,date='2026-01-31')=>({id,title:'Fiktiv '+id,date,category:'Ellers',description:'Æøå\n<script>tekst</script>'});
async function fixture() {
 const storage=memory();addTask(storage,{...task('done'),completed:true,archived:true,compatible:{note:1}});addTask(storage,task('undated',''));
 addSeries(storage,task('series'),'monthly');changeTask(storage,'occurrence:series:2026-02-28',{title:'Flyttet',date:'2026-03-01'});changeTask(storage,'occurrence:series:2026-03-31',null);changeTask(storage,'occurrence:series:2026-04-30',{completed:true});stopSeries(storage,'series',undefined,new Date(2026,1,1));editCategory(storage,'Ellers','Annet','#123456');
 for(const [frequency,edited,completed,deleted] of [
  ['daily','2026-01-02','2026-01-03','2026-01-04'],
  ['weekly','2026-01-08','2026-01-15','2026-01-22'],
  ['fortnightly','2026-01-15','2026-01-29','2026-02-12']
 ]){
  addSeries(storage,task(frequency,'2026-01-01'),frequency);
  changeTask(storage,'occurrence:'+frequency+':'+edited,{title:'Beholdt '+frequency,date:'2026-03-01'});
  changeTask(storage,'occurrence:'+frequency+':'+completed,{completed:true});
  changeTask(storage,'occurrence:'+frequency+':'+deleted,null);
  stopSeries(storage,frequency,undefined,new Date(2026,0,1));
 }
 // A generated 2×2 JPEG fixture, not user data.
 const jpeg='data:image/jpeg;base64,'+'/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAMCAgMCAgMDAwMEAwMEBQgFBQQEBQoHBwYIDAoMDAsKCwsNDhIQDQ4RDgsLEBYQERMUFRUVDA8XGBYUGBIUFRT/2wBDAQMEBAUEBQkFBQkUDQsNFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBT/wAARCAACAAIDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD8qqKKKAP/2Q==';
 saveAppearance(storage,{...defaultAppearance,image:jpeg,gridImage:jpeg},null);storage.setItem('unrelated','secret');return storage;
}
test('finite definitions, unknown compatible fields, tombstones, retained completions and photos round-trip',async()=>{
 const source=await fixture(),before=[...source.data],text=await exportBackup(source,locks),backup=await parseBackup(text);
 assert.deepEqual([...source.data],before);assert.equal(text.includes('secret'),false);
 assert.deepEqual(backup.state.series.map(s=>s.frequency),['monthly','daily','weekly','fortnightly']);
 for(const series of backup.state.series){assert.ok(series.stoppedAfter);assert.equal(series.exceptions.filter(e=>e.retained).length,2);assert.ok(series.exceptions.some(e=>e.task===null));}
 for(const populated of [false,true]) {
 const target=memory();if(populated)addTask(target,task('old'));await replaceSaved(target,locks,snapshot(target),replacement(backup));
 assert.deepEqual(readState(target),readState(source));assert.equal(target.getItem(appearanceKey),source.getItem(appearanceKey));assert.equal(target.getItem(journalKey),null);
 assert.deepEqual(resolveTasks(readState(target),[{from:'2026-01-01',to:'2026-12-31'}]),resolveTasks(readState(source),[{from:'2026-01-01',to:'2026-12-31'}]));
 }
});
test('invalid current data never becomes an empty export, but valid replacement repairs it',async()=>{
 const store=memory();store.setItem(taskKey,'broken');await assert.rejects(exportBackup(store,locks),/Kunne ikke lese/);
 const backup=await parseBackup(await exportBackup(memory(),locks));await replaceSaved(store,locks,snapshot(store),replacement(backup));assert.deepEqual(readState(store).tasks,[]);
});
test('foreign/version/schema/JPEG/oversized/unreadable files reject without writes',async()=>{
 const store=memory(),valid=JSON.parse(await exportBackup(store,locks));
 for(const value of ['broken',{}, {...valid,app:'foreign'}, {...valid,state:{version:1,tasks:[{}]}},{...valid,appearance:{...defaultAppearance,image:'data:image/jpeg;base64,AAAA'}}])await assert.rejects(parseBackup(typeof value==='string'?value:JSON.stringify(value)));
 await assert.rejects(parseBackup(JSON.stringify({...valid,version:2})),/versjonen/);
 await assert.rejects(readBackupFile({size:maxBackupBytes+1,text(){throw Error('must not read');}}),/stor/);
 await assert.rejects(readBackupFile({size:1,text(){throw Error('io');}}),/lese filen/);assert.equal(store.data.size,0);
});
test('quota at journal, tasks, appearance or commit restores byte-identical before-image',async()=>{
 for(let step=1;step<=4;step++) {
  const store=memory();store.setItem(taskKey,'old task bytes');store.setItem(appearanceKey,'old appearance bytes');const old=snapshot(store);store.failAt(step);
  await assert.rejects(replaceSaved(store,locks,old,{tasks:'new',appearance:'new'}));assert.deepEqual(snapshot(store),old);assert.equal(store.getItem(journalKey),null);
 }
});
test('rollback failures retain journal, block normal writes and retry recovers nulls too',async()=>{
 for(const populated of [false,true])for(const step of [5,6,7,8,9]) {
  const store=memory();if(populated){store.setItem(taskKey,'old populated tasks Æøå');store.setItem(appearanceKey,'old populated appearance #123456');}
  const old=snapshot(store);store.failAt(4,step);
  await assert.rejects(replaceSaved(store,locks,old,{tasks:'new differing tasks',appearance:'new differing appearance'}));assert.deepEqual(journal(store),{version:1,...old});assert.ok(store.getItem(journalKey));assert.throws(()=>assertWritable(store));
  store.failAt();assert.equal(recover(store),true);assert.deepEqual(snapshot(store),old);
 }
});
test('interrupted transaction journals retain old pair; startup recovers; malformed journal never writes',()=>{
 for(const changed of [0,1,2]) {
  const store=memory();store.setItem(taskKey,'before');const old=snapshot(store);store.setItem(journalKey,JSON.stringify({version:1,...old}));
  if(changed>0)store.setItem(taskKey,'after');if(changed>1)store.setItem(appearanceKey,'after');
  assert.equal(journal(store).tasks,old.tasks);assert.equal(journal(store).appearance,old.appearance);recover(store);assert.deepEqual(snapshot(store),old);
 }
 const store=memory();store.setItem(journalKey,'{"version":1}');const before=[...store.data];assert.throws(()=>recover(store));assert.deepEqual([...store.data],before);
});
test('stale previews, drafts and missing locks reject unchanged; locks have fixed order',async()=>{
 const store=memory(),before=snapshot(store);store.setItem(appearanceKey,'changed');const current=[...store.data];
 await assert.rejects(replaceSaved(store,locks,before,{}),/endret siden/);assert.deepEqual([...store.data],current);
 await assert.rejects(replaceSaved(store,locks,snapshot(store),{},()=>false),/utkast/);
 await assert.rejects(replaceSaved(store,null,snapshot(store),{}),/Web Locks/);
 const order=[];await replaceSaved(store,{request:async(name,op)=>{order.push(name);return op();}},snapshot(store),{tasks:null,appearance:null});assert.deepEqual(order,['smart-todo-save','smart-todo-appearance']);
});

test('rollback frees both stores before restoring a capacity-limited before-image',async()=>{
 const data=new Map(),capacity=1300;let commitFailure=true;
 const store={getItem:key=>data.get(key)??null,setItem(key,value){const next=new Map(data);next.set(key,value);if([...next.values()].reduce((n,v)=>n+v.length,0)>capacity)throw new DOMException('full','QuotaExceededError');data.set(key,value);},removeItem(key){if(key===journalKey&&commitFailure){commitFailure=false;throw new DOMException('full','QuotaExceededError');}data.delete(key);}};
 store.setItem(taskKey,'t'.repeat(500));store.setItem(appearanceKey,'a'.repeat(10));const before=snapshot(store);
 await assert.rejects(replaceSaved(store,locks,before,{tasks:'n'.repeat(10),appearance:'i'.repeat(500)}));assert.deepEqual(snapshot(store),before);
});
test('reserved recurrence metadata and non-encodable series identities reject on import',async()=>{
 const valid=JSON.parse(await exportBackup(memory(),locks));
 await assert.rejects(parseBackup(JSON.stringify({...valid,state:{version:1,tasks:[{...task('normal'),completed:false,recurrence:{seriesId:'fake',originalDate:'2026-01-01'}}]}})));
 const store=memory();addSeries(store,task('series'),'monthly');const state=readState(store);state.series[0].id='\ud800';
 await assert.rejects(parseBackup(JSON.stringify({...valid,state})));
});

test('UTF-8 Norwegian text at the file limit exports and imports consistently',async()=>{
 const store=memory();addTask(store,{...task('utf8'),compatible:''});const state=readState(store);
 const bytes=text=>new TextEncoder().encode(text).length;
 const base=bytes(await exportBackup(store,locks));
 const fill=length=>'Æøå'.repeat(Math.floor(length/6))+'x'.repeat(length%6);
 for(const size of [maxBackupBytes-1,maxBackupBytes]){
  state.tasks[0].compatible=fill(size-base);store.setItem(taskKey,JSON.stringify(state));
  const text=await exportBackup(store,locks);assert.equal(bytes(text),size);assert.ok(text.length<size);
  const parsed=await parseBackup(text);assert.equal(parsed.state.tasks[0].compatible,state.tasks[0].compatible);
  const file={size,text:async()=>text};assert.equal((await readBackupFile(file)).state.tasks[0].compatible,state.tasks[0].compatible);
  if(size===maxBackupBytes)await assert.rejects(parseBackup(text+' '),/stor/);
 }
 state.tasks[0].compatible=fill(maxBackupBytes+1-base);store.setItem(taskKey,JSON.stringify(state));
 const before=snapshot(store);await assert.rejects(exportBackup(store,locks),/stor/);assert.deepEqual(snapshot(store),before);
});
