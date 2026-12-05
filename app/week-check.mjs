// Isolated fictional browser data; never connects to an existing user profile.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir} from 'node:fs/promises';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({headless:true,channel:'msedge'});
await mkdir('app/test-results',{recursive:true});
const ready=page=>page.waitForFunction(()=>document.documentElement.dataset.ready==='true');
try {
  for(const width of [1440,390]){
    const context=await browser.newContext({viewport:{width,height:1000},timezoneId:'Europe/Oslo'});
    const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.clock.setFixedTime(new Date('2026-12-31T12:00:00+01:00'));
    await page.goto('http://localhost:5173');await ready(page);
    await page.evaluate(async()=>{
      const m=await import('/model.js');
      m.addSeries(localStorage,{id:'daily',title:'Daglig tur',date:'2026-12-28',category:'Jobb',start:'12:15',end:'13:15'},'daily');
      m.addTask(localStorage,{id:'overlap',title:'Familietid',date:'2027-01-01',category:'Familie',start:'12:30',end:'13:30'});
      m.addTask(localStorage,{id:'untimed',title:'Husk boka',date:'2026-12-31',category:'Skole',description:'Fiktiv beskrivelse'});
      m.addTask(localStorage,{id:'late',title:'Sen tur',date:'2026-12-31',category:'Ellers',start:'23:00',end:'23:55'});
    });
    await page.reload();await ready(page);
    assert.equal(await page.locator('#view-month').getAttribute('aria-pressed'),'true');
    const saved=await page.evaluate(()=>localStorage.getItem('smart-todo.v1'));
    await page.locator('#view-week').click();
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    assert.deepEqual(await page.locator('.week-day[data-date]').evaluateAll(ns=>ns.map(n=>n.dataset.date)),['2026-12-28','2026-12-29','2026-12-30','2026-12-31','2027-01-01','2027-01-02','2027-01-03']);
    assert.equal(await page.locator('.week-day .task').count(),10);
    assert.match(await page.locator('.week-day[data-date="2027-01-01"] .holiday-name').innerText(),/nyttårsdag/);
    assert.equal(await page.locator('.week-day.is-today').getAttribute('data-date'),'2026-12-31');
    assert.equal(await page.evaluate(()=>localStorage.getItem('smart-todo.v1')),saved);
    if(width===1440){
      const tops=await page.locator('.week-hour[data-hour="12"]').evaluateAll(ns=>ns.map(n=>n.getBoundingClientRect().top));
      assert.ok(tops.every(t=>Math.abs(t-tops[0])<1));
      assert.ok(await page.locator('.week-timetable').evaluate(n=>n.scrollTop>0));
      assert.ok(await page.locator('.week-timetable').evaluate(n=>Math.abs(n.querySelector('[data-hour="12"]').getBoundingClientRect().top-n.querySelector('.week-date').getBoundingClientRect().bottom)<2));
      await page.locator('.week-timetable').evaluate(n=>n.scrollTop=n.scrollHeight);
      await page.locator('.week-hour[data-hour="23"] [data-task-id="late"]').scrollIntoViewIfNeeded();
      assert.equal(await page.locator('.week-hour[data-hour="23"] [data-task-id="late"]').isVisible(),true);
    } else {
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      const tops=await page.locator('.week-day').evaluateAll(ns=>ns.map(n=>n.getBoundingClientRect().top));
      assert.ok(tops.every((t,i)=>!i||t>tops[i-1]));
    }
    await page.locator('#category-filter').selectOption('Jobb');
    assert.equal(await page.locator('.week-day[data-date="2027-01-01"] .task.conflict').count(),1);
    assert.equal(await page.locator('.week-day [data-task-id="overlap"]').count(),0);
    await page.locator('#clear-filter').click();
    const card=page.locator('.week-day [data-task-id="untimed"]');
    await card.locator('.task-edit').click();
    assert.equal(await page.locator('#editor textarea').inputValue(),'Fiktiv beskrivelse');
    await page.getByLabel('Hva skal du gjøre?',{exact:true}).fill('Ulagret utkast');
    await page.setViewportSize({width:width===390?1440:390,height:1000});
    assert.equal(await page.getByLabel('Hva skal du gjøre?',{exact:true}).inputValue(),'Ulagret utkast');
    await page.setViewportSize({width:1440,height:1000});
    page.once('dialog',d=>d.dismiss());await page.locator('#view-month').click();
    assert.equal(await page.getByLabel('Hva skal du gjøre?',{exact:true}).inputValue(),'Ulagret utkast');
    page.once('dialog',d=>d.dismiss());await page.locator('#next').click();
    assert.equal(await page.locator('#view-week').getAttribute('aria-pressed'),'true');
    await page.evaluate(()=>{window.originalSet=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('quota');};});
    await page.getByRole('button',{name:'Lagre oppgave',exact:true}).click();
    await page.locator('#editor [role=alert]').filter({hasText:'ikke lagret'}).waitFor();
    assert.equal(await page.getByLabel('Hva skal du gjøre?',{exact:true}).inputValue(),'Ulagret utkast');
    await page.evaluate(()=>{Storage.prototype.setItem=window.originalSet;});
    const other=await context.newPage();await other.goto('http://localhost:5173');await ready(other);
    await other.evaluate(async()=>{const m=await import('/model.js');const r=await import('/restore-storage.js');await r.calendarWrite(()=>m.changeTask(r.calendarStorage,'untimed',{title:'Endret i annen fane'}));});
    await page.locator('#message').filter({hasText:'annen fane'}).waitFor();
    assert.equal(await page.getByLabel('Hva skal du gjøre?',{exact:true}).inputValue(),'Ulagret utkast');
    await page.getByRole('button',{name:'Lagre oppgave',exact:true}).click();
    await page.locator('#editor [role=alert]').filter({hasText:'annen fane'}).waitFor();
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('smart-todo.v1')).tasks.find(t=>t.id==='untimed').title),'Endret i annen fane');
    page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Avbryt',exact:true}).click();
    await other.close();
    await page.setViewportSize({width,height:1000});
    await page.locator('.week-day[data-date="2027-01-01"] [data-task-id="overlap"] input').click();
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem('smart-todo.v1')).tasks.find(t=>t.id==='overlap').completed);
    assert.equal(await page.locator('.week-day[data-date="2027-01-01"] .conflict').count(),0);
    await page.locator('#tidy').click();assert.equal(await page.locator('.week-day [data-task-id="overlap"]').count(),0);
    await page.locator('#completed-toggle').click();await page.locator('#completed-panel [data-task-id="overlap"] input').click();
    await page.waitForFunction(()=>!JSON.parse(localStorage.getItem('smart-todo.v1')).tasks.find(t=>t.id==='overlap').completed);
    await page.locator('.week-day [data-task-id="overlap"]').waitFor();
    await page.locator('#next').click();assert.equal(await page.locator('.week-day').first().getAttribute('data-date'),'2027-01-04');
    await page.locator('#today').click();assert.equal(await page.locator('.week-day').first().getAttribute('data-date'),'2026-12-28');
    // Existing timed entry prefills only date and start, preserving shared validation.
    if(width===1440){
      await page.locator('.week-day[data-date="2026-12-31"] [data-hour="14"] .time-add').click();
      assert.equal(await page.locator('#editor [name=start]').inputValue(),'14:00');
      assert.equal(await page.locator('#editor [name=end]').inputValue(),'');
    }else await page.locator('.week-day[data-date="2026-12-31"] .add').click();
    await page.getByLabel('Hva skal du gjøre?',{exact:true}).fill('Ny ukeoppgave');
    if(width===1440)await page.locator('#editor [name=end]').fill('14:30');
    await page.getByRole('button',{name:'Lagre oppgave',exact:true}).click();await page.waitForSelector('#editor',{state:'detached'});
    const after=await page.evaluate(()=>localStorage.getItem('smart-todo.v1'));
    await page.locator('#view-month').click();assert.match(await page.locator('#month').innerText(),/desember 2026/i);
    await page.locator('#view-week').click();assert.equal(await page.evaluate(()=>localStorage.getItem('smart-todo.v1')),after);
    if(width===1440)assert.ok(await page.locator('.week-timetable').evaluate(n=>Math.abs(n.querySelector('[data-hour="12"]').getBoundingClientRect().top-n.querySelector('.week-date').getBoundingClientRect().bottom)<2));
    await page.waitForTimeout(250);
    if(width===1440)assert.ok(await page.locator('.week-timetable').evaluate(n=>Math.abs(n.querySelector('[data-hour="12"]').getBoundingClientRect().top-n.querySelector('.week-date').getBoundingClientRect().bottom)<2));
    await page.screenshot({path:`app/test-results/week-${width}.png`,fullPage:true});
    // Saved appearance applies without touching task records.
    await page.locator('#appearance-toggle').click();
    await page.locator('[data-landscape=gridImage]').click();
    await page.waitForFunction(()=>!document.querySelector('#appearance-save').disabled);
    await page.locator('#appearance-save').click();await page.locator('#appearance-cancel').click();
    assert.match(await page.locator('.week-grid').evaluate(n=>getComputedStyle(n).backgroundImage),/^url/);
    assert.equal(await page.locator('.week-hour').first().evaluate(n=>getComputedStyle(n).backgroundColor),'rgba(0, 0, 0, 0)');
    assert.equal(await page.evaluate(()=>localStorage.getItem('smart-todo.v1')),after);
    await page.locator('#undated-toggle').click();await page.getByRole('button',{name:'+ Ny oppgave uten dato',exact:true}).click();
    assert.equal(await page.locator('#editor [name=date]').inputValue(),'');
    await page.getByRole('button',{name:'Avbryt',exact:true}).click();
    assert.deepEqual(errors,[]);
    await context.close();
  }
  // Reach supported limits through the ordinary search/editor path, not private UI state.
  const context=await browser.newContext({viewport:{width:1440,height:1000},timezoneId:'Europe/Oslo'});
  const page=await context.newPage();await page.goto('http://localhost:5173');await ready(page);
  await page.evaluate(async()=>{const m=await import('/model.js');for(const [id,date] of [['Nedre grense','1000-01-01'],['Øvre grense','9999-12-31']])m.addTask(localStorage,{id,title:id,date,category:'Ellers'});});
  await page.reload();await ready(page);await page.locator('#view-week').click();
  for(const [title,nav,date] of [['Nedre grense','previous','1000-01-01'],['Øvre grense','next','9999-12-31']]){
    await page.locator('#search-open').click();await page.locator('#search-query').fill(title);await page.locator('.search-task').click();
    assert.equal(await page.locator('#editor [name=date]').inputValue(),date);
    await page.getByRole('button',{name:'Avbryt',exact:true}).click();
    assert.equal(await page.locator('#'+nav).isDisabled(),true);
    assert.equal(await page.locator('.week-day').count(),7);
    assert.ok(await page.locator('.week-day[data-date]').count()<7);
  }
  await context.close();
  // Distant month boundary: none of these occurrences can come from today's preview.
  const distant=await browser.newContext({viewport:{width:1440,height:1000},timezoneId:'Europe/Oslo'});
  const far=await distant.newPage(),farErrors=[];far.on('pageerror',error=>farErrors.push(error.message));
  await far.clock.setFixedTime(new Date('2026-12-31T12:00:00+01:00'));
  await far.goto('http://localhost:5173');await ready(far);
  await far.evaluate(async()=>{
    const m=await import('/model.js');
    for(const [frequency,date] of [['daily','2030-04-29'],['weekly','2030-04-29'],['fortnightly','2030-04-30'],['monthly','2030-03-31']])
      m.addSeries(localStorage,{id:frequency,title:frequency,date,category:'Jobb',start:'09:15',end:'10:15'},frequency);
    m.changeTask(localStorage,'occurrence:daily:2030-04-30',null);
    m.changeTask(localStorage,'occurrence:daily:2030-05-01',{date:'2030-05-05'});
    m.stopSeries(localStorage,'daily',undefined,new Date('2030-05-02T12:00:00'));
    m.addTask(localStorage,{id:'anchor',title:'Finn fjern uke',date:'2030-04-30',category:'Ellers'});
    m.addTask(localStorage,{id:'real-today',title:'Faktisk i dag',date:'2026-12-31',category:'Ellers'});
    for(let i=0;i<12;i++)m.addTask(localStorage,{id:'crowded-'+i,title:`Lang aktivitet ${i} `+'viktig innhold '.repeat(9),date:'2030-05-01',category:'Jobb',start:'12:00',end:'13:00'});
    m.editCategory(localStorage,'Jobb','Langt kategorinavn for fiktiv test','#4a7fc5');
  });
  await far.reload();await ready(far);await far.locator('#view-week').click();
  const sidebarToday=await far.locator('#period-today [data-task-id]').evaluateAll(ns=>ns.map(n=>n.dataset.taskId));
  await far.locator('#search-open').click();await far.locator('#search-query').fill('Finn fjern uke');await far.locator('.search-task').click();
  await far.waitForFunction(()=>document.querySelector('#editor [name=date]')?.value==='2030-04-30');
  await far.getByRole('button',{name:'Avbryt',exact:true}).click();
  assert.deepEqual(await far.locator('.week-day[data-date]').evaluateAll(ns=>ns.map(n=>n.dataset.date)),['2030-04-29','2030-04-30','2030-05-01','2030-05-02','2030-05-03','2030-05-04','2030-05-05']);
  assert.deepEqual(await far.locator('.week-day [data-task-id^="occurrence:"]').evaluateAll(ns=>ns.map(n=>[n.dataset.taskId,n.closest('[data-date]').dataset.date]).sort()),[
    ['occurrence:daily:2030-04-29','2030-04-29'],['occurrence:daily:2030-05-01','2030-05-05'],['occurrence:daily:2030-05-02','2030-05-02'],
    ['occurrence:fortnightly:2030-04-30','2030-04-30'],['occurrence:monthly:2030-04-30','2030-04-30'],['occurrence:weekly:2030-04-29','2030-04-29']
  ].sort());
  assert.deepEqual(sidebarToday,['real-today']);
  assert.deepEqual(await far.locator('#period-today [data-task-id]').evaluateAll(ns=>ns.map(n=>n.dataset.taskId)),sidebarToday);
  const described=far.locator('.week-day [data-task-id="crowded-0"] .task-edit');
  assert.match(await described.getAttribute('aria-description'),/12:00–13:00.*Langt kategorinavn.*Overlapper/);
  assert.equal(await described.locator('.month-time').count(),0);
  for(const width of [1440,1001,720]){ // 720 CSS px is a 1440px display at 200% layout zoom.
    await far.setViewportSize({width,height:1000});
    assert.ok(await far.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`No page overflow at ${width}`);
    assert.equal(await far.locator('.week-day [data-task-id^="crowded-"]').count(),12);
    if(width>1000){
      const bounds=await far.locator('.week-hour[data-hour="12"]').evaluateAll(ns=>ns.map(n=>({top:n.getBoundingClientRect().top,height:n.getBoundingClientRect().height})));
      assert.ok(bounds.every(b=>Math.abs(b.top-bounds[0].top)<1 && Math.abs(b.height-bounds[0].height)<1));
      assert.ok(bounds[0].height>500);
    }
    const last=far.locator('.week-day [data-task-id="crowded-11"] .task-edit');
    await last.click();assert.equal(await far.locator('#editor [name=title]').inputValue(),`Lang aktivitet 11 `+'viktig innhold '.repeat(9));
    assert.ok(await far.getByRole('button',{name:'Avbryt',exact:true}).isVisible());
    await far.getByRole('button',{name:'Avbryt',exact:true}).click();
  }
  await far.setViewportSize({width:1440,height:1000});
  const scroller=far.locator('.week-timetable');
  // Save, cancel and day-close retain the user's current week scroll.
  for(const action of ['save','cancel','close']){
    await far.locator('.week-day[data-date="2030-04-30"] .add').click();
    await scroller.evaluate(node=>node.scrollTop=435);
    if(action==='save'){
      await far.locator('#editor [name=title]').fill('Lagret rulletest');
      await far.getByRole('button',{name:'Lagre oppgave',exact:true}).click();await far.waitForSelector('#editor',{state:'detached'});
    }else await far.getByRole('button',{name:action==='cancel'?'Avbryt':'Lukk dagen',exact:true}).click();
    assert.equal(await scroller.evaluate(node=>node.scrollTop),435,action+' preserves week scroll');
  }
  const external=await distant.newPage();await external.goto('http://localhost:5173');await ready(external);
  const focusKey='time:2030-04-30:10:00';
  await far.locator(`[data-week-focus="${focusKey}"]`).evaluate(node=>node.focus({preventScroll:true}));
  await scroller.evaluate(node=>node.scrollTop=435);
  await external.evaluate(async()=>{const m=await import('/model.js'),r=await import('/restore-storage.js');await r.calendarWrite(()=>m.changeTask(r.calendarStorage,'anchor',{title:'Oppdatert fjern uke'}));});
  await far.locator('.week-day [data-task-id="anchor"] .task-title').filter({hasText:'Oppdatert fjern uke'}).waitFor();
  assert.equal(await scroller.evaluate(node=>node.scrollTop),435);
  assert.equal(await far.evaluate(()=>document.activeElement.dataset.weekFocus),focusKey);
  // A corrupt refresh is distinct from an empty calendar, and recovery restores actions.
  const good=await external.evaluate(()=>localStorage.getItem('smart-todo.v1'));
  await external.evaluate(()=>localStorage.setItem('smart-todo.v1','{unreadable'));
  await far.locator('#message.error').filter({hasText:'kunne ikke lese'}).waitFor();
  assert.equal(await far.locator('.week-day .add').first().isDisabled(),true);
  assert.equal(await far.evaluate(()=>localStorage.getItem('smart-todo.v1')),'{unreadable');
  await external.evaluate(value=>localStorage.setItem('smart-todo.v1',value),good);
  await far.waitForFunction(()=>!document.querySelector('.week-day .add').disabled);
  assert.equal(await far.locator('.week-day [data-task-id^="crowded-"]').count(),12);
  assert.deepEqual(farErrors,[]);await distant.close();
  console.log('Week desktop/mobile checks passed: dates, recurrence, holidays, layout, drafts, resize, write failure, cross-tab stale protection, completion, filters, appearance and navigation boundaries.');
}finally{await browser.close();}
