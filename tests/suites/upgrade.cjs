'use strict';
// Plays on the ORIGINAL page first, then opens the new one on the same address, like a real visitor will.
const {launch,sleep,suite,BASE,OLD}=require('../driver.cjs');
const W=require('../wheelie.cjs');
(async()=>{
  if(!OLD){console.log('== Upgrading from the original site\nSKIPPED: git could not find the original page\n0 passed, 0 failed');return}
  const b=await launch(),t=suite('Upgrading from the original site');
  const all=p=>p.eval("Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)]))");
  let before,after,name;
  try{
    const p=await b.open(OLD,[1366,768]);
    await t('make real saves on the original page',async()=>{
      // hearts and sound switch, with real clicks
      const hearts=await p.eval("[...document.querySelectorAll('button')].filter(b=>/favorite/i.test(b.getAttribute('aria-label')||b.title||'')).length");
      t.ok(hearts>3,'hearts found: '+hearts);
      await p.eval("[...document.querySelectorAll('button')].filter(b=>/favorite/i.test(b.getAttribute('aria-label')||b.title||'')).slice(0,2).forEach(b=>b.click());1");
      await p.eval("document.querySelector('#sound').click();1");
      // both big games
      await p.eval("location.hash='#wheelie-life';1");await W.ride(p);await p.eval("document.querySelector('#goHome').click();1");await sleep(500);
      for(const [hash,code] of [['#drift-rng',"data.money=13579;save();data.money=13580;save();1"]]){
        await p.eval("location.hash='"+hash+"';1");
        await p.gameUp("typeof data==='object'");await sleep(500);
        await p.game(code);
        await p.eval("document.querySelector('#goHome').click();1");await sleep(400);
      }
      // a name, really rolled. The game was behind a code back then, and the old page knows it.
      const code=/field\.value\.trim\(\)!=='([^']+)'/.exec(await (await fetch(OLD)).text())[1];
      await p.eval("location.hash='#username';1");await p.until("!!document.querySelector('#betaGate')");await p.eval("document.querySelector('#invite').value="+JSON.stringify(code)+";document.querySelector('#betaGate').requestSubmit();1");
      await p.until("!!document.querySelector('#roll')");await p.click('#roll');await p.until("!document.querySelector('#keep').disabled");await p.click('#keep');await p.eval("document.querySelector('#goHome').click();1");await sleep(400);
      // records, in the exact shape the original writes them
      await p.eval("for(const [k,v] of Object.entries({'best.snake':140,'best.pig':'23','fewestTurns.memory':11}))localStorage.setItem('berbs.games.'+k,JSON.stringify(v));1");
      before=await all(p);name=JSON.parse(before['berbs.games.nameCollection'])[0].name;t.same(JSON.parse(before['berbs.games.equippedName']),name);
      return Object.keys(before).length+' saved keys: '+Object.keys(before).join(', ');
    });
    await t('opening the new site changes none of them',async()=>{
      await p.go(BASE+'beta/');await p.until("!document.querySelector('#boot')");await sleep(500);
      after=await all(p);
      for(const k of Object.keys(before))t.same(after[k],before[k],k);
      return 'only added: '+Object.keys(after).filter(k=>!(k in before)).join(', ');
    });
    await t('favorites, muted sound, records and username carry over',async()=>{
      const favs=JSON.parse(before['berbs.games.favorites']);
      t.same(await p.eval("[...document.querySelectorAll('[data-heart][aria-pressed=true]')].map(x=>x.dataset.heart).filter((v,i,a)=>a.indexOf(v)===i).sort()"),[...favs].sort(),'hearts');
      t.same(await p.eval("document.querySelector('#sound').getAttribute('aria-pressed')"),'false','sound');
      t.same(await p.eval("document.querySelector('#who').textContent"),'@'+name,'name');
      t.ok(await p.eval("document.querySelector('.minis [data-game=snake] .meta').textContent.includes('Best 140')"),'snake best');
      t.ok(await p.eval("document.querySelector('.minis [data-game=memory] .meta').textContent.includes('Best 11 turns')"),'memory best');
    });
    await t('Continue Playing already lists the games that have a save',async()=>{
      t.same(await p.eval("[...document.querySelectorAll('#continue .resume')].map(x=>x.dataset.game)"),['wheelie','username','drift','memory']);
      t.ok(await p.eval("document.querySelector('#continue .resume small').textContent.includes('save found')"));
    });
    await t('Wheelie opens with the old rider and money',async()=>{
      await p.eval("location.hash='#wheelie-life';1");
      await W.up(p);const was=JSON.parse(before['sfwl.save.2']).profile;t.ok(was.distance>1,'nothing was ridden');
      await W.ride(p,900);await p.eval("document.querySelector('#goHome').click();1");await sleep(500);
      const now=(await W.save(p)).profile;t.ok(now.distance>was.distance&&now.cash===was.cash,'was '+was.distance+', now '+now.distance);
      return 'rode '+was.distance.toFixed(1)+' m on the original page, '+now.distance.toFixed(1)+' m in total now';
    });
    await t('Drift opens with the old money',async()=>{
      await p.eval("location.hash='#drift-rng';1");
      await p.gameUp("typeof data==='object'");
      t.same(await p.game('data.money'),13580);
    });
    await t('Roll a Username opens without a code and has the old name',async()=>{
      await p.eval("document.querySelector('#goHome').click();1");await p.until("!document.querySelector('iframe')");await p.eval("location.hash='#username';1");await p.until("!!document.querySelector('#roll')");
      t.same(await p.eval("[document.querySelector('#equipped').textContent,[...document.querySelectorAll('[data-equip]')].map(x=>x.dataset.equip)]"),['@'+name,[name]]);return '@'+name;
    });
    await t('going back to the original page still works with everything in place',async()=>{
      await p.go(OLD);await sleep(700);
      const now=await all(p);
      for(const k of ['berbs.games.favorites','berbs.games.sounds','berbs.games.best.snake','berbs.games.nameCollection','berbs.games.equippedName'])t.same(now[k],before[k],k);
      t.ok(JSON.parse(now['sfwl.save.2']).profile.distance>=JSON.parse(before['sfwl.save.2']).profile.distance);t.same(JSON.parse(now['portAzure.save.v3']).money,13580);
    });
    // The beta folder holds only index.html, so its announcements file is missing and the built-in ones are used.
    await t('no errors',async()=>t.same(p.problems.filter(x=>!/404.*announcements\.json/.test(x)),[]));
  }finally{const bad=t.done();await b.close();process.exitCode=bad?1:0}
})();
