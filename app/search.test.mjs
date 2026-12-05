import test from 'node:test';
import assert from 'node:assert/strict';
import {searchTasks,searchSeriesMonth,readState,storageKey,addSeries,changeTask,stopSeries} from './model.js';
const task=(id,title='Søk æøå',date='2020-01-01')=>({id,title,date,category:'Jobb'});
const options={today:'2026-12-05'};
const memory=()=>{let raw=JSON.stringify({version:1,tasks:[]});return {getItem:key=>key===storageKey?raw:null,setItem:(_,v)=>raw=v};};
test('literal NFC case-insensitive title/description matches include undated archived records',()=>{
 const state={tasks:[task('a','Åse [.*]',''),{...task('b','Other','2090-01-01'),description:'BLÅBÆR',completed:true,archived:true}]};
 assert.equal(searchTasks(state,'  A\u030ase [.*] ')[0].id,'a');assert.equal(searchTasks(state,'blåbær')[0].id,'b');
 assert.equal(searchTasks(state,'blåbær',{unfinishedOnly:true}).length,0);assert.deepEqual(searchTasks(state,'  '),[]);assert.deepEqual(searchTasks(state,'none'),[]);
});
test('distant series and nearest dates use bounded slots, ties prefer future',()=>{
 const state={tasks:[],series:[{id:'a',task:task('a','Find','9998-01-01'),frequency:'daily',exceptions:[]},{id:'b',task:task('b','Find','2026-12-01'),frequency:'fortnightly',exceptions:[]}]};
 const result=searchTasks(state,'find',{today:'2026-12-08'});assert.equal(result[0].nearestDate,'9998-01-01');assert.equal(result[1].nearestDate,'2026-12-15');
 assert.equal(searchSeriesMonth(state,'a','find','9998-01').dated.length,31);
});
test('changed matching exceptions, deletion, undated and stopped-away slots retain effective identities',()=>{
 const store=memory();addSeries(store,task('s','template','2026-12-01'),'daily');
 changeTask(store,'occurrence:s:2026-12-01',{title:'Needle',date:'2040-02-03'});
 changeTask(store,'occurrence:s:2026-12-02',{title:'Needle',date:''});
 changeTask(store,'occurrence:s:2026-12-03',null);
 changeTask(store,'occurrence:s:2026-12-06',{completed:true});changeTask(store,'occurrence:s:2026-12-06',{completed:false});
 stopSeries(store,'s',undefined,new Date(2026,11,5));const before=store.getItem(storageKey);const state=readState(store);
 const root=searchTasks(state,'needle',options)[0];assert.equal(root.nearestDate,'2040-02-03');assert.equal(root.undated,true);
 assert.deepEqual(searchSeriesMonth(state,'s','needle','2040-02').dated.map(t=>t.id),['occurrence:s:2026-12-01']);
 assert.equal(searchSeriesMonth(state,'s','needle','2040-02').undated[0].id,'occurrence:s:2026-12-02');
 assert.deepEqual(searchSeriesMonth(state,'s','template','2026-12').dated.map(t=>t.date),['2026-12-04','2026-12-05']);
 assert.equal(store.getItem(storageKey),before);
});
test('all completed, deleted or changed slots cannot create phantom groups',()=>{
 for(const change of [{completed:true},null,{title:'Other'}]){
 const store=memory();addSeries(store,task('s','Needle','2026-12-05'),'daily');changeTask(store,'occurrence:s:2026-12-05',change);stopSeries(store,'s',undefined,new Date(2026,11,5));
 assert.equal(searchTasks(readState(store),'needle',{...options,unfinishedOnly:true}).length,0);
 assert.equal(searchTasks(readState(store),'needle',options).length,change?.completed?1:0);
 }
});
test('monthly clamping and exception-only histories stay finite and chronological',()=>{
 const store=memory();addSeries(store,task('s','Needle','2000-01-31'),'monthly');
 assert.equal(searchSeriesMonth(readState(store),'s','needle','2028-02').dated[0].date,'2028-02-29');
 changeTask(store,'occurrence:s:2000-01-31',{title:'Unique',date:'2030-04-20'});
 assert.equal(searchTasks(readState(store),'unique',options)[0].nearestDate,'2030-04-20');
 assert.equal(searchSeriesMonth(readState(store),'s','unique','2000-01').dated.length,0);
});
test('root ordering is Norwegian and stable; corrupt data is rejected without writes',()=>{
 const state={tasks:[task('z','Å'),task('b','Same'),task('a','Same'),task('x','Æ'),task('y','Ø')]};
 assert.deepEqual(searchTasks({...state,tasks:state.tasks.map(t=>({...t,description:'match'}))},'match').map(r=>r.id),['a','b','x','y','z']);
 const store=memory();store.setItem(storageKey,'{broken');assert.throws(()=>readState(store));assert.equal(store.getItem(storageKey),'{broken');
});
