// Fictional data in isolated browser contexts only; never opens the user's profile.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({headless:true,channel:'msedge'});
try {
  for(const width of [1440,390]) {
    const context=await browser.newContext({viewport:{width,height:1000},timezoneId:'Europe/Oslo'});
    const page=await context.newPage(), errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.clock.setFixedTime(new Date('2026-11-29T12:00:00+01:00'));
    await page.goto('http://localhost:5173');await page.waitForFunction(()=>document.documentElement.dataset.ready==='true');
    const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('smart-todo.v1')));
    const save=()=>page.getByRole('button',{name:'Lagre oppgave',exact:true}).click();
    const fail=()=>page.evaluate(()=>{window.originalSet=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('quota');};});
    const restore=()=>page.evaluate(()=>{Storage.prototype.setItem=window.originalSet;});
    await page.locator('[data-date="2026-11-29"] .add').click();
    await page.getByLabel('Hva skal du gjøre?',{exact:true}).fill('Daglig tur');
    await page.getByLabel('Gjentakelse',{exact:true}).selectOption('daily');
    await page.getByLabel('Dato',{exact:true}).fill('');await save();
    assert.match(await page.locator('#editor [role=alert]').innerText(),/startdato/);
    await page.getByLabel('Dato',{exact:true}).fill('2026-11-29');
    await fail();await save();await page.locator('#editor [role=alert]').filter({hasText:'ikke lagret'}).waitFor();
    await page.setViewportSize({width:width===390?1440:390,height:1000});
    assert.equal(await page.getByLabel('Gjentakelse',{exact:true}).inputValue(),'daily');
    assert.equal(await page.getByLabel('Hva skal du gjøre?',{exact:true}).inputValue(),'Daglig tur');
    await page.setViewportSize({width,height:1000});await restore();await save();
    await page.waitForSelector('#editor',{state:'detached'});
    assert.equal((await state()).series.length,1);assert.equal((await state()).tasks.length,0);
    await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.ready==='true');assert.equal(await page.locator('#calendar .task').count(),2);
    await page.locator('#next').click();assert.equal(await page.locator('#calendar .task').count(),31);
    for(let i=0;i<6;i++)await page.locator('#next').click();
    assert.equal((await page.locator('#month').innerText()).toLowerCase(),'juni 2027');
    assert.equal(await page.locator('#calendar .task').count(),30);
    assert.equal((await state()).series[0].exceptions.length,0);
    await page.locator('#today').click();
    await page.locator('#period-today .task-edit').click();
    assert.equal(await page.locator('select[name=recurrence]').count(),0);
    await page.getByLabel('Hva skal du gjøre?',{exact:true}).fill('Flyttet tur');
    await page.getByLabel('Dato',{exact:true}).fill('2026-12-04');await save();
    await page.waitForSelector('#editor',{state:'detached'});await page.locator('#today').click();
    assert.equal(await page.locator('[data-date="2026-11-29"] .task').count(),0);
    await page.locator('[data-date="2026-11-30"] .task-edit').click();
    page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Slett oppgave',exact:true}).click();
    await page.waitForSelector('#editor',{state:'detached'});await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.ready==='true');
    assert.equal(await page.locator('[data-date="2026-11-30"] .task').count(),0);
    // Checkbox action from upcoming is independent; completion is retained by stop.
    await page.locator('#period-upcoming input[type=checkbox]').first().click();
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem('smart-todo.v1')).series[0].exceptions.some(e=>e.task?.completed));
    await page.locator('#next').click();
    await page.locator('[data-date="2026-12-02"] .task-edit').click();
    await fail();page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Stopp gjentakelse',exact:true}).click();
    assert.match(await page.locator('#editor [role=alert]').innerText(),/ikke lagret/);assert.equal((await state()).series[0].stoppedAfter,undefined);
    await restore();page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Stopp gjentakelse',exact:true}).click();
    await page.waitForSelector('#editor',{state:'detached'});await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.ready==='true');
    assert.equal((await state()).series[0].stoppedAfter,'2026-11-29');
    await page.locator('#next').click();
    assert.equal(await page.locator('#calendar .task').count(),2); // edited moved occurrence + preserved completion
    await page.locator('#completed-toggle').click();
    await page.locator('#completed-panel input[type=checkbox]').click();
    await page.waitForFunction(()=>!JSON.parse(localStorage.getItem('smart-todo.v1')).series[0].exceptions.some(e=>e.task?.completed));
    assert.equal(await page.locator('#calendar .task').count(),2);
    await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.ready==='true');await page.locator('#next').click();
    assert.equal(await page.locator('#calendar .task').count(),2);
    assert.deepEqual(errors,[]);
    await context.close();
  }
  // Ancient history keeps an exact total, oldest first, and one-occurrence actions in its dialog.
  const context=await browser.newContext({viewport:{width:390,height:844},timezoneId:'Europe/Oslo'});
  const page=await context.newPage();await page.clock.setFixedTime(new Date('2026-11-29T12:00:00+01:00'));await page.goto('http://localhost:5173');await page.waitForFunction(()=>document.documentElement.dataset.ready==='true');
  await page.evaluate(async()=>{const m=await import('/model.js');m.addSeries(localStorage,{id:'old',title:'Gammel rutine',date:'2020-01-01',category:'Jobb'},'daily');});
  await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.ready==='true');assert.match(await page.locator('#past-count').innerText(),/^2524 /);
  await page.locator('#past-open').click();assert.match(await page.locator('#past-list li').first().innerText(),/1. januar 2020/);
  assert.equal(await page.locator('#past-list li').count(),90);
  const historyEdges=async()=>{const dates=await page.locator('#past-list li').evaluateAll(rows=>rows.map(row=>row.dataset.pastId.slice(-10)));return [dates[0],dates.at(-1)];};
  assert.deepEqual(await historyEdges(),['2020-01-01','2020-03-30']);
  await page.getByRole('button',{name:'90 dager senere',exact:true}).click();
  assert.deepEqual(await historyEdges(),['2020-03-31','2020-06-28']);
  assert.equal(await page.getByRole('button',{name:'90 dager senere',exact:true}).evaluate(el=>el===document.activeElement),true);
  await page.getByRole('button',{name:'90 dager tidligere',exact:true}).click();
  assert.deepEqual(await historyEdges(),['2020-01-01','2020-03-30']);
  assert.equal(await page.locator('#past-heading').evaluate(el=>el===document.activeElement),true);
  await page.getByRole('button',{name:'90 dager senere',exact:true}).click();
  await page.getByRole('button',{name:'Gå til eldste',exact:true}).click();
  assert.deepEqual(await historyEdges(),['2020-01-01','2020-03-30']);
  assert.equal(await page.locator('#past-heading').evaluate(el=>el===document.activeElement),true);
  await page.locator('#past-list button[data-action=complete]').first().click();assert.match(await page.locator('#past-count').innerText(),/^2523 /);
  await page.locator('#past-list button[data-action=edit]').first().click();
  page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Stopp gjentakelse',exact:true}).click();
  await page.waitForSelector('#past-editor #editor',{state:'detached'});assert.equal(await page.locator('#past-dialog').isVisible(),true);
  assert.equal(await page.locator('#past-range').isVisible(),true);
  await page.locator('#past-close').click();
  // Fixed earlier pages must remain navigable after their last task is completed or moved.
  for(const action of ['complete','move']) {
    await page.evaluate(async()=>{
      localStorage.removeItem('smart-todo.v1');const m=await import('/model.js');
      m.addSeries(localStorage,{id:'next',title:'Senere serie',date:'2030-01-01',category:'Jobb'},'daily');
      m.addTask(localStorage,{id:'first',title:'Første',date:'2020-01-01',category:'Jobb'});
      m.addTask(localStorage,{id:'later',title:'Neste',date:'2020-07-01',category:'Jobb'});
    });
    await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.ready==='true');await page.locator('#past-open').click();
    await page.getByRole('button',{name:'90 dager senere',exact:true}).click();
    await page.getByRole('button',{name:'90 dager tidligere',exact:true}).click();
    if(action==='complete')await page.locator('#past-list button[data-action=complete]').click();
    else {
      await page.locator('#past-list button[data-action=edit]').click();
      await page.locator('#past-editor input[name=date]').fill('2027-01-01');
      await page.getByRole('button',{name:'Lagre oppgave',exact:true}).click();
    }
    await page.waitForFunction(()=>document.querySelectorAll('#past-list li').length===0);
    const oldest=page.getByRole('button',{name:'Gå til eldste',exact:true});assert.equal(await oldest.isEnabled(),true);
    await oldest.click();assert.equal(await page.locator('#past-list h3').innerText(),'Neste');
    assert.match(await page.locator('#past-list li p').first().innerText(),/1. juli 2020/);
    assert.equal(await page.locator('#past-heading').evaluate(el=>el===document.activeElement),true);
    await page.locator('#past-close').click();
  }
  await context.close();
  // Read-only rollover and visibility refresh extend the preview while retaining a draft.
  const rollover=await browser.newContext({viewport:{width:1440,height:1000},timezoneId:'Europe/Oslo'});
  const clockPage=await rollover.newPage();
  await clockPage.clock.install({time:new Date('2026-12-31T23:59:50+01:00')});await clockPage.goto('http://localhost:5173');
  await clockPage.evaluate(async()=>{
    const m=await import('/model.js');
    m.addSeries(localStorage,{id:'boundary',title:'Grensedag',date:'2027-03-31',category:'Jobb'},'daily');
    m.addSeries(localStorage,{id:'far',title:'Fjern serie',date:'2030-08-01',category:'Jobb',start:'09:00',end:'10:00'},'daily');
    m.addTask(localStorage,{id:'single',title:'Sen enkeltoppgave',date:'2030-08-01',category:'Jobb',start:'09:30',end:'10:30'});
  });
  await clockPage.reload();
  assert.match(await clockPage.locator('#upcoming .recurrence-info').innerText(),/Gjentakelser vises til/);
  assert.equal(await clockPage.locator('#upcoming [data-task-id=single].conflict').count(),1);
  assert.equal(await clockPage.locator('#upcoming [data-task-id^="occurrence:far:"]').count(),0);
  assert.equal(await clockPage.locator('#upcoming [data-task-id^="occurrence:boundary:"]').count(),0);
  const saved=await clockPage.evaluate(()=>localStorage.getItem('smart-todo.v1'));
  await clockPage.locator('[data-date="2026-12-31"] .add').click();
  const draft=clockPage.getByLabel('Hva skal du gjøre?',{exact:true});await draft.fill('Ulagret over midnatt');
  await clockPage.clock.fastForward(31000);
  assert.equal(await clockPage.locator('#upcoming [data-task-id="occurrence:boundary:2027-03-31"]').count(),1);
  assert.equal(await draft.inputValue(),'Ulagret over midnatt');
  assert.equal(await draft.evaluate(el=>el===document.activeElement),true);
  assert.equal(await clockPage.evaluate(()=>localStorage.getItem('smart-todo.v1')),saved);
  await clockPage.clock.setSystemTime(new Date('2027-01-02T08:00:00+01:00'));
  await clockPage.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
  assert.equal(await clockPage.locator('#upcoming [data-task-id="occurrence:boundary:2027-04-01"]').count(),1);
  assert.equal(await draft.inputValue(),'Ulagret over midnatt');
  assert.equal(await draft.evaluate(el=>el===document.activeElement),true);
  assert.equal(await clockPage.evaluate(()=>localStorage.getItem('smart-todo.v1')),saved);
  await rollover.close();
  console.log('PASS recurrence creation, validation, quota recovery, responsive drafts, far navigation, independent move/delete/complete, stop persistence and ancient paged history (1440/390px Edge).');
} finally {await browser.close();}
