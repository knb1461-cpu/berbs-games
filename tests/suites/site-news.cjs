'use strict';
// Announcements the owner makes in the dashboard, seen from the website: which one shows when, and what counts as read.
// The changes go through the real dashboard actions of the server.
const {launch,suite}=require('../driver.cjs'),server=require('../server.cjs');
const {world,visit,again,later,text,goTo,signIn,noMore,calm,real}=require('../cloud.cjs');
const {word}=server,ME='Test_Rider3',pass=word(),MIN=6e4,HOUR=36e5,iso=ms=>new Date(Date.now()+ms).toISOString();

(async()=>{
  const w=await world({setupCode:word()+word()}),{s,base}=w,[b,two]=await Promise.all([launch(),launch()]),t=suite('Announcements from the dashboard');
  try{
    const boss=await server.makeAdmin(s),set=async(action,input)=>{const r=await boss.boss(action,input);if(!r.ok)throw Error(action+': '+r.message);return r},fresh=(p,hash)=>again(p,base,hash);
    await server.join(s,ME,{password:pass});
    const news=(id,type,more={})=>set('admin.news.save',{add:true,news:{id,type,title:'Title '+id,message:'Message '+id,publishAt:iso(-HOUR),expiresAt:iso(20*HOUR),...more}});
    const unread=p=>p.eval("Number(((document.querySelector('#menu .unread')||{textContent:''}).textContent.match(/\\d+/)||[0])[0])");

    await t('as long as the dashboard was never used, the website shows its own announcements',async()=>{
      const p=await visit(b,base);await p.until("/new launcher|development break/i.test(document.querySelector('#news').textContent)");await p.close();
    });
    await news('night','event',{icon:'moon',title:'Night ride',message:'Everybody meets at the bridge.',link:{label:'Details',to:'#/whats-new/announcements'}});
    const p=await visit(b,base);
    await t('from then on the dashboard decides: color, icon, words and link',async()=>{
      await p.until("document.querySelector('#news').dataset.type==='event'");
      t.same(await p.eval("[document.querySelector('#news .news-tag use').getAttribute('href'),document.querySelector('#news .news-tag').textContent,document.querySelector('#news .news-text').textContent,document.querySelector('#news a').getAttribute('href'),!!document.querySelector('#news [data-news=\"1\"]')]"),['#i-moon',"Berb's Games: Event",'Night ride. Everybody meets at the bridge.Details','#/whats-new/announcements',false]);
    });
    await t('unread ones are counted in the menu until somebody reads them',async()=>{
      await news('second','news');await later(p);await p.until("/2/.test((document.querySelector('#menu .unread')||{textContent:''}).textContent)");await p.shot('switch-unread');
      await goTo(p,'#/whats-new/announcements');t.same([await unread(p),await p.eval("[...document.querySelectorAll('.bulletin h3')].map(x=>x.textContent)")],[0,['Night ride','Title second']]);
      await fresh(p);t.same(await unread(p),0);await news('third','news');await later(p);await p.until("/1/.test((document.querySelector('#menu .unread')||{textContent:''}).textContent)");
    });
    await t('one that is planned shows up when its time has come, and one that ended moves to the past ones',async()=>{
      await news('planned','release',{publishAt:iso(20*MIN)});await set('admin.news.end',{id:'second'});await later(p);await goTo(p,'#/whats-new/announcements');await p.until("/Title second/.test(document.querySelector('#view').textContent)&&/Ended/.test(document.querySelector('#view').textContent)");
      t.ok(!/Title planned/.test(await text(p,'#view')),'shown too early');s.skip(21*MIN);await later(p,21*MIN);await p.until("/Title planned/.test(document.querySelector('#view').textContent)");
      t.same(await p.eval("[...document.querySelectorAll('.bulletin')].filter(x=>/Ended/.test(x.textContent)).map(x=>x.querySelector('h3').textContent)"),['Title second']);await set('admin.news.delete',{id:'planned'});
    });
    await t('a server problem reaches a player in the middle of a game',async()=>{
      const g=await b.open(base+'#snake',[1366,768]);await g.until("document.body.classList.contains('gaming')");await news('broken','urgent',{title:'',message:'Cloud saves are down for an hour.'});await later(g);
      await g.until("/Berb's Games: Cloud saves are down for an hour/.test(document.querySelector('#notice:not([hidden])').textContent)");await g.shot('switch-urgent-in-game');await g.close();await set('admin.news.delete',{id:'broken'});
    });
    await t('what was read on one computer is not new on the next one',async()=>{
      t.same(await signIn(p,ME,pass),'');await noMore(p);await fresh(p,'#/whats-new/announcements');await p.until("/Title third/.test(document.querySelector('#view').textContent)");await calm(p);t.same(await unread(p),0);
      const q=await visit(two,base);await q.until("!!document.querySelector('#menu .unread')");t.same(await unread(q),2);t.same(await signIn(q,ME,pass),'');await noMore(q);await calm(q);t.same(await unread(q),0);
      await news('fourth','news');await fresh(q);await q.until("!!document.querySelector('#menu .unread')");t.same(await unread(q),1);await q.close();
    });
    await t('no errors',async()=>{t.same(real(p),[])});
  }finally{const bad=t.done();await Promise.all([b.close(),two.close(),w.close()]);process.exitCode=bad?1:0}
})();
