'use strict';
// Games, changelog and website settings from the dashboard, seen from the website.
// The changes go through the real dashboard actions of the server.
const {launch,suite}=require('../driver.cjs'),server=require('../server.cjs');
const {world,visit,again,later,text,goTo,signIn,noMore,saved,real,js}=require('../cloud.cjs');
const {word}=server,ME='Test_Rider3',pass=word(),HOUR=36e5;

(async()=>{
  const w=await world({setupCode:word()+word()}),{s,base}=w,[b,two]=await Promise.all([launch(),launch()]),t=suite('What the dashboard changes on the website');
  try{
    const boss=await server.makeAdmin(s),set=async(action,input)=>{const r=await boss.boss(action,input);if(!r.ok)throw Error(action+': '+r.message);return r},fresh=(p,hash)=>again(p,base,hash);
    await server.join(s,ME,{password:pass});
    const card=(p,id)=>p.eval("(()=>{const c=document.querySelector('#view .card[data-game="+id+"]'),b=c.querySelector('.btn').cloneNode(true);b.querySelectorAll('.sr').forEach(x=>x.remove());return [c.querySelector('.status').textContent,b.textContent.trim(),b.tagName==='A'?b.getAttribute('href'):'',(c.querySelector('.aside')||{textContent:''}).textContent]})()");
    const holds=async(p,hash)=>{await fresh(p,hash);await p.until("!document.querySelector('#hold').hidden&&!!document.querySelector('#holdTitle')");return [await text(p,'#holdTitle'),await p.eval("!!document.querySelector('iframe')||document.body.classList.contains('gaming')")]};
    await set('admin.news.save',{add:true,news:{id:'night',type:'event',message:'Everybody meets at the bridge.',expiresAt:new Date(Date.now()+20*HOUR).toISOString()}});
    const p=await visit(b,base);

    await t('a closed game: no Play button, a reason, and its link does not start it either',async()=>{
      const save='{"version":3,"money":4321}';await p.eval("localStorage.setItem('portAzure.save.v3',"+js(save)+");1");await set('admin.game.set',{game:'drift',access:'closed',note:'The test is over. Back in February.'});await fresh(p);
      await p.until("/Closed for now/.test(document.querySelector('.card[data-game=drift]').textContent)");const [,button,to,note]=await card(p,'drift');t.same([button,to,note],['Closed for now','','The test is over. Back in February.']);await p.shot('switch-closed');
      t.ok(!await p.eval("!!document.querySelector('#spot [data-game=drift],#spot .spot-card[data-game=drift]')"),'still featured');
      t.same(await holds(p,'#drift-rng'),['Drift RNG! is closed for now',false]);t.ok(/Back in February/.test(await text(p,'#hold')));t.same(await saved(p,'portAzure.save.v3'),save,'the save changed');
    });
    await t('without the server it stays closed, and the announcements stay too',async()=>{
      s.offline(true);await fresh(p);t.same([(await card(p,'drift'))[1],await p.eval("document.querySelector('#news').dataset.type")],['Closed for now','event']);t.same((await holds(p,'#drift-rng'))[1],false);
    });
    s.offline(false);
    await t('repairs, a beta and back to normal',async()=>{
      await set('admin.game.set',{game:'drift',status:'beta',access:'everyone',note:''});await set('admin.game.set',{game:'pig',status:'maintenance'});await fresh(p,'#/games');await p.until("/Under repair/.test(document.querySelector('.card[data-game=pig]').textContent)");
      t.same([(await card(p,'drift')).slice(0,2),(await card(p,'pig')).slice(0,2)],[['Beta','Play'],['Maintenance','Under repair']]);await set('admin.game.set',{game:'pig'});await set('admin.game.set',{game:'drift'});await later(p);await p.until("!/Under repair/.test(document.querySelector('#view').textContent)");t.same((await card(p,'pig'))[1],'Play');
    });
    await t('a test for players with an account: guests are led to the sign-in, players just play',async()=>{
      await set('admin.game.set',{game:'snake',status:'beta',access:'accounts',note:'Early test'});await fresh(p,'#/mini');await p.until("/Account needed/.test(document.querySelector('.card[data-game=snake]').textContent)");t.same(await card(p,'snake'),['Beta','Account needed','#/profile/join','Early test']);await p.shot('switch-members');
      const g=await b.open(base+'#snake',[1366,768]);await g.until("!!document.querySelector('#holdYes')");t.same([await text(g,'#holdTitle'),await g.eval("document.body.classList.contains('gaming')")],['Grape Snake needs an account',false]);await g.shot('switch-members-hold');await g.click('#holdYes');await g.until("location.hash==='#/profile/join'&&!!document.querySelector('#signForm')");await g.close();
      t.same(await signIn(p,ME,pass),'');await noMore(p);await goTo(p,'#/mini');t.same((await card(p,'snake'))[1],'Play');const h=await b.open(base+'#snake',[1366,768]);await h.until("document.body.classList.contains('gaming')");await h.close();await set('admin.game.set',{game:'snake'});
    });

    await t('changelog entries from the dashboard come first, as plain text, and carry the "new" dot',async()=>{
      await goTo(p,'#/whats-new');await p.until("!document.querySelector('#menu .new-dot')");await set('admin.update.save',{add:true,update:{id:'drift-1.1',game:'drift',title:'Drift <b>1.1</b>',version:'1.1 beta',build:'2027.1.5.1',date:'2099-01-05',added:['A new car'],fixed:['<img src=x onerror=window.__bad=1>'],known:['Rain is loud']}});
      await fresh(p);await p.until("!!document.querySelector('#menu .new-dot')||/update/.test((document.querySelector('#menu .unread')||{textContent:''}).textContent)");t.same(await p.eval("document.querySelector('.latest h3').textContent"),'Drift <b>1.1</b>');
      await goTo(p,'#/whats-new/drift');t.same(await p.eval("[...document.querySelectorAll('.log article')].map(a=>[a.querySelector('h2').textContent,a.querySelector('.ver').textContent,[...a.querySelectorAll('h3')].map(h=>h.textContent).join()])[0]"),['Drift <b>1.1</b>','v1.1 beta','Added,Fixed,Known issues']);t.ok(!await p.eval("window.__bad||!!document.querySelector('.log img')"),'code got through');await p.shot('switch-changelog');
    });
    await t('featured games and the duck\'s line',async()=>{
      await set('admin.settings.set',{settings:{featured:['snake','chess','evil'],duck:'The bridge opens at noon. <i>Quack</i>'}});await fresh(p);await p.until("/bridge opens/.test(document.querySelector('#bubble').textContent)");
      t.same(await p.eval("[document.querySelector('#bubble').textContent,document.querySelectorAll('#spot [data-spot]').length,document.querySelector('#spot .spot-card').dataset.game]"),['The bridge opens at noon. <i>Quack</i>',2,'snake']);await set('admin.settings.set',{settings:{featured:[],duck:''}});
    });
    await t('new accounts off, feedback only for players or off: the pages say so, and the server agrees',async()=>{
      await set('admin.settings.set',{settings:{signups:false,feedback:'accounts'}});const q=await visit(two,base,{},'#/profile/join');await q.until("/switched off|closed/i.test(document.querySelector('#view').textContent)");t.ok(!await q.eval("!!document.querySelector('#signForm #signGo:not(:disabled)')"),'the form is still there');await q.shot('switch-no-joining');t.same((await s.call('signup',{username:'Late_One',password:word()})).code,'closed');
      await goTo(q,'#/about/feedback');t.ok(/Only players with an account/.test(await text(q,'#view')));await fresh(p,'#/about/feedback');t.ok(await p.eval("!!document.querySelector('#feedbackForm')"),'a player cannot write');
      await set('admin.settings.set',{settings:{signups:true,feedback:'off'}});await fresh(p,'#/about/feedback');await p.until("/box is closed/.test(document.querySelector('#view').textContent)");await set('admin.settings.set',{settings:{feedback:'everyone'}});await fresh(q,'#/profile/join');await q.until("!!document.querySelector('#signGo')");await q.close();
    });
    await t('no errors, apart from the time the server was away',async()=>{t.same(real(p,/net::ERR/),[])});
  }finally{const bad=t.done();await Promise.all([b.close(),two.close(),w.close()]);process.exitCode=bad?1:0}
})();
