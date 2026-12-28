'use strict';
// The real Drift RNG on two computers with one account: money that arrives while the game is open, two computers
// playing at the same time, and a server that is away.
const {launch,sleep,suite}=require('../driver.cjs'),server=require('../server.cjs');
const {world,visit,saved,all,text,noMore,signIn,play,leave,soon,stored,real}=require('../cloud.cjs');
const ME='Test_Driver9',pass=server.word(),KEY='portAzure.save.v3';

(async()=>{
  const w=await world(),{s,base}=w,[one,two]=await Promise.all([launch(),launch()]),t=suite('Cloud saves with Drift RNG');
  const money=()=>{const x=stored(s,ME).saves.drift;return x?JSON.parse(x.items[KEY]).money:0};
  const start=async(b,home,has)=>{const g=await play(b,home,'drift');await g.gameUp("typeof save==='function'&&typeof data==='object'"+(has?'&&data.money==='+has:''));return g};
  try{
    await server.join(s,ME,{password:pass});
    const [a,b]=await Promise.all([visit(one,base),visit(two,base)]);
    await t('a guest who only had a look at the game has nothing to bring along',async()=>{
      await leave(await start(one,a));const items=await all(a,'portAzure');t.ok(items[KEY],'the game saved nothing');t.same(server.Rules.hasProgress('drift',items),false,'counts as progress: '+items[KEY].slice(0,300));
    });
    const said=await signIn(a,ME,pass);await t('so signing in asks about nothing',async()=>{t.same(said,'');await sleep(500);t.ok(!/Bring your progress/.test(await a.eval("document.querySelector('#ask').open?document.querySelector('#askTitle').textContent:''")),'the page asked about it')});
    await signIn(b,ME,pass);await Promise.all([noMore(a),noMore(b)]);
    await t('a new save reaches the cloud while the game is still open, and the other computer starts with it',async()=>{
      const g=await start(two,b);await g.game('data.money=5555;save();1');await soon(()=>money()===5555,9000,()=>'after nine seconds the cloud has '+money());await leave(g);
      await leave(await start(one,a,5555));
    });
    await t('closing the tab with the X still sends the last moments',async()=>{
      const g=await start(one,a,5555);await sleep(300);await g.game('data.money=7777;1');await g.close();await soon(()=>money()===7777,4000,()=>'the cloud has '+money());
    });
    await t('a game that is open is never changed from outside, and both saves survive',async()=>{
      const [g,h]=await Promise.all([start(one,a,7777),start(two,b,7777)]);
      await h.game('data.money=8100;1');await leave(h);await soon(()=>money()===8100,3000,'the second computer did not get through');
      await g.game('data.money=9200;save();1');await sleep(6500);t.same([money(),await g.game('data.money')],[8100,9200],'one of them was overwritten');
      await leave(g);t.same([money(),JSON.parse(await saved(a,KEY)).money],[8100,9200],'after closing');
    });
    await t('then the player picks one before the game starts, and the other one is kept',async()=>{
      const g=await play(one,a,'drift');await g.until("!document.querySelector('#hold').hidden&&!!document.querySelector('[data-pick]')");await sleep(200);await g.shot('cloud-two-saves');
      t.ok(!await g.eval("!!document.querySelector('iframe')"),'the game is running already');const says=await text(g,'#hold');t.ok(/\$9,200/.test(says)&&/\$8,100/.test(says),'said: '+says);
      await g.click('[data-pick=mine]');await g.gameUp("typeof save==='function'&&data.money===9200");await soon(()=>money()===9200,3000,()=>'the cloud has '+money());
      const kept=stored(s,ME).older.filter(o=>o.slot==='drift').map(o=>[JSON.parse(JSON.parse(o.data)[KEY]).money,o.why]);t.ok(kept.some(([m,why])=>m===8100&&why==='replaced by your choice'),'older copies: '+JSON.stringify(kept));await leave(g);
    });
    await t('the server is away: the game starts anyway, and later everything is sorted out',async()=>{
      s.offline(true);await leave(await start(two,b,8100));s.offline(false);await leave(await start(two,b,9200));
    });
    await t('a server that takes the question and never answers holds up the game for a few seconds, not longer',async()=>{
      // The page keeps the time itself: from the box that says it is looking for the save until the game is there.
      two.early="addEventListener('DOMContentLoaded',()=>{const see=()=>{if(!window.box&&!document.querySelector('#hold').hidden)window.box=performance.now();if(!window.up&&document.querySelector('#screen iframe'))window.up=performance.now()};new MutationObserver(see).observe(document.body,{subtree:true,childList:true,attributes:true})})";
      s.offline('silent');const g=await start(two,b,9200),waited=Math.round(await g.eval('window.box?up-box:0'));two.early='';t.ok(waited>1500&&waited<9000,'waited '+waited+' ms');await leave(g);s.offline(false);return waited+' ms';
    });
    await t('no errors, apart from the time the server was away',async()=>{t.same([real(a,/net::ERR/),real(b,/net::ERR/)],[[],[]])});
  }finally{const bad=t.done();await Promise.all([one.close(),two.close(),w.close()]);process.exitCode=bad?1:0}
})();
