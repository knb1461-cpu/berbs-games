'use strict';
// Only index.html, copied somewhere else and opened by double-click: no server, no other files.
const {launch,sleep,suite,ROOT}=require('../driver.cjs'),os=require('node:os'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),W=require('../wheelie.cjs');
(async()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'berb-solo-')),file=path.join(dir,'index.html');fs.copyFileSync(path.join(ROOT,'index.html'),file);const BASE=pathToFileURL(file).href;const b=await launch(),t=suite('Opened as a plain file');try{
  const p=await b.open(BASE,[1366,768]);
  await t('starts, shows the built-in announcements and all pictures',async()=>{await p.until("!document.querySelector('#boot')");await sleep(200);t.ok(await p.eval("!document.querySelector('#news').hidden"));t.same(await p.eval("[...document.images].filter(i=>!i.complete||!i.naturalWidth).length"),0,'broken pictures')});
  let g;await t('Play opens SF Wheelie Life in a new tab and it rides',async()=>{await p.click('.shelf.main [data-game=wheelie] .btn');g=await b.waitPage(x=>x!==p&&x.eval("document.title.startsWith('SF Wheelie')"));await W.ride(g);t.same(g.problems,[])});
  await t('a second tab of it is held back, and "Play here instead" hands the ride over',async()=>{const c=await b.open(BASE+'?2#wheelie-life',[1366,768]);await c.until("!document.querySelector('#hold').hidden");await c.click('#holdYes');await W.up(c);t.ok((await W.save(c)).profile.distance>1);await c.close()});
  await t('Drift and a mini game start too',async()=>{for(const [h,test] of [['drift-rng',null],['snake',"document.body.classList.contains('gaming')"]]){const c=await b.open(BASE+'?'+h+'#'+h,[1366,768]);if(test)await c.until(test);else await c.gameUp("typeof data==='object'");t.same(c.problems,[]);await c.close()}});
  await t('no errors',async()=>t.same([...p.problems,...g.problems],[]));
}finally{const bad=t.done();await b.close();fs.rmSync(dir,{recursive:true,force:true});process.exitCode=bad?1:0}})();
