// Small helpers that both pages use: the website and the admin dashboard.
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
// Everything that did not come from our own files goes through this before it becomes part of a page.
const escText=s=>String(s).replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));
// Headings are set in capitals. The name of a game that is written in small letters ("exact" in games.json) keeps them.
const titleHTML=s=>CATALOG.games.filter(g=>g.exact).reduce((html,g)=>html.split(escText(g.title)).join('<span class="exact">'+escText(g.title)+'</span>'),escText(s));
const randomId=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('');
const icon=(id,cls='')=>'<svg aria-hidden="true"'+(cls?' class="'+cls+'"':'')+'><use href="#'+id+'"/></svg>';

// ---- turns: what only one tab of this browser may do at a time
// A browser gives back the locks of a closed tab by itself, but Chrome sometimes needs many seconds for that. Until then a
// game that was just closed would look as if it were still open. So a page that goes away gives them back by hand, and
// that has to be the last thing it does: whoever waits for the turn must find everything saved.
const canLock=!!(navigator.locks&&navigator.locks.request);
let goodbye;
const gone=new Promise(done=>{goodbye=()=>done()});
const holdLock=(name,options,job)=>navigator.locks.request(name,options,lock=>Promise.race([job(lock),gone]));
// Listeners run in the order in which they were added, so this goes to the end of the line again after others were added.
function goodbyeLast(){removeEventListener('pagehide',goodbye);addEventListener('pagehide',goodbye)}
goodbyeLast();
// A page that comes back from the browser's memory (the Back button) has lost its turns and missed what other tabs did.
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});

// ---- short messages
let tipTimer;
function tell(message,time=2600){
  const tip=$('#notice');tip.textContent=message;tip.hidden=false;
  clearTimeout(tipTimer);tipTimer=setTimeout(()=>{tip.hidden=true},time);
}
const announce=text=>{$('#live').textContent=text};

// ---- files for the visitor to keep
const dateStamp=(now=new Date())=>{const two=n=>String(n).padStart(2,'0');return now.getFullYear()+'-'+two(now.getMonth()+1)+'-'+two(now.getDate())};
function download(name,text,type){
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([text],{type}));link.download=name;
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),4000);
}

// ---- one announcement, the way the bar shows it. The dashboard's preview is drawn by the same code.
function newsLink(n){
  if(!n.link||!Logic.safeLink(n.link.to)||typeof n.link.label!=='string')return '';
  const away=n.link.to[0]!=='#';
  return '<a href="'+escText(n.link.to)+'"'+(away?' target="_blank" rel="noopener noreferrer"':'')+'>'+escText(n.link.label)+'</a>';
}
const newsIcon=n=>{
  const own=typeof n.icon==='string'&&/^[a-z]+$/.test(n.icon)&&document.getElementById('i-'+n.icon)?n.icon:Logic.NEWS[n.type].icon;
  return icon(own==='spark'?'spark':'i-'+own);
};
const newsLine=n=>'<span class="news-tag">'+(n.type==='urgent'&&!n.icon?'<i class="news-dot"></i>':newsIcon(n))+"Berb's Games: "+Logic.NEWS[n.type].label+'</span><p class="news-text">'+
  (n.title?'<strong>'+escText(n.title)+(/[.!?:]$/.test(n.title)?'':'.')+'</strong> ':'')+escText(n.message)+newsLink(n)+'</p>';
