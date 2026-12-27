'use strict';
// Plays small games to a real result and checks that the launcher notices. Same steps on the original page.
const {launch,sleep,suite,BASE,ROOT}=require('../driver.cjs'),fs=require('node:fs');
const CODE=/field\.value\.trim\(\)!=='([^']+)'/.exec(fs.readFileSync(ROOT+'/games/mini/arcade.js','utf8'))[1];
(async()=>{const b=await launch(),t=suite('Playing small games to the end');try{
  const home=await b.open(BASE+'#/home',[1366,768]);await home.until("!document.querySelector('#boot')");
  const gone=async g=>{for(let i=0;i<40&&!g.closed;i++)await sleep(80);t.ok(g.closed,'tab stayed open')};
  const start=async(id)=>{await home.click('.shelf [data-game='+id+'] .btn');const g=await b.waitPage(p=>p!==home&&p.eval("document.body.classList.contains('gaming')"));await g.size(1366,768);await sleep(150);return g};
  let turns;
  await t('Match Mix: find all pairs, the record is saved and shows on the card',async()=>{
    const g=await start('memory');const flip=i=>g.eval("document.querySelector('[data-pos=\""+i+"\"]').click();document.querySelector('[data-pos=\""+i+"\"]').getAttribute('aria-label')");
    const seen={},name=s=>/Tile \d+ (.+?)(, matched)?$/.exec(s)[1];
    for(let i=0;i<16;i+=2){for(const k of [i,i+1])seen[k]=name(await flip(k));await sleep(seen[i]===seen[i+1]?60:900)}
    const left=()=>g.eval("[...document.querySelectorAll('.tile:not(.matched)')].map(e=>+e.dataset.pos)");
    for(let open=await left();open.length;open=await left()){const a=open[0],z=open.find(k=>k!==a&&seen[k]===seen[a]);await flip(a);await flip(z);await sleep(40)}
    t.ok(/New best|Perfect/.test(await g.eval("document.querySelector('#pairNote').textContent")));turns=+await g.eval("document.querySelector('#tries').textContent");
    t.same(await g.eval("localStorage.getItem('berbs.games.fewestTurns.memory')"),String(turns));t.same(g.problems,[]);await g.click('#leaveGame');await gone(g);
    await home.until("document.querySelector('.minis [data-game=memory] .meta').textContent.includes('Best "+turns+" turns')",2500);return turns+' turns';
  });
  await t('Roll a Username: wrong code refused, right code opens it, a kept name becomes the profile name',async()=>{
    const g=await start('username');await g.eval("document.querySelector('#invite').focus();1");await g.type('nope');await g.key('Enter');await sleep(80);
    t.ok(/Wrong code/.test(await g.eval("document.querySelector('#codeError').textContent")));
    await g.eval("document.querySelector('#invite').value='';1");await g.type(CODE);await g.key('Enter');await g.until("!!document.querySelector('#roll')");await g.click('#roll');
    await g.until("!document.querySelector('#keep').disabled",9000);await g.click('#keep');const name=await g.eval("JSON.parse(localStorage.getItem('berbs.games.equippedName'))");t.ok(/^\w+$/.test(name),'name '+name);t.same(g.problems,[]);
    await g.click('#leaveGame');await gone(g);await home.until("document.querySelector('#who').textContent==='@"+name+"'",2500);
  });
  await t('Chess: a move is played and the bot answers',async()=>{
    const g=await start('chess');await g.click('[data-square=e2]');await g.click('[data-square=e4]');await g.until("/e5|e6|c5|d5|Nf6|Nc6|[a-h][5-6]/.test((document.querySelector('#moves,.moves,[id*=move i]')||document.querySelector('#stage aside')).textContent)",9000);t.same(g.problems,[]);await g.click('#leaveGame');await gone(g);
  });
  await t('Grape Snake: Space starts it instead of leaving, hitting the wall ends it',async()=>{
    const g=await start('snake');t.same(await g.eval("document.querySelector('#stage .veil').hidden"),false,'running before Space');await g.key(' ');await sleep(250);t.ok(!g.closed,'Space closed the game');t.same(await g.eval("document.querySelector('#stage .veil').hidden"),true,'Space started it');
    await g.until("[...document.querySelectorAll('#stage button')].some(b=>b.offsetParent&&/again|retry|play/i.test(b.textContent))",9000);t.same(g.problems,[]);await g.click('#leaveGame');await gone(g);
  });
  await t('Continue Playing lists all four, newest first',async()=>{await home.until("document.querySelectorAll('#continue .resume').length===4",2500);t.same(await home.eval("[...document.querySelectorAll('#continue .resume')].map(x=>x.dataset.game)"),['snake','chess','username','memory'])});
  await t('no errors',async()=>t.same(home.problems,[]));
}finally{const bad=t.done();await b.close();process.exitCode=bad?1:0}})();
