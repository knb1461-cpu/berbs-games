'use strict';
// Only index.html, copied somewhere else and opened by double-click: no server, no other files. pool24z is the one game that needs its folder.
const {launch,sleep,tidy,suite,ROOT}=require('../driver.cjs'),os=require('node:os'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),W=require('../wheelie.cjs');
(async()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'berb-solo-')),file=path.join(dir,'index.html');fs.copyFileSync(path.join(ROOT,'index.html'),file);const BASE=pathToFileURL(file).href;const b=await launch(),t=suite('Opened as a plain file');try{
  const p=await b.open(BASE,[1366,768]);
  await t('starts, shows the built-in announcements and all pictures',async()=>{await p.until("!document.querySelector('#boot')");await sleep(200);t.ok(await p.eval("!document.querySelector('#news').hidden"));t.same(await p.eval("[...document.images].filter(i=>!i.complete||!i.naturalWidth).length"),0,'broken pictures')});
  let g;await t('Play opens SF Wheelie Life in a new tab and it rides',async()=>{await p.click('.shelf.main [data-game=wheelie] .btn');g=await b.waitPage(x=>x!==p&&x.eval("document.title.startsWith('SF Wheelie')"));await W.ride(g);t.same(g.problems,[])});
  await t('a second tab of it is held back, and "Play here instead" hands the ride over',async()=>{const c=await b.open(BASE+'?2#wheelie-life',[1366,768]);await c.until("!document.querySelector('#hold').hidden");await c.click('#holdYes');await W.up(c);t.ok((await W.save(c)).profile.distance>1);await c.close()});
  await t('Drift and a mini game start too',async()=>{for(const [h,test] of [['drift-rng',null],['snake',"document.body.classList.contains('gaming')"]]){const c=await b.open(BASE+'?'+h+'#'+h,[1366,768]);if(test)await c.until(test);else await c.gameUp("typeof data==='object'");t.same(c.problems,[]);await c.close()}});
  await t('pool24z: without its folder the page says so, with it the game starts and saves',async()=>{
    const c=await b.open(BASE+'?p#pool24z',[1366,768]);await c.until("!document.querySelector('#hold').hidden&&/did not load/.test(document.querySelector('#holdTitle').textContent)",20000);t.ok(/needs its folder games\/pool24z next to this page/.test(await c.eval("document.querySelector('#hold').textContent")),await c.eval("document.querySelector('#hold').textContent"));
    for(const f of ['index.html','pool24z.js','pool24z.css','icon.svg','parts'])fs.cpSync(path.join(ROOT,'games/pool24z',f),path.join(dir,'games/pool24z',f),{recursive:true});
    await c.click('#holdYes');await c.until("!!document.querySelector('#screen iframe')&&!document.querySelector('#screen iframe').classList.contains('is-coming')");
    // From a file, the page cannot look into the frame. The game is asked directly instead.
    const ask=async(code,want)=>{let v;for(let i=0;i<300;i++){v=await c.game(code).catch(e=>e.message);if(v===want)return;await sleep(100)}throw Error(code+' is '+v)};
    await ask("document.querySelector('#ui').dataset.screen",'welcome');await c.game("[...document.querySelectorAll('#ui button')].find(b=>/Play right away/.test(b.textContent)).click();1");await ask("(JSON.parse(localStorage.getItem('pool24z.save.1'))||{}).welcomed",true);
    await c.until("(JSON.parse(localStorage.getItem('pool24z.save.1'))||{}).welcomed===true",8000);t.same(await c.game("[document.fullscreenEnabled,...['clipboard-write','autoplay','gamepad'].map(f=>document.featurePolicy.allowsFeature(f))]"),[true,true,true,true],'full screen, Copy save, sound and gamepad');
    // From a file, the frame counts as another website, and there the browser does not pick the first button by itself. The game does that.
    t.same(c.problems.filter(x=>!/ERR_FILE_NOT_FOUND|Blocked autofocusing/.test(x)),[]);await c.close();
  });
  await t('no errors',async()=>t.same([...p.problems,...g.problems],[]));
}finally{const bad=t.done();await b.close();await tidy(dir);process.exitCode=bad?1:0}})();
