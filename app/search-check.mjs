// Isolated fictional browser data; never uses the user's browser profile.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
await mkdir(new URL('./test-results/',import.meta.url),{recursive:true});
const browser=await chromium.launch({headless:true,channel:'msedge'});
try {
 for(const width of [1440,390]) {
  const context=await browser.newContext({viewport:{width,height:1000},timezoneId:'Europe/Oslo'});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.clock.setFixedTime(new Date('2026-12-05T12:00:00+01:00'));await page.goto('http://127.0.0.1:5173');await page.waitForFunction(()=>document.documentElement.dataset.ready==='true');
  await page.evaluate(async()=>{
   const m=await import('/model.js');const task=(id,title,date='2040-01-03')=>({id,title,date,category:'Jobb'});
   m.addTask(localStorage,task('far','Blåbær [.*]'));m.addTask(localStorage,task('loose','Løs åse',''));
   m.addTask(localStorage,{...task('done','Ferdig'),completed:true,archived:true});
   m.addSeries(localStorage,task('series','Rutine','2090-01-01'),'weekly');
   m.changeTask(localStorage,'occurrence:series:2090-01-01',{title:'Flyttet',date:'2040-02-03'});
   m.changeTask(localStorage,'occurrence:series:2090-01-08',{title:'Flyttet uten dato',date:''});
   m.changeTask(localStorage,'occurrence:series:2090-01-15',{title:'Flyttet mars sent',date:'2040-03-20'});
   m.changeTask(localStorage,'occurrence:series:2090-01-22',{title:'Flyttet mars tidlig',date:'2040-03-02'});
   m.addSeries(localStorage,task('minimum','Nedre grense','1000-01-01'),'monthly');
   m.stopSeries(localStorage,'minimum',undefined,new Date(1000,0,1));
   m.addSeries(localStorage,task('maximum','Øvre grense','9999-12-01'),'monthly');
   for(let i=0;i<55;i++)m.addTask(localStorage,task(`page${i}`,`Side ${String(i).padStart(2,'0')}`));
   m.editCategory(localStorage,'Jobb','Arbeid','#123456');
  });await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.ready==='true');
  const before=await page.evaluate(()=>localStorage.getItem('smart-todo.v1'));
  const open=()=>page.locator('#search-open').click(),query=text=>page.locator('#search-query').fill(text);
  await page.locator('#category-filter').selectOption('Familie');await open();
  assert.equal(await page.locator('#search-query').evaluate(e=>e===document.activeElement),true);
  assert.match(await page.locator('#search-status').innerText(),/Skriv/);
  await query('missing');assert.match(await page.locator('#search-status').innerText(),/Ingen/);
  await query('BLÅBÆR [.*]');assert.equal(await page.locator('.search-task').count(),1);assert.match(await page.locator('.search-task').innerText(),/Arbeid/);
  await page.keyboard.press('Escape');assert.equal(await page.locator('#search-open').evaluate(e=>e===document.activeElement),true);
  await open();assert.equal(await page.locator('#search-query').inputValue(),'BLÅBÆR [.*]');
  await query('Ferdig');assert.equal(await page.locator('.search-task').count(),1);await page.locator('#search-unfinished').check();assert.equal(await page.locator('.search-task').count(),0);await page.locator('#search-unfinished').uncheck();
  await query('Side');assert.equal(await page.locator('#search-results>li').count(),50);await page.getByRole('button',{name:'Neste resultatside',exact:true}).click();assert.equal(await page.locator('#search-results>li').count(),5);
  await query('Flyttet');assert.equal(await page.locator('.search-group').count(),1);await page.locator('.search-group').click();assert.match(await page.locator('.search-dates h3').innerText(),/februar 2040/);assert.equal(await page.locator('.search-task').count(),2);
  await page.locator('#search-unfinished').check();await page.locator('.search-group').click();
  const ids=()=>page.locator('.search-task').evaluateAll(nodes=>nodes.map(n=>n.dataset.searchId));
  await page.locator('.search-month-nav').getByRole('button',{name:'Neste måned',exact:true}).click();
  assert.match(await page.locator('.search-dates h3').innerText(),/mars 2040/);
  assert.deepEqual(await ids(),['occurrence:series:2090-01-22','occurrence:series:2090-01-15','occurrence:series:2090-01-08']);
  assert.equal(await page.locator('#search-query').inputValue(),'Flyttet');assert.equal(await page.locator('#search-unfinished').isChecked(),true);
  await page.locator('.search-month-nav').getByRole('button',{name:'Forrige måned',exact:true}).click();
  assert.match(await page.locator('.search-dates h3').innerText(),/februar 2040/);
  assert.deepEqual(await ids(),['occurrence:series:2090-01-01','occurrence:series:2090-01-08']);
  for(const [text,heading,disabled] of [['Nedre grense','januar 1000','Forrige måned'],['Øvre grense','desember 9999','Neste måned']]) {
   await query(text);await page.locator('.search-group').click();assert.equal(await page.locator('.search-dates h3').innerText(),heading);
   assert.equal(await page.locator('.search-month-nav').getByRole('button',{name:disabled,exact:true}).isDisabled(),true);
  }
  await query('Flyttet');await page.locator('.search-group').click();
  assert.equal(await page.locator('#search-dialog').evaluate(e=>e.scrollWidth<=e.clientWidth),true);
  await page.screenshot({path:fileURLToPath(new URL(`./test-results/search-${width}.png`,import.meta.url))});
  assert.equal(await page.evaluate(()=>localStorage.getItem('smart-todo.v1')),before);
  // A real second tab emits native storage events; surviving controls retain focus.
  const other=await context.newPage();await other.goto('http://127.0.0.1:5173');await other.waitForFunction(()=>document.documentElement.dataset.ready==='true');await page.bringToFront();
  const updateOther=async()=>{
   await page.evaluate(()=>{window.searchStorageEvents=0;window.addEventListener('storage',()=>window.searchStorageEvents++,{once:true});});
   await other.evaluate(async()=>{const m=await import('/model.js');m.changeTask(localStorage,'page0',{description:crypto.randomUUID()});});
   await page.waitForFunction(()=>window.searchStorageEvents===1);
  };
  for(const locator of [page.locator('.search-group'),page.locator('.search-month-nav button').last(),page.locator('.search-task').first()]) {
   await locator.focus();const key=await locator.getAttribute('data-search-focus');await updateOther();
   assert.equal(await page.evaluate(()=>document.activeElement.dataset.searchFocus),key);
  }
  await page.locator('#search-query').focus();await page.locator('#search-query').evaluate(n=>n.setSelectionRange(1,4));await updateOther();
  assert.deepEqual(await page.locator('#search-query').evaluate(n=>[n===document.activeElement,n.selectionStart,n.selectionEnd]),[true,1,4]);
  await query('Side 54');await page.locator('.search-task').focus();
  await other.evaluate(async()=>{const m=await import('/model.js');m.changeTask(localStorage,'page54',null);});
  await page.waitForFunction(()=>document.activeElement.id==='search-query');assert.equal(await page.locator('.search-task').count(),0);
  await query('Flyttet');await page.locator('.search-group').click();
  await page.locator('[data-search-id="occurrence:series:2090-01-01"]').click();
  assert.equal(await page.locator('#editor input[name=date]').inputValue(),'2040-02-03');
  await page.locator('#editor input[name=title]').fill('Draft retained');
  await page.evaluate(()=>{window.oldSet=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('quota');};});
  await page.getByRole('button',{name:'Lagre oppgave',exact:true}).click();await page.locator('#editor [role=alert]').filter({hasText:'ikke lagret'}).waitFor();assert.match(await page.locator('#editor [role=alert]').innerText(),/ikke lagret/);
  assert.equal(await page.locator('#editor input[name=title]').inputValue(),'Draft retained');
  await page.locator('#editor input[name=title]').focus();await updateOther();assert.equal(await page.locator('#editor input[name=title]').evaluate(n=>n===document.activeElement),true);
  if(width===390) {
   // Real user path: the background Søk button is inert while the day dialog is open.
   page.once('dialog',d=>d.dismiss());await page.getByRole('button',{name:'Lukk dagen',exact:true}).click();
   assert.equal(await page.locator('#mobile-day').evaluate(n=>n.open),true);assert.equal(await page.locator('#editor input[name=title]').inputValue(),'Draft retained');
   page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Lukk dagen',exact:true}).click();
   assert.equal(await page.locator('#mobile-day').evaluate(n=>n.open),false);await open();await query('Flyttet');if(await page.locator('.search-group').getAttribute('aria-expanded')==='false')await page.locator('.search-group').click();
   await page.locator('[data-search-id="occurrence:series:2090-01-01"]').click();
   await page.waitForFunction(()=>document.querySelector('#mobile-day').open);
   assert.equal(await page.locator('#mobile-day').evaluate(n=>n.open),true);assert.equal(await page.locator('#mobile-day #editor input[name=date]').inputValue(),'2040-02-03');
   await page.locator('#editor input[name=title]').fill('Draft retained');
  }
  // Forced event separately exercises the defensive draft guard, not a tappable mobile path.
  await page.evaluate(()=>{Storage.prototype.setItem=window.oldSet;document.querySelector('#search-open').click();});
  await query('Løs');page.once('dialog',d=>d.dismiss());await page.locator('.search-task').click();assert.equal(await page.locator('#search-dialog').evaluate(e=>e.open),true);
  assert.equal(await page.locator('#editor input[name=title]').inputValue(),'Draft retained');
  page.once('dialog',d=>d.accept());await page.locator('.search-task').click();await page.waitForFunction(()=>document.querySelector('#editor input[name=date]')?.value==='');assert.equal(await page.locator('#editor input[name=date]').inputValue(),'');
  await page.getByRole('button',{name:'Avbryt',exact:true}).click();await open();await query('Blåbær');
  // Change without a storage event to exercise the final fresh read at selection.
  await page.evaluate(async()=>{const m=await import('/model.js');m.changeTask(localStorage,'far',null);});
  await page.locator('.search-task').click();await page.waitForFunction(()=>document.querySelector('#search-error').textContent.includes('endret eller slettet'));assert.match(await page.locator('#search-error').innerText(),/endret eller slettet/);assert.equal(await page.locator('#editor').count(),0);
  await page.evaluate(()=>{localStorage.setItem('smart-todo.v1','corrupt');window.dispatchEvent(new StorageEvent('storage',{key:'smart-todo.v1'}));});
  await page.waitForFunction(()=>document.querySelector('#search-error').textContent.includes('kunne ikke lese'));assert.match(await page.locator('#search-error').innerText(),/kunne ikke lese/);assert.equal(await page.locator('#search-status').innerText(),'');assert.equal(await page.evaluate(()=>localStorage.getItem('smart-todo.v1')),'corrupt');
  assert.deepEqual(errors,[]);await context.close();console.log(`Search checks passed: ${width}px`);
 }
}finally{await browser.close();}
