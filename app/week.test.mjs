import test from 'node:test';
import assert from 'node:assert/strict';
import {weekDates,weekRange,adjacentWeek,addSeries,readTasks,storageKey} from './model.js';
process.env.TZ='Europe/Oslo';

test('week navigation crosses Oslo spring and autumn clock changes in both directions',()=>{
  assert.equal(Intl.DateTimeFormat().resolvedOptions().timeZone,'Europe/Oslo');
  for(const [before,after,beforeOffset,afterOffset] of [
    ['2026-03-25','2026-04-01',-60,-120],
    ['2026-10-21','2026-10-28',-120,-60]
  ]){
    assert.equal(new Date(before+'T12:00:00').getTimezoneOffset(),beforeOffset);
    assert.equal(new Date(after+'T12:00:00').getTimezoneOffset(),afterOffset);
    assert.equal(adjacentWeek(before,1),after);
    assert.equal(adjacentWeek(after,-1),before);
    assert.deepEqual(weekDates(adjacentWeek(after,-1)),weekDates(before));
    assert.deepEqual(weekDates(adjacentWeek(before,1)),weekDates(after));
  }
});

test('Monday–Sunday dates span months, years, leap days and Oslo DST',()=>{
  for(const [anchor,first,last] of [
    ['2026-12-31','2026-12-28','2027-01-03'],
    ['2026-11-30','2026-11-30','2026-12-06'],
    ['2024-02-29','2024-02-26','2024-03-03'],
    ['2026-03-29','2026-03-23','2026-03-29'],
    ['2026-10-25','2026-10-19','2026-10-25']
  ]) {
    const dates=weekDates(anchor);
    assert.equal(dates.length,7);assert.equal(new Set(dates).size,7);
    assert.deepEqual(weekRange(anchor),{from:first,to:last});
    assert.equal(dates[0],first);assert.equal(dates[6],last);
    for(const date of dates)assert.deepEqual(weekDates(date),dates);
  }
});
test('supported boundary weeks retain seven columns and disable unavailable navigation',()=>{
  for(const edge of ['1000-01-01','9999-12-31']){
    const dates=weekDates(edge);assert.equal(dates.length,7);assert.ok(dates.includes(null));assert.ok(dates.includes(edge));
  }
  assert.equal(adjacentWeek('1000-01-01',-1),null);
  assert.equal(adjacentWeek('1000-01-06',-1),'1000-01-01');
  assert.equal(adjacentWeek('9999-12-31',1),null);
  assert.equal(adjacentWeek('9999-12-24',1),'9999-12-31');
  assert.throws(()=>weekDates('2026-02-30'));
});
test('week projection includes both years, remains read-only and preserves recurring identities',()=>{
  let value=null;const store={getItem:key=>key===storageKey?value:null,setItem:(_,next)=>{value=next;}};
  for(const frequency of ['daily','weekly','fortnightly','monthly'])addSeries(store,{id:frequency,title:frequency,date:'2026-12-31',category:'Jobb'},frequency);
  const saved=value, week=readTasks(store,[weekRange('2027-01-01')]);
  assert.equal(week.filter(t=>t.title==='daily').length,4);
  const january=readTasks(store,[{from:'2027-01-01',to:'2027-01-31'}]);
  assert.deepEqual(week.filter(t=>t.date==='2027-01-01'),january.filter(t=>t.date==='2027-01-01'));
  assert.equal(value,saved);
});
