'use strict';
// pool24z: games that are left open. Everything the game writes down can be opened again exactly, and nothing broken ever gets
// through. Thousands of damaged saves, no browser needed.
const {suite,ROOT}=require('../driver.cjs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const src=f=>import(pathToFileURL(path.join(ROOT,'games/pool24z/src',f)).href);

(async()=>{
  const {openGame,lastMode,layout}=await src('stored.js'),{repair,blank,Save,KEY,item}=await src('save.js'),{Match}=await src('rules.js'),{CrazyRun,TWISTS,Fx,setTwist,clearTwist,closePair}=await src('twists.js'),{Sim,cueSpeed}=await src('physics.js'),{rack,respot,nearestFree,HEAD,R,POCKETS}=await src('table.js'),{random}=await src('math.js'),{MODES}=await src('data.js');
  const T=suite('pool24z: games that are left open'),json=v=>JSON.parse(JSON.stringify(v)),lie=s=>{const o=[];for(let i=0;i<16;i++)if(s.on(i))o.push({id:i,x:s.x[i],z:s.z[i],q:[0,0,0,1]});return o},states=[];
  // Any shot that is roughly aimed at something, so that a lot happens and games come to their end
  const shoot=(s,rnd)=>{const l=[];for(let i=1;i<16;i++)if(s.on(i))l.push(i);const b=rnd.pick(l),p=rnd.pick(POCKETS),d=Math.hypot(p.x-s.x[b],p.z-s.z[b])||1,x=s.x[b]-(p.x-s.x[b])/d*2*R,z=s.z[b]-(p.z-s.z[b])/d*2*R;s.strike(Math.atan2(z-s.z[0],x-s.x[0])+rnd.range(-.01,.01),cueSpeed(rnd.range(.25,1)),rnd.range(-.4,.4),rnd.range(-.45,.45));s.run(40)};

  await T('Normal: after every shot of thirty racks the stored match opens again, word for word',()=>{
    let n=0,edge=0;for(let k=0;k<30;k++){
      const rnd=random(k+1),m=new Match({id:'m'+k,rival:['rookie','regular','expert'][k%3],best:k%2?3:1,seed:k,names:['You','Regular']}),s=new Sim();s.put(0,HEAD,0);for(const b of rack(k))s.put(b.id,b.x,b.z);
      const keep=()=>{const o={mode:'normal',match:m.save(),balls:lie(s)};n++;if(o.balls.some(b=>Math.abs(b.x)>1.27-R||Math.abs(b.z)>.635-R))edge++;const back=openGame(json(o));T.ok(back,'refused: '+JSON.stringify(o));T.same(back,json(o));T.same(new Match(back.match).save(),m.save());if(k<6)states.push(o)};keep();
      for(let i=0;i<90&&m.winner<0;i++){if(!s.on(0))s.put(0,...nearestFree(s,rnd.range(-1,1),rnd.range(-.4,.4)));shoot(s,rnd);const r=m.judge(s.log,rnd.int(6));for(const b of r.respot)s.put(b,...respot(s,b));if(r.cue&&!s.on(0))s.take(0);if(m.winner>=0)break;keep();if(m.offer){m.choose(false);keep()}}
      if(m.winner>=0&&!m.over){const o={mode:'normal',match:{...m.save(),next:true},balls:[]};T.same(openGame(json(o)),json(o),'between two racks');states.push(o)}
    }T.ok(edge>3,'no ball ever hung over a pocket');return `${n} tables, in ${edge} of them a ball hangs at a pocket`});
  await T('Crazy: the same for sixty runs with all eleven twists',()=>{
    let n=0;const seen=new Set();for(let k=0;k<60;k++){
      const rnd=random(k+50),r=new CrazyRun({id:'c'+k,seed:k,best:500}),s=new Sim();s.put(0,HEAD,0);for(const b of rack(k))s.put(b.id,b.x,b.z);
      const keep=()=>{const o={mode:'crazy',run:r.save(),balls:lie(s),fx:s.fx?{id:s.fx.id,d:s.fx.d}:null};n++;const back=openGame(json(o));T.ok(back,'refused: '+JSON.stringify(o));T.same(back,json(o));if(back.fx){new Fx(back.fx.id,back.fx.d);seen.add(back.fx.id)}if(k<6)states.push(o)};keep();
      while(!r.over){if(r.offer){const id=r.offer[k%2];clearTwist(s);r.choose(id);setTwist(s,id,r.twistSeed);if(id==='big')s.size(0,R);keep()}if(r.twist==='big')s.size(0,2*R);if(!s.on(0)||r.hand)s.put(0,...nearestFree(s,rnd.range(-1,1),rnd.range(-.4,.4),{r:s.r[0]}));shoot(s,rnd);r.judge(s.log,s.fx);if(r.twist==='big')s.size(0,R);if(r.over||r.offer)clearTwist(s);else if(r.twist==='shuffle')s.fx=new Fx('shuffle',{closed:closePair(rnd,s.fx.d.closed)});else s.fx.reset();keep()}
    }T.same(seen.size,TWISTS.length);return n+' tables'});
  await T('twenty thousand damaged saves: never an error, never half a game, and what comes out is stable',()=>{
    const full=o=>{const d=blank();return json({...d,welcomed:true,coins:900,pin:'cues:jade',owned:{...d.owned,rooms:['bay','reef']},layouts:[{balls:[{id:0,x:.1,z:.1},{id:4,x:.4,z:.2}],target:{x:0,z:0,r:.12}},null,null],last:{mode:'normal',rival:'expert',best:3},sets:[{name:'One',gear:{...d.gear}},...d.sets.slice(1)],secrets:{4:17e11},hints:{5:2},daily:{day:'2026-12-30',list:[{id:'bank2',have:1,got:false,seen:[]}]},resume:o})};
    const rnd=random(77),junk=[null,-1,0,3,1e12,.5,'','x','normal','constructor',[],{},true,false,'__proto__',[1,2,3],{id:3},[[]]];let open=0,none=0;
    for(let k=0;k<20000;k++){
      const o=full(states[rnd.int(states.length)]);for(let times=1+rnd.int(3);times--;){let at=o,key=null;for(let depth=0;depth<9;depth++){const keys=Object.keys(at);if(!keys.length)break;key=keys[rnd.int(keys.length)];if(at[key]===null||typeof at[key]!=='object'||rnd()<.12)break;at=at[key]}if(key===null)continue;if(rnd()<.2)delete at[key];else at[key]=json(rnd.pick(junk))}
      let d;try{d=repair(json(o))}catch(e){throw Error(JSON.stringify(o)+'\n'+e.stack)}if(!d){T.ok(o.v!==1,'thrown away for nothing');continue}const again=repair(json(d));for(const f in d)T.same(again[f],d[f],f+' is not stable');
      const s=d.settings;T.ok(['auto','low','mid','high'].includes(s.quality)&&s.music>=0&&s.music<=1&&typeof s.muted==='boolean'&&['cue','wide','top'].includes(s.camera),JSON.stringify(s));T.ok(d.coins>=0&&d.owned.balls.includes(d.gear.balls)&&d.owned.rooms.includes(d.gear.room)&&d.owned.cues.includes(d.gear.cue)&&d.owned.cloth.includes(d.gear.cloth));T.ok(d.last===null||MODES.some(m=>m.id===d.last.mode));
      const r=d.resume;if(!r){none++;continue}open++;if(r.mode==='normal'){const {next,...x}=r.match,m=new Match(x);if(next)m.next();T.ok(m.legal().length||m.onEight(),'no ball is allowed');m.left(0);m.left(1);T.ok(next?r.balls.length===0:m.hand||r.balls.some(b=>b.id===0))}else{const c=new CrazyRun(r.run);if(r.fx){const f=new Fx(r.fx.id,r.fx.d);T.same(f.id,c.twist)}else T.ok(c.offer||c.over)}
      const sim=new Sim();for(const b of r.balls)sim.put(b.id,b.x,b.z);if(r.balls.length>1&&k%20===0){if(!sim.on(0))sim.put(0,...nearestFree(sim,-.6,0));sim.strike(rnd.range(-3,3),4,0,0);T.ok(sim.run(40),'the balls do not stop');T.ok([...sim.x,...sim.z].every(Number.isFinite))}
    }T.ok(open>1000&&none>1000,open+' '+none);return `${open} open games could still be used, ${none} were left out`});
  await T('the small parts: last mode, layouts, and names that every object has',()=>{
    T.same([lastMode({mode:'online'}),lastMode({mode:'china',x:1}),lastMode({mode:'normal',rival:'god',best:7}),lastMode({mode:'normal',rival:'expert',best:3}),lastMode('x')],[null,{mode:'china'},{mode:'normal'},{mode:'normal',rival:'expert',best:3},null]);
    T.same(layout({balls:[{id:1,x:0,z:0},{id:1,x:.2,z:0},{id:2,x:9,z:0},{id:3,x:1.262,z:.61,q:5},{id:0,x:-.3,z:.2}],target:{x:.1,z:.1,r:9}}),{balls:[{id:1,x:0,z:0},{id:0,x:-.3,z:.2}],target:null});T.same(layout({balls:[{id:5,x:1.262,z:.61}],target:{x:.1,z:.1,r:.12}}),{balls:[{id:5,x:1.262,z:.61}],target:{x:.1,z:.1,r:.12}});T.same([layout(null),layout({}),item('constructor','x'),item('nope','x'),repair({v:1,pin:'constructor:x'}).pin],[null,null,undefined,undefined,null]);
    const m=new Map(),st={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)},s=new Save(st);s.data.resume=states[0];s.write();T.same(new Save(st).data.resume,json(states[0]),'stored and read again');T.ok(m.has(KEY))});
  process.exitCode=T.done()?1:0;
})().catch(e=>{console.log('FAIL  '+(e.stack||e));process.exit(1)});
