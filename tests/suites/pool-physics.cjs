'use strict';
// pool24z: do the balls behave like balls? No browser needed.
const {suite,ROOT}=require('../driver.cjs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const src=f=>import(pathToFileURL(path.join(ROOT,'games/pool24z/src',f)).href);

(async()=>{
  const {Sim,Ticker,cueSpeed,look,STILL,POTTED,OFF}=await src('physics.js'),{rack,HX,HZ,HEAD,FOOT,R,POCKETS,SIDE_OF}=await src('table.js'),{random}=await src('math.js'),t=suite('pool24z: the physics');
  const table=(...balls)=>{const s=new Sim();for(const [i,x,z] of balls)s.put(i,x,z);return s},kinds=(s,k)=>s.log.filter(e=>e.type===k),near=(a,b,by,what)=>t.ok(Math.abs(a-b)<=by,what+': '+a.toFixed(4)+' instead of '+b.toFixed(4));
  const full=(seed,z=0)=>{const s=table([0,HEAD-.05,z]);for(const b of rack(seed))s.put(b.id,b.x,b.z);return s},breakIt=s=>s.strike(Math.atan2(-s.z[0],FOOT-2*R-s.x[0]),cueSpeed(1),0,.05);
  // Shoots ball 0 straight at ball 5 and takes ball 5 away before it comes back. Where does the cue ball end up?
  const straight=(power,up)=>{const s=table([0,-.45,.2],[5,0,.2]);s.strike(0,cueSpeed(power),0,up);while(s.busy&&s.time<40){s.step();if(s.x[5]>1)s.take(5)}return s.x[0]};

  await t('the same break with 30, 60 and 144 pictures per second: same order, same balls down, same places',async()=>{
    const play=(fps,seed)=>{const s=full(seed,.04),k=new Ticker(s);breakIt(s);let n=0;while(s.busy&&n++<fps*60)k.run(1/fps);return {order:s.log.map(e=>e.type+e.a+','+e.b).join(' '),down:kinds(s,'pot').map(e=>e.a),spots:[...s.x,...s.z]}};
    for(const seed of [1,2,3,4,5,6]){const a=play(30,seed),b=play(60,seed),c=play(144,seed);t.same(b,a,'60 against 30');t.same(c,a,'144 against 30')}
  });
  await t('150 breaks: nothing overlaps, leaves the table or rolls forever, and no energy appears',async()=>{
    let deepest=0,longest=0,pots=0,rails=0;
    for(let seed=0;seed<150;seed++){
      const s=full(seed,(seed%9-4)*.03);breakIt(s);let e=s.energy();
      while(s.busy){
        s.step();const now=s.energy();t.ok(now<=e+1e-9,'energy went up from '+e+' to '+now);e=now;t.ok(s.time<30,'still rolling after 30 seconds');
        for(let i=0;i<16;i++)if(s.on(i)){
          for(let j=i+1;j<16;j++)if(s.on(j))deepest=Math.max(deepest,2*R-Math.hypot(s.x[i]-s.x[j],s.z[i]-s.z[j]));
          if(Math.abs(s.x[i])>HX-R*.9||Math.abs(s.z[i])>HZ-R*.9)t.ok(POCKETS.some(p=>Math.hypot(s.x[i]-p.mx,s.z[i]-p.mz)<p.mouth),'ball '+i+' is inside a cushion at '+s.x[i]+','+s.z[i]);
        }
      }
      longest=Math.max(longest,s.time);pots+=kinds(s,'pot').filter(p=>p.a).length;rails+=new Set(kinds(s,'rail').map(r=>r.a)).size;
      for(let i=0;i<16;i++)t.ok([STILL,POTTED].includes(s.state[i]),'ball '+i+' is neither lying still nor down');
    }
    t.ok(deepest<1e-6,'balls overlap by '+deepest);t.ok(pots/150>.4&&pots/150<1.6,'balls per break: '+pots/150);t.ok(rails/150>9,'balls that reach a cushion: '+rails/150);
    return (pots/150).toFixed(2)+' balls per break, '+(rails/150).toFixed(1)+' balls to a cushion, longest '+longest.toFixed(1)+' s';
  });
  // About one hard break in fifty used to knock the same balls together hundreds of times without any time going by.
  await t('600 hard breaks: the rack spreads at once, and a copy taken in the middle ends in the same places',async()=>{
    const rnd=random(3);let most=0,events=0,settled=0;
    for(let n=0;n<600;n++){
      const z=rnd()<.4?0:rnd.range(-.5,.5),x=rnd()<.6?HEAD:rnd.range(-1.2,HEAD),s=table([0,x,z]);for(const b of rack(rnd.int(1e9)))s.put(b.id,b.x,b.z);
      const {crash,settle}=s;let hits=0,used=0;s.crash=function(...a){hits++;crash.apply(this,a)};s.settle=function(p){used=1;settle.call(this,p)};
      s.strike(Math.atan2(rnd.range(-.04,.04)-z,FOOT-x),cueSpeed(rnd.range(.6,1)),rnd.range(-.3,.3),rnd.range(-.3,.35));let e=s.energy(),twin=null;
      for(let k=0;k<110;k++){if(k===18+n%30)twin=new Sim().copy(s);hits=0;s.step();if(twin)twin.step();most=Math.max(most,hits);const now=s.energy();t.ok(now<=e+1e-9,'energy went up from '+e+' to '+now);e=now}
      t.same([...twin.x,...twin.z],[...s.x,...s.z],'the copy');events=Math.max(events,s.log.length);settled+=used;
    }
    t.ok(most<=60,'contacts in one step: '+most);t.ok(events<200,'things written down: '+events);t.ok(settled>20,'this never happened: '+settled);return `at most ${most} contacts in one step, ${settled} breaks with a cluster that had to be calmed`;
  });
  await t('balls that nobody touches do not move',async()=>{
    const s=full(3);s.put(0,HEAD,-.5);const before=[...s.x,...s.z];s.strike(Math.PI/2*-1,cueSpeed(.3));s.run();t.same([...s.x].slice(1),before.slice(1,16));t.same([...s.z].slice(1),before.slice(17));
  });
  await t('stun stops, follow follows, draw comes back',async()=>{
    const s=table([0,-.2,.2],[5,0,.2]);s.strike(0,cueSpeed(.8));while(!kinds(s,'hit').length)s.step();const cue=s.vx[0],ball=s.vx[5];t.ok(cue<ball*.06,'cue ball keeps '+cue+' of '+ball);
    const back=straight(.6,-.5),stop=straight(.8,-.05),on=straight(.5,.4);t.ok(back<-.4,'draw ends at '+back);t.ok(Math.abs(stop+2*R)<.16,'stun ends at '+stop);t.ok(on>.4,'follow ends at '+on);
    const weak=table([0,-1.1,.2],[5,.5,.2]);weak.strike(0,cueSpeed(.33),0,-.15);weak.run();t.ok(weak.x[0]>.5-2*R-.002,'a soft draw shot over a long way has lost its backspin and does not come back: '+weak.x[0]);
    return 'draw '+back.toFixed(2)+' m, stun '+stop.toFixed(2)+' m, follow '+on.toFixed(2)+' m';
  });
  await t('a thin cut barely moves the ball, a half-ball hit sends it off at 30 degrees',async()=>{
    const shot=off=>{const s=table([0,-.5,off],[5,0,0]);s.strike(0,cueSpeed(.6));while(!kinds(s,'hit').length)s.step();return [Math.hypot(s.vx[5],s.vz[5]),Math.atan2(-s.vz[5],s.vx[5])*180/Math.PI,s.log[0].v]};
    const [thin,,v]=shot(2*R*.985),[,half]=shot(R);t.ok(thin<v*.24,'thin cut: '+thin+' of '+v);near(half,30,4,'half ball');
  });
  await t('side spin changes a bank, and the other side changes it the other way',async()=>{
    const bank=side=>{const s=table([0,0,0]);s.strike(0,cueSpeed(.5),side,0);while(!(kinds(s,'rail').length&&s.x[0]<.4))s.step();return s.z[0]};
    const [l,c,r]=[bank(-.4),bank(0),bank(.4)];near(c,0,1e-6,'no spin');t.ok(l<-.1&&r>.1&&Math.abs(l+r)<1e-6,'left '+l+', right '+r);
  });
  await t('a ball first slips, then rolls',async()=>{const s=table([0,-1,.2]);s.strike(0,cueSpeed(.6));const slip=()=>Math.hypot(s.vx[0]+R*s.wz[0],s.vz[0]-R*s.wx[0]);s.step();t.ok(slip()>1);let n=0;while(slip()>1e-6&&n++<600)s.step();t.ok(s.time>.1&&s.time<1.2,'rolls after '+s.time);near(s.vx[0]/s.log[0].v,5/7,.03,'speed when it starts to roll')});
  await t('a slow ball can hang on the lip, a hard one can be thrown out by the jaws',async()=>{
    const p=POCKETS[2];let hung=0;
    for(let k=0;k<400;k++){const s=table([0,p.mx-p.ax*.6,p.mz-p.az*.6]);s.strike(Math.atan2(p.az,p.ax),cueSpeed(.05+k*.0006));s.run();if(s.state[0]===STILL&&Math.hypot(s.x[0]-p.mx,s.z[0]-p.mz)<.045)hung++}
    // The same lines, once soft and once hard: from the side, along the cushion and off center
    const tries=power=>{let inn=0,out=0;for(let turn=-40;turn<=40;turn+=8)for(let k=-12;k<=12;k++){const a=Math.atan2(p.az,p.ax)+turn*Math.PI/180,dx=Math.cos(a),dz=Math.sin(a),s=table([0,p.mx-dx*.5-dz*k*.004,p.mz-dz*.5+dx*k*.004]);if(!s.wall||Math.abs(s.x[0])>HX-R||Math.abs(s.z[0])>HZ-R)continue;s.strike(a,cueSpeed(power));while(s.busy&&!s.log.some(e=>e.type==='pot'||(e.type==='rail'&&e.t>.02)))s.step();if(!kinds(s,'jaw').length)continue;if(kinds(s,'pot').some(e=>e.b===2))inn++;else out++}return [inn,out]};
    const [si,so]=tries(.42),[hi,ho]=tries(.95);t.ok(hung>0,'no ball ever hung');t.ok(so+si>40&&ho>so*1.15&&hi>10,'soft: '+si+' in, '+so+' out. hard: '+hi+' in, '+ho+' out');return hung+' of 400 very soft balls hung. Balls that touched a jaw: soft '+si+' in, '+so+' out, hard '+hi+' in, '+ho+' out';
  });
  await t('every pocket takes a ball once, from the front, and writes it down once',async()=>{
    POCKETS.forEach((p,k)=>{const s=table([0,p.mx-p.ax*.3,p.mz-p.az*.3],[7,p.mx-p.ax*.12,p.mz-p.az*.12]);s.strike(Math.atan2(p.az,p.ax),cueSpeed(.45),0,-.4);s.run();t.same(kinds(s,'pot').filter(e=>e.a===7).map(e=>e.b),[k],p.name);t.same(kinds(s,'down').filter(e=>e.a===7).length,1);t.same(s.state[7],POTTED)});
  });
  await t('what the aiming line promises is what the cue ball touches',async()=>{
    let n=0;for(let seed=0;seed<40;seed++){const s=full(seed,.1);breakIt(s);s.run();if(s.state[0]!==STILL)continue;
      for(let k=0;k<12;k++){const a=k/12*Math.PI*2+.1*seed,see=look(s,s.x[0],s.z[0],a),c=new Sim().copy(s);c.strike(a,cueSpeed(.75));while(c.busy&&!c.log.some(e=>['hit','rail','jaw','pot'].includes(e.type)))c.step();const e=c.log.find(e=>['hit','rail','jaw','pot'].includes(e.type));
        if(see.ball>=0){t.same([e.type,Math.max(e.a,e.b)],['hit',see.ball]);const [x,z]=e.a===0?[e.x,e.z]:[see.x,see.z];near(Math.hypot(x-see.x,z-see.z),0,.0002,'place of the hit');n++}else if(see.wall)t.ok(e.type==='rail'||e.type==='jaw')}}
    return n+' hits checked';
  });
  await t('the frozen, crowded and hopeless places end too',async()=>{
    // cue ball pressed against a cushion and another ball, shot into both
    for(const [x,z,a] of [[0.3,HZ-.0278,Math.PI/2],[HX-.0278,.1,0],[1.1,HZ-.0278,.6]]){const s=table([0,x,z],[3,x-.0573,z-.002],[4,x+.03,z-.06]);s.strike(a,cueSpeed(.9),.3,.2);t.ok(s.run(30),'still moving');t.ok(s.state.every(v=>[OFF,STILL,POTTED].includes(v)))}
  });
  process.exitCode=t.done()?1:0;
})();
