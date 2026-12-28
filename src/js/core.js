// Shared helpers. The mini-game engine (games/mini/arcade.js) uses these by name:
// $, $$, ns, read, save, tone, sprite, celebration, integer, pick, escText, stage, prefersReduced.
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const ns='http://www.w3.org/2000/svg';
const root=document.documentElement;
const homeTitle=document.title;
const integer=n=>Math.floor(Math.random()*n),pick=items=>items[integer(items.length)];
const escText=s=>String(s).replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));
const randomId=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('');
const icon=(id,cls='')=>'<svg aria-hidden="true"'+(cls?' class="'+cls+'"':'')+'><use href="#'+id+'"/></svg>';

// ---- saves. Same prefix and keys as every earlier version of the site.
const SAVE_PREFIX='berbs.games.';
let canSave=true;
let afterSave=()=>{};   // cloud.js puts its own function here
function read(key,fallback){try{const s=localStorage.getItem(SAVE_PREFIX+key);return s===null?fallback:JSON.parse(s)}catch{return fallback}}
function save(key,value){try{localStorage.setItem(SAVE_PREFIX+key,JSON.stringify(value))}catch{canSave=false;return false}afterSave(SAVE_PREFIX+key);return true}

// ---- settings. The first choice in each list is the default.
const CHOICES={theme:['dark','light','classic'],fx:['auto','full','lite'],motion:['auto','off'],boot:['once','always','never'],hours:['12','24']};
function setting(name){const v=read('setting.'+name,null);return CHOICES[name].includes(v)?v:CHOICES[name][0]}

const osReduced=matchMedia('(prefers-reduced-motion: reduce)');
const prefersReduced={get matches(){return osReduced.matches||setting('motion')==='off'}};

// ---- short messages
let tipTimer;
function tell(message,time=2600){
  const tip=$('#notice');tip.textContent=message;tip.hidden=false;
  clearTimeout(tipTimer);tipTimer=setTimeout(()=>{tip.hidden=true},time);
}
const announce=text=>{$('#live').textContent=text};

// ---- sound
let sounds=read('sounds',true)!==false,audio;
function speaker(){
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return null;
  if(!audio)audio=new Audio();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
  return audio;
}
// Starting the sound system stops the page for a tenth of a second or more, but only once. It waits until the click
// that asked for it has done its work, so the first press of Play is as quick as the others.
function warmUp(then){setTimeout(()=>{try{if(speaker())then()}catch{}},0)}
function tone(notes=[554,831],duration=.09,volume=.037){
  if(!sounds)return;
  if(!audio){warmUp(()=>tone(notes,duration,volume));return}
  try{
    const out=speaker();if(!out)return;
    notes.forEach((hz,i)=>{
      const node=out.createOscillator(),gain=out.createGain(),t=out.currentTime+i*duration*.78;
      node.type='triangle';node.frequency.value=hz;gain.gain.setValueAtTime(.00001,t);
      gain.gain.exponentialRampToValueAtTime(volume,t+.008);gain.gain.exponentialRampToValueAtTime(.0001,t+duration+.055);
      node.connect(gain);gain.connect(out.destination);node.start(t);node.stop(t+duration+.07);
      node.onended=()=>{node.disconnect();gain.disconnect()};
    });
  }catch{}
}
function quack(){
  if(!sounds)return;
  if(!audio){warmUp(quack);return}
  try{
    const out=speaker();if(!out)return;
    [0,.13].forEach((delay,i)=>{
      const node=out.createOscillator(),band=out.createBiquadFilter(),gain=out.createGain(),t=out.currentTime+delay;
      node.type='sawtooth';node.frequency.setValueAtTime(i?430:470,t);node.frequency.exponentialRampToValueAtTime(i?210:250,t+.1);
      band.type='bandpass';band.frequency.setValueAtTime(1250,t);band.frequency.linearRampToValueAtTime(820,t+.1);band.Q.value=3.2;
      gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.16,t+.012);gain.gain.exponentialRampToValueAtTime(.0001,t+.12);
      node.connect(band);band.connect(gain);gain.connect(out.destination);node.start(t);node.stop(t+.14);
      node.onended=()=>{node.disconnect();band.disconnect();gain.disconnect()};
    });
  }catch{}
}
function showSound(){
  for(const b of [$('#sound'),$('#arcSound')]){
    b.setAttribute('aria-pressed',String(sounds));
    b.title=sounds?'Mute sounds':'Turn sounds on';
    b.querySelector('use').setAttribute('href',sounds?'#volume':'#mute');
  }
}
function setSounds(on){sounds=on;save('sounds',sounds);showSound();tone([622,932])}

// ---- sparkles
function sprite(name,cls){
  const el=document.createElementNS(ns,'svg'),use=document.createElementNS(ns,'use');
  el.setAttribute('viewBox',name==='shine'?'0 0 13 15':'0 0 11 11');
  el.classList.add(cls);use.setAttribute('href','#'+name);el.append(use);
  return el;
}
function burst(el,count,spread,colors,life){
  if(prefersReduced.matches||!el)return;
  const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
  for(let i=0;i<count;i++){
    const s=sprite('shine','particle'),d=spread(),a=i*Math.PI*2/count;
    s.setAttribute('aria-hidden','true');s.style.left=x+'px';s.style.top=y+'px';s.style.color=colors[i%colors.length];
    s.style.setProperty('--dx',Math.cos(a)*d+'px');s.style.setProperty('--dy',Math.sin(a)*d+'px');
    document.body.append(s);setTimeout(()=>s.remove(),life);
  }
}
const pop=(el,count=9)=>burst(el,count,()=>28+Math.random()*40,['#ffdd47','#ffa5d8','#b788ff','#fff5b2'],700);
const celebration=el=>burst(el,16,()=>50+integer(90),['#fff569','#ff70bb','#61ffdc','#fff'],700);

// ---- the duck and other drawings (from src/art, added by the build)
const DRAWINGS=%%DRAWINGS%%;
const duckNode=()=>{const t=document.createElement('template');t.innerHTML=DRAWINGS.duck.trim();return t.content.firstElementChild};

// ---- photos and painted art. They arrive after the page itself, so the menu shows first.
const artURL={};
const artVars={pig:'--pig',stickers:'--stickers',sky:'--sky'};
// Pictures and the two big games travel inside this page as base64 text. A plain loop is the fastest way back.
function decode64(text){
  const raw=atob(text.trim()),bytes=new Uint8Array(raw.length);
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
  return bytes;
}
function takeArt(name){
  const holder=document.getElementById('art-'+name);
  if(!holder||artURL[name])return;
  artURL[name]=URL.createObjectURL(new Blob([decode64(holder.textContent)],{type:holder.dataset.mime}));
  holder.remove();
  if(artVars[name])root.style.setProperty(artVars[name],'url("'+artURL[name]+'")');
  $$('img[data-art="'+name+'"]').forEach(img=>{img.src=artURL[name]});
}
window.berbArt=takeArt;
const picture=(name,alt,cls='')=>'<img data-art="'+name+'"'+(artURL[name]?' src="'+artURL[name]+'"':'')+' alt="'+escText(alt)+'"'+(cls?' class="'+cls+'"':'')+' draggable="false">';
