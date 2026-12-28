'use strict';
// The dashboard closes when it should, keeps nothing in the browser, and copes with a server that is away.
const {launch,sleep,suite}=require('../driver.cjs'),{office,owner,page,wrong,title,onScreen,send,signIn,key,openDesk,tab,answer}=require('../admin.cjs');
const {word,digits,join,unlock}=require('../server.cjs'),{fill,text,note,soon,real,later,askOpen,askGone,js}=require('../cloud.cjs'),fs=require('node:fs');
const MIN=6e4;

(async()=>{
  const o=await office(),{s}=o,b=await launch(),t=suite('Locking the dashboard');
  try{
    const me=await owner(o),ago=ms=>new Date(s.now()-ms).toISOString(),openSessions=()=>s.db.prepare("select count(*) n from admin_sessions where ended_at is null and how<>'setup' and expires_at>? and last_seen_at>?").get(ago(0),ago(30*MIN)).n;
    const freshToken=async()=>{me.token=(await s.signIn(me.username,me.password)).access_token};   // these last an hour, and the clocks in here run ahead
    const reopen=async p=>{await onScreen(p,'Open the dashboard');await fill(p,'#door',{pin:me.pin});if(!await key(p,me.keyFile))throw Error('the key was refused');await send(p,'#door');await p.until("!!document.querySelector('.desk')")};
    const paper=p=>p.eval("['title','message'].map(n=>document.querySelector('#paper [name='+n+']').value)");
    const p=await page(b,o);await openDesk(p,me);

    await t('an open dashboard leaves nothing in the browser: no sign-in, no key, no PIN',async()=>{
      t.same(await p.eval("await (async()=>[Object.keys(localStorage),Object.keys(sessionStorage),document.cookie,(await indexedDB.databases()).length,(await caches.keys()).length,location.search+location.hash,history.state])()"),[[],[],'',0,0,'',null]);
    });
    await t('the button locks it here and on the server, and what it showed is gone from the page',async()=>{
      await me.boss('admin.news.save',{add:true,news:{id:'secret',type:'news',message:'A plan nobody knows yet',draft:true}});await tab(p,'log');await tab(p,'news');await p.click('#lockNow');await onScreen(p,'Open the dashboard');
      t.ok(/See you next time/.test(await text(p,'#view')));t.ok(!await p.eval("/A plan nobody knows/.test(document.body.innerHTML)||!!document.querySelector('.desk,#menu')"),'something is still there');await soon(()=>openSessions()===0,5000,'the server still has it open');
    });
    await t('a half-written announcement is still there after opening it again',async()=>{
      await reopen(p);t.same(await title(p),'Announcements');await fill(p,'#paper',{title:'Big news',message:'Not finished yet'});await p.click('#lockNow');await reopen(p);t.same(await paper(p),['Big news','Not finished yet']);
    });
    await t('half an hour without a click or a key locks it, but not while somebody is working in it',async()=>{
      // 20 minutes, a click, and 20 minutes more: 40 minutes in all. The click has told the server that somebody is there.
      for(let i=0;i<2;i++){s.skip(20*MIN);await later(p,20*MIN);t.same(await title(p),'Announcements','round '+i);const before=s.db.prepare('select max(last_seen_at) t from admin_sessions').get().t;await p.eval("document.querySelector('#menu a').id='old';1");await p.click('.desk-head h1');
        await p.until("!document.querySelector('#old')");t.ok(s.db.prepare('select max(last_seen_at) t from admin_sessions').get().t>before,'the server heard nothing')}
      s.skip(31*MIN);await later(p,31*MIN);await onScreen(p,'Open the dashboard');t.ok(/nothing happened for 30 minutes/.test(await text(p,'#view')));await reopen(p);t.same(await paper(p),['Big news','Not finished yet']);
    });
    await t('opening it takes a moment: the half hour from before does not lock it again',async()=>{
      await p.click('#lockNow');await onScreen(p,'Open the dashboard');s.skip(31*MIN);await later(p,31*MIN);await fill(p,'#door',{pin:me.pin});t.ok(await key(p,me.keyFile));
      let asked=0;s.slow(x=>/"action":"admin\.data"/.test(x)&&!!++asked,1500);await p.click('#door [type=submit]');await soon(()=>asked,40000,'it never asked for its data');await later(p,0);await p.until("!!document.querySelector('.desk')");s.slow(null);await later(p,0);t.same(await title(p),'Announcements');
    });
    await t('locked in the background while codes are on the screen: they are gone from the page at once',async()=>{
      await tab(p,'keys');await p.click('[data-key-do=codes]');await answer(p,'New recovery codes',{pin:me.pin});await askOpen(p,'Your recovery codes');const code=await text(p,'#codes code'),there=()=>p.eval('document.documentElement.outerHTML.includes('+js(code)+')');t.ok(await there());
      // Another tab in front. Chrome does not draw the one behind it any more.
      const front=await b.open(o.base+'empty.html');await sleep(300);s.skip(31*MIN);await later(p,31*MIN);t.same([await title(p),await there()],['Open the dashboard',false]);await front.close();await reopen(p);await tab(p,'news');
    });
    await t('after eight hours it wants the key again, however busy somebody is',async()=>{
      for(let i=0;i<20&&await p.eval("!!document.querySelector('.desk')");i++){s.skip(25*MIN);await later(p,25*MIN);if(await p.eval("!!document.querySelector('.desk')"))await p.click('.desk-head h1');await sleep(60)}
      await onScreen(p,'Open the dashboard');t.ok(/wants your key again|is locked/.test(await text(p,'#view')),await text(p,'#view'));await reopen(p);
    });
    await t('locked from another computer: the next click ends up at the door',async()=>{
      await freshToken();const r=await unlock(me,{pin:me.pin,key:me.key});t.ok(r.ok,r.message);t.ok((await me.call('admin.sessions.end',{admin:r.admin})).ok);await p.click('#paper [type=submit]');await onScreen(p,'Open the dashboard');t.ok(/is locked/.test(await text(p,'#view')));t.ok((await me.call('admin.lock',{admin:r.admin})).ok);await reopen(p);t.same(await paper(p),['Big news','Not finished yet']);
    });
    await t('closing the tab locks it on the server, and a new tab starts at the sign-in',async()=>{
      const q=await page(b,o);await openDesk(q,me);const before=openSessions();await q.close();await soon(()=>openSessions()===before-1,6000,'the server still has it open');
      await p.go(o.base+'admin.html?again');await onScreen(p,'Sign in');await soon(()=>openSessions()===0,6000,()=>openSessions()+' still open');
    });
    await t('a new password signs the dashboard out, and the next person does not see the old papers',async()=>{
      await openDesk(p,me);await tab(p,'news');await fill(p,'#paper',{title:'Mine',message:'Only for me'});await freshToken();const next=word(),r=await me.call('account.password',{password:me.password,next});t.ok(r.ok,r.message);me.password=next;
      await p.click('#paper [value=draft]');await onScreen(p,'Sign in');t.ok(/signed out/i.test(await text(p,'#view')));await openDesk(p,me);await tab(p,'news');t.same(await paper(p),['','']);
    });
    await t('the server is away: it says so, nothing is lost, and it goes on when the server is back',async()=>{
      await fill(p,'#paper',{title:'Later',message:'Goes out in a moment'});s.offline(true);await send(p,'#paper');t.ok(/server is not answering/.test(await wrong(p)));t.same(await paper(p),['Later','Goes out in a moment']);
      s.offline(false);await send(p,'#paper');await p.until("/Goes out in a moment/.test(document.querySelector('#newsLists').textContent)");t.same(s.db.prepare("select count(*) n from announcements where title='Later'").get().n,1);
    });
    await t('locked while an answer is still on its way: no error, nothing lost, nothing twice',async()=>{
      const many=()=>s.db.prepare("select count(*) n from announcements where title='On its way'").get().n;await fill(p,'#paper',{title:'On its way',message:'Locked right after saving'});
      s.slow(x=>/admin\.news\.save/.test(x),1200);await p.click('#paper [value=draft]');await soon(()=>many()===1,9000,'it was not saved');await p.click('#lockNow');await onScreen(p,'Open the dashboard');await sleep(1600);s.slow(null);
      t.same(await title(p),'Open the dashboard');t.ok(!/went wrong/.test(await note(p)),await note(p));await reopen(p);t.same(await paper(p),['On its way','Locked right after saving']);
      await p.click('#paper [value=draft]');await p.until("document.querySelector('#paper [name=title]').value===''");t.same(many(),1);
    });
    await t('no errors, apart from the refusals and the time the server was away',async()=>{t.same(real(p,/status of 40[013]/,/net::ERR/),[])});
    await t('a set-up whose answer gets lost on the way still ends well',async()=>{
      for(const times of [1,Infinity]){
        const who=await join(s,'Lost_Answer'+(times===1?1:2)),pin=digits(),q=await page(b,o);s.settings.ADMIN_SETUP_CODE=word()+word();t.same(await signIn(q,who.username,who.password),'');await onScreen(q,'Set up the dashboard');
        await q.eval("window.showSaveFilePicker=async()=>({createWritable:async()=>({write:async x=>{window.wrote=x},close:async()=>{}})});1");await q.click('#keyMake');await q.until("!document.querySelector('#keyBack').hidden");fs.writeFileSync(o.file('lost.json'),await q.eval('window.wrote'));t.ok(await key(q,o.file('lost.json')));
        s.loseAnswer(x=>/"action":"admin\.setup"/.test(x),times);await fill(q,'#door',{code:s.settings.ADMIN_SETUP_CODE,pin,again:pin});await send(q,'#door');await askOpen(q,'Your recovery codes',30000);s.loseAnswer(null);
        t.same([await q.eval("document.querySelectorAll('#codes code').length"),s.count('admins'),s.count('admin_codes')],[8,1,8]);await q.click('#askForm [name=kept]');await q.click('#askYes');await askGone(q);t.same(await title(q),'Hello, boss');await q.close();
      }
    });
  }finally{const bad=t.done();await b.close();await o.close();process.exitCode=bad?1:0}
})();
