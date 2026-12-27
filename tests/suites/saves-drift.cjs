'use strict';
const {launch,sleep,suite,BASE}=require('../driver.cjs');
const inGame=(p,code)=>p.game(code);
const gameUp=(p,test)=>p.gameUp(test);
(async()=>{
  const b=await launch(),t=suite('Drift saves');
  const read=(p,k)=>p.eval("JSON.parse(localStorage.getItem('"+k+"')||'null')");
  try{
    const home=await b.open(BASE+'?s=1',[1366,768]);await home.until("!document.querySelector('#boot')");
    // ---- Drift
    let d;
    await t('Drift RNG: money survives the Home button',async()=>{
      await home.click('.shelf.main [data-game=drift] .btn');
      d=await b.waitPage(p=>p!==home&&p.eval("document.title.startsWith('Drift')"));
      await gameUp(d,"typeof save==='function'&&typeof data==='object'");await sleep(600);
      await inGame(d,"data.money=12345;1");await d.click('#goHome');for(let i=0;i<40&&!d.closed;i++)await sleep(80);
      t.same((await read(home,'portAzure.save.v3')).money,12345);
    });
    await t('Drift RNG: money survives moving to another tab',async()=>{
      const a=await b.open(BASE+'#drift-rng',[1366,768]);await gameUp(a,"typeof save==='function'&&data.money===12345");
      await inGame(a,"data.money=22222;1");
      const c=await b.open(BASE+'#drift-rng',[1366,768]);await c.until("!document.querySelector('#hold').hidden");await c.click('#holdYes');
      await gameUp(c,"typeof save==='function'&&data.money===22222");await a.close();await c.close();
    });
    await t('changing the address from one big game to the other saves the first and starts the second',async()=>{
      const p=await b.open(BASE+'#drift-rng',[1366,768]);await gameUp(p,"typeof save==='function'&&typeof data==='object'");
      await inGame(p,"data.money=33333;1");await p.eval("location.hash='#wheelie-life';1");
      await require('../wheelie.cjs').up(p);
      t.same((await read(p,'portAzure.save.v3')).money,33333);
      t.same(await p.eval("document.querySelectorAll('iframe').length"),1,'frames');
      t.same(await p.eval("await (async()=>(await navigator.locks.query()).held.map(l=>l.name))()"),['berbs.games.play.wheelie']);
      t.same(p.problems,[]);await p.close();
    });
    await t('no errors on the launcher page',async()=>t.same(home.problems,[]));
  }finally{const bad=t.done();await b.close();process.exitCode=bad?1:0}
})();
