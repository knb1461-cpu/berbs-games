'use strict';
// The rules the website and the server share: which value belongs to which save, how two versions go together, who won what.
const {suite}=require('../driver.cjs'),{Rules,Logic,root,source,wheelie,drift,pool}=require('../server.cjs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const H='berbs.games.',J=JSON.stringify,read=(o,k)=>JSON.parse(o[H+k]);
(async()=>{const t=suite('Rules for saves and achievements'),games=JSON.parse(source('src/data/games.json')).games;

  await t('every saved value belongs to exactly one kind of save, and all of them are part of the backup too',async()=>{
    const keys={wheelie:['sfwl.save.2','sfwl.ranks','sfwl.bump.v1','sfwl.vault.my-rider_1','wheelie-rush.bay.v1'],drift:['portAzure.save.v3','portAzure.save.v3.backup'],pool24z:['pool24z.save.1','pool24z.save.1.backup'],tennis:[H+'tennis.save'],username:[H+'nameCollection',H+'equippedName',H+'username.save'],minis:[H+'fewestTurns.memory',H+'best.snake',H+'best.pig',H+'snake.save',H+'chess.save'],launcher:[H+'favorites',H+'recent',H+'setting.theme',H+'seenUpdate',H+'readNews']};
    for(const [slot,list] of Object.entries(keys))for(const k of list){t.same(Rules.SLOT_IDS.filter(s=>Rules.SLOTS[s].owns(k)),[slot],k);t.ok(Logic.ownsKey(k),k)}
    for(const k of [H+'setting.fx',H+'profile',H+'best.',H+'best.memory',H+'best.tennis',H+'wheelie.save',H+'nope.save',H+'tennis.save.x','berbs.account.session','sfwl.vault.','sfwl.vault.A B','sfwl.save.3','pool24z.save.1.test','pool24z.save.2','toString','',null,5])t.same(Rules.slotOf(k),'',String(k));
  });
  await t('every game that can be played has a place for its save, and every achievement a real game',async()=>{
    for(const g of games.filter(g=>g.launch))t.ok(Rules.slotOfGame(g.id),g.id+' has no save');t.same(Rules.slotOfGame('evil'),'');
    const ids=new Set();for(const a of Rules.ACHIEVEMENTS){t.ok(!ids.has(a.id),a.id+' twice');ids.add(a.id);t.ok(a.goal>0&&a.title&&a.text&&Rules.SLOTS[a.slot],a.id);t.ok(!a.game||games.some(g=>g.id===a.game&&g.launch)&&Rules.SLOTS[a.slot].games.includes(a.game),a.id+' is about '+a.game)}t.ok(ids.size>=24,ids.size+' achievements');
    for(const k of Rules.MINIS)t.ok(source('games/mini/'+k+'.js').includes(k in Rules.TOP?'Mini.games.'+k+'=':'function start'),k+' is not in the arcade any more');
  });
  await t('the fingerprint: same content, same mark; Drift’s own second copy does not count',async()=>{
    const a={x:'1',y:'2'};t.same(Rules.sum(a),Rules.sum({y:'2',x:'1'}));t.ok(Rules.sum(a)!==Rules.sum({x:'2',y:'1'})&&Rules.sum({})!==Rules.sum(a)&&Rules.sum({ab:'c'})!==Rules.sum({a:'bc'}));
    const d=drift();t.same(Rules.sum(d),Rules.sum({...d,'portAzure.save.v3.backup':'{"old":1}'}));const marks=new Set();for(let i=0;i<20000;i++)marks.add(Rules.sum({'sfwl.save.2':'{"cash":'+i+'}'}));t.same(marks.size,20000,'two different saves with the same mark');
  });

  // ---- two computers
  await t('a big game: whoever did not change anything gives way, two real changes ask the player',async()=>{
    const base=drift({money:100}),mine=drift({money:200}),theirs=drift({money:300}),m=(b,x,y)=>Rules.merge('drift',b,x,y);
    t.same(m(base,mine,base),mine);t.same(m(base,base,theirs),theirs);t.same(m(null,{},theirs),theirs);t.same(m(null,mine,{}),mine);t.same(m(base,mine,theirs),null);t.same(m(null,mine,theirs),null);t.same(m(null,mine,mine),mine);
  });
  await t('records: the best of both, whichever way round',async()=>{
    const a={[H+'best.snake']:'100',[H+'fewestTurns.memory']:'20',[H+'best.pig']:'9000'},b={[H+'best.snake']:'50',[H+'best.dash']:'700',[H+'fewestTurns.memory']:'12'},want={[H+'best.dash']:'700',[H+'best.snake']:'100',[H+'fewestTurns.memory']:'12'};
    for(const r of [Rules.merge('minis',null,a,b),Rules.merge('minis',null,b,a),Rules.merge('minis',a,b,a)])t.same(Object.fromEntries(Object.entries(r).sort()),want);
  });
  await t('a book of progress: broken things are thrown out, and reading it twice changes nothing',async()=>{
    const good={version:1,best:{rally:23},low:{},count:{duck:3,won:5},has:['gold'],set:{faces:['duck','pig'],help:false,size:1.5,table:'blue'}};t.same(Rules.book(good,'tennis'),good);
    const messy=Rules.book({version:9,best:{rally:-4,Longest:3,longest:2.5,fastest:61,constructor:7,'__proto__x':1},low:[1],count:{won:'5',lost:null,duck:1e10,pig:4},has:['ok','ok','Not Ok',5,null],set:{table:'x'.repeat(61),faces:[1],deep:{a:1},paddle:'red',nan:NaN},extra:1},'tennis');t.same(messy,{version:1,best:{constructor:7},low:{},count:{pig:4},has:['ok'],set:{paddle:'red'}});
    for(const v of [null,undefined,5,'x',[],[1],{best:null,has:'gold'}])t.same(Rules.book(v),{version:1,best:{},low:{},count:{},has:[],set:{}});t.same(J(Rules.book(JSON.parse(J(messy)),'tennis')),J(messy));
  });
  await t('two books: records stay the best, wins add up once, the newest choice counts',async()=>{
    const B=(best,count,set,low={},has=[])=>({[H+'tennis.save']:J({version:1,best,low,count,has,set})}),m=(b,x,y)=>read(Rules.merge('tennis',b,x,y),'tennis.save');
    const base=B({rally:10},{won:5,duck:3},{table:'blue',paddle:'red'},{turns:20},['a']),mine=B({rally:30},{won:7,duck:4},{table:'green',paddle:'red'},{turns:18},['a','b']),theirs=B({rally:20,longest:9},{won:6,duck:3,love:1},{table:'blue',paddle:'duck'},{turns:19},['a','c']);
    t.same(m(base,mine,theirs),{version:1,best:{longest:9,rally:30},low:{turns:18},count:{duck:4,love:1,won:8},has:['a','c','b'],set:{paddle:'duck',table:'green'}});
    const together=m(null,mine,theirs);t.same([together.count.won,together.best.rally,together.set.table],[7,30,'green'],'without a common start nothing may be counted twice');t.same(m(base,mine,base),Rules.book(read(mine,'tennis.save')));t.same(m(null,{},theirs),Rules.book(read(theirs,'tennis.save')));
    t.same([Rules.adds('tennis',mine,theirs),Rules.adds('tennis',theirs,mine),Rules.adds('tennis',mine,mine),Rules.adds('tennis',B({rally:9},{won:5},{table:'red'}),base)],[true,true,false,false]);
    const mini=(best,n)=>({[H+'best.snake']:String(best),[H+'snake.save']:J({version:1,best:{big:n},low:{},count:{},has:[],set:{}})}),both=Rules.merge('minis',null,mini(50,7),mini(90,3));t.same([both[H+'best.snake'],read(both,'snake.save').best.big],['90',7]);
  });
  await t('table tennis: what counts as progress, what cannot be true, and what it wins',async()=>{
    const s=o=>({[H+'tennis.save']:J({version:1,best:{},low:{},count:{},has:[],set:{},...o})});t.same([Rules.hasProgress('tennis',{}),Rules.hasProgress('tennis',s({set:{table:'red'}})),Rules.hasProgress('tennis',s({count:{lost:1}}))],[false,false,true]);
    t.same([Rules.summary('tennis',s({best:{rally:23},count:{won:4,duck:2,love:1,pig:1}})),Rules.summary('tennis',s({count:{won:1,duck:1}})),Rules.summary('tennis',{})],['3 of 6 rivals beaten · rally of 23','1 of 6 rivals beaten','']);
    t.same(Rules.won('tennis',s({best:{rally:40},count:{won:6,clean:1,duck:1,love:1,pig:1,star:1,rage:1,shush:1}})).sort(),['tennis-all','tennis-clean','tennis-first','tennis-rally']);t.same(Rules.won('tennis',s({best:{rally:39},count:{won:0}})),[]);
    t.same(Rules.won('tennis',s({count:{won:1,shush:1}})),[],'the last rival before the first one');t.same(Rules.won('tennis',s({count:{won:1,duck:1,love:1}})),[],'two rivals with one win');
  });
  await t('pool24z: what counts as progress, what cannot be true, and what it wins',async()=>{
    const S='pool24z',fresh=(await import(pathToFileURL(path.join(root,'games/pool24z/src/save.js')).href)).blank(),has=o=>Rules.hasProgress(S,pool(o)),won=o=>Rules.won(S,pool(o)).sort(),stats=(more={},won={})=>({...fresh.stats,...more,won:{...fresh.stats.won,...won}});
    // The save these tests use has the shape of the real game, so a new player there looks like this one.
    for(const [k,v] of Object.entries(read({[H+'x']:pool()['pool24z.save.1']},'x')))if(!['n','welcomed'].includes(k))t.same(v,fresh[k],k);
    t.same([Rules.hasProgress(S,{}),has(),has({...fresh}),has({settings:{...fresh.settings,music:0},hints:{3:1}}),has({resume:{mode:'normal',match:{shots:0},balls:[]}}),has({resume:{mode:'crazy',run:{shot:0},balls:[]}})],Array(6).fill(false));
    t.same([has({coins:99}),has({earned:5,coins:105}),has({secrets:{4:1}}),has({lessons:[0,1,0,0,0,0]}),has({stats:stats({china:1})}),has({best:{...fresh.best,run:3}}),has({resume:{mode:'normal',match:{shots:1}}}),has({resume:{mode:'crazy',run:{shot:2}}}),has({layouts:[null,{balls:[]},null]}),has({sets:[{name:'A',gear:fresh.gear}]})],Array(10).fill(true));
    t.same([Rules.summary(S,{}),Rules.summary(S,pool()),Rules.summary(S,pool({coins:1,stats:stats({wins:1})})),Rules.summary(S,pool({coins:2350,stats:stats({wins:12}),secrets:{1:1,2:1,31:1}}))],['','100 coins','1 coin · 1 rack won','2,350 coins · 12 racks won · 2 of 30 secrets']);
    const rich={coins:900,earned:4000,lessons:[1,2,1,1,1,1],best:{...fresh.best,crazy:2500},stats:stats({racks:9,wins:5,crazy:2},{rookie:3,regular:1,expert:1}),secrets:Object.fromEntries(Array.from({length:10},(_,i)=>[i+1,5]))};t.same(won(rich),['pool-crazy','pool-expert','pool-first','pool-lessons','pool-secrets']);
    t.same([won(),won({...rich,best:{...fresh.best,crazy:2499},stats:stats({racks:9,wins:4,crazy:2},{rookie:3,regular:1}),lessons:[1,1,1,1,1,0],secrets:{1:1,2:1}})],[[],['pool-first']]);
    for(const [say,o] of Object.entries({'more coins than earned':{coins:4101},'coins below zero':{coins:-1},'more wins than racks':{stats:stats({racks:4,wins:5,crazy:2})},'more rivals than wins':{stats:stats({racks:9,wins:5,crazy:2},{rookie:3,regular:2,expert:1})},'a best run that never was':{stats:stats({racks:9,wins:5})}}))t.same(won({...rich,...o}),[],say);
    for(const odd of ['[]','5','null','"x"','{"secrets":5,"stats":"x","lessons":7,"best":[1],"resume":3,"sets":{},"layouts":"y"}']){const i={'pool24z.save.1':odd};t.same([Rules.won(S,i),Rules.hasProgress(S,i),typeof Rules.summary(S,i)],[[],false,'string'],odd)}
    const a=pool({coins:120,earned:20}),b=pool({coins:150,earned:50});t.same([Rules.merge(S,pool(),a,pool()),Rules.merge(S,pool(),a,b)],[a,null]);t.same(Rules.sum(a),Rules.sum({...a,'pool24z.save.1.backup':'{}'}));
  });
  await t('saved names: all of them, two hundred at most, the rare ones, the finishes and the one you wear stay',async()=>{
    const list=(n,tier,p)=>Array.from({length:n},(_,i)=>({name:p+i,tier})),slot=(names,on)=>({[H+'nameCollection']:J(names),...(on?{[H+'equippedName']:J(on)}:{})});
    const r=Rules.merge('username',null,slot([...list(140,0,'Common'),{name:'Mine',tier:0},{name:'Holo1',tier:0,fx:3},{name:'Both',tier:1}],'Mine'),slot([...list(90,2,'Rare'),{name:'Mythic1',tier:5},{name:'Both',tier:1,fx:2},{name:'Odd',tier:1,fx:9}])),names=read(r,'nameCollection');t.same(names.length,200);t.ok(names.some(n=>n.name==='Mine')&&names.some(n=>n.name==='Mythic1')&&names.some(n=>n.name==='Holo1'&&n.fx===3)&&names.filter(n=>n.tier===2).length===90);t.same(names.filter(n=>n.name==='Both'||n.name==='Odd'),[{name:'Both',tier:1,fx:2},{name:'Odd',tier:1}]);t.same(read(r,'equippedName'),'Mine');
    const base=slot(list(2,1,'A'),'A0');t.same(read(Rules.merge('username',base,slot(list(2,1,'A'),'A0'),slot(list(2,1,'A'),'A1')),'equippedName'),'A1','the newer choice of the other computer');t.same(read(Rules.merge('username',null,slot([{name:'<b>',tier:1},{name:'ok',tier:9},{name:'Fine',tier:1}]),slot([])),'nameCollection'),[{name:'Fine',tier:1}]);
  });
  await t('favorites and settings: what one side changed counts, what one side took off is gone',async()=>{
    const f=(...x)=>({[H+'favorites']:J(x)}),m=(b,x,y,k='favorites')=>read(Rules.merge('launcher',b,x,y),k);t.same(m(f('a','b'),f('a','b','c'),f('b','d')).sort(),['b','c','d']);t.same(m(null,f('a'),f('b')).sort(),['a','b']);t.same(m(f('a'),f(),f('a')),[]);
    const s=(theme,sounds)=>({[H+'setting.theme']:J(theme),[H+'sounds']:J(sounds)}),r=Rules.merge('launcher',s('dark',true),s('light',true),s('dark',false));t.same([read(r,'setting.theme'),read(r,'sounds')],['light',false]);
  });
  await t('recently played: newest time, all plays counted once',async()=>{
    const r=(...x)=>({[H+'recent']:J(x.map(([id,at,n])=>({id,at,n})))}),out=read(Rules.merge('launcher',r(['snake',10,3],['pig',5,1]),r(['snake',30,5],['pig',5,1]),r(['snake',20,4],['chess',25,1])),'recent');t.same(out,[{id:'snake',at:30,n:6},{id:'chess',at:25,n:1}]);
  });
  await t('hidden announcements: both lists together, and "show again" really shows them again',async()=>{
    const h=(...x)=>({[H+'hiddenNews']:J(x)});t.same(read(Rules.merge('launcher',h('a'),h('a','b'),h('a','c')),'hiddenNews').sort(),['a','b','c']);t.same(read(Rules.merge('launcher',h('a','b'),h(),h('a','b')),'hiddenNews'),[]);t.same(read(Rules.merge('launcher',h('a','b'),h(),h('a','b','c')),'hiddenNews'),['c']);
  });

  await t('picking one of two saves: in-game riders that only the other one has come along, as many as fit',async()=>{
    const v=x=>J({value:x}),a={...wheelie({cash:1}),'sfwl.vault.sis':v('a'),'sfwl.vault.both':v('mine')},b={...wheelie({cash:2}),'sfwl.vault.bro':v('b'),'sfwl.vault.both':v('theirs')},r=Rules.withRiders(a,b);
    t.same([r['sfwl.save.2']===a['sfwl.save.2'],r['sfwl.vault.sis'],r['sfwl.vault.bro'],r['sfwl.vault.both']],[true,v('a'),v('b'),v('mine')]);
    const many=Object.fromEntries(Array.from({length:80},(_,i)=>['sfwl.vault.r'+(100+i),v(i)])),big={...a,'sfwl.ranks':J('x'.repeat(Rules.LIMIT.slot-1500))};t.same(Object.keys(Rules.withRiders(a,many)).length,Rules.LIMIT.keys);t.ok(Rules.sizeOf(Rules.withRiders(big,many))<=Rules.LIMIT.slot);
  });
  await t('is there anything the account does not have yet?',async()=>{
    const best=(k,n)=>({[H+k]:String(n)}),adds=(slot,x,y)=>[Rules.adds(slot,x,y),Rules.adds(slot,y,x)];t.same(adds('minis',best('best.snake',50),best('best.snake',40)),[true,false]);t.same(adds('minis',best('fewestTurns.memory',12),best('fewestTurns.memory',14)),[true,false]);t.same(adds('minis',best('best.pig',5),best('best.dash',5)),[true,true]);
    const names=(...n)=>({[H+'nameCollection']:J(n.map(name=>({name,tier:1})))});t.same(adds('username',names('A','B'),names('A')),[true,false]);t.same(adds('username',{[H+'nameCollection']:J([{name:'A',tier:1,fx:1}])},names('A')),[true,false]);t.same(adds('launcher',{[H+'favorites']:'["pig"]'},{[H+'favorites']:'["pig"]',[H+'recent']:J([{id:'snake',at:5,n:1}])}),[false,true]);
    t.same([adds('drift',drift(),drift()),adds('drift',drift({money:1}),drift())],[[false,false],[true,true]]);
  });

  // ---- judging a save
  await t('a new game is not progress, a played one is',async()=>{
    t.same([Rules.hasProgress('wheelie',wheelie()),Rules.hasProgress('drift',drift()),Rules.hasProgress('minis',{}),Rules.hasProgress('username',{}),Rules.hasProgress('launcher',{[H+'sounds']:'true'})],[false,false,false,false,false]);
    // Money from a code, clothes and paint count as well, even before the first ride.
    const paint=builds=>drift({rolls:3,builds});
    t.same([Rules.hasProgress('wheelie',wheelie({cash:26500})),Rules.hasProgress('wheelie',wheelie({redemptions:['BERB']})),Rules.hasProgress('wheelie',wheelie({look:{top:4}})),Rules.hasProgress('wheelie',wheelie({mods:{0:{}}})),Rules.hasProgress('drift',drift({money:5400})),Rules.hasProgress('drift',drift({rolls:2})),Rules.hasProgress('drift',drift({rolls:3,codes:['EARLYBIRD']})),Rules.hasProgress('drift',paint([{paint:'#ff0000'}]))],Array(8).fill(true));
    t.same([Rules.hasProgress('wheelie',wheelie({name:'Rider',distance:9.5,mods:{},trip39:{found:{1:1},done:{}}})),Rules.hasProgress('drift',drift({rolls:3,name:'Driver',codes:[],passes:[],all:false,pending:null}))],[false,false]);
    t.same([Rules.hasProgress('wheelie',wheelie({best:3})),Rules.hasProgress('wheelie',{'sfwl.vault.rider':'{}'}),Rules.hasProgress('drift',drift({runs:1})),Rules.hasProgress('minis',{[H+'best.pig']:'1'})],[true,true,true,true]);
  });
  await t('achievements count up honestly and stop at the goal',async()=>{
    const p=Object.fromEntries(Rules.progress('wheelie',wheelie({best:54.9,distance:12345,owned:[0,0,3],trip39:{done:{1:1,2:1,99:1},found:Object.fromEntries(Array.from({length:50},(_,i)=>[i+1,1]))}})).map(x=>[x.id,x]));
    t.same([p['wheelie-100'].now,p['wheelie-100'].done,p['wheelie-10km'].now,p['wheelie-10km'].done,p['wheelie-bikes'].now,p['wheelie-story'].now,p['wheelie-secrets-all'].done],[54,false,10,true,2,2,true]);
    t.ok(!Rules.progress('drift',drift({best:9000,total:1,runs:1})).some(x=>x.done),'a save that cannot be true wins something');for(const [slot,items] of [['wheelie',{'sfwl.save.2':'[]'}],['drift',{'portAzure.save.v3':'5'}],['pool24z',{'pool24z.save.1':'[7]'}],['username',{[H+'nameCollection']:'{}'}],['launcher',{[H+'recent']:'"x"'}],['minis',{}]]){t.same(Rules.won(slot,items),[],slot);t.ok(typeof Rules.summary(slot,items)==='string')}
  });
  await t('medals: three steps for eight games, fewer turns are better in Match Mix, and nothing for nothing',async()=>{
    t.same(Object.keys(Rules.MEDALS).sort(),[...Object.keys(Rules.TOP),'memory'].sort());
    for(const [g,l] of Object.entries(Rules.MEDALS)){const miss=g==='memory'?1:-1;t.same([l.map(n=>Rules.medal(g,n)),l.map(n=>Rules.medal(g,n+miss))],[[1,2,3],[0,1,2]],g);t.same([0,-5,undefined,NaN].map(n=>Rules.medal(g,n)),[0,0,0,0],g)}
    t.same([Rules.medal('chess',900),Rules.medal('toString',5)],[0,0]);
  });
  await t('mini game achievements: crowns from Chess and Four in a Row, a medal in all eight games, gold in three',async()=>{
    const crown=(g,...ids)=>({[H+g+'.save']:J({version:1,best:{},low:{},count:Object.fromEntries(ids.map(x=>['beat-'+x,2])),has:[],set:{}})}),won=o=>Rules.won('minis',o).filter(x=>/^(chess|four|mini)-/.test(x)),step=n=>Object.fromEntries(Object.entries(Rules.MEDALS).map(([g,l])=>[g==='memory'?H+'fewestTurns.memory':H+'best.'+g,String(l[n])])),some=(o,n)=>Object.fromEntries(Object.entries(o).slice(0,n));
    t.same([won(crown('chess','duck','pig')),won(crown('chess','rage')),won(crown('chess','shush')),won(crown('four','rage')),won(crown('four','shush'))],[[],['chess-hard'],['chess-hard'],[],['four-boss']]);
    t.same([won(some(step(0),7)),won(step(0)),won(some(step(2),2)),won(some(step(2),3)),won(step(2)).sort()],[[],['mini-medals'],[],['mini-gold'],['mini-gold','mini-medals']]);t.same(Rules.progress('minis',some(step(0),7)).find(x=>x.id==='mini-medals').now,7);
  });
  await t('build numbers are compared as numbers',async()=>{for(const [a,b,want] of [['2026.12.27.2','2026.12.27.1',true],['2026.12.27','2026.12.27.1',false],['2026.12.100','2026.12.99',true],['2027.1.1','2026.12.31',true],['2026.12.22','2026.12.22',false],['','2026.1.1',false],['x','1',false]])t.same(Rules.newerBuild(a,b),want,a+' > '+b)});
  process.exitCode=t.done()?1:0;
})();
