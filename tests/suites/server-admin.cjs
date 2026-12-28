'use strict';
// The admin dashboard on the server. Account, PIN and key file are all needed, and every action asks again.
const {suite}=require('../driver.cjs'),{buildApi}=require('../../tools/build.cjs'),{standin,Logic,join,enter,word,digits,makeKey,publicPart,unlock,makeAdmin}=require('../server.cjs');
const MIN=6e4,HOUR=36e5;
(async()=>{const s=standin({setupCode:word()+word()}),t=suite('Server: admin dashboard'),CODE=s.settings.ADMIN_SETUP_CODE;
  const ACTIONS=[...new Set([...buildApi().matchAll(/actions\['(admin\.[\w.]+)'\]/g)].map(m=>m[1]))],DOORS=['admin.setup','admin.challenge','admin.unlock'];
  const fan=await join(s,'JustAFan');

  // ---- first set-up
  await t('without the set-up code nobody becomes the admin',async()=>{
    const key=publicPart(await makeKey()),pin=digits(),tries=['','x',CODE.slice(0,-1),CODE+'x',CODE.toLowerCase()+'A',null,5,{},[CODE]];
    for(const code of tries)t.same((await fan.call('admin.setup',{code,pin,key})).code,'setup-code',JSON.stringify(code));t.same([s.count('admins'),(await fan.call('me')).admin],[0,false]);
    t.same((await fan.call('admin.setup',{code:CODE,pin,key})).status,200);s.db.exec('delete from admins');s.db.exec('delete from admin_setups');
    t.same((await fan.call('admin.setup',{code:'nope',pin,key})).status,429,'guessing set-up codes has to be limited');s.skip(61*MIN);
  });
  await t('no set-up code on the server, or one that is too short, means no set-up at all',async()=>{
    fan.token=(await enter(s,'JustAFan',fan.password)).token;for(const [have,given] of [['',''],['short-code','short-code'],['   ','   '],[undefined,undefined],[undefined,'undefined']]){s.settings.ADMIN_SETUP_CODE=have;t.same((await fan.call('admin.setup',{code:given,pin:digits(),key:publicPart(await makeKey())})).code,'setup-code',String(have))}
    s.settings.ADMIN_SETUP_CODE=CODE;t.same(s.count('admins'),0);
  });
  await t('weak PINs and broken keys are refused before the code is used up',async()=>{
    s.skip(61*MIN);fan.token=(await enter(s,'JustAFan',fan.password)).token;const key=publicPart(await makeKey());for(const pin of ['12345','1234567890123','111111','123456','987654','12a456','',null,123456])t.same((await fan.call('admin.setup',{code:CODE,pin,key})).code,'pin',String(pin));s.skip(61*MIN);fan.token=(await enter(s,'JustAFan',fan.password)).token;
    for(const bad of [null,{},{...key,id:'x'},{...key,publicKey:{x:key.publicKey.x,y:'A'.repeat(43)}},{...key,publicKey:{x:'a',y:'b'}},{...key,publicKey:null}])t.same((await fan.call('admin.setup',{code:CODE,pin:digits(),key:bad})).code,'key');t.same([s.count('admin_setups'),s.count('admins')],[0,0]);
  });
  s.skip(61*MIN);fan.token=(await enter(s,'JustAFan',fan.password)).token;
  const boss=await makeAdmin(s);
  await t('the code works once, also when two people are equally fast',async()=>{
    t.same((await fan.call('admin.setup',{code:CODE,pin:digits(),key:publicPart(await makeKey())})).code,'setup-code');t.same([(await boss.call('me')).admin,(await fan.call('me')).admin],[true,false]);
    const both=standin({setupCode:word()+word()}),a=await join(both,'First_1'),b=await join(both,'Second_2'),r=await Promise.all([a,b].map(async p=>p.call('admin.setup',{code:both.settings.ADMIN_SETUP_CODE,pin:digits(),key:publicPart(await makeKey())})));t.same([r.filter(x=>x.ok).length,both.count('admins')],[1,1]);
  });

  // ---- the guard
  await t('every single dashboard action is locked for guests, players and an admin who has not unlocked',async()=>{
    t.same(ACTIONS.length,23,'the number of dashboard actions (count a new one here once it is protected)');
    for(const a of ACTIONS.filter(a=>!DOORS.includes(a)))for(const [who,call] of [['guest',i=>s.call(a,i)],['player',i=>fan.call(a,i)],['admin without a session',i=>boss.call(a,i)],['player with a stolen dashboard session',i=>fan.call(a,{...i,admin:boss.admin})],['made-up session',i=>boss.call(a,{...i,admin:'0'.repeat(64)})],['odd session',i=>boss.call(a,{...i,admin:{length:64}})]]){
      const r=await call({id:'x',username:'JustAFan',pin:boss.pin});t.ok(r.status===401&&!r.ok&&['signed-out','locked'].includes(r.code),a+' as '+who+' answered '+JSON.stringify(r).slice(0,150));
    }
    for(const a of ['admin.challenge','admin.unlock'])t.same((await fan.call(a,{admin:boss.admin})).status,403);
  });
  await t('account, PIN and key file together open it',async()=>{const r=await unlock(boss,boss);t.same([r.ok,r.how,r.idleMinutes],[true,'key',30]);boss.admin=r.admin;const d=await boss.boss('admin.data');t.same([d.ok,d.username,d.codes,d.keys.length,d.counts.players],[true,'TheBoss',8,1,2])});
  await t('one thing wrong keeps it shut, and the answer never says which one',async()=>{
    const stranger=await makeKey(),says=[],wrong=[[{...boss,pin:digits()}],[{...boss,key:stranger}],[{...boss,key:{...stranger,id:boss.key.id}}],[boss,{text:'something else'}],[boss,{input:{signature:''}}],[boss,{input:{signature:'A'.repeat(86)+'=='}}],[boss,{input:{challenge:'nope'}}],[boss,{input:{key:null}}],[boss,{input:{pin:undefined}}],[{...boss,key:null,recovery:'AAAA-BBBB-CCCC-DDDD'}],[{...boss,key:null,recovery:boss.codes[0],pin:digits()}]];
    for(const [what,change] of wrong){const r=await unlock(boss,what,change);t.ok(!r.ok&&r.code==='unlock',JSON.stringify(r));says.push(r.message);s.db.exec("delete from attempts where kind='unlock'")}
    t.same([...new Set(says.slice(0,9))].length,1);t.same([...new Set(says.slice(9))].length,1);t.same(s.db.prepare('select count(*) n from admin_codes where used_at is not null').get().n,0,'a wrong PIN used up a recovery code');
  });
  await t('an answer that was listened in on is worthless: each question works once, for two minutes, for one account',async()=>{
    const c=await boss.call('admin.challenge'),sign=x=>boss.key.sign('berbs-admin-unlock|'+x.id+'|'+x.nonce+'|'+x.player),send=async(who,x,signature)=>who.call('admin.unlock',{pin:boss.pin,challenge:x.id,key:boss.key.id,signature:signature||await sign(x)});
    const signature=await sign(c);t.ok((await send(boss,c,signature)).ok);t.same((await send(boss,c,signature)).code,'unlock','the same answer worked twice');
    const late=await boss.call('admin.challenge');s.skip(2*MIN+1000);t.same((await send(boss,late)).code,'unlock');const c2=await boss.call('admin.challenge'),c3=await boss.call('admin.challenge');t.same((await send(boss,c3,await sign(c2))).code,'unlock');s.db.exec("delete from attempts where kind='unlock'");
    const c4=await boss.call('admin.challenge'),sig=await sign(c4),two=await Promise.all([send(boss,c4,sig),send(boss,c4,sig)]);t.same(two.filter(r=>r.ok).length,1);
  });
  await t('guessing the PIN: five tries, then fifteen minutes of nothing, even for the right one',async()=>{
    s.db.exec("delete from attempts where kind='unlock'");for(let i=0;i<5;i++)t.same((await unlock(boss,{...boss,pin:digits()})).code,'unlock');const r=await unlock(boss,boss);t.same([r.status,r.code],[429,'slow-down']);for(let i=0;i<5;i++)await unlock(boss,boss);
    s.skip(15*MIN+1000);const open=await unlock(boss,boss);t.ok(open.ok,JSON.stringify(open));boss.admin=open.admin;
    const all=await Promise.all(Array.from({length:12},()=>unlock(boss,{...boss,pin:digits()})));t.ok(all.filter(r=>r.code==='unlock').length<=5,'more than five guesses at the same moment');s.db.exec("delete from attempts where kind='unlock'");
  });

  // ---- sessions run out
  const at=ms=>new Date(s.now()+ms).toISOString(),fresh=async()=>{boss.token=(await enter(s,'TheBoss',boss.password)).token;const r=await unlock(boss,boss);if(!r.ok)throw Error(r.message);boss.admin=r.admin};
  await t('the dashboard locks itself after 30 quiet minutes, and after eight hours in any case',async()=>{
    await fresh();s.skip(29*MIN);t.ok((await boss.boss('admin.data')).ok);s.skip(29*MIN);t.ok((await boss.boss('admin.data')).ok,'using it has to keep it open');s.skip(31*MIN);boss.token=(await enter(s,'TheBoss',boss.password)).token;t.same((await boss.boss('admin.data')).code,'locked');
    await fresh();for(let i=0;i<17;i++){s.skip(28*MIN);boss.token=(await enter(s,'TheBoss',boss.password)).token;t.ok((await boss.boss('admin.data')).ok,'closed too early')}s.skip(5*MIN);t.same((await boss.boss('admin.data')).code,'locked');
  });
  await t('locking it, signing out or changing the password closes it at once',async()=>{
    await fresh();t.ok((await boss.boss('admin.lock')).ok);t.same((await boss.boss('admin.data')).code,'locked');
    await fresh();await s.auth('logout?scope=global',{},{authorization:'Bearer '+boss.token});t.same((await boss.boss('admin.data')).code,'signed-out');await fresh();
    t.ok(!JSON.stringify(s.db.prepare('select * from admin_sessions').all()).includes(boss.admin),'the session is stored in plain text');
  });

  // ---- keys and codes
  await t('a lost USB drive: a recovery code opens the dashboard once, a new key goes in, the old one stops working',async()=>{
    const code=boss.codes[0],r=await unlock(boss,{...boss,key:null,recovery:code.toLowerCase()});t.same([r.ok,r.how],[true,'code']);const lost={admin:r.admin};fan.token=(await enter(s,'JustAFan',fan.password)).token;t.same((await fan.call('admin.data',lost)).code,'locked','another account can use this session');t.same((await unlock(boss,{...boss,key:null,recovery:code})).code,'unlock','a code worked twice');
    const next=await makeKey('Blue drive'),old=boss.key;t.same((await boss.call('admin.key.add',{...lost,pin:digits(),key:publicPart(next)})).code,'pin');t.ok((await boss.call('admin.key.add',{...lost,pin:boss.pin,key:publicPart(next)})).ok);
    const other=await unlock(boss,boss);t.ok(other.ok);t.same((await boss.call('admin.key.revoke',{...lost,id:old.id})).locked,false);t.same((await boss.call('admin.data',{admin:other.admin})).code,'locked','a session opened with the lost key is still open');
    t.same(s.db.prepare('select count(*) n from admin_sessions where key_id=? and ended_at is null').get(old.id).n,0,'switching a key off has to end its sessions');
    t.same((await unlock(boss,boss)).code,'unlock','the lost key still opens the dashboard');t.same((await boss.call('admin.key.add',{...lost,pin:boss.pin,key:publicPart(old)})).code,'key','a lost key can be switched on again');t.same((await boss.call('admin.key.revoke',{...lost,id:'0'.repeat(20)})).code,'key');boss.key=next;await fresh();t.same((await boss.boss('admin.data')).keys.map(k=>[k.label,!!k.revokedAt,k.current]),[['Blue drive',false,true],['Test drive',true,false]]);t.same((await boss.boss('admin.data')).codes,7);
    // Two locks: the sessions of a lost key are ended, and every action asks whether the key is still good.
    const mark=v=>s.db.prepare('update admin_keys set revoked_at=? where id=?').run(v,boss.key.id);mark(at(0));t.same((await boss.boss('admin.data')).code,'locked','a key that is switched off still counts');mark(null);t.ok((await boss.boss('admin.data')).ok);
  });
  await t('new recovery codes need the PIN and replace all old ones',async()=>{
    t.same((await boss.boss('admin.codes.new',{pin:'000001'})).code,'pin');const r=await boss.boss('admin.codes.new',{pin:boss.pin});t.same([r.codes.length,new Set(r.codes).size],[8,8]);t.same((await unlock(boss,{...boss,key:null,recovery:boss.codes[1]})).code,'unlock');t.ok((await unlock(boss,{...boss,key:null,recovery:r.codes[7]})).ok);boss.codes=r.codes;
  });
  await t('a new PIN needs the old one and closes all other sessions',async()=>{
    await fresh();const other=await unlock(boss,boss),next=digits();t.same((await boss.boss('admin.pin.set',{pin:'000001',next})).code,'pin');t.same((await boss.boss('admin.pin.set',{pin:boss.pin,next:'123456'})).code,'pin');t.ok((await boss.boss('admin.pin.set',{pin:boss.pin,next})).ok);
    t.ok((await boss.boss('admin.data')).ok);t.same((await boss.call('admin.data',{admin:other.admin})).code,'locked');t.same((await unlock(boss,boss)).code,'unlock');boss.pin=next;t.ok((await unlock(boss,boss)).ok);await fresh();const more=await unlock(boss,boss);await boss.boss('admin.sessions.end');t.same((await boss.call('admin.data',{admin:more.admin})).code,'locked');t.ok((await boss.boss('admin.data')).ok);
  });
  await t('five keys at most',async()=>{for(let i=0;i<4;i++)t.ok((await boss.boss('admin.key.add',{pin:boss.pin,key:publicPart(await makeKey('Spare '+i))})).ok);t.same((await boss.boss('admin.key.add',{pin:boss.pin,key:publicPart(await makeKey())})).code,'key')});

  // ---- announcements
  const seen=async()=>((await s.call('content')).announcements||[]).map(n=>n.id),news=(n,add=!n.id)=>boss.boss('admin.news.save',{add,news:{id:word(),type:'news',message:'Hello ducks',...n}});
  await t('announcements: shown at once, later or never, exactly as set',async()=>{
    await fresh();t.same((await s.call('content')).announcements,null,'before the dashboard is used the website keeps its own list');
    const now=await news({title:'Now',icon:'party',link:{label:'Look',to:'#/whats-new'}}),draft=await news({title:'Draft',draft:true}),later=await news({title:'Later',type:'update',publishAt:at(2*HOUR),expiresAt:at(3*HOUR)});t.ok(now.ok&&draft.ok&&later.ok,JSON.stringify([now,draft,later]));t.same(await seen(),[now.news.id]);
    const shown=(await s.call('content')).announcements[0];t.ok(Logic.validNews(shown));t.same([shown.icon,shown.link.to,shown.dismissible,'draft' in shown],['party','#/whats-new',true,false]);t.ok(!JSON.stringify(await s.call('content')).includes('Later')&&!JSON.stringify(await s.call('content')).includes('Draft'),'something secret came out early');
    s.skip(2*HOUR+1000);t.ok((await seen()).includes(later.news.id));s.skip(HOUR);const over=(await s.call('content')).announcements.find(n=>n.id===later.news.id);t.same(Logic.newsState(over,s.now()),'expired');
    await fresh();t.ok((await news({...draft.news,draft:false,message:'Changed'})).ok);t.ok((await seen()).includes(draft.news.id));const ended=await boss.boss('admin.news.end',{id:draft.news.id});t.same(Logic.newsState(ended.news,s.now()+1),'expired');
    for(const id of [now.news.id,draft.news.id,later.news.id])t.ok((await boss.boss('admin.news.delete',{id})).ok);t.same((await s.call('content')).announcements,[],'an emptied list must not bring the old file back');t.same((await news({id:now.news.id})).code,'news');
  });
  await t('announcements: nonsense and unsafe links are refused',async()=>{
    for(const n of [{type:'nope'},{type:'__proto__'},{message:''},{message:' \n '},{message:'x'.repeat(401)},{title:'x'.repeat(81)},{icon:'nope'},{link:{label:'x',to:'javascript:alert(1)'}},{link:{label:'x',to:'http://example.com'}},{link:{label:'',to:'#/games'}},{publishAt:'soon'},{publishAt:at(HOUR),expiresAt:at(0)},{expiresAt:at(-HOUR)},{publishAt:5},{id:'gone-1'}])t.same((await news(n)).code,'news',JSON.stringify(n));for(const id of ['../x','',null,5,'x'.repeat(81)])t.same((await news({id},true)).status,400,String(id));t.same(s.count('announcements'),0);
  });
  await t('one that has not started goes back to the drafts instead of being shown',async()=>{const x=await news({publishAt:at(HOUR),expiresAt:at(2*HOUR)}),r=await boss.boss('admin.news.end',{id:x.news.id});t.same([r.ok,r.news.draft],[true,true]);s.skip(90*MIN);t.same(await seen(),[])});
  await t('the website’s own announcements can be copied in, with the same ids, only once',async()=>{await fresh();const list=require('../../content/announcements.json').announcements;t.same((await boss.boss('admin.news.copy',{list})).added,list.length);t.same((await boss.boss('admin.news.copy',{list})).added,0);t.ok(list.every(n=>s.db.prepare('select 1 from announcements where id=?').get(n.id)))});

  await t('a request that arrives twice does its work once, and says yes both times',async()=>{
    await fresh();const twice=async(action,input)=>{const a=await boss.boss(action,input),b=await boss.boss(action,input);t.same([a.ok,b.ok],[true,true],action+': '+JSON.stringify([a.message,b.message]));return b},left=()=>[s.count('announcements'),s.count('game_updates'),s.db.prepare('select count(*) n from admin_keys where revoked_at is null').get().n],before=left();
    const n={id:word(),type:'event',message:'Only once'},u={id:word(),game:'site',title:'Only once',date:'2027-01-06',added:['One line']},spare=await makeKey('Twice');
    await twice('admin.news.save',{add:true,news:n});await twice('admin.update.save',{add:true,update:u});await boss.boss('admin.key.revoke',{id:(await boss.boss('admin.data')).keys.find(k=>k.label==='Spare 0').id});await twice('admin.key.add',{pin:boss.pin,key:publicPart(spare)});t.same(left(),[before[0]+1,before[1]+1,before[2]]);
    // Saved once more after an answer got lost, but with other words: the newer words count.
    t.same((await boss.boss('admin.news.save',{add:true,news:{...n,message:'Other words'}})).news.message,'Other words');t.same(left()[0],before[0]+1);
    await twice('admin.key.revoke',{id:spare.id});await twice('admin.news.end',{id:n.id});await twice('admin.news.delete',{id:n.id});await twice('admin.update.delete',{id:u.id});
    const next=digits();await twice('admin.pin.set',{pin:boss.pin,next});t.same((await boss.boss('admin.pin.set',{pin:boss.pin,next:digits()})).code,'pin');boss.pin=next;t.ok((await unlock(boss,boss)).ok);t.same(left(),[before[0],before[1],before[2]-1]);
  });

  // ---- the rest of the dashboard
  await t('games: status, beta access and a note reach the website, and can be taken back',async()=>{
    const set=x=>boss.boss('admin.game.set',x),games=async()=>(await s.call('content')).games;t.ok((await set({game:'drift',status:'maintenance',access:'closed',note:'Back tomorrow'})).ok);t.same(await games(),[{game:'drift',status:'maintenance',access:'closed',note:'Back tomorrow'}]);
    for(const x of [{game:'drift',status:'nope'},{game:'drift',access:'nope'},{game:'drift',note:'x'.repeat(141)}])t.same((await set(x)).code,'game');for(const game of ['../x','',null,'A B'])t.same((await set({game})).status,400);t.ok((await set({game:'drift',status:'',access:'everyone',note:''})).ok);t.same(await games(),[]);
  });
  await t('changelog: added, changed, deleted, with real dates only',async()=>{
    const save=u=>boss.boss('admin.update.save',{add:!u.id,update:{id:word(),game:'drift',title:'Drift 1.1',version:'1.1',build:'2027.1.5',date:'2027-01-05',added:['New car','  '],fixed:['A bug'],...u}}),r=await save({});t.same([r.ok,r.update.added,r.update.known],[true,['New car'],[]]);t.same((await s.call('content')).updates.map(u=>u.title),['Drift 1.1']);
    t.ok((await save({id:r.update.id,title:'Drift 1.1 beta'})).ok);t.same((await s.call('content')).updates.map(u=>[u.id,u.title]),[[r.update.id,'Drift 1.1 beta']]);for(const u of [{title:''},{date:'2027-02-30'},{date:'soon'},{added:[],fixed:[]},{added:['x'.repeat(301)]},{id:'gone'}])t.same((await save(u)).code,'update',JSON.stringify(u));
    t.ok((await boss.boss('admin.update.delete',{id:r.update.id})).ok);t.same((await s.call('content')).updates,[]);
  });
  await t('website settings really do something',async()=>{
    const set=settings=>boss.boss('admin.settings.set',{settings});t.ok((await set({signups:false,feedback:'accounts',saving:false,featured:['drift','snake','drift'],duck:'Quack!'})).ok);t.same((await s.call('content')).settings,{signups:false,feedback:'accounts',saving:false,featured:['drift','snake'],duck:'Quack!'});
    t.same((await s.call('signup',{username:'TooLate',password:word()})).code,'closed');t.same((await s.call('feedback',{kind:'bug',message:'Guest message'})).code,'accounts');t.same((await fan.call('me')).status,401);fan.token=(await enter(s,'JustAFan',fan.password)).token;t.same((await fan.call('saves.put',{slot:'launcher',items:{},base:0,build:'1'})).code,'paused');
    for(const x of [{feedback:'nope'},{duck:'x'.repeat(121)},{}, {evil:1}])t.same((await set(x)).code,'settings');t.same((await set({featured:['<b>']})).status,400);t.ok((await set({signups:true,feedback:'everyone',saving:true,featured:[],duck:''})).ok);
  });
  await t('feedback can be read, sorted and deleted, with the name of the player',async()=>{
    await fan.call('feedback',{kind:'bug',game:'snake',message:'<img src=x onerror=alert(1)> broke'});const list=(await boss.boss('admin.feedback',{state:'new'})).feedback;t.same([list[0].from,list[0].message,list.length],['JustAFan','<img src=x onerror=alert(1)> broke',1]);
    t.ok((await boss.boss('admin.feedback.set',{id:list[0].id,state:'done'})).ok);t.same([(await boss.boss('admin.feedback',{state:'new'})).feedback.length,(await boss.boss('admin.feedback',{state:'done'})).feedback.length],[0,1]);t.same((await boss.boss('admin.feedback.set',{id:list[0].id,state:'x'})).status,400);t.ok((await boss.boss('admin.feedback.delete',{id:list[0].id})).ok);t.same((await boss.boss('admin.feedback',{})).feedback,[]);
  });
  await t('helping a player who lost everything: a new code with the PIN, and it is written down',async()=>{
    t.same((await boss.boss('admin.player.code',{username:'JustAFan',pin:'000001'})).code,'pin');const r=await boss.boss('admin.player.code',{username:'justafan',pin:boss.pin}),next=word();t.same(r.username,'JustAFan');t.same((await boss.boss('admin.player.code',{username:'Nobody99',pin:boss.pin})).code,'player');t.ok((await s.call('recover',{username:'JustAFan',code:r.code,password:next})).ok);
    fan.password=next;fan.token=(await enter(s,'JustAFan',next)).token;
  });
  await t('the log has every step and no secret',async()=>{
    const log=(await boss.boss('admin.log')).log,text=JSON.stringify(log),all=text+JSON.stringify(s.schema.order.map(n=>s.db.prepare('select * from '+n).all()));for(const a of ['set up','unlocked','unlock refused','key added','key switched off','announcement added','settings changed','new recovery code for a player','PIN changed'])t.ok(text.includes('"'+a+'"'),a+' is missing');
    for(const secret of [boss.pin,boss.admin,boss.token,boss.password,CODE,...boss.codes])t.ok(!all.includes(secret),'a secret is stored in plain text');
  });
  await t('the password alone cannot delete the account that runs the dashboard',async()=>{
    await fresh();t.same((await boss.call('account.delete',{password:boss.password})).code,'admin');t.same((await boss.boss('account.delete',{password:boss.password})).code,'admin');t.same([s.count('admins'),(await boss.boss('admin.data')).ok],[1,true]);
  });
  await t('the last way back in: a new set-up code replaces admin, keys, codes and sessions',async()=>{
    await fresh();s.skip(61*MIN);await fresh();const before={...boss};s.settings.ADMIN_SETUP_CODE=word()+word();const heir=await makeAdmin(s,'NewBoss');t.same([(await before.call('me')).admin,(await heir.call('me')).admin,s.count('admins')],[false,true,1]);t.same((await before.call('admin.data',{admin:before.admin})).code,'locked');t.same((await unlock(before,before)).status,403);t.ok((await before.call('account.delete',{password:before.password})).ok,'the old admin is a normal player now');
    t.ok((await heir.boss('admin.data')).ok);s.settings.ADMIN_SETUP_CODE=CODE;s.skip(61*MIN);heir.token=(await enter(s,'NewBoss',heir.password)).token;t.same((await heir.call('admin.setup',{code:CODE,pin:digits(),key:publicPart(await makeKey())})).code,'setup-code','an old set-up code works again');
  });
  process.exitCode=t.done()?1:0;
})();
