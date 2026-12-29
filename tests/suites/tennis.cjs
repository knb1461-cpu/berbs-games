'use strict';
// Table tennis in the page: mouse, WASD, arrows and fingers, two players on one keyboard, and what is remembered.
const {launch,sleep,suite,BASE}=require('../driver.cjs');
const M="document.querySelector('#tt').match()",book="JSON.parse(localStorage.getItem('berbs.games.tennis.save')||'{}')";
(async()=>{const b=await launch(),t=suite('Table tennis');try{
  const home=await b.open(BASE+'#/home',[1366,768]);await home.until("!document.querySelector('#boot')");let g;
  const press=(p,key,down=true)=>{const arrow={ArrowUp:38,ArrowDown:40,ArrowLeft:37,ArrowRight:39}[key];return p.send('Input.dispatchKeyEvent',{type:down?'rawKeyDown':'keyUp',key,code:arrow?key:'Key'+key.toUpperCase(),windowsVirtualKeyCode:arrow||key.toUpperCase().charCodeAt(0)})};
  const until=(p,code)=>p.until('(()=>{const m='+M+';return '+code+'})()');
  // Holds keys, puts both players in the middle, waits until somebody has moved, and says which way each of them went.
  const moves=async(p,keys,who=[0,1])=>{for(const k of keys)await press(p,k);await p.eval(M+'.players.forEach(x=>{x.u=x.vu=0});1');const went=JSON.parse(await p.until('(()=>{const u=['+who+'].map(i=>'+M+'.players[i].u);return u.some(x=>Math.abs(x)>.2)&&JSON.stringify(u.map(x=>Math.abs(x)<.1?"":x>0?"right":"left"))})()'));for(const k of keys)await press(p,k,false);return went};
  // Serves again and again until the match is over.
  const playOut=async p=>{const end=Date.now()+9e4;while(!await p.eval(M+".phase==='over'")){if(Date.now()>end)throw Error('the match does not end: '+await p.eval('JSON.stringify(['+M+'.phase,'+M+'.points])'));await p.key(' ');await sleep(200)}};
  const go=(p,sel)=>p.until('!!document.querySelector('+JSON.stringify(sel)+')').then(()=>p.click(sel));

  await t('the card on the start page opens it, with a menu for one player, two players and Rally',async()=>{
    await home.click('.shelf [data-game=tennis] .btn');g=await b.waitPage(p=>p!==home&&p.eval("document.body.classList.contains('gaming')"));await g.size(1366,768);
    await g.until("!!document.querySelector('.tt-mode')");t.same(await g.eval("[...document.querySelectorAll('.tt-mode b')].map(x=>x.textContent).filter(x=>/player|Rally/.test(x))"),['1 player','2 players','Rally']);
    await go(g,'[data-go=one]');t.same(await g.eval("[...document.querySelectorAll('.tt-rival')].map(x=>x.disabled)"),[false,true,true,true,true,true],'only the first rival is open');
  });
  await t('one player: the mouse, WASD and the arrow keys all move the paddle',async()=>{
    await go(g,'.tt-rival[data-what=duck]');await until(g,"m.phase==='serve'&&!m.players[0].bot&&m.players[1].bot.id==='duck'");
    // Nobody serves while the test looks at the controls.
    await g.eval('('+M+').server=0;1');const r=await g.eval("(()=>{const r=document.querySelector('.tt-view').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()"),mouse=(x,y)=>g.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:r[0]+r[2]*x,y:r[1]+r[3]*y});
    await mouse(.3,.8);await mouse(.62,.8);await until(g,'m.players[0].u>.15');await mouse(.38,.8);await until(g,'m.players[0].u<-.15');
    t.same([...await moves(g,['d'],[0]),...await moves(g,['a'],[0]),...await moves(g,['ArrowRight'],[0]),...await moves(g,['ArrowLeft'],[0])],['right','left','right','left']);
    await mouse(.45,.8);await mouse(.62,.8);await until(g,'m.players[0].u>.15');   // the mouse takes over again
  });
  await t('Space serves, P stops everything, and going on needs a moment to get ready',async()=>{
    await g.key(' ');await until(g,"m.phase!=='serve'");await g.key('p');await g.until("/Paused/.test(document.querySelector('#ttVeil').textContent)");
    const now=await g.eval(M+'.clock');await sleep(400);t.same(await g.eval(M+'.clock'),now,'the match went on during the pause');await g.key('p');await until(g,'m.clock!=='+now);t.same(await g.eval("document.querySelector('#ttVeil').hidden"),true);
  });
  await t('beating Berb is saved: a new paddle, the next rival, and the match in the records',async()=>{
    // One point is missing, and Berb stands still.
    await g.eval('(()=>{const m='+M+';m.points=[10,0];m.first=0;Object.assign(m.players[1].bot={...m.players[1].bot},{legs:0,wait:9});m.players[1].reach=0})();1');
    await playOut(g);
    await g.until("/You win/.test(document.querySelector('#ttVeil').textContent)");const s=await g.eval(book);t.same([s.count.won,s.count.duck,s.count.lost],[1,1,undefined]);t.ok(await g.eval("!!document.querySelector('.tt-prize')&&!!document.querySelector('[data-go=next]')"),'no prize');await g.shot('tennis-win');
    await go(g,'[data-go=menu]');await go(g,'[data-go=locker]');t.same(await g.eval("[...document.querySelectorAll('.tt-paddle')].map(x=>x.disabled)"),[false,false,true,true,true,true,true]);await go(g,'[data-go=paddle][data-what=duck]');await go(g,'[data-go=table][data-what=green]');
    await go(g,'[data-go=back]');await g.eval('location.reload();1');await g.until("!!document.querySelector('.tt-mode')");await go(g,'[data-go=locker]');t.same(await g.eval("[...document.querySelectorAll('.tt [aria-pressed=true]')].map(x=>x.dataset.what)"),['duck','green','on']);await go(g,'[data-go=back]');
  });
  await t('two players: two views, WASD moves only player 1, the arrows only player 2, both at the same time',async()=>{
    await go(g,'[data-go=two]');t.ok(/WASD/.test(await g.eval("document.querySelector('#ttVeil').textContent.replace(/\\s/g,'')")),'the keys are not shown');await go(g,'[data-go=play]');await until(g,"m.phase==='serve'&&!m.players[1].bot");
    t.same(await g.eval("[...document.querySelectorAll('.tt-view')].map(v=>v.dataset.who)"),['0','1']);t.same(await g.eval("[...document.querySelectorAll('.tt-side small')].map(x=>x.textContent)"),['WASD','Arrow keys']);
    t.same([await moves(g,['d']),await moves(g,['ArrowRight']),await moves(g,['a','ArrowLeft']),await moves(g,['d','ArrowLeft']),await moves(g,['ArrowLeft'])],[['right',''],['','right'],['left','left'],['right','left'],['','left']]);await g.shot('tennis-two');
  });
  await t('two players: only the one whose turn it is can serve, each with their own keys',async()=>{
    for(const who of [0,1]){await g.eval('(()=>{const m='+M+';m.phase="serve";m.clock=1;m.server='+who+';m.first='+who+'})();1');await g.key(who?'w':'ArrowUp');await sleep(120);t.same(await g.eval(M+'.phase'),'serve','the other player served for '+(who+1));await g.key(who?'ArrowUp':'w');await until(g,"m.phase!=='serve'")}
  });
  await t('two players: the winner is named, and nothing of it counts as beating a rival',async()=>{
    const before=await g.eval(book);await g.eval('(()=>{const m='+M+';m.points=[3,10];m.first=1;m.players[0].u=1.25;m.phase="serve";m.clock=1;m.server=1})();1');
    await playOut(g);
    await g.until("/Player 2 wins/.test(document.querySelector('#ttVeil').textContent)");const s=await g.eval(book);t.same([s.count,Object.keys(s.best).includes('longest')],[before.count,true]);
  });
  await t('Rally: the shots are counted and the record stays',async()=>{
    await go(g,'[data-go=menu]');await go(g,'[data-go=rally]');await until(g,"m.mode==='rally'");
    // A player who always gets there, until shot 6.
    await g.eval('(()=>{const m='+M+',old=m.step;m.step=dt=>{const p=m.players[0],f=m.phase==="rally"&&m.by===1&&m.foresee(0);p.input={point:f?{u:f.u,w:f.w}:{u:0,w:-1.6}};p.reach=p.hits<6?.4:0;return old(dt)}})();1');
    await g.until("/New record/.test(document.querySelector('#ttVeil').textContent)");t.same((await g.eval(book)).best.rally,6);t.ok(/6 shots/.test(await g.eval("document.querySelector('#ttVeil').textContent")));
    t.same(g.problems,[]);await g.click('#leaveGame');for(let i=0;i<40&&!g.closed;i++)await sleep(80);t.ok(g.closed,'the tab stayed open');
  });

  // ---- a phone
  await t('on a phone: a finger moves the paddle, two players sit across from each other with a finger each',async()=>{
    const p=await b.open(BASE+'?phone#table-tennis',[390,760]);await p.size(390,760,true);await p.eval('location.reload();1');await sleep(300);await p.until("document.readyState==='complete'&&!!document.querySelector('.tt-mode')");
    const touch=(type,points)=>p.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y,id])=>({x,y,id}))}),fit=async()=>t.same(await p.eval("[document.documentElement.scrollWidth<=innerWidth,[...document.querySelectorAll('.tt button')].filter(x=>x.offsetParent).every(x=>{const r=x.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1})]"),[true,true],'too wide');
    await fit();await go(p,'[data-go=one]');await fit();await go(p,'.tt-rival[data-what=love]');await until(p,"m.players[1].bot.id==='love'");await p.eval('('+M+').server=0;1');
    const r=await p.eval("(()=>{const r=document.querySelector('.tt-view').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()"),X=x=>r[0]+r[2]*x,Y=y=>r[1]+r[3]*y;
    await touch('touchStart',[[X(.5),Y(.85),1]]);await touch('touchMove',[[X(.8),Y(.85),1]]);await until(p,'m.players[0].u>.1');await touch('touchMove',[[X(.2),Y(.85),1]]);await until(p,'m.players[0].u<-.1');await touch('touchEnd',[]);
    await p.click('#ttPause');await go(p,'[data-go=menu]');await go(p,'[data-go=two]');await fit();await go(p,'[data-go=play]');await until(p,"!m.players[1].bot");t.same(await p.eval("[document.querySelector('#tt').dataset.stacked,document.querySelector('#tt').dataset.turned]"),['true','true']);await p.shot('tennis-phone-two');
    // Player 1 holds the lower half. Player 2 sits across, so their right is the left side of the screen.
    const v=await p.eval("[...document.querySelectorAll('.tt-view')].map(c=>{const r=c.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width,r.height]})"),spot=(i,u)=>i?[v[1][0]-u*v[1][2],v[1][1]-v[1][3]*.3,2]:[v[0][0]+u*v[0][2],v[0][1]+v[0][3]*.3,1];
    await touch('touchStart',[spot(0,0)]);await touch('touchStart',[spot(0,0),spot(1,0)]);await touch('touchMove',[spot(0,.3),spot(1,.3)]);await until(p,'m.players[0].u>.1&&m.players[1].u>.1');await touch('touchMove',[spot(0,.3),spot(1,-.3)]);await until(p,'m.players[0].u>.1&&m.players[1].u<-.1');await touch('touchEnd',[]);
    t.same(p.problems,[]);await p.close();
  });
  await t('every menu fits on small screens, upright and sideways, with four tables to choose from',async()=>{
    for(const [w,h] of [[320,568],[360,640],[390,760],[568,320],[844,390]]){
      const p=await b.open(BASE+'?small'+w+'#table-tennis',[w,h]);await p.size(w,h,true);await p.eval('location.reload();1');await sleep(300);await p.until("document.readyState==='complete'&&!!document.querySelector('.tt-mode')");
      const fit=async name=>t.same(await p.eval("(()=>{const v=document.querySelector('#ttVeil');return [v.scrollWidth<=v.clientWidth,document.documentElement.scrollWidth<=innerWidth,[...v.querySelectorAll('button')].filter(x=>x.offsetParent).filter(x=>{const r=x.getBoundingClientRect();return r.left<0||r.right>innerWidth+1||x.scrollWidth>x.clientWidth+1}).map(x=>x.textContent.trim())]})()"),[true,true,[]],name+' on '+w+'x'+h);
      await fit('the start');
      for(const name of ['one','two','locker','how']){await go(p,'[data-go='+name+']');await fit(name);if(name==='locker')t.same(await p.eval("document.querySelectorAll('.tt [data-go=table]').length"),4);await p.shot('tennis-'+w+'-'+name);await go(p,'[data-go=back]');await p.until("!!document.querySelector('.tt-mode')")}
      t.same(p.problems,[]);await p.close();
    }
  });
  await t('no errors on the launcher page',async()=>t.same(home.problems,[]));
}finally{const bad=t.done();await b.close();process.exitCode=bad?1:0}})();
