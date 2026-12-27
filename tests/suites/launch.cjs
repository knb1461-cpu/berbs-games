'use strict';
const {launch,sleep,suite,BASE}=require('../driver.cjs');
(async()=>{
  const b=await launch(),t=suite('Launching games');
  try{
    const home=await b.open(BASE,[1366,768]);
    await t('first visit shows the loading screen, then Home',async()=>{
      t.ok(await home.eval("!!document.querySelector('#boot')"),'no loading screen');
      await home.until("!document.querySelector('#boot')");
      t.same(await home.eval("document.title"),"Berb's Games Home Page");
      t.same(await home.eval("document.querySelectorAll('.shelf.main .card').length"),4);
      t.same(await home.eval("document.querySelectorAll('.shelf.minis .card').length"),10);
      t.same(await home.eval("document.querySelectorAll('.ticket').length"),6);
    });
    await t('second page load in the same tab skips the loading screen',async()=>{
      await home.go(BASE+'?again=1');t.ok(!await home.eval("getComputedStyle(document.querySelector('#boot')||document.head).display!=='none'"),'still visible');
    });
    let game;
    await t('Play opens SF Wheelie Life in a new tab and leaves Home alone',async()=>{
      await home.click('.shelf.main [data-game=wheelie] .btn');
      game=await b.waitPage(p=>p!==home&&p.eval("document.title.startsWith('SF Wheelie Life')"));
      await game.until("!!document.querySelector('#screen iframe')&&document.querySelector('#screen iframe').contentDocument.readyState==='complete'");
      t.same(await home.eval("location.hash+'|'+document.title"),"|Berb's Games Home Page");
      t.ok(await game.eval("document.querySelector('#launcher').hidden"),'launcher visible in the game tab');
    });
    await t('Continue Playing on Home updates by itself',async()=>{
      await home.until("document.querySelector('#continue .resume')&&document.querySelector('#continue .resume').dataset.game==='wheelie'");
    });
    await t('pressing Play again goes back to the same tab without restarting it',async()=>{
      await game.eval("document.querySelector('#screen iframe').contentWindow.__mark=42;1");
      const n=b.pages.size;
      await home.click('.shelf.main [data-game=wheelie] .btn');await sleep(900);
      t.same(b.pages.size,n,'tab count');
      t.same(await game.eval("document.querySelector('#screen iframe').contentWindow.__mark"),42,'marker');
    });
    // ---- two tabs
    let second;
    await t('a second tab of the same game is held back',async()=>{
      second=await b.open(BASE+'#wheelie-life',[1366,768]);
      await second.until("!document.querySelector('#hold').hidden");
      t.same(await second.eval("document.querySelector('#holdTitle').textContent"),'SF Wheelie Life is already open');
      t.ok(!await second.eval("!!document.querySelector('#screen iframe')"),'game was started anyway');
    });
    await t('"Play here instead" closes the first copy, then starts here',async()=>{
      await second.click('#holdYes');
      await second.until("!!document.querySelector('#screen iframe')",9000);
      await game.until("document.querySelector('#holdTitle')&&document.querySelector('#holdTitle').textContent==='SF Wheelie Life moved to another tab'");
      t.ok(!await game.eval("!!document.querySelector('#screen iframe')"),'old copy still running');
    });
    await t('"Bring it back" moves the game to the first tab again',async()=>{
      await game.click('#holdYes');
      await game.until("!!document.querySelector('#screen iframe')",9000);
      await second.until("document.querySelector('#holdTitle')&&/moved to another tab/.test(document.querySelector('#holdTitle').textContent)");
    });
    await t('when the tab with the game is closed, the other one can take over',async()=>{
      await game.close();await sleep(300);
      await second.click('#holdYes');
      await second.until("!!document.querySelector('#screen iframe')",9000);
    });
    await t('Home button in a tab that was opened by hand shows the launcher there',async()=>{
      await second.click('#goHome');await second.until("!document.querySelector('#launcher').hidden");
      t.same(await second.eval("location.hash+'|'+document.title"),"#/home|Berb's Games Home Page");
      await second.until("!document.querySelector('#screen iframe')",1500);
      await second.close();
    });
    await t('Home button in a tab that the launcher opened closes that tab',async()=>{
      await home.click('.shelf.main [data-game=drift] .btn');
      const g=await b.waitPage(p=>p!==home&&p.eval("document.title.startsWith('Drift RNG')"));
      await g.until("!!document.querySelector('#screen iframe')");await sleep(700);
      t.same(g.problems,[]);
      await g.click('#goHome');
      for(let i=0;i<40&&!g.closed;i++)await sleep(80);
      t.ok(g.closed,'tab stayed open');
    });
    await t('closing a game and opening it again at once starts it without a question',async()=>{
      for(let i=0;i<4;i++){
        const p=await b.open(BASE+'?r'+i+'#drift-rng',[1366,768]);await p.until("!!document.querySelector('#screen iframe')",12000);
        await sleep(300);await p.close();
      }
    });
    await t('a second tab that is still waiting starts by itself when the first one goes away',async()=>{
      const p=await b.open(BASE+'?w1#snake',[1366,768]);await p.until("document.body.classList.contains('gaming')");
      const q=await b.open(BASE+'?w2#snake',[1366,768]);await q.until("!document.querySelector('#hold').hidden");
      await sleep(400);t.ok(!await q.eval("document.body.classList.contains('gaming')"),'started while the first one was still open');
      await p.close();await q.until("document.body.classList.contains('gaming')&&document.querySelector('#hold').hidden",5000);await q.close();
    });
    await t('Ctrl-click and middle click still open a normal new tab',async()=>{
      const n=b.pages.size;
      await home.click('.shelf.minis [data-game=snake] .btn',{modifiers:2});await sleep(900);
      t.same(b.pages.size,n+1);
      const g=[...b.pages.values()].pop();await g.until("!document.querySelector('#arcade').hidden");
      t.same(await g.eval("document.querySelector('#gameName').textContent"),'Grape Snake');await g.close();
    });
    await t('the site and both big games contact no other website',async()=>{
      t.ok(b.asked.size>0,'nothing was recorded');
      t.same([...b.asked].filter(u=>!/^(data|blob|about|chrome|devtools)/.test(u)&&!u.startsWith(BASE)),[]);
    });
    await t('no errors on the launcher page',async()=>{t.same(home.problems,[])});
  }finally{const bad=t.done();await b.close();process.exitCode=bad?1:0}
})();
