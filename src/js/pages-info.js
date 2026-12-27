// What's New, Berb OS, Profile, Settings and About.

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
  const l=UPDATES.launcher,all=[{title:'Launcher',version:l.version+' '+l.channel,build:l.build,updated:UPDATES.updates.find(u=>u.game==='launcher').date},...games.filter(g=>g.launch)];
  return '<section class="block pane versions"><h2>Every version and build</h2><ul>'+all.map(g=>'<li><b>'+escText(g.title)+(g.status==='beta'?' '+statusChip(g):'')+'</b><span>v'+escText(g.version)+'</span><small>'+longDay(g.updated)+' · Build '+escText(g.build)+'</small></li>').join('')+'</ul></section>';
}
VIEWS['whats-new']={
  title:"What's New",
  html(sub){
    const ids=[...new Set(UPDATES.updates.map(u=>u.game))],only=ids.includes(sub)?sub:'',news=sub==='announcements';
    const pill=(to,label,on)=>'<a class="pill" href="#/whats-new'+(to?'/'+to:'')+'" aria-current="'+on+'">'+escText(label)+'</a>';
    const now=Date.now(),told=[...Logic.liveNews(content.announcements,now),...Logic.pastNews(content.announcements,now)];
    return pageTop(["What's",'New'],'Every change with its date, version and build number, plus the problems we already know about.')+
      '<nav class="pills" aria-label="Filter updates">'+pill('','All updates',!only&&!news)+ids.map(id=>pill(id,updateNames[id]||gameById(id).title,only===id)).join('')+pill('announcements','Announcements',news)+'</nav>'+
      (news?'<section class="stack-list" aria-label="Announcements">'+(told.length?told.map(bulletinHTML).join(''):'<p class="quiet pane">'+icon('i-horn')+'<span>No announcements so far.</span></p>')+'</section>'
        :'<section class="log" aria-label="Updates">'+UPDATES.updates.filter(u=>!only||u.game===only).map(updateHTML).join('')+'</section>'+(only?'':versionsHTML()));
  },
  ready(){if(updateWaiting()){save('seenUpdate',newestUpdate);drawMenus(page)}}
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
      ['lock','Accounts first.','Berb OS comes after sign-in and cloud saves are built.']
    ].map(([pic,b,t])=>'<li>'+icon(pic)+'<span><b>'+b+'</b> '+t+'</span></li>').join('')+'</ul></section>'
};
function pressOS(){
  osAt++;const text=OS_LINES[osAt%OS_LINES.length],win=$('#osWin');
  $('#osLine').textContent=text;tone([330,262],.09);
  if(!prefersReduced.matches){win.classList.remove('nudge');void win.offsetWidth;win.classList.add('nudge')}
}

// ---- Profile. Local only until accounts exist.
function statsHTML(){
  const played=recent.filter(r=>r.n>0),opens=played.reduce((n,r)=>n+r.n,0),records=shelf('mini').filter(g=>bestScore(g.id)).length;
  return [[played.length,'games tried'],[opens,'times opened'],[favorites.size,'favorites'],[records+'/'+shelf('mini').length,'mini records']].map(([n,t])=>'<div><b>'+n+'</b><span>'+t+'</span></div>').join('');
}
VIEWS.profile={
  title:'Profile',
  html:()=>pageTop(['Your','Profile'],'This profile lives in this browser only. Accounts and cloud saves are not built yet.')+
    '<div class="cols"><section class="pane"><h2>Player card</h2><div class="id-card"><span class="face" id="bigFace">'+avatar(profile.avatar)+'</span><div class="id-text"><strong id="bigName">'+escText(displayName())+'</strong><small>'+(rolledName()?'Rolled username: @'+escText(rolledName()):'Guest player')+'</small></div></div>'+
    '<label class="field">Display name<input id="nameBox" type="text" maxlength="20" autocomplete="off" spellcheck="false" placeholder="'+escText(rolledName()?'@'+rolledName():'Guest')+'" value="'+escText(profile.name)+'"></label>'+
    '<fieldset class="field"><legend>Picture</legend><div class="faces">'+AVATARS.map(a=>'<label><input type="radio" name="face" value="'+a.id+'"'+(a.id===profile.avatar?' checked':'')+' aria-label="'+a.label+'"><span class="face">'+avatar(a.id)+'</span></label>').join('')+'</div></fieldset></section>'+
    '<div class="stack"><section class="pane"><h2>Your numbers</h2><div class="tiles">'+statsHTML()+'</div><p class="fine">Counted since the new launcher came out. Older play time was never recorded, so it is not here.</p></section>'+
    '<section class="pane"><h2>Mini game records</h2><table class="scores"><tbody>'+shelf('mini').map(g=>'<tr><th scope="row">'+escText(g.title)+'</th><td'+(bestScore(g.id)?'>'+bestScore(g.id):' class="none">None yet')+'</td></tr>').join('')+'</tbody></table></section></div></div>',
  ready(){
    $('#nameBox').oninput=e=>{
      profile.name=e.target.value.replace(/\s+/g,' ').trimStart().slice(0,20);
      save('profile',{...profile,name:profile.name.trim()});
      $('#bigName').textContent=displayName();drawWho();
      if(!canSave)tell('Your name will last until you close this page.');
    };
    $$('input[name=face]').forEach(r=>r.onchange=()=>{
      profile.avatar=r.value;save('profile',{...profile,name:profile.name.trim()});
      $('#bigFace').innerHTML=avatar(r.value);drawWho();r.value==='duck'?quack():tone([659,880],.07);
    });
  }
};

// ---- Settings
const segment=(name,options)=>'<div class="seg">'+options.map(([v,t])=>'<label><input type="radio" name="set-'+name+'" value="'+v+'"'+(setting(name)===v?' checked':'')+'><span>'+t+'</span></label>').join('')+'</div>';
const choice=(name,title,text,options)=>'<fieldset class="row" role="radiogroup" aria-label="'+title+'"><div class="lead">'+title+'<small>'+text+'</small></div>'+segment(name,options)+'</fieldset>';
VIEWS.settings={
  title:'Settings',
  html(){
    const found=saveSummary(),hidden=hiddenNews().length;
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
      '<p class="fine">Saves stay in this browser, on this device. Clearing your browser data deletes them, so download a backup now and then. Songs you added inside SF Wheelie Life are not part of the file. Backups hold your game data, so only share them with people you trust.</p></section>';
    return pageTop(['Settings'],'Everything here is remembered in this browser.')+'<div class="cols"><div class="stack">'+theme+saves+'</div>'+look+'</div>';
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
VIEWS.about={
  title:"About Berb's Games",
  html:()=>pageTop(['About','Berb'],'')+'<div class="about"><section class="letter pane"><div class="letter-top"><span aria-hidden="true">🎮</span><h2>WHY I MAKE GAMES</h2></div><div class="letter-body">'+
    '<p>I love coding, making weird ideas real, and having something fun to do in my free time.</p>'+
    '<p>Also, blockers keep blocking games—so I started making my own. <strong>If the games are blocked, the games shall be built.</strong> 😤</p>'+
    '<p><em>Made with code, chaos, and questionable amounts of free time. HAVE FUN</em>.</p>'+
    '<div class="signoff"><span class="sticker lovebird" aria-hidden="true"></span><a class="btn go" href="#/home">Back to games</a><span class="sticker ragebird" aria-hidden="true"></span></div></div></section>'+
    '<section class="pane"><h2>Good to know</h2><ul class="keys"><li><kbd>/</kbd> jumps to the search box from any page.</li><li><kbd>Esc</kbd> calls off the pigs.</li><li>Games open in their own tab. The same game can only run in one tab at a time, so your save never gets mixed up.</li><li>Everything runs in your browser. This site has no ads and does not track you.</li></ul><p class="fine">Launcher '+escText(UPDATES.launcher.version+' '+UPDATES.launcher.channel)+', build '+escText(UPDATES.launcher.build)+'.</p></section></div>'
};
