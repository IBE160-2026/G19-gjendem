import {weekDates, weekRange, adjacentWeek, categories, readCategories, addCategory, editCategory, dateKey, validDate, validTimes, conflictingIds, byTime, upcomingGroups, readTasks, addTask, changeTask, archiveCompleted, monthDays, storageKey} from './model.js';
import {norwegianHolidays, holidayMinYear, holidayMaxYear} from './model.js';
import {pastUnfinishedTasks} from './model.js';
import {searchTasks, searchSeriesMonth, normalizeSearch} from './model.js';
import {addSeries, stopSeries, recurrenceLabels, shiftDate, pastSummary, readState, resolveTasks} from './model.js';
import {appearanceHasDraft} from './appearance.js';
import {exportBackup,readBackupFile,capture,backupSummary,replacement} from './backup.js';
import {calendarStorage,calendarWrite,refreshStorage,replaceSaved,journalKey} from './restore-storage.js';

export function initializeCalendar() {

const calendar = document.querySelector('#calendar');
const message = document.querySelector('#message');
const mobileLayout = matchMedia('(max-width:1000px)');
const mobileDay = document.querySelector('#mobile-day');
// Move existing nodes across layouts: form values and their listeners survive rotation.
function placeDay() {
  const panel = document.querySelector('#expanded-day');
  const row = dayAnchor();
  const active = document.activeElement;
  const focusedInside = panel?.contains(active);
  const layout = panel?.querySelector('.day-layout');
  const untimed = layout?.querySelector('.untimed');
  if (untimed) {
    if (mobileLayout.matches) layout.prepend(untimed);
    else layout.append(untimed);
  }
  if (panel && row && mobileLayout.matches && !document.querySelector('#past-dialog').open) {
    mobileDay.append(panel);
    if (!mobileDay.open) {
      document.querySelector('#mobile-day-message').textContent = '';
      mobileDay.showModal();
    }
  } else {
    if (mobileDay.open) mobileDay.close();
    if (panel && row) row.after(panel);
    else panel?.remove();
  }
  if (focusedInside) active.focus({preventScroll:true});
}
function placeOverview() {
  const workspace = document.querySelector('.workspace');
  const overview = document.querySelector('#upcoming');
  if (mobileLayout.matches) workspace.append(overview);
  else workspace.prepend(overview);
}
mobileLayout.addEventListener('change', () => { placeDay(); placeOverview(); });
mobileDay.addEventListener('cancel', event => {
  event.preventDefault();
  mobileDay.querySelector('.day-close')?.click();
});
let shown = new Date();
let calendarView = 'month';
let initialWeekScroll = false;
function dayAnchor() {
  if(!expandedDate)return null;
  return calendarView === 'week' ? calendar.querySelector('#week-day-host') : calendar.querySelector('[data-date="'+expandedDate+'"]')?.parentElement;
}
let tasks = [];
let hasSeries = false;
let pastRangeEnd = null;
const upcomingEnd = () => shiftDate(dateKey(new Date()),89);
function taskRanges() {
  return [calendarView === 'week' ? weekRange(dateKey(shown)) : {from:dateKey(new Date(shown.getFullYear(),shown.getMonth(),1)),to:dateKey(new Date(shown.getFullYear(),shown.getMonth()+1,0))},
    {from:dateKey(new Date()),to:upcomingEnd()}];
}
let categoryList = [];
let selectedCategory = '';
const visibleTasks = () => tasks.filter(t => !selectedCategory || t.category === selectedCategory);
let blocked = false;
let dirty = false;
let categoryDirty = false;
const categoryEdits = new Set();
const categoryName = id => categoryList.find(c=>c.id===id)?.name ?? id;
let saving = false;
let editorSnapshot = null;
let expandedDate = null;
let conflicts = new Set();
const expandedPeriods = new Set();
let sidebarDate = '';
let completedOpen = false;
let undatedOpen = false;
const fullDate = value => !value ? 'Uten dato' : new Intl.DateTimeFormat('nb-NO', {day: 'numeric', month: 'long', year: 'numeric'}).format(new Date(`${value}T12:00:00`));
const element = (tag, text, className) => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
};
function announce(text, error = false) {
  message.textContent = text;
  message.classList.toggle('error', error);
  if (mobileDay.open) {
    const status = document.querySelector('#mobile-day-message');
    status.textContent = text;
    status.classList.toggle('error',error);
  }
}
function load() {
  try { loadProjection(); categoryList = readCategories(calendarStorage); blocked = false; }
  catch { blocked = true; announce('Vi kunne ikke lese de lagrede oppgavene. Ingen data er overskrevet. Prøv å laste siden på nytt eller sjekk nettleserens lagringsinnstillinger.', true); }
}
function loadProjection() {
  const state=readState(calendarStorage);
  hasSeries=Boolean(state.series?.length);
  tasks=resolveTasks(state,taskRanges());
  // Concrete tasks can be visible beyond the preview. Resolve their dates for conflicts only.
  const conflictDates=tasks.filter(t=>t.date && t.start && !t.completed).map(t=>t.date);
  conflicts=conflictingIds(resolveTasks(state,taskRanges(),conflictDates));
}
function canLeave() {
  if (saving) { announce('Vent litt mens oppgaven lagres.'); return false; }
  return !dirty || confirm('Du har en oppgave som ikke er lagret. Vil du forkaste den?');
}
async function persist(operation) {
  if (saving) return false;
  saving = true;
  const controls = [...document.querySelectorAll('button, input, select, textarea')]
    .filter(node=>!node.closest('#appearance-panel') && node.id!=='appearance-toggle')
    .map(node => [node, node.disabled]);
  controls.forEach(([node]) => { node.disabled = true; });
  try {
    const write = () => { operation(); loadProjection(); categoryList = readCategories(calendarStorage); };
    await calendarWrite(write);
    return true;
  } finally {
    controls.forEach(([node, disabled]) => { node.disabled = disabled; });
    saving = false;
  }
}
function writeError(error) {
  return error.code === 'conflict'
    ? 'Oppgaven er endret eller slettet i en annen fane. Endringen din er ikke lagret. Avbryt og åpne oppgaven på nytt for å se siste versjon.'
    : 'Endringen ble ikke lagret. Teksten din er beholdt. Sjekk at nettleseren tillater lagring, og prøv igjen.';
}
function render({preserveWeekFocus=false}={}) {
  const weekScroll = initialWeekScroll ? undefined : calendar.querySelector('.week-timetable')?.scrollTop;
  const weekFocus = preserveWeekFocus ? document.activeElement?.dataset.weekFocus : null;
  load();
  editorSnapshot = null;
  document.querySelector('#loose-editor').replaceChildren();
  drawCategories();
  const year = shown.getFullYear(), month = shown.getMonth();
  const holidays=norwegianHolidays(year);
  document.querySelector('#holiday-note').classList.toggle('outside-coverage',year<holidayMinYear||year>holidayMaxYear);
  document.querySelector('#holiday-note').textContent=year<holidayMinYear||year>holidayMaxYear
    ? `Helligdager vises bare for ${holidayMinYear}–${holidayMaxYear}. Du kan fortsatt bruke kalenderen.`
    : 'Norsk flagg markerer navngitte hellig- og høytidsdager.';
  document.querySelector('#month').textContent = new Intl.DateTimeFormat('nb-NO', {month: 'long', year: 'numeric'}).format(shown);
  calendar.replaceChildren();
  calendar.classList.toggle('week-view',calendarView === 'week');
  for(const view of ['month','week'])document.querySelector('#view-'+view).setAttribute('aria-pressed',String(calendarView===view));
  const mode=calendarView==='week'?'uke':'måned';
  document.querySelector('#previous').setAttribute('aria-label','Forrige '+mode);
  document.querySelector('#next').setAttribute('aria-label','Neste '+mode);
  document.querySelector('#today').setAttribute('aria-label',calendarView==='week'?'Vis denne uken':'Vis denne måneden');
  document.querySelector('#previous').parentElement.setAttribute('aria-label','Velg '+mode);
  for(const [id,delta] of [['previous',-1],['next',1]])document.getElementById(id).disabled=!navigationTarget(delta);
  if(calendarView==='week')drawWeek();
  else drawMonth(holidays);
  if (expandedDate) drawDay();
  else { document.querySelector('#expanded-day')?.remove(); placeDay(); }
  drawUpcoming(); placeOverview(); drawCompleted(); drawUndated(); refreshPastOverview();
  if(weekScroll!==undefined && calendarView==='week')calendar.querySelector('.week-timetable').scrollTop=weekScroll;
  if(weekFocus){
    const target=[...calendar.querySelectorAll('[data-week-focus]')].find(node=>node.dataset.weekFocus===weekFocus);
    (target ?? calendar.querySelector('.week-timetable'))?.focus({preventScroll:true});
  }
  requestAnimationFrame(fitDesktopMonth);
}
function drawMonth(holidays) {
  const year=shown.getFullYear(),month=shown.getMonth();
  const week = element('div', undefined, 'weekdays');
  for (const day of ['Mandag', 'Tirsdag', 'Onsdag', 'Torsdag', 'Fredag', 'Lørdag', 'Søndag']) {
    const label = element('span');
    label.append(element('span',day,'weekday-full'),element('span',day.slice(0,3),'weekday-short'));
    label.setAttribute('aria-label',day); week.append(label);
  }
  calendar.append(week);
  const grid=element('div',undefined,'month-grid');calendar.append(grid);
  const days = monthDays(year, month);
  grid.style.setProperty('--week-count',String(days.length/7));
  const today = dateKey(new Date());
  for (let i = 0; i < days.length; i += 7) {
    const row = element('div', undefined, 'week');
    for (const date of days.slice(i, i + 7)) {
      const cell = element('section', undefined, date ? 'day' : 'day empty');
      if (!date) { cell.setAttribute('aria-hidden', 'true'); row.append(cell); continue; }
      cell.setAttribute('aria-label', fullDate(date));
      cell.dataset.date = date;
      cell.addEventListener('click', event => {
        if(mobileLayout.matches && !event.target.closest('button,input')) label.click();
      });
      if (date === today) { cell.classList.add('is-today'); cell.setAttribute('aria-current', 'date'); }
      const heading = element('div', undefined, 'day-heading');
      const label = element('button', String(Number(date.slice(-2))), 'day-number');
      label.setAttribute('aria-label', `Vis dagen ${fullDate(date)}`);
      label.setAttribute('aria-expanded', String(date === expandedDate));
      label.addEventListener('click', () => {
        if (!canLeave()) return;
        dirty = false; expandedDate = expandedDate === date ? null : date; load(); render();
        if (expandedDate) document.querySelector('#day-heading')?.focus();
        else calendar.querySelector(`[data-date="${date}"] .day-number`)?.focus();
      });
      heading.append(label);
      if (date === today) heading.append(element('span', 'I dag', 'today-label'));
      const plus = element('button', '+', 'add');
      plus.setAttribute('aria-label', `Legg til oppgave ${fullDate(date)}`);
      plus.disabled = blocked;
      plus.addEventListener('click', () => openEditor(date, row));
      heading.append(plus); cell.append(heading);
      const holidayNames=holidays.get(date);
      if(holidayNames) {
        cell.classList.add('holiday');
        const names=holidayNames.join(' · ');
        cell.setAttribute('aria-label',`${fullDate(date)} – ${names}`);
        label.setAttribute('aria-label',`Vis dagen ${fullDate(date)} – ${names}`);
        const holidayLabel=element('p',names,'holiday-name');holidayLabel.title=names;cell.append(holidayLabel);
        const flag=element('span',undefined,'holiday-flag');flag.setAttribute('aria-hidden','true');cell.append(flag);
      }
      const dayTasks=visibleTasks().filter(t => t.date === date && !t.archived).sort(byTime);
      for (const [index,task] of dayTasks.entries()) {
        const card=taskCard(task,'month');
        if(index>=2)card.classList.add('month-overflow');
        cell.append(card);
      }
      if(dayTasks.length>2){
        const more=element('button',`Vis mer (${dayTasks.length-2})`,'month-more');
        more.dataset.mobileLabel = `+${dayTasks.length-2} flere`;
        more.setAttribute('aria-label',`Vis alle ${dayTasks.length} oppgaver ${fullDate(date)}`);
        more.addEventListener('click',()=>{
          if(expandedDate!==date)label.click();
          else document.querySelector('#day-heading')?.focus();
        });
        cell.append(more);
      }
      row.append(cell);
    }
    grid.append(row);
  }
}
function drawWeek() {
  const dates=weekDates(dateKey(shown)),range=weekRange(dateKey(shown));
  document.querySelector('#month').textContent=`${fullDate(range.from)} – ${fullDate(range.to)}`;
  const covered=dates.filter(Boolean).every(date=>Number(date.slice(0,4))>=holidayMinYear && Number(date.slice(0,4))<=holidayMaxYear);
  document.querySelector('#holiday-note').classList.toggle('outside-coverage',!covered);
  if(!covered)document.querySelector('#holiday-note').textContent=`Helligdager vises bare for ${holidayMinYear}–${holidayMaxYear}. Du kan fortsatt bruke kalenderen.`;
  const host=element('div');host.id='week-day-host';calendar.append(host);
  const viewport=element('div',undefined,'week-timetable');viewport.tabIndex=0;
  viewport.dataset.weekFocus='timetable';
  viewport.setAttribute('aria-label','Ukeoversikt med alle døgnets timer');
  const grid=element('div',undefined,'week-grid');viewport.append(grid);calendar.append(viewport);
  dates.forEach((date,index)=>{
    const day=element('section',undefined,'week-day');day.style.setProperty('--day-column',String(index+1));grid.append(day);
    if(!date){day.append(element('p','Dato utenfor støttet område','week-date'));return;}
    day.dataset.date=date;day.setAttribute('aria-label',fullDate(date));
    if(date===dateKey(new Date())){day.classList.add('is-today');day.setAttribute('aria-current','date');}
    const heading=element('header',undefined,'week-date');
    const name=new Intl.DateTimeFormat('nb-NO',{weekday:'long',day:'numeric',month:'short'}).format(new Date(`${date}T12:00:00`));
    const label=element('button',name,'day-number');label.setAttribute('aria-label',`Vis dagen ${fullDate(date)}`);
    label.dataset.weekFocus=`date:${date}`;
    label.setAttribute('aria-expanded',String(date===expandedDate));
    label.addEventListener('click',()=>{if(!canLeave())return;dirty=false;expandedDate=expandedDate===date?null:date;render();(expandedDate?document.querySelector('#day-heading'):calendar.querySelector(`[data-date="${date}"] .day-number`))?.focus();});
    heading.append(label);
    if(date===dateKey(new Date()))heading.append(element('span','I dag','today-label'));
    const plus=element('button','+','add');plus.disabled=blocked;plus.setAttribute('aria-label',`Legg til oppgave ${fullDate(date)}`);plus.addEventListener('click',()=>openEditor(date));heading.append(plus);
    plus.dataset.weekFocus=`add:${date}`;
    const holidays=norwegianHolidays(Number(date.slice(0,4))).get(date);
    if(holidays){heading.append(element('p',holidays.join(' · '),'holiday-name'));const flag=element('span',undefined,'holiday-flag');flag.setAttribute('aria-hidden','true');heading.append(flag);}
    day.append(heading);
    const items=visibleTasks().filter(t=>t.date===date&&!t.archived).sort(byTime);
    const untimed=element('section',undefined,'week-untimed');untimed.append(element('h4','Uten klokkeslett'));
    for(const task of items.filter(t=>!t.start))untimed.append(taskCard(task,'week'));
    if(!items.some(t=>!t.start))untimed.append(element('p',blocked?'Oppgavene kunne ikke leses.':selectedCategory?'Ingen i valgt kategori.':'Ingen oppgaver.','day-help'));
    day.append(untimed);
    for(let hour=0;hour<24;hour++){
      const time=`${String(hour).padStart(2,'0')}:00`,slot=element('div',undefined,'week-hour');slot.dataset.hour=String(hour);slot.style.gridRow=String(hour+3);
      const add=element('button',`${time} +`,'time-add');add.disabled=blocked;add.setAttribute('aria-label',`Ny oppgave ${fullDate(date)} klokken ${time}`);add.addEventListener('click',()=>openEditor(date,null,null,time));slot.append(add);
      add.dataset.weekFocus=`time:${date}:${time}`;
      const timed=items.filter(t=>t.start&&Number(t.start.slice(0,2))===hour);slot.classList.toggle('week-hour-empty',!timed.length);
      for(const task of timed)slot.append(taskCard(task,'week'));
      day.append(slot);
    }
  });
  if(initialWeekScroll){
    initialWeekScroll=false;
    if(!mobileLayout.matches){const noon=grid.querySelector('[data-hour="12"]');viewport.scrollTop=noon.offsetTop-grid.querySelector('.week-date').offsetHeight;}
  }
}
function fitDesktopMonth(){
  if(!matchMedia('(min-width:1100px)').matches)return;
  const scroll=document.querySelector('.calendar-scroll');
  const controls=document.querySelector('.calendar-actions');
  const footer=document.querySelector('footer');
  const remaining=innerHeight-scroll.getBoundingClientRect().top-window.scrollY
    -controls.getBoundingClientRect().height-footer.getBoundingClientRect().height-48;
  calendar.style.setProperty('--month-height',`${Math.max(0,Math.floor(remaining))}px`);
}
window.addEventListener('resize',()=>requestAnimationFrame(fitDesktopMonth));
const pastDialog = document.querySelector('#past-dialog');
pastDialog.addEventListener('close',placeDay);
const pastEditorOpen = () => Boolean(document.querySelector('#past-editor #editor'));
let pastSignature = '';
let pastGlobalError = '';
function refreshPastOverview() {
  const notice = document.querySelector('#past-notice');
  const list = document.querySelector('#past-list');
  const error = document.querySelector('#past-error');
  try {
    const summary = pastSummary(calendarStorage);
    const yesterday=shiftDate(dateKey(new Date()),-1);
    const preferredEnd=pastRangeEnd ?? shiftDate(summary.earliest,89);
    const rangeEnd=preferredEnd<yesterday ? preferredEnd : yesterday;
    const rangeStart=shiftDate(rangeEnd,-89);
    const pending = pastUnfinishedTasks(readTasks(calendarStorage,[{from:rangeStart,to:rangeEnd}]))
      .filter(t=>!summary.hasSeries || (t.date>=rangeStart && t.date<=rangeEnd));
    const names = readCategories(calendarStorage);
    error.textContent = '';
    if (pastGlobalError && message.textContent === pastGlobalError) announce('');
    pastGlobalError = '';
    notice.hidden = summary.count === 0;
    const countText = `${summary.count} ${summary.count === 1 ? 'uferdig oppgave' : 'uferdige oppgaver'} fra før i dag`;
    const count = document.querySelector('#past-count');
    if (count.textContent !== countText) count.textContent = countText;
    document.querySelector('#past-heading').textContent = `Tidligere uferdige oppgaver (${summary.count})`;
    const signature = JSON.stringify([pending,names,rangeEnd,summary]);
    if (signature !== pastSignature) {
      const focusedNavigation=document.activeElement?.closest('#past-range button')?.textContent;
      const active = list.contains(document.activeElement) ? document.activeElement : null;
      const focusedTask = active?.closest('[data-past-id]')?.dataset.pastId;
      const focusedAction = active?.dataset.action;
      list.replaceChildren();
      document.querySelector('#past-range')?.remove();
      if(summary.hasSeries) {
        const controls=element('div',undefined,'recurrence-range');controls.id='past-range';
        controls.hidden=pastEditorOpen();
        controls.append(element('p',`Viser ${fullDate(rangeStart)}–${fullDate(rangeEnd)} (${pending.length} av ${summary.count}). Eldre oppgaver er fortsatt lagret.`));
        for(const [label,target] of [['90 dager tidligere',shiftDate(rangeEnd,-90)],['90 dager senere',shiftDate(rangeEnd,90)],['Gå til eldste',shiftDate(summary.earliest,89)]]) {
          const button=element('button',label);button.type='button';
          button.disabled=label==='90 dager senere' ? rangeEnd>=yesterday : label==='Gå til eldste' ? rangeStart<=summary.earliest && summary.earliest<=rangeEnd : rangeStart<=summary.earliest;
          button.addEventListener('click',()=>{if(saving || pastEditorOpen())return;pastRangeEnd=target<yesterday?target:yesterday;refreshPastOverview();});controls.append(button);
        }
        if(!pending.length)controls.append(element('p','Ingen uferdige oppgaver i denne perioden. Velg en annen periode.'));
        list.before(controls);
      }
      for (const task of pending) {
        const item = element('li', undefined, 'past-task');
        item.dataset.pastId=task.id;
        const category = names.find(c=>c.id===task.category);
        item.style.setProperty('--stripe',category.color);
        item.append(element('h3',task.title),element('p',`${fullDate(task.date)}${task.start ? ` · ${task.start}–${task.end}` : ''}`),element('p',category.name));
        const actions = element('div',undefined,'actions');
        const complete = element('button','Lagre som utført','primary');
        complete.type='button'; complete.setAttribute('aria-label',`Lagre som utført: ${task.title}`);
        complete.dataset.action='complete';
        complete.addEventListener('click',()=>completePastTask(task,complete));
        const edit = element('button','Endre'); edit.type='button';
        edit.setAttribute('aria-label',`Endre: ${task.title}`);
        edit.dataset.action='edit';
        edit.addEventListener('click',()=>{
          if (saving) return;
          load();
          if (blocked) { document.querySelector('#past-action-error').textContent='Kunne ikke lese oppgavene. Ingen data er endret.'; return; }
          openEditor(task.date,null,task,'',false,true);
        });
        actions.append(complete,edit);item.append(actions);
        list.append(item);
      }
      pastSignature = signature;
      if (focusedNavigation && pastDialog.open && !pastEditorOpen()) {
        const target=[...document.querySelectorAll('#past-range button')].find(button=>button.textContent===focusedNavigation && !button.disabled);
        const heading=document.querySelector('#past-heading');heading.tabIndex=-1;
        (target ?? heading).focus();
      }
      if (active && pastDialog.open && !pastEditorOpen()) {
        const item=[...list.children].find(node=>node.dataset.pastId===focusedTask);
        const target=[...(item?.querySelectorAll('button') ?? [])].find(node=>node.dataset.action===focusedAction);
        if(target)target.focus();else focusPastList();
      }
    }
    if (!summary.count && pastDialog.open && !pastEditorOpen()) pastDialog.close();
    return summary.count > 0;
  } catch {
    notice.hidden = true;
    list.replaceChildren(); pastSignature = '';
    error.textContent = 'Vi kunne ikke lese oppgavene. Ingen data er endret. Lukk oversikten og prøv å laste siden på nytt.';
    if (!pastDialog.open && !blocked) {
      pastGlobalError = 'Vi kunne ikke lese oppgavene til oversikten over tidligere uferdige oppgaver. Ingen data er endret. Prøv å laste siden på nytt.';
      announce(pastGlobalError, true);
    }
    return false;
  }
}
document.querySelector('#past-open').addEventListener('click',()=>{
  document.querySelector('#past-action-error').textContent='';
  document.querySelector('#past-status').textContent='';
  if (refreshPastOverview()) pastDialog.showModal();
});
document.querySelector('#past-close').addEventListener('click',()=>{
  if (saving || (pastEditorOpen() && !canLeave())) return;
  if (pastEditorOpen()) finishPastEditor();
  if (pastDialog.open) pastDialog.close();
});
pastDialog.addEventListener('cancel',event=>event.preventDefault());
pastDialog.addEventListener('close',()=>{
  const target = document.querySelector('#past-notice').hidden ? document.querySelector('#today') : document.querySelector('#past-open');
  target.focus();
});
function focusPastList() {
  if (pastDialog.open) (document.querySelector('#past-list button') ?? document.querySelector('#past-close')).focus();
}
function finishPastEditor(status='') {
  document.querySelector('#past-editor').replaceChildren();
  document.querySelector('#past-list').hidden=false;
  if(document.querySelector('#past-range'))document.querySelector('#past-range').hidden=false;
  dirty=false;editorSnapshot=null;
  load();render();
  document.querySelector('#past-status').textContent=status;
  if(status) announce(status);
  focusPastList();
}
async function completePastTask(task,button) {
  const error=document.querySelector('#past-action-error');error.textContent='';
  try {
    if (!await persist(()=>changeTask(calendarStorage,task.id,{completed:true},task))) return;
    if (editorSnapshot?.id===task.id) editorSnapshot.completed=true;
    redrawPreservingEditor();
    const text=`«${task.title}» er lagret som utført.`;
    document.querySelector('#past-status').textContent=text;announce(text);focusPastList();
  } catch(failure) { error.textContent=writeError(failure); if(button.isConnected)button.focus();else focusPastList(); }
}
function paintCategory(node, id, previewColor) {
  const color = previewColor || categoryList.find(c=>c.id===id)?.color || '#557799';
  node.style.setProperty('--stripe', color);
  const channels = [1,3,5].map(i=>Math.round(parseInt(color.slice(i,i+2),16)*0.12+255*0.88));
  node.style.backgroundColor = `rgb(${channels.join(',')})`;
}
function drawCategories() {
  const filter = document.querySelector('#category-filter');
  filter.replaceChildren(new Option('Vis alle',''));
  for (const c of categoryList) filter.add(new Option(c.name,c.id));
  if (!categoryList.some(c=>c.id===selectedCategory)) selectedCategory = '';
  filter.value = selectedCategory; filter.disabled = blocked;
  document.querySelector('#clear-filter').disabled = blocked || !selectedCategory;
  document.querySelector('#category-toggle').disabled = blocked;
  document.querySelector('#manage-categories').disabled = blocked;
  const legend = document.querySelector('.legend'); legend.replaceChildren();
  for (const c of categoryList) {
    const marker = element('span',c.name,categories.includes(c.id) ? c.id.toLowerCase() : 'custom-category');
    paintCategory(marker,c.id);
    legend.append(marker);
  }
  document.querySelector('#filter-status').textContent = selectedCategory
    ? `Viser bare ${categoryName(selectedCategory)}. ${visibleTasks().length ? '' : 'Ingen oppgaver i denne kategorien. '}Konflikter sjekkes mot alle kategorier.`
    : 'Viser alle kategorier.';
}
function setFilter(value) {
  if (saving) return;
  selectedCategory = value; redrawPreservingEditor();
}
function drawUndated() {
  const panel = document.querySelector('#undated-panel');
  const items = visibleTasks().filter(t => !t.date && !t.archived).sort(byTime);
  const toggle = document.querySelector('#undated-toggle');
  toggle.textContent = `Uten dato (${items.length})`;
  toggle.setAttribute('aria-expanded', String(undatedOpen));
  panel.hidden = !undatedOpen; panel.replaceChildren();
  if (!undatedOpen) return;
  const heading = element('h3', 'Oppgaver uten dato'); heading.id = 'undated-heading'; heading.tabIndex = -1;
  panel.append(heading, element('p', 'Skriv ned det du vil huske. Åpne oppgaven og velg dato når du vil plassere den i kalenderen.', 'day-help'));
  if (blocked) { panel.append(element('p', 'Kunne ikke lese oppgavene. Ingen data er endret.', 'error')); return; }
  if (!items.length) panel.append(element('p', 'Ingen oppgaver uten dato.', 'day-help'));
  for (const task of items) panel.append(taskCard(task, 'undated-list'));
  const add = element('button', '+ Ny oppgave uten dato');
  add.addEventListener('click', () => openEditor('')); panel.append(add);
}
function drawCompleted() {
  const panel = document.querySelector('#completed-panel');
  panel.hidden = !completedOpen;
  const items = visibleTasks().filter(t => t.completed).sort((a,b) => b.date.localeCompare(a.date) || byTime(a,b));
  const toggle = document.querySelector('#completed-toggle');
  toggle.textContent = `Fullført (${items.length})`; toggle.setAttribute('aria-expanded', String(completedOpen));
  document.querySelector('#tidy').disabled = blocked || !tasks.some(t => t.completed && !t.archived);
  panel.replaceChildren();
  if (!completedOpen) return;
  const heading = element('h3','Fullførte oppgaver'); heading.id = 'completed-heading'; heading.tabIndex = -1;
  panel.append(heading,element('p','Her er alle fullførte oppgaver. Fjern avkryssingen for å legge en oppgave tilbake i oversikten.','day-help'));
  if (blocked) {panel.append(element('p','Kunne ikke lese oppgavene. Ingen data er endret.','error'));return;}
  if (!items.length) panel.append(element('p','Ingen fullførte oppgaver ennå.','day-help'));
  for (const task of items) panel.append(taskCard(task,'completed-list'));
}
function redrawPreservingEditor() {
  const editor = document.querySelector('#editor'), snapshot = editorSnapshot;
  const focused=editor?.contains(document.activeElement) ? document.activeElement : null;
  const scrollTop = document.querySelector('.timeline')?.scrollTop;
  const weekScroll = document.querySelector('.week-timetable')?.scrollTop;
  if (editor) editor.remove();
  render();
  if (editor) { document.getElementById(editor.dataset.host).append(editor); editorSnapshot = snapshot; }
  if(weekScroll!==undefined && document.querySelector('.week-timetable'))document.querySelector('.week-timetable').scrollTop=weekScroll;
  focused?.focus({preventScroll:true});
  if (scrollTop !== undefined && document.querySelector('.timeline')) document.querySelector('.timeline').scrollTop = scrollTop;
}
function drawUpcoming() {
  const sidebar = document.querySelector('#upcoming');
  const active = sidebar.contains(document.activeElement) ? document.activeElement : null;
  const focusTask = active?.closest('[data-task-id]')?.dataset.taskId;
  const focusPeriod = active?.closest('.period')?.id;
  const focusCheckbox = active?.matches('input[type="checkbox"]');
  const focusToggle = active?.classList.contains('period-toggle');
  sidebarDate = dateKey(new Date());
  sidebar.replaceChildren(element('h2', 'Min oversikt'));
  if (blocked) { sidebar.append(element('p', 'Oppgavene kunne ikke leses. Se meldingen ved kalenderen.', 'error')); return; }
  const groups = upcomingGroups(visibleTasks().filter(t=>!t.recurrence || t.date<=upcomingEnd()));
  if(hasSeries)sidebar.append(element('p',`Gjentakelser vises til ${fullDate(upcomingEnd())}. Bruk pilene i kalenderen for senere datoer.`, 'recurrence-info'));
  for (const [key, label, description] of [
    ['today', 'I dag', 'Det du har på planen i dag'],
    ['week', 'Denne uken', 'Resten av uken etter i dag'],
    ['upcoming', 'Kommende', 'Fra neste uke og videre']
  ]) {
    const section = element('section', undefined, 'period'); section.id = `period-${key}`;
    section.setAttribute('aria-labelledby', `period-heading-${key}`);
    const heading = element('h3', label); heading.id = `period-heading-${key}`; heading.tabIndex = -1;
    section.append(heading, element('p', description, 'period-description'));
    const list = element('div'); list.id = `period-list-${key}`;
    const items = groups[key], expanded = expandedPeriods.has(key);
    if (!items.length) list.append(element('p', 'Ingen oppgaver.', 'period-empty'));
    for (const task of expanded ? items : items.slice(0,2)) list.append(taskCard(task, `sidebar-${key}`));
    section.append(list);
    if (items.length > 2) {
      const toggle = element('button', expanded ? 'Vis mindre' : `Vis mer (${items.length - 2})`, 'period-toggle');
      toggle.setAttribute('aria-expanded', String(expanded)); toggle.setAttribute('aria-controls', list.id);
      toggle.addEventListener('click', () => {
        if (saving) return;
        if (expanded) expandedPeriods.delete(key); else expandedPeriods.add(key);
        drawUpcoming();
      });
      section.append(toggle);
    }
    sidebar.append(section);
  }
  if (active) {
    const card = [...sidebar.querySelectorAll('[data-task-id]')].find(node => node.dataset.taskId === focusTask);
    const period = focusPeriod ? document.getElementById(focusPeriod) : null;
    const target = focusTask ? card?.querySelector(focusCheckbox ? 'input' : '.task-edit') : focusToggle ? period?.querySelector('.period-toggle') : null;
    (target ?? period?.querySelector('h3'))?.focus();
  }
}
function taskCard(task, surface) {
  const card = element('div', undefined, `task ${categories.includes(task.category) ? task.category.toLowerCase() : 'custom-category'}`);
  paintCategory(card, task.category);
  card.dataset.taskId = task.id; card.dataset.surface = surface;
  const check = element('input'); check.type = 'checkbox'; check.checked = Boolean(task.completed);
  check.setAttribute('aria-label', `Ferdig: ${task.title}`); check.disabled = blocked;
  const edit = element('button', undefined, 'task-edit'); edit.type = 'button'; edit.disabled = blocked;
  edit.setAttribute('aria-label', `Rediger ${task.title}`);
  edit.append(element('span', task.title, 'task-title'), element('small', `${task.start ? `${task.start}–${task.end} · ` : ''}${categoryName(task.category)}`));
  if(surface==='month'||surface==='week'){
    const detail=`${task.title}${task.start ? ` · ${task.start}–${task.end}` : ''} · ${categoryName(task.category)}${conflicts.has(task.id)?' · Overlapper':''}`;
    edit.title=detail;edit.setAttribute('aria-description',detail);
    if(surface==='month' && task.start)edit.append(element('span',task.start,'month-time'));
  }
  if(surface==='week'){edit.dataset.weekFocus=`edit:${task.id}`;check.dataset.weekFocus=`check:${task.id}`;}
  if (surface.startsWith('sidebar-')) {
    edit.title = task.title;
    if (surface !== 'sidebar-today') edit.append(element('small', fullDate(task.date), 'task-date'));
  }
  if (surface === 'completed-list') edit.append(element('small',fullDate(task.date)),element('small',task.archived ? 'Ryddet bort fra oversikten' : 'Vises fortsatt i oversikten'));
  card.classList.toggle('completed', Boolean(task.completed));
  if (conflicts.has(task.id)) { card.classList.add('conflict'); edit.append(element('small', 'Overlapper', 'conflict-label')); }
  edit.addEventListener('click', () => openEditor(task.date, null, task, '', surface === 'completed-list'));
  check.addEventListener('change', async () => {
    const completed = check.checked; check.checked = Boolean(task.completed);
    try {
      if (!await persist(() => changeTask(calendarStorage, task.id, {completed}, task))) return;
      if (editorSnapshot?.id === task.id) {
        editorSnapshot.completed = completed;
        if (!completed && editorSnapshot.archived) editorSnapshot.archived = false;
      }
      // Rebuild every task view while keeping an unsaved editor and its comparison snapshot intact.
      redrawPreservingEditor();
      announce(completed ? `«${task.title}» er fullført.` : `«${task.title}» er åpnet igjen.`);
      const target = [...document.querySelectorAll('[data-task-id]')].find(node => node.dataset.taskId === task.id && node.dataset.surface === surface)?.querySelector('input');
      (target ?? document.querySelector('#completed-heading') ?? document.querySelector('#completed-toggle')).focus();
    } catch (error) { announce(writeError(error), true); check.focus(); }
  });
  card.append(check, edit); return card;
}
function drawDay() {
  document.querySelector('#expanded-day')?.remove();
  for (const cell of calendar.querySelectorAll('[data-date]')) cell.querySelector('.day-number').setAttribute('aria-expanded', String(cell.dataset.date === expandedDate));
  const row = dayAnchor();
  if (!row) { placeDay(); return; }
  const panel = element('section', undefined, 'expanded-day'); panel.id = 'expanded-day';
  panel.setAttribute('aria-labelledby', 'day-heading');
  const header = element('div', undefined, 'day-toolbar');
  const heading = element('h3', fullDate(expandedDate)); heading.id = 'day-heading'; heading.tabIndex = -1;
  const close = element('button', 'Lukk dagen', 'day-close'); close.addEventListener('click', () => {
    if (!canLeave()) return;
    const date = expandedDate; dirty = false; expandedDate = null; load(); render();
    calendar.querySelector(`[data-date="${date}"] .day-number`)?.focus({preventScroll:calendarView==='week'});
  });
  header.append(heading, close); panel.append(header);
  const holidayNames=norwegianHolidays(Number(expandedDate.slice(0,4))).get(expandedDate);
  if(holidayNames)panel.append(element('p',holidayNames.join(' · '),'holiday-name'));
  const editorHost = element('div'); editorHost.id = 'day-editor'; panel.append(editorHost);
  const layout = element('div', undefined, 'day-layout');
  const timetable = element('section'); timetable.append(element('h4', 'Timeplan'));
  timetable.append(element('p', 'Trykk på et klokkeslett for å legge til. Du velger sluttiden selv.', 'day-help'));
  const timeline = element('div', undefined, 'timeline'); timeline.tabIndex = 0; timeline.setAttribute('aria-label', 'Timeplan for hele dagen');
  const dated = visibleTasks().filter(t => t.date === expandedDate && !t.archived).sort(byTime);
  for (let hour = 0; hour < 24; hour++) {
    const time = `${String(hour).padStart(2, '0')}:00`;
    const slot = element('div', undefined, 'time-slot'); slot.dataset.hour = String(hour);
    const add = element('button', `${time} +`, 'time-add'); add.disabled = blocked;
    add.setAttribute('aria-label', `Ny oppgave klokken ${time}`);
    const date = expandedDate; add.addEventListener('click', () => openEditor(date, null, null, time));
    const list = element('div');
    for (const task of dated.filter(t => t.start && Number(t.start.slice(0, 2)) === hour)) list.append(taskCard(task, 'timeline'));
    slot.append(add, list); timeline.append(slot);
  }
  timetable.append(timeline);
  const untimed = element('section', undefined, 'untimed'); untimed.append(element('h4', 'Uten klokkeslett'));
  const list = dated.filter(t => !t.start);
  if (!list.length) untimed.append(element('p', 'Ingen oppgaver uten klokkeslett.', 'day-help'));
  for (const task of list) untimed.append(taskCard(task, 'untimed'));
  const addUntimed = element('button', '+ Ny oppgave'); addUntimed.disabled = blocked;
  const date = expandedDate; addUntimed.addEventListener('click', () => openEditor(date)); untimed.append(addUntimed);
  layout.append(timetable, untimed); panel.append(layout); row.after(panel);
  placeDay();
  const slot = timeline.querySelector('[data-hour="12"]');
  timeline.scrollTop = slot.offsetTop;
}
function timeField(caption, name, initial) {
  const wrapper = element('div', undefined, 'time-field');
  const label = element('label', caption);
  const input = element('input'); input.type = 'text'; input.name = name;
  input.placeholder = 'Velg klokkeslett'; input.maxLength = 5; input.value = initial;
  input.inputMode = 'numeric'; input.autocomplete = 'off';
  input.setAttribute('aria-describedby', 'time-guidance');
  label.append(input); wrapper.append(label);
  const toggle = element('button', 'Velg klokkeslett', 'time-picker-toggle'); toggle.type = 'button';
  toggle.setAttribute('aria-label', `Velg ${name === 'start' ? 'starttid' : 'sluttid'}`);
  toggle.setAttribute('aria-expanded', 'false');
  wrapper.append(toggle);
  function open() {
    if (saving) return;
    document.querySelectorAll('.time-chooser').forEach(node => node.remove());
    document.querySelectorAll('.time-picker-toggle').forEach(node => node.setAttribute('aria-expanded','false'));
    const chooser = element('div', undefined, 'time-chooser'); chooser.setAttribute('role','group'); chooser.setAttribute('aria-label', `${caption} – velger`);
    chooser.addEventListener('input', event => event.stopPropagation());
    toggle.setAttribute('aria-expanded','true');
    const current = /^([01]\d|2[0-3]):[0-5]\d$/.test(input.value) ? input.value : '12:00';
    if (!input.value) {
      input.value = current;
      input.dispatchEvent(new Event('input', {bubbles:true}));
    }
    const hourLabel = element('label','Time'), minuteLabel = element('label','Minutt');
    const hour = element('select'), minute = element('select');
    hour.setAttribute('aria-label', `${caption}: time`); minute.setAttribute('aria-label', `${caption}: minutt`);
    for (let h=0;h<24;h++) { const value=String(h).padStart(2,'0'); const option=element('option',value); option.value=value; hour.append(option); }
    for (let m=0;m<60;m+=5) { const value=String(m).padStart(2,'0'); const option=element('option',value); option.value=value; minute.append(option); }
    hour.value=current.slice(0,2);
    minute.value=Number(current.slice(3))%5===0 ? current.slice(3) : '00';
    hourLabel.append(hour); minuteLabel.append(minute);
    const choices=element('div',undefined,'fields'); choices.append(hourLabel,minuteLabel);
    const cancel=element('button','Lukk'); cancel.type='button';
    const clear=element('button','Fjern klokkeslett'); clear.type='button';
    const close=()=>{chooser.remove();toggle.setAttribute('aria-expanded','false');input.focus();};
    const update=()=>{input.value=`${hour.value}:${minute.value}`;input.dispatchEvent(new Event('input',{bubbles:true}));};
    hour.addEventListener('change',update);
    minute.addEventListener('change',update);
    clear.addEventListener('click',()=>{input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));close();});
    cancel.addEventListener('click',close);
    chooser.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();close();}});
    const actions=element('div',undefined,'actions');actions.append(clear,cancel);
    chooser.append(choices,actions);wrapper.append(chooser);hour.focus();
  }
  toggle.addEventListener('click',open);
  return {wrapper,input};
}
function openEditor(date, row = null, existing = null, startPrefill = '', fromCompleted = false, fromPast = false) {
  if (!canLeave()) return;
  document.querySelector('#editor')?.remove();
  if (fromCompleted) { completedOpen = false; drawCompleted(); }
  if (!fromPast && date && (calendarView==='week' ? !weekDates(dateKey(shown)).includes(date) : date.slice(0,7) !== dateKey(shown).slice(0,7))) {
    shown = new Date(`${date}T12:00:00`); expandedDate = null; render();
  }
  if (!fromPast) {
    expandedDate = date || null; drawDay();
    if (!date) { undatedOpen = true; drawUndated(); }
  } else {
    document.querySelector('#past-list').hidden=true;
    if(document.querySelector('#past-range'))document.querySelector('#past-range').hidden=true;
    document.querySelector('#past-action-error').textContent='';
    document.querySelector('#past-status').textContent='';
  }
  dirty = false;
  const panel = element('section', undefined, 'editor'); panel.id = 'editor';
  panel.dataset.host = fromPast ? 'past-editor' : date ? 'day-editor' : 'loose-editor';
  // Snapshot prevents an old editor from overwriting a newer value from another tab.
  const original = existing ? structuredClone(existing) : null;
  editorSnapshot = original;
  panel.append(element('h3', `${existing ? 'Rediger oppgave' : 'Ny oppgave'} · ${fullDate(date)}`));
  const form = element('form');
  const repetitionLabel=element('label','Gjentakelse','recurrence-field');
  const repetition=element('select');repetition.name='recurrence';
  repetition.setAttribute('aria-label','Gjentakelse');
  repetition.append(new Option('Ingen gjentakelse',''));
  for(const [value,label] of Object.entries(recurrenceLabels))repetition.append(new Option(label,value));
  repetitionLabel.append(repetition);
  if(!existing)form.append(repetitionLabel,element('p','Velg en startdato for gjentakelse. Fortsetter til du stopper den. Månedlig bruker siste dag i korte måneder, deretter den opprinnelige dagen.','recurrence-info'));
  if(existing?.recurrence)form.append(element('p',`${recurrenceLabels[existing.recurrence.frequency]} · ${existing.recurrence.stoppedAfter ? `Stoppet etter ${fullDate(existing.recurrence.stoppedAfter)}.` : 'Fortsetter til du stopper gjentakelsen.'} Endring, sletting og fullføring gjelder bare denne forekomsten.`, 'recurrence-info'));
  const titleLabel = element('label', 'Hva skal du gjøre?');
  const title = element('input'); title.name = 'title'; title.required = true; title.maxLength = 200;
  title.placeholder = 'For eksempel: Levere rapport'; titleLabel.append(title);
  title.value = existing?.title ?? '';
  const descriptionLabel = element('label', 'Beskrivelse (valgfritt)', 'description-field');
  const description = element('textarea'); description.name = 'description'; description.rows = 3;
  description.placeholder = 'Detaljer, huskeliste eller hva oppgaven gjelder';
  description.value = existing?.description ?? ''; descriptionLabel.append(description);
  const fields = element('div', undefined, 'fields');
  const dateLabel = element('label', 'Dato');
  const dateInput = element('input'); dateInput.type = 'date'; dateInput.name = 'date';
  dateInput.min = '1000-01-01'; dateInput.max = '9999-12-31'; dateInput.value = date; dateLabel.append(dateInput);
  const categoryLabel = element('label', 'Kategori');
  const category = element('select'); category.name = 'category';
  category.setAttribute('aria-label', 'Kategori');
  for (const {id,name} of categoryList) { const option = element('option', name); option.value = id; category.append(option); }
  category.value = existing?.category ?? 'Ellers'; categoryLabel.append(category); fields.append(dateLabel, categoryLabel);
  const times = element('div', undefined, 'fields');
  const startField = timeField('Start (valgfritt)', 'start', existing?.start ?? startPrefill);
  const endField = timeField('Slutt (valgfritt)', 'end', existing?.end ?? '');
  const start = startField.input, end = endField.input;
  times.append(startField.wrapper, endField.wrapper);
  const timeHelp = element('p', 'Velg eller skriv HH:mm i femminutterssteg (00, 05, 10 … 55). La begge stå tomme for ingen klokkeslett. Start og slutt må være samme dag.', 'day-help');
  timeHelp.id = 'time-guidance';
  const dateHelp = element('p', 'Dato er valgfritt. La datoen stå tom for å lagre under Uten dato. Velg en dato hvis du vil bruke klokkeslett.', 'day-help');
  const error = element('p', '', 'error'); error.setAttribute('role', 'alert');
  const actions = element('div', undefined, 'actions');
  const save = element('button', 'Lagre oppgave', 'primary'); save.type = 'submit';
  const cancel = element('button', 'Avbryt'); cancel.type = 'button';
  const focusOrigin = () => (calendar.querySelector(`[data-date="${date}"] .add`) ?? document.querySelector('#undated-toggle')).focus({preventScroll:calendarView==='week'});
  cancel.addEventListener('click', () => { if (canLeave()) { if(fromPast){finishPastEditor();return;} dirty = false; expandedDate = null; load(); render(); focusOrigin(); } });
  actions.append(save, cancel); form.append(titleLabel, descriptionLabel, fields, dateHelp, times, timeHelp, error, actions); panel.append(form);
  if(original?.recurrence && !original.recurrence.stoppedAfter) {
    const stop=element('button','Stopp gjentakelse','danger');stop.type='button';
    stop.addEventListener('click',async()=>{
      if(saving || !confirm(`Stoppe gjentakelsen etter i dag (${fullDate(dateKey(new Date()))})? Dagens og tidligere forekomster, fullførte forekomster og individuelt redigerte fremtidige forekomster beholdes. Ulagrede endringer i skjemaet forkastes. Serien kan ikke startes igjen.`))return;
      try {
        if(!await persist(()=>stopSeries(calendarStorage,original.recurrence.seriesId,original)))return;
        if(fromPast){finishPastEditor('Gjentakelsen er stoppet.');return;}
        dirty=false;expandedDate=null;render();announce('Gjentakelsen er stoppet.');focusOrigin();
      }catch(failure){error.textContent=writeError(failure);}
    });actions.append(stop);
  }
  if (existing && !fromPast) {
    const remove = element('button', 'Slett oppgave', 'danger'); remove.type = 'button';
    remove.addEventListener('click', async () => {
      if (saving || !confirm(`Vil du slette «${original.title}»? Oppgaven fjernes permanent.`)) return;
      try {
        if (!await persist(() => changeTask(calendarStorage, original.id, null, original))) return;
        dirty = false; expandedDate = null; render(); announce(`«${original.title}» er slettet.`);
        focusOrigin();
      } catch (failure) { error.textContent = writeError(failure); }
    });
    actions.append(remove);
  }
  document.getElementById(panel.dataset.host).append(panel); title.focus();
  form.addEventListener('input', () => { dirty = true; });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const name = title.value.trim();
    if (!name) { error.textContent = 'Skriv en tittel på oppgaven.'; title.focus(); return; }
    if (dateInput.value && !validDate(dateInput.value)) { error.textContent = 'Velg en gyldig dato.'; return; }
    if(!existing && repetition.value && !dateInput.value){error.textContent='Velg en startdato for gjentakelsen.';dateInput.focus();return;}
    if (!dateInput.value && (start.value || end.value)) {
      error.textContent = 'Velg en dato for klokkeslettene, eller fjern begge klokkeslett for å lagre uten dato.'; dateInput.focus(); return;
    }
    for (const field of [start,end]) {
      if (field.value && field.value !== original?.[field.name] && Number(field.value.slice(3)) % 5 !== 0) {
        error.textContent = 'Velg minutter i femminutterssteg: 00, 05, 10, 15 … 55.'; field.focus(); return;
      }
    }
    if (!validTimes(start.value, end.value)) {
      error.textContent = 'Fyll inn både start og slutt, med slutt senere enn start samme dag, eller la begge stå tomme.';
      (!start.value ? start : end).focus(); return;
    }
    try {
      const task = {id: original?.id ?? crypto.randomUUID(), title: name, description: description.value, date: dateInput.value, category: category.value, start: start.value, end: end.value};
      if (!await persist(() => original
        ? changeTask(calendarStorage, task.id, task, original)
        : repetition.value ? addSeries(calendarStorage,task,repetition.value) : addTask(calendarStorage, task))) return;
      if(fromPast){finishPastEditor(`«${name}» er lagret.`);return;}
      if (task.date) shown = new Date(`${task.date}T12:00:00`); else undatedOpen = true;
      dirty = false; expandedDate = null;
      if (selectedCategory && task.category !== selectedCategory) selectedCategory = task.category;
      render(); announce(`«${name}» er lagret.`);
      document.querySelector(task.date ? '#today' : '#undated-toggle').focus();
    } catch (failure) { error.textContent = writeError(failure); }
  });
}
function navigationTarget(delta) {
  if(delta===null)return new Date();
  if(calendarView==='week'){
    const date=adjacentWeek(dateKey(shown),delta);
    return date?new Date(date+'T12:00:00'):null;
  }
  const target=new Date(shown.getFullYear(),shown.getMonth()+delta,1);
  return target.getFullYear()<1000||target.getFullYear()>9999?null:target;
}
function navigate(delta) {
  const target=navigationTarget(delta);
  if(!target || !canLeave())return;
  const focus=document.activeElement;
  const scroll=document.querySelector('.week-timetable')?.scrollTop;
  shown=target;dirty=false;expandedDate=null;render();
  if(scroll!==undefined && document.querySelector('.week-timetable'))document.querySelector('.week-timetable').scrollTop=scroll;
  (focus?.isConnected&&!focus.disabled?focus:document.querySelector('#today')).focus();
}
for(const view of ['month','week'])document.querySelector('#view-'+view).addEventListener('click',()=>{
  if(calendarView===view || !canLeave())return;
  if(expandedDate)shown=new Date(expandedDate+'T12:00:00');
  calendarView=view;dirty=false;expandedDate=null;initialWeekScroll=view==='week';render();
  document.querySelector('#view-'+view).focus();
});
function refreshEditorCategories() {
  const select=document.querySelector('#editor select[name="category"]');
  if (!select) return;
  const current=select.value;
  select.replaceChildren(...categoryList.map(c=>new Option(c.name,c.id))); select.value=current;
}
const manager=document.querySelector('#manage-panel');
function closeManager() {
  if(saving || (categoryEdits.size && !confirm('Forkaste kategoriene du ikke har lagret?'))) return;
  categoryEdits.clear(); manager.hidden=true; manager.replaceChildren();
  document.querySelector('#manage-categories').setAttribute('aria-expanded','false');
  document.querySelector('#manage-categories').focus();
}
function drawManager() {
  const drafts=new Map([...manager.querySelectorAll('.category-row')].filter(row=>categoryEdits.has(row.dataset.categoryId)).map(row=>[row.dataset.categoryId,row]));
  manager.replaceChildren(element('h3','Administrer kategorier'),element('p','Endringer gjelder alle oppgaver, også fullførte. Forhåndsvisningen lagres først når du trykker Lagre.','day-help'));
  const close=element('button','Lukk kategorier');close.type='button';close.addEventListener('click',closeManager);manager.append(close);
  const presets=[['Blå','#4a7fc5'],['Gul','#b99a26'],['Grønn','#538759'],['Brun','#a27c55'],['Lilla','#8654ad'],['Rosa','#ba567a']];
  for(const item of categoryList) {
    if(drafts.has(item.id)){manager.append(drafts.get(item.id));continue;}
    let snapshot=structuredClone(item);
    const form=element('form',undefined,'category-row');form.dataset.categoryId=item.id;
    const heading=element('h4',item.name);form.append(heading);
    const nameLabel=element('label','Navn');const name=element('input');name.required=true;name.maxLength=40;name.value=item.name;nameLabel.append(name);
    const colorLabel=element('label','Egen farge');const color=element('input');color.type='color';color.value=item.color;colorLabel.append(color);
    const preview=element('div',undefined,'task category-preview');
    preview.append(element('span','Eksempeloppgave','task-title'),element('small',item.name));
    preview.setAttribute('aria-label','Forhåndsvisning');
    const refresh=()=>{preview.querySelector('small').textContent=name.value.trim()||'Kategorinavn';paintCategory(preview,item.id,color.value);};
    const mark=()=>{if(name.value!==snapshot.name||color.value.toLowerCase()!==snapshot.color.toLowerCase())categoryEdits.add(item.id);else categoryEdits.delete(item.id);refresh();};
    form.addEventListener('input',mark);
    const swatches=element('div',undefined,'category-swatches');
    for(const [label,value] of presets) {
      const button=element('button',label);button.type='button';button.style.borderBottom=`5px solid ${value}`;
      button.addEventListener('click',()=>{color.value=value;mark();});swatches.append(button);
    }
    const error=element('p','','error');error.setAttribute('role','alert');
    const save=element('button','Lagre kategori');save.type='submit';
    const cancel=element('button','Avbryt');cancel.type='button';
    cancel.addEventListener('click',()=>{
      const latest=categoryList.find(c=>c.id===item.id);
      if(!latest){categoryEdits.delete(item.id);form.remove();return;}
      snapshot=structuredClone(latest);
      name.value=latest.name;color.value=latest.color;heading.textContent=latest.name;error.textContent='';categoryEdits.delete(item.id);refresh();
    });
    form.append(nameLabel,colorLabel,swatches,preview,error,save,cancel);refresh();
    form.addEventListener('submit',async event=>{
      event.preventDefault();error.textContent='';
      try {
        if(!await persist(()=>editCategory(calendarStorage,item.id,name.value,color.value,snapshot)))return;
        snapshot=structuredClone(categoryList.find(c=>c.id===item.id));name.value=snapshot.name;heading.textContent=snapshot.name;categoryEdits.delete(item.id);
        refreshEditorCategories();redrawPreservingEditor();refresh();announce(`Kategorien «${snapshot.name}» er oppdatert.`);save.focus();
      } catch(failure) {error.textContent=/^(Kategorien er endret|Skriv |En kategori|Velg )/.test(failure.message)?failure.message:'Kategorien ble ikke lagret. Endringene dine er beholdt. Prøv igjen.';}
    });
    manager.append(form);
  }
  for(const [id,row] of drafts)if(!categoryList.some(c=>c.id===id))manager.append(row);
}
document.querySelector('#manage-categories').addEventListener('click',()=>{
  if(saving)return;
  if(!manager.hidden){closeManager();return;}
  load();if(blocked)return;
  drawManager();manager.hidden=false;document.querySelector('#manage-categories').setAttribute('aria-expanded','true');manager.querySelector('input')?.focus();
});
document.querySelector('#category-filter').addEventListener('change', event => setFilter(event.target.value));
document.querySelector('#clear-filter').addEventListener('click', () => {setFilter(''); document.querySelector('#category-filter').focus();});
const categoryPanel = document.querySelector('#category-panel');
document.querySelector('#category-form').addEventListener('input',()=>{categoryDirty=true;});
function closeCategoryPanel() {
  if (saving) return;
  categoryPanel.hidden = true;
  document.querySelector('#category-toggle').setAttribute('aria-expanded','false');
  document.querySelector('#category-toggle').focus();
}
document.querySelector('#category-toggle').addEventListener('click', () => {
  if (saving) return;
  categoryPanel.hidden = !categoryPanel.hidden;
  document.querySelector('#category-toggle').setAttribute('aria-expanded',String(!categoryPanel.hidden));
  if (!categoryPanel.hidden) document.querySelector('#category-name').focus();
});
document.querySelector('#category-cancel').addEventListener('click',()=>{
  if (saving) return;
  document.querySelector('#category-form').reset();
  document.querySelector('#category-error').textContent='';
  categoryDirty=false; closeCategoryPanel();
});
document.querySelector('#category-form').addEventListener('submit',async event => {
  event.preventDefault();
  const error = document.querySelector('#category-error'); error.textContent = '';
  const name = document.querySelector('#category-name').value.trim();
  try {
    if (!await persist(()=>addCategory(calendarStorage,name,document.querySelector('#category-color').value))) return;
    categoryList = readCategories(calendarStorage);
    const select = document.querySelector('#editor select[name="category"]');
    if (select) {
      const current = select.value; select.replaceChildren(...categoryList.map(c=>new Option(c.name,c.id))); select.value = current;
    }
    redrawPreservingEditor();
    if(!manager.hidden) drawManager();
    document.querySelector('#category-form').reset(); categoryDirty=false; closeCategoryPanel(); announce(`Kategorien «${name}» er lagret.`);
  } catch (failure) { error.textContent = failure.message.startsWith('Skriv ') || failure.message.startsWith('En kategori') || failure.message.startsWith('Velg ') ? failure.message : 'Kategorien ble ikke lagret. Opplysningene er beholdt. Prøv igjen.'; }
});
document.querySelector('#previous').addEventListener('click', () => navigate(-1));
document.querySelector('#next').addEventListener('click', () => navigate(1));
document.querySelector('#today').addEventListener('click', () => navigate(null));
document.querySelector('#undated-toggle').addEventListener('click', () => {
  if (saving) return;
  undatedOpen = !undatedOpen; drawUndated();
  if (undatedOpen) document.querySelector('#undated-heading')?.focus();
});
document.querySelector('#completed-toggle').addEventListener('click', () => {
  if (saving) return;
  completedOpen = !completedOpen; drawCompleted();
  if (completedOpen) document.querySelector('#completed-heading')?.focus();
});
document.querySelector('#tidy').addEventListener('click', async () => {
  try {
    if (!await persist(() => archiveCompleted(calendarStorage))) return;
    if (editorSnapshot?.completed && tasks.find(t => t.id === editorSnapshot.id)?.archived) editorSnapshot.archived = true;
    redrawPreservingEditor();
    announce('Fullførte oppgaver er ryddet bort. De er fortsatt lagret under Fullført.');
    document.querySelector('#completed-toggle').focus();
  } catch (error) { announce(writeError(error),true); document.querySelector('#tidy').focus(); }
});
window.addEventListener('beforeunload', event => { if (dirty || categoryDirty || categoryEdits.size) { event.preventDefault(); event.returnValue = ''; } });
window.addEventListener('saved-state', event => {
  if(![null,storageKey,journalKey].includes(event.detail.key))return;
  if (saving || document.querySelector('#editor')) {
    const notice='Oppgavene er endret i en annen fane. Utkastet ditt er beholdt. Nyere endringer blir ikke overskrevet når du lagrer.';
    if(event.detail.source==='external')announce(notice);
    if (pastEditorOpen() && event.detail.source==='external') document.querySelector('#past-status').textContent=notice;
    redrawPreservingEditor(); return;
  }
  load(); render({preserveWeekFocus:true});
});
load(); render();
function refreshToday() {
  if (!saving) refreshPastOverview();
  const today = dateKey(new Date());
  for (const cell of calendar.querySelectorAll('[data-date]')) {
    const current = cell.dataset.date === today;
    cell.classList.toggle('is-today', current);
    if (current) cell.setAttribute('aria-current', 'date'); else cell.removeAttribute('aria-current');
    cell.querySelector('.today-label')?.remove();
    if (current) cell.querySelector('.day-number').after(element('span', 'I dag', 'today-label'));
  }
  if (!saving && sidebarDate !== today) { load(); redrawPreservingEditor(); }
}
setInterval(refreshToday, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshToday(); });

const searchDialog=document.querySelector('#search-dialog');
const searchQuery=document.querySelector('#search-query');
const searchUnfinished=document.querySelector('#search-unfinished');
let searchPage=0,searchSelection=0;
const searchMonths=new Map();
function closeSearch() { searchSelection++;searchDialog.close();document.querySelector('#search-open').focus(); }
function searchTaskButton(task) {
  const button=element('button',undefined,'search-task');button.type='button';button.dataset.searchId=task.id;
  button.dataset.searchFocus=JSON.stringify(['task',task.id]);
  button.append(element('strong',task.title),element('span',`${categoryName(task.category)} · ${fullDate(task.date)}${task.start?` · ${task.start}–${task.end}`:''} · ${task.completed?'Fullført':'Uferdig'}`));
  button.addEventListener('click',async()=>{
    const selection=++searchSelection;
    try {
      await refreshStorage();
      if(selection!==searchSelection || !searchDialog.open)return;
      const state=readState(calendarStorage);
      const current=resolveTasks(state,[],task.recurrence?[task.recurrence.originalDate]:[]).find(t=>t.id===task.id);
      if(!current || JSON.stringify(current)!==JSON.stringify(task)) {
        drawSearch();document.querySelector('#search-error').textContent='Oppgaven er endret eller slettet. Resultatene er oppdatert. Velg oppgaven på nytt.';return;
      }
      if(!canLeave())return;
      dirty=false;
      document.querySelector('#editor')?.remove();
      searchDialog.close();
      openEditor(current.date,null,current);
    } catch { if(selection===searchSelection && searchDialog.open)document.querySelector('#search-error').textContent='Vi kunne ikke lese de lagrede oppgavene. Ingen data er endret. Prøv igjen.'; }
  });return button;
}
function drawSearch() {
  const list=document.querySelector('#search-results'),pages=document.querySelector('#search-pages'),status=document.querySelector('#search-status');
  const active=document.activeElement,focusKey=active?.dataset.searchFocus;
  list.replaceChildren();pages.replaceChildren();status.textContent='';document.querySelector('#search-error').textContent='';
  try {
    const state=readState(calendarStorage);categoryList=readCategories(calendarStorage);
    const options={unfinishedOnly:searchUnfinished.checked},roots=searchTasks(state,searchQuery.value,options);
    if(!normalizeSearch(searchQuery.value)){status.textContent='Skriv for å søke i tittel og beskrivelse.';return;}
    if(!roots.length){status.textContent='Ingen oppgaver eller aktiviteter passer til søket.';return;}
    searchPage=Math.min(searchPage,Math.floor((roots.length-1)/50));
    const ordinary=roots.filter(r=>r.kind==='task').length;
    const activities=roots.length-ordinary;
    status.textContent=`${ordinary} ${ordinary===1?'oppgave':'oppgaver'} og ${activities} ${activities===1?'aktivitet':'aktiviteter'}. Side ${searchPage+1} av ${Math.ceil(roots.length/50)}.`;
    for(const root of roots.slice(searchPage*50,searchPage*50+50)) {
      const row=element('li');list.append(row);
      if(root.kind==='task'){row.append(searchTaskButton(root.task));continue;}
      const toggle=element('button',`${root.title} · ${categoryName(root.series.task.category)} · ${recurrenceLabels[root.series.frequency]}${root.series.stoppedAfter?' · Stoppet':''}`,'search-group');
      toggle.type='button';toggle.dataset.seriesId=root.id;toggle.setAttribute('aria-expanded',String(searchMonths.has(root.id)));
      toggle.dataset.searchFocus=JSON.stringify(['series',root.id]);
      toggle.addEventListener('click',()=>{
        if(searchMonths.has(root.id))searchMonths.delete(root.id);
        else searchMonths.set(root.id,(root.nearestDate??dateKey(new Date())).slice(0,7));
        drawSearch();[...list.querySelectorAll('.search-group')].find(n=>n.dataset.seriesId===root.id)?.focus();
      });row.append(toggle);
      if(!searchMonths.has(root.id))continue;
      const month=searchMonths.get(root.id),[year,m]=month.split('-').map(Number);
      const panel=element('section',undefined,'search-dates');
      const heading=element('h3',new Intl.DateTimeFormat('nb-NO',{month:'long',year:'numeric'}).format(new Date(year,m-1,1)));heading.tabIndex=-1;
      heading.dataset.searchFocus=JSON.stringify(['month-heading',root.id]);
      const navigation=element('div',undefined,'search-month-nav');
      for(const [delta,label] of [[-1,'Forrige måned'],[1,'Neste måned']]) {
        const button=element('button',label);button.type='button';
        button.dataset.searchFocus=JSON.stringify(['month',root.id,delta]);
        const target=new Date(year,m-1+delta,1);button.disabled=target.getFullYear()<1000 || target.getFullYear()>9999;
        button.addEventListener('click',()=>{searchMonths.set(root.id,dateKey(target).slice(0,7));drawSearch();[...list.querySelectorAll('.search-dates')].find(n=>n.dataset.seriesId===root.id)?.querySelector('h3').focus();});navigation.append(button);
      }
      panel.dataset.seriesId=root.id;panel.append(heading,navigation);row.append(panel);
      const matches=searchSeriesMonth(state,root.id,searchQuery.value,month,options);
      if(!matches.dated.length)panel.append(element('p','Ingen treff i denne måneden. Velg en annen måned.'));
      for(const task of matches.dated)panel.append(searchTaskButton(task));
      if(matches.undated.length){panel.append(element('h4','Uten dato'));for(const task of matches.undated)panel.append(searchTaskButton(task));}
    }
    if(roots.length>50)for(const [delta,label] of [[-1,'Forrige resultatside'],[1,'Neste resultatside']]) {
      const button=element('button',label);button.type='button';button.disabled=searchPage+delta<0 || (searchPage+delta)*50>=roots.length;
      button.dataset.searchFocus=JSON.stringify(['page',delta]);
      button.addEventListener('click',()=>{searchPage+=delta;drawSearch();document.querySelector('#search-heading').setAttribute('tabindex','-1');document.querySelector('#search-heading').focus();});pages.append(button);
    }
  } catch { document.querySelector('#search-error').textContent='Vi kunne ikke lese de lagrede oppgavene. Ingen data er endret. Prøv igjen.'; }
  finally {
    // Only replace focus lost with a rendered result; inputs retain their selection,
    // and unrelated editor focus must never be moved by a background refresh.
    if(searchDialog.open && focusKey && !active.isConnected) {
      const replacement=[...searchDialog.querySelectorAll('[data-search-focus]')].find(node=>node.dataset.searchFocus===focusKey && !node.disabled);
      (replacement??searchQuery).focus({preventScroll:true});
    }
  }
}
document.querySelector('#search-open').addEventListener('click',()=>{
  if(saving)return;
  drawSearch();searchDialog.showModal();searchQuery.focus();
});
document.querySelector('#search-close').addEventListener('click',closeSearch);
searchDialog.addEventListener('close',()=>searchSelection++);
searchDialog.addEventListener('input',()=>searchSelection++);
searchDialog.addEventListener('click',event=>{if(!event.target.closest('.search-task'))searchSelection++;});
searchDialog.addEventListener('cancel',event=>{event.preventDefault();closeSearch();});
searchDialog.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();closeSearch();}},true);
for(const control of [searchQuery,searchUnfinished])control.addEventListener('input',()=>{searchPage=0;searchMonths.clear();drawSearch();});
window.addEventListener('saved-state',event=>{if(searchDialog.open && [null,storageKey,journalKey].includes(event.detail.key))drawSearch();});


// Restore is a separate confirmed action; drafts are never discarded by it.
const backupDialog=document.querySelector('#backup-dialog');
const backupError=document.querySelector('#backup-error'),backupStatus=document.querySelector('#backup-status');
const backupFile=document.querySelector('#backup-file'),backupApply=document.querySelector('#backup-apply'),backupConfirm=document.querySelector('#backup-confirm');
let preview=null,previewTicket=0,backupBusy=false;
const draftsResolved=()=>!dirty&&!categoryDirty&&!categoryEdits.size&&!saving&&!appearanceHasDraft();
function clearPreview(){preview=null;previewTicket++;backupConfirm.checked=false;backupApply.disabled=true;document.querySelector('#backup-preview').hidden=true;}
function closeBackup(){if(backupBusy)return;clearPreview();backupFile.value='';backupDialog.close();document.querySelector('#backup-open').focus();}
document.querySelector('#backup-open').addEventListener('click',()=>{if(saving)return;backupError.textContent='';backupStatus.textContent='';backupDialog.showModal();});
document.querySelector('#backup-close').addEventListener('click',closeBackup);
backupDialog.addEventListener('cancel',event=>{event.preventDefault();closeBackup();});
backupConfirm.addEventListener('change',()=>{backupApply.disabled=!backupConfirm.checked||!preview||!navigator.locks;});
document.querySelector('#backup-export').addEventListener('click',async()=>{
  if(backupBusy)return;backupBusy=true;backupError.textContent='';backupStatus.textContent='Klargjør sikkerhetskopien … Venter på ledig lagring og kontrollerer lagrede data.';
  const controls=[...backupDialog.querySelectorAll('button,input')].map(node=>[node,node.disabled]);controls.forEach(([node])=>node.disabled=true);
  try {
    const text=await exportBackup(localStorage,navigator.locks);
    const url=URL.createObjectURL(new Blob([text],{type:'application/json;charset=utf-8'}));
    const link=document.createElement('a');link.href=url;link.download='smart-todo-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
    backupStatus.textContent='Nedlasting er startet. Kontroller at filen er lagret i Nedlastinger før du fortsetter.';
  } catch(error){backupStatus.textContent='';backupError.textContent=error.message;} finally {backupBusy=false;controls.forEach(([node,disabled])=>node.disabled=disabled);backupApply.disabled=!preview||!backupConfirm.checked||!navigator.locks;}
});
backupFile.addEventListener('change',async()=>{
  clearPreview();backupError.textContent='';backupStatus.textContent='';const file=backupFile.files[0];backupFile.value='';if(!file)return;
  const ticket=previewTicket;backupStatus.textContent='Kontrollerer sikkerhetskopien …';
  try {
    const data=await readBackupFile(file),expected=await capture(localStorage,navigator.locks);
    if(ticket!==previewTicket)return;
    backupStatus.textContent='Sikkerhetskopien er kontrollert og klar til forhåndsvisning.';preview={data,expected,filename:file.name};document.querySelector('#backup-summary').textContent=`Fil: ${preview.filename}. Eksportert: ${data.exportedAt}. ${backupSummary(data)}`;document.querySelector('#backup-preview').hidden=false;
    if(!navigator.locks)backupError.textContent='Trygg gjenoppretting krever en nettleser med Web Locks, for eksempel nyere Edge eller Chrome. Nedlasting og forhåndsvisning er fortsatt tilgjengelig.';
  } catch(error){if(ticket===previewTicket){backupStatus.textContent='';backupError.textContent=error.message;}}
});
backupApply.addEventListener('click',async()=>{
  if(backupBusy||!preview||!backupConfirm.checked)return;
  backupError.textContent='';backupStatus.textContent='';
  if(!draftsResolved()){backupError.textContent='Lagre eller avbryt åpne oppgave-, kategori- og utseendeutkast og vent til bildene er ferdige før du erstatter kalenderen.';return;}
  backupBusy=true;backupApply.disabled=true;
  const controls=[...document.querySelectorAll('button,input,select,textarea')].map(node=>[node,node.disabled]);controls.forEach(([node])=>node.disabled=true);
  try {
    await replaceSaved(localStorage,navigator.locks,preview.expected,replacement(preview.data),draftsResolved);
    // Success feedback is linked to this committed operation, never to a URL fragment.
    let reloadWithNotice=false;
    try {history.replaceState({...history.state,smartTodoRestore:crypto.randomUUID()},'');reloadWithNotice=true;} catch {}
    if(reloadWithNotice)location.reload();
    else {clearPreview();backupStatus.textContent='Sikkerhetskopien er gjenopprettet. Kalenderen er klar til bruk.';}
  } catch(error){backupError.textContent=error.name==='QuotaExceededError'?'Ikke nok lagringsplass til sikker gjenoppretting. Kalenderen er ikke endret. Frigjør plass og prøv igjen.':error.message;if(error.code==='recovery')window.dispatchEvent(new CustomEvent('recovery-failed',{detail:error}));}
  finally {backupBusy=false;controls.forEach(([node,disabled])=>node.disabled=disabled);backupApply.disabled=!preview||!backupConfirm.checked||!navigator.locks;}
});

}
