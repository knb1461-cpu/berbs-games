'use strict';
// The real pool24z on two computers with one account. Its files get a door to the inside for this test, the same way the pool suites
// do it, and only in memory.
const {launch,sleep,suite}=require('../driver.cjs'),server=require('../server.cjs'),{build}=require('../../games/pool24z/build.cjs');
const {world,visit,saved,all,text,noMore,signIn,play,leave,soon,stored,real}=require('../cloud.cjs');
const ME='Test_Cue24',pass=server.word(),KEY='pool24z.save.1';

(async()=>{
  const w=await world(),{s,base}=w,files=await build({test:true,write:false});for(const f in files)w.pages['/games/pool24z/'+f]=files[f];
  const [one,two]=await Promise.all([launch(),launch()]),t=suite('Cloud saves with pool24z');
  const cloud=()=>{const x=stored(s,ME).saves.pool24z;return x?JSON.parse(x.items[KEY]):{}},coins=()=>cloud().coins||0;
  const start=async(b,home,has)=>{const g=await play(b,home,'pool24z');await g.gameUp("!!globalThis.INSIDE&&!!INSIDE.app.stage&&INSIDE.app.ui.loadBox.hidden"+(has?'&&INSIDE.app.data.coins==='+has:''));return g};
  const win=(g,id,n)=>g.game("INSIDE.app.save.pay("+JSON.stringify(id)+",[{text:'Test',coins:"+n+"}]).total");
  try{
    await server.join(s,ME,{password:pass});
    const [a,b]=await Promise.all([visit(one,base),visit(two,base)]);
    await t('a guest who only had a look at the game has nothing to bring along',async()=>{
      const g=await start(one,a);await g.game("INSIDE.app.save.write();1");await leave(g);const items=await all(a,'pool24z');t.ok(items[KEY],'the game saved nothing');t.same(server.Rules.hasProgress('pool24z',items),false,'counts as progress: '+items[KEY].slice(0,300));
    });
    const said=await signIn(a,ME,pass);await t('so signing in asks about nothing',async()=>{t.same(said,'');await sleep(500);t.ok(!/Bring your progress/.test(await a.eval("document.querySelector('#ask').open?document.querySelector('#askTitle').textContent:''")),'the page asked about it')});
    await signIn(b,ME,pass);await Promise.all([noMore(a),noMore(b)]);
    await t('coins reach the cloud while the game is still open, and the other computer starts with them',async()=>{
      const g=await start(two,b);t.same(await win(g,'t1',60),60);await soon(()=>coins()===160,9000,()=>'after nine seconds the cloud has '+coins());await leave(g);await leave(await start(one,a,160));
    });
    await t('closing the tab with the X keeps everything, and the server gives out the achievement',async()=>{
      const g=await start(one,a,160);await g.game("INSIDE.app.data.lessons.fill(1);INSIDE.app.save.pay('t2',[{coins:200}]).total");await g.close();await soon(()=>coins()===360,4000,()=>'the cloud has '+coins());t.same(cloud().lessons,[1,1,1,1,1,1]);await soon(()=>stored(s,ME).won.includes('pool-lessons'),4000,'no achievement');
    });
    await t('two computers at once: both saves survive, the player picks one, and the other one is kept',async()=>{
      const [g,h]=await Promise.all([start(one,a,360),start(two,b,360)]);await win(h,'t3',40);await leave(h);await soon(()=>coins()===400,3000,'the second computer did not get through');
      await win(g,'t4',90);await sleep(6200);t.same([coins(),await g.game('INSIDE.app.data.coins')],[400,450],'one of them was overwritten');await leave(g);
      const again=await play(one,a,'pool24z');await again.until("!document.querySelector('#hold').hidden&&!!document.querySelector('[data-pick]')");await sleep(200);await again.shot('cloud-pool-two-saves');
      t.ok(!await again.eval("!!document.querySelector('iframe')"),'the game is running already');const says=await text(again,'#hold');t.ok(/450 coins/.test(says)&&/400 coins/.test(says),'said: '+says);
      await again.click('[data-pick=mine]');await again.gameUp("!!globalThis.INSIDE&&INSIDE.app.data.coins===450");await soon(()=>coins()===450,3000,()=>'the cloud has '+coins());
      const kept=stored(s,ME).older.filter(o=>o.slot==='pool24z').map(o=>[JSON.parse(JSON.parse(o.data)[KEY]).coins,o.why]);t.ok(kept.some(([n,why])=>n===400&&why==='replaced by your choice'),'older copies: '+JSON.stringify(kept));await leave(again);
      t.same(JSON.parse(await saved(a,KEY)).coins,450);
    });
    await t('no errors',async()=>{t.same([real(a),real(b)],[[],[]])});
  }finally{const bad=t.done();await Promise.all([one.close(),two.close(),w.close()]);process.exitCode=bad?1:0}
})();
