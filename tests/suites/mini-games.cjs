'use strict';
// Starts every small game in its own tab, plays a little, and leaves again.
// It comes in two halves that can run side by side: mini-games.cjs 1 and mini-games.cjs 2.
const {launch,sleep,suite,BASE}=require('../driver.cjs');
const HALF=process.argv[2]==='2',ALL=['lander','blitz','patrol','stack','snake','dash','pig','memory','four','chess','username'],LIST=ALL.filter((_,i)=>(i%2===1)===HALF);
(async()=>{const b=await launch(),t=suite('Small games '+(HALF?'2':'1')+' of 2');try{
  const home=await b.open(BASE+'#/mini',[1366,768]);await home.until("!document.querySelector('#boot')");
  await home.eval("window.__log=[];const T0=performance.now();window.say=x=>__log.push(Math.round(performance.now()-T0)+' '+x);for(const t of ['pointerdown','mousedown','mouseup','click','visibilitychange','keydown'])document.addEventListener(t,e=>say(t+' '+(e.target.tagName||'doc')+' '+((e.target.closest&&e.target.closest('[data-game]'))||{dataset:{}}).dataset.game),true);const wo=window.open;window.open=(...a)=>{const r=wo.apply(window,a);say('open '+a[1]+' -> '+!!r);return r};1");
  for(const id of LIST)await t(id+' opens, plays and closes without errors',async()=>{
    if(id==='username')await home.eval("location.hash='#/home';1");
    await home.until("!!document.querySelector('[data-game="+id+"] .btn')");
    await home.click('.shelf [data-game='+id+'] .btn');
    let g;try{g=await b.waitPage(p=>p!==home&&p.eval("document.body.classList.contains('gaming')"))}catch(e){throw Error(e.message+' LOG '+JSON.stringify(await home.eval('__log'))+' hash '+await home.eval('location.hash+document.visibilityState')+' trouble '+b.trouble)}
    await sleep(350);t.ok(await g.eval("document.querySelector('#stage').childElementCount>0"),'nothing on screen');
    await g.size(1366,768);await sleep(150);await g.shot('mini-'+id);
    const buttons=await g.eval("[...document.querySelectorAll('#stage button')].filter(b=>b.offsetParent).map(b=>b.textContent.trim().replace(/\\s+/g,' ').slice(0,22))");
    // Start it if it has a start button, then press some keys.
    const action=await g.eval("!!document.querySelector('.casual')");
    if(action){await g.click('#startMini');await g.until("document.querySelector('.casual').game().state==='running'")}else await g.eval("(()=>{const b=[...document.querySelectorAll('#stage button')].filter(b=>b.offsetParent);(b.find(b=>/bot|normal|roll/i.test(b.textContent))||b[0]).click()})();1");
    for(const k of ['ArrowLeft','ArrowUp',' ','ArrowRight','ArrowDown'])await g.key(k,{hold:60});
    t.ok(!g.closed,'a key press closed the game');if(action)await g.until("document.querySelector('.casual').game().round.time>.5");
    await sleep(300);t.same(g.problems,[]);
    t.same(await g.eval("document.documentElement.scrollWidth<=innerWidth"),true,'wider than the screen');
    await g.click('#leaveGame');for(let i=0;i<40&&!g.closed;i++)await sleep(80);t.ok(g.closed,'tab stayed open');
    return buttons.slice(0,5).join(' / ');
  });
  await t('all of them are now in Recently Played',async()=>{
    await home.eval("location.hash='#/recent';1");await sleep(300);
    const got=await home.eval("[...document.querySelectorAll('.past')].map(x=>x.dataset.game)");t.same([...got].sort(),[...LIST].sort());t.same(got[0],LIST[LIST.length-1],'newest first');
  });
  await t('no errors on the launcher page',async()=>t.same(home.problems,[]));
}finally{const bad=t.done();await b.close();process.exitCode=bad?1:0}})();
