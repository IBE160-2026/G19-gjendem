import {assertWritable} from './restore-storage.js';
export const categories = ['Jobb', 'Skole', 'Familie', 'Ellers'];
export const storageKey = 'smart-todo.v1';
export const holidayMinYear=1900, holidayMaxYear=2099;
export function norwegianHolidays(year) {
  const result=new Map();
  if(!Number.isInteger(year)||year<holidayMinYear||year>holidayMaxYear)return result;
  // Gregorian Easter: Oudin algorithm published by the US Naval Observatory.
  // https://aa.usno.navy.mil/faq/easter — all divisions use integer truncation.
  const div=(a,b)=>Math.trunc(a/b),c=div(year,100),n=year-19*div(year,19),k=div(c-17,25);
  let i=c-div(c,4)-div(c-k,3)+19*n+15;
  i-=30*div(i,30);
  i-=div(i,28)*(1-div(i,28)*div(29,i+1)*div(21-n,11));
  let j=year+div(year,4)+i+2-c+div(c,4);j-=7*div(j,7);
  const l=i-j,month=3+div(l+40,44),day=l+28-31*div(month,4);
  const add=(date,name)=>result.set(date,[...(result.get(date)||[]),name]);
  for(const [date,name] of [['01-01','Første nyttårsdag'],['05-01','Arbeidernes dag'],['05-17','Grunnlovsdagen'],['12-25','Første juledag'],['12-26','Andre juledag']])add(`${year}-${date}`,name);
  for(const [offset,name] of [[-3,'Skjærtorsdag'],[-2,'Langfredag'],[0,'Første påskedag'],[1,'Andre påskedag'],[39,'Kristi himmelfartsdag'],[49,'Første pinsedag'],[50,'Andre pinsedag']]) {
    const date=new Date(Date.UTC(year,month-1,day+offset));
    add(`${year}-${String(date.getUTCMonth()+1).padStart(2,'0')}-${String(date.getUTCDate()).padStart(2,'0')}`,name);
  }
  return result;
}
export function validTimes(start, end) {
  if ((start === undefined || start === '') && (end === undefined || end === '')) return true;
  return typeof start === 'string' && typeof end === 'string' &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(start) && /^([01]\d|2[0-3]):[0-5]\d$/.test(end) && start < end;
}
export function conflictingIds(tasks) {
  const timed = tasks.filter(t => t.start && t.end && !t.completed);
  const conflicts = new Set();
  for (let i = 0; i < timed.length; i++) for (let j = i + 1; j < timed.length; j++) {
    const a = timed[i], b = timed[j];
    if (a.date === b.date && a.start < b.end && b.start < a.end) { conflicts.add(a.id); conflicts.add(b.id); }
  }
  return conflicts;
}
export function byTime(a, b) {
  return (a.start || '99:99').localeCompare(b.start || '99:99') || a.title.localeCompare(b.title, 'nb');
}
export function pastUnfinishedTasks(tasks, now = new Date()) {
  const today = dateKey(now);
  return tasks.filter(task => task.date && task.date < today && !task.completed)
    .sort((a,b) => a.date.localeCompare(b.date) || byTime(a,b) || a.id.localeCompare(b.id));
}
export function upcomingGroups(tasks, now = new Date()) {
  const today = dateKey(now);
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7 - (now.getDay() + 6) % 7);
  const nextWeek = dateKey(monday);
  const result = {today: [], week: [], upcoming: []};
  for (const task of tasks) {
    if (task.archived || !task.date) continue;
    if (task.date === today) result.today.push(task);
    else if (task.date > today && task.date < nextWeek) result.week.push(task);
    else if (task.date >= nextWeek) result.upcoming.push(task);
  }
  for (const list of Object.values(result)) list.sort((a,b) => a.date.localeCompare(b.date) || byTime(a,b));
  return result;
}
export function dateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
export function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return y >= 1000 && y <= 9999 && dateKey(date) === value;
}
export function validateTask(task, names = categories) {
  return typeof task.id === 'string' && task.id.length > 0 &&
    typeof task.title === 'string' && task.title.trim().length > 0 && task.title.length <= 200 &&
    (validDate(task.date) || task.date === '') && (task.date !== '' || (!task.start && !task.end)) && names.includes(task.category) &&
    (task.description === undefined || typeof task.description === 'string') &&
    (task.archived === undefined || typeof task.archived === 'boolean') && (!task.archived || task.completed === true) &&
    (task.completed === undefined || typeof task.completed === 'boolean') && validTimes(task.start, task.end);
}
const defaultColors = ['#4a7fc5', '#b99a26', '#538759', '#a27c55'];
const categoryKey = name => name.normalize('NFKC').toLocaleLowerCase('nb-NO');
function categoryDefinitions(state) {
  return [...categories.map((id,i)=>({id,name:id,color:defaultColors[i]})),
    ...(state.customCategories ?? []).map(c=>({id:c.name,name:c.name,color:c.color}))]
    .map(c=>({...c,...(Object.hasOwn(state.categoryOverrides ?? {},c.id) ? state.categoryOverrides[c.id] : {})}));
}
export function readState(storage) {
  const raw = storage.getItem(storageKey);
  const data = raw === null ? {version:1, tasks:[]} : JSON.parse(raw);
  if (!data || data.version !== 1 || !Array.isArray(data.tasks)) throw new Error('Invalid saved data');
  const custom = data.customCategories === undefined ? [] : data.customCategories;
  if (!Array.isArray(custom) || !custom.every(c => c && typeof c.name === 'string' && c.name === c.name.trim() && c.name.length > 0 && c.name.length <= 40 && /^#[0-9a-f]{6}$/i.test(c.color))) throw new Error('Invalid categories');
  const names = [...categories, ...custom.map(c => c.name)];
  if (data.categoryOverrides !== undefined) {
    const overrides=data.categoryOverrides;
    if (!overrides || typeof overrides!=='object' || Array.isArray(overrides) || Object.entries(overrides).some(([id,c])=>!names.includes(id) || !c || typeof c.name!=='string' || c.name!==c.name.trim() || !c.name || c.name.length>40 || !/^#[0-9a-f]{6}$/i.test(c.color) || Object.keys(c).some(key=>!['name','color'].includes(key)))) throw new Error('Invalid category overrides');
  }
  const displayNames=categoryDefinitions(data).map(c=>categoryKey(c.name));
  if (new Set(displayNames).size!==displayNames.length) throw new Error('Duplicate categories');
  if (new Set(names.map(categoryKey)).size !== names.length || !data.tasks.every(t => t && validateTask(t, names)) || new Set(data.tasks.map(t=>t.id)).size !== data.tasks.length) throw new Error('Invalid saved data');
  validateSeries(data, names);
  return data;
}
export function readCategories(storage) {
  return categoryDefinitions(readState(storage));
}
export function editCategory(storage,id,name,color,expected) {
  const state=readState(storage), list=categoryDefinitions(state), current=list.find(c=>c.id===id);
  if (!current || (expected && JSON.stringify(current)!==JSON.stringify(expected))) throw new Error('Kategorien er endret i en annen fane. Avbryt og åpne listen på nytt.');
  name=name.trim();
  if (!name || name.length>40) throw new Error('Skriv et kategorinavn på 1–40 tegn.');
  if (list.some(c=>c.id!==id && categoryKey(c.name)===categoryKey(name))) throw new Error('En kategori med dette navnet finnes allerede.');
  if (!/^#[0-9a-f]{6}$/i.test(color)) throw new Error('Velg en gyldig farge.');
  assertWritable(storage); storage.setItem(storageKey,JSON.stringify({...state,categoryOverrides:{...state.categoryOverrides,[id]:{name,color}}}));
  return state.tasks;
}
export function readTasks(storage, ranges = []) { return resolveTasks(readState(storage), ranges); }
function writeTasks(storage, state, tasks) {
  assertWritable(storage); storage.setItem(storageKey, JSON.stringify({...state,tasks}));
  return tasks;
}
export function addCategory(storage, name, color) {
  const state = readState(storage);
  name = name.trim();
  const list=categoryDefinitions(state), names=list.map(c=>c.name);
  if (!name || name.length > 40) throw new Error('Skriv et kategorinavn på 1–40 tegn.');
  if (names.some(n=>categoryKey(n)===categoryKey(name))) throw new Error('En kategori med dette navnet finnes allerede.');
  if (!/^#[0-9a-f]{6}$/i.test(color)) throw new Error('Velg en gyldig farge.');
  let id=name;
  for(let suffix=2;list.some(c=>categoryKey(c.id)===categoryKey(id));suffix++) id=`${name.slice(0,30)}~${suffix}`;
  const next={...state,customCategories:[...(state.customCategories ?? []),{name:id,color}]};
  if(id!==name) next.categoryOverrides={...state.categoryOverrides,[id]:{name,color}};
  assertWritable(storage); storage.setItem(storageKey,JSON.stringify(next));
  return state.tasks;
}
export function addTask(storage, task) {
  const state = readState(storage);
  if (!validateTask(task,[...categories,...(state.customCategories ?? []).map(c=>c.name)])) throw new Error('Invalid task');
  if (state.tasks.some(t => t.id === task.id) || (state.series ?? []).some(s=>task.id.startsWith(occurrencePrefix(s.id)))) throw new Error('Duplicate task');
  return writeTasks(storage,state,[...state.tasks,task]);
}
export function monthDays(year, month) {
  const start = new Date(year, month, 1);
  const offset = (start.getDay() + 6) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  return Array.from({length: Math.ceil((offset + count) / 7) * 7}, (_, i) =>
    i < offset || i >= offset + count ? null : dateKey(new Date(year, month, i - offset + 1)));
}

export function changeTask(storage, id, change, expected) {
  const state = readState(storage), tasks = state.tasks;
  const series = (state.series ?? []).find(s=>id.startsWith(occurrencePrefix(s.id)));
  if (series) return changeOccurrence(storage, state, series, id, change, expected);
  const index = tasks.findIndex(task => task.id === id);
  if (index === -1 || (expected && JSON.stringify(tasks[index]) !== JSON.stringify(expected))) {
    const error = new Error('Task changed in another tab'); error.code = 'conflict'; throw error;
  }
  const next = [...tasks];
  if (change === null) next.splice(index, 1);
  else {
    const updated = {...tasks[index], ...change, id};
    if (change.completed === false && updated.archived) updated.archived = false;
    if (!validateTask(updated,[...categories,...(state.customCategories ?? []).map(c=>c.name)])) throw new Error('Invalid task');
    next[index] = updated;
  }
  return writeTasks(storage,state,next);
}

export function archiveCompleted(storage) {
  const state = readState(storage), tasks = state.tasks;
  if (state.series) state.series = state.series.map(s=>({...s,exceptions:s.exceptions.map(e=>e.task?.completed ? {...e,task:{...e.task,archived:true}} : e)}));
  const next = tasks.map(task => task.completed && !task.archived ? {...task, archived:true} : task);
  return writeTasks(storage,state,next);
}

export const recurrenceLabels = {daily:'Hver dag',weekly:'Hver uke',fortnightly:'Annenhver uke',monthly:'Hver måned'};
const occurrencePrefix = id => `occurrence:${encodeURIComponent(id)}:`;
const occurrenceId = (series, date) => occurrencePrefix(series.id) + date;
// UTC is used only for arithmetic on date components, never to convert a local instant.
const dayNumber = date => {const [y,m,d]=date.split('-').map(Number);return Date.UTC(y,m-1,d)/86400000;};
export function shiftDate(date, days) {
  const value=new Date((dayNumber(date)+days)*86400000);
  return value.toISOString().slice(0,10);
}
// Nulls preserve Monday–Sunday alignment at the supported storage boundaries.
export function weekDates(anchor) {
  if (!validDate(anchor)) throw new Error('Invalid week anchor');
  const [year,month,day]=anchor.split('-').map(Number);
  const offset=(new Date(year,month-1,day,12).getDay()+6)%7;
  return Array.from({length:7},(_,index)=>{
    const date=shiftDate(anchor,index-offset);
    return validDate(date) ? date : null;
  });
}
export function weekRange(anchor) {
  const dates=weekDates(anchor).filter(Boolean);
  return {from:dates[0],to:dates.at(-1)};
}
export function adjacentWeek(anchor,delta) {
  const date=shiftDate(anchor,delta*7);
  if(validDate(date))return date;
  const edge=delta<0?'1000-01-01':'9999-12-31';
  return weekDates(anchor).includes(edge)?null:edge;
}
function scheduledDate(series, index) {
  if (series.frequency !== 'monthly') return shiftDate(series.task.date,index*({daily:1,weekly:7,fortnightly:14}[series.frequency]));
  const [y,m,d]=series.task.date.split('-').map(Number), month=m-1+index;
  const year=y+Math.floor(month/12), monthIndex=month%12;
  return `${year}-${String(monthIndex+1).padStart(2,'0')}-${String(Math.min(d,new Date(year,monthIndex+1,0).getDate())).padStart(2,'0')}`;
}
// Number of scheduled slots on or before a date. Work is independent of series age.
function slotsThrough(series, date) {
  if (date < series.task.date) return 0;
  if (series.frequency !== 'monthly') return Math.floor((dayNumber(date)-dayNumber(series.task.date))/({daily:1,weekly:7,fortnightly:14}[series.frequency]))+1;
  const [y,m]=date.split('-').map(Number),[sy,sm]=series.task.date.split('-').map(Number);
  const index=(y-sy)*12+m-sm;
  return index+(scheduledDate(series,index)<=date ? 1 : 0);
}
function isSlot(series,date) { return validDate(date) && date>=series.task.date && scheduledDate(series,slotsThrough(series,date)-1)===date; }
function validateSeries(state,names) {
  if (state.series === undefined) return;
  if (!Array.isArray(state.series) || new Set(state.series.map(s=>s?.id)).size!==state.series.length) throw new Error('Invalid series');
  for (const s of state.series) {
    if (!s || typeof s.id!=='string' || !s.id || (typeof s.frequency!=='string' || !Object.hasOwn(recurrenceLabels,s.frequency)) || !s.task || !validateTask(s.task,names) || !s.task.date || s.task.completed || s.task.archived || s.task.recurrence || !Array.isArray(s.exceptions) || (s.stoppedAfter!==undefined && !validDate(s.stoppedAfter)) || state.tasks.some(t=>t.id.startsWith(occurrencePrefix(s.id)))) throw new Error('Invalid series');
    if (new Set(s.exceptions.map(e=>e?.originalDate)).size!==s.exceptions.length) throw new Error('Duplicate exceptions');
    for (const e of s.exceptions) {
      if (!e || !isSlot(s,e.originalDate) || typeof e.edited!=='boolean' || (e.retained!==undefined && typeof e.retained!=='boolean') || (e.task!==null && (!e.task || !validateTask(e.task,names) || e.task.id!==occurrenceId(s,e.originalDate) || e.task.recurrence))) throw new Error('Invalid exception');
    }
  }
}
const exceptionLookup = series => new Map(series.exceptions.map(e=>[e.originalDate,e]));
function occurrence(series,date,exceptions=exceptionLookup(series)) {
  if (!isSlot(series,date)) return null;
  const exception=exceptions.get(date);
  if (exception?.task===null) return null;
  if (series.stoppedAfter && date>series.stoppedAfter && !exception?.retained && !exception?.edited) return null;
  return {...(exception?.task ?? {...series.task,id:occurrenceId(series,date),date}),recurrence:{seriesId:series.id,originalDate:date,frequency:series.frequency,stoppedAfter:series.stoppedAfter ?? null}};
}
// Always retain concrete tasks/exceptions; only virtual occurrences need bounded projection.
export function resolveTasks(state,ranges=[],dates=[]) {
  if (!Array.isArray(ranges) || ranges.length>4 || ranges.some(r=>!validDate(r.from)||!validDate(r.to)||r.from>r.to||dayNumber(r.to)-dayNumber(r.from)>366)) throw new Error('Invalid recurrence range');
  if (!Array.isArray(dates) || dates.some(date=>!validDate(date))) throw new Error('Invalid recurrence dates');
  const requestedDates=new Set(dates);
  const result=new Map(state.tasks.map(t=>[t.id,t]));
  for (const s of state.series ?? []) {
    const exceptions=exceptionLookup(s);
    for (const date of new Set([...exceptions.keys(),...requestedDates])) {const task=occurrence(s,date,exceptions);if(task)result.set(task.id,task);}
    for (const {from,to} of ranges) {
      const end=s.stoppedAfter && s.stoppedAfter<to ? s.stoppedAfter : to;
      const first=slotsThrough(s,from)-(isSlot(s,from)?1:0), last=slotsThrough(s,end);
      for(let i=first;i<last;i++){const task=occurrence(s,scheduledDate(s,i),exceptions);if(task)result.set(task.id,task);}
    }
  }
  return [...result.values()];
}
export function addSeries(storage,task,frequency) {
  const state=readState(storage), series={id:task.id,task:{...task},frequency,exceptions:[]};
  const next={...state,series:[...(state.series??[]),series]};
  validateSeries(next,[...categories,...(state.customCategories??[]).map(c=>c.name)]);
  assertWritable(storage); storage.setItem(storageKey,JSON.stringify(next));return resolveTasks(next);
}
function stale() {const error=new Error('Task changed in another tab');error.code='conflict';throw error;}
const snapshotEqual=(a,b)=>{
  const ordered=value=>value && typeof value==='object' ? Array.isArray(value) ? value.map(ordered) : Object.fromEntries(Object.keys(value).sort().map(key=>[key,ordered(value[key])])) : value;
  return JSON.stringify(ordered(a))===JSON.stringify(ordered(b));
};
function changeOccurrence(storage,state,series,id,change,expected) {
  const date=id.slice(occurrencePrefix(series.id).length), current=occurrence(series,date);
  if (!current || (expected && !snapshotEqual(current,expected))) stale();
  const prior=series.exceptions.find(e=>e.originalDate===date);
  let updated=null;
  if (change!==null) {
    const {recurrence,...plain}=current;
    const {recurrence:ignored,...patch}=change;
    updated={...plain,...patch,id};
    if(change.completed===false && updated.archived)updated.archived=false;
    if(!validateTask(updated,[...categories,...(state.customCategories??[]).map(c=>c.name)]))throw new Error('Invalid task');
  }
  const edited=prior?.edited || (change!==null && ['title','description','date','category','start','end'].some(key=>Object.hasOwn(change,key) && change[key]!==current[key]));
  const exception={originalDate:date,task:updated,edited:Boolean(edited),...(prior?.retained?{retained:true}:{})};
  series.exceptions=[...series.exceptions.filter(e=>e.originalDate!==date),exception];
  assertWritable(storage); storage.setItem(storageKey,JSON.stringify(state));return resolveTasks(state);
}
export function stopSeries(storage,seriesId,expected,now=new Date()) {
  const state=readState(storage), series=(state.series??[]).find(s=>s.id===seriesId);
  if(!series || series.stoppedAfter)stale();
  if(expected && !snapshotEqual(occurrence(series,expected.recurrence?.originalDate??''),expected))stale();
  series.stoppedAfter=dateKey(now);
  series.exceptions=series.exceptions.map(e=>e.task && (e.task.completed || e.edited) ? {...e,retained:true} : e);
  assertWritable(storage); storage.setItem(storageKey,JSON.stringify(state));return resolveTasks(state);
}
export function pastSummary(storage,now=new Date()) {
  const state=readState(storage), today=dateKey(now), yesterday=shiftDate(today,-1);
  let count=state.tasks.filter(t=>t.date && t.date<today && !t.completed).length;
  let earliest=state.tasks.filter(t=>t.date && t.date<today && !t.completed).map(t=>t.date).sort()[0] ?? today;
  for(const s of state.series??[]) {
    const end=s.stoppedAfter && s.stoppedAfter<yesterday?s.stoppedAfter:yesterday;
    count+=slotsThrough(s,end);
    const exceptions=exceptionLookup(s);
    let index=0,first=s.task.date;
    while(first<=end && exceptions.has(first))first=scheduledDate(s,++index);
    if(first<=end && first<earliest)earliest=first;
    for(const e of s.exceptions) {
      if(e.originalDate<=end)count--;
      const task=occurrence(s,e.originalDate,exceptions);
      if(task?.date && task.date<today && !task.completed){count++;if(task.date<earliest)earliest=task.date;}
    }
  }
  return {count,earliest,hasSeries:Boolean(state.series?.length)};
}

// Search reads finite definitions; virtual history is never materialized or saved.
export const normalizeSearch = value => value.normalize('NFC').toLocaleLowerCase('nb-NO').replaceAll('ß','ss').replaceAll('ς','σ').trim();
function searchMatch(task, query, unfinishedOnly) {
  return Boolean(task && (!unfinishedOnly || !task.completed) &&
    (normalizeSearch(task.title).includes(query) || normalizeSearch(task.description ?? '').includes(query)));
}
export function searchTasks(state, text, {unfinishedOnly=false, today=dateKey(new Date())}={}) {
  const query=normalizeSearch(text);
  if(!query)return [];
  const results=state.tasks.filter(t=>searchMatch(t,query,unfinishedOnly)).map(task=>({kind:'task',id:task.id,title:task.title,task}));
  for(const series of state.series ?? []) {
    const exceptions=exceptionLookup(series), candidates=[];
    let undated=false;
    for(const exception of series.exceptions) {
      const task=occurrence(series,exception.originalDate,exceptions);
      if(searchMatch(task,query,unfinishedOnly)) {
        if(task.date)candidates.push(task.date);else undated=true;
      }
    }
    if(searchMatch(series.task,query,unfinishedOnly)) {
      const last=slotsThrough(series,series.stoppedAfter ?? '9999-12-31')-1;
      const pivot=Math.min(last,Math.max(0,slotsThrough(series,today)-1));
      // Only exception slots can interrupt a matching template, so each walk is finite.
      for(const direction of [-1,1]) {
        let index=pivot+(direction===1?1:0);
        while(index>=0 && index<=last) {
          const date=scheduledDate(series,index);
          if(!exceptions.has(date)){candidates.push(date);break;}
          index+=direction;
        }
      }
    }
    candidates.sort((a,b)=>Math.abs(dayNumber(a)-dayNumber(today))-Math.abs(dayNumber(b)-dayNumber(today)) || b.localeCompare(a));
    if(candidates.length || undated)results.push({kind:'series',id:series.id,title:series.task.title,series,nearestDate:candidates[0]??null,undated});
  }
  return results.sort((a,b)=>a.title.localeCompare(b.title,'nb') || a.id.localeCompare(b.id) || a.kind.localeCompare(b.kind));
}
export function searchSeriesMonth(state, seriesId, text, month, {unfinishedOnly=false}={}) {
  const query=normalizeSearch(text),series=(state.series??[]).find(s=>s.id===seriesId);
  if(!series || !query || !validDate(`${month}-01`))return {dated:[],undated:[]};
  const [year,m]=month.split('-').map(Number),from=`${month}-01`,to=`${month}-${new Date(year,m,0).getDate()}`;
  const tasks=resolveTasks({tasks:[],series:[series]},[{from,to}]).filter(t=>searchMatch(t,query,unfinishedOnly));
  return {dated:tasks.filter(t=>t.date>=from && t.date<=to).sort((a,b)=>a.date.localeCompare(b.date)||byTime(a,b)||a.id.localeCompare(b.id)),
    undated:tasks.filter(t=>!t.date).sort((a,b)=>a.id.localeCompare(b.id))};
}
