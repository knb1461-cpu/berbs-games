'use strict';
// pool24z: every screen a player can reach, with every button on it. Each button is pressed once, on a screen that was opened anew,
// and something has to happen. Nothing may be covered, cut off, unfinished or strange. Only Multiplayer is not there yet.
const {table,rich,suite,sleep}=require('../pool24z.cjs');

(async()=>{
  const T=suite('pool24z: every screen and every button'),J=JSON.stringify,[a,b]=await Promise.all([table(),table()]),words={};
  const none=(l,note='')=>{if(l.length)throw Error(`${l.length} problems: `+l.slice(0,14).join(' | '));return note};
  const SAVE=rich({last:{mode:'normal',rival:'expert',best:1},pin:'cues:runway',secrets:Object.fromEntries(Array.from({length:21},(_,i)=>[i+1,1.7e12+i*864e5])),lessons:[1,1,0,0,0,0],best:{crazy:1500,china:900,run:3,combo:2},stats:{racks:3,wins:2,won:{rookie:2,regular:0,expert:0},crazy:1,china:1,pots:9}});

  // Eyes and ears inside of the page: which buttons there are, and a description of everything that a press could change
  const eyes=g=>g.p.eval(`(()=>{const A=INSIDE.app;if(globalThis.HEARD)return;globalThis.HEARD=[];const play=A.sound.play.bind(A.sound);A.sound.play=(n,o)=>{HEARD.push(n);return play(n,o)};
    const top=()=>{const m=document.querySelector('#modal'),s=document.querySelector('#screen');return !m.hidden?m:!s.hidden?s:document.querySelector('#ui')};
    globalThis.BUTTONS=()=>[...top().querySelectorAll('button,input[type=range],input[type=checkbox]')].filter(e=>e.getClientRects().length&&!e.disabled&&!e.closest('[inert]')&&getComputedStyle(e).visibility!=='hidden');
    globalThis.STATE=()=>{const c=document.querySelector('#ui').cloneNode(true);for(const e of c.querySelectorAll('.clock,.pop'))e.remove();const S=A.stage,y=A.play;return JSON.stringify([c.innerHTML,[...document.querySelectorAll('input,textarea')].map(e=>[e.checked,e.value]),{...A.save.data,n:0},S.constructor.name,S.zoom,S.yaw,S.camera,!!S.reel,y.phase,y.side,y.up,y.pin,!!document.fullscreenElement])};
  })();1`);
  const open=async(g,[name,code,ready,after])=>{
    await g.run("if(!A.ui.modal.hidden)A.ui.modalEnd();if(document.fullscreenElement)document.exitFullscreen()");await sleep(25);await g.run('A.save.data.resume=null;'+code);
    await g.until(`A.ui.loadBox.hidden&&(${ready})`);await g.hold();await g.fast(.05);if(after)await after(g);
  };
  // Presses every button of a screen. Buttons that are already the chosen one may do nothing.
  const every=async(g,s)=>{
    const bad=[],name=s[0];await open(g,s);const l=await g.look();words[name]=l.text;bad.push(...l.bad.map(t=>`${name}: ${t}`));if(l.off.length&&!s[4])bad.push(`${name}: switched off: ${l.off.join(', ')}`);
    const n=await g.p.eval('BUTTONS().length');for(let i=0;i<n;i++){
      if(i)await open(g,s);const q=await g.p.eval(`(()=>{const e=BUTTONS()[${i}];if(!e)return null;if(['aria-pressed','aria-selected'].some(k=>e.getAttribute(k)==='true')||e.getAttribute('aria-current'))return 'chosen';e.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});const r=e.getBoundingClientRect();return [r.x+r.width*(e.type==='range'?.2:.5),r.y+r.height/2,(e.getAttribute('aria-label')||e.textContent.trim()||e.type).slice(0,40)]})()`);if(!q){bad.push(`${name}: button ${i} is gone when the screen is opened again`);continue}if(q==='chosen'||q[2]==='Play it again')continue;   // that film has its own test
      await g.mouse(q[0],q[1],{buttons:false});await g.fast(.05);await g.p.eval('globalThis.WAS=STATE();HEARD.length=0;1');await g.mouse(q[0],q[1],{hold:10});let ok=false;for(let k=0;k<12&&!ok;k++){await sleep(k?90:35);if(k)await g.fast(.05);ok=await g.p.eval("STATE()!==WAS||HEARD.some(n=>!['click','tap','move','back','none'].includes(n))")}
      if(!ok)bad.push(`${name}: “${q[2]}” does nothing`);await g.until('A.ui.loadBox.hidden');
    }
    return [bad,n];
  };
  const all=async(g,list)=>{const bad=[];let n=0;for(const s of list){const [l,k]=await every(g,s);bad.push(...l);n+=k}return none(bad,n+' buttons')};
  // The same screens in other windows. Nobody has to press anything there.
  const looks=async(g,list,sizes)=>{const bad=[];let n=0;for(const [w,h] of sizes){await g.size(w,h);for(const s of list){await open(g,s);const l=await g.look();n+=l.names.length;bad.push(...l.bad.map(t=>`${s[0]} ${w}x${h}: ${t}`));await g.p.shot(`${s[0].replace(/\W+/g,'-').toLowerCase()}-${w}`)}}await g.size(1366,768);return none(bad,n+' controls')};

  const click=id=>`A.home();document.querySelector('[data-id=${id}]').click()`,at=n=>`A.ui.name.split(' ')[0]==='${n}'`,ask='!A.ui.modal.hidden';
  const MENUS=[
    ['welcome','A.data.welcomed=false;A.welcome()',at('welcome')],['title','A.home()',at('home')],['title with an open game',"A.start('normal',{force:true,rival:'expert'}).then(()=>INSIDE.app.home())","A.ui.name==='home'&&A.data.resume"],['modes','A.home();A.modes()',at('modes')],['setup','A.home();A.setup()',at('setup')],
    ['challenges',"A.data.daily.list.forEach((c,i)=>{c.got=false;c.have=i?1:INSIDE.get('data.js').CHALLENGES.find(q=>q.id===c.id).goal});"+click('challenges'),at('challenges')],['settings',click('settings'),at('settings')],['Secret Book',"A.home();A.leaveTo('secrets')",at('book')]],
  WINDOWS=[['controls','A.home();A.ui.controls()',ask],['what is new','A.home();A.ui.news()',ask],['copy the save','A.home();A.ui.copySave()',ask],['load a save','A.home();A.ui.loadSave()',ask]],
  SHOP=[['shop',"A.home();A.leaveTo('shop')","S.where==='shop'",null,true],['locker',"A.home();A.leaveTo('locker')","S.where==='locker'",null,true],['locker, sets',"A.home();A.leaveTo('locker').then(()=>document.querySelector('[data-k=\"t-sets\"]').click())","!!document.querySelector('[data-k=\"s0\"]')",null,true]];
  const start=(mode,o='',then='')=>`A.home();A.start('${mode}',{force:true${o}})${then?`.then(()=>{const A=INSIDE.app,S=A.stage;${then}})`:''}`,MODES=['normal','crazy','china','practice','tutorial'];
  const PAUSE=MODES.map(m=>['pause in '+m,start(m,'','A.pause()'),at('pause')]),
  RESULTS=[['a rack is won',start('normal',",rival:'regular',best:1","S.finish({win:0,line:'The 8 is down.'})"),at('results')],['one of three racks is lost',start('normal',",rival:'expert',best:3","S.finish({win:1,line:'The 8 went down too early.'})"),at('results')],['a run of Crazy is over',start('crazy','',"S.run.score=2400;S.run.shot=10;S.finish()"),at('results')],['China without a hit',start('china','','S.run.round=3;S.finish()'),at('results')],['six lessons are done',start('tutorial','',"A.data.lessonsPaid=false;S.reward()"),at('results')]],
  ASKED=[['a game is waiting',"A.start('normal',{force:true}).then(()=>{const A=INSIDE.app;A.home();A.start('practice')})",ask],['not a legal break',start('normal','','S.queue.length=0;S.match.offer=true;S.match.turn=0;S.offer()'),ask],['leave China',start('china','',"A.pause();[...document.querySelectorAll('#screen button')].find(b=>b.textContent==='Exit').click()"),ask],['new run of Crazy',start('crazy','',"A.pause();[...document.querySelectorAll('#screen button')].find(b=>b.textContent==='New run').click()"),ask],['buy',"A.data.coins=5000;A.data.owned.balls=['classic'];A.data.gear.balls='classic';A.home();A.leaveTo('shop').then(()=>{document.querySelector('[data-k=\"i-seaglass\"]').click();setTimeout(()=>document.querySelector('[data-k=\"b-Buy\"]').click(),60)})",ask]],
  PLAY=[['ball in hand',start('normal'),"S.id==='normal'",g=>g.quick("y.phase==='place'",5),true],['aiming in Normal',start('normal'),"S.id==='normal'",async g=>{await g.quick("y.phase==='place'",5);await g.run('y.confirm()');await g.fast(.05)}],['choosing a twist',start('crazy'),"A.ui.name==='twists'"],['Practice',start('practice'),"S.id==='practice'",g=>g.fast(.3),true],['a lesson',start('tutorial',',lesson:2'),"S.id==='tutorial'",g=>g.fast(.3)],
    ['a replay',start('practice'),"S.id==='practice'",async g=>{await g.quick("y.phase==='aim'",5);await g.run("y.angle=0;y.shoot(.8)");await g.quick("y.films.length>0&&y.phase==='aim'",60,1/30);await g.run("S.openReel()");await g.fast(.2)}]];

  const menus=async g=>{
    await g.start(SAVE);await eyes(g);
    await T('welcome, title, modes, setup, challenges, settings and Secret Book: every button does something',()=>all(g,MENUS));
    await T('every window on top, the shelves, the Locker and its sets: every button does something',()=>all(g,[...WINDOWS,...SHOP]));
    await T('each setting changes what it says, and is still there after a reload',async()=>{
      await g.start(SAVE);await eyes(g);
      const d=()=>g.get('({...A.data.settings})'),was=await d(),set=async(group,text)=>{await g.p.eval(`[...document.querySelectorAll('[role=group][aria-label="${group}"] button')].find(b=>b.textContent===${J(text)}).click();1`)},flip=t=>g.p.eval(`[...document.querySelectorAll('label.flip')].find(l=>l.textContent.startsWith(${J(t)})).querySelector('input').click();1`);await open(g,MENUS[6]);
      for(const [group,key,l] of [['Aiming line','guide',[['Short','short'],['Off','off'],['Full','full']]],['Aiming','aim',[['Click to aim','click'],['Drag back','drag']]],['Quality','quality',[['Chromebook','low'],['Balanced','mid'],['High','high'],['Auto','auto']]],['Scoreboard','board',[['Midnight','midnight'],['Classic','classic']]]])for(const [text,v] of l){await set(group,text);T.same((await d())[key],v,group);if(key==='quality'&&v!=='auto')T.same(await g.get('A.view.level'),v);if(key==='board')T.same(await g.get("document.documentElement.classList.contains('midnight')"),v==='midnight')}
      for(const [text,key] of [['Computer plays faster','fast'],['Always show ball numbers','numbers'],['Mute everything','muted'],['Captions for sounds','captions'],['Moving cameras','motion'],['Camera shake','shake'],['Flashes','flashes']]){await flip(text);T.same((await d())[key],!was[key],text)}T.same(await g.get("[document.documentElement.classList.contains('still'),A.cam.motion,A.cam.shakes]"),[true,false,false]);
      for(const [i,key] of ['music','effects','ambience'].entries()){await g.p.eval(`document.querySelectorAll('.opt input[type=range]')[${i}].focus();1`);for(let k=0;k<3;k++)await g.p.key('ArrowLeft');T.ok(Math.abs((await d())[key]-(was[key]-.15))<1e-6,key+' '+(await d())[key])}
      const now=await d();await g.reload();T.same(await d(),now);await eyes(g)});
    await T('what the settings do at the table: numbers beside the balls, a shorter line, no line, no captions',async()=>{
      const line=async v=>{await g.run(`A.save.set('guide','${v}')`);await g.fast(.05);return g.get('(()=>{const q=A.view.flats,f=q.f;let m=0;for(let n=0;n<q.n;n++){const i=n*40;if(f[i+5]===0)m=Math.max(m,Math.hypot(f[i+10]-f[i],f[i+12]-f[i+2]))}return Math.round(m*100)})()')};await g.run("A.save.data.resume=null;A.save.set('numbers',true);A.settings()");await g.mode('practice');await g.hold();await g.quick("y.phase==='aim'",5);await g.fast(.05);T.same(await g.get("[...document.querySelectorAll('#tags i')].filter(e=>!e.hidden).length"),15);await g.run("A.save.set('numbers',false)");await g.fast(.05);T.same(await g.get("[...document.querySelectorAll('#tags i')].filter(e=>!e.hidden).length"),0);
      await g.mode('normal');await g.hold();await g.quick("y.phase==='place'",5);await g.run('y.confirm();y.angle=.2');const [full,short,off]=[await line('full'),await line('short'),await line('off')];T.ok(full>90&&short<56&&short>40&&off<8,`${full} ${short} ${off} cm`);await line('full');const caps=async on=>{await g.run(`A.save.set('captions',${on});document.querySelector('#caps').replaceChildren();A.sound.play('clunk',{say:'A test'})`);return g.text('#caps')};T.same([await caps(true),await caps(false)],['A test','']);await g.run("A.save.set('captions',true)");return `the line is ${full}, ${short} and ${off} cm long`});
    await T('the hints of the Secret Book come one after the other, are free and stay',async()=>{
      await open(g,MENUS[7]);const coins=await g.get('A.data.coins'),seen=[];await g.press('.sec[data-id="25"]');seen.push(await g.text('aside'));await g.press({in:'aside button',text:'Give me a hint'});seen.push(await g.text('aside'));await g.press({in:'aside button',text:'A clearer hint'});seen.push(await g.text('aside'));T.ok(seen[0].length<seen[1].length&&seen[1].length<seen[2].length,J(seen));T.ok(!await g.has('aside button'));T.same([await g.get('A.data.coins'),(await g.save()).hints],[coins,{25:2}]);
      await open(g,MENUS[7]);await g.press('.sec[data-id="25"]');T.same(await g.text('aside'),seen[2])});
    await T('a small film of a found secret plays again',async()=>{
      await open(g,MENUS[7]);await g.press('.sec[data-id="4"]');const pic=()=>g.p.eval("document.querySelector('aside canvas').toDataURL().length+document.querySelector('aside canvas').toDataURL().slice(3000,9000)");let last='';for(let i=0;i<90;i++){const p=await pic();await sleep(250);if(p===last&&p===await pic())break;last=p}const end=await pic();await sleep(300);T.ok(end===await pic(),'the film never ends');await g.press({in:'aside button',text:'Play it again'},350);T.ok(end!==await pic(),'it does not play again')});
    await T('copy the save, load it again, and a wrong text changes nothing',async()=>{
      await g.start(SAVE);await eyes(g);await open(g,WINDOWS[2]);const text=await g.p.eval("document.querySelector('#modal textarea').value");await g.press({sel:'#modal button',text:'Done'});await g.run('A.data.coins=1;A.save.write()');
      const load=async t=>{await open(g,WINDOWS[3]);await g.p.eval(`(()=>{const e=document.querySelector('#modal textarea');e.focus();e.value=${J(t)};e.dispatchEvent(new Event('input'))})();1`);const says=await g.text('#modal [role=status]');await g.press({sel:'#modal button',text:'Replace my save'},120);return says};
      T.same(await load(text.slice(0,-9)),'This is not a complete save.');T.same(await g.get('A.data.coins'),1);T.ok((await g.text('#modal')).includes('Nothing was changed'));await g.press({sel:'#modal button',text:'OK'});T.ok((await load(text)).startsWith('Found: 5,000 coins'));T.same([await g.get('A.data.coins'),(await g.save()).coins,await g.get('A.save.found')],[5000,5000,21])});
    await T('the same screens on a phone, in a low window and on a big screen',()=>looks(g,[...MENUS,...WINDOWS,...SHOP],[[420,820],[800,480],[1920,1080],[360,640]]));
    await T('no errors in the console, menus',()=>none(g.p.problems));
  };
  const tables=async g=>{
    await g.start(SAVE);await eyes(g);
    await T('pause in all five modes: every button does something',()=>all(g,PAUSE));
    await T('the last screen of every mode: every button does something',()=>all(g,RESULTS));
    await T('every question of the game: every answer does something',()=>all(g,ASKED));
    await T('while playing: every button at the edge does something',()=>all(g,PLAY));
    await T('China after a break: points, replays and the tall highlight, every button does something',async()=>{
      const hit=[start('china'),"S.id==='china'",async g=>{await g.fast(.6);await g.run('y.power=1;y.angle=0;y.shoot(1)');await g.quick("S.step==='show'",20,1/60);await g.fast(.4);await g.run('S.skip()');await g.fast(.05)}],reel=o=>[hit[0],hit[1],async g=>{await hit[2](g);await g.run(`S.openReel(${o})`);await g.fast(.1)}];
      return all(g,[['points of a break',...hit],['replay of a break',...reel('')],['highlight of a break',...reel('{clip:true}')]])});
    await T('the same screens on a phone, in a low window and on a big screen, at the table',()=>looks(g,[...PAUSE,...RESULTS,...ASKED],[[420,820],[800,480],[1920,1080],[360,640]]));
    await T('no errors in the console, at the table',()=>none(g.p.problems));
  };
  await Promise.all([menus(a),tables(b)]);
  await T('only Multiplayer is not there yet, and it says so',()=>{
    const soon=Object.entries(words).filter(([,t])=>/coming soon|not in this version|unavailable|not ready|under construction|placeholder|work in progress/i.test(t)).map(([n])=>n);T.same(soon,['modes']);T.ok(/Multiplayer — Coming Soon\s+Not in this version\./i.test(words.modes),words.modes);T.same((words.modes.match(/coming soon/gi)||[]).length,1);return Object.keys(words).length+' screens read'});
  await T('six ways to play with the captions of the plan',()=>{for(const t of ['Clear your group. Call the 8.','Read the twist. Take the shot.','The ceiling is a pocket now.','Set up any shot. Try it again.','Learn in six short lessons.'])T.ok(words.modes.includes(t),t)});
  await T('no unwanted names in anything that is published',()=>{const bad=[];for(const f in a.files){const m=/midnight break|\bducks?\b|\bbirds?\b|mascot|lorem ipsum|coming next|not finished yet/i.exec(a.files[f])||/\bTODO\b|\bFIXME\b|\bXXX\b/.exec(a.files[f]);if(m)bad.push(f+': '+a.files[f].slice(Math.max(0,m.index-40),m.index+40))}return none(bad,Object.keys(a.files).length+' files')});
  await Promise.all([a.close(),b.close()]);process.exitCode=T.done()?1:0;
})().catch(e=>{console.log('FAIL  '+(e.stack||e));process.exit(1)});
