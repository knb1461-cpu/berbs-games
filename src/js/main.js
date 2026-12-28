// Moving between pages, and starting everything up.
const view=$('#view'),searchBox=$('#search');
let page='',pageSub='',wanted='',byLink=false;
const seats=new Map();   // how far each page was scrolled, for the Back button
let seat='';
if('scrollRestoration' in history)history.scrollRestoration='manual';

function readHash(){let h=location.hash.slice(1);try{h=decodeURIComponent(h)}catch{}return h}
let lastHash=null;
function go(){
  // One click can report itself twice (popstate, then hashchange). The second one changes nothing.
  const hash=readHash(),g=gameByRoute(hash);
  if(hash===lastHash)return;
  lastHash=hash;
  if(g){
    if(!launcher.hidden)seats.set(seat,scrollY);
    wanted=g.id;clearStorm();enterGame(g);return;
  }
  if(wanted||launcher.hidden){visit++;stopGame();wanted=''}
  gameMode(false);
  const [,name,sub='']=/^\/([\w-]+)(?:\/([\w-]+))?/.exec(hash)||['','home'];
  showPage(PAGES.some(p=>p.id===name)?name:'home',sub);
}
function showPage(name,sub){
  const first=!page,key=name+'/'+sub,same=page===name;
  if(!first&&seat!==key&&!$('#launcher').hidden&&view.childElementCount)seats.set(seat,scrollY);
  if(name!=='games'&&query&&!same){query='';searchBox.value='';$('#searchClear').hidden=true}
  page=name;pageSub=sub;seat=key;
  clearStorm();
  // No slide-in on the first page: on a slow computer it plays late, just as someone aims at a button.
  view.classList.toggle('still',first||same);
  view.innerHTML=VIEWS[name].html(sub);
  if(VIEWS[name].ready)VIEWS[name].ready(sub);
  drawMenus(name);drawWho();drawClock();showNews();
  document.title=VIEWS[name].title?VIEWS[name].title+" | Berb's Games":homeTitle;
  const searching=document.activeElement===searchBox;
  if(!first&&!same)announce((VIEWS[name].title||'Home')+' page');
  if(!first&&!searching&&byLink&&!same)view.focus({preventScroll:true});
  if(!(same&&byLink))scrollTo(0,byLink||first?0:seats.get(key)||0);
  byLink=false;
}
// Is somebody writing in a field of the page? Then it must not be drawn again underneath them.
const typing=()=>{const el=document.activeElement;return !!el&&view.contains(el)&&/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)&&!['radio','checkbox','file'].includes(el.type)&&el.value!==''};
// Draws the current page again without moving the reader.
function refreshPage(){
  if(launcher.hidden||!page)return;
  if(typing()||VIEWS[page].still&&VIEWS[page].still(pageSub)){drawMenus(page);drawWho();return}   // or what was typed is gone
  const y=scrollY,focused=document.activeElement,id=focused&&view.contains(focused)?focused.id:'';
  view.classList.add('still');
  view.innerHTML=VIEWS[page].html(pageSub);
  if(VIEWS[page].ready)VIEWS[page].ready(pageSub);
  drawMenus(page);drawWho();
  if(id&&document.getElementById(id))document.getElementById(id).focus({preventScroll:true});
  scrollTo(0,y);
}
window.addEventListener('popstate',go);
window.addEventListener('hashchange',go);

// ---- one listener for every button and link drawn by the pages
document.addEventListener('click',e=>{
  const t=e.target.closest('a,button');if(!t)return;
  if(t.dataset.play){
    // Ctrl-click, middle click and the like keep doing what the browser normally does.
    if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();openGame(gameById(t.dataset.play));return;
  }
  if(t.dataset.heart){toggleFavorite(t.dataset.heart,t);return}
  if('berb' in t.dataset){pokeDuck(t);return}
  if(t.dataset.spot){showSpot(Number(t.dataset.spot),'person');tone([740],.05);return}
  if(t.dataset.forget){forgetRecent(t.dataset.forget);return}
  if('os' in t.dataset){pressOS();return}
  if('clearSearch' in t.dataset){query='';searchBox.value='';$('#searchClear').hidden=true;if(location.hash==='#/games'){e.preventDefault();drawResults()}}
  const to=t.tagName==='A'&&t.getAttribute('href');
  if(to&&to.startsWith('#/')){
    byLink=true;tone([659,523],.06,.03);
    if(t.classList.contains('brand'))pop(t.querySelector('.duck'),9);
    if(to===location.hash){e.preventDefault();byLink=false;scrollTo({top:0,behavior:prefersReduced.matches?'auto':'smooth'})}
  }
});
$('#skip').onclick=e=>{e.preventDefault();view.focus({preventScroll:true});scrollTo(0,0)};

// ---- search: typing anywhere shows results on the All Games page
searchBox.oninput=()=>{
  query=searchBox.value;$('#searchClear').hidden=!query;
  if(page!=='games')location.hash='#/games';else drawResults();
};
$('#searchClear').onclick=()=>{searchBox.value='';searchBox.oninput();searchBox.focus()};
$('#find').onsubmit=e=>{
  e.preventDefault();
  const first=page==='games'&&$('#results .btn:not(:disabled)');
  if(first&&query.trim())first.focus();
};
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    clearStorm();
    if(document.activeElement===searchBox&&query){e.preventDefault();$('#searchClear').click()}
    return;
  }
  const writing=/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)&&e.target.type!=='radio';
  if(e.key==='/'&&!writing&&!launcher.hidden&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!sheet.open&&!ask.open){e.preventDefault();searchBox.focus();searchBox.select()}
});

// ---- another tab changed something: a game was opened, a heart was pressed, the theme changed
let syncTimer;
const changed=new Set();
window.addEventListener('storage',e=>{
  if(e.key!==null&&!String(e.key).startsWith(SAVE_PREFIX))return;
  const key=e.key===null?'':e.key.slice(SAVE_PREFIX.length);
  if(key==='sounds'){sounds=read('sounds',true)!==false;showSound()}
  if(!key||key.startsWith('setting.')){applyLook();clockMinute='';drawClock()}
  if(!key||key==='favorites')favorites=loadFavorites();
  if(!key||key==='recent')recent=loadRecent();
  if(!key||key==='profile')profile=loadProfile();
  if(launcher.hidden)return;
  changed.add(key);
  clearTimeout(syncTimer);
  syncTimer=setTimeout(()=>{const keys=[...changed];changed.clear();keys.forEach(catchUp)},60);
});
// Redraws as little as possible: replacing a button while someone is pressing it would swallow the click.
function catchUp(key){
  if(key==='hiddenNews'||key==='readNews'){showNews();drawMenus(page)}
  else if(key==='favorites'&&page!=='favorites')drawHearts();
  else if(key==='recent'||/^(best|fewestTurns)\./.test(key)){
    drawBadges();
    if(page==='home')$('#continue').innerHTML=continueHTML();
    else if(page==='recent'||page==='profile'&&!typing())refreshPage();
  }
  else if(key==='seenUpdate')drawMenus(page);
  else if(!typing())refreshPage();
}
// The NEW and UPDATED stickers and the best scores on the cards that are on screen.
function drawBadges(){
  $$('#view .card').forEach(card=>{
    const g=gameById(card.dataset.game);if(!g)return;
    card.querySelector('.chips').innerHTML=statusChip(g)+freshChip(g);
    card.querySelector('.meta').outerHTML=metaLine(g);
  });
}
// Coming back to this tab after a game: "2 minutes ago" and best scores need a fresh look.
document.addEventListener('visibilitychange',()=>{
  if(document.hidden||launcher.hidden)return;
  recent=loadRecent();drawClock();showNews();drawBadges();
  if(page==='home')$('#continue').innerHTML=continueHTML();
  else if(page==='recent')refreshPage();
});
osReduced.addEventListener('change',applyLook);
window.addEventListener('resize',sizeNews);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(sizeNews);

goodbyeLast();
applyLook();showSound();
go();
turnNews();
Cloud.watch(drawCloud);
if(Cloud.on()&&!launcher.hidden)Cloud.look();   // a game's own tab asks right before the game starts
