'use strict';
// The seven action mini games in the page: every way to play them, two players on one keyboard, pause, records and medals.
const {launch,sleep,suite,BASE}=require('../driver.cjs'),{Rules,source}=require('../server.cjs');
const HOME='berbs.games.',G="document.querySelector('.casual').game()",GAMES=['snake','dash','pig','stack','blitz','patrol','lander'];
const list=JSON.parse(source('src/data/games.json')).games,route=id=>list.find(g=>g.id===id).launch.route,title=id=>list.find(g=>g.id===id).title;
const get=k=>'JSON.parse(localStorage.getItem('+JSON.stringify(HOME+k)+')||"null")';
(async()=>{const b=await launch(),t=suite('Mini games: every mode, two players, records, medals');try{
  const CODES={ArrowUp:38,ArrowDown:40,ArrowLeft:37,ArrowRight:39,Enter:13,' ':32,Shift:16};
  const press=(p,key,down=true)=>p.send('Input.dispatchKeyEvent',{type:down?'rawKeyDown':'keyUp',key,code:key===' '?'Space':key==='Shift'?'ShiftRight':key.length>1?key:'Key'+key.toUpperCase(),windowsVirtualKeyCode:CODES[key]||key.toUpperCase().charCodeAt(0)});
  const text=(p,sel)=>p.eval('document.querySelector('+JSON.stringify(sel)+').textContent.replace(/\\s+/g," ").trim()');
  const open=async(id,mark='m')=>{const p=await b.open(BASE+'?'+mark+'#'+route(id),[1366,768]);await p.until("!!document.querySelector('.casual')&&"+G+".state==='ready'");return p};
  // Chrome only draws the tab in front, and a game that is not drawn stands still.
  const front=p=>p.send('Page.bringToFront');
  const toMenu=async p=>{await front(p);if(await p.eval(G+'.state')==='running')await p.key('p');if(await p.eval(G+'.state')==='paused')await p.click('#menuMini')};
  const start=async p=>{await front(p);await p.click('#startMini');await p.until(G+".state==='running'&&"+G+'.wait<=0')};
  const fits=p=>p.eval("document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.casual button')].filter(x=>x.offsetParent).every(x=>{const r=x.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1})");
  const pages={};

  for(const id of GAMES)await t(title(id)+': every mode starts, P stops the clock, and the last mode is remembered',async()=>{
    const p=pages[id]=await open(id),modes=await p.eval("[...document.querySelectorAll('#modes button')].map(x=>x.dataset.mode)");t.ok(modes.length>1&&modes.includes('duel'),'modes: '+modes);t.same(await p.eval("document.querySelector('#modes [aria-pressed=true]').dataset.mode"),modes[0]);
    for(const m of modes){
      await p.click('#modes [data-mode='+m+']');t.same(await p.eval('['+G+'.mode,document.querySelector(".casual").dataset.players]'),[m,m==='duel'?'2':'1']);t.ok((await text(p,'#promptBody')).length>10&&(await text(p,'#tips')).length>10,m+' says nothing');t.ok(await fits(p),m+' is wider than the screen');
      await start(p);await p.until(G+'.round.time>.15');await p.key('p');t.same(await p.eval(G+'.state'),'paused');t.same(await text(p,'#promptTitle'),'Paused');const at=await p.eval(G+'.round.time');await sleep(200);t.same(await p.eval(G+'.round.time'),at,m+' went on during the pause');
      await p.key('p');await p.until(G+'.round.time>'+at);await p.key('Escape');t.same(await p.eval(G+'.state'),'paused');await p.click('#menuMini');t.same(await p.eval(G+'.state'),'ready');
    }
    await p.shot('mode-'+id);await p.eval('location.reload();1');await p.until("!!document.querySelector('.casual')&&"+G+".state==='ready'");t.same(await p.eval(G+'.mode'),modes.at(-1),'the last mode');t.same((await p.eval(get(id+'.save'))).count.plays,modes.length);t.same(p.problems,[]);
    return modes.join(', ');
  });
  // What each player has in their hands: a number that has to change when that player presses a key, and only then.
  const HAND={snake:['w','ArrowUp',"r.sim.peek().list.map(s=>s.dir.join())"],dash:['s','ArrowDown','r.sim.peek().runners.map(s=>s.duck)'],pig:['a','ArrowLeft','r.sim.peek().hands.map(h=>h.vx<-20)'],stack:['a','ArrowLeft','r.sim.peek().sides.map(s=>s.unit?s.unit.x:-1)'],blitz:['d','ArrowRight','r.sim.peek().bats.map(q=>Math.round(q.x)>r.w/2+4)'],patrol:['d','ArrowRight','r.sim.peek().ships.map(s=>s.vx>9)'],lander:['a','ArrowLeft','r.sim.peek().ships.map(s=>s.push)']};
  for(const id of GAMES)await t(title(id)+' for two: WASD and Space are player 1, the arrows and Enter player 2, both at once',async()=>{
    const p=pages[id];await front(p);const [one,two,hand]=HAND[id],now=()=>p.eval('(()=>{const r='+G+'.round;return '+hand+'})()');
    for(const who of [0,1]){
      await toMenu(p);await start(p);const was=await now();await press(p,who?two:one);await p.until('(()=>{const r='+G+'.round;return JSON.stringify(('+hand+')['+who+'])!=='+JSON.stringify(JSON.stringify(was[who]))+'})()');const is=await now();await press(p,who?two:one,false);if(id!=='stack')t.same(is[1-who],was[1-who],'the keys of player '+(who+1)+' also move the other one');
    }
    // Every key, and what the game hears.
    await p.eval('(()=>{const r='+G+'.round;window.heard=[];r.press=(a,p)=>{heard.push(a+(p+1))}})();1');const keys=['w','a','s','d',' ','ArrowUp','ArrowLeft','ArrowDown','ArrowRight','Enter'];for(const k of keys)await press(p,k);for(const k of keys)await press(p,k,false);
    t.same(await p.eval('heard'),['up1','left1','down1','right1','act1','up2','left2','down2','right2','act2']);if(id==='stack'){await p.eval('heard.length=0;1');for(const k of ['e','q','Shift']){await press(p,k);await press(p,k,false)}t.same((await p.eval('heard')).map(x=>x.slice(-1)),['1','1','2'])}
    t.same(await p.eval("document.documentElement.scrollTop+document.querySelector('#arcade').scrollTop"),0,'the keys scroll the page');t.same(p.problems,[]);
  });
  await t('two players: the winner is named, "Rematch" starts again, and no record is written',async()=>{
    const p=pages.patrol;await toMenu(p);await start(p);await p.eval(G+'.round.end={winner:1,text:"3 : 1"};1');await p.until(G+".state==='over'");
    t.same([await text(p,'#promptTitle'),await text(p,'#promptBody'),await text(p,'#startMini')],['Player 2 wins!','3 : 1','Rematch']);t.same([await p.eval(get('best.patrol')),(await p.eval(get('patrol.save'))).best],[null,{}]);await sleep(560);await p.key('Enter');await p.until(G+".state==='running'");
  });
  for(const id of GAMES)await pages[id].close();

  // ---- records and medals
  await t('a record from the old version is still there, only a better one replaces it, and every mode has its own',async()=>{
    const p=await b.open(BASE+'?old#/mini',[1366,768]);await p.until("!!document.querySelector('.shelf')");await p.eval("localStorage.clear();localStorage.setItem('"+HOME+"best.snake','390');1");await p.close();
    const g=await open('snake');t.ok(/Best: 390\. Next medal at 400\./.test(await text(g,'#promptBody')),await text(g,'#promptBody'));t.same(await g.eval("document.querySelector('#medal').className"),'medal is-silver'.replace('silver',['none','bronze','silver','gold'][Rules.medal('snake',390)]));
    const end=async score=>{await start(g);await g.eval('(()=>{const r='+G+'.round;r.score='+score+';r.end={won:false,text:"Test."}})();1');await g.until(G+".state==='over'")};
    await end(120);t.same(await g.eval(get('best.snake')),390,'a worse score replaced the record');t.ok(!/New best|That is/.test(await text(g,'#promptBody')));
    await end(410);t.same(await g.eval(get('best.snake')),410);t.ok(/Score 410\. That is silver!/.test(await text(g,'#promptBody')),await text(g,'#promptBody'));t.ok(await g.eval("!document.querySelector('#medal').hidden"));await g.shot('mini-medal');t.same(await g.eval("[...document.querySelectorAll('#goals .got')].length"),2);
    await end(420);t.ok(/New best!/.test(await text(g,'#promptBody')));await g.click('#modes [data-mode=maze]');t.same(await text(g,'#best'),'0');await end(150);t.same([await g.eval(get('best.snake')),(await g.eval(get('snake.save'))).best],[420,{maze:150}]);t.ok(/That is bronze!/.test(await text(g,'#promptBody')));t.same(g.problems,[]);await g.close();
  });
  await t('against the clock: only a finished run counts, and the shorter time wins',async()=>{
    const g=await open('stack'),run=async(time,won)=>{await start(g);await g.eval('(()=>{const r='+G+'.round;r.time='+time+';r.end={won:'+won+',text:"Test."}})();1');await g.until(G+".state==='over'")},low=async()=>((await g.eval(get('stack.save')))||{low:{}}).low;
    await g.click('#modes [data-mode=sprint]');await run(50,false);t.same(await low(),{},'a run that was given up');await run(140,true);t.same(await low(),{sprint:140000});t.ok(/Time 2:20\.00\. That is bronze!/.test(await text(g,'#promptBody')),await text(g,'#promptBody'));await run(160,true);t.same(await low(),{sprint:140000});await run(64.5,true);t.same(await low(),{sprint:64500});t.ok(/That is gold!/.test(await text(g,'#promptBody')));t.same(await text(g,'#best'),'1:04.50');await g.close();
  });
  await t('leaving in the middle of a game keeps the score, and the medal is on the card, in the list of records and for screen readers',async()=>{
    const g=await open('pig');await start(g);await g.eval(G+'.round.score=71;1');await g.click('#leaveGame');await g.until("!!document.querySelector('.shelf')");t.same(await g.eval(get('best.pig')),71);
    await g.eval("location.hash='#/mini';1");await g.until("!!document.querySelector('.shelf [data-game=pig] .meta .medal')");const seen=id=>g.eval("(()=>{const m=document.querySelector('.shelf [data-game="+id+"] .meta');return [m.querySelector('.medal')?m.querySelector('.medal').className:'',/Bronze|Silver|Gold/.test(m.textContent)?m.textContent.match(/(Bronze|Silver|Gold) medal/)[0]:'',/Best/.test(m.textContent)]})()");
    t.same([await seen('pig'),await seen('snake'),await seen('chess')],[['medal is-gold','Gold medal',true],['medal is-silver','Silver medal',true],['','',false]]);await g.shot('mini-cards');
    await g.eval("location.hash='#/profile';1");await g.until("document.querySelectorAll('#view .medal').length>=2");t.same(g.problems,[]);await g.close();
  });

  // ---- a phone
  for(const [w,h] of [[390,760],[760,390]])await t('on a phone, '+(w<h?'upright':'on its side')+': buttons for everybody, they work, and nothing sticks out',async()=>{
    const p=await b.open(BASE+'?phone#'+route('snake'),[w,h]);await p.size(w,h,true);
    for(const id of GAMES){
      await p.go(BASE+'?phone'+id+'#'+route(id));await p.until("!!document.querySelector('.casual')&&"+G+".state==='ready'");t.ok(await fits(p),id+' sticks out');t.ok(!/\bkeys?\b|WASD|arrow/i.test(await text(p,'#tips')),id+' talks about keys: '+await text(p,'#tips'));
      await p.click('#modes [data-mode=duel]');t.ok(await fits(p),id+' for two sticks out');const pads=await p.eval("[...document.querySelectorAll('.pad')].map(x=>x.offsetParent?x.children.length:0)");t.same(pads[0],pads[1],id+': not the same buttons for both');await p.eval("document.querySelector('.playfield').scrollIntoView({block:'center'});1");await p.shot('phone-'+w+'-'+id);
      if(pads[0]){
        // The first button of both players at the same time.
        await start(p);const at=await p.eval("['1','0'].map(n=>{const r=document.querySelector('.pad[data-player=\"'+n+'\"] button').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,id:+n+1}})"),what=await p.eval("document.querySelector('.pad button').dataset.command");
        t.ok(at.every(q=>q.x>0&&q.x<w),id+': a button is off the screen');
        await p.eval('(()=>{const r='+G+'.round;window.heard=[];r.press=(a,p)=>{heard.push(a+(p+1))}})();1');if(at.every(q=>q.y>0&&q.y<h)){await p.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:at});await p.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});t.same((await p.eval('heard')).sort(),[what+'1',what+'2'],id)}
      }
    }
    t.same(p.problems,[]);await p.close();
  });
}finally{const bad=t.done();await b.close();process.exitCode=bad?1:0}})();
