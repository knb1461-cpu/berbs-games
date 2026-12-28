// The overview, moving between the tabs, and starting up.
PANELS.start={
  title:'Hello, boss',text:'This is what is going on.',
  html(){
    const c=data.counts,live=data.settings.ownNews?data.news.filter(n=>newsStateOf(n)==='live').length:FILE_NEWS.announcements.filter(n=>Logic.newsState(n,now())==='live').length,todo=[],add=(pic,title,text,to)=>todo.push('<a class="pane todo" href="#/'+to+'">'+icon(pic)+'<span><b>'+title+'</b><small>'+text+'</small></span></a>');
    if(data.session.how==='code')add('i-key','Make a new USB key','You came in with a recovery code. Make a new key, and switch off the lost one.','keys');
    else if(liveKeys().length===1)add('i-key','Make a spare key','You have one key. A second one on another drive saves you a lot of trouble.','keys');
    if(data.codes<3)add('i-shield','Only '+count(data.codes,'recovery code')+' left','Make new ones before you need them.','keys');
    if(c.newFeedback)add('i-bug',count(c.newFeedback,'new message'),'From players.','feedback');
    if(!data.settings.signups)add('i-me','New accounts are off','Nobody can join right now.','website');
    if(!data.settings.saving)add('i-cloud','Cloud saving is off','Saves wait on the players\' computers.','website');
    for(const g of shownGames())if(g.launch&&(g.status==='maintenance'||g.access==='closed'))add('i-cone',escText(g.title)+(g.access==='closed'?' is closed':' is in maintenance'),'Nobody can start it.','games');
    return '<section class="tiles four">'+[[c.players,'players'],[c.newPlayers,'new this week'],[c.newFeedback,'new messages'],[live,'announcements up']].map(([n,t])=>'<div><b>'+n+'</b><span>'+t+'</span></div>').join('')+'</section>'+
      (todo.length?'<section class="group"><h2>Worth a look</h2><div class="todos">'+todo.join('')+'</div></section>':'<section class="pane"><p>Everything runs the way it should.</p></section>');
  }
};

const TABS=[['start','Overview','i-grid'],['news','Announcements','i-horn'],['games','Games','i-pad'],['changelog','Changelog','i-recent'],['feedback','Feedback','i-bug'],['website','Website','i-gear'],['keys','Security','i-key'],['log','Log','i-shield']];
const tabNow=()=>{const m=/^#\/([a-z]+)$/.exec(location.hash);return m&&TABS.some(t=>t[0]===m[1])?m[1]:'start'};
const menuHTML=()=>TABS.map(([id,label,pic])=>'<a href="#/'+id+'"'+(id===tabNow()?' aria-current="page"':'')+'>'+icon(pic)+'<span>'+label+'</span>'+(id==='feedback'&&data.counts.newFeedback?'<b class="unread">'+data.counts.newFeedback+'<span class="sr"> new</span></b>':'')+'</a>').join('');
// On a phone the tabs are one long row. It slides to the tab that is open.
function drawMenu(){
  const m=$('#menu');if(!m||!data)return;
  m.innerHTML=menuHTML();
  const a=m.querySelector('[aria-current=page]');m.scrollLeft+=a.getBoundingClientRect().left-m.getBoundingClientRect().left-(m.clientWidth-a.offsetWidth)/2;
}
function drawWho(){
  const left=desk?Math.max(0,Math.ceil((desk.until-now())/6e4)):0,quiet=desk?Math.round(desk.idle/6e4):0;
  const html=desk&&data?'<span class="desk-name">'+escText(data.username)+'<small>Locks '+(left>quiet?'itself after '+quiet+' quiet minutes':'in '+count(left,'minute'))+'</small></span><button type="button" class="btn go small" id="lockNow">'+icon('lock')+'Lock</button>':'';
  if($('#who').innerHTML!==html)$('#who').innerHTML=html;
  if(html)$('#lockNow').onclick=()=>lock('Locked. See you next time.');
}

// Draws whatever fits the moment: the door, or the tab from the address.
function draw(){
  const view=$('#view');drawWho();
  // Inside a frame another page could put something invisible on top and steal clicks.
  if(top!==self){view.innerHTML='<section class="pane sign-form door"><h1>Open it on its own</h1><p>For safety the dashboard does not work inside another page.</p></section>';return}
  if(!Api.on){
    view.innerHTML='<section class="pane sign-form door"><h1>Not switched on yet</h1><p>The dashboard is built, but it needs the accounts server, and this website is not connected to one'+(location.protocol==='file:'?'. It also does not work from a file on your computer':'')+'.</p><p>How to set it up is in the file docs/ACCOUNTS-SETUP.md. Until then you can change announcements in content/announcements.json.</p><p class="links"><a href="./">Back to the website</a></p></section>';
    return;
  }
  if(!desk){
    const d=DOOR[screen];
    view.innerHTML=TEST_NOTE+d.html();onForm($('#door'),d.run);if(d.ready)d.ready();
    if(reason)announce(reason);
    const first=$('#door input:not([type=file])');if(first&&matchMedia('(hover:hover)').matches)first.focus({preventScroll:true});
    scrollTo(0,0);return;
  }
  const p=PANELS[tabNow()];
  view.innerHTML='<div class="desk"><nav class="menu desk-menu" id="menu" aria-label="Dashboard"></nav><div class="desk-page" id="page"></div></div>';
  drawMenu();
  $('#page').innerHTML=TEST_NOTE+'<header class="desk-head"><h1 tabindex="-1">'+p.title+'</h1><p>'+p.text+'</p></header>'+p.html();
  if(p.ready)p.ready();
}
// Draws a tab again after something in it changed, without jumping around. A slow answer may come when another tab is open
// already. That one stays as it is, because something may be half done in it. Only the overview has nothing to lose.
function refresh(of){if(!desk||of&&![of,'start'].includes(tabNow()))return;const y=scrollY;draw();scrollTo(0,y)}
// Somebody else signs in: whatever the last person was writing is not theirs.
function dropPapers(){paper=newPaper();entry=null;mail=null;logLines=null;box='new'}

addEventListener('hashchange',()=>{if(!desk)return;draw();scrollTo(0,0);const h=$('.desk-head h1');h.focus({preventScroll:true});announce(h.textContent)});
addEventListener('beforeunload',e=>{if(desk&&(paperUsed()||entryUsed()))e.preventDefault()});
draw();
