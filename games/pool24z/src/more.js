// The part of the save that came with the Massive Chaos Update. It lies in the same save as everything else, under "more", so an
// old save simply has none yet and gets the normal values. Works without a browser.
import {clamp} from './math.js';
import {tidyKeys} from './keys.js';

export const REV=1;
export const AUDIO={master:.8,music:.35,balls:.85,cue:.8,menu:.5,ambience:.25,special:.6,muteMusic:false,clean:false};
export const CHAOS={level:1,crowd:1,shake:1,sounds:1,particles:1,animations:1,horror:true,memes:true,npcs:true,events:true,cinema:false};
export const STEPS=[0,.25,.5,1,1.5,2];
export const blankMore=()=>({
  rev:REV,audio:{...AUDIO},radio:{mode:'auto',shuffle:false,repeat:'all',track:'friday',small:true,open:false},heard:{idk:false},
  controls:{preset:'both',binds:{},auto:true,hints:true},chaos:{...CHAOS},access:{marks:false,big:false},
  done:{},n:{},seen:{},fav:{rooms:[],items:[]},open:{kristoff:false,exit:false},wonIn:[],login:{day:'',n:0},welcome:false,lessonsPaid:false,bed:{rgb:0,night:true,screens:true}
});
const is=v=>!!v&&typeof v==='object'&&!Array.isArray(v),num=(v,d,lo,hi)=>typeof v==='number'&&Number.isFinite(v)?clamp(v,lo,hi):d,word=(v,most=40)=>typeof v==='string'&&v.length>0&&v.length<=most;
const counts=(raw,most)=>{const o={};if(is(raw))for(const k of Object.keys(raw).slice(0,most))if(word(k)&&typeof raw[k]==='number'&&Number.isFinite(raw[k])&&raw[k]>0)o[k]=Math.min(raw[k],9e15);return o};
// Takes what is usable and fills the gaps. old: the settings of a save from before the update
export function repairMore(raw,old=null){
  const o=blankMore();
  if(!is(raw)){                                                          // the first time: what somebody had changed stays changed
    if(is(old)){if(old.muted===true)o.audio.muteMusic=false;if(typeof old.music==='number'&&Math.abs(old.music-.55)>.001)o.audio.music=clamp(old.music,0,1);if(typeof old.ambience==='number'&&Math.abs(old.ambience-.6)>.001)o.audio.ambience=clamp(old.ambience,0,1);if(typeof old.effects==='number'&&Math.abs(old.effects-.85)>.001)o.audio.balls=o.audio.cue=clamp(old.effects,0,1)}
    return o;
  }
  for(const [k,list] of [['audio',AUDIO],['chaos',CHAOS]])if(is(raw[k]))for(const i in list)o[k][i]=typeof list[i]==='number'?num(raw[k][i],list[i],0,i==='level'?2:1):typeof raw[k][i]==='boolean'?raw[k][i]:list[i];
  const r=raw.radio;if(is(r)){if(['auto','manual'].includes(r.mode))o.radio.mode=r.mode;if(['off','one','all'].includes(r.repeat))o.radio.repeat=r.repeat;if(word(r.track))o.radio.track=r.track;for(const k of ['shuffle','small','open'])if(typeof r[k]==='boolean')o.radio[k]=r[k]}
  o.heard.idk=is(raw.heard)&&raw.heard.idk===true;const c=raw.controls;if(is(c)){if(['both','keyboard'].includes(c.preset))o.controls.preset=c.preset;o.controls.binds=tidyKeys(c.binds);for(const k of ['auto','hints'])if(typeof c[k]==='boolean')o.controls[k]=c[k]}
  if(is(raw.access))for(const k in o.access)o.access[k]=raw.access[k]===true;o.done=counts(raw.done,200);o.n=counts(raw.n,200);o.seen=counts(raw.seen,200);
  if(is(raw.fav))for(const k in o.fav)if(Array.isArray(raw.fav[k]))o.fav[k]=[...new Set(raw.fav[k].filter(v=>word(v)))].slice(0,80);if(is(raw.open))for(const k in o.open)o.open[k]=raw.open[k]===true;
  if(Array.isArray(raw.wonIn))o.wonIn=[...new Set(raw.wonIn.filter(v=>word(v)))].slice(0,60);if(is(raw.login)){if(word(raw.login.day,10))o.login.day=raw.login.day;o.login.n=num(raw.login.n,0,0,1e6)}
  o.welcome=raw.welcome===true;o.lessonsPaid=raw.lessonsPaid===true;const b=raw.bed;if(is(b)){o.bed.rgb=Math.floor(num(b.rgb,0,0,5));for(const k of ['night','screens'])if(typeof b[k]==='boolean')o.bed[k]=b[k]}
  return o;
}
