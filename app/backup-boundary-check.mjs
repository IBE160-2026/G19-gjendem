import assert from 'node:assert/strict';
// Extra browser regressions share the backup check's isolated browser only.
export async function boundaryChecks(browser,backup,width){
 const context=await browser.newContext({viewport:{width,height:1000},timezoneId:'Europe/Oslo'});
 context.setDefaultTimeout(20000);
 const page=await context.newPage();await page.goto('http://127.0.0.1:5173/#restored');await page.waitForFunction(()=>document.documentElement.dataset.ready==='true');
 assert.doesNotMatch(await page.locator('#message').innerText(),/gjenopprettet/);
 const select=async value=>{await page.locator('#backup-file').setInputFiles({name:'fictional.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(value))});};
 await page.locator('#backup-open').click();
 // Structurally plausible SOF/SOS/EOI, but no decodable JPEG scan/tables.
 const jpeg='data:image/jpeg;base64,'+Buffer.from([255,216,255,192,0,8,8,0,1,0,1,0,255,218,0,2,0,255,217]).toString('base64');
 for(const field of ['image','gridImage']){
  await select({...backup,appearance:{...backup.appearance,[field]:jpeg}});await page.waitForFunction(()=>document.querySelector('#backup-error').textContent.includes('JPEG'));
  assert.equal(await page.locator('#backup-preview').isVisible(),false);assert.equal(await page.evaluate(()=>localStorage.length),0);
 }
 await page.evaluate(()=>{window.originalDecoder=window.createImageBitmap;window.createImageBitmap=undefined;});
 await select(backup);await page.waitForFunction(()=>document.querySelector('#backup-error').textContent.includes('kontrollere bilder'));assert.equal(await page.evaluate(()=>localStorage.length),0);
 await page.evaluate(()=>window.createImageBitmap=window.originalDecoder);
 await select(backup);await page.locator('#backup-preview').waitFor({state:'visible'});await page.locator('#backup-confirm').check();
 // The optional notification store may fail after the durable commit.
 await page.evaluate(()=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(key,...args){if(this===sessionStorage&&key==='smart-todo.restore-success')throw Error('optional notification unavailable');return original.call(this,key,...args);};});
 await Promise.all([page.waitForEvent('load'),page.locator('#backup-apply').click()]);await page.waitForFunction(()=>document.documentElement.dataset.ready==='true');
 assert.match(await page.locator('#message').innerText(),/gjenopprettet/);
 assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('smart-todo.v1'))),backup.state);
 assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('smart-todo.appearance.v1'))),backup.appearance);
 assert.ok(backup.state.customCategories.length);assert.ok(backup.state.series[0].exceptions.length);assert.ok(backup.appearance.image&&backup.appearance.gridImage);
 await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.ready==='true');assert.doesNotMatch(await page.locator('#message').innerText(),/gjenopprettet/);
 // Keep and individually cancel a category draft removed by another tab.
 await page.locator('#manage-categories').click();const custom=backup.state.customCategories[0];const row=page.locator('.category-row').filter({has:page.getByRole('heading',{name:custom.name,exact:true})});await row.locator('input').first().fill('Behold utkast');
 const second=await context.newPage();await second.goto('http://127.0.0.1:5173');await second.waitForFunction(()=>document.documentElement.dataset.ready==='true');
 const removed=structuredClone(backup);removed.state.customCategories=[];
 await second.evaluate(async backup=>{const r=await import('/restore-storage.js');await r.replaceSaved(localStorage,navigator.locks,r.snapshot(localStorage),{tasks:JSON.stringify(backup.state),appearance:JSON.stringify(backup.appearance)});},removed);
 await page.waitForFunction(()=>document.querySelector('.category-row input')&&[...document.querySelectorAll('.category-row input')].some(i=>i.value==='Behold utkast'));
 await page.waitForFunction(async()=>{const r=await import('/restore-storage.js');return JSON.parse(r.calendarStorage.getItem(r.taskKey)).customCategories.length===0;});
 assert.equal(await row.locator('input').first().inputValue(),'Behold utkast');await row.getByRole('button',{name:'Avbryt',exact:true}).click();assert.equal(await row.count(),0);
 await page.getByRole('button',{name:'Lukk kategorier',exact:true}).click();
 // Whole-manager discard also clears an orphaned draft safely.
 await second.evaluate(async backup=>{const r=await import('/restore-storage.js');await r.replaceSaved(localStorage,navigator.locks,r.snapshot(localStorage),{tasks:JSON.stringify(backup.state),appearance:JSON.stringify(backup.appearance)});},backup);
 await page.waitForFunction(async()=>{const r=await import('/restore-storage.js');return JSON.parse(r.calendarStorage.getItem(r.taskKey)).customCategories.length>0;});
 await page.locator('#manage-categories').click();await row.locator('input').first().fill('Forkast samlet');
 await second.evaluate(async backup=>{const r=await import('/restore-storage.js');await r.replaceSaved(localStorage,navigator.locks,r.snapshot(localStorage),{tasks:JSON.stringify(backup.state),appearance:JSON.stringify(backup.appearance)});},removed);
 await page.waitForFunction(async()=>{const r=await import('/restore-storage.js');return JSON.parse(r.calendarStorage.getItem(r.taskKey)).customCategories.length===0;});
 page.once('dialog',dialog=>dialog.accept());await page.getByRole('button',{name:'Lukk kategorier',exact:true}).click();assert.equal(await row.count(),0);
 const observer=await context.newPage();await observer.goto('http://127.0.0.1:5173');await observer.waitForFunction(()=>document.documentElement.dataset.ready==='true');
 const initial=await second.evaluate(()=>({tasks:localStorage.getItem('smart-todo.v1'),appearance:localStorage.getItem('smart-todo.appearance.v1')}));
 for(const p of [page,second,observer])await p.evaluate(async()=>{const r=await import('/restore-storage.js');window.observed=[];window.addEventListener('saved-state',()=>window.observed.push({tasks:r.calendarStorage.getItem(r.taskKey),appearance:r.calendarStorage.getItem(r.appearanceKey)}));});
 const hold=async()=>{await observer.evaluate(()=>{window.lockHeld=false;window.holding=navigator.locks.request('smart-todo-save',()=>new Promise(resolve=>{window.releaseCalendar=resolve;window.lockHeld=true;}));});await observer.waitForFunction(()=>window.lockHeld);};
 const waitPending=async count=>{await observer.waitForFunction(async count=>(await navigator.locks.query()).pending.filter(l=>l.name==='smart-todo-save').length>=count,count);};
 // A normal writer and a restore really queue for the same held lock.
 await hold();
 await page.evaluate(()=>{window.writerResult=import('/restore-storage.js').then(async r=>{const m=await import('/model.js');await r.calendarWrite(()=>m.addTask(r.calendarStorage,{id:'contending',title:'Contending writer',category:'Ellers',date:''}));return 'saved';});});await waitPending(1);
 const next={tasks:JSON.stringify(backup.state),appearance:JSON.stringify({...backup.appearance,days:'#aabbcc'})};
 await second.evaluate(({expected,next})=>{window.restoreResult=import('/restore-storage.js').then(r=>r.replaceSaved(localStorage,navigator.locks,expected,next)).then(()=> 'restored',e=>e.message);},{expected:initial,next});await waitPending(2);
 await observer.evaluate(()=>window.releaseCalendar());assert.equal(await page.evaluate(()=>window.writerResult),'saved');assert.match(await second.evaluate(()=>window.restoreResult),/endret siden/);
 const written=await second.evaluate(()=>({tasks:localStorage.getItem('smart-todo.v1'),appearance:localStorage.getItem('smart-todo.appearance.v1')}));
 // Two restores queue with the same preview. Exactly one can commit.
 await hold();
 await page.evaluate(({expected,next})=>{window.firstRestore=import('/restore-storage.js').then(r=>r.replaceSaved(localStorage,navigator.locks,expected,next)).then(()=> 'restored',e=>e.message);},{expected:written,next});await waitPending(1);
 const last={tasks:JSON.stringify({...backup.state,tasks:[]}),appearance:JSON.stringify({...backup.appearance,days:'#112233'})};
 await second.evaluate(({expected,next})=>{window.secondRestore=import('/restore-storage.js').then(r=>r.replaceSaved(localStorage,navigator.locks,expected,next)).then(()=> 'restored',e=>e.message);},{expected:written,next:last});await waitPending(2);
 await observer.evaluate(()=>window.releaseCalendar());assert.equal(await page.evaluate(()=>window.firstRestore),'restored');assert.match(await second.evaluate(()=>window.secondRestore),/endret siden/);
 await observer.waitForFunction(async expected=>{const r=await import('/restore-storage.js');return r.calendarStorage.getItem(r.taskKey)===expected.tasks&&r.calendarStorage.getItem(r.appearanceKey)===expected.appearance;},next);
 for(const p of [page,second,observer])for(const pair of await p.evaluate(()=>window.observed))assert.ok([initial,written,next].some(valid=>valid.tasks===pair.tasks&&valid.appearance===pair.appearance),'Every published view must be a coherent pair');
 await context.close();await reviewChecks(browser,backup,width);console.log(`Empty restore, decoding, orphan draft, writer/restore and restore/restore contention: ${width}px passed`);
}

async function reviewChecks(browser,backup,width){
 const context=await browser.newContext({viewport:{width,height:1000},timezoneId:'Europe/Oslo',acceptDownloads:true});context.setDefaultTimeout(20000);
 const page=await context.newPage(),other=await context.newPage();
 for(const p of [page,other]){await p.clock.setFixedTime(new Date('2026-12-05T12:00:00+01:00'));await p.goto('http://127.0.0.1:5173');await p.waitForFunction(()=>document.documentElement.dataset.ready==='true');}
 const bare=(title)=>({...backup,exportedAt:'2026-12-04T10:20:30.000Z',state:{version:1,tasks:[{id:'review',title,date:'',category:'Ellers',completed:false}]},appearance:{...backup.appearance,image:'',gridImage:''}});
 const a=bare('File A'),b=bare('File B');b.appearance.days='#ccddee';
 const select=async(name,value)=>page.locator('#backup-file').setInputFiles({name,mimeType:'application/json',buffer:Buffer.from(JSON.stringify(value))});
 // A delayed first read cannot replace a newer preview, or resurrect a closed preview.
 await page.evaluate(()=>{const original=File.prototype.text;File.prototype.text=function(){if(this.name==='A.json')return new Promise(resolve=>{window.releaseA=()=>original.call(this).then(resolve);});return original.call(this);};const request=navigator.locks.request.bind(navigator.locks);window.captures=0;navigator.locks.request=(name,...args)=>{if(name==='smart-todo-save')window.captures++;return request(name,...args);};});
 await page.locator('#backup-open').click();await select('A.json',a);await page.waitForFunction(()=>!!window.releaseA);await select('B.json',b);await page.locator('#backup-preview').waitFor({state:'visible'});
 assert.match(await page.locator('#backup-summary').innerText(),/B.json/);assert.ok((await page.locator('#backup-summary').innerText()).includes(b.exportedAt));
 await page.evaluate(()=>window.releaseA());await page.waitForFunction(()=>window.captures>=2);assert.match(await page.locator('#backup-summary').innerText(),/B.json/);
 await page.locator('#backup-confirm').check();await Promise.all([page.waitForEvent('load'),page.locator('#backup-apply').click()]);await page.waitForFunction(()=>document.documentElement.dataset.ready==='true');
 assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('smart-todo.v1'))),b.state);assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('smart-todo.appearance.v1'))),b.appearance);
 await page.evaluate(()=>{const original=File.prototype.text;File.prototype.text=function(){return new Promise(resolve=>{window.releaseClosed=()=>original.call(this).then(resolve);});};const request=navigator.locks.request.bind(navigator.locks);window.captures=0;navigator.locks.request=(name,...args)=>{if(name==='smart-todo-save')window.captures++;return request(name,...args);};});
 await page.locator('#backup-open').click();await select('A.json',a);await page.waitForFunction(()=>!!window.releaseClosed);await page.locator('#backup-close').click();await page.evaluate(()=>window.releaseClosed());await page.waitForFunction(()=>window.captures>=1);
 assert.equal(await page.locator('#backup-dialog').evaluate(e=>e.open),false);assert.equal(await page.locator('#backup-preview').isVisible(),false);
 // Export waiting is visible and all temporarily disabled controls recover on success/failure.
 const hold=async()=>{await other.evaluate(()=>{window.held=false;window.hold=navigator.locks.request('smart-todo-save',()=>new Promise(resolve=>{window.release=resolve;window.held=true;}));});await other.waitForFunction(()=>window.held);};
 await page.locator('#backup-open').click();await hold();await page.locator('#backup-export').click();assert.match(await page.locator('#backup-status').innerText(),/Klargjør/);assert.equal(await page.locator('#backup-close').isDisabled(),true);assert.equal(await page.locator('#backup-file').isDisabled(),true);
 const download=page.waitForEvent('download');await other.evaluate(()=>window.release());await download;await page.waitForFunction(()=>!document.querySelector('#backup-close').disabled);assert.equal(await page.locator('#backup-file').isEnabled(),true);
 await hold();await page.evaluate(()=>{const get=Storage.prototype.getItem;window.restoreGet=()=>Storage.prototype.getItem=get;Storage.prototype.getItem=function(key){if(this===localStorage&&key==='smart-todo.v1')throw Error('fictional read failure');return get.call(this,key);};});
 await page.locator('#backup-export').click();assert.match(await page.locator('#backup-status').innerText(),/Klargjør/);await other.evaluate(()=>window.release());await page.waitForFunction(()=>document.querySelector('#backup-error').textContent.length>0);await page.evaluate(()=>window.restoreGet());assert.equal(await page.locator('#backup-close').isEnabled(),true);assert.equal(await page.locator('#backup-file').isEnabled(),true);await page.locator('#backup-close').click();
 // Closing or navigating search invalidates the asynchronous pending selection.
 await page.locator('#search-open').click();await page.locator('#search-query').fill('File B');
 await page.evaluate(()=>{const request=navigator.locks.request.bind(navigator.locks);navigator.locks.request=(name,...args)=>{const result=request(name,...args);if(name==='smart-todo-save')window.selectionRefresh=result;return result;};});
 for(const action of ['close','navigate']){
  if(action==='navigate'){await page.locator('#search-open').click();await page.locator('#search-query').fill('File B');}
  await hold();await page.locator('.search-task').click();await other.waitForFunction(async()=>(await navigator.locks.query()).pending.some(l=>l.name==='smart-todo-save'));
  if(action==='close')await page.locator('#search-close').click();else await page.locator('#search-query').fill('No longer selected');
  await other.evaluate(()=>window.release());await page.evaluate(()=>window.selectionRefresh);assert.equal(await page.locator('#editor').count(),0);
  assert.equal(await page.locator('#search-dialog').evaluate(e=>e.open),action==='navigate');
 }
 await page.locator('#search-close').click();
 // A clean appearance panel, task cards, categories and open search render the new pair.
 const dom={...backup,state:{version:1,tasks:[{id:'dom',title:'Restored DOM',date:'2026-12-05',category:'NewCategory',completed:false}],customCategories:[{name:'NewCategory',color:'#445566'}]},appearance:{...backup.appearance,background:'#ccddaa',calendar:'#eefaff',days:'#ddeeff'}};
 await page.locator('#appearance-toggle').click();await page.locator('#search-open').click();await page.locator('#search-query').fill('DOM');
 const restore=async value=>other.evaluate(async backup=>{const r=await import('/restore-storage.js');await r.replaceSaved(localStorage,navigator.locks,r.snapshot(localStorage),{tasks:JSON.stringify(backup.state),appearance:JSON.stringify(backup.appearance)});},value);
 await restore(dom);await page.locator('.search-task').filter({hasText:'Restored DOM'}).waitFor();
 assert.equal(await page.locator('.week [data-task-id=dom] .task-title').innerText(),'Restored DOM');assert.ok((await page.locator('#category-filter').innerText()).includes('NewCategory'));
 assert.equal(await page.locator('#appearance-days').inputValue(),dom.appearance.days);assert.equal(await page.locator('#appearance-background').inputValue(),dom.appearance.background);
 assert.equal(await page.locator('html').evaluate(el=>el.style.getPropertyValue('--days-bg')),dom.appearance.days);assert.ok((await page.locator('html').evaluate(el=>el.style.getPropertyValue('--page-image'))).includes(dom.appearance.image));assert.ok((await page.locator('html').evaluate(el=>el.style.getPropertyValue('--grid-image'))).includes(dom.appearance.gridImage));assert.equal(await page.locator('#appearance-status').innerText(),'');
 await page.locator('#search-close').click();await page.locator('#appearance-background').fill('#aaaaaa');await page.locator('.week').getByRole('button',{name:'Rediger Restored DOM',exact:true}).click();await page.locator('#editor input[name=title]').fill('Keep editor draft');
 // Exercise the existing defensive search path with a mobile editor modal open.
 await page.evaluate(()=>document.querySelector('#search-open').click());await page.locator('#search-query').fill('DOM');
 const final={...dom,state:{...dom.state,tasks:[{...dom.state.tasks[0],title:'Second DOM',category:'FinalCategory'}],customCategories:[{name:'FinalCategory',color:'#aabbcc'}]},appearance:{...dom.appearance,background:'#112233',days:'#abcdef',image:'',gridImage:''}};
 await restore(final);await page.locator('.search-task').filter({hasText:'Second DOM'}).waitFor();
 assert.equal(await page.locator('.week [data-task-id=dom] .task-title').innerText(),'Second DOM');assert.ok((await page.locator('#category-filter').innerText()).includes('FinalCategory'));assert.equal(await page.locator('#editor input[name=title]').inputValue(),'Keep editor draft');assert.equal(await page.locator('#appearance-background').inputValue(),'#aaaaaa');assert.match(await page.locator('#appearance-status').innerText(),/annen fane/);
 await context.close();console.log(`Review regressions: filename/date, file races, export progress, search cancellation and rendered cross-tab restore: ${width}px passed`);
}
