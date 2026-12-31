'use strict';
// Every page at every size: nothing sticks out sideways, nothing overlaps, everything can be tapped.
const {launch,sleep,suite,BASE}=require('../driver.cjs');
const PAGES=['home','games','mini','recent','favorites','whats-new','whats-new/announcements','berb-os','profile','settings','about'];
const SIZES=[[320,568,1],[360,640,1],[390,844,1],[768,1024,1],[844,390,1],[1024,768],[1093,614],[1366,768],[1920,1080]];
const LOOK=`(()=>{const W=innerWidth,out=[],seen=e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return s.visibility!=='hidden'&&s.display!=='none'&&r.width>0&&r.height>0};
 if(document.documentElement.scrollWidth>W)out.push('page is '+document.documentElement.scrollWidth+' wide');
 for(const e of document.querySelectorAll('#view a,#view button,#view h1,#view h2,#view h3,#view p,#view input,.bar *,.dock a,.dock button,#news *')){if(!seen(e)||e.closest('.sr,[aria-hidden=true],.pills'))continue;const r=e.getBoundingClientRect();if(r.right>W+1||r.left<-1)out.push('sticks out: '+e.tagName+'.'+String(e.className).slice(0,30)+' '+Math.round(r.left)+'..'+Math.round(r.right))}
 for(const e of document.querySelectorAll('#view .btn,#view .status,#view h3,#view .meta,.bar .btn')){if(seen(e)&&e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflow!=='visible')out.push('text cut: '+e.textContent.trim().slice(0,30))}
 for(const e of document.querySelectorAll('#view a.btn,#view button,.dock a,.dock button,.bar button')){if(!seen(e))continue;const r=e.getBoundingClientRect();if(W<800&&(r.height<24||r.width<24))out.push('too small to tap: '+(e.className||e.id)+' '+Math.round(r.width)+'x'+Math.round(r.height))}
 const face=document.querySelector('#who .face>*');if(!face||face.getBoundingClientRect().width<20)out.push('the profile picture is missing');
 return [...new Set(out)].slice(0,6)})()`;
(async()=>{const b=await launch(),t=suite('Layout at nine screen sizes');try{
  const seed=await b.open(BASE+'?z',[1366,768]);await seed.eval("localStorage.setItem('berbs.games.favorites','[\"wheelie\",\"username\",\"skate\",\"snake\",\"chess\"]');localStorage.setItem('berbs.games.recent',JSON.stringify(['wheelie','username','snake','drift','chess','memory'].map((id,i)=>({id,at:Date.now()-i*4e6,n:i+1}))));localStorage.setItem('berbs.games.best.snake','1234567');localStorage.setItem('berbs.games.setting.boot','\"never\"');localStorage.setItem('berbs.games.profile','{\"name\":\"WWWWWWWWWWWWWWWWWWWW\",\"avatar\":\"pig\"}');1");
  await Promise.all([0,1,2].map(async k=>{for(const [w,h,touch] of SIZES.filter((_,i)=>i%3===k)){
    const p=await b.open('about:blank');await p.size(w,h,!!touch);
    await t(w+' x '+h+(touch?' touch':''),async()=>{const bad=[];for(const id of PAGES){await p.go(BASE+'?'+w+id.replace('/','')+'#/'+id);await sleep(260);for(const x of await p.eval(LOOK))bad.push(id+': '+x);if([390,768,1366].includes(w))await p.shot(w+'-'+id.replace('/','-'))}
      t.same(p.problems,[],'errors');if(bad.length)throw Error(bad.slice(0,14).join('\n'));
      if(await p.eval("document.querySelector('#moreKnob').getBoundingClientRect().width>0")){await p.click('#moreKnob');await sleep(120);await p.eval("document.querySelector('#sheet').getAnimations().forEach(a=>a.finish());1");await p.shot(w+'-sheet');t.same(await p.eval("[document.querySelector('#sheet').open,document.querySelectorAll('#sheetMenu a').length]"),[true,6],'More menu');await p.click('#sheetMenu a[href="#/profile"]');await sleep(150);t.same(await p.eval("[document.querySelector('#sheet').open,location.hash]"),[false,'#/profile'])}});
    await p.close()}}));
  await t('unread news in the scrolling row of tabs do not make the page wider',async()=>{
    for(const w of [320,360,390]){const p=await b.open('about:blank');await p.size(w,640,true);await p.go(BASE+'?u'+w+'#/home');await p.eval("localStorage.removeItem('berbs.games.readNews');1");await p.go(BASE+'?v'+w+'#/whats-new');await p.until("!!document.querySelector('.pills .unread')");await sleep(250);t.same(await p.eval('document.documentElement.scrollWidth'),w,'at '+w);await p.close()}
  });
}finally{const bad=t.done();await b.close();process.exitCode=bad?1:0}})();
