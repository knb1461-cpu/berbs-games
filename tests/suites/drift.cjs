'use strict';
// Drift RNG! inside the launcher, with real keys, clicks, fingers and a pretend gamepad. The numbers behind it are tested in
// drift-rules.cjs.
const {launch,sleep,suite,BASE}=require('../driver.cjs');
const KEY='portAzure.save.v3';
const MENUS=['phone','races','awards','map','packs','garage','custom','parts','drift','jobs','bank','saves','codes','board','settings','profile','messages'];
(async()=>{
  const b=await launch(),t=suite('Drift RNG!');
  const json=async(p,code)=>JSON.parse(await p.game('JSON.stringify('+code+')'));
  const until=async(p,code,ms=30000)=>{const end=Date.now()+ms;while(Date.now()<end){const x=await p.game(code);if(x)return x;await sleep(40)}throw Error('Timed out waiting for: '+code)};
  // Keys that stay down until they are let go.
  const CODES={w:'KeyW',a:'KeyA',s:'KeyS',d:'KeyD',' ':'Space'},key=(p,type,k)=>p.send('Input.dispatchKeyEvent',{type:type==='down'?'rawKeyDown':'keyUp',key:k,code:CODES[k]||k,windowsVirtualKeyCode:({' ':32,ArrowUp:38,ArrowLeft:37,ArrowRight:39,ArrowDown:40})[k]||k.toUpperCase().charCodeAt(0)});
  const down=(p,k)=>key(p,'down',k),up=(p,k)=>key(p,'up',k);
  // The game sits in a frame that fills the window, so its buttons have to be looked up in there.
  const spot=async(p,sel)=>{
    const r=await json(p,`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,h=document.elementFromPoint(x,y);return {x,y,free:!!h&&(e===h||e.contains(h)||h.contains(e)),by:h?h.outerHTML.slice(0,80):'nothing'}})()`);
    if(!r)throw Error('nothing matches '+sel);if(!r.free)throw Error(sel+' is covered by '+r.by);
    const f=await p.eval("(()=>{const r=document.querySelector('iframe').getBoundingClientRect();return {x:r.x,y:r.y}})()");return {x:r.x+f.x,y:r.y+f.y};
  };
  const tap=async(p,sel)=>p.click(await spot(p,sel)),act=(p,a)=>tap(p,'[data-act="'+a+'"]');
  const start=async(p,save)=>{
    await p.eval("location.hash='#/home';1");await p.until("!document.querySelector('iframe')");
    await p.eval("localStorage.removeItem('"+KEY+"');localStorage.removeItem('"+KEY+".backup');1");if(save)await p.eval("localStorage.setItem('"+KEY+"',"+JSON.stringify(JSON.stringify(save))+");1");
    await p.eval("location.hash='#drift-rng';1");await p.gameUp("typeof save==='function'&&!!activeCar&&simTime>.1");
  };
  // The rest of the tests want a player who knows the controls, a clear day, and no challenge that pays in between.
  const known=async(p,save)=>{await start(p,save);await p.game("data.plus.coach=9;data.plus.time=0;data.plus.rain=0;wet=0;data.plus.day=today();listed=[];1")};
  try{
    const p=await b.open(BASE+'?drift',[1366,768]);await p.until("!document.querySelector('#boot')");await p.send('Page.bringToFront');
    let old;
    await t('keys work at once, and the coach leads a new player to the first paid slide',async()=>{
      await start(p);old=await json(p,'initial()');await until(p,"/Hold W to drive/.test($('coach').innerText.replace(/\\s+/g,' '))");await p.shot('drift-1-start');
      await down(p,'w');await until(p,'data.plus.coach>=1');await until(p,"/steer with/.test($('coach').innerText)");await until(p,'v.z<141');
      await down(p,'d');await down(p,' ');await until(p,'data.plus.coach>=2');await up(p,' ');await until(p,'data.plus.coach>=3',15000);await up(p,'d');await up(p,'w');
      await until(p,'data.runs>0',15000);await until(p,'data.plus.coach>=4');const [money,runs]=await json(p,'[data.money,data.runs]');t.ok(money>5500&&runs===1,'money '+money);
      await until(p,'data.plus.coach>=5&&!$("coach").innerText',20000);return 'first slide paid $'+(money-5500);
    });
    await t('the arrow keys drive, too',async()=>{
      await known(p);await down(p,'ArrowUp');await until(p,'v.speed>8');await down(p,'ArrowRight');await until(p,'v.yaw>.12');await up(p,'ArrowRight');await up(p,'ArrowUp');await down(p,'ArrowDown');await until(p,'v.speed<2');await up(p,'ArrowDown');
    });
    await t('menus: P opens the phone, the arrow keys walk through it, Enter opens an app, Escape leaves',async()=>{
      await known(p);await p.key('p');await until(p,'phone');const seen=[];
      for(let i=0;i<20;i++){await p.key('ArrowRight');const now=await p.game("document.activeElement.dataset.act||''");if(now==='go:races')break;seen.push(now)}
      t.same(await p.game("document.activeElement.dataset.act"),'go:races','walked over '+seen);t.same(seen,['go:garage','go:packs','go:parts','go:custom','go:drift']);await p.key('Enter');await until(p,"mode==='races'");await p.key('Escape');await until(p,"!mode&&!phone&&$('overlay').hidden");
    });
    await t('menus: the arrow keys reach every button of every menu',async()=>{
      await known(p);await p.game("data.owned=data.owned.map(()=>1);data.passes=['ridge'];data.rolls=5;data.runs=30;1");
      const r=await json(p,`(()=>{const bad=[];let n=0;for(const m of ${JSON.stringify(MENUS)}){openApp(m);moveFocus(0,1);const been=new Set([document.activeElement]),todo=[document.activeElement];
        while(todo.length){const e=todo.pop();for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]]){if(x&&/^(range|select)/.test(e.type))continue;e.focus({preventScroll:true});moveFocus(x,y);const f=document.activeElement;if(!been.has(f)){been.add(f);todo.push(f)}}}
        for(const e of stops()){n++;if(!been.has(e))bad.push(m+': '+(e.dataset.act||e.id||e.type))}}closeAll();return {bad:bad.slice(0,8),n}})()`);t.same(r.bad,[]);t.ok(r.n>250,'only '+r.n);return r.n+' buttons';
    });
    await t('menus: left and right change a list and a slider, up and down walk past them',async()=>{
      await known(p);await p.game("openApp('settings');document.querySelector('input[type=range]').focus();1");const before=await p.game('data.settings.volume');await p.key('ArrowLeft');const after=await p.game('data.settings.volume');t.same(after,before-5);
      await p.key('ArrowDown');t.ok(await p.game("document.activeElement!==document.querySelector('input[type=range]')&&data.settings.volume==="+after),'stuck on the slider');
      await p.game("openApp('custom');document.querySelector('select').focus();1");const list=await p.game("document.querySelector('select').dataset.build"),was=await p.game('draft.'+list);await p.key('ArrowRight');t.same(await p.game('draft.'+list),was+1);await p.key('ArrowDown');t.ok(await p.game("document.activeElement!==document.querySelector('select')&&draft."+list+'==='+(was+1)),'stuck on the list');await p.game('closeAll();1');
    });
    await t('a gamepad drives, steers, opens the phone and presses its buttons',async()=>{
      await known(p);await p.game("window.pad={connected:true,buttons:Array.from({length:17},()=>({value:0})),axes:[0,0,0,0]};navigator.getGamepads=()=>[pad];window.looks=0;window.oldPad=readPad;readPad=()=>{oldPad();window.looks++};1");
      // A button stays down until the game has looked at it, and up until it has seen that, too.
      const seen=async()=>{const n=await p.game('window.looks');await until(p,'window.looks>'+(n+1))},press=async n=>{await p.game('pad.buttons['+n+'].value=1;1');await seen();await p.game('pad.buttons['+n+'].value=0;1');await seen()};
      await p.game('pad.buttons[7].value=1;1');await until(p,'v.speed>9');await p.game('pad.axes[0]=.9;1');await until(p,'v.yaw>.15');await p.game('pad.buttons[5].value=1;1');await until(p,'v.drifting');await p.game('pad.buttons[5].value=0;pad.axes[0]=0;pad.buttons[7].value=0;1');
      await press(9);await until(p,'phone');await press(13);await press(13);await press(15);const app=await p.game("document.activeElement.dataset.act");await press(0);await until(p,'!!mode');t.same('go:'+await p.game('mode'),app);
      await press(1);await until(p,'phone');await press(1);await until(p,'!phone&&!mode');
      // The camera app: the stick walks around the car, the trigger comes closer, A takes the picture.
      await p.game("openApp('photo');1");const [yaw,far]=await json(p,'[shot.yaw,shot.dist]');await p.game('pad.axes[2]=1;pad.buttons[7].value=1;1');await sleep(400);await p.game('pad.axes[2]=0;pad.buttons[7].value=0;1');const [turned,near]=await json(p,'[shot.yaw,shot.dist]');t.ok(Math.abs(turned-yaw)>.2&&near<far-.2,'camera '+[yaw,turned,far,near]);
      await p.game("window.realClick=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=()=>{};1");await press(0);await until(p,'data.plus.photos===1');await sleep(200);await p.game('HTMLAnchorElement.prototype.click=realClick;1');await press(1);await until(p,'!shot&&!mode');
      // Held to the side in a menu it goes on step by step.
      await p.game("openApp('phone');pad.buttons[15].value=1;1");await until(p,"document.activeElement.dataset.act==='go:custom'",9000);await p.game('pad.buttons[15].value=0;closeAll();navigator.getGamepads=()=>[];1');await until(p,'padGas===0');
    });

    await t('a race from the phone to the goal, with nothing but W',async()=>{
      await known(p);await tap(p,'#wallet [data-go=phone]');await act(p,'go:races');await act(p,'race:0:0');await until(p,"$('count').innerText.trim()==='3'");await p.shot('drift-2-race');
      const at=await json(p,'[v.x,v.z]');await down(p,'w');await sleep(400);t.same(await json(p,'[v.x,v.z]'),at,'the car moved before GO');
      await until(p,'startIn===0&&race.time>1.5');t.ok(/Haru/.test(await p.game("$('eventHUD').innerText")),'HUD: '+await p.game("$('eventHUD').innerText"));
      await until(p,"mode==='summary'",45000);await up(p,'w');const [won,time,money,next]=await json(p,"[summary.won,summary.time,data.money,document.querySelector('.hot[data-act]').innerText]");
      t.ok(won,'lost after '+time+' s');t.same([money,next],[6200,'Race Mika']);await p.shot('drift-3-won');t.same(await p.eval("JSON.parse(localStorage.getItem('"+KEY+"')).plus.beat"),{0:1},'saved');return time+' s';
    });
    await t('Start over and Abandon in the middle of a race',async()=>{
      await known(p);await p.game('startRace(1,0);startIn=0;1');await until(p,'race.time>.5');await p.key('p');await act(p,'go:races');await act(p,'again');await until(p,'race&&startIn>1&&race.time===0');t.same(await json(p,'[race.k,race.level,mode]'),[1,0,'']);
      await p.key('p');await act(p,'go:races');await act(p,'exit');await until(p,'!race&&!mode');t.same(await p.game('data.money'),5500);
    });
    await t('stuck at a wall, or far away from the race course: a button brings the car back',async()=>{
      await known(p);const [x,z,yaw]=await json(p,"(()=>{const w=walls.filter(o=>o.w>4&&o.d>4&&o.x<500&&hyp(o.x,o.z-182)<220)[0];return [w.x-w.w-3.2,w.z,Math.PI/2]})()");await p.game('stopCar('+[x,z,yaw]+');1');await down(p,'w');
      await until(p,"/Back to the road/.test($('nearby').innerText)",15000);await up(p,'w');await p.shot('drift-9-stuck');await act(p,'reset');await until(p,"!/Back to/.test($('nearby').innerText)");t.ok(await p.game('xs.some(x=>abs(x-v.x)<9)||zs.some(z=>abs(z-v.z)<9)'),'not on a road: '+await json(p,'[v.x,v.z]'));
      await down(p,'w');await until(p,'v.speed>5');await up(p,'w');
      await p.game('stopCar(-3.25,182,0);startRace(0,0);startIn=0;1');await until(p,'race.time>.1');await p.game('v.x+=40;1');await until(p,"/Back to the course/.test($('eventHUD').innerText)");await act(p,'reset');await until(p,"race&&race.away<4&&!/Back to/.test($('eventHUD').innerText)");await p.game('leaveRace();1');
    });
    await t('an event with a countdown, three stars, and again',async()=>{
      await known(p);await p.key('p');await act(p,'go:drift');await act(p,'event:0');await until(p,'event&&startIn>2');await until(p,'startIn===0',9000);await p.game('Object.assign(run,{score:2000,meters:200,peak:3.2});event.left=.05;1');
      await until(p,"mode==='summary'");await p.shot('drift-4-stars');t.same(await json(p,"[summary.stars,document.querySelectorAll('.stars.big .on').length,data.plus.best[0],data.records[0].score]"),[3,3,2000,2000]);await act(p,'event:0');await until(p,'event&&!mode&&run.score===0');await p.game('exitActivity();closeAll();1');
    });
    await t('a delivery: arrows on the road, and the bonus for being in time',async()=>{
      await known(p);await p.key('p');await act(p,'go:jobs');await act(p,'job:4');await until(p,'job&&route&&route.line.length>40');await p.game('stopCar(-4,62,0);1');await down(p,'w');await until(p,'!job',15000);await up(p,'w');t.same(await json(p,'[data.money,data.jobs,waypoint]'),[5500+1820,1,null]);
    });
    await t('a lucky cat on the way',async()=>{
      await known(p);await p.game('stopCar(-14.4,170,0);1');await sleep(300);await p.shot('drift-5-cat');await down(p,'w');await until(p,'data.plus.cats.length===1',15000);await up(p,'w');t.same(await json(p,"[data.money,$('call').textContent]"),[5900,'LUCKY CAT 1 / 20']);
    });

    await t('packs: the reel turns, Space skips it, and the next one opens from there',async()=>{
      await known(p);await tap(p,'#wallet [data-go=packs]');await act(p,'drop');const where="new DOMMatrix(getComputedStyle(document.querySelector('.strip')).transform).e",a=await p.game(where);await until(p,where+'<'+(a-300),9000);await p.shot('drift-6-reel');
      await p.key(' ');await until(p,"!reel&&!!document.querySelector('.gift')");await act(p,'gift:3');await until(p,'!!reel');await act(p,'reel');await until(p,"!reel&&!!document.querySelector('.gift')");await act(p,'gift:0');await until(p,'!data.pending');t.same(await json(p,'[data.rolls,data.owned.reduce((a,b)=>a+b)]'),[1,3]);
      await act(p,'drop');await until(p,"!!document.querySelector('.gift')",9000);return 'the third one ran to the end';
    });
    await t('the camera app: drag, zoom, a look, and a real picture',async()=>{
      await known(p);await p.key('k');await until(p,"mode==='photo'&&$('hud').hidden&&!$('lens').hidden");const yaw=await p.game('shot.yaw');
      await p.send('Input.dispatchMouseEvent',{type:'mousePressed',x:500,y:300,button:'left',clickCount:1});await p.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:640,y:310,button:'left',buttons:1});await p.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:640,y:310,button:'left',clickCount:1});t.ok(Math.abs(await p.game('shot.yaw')-yaw)>.5,'the view did not turn');
      const far=await p.game('shot.dist');await act(p,'shot:zoom:-1');t.ok(await p.game('shot.dist')<far,'no zoom');const here=await json(p,'[shot.yaw,shot.dist]');await p.key('ArrowLeft');await p.key('-',{code:'Minus'});const there=await json(p,'[shot.yaw,shot.dist]');t.ok(there[0]!==here[0]&&there[1]>here[1],'arrow keys and minus: '+here+' > '+there);await act(p,'shot:look');await p.shot('drift-7-camera');
      await p.game("window.got=null;window.realClick=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){got={name:this.download,url:this.href}};1");await p.key('k');await until(p,'!!got');
      const [name,type,w,h,colors]=JSON.parse(await p.game("await (async()=>{const f=await (await fetch(got.url)).blob(),i=await createImageBitmap(f),c=document.createElement('canvas');c.width=64;c.height=36;const a=c.getContext('2d');a.drawImage(i,0,0,64,36);const d=a.getImageData(0,0,64,36).data,s=new Set();for(let k=0;k<d.length;k+=4)s.add((d[k]>>4)+','+(d[k+1]>>4)+','+(d[k+2]>>4));HTMLAnchorElement.prototype.click=realClick;return JSON.stringify([got.name,f.type,i.width,i.height,s.size])})()"));
      t.ok(name==='drift-rng-1.png'&&type==='image/png'&&w>=1366&&h>=700&&colors>60,[name,type,w,h,colors+' colors'].join(' '));await p.key('Escape');await until(p,"!shot&&!mode&&!$('hud').hidden&&!screen3.style.filter");return w+' x '+h;
    });
    await t('the radio really plays, N changes the song, and Off is silent',async()=>{
      await known(p);await p.click({x:683,y:300});await p.key('n');const loud="(()=>{if(!soundCtx||!musicVol)return 0;if(!window.ear){window.ear=soundCtx.createAnalyser();musicVol.connect(ear)}const a=new Float32Array(2048);ear.getFloatTimeDomainData(a);return Math.max(...a.map(Math.abs))})()";
      t.same(await p.game('data.plus.radio'),2);await until(p,'!!player&&'+loud+'>.004',30000);await p.key('n');t.same(await p.game('data.plus.radio'),3);await p.key('n');await until(p,'data.plus.radio===0&&!player&&'+loud+'<.0005',9000);
    });

    await t('a backup from the old version: refused if damaged, taken if good',async()=>{
      await known(p);const back={...old,money:43210,name:'Old Friend',runs:12};delete back.plus;await p.key('p');await act(p,'go:saves');
      const give=text=>p.game("(()=>{const d=new DataTransfer();d.items.add(new File(["+JSON.stringify(text)+"],'save.json',{type:'application/json'}));const i=$('import');i.files=d.files;i.dispatchEvent(new Event('change',{bubbles:true}))})();1");
      await give('{"version":3,"money":9}');await until(p,"$('toast').classList.contains('show')&&/Could not read/.test($('toast').textContent)");t.same(await p.game('!!document.querySelector("[data-act=restore]")'),false);
      await give(JSON.stringify(back));await until(p,'!!document.querySelector("[data-act=restore]")');await act(p,'restore');await until(p,'data.money===43210');t.same(await json(p,'[data.name,data.plus.coach,data.runs,mode]'),['Old Friend',9,12,'']);
    });
    await t('leaving with the Home button keeps the new part of the save, and coming back finds it',async()=>{
      await known(p);await p.game('data.plus.cats=[4,9];data.plus.times={1:8123};data.plus.radio=0;1');await p.click('#goHome');await p.until("!document.querySelector('iframe')");
      const s=JSON.parse(await p.eval("localStorage.getItem('"+KEY+"')"));t.same([s.plus.cats,s.plus.times],[[4,9],{1:8123}]);await p.eval("location.hash='#drift-rng';1");await p.gameUp("typeof save==='function'&&!!activeCar");t.same(await json(p,'[data.plus.cats,data.plus.times,data.plus.radio]'),[[4,9],{1:8123},0]);
    });
    await t('a slow computer gets a softer picture, and a sharp one again later',async()=>{
      await known(p);await until(p,'simTime>4.2');const full=await p.game('screen3.width');await p.game('for(let i=0;i<4;i++){fps=20;keepUp()}1');const soft=await p.game('screen3.width');t.ok(soft<full*.9,full+' > '+soft);await p.game('for(let i=0;i<30;i++){fps=60;keepUp()}1');t.same(await p.game('screen3.width'),full);
    });

    for(const [w,h,name] of [[390,844,'phone'],[844,390,'phone on its side'],[360,640,'small phone'],[1024,768,'tablet'],[1093,614,'Chromebook']])await t('every menu fits: '+name,async()=>{
      const touch=w<900;await p.size(w,h,touch);await known(p);await p.game("data.owned=data.owned.map(()=>1);data.passes=['ridge'];1");const bad=[];
      for(const m of MENUS){
        await p.game("openApp('"+m+"');1");await sleep(60);
        const r=await json(p,"(()=>{const e=document.querySelector('#overlay>*'),q=e.getBoundingClientRect(),c=$('content'),out=[];if(q.left<-1||q.right>innerWidth+1||q.top<-1||q.bottom>innerHeight+1)out.push('sticks out '+[q.left,q.top,q.right,q.bottom].map(Math.round));if(c&&c.scrollWidth>c.clientWidth+1)out.push('scrolls sideways '+c.scrollWidth+' of '+c.clientWidth);if(/undefined|NaN|\\[object/.test(e.innerText))out.push('text: '+e.innerText.match(/.{0,20}(undefined|NaN|\\[object).{0,20}/)[0]);for(const b of e.querySelectorAll('button')){const s=b.getBoundingClientRect();if(s.width&&b.scrollWidth>b.clientWidth+3&&getComputedStyle(b).overflow!=='hidden')out.push('text cut: '+b.innerText.slice(0,24))}return [...new Set(out)]})()");
        for(const x of r)bad.push(m+': '+x);
      }
      await p.game('closeAll();1');t.same(bad,[]);
    });
    await t('fingers: hold Gas, slide over to Brake without letting go, steer with the other hand',async()=>{
      await p.size(844,390,true);await known(p);
      // Chrome says that a mouse is the main pointer even when it plays a phone, so the rules for fingers are switched on by hand.
      await p.game("{const s=document.createElement('style');s.textContent=[...document.styleSheets].flatMap(s=>[...s.cssRules]).filter(r=>r.media&&/pointer:\\s*coarse/.test(r.conditionText)&&(!/max-height/.test(r.conditionText)||innerHeight<=510)).map(r=>[...r.cssRules].map(x=>x.cssText).join('\\n')).join('\\n');document.head.append(s)}1");
      const at=async n=>{const q=await spot(p,'[data-pad='+n+']');return [q.x,q.y]},send=(type,points)=>p.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id}))}),held=()=>json(p,'[...keys].sort()');
      const gas=await at('gas'),brake=await at('brake'),right=await at('right');await send('touchStart',[gas]);t.same(await held(),['KeyW']);await until(p,'v.speed>7');await p.shot('drift-8-touch');
      await send('touchStart',[gas,right]);t.same(await held(),['KeyD','KeyW']);await send('touchMove',[brake,right]);t.same(await held(),['KeyD','KeyS']);await until(p,'v.speed<4');await send('touchEnd',[]);t.same(await held(),[]);
      const hit=await json(p,"(()=>{const a=[...$('pad').children].map(e=>e.getBoundingClientRect());return [a.every(r=>r.width>44&&r.height>44&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight),a.some((r,i)=>i&&r.left<a[i-1].right)]})()");t.same(hit,[true,false],'pedals');
    });
    await t('no errors',async()=>t.same(p.problems,[]));
  }finally{const bad=t.done();await b.close();process.exitCode=bad?1:0}
})();
