'use strict';
const {launch,sleep,suite,BASE}=require('../driver.cjs');
const HOUR=36e5,iso=ms=>new Date(Date.now()+ms).toISOString();
(async()=>{
  const b=await launch(),t=suite('Announcements and game status');
  let file=null,status=200,asked=0;
  // Answers the request for announcements.json with whatever the test wants.
  const serve=async p=>{
    await p.send('Fetch.enable',{patterns:[{urlPattern:'*announcements.json*'}]});
    const old=p.event.bind(p);
    p.event=m=>{if(m.method==='Fetch.requestPaused'){asked++;p.send('Fetch.fulfillRequest',{requestId:m.params.requestId,responseCode:status,responseHeaders:[{name:'Content-Type',value:'application/json'}],body:Buffer.from(typeof file==='string'?file:JSON.stringify(file)).toString('base64')}).catch(()=>{})}else old(m)};
  };
  const news=(id,type,more={})=>({id,type,title:'Title '+id,message:'Message '+id,publishAt:iso(-HOUR),expiresAt:iso(HOUR),...more});
  const doc=(list,extra={})=>({updated:iso(0),announcements:list,...extra});
  const bar=p=>p.eval("(()=>{const n=document.querySelector('#news');return n.hidden?null:{type:n.dataset.type,tag:n.querySelector('.news-tag').textContent,text:n.querySelector('.news-text').textContent,color:getComputedStyle(n).backgroundColor,buttons:n.querySelectorAll('button').length}})()");
  // The page starts with its built-in announcements and changes them once the file is there. So wait for the file, not for the
  // clock: when a second request is answered, the page has used the first answer.
  const fresh=async(p,hash='')=>{
    const before=asked;await p.go(BASE+'?n='+Math.random()+hash);await p.until("document.querySelector('#view').childElementCount>0");
    for(let i=0;i<200&&asked===before;i++)await sleep(50);
    await p.eval("fetch('content/announcements.json?again').then(r=>r.text()).then(()=>0)");await sleep(100);
  };
  try{
    const p=await b.open('about:blank',[1366,768]);await serve(p);
    file=doc([]);await fresh(p);await p.until("!document.querySelector('#boot')");
    await t('no announcements: no bar, and the menu moves up',async()=>{
      t.same(await bar(p),null);t.same(await p.eval("getComputedStyle(document.documentElement).getPropertyValue('--news-h').trim()"),'0px');
    });
    const want={news:['News','rgb(37, 99, 245)'],update:['Update','rgb(255, 220, 61)'],urgent:['Server issue','rgb(216, 20, 60)'],release:['New release','rgb(53, 217, 131)'],event:['Event','rgb(139, 49, 234)']};
    for(const [type,[label,color]] of Object.entries(want))await t(type+' uses the right color and says it is from Berb\'s Games',async()=>{
      file=doc([news('a-'+type,type)]);await fresh(p);const s=await bar(p);
      t.same([s.type,s.tag,s.color],[type,"Berb's Games: "+label,color]);
      await p.shot('news-'+type,{clip:{x:0,y:0,width:1366,height:100,scale:1}});
    });
    await t('future and expired ones stay off the bar; urgent comes first',async()=>{
      file=doc([news('later','news',{publishAt:iso(HOUR),expiresAt:iso(2*HOUR)}),news('gone','event',{publishAt:iso(-3*HOUR),expiresAt:iso(-HOUR)}),news('plain','news'),news('bad-server','urgent')]);await fresh(p);
      const s=await bar(p);t.same(s.type,'urgent');t.ok(s.buttons===3,'arrows and hide: '+s.buttons);
      await p.click('[data-news="1"]');await p.until("document.querySelector('#news').dataset.type==='news'");
    });
    await t('What\'s New lists live and past ones, but not the future one',async()=>{
      await p.eval("location.hash='#/whats-new/announcements';1");await sleep(300);
      const got=await p.eval("[...document.querySelectorAll('.bulletin')].map(x=>x.querySelector('h3').textContent+(/Showing now/.test(x.textContent)?' live':' past'))");
      t.same(got,['Title bad-server live','Title plain live','Title gone past']);
    });
    await t('one that starts later appears by itself, one that ends disappears',async()=>{
      file=doc([news('soon','news',{publishAt:iso(2500)}),news('ends','event',{expiresAt:iso(2500)})]);await fresh(p);
      t.same((await bar(p)).type,'event');
      const end=Date.now()+14000;let s;do{await sleep(400);s=await bar(p)}while((!s||s.type!=='news')&&Date.now()<end);
      t.same(s&&s.type,'news');
    });
    await t('hiding one keeps it hidden after a reload; one that may not be hidden has no X',async()=>{
      file=doc([news('hideme','news'),news('stays','update',{dismissible:false})]);await fresh(p);
      t.same((await bar(p)).type,'update');t.ok(!await p.eval("!!document.querySelector('[data-news=hide]')"),'X on a fixed announcement');
      await p.click('[data-news="1"]');await p.click('[data-news=hide]');await sleep(100);
      t.same((await bar(p)).text.startsWith('Title stays'),true);
      await fresh(p);const s=await bar(p);t.ok(s.text.startsWith('Title stays')&&s.buttons===0,'came back: '+JSON.stringify(s));
      t.same(await p.eval("localStorage.getItem('berbs.games.hiddenNews')"),'["hideme"]');
    });
    await t('Settings can bring hidden ones back',async()=>{
      await p.eval("location.hash='#/settings';1");await p.until("!!document.querySelector('#unhide')");await p.click('#unhide');await sleep(150);
      t.same(await p.eval("localStorage.getItem('berbs.games.hiddenNews')"),'[]');t.ok((await bar(p)).buttons>=2,'arrows missing');
    });
    await t('text is shown as text: code in an announcement or link does nothing',async()=>{
      file=doc([news('evil','news',{title:'<img src=x onerror=window.__bad=1>',message:'<script>window.__bad=1<\/script><b>bold</b>',link:{label:'click',to:'javascript:window.__bad=1'}})]);await fresh(p);
      t.ok(!await p.eval("window.__bad||document.querySelector('#news img,#news b,#news script,#news a')"),'markup got through');
      t.ok((await bar(p)).text.includes('<b>bold</b>'));
    });
    await t('broken, missing or older files fall back to the built-in announcements',async()=>{
      for(const [f,s] of [['{not json',200],['',404],[{updated:'2020-01-01T00:00:00Z',announcements:[news('ancient','urgent')]},200],[{hello:1},200]]){
        file=f;status=s;await fresh(p);const x=await bar(p);t.ok(x&&/development break|new launcher/i.test(x.text),'got '+JSON.stringify(x))
      }
      status=200;
    });
    await t('a game can be switched to maintenance: no Play button, clear label',async()=>{
      file=doc([],{gameStatus:{drift:'maintenance',evil:'playable',nope:'beta'}});await fresh(p);
      const c=await p.eval("(()=>{const c=document.querySelector('.shelf.main [data-game=drift]');return [c.querySelector('.status').textContent,!!c.querySelector('a.btn'),c.querySelector('.btn').textContent,c.querySelector('.btn').disabled]})()");
      t.same(c,['Maintenance',false,'Under repair',true]);
      t.ok(!await p.eval("!!document.querySelector('[data-game=evil] a.btn')"),'a game that is not built got a Play button');
      await p.shot('maintenance');
    });
    await t('its direct link says it is under repair instead of starting',async()=>{
      await p.go(BASE+'?h#drift-rng');await p.until("!document.querySelector('#hold').hidden");
      t.same(await p.eval("document.querySelector('#holdTitle').textContent"),'Drift RNG! is under repair');t.ok(!await p.eval("!!document.querySelector('iframe')"));
      await p.shot('hold');
      await p.click('#holdNo');await p.until("!document.querySelector('#launcher').hidden");
    });
    await t('long ones and short ones: the bar keeps its height, so the page below never jumps',async()=>{
      for(const w of [1366,390]){
        await p.size(w,760,w<500);file=doc([news('short','update'),news('long','release',{message:'A long message that needs some more room. '.repeat(w<500?3:5),link:{label:'What changed',to:'#/whats-new'}}),news('fixed','event',{dismissible:false})]);await fresh(p);
        const seen=[];for(let i=0;i<3;i++){seen.push(await p.eval("(()=>{const n=document.querySelector('#news');return [n.dataset.type,n.offsetHeight,[...n.querySelectorAll('.news-text')].filter(x=>getComputedStyle(x).visibility==='visible').length,n.querySelector('.news-text').scrollHeight<=n.offsetHeight]})()"));await p.click('[data-news="1"]')}
        t.same([new Set(seen.map(x=>x[0])).size,new Set(seen.map(x=>x[1])).size,seen.map(x=>x.slice(2))],[3,1,[[1,true],[1,true],[1,true]]],JSON.stringify(seen));t.ok(seen[0][1]>=50,'only '+seen[0][1]+' pixels high');
      }
    });
    await t('no script errors',async()=>t.same(p.problems.filter(x=>!/404/.test(x)),[]));
  }finally{const bad=t.done();await b.close();process.exitCode=bad?1:0}
})();
