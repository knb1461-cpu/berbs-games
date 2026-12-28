// What's New, Berb OS, Settings and About. The profile pages are in pages-account.js.

// ---- What's New
const UPDATE_PARTS=[['added','Added','i-check'],['changed','Changed','i-gear'],['fixed','Fixed','spark'],['known','Known issues','i-warn']];
function updateHTML(u){
  return '<article class="pane" id="update-'+u.id+'"><div class="side-note"><span class="when">'+longDay(u.date)+'</span>'+(u.version?'<b class="ver">v'+escText(u.version)+'</b>':'')+'<small>Build '+escText(u.build)+'</small></div><div><h2>'+escText(u.title)+'</h2>'+
    UPDATE_PARTS.filter(([k])=>u[k]&&u[k].length).map(([k,label,pic])=>'<h3 class="'+k+'">'+icon(pic)+label+'</h3><ul>'+u[k].map(t=>'<li>'+escText(t)+'</li>').join('')+'</ul>').join('')+'</div></article>';
}
function bulletinHTML(n){
  const when=n.publishAt?new Date(n.publishAt).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}):'';
  const live=Logic.newsState(n,Date.now())==='live',pic=Logic.NEWS[n.type].icon;
  return '<article class="bulletin pane" data-type="'+n.type+'">'+icon(pic==='spark'?'spark':'i-'+pic)+'<div><p class="when">'+Logic.NEWS[n.type].label+(when?' · '+when:'')+(live?' · Showing now':' · Ended')+'</p><h3>'+escText(n.title||Logic.NEWS[n.type].label)+'</h3><p>'+escText(n.message)+' '+newsLink(n)+'</p></div></article>';
}
const updateNames={launcher:'Launcher',site:'Website'};
// Everything that can be started, with its version, date and build, even when it has no update notes yet.
function versionsHTML(){
  const l=UPDATES.launcher,all=[{title:'Launcher',version:l.version+' '+l.channel,build:l.build,updated:(updates.find(u=>u.game==='launcher')||UPDATES.updates[0]).date},...games.filter(g=>g.launch)];
  return '<section class="block pane versions"><h2>Every version and build</h2><ul>'+all.map(g=>'<li><b>'+escText(g.title)+(g.status==='beta'?' '+statusChip(g):'')+'</b><span>v'+escText(g.version)+'</span><small>'+longDay(g.updated)+' · Build '+escText(g.build)+'</small></li>').join('')+'</ul></section>';
}
VIEWS['whats-new']={
  title:"What's New",
  html(sub){
    const ids=[...new Set(updates.map(u=>u.game))],only=ids.includes(sub)?sub:'',news=sub==='announcements',unread=news?0:unreadNews().length;
    const pill=(to,label,on,more='')=>'<a class="pill" href="#/whats-new'+(to?'/'+to:'')+'" aria-current="'+on+'">'+escText(label)+more+'</a>';
    const now=Date.now(),told=[...Logic.liveNews(content.announcements,now),...Logic.pastNews(content.announcements,now)];
    return pageTop(["What's",'New'],'Every change with its date, version and build number, plus the problems we already know about.')+
      '<nav class="pills" aria-label="Filter updates">'+pill('','All updates',!only&&!news)+ids.map(id=>pill(id,updateNames[id]||gameById(id).title,only===id)).join('')+pill('announcements','Announcements',news,unread?'<b class="unread">'+unread+'<span class="sr"> unread</span></b>':'')+'</nav>'+
      (news?'<section class="stack-list" aria-label="Announcements">'+(told.length?told.map(bulletinHTML).join(''):'<p class="quiet pane">'+icon('i-horn')+'<span>No announcements so far.</span></p>')+'</section>'
        :'<section class="log" aria-label="Updates">'+updates.filter(u=>!only||u.game===only).map(updateHTML).join('')+'</section>'+(only?'':versionsHTML()));
  },
  ready(sub){
    if(sub==='announcements')markRead(Logic.liveNews(content.announcements,Date.now()));
    if(updateWaiting())save('seenUpdate',newestUpdate());
    drawMenus(page);
  }
};

// ---- Berb OS: a drawing with one joke in it. Nothing here pretends to work.
const OS_LINES=['Berb OS is not built yet.','Clicking OK did not build it.','Still not built. Nice try though.','The duck is typing with its feet. Give it time.','Error 404: operating system not found. Bread not found either.','OK is just a button. It has no power here.'];
let osAt=0;
VIEWS['berb-os']={
  title:'Berb OS',
  html:()=>pageTop(['Berb','OS'],'A pretend computer inside your browser. This page is a preview: Berb OS is planned, and nothing below is real yet.')+
    '<section class="os" aria-label="Berb OS preview">'+picture('eye-star','','oracle')+'<div class="os-win" id="osWin"><header><i></i><i></i><i></i>berb-os.exe</header><div class="os-body">'+DRAWINGS.duck+'<div><strong>Oops.</strong><span id="osLine" role="status">'+OS_LINES[0]+'</span></div></div><div class="os-row"><button type="button" data-os>OK</button><button type="button" data-os>Also OK</button></div></div><div class="os-bar" aria-hidden="true">'+DRAWINGS.duck+'Start<span>Soon</span></div></section>'+
    '<section class="block"><div class="head">'+strip('The plan','#a46bff')+statusChip(gameById('berbos'))+'</div><ul class="plan">'+[
      ['i-screen','A desktop','with windows you can drag, stack and close.'],
      ['i-pad','A game shortcut','for everything on this site.'],
      ['i-find','A search app','that uses the official Google search service.'],
      ['volume','A music app','that uses the official Spotify player.'],
      ['i-gear','Wallpapers and themes','so your desktop can look as odd as you want.'],
      ['i-cloud','Your account','so your files and wallpaper can follow you to every computer.']
    ].map(([pic,b,t])=>'<li>'+icon(pic)+'<span><b>'+b+'</b> '+t+'</span></li>').join('')+'</ul></section>'
};
function pressOS(){
  osAt++;const text=OS_LINES[osAt%OS_LINES.length],win=$('#osWin');
  $('#osLine').textContent=text;tone([330,262],.09);
  if(!prefersReduced.matches){win.classList.remove('nudge');void win.offsetWidth;win.classList.add('nudge')}
}

// ---- Settings
const segment=(name,options)=>'<div class="seg">'+options.map(([v,t])=>'<label><input type="radio" name="set-'+name+'" value="'+v+'"'+(setting(name)===v?' checked':'')+'><span>'+t+'</span></label>').join('')+'</div>';
const choice=(name,title,text,options)=>'<fieldset class="row" role="radiogroup" aria-label="'+title+'"><div class="lead">'+title+'<small>'+text+'</small></div>'+segment(name,options)+'</fieldset>';
VIEWS.settings={
  title:'Settings',
  html(){
    const found=saveSummary(),hidden=hiddenNews().length,signed=Account.state()==='in';
    const theme='<section class="pane"><h2>Theme</h2><div class="looks" role="radiogroup" aria-label="Theme">'+
      CHOICES.theme.map(t=>'<label><input type="radio" name="set-theme" value="'+t+'"'+(setting('theme')===t?' checked':'')+'><span class="swatch look-'+t+'"></span>'+THEME_NAME[t]+'</label>').join('')+'</div></section>';
    const look='<section class="pane"><h2>Look and sound</h2>'+
      choice('fx','Effects','Auto uses the light version on small laptops.',[['auto','Auto'],['full','Full'],['lite','Light']])+
      choice('motion','Motion',osReduced.matches?'Your computer asks for less motion, so it stays off.':'Off stops the animations and the flying pigs.',[['auto','On'],['off','Off']])+
      choice('boot','Loading screen','Once per visit, every time, or never.',[['once','Once'],['always','Always'],['never','Never']])+
      choice('hours','Clock','',[['12','12 hour'],['24','24 hour']])+
      '<fieldset class="row" role="radiogroup" aria-label="Sounds"><div class="lead">Sounds<small>The menu and the mini games.</small></div><div class="seg"><label><input type="radio" name="sounds" value="on"'+(sounds?' checked':'')+'><span>On</span></label><label><input type="radio" name="sounds" value="off"'+(sounds?'':' checked')+'><span>Off</span></label></div></fieldset>'+
      (hidden?'<div class="row"><div class="lead">Hidden announcements<small>'+hidden+' hidden</small></div><button type="button" class="btn ghost" id="unhide">Show again</button></div>':'')+'</section>';
    const saves='<section class="pane"><h2>Your saves</h2>'+(found.length?'<ul class="found">'+found.map(f=>'<li><span>'+escText(f.name)+'</span><small>'+sizeText(f.size)+'</small></li>').join('')+'</ul>':'<p class="none-yet">Nothing is saved in this browser yet.</p>')+
      '<div class="btn-row"><button type="button" class="btn go" id="backup"'+(found.length?'':' disabled')+'>'+icon('i-down')+'Download backup</button><button type="button" class="btn ghost" id="restore">'+icon('i-up')+'Load a backup</button></div><input type="file" id="backupFile" accept=".json,application/json" aria-label="Backup file" hidden>'+
      (beforeRestore?'<p class="fine">You loaded a backup on this visit. <button type="button" class="undo" id="undoRestore">Undo that</button></p>':'')+
      '<p class="fine">'+(signed?'These saves are in your account as well. <a href="#/profile/account">See your cloud saves</a>.':'Saves stay in this browser, on this device. Clearing your browser data deletes them, so download a backup now and then'+(Account.state()==='guest'?' or <a href="#/profile/join">make an account</a>.':'.'))+' Songs you added inside SF Wheelie Life are not part of the file. Backups hold your game data, so only share them with people you trust.</p></section>';
    return pageTop(['Settings'],signed?'Theme, motion, loading screen, clock and sounds follow you to every computer. The effects level belongs to this one.':'Everything here is remembered in this browser.')+'<div class="cols"><div class="stack">'+theme+saves+'</div>'+look+'</div>';
  },
  ready(){
    $$('#view input[type=radio]').forEach(r=>r.onchange=()=>{
      const name=r.name.replace('set-','');
      if(name==='sounds'){setSounds(r.value==='on');return}
      if(name==='theme')setTheme(r.value);
      else{save('setting.'+name,r.value);applyLook();clockMinute='';drawClock()}
      tone([523,784],.07);
      if(!canSave)tell('This browser is not letting the site save, so this resets when you close the page.',4200);
    });
    $('#backup').onclick=downloadBackup;
    $('#restore').onclick=()=>$('#backupFile').click();
    $('#backupFile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)restoreBackup(f)};
    if($('#undoRestore'))$('#undoRestore').onclick=undoRestore;
    if($('#unhide'))$('#unhide').onclick=()=>{save('hiddenNews',[]);newsAt=0;showNews();refreshPage();tell('Announcements are back.')};
  }
};

// ---- About. The letter is the original text from the site's first version.
const aboutTabs=sub=>'<nav class="pills" aria-label="About pages">'+[['','The letter'],['feedback','Feedback and bugs']].map(([id,label])=>'<a class="pill" href="#/about'+(id?'/'+id:'')+'" aria-current="'+(id===sub)+'">'+label+'</a>').join('')+'</nav>';
VIEWS.about={
  title:"About Berb's Games",
  html:sub=>sub==='feedback'?pageTop(['Feedback'],'Found a bug, or have an idea? Berb reads all of it.')+aboutTabs('feedback')+feedbackHTML():pageTop(['About','Berb'],'')+aboutTabs('')+'<div class="about"><section class="letter pane"><div class="letter-top"><span aria-hidden="true">🎮</span><h2>WHY I MAKE GAMES</h2></div><div class="letter-body">'+
    '<p>I love coding, making weird ideas real, and having something fun to do in my free time.</p>'+
    '<p>Also, blockers keep blocking games—so I started making my own. <strong>If the games are blocked, the games shall be built.</strong> 😤</p>'+
    '<p><em>Made with code, chaos, and questionable amounts of free time. HAVE FUN</em>.</p>'+
    '<div class="signoff"><span class="sticker lovebird" aria-hidden="true"></span><a class="btn go" href="#/home">Back to games</a><span class="sticker ragebird" aria-hidden="true"></span></div></div></section>'+
    '<section class="pane"><h2>Good to know</h2><ul class="keys"><li><kbd>/</kbd> jumps to the search box from any page.</li><li><kbd>Esc</kbd> calls off the pigs.</li><li>Games open in their own tab. The same game can only run in one tab at a time, so your save never gets mixed up.</li><li>The games run in your browser. This site has no ads and does not track you.</li><li>You never need an account. If you make one, your saves are kept online too, and <a href="#/profile/account">you can see exactly what is stored</a>.</li></ul><p class="fine">Launcher '+escText(UPDATES.launcher.version+' '+UPDATES.launcher.channel)+', build '+escText(UPDATES.launcher.build)+'.</p></section></div>',
  ready(sub){if(sub==='feedback')readyFeedback()},
  still:sub=>sub==='feedback'&&!!$('#feedbackForm')&&($('#msgGo').disabled||$('#feedbackForm').elements.message.value!=='')
};

// ---- feedback. It goes to the same server as the accounts and is read in the admin dashboard.
function feedbackHTML(){
  const who=site.settings.feedback,signed=Account.state()==='in',shut=text=>'<section class="pane feedback"><h2>'+icon('i-bug')+'The box is closed</h2><p>'+text+'</p></section>';
  if(!Api.on)return shut('It needs the same server as the accounts, and that is not switched on yet. The problems we already know about are listed in <a href="#/whats-new">What\'s New</a>.');
  if(who==='off')return shut('No new messages right now. The problems we already know about are listed in <a href="#/whats-new">What\'s New</a>.');
  if(who==='accounts'&&!signed)return shut('Only players with an account can write at the moment. <a href="'+accountLink()+'">Sign in or join</a>.');
  return '<section class="pane feedback"><form id="feedbackForm" novalidate><fieldset><legend><b>What is it?</b></legend><div class="seg">'+[['bug','A bug'],['idea','An idea'],['other','Something else']].map(([v,t],i)=>'<label><input type="radio" name="kind" value="'+v+'"'+(i?'':' checked')+'><span>'+t+'</span></label>').join('')+'</div></fieldset>'+
    '<label class="field">About<select name="game"><option value="">The whole website</option>'+games.filter(g=>g.launch).map(g=>'<option value="'+g.id+'">'+escText(g.title)+'</option>').join('')+'</select></label>'+
    '<label class="field">Your message <span class="count" id="msgCount" aria-hidden="true"></span><textarea name="message" maxlength="2000" placeholder="What happened, and what did you do right before?"></textarea></label>'+
    '<p class="fine">Please leave out names, addresses and passwords. Sent along: the version of this site and the name of your browser'+(signed?', and your username':'')+'. Nothing else.</p><p class="wrong" id="msgWrong" role="alert" hidden></p><div class="btn-row"><button type="submit" class="btn go" id="msgGo">Send</button></div></form></section>';
}
// "Chrome 131 on Windows PC" helps to find a bug. The full browser signature would say more than anybody needs.
function browserName(){
  const u=navigator.userAgent,m=/(Edg|OPR|Firefox|CriOS|Chrome|Version)\/(\d+)/.exec(u.replace(/Chrome\/\d+[\d.]* (?=.*(?:Edg|OPR)\/)/,''));
  return (m?({Edg:'Edge',OPR:'Opera',CriOS:'Chrome',Version:'Safari'}[m[1]]||m[1])+' '+m[2]:'Unknown browser')+' on '+Cloud.device;
}
function readyFeedback(){
  const form=$('#feedbackForm');if(!form)return;
  const box=form.elements.message,wrong=$('#msgWrong'),button=$('#msgGo'),left=()=>!form.isConnected;   // went to another page before the answer came
  let last='',ticket='';   // the same message keeps its ticket, so it is stored once even when an answer got lost
  box.oninput=()=>{$('#msgCount').textContent=box.value.length?box.value.length+' / 2000':''};
  form.onsubmit=async e=>{
    e.preventDefault();if(button.disabled)return;
    button.disabled=true;wrong.hidden=true;
    const send={...Object.fromEntries(new FormData(form)),build:UPDATES.launcher.version+' '+UPDATES.launcher.channel+', build '+UPDATES.launcher.build,browser:browserName()};
    if(last!==JSON.stringify(send)){last=JSON.stringify(send);ticket=randomId()}
    try{
      await (Account.state()==='in'?Api.ask:Api.open)('feedback',{...send,ticket});
      tone([659,784,988],.07);if(left()){tell('Your message was sent. Thank you!',3600);return}
      form.outerHTML='<h2>'+icon('i-check')+'Sent. Thank you!</h2><p>Berb gets to it soon. There is no answer box, so watch What\'s New.</p><div class="btn-row"><a class="btn go" href="#/home">Back to games</a></div>';
      announce('Your message was sent.');
    }catch(e){
      const why=Api.why(e);wrong.textContent=why;wrong.hidden=false;button.disabled=false;tone([330,247],.12);
      if(left())tell('Your message was not sent. '+why,6000);
    }
  };
}
