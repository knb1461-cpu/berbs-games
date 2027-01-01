'use strict';
// pool24z: the eleven twists of Crazy mode and the points of a run. No browser needed.
const {suite,ROOT}=require('../driver.cjs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const src=f=>import(pathToFileURL(path.join(ROOT,'games/pool24z/src',f)).href);

(async()=>{
  const {TWISTS,setTwist,clearTwist,twistData,CrazyRun,Fx,PORTAL,POST,TRAIN,PLANET,closePair,plug}=await src('twists.js'),{Sim,cueSpeed,MOVING,POTTED,FALLING}=await src('physics.js'),{rack,free,HEAD,HX,HZ,R,POCKETS}=await src('table.js'),{random}=await src('math.js'),{CRAZY,PHYSICS}=await src('data.js');
  const T=suite('pool24z: the eleven twists and the points of Crazy mode'),near=(a,b,d,t='')=>T.ok(Math.abs(a-b)<=d,`${t} ${a} is not close to ${b}`);
  const table=(balls=[],cue=[-.6,0])=>{const s=new Sim();s.put(0,...cue);for(const [i,x,z] of balls)s.put(i,x,z);return s},full=seed=>{const s=new Sim();s.put(0,HEAD,0);for(const q of rack(seed))s.put(q.id,q.x,q.z);return s};
  const speed=(s,i)=>Math.hypot(s.vx[i],s.vz[i]);

  await T('every twist with hard breaks: everything stops, nothing gets lost, nothing gets too fast, twice the same',()=>{
    const out=[];for(const t of TWISTS){
      let most=0,longest=0,pots=0;for(let seed=1;seed<=6;seed++){
        const go=()=>{const s=full(seed*91);setTwist(s,t.id,seed*7);const rnd=random(seed);s.strike((rnd()-.5)*.08,cueSpeed(.7+.3*rnd()),(rnd()-.5)*.6,(rnd()-.5)*.6);let n=0;while(s.busy&&n++<120*45){s.step();for(let i=0;i<16;i++){T.ok(Number.isFinite(s.x[i]+s.z[i]+s.vx[i]+s.vz[i]+s.wy[i]),t.id+': a ball without a place');if(s.on(i)){T.ok(Math.abs(s.x[i])<HX+.12&&Math.abs(s.z[i])<HZ+.12,`${t.id} ${seed}: ball ${i} left the table at ${s.x[i].toFixed(2)}, ${s.z[i].toFixed(2)}`);if(i)most=Math.max(most,speed(s,i))}}}return [s,n]};
        const [a,n]=go();T.ok(!a.busy,`${t.id} ${seed}: never stopped`);longest=Math.max(longest,n/120);for(let i=0;i<16;i++){T.ok(a.on(i)||a.state[i]===POTTED,`${t.id}: ball ${i} is gone`);if(a.state[i]===POTTED)pots++;else for(let j=0;j<i;j++)if(a.on(j))T.ok(Math.hypot(a.x[i]-a.x[j],a.z[i]-a.z[j])>2*Math.sqrt(a.r[i]*a.r[j])-2e-4,`${t.id} ${seed}: balls ${i} and ${j} are inside of each other`)}
        if(seed<3){const [b]=go();T.same([...b.x,...b.z],[...a.x,...a.z],t.id+': not the same twice')}
      }T.ok(most<=CRAZY.speedCap+.05,t.id+' too fast: '+most);out.push(`${t.id} ${longest.toFixed(0)}s ${pots}`)}return out.join(', ')});
  await T('a normal table again afterwards: same shot as if there had never been a twist',()=>{for(const t of TWISTS){const a=full(3),b=full(3);setTwist(a,t.id,5);clearTwist(a);for(const s of [a,b]){s.put(0,HEAD,.01);s.strike(.02,cueSpeed(.8));s.run()}T.same([...a.x,...a.state],[...b.x,...b.state],t.id)}});
  await T('things never lie on a ball, at a pocket or outside, for 200 mixes',()=>{for(let k=0;k<200;k++){const s=full(k);for(let i=1;i<16;i++)if(k%3===i%3)s.take(i);for(const id of ['portal','pinball','planet']){const d=twistData(s,id,k),l=d.p||[d];for(const p of l){T.ok(Math.abs(p.x)<HX-.05&&Math.abs(p.z)<HZ-.05,id+' outside');for(const q of POCKETS)T.ok(Math.hypot(q.mx-p.x,q.mz-p.z)>.09,id+' at a pocket');if(id!=='planet')for(let i=0;i<16;i++)if(s.on(i))T.ok(Math.hypot(s.x[i]-p.x,s.z[i]-p.z)>R*2,`${id} on ball ${i}`)}}}});

  await T('Portal Pair: same speed, turned direction, spin turns with it, and no endless loop',()=>{
    const s=table([[8,1.1,.5]],[-.8,0]);s.fx=new Fx('portal',{p:[{x:-.3,z:0},{x:.4,z:-.3}],turn:Math.PI/2});s.strike(0,cueSpeed(.55),0,.3);let was=null,n=0;while(s.busy&&n++<3000){const v=speed(s,0),e=s.log.length;s.step();const p=s.log.slice(e).find(q=>q.type==='portal');if(p){was=[v,s.vx[0],s.vz[0],s.x[0],s.z[0]];break}}
    T.ok(was,'did not go through');near(Math.hypot(was[1],was[2]),was[0],.03,'speed');T.ok(was[2]>was[0]*.95&&Math.abs(was[1])<.08,'not turned by 90 degrees: '+was);near(was[3],.4,.03,'x');near(was[4],-.3,.05,'z');
    const q=table([],[-.2,0]);q.fx=new Fx('portal',{p:[{x:0,z:0},{x:.12,z:0}],turn:Math.PI});q.strike(0,cueSpeed(1));T.ok(q.run(45),'loops forever');T.ok(q.log.filter(e=>e.type==='portal').length<60,'too many trips')});
  await T('Portal Pair: a ball waits outside if the other ring is taken',()=>{const s=table([[3,.4,0]],[-.6,0]);s.fx=new Fx('portal',{p:[{x:-.2,z:0},{x:.4,z:0}],turn:0});s.strike(0,cueSpeed(.4));s.run();const i=s.log.findIndex(e=>e.type==='portal'),h=s.log.findIndex(e=>e.type==='hit');T.same(s.fx.events[0].type,'blocked');T.ok(h>0&&(i<0||i>h),'went into a ball')});
  await T('Pinball Night: a post kicks, pays 25 once per shot, and stays where it is',()=>{
    const s=table([],[-.6,0]),d={p:[{x:0,z:0},{x:.6,z:.3},{x:.6,z:-.3}]};s.fx=new Fx('pinball',d);s.strike(0,cueSpeed(.3));for(let n=0;n<400&&!s.log.some(e=>e.type==='post');n++)s.step();T.ok(s.vx[0]<-1.2,'no kick: '+s.vx[0]);near(s.x[0],-(POST+R*.98),.012,'where it touched');s.fx.posts=[3,1,0];const run=new CrazyRun({seed:1});run.choose('pinball');const j=run.judge(s.log,s.fx);T.same([j.got,run.score],[50,50],'two posts, once each')});
  await T('Ice Rink: glides on the strip, brakes on cloth',()=>{const go=ice=>{const s=table([],[-1.1,0]);if(ice)s.fx=new Fx('ice',{x:0,z:0,hx:.6,hz:HZ});s.strike(0,.55);s.run();return s.log.some(e=>e.type==='rail')?9:s.x[0]};const a=go(false),b=go(true);T.ok(b>a+.25,`with ice ${b}, without ${a}`)});
  await T('Boost Rail: only the lit cushion, only the first two touches',()=>{
    const s=table([],[0,-.3]);s.fx=new Fx('boost',{rail:3});const kicks=[];s.put(0,.5,.2);for(let k=0;k<3;k++){s.vx[0]=0;s.vz[0]=1.5;s.wx[0]=1.5/R;s.wz[0]=0;s.state[0]=MOVING;if(!k)s.fx.struck();let n=0;while(s.vz[0]>0&&n++<400)s.step();kicks.push(-s.vz[0]);s.put(0,.5,.2)}
    T.ok(kicks[0]>1.7&&kicks[1]>1.7,'no kick '+kicks);T.ok(kicks[2]<1.3,'third touch still kicks '+kicks[2]);T.same(s.fx.charges,0);const q=table([],[.5,-.2]);q.fx=new Fx('boost',{rail:3});q.strike(-Math.PI/2,cueSpeed(.35));for(let n=0;n<200;n++)q.step();T.same(q.fx.charges,2,'the other cushion used a charge')});
  await T('Tiny Planet: bends inside of its circle for two seconds, leaves everything else alone',()=>{
    const go=(z,late)=>{const s=table([],[-.9,z]);s.fx=new Fx('planet',{x:0,z:0});s.strike(0,1);if(late)s.fx.t=5;while(s.busy&&s.x[0]<.6&&!s.log.some(e=>e.type==='rail'))s.step();return s.z[0]-z};T.ok(go(.2)<-.03,'does not pull: '+go(.2));near(go(.2,true),0,.004,'after two seconds');near(go(PLANET.range+.08),0,.004,'outside of the circle')});
  await T('Rush Hour: crosses once, pushes what is in the way, and is gone before the next turn',()=>{
    const s=table([[5,0,.1],[6,.4,.1]],[-1,-.4]);s.fx=new Fx('train',{});s.strike(Math.PI,.4);let seen=false,n=0;while(s.busy&&n++<6000){s.step();if(s.fx.trainOn)seen=true;if(s.fx.trainOn&&s.on(5)){const inside=Math.abs(s.x[5])<TRAIN.half&&Math.abs(s.z[5]-s.fx.train)<TRAIN.long/2-.004;T.ok(!inside,'a ball is inside of the train')}}
    T.ok(seen,'no train');T.ok(s.fx.train>=TRAIN.end,'still on the table');T.ok(!s.on(5)||Math.hypot(s.x[5],s.z[5]-.1)>.1,'the ball on the track did not move');near(s.x[6],.4,1e-9,'a ball beside the track moved');T.ok(!s.busy)});
  await T('Big Trouble: twice as wide, starts where it is allowed, its middle over a pocket mouth is a scratch, shrinks afterwards',()=>{
    for(let k=0;k<60;k++){const s=full(k),rnd=random(k);s.put(0,...(k%2?[rnd.range(-HX+R,HEAD),rnd.range(-HZ+R,HZ-R)]:[HX-R-.001,-.55]));setTwist(s,'big',k);near(s.r[0],2*R,1e-12);T.ok(free(s,s.x[0],s.z[0],{r:2*R}),'not a legal place '+k);clearTwist(s);near(s.r[0],R,1e-12)}
    const s=table([],[0,0]);s.fx=new Fx('big',{});s.size(0,2*R);s.strike(Math.PI/2,cueSpeed(.35));s.run();T.same([s.state[0],s.log.some(e=>e.type==='pot'&&e.a===0)],[POTTED,true],'rolled into the side pocket');
    const q=table([[4,.3,0]],[-.5,0]);q.fx=new Fx('big',{});q.size(0,2*R);q.strike(0,cueSpeed(.4));q.run();const h=q.log.find(e=>e.type==='hit');T.ok(h&&h.b===4);T.ok(q.log.filter(e=>e.type==='pot'&&e.a===4).length===1||q.x[4]>.5,'the small ball did not fly')});
  await T('Pocket Shuffle: closed pockets throw every ball back, the other four are open',()=>{
    for(let k=0;k<6;k++){const p=POCKETS[k],from=[p.mx-p.ax*.4,p.mz-p.az*.4];for(const shut of [true,false]){const s=table([],from);s.fx=new Fx('shuffle',{closed:shut?[k,(k+3)%6]:[(k+1)%6,(k+4)%6]});s.strike(Math.atan2(p.az,p.ax),1.1);for(let n=0;n<240;n++)s.step();T.same(s.state[0]===POTTED||s.state[0]===FALLING,!shut,`pocket ${k} ${shut?'closed':'open'}`)}}
    const rnd=random(4);let last=closePair(rnd);for(let i=0;i<40;i++){const c=closePair(rnd,last);T.ok(c.join()!==last.join(),'the same pair again');T.ok(c.length===2&&c[0]!==c[1]);last=c}T.ok(plug(0).len>.1)});

  // The points
  const log=(...parts)=>{let t=0;return [{type:'cue',t:0,a:0,b:-1},...parts.map(([type,a,b=0])=>({type,t:t+=.1,a,b}))]},pot=(b,k=0)=>['pot',b,k],hit=b=>['hit',0,b];
  await T('100 for a ball, times two to five within one shot, 50 for a bank, 100 off for a scratch, never below zero',()=>{
    let r=new CrazyRun({seed:3});r.choose('ice');T.same(r.judge(log(hit(1),pot(1),pot(2),pot(3))).got,600);r=new CrazyRun({seed:3});r.choose('ice');T.same(r.judge(log(hit(1),...[1,2,3,4,5,6].map(i=>pot(i)))).got,2000,'the sixth ball counts five times');
    r=new CrazyRun({seed:3});r.choose('ice');T.same(r.judge(log(hit(1),['rail',1,2],pot(1))).got,150,'bank');T.same(r.judge(log(hit(2),pot(0))).scratch,true);T.same([r.score,r.hand],[50,true]);r.judge(log(hit(2),pot(0)));T.same(r.score,0,'not below zero');r.judge(log(hit(2),pot(2)));T.same([r.score,r.hand],[100,false])});
  await T('ten shots; a cleared table pays 200 for every shot left',()=>{let r=new CrazyRun({seed:8});for(let i=0;i<10;i++){T.ok(!r.over,'over after '+i);if(r.offer)r.choose(r.offer[0]);r.judge(log(hit(1)))}T.same([r.over,r.cleared,r.left],[true,false,0]);r=new CrazyRun({seed:8});r.choose(r.offer[0]);r.judge(log(hit(1),...Array.from({length:10},(_,i)=>pot(i+1))));const o=r.judge(log(hit(11),...[11,12,13,14,15].map(i=>pot(i))));T.same([r.over,r.cleared,r.left],[true,true,8]);T.ok(o.lines.some(l=>l.points===1600))});
  await T('two different twists before shots 1, 4, 7 and 10, never the one just played, every twist comes up',()=>{
    const seen=new Set();for(let seed=0;seed<300;seed++){const r=new CrazyRun({seed});const at=[];while(!r.over){if(r.offer){at.push(r.shot);T.ok(r.offer.length===2&&r.offer[0]!==r.offer[1],'two times the same');T.ok(!r.offer.includes(r.twist),`offers ${r.twist} again`);r.offer.forEach(i=>seen.add(i));r.choose(r.offer[seed%2])}r.judge(log(hit(1)))}T.same(at,[0,3,6,9])}T.same(seen.size,TWISTS.length);
    const a=new CrazyRun({seed:77}),b=new CrazyRun({seed:77});T.same(a.offer,b.offer,'the same seed is the same mix')});
  await T('a run can be stored in the middle and goes on exactly there',()=>{const a=new CrazyRun({seed:12});a.choose(a.offer[1]);a.judge(log(hit(1),pot(4)));const b=new CrazyRun(JSON.parse(JSON.stringify(a.save())));T.same(b.save(),a.save());for(const r of [a,b]){r.judge(log(hit(1)));r.judge(log(hit(1)))}T.same(b.offer,a.offer)});
  T.ok(PORTAL>R&&PHYSICS.ballRadius===R);process.exitCode=T.done()?1:0;
})();
