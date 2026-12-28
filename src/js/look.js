// Theme, effects level, stars and the clock.

// "Auto" picks the light version on small machines such as school Chromebooks: no blur, stars stay put.
function fxLevel(){
  const v=setting('fx');
  if(v!=='auto')return v;
  const cores=navigator.hardwareConcurrency||4,memory=navigator.deviceMemory||8;
  return cores<=4||memory<=4?'lite':'full';
}
const THEME_COLOR={dark:'#06020d',light:'#e4d5ff',classic:'#260951'};
const THEME_ICON={dark:'i-moon',light:'i-sun',classic:'i-grape'};
const THEME_NAME={dark:'Dark',light:'Light',classic:'Classic purple'};
function applyLook(){
  const theme=setting('theme');
  root.dataset.theme=theme;
  root.dataset.fx=fxLevel();
  root.dataset.motion=prefersReduced.matches?'off':'on';
  $('meta[name=theme-color]').content=THEME_COLOR[theme];
  const knob=$('#themeKnob');
  knob.querySelector('use').setAttribute('href','#'+THEME_ICON[theme]);
  knob.title='Theme: '+THEME_NAME[theme];knob.setAttribute('aria-label','Theme: '+THEME_NAME[theme]+'. Press to change');
  drawStars(theme);
}
let fade=null;
function setTheme(theme){
  save('setting.theme',theme);
  if(!document.startViewTransition||root.dataset.fx!=='full'||prefersReduced.matches){applyLook();return}
  // The browser drops the fade when the next one starts or the tab is hidden, and reports that as an error.
  // The theme itself still changes, so there is nothing to do about it.
  const mine=fade=document.startViewTransition(applyLook);
  themeShown=mine.ready.catch(()=>{});mine.finished.catch(()=>{}).then(()=>{if(fade===mine)fade=null});
}
// While the old and the new colors fade into each other, the browser gives every click to the page as a whole and not to
// the button under it. So the fade ends right there, and the click goes where it was meant to go.
document.addEventListener('click',e=>{
  if(!fade||e.target!==root)return;
  fade.skipTransition();fade=null;
  const el=document.elementFromPoint(e.clientX,e.clientY);
  if(el&&el!==root)el.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window,clientX:e.clientX,clientY:e.clientY}));
},true);

// ---- stars: three small tiles made once, then moved and faded by CSS alone. They are SVG text, because
// drawing them on a canvas made the page wait half a second for the graphics card while it was opening.
let starsFor='';
function drawStars(theme){
  const box=$('#stars'),kind=theme==='light'?'light':'dark';
  if(starsFor===kind)return;
  starsFor=kind;
  let seed=207;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const colors=kind==='light'?['#8b4dea','#d64bb0','#6a35b5','#ffffff','#b98cff']:['#f6e3ff','#9f86fd','#ffe3b8','#f1b7ff','#fff9ff','#b2a0ff'];
  const size=520;
  box.replaceChildren(...[[74,1],[42,2],[11,3]].map(([count,layer])=>{
    const el=document.createElement('i');
    let star='',shapes='';
    const bar=(x,y,w,h)=>{shapes+='<path '+star+' d="M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'z"/>'};
    for(let i=0;i<count;i++){
      const x=Math.floor(8+random()*(size-16)),y=Math.floor(8+random()*(size-16));
      star='fill="'+colors[Math.floor(random()*colors.length)]+'" fill-opacity="'+(.35+random()*.65).toFixed(2)+'"';
      if(layer===3){bar(x-4,y,9,1);bar(x,y-4,1,9);bar(x-1,y-1,3,3)}
      else if(layer===2){if(random()>.7){bar(x-2,y,5,1);bar(x,y-2,1,5)}else bar(x,y,2,2)}
      else bar(x,y,1,1);
    }
    el.style.backgroundImage='url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" shape-rendering="crispEdges">'+shapes+'</svg>')+'")';
    return el;
  }));
  if(kind==='dark')box.append(document.createElement('b'));
}

// ---- clock. Every character sits in its own cell, so the time doesn't wobble as digits change width.
let clockTimer,clockMinute='';
function drawClock(){
  clearTimeout(clockTimer);
  if(launcher.hidden)return;
  const now=new Date(),full=setting('hours')==='24',two=n=>String(n).padStart(2,'0');
  const hour=full?two(now.getHours()):String(now.getHours()%12||12);
  const text=hour+':'+two(now.getMinutes())+':'+two(now.getSeconds()),box=$('#clockTime');
  const half=full?'':now.getHours()<12?'AM':'PM';
  let cells=box.querySelectorAll('i');
  if(cells.length!==text.length||!!box.querySelector('small')===full){
    box.innerHTML=Array.from(text,c=>'<i'+(c===':'?' class="colon"':'')+'></i>').join('')+(full?'':'<small></small>');
    cells=box.querySelectorAll('i');
  }
  cells.forEach((el,i)=>{if(el.textContent!==text[i])el.textContent=text[i]});
  if(half)box.querySelector('small').textContent=half;
  const stamp=now.toDateString()+hour+now.getMinutes()+full;
  if(stamp!==clockMinute){
    clockMinute=stamp;
    const zone=style=>{try{return new Intl.DateTimeFormat('en-US',{timeZoneName:style}).formatToParts(now).find(p=>p.type==='timeZoneName').value}catch{return ''}};
    const date=now.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'});
    let place='';try{place=(Intl.DateTimeFormat().resolvedOptions().timeZone||'').split('/').pop().replace(/_/g,' ')}catch{}
    $('#clockDate').textContent=date+' · '+(zone('short')||'local time');
    $('#clock').title=[zone('long'),place].filter(Boolean).join(', ');
    $('#clock').setAttribute('aria-label','Clock: '+hour+':'+two(now.getMinutes())+(half?' '+half:'')+', '+now.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'})+', '+(zone('long')||'local time'));
  }
  clockTimer=setTimeout(drawClock,1004-now.getMilliseconds());
}
