'use strict';
// pool24z: eight-ball rules, the computer players, Crazy points and coins. No browser needed.
const {suite,ROOT}=require('../driver.cjs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const src=f=>import(pathToFileURL(path.join(ROOT,'games/pool24z/src',f)).href);

(async()=>{
  const {Match,kind,facts}=await src('rules.js'),{Sim,cueSpeed,POTTED}=await src('physics.js'),{rack,respot,free,HEAD,FOOT,R,POCKETS}=await src('table.js'),{think,contextOf}=await src('ai.js'),{random}=await src('math.js'),{Save,payNormal,payCrazy,payBreaks,item,KEY,BACKUP}=await src('save.js'),{PAY,CHALLENGES,ITEMS,START}=await src('data.js');
  const T=suite('pool24z: rules, computer players and coins');
  // a made-up shot: hit(5), rail(5), pot(5, 2), scratch
  const shot=(...parts)=>{let t=0;return [{type:'cue',t:0,a:0,b:-1},...parts.map(p=>{t+=.1;const [type,a,b=0]=p;return {type,t,a,b,x:0,z:0}})]},hit=b=>['hit',0,b],rail=(b,r=0)=>['rail',b,r],pot=(b,k=0)=>['pot',b,k];
  const running=(over={})=>{const m=new Match({id:'t',rival:'regular'});m.breaking=false;m.hand=false;return Object.assign(m,over)};

  await T('the break: four balls to a cushion, a pot, a scratch, a weak one, and the 8',()=>{
    let m=new Match(),r=m.judge(shot(hit(1),rail(1),rail(2),rail(3),rail(4)));T.same([r.foul,r.keep,m.turn,m.open,m.breaking],[null,false,1,true,false],'fair break');
    m=new Match();r=m.judge(shot(hit(1),pot(3)));T.same([r.foul,r.keep,m.turn,m.group],[null,true,0,[null,null]],'a ball down keeps the turn, the table stays open');
    m=new Match();r=m.judge(shot(hit(1),rail(1),rail(1),rail(2),rail(3)));T.same([r.foul,m.offer,m.turn,m.breaking],['break','break',1,true],'three balls are not enough');
    m.choose(false);T.same([m.hand,m.breaking,m.turn],['any',false,1],'take it as it is');m=new Match();m.judge(shot(hit(1)));m.choose(true);T.same([m.hand,m.breaking,m.turn,m.starter,m.down],['kitchen',true,1,1,[]],'break again');
    m=new Match();r=m.judge(shot(hit(1),pot(4),pot(8),pot(0)));T.same([r.foul,r.respot,m.hand,m.turn,m.over,m.down],['scratch',[8],'any',1,false,[4]],'a scratch comes first, the 8 goes back');
    m=new Match();r=m.judge(shot(hit(1),pot(8)));T.same([r.foul,r.keep,r.respot,r.win],[null,true,[8],-1],'the 8 on the break is no win and no loss');
  });
  await T('the first ball after the break gives the groups, the earliest one if both drop',()=>{
    let m=running(),r=m.judge(shot(hit(3),pot(12),pot(3)));T.same([r.assigned,m.group,r.keep,m.turn],['stripe',['stripe','solid'],true,0]);
    m=running();r=m.judge(shot(hit(3),pot(3),pot(0)));T.same([r.foul,m.group,m.turn],['scratch',[null,null],1],'not on a foul');
    m=running();r=m.judge(shot(hit(8),rail(8)));T.same([r.foul,m.turn,m.hand],['wrong',1,'any'],'the 8 may not be first on an open table');
    m=running();r=m.judge(shot(hit(9),rail(9)));T.same([r.foul,m.turn],[null,1],'either group is fine');
  });
  await T('fouls: wrong ball, nothing hit, no cushion, scratch. Each gives ball in hand and one short sentence',()=>{
    for(const [log,why] of [[shot(hit(10),rail(10)),'wrong'],[shot(rail(0)),'miss'],[shot(hit(2)),'rail'],[shot(hit(2),rail(2),pot(0)),'scratch']]){const m=running({group:['solid','stripe'],open:false}),r=m.judge(log);T.same([r.foul,m.turn,m.hand,r.keep],[why,1,'any',false],why);T.ok(r.line.length>10&&r.line.length<90&&r.line.includes('Ball in hand'),r.line)}
    const m=running({group:['solid','stripe'],open:false});let r=m.judge(shot(hit(2),pot(11)));T.same([r.foul,m.turn,m.hand],[null,1,false],'only their ball: no foul, but the turn is over');r=m.judge(shot(hit(9),pot(9)));T.same([r.keep,m.turn],[true,1]);
  });
  await T('the 8: called pocket wins; too early, wrong pocket and foul lose; a miss goes on',()=>{
    const last=()=>running({group:['solid','stripe'],open:false,down:[1,2,3,4,5,6,7]});let m=last();T.same([m.onEight(0),m.legal(0)],[true,[8]]);
    let r=m.judge(shot(hit(8),pot(8,3)),3);T.same([r.win,m.over,m.wins],[0,true,[1,0]],'called');m=last();r=m.judge(shot(hit(8),pot(8,2)),3);T.same([r.win,m.wins],[1,[0,1]],'wrong pocket');
    m=last();r=m.judge(shot(hit(8),pot(8,3),pot(0)),3);T.same(r.win,1,'scratch with the 8');m=last();r=m.judge(shot(hit(9),pot(8,3)),3);T.same(r.win,1,'wrong ball first');m=last();r=m.judge(shot(hit(8),rail(8)),3);T.same([r.win,r.foul,m.turn],[-1,null,1],'missed');
    m=running({group:['solid','stripe'],open:false,down:[1,2,3,4,5,6]});r=m.judge(shot(hit(7),pot(7),pot(8,3)),3);T.same(r.win,1,'last ball and 8 in one shot is too early');m=running();r=m.judge(shot(hit(1),pot(8)));T.same(r.win,1,'open table');
  });
  await T('real shots in front of the judge: a bank, a kick, a ball that hangs over the pocket, a combination, and the 8 off a cushion',()=>{
    // Turns the cue a little at a time until the wanted thing happens on the real table
    const real=(balls,power,want)=>{const [,a,b]=balls[0],[,x,z]=balls[1];for(let k=0;k<1400;k++){const s=new Sim();for(const q of balls)s.put(...q);s.strike(Math.atan2(z-b,x-a)+(k%2?1:-1)*(k>>1)*.0022,cueSpeed(power),0,0);s.run(40);const f=facts(s.log);if(!f.scratch&&want(f))return {log:s.log,f}}throw Error('there is no such shot: '+want)};
    const mine=(o={})=>running({group:['solid','stripe'],open:false,...o}),fair=(log,text)=>{const m=mine(),r=m.judge(log);T.same([r.foul,r.keep,m.turn],[null,true,0],text)},off=b=>f=>f.first===b&&f.pots.length===1&&f.pots[0].ball===b&&f.pots[0].rails.length>0,bank=[[0,.6,.42],[5,.42,-.2]];
    const a=real(bank,.45,off(5));fair(a.log,'bank');T.same(a.f.banks,[5]);let m=running(),r=m.judge(a.log);T.same([r.foul,r.assigned,m.group],[null,'solid',['solid','stripe']],'a bank on an open table');m=running({group:['stripe','solid'],open:false});r=m.judge(a.log);T.same([r.foul,m.turn,m.hand],['wrong',1,'any'],'a beautiful bank of the wrong ball');
    fair(real([[0,-.5,.1],[3,.9,.45]],.5,f=>f.first===3&&f.cueRailsBefore.length>0&&f.pots.length===1).log,'the cue ball goes to a cushion first');fair(real([[0,1.0405,.4055],[2,1.2405,.6055]],.12,f=>f.first===2&&f.pots.length===1&&!f.railed.size).log,'a soft touch without any cushion');
    const two=b=>[[0,-.2,0],[b,.2,.1],[6,.5,.25]],through=b=>real(two(b),.45,f=>f.first===b&&f.pots.length===1&&f.pots[0].ball===6).log;fair(through(4),'combination');m=mine();r=m.judge(through(12));T.same([r.foul,m.turn,m.down],['wrong',1,[6]],'over a ball of the other player');
    const e=real([[0,.6,.42],[8,.42,-.2]],.45,off(8)),k=e.f.pots[0].pocket,last=()=>mine({down:[1,2,3,4,5,6,7]});T.same([last().judge(e.log,k).win,last().judge(e.log,(k+1)%6).win],[0,1],'the 8, called right and called wrong');return `off cushion ${a.f.pots[0].rails.join()} into the ${POCKETS[a.f.pots[0].pocket].name} pocket`;
  });
  await T('best of three: two racks win, the players take turns with the break, the coins count once for each rack',()=>{
    const m=new Match({id:'s',best:3}),win=p=>{m.breaking=false;m.turn=p;m.group=['solid','stripe'];m.down=p?[9,10,11,12,13,14,15]:[1,2,3,4,5,6,7];return m.judge(shot(hit(8),pot(8,1)),1)};
    win(0);T.same([m.over,m.wins],[false,[1,0]]);const a=m.rackId;m.next();T.same([m.turn,m.breaking,m.hand],[1,true,'kitchen']);win(1);T.same([m.over,m.wins],[false,[1,1]]);m.next();T.ok(a!==m.rackId);win(0);T.same([m.over,m.wins],[true,[2,1]]);
  });
  await T('a match can be stored in the middle and goes on exactly there',()=>{const m=running({group:['stripe','solid'],open:false,down:[9,3],by:{9:0},turn:1,shots:7,hand:'any'}),n=new Match(JSON.parse(JSON.stringify(m.save())));T.same(n.save(),m.save());T.same([n.legal(),n.left(0).length],[[1,2,4,5,6,7],6])});

  // Two computer players finish a whole rack with the real physics.
  const play=(a,b,seed)=>{
    const m=new Match({id:'ai'+seed,rival:b}),s=new Sim(),rnd=random(seed);let fouls=0,shots=0,bih=0;const set=()=>{for(let i=0;i<16;i++)s.take(i);s.put(0,HEAD,0);for(const q of rack(seed+m.rack*7+m.shots))s.put(q.id,q.x,q.z)};set();
    while(m.winner<0&&shots<160){
      const g=think(s,contextOf(m),m.turn?b:a,rnd);let q;do q=g.next();while(!q.done);const p=q.value;
      if(p.place){T.ok(m.hand,'moved the cue ball without ball in hand');T.ok(free(s,p.place[0],p.place[1],{kitchen:m.hand==='kitchen'}),'placed the cue ball where it is not allowed');s.put(0,...p.place);bih++}else T.ok(s.on(0),'no cue ball on the table');
      T.ok([p.angle,p.power,p.side,p.up].every(Number.isFinite)&&p.power>0&&p.power<=1,'a strange shot');s.strike(p.angle,cueSpeed(p.power),p.side,p.up);T.ok(s.run(40),'the balls did not stop');shots++;
      const r=m.judge(s.log,p.pocket);if(r.foul)fouls++;for(const e of r.respot)s.put(e,...respot(s,e));if(r.cue&&!s.on(0))s.put(0,HEAD,0);if(m.offer){m.choose(false)}
      for(let i=1;i<16;i++)if(m.winner<0)T.same(s.state[i]===POTTED,m.down.includes(i),'ball '+i+' is counted wrong');
    }
    return {winner:m.winner,shots,fouls,bih};
  };
  await T('a whole rack against each level, start to finish, always by the rules',()=>{const out=[];for(const l of ['rookie','regular','expert']){const r=play('regular',l,5);T.ok(r.winner>=0,l+' never finished');out.push(l+' '+r.shots+' shots')}return out.join(', ')});
  await T('Expert beats Regular, Regular beats Rookie',()=>{let e=0,g=0;const n=8;for(let i=0;i<n;i++){e+=play('regular','expert',100+i).winner;g+=play('rookie','regular',200+i).winner}T.ok(e>n/2&&g>n/2,`Expert won ${e} of ${n}, Regular ${g} of ${n}`);return `Expert won ${e} of ${n} against Regular, Regular ${g} of ${n} against Rookie`});

  await T('what a rack, a run and three breaks pay',()=>{
    const sum=l=>l.reduce((s,x)=>s+x.coins,0);T.same(['rookie','regular','expert'].map(rival=>sum(payNormal({rival,won:true}))),[100,100,100],'a win in Normal');T.same([sum(payNormal({won:false,shots:12})),sum(payNormal({won:false,shots:3})),sum(payNormal({won:true,perfect:true})),sum(payNormal({won:false,shots:12,perfect:true}))],[25,0,125,50],'a loss, a loss on purpose, and the perfect break');
    T.same([sum(payNormal({won:true},PAY.china)),sum(payNormal({won:false,shots:12},PAY.china)),sum(payNormal({won:true,perfect:true},PAY.china))],[200,25,225],'China Mode');
    T.same([sum(payCrazy({points:0})),sum(payCrazy({points:749})),sum(payCrazy({points:PAY.crazy.goal})),sum(payCrazy({points:10,cleared:true}))],[0,25,150,150]);T.same([sum(payBreaks({hits:0,skill:900})),sum(payBreaks({hits:3,skill:1000})),sum(payBreaks({hits:1,skill:99999}))],[0,50,40],'the Break Show');
  });
  const store=()=>{const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),m}};
  await T('buying: enough coins, once, stays bought after a reload; the same payout never comes twice',()=>{
    const st=store();let s=new Save(st);T.same([s.data.coins,s.buy('rooms','hangar'),s.buy('balls','classic'),s.buy('cues','chalkblue'),s.buy('balls','nope')],[100,'poor','owned','earned','unknown']);
    T.same(s.pay('m1.0',[{text:'x',coins:170}]).total,170);T.same([s.pay('m1.0',[{text:'x',coins:170}]).paid,s.data.coins],[false,270],'paid once');T.same([s.buy('balls','seaglass'),s.data.coins,s.buy('balls','seaglass'),s.data.coins],['ok',195,'owned',195]);
    T.same([s.equip('balls','seaglass'),s.equip('rooms','reef')],[true,false]);s=new Save(st);T.same([s.data.coins,s.data.gear.balls,s.data.gear.room,s.pay('m1.0',[{coins:5}]).paid],[195,'seaglass','bay',false],'after a reload');
  });
  await T('a broken save falls back to the one before, a newer one is left alone, and strange values are repaired',()=>{
    const st=store();let s=new Save(st);s.pay('a',[{coins:50}]);s.pay('b',[{coins:50}]);st.setItem(KEY,'{broken');s=new Save(st);T.same([s.from,s.data.coins],['backup',150]);
    const st2=store();st2.setItem(KEY,JSON.stringify({v:99,coins:7777}));s=new Save(st2);s.pay('c',[{coins:5}]);T.same([s.newer,JSON.parse(st2.getItem(KEY)).coins],[true,7777],'the newer save is untouched');
    const st3=store();st3.setItem(KEY,JSON.stringify({v:1,coins:-50,gear:{balls:'space',room:'x'},owned:{balls:['space','hack',5]},settings:{music:'loud',captions:false},secrets:{3:1,99:1}}));s=new Save(st3);T.same([s.data.coins,s.data.gear.balls,s.data.gear.room,s.data.owned.balls,s.data.settings.captions,s.found],[0,'space','bay',['classic','space'],false,1]);
    const none=new Save(null);none.pay('z',[{coins:5}]);T.same([none.works,none.data.coins],[false,105],'without storage it still plays');
  });
  await T('copying a save to another computer works, a damaged text is refused',()=>{const a=new Save(store());a.pay('q',[{coins:900}]);a.buy('rooms','hangar');const t=a.export(),b=new Save(store());T.ok(!b.import(t.slice(0,-3)+'abc'));T.ok(!b.import('hello'));T.ok(b.import(' '+t.slice(0,40)+'\n'+t.slice(40)));T.same([b.data.coins,b.owns('rooms','hangar'),b.pay('q',[{coins:900}]).paid],[560,true,false])});
  await T('thirty secrets pay 25 once each; the last one brings the After Hours cue',()=>{const s=new Save(store()),marks=[];for(let i=1;i<=30;i++){const r=s.secret(i);if(r.mark)marks.push(r.mark);T.same(s.secret(i),null)}T.same([marks,s.found,s.data.coins,s.owns('cues','afterhours')],[[10,20,30],30,100+750,true])});
  await T('three challenges a day, one of each size, the same all day, collected once',()=>{
    let day='2026-12-28';const s=new Save(store(),{day:()=>day}),ids=s.today().map(c=>c.id);T.same(s.today().map(c=>CHALLENGES.find(q=>q.id===c.id).coins),[50,75,100]);const q=CHALLENGES.find(c=>c.id===ids[0]);
    T.same(s.collect(ids[0]),0,'not finished yet');for(let i=0;i<q.goal;i++)s.track(q.on,1,'k'+i);const before=s.data.coins;T.same([s.collect(ids[0]),s.collect(ids[0]),s.data.coins-before],[50,0,50]);day='2026-12-29';T.ok(s.today().every(c=>c.have===0&&!c.got),'a new day');const seen=new Set();for(let d=0;d<60;d++){day='d'+d;s.today().forEach(c=>seen.add(c.id))}T.ok(seen.size===CHALLENGES.length,'every challenge comes up some day: '+seen.size);
  });
  await T('prices are inside of the ranges from the description, and nothing costs more than before',()=>{
    const P=k=>ITEMS[k].map(i=>i.price).filter(p=>p),within=(l,...r)=>l.forEach(p=>T.ok(r.some(([a,b])=>p>=a&&p<=b),l.join()+': '+p));within(P('cues'),[25,100],[150,300],[500,1000]);within(P('balls'),[50,300]);within(P('cloth'),[25,100]);for(const k of ['tables','pockets','lights','decals'])within(P(k),[100,500]);within(P('effects'),[100,750]);
    const old={balls:{seaglass:250,candy:450,metallic:650,marble:900,clear:1200,porcelain:1600,space:2200},rooms:{garage:400,train:750,hangar:1100,shanghai:1500,reef:2100,lunar:3000}};for(const k in old)for(const id in old[k]){const i=item(k,id);if(i)T.ok((i.price||0)<=old[k][id]*.41,`${id}: ${i.price} was ${old[k][id]}`)}
    T.same([START.coins+START.gift,PAY.normal.win,PAY.crazy.win,PAY.china.win,PAY.normal.loss,PAY.crazy.loss,PAY.china.loss,PAY.normal.perfect,PAY.tutorial,PAY.login],[250,100,150,200,25,25,25,25,100,50])});
  process.exitCode=T.done()?1:0;
})();
