'use strict';
// pool24z: every size of window. The whole table and all six pocket mouths in the view from above, nothing on top of a shot, and no two
// messages on top of each other. pool-rooms.cjs works out what the furniture hides; here the real picture is looked at.
const {table,rich,suite,sleep}=require('../pool24z.cjs');

(async()=>{
  const T=suite('pool24z: small, wide and tall windows'),J=JSON.stringify,none=(l,note='')=>{if(l.length)throw Error(`${l.length} problems: `+l.slice(0,14).join(' | '));return note},[a,b]=await Promise.all([table(),table()]);
  const SIZES=[[1366,768],[1920,1080],[1280,720],[1024,600],[1440,900],[2560,1080],[800,480],[700,520],[768,1024],[600,800],[420,820],[360,640]];
  // What lies on top of the picture: every visible part at the edge of the screen, with its words and buttons
  const parts=`[...document.querySelectorAll('.top>*,.lcol>*,.spinbox>*,.power,.pct,.shoot,.foot>*,.sidebox>*,.lesson')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden').map(e=>{const r=e.getBoundingClientRect();return [e.getAttribute('aria-label')||e.className.baseVal||e.className||e.tagName,r.left,r.top,r.right,r.bottom]})`;
  // Points of the table that lie under one of these parts, or outside of the window. list: [name, x, y, z, room in pixels around it]
  const under=(g,list)=>g.get(`(()=>{const P=${parts},out=[];for(const [n,x,y,z,m] of ${J(list)}){const v=A.view.spot(x,y,z);if(v[2]<.05||v[0]<m-.5||v[1]<m-.5||v[0]>innerWidth-m+.5||v[1]>innerHeight-m+.5){out.push(n+' is outside of the window at '+v.slice(0,2).map(Math.round));continue}for(const p of P)if(v[0]>p[1]-m&&v[0]<p[3]+m&&v[1]>p[2]-m&&v[1]<p[4]+m){out.push(n+' lies under '+String(p[0]).slice(0,30));break}}return out})()`);
  await Promise.all([a.start(rich()),b.start(rich())]);const POCKETS=await a.get("INSIDE.get('table.js').POCKETS"),view=async(g,v)=>{await g.run(`S.zoom=1;S.yaw=S.pitch=0;S.act('view','${v}')`);await g.fast(.05);await g.run('A.cam.jump(S.goal())');await g.fast(.05)};
  // Whole mouths: the hole, and both ends of the opening between the cushions
  const mouths=POCKETS.flatMap(p=>[[`the ${p.name} pocket`,p.x,.03,p.z,3],...[-1,1].map(k=>[`one end of the mouth of the ${p.name} pocket`,p.mx-p.az*p.mouth/2*k,.03,p.mz+p.ax*p.mouth/2*k,2])]);
  const cloth=[];for(let i=0;i<=12;i++)for(let k=0;k<=6;k++)cloth.push([`the cloth at ${i}/${k}`,-1.24+i*2.48/12,.03,-.605+k*1.21/6,2]);

  const tables=async g=>{
    await g.start(rich({settings:{quality:'low'}}));for(const mode of ['normal','practice','crazy','china','breaks','tutorial']){
      await T(`${mode}: overhead and broadcast view show the whole cloth and six pocket mouths in ${SIZES.length} windows, with nothing on top`,async()=>{
        await g.size(1366,768);await g.mode(mode,mode==='tutorial'?{lesson:3}:{});await g.hold();if(mode==='crazy'){await g.fast(.1);await g.press('.tw',20)}await g.quick("['aim','place'].includes(y.phase)",10);if(await g.get("y.phase==='place'"))await g.run('y.confirm()');await g.fast(.3);const bad=[];
        for(const [w,h] of SIZES){await g.size(w,h);await g.fast(.1);for(const v of mode==='tutorial'?['top']:['top','wide']){await view(g,v);const l=await under(g,[...mouths,...cloth]);if(l.length)bad.push(`${v} ${w}x${h}: ${l.slice(0,3).join('; ')} (${l.length})`)}if(mode==='normal'||mode==='practice')await g.p.shot(`win-${mode}-${w}x${h}`)}none(bad)});
    }
    await T('no errors in the console, sizes',()=>T.same(g.p.problems,[]));
  };
  const shots=async g=>{
    await g.start(rich({settings:{quality:'low'}}));await T('the shot itself is never covered: cue ball, line, ball and called pocket, with the power bar, the spin ball and the pocket choice on the screen',async()=>{
      await g.mode('normal');await g.hold();await g.quick("y.phase==='place'",5);const bad=[];let n=0;
      for(const [w,h] of SIZES){await g.size(w,h);for(let k=0;k<6;k++){
        // the 8 somewhere, the cue ball somewhere else, and a pocket it can go into
        const o=await g.get(`(()=>{const {random}=INSIDE.get('math.js'),{shotLine}=INSIDE.get('coach.js'),{free,HX,HZ,POCKETS}=INSIDE.get('table.js'),rnd=random(${w*7+k*131});for(let t=0;t<900;t++){const p=rnd.int(6),x=rnd.range(-1.1,1.1),z=rnd.range(-.5,.5),L=shotLine(x,z,p,rnd.range(.3,1.1),rnd.range(-40,40)),q=POCKETS[p];if((q.mx-x)*q.ax+(q.mz-z)*q.az<.1||Math.abs(L.cue[0])>1.22||Math.abs(L.cue[1])>.59||Math.hypot(L.cue[0]-x,L.cue[1]-z)<.2)continue;return {p,x,z,c:L.cue,g:L.ghost,a:L.angle}}})()`);
        await g.run(`S.queue.length=0;S.brain=S.plan=null;Object.assign(S.match,S.match.fresh(),{breaking:false,hand:false,turn:0,open:false,group:['solid','stripe'],down:[1,2,3,4,5,6,7]});y.lay([{id:0,x:${o.c[0]},z:${o.c[1]}},{id:8,x:${o.x},z:${o.z}}],3);y.fillTray(S.match.down);S.turn();y.angle=${o.a};y.pocket=${o.p};S.hold()`);await g.fast(.05);
        const q=POCKETS[o.p],line=[1,2,3].map(i=>['the aiming line',o.c[0]+(o.g[0]-o.c[0])*i/4,.0286,o.c[1]+(o.g[1]-o.c[1])*i/4,2]);
        for(const v of ['cue','wide','top']){await view(g,v);const l=await under(g,[['the cue ball',o.c[0],.0286,o.c[1],8],['the ball',o.x,.0286,o.z,8],['the place to hit',o.g[0],.0286,o.g[1],6],...line,...(v==='cue'?[]:[['the called pocket',q.x,.04,q.z,8]])]);n++;if(l.length){bad.push(`${v} ${w}x${h} no ${k}: ${l.join('; ')}`);if(bad.length<5)await g.p.shot(`covered-${bad.length}`)}else if(k===0&&v==='cue')await g.p.shot(`win-cue-${w}x${h}`)}}}
      return none(bad,n+' looks')});
    await T('controls while playing: nothing covered, cut off or tiny, also with a called pocket, ball in hand and the tools of Practice',async()=>{
      const bad=[];for(const mode of ['normal','practice','crazy','china','breaks','tutorial']){await g.size(1366,768);await g.mode(mode,mode==='tutorial'?{lesson:5}:{});await g.hold();if(mode==='crazy'){await g.fast(.1);await g.press('.tw',20)}await g.fast(1.2);for(const [w,h] of SIZES){await g.size(w,h);await g.fast(.1);if(mode==='practice'&&w<620){const l=await g.look();bad.push(...l.bad.map(t=>`${mode} folded ${w}x${h}: ${t}`));await g.press('[data-k="fold"]',20);await g.fast(.05)}const l=await g.look();bad.push(...l.bad.map(t=>`${mode} ${w}x${h}: ${t}`));if(mode==='practice'&&w<620)await g.press('[data-k="fold"]',20)}}return none(bad)});
    await T('no errors in the console, shots',()=>T.same(g.p.problems,[]));
  };
  // Small windows and words that lie on top of each other, or leave the window. Only the coins in the Shop belong above the list,
  // and a window with results lies on top of what belongs to playing.
  const over=g=>g.get(`(()=>{const l=[...document.querySelectorAll('#line.on,#caps span,.secret,.shelf,#words span,.top .card,.top .mid,.shop header h2,.shop header .right,.box,.sheet,.reel,.mark2,.filmtag,.filmword.on,.showbar')].filter(e=>e.getClientRects().length&&e.textContent.trim()&&(e.closest('#caps')||+getComputedStyle(e).opacity>.05)).map(e=>[(e.id||e.className||e.parentElement.id||e.tagName)+' "'+e.textContent.trim().slice(0,18)+'"',e.getBoundingClientRect(),e]),o=[];
    l.forEach(([n,a,e],i)=>{if(a.left<-1||a.right>innerWidth+1||a.top<-1||a.bottom>innerHeight+1)o.push(n+' leaves the window');for(const [m,b,f] of l.slice(i+1)){if(e.contains(f)||f.contains(e)||e.matches('.right')&&f.matches('.shelf')||e.closest('#hud')&&f.matches('.box'))continue;const w=Math.min(a.right,b.right)-Math.max(a.left,b.left),h=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(w>1&&h>1)o.push(n+' and '+m)}});return o})()`);
  const talk=g=>g.run("A.ui.say('That jukebox has been on the same record since the flood.','',60);A.ui.caption('rain on the windows');A.ui.caption('a glass is put down')"),FOUR=[[1366,768],[1024,600],[700,520],[420,820]];
  const visit=async(g,room)=>{await g.size(1366,768);await g.start(rich({settings:{quality:'low'}}));await g.press('[data-id="maps"]',60);await g.until("document.querySelector('.goods.rooms')&&(!(A.ui.cine&&A.ui.cine.open)&&(!A.ui.loadBox||A.ui.loadBox.hidden))");await sleep(200);await g.press(`[data-k="i-rooms-${room}"]`,100);await g.until(`(!(A.ui.cine&&A.ui.cine.open)&&(!A.ui.loadBox||A.ui.loadBox.hidden))&&A.worn.room==='${room}'`);await sleep(300);await g.press('[data-k="b-Look"]',300)};
  const words=async g=>{
    await T('lamps, pipes and columns fade while they are in the way, come back, never cover the cloth, and are all there when somebody looks around the room',async()=>{
      const bad=[];let gone=0,looks=0;for(const room of ['bay','garage','train','shanghai','reef']){
        await g.size(1366,768);await g.start(rich({gear:{room},settings:{quality:'low',camera:'wide',captions:false}}));await g.mode('normal');await g.hold();await g.fast(.5);const n=await g.get('A.view.room.loose.length');if(!n)bad.push(room+' has nothing that can fade');
        for(let i=0;i<10;i++){
          // one and a half seconds to walk there. How many pictures show something half faded, and is it right in the end?
          const o=await g.get(`(()=>{S.yaw=${(i*Math.PI/5).toFixed(3)};S.pitch=${[-.3,.05][i%2]};const v=A.view,l=v.room.loose,{blocks}=INSIDE.get('cameras.js');let half=0;for(let k=0;k<90;k++){A.advance(1/60);if(l.some(p=>p.see>0&&p.see<1))half++}
            const wrong=l.filter(p=>p.see!==(blocks(p,v.eye,v.cam.at,p.see<.5?.12:0)?0:1)).length,gl=v.gpu.gl,spots=[];for(let a=-4;a<=4;a++)for(let b=-2;b<=2;b++)spots.push(v.spot(a*.29,.004,b*.27));
            const colors=()=>{v.flats.clear();v.sprites.n=0;v.draw(S.scene(0));return spots.map(([x,y])=>{const c=new Uint8Array(4),k=v.el.width/v.w;gl.readPixels(Math.round(x*k),Math.round(v.el.height-y*k),1,1,gl.RGBA,gl.UNSIGNED_BYTE,c);return [...c]})},one=colors(),was=l.map(p=>p.see),gone=was.filter(s=>!s).length;v.room.loose=[];for(const p of l)p.see=0;const two=colors();v.room.loose=l;l.forEach((p,k)=>{p.see=was[k]});
            return {half,wrong,gone,covered:one.filter((c,k)=>c.some((q,j)=>Math.abs(q-two[k][j])>8)).length}})()`);
          looks++;gone+=o.gone;if(o.wrong)bad.push(`${room} look ${i}: ${o.wrong} parts are wrong`);if(o.covered)bad.push(`${room} look ${i}: something covers ${o.covered} of 45 points of the cloth`);if(o.half>45)bad.push(`${room} look ${i}: fading for ${o.half} pictures`);
        }
        await visit(g,room);await g.hold();await g.fast(1.5);const there=await g.get('A.view.room.loose.filter(p=>p.see===1).length');if(there!==n)bad.push(`${room}: only ${there} of ${n} are there for a look around`);
      }if(!gone)bad.push('nothing ever had to fade');return none(bad,`${looks} looks, ${gone} times something made way`)});
    await T('messages, captions, the card of a secret, name tags and lists keep out of each other\'s way in a room, in the Shop and in a show',async()=>{
      const bad=[],check=async t=>bad.push(...(await over(g)).map(o=>t+': '+o));let n=0;await visit(g,'train');const things=await g.get("document.querySelectorAll('.look').length");T.ok(things>3,'nothing to look at');
      for(const [w,h] of FOUR){await g.size(w,h);for(let i=0;i<things;i++){await g.press({sel:'.look',at:i},250);await talk(g);await sleep(200);await check(`room ${w}x${h} thing ${i}`);n++}
        await g.run("A.data.secrets={};W.queue=[];W.card&&W.hide();A.found(11)");await g.press({sel:'.look',at:2},150);await sleep(900);await talk(g);await sleep(250);if(!await g.get('!!W.card'))bad.push('no card');await check(`card in a room ${w}x${h}`);n++}
      await g.size(1366,768);await g.start(rich({settings:{quality:'low'}}));await g.press('[data-id="shop"]',60);await g.until("S.where==='shop'&&(!(A.ui.cine&&A.ui.cine.open)&&(!A.ui.loadBox||A.ui.loadBox.hidden))");
      for(const card of [0,1])for(const [w,h] of FOUR){await g.size(w,h);if(card){await g.run('A.data.secrets={};W.queue=[];W.card&&W.hide();A.found(5)');await sleep(900)}await talk(g);await sleep(250);await check(`Shop${card?' with a card':''} ${w}x${h}`);n++}
      await g.size(1366,768);await g.start(rich({settings:{quality:'low'}}));await g.mode('breaks',{seed:5});await g.hold();await g.fast(.6);await g.run('const t=S.run.target;y.angle=Math.atan2(t.z-y.sim.z[0],t.x-y.sim.x[0]);y.spin(0,0);y.power=1');await g.press('.shoot',10);await g.quick("S.step==='show'",8);await g.fast(.5);
      for(const [w,h] of FOUR){await g.size(w,h);await talk(g);await sleep(250);if(!await g.get("A.ui.root.classList.contains('film24')"))bad.push('the show is over');await check(`show ${w}x${h}`);n++}return none(bad,n+' looks')});
    await T('the same with results, in the pause, with the points of a break, in a replay and in the upright clip',async()=>{
      const bad=[];let n=0;const all=async(name,id,say=true)=>{for(const [w,h] of [[1366,768],[1366,625],[1024,600],[700,520],[420,820],[360,640]])for(const card of [0,1]){
          await g.size(w,h);await g.fast(.05);await g.run(`W.queue=[];W.hide();A.ui.caps.replaceChildren();${card?`W.show({id:${id},r:{coins:25,n:1}})`:''}`);if(say)await talk(g);else await g.run("A.ui.caption('rain on the windows')");await sleep(card?650:250);bad.push(...(await over(g)).map(o=>`${name} ${w}x${h}${card?' with a card':''}: ${o}`));n++}await g.size(1366,768)};
      await g.size(1366,768);await g.start(rich({settings:{quality:'low'}}));await g.mode('normal');await g.hold();await g.fast(.5);await g.run('A.pause()');await all('pause',19,false);T.ok(!await g.has({text:'Place the cue ball here'}),'a button of the game under the pause');
      T.same(await g.get("[...document.querySelectorAll('#hud button')].filter(e=>{const r=e.getBoundingClientRect(),t=r.width&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return t&&e.contains(t)}).map(e=>e.className)"),[]);
      await g.start(rich({settings:{quality:'low'}}));await g.mode('crazy');await g.hold();await g.fast(.1);await g.press('.tw',20);await g.quick("['aim','place'].includes(y.phase)",10);await g.run('S.finish()');await g.quick('!!S.done',20);await g.fast(.3);await all('results of Crazy',27);
      await g.start(rich({settings:{quality:'low'},china:{hit:true,scenes:[]}}));await g.mode('breaks',{seed:31});await g.hold();await g.fast(.6);
      for(let i=0;i<3;i++){await g.run('const t=S.run.target;y.angle=Math.atan2(t.z-y.sim.z[0],t.x-y.sim.x[0]);y.spin(0,0);y.power=1');await g.press('.shoot',10);await g.quick("S.step==='show'",8);await g.fast(.8);await g.press({text:'Skip'},20);await g.quick("S.step==='after'",25,1/30);await g.fast(.3);if(!i)await all('points',28);await g.press({text:i<2?'Next break':'Results'},20);await g.fast(.8)}
      await all('results of the Break Show',28);await g.press({text:'Highlight'},60);await g.fast(.8);T.ok((await g.text('.filmtag')).includes('China Mode'),'no title on the clip');await all('clip',28);await g.p.key('Escape');await g.fast(.2);await g.press({text:'Replays'},60);await g.fast(.3);await g.run('S.reel.jump(1.2)');await g.fast(.05);T.same(await g.text('.filmword.on'),'regulation size.');await all('replay',28);return none(bad,n+' looks')});
    await T('a high score fits on its card in narrow windows, no number flies over a result or over the cards at the top, and a sound that repeats has one caption',async()=>{
      const bad=[];for(const mode of ['crazy','breaks','china','normal','practice'])for(const [w,h] of [[420,820],[360,640],[600,800]]){
        await g.size(1366,768);await g.start(rich({settings:{quality:'low'},best:{crazy:12400}}));await g.mode(mode);await g.hold();if(mode==='crazy'){await g.fast(.1);await g.press('.tw',20)}await g.quick("['aim','place'].includes(y.phase)",10);await g.size(w,h);if(mode==='crazy'||mode==='breaks')await g.run('S.run.score=12400');await g.fast(.2);await sleep(150);
        bad.push(...(await over(g)).map(o=>`${mode} ${w}x${h}: ${o}`),...await g.get(`[...document.querySelectorAll('.top .card,.top .mid,.top .card *')].filter(e=>e.getClientRects().length&&(e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline'||e.getBoundingClientRect().right>innerWidth)).map(e=>'${mode} ${w}x${h}: cut off, '+e.textContent.trim().slice(0,30))`));
        if(mode==='crazy'&&w===420){if(!(await g.text('.top')).includes('12,400'))bad.push('the score is not on the card: '+await g.text('.top'));await g.run("A.ui.pop('+100',200,300)");if(!await g.get("document.querySelectorAll('.pop').length"))bad.push('no number');
          await g.run("A.ui.pop('+100',200,2)");await sleep(450);if(!await g.get("[...document.querySelectorAll('.pop')].every(p=>[...document.querySelectorAll('.top .card,.top .mid')].every(c=>p.getBoundingClientRect().top>=c.getBoundingClientRect().bottom))"))bad.push('a number flies over the cards at the top');
          await g.run("A.ui.caps.replaceChildren();for(const s of ['a','a','a','b','a'])A.ui.caption(s)");if(await g.text('#caps')!=='aba'&&(await g.get("[...document.querySelectorAll('#caps span')].map(e=>e.textContent).join('')"))!=='aba')bad.push('captions: '+await g.text('#caps'));await g.run("S.finish()");await g.quick('!!S.done',20);await sleep(50);if(await g.get("document.querySelectorAll('.pop').length"))bad.push('a number flies over the result')}}
      return none(bad)});
    await T('no errors in the console, words',()=>T.same(g.p.problems,[]));
  };
  await Promise.all([tables(a),shots(b).then(()=>words(b))]);await sleep(1);await Promise.all([a.close(),b.close()]);process.exitCode=T.done()?1:0;
})().catch(e=>{console.log('FAIL  '+(e.stack||e));process.exit(1)});
