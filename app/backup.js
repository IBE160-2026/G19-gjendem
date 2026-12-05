import {readState,categories} from './model.js';
import {parseAppearance} from './appearance-state.js';
import {snapshot,withCalendarLocks} from './restore-storage.js';
export const maxBackupBytes=12*1024*1024;
const invalid=()=>Error('Ugyldig sikkerhetskopi. Velg en komplett Smart To-Do-fil. Ingen data er endret.');
export async function validateImage(url) {
  if(!url)return;
  let bytes;
  try {
    const encoded=url.slice('data:image/jpeg;base64,'.length);
    if(encoded.length%4!==0)throw invalid();
    bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
    if(btoa(String.fromCharCode(...bytes.slice(0,3)))!==encoded.slice(0,4) || bytes[0]!==255 || bytes[1]!==216 || bytes.at(-2)!==255 || bytes.at(-1)!==217)throw invalid();
    let offset=2,dimensions=false,scan=false;
    while(offset<bytes.length-2) {
      if(bytes[offset++]!==255)throw invalid();
      while(bytes[offset]===255)offset++;
      const marker=bytes[offset++];
      if(marker===0 || marker===216 || marker===217)throw invalid();
      const length=(bytes[offset]<<8)|bytes[offset+1];
      if(length<2 || offset+length>bytes.length-2)throw invalid();
      if([192,193,194].includes(marker)) {
        const height=(bytes[offset+3]<<8)|bytes[offset+4],width=(bytes[offset+5]<<8)|bytes[offset+6];
        if(length<8 || !width || !height || width>1600 || height>1600)throw invalid();
        dimensions=true;
      }
      offset+=length;
      if(marker===218){scan=true;break;}
    }
    if(!dimensions || !scan || offset>=bytes.length-2)throw invalid();
    // Browser decoding rejects damaged scan data, not merely a JPEG-looking prefix.
    if(typeof document!=='undefined' && typeof createImageBitmap!=='function')throw Error('decoder-unavailable');
    if(typeof createImageBitmap==='function') {
      const bitmap=await createImageBitmap(new Blob([bytes],{type:'image/jpeg'}));
      try {if(!bitmap.width || !bitmap.height || bitmap.width>1600 || bitmap.height>1600)throw invalid();} finally {bitmap.close();}
    }
  } catch(error) {if(error.message==='decoder-unavailable')throw Error('Denne nettleseren kan ikke kontrollere bilder. Bruk nyere Edge eller Chrome. Ingen data er endret.');throw Error('Sikkerhetskopien inneholder et ugyldig JPEG-bilde. Ingen data er endret.');}
}
async function validated(state,appearance) {
  let tasks,look;
  try {
    if(state?.tasks?.some(task=>Object.hasOwn(task,'recurrence')))throw invalid();
    for(const series of state?.series??[])encodeURIComponent(series.id);
    tasks=readState({getItem:key=>key==='smart-todo.v1'?JSON.stringify(state):null});
    look=parseAppearance(JSON.stringify(appearance));
  } catch {throw invalid();}
  await Promise.all([validateImage(look.image),validateImage(look.gridImage)]);
  return {state:tasks,appearance:look};
}
export async function parseBackup(text) {
  if(new TextEncoder().encode(text).length>maxBackupBytes)throw Error('Filen er for stor. Maksimal størrelse er 12 MB.');
  let value;try {value=JSON.parse(text);} catch {throw invalid();}
  if(!value || value.app!=='smart-todo' || value.format!=='calendar-backup')throw invalid();
  if(value.version!==1)throw Error('Denne versjonen av sikkerhetskopien støttes ikke. Ingen data er endret.');
  if(typeof value.exportedAt!=='string' || !Number.isFinite(Date.parse(value.exportedAt)))throw invalid();
  const data=await validated(value.state,value.appearance);
  return {...value,...data};
}
export async function readBackupFile(file) {
  if(file.size>maxBackupBytes)throw Error('Filen er for stor. Maksimal størrelse er 12 MB.');
  let text;try {text=await file.text();} catch {throw Error('Kunne ikke lese filen. Prøv å velge den på nytt. Ingen data er endret.');}
  return parseBackup(text);
}
export async function capture(storage,locks) {
  return locks?withCalendarLocks(locks,()=>snapshot(storage)):snapshot(storage);
}
export async function exportBackup(storage,locks) {
  let raw,data;
  try {raw=await capture(storage,locks);data=await validated(raw.tasks===null?{version:1,tasks:[]}:JSON.parse(raw.tasks),parseAppearance(raw.appearance));}
  catch {throw Error('Kunne ikke lese eller validere den lagrede kalenderen. Ingen sikkerhetskopi er lastet ned. Dataene er ikke endret.');}
  const text=JSON.stringify({app:'smart-todo',format:'calendar-backup',version:1,exportedAt:new Date().toISOString(),...data},null,2);
  if(new TextEncoder().encode(text).length>maxBackupBytes)throw Error('Kalenderen er for stor for sikkerhetskopiformatet (maks 12 MB). Ingen data er endret.');
  return text;
}
export function backupSummary(backup) {
  return `${backup.state.tasks.length} lagrede oppgaver (inkludert fullførte og ryddede), ${(backup.state.series??[]).length} gjentakende aktiviteter, ${categories.length+(backup.state.customCategories??[]).length} kategorier. Utseende med farger og ${[backup.appearance.image,backup.appearance.gridImage].filter(Boolean).length} bilder.`;
}
export const replacement=backup=>({tasks:JSON.stringify(backup.state),appearance:JSON.stringify(backup.appearance)});
