'use strict';
// The connection breaks at the worst moment: the server did what it was asked, but its answer never arrives.
// Chrome repeats a request by itself when a connection breaks, so losing one answer is something else than losing all.
const {launch,suite}=require('../driver.cjs'),server=require('../server.cjs');
const {world,visit,booted,all,played,goTo,fill,askOpen,yes,noMore,submit,keepCode,signIn,session,calm,real,js}=require('../cloud.cjs');
const {word,wheelie,Rules}=server;

(async()=>{
  const w=await world(),{s,base}=w,b=await launch(),t=suite('Accounts when an answer gets lost');
  const lose=(action,times)=>s.loseAnswer(x=>x.includes('"'+action+'"'),times),works=async(username,code)=>(await s.call('recover',{username,code,password:word()})).ok;
  try{
    const p=await visit(b,base);
    const settled=async()=>{await p.until("!!(JSON.parse(localStorage.getItem('berbs.account.session')||'null')||{}).refresh");await noMore(p)};
    const out=async()=>{await goTo(p,'#/profile/account');await p.click('[data-do=leave]');await p.until("!localStorage.getItem('berbs.account.session')&&location.hash==='#/profile'&&!!document.querySelector('#nameBox')")};
    await t('joining without any answer: the page says so, and the second try finds the account',async()=>{
      const pass=word();lose('signup');const said=await submit(p,'join',{username:'Lost_Letter',password:pass});t.ok(/not answering/.test(said),'said: '+said);t.same(s.count('players'),1,'it did not arrive');s.loseAnswer(null);
      t.same(await submit(p,'join',{username:'Lost_Letter',password:pass}),'');const code=await keepCode(p);await settled();await out();t.ok(await works('Lost_Letter',code),'its code does not work');
    });
    await t('one lost answer: the player notices nothing, and the recovery code works',async()=>{
      const pass=word();lose('signup',1);t.same(await submit(p,'join',{username:'Lost_Again',password:pass}),'');const code=await keepCode(p);await settled();await out();t.ok(await works('Lost_Again',code),'its code does not work');
    });
    await t('the same with a recovery code',async()=>{
      const me=await server.join(s,'Lost_Code'),pass=word();lose('recover',1);t.same(await submit(p,'recover',{username:'Lost_Code',code:me.code,password:pass}),'');const code=await keepCode(p);await settled();await out();
      t.ok(code!==me.code&&!await works('Lost_Code',me.code),'the old code still works');t.ok(await works('Lost_Code',code),'the new code does not work');
    });
    await t('the same with a new password',async()=>{
      const p1=word(),p2=word();await server.join(s,'Lost_Key',{password:p1});t.same(await signIn(p,'Lost_Key',p1),'');await noMore(p);await goTo(p,'#/profile/account');
      lose('account.password',1);await p.click('[data-do=password]');await askOpen(p,'Change password');await fill(p,'#askForm',{password:p1,next:p2});await yes(p);
      await p.click('[data-do=check]');await p.until("/up to date/.test(document.querySelector('#notice').textContent)");t.ok(!!(await s.signIn('Lost_Key',p2)).access_token,'the password did not change');await out();
    });
    await t('whoever tries to join with an account they have is simply signed in, a stranger is not',async()=>{
      const pass=word();await server.join(s,'Old_Friend',{password:pass});s.db.prepare("update players set created_at=? where username='Old_Friend'").run(new Date(Date.now()-864e5).toISOString());
      t.same(await submit(p,'join',{username:'Old_Friend',password:pass}),'');await settled();t.same((await session(p)).username,'Old_Friend');await out();
      t.ok(/already taken/.test(await submit(p,'join',{username:'Old_Friend',password:word()})),'a stranger got in');t.same(await session(p),null);
    });
    await t('the power goes out in the middle of signing in or out: the next visit finishes it',async()=>{
      const pass=word(),me=await server.join(s,'Cut_Off',{password:pass}),mine=wheelie({cash:4444,earned:3000,distance:900}),guest={...wheelie({cash:1800,earned:300,distance:400}),'berbs.games.best.pig':'12'};
      await me.call('saves.put',{slot:'wheelie',items:mine,base:0,build:'2026.01.01.1'});await me.call('saves.put',{slot:'minis',items:{'berbs.games.best.snake':'240'},base:0,build:'2026.01.01.1'});
      const put=async items=>{await p.go(base+'empty.html');await p.eval('localStorage.clear();for(const [k,v] of Object.entries('+js(items)+'))localStorage.setItem(k,v);1');await p.go(base+'#/profile');await booted(p)};
      await put(guest);t.same(await signIn(p,'Cut_Off',pass),'');await noMore(p);await calm(p);const full=await all(p),box=n=>JSON.parse(full['berbs.account.'+n]),games=o=>Object.fromEntries(Object.entries(o).filter(([k])=>Rules.slotOf(k)!==''));
      t.same(played(full),played({...mine,'berbs.games.best.snake':'240'}));
      // Signing in: the plan is written down, one value is in place, everything else is still the guest's.
      await put({...guest,'sfwl.save.2':mine['sfwl.save.2'],'berbs.account.guest':full['berbs.account.guest'],'berbs.account.swap':js({uid:me.id,items:games(full),slots:box('sync').slots,keep:{session:box('session'),me:box('me')},drop:[]})});
      await calm(p);const back=await all(p);t.same([played(back),back['berbs.account.swap'],JSON.parse(back['berbs.account.session']).uid,JSON.parse(back['berbs.account.guest']).items['berbs.games.best.pig']],[played(full),undefined,me.id,'12']);
      // Signing out: the guest's first value is back already, the rest is still the account's.
      await put({...full,'sfwl.save.2':guest['sfwl.save.2'],'berbs.account.swap':js({uid:'',items:guest,slots:{},keep:{},drop:['session','me','guest']})});
      const out=await all(p);t.same([played(out),Object.keys(out).filter(k=>/^berbs\.account\.(session|me|guest|sync|swap)$/.test(k)),await p.eval("document.querySelector('#who').textContent")],[played(guest),[],'Guest']);
    });
    await t('no errors, apart from the broken connections',async()=>{t.same(real(p,/status of 40[03].*auth\/v1/,/status of 401.*berbs-api/,/ERR_(EMPTY_RESPONSE|CONNECTION_RESET).*berbs-api/),[])});
  }finally{const bad=t.done();await Promise.all([b.close(),w.close()]);process.exitCode=bad?1:0}
})();
