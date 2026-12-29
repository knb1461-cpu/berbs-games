'use strict';
// Roll a Username in the page: open for everybody, old names stay, the old code still counts, and the duel for two.
const {launch,sleep,suite,BASE}=require('../driver.cjs'),{source}=require('../server.cjs');
const CODE=/const BETA='([^']+)'/.exec(source('games/username/game.js'))[1],H='berbs.games.';
const get=k=>"JSON.parse(localStorage.getItem('"+H+k+"')||'null')",text=sel=>"document.querySelector('"+sel+"').textContent",ready="!document.querySelector('#hero').classList.contains('is-rolling')&&!document.querySelector('.roll-show:not(.is-gone)')";
// Dice for the test. "nothing": only Common names. "best": the best there is.
const DICE={nothing:'.99999',best:'.0000001'},dice=(p,k)=>p.eval(k?"window.__dice=window.__dice||Math.random;Math.random=()=>"+DICE[k]+";1":"Math.random=window.__dice||Math.random;1");
(async()=>{const b=await launch(),t=suite('Roll a Username');try{
  // A page of its own with the given saves already there.
  const open=async(saves={},size=[1366,768],phone=false)=>{
    const p=await b.open(BASE+'?u='+Math.random().toString(36).slice(2)+'#/settings',size);if(phone)await p.size(...size,true);
    await p.eval('localStorage.clear();for(const [k,v] of Object.entries('+JSON.stringify(saves)+'))localStorage.setItem("'+H+'"+k,JSON.stringify(v));location.hash="#username";1');await p.eval('location.reload();1');await sleep(300);
    await p.until("document.readyState==='complete'&&!!document.querySelector('#roll')");return p;
  };
  const roll=async p=>{await p.until(ready);await p.eval("document.querySelector('#roll').click();1");await p.until(ready)};

  await t('anybody can roll: the letters turn into a name, it is counted, kept, worn and still there after a reload',async()=>{
    const p=await open();t.same(await p.eval("[!!document.querySelector('#invite'),document.querySelector('#keep').disabled]"),[false,true]);t.ok(/nobody yet/.test(await p.eval(text('#equipped'))));
    await p.key(' ');await p.until("document.querySelector('#hero').classList.contains('is-rolling')");await p.until(ready);
    const name=(await p.eval(text('#nameResult'))).slice(1);t.ok(/^[A-Za-z0-9_]{1,32}$/.test(name),name);t.same((await p.eval(get('username.save'))).count.rolls,1);t.ok((await p.eval(get('username.save'))).has.length>0,'no word found');
    await p.key('k');t.same((await p.eval(get('nameCollection'))).map(v=>v.name),[name]);t.same(await p.eval(get('equippedName')),name);t.same(await p.eval("[document.querySelector('#keep').disabled,document.querySelector('#keep').textContent]"),[true,'Kept']);
    await p.eval('location.reload();1');await sleep(300);await p.until("document.readyState==='complete'&&!!document.querySelector('#roll')");t.same(await p.eval("[...document.querySelectorAll('#nameList [data-equip]')].map(x=>x.dataset.equip)"),[name]);t.ok((await p.eval(text('#equipped'))).includes(name));t.same(p.problems,[]);await p.close();
  });
  await t('names from the first beta stay exactly as they were, and their owner gets the extra luck without any code',async()=>{
    const old=[{name:'TurboDuck482',tier:0},{name:'Quack',tier:5},{name:'OGGecko',tier:4}],p=await open({nameCollection:old,equippedName:'Quack'});
    t.same(await p.eval(get('nameCollection')),old);t.same(await p.eval(get('equippedName')),'Quack');const s=await p.eval(get('username.save'));t.same(s.has.slice().sort(),['a-turbo','b-duck','b-gecko','beta','c-quack']);t.ok(/x1\.12/.test(await p.eval(text('#luck'))),await p.eval(text('#luck')));
    await p.eval("document.querySelector('[data-tab=album]').click();1");t.same(await p.eval("[!!document.querySelector('#codeBox'),[...document.querySelectorAll('.album b')].map(x=>x.textContent).sort().join()]"),[false,'Duck,Gecko,Quack,Turbo']);t.same(p.problems,[]);await p.close();
  });
  await t('the old code: a wrong one does nothing, the right one gives 10 % more luck, once',async()=>{
    const p=await open();await p.eval("document.querySelector('[data-tab=album]').click();document.querySelector('#codeField').focus();1");await p.type('nope');await p.key('Enter');await p.until("/does nothing/.test("+text('#roundNote')+")");t.same(await p.eval(get('username.save')),null);
    await p.eval("document.querySelector('#codeField').value='';document.querySelector('#codeField').focus();1");await p.type(CODE);await p.key('Enter');await p.until("!document.querySelector('#codeBox')");t.ok(/x1\.10/.test(await p.eval(text('#luck'))));t.same((await p.eval(get('username.save'))).has,['beta']);t.same(p.problems,[]);await p.close();
  });
  await t('a big one gets its show, and the finish is saved with the name and worn on the player card',async()=>{
    const p=await open();await dice(p,'best');await p.eval("document.querySelector('#roll').click();1");await p.until("!!document.querySelector('.roll-show')");t.same(await p.eval("document.querySelector('.roll-show b').textContent"),'Glitch Mythic');await p.shot('username-show');
    await sleep(300);await p.key(' ');await p.until(ready);await p.eval("document.querySelector('#keep').click();1");t.same(await p.eval(get('nameCollection')),[{name:'Berb',tier:5,fx:4}]);t.same((await p.eval(get('username.save'))).best.rarest,200000);
    await p.eval("location.hash='#/profile';location.reload();1");await sleep(300);await p.until("document.readyState==='complete'&&!!document.querySelector('#idCard .rolled')");t.same(await p.eval("[document.querySelector('#bigName').textContent,document.querySelector('#idCard .uname').className]"),['@Berb','uname fx-glitch']);t.same(await p.eval("document.querySelector('#idCard .rolled').textContent"),'Mythic · Glitch');await p.shot('username-card');
    // With a name of their own, the rolled one moves to the tag. (The first key would only skip the loading screen.)
    await p.until("!document.querySelector('#boot')");await p.eval("document.querySelector('#nameBox').focus();1");await p.type('Tester');await p.until("document.querySelector('#bigName').textContent==='Tester'");t.same(await p.eval("(()=>{const u=document.querySelector('#idCard .rolled .uname');return [u.textContent,u.className]})()"),['@Berb','uname fx-glitch']);t.same(p.problems,[]);await p.close();
  });
  await t('nobody waits forever: roll 90 without a Legendary is one, and the waiting is remembered',async()=>{
    const p=await open({'username.save':{version:1,best:{},low:{},count:{rolls:88},has:[],set:{dry4:88,dry5:88,fast:true}}});await dice(p,'nothing');await roll(p);t.same(await p.eval("document.querySelector('#hero').dataset.tier"),'0');t.same((await p.eval(get('username.save'))).set.dry4,89);
    await roll(p);t.same(await p.eval("document.querySelector('#hero').dataset.tier"),'4');const s=await p.eval(get('username.save'));t.same([s.set.dry4,s.set.dry5,s.count.t4],[0,90,1]);t.same(p.problems,[]);await p.close();
  });
  await t('auto rolls by itself, keeps what it was told to keep, and never throws a big one away',async()=>{
    const p=await open({'username.save':{version:1,best:{},low:{},count:{rolls:3},has:[],set:{fast:true}}});await p.eval("const s=document.querySelector('#keepRule');s.value='4';s.dispatchEvent(new Event('change',{bubbles:true}));1");t.same((await p.eval(get('username.save'))).set.keep,4);
    await dice(p,'nothing');await p.eval("document.querySelector('#auto').click();1");await p.until(get('username.save')+'.count.rolls>6');t.same(await p.eval(get('nameCollection')),null);await dice(p,'best');await p.until('('+get('nameCollection')+'||[]).length===1');await dice(p,'nothing');const n=(await p.eval(get('username.save'))).count.rolls;await p.until(get('username.save')+'.count.rolls>'+(n+1));
    // Told to keep nothing, it stops at a big one instead.
    await p.eval("const q=document.querySelector('#keepRule');q.value='0';q.dispatchEvent(new Event('change',{bubbles:true}));1");await dice(p,'best');await p.until("document.querySelector('#auto').getAttribute('aria-pressed')==='false'");await p.until(ready);t.same(await p.eval("[document.querySelector('#hero').dataset.tier,"+text('#keep')+"]"),['5','Kept']);t.same(p.problems,[]);await p.close();
  });
  await t('leaving in the middle of a roll loses nothing that would have been kept',async()=>{
    const p=await open({'username.save':{version:1,best:{},low:{},count:{rolls:3},has:[],set:{keep:3}}});await dice(p,'best');await p.eval("document.querySelector('#roll').click();1");await p.until("document.querySelector('#hero').classList.contains('is-rolling')");
    await p.eval("document.querySelector('#leaveGame').click();1");await p.until("!document.body.classList.contains('gaming')||false").catch(()=>{});
    const home=p.closed?await b.open(BASE+'#/settings'):p;t.same(await home.eval(get('nameCollection')),[{name:'Berb',tier:5,fx:4}]);t.same((await home.eval(get('username.save'))).count.rolls,4);await home.close();
  });
  await t('the collection: wear another name, sort, and letting go of one asks first',async()=>{
    const p=await open({nameCollection:[{name:'Zebra1',tier:0},{name:'Apple2',tier:3},{name:'Mango3',tier:1}],equippedName:'Zebra1'}),order=()=>p.eval("[...document.querySelectorAll('[data-equip]')].map(x=>x.dataset.equip)");
    t.same(await order(),['Zebra1','Apple2','Mango3']);await p.click('[data-sort=rare]');t.same(await order(),['Apple2','Mango3','Zebra1']);await p.click('[data-sort=abc]');t.same(await order(),['Apple2','Mango3','Zebra1']);await p.click('[data-equip=Mango3]');t.same(await p.eval(get('equippedName')),'Mango3');
    await p.click('[data-drop=Mango3]');t.same((await p.eval(get('nameCollection'))).length,3);await p.until("/Sure/.test(document.querySelector('[data-drop=Mango3]').textContent)");await p.eval("document.querySelector('[data-drop=Mango3]').click();1");t.same((await p.eval(get('nameCollection'))).map(v=>v.name),['Zebra1','Apple2']);t.same(await p.eval(get('equippedName')),'');t.same(p.problems,[]);await p.close();
  });
  await t('a full collection of 200 makes room by itself, and the name you wear is safe',async()=>{
    const full=[...Array.from({length:199},(_,i)=>({name:'Old'+i,tier:i%2})),{name:'Worn',tier:0}],p=await open({nameCollection:full,equippedName:'Worn','username.save':{version:1,best:{},low:{},count:{rolls:3},has:['beta'],set:{fast:true}}});
    await roll(p);await p.eval("document.querySelector('#keep').click();1");const now=await p.eval(get('nameCollection'));t.same(now.length,200);t.ok(now.some(v=>v.name==='Worn')&&!now.some(v=>v.name==='Old198'),'the wrong one had to go');t.ok(/had to go/.test(await p.eval(text('#roundNote'))));t.same(p.problems,[]);await p.close();
  });
  await t('2 players: any WASD key rolls for player 1, any arrow for player 2, the rarer name wins, first to three',async()=>{
    const p=await open();await p.click('#pair');await p.until("!!document.querySelector('#duelRoll1')");t.same(await p.eval("[...document.querySelectorAll('.duel-side kbd')].map(x=>x.textContent).join('')"),'WASD↑←↓→');
    const wins=()=>p.eval("[0,1].map(i=>document.querySelectorAll('#wins'+i+' .on').length)"),side=i=>p.eval("document.querySelector('#duelHero"+i+"').dataset.tier");
    // Player 1 always gets the best there is, player 2 never anything. One key each, a different one every round.
    for(const [n,a,c] of [[1,'w','ArrowUp'],[2,'a','ArrowLeft'],[3,'d','ArrowDown']]){
      await p.until("/Round "+n+"/.test("+text('#duelTitle')+")");await dice(p,'best');await p.key(a);await dice(p,'nothing');await p.key(c);await p.until("document.querySelector('#duelHero0').dataset.tier!==''&&document.querySelector('#duelHero1').dataset.tier!==''");t.same([await side(0),await side(1)],['5','0']);
      if(n===1){await p.shot('username-duel');await p.key('ArrowRight');await p.until("/2 left/.test(document.querySelector('#duelRoll1').textContent)")}   // a re-roll
      await p.until('document.querySelectorAll("#wins0 .on").length==='+n);t.same(await wins(),[n,0]);
    }
    await p.until("/Player 1 wins 3 : 0/.test("+text('#duelTitle')+")");await p.click('#duelKeep');t.same((await p.eval(get('nameCollection'))).map(v=>v.name),['Berb']);t.same((await p.eval(get('username.save'))).count,{duels:1},'a duel does not count as rolling');
    await p.click('#duelAgain');await p.until("/Round 1/.test("+text('#duelTitle')+")");t.same(await wins(),[0,0]);await p.key('Escape');await p.until("document.querySelector('#duelBox').hidden&&!document.querySelector('#lobby').hidden");t.same(p.problems,[]);await p.close();
  });
  await t('on a phone everything fits, and the duel seats two people across from each other',async()=>{
    const p=await open({nameCollection:[{name:'ElectricRaccoon482',tier:0},{name:'xElectricRaccoonx',tier:3,fx:3}],equippedName:'xElectricRaccoonx'},[360,740],true),fits=async()=>t.same(await p.eval("[document.documentElement.scrollWidth<=innerWidth,[...document.querySelectorAll('#rollGame button,#rollGame select')].filter(x=>x.offsetParent).filter(x=>{const r=x.getBoundingClientRect();return r.left<0||r.right>innerWidth+1}).length]"),[true,0]);
    for(const tab of ['names','album','odds']){await p.eval("document.querySelector('[data-tab="+tab+"]').click();1");await fits()}
    await p.eval("document.querySelector('#pair').click();1");await p.until("!!document.querySelector('#duelRoll1')");await fits();t.ok(/matrix\(-1/.test(await p.eval("getComputedStyle(document.querySelector('.duel-side')).transform")),'player 1 is not turned around');await p.click('#duelRoll0');await p.click('#duelRoll1');await p.until("document.querySelector('#duelHero0').dataset.tier!==''&&document.querySelector('#duelHero1').dataset.tier!==''");t.same(p.problems,[]);await p.close();
  });
}finally{const bad=t.done();await b.close();process.exitCode=bad?1:0}})();
