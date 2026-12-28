'use strict';
// Two computers, one player: joining, the player card, signing in somewhere else and signing out again.
const {launch,sleep,suite}=require('../driver.cjs'),{wheelie,word,join}=require('../server.cjs');
const {world,visit,saved,all,text,note,goTo,fill,askOpen,yes,no,noMore,submit,keepCode,signIn,session,gate,soon,calm,stored,real,played}=require('../cloud.cjs');
const HOME='berbs.games.',ME='Test_Rider7',pass=word();
const first={...wheelie({cash:9100,earned:7700,distance:940,best:12,owned:[0,3]}),[HOME+'best.snake']:'240',[HOME+'best.pig']:'9',[HOME+'favorites']:'["drift","snake"]',[HOME+'nameCollection']:'[{"name":"Zed_9","tier":3}]',
  [HOME+'profile']:'{"name":"Captain","avatar":"pig","card":"grape"}',[HOME+'setting.theme']:'"light"',[HOME+'recent']:'[{"id":"snake","at":1767000000000,"n":4}]'};
const second={...wheelie({cash:1600,earned:100,distance:300,best:2}),[HOME+'best.pig']:'12',[HOME+'favorites']:'["chess"]',[HOME+'setting.theme']:'"classic"'};

(async()=>{
  const w=await world(),{s,base}=w,[one,two]=await Promise.all([launch(),launch()]),t=suite('Accounts');
  try{
    const a=await visit(one,base,first,'#/profile');let b,code='';
    await t('a guest sees what an account is good for, and that this is a test server',async()=>{
      const page=await text(a,'#view');t.ok(/playing as a guest/.test(page),'no guest text');t.ok(/test server/.test(page),'no test note');t.ok(/test server/.test(await text(a,'#buildTag')));
      t.ok(await a.eval("!!document.querySelector('#view a[href=\"#/profile/join\"]')"),'no way to join');await a.shot('acc-guest');
      t.same(await a.eval("document.querySelectorAll('.card-picks label.shut').length"),2,'locked card themes');
    });
    await t('the form says what is wrong before anything is sent',async()=>{
      const asked=s.seen.length;
      for(const [username,password,say] of [['ab',pass,/at least 3/],['no spaces',pass,/letters, numbers/],['Admin',pass,/reserved/],['12345',pass,/one letter/],[ME,'short',/at least 8/],[ME,'password123',/Too many people/],[ME,'test_rider7',/can't be your username/]]){
        const said=await submit(a,'join',{username,password});t.ok(say.test(said),username+' said: '+said);
      }
      t.same([s.count('players'),s.seen.length],[0,asked],'something was sent');await a.shot('acc-join');
    });
    await t('joining shows the recovery code once, and there is no way around saving it',async()=>{
      await submit(a,'join',{username:ME,password:pass});await askOpen(a,'Save your recovery code');await sleep(250);await a.shot('acc-code');
      await a.key('Escape');await a.key('Escape');await sleep(150);t.ok(await a.eval("document.querySelector('#ask').open"),'Escape closed it');
      await a.click('#askYes');await sleep(80);t.ok(/tick the box/.test(await text(a,'#askWrong')),'said: '+await text(a,'#askWrong'));
      code=await keepCode(a);t.ok(/^[A-Z0-9]{4}(-[A-Z0-9]{4}){3}$/.test(code),'looks wrong');
    });
    await t('the player decides what the account gets, and it arrives byte for byte',async()=>{
      await askOpen(a,'Bring your progress along');await a.shot('acc-offer');
      t.same(await a.eval("[...document.querySelectorAll('#askForm input[type=checkbox]')].map(i=>[i.name,i.checked])"),['wheelie','username','minis','launcher'].map(x=>['bring-'+x,true]));
      await yes(a);await calm(a);const me=stored(s,ME);
      for(const [slot,keys] of Object.entries({wheelie:['sfwl.save.2','sfwl.ranks'],minis:[HOME+'best.snake',HOME+'best.pig'],username:[HOME+'nameCollection'],launcher:[HOME+'favorites',HOME+'setting.theme']}))for(const k of keys)t.same(me.saves[slot].items[k],first[k],k);
      t.same([me.name,me.avatar,me.card],['Captain','pig','grape'],'card');t.same(await a.eval("document.documentElement.dataset.theme"),'light','theme after joining');
      t.same(await text(a,'#who'),'Captain');await a.shot('acc-in');return me.won.length+' achievements';
    });
    await t('the password and the recovery code are kept nowhere in the browser or in the address',async()=>{
      const box=JSON.stringify(await all(a))+await a.eval("JSON.stringify(sessionStorage)+location.href+document.cookie");
      t.ok(!box.includes(pass),'the password is in there');t.ok(!box.includes(code)&&!box.includes(code.replace(/-/g,'')),'the code is in there');
      t.ok(!JSON.stringify(s.db.prepare('select * from players').all()).includes(code.replace(/-/g,'')),'the server keeps the code readable');
      t.ok(one.asked.size>0&&[...one.asked].every(u=>!u.includes(pass)),'the password was in an address');
    });
    await t('name, picture and card theme are checked and saved by the server',async()=>{
      await goTo(a,'#/profile');await a.click('#nameBox');await a.eval("document.querySelector('#nameBox').select();1");await a.send('Input.insertText',{text:'Berb'});await sleep(80);
      t.ok(/reserved/.test(await text(a,'#nameNote')),'said: '+await text(a,'#nameNote'));t.same(stored(s,ME).name,'Captain');
      await a.eval("document.querySelector('#nameBox').select();1");await a.send('Input.insertText',{text:'Speedy  Duck'});await a.until("/Saved in your account/.test(document.querySelector('#nameNote').textContent)");
      t.same([stored(s,ME).name,await text(a,'#who')],['Speedy Duck','Speedy Duck']);
      await a.click('.faces label:nth-child(5) .face');await a.click('.card-picks label:nth-child(3) input');for(let i=0;i<40&&stored(s,ME).card!=='sunset';i++)await sleep(50);
      t.same([stored(s,ME).avatar,stored(s,ME).card,await a.eval("document.querySelector('#idCard').dataset.card")],['star','sunset','sunset']);
      const no=await a.eval("await (async()=>{const s=JSON.parse(localStorage.getItem('berbs.account.session'));const r=await fetch('"+s.url+s.FUNCTION+"',{method:'POST',body:JSON.stringify({action:'profile.set',token:s.access,card:'gold'})});return (await r.json()).code})()");
      t.same([no,stored(s,ME).card],['card','sunset'],'the server gives a locked theme to whoever asks for it');
    });
    await t('quick picks on the player card: a late answer never puts the old one back',async()=>{
      const kept=(p,avatar,card)=>p.until("(()=>{const x=JSON.parse(localStorage.getItem('berbs.account.me')).player;return x.avatar==='"+avatar+"'&&x.card==='"+card+"'})()");
      const quick=async(p,face,avatar,pick,card)=>{
        await p.eval("window.cards=[];new MutationObserver(()=>cards.push(document.querySelector('#idCard').dataset.card)).observe(document.querySelector('#idCard'),{attributes:true,attributeFilter:['data-card']});1");
        s.slow(x=>/"avatar":/.test(x),900);await p.click('.faces label:nth-child('+face+') .face');await p.click('.card-picks label:nth-child('+pick+') input');
        await kept(p,avatar,card);await sleep(1200);s.slow(null);await kept(p,avatar,card);t.same([...new Set(await p.eval('cards'))],[card],'the card went back and forth');t.same([stored(s,ME).avatar,stored(s,ME).card],[avatar,card]);
      };
      await quick(a,2,'love',4,'mint');
      // The same in a browser that has no locks.
      one.early="Object.defineProperty(Navigator.prototype,'locks',{value:undefined})";const c=await one.open(base+'?nolocks#/profile',[1366,768]);one.early='';await c.until("!document.querySelector('#boot')&&!!document.querySelector('#idCard')");await calm(c);
      t.same(await c.eval('typeof navigator.locks'),'undefined');await quick(c,1,'duck',2,'grape');
      // The page is just asking how the account is doing when the card changes. By the time that answer comes, it is old.
      let asked=0;const ask=async p=>{asked=0;s.slow(x=>/"action":"me"/.test(x)&&++asked>0,900);await p.eval("dispatchEvent(new Event('online'));1");await soon(()=>asked>0,9000,'it did not ask')};
      await ask(a);await a.click('.card-picks label:nth-child(3) input');await kept(a,'duck','sunset');await calm(a);t.same([JSON.parse(await saved(a,'berbs.account.me')).player.card,await a.eval("document.querySelector('#idCard').dataset.card")],['sunset','sunset'],'the old answer won');
      // Picked, and closed in the same moment.
      await ask(c);await c.click('.faces label:nth-child(5) .face');await c.close();s.slow(null);await soon(()=>stored(s,ME).avatar==='star',9000,'the last pick got lost');
    });
    await t('a reload and a second tab stay signed in',async()=>{
      await a.go(base+'?again#/profile/account');await calm(a);t.ok(/Signed in as Test_Rider7/.test(await text(a,'#view')));await a.shot('acc-account');
      const c=await one.open(base+'?tab#/profile',[1366,768]);await c.until("!document.querySelector('#boot')");t.same(await text(c,'#who'),'Speedy Duck');await c.close();
    });
    // ---- the second computer, with a guest of its own
    await t('a wrong password and an unknown name get the same answer',async()=>{
      b=await visit(two,base,second,'#/home');const x=await submit(b,'sign-in',{username:ME,password:word()}),y=await submit(b,'sign-in',{username:'Nobody_here',password:pass});
      t.ok(/do not belong together/.test(x),'said: '+x);t.same(x,y);t.same(await session(b),null);t.same(await played(b),played(second),'saves were touched');
    });
    await t('signing in on another computer brings the saves, the theme and the news',async()=>{
      t.same(await signIn(b,ME.toUpperCase(),pass),'');await askOpen(b,'Bring your progress along');await sleep(250);await b.shot('acc-offer-both');
      t.same(await b.eval("document.documentElement.dataset.theme"),'light');for(const k of ['sfwl.save.2',HOME+'nameCollection',HOME+'best.snake'])t.same(await saved(b,k),first[k],k);
      t.ok(await b.eval("document.querySelector('[name=bring-wheelie][value=account]').checked"),'the account save is not the default');
      await b.click('#askYes');await askOpen(b,'Welcome back, Speedy Duck');await sleep(250);await b.shot('acc-welcome');await no(b);await calm(b);
    });
    await t('small things were put together, the big save stayed the account\'s',async()=>{
      t.same([await saved(b,HOME+'best.pig'),await saved(b,HOME+'best.snake'),await saved(b,'sfwl.save.2')],['12','240',first['sfwl.save.2']]);
      t.same(JSON.parse(await saved(b,HOME+'favorites')).sort(),['chess','drift','snake']);t.same(stored(s,ME).saves.minis.items[HOME+'best.pig'],'12');
      await goTo(a,'#/profile/account');await a.click('[data-do=check]');await a.until("/up to date/.test(document.querySelector('#notice').textContent)");t.same(await saved(a,HOME+'best.pig'),'12','the first computer');
    });
    await t('signing out gives the guest everything back and leaves nothing of the account',async()=>{
      await goTo(b,'#/profile/account');await b.click('[data-do=leave]');await b.until("/Signed out/.test(document.querySelector('#notice').textContent)");
      t.same(await played(b),played(second));t.same(await b.eval("document.documentElement.dataset.theme"),'classic');t.same(await session(b),null);
      const left=JSON.stringify(await all(b));t.ok(!/access-|Speedy|Zed_9/.test(left),'something is left: '+left.slice(0,200));t.same(await text(b,'#who'),'Guest');
    });
    await t('a slow connection: whoever goes to another page while signing in stays there and hears how it went',async()=>{
      const send=async(p,username,password)=>{await goTo(p,'#/profile/sign-in');await fill(p,'#signForm',{username,password});await p.click('#signGo')},away=async say=>{await goTo(b,'#/games');await b.until('('+say+").test(document.querySelector('#notice:not([hidden])').textContent)");t.same([await b.eval('location.hash'),await b.eval("document.querySelector('#ask').open")],['#/games',false])};
      let door=gate(s,x=>/grant_type=password/.test(x));await send(b,ME,word());await door.here();await goTo(b,'#/games');door.open();await away(/do not belong together/);t.same(await session(b),null);
      // Two tabs, two players, the same moment. The slower one is told, and nothing gets mixed up.
      const other=await join(s,'Test_Other'),c=await two.open(base+'?other#/profile',[1366,768]);await c.until("!document.querySelector('#boot')");door=gate(s,x=>/"action":"saves\.get"/.test(x)&&!x.includes('"slot"'));
      await send(c,other.username,other.password);await door.here();s.slow(null);t.same(await signIn(b,ME,pass),'');door.open();await c.until("/signed in here already/.test(document.querySelector('#signWrong')?.textContent||document.querySelector('#notice').textContent)");t.same([(await session(b)).username,await played(b)],[ME,await played(a)]);await c.close();
      await noMore(b);await goTo(b,'#/profile/account');await b.click('[data-do=leave]');await b.until("/Signed out/.test(document.querySelector('#notice').textContent)");
      door=gate(s,x=>/"action":"saves\.get"/.test(x));await send(b,ME,pass);await door.here();await goTo(b,'#/games');door.open();await away(/You are signed in, Speedy Duck/);await calm(b);
    });
    await t('the page talks to the website and the account server, and to nobody else',async()=>{
      const asked=[...one.asked,...two.asked].filter(u=>!/^(data|blob|about|chrome|devtools)/.test(u));t.ok(asked.some(u=>u.startsWith(s.url+'/functions/v1/berbs-api'))&&asked.some(u=>u.startsWith(s.url+'/auth/v1/')),'nothing was recorded');
      t.same(asked.filter(u=>!u.startsWith(base)&&!u.startsWith(s.url+'/')),[]);t.same(asked.filter(u=>/password|token=|Speedy|Zed_9/.test(u.replace('grant_type=password','').replace('grant_type=refresh_token',''))),[],'something private is in an address');
    });
    await t('no errors, apart from the refusals the test asked for',async()=>{t.same([real(a),real(b,/status of 400.*auth\/v1/)],[[],[]])});
  }finally{const bad=t.done();await Promise.all([one.close(),two.close(),w.close()]);process.exitCode=bad?1:0}
})();
