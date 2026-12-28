// The menu, the small buttons, the dialogs, the duck and the big red button.
const PAGES=[
  {id:'home',label:'Home',icon:'house',dock:1},
  {id:'games',label:'All Games',short:'Games',icon:'i-grid',dock:1},
  {id:'mini',label:'Mini Games',short:'Minis',icon:'i-pad',dock:1},
  {id:'recent',label:'Recently Played',short:'Recent',icon:'i-recent'},
  {id:'favorites',label:'Favorites',short:'Faves',icon:'like',dock:1},
  {id:'whats-new',label:"What's New",short:'New',icon:'i-horn'},
  {id:'berb-os',label:'Berb OS',icon:'i-screen'},
  {id:'profile',label:'Profile',icon:'i-me'},
  {id:'settings',label:'Settings',icon:'i-gear'},
  {id:'about',label:"About Berb's Games",short:'About',icon:'infoMark'}
];
const newestUpdate=()=>updates[0].id;
const updateWaiting=()=>read('seenUpdate','')!==newestUpdate();
// Announcements that are up now and were not read yet. The bar shows them too, but one at a time.
const readNews=()=>{const v=read('readNews',[]);return Array.isArray(v)?v.filter(x=>typeof x==='string'):[]};
const unreadNews=()=>{const seen=new Set([...readNews(),...hiddenNews()]);return Logic.liveNews(content.announcements,Date.now()).filter(n=>!seen.has(n.id))};
function markRead(list){const ids=list.map(n=>n.id),had=readNews();if(ids.some(id=>!had.includes(id)))save('readNews',[...new Set([...had,...ids])].slice(-120))}
function freshNote(){
  const n=unreadNews().length;
  return n?'<b class="unread"><span class="sr">, </span>'+n+'<span class="sr"> unread'+(updateWaiting()?' and a new update':'')+'</span></b>':updateWaiting()?'<b class="new-dot"><span class="sr">New update</span></b>':'';
}

function menuLink(p,now){
  const note=p.id==='favorites'&&favorites.size?'<b class="count-bubble" aria-label="'+favorites.size+' saved">'+favorites.size+'</b>':
    p.id==='whats-new'?freshNote():'';
  return '<a href="#/'+p.id+'"'+(p.id===now?' aria-current="page"':'')+'>'+icon(p.icon)+
    '<span class="tab-long">'+escText(p.label)+'</span><span class="tab-short" aria-hidden="true">'+escText(p.short||p.label)+'</span>'+note+'</a>';
}
function drawMenus(now){
  const inSheet=PAGES.filter(p=>!p.dock);
  $('#menu').innerHTML=PAGES.map(p=>menuLink(p,now)).join('');
  $('#sheetMenu').innerHTML=inSheet.map(p=>menuLink(p,now)).join('');
  $('#dock').innerHTML=PAGES.filter(p=>p.dock).map(p=>{
    const note=p.id==='favorites'&&favorites.size?'<b class="count-bubble" aria-hidden="true">'+favorites.size+'</b>':'';
    return '<a href="#/'+p.id+'"'+(p.id===now?' aria-current="page"':'')+'>'+icon(p.icon)+'<span>'+escText(p.short||p.label)+'</span>'+note+'</a>';
  }).join('')+'<button type="button" id="moreKnob" aria-haspopup="dialog" aria-controls="sheet"'+(inSheet.some(p=>p.id===now)?' aria-current="true"':'')+'>'+icon('i-more')+'<span>More</span>'+freshNote()+'</button>';
}
function drawWho(){
  const name=displayName(),how=Cloud.status();
  $('#who').innerHTML=(how.dot?'<i class="cloud-dot is-'+how.dot+'"></i>':'')+'<span class="face">'+avatar(person().avatar)+'</span><span>'+escText(name)+'</span>';
  $('#who').setAttribute('aria-label','Your profile: '+name+(how.text?'. '+how.text:''));$('#who').title=how.text;
}
$('#buildTag').textContent='v'+UPDATES.launcher.version+' '+UPDATES.launcher.channel+' · build '+UPDATES.launcher.build+(BACKEND.test?' · test server':'');

const sheet=$('#sheet'),ask=$('#ask');
document.addEventListener('click',e=>{
  if(e.target.closest('#moreKnob')){tone([659,784],.07);sheet.showModal()}
  else if(e.target.closest('#sheetMenu a'))sheet.close();
  else if(e.target.closest('#ask a[href^="#/"]'))ask.close();
});
$('#sheetClose').onclick=()=>sheet.close();
// A tap outside a dialog closes it.
for(const d of [sheet,ask])d.addEventListener('click',e=>{
  if(e.target!==d)return;
  const r=d.getBoundingClientRect();
  if(d.dataset.must!=='yes'&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close();
});
ask.addEventListener('cancel',e=>{if(ask.dataset.must==='yes')e.preventDefault()});
// A yes or no question. Resolves with true only when the yes button was pressed.
const question=(title,html,yes='OK')=>dialog({title,html,yes}).then(v=>v!==null);
// The same box with fields in it. Resolves with their values, or with null when it was called off.
//   run(values)  may do the work and answer with a sentence; then the box stays open and shows it
//   must         no way out except the yes button: for things that are shown only once
//   ready(box)   runs when the box is on screen
//   risky        a red yes button, for things that cannot be undone
let boxes=Promise.resolve();
function dialog(options){const mine=boxes.then(()=>showBox(options));boxes=mine.catch(()=>{});return mine}
function showBox({title,html,yes='OK',no='Cancel',run=null,must=false,wide=false,risky=false,ready=null}){
  $('#askTitle').textContent=title;$('#askBody').innerHTML='<form id="askForm" novalidate>'+html+'</form><p class="wrong" id="askWrong" role="alert" hidden></p>';
  const good=$('#askYes'),bad=$('#askNo'),form=$('#askForm'),wrong=$('#askWrong');
  good.textContent=yes;good.disabled=false;good.classList.toggle('risky',risky);bad.textContent=no;bad.hidden=must||!no;
  ask.dataset.must=must?'yes':'no';ask.classList.toggle('wide',wide);
  return new Promise(done=>{
    let answer=null,busy=false;
    const go=async()=>{
      if(busy)return;
      const values=Object.fromEntries(new FormData(form));let problem='';
      if(run){
        busy=true;good.disabled=true;wrong.hidden=true;ask.dataset.must='yes';
        try{problem=await run(values)||''}catch(e){problem=Api.why(e)}
        busy=false;good.disabled=false;ask.dataset.must=must?'yes':'no';
      }
      if(problem){wrong.textContent=problem;wrong.hidden=false;const first=form.querySelector('input:not([type=radio],[type=checkbox])');if(first)first.focus();return}
      answer=values;ask.close();
    };
    form.onsubmit=e=>{e.preventDefault();go()};
    good.onclick=go;bad.onclick=()=>{if(!busy)ask.close()};
    // Pressing Escape twice closes any dialog, whatever the page says. One that must be answered opens again.
    const end=()=>{
      if(!answer&&(must||busy)){ask.showModal();return}
      ask.removeEventListener('close',end);ask.dataset.must='no';done(answer);
    };
    ask.addEventListener('close',end);
    ask.showModal();
    if(ready)ready(form);
    const field=form.querySelector('input:not([type=radio],[type=checkbox])');
    (field||(must?good:bad)).focus({preventScroll:true});ask.scrollTop=0;   // a long box starts at its top
  });
}

$('#themeKnob').onclick=()=>{
  const list=CHOICES.theme,next=list[(list.indexOf(setting('theme'))+1)%list.length];
  setTheme(next);tone([523,784],.07);tell('Theme: '+THEME_NAME[next],1500);if(page==='settings')refreshPage();
};
$('#sound').onclick=$('#arcSound').onclick=()=>{setSounds(!sounds);if(page==='settings')refreshPage()};

// ---- full screen
const expanders=$$('.expand');
const isFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
function drawFull(){
  const on=isFull();
  expanders.forEach(b=>{
    b.hidden=!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
    b.title=on?'Exit full screen':'Enter full screen';
    b.setAttribute('aria-label',b.title);b.querySelector('use').setAttribute('href',on?'#exitfull':'#full');
  });
}
expanders.forEach(b=>b.onclick=async()=>{
  try{
    if(isFull())await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
    else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root);
    if(!player.hidden){const f=screenBox.querySelector('iframe');if(f)f.focus()}
  }catch{tell('Full screen is unavailable in this browser window.')}
});
document.addEventListener('fullscreenchange',drawFull);
document.addEventListener('webkitfullscreenchange',drawFull);
drawFull();

// ---- DO NOT PRESS
const swarm=$('#stampede'),redButtons=$$('[data-chaos]');
let stormTimer;
function clearStorm(){
  if(redButtons[0].getAttribute('aria-pressed')!=='true')return;
  clearTimeout(stormTimer);swarm.replaceChildren();redButtons.forEach(b=>b.setAttribute('aria-pressed','false'));
  $('#notice').hidden=true;
}
function stampede(){
  if(redButtons[0].getAttribute('aria-pressed')==='true'){clearStorm();return}
  if(prefersReduced.matches){tell('You pressed it. The pigs can fly now.');tone([294,370,440]);return}
  redButtons.forEach(b=>b.setAttribute('aria-pressed','true'));
  tone([294,392,494,587,784,988,1175],.07);
  tell('You had ONE job. 🐷',4200);
  if(page==='home')duckSays('I TOLD YOU. I literally told you.');
  const small=innerWidth<700,N=small?9:17;
  for(let i=0;i<N;i++){
    const pig=document.createElement('div'),left=i%2===0,side=left?1:-1;
    pig.className='flying';swarm.append(pig);
    const w=(small?38:50)+Math.random()*(small?65:108);
    pig.style.width=w+'px';
    const y=Math.random()*(innerHeight-w),start=left?-w-12:innerWidth+12,finish=left?innerWidth+12:-w-12;
    const mid=Math.max(0,y-60-Math.random()*160);
    const tf=(x,y,a)=>'translate('+x+'px,'+y+'px) scaleX('+(-side)+') rotate('+a+'deg)';
    pig.animate([{transform:tf(start,y,-18)},{transform:tf((start+finish)/2,mid,11)},{transform:tf(finish,y,-14)}],{duration:1600+Math.random()*930,delay:i*88,fill:'both',easing:'ease-in-out'});
  }
  stormTimer=setTimeout(clearStorm,4200);
}
redButtons.forEach(b=>b.onclick=stampede);

// ---- the duck talks
const QUACKS=[
  "Quack. That's all I got.",
  "I'm the only employee here and I work for bread.",
  "The leaf is not a hat. OK, it's a hat.",
  'Please stop poking me. Actually, keep going.',
  'If a game breaks, blame the pigs.',
  "I'd beat you at chess. I'd just need hands.",
  'There is a big red button. Do not press it. I am serious.',
  "My lawyer says I can't talk about Evil GTA.",
  'I put every star up there myself. My back hurts.',
  'I tried to drift once. I am a duck. It went badly.',
  'There are 50 secrets in SF Wheelie Life. I am not one of them.',
  'Fun fact: the pigs do not have a pilot license.',
  "I'm not lost. I live here.",
  'Your high scores are safe with me. I wrote them on my foot.',
  'One more game. Then homework. Then one more game.',
  "You've been staring at me for a while now.",
  'Star Stack: 10. Me: also 10.',
  'I failed the driving test. Both times. In the parking lot.'
];
let quackBag=[],spoke=0;
function hello(now=new Date()){
  if(site.settings.duck)return site.settings.duck;   // a line from the dashboard
  const h=now.getHours();
  if(h<5)return "It's very late. One more game, then bed. I mean it this time.";
  if(h<12)return "Good morning! I had bread for breakfast. It's always bread.";
  if(h<17)return 'Good afternoon! Pick a game before the pigs pick one for you.';
  if(h<22)return 'Good evening! Perfect time for one quick game. Or nine.';
  return "It's getting late. The duck is awake. The duck is always awake.";
}
function nextQuack(){
  if(!quackBag.length)quackBag=QUACKS.map((q,i)=>[Math.random(),q]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  return quackBag.pop();
}
function duckSays(text){
  const bubble=$('#bubble');if(!bubble)return;
  bubble.textContent=text;
  if(!prefersReduced.matches)bubble.animate([{transform:'rotate(1deg) scale(.86)',opacity:.3},{transform:'rotate(1deg) scale(1.03)',opacity:1},{transform:'rotate(1deg)'}],{duration:260,easing:'ease-out'});
}
function pokeDuck(button){
  spoke++;quack();pop(button,7);
  button.classList.remove('hop');void button.offsetWidth;button.classList.add('hop');
  const text=spoke===10?"That's ten pokes. I'm telling the pigs.":nextQuack();
  duckSays(text);announce('Berb says: '+text);
}
