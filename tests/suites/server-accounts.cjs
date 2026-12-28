'use strict';
// Accounts on the server: who gets in, who does not, and what nobody may ever see.
const {suite}=require('../driver.cjs'),{standin,Rules,join,enter,word,wheelie}=require('../server.cjs');
(async()=>{const s=standin({setupCode:word()+word()}),t=suite('Server: accounts');
  const fan=await join(s,'BerbFan'),other=await join(s,'Duck_Fan2');

  await t('signing up, signing in and asking who I am',async()=>{
    const me=await fan.call('me');t.same([me.status,me.player.username,me.player.name,me.player.avatar,me.admin,me.saves,me.won],[200,'BerbFan','','duck',false,[],[]]);
    t.ok(/^[A-Z2-9]{4}(-[A-Z2-9]{4}){3}$/.test(fan.code),'recovery code looks wrong');
    t.ok((await enter(s,'berbFAN',fan.password)).token,'upper and lower case must not matter when signing in');
  });
  await t('names: only allowed ones, and each one only once',async()=>{
    for(const n of ['ab','a b c','x'.repeat(21),'12345','Admin','b_e_r_b','_STAFF_','söme','<b>hi</b>','',null,5,['abc'],{}]){const r=await s.call('signup',{username:n,password:word()});t.ok(!r.ok&&r.code==='username',JSON.stringify(n)+' was accepted: '+JSON.stringify(r))}
    for(const n of ['BerbFan','berbfan','BERBFAN'])t.same((await s.call('signup',{username:n,password:word()})).code,'taken');
  });
  await t('ten people take the same name at the same moment: exactly one gets it',async()=>{
    const all=await Promise.all(Array.from({length:10},(_,i)=>s.call('signup',{username:i%2?'RaceName':'racename',password:word()},{'cf-connecting-ip':'203.0.113.'+i})));
    t.same(all.filter(r=>r.ok).length,1);t.same(all.filter(r=>r.code==='taken').length,9);
    t.same(s.db.prepare("select count(*) n from auth_users where email like 'racename@%'").get().n,1);
  });
  await t('passwords: weak ones are refused',async()=>{
    for(const p of ['short1','password','12345678','aaaaaaaaaaa','WheelieKing','wheelieking99','x'.repeat(73),'ü'.repeat(40),'',null,12345678])t.same((await s.call('signup',{username:'WheelieKing',password:p})).code,'password',String(p));
  });
  await t('the database never holds a password, a recovery code or a session in plain text',async()=>{
    const dump=JSON.stringify([...s.schema.order,'auth_users'].map(n=>s.db.prepare('select * from '+n).all()));
    for(const secret of [fan.password,fan.code,fan.code.replace(/-/g,''),fan.token,other.password,s.SECRET])t.ok(!dump.includes(secret),'found a secret in the database');
  });
  await t('no answer ever contains the server key, a password or a scrambled code',async()=>{
    const all=JSON.stringify([await fan.call('me'),await fan.call('account.export'),await fan.call('profile.set',{name:'Fan'}),await s.call('content'),await s.call('signup',{username:'BerbFan',password:fan.password})]);
    for(const secret of [s.SECRET,fan.password,'recovery_hash','username_key','pin_'])t.ok(!all.includes(secret),'an answer contains '+(secret===s.SECRET?'the server key':secret));
  });

  // ---- getting in without permission
  await t('without a valid session nothing personal works',async()=>{
    for(const a of ['me','profile.set','saves.list','saves.get','saves.put','saves.history','saves.keep','saves.restore','account.password','account.code','account.export','account.delete'])
      for(const token of [undefined,'','x','access-'+'0'.repeat(48),s.PUBLIC,null,{},fan.id]){const r=await s.call(a,{token,slot:'minis'});t.ok(r.status===401&&r.code==='signed-out'&&!r.ok,a+' answered '+JSON.stringify(r))}
  });
  await t('the tables cannot be reached with the public key, signed in or not',async()=>{
    t.same(s.schema.order.filter(n=>!s.schema.locked.has(n)||!s.schema.closed.has(n)||!s.schema.opened.has(n)),[],'tables without a lock in schema.sql');
    t.same(s.schema.order.length,17);
    for(const n of s.schema.order)for(const who of [{},{authorization:'Bearer '+fan.token}])for(const method of ['GET','POST','PATCH','DELETE']){
      const r=await s.answer(new Request('http://x/rest/v1/'+n+(method==='GET'||method==='POST'?'':'?id=eq.1'),{method,headers:{apikey:s.PUBLIC,...who},body:method==='GET'?undefined:'{}'}));
      t.ok(r.status===401||r.status===403,method+' '+n+' answered '+r.status);
    }
  });
  await t('an account made behind the website’s back is worth nothing',async()=>{
    const sneaky=await s.auth('signup',{email:'sneaky@example.com',password:word()});t.ok(sneaky.access_token);
    const r=await s.call('me',{token:sneaky.access_token});t.same([r.status,r.code],[401,'signed-out']);
    const fake=await s.auth('signup',{email:s.mail('Impostor'),password:word()}),q=await s.call('me',{token:fake.access_token});t.same(q.status,401,'an address that looks like ours must not be enough');
    t.same(s.db.prepare("select count(*) n from players where username_key in ('impostor','sneaky')").get().n,0);
  });
  await t('one player cannot read or change another one',async()=>{
    const put=await other.call('saves.put',{slot:'wheelie',items:wheelie({cash:777}),base:0,build:'2026.12.22'});t.ok(put.ok);
    s.skip(11*6e4);const again=await other.call('saves.put',{slot:'wheelie',items:wheelie({cash:778}),base:1,build:'2026.12.22'});t.ok(again.ok);
    const [copy]=(await other.call('saves.history',{slot:'wheelie'})).copies;t.ok(copy&&copy.id);
    const tries=await Promise.all([fan.call('saves.get',{slot:'wheelie',player:other.id,id:other.id}),fan.call('saves.history',{slot:'wheelie',player:other.id}),fan.call('saves.restore',{slot:'wheelie',id:copy.id,base:2}),fan.call('saves.list',{player:other.id}),fan.call('account.export',{player:other.id,id:other.id})]);
    t.same([tries[0].saves,tries[1].copies,tries[2].code,tries[3].saves,tries[4].data.saves],[[],[],'gone',[],[]]);
    await fan.call('profile.set',{id:other.id,player:other.id,name:'Changed'});t.same((await other.call('me')).player.name,'');t.same((await fan.call('me')).player.name,'Changed');
    t.ok(!JSON.stringify(tries).includes('777'),'something of the other player came through');
  });
  await t('sessions end: after an hour, after signing out, and a refresh token works once',async()=>{
    const p=await join(s,'ShortLife');s.skip(61*6e4);t.same((await p.call('me')).status,401);
    const next=await s.auth('token?grant_type=refresh_token',{refresh_token:p.refresh});t.ok(next.access_token);t.ok((await s.call('me',{token:next.access_token})).ok);
    s.skip(2e4);const reused=await s.auth('token?grant_type=refresh_token',{refresh_token:p.refresh});t.same(reused.error_code,'refresh_token_already_used');
    t.same((await s.call('me',{token:next.access_token})).status,401,'a stolen refresh token has to end the session');
    const q=await enter(s,'ShortLife',p.password);await s.auth('logout?scope=local',{},{authorization:'Bearer '+q.token});t.same((await q.call('me')).status,401);
  });

  // ---- profile
  await t('profile: only allowed names, pictures and earned card themes',async()=>{
    const p=await join(s,'Dresser'),set=x=>p.call('profile.set',x);
    t.same((await set({name:'  Zoë   the Duck! ',avatar:'pig',card:'grape'})).player,{...(await p.call('me')).player,name:'Zoë the Duck!',avatar:'pig',card:'grape'});
    for(const name of ['<script>','x'.repeat(21),'a\u202eb','Berb','ADMIN','o f f i c i a l','😈'])t.same((await set({name})).code,'name',name);
    for(const avatar of ['nope','__proto__','../x',null,5])t.same((await set({avatar})).code,'avatar');
    for(const card of ['gold','checker','nope',null])t.same((await set({card})).code,'card');
    t.same((await set({name:''})).player.name,'');t.same((await set({})).player.card,'grape');
    t.same(Rules.CARDS.filter(c=>c.needs).map(c=>c.id),['checker','gold']);
  });

  // ---- passwords and codes
  await t('changing the password needs the old one and signs out every device',async()=>{
    const p=await join(s,'Changer'),phone=await enter(s,'Changer',p.password),next=word();
    t.same((await p.call('account.password',{password:word(),next})).code,'password');t.same((await p.call('account.password',{password:p.password,next:'short'})).code,'next');
    t.ok((await p.call('account.password',{password:p.password,next})).ok);
    t.same([(await p.call('me')).status,(await phone.call('me')).status],[401,401]);
    t.same((await s.signIn('Changer',p.password)).error_code,'invalid_credentials');t.ok((await s.signIn('Changer',next)).access_token);
  });
  await t('guessing the password inside the account is limited',async()=>{
    const p=await join(s,'Guessed');let last;for(let i=0;i<11;i++)last=await p.call('account.code',{password:word()});t.same([last.status,last.code],[429,'slow-down']);
    t.same((await p.call('account.code',{password:p.password})).code,'slow-down','even the right one has to wait');s.skip(16*6e4);t.ok((await p.call('account.code',{password:p.password})).ok);
  });
  await t('a recovery code sets a new password once, then a new code takes over',async()=>{
    const p=await join(s,'Forgetful'),next=word(),wrong=await s.call('recover',{username:'Forgetful',code:'AAAA-BBBB-CCCC-DDDD',password:next}),nobody=await s.call('recover',{username:'NobodyHere',code:'AAAA-BBBB-CCCC-DDDD',password:next});
    t.same([wrong.status,wrong.code,wrong.message],[nobody.status,nobody.code,nobody.message],'the answer gives away whether a name exists');
    const done=await s.call('recover',{username:'forgetful',code:' '+p.code.toLowerCase().replace(/-/g,' ')+' ',password:next});t.ok(done.ok,JSON.stringify(done));t.ok(done.code!==p.code);
    t.same((await p.call('me')).status,401,'old sessions have to end');t.ok((await s.signIn('Forgetful',next)).access_token);
    t.same((await s.call('recover',{username:'Forgetful',code:p.code,password:word()})).code,'code','a used code still works');
    const two=await Promise.all([word(),word()].map(password=>s.call('recover',{username:'Forgetful',code:done.code,password})));t.same(two.filter(r=>r.ok).length,1,'the same code worked twice at the same moment');
  });
  await t('guessing recovery codes is limited per name',async()=>{
    const p=await join(s,'Target');let last;for(let i=0;i<9;i++)last=await s.call('recover',{username:'Target',code:'AAAA-BBBB-CCCC-DDD'+'ABCDEFGHJ'[i],password:word()},{'cf-connecting-ip':'203.0.113.'+(50+i)});t.same(last.status,429);
    t.same((await s.call('recover',{username:'Target',code:p.code,password:word()})).status,429);s.skip(61*6e4);t.ok((await s.call('recover',{username:'Target',code:p.code,password:word()})).ok);
  });

  // ---- leaving
  await t('my data: everything about me in one file, nothing about anybody else',async()=>{
    const p=await join(s,'Exporter');await p.call('saves.put',{slot:'wheelie',items:wheelie({best:7}),base:0,build:'2026.12.22',device:'Test PC'});await s.call('feedback',{kind:'idea',message:'Somebody else wrote this'},{'cf-connecting-ip':'192.0.2.8'});await p.call('feedback',{kind:'idea',message:'More ducks please'});
    const {data}=await p.call('account.export');t.same([data.kind,data.player.username,data.saves.length,data.saves[0].items['sfwl.save.2'].includes('"best":7'),data.achievements.map(a=>a.id),data.feedback[0].message],['account-data','Exporter',1,true,['wheelie-first'],'More ducks please']);t.ok(!JSON.stringify(data).includes('Somebody else'),'the file has a message of somebody else');
  });
  await t('deleting an account needs the password and leaves nothing behind',async()=>{
    const p=await join(s,'Leaving');await p.call('saves.put',{slot:'wheelie',items:wheelie({best:9}),base:0,build:'2026.12.22'});s.skip(11*6e4);await p.call('saves.put',{slot:'wheelie',items:wheelie({best:10}),base:1,build:'2026.12.22'});await p.call('feedback',{kind:'bug',message:'Something broke'});
    t.same((await p.call('account.delete',{password:word()})).code,'password');t.same(s.db.prepare('select count(*) n from save_history where player=?').get(p.id).n,1);
    t.ok((await p.call('account.delete',{password:p.password})).ok);
    for(const [table,col] of [['players','id'],['saves','player'],['save_history','player'],['achievements','player'],['feedback','player'],['auth_users','id']])t.same(s.db.prepare('select count(*) n from '+table+' where '+col+'=?').get(p.id).n,0,table);
    t.same((await p.call('me')).status,401);t.ok((await s.call('signup',{username:'Leaving',password:word()})).ok,'the name should be free again');
  });

  // ---- when things break
  await t('a sign-up that breaks in the middle leaves no half account',async()=>{
    const before=s.db.prepare('select count(*) n from auth_users').get().n;s.broken.next=(url,init)=>/\/players$/.test(url)&&init.method==='POST'?new Response('{"message":"boom"}',{status:500}):null;
    const r=await s.call('signup',{username:'HalfWay',password:word()});s.broken.next=null;t.same([r.status,r.code],[500,'server']);t.same(s.db.prepare('select count(*) n from auth_users').get().n,before);
    t.ok(!/boom|database|players/i.test(r.message),'the message tells too much: '+r.message);t.ok((await s.call('signup',{username:'HalfWay',password:word()})).ok);
  });
  await t('an account whose second half is missing is mended when its owner signs in',async()=>{
    const p=await join(s,'Mended');s.db.prepare('delete from players where id=?').run(p.id);const me=await p.call('me');t.same([me.ok,me.player.username],[true,'Mended']);
  });
  await t('when the sign-in service is down, nobody is told to sign in again',async()=>{
    s.broken.next=url=>url.includes('/auth/v1/user')?new Response('down',{status:503}):null;const r=await fan.call('me');s.broken.next=null;t.same([r.status,r.code],[500,'server']);t.ok((await enter(s,'BerbFan',fan.password)).token);
  });

  // ---- limits and nonsense
  await t('mass sign-ups from one address are stopped, others can go on',async()=>{
    const from='192.0.2.99';let last;for(let i=0;i<31;i++)last=await s.call('signup',{username:'Bot_'+i,password:word()},{'cf-connecting-ip':from});t.same([last.status,last.code],[429,'slow-down']);
    t.ok((await s.call('signup',{username:'NotABot',password:word()},{'cf-connecting-ip':'192.0.2.100'})).ok);s.skip(61*6e4);t.ok((await s.call('signup',{username:'Bot_later',password:word()},{'cf-connecting-ip':from})).ok);
    t.ok(!JSON.stringify(s.db.prepare('select who from attempts').all()).includes('192.0.2'),'an address is stored');
  });
  await t('broken requests get a clear no',async()=>{
    const send=(body,method='POST')=>s.answer(new Request('http://x'+s.FUNCTION,{method,body}));
    for(const [body,status] of [['',400],['nope',400],['[]',400],['null',400],['{"action":"nope"}',400],['{"action":"__proto__"}',400],['{"action":"constructor"}',400],['{"action":{"a":1}}',400],['{}',400],['x'.repeat(6000001),413]])t.same((await send(body)).status,status,body.slice(0,30));
    t.same((await send(undefined,'DELETE')).status,405);const o=await send(undefined,'OPTIONS');t.same([o.status,o.headers.get('access-control-allow-origin')],[204,'*']);
    const h=await(await send(undefined,'GET')).json();t.same([h.ok,h.database,h.adminSetup],[true,'ready','a set-up code is set']);t.ok(!JSON.stringify(h).includes(s.SECRET)&&!JSON.stringify(h).includes(s.settings.ADMIN_SETUP_CODE));
  });
  await t('opening its address in a browser says what is still missing',async()=>{
    const look=async x=>(await x.answer(new Request('http://x'+x.FUNCTION))).json(),when=async next=>{s.broken.next=(url,init)=>url.includes('/rest/v1/site_settings')?next(url,init):null;const h=await look(s);s.broken.next=null;return h},says=(status,body)=>()=>new Response(JSON.stringify(body),{status});
    for(const [next,want] of [[says(404,{code:'PGRST205'}),/^missing: run backend\/schema\.sql/],[says(403,{code:'42501'}),/^missing/],[says(200,[]),/^missing/],[says(503,{message:'off'}),/^no answer \(503\).*Data API/],[()=>{throw new TypeError('x')},/^no answer \(no connection\)/]]){const h=await when(next);t.same(h.ok,false);t.ok(want.test(h.database),h.database)}
    const bare=await look(standin({env:{SUPABASE_SECRET_KEYS:''}}));t.same(bare.ok,false);t.ok(/^no key/.test(bare.database));t.same((await look(standin({setupCode:'too-short'}))).adminSetup,'no set-up code');t.same((await look(s)).ok,true);
  });
  await t('feedback: stored with the right name, limited, and never as code',async()=>{
    const p=await join(s,'Reporter');t.ok((await p.call('feedback',{kind:'bug',game:'drift',message:'The car\u0000 flips\u202e over\nevery time',build:'2.1 beta',browser:'Chrome 143 on Windows'})).ok);
    const row=s.db.prepare('select * from feedback order by id desc limit 1').get();t.same([row.player,row.game,row.message,row.state],[p.id,'drift','The car flips over\nevery time','new']);
    for(const [x,code] of [[{kind:'bug',message:'hey'},'message'],[{kind:'x',message:'long enough'},'kind'],[{kind:'bug',message:['a','b','c','d','e']},'message']])t.same((await p.call('feedback',x)).code,code);
    const n=s.count('feedback'),same={kind:'idea',message:'Sent twice by the browser',ticket:word()+word()};for(let i=0;i<2;i++)t.ok((await p.call('feedback',same)).ok);t.same(s.count('feedback'),n+1,'a message that arrived twice is there twice');
    let last;for(let i=0;i<21;i++)last=await s.call('feedback',{kind:'other',message:'Guest number '+i},{'cf-connecting-ip':'192.0.2.7'});t.same(last.status,429);t.same((await s.call('feedback',{token:'x'.repeat(40),kind:'bug',message:'with a bad session'})).status,401);
  });
  await t('everything also works in an older Supabase project with the old kind of keys',async()=>{
    const old=standin({oldKeys:true}),p=await join(old,'OldTimer');t.ok((await p.call('me')).ok);t.ok((await p.call('saves.put',{slot:'wheelie',items:wheelie({best:6}),base:0,build:'2026.12.22'})).won.includes('wheelie-first'));t.same((await old.call('me',{token:old.PUBLIC})).status,401);
  });
  process.exitCode=t.done()?1:0;
})();
