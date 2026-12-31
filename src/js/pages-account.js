// Profile: player card, game library, achievements, and everything about the account.
// What happens is decided in account.js and cloud.js. This file is what it looks like.

// ---- achievements. Guests are counted right here. With an account, only what the server has confirmed counts.
function trophies(){
  const signed=!!Account.player(),got=new Map(Account.won().map(w=>[w.id,w.at]));
  return Rules.SLOT_IDS.flatMap(slot=>Rules.progress(slot,Store.slot(slot)).map(p=>{
    const a=Rules.ACHIEVEMENTS.find(a=>a.id===p.id);
    return {id:a.id,slot,game:a.game,title:a.title,text:a.text,goal:a.goal,now:p.now,full:p.done,won:signed?got.has(a.id):p.done,at:got.get(a.id)||''};
  }));
}
const meter=(now,goal,label)=>'<span class="meter" role="img" aria-label="'+escText(label)+'"><i style="width:'+Math.round(Math.min(1,now/goal)*100)+'%"></i></span>';
const shortDay=at=>{const t=Date.parse(at);return Number.isFinite(t)?new Date(t).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):''};
const longAgo=at=>{const t=Date.parse(at);return Number.isFinite(t)?Logic.ago(t,Date.now()):''};

// ---- what the pages share
const PROFILE_TABS=[['','Player card'],['library','My games'],['achievements','Achievements'],['account','Account']];
const TEST_NOTE=BACKEND.test?'<p class="test-note">'+icon('i-cone')+'<span>This is a test server on this computer. Accounts made here disappear when the preview is closed.</span></p>':'';
function profileTop(sub){
  const p=Account.player(),name=p?escText(p.username):'';
  const text={off:'This profile lives in this browser only. Accounts are not switched on yet.',guest:'You are playing as a guest, so everything is saved in this browser only.',
    in:'Signed in as '+name+'. Your saves go to your account.',over:'You were signed out. The saves here still belong to '+name+'.'}[Account.state()];
  return pageTop(['Your','Profile'],text)+TEST_NOTE+'<nav class="pills few" aria-label="Profile pages">'+PROFILE_TABS.map(([id,label])=>'<a class="pill" href="#/profile'+(id?'/'+id:'')+'" aria-current="'+(id===sub)+'">'+label+'</a>').join('')+'</nav>';
}
const cloudLine=()=>{const s=Cloud.status();return '<i class="cloud-dot is-'+(s.dot||'wait')+'"></i><span>'+escText(s.text)+'</span>'};
// The box that says what an account is good for, or how things are with the one that is open.
function accountBox(){
  const state=Account.state();
  if(state==='off')return '<section class="pane"><h2>Accounts</h2><p>Accounts and cloud saves are built, but not switched on yet. Until then your progress stays in this browser.</p><p class="fine">You can download a backup in <a href="#/settings">Settings</a> to keep it safe.</p></section>';
  if(state==='guest')return '<section class="pane join-box"><h2>'+icon('i-cloud')+'Take your games with you</h2><p>With a free account your money, bikes, cars, records and settings follow you to every computer. No email address needed.</p><div class="btn-row"><a class="btn go" href="#/profile/join">Create account</a><a class="btn ghost" href="#/profile/sign-in">Sign in</a></div></section>';
  if(state==='over')return '<section class="pane join-box"><h2>'+icon('i-cloud')+'You were signed out</h2><p>Your progress is still here and goes up as soon as you sign in again.</p><div class="btn-row"><a class="btn go" href="#/profile/sign-in">Sign in again</a><button type="button" class="btn ghost" data-do="guest">Play as a guest</button></div></section>';
  return '<section class="pane"><h2>'+icon('i-cloud')+'Cloud saves</h2><p class="cloud-line" id="cloudLine" role="status">'+cloudLine()+'</p><div class="btn-row"><a class="btn ghost" href="#/profile/account">Saves and account</a></div></section>';
}

// ---- the player card
const cardOf=p=>Rules.CARDS.some(c=>c.id===p.card)?p.card:'midnight';
const nameSize=name=>{const n=Math.max(...name.split(' ').map(w=>[...w].length));return n>14?'longer':n>9?'long':''};
// Finished HTML: the account's name, and the name from Roll a Username in its colors.
function underName(){
  const p=Account.player();
  if(!p)return rolledTag()||'Guest player';
  const since=Date.parse(p.since);
  return escText(p.username+(Number.isFinite(since)?' · Player since '+new Date(since).toLocaleDateString('en-US',{month:'long',year:'numeric'}):''))+rolledTag();
}
function cardPage(){
  const p=person(),list=trophies(),n=list.filter(t=>t.won).length,off=Account.state()==='over'?' disabled':'',signed=!!Account.player();
  return '<div class="cols"><section class="pane"><h2>Player card</h2><div class="id-card" id="idCard" data-card="'+cardOf(p)+'"><span class="face" id="bigFace">'+avatar(p.avatar)+'</span><div class="id-text"><strong id="bigName" class="'+nameSize(displayName())+'">'+bigNameHTML()+'</strong><small>'+underName()+'</small></div><a class="id-cups" href="#/profile/achievements" aria-label="'+n+' of '+list.length+' achievements">'+icon('i-cup')+n+'</a></div>'+
    '<label class="field">Display name<input id="nameBox" type="text" maxlength="20" autocomplete="off" spellcheck="false" placeholder="'+escText(signed?p.username:rolledName()?'@'+rolledName():'Guest')+'" value="'+escText(p.name)+'"'+off+'></label><p class="fine" id="nameNote" role="status">This is the name on your card. Better not use your real one.</p>'+
    '<fieldset class="field"'+off+'><legend>Picture</legend><div class="faces">'+AVATARS.map(a=>'<label><input type="radio" name="face" value="'+a.id+'"'+(a.id===p.avatar?' checked':'')+' aria-label="'+a.label+'"><span class="face">'+avatar(a.id)+'</span></label>').join('')+'</div></fieldset>'+
    '<fieldset class="field"'+off+'><legend>Card theme</legend><div class="card-picks">'+Rules.CARDS.map(c=>{
      const open=Rules.cardOpen(c.id,n);
      return '<label'+(open?'':' class="shut"')+'><input type="radio" name="card" value="'+c.id+'"'+(c.id===cardOf(p)?' checked':'')+(open?'':' disabled')+'><span class="card-pick" data-card="'+c.id+'">'+(open?'':icon('lock'))+'</span><b>'+c.label+'</b>'+(open?'':'<small>'+c.needs+' achievements</small>')+'</label>';
    }).join('')+'</div></fieldset></section>'+
    '<div class="stack">'+accountBox()+'<section class="pane"><h2>Your numbers</h2><div class="tiles">'+statsHTML()+'</div><p class="fine">Counted since the new launcher came out. Older play time was never recorded, so it is not here.</p></section>'+
    '<section class="pane"><h2>Mini game records</h2><table class="scores"><tbody>'+shelf('mini').map(g=>'<tr><th scope="row">'+escText(g.title)+'</th><td'+(bestLine(g.id)?'>'+medalTag(g.id)+(bestScore(g.id)||bestLine(g.id)):' class="none">None yet')+'</td></tr>').join('')+'</tbody></table></section></div></div>';
}
function statsHTML(){
  const played=recent.filter(r=>r.n>0),opens=played.reduce((n,r)=>n+r.n,0),records=shelf('mini').filter(g=>bestLine(g.id)).length;
  return [[played.length,'games tried'],[opens,'times opened'],[favorites.size,'favorites'],[records+'/'+shelf('mini').length,'mini records']].map(([n,t])=>'<div><b>'+n+'</b><span>'+t+'</span></div>').join('');
}
// Shows the card as it is stored, also after the server said no to a change.
function drawCard(){
  drawWho();
  if(!$('#idCard'))return;
  const p=person();
  $('#bigName').innerHTML=bigNameHTML();$('#idCard small').innerHTML=underName();$('#bigName').className=nameSize(displayName());$('#bigFace').innerHTML=avatar(p.avatar);$('#idCard').dataset.card=cardOf(p);
  $$('input[name=face]').forEach(r=>{r.checked=r.value===p.avatar});$$('input[name=card]').forEach(r=>{r.checked=r.value===cardOf(p)});
}
// Guests keep their card in this browser. With an account the server checks it and keeps it. Answers '' or what is wrong.
async function saveCard(patch){
  let wrong='';
  if(Account.player())try{await Account.change(patch)}catch(e){wrong=Api.why(e)}
  else{
    Object.assign(profile,patch);
    if(!save('profile',{...profile,name:profile.name.trim()}))tell('Your card will last until you close this page.');
  }
  drawCard();return wrong;
}
let nameTimer;
function readyCard(){
  const box=$('#nameBox'),signed=Account.state()==='in';
  const say=(text,bad)=>{const note=$('#nameNote');if(note){note.textContent=text;note.classList.toggle('wrong',!!bad)}};
  box.oninput=()=>{
    const name=box.value.replace(/\s+/g,' ').trimStart().slice(0,20);
    if(!signed){saveCard({name});return}
    const next=Rules.cleanName(name,Account.isAdmin());
    clearTimeout(nameTimer);
    if(next.error){say(next.error,true);return}
    say('Saving...');
    nameTimer=setTimeout(async()=>{if(!Account.player())return;const wrong=await saveCard({name:next.name});say(wrong||'Saved in your account.',!!wrong)},700);
  };
  $$('input[name=face]').forEach(r=>r.onchange=async()=>{
    $('#bigFace').innerHTML=avatar(r.value);r.value==='duck'?quack():tone([659,880],.07);
    const wrong=await saveCard({avatar:r.value});if(wrong)tell(wrong,4200);
  });
  $$('input[name=card]').forEach(r=>r.onchange=async()=>{
    $('#idCard').dataset.card=r.value;tone([523,784],.07);
    const wrong=await saveCard({card:r.value});if(wrong)tell(wrong,4200);
  });
}

// ---- the library: every game this player has, and what there still is to try
function libraryRow(g,cups){
  const slot=Rules.slotOfGame(g.id),r=recent.find(r=>r.id===g.id),mine=cups.filter(t=>t.game===g.id),got=mine.filter(t=>t.won).length;
  const save=g.shelf==='mini'?bestLine(g.id):Rules.summary(slot,Store.slot(slot));
  return '<article class="past pane" data-game="'+g.id+'" style="'+tint(g)+'"><div class="thumb '+coverClass(g)+'" aria-hidden="true">'+cover(g)+'</div><div class="past-in"><h2 class="past-name">'+titleHTML(g.title)+'</h2><p>'+
    escText([r?cap(playedWhen(r)):save?'':'Not played yet',r&&r.n?'Opened '+r.n+(r.n===1?' time':' times'):'',save].filter(Boolean).join(' · '))+'</p>'+
    (mine.length?'<p class="cups">'+icon('i-cup')+meter(got,mine.length,got+' of '+mine.length+' achievements')+'<small aria-hidden="true">'+got+'/'+mine.length+'</small></p>':'')+'</div>'+playButton(g)+'</article>';
}
function libraryPage(){
  const all=games.filter(g=>g.launch),mine=all.filter(g=>recent.some(r=>r.id===g.id)||hasSave(g.id)||favorites.has(g.id)).sort((a,b)=>lastPlayed(b.id)-lastPlayed(a.id)),rest=all.filter(g=>!mine.includes(g)),cups=trophies();
  return (mine.length?'<section class="history" aria-label="My games">'+mine.map(g=>libraryRow(g,cups)).join('')+'</section>':emptyBox('Your library is empty','Every game you play or put a heart on shows up here.','<a class="btn go" href="#/games">'+icon('i-grid')+'Pick a game</a>',true))+
    (rest.length?'<section class="block"><div class="head">'+strip('Not tried yet','#5df7ee')+'<p>'+(rest.length===1?'One game is':rest.length+' games are')+' still waiting for you.</p></div><div class="shelf minis five">'+rest.map(g=>gameCard(g)).join('')+'</div></section>':'');
}

// ---- achievements
const CUP_GROUPS=[['wheelie','SF Wheelie Life','#ffb02e'],['drift','Drift RNG!','#ff69c9'],['pool24z','pool24z','#7ff0bd'],['tennis','Table Tennis','#ffe451'],['minis','Mini games','#5df7ee'],['username','Roll a Username','#a46bff'],['launcher','Around the site','#9dff78']];
function achievementsPage(){
  const list=trophies(),n=list.filter(t=>t.won).length,signed=!!Account.player(),next=Rules.CARDS.find(c=>c.needs>n);
  return '<section class="pane cup-top">'+icon('i-cup')+'<div><h2>'+n+' of '+list.length+' achievements</h2>'+meter(n,list.length,n+' of '+list.length)+'<p>'+
    (next?'The '+escText(next.label)+' card theme opens at '+next.needs+'.':'Every card theme is open. Show-off.')+' '+(signed?'They are checked in the cloud and stay yours, whatever happens to a save.':Account.state()==='guest'?'With an account they are checked in the cloud and stay yours.':'')+'</p></div></section>'+
    CUP_GROUPS.map(([slot,title,color])=>{
      const some=list.filter(t=>t.slot===slot);
      return '<section class="block"><div class="head">'+strip(title,color)+'<p>'+some.filter(t=>t.won).length+' of '+some.length+'</p></div><ul class="cup-list">'+some.map(t=>'<li class="cup pane'+(t.won?' is-won':'')+'"><span class="cup-pic">'+icon(t.won?'i-cup':'lock')+'</span><div><h3>'+escText(t.title)+'</h3><p>'+escText(t.text)+'</p>'+
        (t.won?'<small>'+(t.at?'Unlocked '+escText(shortDay(t.at)):'Unlocked')+'</small>':t.full?'<small>Done. It counts as soon as this save is in the cloud.</small>':meter(t.now,t.goal,t.now+' of '+t.goal)+'<small>'+(t.goal===1?'Not yet':t.now.toLocaleString('en-US')+' / '+t.goal.toLocaleString('en-US'))+'</small>')+'</div></li>').join('')+'</ul></section>';
    }).join('');
}

// ---- the account page
const STORED='<details class="fold"><summary>What is stored about me?</summary><div><p>Your username, display name, picture, card theme, saves and achievements, the day you joined, and what kind of computer a save came from, like "Chromebook". Also feedback you send while you are signed in.</p><p>No email, no real name, no location, no tracking. Your password is kept by Supabase, the service that runs the accounts, in a scrambled form that nobody can read.</p><p>Against spam, a scrambled form of your internet address is kept for about a day. Supabase also writes technical logs of its own.</p><p>You can download everything or delete the account at any time.</p></div></details>';
function cloudRows(){
  const waiting=Cloud.unsent();
  return Rules.SLOT_IDS.map(slot=>{
    const m=Cloud.metaOf(slot),state=Cloud.state[slot],text=Rules.summary(slot,Store.slot(slot))||m&&m.summary||'';
    const how=state==='clash'?'Two different saves. Pick the one you want.':state==='newer'?'Saved by a newer version of this site. Reload the page.':state==='size'?'Too big for the cloud. It stays on this computer.':state==='room'?'This browser has no room for it.':
      state==='later'?(waiting.includes(slot)?'Also played on another computer. That gets sorted out when the open game is closed.':'There is a newer version in the cloud. It comes here when the open game is closed.'):
      waiting.includes(slot)?'The newest version is not in the cloud yet.':m?'Saved '+longAgo(m.at)+(m.device?' on a '+m.device:''):'Nothing saved yet.';
    return '<li class="cloud-row"><div><b>'+escText(Rules.SLOTS[slot].label)+'</b>'+(text?'<span>'+escText(text)+'</span>':'')+'<small'+(['clash','newer','size','room'].includes(state)?' class="warn"':'')+'>'+escText(how)+'</small>'+
      (m&&m.doubts&&m.doubts.length?'<small class="warn">Some numbers in this save do not add up, so it earns no achievements.</small>':'')+'</div>'+
      (state==='clash'?'<button type="button" class="btn go small" data-choose="'+slot+'">Pick one</button>':m&&slot!=='launcher'?'<button type="button" class="btn ghost small" data-older="'+slot+'">Older versions</button>':'')+'</li>';
  }).join('');
}
function accountPage(){
  const state=Account.state(),p=Account.player();
  if(state!=='in')return '<div class="cols">'+accountBox()+'<section class="pane"><h2>Good to know</h2><ul class="keys"><li>Guests can play everything. An account only adds the cloud.</li><li>Your progress here stays. When you sign in, you decide what your account gets.</li><li>If you forget your password, only your recovery code gets you back in. Write it down.</li></ul>'+(state==='off'?'':STORED)+'</section></div>';
  const line=(title,text,button)=>'<div class="row"><div class="lead">'+title+'<small>'+text+'</small></div>'+button+'</div>',knob=(what,label,cls='ghost')=>'<button type="button" class="btn '+cls+' small" data-do="'+what+'">'+label+'</button>';
  return '<div class="cols"><div class="stack"><section class="pane"><h2>'+icon('i-cloud')+'Cloud saves</h2><p class="cloud-line" id="cloudLine" role="status">'+cloudLine()+'</p><ul class="cloud-rows" id="cloudRows">'+cloudRows()+'</ul><div class="btn-row">'+knob('check','Check now')+'</div></section>'+
    (Cloud.offers().length?'<section class="pane join-box"><h2>Played here as a guest</h2><p>This computer has progress from before you signed in that your account does not have.</p><div class="btn-row">'+knob('bring','Bring it over','go')+'</div></section>':'')+'</div>'+
    '<div class="stack">'+(Account.isAdmin()?'<section class="pane join-box"><h2>'+icon('i-shield')+'Admin</h2><p>Announcements, games, changelog, feedback and website settings.</p><div class="btn-row"><a class="btn go" href="admin.html" target="berb-admin">Open the dashboard</a></div></section>':'')+
    '<section class="pane"><h2>'+icon('i-key')+'Your account</h2>'+line('Username',escText(p.username)+(Number.isFinite(Date.parse(p.since))?', since '+escText(shortDay(p.since)):''),knob('leave','Sign out','go'))+
      line('Password','Changing it signs out every other device.',knob('password','Change'))+line('Recovery code','Lost it? A new one makes the old one useless.',knob('code','New code'))+
      line('Other devices','For when you forgot to sign out somewhere.',knob('others','Sign them out'))+'</section>'+
    '<section class="pane"><h2>Your data</h2>'+line('Download everything','All saves, older versions and achievements in one file.',knob('download','Download'))+(Account.isAdmin()?line('Delete account','Not possible while this account runs the dashboard. Set up the dashboard with another account first.',''):line('Delete account','Gone for good, with everything in it.',knob('delete','Delete','ghost risky-text')))+STORED+'</section></div></div>';
}

// ---- choosing between two saves. The same boxes are used before a game starts (play.js) and on the account page.
function saveBoxes(slot){
  const m=Cloud.metaOf(slot);
  return [['mine','This computer',Rules.summary(slot,Store.slot(slot)),'Played here'],['theirs','Your account',m?m.summary:'',m?[m.device,longAgo(m.at)].filter(Boolean).join(', '):'']];
}
const twoSaves=slot=>'<div class="save-picks">'+saveBoxes(slot).map(([id,title,text,small])=>'<button type="button" class="save-pick" data-pick="'+id+'"><b>'+title+'</b><span>'+escText(text||'An empty save')+'</span><small>'+escText(small)+'</small></button>').join('')+'</div>';
const pickOne=(name,options,now)=>'<div class="save-picks">'+options.map(([id,title,text,small])=>'<label class="save-pick"><input type="radio" name="'+name+'" value="'+escText(id)+'"'+(String(id)===String(now)?' checked':'')+'><b>'+escText(title)+'</b><span>'+escText(text||'An empty save')+'</span><small>'+escText(small)+'</small></label>').join('')+'</div>';
async function chooseSave(slot){
  await Cloud.look({only:[slot]});
  if(page!=='profile')return;   // gone to another page before the answer came
  if(Cloud.state[slot]!=='clash'){tell(Cloud.state[slot]==='same'?'That is sorted out already.':Cloud.status().text,4200);drawCloud();return}
  const done=await dialog({title:'Which save do you want?',wide:true,yes:'Use this one',html:'<p>'+escText(Rules.SLOTS[slot].label)+' was played on two computers, and the saves are different. The one you do not pick stays in your account as an older version.</p>'+pickOne('which',saveBoxes(slot),'mine'),
    run:v=>Cloud.choose(slot,v.which)});
  if(done)tell('Done. That is your save now, on every computer.',3600);
}
const WHY={'replaced by your choice':'Replaced when you picked another one','not picked':'The one you did not pick','before going back':'From before you went back'};
async function showOlder(slot){
  const list=await Cloud.history(slot);
  if(page!=='profile')return;
  if(!list.length){tell('There are no older versions of this save yet.',3600);return}
  const when=c=>new Date(c.at).toLocaleString('en-US',{dateStyle:'medium',timeStyle:'short'});
  const done=await dialog({title:'Older versions',wide:true,yes:'Bring it back',html:'<p>'+escText(Rules.SLOTS[slot].label)+'. The save you have now becomes an older version itself, so you can always switch back.</p>'+
    pickOne('id',list.map(c=>[c.id,when(c),c.summary,[c.device,WHY[c.why]].filter(Boolean).join(' · ')]),list[0].id),run:v=>Cloud.goBack(slot,Number(v.id))});
  if(done)tell('That version is back.',3600);
}

// ---- after signing in: what this computer already had, and what is new
function offerRow(o){
  const label=escText(Rules.SLOTS[o.slot].label);
  if(o.pick)return '<fieldset class="offer"><legend>'+label+'</legend>'+pickOne('bring-'+o.slot,[['account','Keep my account\'s',o.theirs,'What you have now'],['guest','Use this computer\'s',o.mine,'The other one becomes an older version']],'account')+'</fieldset>';
  return '<label class="offer tick"><input type="checkbox" name="bring-'+o.slot+'" value="guest" checked><span><b>'+label+'</b> '+escText(o.mine)+'<small>'+(o.both?'Added to what your account has':'Your account has nothing yet')+'</small></span></label>';
}
async function offerProgress(asked){
  const list=Cloud.offers();
  if(!list.length||!asked&&(list.every(o=>o.minor)||Account.askedBefore()))return;
  let brought=0;
  await dialog({title:'Bring your progress along?',wide:true,yes:'Go',no:'Not now',html:'<p>You played on this computer before you signed in. What should your account get?</p>'+list.map(offerRow).join('')+'<p class="fine">Your guest progress also stays on this computer. It comes back when you sign out.</p>',
    run:async v=>{const slots=list.filter(o=>v['bring-'+o.slot]==='guest').map(o=>o.slot);await Cloud.adopt(slots);brought=slots.length}});
  Account.markAsked();
  if(brought)tell('Your progress is in your account now.',3600);
  if(page==='profile')refreshPage();
}
async function welcomeBack(){
  const at=updates.findIndex(u=>u.id===read('seenUpdate','')),fresh=updates.slice(0,at<0?1:at).slice(0,3),news=unreadNews().slice(0,3);
  if(!fresh.length&&!news.length)return;
  const go=await dialog({title:'Welcome back, '+displayName()+'!',yes:"What's new",no:'Later',html:'<p>Here is what happened since your last visit:</p><ul class="fresh-list">'+
    news.map(n=>'<li>'+newsIcon(n)+'<span><b>'+escText(n.title||Logic.NEWS[n.type].label)+'</b> '+escText(n.message)+'</span></li>').join('')+fresh.map(u=>'<li>'+icon('spark')+'<span><b>'+escText(u.title)+'</b> '+escText(longDay(u.date))+'</span></li>').join('')+'</ul>'});
  if(go)location.hash='#/whats-new'+(news.length?'/announcements':'');
}

// ---- the forms: sign in, join, forgot the password
const secretField=(name,label,auto,hint)=>'<label class="field">'+label+'<input type="password" data-secret name="'+name+'" autocomplete="'+auto+'" maxlength="72" autocapitalize="none" spellcheck="false">'+(hint?'<small>'+hint+'</small>':'')+'</label>';
const userField=(value,hint)=>'<label class="field">Username<input type="text" name="username" autocomplete="username" maxlength="20" autocapitalize="none" spellcheck="false" value="'+escText(value||'')+'">'+(hint?'<small>'+hint+'</small>':'')+'</label>';
const PEEK='<label class="tick"><input type="checkbox" data-peek><span>Show password</span></label>';
document.addEventListener('change',e=>{if('peek' in e.target.dataset)e.target.closest('form').querySelectorAll('[data-secret]').forEach(i=>{i.type=e.target.checked?'text':'password'})});
let formStart={name:'',wrong:''};   // what the next form begins with
const FORMS={
  'sign-in':{title:'Sign in',yes:'Sign in',html:()=>userField(formStart.name||(Account.player()||{}).username)+secretField('password','Password','current-password')+PEEK,
    links:'<a href="#/profile/recover">Forgot your password?</a><a href="#/profile/join">No account yet?</a>',
    async run(v){
      if(!v.username.trim()||!v.password)return 'Fill in your username and your password.';
      await Account.enter(v.username,v.password);arrive(true);
    }},
  join:{title:'Create account',yes:'Create account',text:'Free, and no email address needed. What you played here stays: you can take it with you in the next step.',
    html:()=>userField(formStart.name,'3 to 20 letters, numbers or _. Better not your real name.')+secretField('password','Password','new-password','At least 8 characters. Pick one you do not use anywhere else.')+PEEK,
    links:'<a href="#/profile/sign-in">I have an account already</a>',
    async run(v){
      const name=v.username.trim(),bad=Rules.usernameProblem(name)||Rules.passwordProblem(v.password,name);if(bad)return bad;
      if((await gamesOpen()).length)return 'Close your open game first, so its progress is saved.';
      let code;
      try{code=(await Account.join({username:name,password:v.password,name:profile.name,avatar:profile.avatar,card:profile.card})).code}
      catch(e){
        if(e.code!=='taken')throw e;
        // Taken, but maybe by this very player. When an answer gets lost on the way, browsers send the request again by
        // themselves, and then the name is taken by the first one. Whoever knows the password may come in either way.
        const mine=await Account.enter(name,v.password).catch(()=>null);
        if(!mine)throw e;
        if(!mine.made){tell('You have this account already, so you are signed in.',4200);arrive(true);return}
        code=await freshCode(v.password);
        if(!code){arrive(false);return}
      }
      await showCode(code,name,'Your account is ready! There is one more thing:');
      try{if(Account.state()!=='in')await Account.enter(name,v.password);arrive(false)}
      catch(e){formStart={name,wrong:'Your account is ready, but signing in did not work. '+Api.why(e)};location.hash='#/profile/sign-in'}
    }},
  recover:{title:'Forgot your password?',yes:'Set new password',text:'Your recovery code is the one you saved when you made the account. It works once, and you get a new one right after.',
    html:()=>userField(formStart.name)+'<label class="field">Recovery code<input type="text" name="code" autocomplete="off" maxlength="40" autocapitalize="characters" spellcheck="false" placeholder="ABCD-EFGH-JKLM-NPQR"></label>'+secretField('password','New password','new-password','At least 8 characters.')+PEEK,
    links:'<a href="#/profile/sign-in">Back to sign in</a>',foot:'<p class="fine">Lost the code too? Then only the owner of this website can help, with a new code from the admin dashboard.</p>',
    async run(v){
      const name=v.username.trim();
      if(!name||!v.code.trim())return 'Fill in your username and your recovery code.';
      const bad=Rules.passwordProblem(v.password,name);if(bad)return bad;
      if((await gamesOpen()).length)return 'Close your open game first, so its progress is saved.';
      let made;
      try{made=await Account.recover(name,v.code,v.password)}
      catch(e){
        if(e.code!=='code'&&e.code!=='offline')throw e;
        // The same here: the code may have worked, and only the answer is missing. The new password settles it.
        if(!await Account.enter(name,v.password).catch(()=>null))throw e;
        const code=await freshCode(v.password);
        if(!code){arrive(true);return}
        made={code,username:Account.player().username};
      }
      await showCode(made.code,made.username,'Your password is changed, and the old code is used up. Here is your new one:');
      try{if(Account.state()!=='in')await Account.enter(name,v.password);arrive(true)}
      catch(e){formStart={name,wrong:'Your new password is set, but signing in did not work. '+Api.why(e)};location.hash='#/profile/sign-in'}
    }}
};
// A new recovery code for somebody who is in, but never got to see one.
const freshCode=password=>Account.newCode(password).catch(()=>{tell('You are signed in, but there is no recovery code yet. Make one under Profile, Account.',7000);return ''});
const isForm=sub=>Object.prototype.hasOwnProperty.call(FORMS,sub);
function formPage(sub){
  const f=FORMS[sub],state=Account.state();
  if(state==='off')return '<div class="cols">'+accountBox()+'</div>';
  if(state==='in')return '<div class="cols">'+accountBox()+'</div>';
  if(sub==='join'&&!site.settings.signups)return '<section class="pane sign-form"><h2>Create account</h2><p>New accounts are switched off right now. Guests can play everything, and your progress on this computer is safe.</p><p class="links"><a href="#/profile/sign-in">I have an account already</a></p></section>';
  return '<section class="pane sign-form"><h2>'+f.title+'</h2>'+(f.text?'<p>'+f.text+'</p>':'')+'<form id="signForm" novalidate>'+f.html()+'<p class="wrong" id="signWrong" role="alert"'+(formStart.wrong?'>'+escText(formStart.wrong):' hidden>')+'</p><button type="submit" class="btn go" id="signGo">'+f.yes+'</button></form><p class="links">'+f.links+'</p>'+(f.foot||'')+(sub==='join'?STORED:'')+'</section>';
}
function readyForm(sub){
  const form=$('#signForm');if(!form)return;
  const button=$('#signGo'),wrong=$('#signWrong'),f=FORMS[sub];let busy=false;
  formStart={name:'',wrong:''};scrollTo(0,0);
  form.onsubmit=async e=>{
    e.preventDefault();if(busy)return;
    busy=true;button.disabled=true;button.textContent='One second...';wrong.hidden=true;
    let bad='';try{bad=await f.run(Object.fromEntries(new FormData(form)))||''}catch(e){bad=Api.why(e)}
    busy=false;button.disabled=false;button.textContent=f.yes;
    if(bad){wrong.textContent=bad;wrong.hidden=false;tone([330,247],.12);if(!form.isConnected)tell(bad,5200)}   // the form is gone when somebody left the page
  };
  const empty=[...form.querySelectorAll('input:not([type=checkbox])')].find(i=>!i.value);
  if(empty&&matchMedia('(hover:hover)').matches)empty.focus({preventScroll:true});
}
// Signed in: show the profile, then ask about progress on this computer, then say what is new. On a slow connection
// somebody may have gone to another page by now. They stay there, and only the question about their progress comes.
async function arrive(back){
  const here=page==='profile';
  tone([523,659,784,1047],.08);
  if(!here)tell('You are signed in, '+displayName()+'.',3600);
  else if(location.hash==='#/profile')refreshPage();else location.hash='#/profile';
  await offerProgress(false);
  if(back&&here&&Account.state()==='in')await welcomeBack();
}
// The recovery code is shown exactly once: the server keeps only a scrambled form of it.
function showCode(code,username,why){
  const note="Berb's Games recovery code\r\n\r\nUsername: "+username+'\r\nCode: '+code+'\r\n\r\nWith this code you can set a new password if you forget yours.\r\nIt works once. Keep it private: whoever has it can get into your account.\r\n';
  return dialog({title:'Save your recovery code',must:true,yes:'Done',html:'<p>'+escText(why)+'</p><p>If you ever forget your password, this code is the only way back in. It is shown only this once.</p><p class="code-box" id="codeBox">'+escText(code)+'</p><div class="btn-row"><button type="button" class="btn ghost" data-copy>'+icon('i-copy')+'Copy</button><button type="button" class="btn ghost" data-file>'+icon('i-down')+'Download</button></div><label class="tick"><input type="checkbox" name="kept"><span>I saved it somewhere safe</span></label>',
    run:v=>v.kept?'':'Save the code first. Then tick the box.',
    ready(box){
      box.querySelector('[data-copy]').onclick=async e=>{
        const b=e.currentTarget;
        try{await navigator.clipboard.writeText(code);b.lastChild.textContent='Copied'}
        catch{getSelection().selectAllChildren($('#codeBox'));b.lastChild.textContent='Press Ctrl+C'}
      };
      box.querySelector('[data-file]').onclick=()=>download('berbs-games-recovery-code-'+username+'.txt',note,'text/plain');
    }});
}

// ---- the buttons of the account page
const ownerField=()=>'<input type="text" name="username" autocomplete="username" value="'+escText(Account.player().username)+'" hidden>';   // helps password managers
const DO={
  check:()=>Cloud.look().then(()=>{if(Cloud.status().dot==='ok')tell('Everything is up to date.')}),
  bring:()=>offerProgress(true),
  async guest(){
    if(!await question('Play as a guest?','<p>The progress in this browser belongs to '+escText(Account.player().username)+'. It is put aside until that account signs in here again. You continue with the guest progress of this computer.</p>','Continue'))return;
    await Account.leave({upload:false});tell('You are playing as a guest now.',3200);
  },
  async leave(){
    if(Cloud.unsent().length&&Cloud.status().dot!=='ok'&&!await question('Sign out now?','<p>Some of your progress is not in the cloud yet. If it cannot be sent now, it waits in this browser until you sign in here again.</p>','Sign out'))return;
    const waiting=await Account.leave();
    tell(waiting?'Signed out. Some progress could not be sent. It waits in this browser until you sign in here again.':'Signed out. You are playing as a guest again.',waiting?6000:3200);
    if(location.hash==='#/profile/account')location.hash='#/profile';   // the player may be on another page by now
  },
  async password(){
    const done=await dialog({title:'Change password',yes:'Change it',html:ownerField()+secretField('password','Password now','current-password')+secretField('next','New password','new-password','At least 8 characters.')+PEEK,
      run:v=>Rules.passwordProblem(v.next,Account.player().username)||Account.newPassword(v.password,v.next)});
    if(done)tell('Your password is changed. Every other device was signed out.',4200);
  },
  async code(){
    let code='';
    await dialog({title:'New recovery code',yes:'Make a new code',html:ownerField()+'<p>Your old code stops working right away.</p>'+secretField('password','Your password','current-password')+PEEK,run:async v=>{code=await Account.newCode(v.password)}});
    if(code)await showCode(code,Account.player().username,'Here is your new code. The old one no longer works.');
  },
  async others(){await Account.signOutOthers();tell('Every other device is signed out.',3200)},
  async download(){
    download('berbs-games-my-data-'+dateStamp()+'.json',JSON.stringify(await Account.everything(),null,1),'application/json');
    tell('Your data is downloaded. You can load the saves in it with "Load a backup" in Settings.',5200);
  },
  async delete(){
    const done=await dialog({title:'Delete your account?',yes:'Delete forever',risky:true,html:ownerField()+'<p>This deletes the account <b>'+escText(Account.player().username)+'</b> with all cloud saves, older versions and achievements. Nobody can bring it back.</p><p>Want to keep your progress? Cancel, and use "Download everything" first.</p>'+secretField('password','Your password','current-password')+PEEK,
      run:v=>Account.erase(v.password)});
    if(done){tell('Your account is deleted. You are playing as a guest again.',4200);location.hash='#/profile'}
  }
};
async function press(button,job){
  if(button.disabled)return;
  button.disabled=true;
  try{await job()}catch(e){tell(Api.why(e),5200)}
  finally{button.disabled=false}
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-do],[data-choose],[data-older]');if(!b)return;
  if(b.dataset.do)press(b,DO[b.dataset.do]);else if(b.dataset.choose)press(b,()=>chooseSave(b.dataset.choose));else press(b,()=>showOlder(b.dataset.older));
});

// Something changed about the cloud: only the lines that show it are drawn again.
let rowsShown='';
function drawCloud(){
  if(launcher.hidden)return;
  drawWho();
  const line=$('#cloudLine'),rows=$('#cloudRows');
  if(line){const html=cloudLine();if(line.innerHTML!==html)line.innerHTML=html}
  if(rows){
    const html=cloudRows(),el=document.activeElement,held=rows.contains(el)?['choose','older'].find(k=>el.dataset[k]):'',slot=held&&el.dataset[held];
    if(rowsShown===html)return;
    rowsShown=html;rows.innerHTML=html;
    const again=slot&&rows.querySelector('[data-choose="'+slot+'"],[data-older="'+slot+'"]');if(again)again.focus({preventScroll:true});
  }
}

VIEWS.profile={
  title:'Profile',
  html(sub){
    const tab=['library','achievements','account'].includes(sub)||isForm(sub)?sub:'';
    return profileTop(isForm(tab)?'account':tab)+(isForm(tab)?formPage(tab):tab==='library'?libraryPage():tab==='achievements'?achievementsPage():tab==='account'?accountPage():cardPage());
  },
  ready(sub){rowsShown='';if(isForm(sub))readyForm(sub);else if($('#nameBox'))readyCard()},
  // A form that somebody began to fill in, or that is being sent, stays as it is.
  still:sub=>isForm(sub)&&!!$('#signForm')&&($('#signGo').disabled||$$('#signForm input:not([type=checkbox])').some(i=>i.value))
};
