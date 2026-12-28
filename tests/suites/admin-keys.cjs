'use strict';
// Feedback, keys, codes, the PIN, helping a player, the log, and the whole dashboard on a phone.
const fs=require('node:fs');
const {launch,sleep,suite}=require('../driver.cjs'),{office,owner,page,wrong,title,onScreen,send,signIn,key,openDesk,tab,row,answer,saysNo}=require('../admin.cjs');
const {word,digits,join,unlock}=require('../server.cjs'),{visit,fill,text,submit,keepCode,yes,no,askOpen,askGone,real,js}=require('../cloud.cjs');

(async()=>{
  const o=await office(),{s,base}=o,b=await launch(),t=suite('Feedback, keys and the log');
  try{
    const me=await owner(o),kid=await join(s,'Test_Kid'),mail=(ticket,more)=>kid.call('feedback',{ticket:ticket.repeat(20),kind:'bug',game:'drift',message:'It broke.',build:'2026.12.27.1',browser:'Chrome 143 on Chrome OS',...more});
    const nasty='<img src=x onerror="window.bad=1"><script>window.bad=2<\/script> **Hi**\nsecond line';for(const r of [await mail('a',{message:nasty}),await mail('b',{kind:'idea',game:''}),await s.call('feedback',{ticket:'c'.repeat(20),kind:'other',game:'',message:'From a guest',build:'',browser:''})])if(!r.ok)throw Error(r.message);
    const p=await page(b,o);await openDesk(p,me);
    const said=x=>p.until("!document.querySelector('#notice').hidden&&document.querySelector('#notice').textContent.includes("+js(x)+")"),bubble=()=>p.eval("((document.querySelector('#menu .unread')||{textContent:''}).textContent.match(/\\d+/)||['0'])[0]"),bubbleIs=async n=>{for(let i=0;i<150&&await bubble()!==n;i++)await sleep(100);t.same(await bubble(),n)};
    const rows=()=>p.eval("[...document.querySelectorAll('.letter-row')].map(x=>x.dataset.row)"),mailIs=async(which,n)=>{await p.click('[data-box="'+which+'"]');await p.until("!/One moment/.test(document.querySelector('#mail').textContent)&&document.querySelectorAll('.letter-row').length==="+n)};

    await t('the overview counts, and its hints lead to the right place',async()=>{
      t.same(await p.eval("[...document.querySelectorAll('.tiles.four div')].map(x=>[x.querySelector('span').textContent,x.querySelector('b').textContent].join(' '))").then(x=>x.slice(0,3)),['players 2','new this week 2','new messages 3']);t.same(await bubble(),'3');t.ok(/Make a spare key/.test(await text(p,'.todos')));await p.click('.todo[href="#/feedback"]');await p.until("document.querySelectorAll('.letter-row').length===3");
    });
    await t('messages from players are shown as plain text, whatever is in them',async()=>{
      const first=(await rows()).pop();t.same(await text(p,row(first)+' .said'),nasty);t.ok(/from Test_Kid/.test(await text(p,row(first)))&&/Bug: Drift RNG!/.test(await text(p,row(first))));t.ok(!await p.eval("window.bad||!!document.querySelector('#mail img,#mail script')"));t.ok(/from a guest/.test(await text(p,'#mail')));
    });
    await t('seen, done, deleted: each one lands in its own list, and the number in the menu follows',async()=>{
      const [guest,idea,bug]=await rows();await p.click(row(guest)+' [data-mail=seen]');await p.until("document.querySelectorAll('.letter-row').length===2");await p.click(row(idea)+' [data-mail=done]');await p.until("document.querySelectorAll('.letter-row').length===1");t.same(await bubble(),'1');
      await mailIs('seen',1);t.same(await rows(),[guest]);await mailIs('done',1);t.same(await rows(),[idea]);await mailIs('',3);await p.click(row(bug)+' [data-mail=delete]');await askOpen(p,'Delete this message');await no(p);t.same(s.count('feedback'),3);await p.click(row(bug)+' [data-mail=delete]');await askOpen(p,'Delete this message');await yes(p);await p.until("document.querySelectorAll('.letter-row').length===2");t.same(s.count('feedback'),2);await bubbleIs('0');
      await p.click(row(idea)+' [data-mail=new]');await p.until("/1/.test((document.querySelector('#menu .unread')||{textContent:''}).textContent)");await mailIs('new',1);
    });
    await t('two clicks at once go one after the other, and when the connection breaks the list says so',async()=>{
      await mailIs('',2);const log=[];s.slow(x=>{const m=/"action":"(admin\.feedback[.\w]*)"/.exec(x);if(m)log.push([m[1],Date.now()]);return !!m},400);
      await p.eval("document.querySelectorAll('[data-mail=done]').forEach(x=>x.click());1");await p.until("document.querySelectorAll('.letter-row').length===2&&!document.querySelector('[data-mail=done]')");s.slow(null);
      const gaps=log.slice(1).map((x,i)=>x[1]-log[i][1]);t.same(log.slice(0,2).map(x=>x[0]),['admin.feedback.set','admin.feedback.set']);t.ok(gaps.every(ms=>ms>=390),'two at the same time, '+gaps+' ms apart');
      s.loseAnswer(x=>/"action":"admin\.feedback"/.test(x));await p.click('[data-mail=seen]');await p.until("/not answering/.test(document.querySelector('#mail').textContent)");s.loseAnswer(null);await mailIs('',2);await bubbleIs('0');
    });

    let spare='';
    await t('a second key: made here, checked, and switched on with the PIN',async()=>{
      await tab(p,'keys');await p.eval("window.showSaveFilePicker=async()=>({createWritable:async()=>({write:async x=>{window.wrote=x},close:async()=>{}})});1");await p.click('[data-key-do=add]');await askOpen(p,'Another key');await p.click('#askYes');t.ok(/Make the key file/.test(await saysNo(p)));
      await p.click('#keyMake');await p.until("!document.querySelector('#keyBack').hidden");spare=o.file('spare.json');fs.writeFileSync(spare,await p.eval('window.wrote'));t.ok(await key(p,spare));await p.shot('admin-key-box');await fill(p,'#askForm',{pin:digits()});await p.click('#askYes');t.same(await saysNo(p),'That is not your PIN.');
      await fill(p,'#askForm',{pin:me.pin});await p.click('#askYes');await askGone(p,15000);await said('new key works');t.same(await p.eval("document.querySelectorAll('#keyRows li').length"),2);
    });
    await t('switching off the key that is in use locks the dashboard; the other one opens it, the old one never again',async()=>{
      const id=await p.eval("[...document.querySelectorAll('#keyRows li')].find(x=>/using it right now/.test(x.textContent)).querySelector('button').dataset.id");await p.click('[data-key-do=off][data-id="'+id+'"]');await askOpen(p,'Switch off this key');t.ok(/locks right away/.test(await text(p,'#askBody')));await yes(p);await onScreen(p,'Open the dashboard');t.ok(/switched off/.test(await text(p,'#view')));
      await fill(p,'#door',{pin:me.pin});t.ok(await key(p,me.keyFile));await send(p,'#door');t.ok(/did not work/.test(await wrong(p)));await fill(p,'#door',{pin:me.pin});t.ok(await key(p,spare));await send(p,'#door');await onScreen(p,'Keys and security');
      t.same([await p.eval("document.querySelectorAll('#keyRows li').length"),await p.eval("document.querySelectorAll('.fold li').length")],[1,1]);await p.click('#keyRows [data-key-do=off]');await askOpen(p,'Switch off this key');t.ok(/your only key/.test(await text(p,'#askBody')));await no(p);
    });
    await t('new recovery codes need the PIN, and the old ones stop working',async()=>{
      await p.click('[data-key-do=codes]');await answer(p,'New recovery codes',{pin:digits()});t.same(await saysNo(p),'That is not your PIN.');await answer(p,'New recovery codes',{pin:me.pin});await askOpen(p,'Your recovery codes');const codes=await p.eval("[...document.querySelectorAll('#codes code')].map(x=>x.textContent)");await p.click('#askForm [name=kept]');await yes(p);
      t.same((await unlock(me,{pin:me.pin,recovery:me.codes[0]})).code,'unlock');t.same((await unlock(me,{pin:me.pin,recovery:codes[0]})).ok,true);await tab(p,'start');await tab(p,'keys');t.same(codes.length,8);
    });
    await t('a new PIN: the old one is over, and every other dashboard is locked',async()=>{
      const next=digits();await p.click('[data-key-do=pin]');await answer(p,'Change your PIN',{pin:me.pin,next,again:digits()});t.same(await saysNo(p),'The two PINs are not the same.');await answer(p,'Change your PIN',{again:next});await askGone(p,15000);await said('PIN is changed');
      t.same(s.db.prepare('select count(*) n from admin_sessions where ended_at is null').get().n,1);t.same((await unlock(me,{pin:me.pin,recovery:'AAAA-AAAA-AAAA-AAAA'})).code,'unlock');me.pin=next;
    });
    await t('a player who lost everything gets a new code and is back in, with a new password',async()=>{
      await p.click('[data-key-do=player]');await answer(p,'New code for a player',{username:'Nobody_Here',pin:me.pin});t.ok(/no player/.test(await saysNo(p)));await answer(p,'New code for a player',{username:'test_kid'});await askOpen(p,'Code for Test_Kid');const code=await text(p,'#codes code'),pass=word();await p.shot('admin-player-code');await p.click('#askForm [name=kept]');await yes(p);
      const q=await visit(b,base);t.same(await submit(q,'recover',{username:'Test_Kid',code,password:pass}),'');await keepCode(q);await q.until("!!JSON.parse(localStorage.getItem('berbs.account.session')||'{}').refresh",15000);t.ok((await s.signIn('Test_Kid',pass)).access_token);t.ok(!(await s.signIn('Test_Kid',kid.password)).access_token);await q.eval('localStorage.clear();1');await q.close();
    });
    await t('the log has all of it, with refused openings in red, and no secrets',async()=>{
      await tab(p,'log');await p.until("document.querySelectorAll('.log-table tbody tr').length>5");const log=await text(p,'#log');for(const x of ['set up','unlocked','unlock refused','key added','key switched off','new recovery codes','PIN changed','new recovery code for a player','feedback deleted'])t.ok(log.includes(x),x+' is missing');t.ok(await p.eval("document.querySelectorAll('.log-table .odd').length>=2"));t.ok(!log.includes(me.pin));await p.shot('admin-log');
    });
    await t('on a phone every tab fits and can be reached',async()=>{
      await p.size(390,844,true,2);const wide=[];for(const id of ['start','news','games','changelog','feedback','website','keys','log']){await tab(p,id);await sleep(150);const w=await p.eval("[document.documentElement.scrollWidth,[...document.querySelectorAll('#page *')].filter(e=>e.offsetParent&&!e.closest('.pills,svg,.sr')&&e.getBoundingClientRect().right>391).length]");if(w[0]>390||w[1])wide.push(id+' '+w)}t.same(wide,[]);
      const seen=await p.eval("(()=>{const a=document.querySelector('#menu [aria-current=page]').getBoundingClientRect();return a.left>=0&&a.right<=391})()");t.ok(seen,'the open tab is not on the screen');await p.click('#lockNow');await onScreen(p,'Open the dashboard');
    });
    await t('no errors, apart from the refusals',async()=>{t.same(real(p,/status of 40[013]/,/net::ERR.*berbs-api/),[])});
  }finally{const bad=t.done();await b.close();await o.close();process.exitCode=bad?1:0}
})();
