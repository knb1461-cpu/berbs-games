// The announcement bar. It always says "Berb's Games", so nobody mistakes it for a real emergency alert.
// Announcements come from the admin dashboard, or from content/announcements.json as long as the dashboard was never
// used for them. The copy built into the page is the backup.
const newsBar=$('#news');
let newsAt=0,newsShown='',newsTimer;
const hiddenNews=()=>{const v=read('hiddenNews',[]);return Array.isArray(v)?v.filter(x=>typeof x==='string'):[]};
const newsNow=()=>Logic.liveNews(content.announcements,Date.now(),hiddenNews());

function newsLink(n){
  if(!n.link||!Logic.safeLink(n.link.to)||typeof n.link.label!=='string')return '';
  const away=n.link.to[0]!=='#';
  return '<a href="'+escText(n.link.to)+'"'+(away?' target="_blank" rel="noopener noreferrer"':'')+'>'+escText(n.link.label)+'</a>';
}
const newsIcon=n=>{
  const own=typeof n.icon==='string'&&/^[a-z]+$/.test(n.icon)&&document.getElementById('i-'+n.icon)?n.icon:Logic.NEWS[n.type].icon;
  return icon(own==='spark'?'spark':'i-'+own);
};
function showNews(){
  const list=newsNow();
  if(!list.length){newsBar.hidden=true;newsBar.replaceChildren();newsShown='';sizeNews();return}
  newsAt=(newsAt%list.length+list.length)%list.length;
  const n=list[newsAt],stamp=n.id+'|'+newsAt+'|'+list.length+'|'+n.message+'|'+(n.title||'');
  if(stamp===newsShown){sizeNews();return}
  newsShown=stamp;newsBar.hidden=false;newsBar.dataset.type=n.type;
  const held=document.activeElement&&newsBar.contains(document.activeElement)?document.activeElement.dataset.news:'';
  newsBar.innerHTML='<div class="news-in"><span class="news-tag">'+(n.type==='urgent'?'<i class="news-dot"></i>':newsIcon(n))+
    "Berb's Games: "+Logic.NEWS[n.type].label+'</span><p class="news-text">'+(n.title?'<strong>'+escText(n.title)+'.</strong> ':'')+escText(n.message)+newsLink(n)+'</p><div class="news-tools">'+
    (list.length>1?'<button type="button" data-news="-1" aria-label="Previous announcement">'+icon('i-prev')+'</button><span>'+(newsAt+1)+'/'+list.length+'</span><button type="button" data-news="1" aria-label="Next announcement">'+icon('i-next')+'</button>':'')+
    (n.dismissible!==false?'<button type="button" data-news="hide" aria-label="Hide this announcement" title="Hide">'+icon('i-x')+'</button>':'')+'</div></div>';
  if(held){const again=newsBar.querySelector('[data-news="'+held+'"]');if(again)again.focus()}
  sizeNews();
}
// The side menu and top bar stick right below this bar, whatever its height.
function sizeNews(){
  const h=!newsBar.hidden&&getComputedStyle(newsBar).position==='sticky'?newsBar.offsetHeight:0;
  root.style.setProperty('--news-h',h+'px');
}
newsBar.addEventListener('click',e=>{
  const b=e.target.closest('[data-news]');if(!b)return;
  const list=newsNow(),n=list[newsAt];
  if(b.dataset.news==='hide'){
    if(n)save('hiddenNews',[...new Set([...hiddenNews(),n.id])].slice(-60));
    tone([659,494],.074);showNews();drawMenus(page);
    if(!newsNow().length)$('#view').focus({preventScroll:true});
    else{const x=newsBar.querySelector('[data-news=hide]');if(x)x.focus()}
    return;
  }
  newsAt+=Number(b.dataset.news);tone([740],.05);showNews();turnNews();
});
// Moves to the next one every 10 seconds, but not while it is being read, and never away from an urgent one.
function turnNews(){
  clearInterval(newsTimer);
  newsTimer=setInterval(()=>{
    if(launcher.hidden||document.hidden)return;
    const list=newsNow();
    if(list.length<2||prefersReduced.matches||list[newsAt%list.length].type==='urgent'||newsBar.matches(':hover,:focus-within')){showNews();return}
    newsAt++;showNews();
  },10000);
}

// ---- looking for newer announcements: when the page opens, then every ten minutes while someone is here
// The last answer of the server is kept for a day, so a repaired or closed game never shows up wrong for a moment.
const SITE_BOX='berbs.site.content';
const cleanSite=r=>({
  announcements:Array.isArray(r.announcements)?r.announcements.filter(Logic.validNews):null,
  games:Array.isArray(r.games)?r.games:[],updates:Array.isArray(r.updates)?r.updates:[],
  settings:{
    signups:!r.settings||r.settings.signups!==false,saving:!r.settings||r.settings.saving!==false,
    feedback:r.settings&&['everyone','accounts','off'].includes(r.settings.feedback)?r.settings.feedback:'everyone',
    featured:r.settings&&Array.isArray(r.settings.featured)?r.settings.featured.filter(x=>typeof x==='string').slice(0,6):[],
    duck:r.settings&&typeof r.settings.duck==='string'?r.settings.duck.slice(0,120):''
  }
});
let site=cleanSite({}),fileContent=content,contentAsked=0;
if(Api.on)try{const kept=JSON.parse(localStorage.getItem(SITE_BOX));if(kept&&Date.now()-kept.at<864e5)site=cleanSite(kept.site)}catch{}
function mixContent(){
  content=site.announcements?{...fileContent,announcements:site.announcements}:fileContent;
  games=Logic.mixGames(CATALOG.games,fileContent.gameStatus,site.games);
  updates=Logic.mixUpdates(UPDATES.updates,site.updates,allIds);
}
const newsText=()=>JSON.stringify(content.announcements),restText=()=>JSON.stringify([games,updates,site.settings]);
mixContent();
let drawnNews=newsText(),drawnRest=restText();   // what the page was drawn from
// Something arrived. The page is drawn again only when it shows something that changed. This runs right after the page
// opens, and a button that is replaced while someone presses it would swallow the click.
function useContent(){
  const before=new Set(newsNow().map(n=>n.id));
  mixContent();
  const newNews=newsText()!==drawnNews,newRest=restText()!==drawnRest;
  if(!newNews&&!newRest)return;
  drawnNews=newsText();drawnRest=restText();
  const alarm=newsNow().find(n=>n.type==='urgent'&&!before.has(n.id));
  if(alarm){newsAt=0;announce("Berb's Games server issue: "+alarm.message)}
  if(launcher.hidden){if(alarm&&running)tell("Berb's Games: "+alarm.message,9000);return}
  if(!page)return;
  showNews();drawMenus(page);
  if(newRest||page==='whats-new'&&pageSub==='announcements')refreshPage();
}
async function askContent(){
  contentAsked=Date.now();
  // Offline, or no server: the file or the built-in copy is used.
  const file=fetch('content/announcements.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(null,()=>null);
  const server=Api.on?Api.open('content',{},{timeout:9000}).then(null,()=>null):null;
  await Promise.all([
    file.then(v=>{if(v){fileContent=Logic.newerContent(BUILT_IN,v);useContent()}}),
    server&&server.then(v=>{if(!v)return;site=cleanSite(v);try{localStorage.setItem(SITE_BOX,JSON.stringify({at:Date.now(),site:v}))}catch{}useContent()})
  ]);
}
const contentReady=location.protocol==='file:'?Promise.resolve():askContent();
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&location.protocol!=='file:'&&Date.now()-contentAsked>6e5)askContent()});
setInterval(()=>{if(!document.hidden&&location.protocol!=='file:'&&Date.now()-contentAsked>=6e5)askContent()},6e4);
