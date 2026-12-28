'use strict';
// Everything around an account that already exists: a forgotten password, signing out other devices, one's own data,
// feedback, and deleting the account.
const {launch,sleep,tidy,suite}=require('../driver.cjs'),server=require('../server.cjs'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {world,visit,saved,text,setSite,goTo,fill,askOpen,askGone,yes,no,noMore,submit,keepCode,signIn,session,gate,calm,stored,real,played}=require('../cloud.cjs');
const {wheelie,word}=server,HOME='berbs.games.',ME='Test_Rider8',pass=word(),pass2=word(),pass3=word();
const saves={...wheelie({cash:9100,earned:7700,distance:940,best:12,owned:[0,3]}),[HOME+'best.snake']:'240'},guest={[HOME+'best.pig']:'12'};

(async()=>{
  const w=await world(),{s,base}=w,[one,two]=await Promise.all([launch(),launch()]),t=suite('Looking after an account'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'berb-down-'));
  const recover=(code,password)=>s.call('recover',{username:ME,code,password});
  try{
    const me=await server.join(s,ME,{password:pass});let code=me.code;
    await me.call('saves.put',{slot:'wheelie',items:{'sfwl.save.2':saves['sfwl.save.2'],'sfwl.ranks':'[]'},base:0,build:'2026.01.01.1'});await me.call('saves.put',{slot:'minis',items:{[HOME+'best.snake']:'240'},base:0,build:'2026.01.01.1'});
    const [a,b]=await Promise.all([visit(one,base),visit(two,base,guest)]);
    await t('both computers sign in and have the same saves',async()=>{
      t.same(await Promise.all([signIn(a,ME,pass),signIn(b,ME,pass)]),['','']);await Promise.all([noMore(a),noMore(b)]);await Promise.all([calm(a),calm(b)]);
      for(const p of [a,b])t.same(await played(p),played(saves));
    });
    await t('the recovery code sets a new password, once, and signs out everywhere else',async()=>{
      await goTo(b,'#/profile/account');await b.click('[data-do=leave]');await b.until("/Signed out/.test(document.querySelector('#notice').textContent)");
      t.ok(/do not belong together/.test(await submit(b,'recover',{username:ME,code:'AAAA-BBBB-CCCC-DDDD',password:pass2})),'took a wrong code');
      t.same(await submit(b,'recover',{username:ME,code:code.toLowerCase().replace(/-/g,' '),password:pass2}),'');const next=await keepCode(b);t.ok(next!==code,'same code again');
      await b.until("!!localStorage.getItem('berbs.account.session')");await noMore(b);t.same((await recover(code,pass3)).ok,false,'the old code works twice');code=next;
      await goTo(a,'#/profile/account');await a.click('[data-do=check]');await a.until("/You were signed out/.test(document.querySelector('#view').textContent)");await a.shot('acc-over');
      t.same(await saved(a,'sfwl.save.2'),saves['sfwl.save.2'],'its saves are gone');t.ok(await a.eval("!!document.querySelector('#who .cloud-dot.is-bad')"),'no red dot');
      t.same(await a.eval("location.hash='#/profile/sign-in';await new Promise(r=>setTimeout(r,200));document.querySelector('[name=username]').value"),ME,'the name is not filled in');
      t.same(await signIn(a,ME,pass2),'');await noMore(a);await calm(a);
    });
    await t('changing the password keeps this computer in and signs out the other one',async()=>{
      await goTo(a,'#/profile/account');await a.click('[data-do=password]');await askOpen(a,'Change password');await fill(a,'#askForm',{password:word(),next:pass3});await a.click('#askYes');await a.until("/not your password/.test(document.querySelector('#askWrong').textContent)");
      await fill(a,'#askForm',{password:pass2,next:pass3});await yes(a);await a.click('[data-do=check]');await a.until("/up to date/.test(document.querySelector('#notice').textContent)");
      await goTo(b,'#/profile/account');await b.click('[data-do=check]');await b.until("/You were signed out/.test(document.querySelector('#view').textContent)");
    });
    await t('a new recovery code makes the old one useless',async()=>{
      await a.click('[data-do=code]');await askOpen(a,'New recovery code');await fill(a,'#askForm',{password:pass3});await a.click('#askYes');const next=await keepCode(a);await askGone(a);
      t.same((await recover(code,word())).ok,false,'the old one still works');code=next;
    });
    await t('playing on as a guest puts the account\'s unsent progress aside until it comes back',async()=>{
      await b.eval("localStorage.setItem('berbs.games.best.pig','31');1");await goTo(b,'#/profile');await b.click('[data-do=guest]');await yes(b);await b.until("/playing as a guest now/.test(document.querySelector('#notice').textContent)");
      t.same([await saved(b,HOME+'best.pig'),await saved(b,'sfwl.save.2')],['12',null],'the guest');t.same(await signIn(b,ME,pass3),'');await noMore(b);await calm(b);
      t.same([await saved(b,HOME+'best.pig'),stored(s,ME).saves.minis.items[HOME+'best.pig']],['31','31'],'the account');
    });
    await t('signing out the other devices leaves this one alone',async()=>{
      await goTo(b,'#/profile/account');await b.click('[data-do=others]');await b.until("/Every other device is signed out/.test(document.querySelector('#notice').textContent)");
      await a.eval("document.querySelector('[data-do=check]').click();1");await a.until("/You were signed out/.test(document.querySelector('#view').textContent)");
      await b.click('[data-do=check]');await b.until("/up to date/.test(document.querySelector('#notice').textContent)");
    });
    await t('"Download everything" makes a file that "Load a backup" can read',async()=>{
      await two.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:dir});await b.click('[data-do=download]');
      let f;for(let i=0;i<60&&!(f=fs.readdirSync(dir).find(f=>/^berbs-games-my-data-\d{4}-\d\d-\d\d\.json$/.test(f)));i++)await sleep(100);t.ok(f,'no file');await sleep(200);const file=path.join(dir,f),d=JSON.parse(fs.readFileSync(file,'utf8'));
      t.same([d.kind,d.player.username,d.saves.map(x=>x.slot).sort()],['account-data',ME,['launcher','minis','wheelie']]);t.ok(!/access|refresh|recovery|hash/i.test(Object.keys(d.player).join()),'it has secrets in it');
      const c=await two.open(base+'?load#/settings',[1366,768]);await c.until("!document.querySelector('#boot')");const {root}=await c.send('DOM.getDocument'),{nodeId}=await c.send('DOM.querySelector',{nodeId:root.nodeId,selector:'#backupFile'});await c.send('DOM.setFileInputFiles',{files:[file],nodeId});
      await askOpen(c,'Load this backup');t.ok(/SF Wheelie Life/.test(await text(c,'#askBody'))&&/goes to your account as well/.test(await text(c,'#askBody')));await c.close();
    });
    await t('feedback reaches the server, with the account and the version but nothing more',async()=>{
      await goTo(b,'#/about/feedback');await sleep(300);await b.shot('acc-feedback');await b.click('#msgGo');await b.until("!document.querySelector('#msgWrong').hidden");
      await b.click('.seg label:nth-child(2)');await b.click('#feedbackForm [name=message]');await b.send('Input.insertText',{text:'Please add a hat for the duck.\nA big one.'});await b.click('#msgGo');await b.until("/Thank you/.test(document.querySelector('#view').textContent)");
      const f=s.db.prepare('select * from feedback').all();t.same([f.length,f[0].kind,f[0].message,f[0].player],[1,'idea','Please add a hat for the duck.\nA big one.',me.id]);t.ok(/^(Chrome|Edge) \d+ on [\w ]+$/.test(f[0].browser),f[0].browser);
      // On another page before the answer comes: a note says how it went.
      for(const [box,say] of [['everyone',/message was sent/],['off',/message was not sent/]]){
        await goTo(b,'#/games');await goTo(b,'#/about/feedback');await b.click('#feedbackForm [name=message]');await b.send('Input.insertText',{text:'Sent on a slow connection.'});setSite(s,'feedback',box);const door=gate(s,x=>/"action":"feedback"/.test(x));await b.click('#msgGo');await door.here();await goTo(b,'#/games');door.open();
        await b.until('('+say+").test(document.querySelector('#notice:not([hidden])').textContent)");t.same(await b.eval('location.hash'),'#/games');
      }
      setSite(s,'feedback','everyone');t.same(s.count('feedback'),2);
    });
    await t('the account that runs the dashboard gets a way in, and cannot be deleted',async()=>{
      const admin=()=>b.eval("[!!document.querySelector('a[href=\"admin.html\"]'),!!document.querySelector('[data-do=delete]')]"),again=async()=>{await b.click('[data-do=check]');await b.until("!document.querySelector('[data-do=check]').disabled");await goTo(b,'#/profile');await goTo(b,'#/profile/account')};
      await goTo(b,'#/profile/account');t.same(await admin(),[false,true],'a normal player');
      s.db.prepare('insert into admins (player,pin_salt,pin_hash,pin_rounds,created_at,updated_at) values (?,?,?,?,?,?)').run(me.id,'0'.repeat(32),'0'.repeat(64),210000,new Date().toISOString(),new Date().toISOString());
      // The page does not know yet. Then the server says no.
      await b.click('[data-do=delete]');await askOpen(b,'Delete your account');await fill(b,'#askForm',{password:pass3});await b.click('#askYes');await b.until("/runs the dashboard/.test(document.querySelector('#askWrong').textContent)");await no(b);t.ok(stored(s,ME),'it is gone');
      await again();t.same(await admin(),[true,false],'the admin');s.db.exec('delete from admins');await again();t.same(await admin(),[false,true],'not the admin any more');
    });
    await t('deleting the account takes the right password, then everything is gone',async()=>{
      await goTo(b,'#/profile/account');await b.click('[data-do=delete]');await askOpen(b,'Delete your account');await sleep(250);await b.shot('acc-delete');await fill(b,'#askForm',{password:pass});await b.click('#askYes');await b.until("/not your password/.test(document.querySelector('#askWrong').textContent)");
      await fill(b,'#askForm',{password:pass3});await yes(b);await b.until("/account is deleted/.test(document.querySelector('#notice').textContent)");
      t.same(stored(s,ME),null);for(const x of ['saves','save_history','achievements'])t.same(s.db.prepare('select count(*) n from '+x+' where player=?').get(me.id).n,0,x);
      t.same([await played(b),await session(b)],[played(guest),null],'the guest');t.ok(/do not belong together/.test(await signIn(b,ME,pass3)),'still signs in');
    });
    await t('no errors, apart from the refusals the test asked for',async()=>{const ok=[/status of 40[03].*auth\/v1/,/status of 401.*berbs-api/,/ERR_(EMPTY_RESPONSE|CONNECTION_RESET).*berbs-api/];t.same([real(a,...ok),real(b,...ok)],[[],[]])});
  }finally{const bad=t.done();await Promise.all([one.close(),two.close(),w.close()]);await tidy(dir);process.exitCode=bad?1:0}
})();
