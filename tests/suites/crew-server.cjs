'use strict';
// The optional multiplayer server hands out the new page and the game still finds its rooms.
const {launch,sleep,suite,ROOT}=require('../driver.cjs'),{spawn}=require('node:child_process'),W=require('../wheelie.cjs'),PORT=8137,BASE='http://localhost:'+PORT+'/';
(async()=>{const s=spawn(process.execPath,[ROOT+'/sf-wheelie/crew-server.cjs'],{env:{...process.env,PORT:String(PORT)},windowsHide:true,stdio:'ignore'});await sleep(700);const b=await launch(),t=suite('Crew server with the new page');try{
  const p=await b.open(BASE,[1366,768]);
  await t('the launcher runs from it',async()=>{await p.until("!document.querySelector('#boot')");t.ok(await p.eval("!document.querySelector('#news').hidden&&document.querySelectorAll('.card').length>10"))});
  await t('SF Wheelie Life runs from it and can make and list a room',async()=>{const g=await b.open(BASE+'#wheelie-life',[1366,768]);await W.ride(g);
    const call=o=>g.game("await (async()=>{const r=await fetch('/api/crew39',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify("+JSON.stringify(o)+")});return [r.status,await r.json()]})()");
    const made=await call({op:'create',name:'Test Room',diff:1});t.same(made[0],200,JSON.stringify(made));const list=await call({op:'list'});t.same(list[1].rooms.map(r=>r.name),['Test Room']);t.same(g.problems.filter(x=>!/announcements.json/.test(x)),[]);await g.close()});
  await t('no errors apart from the announcements file it does not have',async()=>t.same(p.problems.filter(x=>!/404/.test(x)),[]));
}finally{const bad=t.done();await b.close();s.kill();process.exitCode=bad?1:0}})();
