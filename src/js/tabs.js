// One tab per game.
// Every game keeps its save in memory and writes all of it when it closes. Two tabs of the same game would
// overwrite each other, so a running game holds a lock and a second tab has to ask for it first.

// ---- short messages between tabs. They travel through localStorage "storage" events, which work on a
// website and on a double-clicked file. Nothing is stored: the key is removed again at once.
const TAB_ID=Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const WIRE='berbs.wire';
const onWire={};
function sendWire(type,data){
  try{localStorage.setItem(WIRE,JSON.stringify({...data,type,from:TAB_ID,n:Math.random()}));localStorage.removeItem(WIRE)}catch{}
}
window.addEventListener('storage',e=>{
  if(e.key!==WIRE||!e.newValue)return;
  let m;try{m=JSON.parse(e.newValue)}catch{return}
  if(m&&m.from!==TAB_ID&&(!m.to||m.to===TAB_ID)&&Object.prototype.hasOwnProperty.call(onWire,m.type))onWire[m.type](m);
});

// ---- the lock (holdLock is in src/shared/page.js)
const LOCK='berbs.games.play.';
let running='';       // the game open in this tab right now
let letGo=()=>{};     // gives its lock back
// The tab is closing. A big game saves when its own page goes away, but that comes after the page around it, too late for
// the last upload (cloud.js) and for whoever waits for the turn. So it is told here, before everything else.
window.addEventListener('pagehide',()=>{if(running)tellFrame()});

// Waits in line for the lock. Resolves with a function that gives it back, rejects when the signal says stop.
function askLock(id,signal){
  return new Promise((resolve,reject)=>{
    holdLock(LOCK+id,{signal},()=>new Promise(done=>resolve(done))).catch(reject);
  });
}
// Without locks (a plain http address, very old browsers) the other tabs are asked instead.
function someoneHas(id){
  return new Promise(resolve=>{
    const finish=v=>{clearTimeout(timer);delete onWire.mine;resolve(v)},timer=setTimeout(finish,400,false);
    onWire.mine=m=>{if(m.game===id)finish(true)};
    sendWire('who-has',{game:id});
  });
}
onWire['who-has']=m=>{if(running&&(m.game===running||m.game==='*'))sendWire('mine',{game:m.game,to:m.from})};

// Resolves with null when another tab still has the game at the moment the signal says stop.
async function takeTurn(id,signal){
  if(canLock)try{return await askLock(id,signal)}catch{if(signal.aborted)return null}
  return await someoneHas(id)?null:()=>{};
}
// Asks the other tab to close its copy (which saves it), then waits for the lock. Never takes it by force.
async function waitTurn(id,signal){
  if(canLock)try{
    const turn=askLock(id,signal);
    sendWire('give',{game:id});
    return await turn;
  }catch(e){if(signal.aborted)return null}
  sendWire('give',{game:id});
  while(!signal.aborted){
    await new Promise(r=>setTimeout(r,500));
    if(!await someoneHas(id))return signal.aborted?null:()=>{};
  }
  return null;
}
// Takes the turns of several games at once, without waiting. Whoever swaps saves underneath the games needs this: while
// it holds them, no game can be open or start. Resolves with a function that gives them back, or null if one is taken.
async function takeTurns(ids){
  if(!canLock)return ids.length&&await someoneHas('*')?null:()=>{};
  const got=await Promise.all(ids.map(id=>new Promise(ok=>{
    holdLock(LOCK+id,{ifAvailable:true},lock=>lock?new Promise(done=>ok(done)):ok(null)).catch(()=>ok(null));
  })));
  const back=()=>got.forEach(f=>{if(f)f()});
  if(got.every(Boolean))return back;
  back();return null;
}
// Used before loading a backup: is any game open anywhere?
async function gamesOpen(){
  if(canLock)try{
    const all=await navigator.locks.query();
    return all.held.filter(l=>l.name.startsWith(LOCK)).map(l=>l.name.slice(LOCK.length));
  }catch{}
  return await someoneHas('*')?['a game']:[];
}
