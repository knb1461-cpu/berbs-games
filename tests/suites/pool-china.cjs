'use strict';
// pool24z: the Break Show of China Mode without pictures. Points, the order of the scenes, and that every show counts every ball exactly once.
const {suite,ROOT}=require('../driver.cjs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const src=f=>import(pathToFileURL(path.join(ROOT,'games/pool24z/src',f)).href);

(async()=>{
  const {make,takeNow,contact,count,facts,over,MOVES,LEADIN}=await src('show/take.js'),{SETS,TWISTED,target,precision,judge,ChinaRun}=await src('show/score.js'),{Sim,Ticker,cueSpeed,FALLING,POTTED,STILL,MOVING}=await src('physics.js'),{rack,HEAD,FOOT,R,POCKETS}=await src('table.js'),{random}=await src('math.js'),{CHINA}=await src('data.js'),{payBreaks}=await src('save.js'),{Stand}=await src('show/tape.js');
  const T=suite('pool24z: China Mode, points and shows'),full=(seed,z=.02,x=HEAD)=>{const s=new Sim();s.put(0,x,z);for(const b of rack(seed))s.put(b.id,b.x,b.z);return s},shot=(angle,power=1,side=0,up=0)=>({angle,power,side,up,pocket:-1});
  const at=(s,t)=>Math.atan2(t.z-s.z[0],t.x-s.x[0]);

  await T('points: 300 for a bullseye, falling evenly to 0 at one ball diameter, 150 for a ball, 100 for a cue ball that stays',()=>{
    const g=target(7,1);T.same(precision(g.x,g.z,g),300);T.same(precision(g.x+R,g.z,g),150);T.same(precision(g.x,g.z+R/2,g),225);T.same(precision(g.x+2*R,g.z,g),0);T.same(precision(g.x+1,g.z,g),0);
    const a=judge({hit:true,x:g.x,z:g.z,pots:0,scratch:false},g);T.same([a.skill,a.total],[400,800]);const b=judge({hit:true,x:g.x,z:g.z+R,pots:2,scratch:true},g);T.same([b.precision,b.skill,b.total],[150,450,850]);const c=judge({hit:false},g);T.same([c.skill,c.total,c.lines.length],[0,0,0]);
    for(const j of [a,b])T.same(j.lines.reduce((s,l)=>s+l.points,0),j.total,'the lines do not add up')});
  await T('the target lies on the front ball, moves with every break, and gets a little harder',()=>{let was=0;for(const r of [0,1,2]){let sum=0;for(let s=1;s<200;s++){const g=target(s*77,r);T.ok(Math.abs(Math.hypot(g.x-FOOT,g.z)-2*R)<1e-9,'does not touch the ball');sum+=Math.abs(g.a)}T.ok(sum>was);was=sum}});
  await T('first time ever: a miss keeps the promise, the first hit brings the giant ball at once, the third break ends differently',()=>{
    const r=new ChinaRun({seed:3,first:true}),g=()=>({hit:true,x:r.target.x,z:r.target.z,pots:0,scratch:false});T.same(r.scene().scene,'finale');r.book({hit:false});T.same([r.scene().scene,r.first],['finale',true]);r.book(g());T.same([r.first,r.round],[false,2]);const l=r.scene();T.same([l.scene,l.other,TWISTED.includes(l.twist)],['finale',true,true]);r.book(g());T.ok(r.over);T.same([r.hits,r.score],[2,1600]);
    const q=new ChinaRun({seed:3,first:true});q.book({hit:true,x:0,z:0,pots:0,scratch:false});T.ok(SETS.includes(q.scene().scene),'round two should be another scene')});
  await T('later runs: two different scenes with a twist, then always the giant ball; all scenes take turns',()=>{
    let recent=[];const seen=[];for(let k=0;k<20;k++){const r=new ChinaRun({seed:k*31+1,recent}),l=[];for(let i=0;i<3;i++){l.push(r.scene());r.book({hit:true,x:0,z:0,pots:0,scratch:false})}T.same([l[2].scene,l[2].other,l[2].twist],['finale',false,null]);T.ok(l[0].scene!==l[1].scene&&SETS.includes(l[0].scene)&&SETS.includes(l[1].scene));T.ok(l[0].twist!==l[1].twist&&TWISTED.includes(l[0].twist));seen.push(l[0].scene,l[1].scene);recent=[...recent,...r.shown].slice(-8)}
    for(let i=0;i+6<=seen.length;i+=2)T.same(new Set(seen.slice(i,i+6)).size,5,'a scene comes back too early: '+seen.slice(i,i+6))});
  await T('coins of a run: nothing without a hit, never more than 60',()=>{T.same(payBreaks({hits:0,skill:0}).reduce((s,l)=>s+l.coins,0),0);T.same(payBreaks({hits:1,skill:200}).reduce((s,l)=>s+l.coins,0),22);T.same(payBreaks({hits:3,skill:9999}).reduce((s,l)=>s+l.coins,0),60)});

  await T('a shot past the rack is a miss, a cue ball that rolls out too early too',()=>{const s=full(4);T.same(contact(s,shot(1.3,.6)),null);T.same(contact(s,shot(0,.02)),null);T.same(takeNow(s,shot(1.3,.6),{scene:'finale',seed:1}),null);T.ok(contact(s,shot(at(s,target(4,0)))))});
  await T('the takeover is the same step at 30, 60 and 144 pictures a second',()=>{
    const start=full(9,.11),cmd=shot(at(start,target(9,0)),.97,.1,-.2),hit=contact(start,cmd),end=[];for(const fps of [30,60,144]){const s=new Sim().copy(start),k=new Ticker(s);k.sync();s.strike(cmd.angle,cueSpeed(cmd.power),cmd.side,cmd.up);let go=true;for(let n=0;n<4000&&go;n++)k.run(1/fps,()=>{if(over(s,hit.t))go=false;return go});end.push(JSON.stringify([s.time,...s.x,...s.z,...s.state]))}
    T.same(end[1],end[0]);T.same(end[2],end[0])});

  // breaks as people play them, and tables where balls fall right away
  const laid=(cue,three,cmd)=>{const s=new Sim(),w=rack(5);s.put(0,...cue);three.forEach((b,i)=>s.put(i+1,...b));for(let i=4;i<16;i++)s.put(i,w[i-4].x-1.5,w[i-4].z);return [s,shot(cmd[0],1,cmd[1],cmd[2])]};
  const cases=[];for(let n=0;n<14;n++){const rnd=random(n+3),s=full(n*7+1,(rnd()-.5)*.5);cases.push([`break ${n}`,s,shot(Math.atan2(-s.z[0]+(rnd()-.5)*.03,FOOT-s.x[0]),[1,.9,.75,.5,.3,1][n%6],(rnd()-.5)*.3,(rnd()-.5)*.4)])}
  {const s=full(28,-.3008,-.6368);cases.push(['scratch',s,shot(.25989,1,.226,.332)]);const q=full(392,-.228,-.75);cases.push(['one ball falls in the break',q,shot(.14912,1,.241,.076)]);const c=full(854,-.318,-.643);cases.push(['one ball falls, and the cluster had to be calmed',c,shot(.23404,1,-.176,.107)])}
  cases.push(['two balls fall at once',...laid([.3798,.2021],[[-.0217,-.5862],[1.1955,-.569],[1.2168,.5709]],[.45414,-.03677,.36938])],['two others fall at once',...laid([.566,-.2355],[[1.2014,.5502],[1.2134,-.5808],[-.0052,.6129]],[.92999,-.14601,-.29659])],['three balls fall at once',...laid([.8043,.2173],[[-.005,.6221],[1.1734,.577],[.0113,-.5941]],[2.63833,-.05641,.19892])]);
  const kinds=Object.keys(MOVES);
  for(const scene of kinds)await T(`${scene}: every ball goes down exactly once, nobody jumps, real pots stay down, the 8 comes last`,()=>{
    let pots=[0,0,0,0],scr=0,late=0,tries=0;cases.forEach(([name,s,cmd],n)=>{
      const k=takeNow(s,cmd,{scene,twist:[null,...TWISTED][n%7],other:scene==='finale'&&n%3===2,seed:n*991+5}),t=k.tape,w=`${scene}, ${name}`;pots[Math.min(3,k.facts.pots)]++;scr+=k.facts.scratch;tries+=k.try;T.same(k.scene,scene);
      T.same(k.down.map(d=>d.id).sort((a,b)=>a-b),[...Array(15).keys()].map(i=>i+1),w+': counted');T.ok(k.full);T.same(count(k,k.to),15);T.same(count(k,.6),k.down.filter(d=>d.t<=.6).length);for(const i of k.facts.natural)T.ok(k.down.find(d=>d.id===i).t<1.3,w+`: ball ${i} fell in the real break`);
      if(!k.facts.natural.includes(8)&&k.down.length-k.facts.pots>3)late+=k.down.slice().sort((a,b)=>b.t-a.t)[0].id===8;else late++;
      // once down, never back; no jumps; nobody inside of anybody
      const downAt=new Map(k.down.map(d=>[d.id,d.t]));for(let f=1;f<t.n;f++)for(let i=0;i<16;i++){const A=t.s[f*16+i],B=t.s[(f-1)*16+i],u=t.from+f/120;if(i&&B===POTTED)T.same(A,POTTED,`${w}: ball ${i} came back at ${u.toFixed(2)}`);if(i&&u>downAt.get(i)+.03)T.same(A,POTTED,`${w}: ball ${i} is still there`);if(A&&B&&A!==POTTED&&B!==POTTED){const p=f*48+i*3,q=p-48,d=Math.hypot(t.p[p]-t.p[q],t.p[p+1]-t.p[q+1],t.p[p+2]-t.p[q+2]);T.ok(d<.16,`${w}: ball ${i} jumps ${d.toFixed(2)} at ${u.toFixed(2)}`)}}
      for(let f=0;f<t.n;f+=3)for(let i=0;i<16;i++)for(let j=i+1;j<16;j++){const a=t.s[f*16+i],b=t.s[f*16+j];if(!(a===STILL||a===MOVING)||!(b===STILL||b===MOVING))continue;const p=f*48+i*3,q=f*48+j*3,d=Math.hypot(t.p[p]-t.p[q],t.p[p+1]-t.p[q+1],t.p[p+2]-t.p[q+2]);T.ok(d>2*R*.9,`${w}: ${i} and ${j} are inside of each other at ${(t.from+f/120).toFixed(2)}`)}
      // the cue ball is on the table at the end
      const e=(t.n-1)*16;T.ok(t.s[e]===STILL||t.s[e]===MOVING,w+': no cue ball at the end');
    });
    T.ok(late>=cases.length-1,'the 8 is not the last ball: '+late);T.ok(pots[0]&&pots[1]&&pots[2]&&pots[3]&&scr,'a case is missing: '+pots+' '+scr);return `${cases.length} takes, balls in the real break 0/1/2/3: ${pots.join('/')}, scratches ${scr}, extra tries ${tries}`});
  await T('playing slowly, in one go or skipping gives the same show',()=>{for(const scene of kinds){const [,s,cmd]=cases[1],o={scene,twist:'ice',seed:77},a=takeNow(s,cmd,o),g=make(s,cmd,o);let r=g.next(),n=0;const intro=r.value;while(!r.done){r=g.next();n++}T.ok(n>3);const same=k=>JSON.stringify([k.facts,k.down,k.log.length,k.marks,k.try,[...k.tape.p.slice(-600)]]);T.same(same(r.value),same(a));T.same(intro.facts,a.facts);
    // the beginning that is already on the screen while the rest is worked out
    T.same([intro.from,intro.to],[a.from,CHINA.realTime]);const n0=intro.tape.n;T.same([...intro.tape.p.subarray(0,n0*48)],[...a.tape.p.subarray(0,n0*48)],'the beginning changed')}});
  await T('the picture between two steps: smooth, and a ball never flies through the room',()=>{const [,s,cmd]=cases[0],k=takeNow(s,cmd,{scene:'finale',seed:5}),st=new Stand();let far=0;const was=new Map();for(let t=k.from;t<k.to;t+=1/390){st.seek(k.tape,t);for(let i=0;i<16;i++)if(st.on(i)){const p=[st.x[i],st.y[i],st.z[i]],o=was.get(i);if(o)far=Math.max(far,Math.hypot(...p.map((v,j)=>v-o[j])));was.set(i,p)}else was.delete(i)}T.ok(far<.08,'a jump of '+far)});
  await T('how long it takes to work out a show',()=>{const l=[];for(const scene of kinds)for(const [,s,cmd] of cases){const t=performance.now();takeNow(s,cmd,{scene,twist:'pinball',seed:3});l.push(performance.now()-t)}l.sort((a,b)=>a-b);T.ok(l[l.length>>1]<400,'too slow: '+l[l.length>>1]);return `half of them under ${Math.round(l[l.length>>1])} ms, longest ${Math.round(l[l.length-1])} ms`});
  void FALLING;void LEADIN;void facts;void POCKETS;
  process.exitCode=T.done()?1:0;
})().catch(e=>{console.error(e);process.exitCode=1});
