'use strict';
// pool24z: Normal in a real browser, from the very first screen to the next match with new things. Whole racks against all three
// computer players at the same time, and every special case of the rules with real shots, buttons and messages.
const {table,rich,suite,sleep,ROOT,path}=require('../pool24z.cjs'),{pathToFileURL}=require('node:url');
const src=f=>import(pathToFileURL(path.join(ROOT,'games/pool24z/src',f)).href),J=JSON.stringify;

(async()=>{
  const {Sim,cueSpeed}=await src('physics.js'),{rack,HEAD,FOOT,R,POCKETS}=await src('table.js'),{facts,Match}=await src('rules.js'),{payNormal}=await src('save.js');
  const T=suite('pool24z: Normal, from the first screen to the next match'),all=await Promise.all(['rookie','regular','expert'].map(()=>table())),[g]=all,{p}=g,coins=async()=>await g.get('A.data.coins')-await g.gifts();

  await T('first start: one click leads to the table, and the choice does not come again',async()=>{
    await g.start(null);await g.seed(4);T.same(await g.get("[A.ui.name,A.data.coins,[...A.ui.screen.querySelectorAll('button')].map(b=>b.textContent)]"),['welcome',100,['Learn in eight short lessons','Play right away']]);await g.press({text:'Play right away'});await g.until("S.id==='normal'&&y.phase==='place'");T.same(await g.get('[S.match.rival,S.match.turn,A.data.welcomed]'),['rookie',0,true]);T.same(await coins(),250,'a new player has $250');
  });
  await T('the first break with nothing but the mouse: put the ball down, confirm, aim, pull back, let go',async()=>{
    await g.press('[aria-label^="Broadcast"]',900);const at=await g.spot(HEAD-.08,R,.12);await g.mouse(...at);await sleep(150);const [ph,sx,sz]=await g.get('[y.phase,...y.spot]');T.ok(ph==='place'&&Math.hypot(sx-HEAD+.08,sz-.12)<.02,`put at ${sx}, ${sz}`);T.ok(!await g.get('S.mine&&y.sim.on(0)'),'the ball may only be there after confirming');
    await g.press({text:'Place the cue ball here'},900);T.same(await g.get('y.phase'),'aim');const to=await g.spot(FOOT-2*R,R,0);await g.mouse(...to,{buttons:false});await sleep(200);const off=await g.get(`Math.abs(y.angle-Math.atan2(-y.sim.z[0],${FOOT-2*R}-y.sim.x[0]))`);T.ok(off<.01,'aims beside the rack by '+off);
    // back along the cue: the power goes up, the line stays
    const a=await g.get('y.angle'),[c,b]=await g.get('(()=>{const s=y.sim,q=(d)=>A.view.spot(s.x[0]-Math.cos(y.angle)*d,.03,s.z[0]-Math.sin(y.angle)*d).slice(0,2);return [q(0),q(.2)]})()'),l=Math.hypot(b[0]-c[0],b[1]-c[1]),end=[to[0]+(b[0]-c[0])/l*260,to[1]+(b[1]-c[1])/l*260];
    await p.send('Input.dispatchMouseEvent',{type:'mousePressed',x:to[0],y:to[1],button:'left',buttons:1,clickCount:1});const seen=[];for(let i=1;i<=6;i++){await p.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:to[0]+(end[0]-to[0])*i/6,y:to[1]+(end[1]-to[1])*i/6,button:'left',buttons:1});await sleep(60);seen.push(await g.get('+y.pulled.toFixed(2)'))}
    T.ok(seen.every((v,i)=>!i||v>=seen[i-1])&&seen[5]>.9,'power while pulling: '+seen);T.same([await g.get('y.phase'),await g.text('.pct')],['pull',Math.round(seen[5]*100)+'%']);T.ok(Math.abs(await g.get('y.angle')-a)<1e-9,'the line moved while pulling');await p.shot('match-pull');
    await p.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:end[0],y:end[1],button:'left',clickCount:1});await g.until("y.phase==='roll'",3000);await g.until('S.match.shots===1',40000);T.ok(await g.get("y.films[0].log.some(e=>e.type==='hit')"),'no ball was hit');return 'power '+seen.join(' ')});

  // Everybody plays one whole rack. The person's shots come from the brain of Expert, so it does not take all night.
  const whole=async(g,rival,n)=>{
    if(g!==all[0]){await g.start(rich({coins:100,settings:{quality:'low'}}));await g.seed(n);await g.press('[data-id="play"]',150);await g.press('.tile[data-id="normal"]',150);await g.press({sel:'.pick .card',text:rival[0].toUpperCase()+rival.slice(1)},60);await g.press('.main',200);await g.until("S.id==='normal'")}
    await g.hold();const start=await g.get('A.data.coins')-await g.gifts();let k=0,was=0;while(await g.turn(++k)&&k<120){const s=await g.get("[S.match.down.length,[...Array(15).keys()].filter(i=>!y.sim.on(i+1)).length,!!A.data.resume,A.save.works]");T.same([s[1],s[2],s[3]],[s[0],true,true],'balls down, stored');T.ok(s[0]>=was,'a ball came back');was=s[0]}
    const r=await g.get("({won:S.match.winner===0,balls:S.match.legalPots(0),rival:S.match.rival,shots:S.match.took[0],perfect:S.match.perfect,id:S.match.rackId,coins:A.data.coins,lines:[...document.querySelectorAll('.results .pay tr')].map(e=>e.textContent),title:document.querySelector('.results h2').textContent,resume:A.data.resume,racks:A.data.stats.racks,secrets:A.save.found})"),want=payNormal(r),gifts=await g.gifts(),sum=want.reduce((s,l)=>s+l.coins,0);
    T.same(r.rival,rival);T.same(r.coins-gifts-start,sum,'money for the rack');T.same([r.lines.length,r.resume,r.racks],[want.length+1,null,1]);T.ok(r.lines[r.lines.length-1].includes(String(sum)),r.lines.join(' | '));T.ok(r.title.includes(r.won?'You win':'wins the rack'),r.title);await g.p.shot('match-end-'+rival);
    return {...r,sum,text:`${r.won?'won':'lost'} against ${rival} after ${r.shots} shots, ${sum} coins`}};
  const racks=all.map((g,i)=>whole(g,['rookie','regular','expert'][i],i+3).then(v=>v,e=>({error:e})));
  for(const [i,name] of ['Rookie','Regular','Expert'].entries())await T(`a whole rack against ${name}, with the buttons: ends by the rules, pays exactly once`,async()=>{const r=await racks[i];if(r.error)throw r.error;return r.text});
  await T('opening the results page again pays nothing and brings no finished rack back',async()=>{const [r]=await Promise.all(racks);for(const g of all){const c=await g.get('A.data.coins');await g.reload();T.same(await g.get('[A.data.coins,A.data.resume,A.ui.name]'),[c,null,'home'])}T.ok(!r.error)});

  // ── the special cases, each with a real shot ──
  // Balls, groups and what is down already. Then one shot by the person.
  const set=o=>g.run(`A.ui.close();S.done=false;S.queue.length=0;const m=S.match;Object.assign(m,m.fresh(),{breaking:false,hand:false,turn:0,shots:5},${J(o.match||{})});y.lay(${J(o.balls)},3);y.fillTray(m.down);S.turn()`);
  const shoot=async(o)=>{await g.fast(.1);if(o.place)await g.press({text:'Place the cue ball here'},20);await g.run(`y.angle=${o.angle};y.power=${o.power};y.spin(${o.side||0},${o.up||0})`);if(o.pocket!==undefined)for(let i=0;i<7&&await g.get(`y.pocket!==${o.pocket}`);i++)await p.key('Tab');await g.fast(.05);const n=await g.get('S.match.shots');await g.press('.shoot',10);await g.quick(`S.match.shots>${n}`,60,1/30);return g.get("({turn:S.match.turn,hand:S.match.hand,line:A.ui.line.textContent,group:S.match.group,open:S.match.open,winner:S.match.winner,eight:y.sim.on(8),cue:y.sim.on(0),down:S.match.down.length,offer:S.match.offer})")};
  // A straight shot into the corner at the foot rail, near side
  const c=POCKETS[3],line=(d,ball)=>({id:ball,x:c.mx-c.ax*d,z:c.mz-c.az*d}),a=Math.atan2(c.az,c.ax),solids=[1,2,3,4,5,6,7],far=(id,x=-.6,z=-.3)=>({id,x,z});
  await T('real breaks: a scratch, the 8 on the break, and a break that is too weak',async()=>{
    await g.start(rich({settings:{quality:'low',camera:'wide'}}));await g.seed(9);await g.hold();await g.mode('normal',{rival:'rookie'});await g.hold();
    const look=(want,from=0)=>{for(let k=from;k<from+4000;k++){const s=new Sim(),z=(k%41-20)*.009,l=rack(k);s.put(0,HEAD-.03,z);for(const b of l)s.put(b.id,b.x,b.z);const angle=Math.atan2(-z,FOOT-2*R-HEAD+.03)+((k*7)%11-5)*.004;s.strike(angle,cueSpeed(1),0,.05);s.run(40);const f=facts(s.log);if(want(f))return {seed:k,angle,balls:[{id:0,x:HEAD-.03,z},...l]}}throw Error('no such break')};
    const go=async(q,power=1)=>{await g.run(`A.ui.close();S.done=false;S.queue.length=0;S.match.fresh();S.match.turn=0;y.lay(${J(q.balls)},1);S.turn();y.move(${q.balls[0].x},${q.balls[0].z})`);return shoot({place:true,angle:q.angle,power,up:.05})};
    let r=await go(look(f=>f.scratch&&!f.pots.some(q=>q.ball===8)));T.same([r.turn,r.hand,r.cue],[1,'any',false]);T.ok(/went in on the break\. Ball in hand for Rookie/.test(r.line),r.line);
    r=await go(look(f=>!f.scratch&&f.pots.some(q=>q.ball===8)&&f.pots.length===1,460));   // one break in 260 does that
    T.same([r.turn,r.eight,r.winner],[0,true,-1],'the 8 is back, no win');T.ok(/8 goes back on its spot\. Shoot again/.test(r.line),r.line);await p.shot('match-respot');const [x,z]=await g.get('[y.sim.x[8],y.sim.z[8]]');T.ok(Math.abs(z)<.001&&x>=FOOT-.001,'8 lies at '+x+','+z);
    r=await go({balls:[{id:0,x:HEAD-.03,z:0},...rack(5)],angle:0},.36);T.same([r.turn,r.offer,/Not enough balls/.test(r.line)],[1,'break',true],r.line);await g.quick("S.match.turn===1&&S.match.offer===null",20);T.same(await g.get('S.match.hand'),'any','Rookie takes the table with ball in hand');
  });
  await T('the other player breaks too weakly: a choice, and "Break again myself" gives a new rack',async()=>{
    await g.run("S.queue.length=0;S.brain=null;S.match.fresh();S.match.turn=0;S.match.breaking=true;S.match.offer='break';S.turn()");await sleep(80);T.ok((await g.text('#modal')).includes('That was not a legal break'));await p.shot('match-offer');await g.press({sel:'#modal button',text:'Break again'},80);T.same(await g.get("[S.match.breaking,S.match.hand,y.phase,y.sim.state.filter(s=>s===1).length]"),[true,'kitchen','place',15]);
  });
  await T('open table, groups, wrong ball first, and ball in hand that is put down and confirmed',async()=>{
    await set({balls:[line(.55,0),line(.25,3),far(9),far(8,-.2,.3)]});await g.fast(.1);T.ok((await g.text('.card.l')).includes('Open table'));let r=await shoot({angle:a,power:.36,up:-.25});T.same([r.group,r.open,r.turn],[['solid','stripe'],false,0]);T.ok(/You are on solids/.test(r.line),r.line);await g.fast(1);T.ok((await g.text('.card.l')).includes('Solids')&&(await g.text('.card.r')).includes('Stripes'));
    await set({match:{group:['solid','stripe'],open:false},balls:[{id:0,x:0,z:.2},{id:9,x:.4,z:.2},far(2),far(8,.2,-.4)]});r=await shoot({angle:0,power:.3});T.same([r.turn,r.hand],[1,'any']);T.ok(/Wrong ball first: you are on solids\. Ball in hand for Rookie/.test(r.line),r.line);
    // the other way round: ball in hand for the person. Not on a ball, not in a pocket, and only after confirming
    await set({match:{group:['solid','stripe'],open:false,hand:'any'},balls:[{id:2,x:.4,z:.2},far(9),far(8,.2,-.4)]});T.same(await g.get('y.phase'),'place');await g.run('y.move(.41,.21)');await g.fast(.05);await g.press({text:'Place the cue ball here'},60);T.same(await g.get("[y.phase,A.ui.line.textContent]"),['place','The cue ball does not fit there.']);await g.run('y.move(-.2,.1)');await g.fast(.05);await g.press({text:'Place the cue ball here'},60);T.same(await g.get("[y.phase,y.sim.on(0),+y.sim.x[0].toFixed(2)]"),['aim',true,-.2]);
  });
  await T('the 8: it asks for a pocket, wins in the called one, loses in another, too early, and with a scratch',async()=>{
    const last={group:['solid','stripe'],open:false,down:solids},balls=[line(.55,0),line(.25,8),far(9),far(12,-.3,.2)];
    await set({match:last,balls});await g.fast(.1);await g.run(`y.angle=${a};y.power=.36`);await g.press('.shoot',40);T.same(await g.get("[y.phase,A.ui.line.textContent]"),['aim','Call a pocket first: click one, or press Tab.']);
    await g.fast(1.5);const q=await g.spot(c.x,.04,c.z);await g.mouse(...q);await sleep(60);T.same(await g.get('[y.pocket,A.ui.line.textContent]'),[3,`The 8 goes into the ${c.name} pocket.`],'called with a click');await g.fast(.1);await p.shot('match-call');
    let r=await shoot({angle:a,power:.36,up:-.25,pocket:3});T.same(r.winner,0,r.line);await g.quick("A.ui.name==='results'",10);T.ok((await g.text('.results h2')).includes('You win the rack'));
    await set({match:last,balls});r=await shoot({angle:a,power:.36,up:-.25,pocket:1});T.same(r.winner,1);T.ok(/wrong pocket\. You lose/.test(r.line),r.line);
    await set({match:{...last,down:[1,2,3]},balls:[...balls,far(4,.2,-.45),far(5,.5,-.45),far(6,-.9,.3),far(7,-1,.1)]});r=await shoot({angle:a,power:.36,up:-.25});T.same(r.winner,1);T.ok(/too early/.test(r.line),r.line);
    await set({match:last,balls:[line(.4,0),line(.2,8),far(9)]});r=await shoot({angle:a,power:.5,up:.45,pocket:3});T.same([r.winner,/Foul while sinking the 8/.test(r.line)],[1,true],r.line);
  });
  await T('best of three: the score, the next rack, and the end of the match. Coins once for each rack',async()=>{
    await g.reload();await g.seed(2);await g.mode('normal',{rival:'rookie',best:3});await g.hold();const start=await coins(),win=async()=>{await set({match:{group:['solid','stripe'],open:false,down:solids,by:{1:0,2:0}},balls:[line(.55,0),line(.25,8),far(9)]});await shoot({angle:a,power:.36,up:-.25,pocket:3});await g.quick("A.ui.name==='results'",10)};
    await win();T.same(await coins()-start,100);T.ok((await g.text('.results')).includes('1 : 0'));await p.shot('match-three');await g.press({text:'Next rack'},100);T.same(await g.get('[S.match.rack,S.match.turn,S.match.wins,S.done]'),[1,1,[1,0],false],'Rookie breaks the second rack');
    await win();const t=await g.text('.results');T.ok(t.includes('You win the match')&&t.includes('2 : 0'),t);T.same(await coins()-start,200);await g.run('S.finish({win:0,line:""})');T.same(await coins()-start,200,'the same rack again');T.ok((await g.text('.results')).includes('Already paid'));
  });
  await T('leaving between two racks: the score is kept and the next rack begins, also after a reload',async()=>{
    await g.reload();await g.seed(3);await g.mode('normal',{rival:'regular',best:3});await g.hold();await set({match:{group:['solid','stripe'],open:false,down:solids,by:{1:0,2:0}},balls:[line(.55,0),line(.25,8),far(9)]});await shoot({angle:a,power:.36,up:-.25,pocket:3});await g.quick("A.ui.name==='results'",10);const id=await g.get('S.match.id'),paid=await coins();await g.go();await g.press({text:'Home'},200);await g.reload();
    T.ok((await g.text('[data-id="again"]')).includes('Normal vs Regular'));await g.press('[data-id="again"]',50);await g.until("S.id==='normal'");T.same(await g.get("[S.match.id,S.match.rack,S.match.wins,S.match.turn,S.match.breaking,S.match.group,S.match.down,y.balls().length,typeof S.match.next]"),[id,1,[1,0],1,true,[null,null],[],16,'function']);T.same(await coins(),paid,'the rack was paid once');T.same(await g.text('#line'),'Regular breaks.')});
  await T('leaving in the middle: the table comes back exactly, after a reload too, and starting something new asks first',async()=>{
    // (Expert sometimes clears the whole table before that. Then the next evening.)
    for(let k=8;;k++){await g.seed(k);await g.mode('normal',{rival:'expert'});await g.hold();for(let i=1;i<=3;i++)await g.turn(i);await g.quick("S.done||S.mine&&['place','aim'].includes(y.phase)",200,1/20);if(!await g.get('S.done'))break;T.ok(k<16,'every rack was over after three shots')}
    const state=()=>g.get("[S.match.save(),y.balls().map(b=>[b.id,b.x,b.z,...b.q].map(v=>+v.toFixed(4)))]"),before=await state();
    await g.reload();T.ok((await g.text('[data-id="again"]')).includes('Normal vs Expert'),'no way back');await g.press('[data-id="again"]',50);await g.until("S.id==='normal'");await g.hold();const now=await state();T.same(now[0],before[0]);if(await g.get('y.sim.on(0)'))T.same(now[1],before[1]);else T.same(now[1].filter(b=>b[0]),before[1].filter(b=>b[0]));T.ok((await g.text('#line')).includes('Welcome back'));
    await g.go();await sleep(300);await p.key('Escape');await sleep(100);T.same(await g.get('[A.paused,[...document.querySelectorAll(".pause button")].map(b=>b.textContent)]'),[true,['Resume','Settings','Controls','New match','Exit']]);await g.press({text:'Exit'},200);await g.press('[data-id="play"]',150);await g.press('.tile[data-id="practice"]',150);T.ok((await g.text('#modal')).includes('A game of Normal is still open'));await g.press({sel:'#modal button',text:'Cancel'},100);T.ok(await g.get('!!A.data.resume&&A.ui.name==="modes"'));
  });
  await T('the coins buy something, and the next match is played with it',async()=>{
    const r=await racks[0];if(r.error)throw r.error;const [,h]=all;await h.start({welcomed:true,coins:100+r.sum,last:{mode:'normal',rival:'rookie',best:1},settings:{quality:'low'}});const c=await h.get('A.data.coins');await h.press('[data-id="shop"]',300);await h.press('[data-k="t-cloth"]',150);await h.press('[data-k="i-cloth-red"]',150);await h.press('[data-k="b-Buy"]',120);await h.press({sel:'#modal button',text:'Buy'},120);await h.press('[data-k="b-Equip"]',120);T.same(await h.get('[A.data.coins,A.data.gear.cloth]'),[c-60,'red']);
    await h.p.key('Escape');await sleep(250);T.ok((await h.text('[data-id="again"]')).includes('Normal vs Rookie'));await h.press('[data-id="again"]',200);await h.until("S.id==='normal'&&y.phase==='place'");await sleep(500);T.same(await h.get('[A.worn.cloth,S.match.rival,A.data.coins]'),['red','rookie',c-60]);await h.p.shot('match-red')});
  await T('no errors in the console',()=>T.same(all.flatMap(g=>g.p.problems),[]));
  await Promise.all(all.map(g=>g.close()));process.exitCode=T.done()?1:0;
})().catch(e=>{console.log('FAIL  '+(e.stack||e));process.exit(1)});
