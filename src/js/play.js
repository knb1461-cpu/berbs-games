// Starting and leaving games. A game normally runs in its own tab; that tab is this same page with the
// game's name after the # sign, so links like index.html#drift-rng keep working.
const launcher=$('#launcher'),player=$('#player'),screenBox=$('#screen'),arcade=$('#arcade'),hold=$('#hold');
const stage=$('#stage');   // the games that run inside this page draw in here
const openedByLauncher=root.dataset.mode==='game'&&!!window.opener;
const pageReady=new Promise(done=>document.readyState==='loading'?document.addEventListener('DOMContentLoaded',done,{once:true}):done());
let visit=0;               // goes up on every page change, so late answers can be ignored

// ---- from the launcher: open a game's tab, or bring it to the front if it is already open
function openGame(g){
  tone(g.launch.type==='arcade'?[494,659,988]:[523,659,784,1047],.082);
  const address=location.href.split('#')[0]+'#'+g.launch.route;
  let tab=null;
  try{tab=window.open(address,tabName(g.id))}catch{}
  if(tab){try{tab.focus()}catch{}return}
  tell('Your browser blocked the new tab, so the game opens here.',4200);
  try{history.pushState({berb:'game'},'','#'+g.launch.route)}catch{location.hash=g.launch.route;return}
  go();
}

// ---- inside a game tab
function gameMode(on){
  if(on)root.dataset.mode='game';else delete root.dataset.mode;
  launcher.hidden=on;
  if(!on){hold.hidden=true;hold.replaceChildren()}
}

async function enterGame(g){
  const mine=++visit,closed=stopGame();
  gameMode(true);hold.hidden=true;
  document.title=g.title+" | Berb's Games";
  await closed;await pageReady;
  // Gives a "maintenance" switch in content/announcements.json a moment to arrive.
  await Promise.race([contentReady,new Promise(r=>setTimeout(r,700))]);
  if(mine!==visit)return;
  g=gameById(g.id);
  if(!Logic.canPlay(g)){showHold(g,'closed');return}
  if(membersOnly(g)){showHold(g,'members');return}
  const release=await firstTurn(g,mine);
  if(release)await begin(g,release,mine);
}
// A tab that was closed a blink ago can still hold its lock, so "already open" waits 600 ms before it shows.
// For five more seconds the game also starts here by itself if the other tab goes away. After that it takes a click.
async function firstTurn(g,mine){
  const stop=new AbortController();let told=false;
  const sayBusy=()=>{if(!told&&mine===visit){told=true;showHold(g,'busy')}};
  const notice=setTimeout(sayBusy,600),limit=setTimeout(()=>stop.abort(),5600),watch=setInterval(()=>{if(mine!==visit)stop.abort()},200);
  const release=await takeTurn(g.id,stop.signal);
  clearTimeout(notice);clearTimeout(limit);clearInterval(watch);
  if(release&&mine===visit)return release;
  if(release)release();else sayBusy();
  return null;
}
// This tab has the game's turn. Players who are signed in get their newest save before the game opens.
async function begin(g,release,mine){
  running=g.id;letGo=release;
  const notice=setTimeout(()=>{if(mine===visit)showHold(g,'fetching')},700);
  const how=await Cloud.ready(g);
  clearTimeout(notice);
  if(mine!==visit)return;   // called off in the meantime: stopGame() gave the turn back already
  if(how)showHold(g,how);else startGame(g);
}
function startGame(g){
  hold.hidden=true;hold.replaceChildren();
  remember(g.id);
  if(g.launch.type==='arcade')openArcade(g);else openFrame(g);
  goodbyeLast();   // behind the mini game's own "the page is closing"
}
// The lock is given back only when the game is really gone, so the next tab always finds a finished save.
let closing=Promise.resolve(),uploading=Promise.resolve();
function stopGame(){
  if(!running)return closing;
  const id=running,giveBack=letGo,big=!player.hidden;
  running='';letGo=()=>{};
  if(big)closing=closeFrame().then(giveBack);
  else{closeArcade();giveBack()}
  uploading=closing.then(()=>Cloud.left(id));
  return closing;
}

// The big games run in a frame. SF Wheelie Life and Drift RNG travel inside this page and are decoded only when they are
// opened. pool24z is a page of its own, in its own folder ("page" in games.json).
function openFrame(g){
  const game=g.launch.page?'':new TextDecoder('utf-8').decode(decode64(document.getElementById(g.launch.payload).textContent));
  const frame=document.createElement('iframe'),label=document.createElement('span');
  frame.title=g.title+' '+g.launch.label;label.textContent=g.launch.label;
  $('#playerTitle').innerHTML=titleHTML(g.title)+' ';$('#playerTitle').append(label);
  // When everything was opened from a file, browsers treat a page of its own like one from another website. Only the stars
  // let it go to full screen then, and copy its save.
  frame.allow=g.launch.page?'fullscreen *; gamepad *; autoplay *; clipboard-write *':'fullscreen; gamepad; autoplay';frame.allowFullscreen=true;
  frame.addEventListener('load',()=>{if(!player.hidden)frame.focus()});
  // srcdoc on purpose: SF Wheelie Life and Drift RNG check the page address, and served as a separate page they would
  // look for a server that isn't there.
  if(g.launch.page)openPage(g,frame);else frame.srcdoc=game;
  document.body.classList.add('riding');player.hidden=false;
  screenBox.replaceChildren(frame);
}
// A page of its own may not be there: no connection, or somebody copied only index.html. So the game says hello as soon as
// it runs (games/pool24z/src/main.js). Until then the frame is invisible, and when it has loaded without a hello, the
// player gets a box with a way out instead of an error page.
function openPage(g,frame){
  frame.className='is-coming';screenBox.dataset.wait='Loading '+g.title+'...';
  frame.addEventListener('load',()=>setTimeout(()=>{
    if(!frame.isConnected||!frame.classList.contains('is-coming')||running!==g.id)return;
    visit++;stopGame();showHold(g,'missing');
  },1500));
  frame.src=g.launch.page+'?b='+g.build;   // the build number, so a new version never starts from old files
}
window.addEventListener('message',e=>{
  const frame=screenBox.querySelector('.is-coming');
  if(!frame||e.source!==frame.contentWindow||!e.data||e.data.berb!=='hello')return;
  frame.classList.remove('is-coming');delete screenBox.dataset.wait;
  if(!player.hidden)frame.focus();
});
// The big games save when their page goes away. This tells them that it does.
function tellFrame(){
  const frame=screenBox.querySelector('iframe');
  if(frame)try{const w=frame.contentWindow;w.dispatchEvent(new w.Event('pagehide'))}catch{}
}
// They are told first and removed a moment later, because riders who are signed in save through encryption, and that needs
// a few milliseconds to finish.
async function closeFrame(){
  const frame=screenBox.querySelector('iframe');
  player.hidden=true;document.body.classList.remove('riding');delete screenBox.dataset.wait;
  if(!frame)return;
  tellFrame();
  await new Promise(r=>setTimeout(r,250));
  frame.remove();
}

// The games that run inside this page. Each start function returns its own clean-up function. The seven action games share one.
const arcadeGames={lander:Mini.run,blitz:Mini.run,patrol:Mini.run,stack:Mini.run,snake:Mini.run,dash:Mini.run,pig:Mini.run,chess:startChess,four:startFour,memory:startPairs,username:startRoll,tennis:startTennis};
let disposeGame=()=>{};
function openArcade(g){
  $('#gameName').textContent=g.title;
  const back=$('#leaveGame'),label=g.shelf==='mini'?'Mini Games':'Home';
  back.querySelector('span').textContent=label;back.setAttribute('aria-label','Back to '+label);
  arcade.style.setProperty('--game',g.accent);arcade.dataset.id=g.id;
  document.body.classList.add('gaming');arcade.hidden=false;arcade.scrollTop=0;
  const controller=new AbortController(),signal=controller.signal;
  const on=(el,event,handler,options={})=>el.addEventListener(event,handler,{...options,signal});
  // The title, not the exit button: that way Space starts the game instead of leaving it.
  $('#gameName').focus({preventScroll:true});
  const teardown=arcadeGames[g.id](g.id,on)||(()=>{});
  disposeGame=()=>{controller.abort();teardown()};
}
function closeArcade(){
  disposeGame();disposeGame=()=>{};stage.replaceChildren();
  arcade.hidden=true;document.body.classList.remove('gaming');
}

// ---- when the game can't start here
const HOLDS={
  busy:g=>({title:g.title+' is already open',text:'It is running in another tab. Two copies would save over each other, so only one can be open at a time.',yes:'Play here instead'}),
  moved:g=>({title:g.title+' moved to another tab',text:'Your game was saved and handed over. You can close this tab, or bring the game back.',yes:'Bring it back'}),
  waiting:g=>({title:'Saving the other tab',text:'One second. '+g.title+' is being saved and moved over.'}),
  slow:g=>({title:"The other tab isn't answering",text:'Close the other '+g.title+' tab. As soon as it is gone, the game starts here by itself.'}),
  closed:g=>g.launch&&g.access==='closed'&&g.status!=='maintenance'?{title:g.title+' is closed for now',text:g.note||'This test is not open at the moment. Your save is safe.'}
    :{title:g.title+(g.status==='maintenance'?' is under repair':" isn't ready"),text:g.status==='maintenance'?'It will be back when the repairs are done. Your save is safe.':'This one is not built yet, so there is nothing to play.'},
  missing:g=>({title:g.title+' did not load',text:(location.protocol==='file:'?'It needs its folder '+g.launch.page.replace(/\/[^/]*$/,'')+' next to this page.':'Its files did not arrive. Check your connection and try again.')+' Your save is safe.',yes:'Try again',go:()=>enterGame(g)}),
  members:g=>({title:g.title+' needs an account',text:'This test is open to players who are signed in. An account is free and needs no email address.',yes:'Sign in or join',go:()=>{visit++;window.name='';location.hash=accountLink()}}),
  saving:g=>({title:'Saving your progress',text:'One second. It goes to your account, and then this tab closes.'}),
  fetching:g=>({title:'Getting your newest save',text:'One second. '+g.title+' starts right after.'}),
  newer:g=>({title:'Your save comes from a newer version',text:'You played '+g.title+' somewhere with a newer version of this site. Reload the page to get that version here too. Your save is safe.',yes:'Reload the page',go:()=>location.reload()}),
  clash:g=>({title:'Which save do you want?',text:g.title+' was played on this computer and on another one, and the two saves are different. The one you do not pick stays in your account as an older version.',extra:twoSaves(Rules.slotOfGame(g.id))})
};
function showHold(g,kind){
  const h=HOLDS[kind](g);
  hold.style.setProperty('--game',g.accent);
  hold.innerHTML='<div class="hold-box">'+DRAWINGS.duck+'<h2 id="holdTitle" tabindex="-1">'+titleHTML(h.title)+'</h2><p>'+escText(h.text)+'</p>'+(h.extra||'')+'<p class="wrong" id="holdWrong" role="alert" hidden></p><div class="hold-row">'+
    (h.yes?'<button type="button" class="btn go" id="holdYes">'+h.yes+'</button>':'')+'<button type="button" class="btn ghost" id="holdNo">Back to the games</button></div></div>';
  hold.hidden=false;
  if(h.yes)$('#holdYes').onclick=h.go||(()=>bringHere(g));
  hold.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>pickSave(g,b.dataset.pick));
  $('#holdNo').onclick=leaveGame;
  (h.yes?$('#holdYes'):$('#holdTitle')).focus({preventScroll:true});
  announce(h.title);
}
// Two different saves: the game starts with the one the player picks.
async function pickSave(g,which){
  const mine=visit,buttons=hold.querySelectorAll('[data-pick]'),wrong=$('#holdWrong');
  buttons.forEach(b=>{b.disabled=true});wrong.hidden=true;tone([523,784],.07);
  try{await Cloud.choose(Rules.slotOfGame(g.id),which,g.id)}
  catch(e){if(mine===visit){wrong.textContent=Api.why(e);wrong.hidden=false;buttons.forEach(b=>{b.disabled=false})}return}
  if(mine===visit)startGame(g);
}
async function bringHere(g){
  const mine=++visit,stop=new AbortController();
  showHold(g,'waiting');
  const slow=setTimeout(()=>{if(mine===visit)showHold(g,'slow')},3500);
  const watch=setInterval(()=>{if(mine!==visit)stop.abort()},200);
  const release=await waitTurn(g.id,stop.signal);
  clearTimeout(slow);clearInterval(watch);
  if(mine!==visit||!release){if(release)release();return}
  await begin(g,release,mine);
}
// Another tab wants this game: close it (it saves), give the lock back, say where it went.
onWire.give=m=>{
  if(!running||running!==m.game)return;
  const g=gameById(running);
  visit++;stopGame();showHold(g,'moved');
};

// ---- back to the launcher
async function leaveGame(){
  const g=gameByRoute(readHash());
  tone([784,523]);visit++;
  const closed=stopGame();
  if(openedByLauncher&&window.opener&&!window.opener.closed){
    try{window.opener.focus()}catch{}
    const slow=setTimeout(()=>{if(g&&!running)showHold(g,'saving')},450);
    await closed;await uploading;clearTimeout(slow);window.close();
  }
  // Still here? Then this tab wasn't opened by the launcher, so show the launcher in it.
  setTimeout(()=>{
    window.name='';
    if(history.state&&history.state.berb==='game'){history.back();return}
    try{history.replaceState(null,'','#/'+(g&&g.shelf==='mini'?'mini':'home'))}catch{}
    go();
  },openedByLauncher?160:0);
}
$('#goHome').onclick=leaveGame;
$('#leaveGame').onclick=leaveGame;
