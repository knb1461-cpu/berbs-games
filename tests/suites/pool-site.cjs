'use strict';
// pool24z as a game of the website: started from the menu, in its frame, with the name, the save, the turn and the way back that
// every game has. How the game itself plays is tested by the other pool suites.
const {launch,sleep,suite,tidy,BASE}=require('../driver.cjs'),{pool}=require('../server.cjs'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const KEY='pool24z.save.1',js=JSON.stringify,HERE="!!document.querySelector('#screen iframe')&&!document.querySelector('#screen iframe').classList.contains('is-coming')";
(async()=>{const b=await launch(),dir=fs.mkdtempSync(path.join(os.tmpdir(),'berb-pool-')),t=suite('pool24z on the website');try{
  const home=await b.open(BASE+'?p#/home',[1366,768]);await home.until("!document.querySelector('#boot')");
  const go=async h=>{await home.eval('location.hash='+js(h)+';1');await home.until("document.querySelector('#view').childElementCount>0");await sleep(120)};
  const on=(g,name)=>g.gameUp("document.querySelector('#ui').dataset.screen==="+js(name)),box=g=>g.until("!document.querySelector('#hold').hidden&&document.querySelector('#holdTitle').textContent",20000),save=p=>p.eval('JSON.parse(localStorage.getItem('+js(KEY)+'))');
  const held=p=>p.eval("await navigator.locks.query().then(q=>q.held.map(l=>l.name).filter(n=>n.startsWith('berbs.games.play.')))");

  await t('its card is in the big row: beta, new, and with a real Play button',async()=>{
    const c=await home.eval("(()=>{const c=document.querySelector('.shelf.main [data-game=pool24z]');return {text:c.innerText,play:c.querySelector('a.btn').getAttribute('href'),art:!!c.querySelector('.poster-graphic')}})()");
    t.same([c.play,c.art],['#pool24z',true]);for(const w of [/^BETA/i,/NEW/i,/pool24z/,/v0\.1 · 3D pool/])t.ok(w.test(c.text),w+' is missing in '+js(c.text));
  });
  await t('its name is in small letters on every page',async()=>{
    // Four letters have a small font of their own. Everything that is set in the pixel font needs it.
    t.ok(await home.eval(`await document.fonts.load('20px "Berb Pixel Small"','pool').then(f=>f.length===1&&f[0].status==='loaded')`),'the letters did not load');
    await home.eval("localStorage.setItem('berbs.games.favorites','[\"pool24z\"]');localStorage.setItem('berbs.games.recent',JSON.stringify([{id:'pool24z',at:Date.now(),n:1}]));1");await home.go(BASE+'?q#/home');await home.until("!document.querySelector('#boot')");let seen=0;
    for(const h of ['#/home','#/games','#/recent','#/favorites','#/whats-new','#/whats-new/pool24z','#/whats-new/announcements','#/profile/games','#/profile/achievements']){
      await go(h);const r=await home.eval(`(()=>{const l=[...document.querySelectorAll('body *')].filter(e=>e.getClientRects().length&&!e.matches('.sr,.sr *,script,style')&&[...e.childNodes].some(n=>n.nodeType===3&&/pool24z/i.test(n.data)));return {n:l.length,bad:l.filter(e=>{const c=getComputedStyle(e);return c.textTransform!=='none'||/Berb Pixel/.test(c.fontFamily)&&!/Berb Pixel Small/.test(c.fontFamily)||!/pool24z/.test(e.textContent)}).map(e=>e.outerHTML.slice(0,120))}})()`);t.same(r.bad,[],h);t.ok(r.n>0,'not on '+h);seen+=r.n;
    }
    return seen+' places';
  });
  await t('the search finds it',async()=>{await go('#/games');for(const word of ['pool','billiards','eight ball','8 ball']){await home.eval("(()=>{const f=document.querySelector('#search');f.value="+js(word)+";f.dispatchEvent(new Event('input',{bubbles:true}))})();1");await sleep(260);t.same(await home.eval("(document.querySelector('#results .card')||{dataset:{}}).dataset.game"),'pool24z',word)}await home.eval("(()=>{const f=document.querySelector('#search');f.value='';f.dispatchEvent(new Event('input',{bubbles:true}))})();1")});

  let g;
  await t('Play opens it in a tab of its own, ready for the keyboard, and the menu stays where it is',async()=>{
    await go('#/home');await home.eval('localStorage.removeItem('+js('berbs.games.recent')+');1');await home.click('.shelf.main [data-game=pool24z] .btn');g=await b.waitPage(p=>p!==home&&p.eval("document.title==='pool24z | Berb\\'s Games'"));await g.size(1366,768);
    await g.until(HERE,30000);await on(g,'welcome');t.same(await g.eval("[document.querySelector('#playerTitle').textContent,document.activeElement.tagName,document.querySelector('#screen').dataset.wait===undefined,location.hash]"),['pool24z 0.2 beta','IFRAME',true,'#pool24z']);
    t.same(await g.game('[document.fullscreenEnabled,innerWidth,innerHeight,document.documentElement.scrollHeight<=innerHeight]'),[true,1366,716,true],'full screen, and the room under the bar');
    await home.until("document.querySelector('#continue .resume')&&document.querySelector('#continue .resume').dataset.game==='pool24z'");t.same(await home.eval('location.hash'),'#/home');t.same(await save(home),null,'saved something before anything was played');
  });
  await t('Home closes its tab, and the next start finds the save',async()=>{
    await g.click('#goHome');for(let i=0;i<60&&!g.closed;i++)await sleep(80);t.ok(g.closed,'the tab stayed open');t.same(g.problems,[]);
    await home.eval('for(const [k,v] of Object.entries('+js(pool({n:7,coins:340,earned:240,stats:{racks:3,wins:2,won:{rookie:2,regular:0,expert:0},crazy:0,china:0,pots:11}}))+'))localStorage.setItem(k,v);1');
    await home.click('.shelf.main [data-game=pool24z] .btn');g=await b.waitPage(p=>p!==home&&!p.closed&&p.eval("document.title.startsWith('pool24z')"));await g.until(HERE,30000);await on(g,'home');t.ok(/340/.test(await g.game("document.querySelector('#ui').textContent")),'the coins are not there');
    // The keys go to the game: M switches the sound off, and that is saved at once.
    await g.key('m',{modifiers:8});await g.until('JSON.parse(localStorage.getItem('+js(KEY)+')).settings.muted===true',8000);const s=await save(home);t.same([s.coins,s.stats.wins,s.n>7],[390,2,true]);
  });
  await t('Copy save works in the frame, and the text holds the whole save',async()=>{
    // The text is caught before it reaches the clipboard, which belongs to whoever uses this computer.
    await g.game("globalThis.WROTE='';navigator.clipboard.writeText=t=>{WROTE=t;return Promise.resolve()};1");t.ok(await g.game("document.featurePolicy.allowsFeature('clipboard-write')"),'the browser would not allow it');
    const press=word=>g.gameUp("(()=>{const e=[...document.querySelectorAll('button')].filter(e=>e.getClientRects().length&&e.textContent.trim()==="+js(word)+").pop();if(e)e.click();return !!e})()");
    await press('Settings');await press('Copy save');await press('Copy');await g.gameUp("!!WROTE&&[...document.querySelectorAll('#modal button')].some(e=>e.textContent.trim()==='Copied')");t.ok(/^POOL24Z-1-/.test(await g.game('WROTE')));await press('Done');await g.key('Escape');await on(g,'home');
  });
  await t('nobody can load a backup underneath the running game',async()=>{
    await go('#/settings');t.ok(/pool24z/.test(await home.eval("document.querySelector('#view').textContent")),'the page does not name its save');
    const file=path.join(dir,'old.json');fs.writeFileSync(file,js({app:'berbs-games',kind:'save-backup',version:1,createdAt:new Date().toISOString(),items:pool({coins:1})}));await home.files('#backupFile',[file]);
    await home.until("/Close your open game tabs/.test(document.querySelector('#notice').textContent)");t.same([await home.eval("document.querySelector('#ask').open"),(await save(home)).coins],[false,340]);
  });
  let two;
  await t('a second tab is held back, and "Play here instead" hands the game over',async()=>{
    two=await b.open(BASE+'?two#pool24z',[1366,768]);t.same(await box(two),'pool24z is already open');t.ok(!await two.eval("!!document.querySelector('#screen iframe')"),'it was started anyway');
    await two.click('#holdYes');await two.until(HERE,30000);await on(two,'home');t.same(await box(g),'pool24z moved to another tab');t.ok(!await g.eval("!!document.querySelector('#screen iframe')"),'the first copy still runs');t.same([await held(two),(await save(two)).coins],[['berbs.games.play.pool24z'],340]);
    await two.close();await g.close();
  });
  await t('without its files there is a box instead of an error page, and Try again starts the game',async()=>{
    const p=await b.open(null,[1366,768]);await p.send('Network.setBlockedURLs',{urls:['*games/pool24z/*']});await p.go(BASE+'?m#pool24z');
    await p.until("document.querySelector('#screen').dataset.wait==='Loading pool24z...'",9000);t.same(await p.eval("getComputedStyle(document.querySelector('#screen iframe')).visibility"),'hidden','the error page can be seen');
    t.same(await box(p),'pool24z did not load');t.ok(/connection/.test(await p.eval("document.querySelector('#hold').textContent")));await p.until("!(await navigator.locks.query()).held.some(l=>l.name==='berbs.games.play.pool24z')",5000);
    await p.send('Network.setBlockedURLs',{urls:[]});await p.click('#holdYes');await p.until(HERE,30000);await on(p,'home');t.ok(await p.eval("document.querySelector('#hold').hidden"));await sleep(1700);t.ok(await p.eval(HERE),'the box came back');t.same(p.problems.filter(x=>!/ERR_BLOCKED_BY_CLIENT/.test(x)),[]);await p.close();
  });
  await t('opened by its own address it takes the same turn, so the website never touches its save meanwhile',async()=>{
    const own=await b.open(BASE+'games/pool24z/',[1366,768]);await own.until("document.querySelector('#ui').dataset.screen==='home'",60000);t.same(await held(own),['berbs.games.play.pool24z']);t.same(await own.eval('document.title'),'pool24z');
    const p=await b.open(BASE+'?o#pool24z',[1366,768]);t.same(await box(p),'pool24z is already open');await own.close();await p.until(HERE+"||!document.querySelector('#holdYes').disabled",9000);
    // It starts by itself for a few seconds, after that with a click.
    if(!await p.eval(HERE))await p.click('#holdYes');await p.until(HERE,30000);await on(p,'home');await p.close();
  });
  await t('under repair: no Play button, and its link does not start it',async()=>{
    const p=await b.open(null,[1366,768]);await p.send('Fetch.enable',{patterns:[{urlPattern:'*announcements.json*'}]});const old=p.event.bind(p),file=Buffer.from(js({updated:new Date().toISOString(),announcements:[],gameStatus:{pool24z:'maintenance'}})).toString('base64');
    p.event=m=>m.method==='Fetch.requestPaused'?void p.send('Fetch.fulfillRequest',{requestId:m.params.requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:'application/json'}],body:file}).catch(()=>{}):old(m);
    await p.go(BASE+'?r#/home');await p.until("/Under repair/.test(document.querySelector('.shelf.main [data-game=pool24z]').textContent)");t.ok(!await p.eval("!!document.querySelector('.shelf.main [data-game=pool24z] a.btn')"),'it still has a Play button');
    await p.go(BASE+'?s#pool24z');t.same(await box(p),'pool24z is under repair');t.ok(!await p.eval("!!document.querySelector('#screen iframe')"));await p.close();
  });
  await t('nothing was asked from another website, and there are no errors',async()=>{t.same([...b.asked].filter(u=>!/^(data|blob|about|chrome|devtools)/.test(u)&&!u.startsWith(BASE)),[]);t.same(home.problems,[])});
}finally{const bad=t.done();await b.close();await tidy(dir);process.exitCode=bad?1:0}})();
