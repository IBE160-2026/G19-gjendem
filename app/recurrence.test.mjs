import test from 'node:test';
import assert from 'node:assert/strict';
import {addTask,addSeries,readState,readTasks,resolveTasks,shiftDate,changeTask,stopSeries,archiveCompleted,pastSummary,storageKey,conflictingIds} from './model.js';
const memory=()=>{let value=null;return {getItem:key=>key===storageKey?value:null,setItem:(_,next)=>{value=next;}};};
const template={id:'series',title:'Trening',description:'Husk vann',date:'2026-01-31',category:'Ellers',start:'09:00',end:'10:00'};
const range=(from,to=from)=>[{from,to}];
const at=(store,date)=>readTasks(store,range(date)).find(t=>t.recurrence?.originalDate===date);
const dates=(store,from,to)=>readTasks(store,range(from,to)).map(t=>t.date);

test('four intervals use calendar dates across DST, years and leap boundaries',()=>{
  for(const [frequency,start,end,expected] of [
    ['daily','2026-03-28','2026-03-30',['2026-03-28','2026-03-29','2026-03-30']],
    ['weekly','2026-10-18','2026-11-01',['2026-10-18','2026-10-25','2026-11-01']],
    ['fortnightly','2026-12-25','2027-01-22',['2026-12-25','2027-01-08','2027-01-22']],
    ['monthly','2024-01-31','2024-04-30',['2024-01-31','2024-02-29','2024-03-31','2024-04-30']],
    ['monthly','2026-01-31','2026-03-31',['2026-01-31','2026-02-28','2026-03-31']],
    ['monthly','2024-02-29','2025-02-28',['2024-02-29','2024-03-29','2024-04-29','2024-05-29','2024-06-29','2024-07-29','2024-08-29','2024-09-29','2024-10-29','2024-11-29','2024-12-29','2025-01-29','2025-02-28']]
  ]) {
    const storage=memory();addSeries(storage,{...template,date:start},frequency);
    assert.deepEqual(dates(storage,start,end),expected);
    assert.ok(readTasks(storage,range(start,end)).every(t=>t.start==='09:00' && t.end==='10:00'));
  }
});
test('far-future queries jump directly, are read-only, stable and deduplicated',()=>{
  const storage=memory();addSeries(storage,template,'daily');const before=storage.getItem(storageKey);
  const first=readTasks(storage,range('2080-06-01','2080-06-30'));
  assert.equal(first.length,30);assert.deepEqual(first,readTasks(storage,[...range('2080-06-01','2080-06-30'),...range('2080-06-01')]));
  assert.equal(storage.getItem(storageKey),before);assert.equal(readState(storage).series.length,1);assert.equal(readState(storage).tasks.length,0);
  assert.throws(()=>readTasks(storage,range('2026-01-01','2080-01-01')));
});
test('substantial exception history uses lookup rather than repeated linear searches',()=>{
  const storage=memory();addSeries(storage,{...template,date:'2000-01-01'},'daily');
  const state=readState(storage), series=state.series[0], size=6000;
  series.exceptions=Array.from({length:size},(_,i)=>{
    const date=shiftDate(series.task.date,i);
    return {originalDate:date,edited:false,task:{...series.task,id:`occurrence:series:${date}`,date,completed:i<size-1}};
  });
  storage.setItem(storageKey,JSON.stringify(state));const saved=storage.getItem(storageKey);
  const find=Array.prototype.find;
  let historySearchSteps=0;
  Array.prototype.find=function(predicate,thisArg) {
    if(this.length!==size || !this[0]?.originalDate)return find.call(this,predicate,thisArg);
    return find.call(this,(value,index,array)=>{assert.ok(++historySearchSteps<=size*3,'history lookup work must remain linear');return predicate.call(thisArg,value,index,array);});
  };
  try {
    const resolved=resolveTasks(state,range('2026-11-01','2026-11-29'));
    assert.equal(resolved.filter(t=>t.completed).length,size-1);
    const total=(Date.UTC(2026,10,29)-Date.UTC(2000,0,1))/86400000;
    assert.deepEqual(pastSummary(storage,new Date(2026,10,29)),{count:total-size+1,earliest:shiftDate('2000-01-01',size-1),hasSeries:true});
    assert.equal(storage.getItem(storageKey),saved);
  } finally {Array.prototype.find=find;}
});
test('explicit conflict dates project recurrence without widening the visible preview',()=>{
  const storage=memory();addSeries(storage,template,'daily');addTask(storage,{...template,id:'later',date:'2030-01-01'});
  addSeries(storage,{...template,id:'moved',date:'2031-01-01'},'daily');
  changeTask(storage,'occurrence:moved:2031-01-01',{date:'2030-01-02'});
  const state=readState(storage), preview=resolveTasks(state,range('2026-11-01','2026-11-29'));
  assert.equal(preview.filter(t=>t.date==='2030-01-01').length,1);
  const inputs=resolveTasks(state,range('2026-11-01','2026-11-29'),['2030-01-01','2030-01-02']);
  assert.ok(conflictingIds(inputs).has('later'));
  assert.ok(conflictingIds(inputs).has('occurrence:moved:2031-01-01'));
  assert.equal(preview.filter(t=>t.date==='2030-01-01').length,1);
});
test('moving, editing and deleting only one stable identity never restores its original slot',()=>{
  const storage=memory();addSeries(storage,template,'weekly');
  const first=at(storage,'2026-01-31');
  changeTask(storage,first.id,{date:'2030-03-01',title:'Flyttet'},first);
  const moved=readTasks(storage,range('2026-01-31','2026-02-07'));
  assert.equal(moved.filter(t=>t.date==='2026-01-31').length,0);assert.equal(moved.find(t=>t.id===first.id).date,'2030-03-01');
  assert.equal(at(storage,'2026-02-07').title,template.title);
  changeTask(storage,first.id,null,moved.find(t=>t.id===first.id));
  assert.equal(readTasks(storage,range('2030-03-01')).some(t=>t.id===first.id),false);
  assert.equal(at(storage,'2026-01-31'),undefined);
});
test('stop retains history, today, completed and edited future; reopen retained completion',()=>{
  const storage=memory();addSeries(storage,{...template,date:'2026-11-27'},'daily');
  const completed=at(storage,'2026-11-30');changeTask(storage,completed.id,{completed:true},completed);
  const edited=at(storage,'2026-12-01');changeTask(storage,edited.id,{title:'Egen'},edited);
  const toggled=at(storage,'2026-12-02');changeTask(storage,toggled.id,{completed:true},toggled);changeTask(storage,toggled.id,{completed:false});
  stopSeries(storage,'series',at(storage,'2026-11-29'),new Date(2026,10,29,12));
  assert.deepEqual(dates(storage,'2026-11-27','2026-12-04').sort(),['2026-11-27','2026-11-28','2026-11-29','2026-11-30','2026-12-01']);
  archiveCompleted(storage);const archived=at(storage,'2026-11-30');assert.equal(archived.archived,true);
  changeTask(storage,archived.id,{completed:false},archived);
  assert.equal(at(storage,'2026-11-30').completed,false);assert.equal(at(storage,'2026-11-30').archived,false);
  assert.equal(at(storage,'2026-12-02'),undefined);assert.equal(at(storage,'2027-01-01'),undefined);
  assert.throws(()=>stopSeries(storage,'series'),{code:'conflict'});
});
test('exact past totals include ancient virtual occurrences, moved/deleted exceptions and stop',()=>{
  const storage=memory();addSeries(storage,{...template,date:'2000-01-01'},'daily');
  const now=new Date(2026,10,29,12), expected=(Date.UTC(2026,10,29)-Date.UTC(2000,0,1))/86400000;
  assert.equal(pastSummary(storage,now).count,expected);
  changeTask(storage,at(storage,'2001-01-01').id,null);
  changeTask(storage,at(storage,'2002-01-01').id,{completed:true});
  changeTask(storage,at(storage,'2003-01-01').id,{date:'2030-01-01'});
  changeTask(storage,at(storage,'2031-01-01').id,{date:'2026-11-01'});
  assert.equal(pastSummary(storage,now).count,expected-2);
  stopSeries(storage,'series',at(storage,'2026-11-29'),now);
  assert.equal(pastSummary(storage,now).count,expected-2);
});
test('oldest pending date skips resolved initial slots without losing exact totals',()=>{
  const storage=memory();addSeries(storage,{...template,date:'2026-11-01'},'daily');
  changeTask(storage,at(storage,'2026-11-01').id,{completed:true});
  changeTask(storage,at(storage,'2026-11-02').id,null);
  changeTask(storage,at(storage,'2026-11-03').id,{date:'2027-01-01'});
  assert.deepEqual(pastSummary(storage,new Date(2026,10,29)),{count:25,earliest:'2026-11-04',hasSeries:true});
});
test('stale occurrence edit, deletion and stop fail without overwriting latest data',()=>{
  const storage=memory();addSeries(storage,template,'weekly');const old=at(storage,template.date);
  changeTask(storage,old.id,{title:'Ny'});const before=storage.getItem(storageKey);
  for(const patch of [{completed:true},null,{title:'Gammel'}])assert.throws(()=>changeTask(storage,old.id,patch,old),{code:'conflict'});
  assert.throws(()=>stopSeries(storage,'series',old),{code:'conflict'});assert.equal(storage.getItem(storageKey),before);
  const next=at(storage,'2026-02-07');stopSeries(storage,'series',at(storage,template.date),new Date(2026,0,31));
  assert.throws(()=>changeTask(storage,next.id,{completed:true},next),{code:'conflict'});
});
test('all recurring writes are atomic on quota failure and preserve unrelated fields',()=>{
  const storage=memory();storage.setItem(storageKey,JSON.stringify({version:1,tasks:[],customCategories:[{name:'Sport',color:'#123456'}],futureField:{keep:true}}));
  const fail={getItem:storage.getItem,setItem:()=>{throw Error('quota');}};
  const initial=storage.getItem(storageKey);assert.throws(()=>addSeries(fail,template,'daily'),/quota/);assert.equal(storage.getItem(storageKey),initial);
  addSeries(storage,template,'daily');const current=at(storage,template.date);const before=storage.getItem(storageKey);
  for(const action of [()=>changeTask(fail,current.id,{completed:true},current),()=>changeTask(fail,current.id,null,current),()=>stopSeries(fail,'series',current),()=>archiveCompleted(fail)])assert.throws(action,/quota/);
  assert.equal(storage.getItem(storageKey),before);assert.deepEqual(readState(storage).futureField,{keep:true});
  addTask(storage,{...template,id:'single'});assert.equal(conflictingIds(readTasks(storage,range(template.date))).size,2);
});
test('invalid or corrupt recurring data is rejected without replacing saved data',()=>{
  const storage=memory();
  for(const task of [{...template,date:''},{...template,start:'11:00'},{...template,completed:true}])assert.throws(()=>addSeries(storage,task,'daily'));
  assert.throws(()=>addSeries(storage,template,'yearly'));addSeries(storage,template,'daily');
  const valid=readState(storage);
  for(const alter of [s=>s.frequency='yearly',s=>s.exceptions.push({originalDate:'bad',task:null,edited:false}),s=>s.stoppedAfter='2026-02-30',s=>s.exceptions=null]) {
    const data=structuredClone(valid);alter(data.series[0]);storage.setItem(storageKey,JSON.stringify(data));const before=storage.getItem(storageKey);
    assert.throws(()=>readTasks(storage));assert.throws(()=>addTask(storage,{...template,id:'single'}));assert.equal(storage.getItem(storageKey),before);
  }
});
