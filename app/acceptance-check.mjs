// Whole-calendar acceptance: fictional data, isolated Edge profiles, no existing user data.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.ACCEPTANCE_URL||'https://g19-gjendem.vercel.app';
const fixtures=[
 ['Rapport','Jobb','2026-12-06','09:00','10:00'],
 ['Telefonmøte','Jobb','2026-12-06','09:30','10:30'],
 ['Lese pensum','Skole','2026-12-07','12:00','13:00'],
 ['Hente barna','Familie','2026-12-08','16:00','16:30'],
 ['Handle mat','Familie','2026-12-06','',''],
 ['Bestille time','Ellers','','',''],
 ['Levere utkast','Skole','2026-12-05','',''],
 ['Sende referat','Jobb','2026-12-04','',''],
 ['Neste måneds avtale','Ellers','2027-01-04','14:00','15:00'],
 ['Rydde bod','Familie','2026-12-12','','']
];
await mkdir('app/test-results',{recursive:true});
const report={url:base,runAt:new Date().toISOString(),fixedToday:'2026-12-06',fixtures,results:[]};
const browser=await chromium.launch({headless:true,channel:'msedge'});
try{
 for(const width of [1440,390]){
  const context=await browser.newContext({viewport:{width,height:1000},timezoneId:'Europe/Oslo',acceptDownloads:true});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.clock.setFixedTime(new Date('2026-12-06T12:00:00+01:00'));
  const ready=()=>page.waitForFunction(()=>document.documentElement.dataset.ready==='true');
  const save=async()=>{await page.getByRole('button',{name:'Lagre oppgave',exact:true}).click();await page.waitForSelector('#editor',{state:'detached'});};
  const records=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('smart-todo.v1')).tasks);
  const search=async title=>{await page.locator('#search-open').click();await page.locator('#search-query').fill(title);await page.locator('.search-task').click();await page.locator('#editor').waitFor();};
  await page.goto(base);await ready();
  for(const [title,category,date,start,end] of fixtures){
   if(!await page.getByRole('button',{name:'+ Ny oppgave uten dato',exact:true}).isVisible())await page.locator('#undated-toggle').click();
   await page.getByRole('button',{name:'+ Ny oppgave uten dato',exact:true}).click();
   await page.locator('#editor [name=title]').fill(title);
   await page.locator('#editor [name=description]').fill('Fiktiv akseptansetest');
   await page.locator('#editor [name=category]').selectOption(category);
   await page.locator('#editor [name=date]').fill(date);
   await page.locator('#editor [name=start]').fill(start);await page.locator('#editor [name=end]').fill(end);await save();
  }
  const original=await records();assert.equal(original.length,10);
  await page.reload();await ready();assert.deepEqual(await records(),original);
  await page.locator('#today').click();
  for(const [title,category,date] of fixtures){
   if(date.startsWith('2026-12'))assert.ok(await page.locator(`.day[data-date="${date}"] .task-title`).filter({hasText:title}).count()>0,title);
  }
  assert.equal(await page.locator('.day .task.conflict').count(),2);
  await page.locator('#category-filter').selectOption('Jobb');
  assert.equal(await page.locator('.day .task:not(.jobb)').count(),0);await page.locator('#clear-filter').click();
  await page.locator('#view-week').click();assert.equal(await page.locator('.week-day .task.conflict').count(),2);
  await page.locator('#view-month').click();
  await search('Neste måneds avtale');assert.equal(await page.locator('#editor [name=date]').inputValue(),'2027-01-04');
  await page.getByRole('button',{name:'Avbryt',exact:true}).click();
  await search('Bestille time');await page.locator('#editor [name=date]').fill('2026-12-09');await save();
  assert.equal((await records()).find(t=>t.title==='Bestille time').id,original.find(t=>t.title==='Bestille time').id);
  await search('Rapport');await page.locator('#editor [name=title]').fill('Rapport ferdigskrevet');await save();
  await page.locator('#today').click();
  if(width<600)await page.locator('.day[data-date="2026-12-06"] .day-number').click();
  const card=page.locator(width<600?'#expanded-day .task':'.day .task').filter({hasText:'Rapport ferdigskrevet'});
  await card.locator('input').click();await page.waitForFunction(()=>JSON.parse(localStorage.getItem('smart-todo.v1')).tasks.find(t=>t.title==='Rapport ferdigskrevet').completed);
  if(width<600)await page.getByRole('button',{name:'Lukk dagen',exact:true}).click();
  assert.equal(await page.locator('.day .task.conflict').count(),0);
  await page.locator('#tidy').click();await page.locator('#completed-toggle').click();
  const completed=page.locator('#completed-panel .task').filter({hasText:'Rapport ferdigskrevet'});
  await completed.locator('input').click();await page.waitForFunction(()=>!JSON.parse(localStorage.getItem('smart-todo.v1')).tasks.find(t=>t.title==='Rapport ferdigskrevet').completed);
  await page.locator('#past-open').click();assert.equal(await page.locator('#past-list li').count(),2);
  await page.getByRole('button',{name:'Lagre som utført: Sende referat',exact:true}).click();
  await page.waitForFunction(()=>document.querySelectorAll('#past-list li').length===1);
  await page.getByRole('button',{name:'Endre: Levere utkast',exact:true}).click();await page.locator('#editor [name=date]').fill('2026-12-10');await save();
  await page.waitForFunction(()=>!document.querySelector('#past-dialog').open);
  await search('Rydde bod');page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Slett oppgave',exact:true}).click();await page.waitForSelector('#editor',{state:'detached'});
  assert.equal((await records()).length,9);
  await search('Lese pensum');await page.locator('#editor [name=end]').fill('11:00');
  await page.getByRole('button',{name:'Lagre oppgave',exact:true}).click();await page.locator('#editor [role=alert]').filter({hasText:/./}).waitFor();
  assert.equal((await records()).find(t=>t.title==='Lese pensum').end,'13:00');
  page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Avbryt',exact:true}).click();
  const before=await records();await page.reload();await ready();assert.deepEqual(await records(),before);
  await page.locator('#backup-open').click();const downloadEvent=page.waitForEvent('download');await page.locator('#backup-export').click();const download=await downloadEvent;
  const backupPath=`app/test-results/acceptance-${width}.json`;await download.saveAs(backupPath);
  assert.deepEqual(JSON.parse(await readFile(backupPath,'utf8')).state.tasks,before);
  await page.locator('#backup-close').click();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.screenshot({path:`app/test-results/acceptance-${width}.png`,fullPage:true});
  assert.deepEqual(errors,[]);
  report.results.push({width,status:'passed',checks:['10 UI-created tasks','reload persistence','month placement','cross-month access','filter','week switch','overlap and completion','undated scheduling identity','editing','cleanup and reopen','past review complete/reschedule','delete','invalid times preserve data','backup contents','no horizontal overflow','no JS errors']});
  await context.close();console.log(`PASS acceptance ${base} ${width}px`);
 }
}catch(error){report.failure=String(error.stack);throw error;}
finally{await writeFile('app/test-results/acceptance-report.json',JSON.stringify(report,null,2));await browser.close();}
