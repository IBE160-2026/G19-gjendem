import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir} from 'node:fs/promises';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({headless:true,channel:'msedge'});
try {
 const context=await browser.newContext({viewport:{width:360,height:800},isMobile:true,hasTouch:true,deviceScaleFactor:2,timezoneId:'Europe/Oslo'});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.clock.setFixedTime(new Date('2026-12-25T12:00:00+01:00'));
 await page.goto('http://localhost:5173');
 const data={version:1,tasks:Array.from({length:5},(_,i)=>({id:`m${i}`,title:`Lang juleoppgave med alle detaljer ${i}`,date:'2026-12-25',category:i===4?'Skole':'Familie',...(i<2?{start:'12:00',end:'13:00'}:{})}))};
 await page.evaluate(d=>localStorage.setItem('smart-todo.v1',JSON.stringify(d)),data);await page.reload();
 const initial=await page.evaluate(()=>localStorage.getItem('smart-todo.v1'));
 const date='[data-date="2026-12-25"]';
 for(const [width,height] of [[320,740],[360,800],[412,915],[915,412],[768,1024],[1000,700]]){
  await page.setViewportSize({width,height});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No horizontal page overflow '+width);
  assert.equal(await page.locator('.weekdays>span').count(),7);
  assert.ok(await page.locator(date+' .day-number').evaluate(n=>{
   const range=document.createRange();range.selectNodeContents(n);const text=range.getBoundingClientRect(),box=n.getBoundingClientRect();
   return text.left>=box.left && text.right<=box.right;
  }),'Both date digits fit '+width);
  assert.equal(await page.locator(date+' .task:visible').count(),2);
  assert.equal(await page.locator(date+' .month-more').getAttribute('data-mobile-label'),'+3 flere');
  assert.ok(await page.locator(date+' .holiday-flag').isVisible());
  assert.match(await page.locator(date).evaluate(n=>getComputedStyle(n).boxShadow),/56, 109, 177/);
  assert.equal(await page.locator(date+' .conflict:visible').count(),2);
  assert.ok(await page.evaluate(()=>document.querySelector('#upcoming').getBoundingClientRect().top>=document.querySelector('.calendar-card').getBoundingClientRect().bottom));
  await page.locator(date+' .month-more').click();
  assert.equal(await page.locator('#mobile-day').evaluate(n=>n.open),true);
  assert.equal(await page.locator('#mobile-day .task').count(),5);
  assert.ok(await page.locator('#mobile-day').evaluate(n=>n.scrollWidth<=n.clientWidth),'Dialog width '+width);
  assert.equal(await page.locator('#mobile-day .day-layout>section').first().getAttribute('class'),'untimed');
  await page.getByRole('button',{name:'Lukk dagen',exact:true}).click();
 }
 await page.setViewportSize({width:360,height:800});
 await page.locator('#category-filter').selectOption('Skole');assert.equal(await page.locator(date+' .task:visible').count(),1);assert.equal(await page.locator(date+' .month-more').count(),0);
 await page.locator('#category-filter').selectOption('');
 await page.locator(date+' .add').click();await page.getByLabel('Hva skal du gjøre?',{exact:true}).fill('Mobilutkast');
 page.once('dialog',d=>d.dismiss());await page.getByRole('button',{name:'Lukk dagen',exact:true}).click();
 assert.equal(await page.getByLabel('Hva skal du gjøre?',{exact:true}).inputValue(),'Mobilutkast');
 await page.setViewportSize({width:1366,height:768});
 assert.equal(await page.locator('#mobile-day').evaluate(n=>n.open),false);
 assert.equal(await page.locator('.month-grid #expanded-day').count(),1);
 assert.equal(await page.getByLabel('Hva skal du gjøre?',{exact:true}).inputValue(),'Mobilutkast');
 await page.setViewportSize({width:360,height:360});
 assert.equal(await page.getByLabel('Hva skal du gjøre?',{exact:true}).inputValue(),'Mobilutkast');
 await page.getByRole('button',{name:'Lagre oppgave',exact:true}).click();
 await page.waitForSelector('#editor',{state:'detached'});
 assert.equal(await page.locator('#mobile-day').evaluate(n=>n.open),false);
 await page.locator(date+' .month-more').click();
 await page.locator('#mobile-day').getByRole('button',{name:'Rediger Mobilutkast',exact:true}).click();
 await page.getByLabel('Hva skal du gjøre?',{exact:true}).fill('Mobil lagret');await page.getByRole('button',{name:'Lagre oppgave',exact:true}).click();await page.waitForSelector('#editor',{state:'detached'});
 await page.locator(date+' .month-more').click();
 await page.locator('#mobile-day').getByLabel('Ferdig: Mobil lagret',{exact:true}).click();
 await page.locator('#mobile-day .completed').waitFor();
 assert.match(await page.locator('#mobile-day-message').innerText(),/fullført/);
 await page.evaluate(()=>{window.originalSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new Error('quota');};});
 await page.locator('#mobile-day').getByLabel('Ferdig: Mobil lagret',{exact:true}).click();
 await page.waitForFunction(()=>document.querySelector('#mobile-day-message').classList.contains('error'));
 assert.match(await page.locator('#mobile-day-message').innerText(),/ikke/);
 await page.evaluate(()=>{Storage.prototype.setItem=window.originalSetItem;});
 await page.keyboard.press('Escape');assert.equal(await page.locator('#mobile-day').evaluate(n=>n.open),false);
 await page.locator('#appearance-toggle').click();await page.locator('[data-landscape=gridImage]').click();
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Appearance panel fits');
 await page.waitForFunction(()=>!document.querySelector('#appearance-save').disabled);await page.locator('#appearance-save').click();await page.locator('#appearance-cancel').click();
 await page.setViewportSize({width:360,height:800});await page.evaluate(()=>scrollTo(0,0));
 await mkdir('app/test-results',{recursive:true});await page.screenshot({path:'app/test-results/mobile-month.png',fullPage:true});
 await page.screenshot({path:'app/test-results/mobile-month-viewport.png'});
 await page.locator(date+' .month-more').click();await page.screenshot({path:'app/test-results/mobile-day.png'});await page.keyboard.press('Escape');
 const saved=await page.evaluate(()=>localStorage.getItem('smart-todo.v1'));const appearance=await page.evaluate(()=>localStorage.getItem('smart-todo.appearance.v1'));
 await page.locator('#next').click();await page.locator('#previous').click();
 for(const [width,height] of [[1366,768],[1920,1080]]){
  await page.setViewportSize({width,height});
  assert.ok(await page.evaluate(()=>document.querySelector('#upcoming').getBoundingClientRect().right<document.querySelector('.calendar-card').getBoundingClientRect().left));
  await page.locator(date+' .day-number').click();assert.equal(await page.locator('#mobile-day').evaluate(n=>n.open),false);
  assert.equal(await page.locator('.month-grid #expanded-day').count(),1);await page.getByRole('button',{name:'Lukk dagen',exact:true}).click();
 }
 assert.equal(await page.evaluate(()=>localStorage.getItem('smart-todo.v1')),saved);assert.equal(await page.evaluate(()=>localStorage.getItem('smart-todo.appearance.v1')),appearance);
 assert.equal(JSON.parse(saved).tasks.length,6);assert.equal(JSON.parse(initial).tasks.length,5);assert.deepEqual(errors,[]);
 await page.setViewportSize({width:320,height:740});await page.clock.setFixedTime(new Date('2026-11-27T12:00:00+01:00'));await page.reload();
 assert.equal(await page.locator('.month-grid>.week').count(),6);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.locator('#appearance-toggle').click();await page.locator('[data-theme=forest]').click();
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.locator('#appearance-cancel').click();
 await page.clock.setFixedTime(new Date('2026-12-25T12:00:00+01:00'));await page.setViewportSize({width:1366,height:768});await page.reload();
 // A desktop past-task editor retains its top-layer focus when the viewport narrows.
 await page.evaluate(()=>{const d=JSON.parse(localStorage.getItem('smart-todo.v1'));d.tasks.push({id:'old',title:'Tidligere mobiltest',date:'2026-12-24',category:'Jobb'});localStorage.setItem('smart-todo.v1',JSON.stringify(d));});await page.reload();
 await page.locator(date+' .day-number').click();await page.locator('#past-open').click();
 await page.locator('#past-dialog').getByRole('button',{name:'Endre: Tidligere mobiltest',exact:true}).click();
 await page.getByLabel('Hva skal du gjøre?',{exact:true}).fill('Tidligere utkast');
 await page.setViewportSize({width:360,height:800});
 assert.equal(await page.locator('#mobile-day').evaluate(n=>n.open),false);
 assert.equal(await page.locator('#past-dialog').evaluate(n=>n.open),true);
 assert.equal(await page.getByLabel('Hva skal du gjøre?',{exact:true}).inputValue(),'Tidligere utkast');
 assert.ok(await page.locator('#past-dialog').evaluate(n=>n.contains(document.activeElement)));
 page.once('dialog',d=>d.accept());await page.locator('#past-close').click();
 await page.waitForFunction(()=>document.querySelector('#mobile-day').open);
 await page.getByRole('button',{name:'Lukk dagen',exact:true}).click();assert.deepEqual(errors,[]);
 console.log('Responsive checks passed: Chromium '+browser.version()+'; Android-style touch emulation, no physical device/keyboard claim.');
} finally {await browser.close();}



