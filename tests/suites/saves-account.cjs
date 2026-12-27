'use strict';
const {launch,sleep,suite,BASE,OLD}=require('../driver.cjs'),{up,act,ride,save}=require('../wheelie.cjs');
const KEY='sfwl.vault.testrider1',PASS='test only passphrase';
// Opens the encrypted save the same way the game does.
const OPEN=`await (async()=>{const raw=JSON.parse(localStorage.getItem('${KEY}')||'null');if(!raw)return null;const by=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const base=await crypto.subtle.importKey('raw',new TextEncoder().encode('${PASS}'),'PBKDF2',false,['deriveKey']);
const k=await crypto.subtle.deriveKey({name:'PBKDF2',salt:by(raw.salt),hash:'SHA-256',iterations:600000},base,{name:'AES-GCM',length:256},false,['decrypt']);
return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:by(raw.iv)},k,by(raw.value)))).profile.distance})()`;
const sign=async(p,how)=>{await up(p);if(await p.game("!![...document.querySelectorAll('[data-act]')].find(b=>b.offsetParent&&b.dataset.act==='pc:School')"))await act(p,'pc:School',500);
  await act(p,'app:Account',400);await p.game("document.querySelector('#loginName').value='TestRider1';document.querySelector('#loginPass').value='"+PASS+"';1");await act(p,how,300);
  await p.gameUp("!document.querySelector('#loginPass')||!document.querySelector('#loginPass').offsetParent");await sleep(300);
  for(let i=0;i<4;i++){if(await p.game("!![...document.querySelectorAll('[data-act=play]')].find(b=>b.offsetParent)"))break;await p.game("(()=>{const x=[...document.querySelectorAll('[data-act=back],[data-act=phoneHome],[data-act=home]')].find(b=>b.offsetParent);if(x)x.click()})();1");await sleep(350)}};
(async()=>{const b=await launch(),t=suite('Wheelie saves, signed in');try{
  const home=await b.open(BASE+'?s=1',[1366,768]);await home.until("!document.querySelector('#boot')");let far=0;
  await t('Home button finishes the encrypted save before the tab closes',async()=>{
    await home.click('.shelf.main [data-game=wheelie] .btn');const g=await b.waitPage(p=>p!==home&&p.eval("document.title.startsWith('SF Wheelie')"));
    await sign(g,'create');t.ok(await home.eval("!!localStorage.getItem('"+KEY+"')"),'no account was made');
    await ride(g);await home.eval("localStorage.removeItem('"+KEY+"');1");
    await g.click('#goHome');for(let i=0;i<40&&!g.closed;i++)await sleep(80);t.ok(g.closed,'tab stayed open');
    far=await home.eval(OPEN);t.ok(far>1,'saved distance: '+far);return far.toFixed(1)+' m';
  });
  await t('"Play here instead" finishes the encrypted save too',async()=>{
    const a=await b.open(BASE+'#wheelie-life',[1366,768]);await sign(a,'login');await ride(a);
    const c=await b.open(BASE+'?c#wheelie-life',[1366,768]);await c.until("!document.querySelector('#hold').hidden");
    await home.eval("localStorage.removeItem('"+KEY+"');1");await c.click('#holdYes');await up(c);
    const now=await home.eval(OPEN);t.ok(now>far,'saved distance: '+now+' (was '+far+')');far=now;await a.close();await c.close();return now.toFixed(1)+' m';
  });
  await t('for comparison, the original page',async()=>{
    if(!OLD)return 'SKIPPED, git could not find the original page';
    const o=await b.open(OLD+'#wheelie-life',[1366,768]);await sign(o,'login');await ride(o);
    await home.eval("localStorage.removeItem('"+KEY+"');1");await o.eval("document.querySelector('#goHome').click();1");await sleep(700);
    const kept=await home.eval("!!localStorage.getItem('"+KEY+"')");await o.close();return kept?'also finished the save':'LOST the last moments (fixed in the new launcher)';
  });
  await t('no errors',async()=>t.same(home.problems,[]));
}finally{const bad=t.done();await b.close();process.exitCode=bad?1:0}})();
