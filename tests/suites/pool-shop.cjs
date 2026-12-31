'use strict';
// pool24z: the Shop and the Locker. Trying things on, paying, too few coins, wearing, sets and pins, all of it after a reload too.
// And the promise behind it: nothing you can buy changes a shot.
const {table,rich,suite,sleep,ALL}=require('../pool24z.cjs');
const SPOT={balls:'balls',cues:'cue',cloth:'cloth',rooms:'room'},TABS=Object.keys(SPOT),fmt=n=>n.toLocaleString('en-US');

(async()=>{
  const T=suite('pool24z: Shop, Locker and rooms'),J=JSON.stringify,[g,r]=await Promise.all([table(),table()]);
  const go=async(g,where='shop')=>{await g.press(`[data-id="${where}"]`,60);await g.until(`S.where==='${where}'&&A.ui.loadBox.hidden`);await sleep(150)},home=async g=>{await g.press('[aria-label="Back"]',60);await g.until("A.ui.name==='home'")};
  const shelf=(g,tab)=>g.press(`[data-k="t-${tab}"]`,120),pick=async(g,tab,id)=>{await shelf(g,tab);await g.press(`[data-k="i-${id}"]`,60);await g.until(`A.ui.loadBox.hidden&&A.worn.${SPOT[tab]}==='${id}'`);await sleep(60)},yes=(g,text='Buy')=>g.press({sel:'#modal button',text},60);
  const mine=g=>g.get('[A.data.coins,A.data.gear,A.data.owned,A.data.pin]'),about=g=>g.text('.about');

  const counter=async()=>{
    await T('the shelves: every name, the exact prices of the plan, and what is yours',async()=>{
      await g.start(rich({coins:100,owned:{}}));await go(g);const plan={balls:[0,250,450,650,900,1200,1600,2200],cues:[0,null,200,350,600,950,1400,2000,null],cloth:[0,0,150,150,150,150],rooms:[0,400,750,1100,1500,2100,3000]},names=await g.get("Object.fromEntries(Object.entries(INSIDE.get('data.js').ITEMS).map(([k,l])=>[k,l.map(i=>i.name)]))");
      for(const tab of TABS){await shelf(g,tab);const l=await g.get("[...document.querySelectorAll('.good')].map(e=>[e.querySelector('b').textContent,e.querySelector('.st').textContent.trim()])");T.same(l,plan[tab].map((p,n)=>[names[tab][n],n===0?'In use':p===0?'Yours':p===null?'Earned':fmt(p)]),tab)}return Object.values(plan).flat().length+' things'});
    await T('trying on is free: four new things at once on the table, too few coins to buy, and the save stays as it is',async()=>{
      const was=await mine(g);for(const [k,id] of [['balls','neon'],['cues','jade'],['cloth','violet'],['rooms','lunar']]){await pick(g,k,id);const price=await g.get(`INSIDE.get('save.js').item('${k}','${id}').price`);T.ok((await about(g)).includes(`You need ${fmt(price-100)} more`),await about(g));T.ok(!await g.has('[data-k="b-Buy"]'),'a Buy button that cannot work');T.same(await g.get(`A.save.buy('${k}','${id}')`),'poor');T.ok(!await g.has('[data-k="b-Equip"]'))}
      await p1('shop-try');T.same(await g.get('A.worn'),{balls:'neon',cue:'jade',cloth:'violet',room:'lunar'});T.ok((await g.text('.mixing')).includes('Neon Circuit, Jade Spiral, Violet, Lunar Club'));T.same(await mine(g),was);T.ok(!await g.has('[data-k="all"]'),'things that are not yours can be put on');
      await home(g);await g.until("A.worn.room==='bay'&&A.worn.balls==='classic'&&A.worn.cloth==='green'");T.same(await mine(g),was)});
    await T('buying: it asks first, takes the exact price, and a double click pays once',async()=>{
      await g.start(rich({coins:1000,owned:{}}));await go(g);let left=1000;
      for(const [k,id,price] of [['balls','seaglass',250],['cues','rosewood',200],['cloth','red',150],['rooms','garage',400]]){
        await pick(g,k,id);await g.press('[data-k="b-Buy"]');T.ok((await g.text('#modal')).includes(`${price} coins. You have ${fmt(left)}, so ${left-price} are left.`),await g.text('#modal'));await yes(g,'Not now');T.same([await g.get('A.data.coins'),await g.get(`A.save.owns('${k}','${id}')`)],[left,false]);
        await g.run("const b=document.querySelector('[data-k=\"b-Buy\"]');b.click();b.click()");await sleep(40);T.same(await g.get("document.querySelectorAll('#modal .box').length"),1);const [x,y]=await g.place({sel:'#modal button',text:'Buy'});await g.mouse(x,y,{hold:5});await g.mouse(x,y,{hold:5});await sleep(60);left-=price;
        const s=await g.save();T.same([await g.get('A.data.coins'),s.coins,s.owned[k].filter(v=>v===id).length],[left,left,1],id);T.ok(await g.has('[data-k="b-Equip"]'));T.ok(!await g.has('[data-k="b-Buy"]'));T.same([await g.get(`A.save.buy('${k}','${id}')`),await g.get('A.data.coins')],['owned',left])}
      T.same(left,0)});
    await T('putting on: all together, one by one, still there after a reload, and in the next match',async()=>{
      const want={balls:'seaglass',cue:'rosewood',cloth:'red',room:'garage'};T.ok((await mine(g))[1].balls==='classic','bought is not worn yet');await g.press('[data-k="all"]');T.same(await g.get('A.data.gear'),want);await g.reload();await g.until("A.worn.room==='garage'");T.same([await g.get('A.data.gear'),await g.get('A.worn')],[want,want]);
      await g.mode('normal',{rival:'rookie'});await g.until("y.phase==='place'");await sleep(700);await g.press({text:'Place the cue ball here'},300);await g.until("y.phase==='aim'&&!document.querySelector('.shoot').disabled");T.same([await g.get('y.cueId'),await g.get('A.worn'),await g.get('A.room.id||A.worn.room')],['rosewood',want,'garage']);await p1('shop-worn');await g.press('.shoot');await g.until("y.phase==='roll'");
      await g.mode('practice');await g.run("A.home()");await g.until("A.ui.name==='home'");await go(g,'locker');await pick(g,'balls','classic');await g.press('[data-k="b-Equip"]');T.same((await g.save()).gear,{...want,balls:'classic'});T.ok((await about(g)).includes('Equipped'))});
    await T('Locker: only what is yours, and three sets with names',async()=>{
      for(const tab of TABS){await shelf(g,tab);T.same(await g.get("[...document.querySelectorAll('.goods .good')].map(e=>e.dataset.k.slice(2))"),await g.get(`INSIDE.get('data.js').ITEMS.${tab}.map(i=>i.id).filter(i=>A.data.owned.${tab}.includes(i))`),tab)}
      await shelf(g,'sets');T.ok(!await g.has('[data-k="g0"]'),'an empty set cannot be worn');await g.press('[data-k="n0"]');await g.p.key('a',{modifiers:2});await g.type('Rusty');await g.p.key('Tab');await g.press('[data-k="s0"]');const one=await g.get('A.data.gear');
      await pick(g,'cloth','blue');await g.press('[data-k="b-Equip"]');await pick(g,'cues','maple');await g.press('[data-k="b-Equip"]');await shelf(g,'sets');await g.press('[data-k="s2"]');const two=await g.get('A.data.gear');T.ok(J(one)!==J(two));await g.press('[data-k="g0"]');T.same(await g.get('A.data.gear'),one);
      await g.reload();T.same((await g.get('A.data.sets')),[{name:'Rusty',gear:one},{name:'Loadout 2',gear:null},{name:'Loadout 3',gear:two}]);await go(g,'locker');await shelf(g,'sets');await p1('shop-sets');await g.press('[data-k="g2"]');await g.until("A.worn.cloth==='blue'");T.same(await g.get('A.data.gear'),two)});
    await T('a pin shows what is missing, on the Challenges page too, and is gone once the thing is yours',async()=>{
      await g.start(rich({coins:100,owned:{}}));await go(g);await pick(g,'cues','carbon');await g.press('[data-k="b-Pin"]');T.ok((await g.text('#line')).includes('250 coins to go'));await g.reload();T.same(await g.get('A.data.pin'),'cues:carbon');await g.press('[data-id="challenges"]',150);const t=await g.text('#screen');T.ok(t.includes('Carbon Ice')&&t.includes('250'),t);
      await g.run("A.data.coins=350;A.save.write();A.home()");await go(g);await pick(g,'cues','carbon');await g.press('[data-k="b-Buy"]');await yes(g);T.same(await g.get('[A.data.coins,A.data.pin]'),[0,null])});
    await T('earned things are not for sale: the tutorial cue and the secret cue say how to get them',async()=>{
      for(const [id,how] of [['chalkblue','Finish all six lessons'],['afterhours','Find all 30 secrets']]){await pick(g,'cues',id);T.ok((await about(g)).includes('Not for sale. '+how));T.ok(!await g.has('[data-k="b-Buy"]')&&!await g.has('[data-k="b-Equip"]')&&!await g.has('[data-k="b-Pin"]'));T.same([await g.get(`A.save.buy('cues','${id}')`),await g.get(`A.save.equip('cues','${id}')`)],['earned',false])}});
    await T('with the keyboard alone: from the title to a new cloth on the table',async()=>{
      await g.start(rich({coins:200,owned:{}}));const at=()=>g.get("document.activeElement.dataset.id||document.activeElement.dataset.k||document.activeElement.textContent"),to=async(name,key='Tab')=>{for(let i=0;i<60;i++){if(await at()===name)return;await g.p.key(key);await sleep(20)}throw Error(`${name} cannot be reached with ${key}, stuck at ${await at()}`)};
      await to('shop','ArrowDown');await g.p.key('Enter');await g.until("S.where==='shop'");await sleep(200);await to('t-cloth');await g.p.key('Enter');await sleep(150);await to('i-graphite');await g.p.key('Enter');await sleep(200);await to('b-Buy');await g.p.key('Enter');await sleep(100);T.same(await at(),'Buy','the question has the focus');await g.p.key('Enter');await sleep(120);T.same(await g.get('A.data.coins'),50);T.same(await at(),'b-Equip');await g.p.key('Enter');await sleep(100);T.same(await g.get('A.data.gear.cloth'),'graphite');await g.p.key('Escape');await g.until("A.ui.name==='home'")});
    await T('nothing covered, cut off or too small, on any shelf, from a phone to a big screen',async()=>{
      await g.start(rich({coins:900}));const bad=[];let n=0;for(const where of ['shop','locker']){await go(g,where);for(const [w,h] of [[1366,768],[1920,1080],[1024,600],[800,480],[420,820]]){await g.size(w,h);for(const tab of [...TABS,...(where==='locker'?['sets']:[])]){await shelf(g,tab);const l=await g.look();n+=l.names.length;bad.push(...l.bad.map(b=>`${where} ${tab} ${w}x${h}: ${b}`));if(tab==='cues'||tab==='sets')await p1(`shop-${where}-${tab}-${w}`)}}await g.size(1366,768);await home(g)}T.same(bad,[]);return n+' controls'});
    await T('no errors in the console, Shop',()=>T.same(g.p.problems,[]));
  };
  const p1=name=>g.p.shot(name);

  const rooms=async()=>{
    await T('all seven rooms can be looked at for free, with a list of things that gives nothing away',async()=>{
      await r.start(rich({coins:100,owned:{}}));await go(r);await shelf(r,'rooms');let n=0;for(const id of ALL){await pick(r,'rooms',id);await r.press('[data-k="b-Look"]',250);const l=await r.get("[...document.querySelectorAll('.look')].map(e=>e.textContent.trim())");T.ok(l.length>=4,id+': '+l);T.ok(!/secret|click|tap|press|times|hold/i.test(l.join()),id+' gives something away: '+l);
        for(let i=0;i<l.length;i++){await r.press({sel:'.look',at:i},90);n++}await r.p.shot('visit-'+id);T.same((await r.look()).bad,[],id);await r.press('[aria-label="Back"]',150);await r.until("A.ui.name==='shop'")}T.same(await r.get('[A.data.coins,A.data.owned.rooms]'),[100+25*await r.get('A.save.found'),['bay']]);return n+' things'});
    await T('nothing you buy changes a shot: the same break ends the same with every ball set, cue, cloth and room',async()=>{
      const [B,C,L]=await r.get("['balls','cues','cloth'].map(k=>INSIDE.get('data.js').ITEMS[k].map(i=>i.id))"),end=new Set();for(let i=0;i<9;i++){await r.run(`A.data.gear={balls:'${B[i%8]}',cue:'${C[i]}',cloth:'${L[i%6]}',room:'${ALL[i%7]}'}`);await r.mode('normal',{rival:'expert'});await r.hold();await r.run("S.queue.length=0;y.lay([{id:0,x:-.635,z:0},...INSIDE.get('table.js').rack(4)],4);S.turn()");await r.run('y.move(-.66,.05);y.confirm();y.angle=.013;y.spin(.12,-.2);y.shoot(.97)');await r.quick("!['stroke','roll'].includes(y.phase)",60,1/30);end.add(await r.get('JSON.stringify([...y.sim.x,...y.sim.z,...y.sim.state,...y.sim.r])'));await r.go()}T.same(end.size,1);return '9 mixes'});
    await T('no errors in the console, rooms',()=>T.same(r.p.problems,[]));
  };
  await Promise.all([counter(),rooms()]);await Promise.all([g.close(),r.close()]);process.exitCode=T.done()?1:0;
})().catch(e=>{console.log('FAIL  '+(e.stack||e));process.exit(1)});
