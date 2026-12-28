'use strict';
// When things go wrong: no connection, lost answers, two different saves, newer versions, a full browser.
// The player plays on this computer; the "other computer" talks to the server directly.
const {launch,sleep,suite}=require('../driver.cjs'),server=require('../server.cjs'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {world,visit,saved,all,setSite,text,goTo,askOpen,yes,noMore,submit,signIn,session,calm,stored,real,js}=require('../cloud.cjs');
const {wheelie,drift}=server,HOME='berbs.games.',ME='Test_Rider5',pass=server.word(),DRIFT='portAzure.save.v3',WHEEL='sfwl.save.2';

(async()=>{
  const w=await world(),{s,base}=w,b=await launch(),t=suite('Cloud saves when things go wrong'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'berb-back-'));
  const have=slot=>stored(s,ME).saves[slot],put=(p,items)=>p.eval('for(const [k,v] of Object.entries('+js(items)+'))localStorage.setItem(k,v);1');
  try{
    const other=await server.join(s,ME,{password:pass}),p=await visit(b,base);t.same(await signIn(p,ME,pass),'');await noMore(p);await calm(p);await goTo(p,'#/profile/account');
    const check=async()=>{await p.click('[data-do=check]');await p.until("!document.querySelector('[data-do=check]').disabled",15000);await sleep(60)},line=()=>text(p,'#cloudLine');
    // What the other computer does: it uploads on top of whatever is there now.
    const elsewhere=async(slot,items,more={})=>{const now=have(slot)||{rev:0,build:'2026.01.01.1'},r=await other.call('saves.put',{slot,items,base:now.rev,build:now.build,device:'Chromebook',...more});if(!r.ok)throw Error('the other computer: '+r.message)};
    const pick=async(slot,which)=>{await p.click('[data-choose='+slot+']');await askOpen(p,'Which save do you want');await p.click('.save-pick input[value='+which+']');await yes(p);await calm(p)};

    await t('without a connection nothing is lost, the page says so, and it goes up later',async()=>{
      await put(p,drift({money:6000,earned:900,runs:2}));s.offline(true);await check();t.ok(/No connection/.test(await line()),'said: '+await line());t.ok(await p.eval("!!document.querySelector('#who .cloud-dot.is-wait')"));await p.shot('cloud-offline');
      t.same([!!have('drift'),JSON.parse(await saved(p,DRIFT)).money],[false,6000]);s.offline(false);await check();t.ok(/Everything is saved/.test(await line()),'said: '+await line());t.same(JSON.parse(have('drift').items[DRIFT]).money,6000);
    });
    await t('an upload whose answer got lost is not mistaken for another computer',async()=>{
      await put(p,drift({money:6100,earned:900,runs:2}));s.loseAnswer(x=>x.includes('saves.put'));await check();t.same(have('drift').rev,2,'it did not arrive');t.ok(/No connection/.test(await line()),'said: '+await line());s.loseAnswer(null);
      await put(p,drift({money:6200,earned:900,runs:2}));await check();t.ok(/Everything is saved/.test(await line()),'said: '+await line());t.same([have('drift').rev,JSON.parse(have('drift').items[DRIFT]).money],[3,6200]);
    });
    await t('records from two computers are put together, the better one wins',async()=>{
      await elsewhere('minis',{[HOME+'best.snake']:'300',[HOME+'best.pig']:'4'});await put(p,{[HOME+'best.snake']:'120',[HOME+'best.pig']:'20',[HOME+'best.dash']:'1500'});await check();
      t.same([await saved(p,HOME+'best.snake'),await saved(p,HOME+'best.pig'),await saved(p,HOME+'best.dash')],['300','20','1500']);t.same(have('minis').items,{[HOME+'best.dash']:'1500',[HOME+'best.pig']:'20',[HOME+'best.snake']:'300'});t.ok(stored(s,ME).won.includes('dash-1000'),'no achievement');
    });
    await t('a newer save from another computer just arrives when nothing changed here',async()=>{
      await elsewhere('drift',drift({money:7000,earned:1900,runs:3}));await check();t.same(JSON.parse(await saved(p,DRIFT)).money,7000);t.ok(/Everything is saved/.test(await line()));
    });
    await t('two different big saves: the page asks, and in-game riders of both survive',async()=>{
      const vault=x=>JSON.stringify({salt:x,iv:x,value:x});
      await elsewhere('wheelie',{...wheelie({cash:3000,earned:1500,distance:500}),'sfwl.vault.cousin':vault('cc')});await put(p,{...wheelie({cash:2000,earned:700,distance:350}),'sfwl.vault.sister':vault('ss')});await check();
      t.ok(/two different saves/.test(await line()),'said: '+await line());await p.shot('cloud-clash');t.same([JSON.parse(await saved(p,WHEEL)).profile.cash,JSON.parse(have('wheelie').items[WHEEL]).profile.cash],[2000,3000],'something was replaced without asking');
      await p.click('[data-choose=wheelie]');await askOpen(p,'Which save do you want');await sleep(200);await p.shot('cloud-choose');await p.click('.save-pick input[value=theirs]');await yes(p);await calm(p);
      t.same(JSON.parse(await saved(p,WHEEL)).profile.cash,3000);t.same([await saved(p,'sfwl.vault.sister'),await saved(p,'sfwl.vault.cousin')],[vault('ss'),vault('cc')]);t.same(Object.keys(have('wheelie').items).sort(),['sfwl.ranks',WHEEL,'sfwl.vault.cousin','sfwl.vault.sister']);
    });
    await t('the save that was not picked can be brought back, and so can the other one',async()=>{
      await p.click('[data-older=wheelie]');await askOpen(p,'Older versions');await sleep(200);await p.shot('cloud-older');const n=await p.eval("[...document.querySelectorAll('.save-pick')].findIndex(l=>/\\$2,000/.test(l.textContent))+1");t.ok(n>0,'it is not in the list');
      await p.click('.save-pick:nth-child('+n+') input');await yes(p);await calm(p);t.same([JSON.parse(await saved(p,WHEEL)).profile.cash,JSON.parse(have('wheelie').items[WHEEL]).profile.cash],[2000,2000]);
      t.ok(stored(s,ME).older.some(o=>o.slot==='wheelie'&&o.why==='before going back'&&/3000/.test(o.data)),'the one before is not kept');
    });
    await t('a save from a newer version of a game is not touched by this older page',async()=>{
      const now=drift({money:9999,earned:5000,runs:9});await elsewhere('drift',now,{build:'2099.01.01.1'});await put(p,drift({money:7100,earned:1900,runs:3}));await check();
      t.ok(/newer version/.test(await line()),'said: '+await line());t.same([JSON.parse(have('drift').items[DRIFT]).money,JSON.parse(await saved(p,DRIFT)).money],[9999,7100]);
      const g=await b.open(base+'#drift-rng',[1366,768]);await g.until("!document.querySelector('#hold').hidden&&/newer version/.test(document.querySelector('#hold').textContent)");t.ok(!await g.eval("!!document.querySelector('iframe')"),'the game started');await g.close();
      s.db.prepare("update saves set build='2026.01.01.1' where slot='drift'").run();await check();await pick('drift','theirs');t.same(JSON.parse(await saved(p,DRIFT)).money,9999);
    });
    await t('a loaded backup goes to the account, what it replaced is kept, and Undo works',async()=>{
      const f=path.join(dir,'b.json'),items=wheelie({cash:1234,earned:400,distance:260});fs.writeFileSync(f,JSON.stringify({app:'berbs-games',kind:'save-backup',version:1,createdAt:'2026-12-27T00:00:00Z',items}));
      await goTo(p,'#/settings');const {root}=await p.send('DOM.getDocument'),{nodeId}=await p.send('DOM.querySelector',{nodeId:root.nodeId,selector:'#backupFile'});await p.send('DOM.setFileInputFiles',{files:[f],nodeId});await askOpen(p,'Load this backup');await yes(p);
      for(let i=0;i<60&&JSON.parse(have('wheelie').items[WHEEL]).profile.cash!==1234;i++)await sleep(80);t.same(JSON.parse(have('wheelie').items[WHEEL]).profile.cash,1234);t.ok(stored(s,ME).older.some(o=>o.slot==='wheelie'&&/"cash\\+":2000/.test(o.data)),'no copy of the one before');
      await p.click('#undoRestore');for(let i=0;i<60&&JSON.parse(have('wheelie').items[WHEEL]).profile.cash!==2000;i++)await sleep(80);t.same([JSON.parse(await saved(p,WHEEL)).profile.cash,JSON.parse(have('wheelie').items[WHEEL]).profile.cash],[2000,2000]);await goTo(p,'#/profile/account');
    });
    await t('the owner can pause cloud saving: progress waits here and the page says why',async()=>{
      setSite(s,'saving',false);
      await put(p,{[HOME+'best.pig']:'22'});await check();t.ok(/paused for everybody/.test(await line()),'said: '+await line());t.same(have('minis').items[HOME+'best.pig'],'20');
      setSite(s,'saving',true);await check();t.same(have('minis').items[HOME+'best.pig'],'22');
    });
    await t('money that was never earned is stored, but earns nothing',async()=>{
      const had=stored(s,ME).won.length;await put(p,drift({money:99999999,earned:10,runs:3,best:90000,total:90000,combo:9}));await check();t.ok(/do not add up/.test(await text(p,'#cloudRows')),'no remark');t.same([JSON.parse(have('drift').items[DRIFT]).money,stored(s,ME).won.length],[99999999,had]);
    });
    await t('a website that is newer than the server: only the save of the new game waits, all others go up',async()=>{
      const line_='const SLOT_IDS=Object.keys(SLOTS);',page=w.pages['/index.html'];t.same(page.split(line_).length,2);
      w.pages['/newer.html']=page.split(line_).join("const SLOT_IDS=['airport',...Object.keys(SLOTS)];SLOTS.airport={label:'Airport Tycoon',games:['airport'],whole:true,owns:k=>k===HOME+'airport.save'};");
      const q=await b.open(base+'newer.html#/profile/account',[1366,768]);await q.until("!document.querySelector('#boot')&&!!document.querySelector('[data-do=check]')");await calm(q);
      await put(q,{[HOME+'airport.save']:'{"version":1,"money":5}',[HOME+'best.pig']:'24'});await q.click('[data-do=check]');await q.until("!document.querySelector('[data-do=check]').disabled",15000);await sleep(60);
      t.same([have('minis').items[HOME+'best.pig'],have('airport')===undefined],['24',true]);t.ok(/Airport Tycoon save is not in the cloud yet/.test(await text(q,'#cloudLine')),'said: '+await text(q,'#cloudLine'));t.ok(/Airport Tycoon.*not in the cloud yet/.test(await text(q,'#cloudRows li')));
      t.same([await saved(q,HOME+'airport.save'),real(q,/status of 400.*berbs-api/)],['{"version":1,"money":5}',[]]);await q.eval("localStorage.removeItem('"+HOME+"airport.save');1");await q.close();delete w.pages['/newer.html'];
    });
    await t('a full browser: signing in changes nothing and says why',async()=>{
      await p.click('[data-do=leave]');await p.until("/Signed out/.test(document.querySelector('#notice').textContent)");
      const mine={...wheelie({cash:1700,earned:300,distance:400}),[HOME+'favorites']:'["pig"]'};await put(p,mine);
      // Leaves about 200 letters of room, less than the account's saves need.
      await p.eval("(()=>{let n=4e6;while(n>90){try{localStorage.setItem('full.'+n+Math.random(),'x'.repeat(n))}catch{n=Math.floor(n/2)}}})();1");
      const before=await all(p,'sfwl'),said=await submit(p,'sign-in',{username:ME,password:pass});t.ok(/no room/.test(said),'said: '+said);t.same([await all(p,'sfwl'),await saved(p,HOME+'favorites'),await session(p)],[before,'["pig"]',null]);
      t.same(Object.keys(await all(p,'berbs.account.')).filter(k=>!/device|asked|brought/.test(k)),[],'left behind');await p.eval("for(const k of Object.keys(localStorage))if(k.startsWith('full.'))localStorage.removeItem(k);1");t.same(await signIn(p,ME,pass),'');
    });
    await t('no errors, apart from the times the server was away',async()=>{t.same(real(p,/net::ERR/),[])});
  }finally{const bad=t.done();await Promise.all([b.close(),w.close()]);fs.rmSync(dir,{recursive:true,force:true});process.exitCode=bad?1:0}
})();
