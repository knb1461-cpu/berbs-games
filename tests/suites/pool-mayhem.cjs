'use strict';
// pool24z: China Mode in the real game. Every chaos event on its own map: it starts, runs, ends, and leaves nothing behind. Whole matches
// at full chaos, the switches, the remote, and an ordinary rack of Normal afterwards.
const {table,rich,suite,sleep}=require('../pool24z.cjs');

(async()=>{
  const T=suite('pool24z: China Mode, every event and whole matches'),J=JSON.stringify,[a,b]=await Promise.all([table(),table()]);
  const LIE=[[0,-.3,.12],[1,.5,.3],[2,.2,-.3],[3,-.7,.35],[5,.9,-.1],[9,-.9,-.3],[10,.1,.42],[12,.65,-.42],[14,-.5,-.1],[8,.35,.02]];
  // A quiet table in the middle of a match, the person's turn
  const calm=g=>g.run(`S.chaos.clear('test');S.g.clear();S.match.breaking=false;S.match.hand=false;S.match.shots=5;S.match.turn=0;S.match.rack=1;S.match.group=[null,null];S.match.open=true;S.brain=null;S.queue.length=0;S.holding=null;S.wantHold=S.wantShot=null;S.calmDown();S.dqb=false;y.lay(${J(LIE)}.map(([id,x,z])=>({id,x,z})),3);S.match.down=[4,6,7,11,13,15];S.heldAt=5;S.armedAt=-1;S.chaos.plan=[];S.chaosSet.events=false;INSIDE.get('normal.js').Normal.prototype.turn.call(S)`);
  const balls=g=>g.get('JSON.stringify(y.balls().map(b=>[b.id,+b.x.toFixed(6),+b.z.toFixed(6)]))');
  // What is left in the graphics card, in the page and in the sound when nothing happens
  const left=g=>g.get("({active:S.chaos.busy,fx:!!y.sim.fx,swarm:S.g.swarm.n,meshes:A.view.meshes.size,boards:S.g.stuff.boards.size,over:S.g.over.box.childElementCount,hold:!!S.holding})");
  const list=await a.p.eval("globalThis.INSIDE?1:0").then(async()=>{await a.start(rich({settings:{quality:'low'}}));await b.start(rich({settings:{quality:'low'}}));return a.wait("const m=await A.modeOf('china');const {EVENTS,BACK}=INSIDE.get('chaos/config.js');return EVENTS.filter(e=>e.id!=='dqbrainrot').map(e=>({id:e.id,kind:e.kind,room:e.maps?(e.maps[0]==='BACK'?'level0':e.maps[0]):'bay',time:e.time}))")});

  const events=async(g,half)=>{
    await g.mode('china',{rival:'rookie',best:1});await g.hold();let room='';const mine=list.filter((e,i)=>i%2===half).sort((x,y)=>x.room<y.room?-1:x.room>y.room?1:0),slow=[];
    await T(`every event runs to its end and tidies up (${half?'second':'first'} half)`,async()=>{
      const bad=[];for(const e of mine){
        if(e.room!==room){room=e.room;await g.wait(`await A.dress({...A.gear,room:'${room}'});return 1`)}await calm(g);await g.fast(.3,1/30);const was=await balls(g);
        const ok=await g.get(`S.remote('${e.id}')`);if(!ok){bad.push(e.id+' did not start');continue}if(e.kind==='shot'){await g.run('y.power=.7;y.angle=.35;y.shoot()');await g.quick("S.chaos.busy>0",4,1/60)}
        T.ok(await g.get(`S.chaos.has('${e.id}')`),e.id+' is not running');const t=Date.now();await g.quick('!S.chaos.busy',e.time+22,1/20);slow.push([e.id,Date.now()-t]);if(e.kind==='shot')await g.quick("!['stroke','roll'].includes(y.phase)",40,1/20);await g.fast(.3,1/30);
        const q=await left(g);if(q.active||q.fx||q.hold)bad.push(e.id+' left '+J(q));if(e.kind==='any'&&await balls(g)!==was)bad.push(e.id+' moved the balls');const n=await g.get("['x','y','z'].some(k=>[...y.sim[k]].some(v=>!Number.isFinite(v)))||y.sim.r.some((r,i)=>r!==y.sim.r[1])");if(n)bad.push(e.id+' broke the balls');if(!await g.get('y.sim.on(0)')&&e.kind!=='shot')bad.push(e.id+' took the cue ball');
        const err=g.p.problems.splice(0);if(err.length)bad.push(e.id+': '+err[0].slice(0,200))}
      T.same(bad,[]);return mine.length+' events'});
  };
  const first=async()=>{
    await events(a,0);
    await T('the three guests together start the secret one',async()=>{await a.wait("await A.dress({...A.gear,room:'bay'});return 1");await calm(a);await a.run("S.remote('dqbrainrot')");await a.fast(1,1/30);T.ok(await a.get("S.chaos.has('dqbrainrot')&&S.chaos.has('kanye')&&S.chaos.has('dq')&&S.chaos.has('mouth')"));await a.quick('!S.chaos.busy',40,1/20);T.same((await left(a)).active,0);T.same(await a.get("[!!A.more.done.dq,A.more.seen.kanye||0]"),[false,0],'the remote does not count')});
    await T('ten events in a row leave as much behind as one: nothing piles up',async()=>{const go=async()=>{for(const id of ['money','skeletons','vacuum','sport','rain'])await a.run(`S.remote('${id}')`),await a.quick('!S.chaos.busy',40,1/15);await a.fast(8,1/15);return left(a)};await calm(a);const x=await go();await go();const y=await go();T.same([y.swarm,y.meshes,y.boards,y.over],[x.swarm,x.meshes,x.boards,x.over])});
    await T('G stops everything at once; people, captions and the camera have their own keys',async()=>{await calm(a);await a.go();await a.run("S.chaosSet.events=true;S.remote('court')");await a.fast(.4);await a.hold();T.same(await a.get('S.chaos.busy>0'),true);await a.p.key('t');T.same(await a.get("[S.chaosSet.npcs,S.chaos.has('court')]"),[false,false],'T sends the people away');await a.run("S.remote('money')");await a.p.key('g');T.same(await a.get('[S.chaosSet.events,S.chaos.busy]'),[false,0]);await a.p.key('u');await a.p.key('z');T.same(await a.get('[S.chaosSet.memes,S.chaosSet.cinema]'),[false,false]);for(const k of 'gtuz')await a.p.key(k);T.same(await a.get('[S.chaosSet.events,S.chaosSet.npcs,S.chaosSet.memes,S.chaosSet.cinema]'),[true,true,true,true])});
    await T('a match at 0 percent is an ordinary match',async()=>{await a.run("A.more.chaos.level=0");await a.seed(3);await a.mode('china',{rival:'rookie',best:1});await a.hold();for(let i=0;i<4;i++)if(!await a.turn(i+1))break;T.same(await a.get('S.chaos.total'),0);await a.run("A.more.chaos.level=1")});
    await T('no errors in the console, first table',()=>T.same(a.p.problems,[]));
  };
  // What a rack of Normal looks like to the last digit
  const plain=async g=>{await g.mode('normal');await g.hold();await g.run("S.queue.length=0;y.lay([{id:0,x:-.635,z:0},...INSIDE.get('table.js').rack(11)],11);S.turn();y.move(-.66,.05);y.confirm();y.angle=.013;y.spin(0,0);y.shoot(.97)");await g.quick("!['stroke','roll'].includes(y.phase)",60,1/30);return g.get('JSON.stringify([!!y.sim.fx,A.view.dim||1,A.view.lampSwing[2],...y.sim.x,...y.sim.z,...y.sim.state,...y.sim.r])')};
  const second=async()=>{
    const normal=await plain(b),page=await b.p.eval('document.querySelectorAll("*").length');await events(b,1);
    await T('Normal right after China Mode is the same to the last digit, and nothing of it is left in the page',async()=>{T.same(await plain(b),normal);const now=await b.p.eval('document.querySelectorAll("*").length');T.ok(Math.abs(now-page)<40,`${page} elements before, ${now} after`);T.same(await b.get("document.querySelectorAll('.chaos-over *').length"),0)});
    await T('whole matches at 200 percent: always somebody wins, and it pays once',async()=>{
      const out=[];for(const [seed,room] of [[3,'bay'],[8,'stage']]){await b.start(rich({settings:{quality:'low'},coins:0}));await b.run('A.more.chaos.level=2;A.more.chaos.cinema=false');await b.seed(seed);await b.mode('china',{rival:'rookie',best:1});await b.wait(`await A.dress({...A.gear,room:'${room}'});return 1`);await b.hold();
        let n=0;while(n<70&&await b.turn(seed*100+n))n++;T.ok(await b.get('S.done'),'no end after '+n+' turns');const r=await b.get("({w:S.match.winner,total:S.chaos.total,stage:S.chaos.stage,coins:A.data.coins,china:A.data.stats.china})"),gifts=await b.gifts(),base=r.coins-gifts;T.ok(r.w===0?base===200||base===225:base===25||base===50||base===0,`${r.coins} with ${gifts} for finds, winner ${r.w}`);T.same(r.china,1);T.ok(r.total>=3,'only '+r.total+' events');await b.run('S.finish&&S.match&&S.booked&&0');await b.reload();T.same(await b.get('A.data.coins'),r.coins,'after a reload');out.push(`${r.w?'lost':'won'} after ${n} turns with ${r.total} events`)}return out.join(', ')});
    await T('a match that is left in the middle goes on exactly there',async()=>{await b.seed(5);await b.mode('china',{rival:'rookie',best:1});await b.hold();for(let i=0;i<3;i++)await b.turn(i+40);await b.quick("S.done||S.mine&&['aim','place'].includes(y.phase)",200,1/20);if(await b.get('S.done'))return 'it was over already';await b.run('S.chaos.clear();S.store()');const at=()=>b.get('JSON.stringify([S.match.shots,S.match.down,y.balls().map(q=>[q.id,+q.x.toFixed(6),+q.z.toFixed(6)])])'),was=await at();await b.reload();await b.press('[data-id="again"]',200);await b.until("S.id==='china'",20000);T.same(await at(),was)});
    await T('no errors in the console, second table',()=>T.same(b.p.problems,[]));
  };
  await Promise.all([first(),second()]);await Promise.all([a.close(),b.close()]);process.exitCode=T.done()?1:0;
})().catch(e=>{console.log('FAIL  '+(e.stack||e));process.exit(1)});
