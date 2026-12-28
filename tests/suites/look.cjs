'use strict';
const {launch,sleep,suite,BASE}=require('../driver.cjs');
(async()=>{const b=await launch(),t=suite('Themes, settings, clock, profile');try{
  const p=await b.open(BASE+'#/settings',[1366,768]);await p.until("!document.querySelector('#boot')");
  const pick=(name,v)=>p.click('#view label:has(input[name="'+name+'"][value="'+v+'"])'),attr=()=>p.eval("({...document.documentElement.dataset})");
  await p.send('Page.addScriptToEvaluateOnNewDocument',{source:"requestAnimationFrame(()=>{window.__first=document.documentElement&&document.documentElement.dataset.theme+'|'+(document.querySelector('#boot')?getComputedStyle(document.querySelector('#boot')).display:'none yet')})"});
  await t('three themes: each one is applied at once, remembered, and there from the very first picture',async()=>{
    const seen=[];for(const th of ['light','classic','dark']){await pick('set-theme',th);await sleep(450);t.same((await attr()).theme,th);seen.push(await p.eval("getComputedStyle(document.documentElement).backgroundColor+getComputedStyle(document.body).color"));
      await p.go(BASE+'?'+th+'#/settings');await sleep(300);t.same((await p.eval('__first')).split('|')[0],th,'first picture');t.ok(await p.eval("document.querySelector('input[name=set-theme][value="+th+"]').checked"),'radio')}
    t.ok(new Set(seen).size===3,'two themes look the same: '+seen);
  });
  const shows=th=>p.until("document.documentElement.dataset.theme==='"+th+"'",8000);
  await t('the theme button walks through all three',async()=>{const s=[];for(const th of ['light','classic','dark']){await p.click('#themeKnob');await shows(th);s.push(th)}t.same(s,['light','classic','dark']);t.ok(await p.eval("document.querySelector('input[name=set-theme][value=dark]').checked"),'Settings page did not follow')});
  await t('a second press while the colors still fade counts too',async()=>{
    const slow=await p.eval("(()=>{const s=document.createElement('style');s.id='slowFade';s.textContent='::view-transition-old(root),::view-transition-new(root){animation-duration:4s!important}';document.head.append(s);return !!document.startViewTransition&&document.documentElement.dataset.fx==='full'})()");
    await p.click('#themeKnob');await shows('light');await p.click('#themeKnob');await shows('classic');await p.click('#themeKnob');await shows('dark');await p.eval("document.querySelector('#slowFade').remove();1");await p.until("!document.getAnimations().some(a=>a.effect&&(a.effect.pseudoElement||'').startsWith('::view-transition'))",9000);return slow?'with fades of 4 s':'no fade here';
  });
  await t('pressing the theme button very fast causes no errors',async()=>{await p.eval("for(let i=0;i<6;i++)document.querySelector('#themeKnob').click();1");await sleep(500);t.same((await attr()).theme,'dark');t.same(p.problems,[])});
  await t('effects: full, light, auto',async()=>{
    const glass=()=>p.eval("getComputedStyle(document.querySelector('.bar')).backdropFilter");
    await pick('set-fx','lite');t.same((await attr()).fx,'lite');t.same(await glass(),'none','blur in light mode');await pick('set-fx','full');t.same((await attr()).fx,'full');t.ok(/blur/.test(await glass()),'no blur in full mode');await pick('set-fx','auto');t.same((await attr()).fx,await p.eval("(navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4)?'lite':'full'"));
  });
  await t('motion off stops every animation, also after a reload; on brings them back',async()=>{
    t.ok(await p.eval("document.getAnimations().length>0"),'nothing moves to begin with');await pick('set-motion','off');await sleep(500);t.same(await p.eval('document.getAnimations().length'),0);
    await p.go(BASE+'?m#/home');await sleep(400);t.same(await p.eval('document.getAnimations().length'),0,'after reload');await p.click('.side .chaos');t.same(await p.eval("document.querySelectorAll('.flying').length"),0,'pigs');
    await p.eval("location.hash='#/settings';1");await sleep(150);await pick('set-motion','auto');await sleep(100);t.ok(await p.eval("document.getAnimations().length>0"));
  });
  await t('a computer that asks for less motion gets it by itself',async()=>{
    await p.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await p.go(BASE+'?r#/home');await sleep(300);t.same(await p.eval('document.getAnimations().length'),0);await p.send('Emulation.setEmulatedMedia',{features:[]});await p.until('document.getAnimations().length>0');
  });
  await t('loading screen: always, never, once',async()=>{
    await p.eval("location.hash='#/settings';1");await sleep(150);await pick('set-boot','always');await p.go(BASE+'?a#/settings');t.ok(await p.eval("!!document.querySelector('#boot')"),'always');await p.key(' ');await p.until("!document.querySelector('#boot')",1500);
    await pick('set-boot','never');const q=await b.open(BASE,[1366,768]);t.ok(!await q.eval("!!document.querySelector('#boot')"),'never');await q.close();
    await pick('set-boot','once');await p.go(BASE+'?o#/settings');t.ok(!await p.eval("!!document.querySelector('#boot')"),'once, second time');
  });
  await t('clock: right time, ticks every second, date and time zone, 12 and 24 hours',async()=>{
    const read=()=>p.eval("(()=>{const n=new Date(),z=n=>String(n).padStart(2,'0');return {shown:document.querySelector('#clockTime').textContent,h:n.getHours(),m:z(n.getMinutes()),s:n.getSeconds(),ms:n.getMilliseconds(),date:document.querySelector('#clockDate').textContent,day:n.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'}),zone:new Intl.DateTimeFormat('en-US',{timeZoneName:'short'}).formatToParts(n).find(x=>x.type==='timeZoneName').value,title:document.querySelector('#clock').title}})()");
    const good=r=>{const m=/^(\d+):(\d\d):(\d\d)(AM|PM)?$/.exec(r.shown);t.ok(m,'looks like '+r.shown);const late=(r.s-+m[3]+60)%60;t.ok(late<=1,'off by '+late+' s');return m};
    await pick('set-hours','12');let r=await read(),m=good(r);t.same([+m[1],m[4]],[r.h%12||12,r.h<12?'AM':'PM']);t.same(r.date,r.day+' · '+r.zone);t.ok(r.title.length>5,'no long zone name');
    const s=[];for(let i=0;i<5;i++){s.push((await read()).shown);await sleep(700)}t.ok(new Set(s).size>=3,'not ticking: '+s);
    await pick('set-hours','24');r=await read();m=good(r);t.same([m[1],m[4]],[String(r.h).padStart(2,'0'),undefined]);await pick('set-hours','12');return r.date+' / '+r.title;
  });
  await t('sounds: they play from the first click on, but only after the click has done its work; muted means silent',async()=>{
    const q=await b.open('about:blank',[1366,768]);
    await q.send('Page.addScriptToEvaluateOnNewDocument',{source:"window.__s=[];const A=AudioContext,go=OscillatorNode.prototype.start;window.AudioContext=function(...x){__s.push('ready, theme '+document.documentElement.dataset.theme);return new A(...x)};OscillatorNode.prototype.start=function(...x){__s.push('note');return go.apply(this,x)}"});
    await q.go(BASE+'?s#/settings');await q.until("!document.querySelector('#boot')");const was=(await attr()).theme;await q.click('#themeKnob');await q.until("__s.includes('note')");await sleep(100);
    const s=await q.eval('__s'),next={dark:'light',light:'classic',classic:'dark'}[was];t.same(s.filter(x=>x!=='note'),['ready, theme '+next],'the theme changed first');t.ok(s.length>=2,'notes: '+s);
    await q.eval("document.querySelector('input[name=sounds][value=off]').click();__s.length=0;1");await sleep(150);await q.eval('__s.length=0;1');await q.click('#themeKnob');await q.click('.side .chaos');await sleep(400);t.same(await q.eval('__s'),[],'muted');
    await q.eval("document.querySelector('input[name=sounds][value=on]').click();1");await q.key('Escape');await q.click('#themeKnob');await sleep(500);
    t.same((await attr()).theme,was,'theme for the next test');await q.close();
  });
  await t('sounds switch is one setting everywhere',async()=>{
    await pick('sounds','off');t.same(await p.eval("[document.querySelector('#sound').getAttribute('aria-pressed'),localStorage.getItem('berbs.games.sounds')]"),['false','false']);await p.click('#sound');await sleep(60);t.ok(await p.eval("document.querySelector('input[name=sounds][value=on]').checked"));
  });
  await t('profile: name and picture are remembered, and a name is only ever text',async()=>{
    await p.eval("location.hash='#/profile';1");await sleep(150);await p.eval("document.querySelector('#nameBox').focus();1");await p.type('<i>Bo</i>');await sleep(60);
    t.same(await p.eval("[document.querySelector('#who').textContent.trim(),document.querySelector('#bigName').textContent,!!document.querySelector('#who i,#bigName i')]"),['<i>Bo</i>','<i>Bo</i>',false]);
    await p.click('.faces label:nth-child(4)');await sleep(60);t.ok(await p.eval("!!document.querySelector('#who .pig-face')"));
    await p.go(BASE+'?p#/profile');await sleep(250);t.same(await p.eval("[document.querySelector('#nameBox').value,document.querySelector('.faces input:checked').value]"),['<i>Bo</i>','pig']);
    await p.eval("document.querySelector('#nameBox').value='';document.querySelector('#nameBox').dispatchEvent(new Event('input'));1");t.same(await p.eval("document.querySelector('#who').textContent.trim()"),'Guest');
  });
  await t('a theme picked in one tab shows up in the other',async()=>{const q=await b.open(BASE+'?q#/home',[1366,768]);await sleep(200);await p.click('#themeKnob');await q.until("document.documentElement.dataset.theme==='light'",8000);await q.close()});
  await t('damaged settings fall back to normal ones',async()=>{
    await p.eval("for(const k of ['setting.theme','setting.fx','setting.motion','setting.boot','setting.hours','recent','favorites','hiddenNews','profile','sounds','best.snake','equippedName','nameCollection','seenUpdate'])localStorage.setItem('berbs.games.'+k,k.length%2?'{broken':'{\"a\":[1,null]}');1");
    for(const h of ['home','games','mini','recent','favorites','whats-new','profile','settings']){await p.go(BASE+'?d='+h+'#/'+h);await sleep(150);t.ok(await p.eval("document.querySelector('#view').childElementCount>0"),h)}t.same((await attr()).theme,'dark');
  });
  await t('no errors',async()=>t.same(p.problems,[]));
}finally{const bad=t.done();await b.close();process.exitCode=bad?1:0}})();
