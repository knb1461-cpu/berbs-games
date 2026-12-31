'use strict';
const {launch,sleep,suite,BASE,ROOT}=require('../driver.cjs');
const GAMES=JSON.parse(require('node:fs').readFileSync(ROOT+'/src/data/games.json','utf8')).games;
(async()=>{const b=await launch(),t=suite('Menu, search, favorites');try{
  const p=await b.open(BASE,[1366,768]);await p.until("!document.querySelector('#boot')");
  const h1=()=>p.eval("(document.querySelector('#view h1 .sr')||{}).textContent");
  await t('all ten menu links open their page',async()=>{
    const want=['home','games','mini','recent','favorites','whats-new','berb-os','profile','settings','about'];
    t.same(await p.eval("[...document.querySelectorAll('#menu a')].map(a=>a.getAttribute('href').slice(2))"),want);
    const names=await p.eval("[...document.querySelectorAll('#menu .tab-long')].map(a=>a.textContent)");
    t.same(names,['Home','All Games','Mini Games','Recently Played','Favorites',"What's New",'Berb OS','Profile','Settings',"About Berb's Games"]);
    for(const id of want.slice(1).concat('home')){await p.click('#menu a[href="#/'+id+'"]');await sleep(80);
      t.same(await p.eval("[location.hash,document.querySelector('#menu [aria-current=page]').getAttribute('href'),document.activeElement.id]"),['#/'+id,'#/'+id,'view'],id);t.ok(await h1(),'no title on '+id)}
  });
  await t('Back and Forward return to the same place on the page',async()=>{
    await p.eval("scrollTo(0,900);1");await sleep(120);await p.eval("document.querySelector('#menu a[href=\"#/about\"]').click();1");await sleep(150);t.same(await p.eval('scrollY'),0);
    await p.eval('history.back();1');await sleep(250);t.same(await p.eval('[location.hash,Math.round(scrollY)]'),['#/home',900]);
    await p.eval('history.forward();1');await sleep(200);t.same(await p.eval('location.hash'),'#/about');
  });
  await t('an address that does not exist shows Home instead of an empty page',async()=>{
    for(const bad of ['#/nope','#//','#/games/<img src=x>','#%E0%A4%A','#/whats-new/nothing']){await p.eval('location.hash='+JSON.stringify(bad)+';1');await sleep(120);t.ok(await h1(),'empty page for '+bad)}
  });
  await t('/ jumps to search, typing filters, Enter goes to the first Play button',async()=>{
    await p.eval("location.hash='#/home';1");await sleep(120);await p.eval('document.activeElement.blur();1');await p.key('/');
    t.same(await p.eval('document.activeElement.id'),'search');await p.type('wheel');await sleep(120);
    t.same(await p.eval("[location.hash,[...document.querySelectorAll('#results .card')].map(c=>c.dataset.game),document.activeElement.id,document.querySelector('#search').value]"),['#/games',['wheelie'],'search','wheel']);
    await p.key('Enter');await sleep(60);t.same(await p.eval("[location.hash,document.activeElement.dataset.play||'']"),['#/games','wheelie']);
  });
  await t('search finds by topic, says so when nothing fits, and can be cleared',async()=>{
    for(const [q,has] of [['skateboard','skate'],['burger','restaurant'],['DUCK','dash'],['  pig  ','pig'],['chess','chess']]){
      await p.eval("document.querySelector('#search').focus();document.querySelector('#search').value="+JSON.stringify(q)+";document.querySelector('#search').dispatchEvent(new Event('input'));1");await sleep(40);
      t.ok((await p.eval("[...document.querySelectorAll('#results [data-game]')].map(c=>c.dataset.game)")).includes(has),q+' did not find '+has)}
    await p.eval("document.querySelector('#search').value='<b>zzz';document.querySelector('#search').dispatchEvent(new Event('input'));1");await sleep(40);
    t.ok((await p.eval("document.querySelector('#results').textContent")).includes('No game called "<b>zzz"'));t.ok(!await p.eval("!!document.querySelector('#results b')&&document.querySelector('#results h2 b')"),'markup got through');
    await p.click('#results [data-clear-search]');await sleep(60);t.same(await p.eval("[document.querySelectorAll('#results .card').length,document.querySelector('#search').value]"),[GAMES.length,'']);
    await p.eval("document.querySelector('#search').focus();1");await p.type('drift');await p.key('Escape');await sleep(60);t.same(await p.eval("document.querySelectorAll('#results .card').length"),GAMES.length,'after Escape');
  });
  await t('categories show the right games and counts',async()=>{
    const ready=GAMES.filter(g=>g.launch).length,cats={all:GAMES.length,ready,soon:GAMES.filter(g=>g.status==='soon').length};
    for(const c of ['riding','arcade','board','friends','simulator'])cats[c]=GAMES.filter(g=>g.categories.includes(c)).length;
    for(const [c,n] of Object.entries(cats)){await p.click('#pills a[href="#/games'+(c==='all'?'':'/'+c)+'"]');await sleep(70);
      t.same(await p.eval("[document.querySelectorAll('#results .card').length,+document.querySelector('#pills [aria-current=true] small').textContent]"),[n,n],c)}
    return JSON.stringify(cats);
  });
  await t('only finished games have a Play button; the rest are switched off',async()=>{
    await p.eval("location.hash='#/games';1");await sleep(100);
    const got=await p.eval("Object.fromEntries([...document.querySelectorAll('#results .card')].map(c=>[c.dataset.game,[c.querySelector('.status').textContent,!!c.querySelector('a[data-play]'),!!c.querySelector('button.btn:disabled')]]))");
    const label={playable:'Playable',beta:'Beta',soon:'Coming soon',break:'Development break'};
    for(const g of GAMES)t.same(got[g.id],[label[g.status],!!g.launch,!g.launch],g.id);
  });
  await t('the sign under SF Wheelie Life has the exact words',async()=>{
    for(const at of ['#/home','#/games']){await p.eval("location.hash='"+at+"';1");await sleep(120);
      t.same(await p.eval("(()=>{const c=document.querySelector('.card[data-game=wheelie]');return [c.nextElementSibling.textContent,c.nextElementSibling.getBoundingClientRect().top>=c.getBoundingClientRect().bottom-14]})()"),['SF WHEELIE LIFE — DEVELOPMENT BREAK. Still playable! New updates resume in January 2027.',true],at)}
  });
  await t('hearts: on, counted, listed, off, and in step with a second tab',async()=>{
    await p.eval("location.hash='#/home';1");await sleep(100);await p.click('.shelf.main [data-heart=drift]');await p.click('[data-heart=skate]');
    t.same(await p.eval("[document.querySelector('#menu .count-bubble').textContent,JSON.parse(localStorage.getItem('berbs.games.favorites'))]"),['2',['drift','skate']]);
    const q=await b.open(BASE+'#/favorites',[1366,768]);await q.until("document.querySelectorAll('#view .card').length===2");
    t.ok(await q.eval("!document.querySelector('.card[data-game=skate] a[data-play]')"),'favorite of an unfinished game has a Play button');
    await q.until("!document.querySelector('#boot')");await q.click('.card [data-heart=drift]');await p.until("document.querySelector('#menu .count-bubble').textContent==='1'",2500);
    t.same(await p.eval("[document.querySelector('.shelf.main [data-heart=drift]').getAttribute('aria-pressed'),document.querySelector('#menu .count-bubble').textContent]"),['false','1'],'first tab');
    await q.click('.card [data-heart=skate]');await sleep(120);t.ok(await q.eval("document.querySelector('#view .empty')&&document.querySelector('#view .empty').textContent.includes('No favorites yet')"));await q.close();
  });
  await t('a heart also counts when it is pressed close to its edge and held for a moment',async()=>{
    const sel='.shelf.main [data-heart=drift]',hearts=()=>p.eval("localStorage.getItem('berbs.games.favorites')"),mouse=(type,[x,y])=>p.send('Input.dispatchMouseEvent',{type,x,y,button:type==='mouseMoved'?'none':'left',clickCount:type==='mouseMoved'?0:1});
    await p.send('Page.bringToFront');await p.eval("location.hash='#/home';1");await sleep(700);const c=await p.spot(sel);await mouse('mouseMoved',[c.x,c.y]);await sleep(300);
    const at=await p.eval("(()=>{const r=document.querySelector("+JSON.stringify(sel)+").getBoundingClientRect();return [r.left+r.width/2,r.bottom-1]})()");await mouse('mouseMoved',at);await sleep(200);await mouse('mousePressed',at);await sleep(140);await mouse('mouseReleased',at);await sleep(60);
    t.same(await hearts(),'["drift"]');await p.click(sel);t.same(await hearts(),'[]');
  });
  await t('Recently Played: open once, listed; X takes it off without touching the save',async()=>{
    await p.eval("localStorage.setItem('berbs.games.best.snake','77');1");
    await p.eval("location.hash='#/mini';1");await sleep(120);await p.click('.shelf [data-game=snake] .btn');const g=await b.waitPage(x=>x!==p&&x.eval("document.body.classList.contains('gaming')"));await sleep(200);await g.close();await sleep(300);
    await p.eval("location.hash='#/recent';1");await sleep(150);t.ok((await p.eval("document.querySelector('.past').textContent")).includes('Opened 1 time'));
    await p.click('[data-forget=snake]');await sleep(120);t.ok(await p.eval("!!document.querySelector('#view .empty')"));t.same(await p.eval("localStorage.getItem('berbs.games.best.snake')"),'77');
  });
  await t('DO NOT PRESS sends pigs, Escape calls them off; the duck answers when poked',async()=>{
    await p.eval("location.hash='#/home';scrollTo(0,0);1");await sleep(120);await p.click('.side .chaos');t.same(await p.eval("document.querySelectorAll('.flying').length"),17);await p.key('Escape');t.same(await p.eval("document.querySelectorAll('.flying').length"),0);
    const a=await p.eval("document.querySelector('#bubble').textContent");await p.click('[data-berb]');t.ok(await p.eval("document.querySelector('#bubble').textContent")!==a);
  });
  await t('featured games turn by themselves and by the dots',async()=>{
    const now=()=>p.eval("document.querySelector('.spot-card').dataset.game");const order=[];for(let i=0;i<5;i++){await p.click('.spot-dots [data-spot="'+i+'"]');await sleep(100);order.push(await now())}t.same(order,['wheelie','pool24z','tennis','drift','username']);await sleep(600);
    const pause=()=>p.eval("getComputedStyle(document.querySelector('.spot-dots [aria-current=true] i'),'::before').animationPlayState");t.same(await pause(),'paused','while the mouse is on it');await p.eval('document.activeElement.blur();1');await p.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:1300,y:700});await sleep(100);t.same(await pause(),'running','after it leaves');
    const end=Date.now()+11500;while(await now()==='username'&&Date.now()<end)await sleep(300);t.ok(await now()!=='username','did not turn');
  });
  await t('no errors',async()=>t.same(p.problems,[]));
}finally{const bad=t.done();await b.close();process.exitCode=bad?1:0}})();
