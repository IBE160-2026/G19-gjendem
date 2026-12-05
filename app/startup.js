import {initializeAppearance} from './appearance.js';
import {initializeCalendar} from './main.js';
import {journalKey,taskKey,appearanceKey,initializeStorage,refreshStorage} from './restore-storage.js';
function recoveryError(error){
 const notice=document.querySelector('#recovery-error');notice.hidden=false;
 notice.textContent=`Kalenderen kan ikke brukes før gjenopprettingen er fullført. ${error.message} Last siden på nytt for å prøve igjen.`;
 for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close();
 document.querySelector('main').inert=true;notice.tabIndex=-1;notice.focus();
}
try{
 window.addEventListener('recovery-failed',event=>recoveryError(event.detail));
 await initializeStorage(localStorage,navigator.locks,()=>{initializeAppearance();initializeCalendar();document.querySelector('main').inert=false;document.documentElement.dataset.ready='true';});
 window.addEventListener('storage',event=>{if([null,taskKey,appearanceKey,journalKey].includes(event.key))refreshStorage(event.key).catch(recoveryError);});
 let restored=false;
 try{if(typeof history.state?.smartTodoRestore==='string'){const {smartTodoRestore,...state}=history.state;history.replaceState(state,'');restored=true;}}catch{}
 if(restored)document.querySelector('#message').textContent='Sikkerhetskopien er gjenopprettet. Kalenderen er klar til bruk.';
}catch(error){recoveryError(error);}
