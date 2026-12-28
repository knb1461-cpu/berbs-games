'use strict';
// Cloud saves on the server: nothing gets lost, nothing gets overwritten by surprise, nothing can be faked for a prize.
const {suite}=require('../driver.cjs'),{standin,Rules,join,wheelie,drift}=require('../server.cjs');
const H='berbs.games.',W='2026.12.22',D='2026.12.20';
(async()=>{const s=standin(),t=suite('Server: cloud saves');
  const p=await join(s,'Saver'),put=(slot,items,base,more={})=>p.call('saves.put',{slot,items,base,build:slot==='wheelie'?W:D,device:'Test PC',deviceId:'pc1',...more});
  const get=async slot=>(await p.call('saves.get',{slot})).saves[0];

  await t('a save goes up and comes down exactly the same',async()=>{
    const items={...wheelie({cash:2100,earned:600,best:4,name:'Zoë "the" Duck \\ 🦆'}),'sfwl.vault.rider-1':JSON.stringify({salt:'a',iv:'b',value:'c'})};
    const up=await put('wheelie',items,0);t.ok(up.ok,JSON.stringify(up));t.same([up.save.rev,up.save.summary,up.save.device,up.dropped,up.won],[1,'$2,100 · 1 bike · 1 in-game rider account','Test PC',[],[]]);
    const down=await get('wheelie');t.same(Object.entries(down.items).sort(),Object.entries(items).sort());t.same([down.mark,down.build],[Rules.sum(items),W]);
    t.same((await p.call('saves.list')).saves.map(x=>[x.slot,x.rev,'items' in x]),[['wheelie',1,false]]);
  });
  await t('sending the same save again changes nothing',async()=>{const again=await put('wheelie',(await get('wheelie')).items,1);t.same([again.save.rev,s.count('save_history')],[1,0])});
  await t('an upload that has not seen the newest save is stopped and gets that save',async()=>{
    const now=await get('wheelie');for(const base of [0,7]){const r=await put('wheelie',wheelie({cash:1}),base);t.same([r.status,r.ok,r.code,r.current.rev,r.current.items],[200,false,'conflict',1,now.items])}
    const twin=await put('wheelie',now.items,0);t.same([twin.code,twin.current.mark],['conflict',now.mark],'the very same save from a computer that has not seen the newest one');
    for(const base of [undefined,null,-1,1.5,'1'])t.same((await put('wheelie',wheelie(),base)).status,400,String(base));t.same((await get('wheelie')).rev,1);
  });
  await t('ten computers save at the same moment: one wins, nine are told',async()=>{
    const all=await Promise.all(Array.from({length:10},(_,i)=>put('drift',drift({money:5000-i}),0)));t.same([all.filter(r=>r.ok).length,all.filter(r=>r.code==='conflict').length],[1,9]);
    const more=await Promise.all(Array.from({length:10},(_,i)=>put('drift',drift({money:4000-i}),1)));t.same([more.filter(r=>r.ok).length,more.filter(r=>r.code==='conflict').length],[1,9]);t.same((await get('drift')).rev,2);
  });
  await t('an older version of a game cannot overwrite a newer one',async()=>{
    t.ok((await put('drift',drift({money:3000}),2,{build:'2027.1.5'})).ok);for(const build of [D,'',undefined,'2027.1.4']){const r=await put('drift',drift({money:1}),3,{build});t.same([r.code,r.current.build,'items' in r.current],['older-game','2027.1.5',false])}
    t.ok((await put('drift',drift({money:3100}),3,{build:'2027.1.5'})).ok);
  });
  await t('only the game’s own values are stored',async()=>{
    const r=await put('username',{[H+'nameCollection']:'[{"name":"Duck","tier":3}]',[H+'equippedName']:'"Duck"','sfwl.save.2':'{}','evil':'1','__proto__x':'1',[H+'best.snake']:'5',[H+'nameCollection2']:'[]'},0);
    t.same(Object.keys((await get('username')).items),[H+'equippedName',H+'nameCollection']);t.same(r.dropped.length,5);
    const raw=await s.answer(new Request('http://x'+s.FUNCTION,{method:'POST',body:'{"action":"saves.put","token":"'+p.token+'","slot":"username","base":1,"build":"1","items":{"__proto__":{"a":"b"},"constructor":"1"}}'}));t.same((await raw.json()).code,'empty');
    for(const items of [{'sfwl.save.2':'{broken'},{'sfwl.save.2':5},{},null,[],'x'])t.same((await put('wheelie',items,1)).code,'empty');for(const slot of ['nope','__proto__','toString',null,{}])t.same((await put(slot,{},0)).status,400);
  });
  await t('a new game needs no change in the database, only a new kind of save in the rules',async()=>{
    const add=(table,slot)=>s.db.prepare('insert into '+table+' (player,slot,mark,data,saved_at'+(table==='saves'?',rev':'')+") values (?,?,'x','{}',?"+(table==='saves'?',1':'')+')').run(p.id,slot,new Date().toISOString());
    for(const table of ['saves','save_history']){add(table,'airport-tycoon');for(const bad of ['','Airport','a b','-x','x'.repeat(32)]){let took=true;try{add(table,bad)}catch{took=false}t.ok(!took,table+' took '+JSON.stringify(bad))}s.db.prepare('delete from '+table+" where slot='airport-tycoon'").run()}
    t.same([(await put('airport-tycoon',{},0)).status,(await put('airport-tycoon',{},0)).code],[400,'slot'],'the server itself still says no to what it does not know');
  });
  await t('a save that is far too big is refused politely, a big one with pictures is fine',async()=>{
    const q=await join(s,'BigSaver'),art=n=>({...wheelie(),'sfwl.save.2':JSON.stringify({profile:{cash:1,earned:0,art:'x'.repeat(n)}})});
    const big=await q.call('saves.put',{slot:'wheelie',items:art(700000),base:0,build:W});t.ok(big.ok,JSON.stringify(big).slice(0,200));t.same((await q.call('saves.get',{slot:'wheelie'})).saves[0].items['sfwl.save.2'].length,art(700000)['sfwl.save.2'].length);
    t.same((await q.call('saves.put',{slot:'wheelie',items:art(950000),base:1,build:W})).code,'size');
  });

  // ---- records
  await t('mini game records only get better, and impossible ones are dropped',async()=>{
    const r=await put('minis',{[H+'best.snake']:'300',[H+'fewestTurns.memory']:'15',[H+'best.pig']:'9999',[H+'best.lander']:'2511',[H+'best.dash']:'-5',[H+'best.blitz']:'1.5',[H+'best.nope']:'3'},0);
    t.same([r.items,r.dropped.length],[{[H+'best.snake']:'300',[H+'fewestTurns.memory']:'15'},5]);
    const worse=await put('minis',{[H+'best.snake']:'100',[H+'fewestTurns.memory']:'30',[H+'best.stack']:'50'},1);t.same(worse.items,{[H+'best.snake']:'300',[H+'best.stack']:'50',[H+'fewestTurns.memory']:'15'});
    t.same((await put('minis',{[H+'fewestTurns.memory']:'7'},2)).code,'empty','seven turns cannot happen');
    // A book of progress is cleaned and only gets better, whatever an old tab sends.
    const book=(best,count)=>({[H+'tennis.save']:JSON.stringify({version:1,best,low:{},count,has:[],set:{}})}),first=await put('tennis',book({rally:30,fastest:900},{won:3,duck:3}),0),older=await put('tennis',book({rally:12,fastest:40},{won:2,duck:2,love:0}),1);
    t.same([JSON.parse(first.items[H+'tennis.save']).best,JSON.parse(older.items[H+'tennis.save'])],[{rally:30},{version:1,best:{fastest:40,rally:30},low:{},count:{duck:3,won:3},has:[],set:{}}]);
  });

  // ---- achievements
  await t('achievements come from the save itself, once each',async()=>{
    const q=await join(s,'Winner'),up=(items,base,slot='wheelie')=>q.call('saves.put',{slot,items,base,build:W});
    t.same((await up(wheelie({best:120,seconds:31,distance:4000}),0)).won.sort(),['wheelie-100','wheelie-30s','wheelie-first']);t.same((await up(wheelie({best:121,seconds:31,distance:4000}),1)).won,[]);
    t.same((await q.call('me')).won.map(a=>a.id).sort(),['wheelie-100','wheelie-30s','wheelie-first']);
    t.same((await up({[H+'best.snake']:'200',[H+'fewestTurns.memory']:'12'},0,'minis')).won.sort(),['memory-12','snake-200']);
    t.same((await q.call('profile.set',{card:'checker'})).player.card,'checker','five achievements should open the Race day card');t.same((await q.call('profile.set',{card:'gold'})).code,'card');
  });
  await t('achievements cannot be claimed, only earned',async()=>{
    const q=await join(s,'Cheater');const r=await q.call('saves.put',{slot:'wheelie',items:wheelie(),base:0,build:W,won:['wheelie-secrets-all'],achievements:['gold'],trusted:true,doubts:[]});t.same(r.won,[]);
    for(const a of ['achievements.add','award','achievements.set'])t.same((await q.call(a,{id:'wheelie-100'})).code,'action');t.same((await q.call('me')).won,[]);
  });
  await t('saves whose numbers cannot be true are kept, but win nothing',async()=>{
    const q=await join(s,'Editor');const odd=[['wheelie',wheelie({cash:9e6,earned:0,best:500})],['drift',drift({money:1e9,best:9000,total:9000,runs:3})],['drift',drift({best:9000,total:10,runs:3})],['drift',drift({wins:5,events:1,runs:3})],['wheelie',wheelie({cash:-5,best:500})],['wheelie',wheelie({collect:Array.from({length:40},(_,i)=>i),best:500})]];const base={wheelie:0,drift:0};
    for(const [slot,items] of odd){const r=await q.call('saves.put',{slot,items,base:base[slot]++,build:slot==='wheelie'?W:D});t.ok(r.ok&&!r.won.length&&r.save.doubts.length,slot+' '+JSON.stringify([r.won,r.save&&r.save.doubts,r.message]))}
    t.same((await q.call('me')).won,[]);t.ok((await q.call('saves.get',{slot:'wheelie'})).saves[0].items['sfwl.save.2'].includes('"best":500'),'the progress itself must be kept');
    t.ok((await q.call('saves.put',{slot:'drift',items:drift({best:5000,total:9000,runs:3}),base:base.drift,build:D})).won.includes('drift-5000'),'an honest save afterwards should win again');
  });

  // ---- older copies
  await t('older copies: one every ten minutes, a handful in total',async()=>{
    const q=await join(s,'Historian');let rev=0;const up=async n=>{const r=await q.call('saves.put',{slot:'drift',items:drift({money:n}),base:rev,build:D});t.ok(r.ok,JSON.stringify(r));rev=r.save.rev};
    await up(100);for(let i=1;i<=9;i++){s.skip(6e4);await up(100+i)}const first=(await q.call('saves.history',{slot:'drift'})).copies;t.same(first.map(c=>c.summary),['$100 · level 1 · 1 car']);
    for(let d=0;d<9;d++){s.skip(864e5);await q.call('me');const again=await s.signIn('Historian',q.password);q.token=again.access_token;for(let i=0;i<4;i++){s.skip(11*6e4);await up(1000*(d+1)+i)}}
    const all=(await q.call('saves.history',{slot:'drift'})).copies,days=new Set(all.map(c=>c.at.slice(0,10)));t.ok(all.length>=8&&all.length<=10,all.length+' copies');t.ok(days.size>=5,'copies from '+days.size+' days');
  });
  await t('going back to an older copy works and can itself be taken back',async()=>{
    const q=await join(s,'Undoer');await q.call('saves.put',{slot:'drift',items:drift({money:111}),base:0,build:D});s.skip(11*6e4);await q.call('saves.put',{slot:'drift',items:drift({money:222}),base:1,build:D});
    const [old]=(await q.call('saves.history',{slot:'drift'})).copies,back=await q.call('saves.restore',{slot:'drift',id:old.id,base:2,device:'PC'});t.same([back.ok,back.save.rev,JSON.parse(back.items['portAzure.save.v3']).money],[true,3,111]);
    const copies=(await q.call('saves.history',{slot:'drift'})).copies;t.same(copies[0].why,'before going back');t.ok(copies[0].summary.startsWith('$222'));t.same((await q.call('saves.restore',{slot:'drift',id:old.id,base:2})).code,'conflict');for(const id of [0,-1,'1',1e9,null])t.same((await q.call('saves.restore',{slot:'drift',id,base:3})).code,'gone');
  });
  await t('the save a player does not pick is kept as a copy, once',async()=>{
    const q=await join(s,'Picker'),lost=drift({money:999});await q.call('saves.put',{slot:'drift',items:drift({money:1}),base:0,build:D});for(let i=0;i<2;i++)t.ok((await q.call('saves.keep',{slot:'drift',items:lost,build:D,device:'Laptop'})).ok);
    const c=(await q.call('saves.history',{slot:'drift'})).copies;t.same(c.map(x=>[x.why,x.device,x.summary]),[['not picked','Laptop','$999 · level 1 · 1 car']]);
    await q.call('saves.put',{slot:'drift',items:lost,base:1,build:D,why:'picked'});t.same((await q.call('saves.history',{slot:'drift'})).copies[0].why,'replaced by your choice');
  });
  await t('the server keeps going when a save arrives over and over, until it is silly',async()=>{const q=await join(s,'Spammer');let r;for(let i=0;i<401;i++)r=await q.call('saves.put',{slot:'launcher',items:{[H+'sounds']:String(i)},base:i,build:'1'});t.same([r.status,r.code],[429,'slow-down'])});
  process.exitCode=t.done()?1:0;
})();
