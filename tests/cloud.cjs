'use strict';
// Helpers for the browser tests that need accounts. They use the real page and the real server function; only Supabase
// itself is replaced by the stand-in in tools/standin.cjs. The page and the server are two different addresses, the way
// GitHub Pages and Supabase will be. Every name and password is made up here and works nowhere else.
const {standin,source}=require('./server.cjs'),{build,buildAdmin}=require('../tools/build.cjs'),{serve}=require('../tools/serve.cjs'),{sleep}=require('./driver.cjs');

async function world(options={},change=page=>page){
  const s=standin(options);await s.listen();
  const backend={url:s.url,key:s.PUBLIC,test:true};
  const pages={'/index.html':change(build({backend})),'/admin.html':buildAdmin({backend}),'/empty.html':'<!doctype html><link rel="icon" href="data:,"><title>empty</title>'};
  const web=await serve({port:0,extra:pages});
  return {s,pages,base:'http://localhost:'+web.address().port+'/',close:async()=>{web.closeAllConnections();web.close();await s.close()}};
}

const js=JSON.stringify;
const booted=p=>p.until("!document.querySelector('#boot')");
// A new computer: its own browser, with these saves in it from before.
async function visit(b,base,items={},hash='#/home',size=[1366,768]){
  const p=await b.open(base+'empty.html',size);   // same address, but not our page yet
  await p.eval("localStorage.clear();for(const [k,v] of Object.entries("+js(items)+"))localStorage.setItem(k,v);1");
  await p.go(base+hash);await booted(p);return p;
}
// Loads the page again, without what the browser may have kept of it.
async function again(p,base,hash='#/home'){await p.go(base+'?n='+Math.random()+hash);await booted(p);await p.until("document.querySelector('#view').childElementCount>0||document.documentElement.dataset.mode==='game'")}
// The website looks for news again after ten minutes. This moves the page's own clock ahead instead of waiting for that.
const later=(p,ms=11*6e4)=>p.eval("window.realNow=window.realNow||Date.now.bind(Date);window.ahead=(window.ahead||0)+"+ms+";Date.now=()=>realNow()+ahead;document.dispatchEvent(new Event('visibilitychange'));1");
const saved=(p,k)=>p.eval('localStorage.getItem('+js(k)+')');
const all=(p,start='')=>p.eval("Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith("+js(start)+")).sort().map(k=>[k,localStorage.getItem(k)]))");
// Only what was played, in a fixed order. Takes a page or a set of saves.
function played(x){
  const pick=o=>Object.fromEntries(Object.entries(o).filter(([k])=>/^(sfwl|portAzure|pool24z|berbs\.games\.(best|fewest|name|equipped|favorites))/.test(k)).sort(([a],[b])=>a<b?-1:1));
  return x.eval?all(x).then(pick):pick(x);
}
// Changes a website setting the way the dashboard does.
function setSite(s,key,value){s.db.prepare('insert into site_settings (key,value) values (?,?) on conflict (key) do update set value=excluded.value').run(key,JSON.stringify(value));s.restart()}
const text=(p,sel)=>p.eval("(document.querySelector("+js(sel)+")||{textContent:''}).textContent");
const note=p=>p.eval("document.querySelector('#notice').hidden?'':document.querySelector('#notice').textContent");
async function goTo(p,hash){await p.eval('location.hash='+js(hash)+';1');await p.until('location.hash==='+js(hash)+"&&document.querySelector('#view').childElementCount>0");await sleep(60)}

// Types into the fields of a form, the way a person would: click it, empty it, type.
async function fill(p,form,values){
  for(const [name,v] of Object.entries(values)){
    const sel=form+' [name='+name+']';
    await p.click(sel);await p.eval('document.querySelector('+js(sel)+').select();1');
    if(v)await p.send('Input.insertText',{text:v});else await p.key('Backspace');
  }
}
// Waits until the box stands still as well, otherwise a click lands next to the button.
const askOpen=(p,title,ms=30000)=>p.until("document.querySelector('#ask').open&&document.querySelector('#askTitle').textContent.includes("+js(title)+")&&document.querySelector('#ask').getAnimations().every(a=>a.playState!=='running')",ms);
const askGone=(p,ms=30000)=>p.until("!document.querySelector('#ask').open",ms);
async function yes(p){await p.click('#askYes');await askGone(p)}
async function no(p){await p.click('#askNo');await askGone(p)}
// Everything that waits in line: closes the boxes that come up after signing in, whatever they are.
async function noMore(p,quiet=500){for(let calm=0;calm<quiet;){if(await p.eval("document.querySelector('#ask').open")){await p.click('#askNo');calm=0}await sleep(100);calm+=100}}

async function submit(p,sub,values){
  await goTo(p,'#/profile/'+sub);await fill(p,'#signForm',values);await p.click('#signGo');
  await p.until("document.querySelector('#ask').open||!document.querySelector('#signForm')||!document.querySelector('#signWrong').hidden&&!document.querySelector('#signGo').disabled",40000);
  return p.eval("(document.querySelector('#signWrong:not([hidden])')||{textContent:''}).textContent");
}
async function keepCode(p){await askOpen(p,'Save your recovery code');const code=await text(p,'#codeBox');await p.click('#askForm [name=kept]');await p.click('#askYes');return code}
// Joins through the form. Answers with the recovery code. Whatever the page asks after that is up to the test.
async function join(p,username,password){
  const wrong=await submit(p,'join',{username,password});if(wrong)throw Error('joining did not work: '+wrong);
  const code=await keepCode(p);await signedIn(p);return code;
}
async function signIn(p,username,password){const wrong=await submit(p,'sign-in',{username,password});if(!wrong)await signedIn(p);return wrong}
const session=async p=>JSON.parse(await saved(p,'berbs.account.session')||'null');
const signedIn=p=>p.until("!!(JSON.parse(localStorage.getItem('berbs.account.session')||'null')||{}).refresh&&location.hash==='#/profile'",40000);
// Opens a big game from the launcher, in a tab of its own, the way a player does. leave() goes back with the Home button.
const GAMES=JSON.parse(source('src/data/games.json')).games;
async function play(b,home,id){
  await goTo(home,'#/home');await home.click('.shelf.main [data-game='+id+'] .btn');
  return b.waitPage(p=>p!==home&&!p.closed&&p.eval('document.documentElement.dataset.mode==="game"&&location.hash==='+js('#'+GAMES.find(g=>g.id===id).launch.route)));
}
async function leave(g){await g.click('#goHome');for(let i=0;i<250&&!g.closed;i++)await sleep(80);if(!g.closed)throw Error('the game tab stayed open')}
// Holds back the answers to requests that fit, until open() is called. here() waits until the first one is being held.
function gate(s,fits){let open,held=false;const wait=new Promise(go=>{open=go});s.slow(x=>{const yes=fits(x);if(yes)held=true;return yes},wait);return {open:()=>{s.slow(null);open()},here:()=>soon(()=>held,40000,'the request never came')}}
async function soon(test,ms,what){const end=Date.now()+ms;while(Date.now()<end){if(await test())return;await sleep(80)}throw Error(typeof what==='function'?await what():what)}
// The dot in the corner is green: everything is in the account.
const calm=(p,ms=30000)=>p.until("!!document.querySelector('#who .cloud-dot.is-ok')",ms);
// What the server has for a player, read straight from its database.
function stored(s,username){
  const me=s.db.prepare('select * from players where username_key=?').get(username.toLowerCase());if(!me)return null;
  const saves={};for(const r of s.db.prepare('select * from saves where player=?').all(me.id))saves[r.slot]={...r,items:JSON.parse(r.data)};
  return {...me,saves,won:s.db.prepare('select id from achievements where player=?').all(me.id).map(r=>r.id),older:s.db.prepare('select * from save_history where player=? order by id').all(me.id)};
}
// Chrome writes every refused request into the console, also the ones a test asks for on purpose.
const real=(p,...expected)=>p.problems.filter(x=>!expected.some(e=>e.test(x)));

module.exports={world,booted,visit,again,later,saved,all,played,setSite,text,note,goTo,fill,askOpen,askGone,yes,no,noMore,submit,keepCode,join,signIn,session,signedIn,play,leave,gate,soon,calm,stored,real,js};
