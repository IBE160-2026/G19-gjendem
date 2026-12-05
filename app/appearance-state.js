import {assertWritable} from './restore-storage.js';
export const appearanceKey='smart-todo.appearance.v1';
export const defaultAppearance={version:1,background:'#f5f6f8',calendar:'#ffffff',days:'#ffffff',image:'',gridImage:''};
export function parseAppearance(raw) {
  if(raw===null)return {...defaultAppearance};
  const value=JSON.parse(raw);
  if(!value || value.version!==1 || !['background','calendar','days'].every(k=>/^#[0-9a-f]{6}$/i.test(value[k])) || typeof value.image!=='string' || value.image.length>1500000 || (value.image!==''&&!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(value.image)))throw Error('Ugyldig lagret utseende. Velg nytt utseende eller tilbakestill.');
  const gridImage=value.gridImage===undefined?'':value.gridImage;
  if(typeof gridImage!=='string'||gridImage.length>1500000||(gridImage!==''&&!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(gridImage)))throw Error('Ugyldig lagret kalenderbilde. Velg nytt bilde eller tilbakestill.');
  return {version:1,background:value.background,calendar:value.calendar,days:value.days,image:value.image,gridImage};
}
export function textColour(hex) {
  const channels=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);
  const light=channels[0]*.2126+channels[1]*.7152+channels[2]*.0722;
  return light>.179?'#000000':'#ffffff';
}
export function saveAppearance(storage,value,expected) {
  assertWritable(storage);
  const raw=JSON.stringify(value);parseAppearance(raw);
  if(storage.getItem(appearanceKey)!==expected)throw Error('Utseendet er endret i en annen fane. Trykk Avbryt og åpne på nytt.');
  storage.setItem(appearanceKey,raw);return raw;
}
