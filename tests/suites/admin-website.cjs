'use strict';
// What the owner does in the dashboard, and what players see of it on the website a moment later.
const {launch,suite}=require('../driver.cjs'),{office,owner,page,wrong,title,send,openDesk,tab,row}=require('../admin.cjs');
const {visit,again,fill,text,note,goTo,yes,askOpen,soon,real,js}=require('../cloud.cjs'),fs=require('node:fs'),path=require('node:path');
const file=f=>JSON.parse(fs.readFileSync(path.join(__dirname,'../..',f),'utf8')),own=file('content/announcements.json').announcements;
// What a card says when the dashboard changes nothing about the game.
const usual=id=>({playable:'Playable',beta:'Beta',break:'Development break'})[file('src/data/games.json').games.find(g=>g.id===id).status];

(async()=>{
  const o=await office(),{s,base}=o,[b,two]=await Promise.all([launch(),launch()]),t=suite('What the dashboard does');
  try{
    const me=await owner(o),p=await page(b,o);
    // The first answer takes a while, the way it can on a real connection. So this dashboard's clock is a bit behind the server's.
    s.slow(x=>/"action":"admin\.data"/.test(x),900);await openDesk(p,me);s.slow(null);
    // fresh() opens the website again and waits for the server's answer, otherwise "players do not see it yet" would prove nothing.
    const site=await visit(two,base),fresh=async hash=>{await again(site,base,hash);await site.until("(JSON.parse(localStorage.getItem('berbs.site.content'))||{}).at>=performance.timeOrigin")},bar=()=>site.eval("(()=>{const n=document.querySelector('#news');return n.hidden?null:[n.dataset.type,n.querySelector('.news-text').textContent]})()");
    // The bar shows several in turn. This presses "next" until one of that color is there.
    const find=async type=>{for(let i=0;i<6;i++){const x=await bar();if(!x||x[0]===type)return x;if(!await site.eval("!!document.querySelector('#news [data-news=\"1\"]')"))return null;await site.click('#news [data-news="1"]')}return null};
    // A date field, filled in with a time that many minutes from now.
    const when=(field,minutes)=>p.eval("(()=>{const f=document.querySelector('#paper [name="+field+"]'),d=new Date(Date.now()+"+minutes+"*6e4);f.value=new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,16);f.dispatchEvent(new Event('input',{bubbles:true}));return 1})()");
    const pick=(form,name,value)=>p.click(form+' [name='+name+'][value='+js(value)+']'),proof=()=>p.eval("(()=>{const n=document.querySelector('#proof .news');return [n.dataset.type,n.querySelector('.news-tag').textContent,n.querySelector('.news-text').textContent,!!n.querySelector('.news-tools button'),n.querySelector('use').getAttribute('href')]})()");
    const group=name=>p.eval("(()=>{const g=[...document.querySelectorAll('#newsLists .group')].find(x=>x.querySelector('h2').textContent.startsWith("+js(name)+"));return g?[...g.querySelectorAll('[data-row]')].map(x=>x.dataset.row):[]})()"),idOf=x=>p.eval("(()=>{const r=[...document.querySelectorAll('[data-row]')].find(r=>r.textContent.includes("+js(x)+"));return r?r.dataset.row:''})()");
    const said=x=>p.until("!document.querySelector('#notice').hidden&&document.querySelector('#notice').textContent.includes("+js(x)+")");
    const choose=(sel,value)=>p.eval("(()=>{const e=document.querySelector("+js(sel)+");e.value="+js(value)+";e.dispatchEvent(new Event('input',{bubbles:true}));return 1})()");

    await t('the preview is the real bar, and shows every word as a word',async()=>{
      await tab(p,'news');t.ok(/Still from the file/.test(await text(p,'#newsLists')));await pick('#paper','type','event');await pick('#paper','icon','moon');await fill(p,'#paper',{title:'Night <b>ride</b>!',message:'Meet at the <img src=x onerror=window.bad=1> bridge.',label:'Details',to:'#/whats-new'});await p.click('#paper [name=hide]');
      t.same(await proof(),['event',"Berb's Games: Event",'Night <b>ride</b>! Meet at the <img src=x onerror=window.bad=1> bridge.Details',false,'#i-moon']);await p.shot('admin-news-proof');t.ok(!await p.eval("window.bad||!!document.querySelector('#proof img')"));
    });
    await t('it refuses what would not work: no message, a link that runs code, an end before the start',async()=>{
      const tryIt=async values=>{await fill(p,'#paper',values);await send(p,'#paper');return wrong(p)};
      t.ok(/starts with https/.test(await tryIt({to:'javascript:alert(1)'})));t.ok(/short text/.test(await tryIt({to:'#/whats-new',label:''})));t.same(await tryIt({label:'Details',message:''}),'Write a message.');
      await fill(p,'#paper',{message:'Meet at the bridge.'});await when('start',60);await when('end',30);await send(p,'#paper');t.same(await wrong(p),'It has to end after it starts.');await when('start',-90);await when('end',-30);await send(p,'#paper');t.ok(/already over/.test(await wrong(p)));
      t.same([s.count('announcements'),await find('event')],[0,null]);
    });
    await t('publishing the first one: it is on the website, and the ones from the file came along',async()=>{
      await p.eval("for(const n of ['start','end'])document.querySelector('#paper [name='+n+']').value='';document.querySelector('#paper').dispatchEvent(new Event('input'));1");await p.click('[data-end="7"]');t.same(await text(p,'#paperGo'),'Publish now');await send(p,'#paper');await said('It is on the website');
      const id=await idOf('Night <b>ride</b>');const up=own.filter(n=>!n.expiresAt||Date.parse(n.expiresAt)>Date.now()).map(n=>n.id),shown=await group('Up now');t.same([[...shown].sort(),await p.eval("document.querySelector('#paper [name=message]').value")],[[id,...up].sort(),'']);
      await fresh();t.same(await site.eval("document.querySelector('#news .news-tools span').textContent"),'1/'+shown.length);t.same(await find('event'),['event','Night <b>ride</b>! Meet at the bridge.Details']);t.ok(!await site.eval("!!document.querySelector('#news [data-news=hide]')"),'it can be hidden');t.same(await site.eval("Number(document.querySelector('#news .news-tools span').textContent.split('/')[0])"),shown.indexOf(id)+1,'the order in the dashboard is a different one');await fresh('#/whats-new/announcements');t.same(await site.eval("document.querySelectorAll('.bulletin').length"),own.length+1);
    });
    await t('changing it keeps the time it went up; ending it takes it off the website',async()=>{
      const id=await idOf('Night <b>ride</b>'),up=()=>s.db.prepare('select publish_at from announcements where id=?').get(id).publish_at,before=up();await p.click(row(id)+' [data-news-do=edit]');t.same(await text(p,'#paperGo'),'Save changes');await fill(p,'#paper',{message:'Meet at the tunnel.'});await pick('#paper','type','urgent');t.ok(/middle of a game/.test(await text(p,'#planned')));await send(p,'#paper');await said('It is on the website');t.same(up(),before);
      await fresh();t.same(await bar(),['urgent','Night <b>ride</b>! Meet at the tunnel.Details']);await p.click(row(id)+' [data-news-do=end]');await said('off the website');t.ok((await group('Past')).includes(id));await fresh();t.same(await find('urgent'),null);
      await p.click(row(id)+' [data-news-do=again]');t.same([await p.eval("document.querySelector('#paper [name=message]').value"),await text(p,'#paper h2')],['Meet at the tunnel.','New announcement']);await p.click('#paperClear');
      await p.click(row(id)+' [data-news-do=delete]');await askOpen(p,'Delete this announcement');await yes(p);await said('Deleted');t.same(await idOf('Night <b>ride</b>'),'');
    });
    await t('one for later waits, and can go back to the drafts',async()=>{
      await pick('#paper','type','release');await fill(p,'#paper',{title:'Tomorrow',message:'A new car arrives.'});await when('start',24*60);t.same(await text(p,'#paperGo'),'Plan it');await send(p,'#paper');await said('It goes up by itself');const id=await idOf('A new car arrives');t.same(await group('Planned'),[id]);
      await fresh('#/whats-new/announcements');t.ok(!/new car/.test(await text(site,'#view')),'players see it already');await p.click(row(id)+' [data-news-do=end]');await said('draft again');t.same([await group('Planned'),await group('Drafts')],[[],[id]]);await p.shot('admin-news-lists');
    });

    await t('games: repairs with a note, only for accounts, closed, and back to normal; other rows keep what is half done',async()=>{
      await tab(p,'games');const f='.game-row[data-game=pig]',other='.game-row[data-game=chess]';t.ok(await p.eval("[...document.querySelectorAll('.game-row [type=submit]')].every(x=>x.disabled)"),'nothing changed yet, but it can be saved');await fill(p,other,{note:'Half a note'});
      await choose(f+' [name=status]','maintenance');await fill(p,f,{note:'The pigs need a <u>rest</u>'});await send(p,f);await said('Pig Panic is updated');t.same([await text(p,f+' .status'),await p.eval("document.querySelector('"+other+" [name=note]').value")],['Maintenance','Half a note']);
      await fresh('#/mini');const card=id=>site.eval("(()=>{const c=document.querySelector('#view .card[data-game="+id+"]');return [c.querySelector('.status').textContent,(c.querySelector('.aside')||{textContent:''}).textContent,/Play/.test(c.querySelector('.btn').textContent)]})()");t.same(await card('pig'),['Maintenance','The pigs need a <u>rest</u>',false]);
      await choose(f+' [name=status]','beta');await choose(f+' [name=access]','accounts');await fill(p,f,{note:''});await send(p,f);await p.until("/Accounts only/.test(document.querySelector('"+f+"').textContent)");await p.shot('admin-games');await choose(f+' [name=status]','');await choose(f+' [name=access]','everyone');await send(p,f);await p.until("!/Accounts only/.test(document.querySelector('"+f+"').textContent)");
      t.same(s.count('game_settings'),0);await fresh('#/mini');t.same(await card('pig'),[usual('pig'),'',true]);
    });
    await t('changelog: a new entry, a changed built-in one, and the original back again',async()=>{
      await tab(p,'changelog');await send(p,'#entry');t.same(await wrong(p),'Give it a title.');await choose('#entry [name=game]','drift');await fill(p,'#entry',{title:'Drift <b>1.1</b>',version:'1.1 beta',build:'2099.1.5.1'});await choose('#entry [name=date]','2099-01-05');await send(p,'#entry');t.ok(/at least one line/.test(await wrong(p)));
      await choose('#entry [name=added]','A new car\n\n  Two trees  ');await send(p,'#entry');await said('It is on the website');await fresh('#/whats-new/drift');t.same(await site.eval("(()=>{const a=document.querySelector('.log article');return [a.querySelector('h2').textContent,a.querySelector('.ver').textContent,[...a.querySelectorAll('li')].map(x=>x.textContent)]})()"),['Drift <b>1.1</b>','v1.1 beta',['A new car','Two trees']]);
      const built=await p.eval("(()=>{const r=[...document.querySelectorAll('.entry')].filter(x=>/built into/.test(x.textContent)).pop();return [r.dataset.row,r.querySelector('h3').textContent]})()"),e=row(built[0]);await p.click(e+' [data-log-do=edit]');await fill(p,'#entry',{title:'A better headline'});await send(p,'#entry');await said('Saved');t.ok(/changed here/.test(await text(p,e)));await fresh('#/whats-new');t.ok(/A better headline/.test(await text(site,'#view')));
      await p.click(e+' [data-log-do=delete]');await askOpen(p,'Back to the original');await yes(p);await said('original is back');t.same(await text(p,e+' h3'),built[1]);await fresh('#/whats-new');t.ok(!/A better headline/.test(await text(site,'#view'))&&(await text(site,'#view')).includes(built[1]));
    });
    await t('website: featured games in the order they were clicked, the duck, and closing the sign-up',async()=>{
      await tab(p,'website');for(const g of ['snake','drift','chess','pig','dash','lander'])await p.click('[data-pick='+g+']');await p.click('[data-pick=blitz]');await said('6 is the most');for(const g of ['chess','pig','dash','lander'])await p.click('[data-pick='+g+']');t.same(await p.eval("[...document.querySelectorAll('#picks [aria-pressed=true]')].map(x=>x.textContent)"),['2 Drift RNG!','1 Grape Snake']);
      await fill(p,'#site',{duck:'Hello from the <i>boss</i>'});await pick('#site','signups','off');await send(p,'#site');await said('Saved');await fresh();await site.until("/Hello from the/.test(document.querySelector('#bubble').textContent)");t.same(await site.eval("[document.querySelector('#bubble').textContent,document.querySelectorAll('#spot [data-spot]').length,document.querySelector('#spot .spot-card').dataset.game]"),['Hello from the <i>boss</i>',2,'snake']);
      await fresh('#/profile/join');await site.until("/switched off|closed/i.test(document.querySelector('#view').textContent)");await tab(p,'start');t.ok(/New accounts are off/.test(await text(p,'.todos')));
    });
    await t('a slow answer does not disturb what is being written in the meantime',async()=>{
      const chess='.game-row[data-game=chess]';await tab(p,'website');s.slow(x=>/admin\.settings\.set/.test(x),1500);await fill(p,'#site',{duck:'Slow duck'});await p.eval("document.querySelector('#notice').hidden=true;1");await p.click('#site [type=submit]');await tab(p,'games');await fill(p,chess,{note:'Half a note'});
      await said('Saved');t.same(await p.eval("(document.querySelector("+js(chess+' [name=note]')+")||{}).value"),'Half a note');await tab(p,'website');t.same(await p.eval("document.querySelector('#site [name=duck]').value"),'Slow duck');
      await tab(p,'news');await fill(p,'#paper',{title:'Short one',message:'Gone in a moment.'});await send(p,'#paper');await said('It is on the website');const id=await idOf('Gone in a moment');
      s.slow(x=>/admin\.news\.end/.test(x),1200);await p.click(row(id)+' [data-news-do=end]');await p.click('#paper [name=message]');await p.send('Input.insertText',{text:'First half,'});await said('off the website');await p.send('Input.insertText',{text:' second half'});s.slow(null);
      t.same(await p.eval("document.querySelector('#paper [name=message]').value"),'First half, second half');t.ok((await group('Past')).includes(id));await p.click('#paperClear');
    });
    await t('the dashboard talks to the website and the account server, and to nobody else',async()=>{
      const asked=[...b.asked].filter(u=>!/^(data|blob|about|chrome|devtools)/.test(u));t.ok(asked.some(u=>u.startsWith(s.url+'/functions/v1/berbs-api')),'nothing was recorded');t.same(asked.filter(u=>!u.startsWith(base)&&!u.startsWith(s.url+'/')),[]);
    });
    await t('no errors on both pages',async()=>{t.same([real(p),real(site)],[[],[]])});
  }finally{const bad=t.done();await Promise.all([b.close(),two.close()]);await o.close();process.exitCode=bad?1:0}
})();
