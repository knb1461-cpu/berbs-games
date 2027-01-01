// Crazy mode: eleven twists that plug into the physics from outside, and the points of a run. The physics themselves stay the
// same: take the twist away (sim.fx = null, cue ball back to its size) and it is an ordinary table again.
import {CRAZY} from './data.js';
import {random} from './math.js';
import {POCKETS,HX,HZ,R,free,nearestFree} from './table.js';
import {STILL,MOVING,FALLING,timeTo} from './physics.js';
import {facts} from './rules.js';

export const TWISTS=[
  {id:'portal',name:'Portal Pair',icon:'◎',rule:'Roll into one ring, come out of the other. Same speed, new direction.'},
  {id:'pinball',name:'Pinball Night',icon:'●',rule:'Three rubber posts kick balls away. Each pays +25 once per shot.'},
  {id:'ice',name:'Ice Rink',icon:'❄',rule:'Balls glide on the frozen strip. Normal cloth starts again at its edge.'},
  {id:'boost',name:'Boost Rail',icon:'»',rule:'The lit cushion kicks hard for the first two touches of each shot.'},
  {id:'planet',name:'Tiny Planet',icon:'☽',rule:'A little moon bends the path of moving balls near it for two seconds.'},
  {id:'train',name:'Rush Hour',icon:'▤',rule:'A toy train crosses the middle once, right after you shoot.'},
  {id:'big',name:'Big Trouble',icon:'⬤',rule:'The cue ball is twice as wide. If its middle crosses a pocket mouth, it counts as a scratch.'},
  {id:'shuffle',name:'Pocket Shuffle',icon:'✕',rule:'Two pockets are closed. After every pot, two others close.'},
  {id:'gravity',name:'Sideways Gravity',icon:'⇣',rule:'For two and a half seconds after your shot, gravity also pulls along the arrows.'},
  {id:'layout',name:'Odd Table',icon:'▚',rule:'Extra cushions stand on the cloth. Balls bounce off every side of them.'},
  {id:'sizes',name:'Mixed Sizes',icon:'∘',rule:'Half of the balls are tiny and light. They fly far and drop easily.'}
];
export const twist=id=>TWISTS.find(t=>t.id===id);
export const PORTAL=.046,POST=.023,ICE_GRIP=.1,TRAIN={half:.034,long:.2,speed:.6,start:.45,end:1.02},PLANET={range:.46,time:2,pull:1.5},GRAVITY={time:2.5,pull:.26},BLOCK_H=.045,SMALL=.64*R;
const OUT=.0006;

// Everything about the twist on the table right now. The simulation calls these functions.
export class Fx{
  constructor(id,data){this.id=id;this.d=data;this.t=0;this.live=false;this.cool=new Float64Array(16);this.trips=new Uint8Array(16);this.posts=[0,0,0];this.charges=2;this.train=-TRAIN.end;this.pushed=new Uint8Array(16);this.events=[];this.used=false;
    this.closed=id==='shuffle'?POCKETS.map((_,i)=>data.closed.includes(i)):null;this.walls=id==='shuffle'?data.closed.map(plug):null}
  copy(){const f=new Fx(this.id,this.d);f.t=this.t;f.live=this.live;f.cool.set(this.cool);f.trips.set(this.trips);f.posts=[...this.posts];f.charges=this.charges;f.train=this.train;f.pushed.set(this.pushed);return f}
  reset(){this.t=0;this.live=false;this.cool.fill(0);this.trips.fill(0);this.posts=[0,0,0];this.charges=2;this.train=-TRAIN.end;this.pushed.fill(0);this.events=[];this.used=false}
  struck(){this.reset();this.live=true;this.used=this.id==='big'||this.id==='shuffle'}
  say(type,t,o){this.used=true;this.events.push({type,t,...o})}
  // May the cue ball be put down here?
  free(x,z,r){return this.id==='layout'?this.d.b.every(b=>Math.abs(b.x-x)>b.hx+r+.002||Math.abs(b.z-z)>b.hz+r+.002):this.id==='pinball'?this.d.p.every(p=>Math.hypot(p.x-x,p.z-z)>POST+r+.002):this.id==='portal'?this.d.p.every(p=>Math.hypot(p.x-x,p.z-z)>PORTAL+.004):true}
  get trainOn(){return this.id==='train'&&this.live&&this.t>=TRAIN.start&&this.train<TRAIN.end}
  busy(){return this.id==='train'&&this.live&&this.train<TRAIN.end}
  grip(x,z){if(this.id!=='ice')return 1;const d=this.d;if(Math.abs(x-d.x)>=d.hx||Math.abs(z-d.z)>=d.hz)return 1;this.used=true;return ICE_GRIP}
  before(sim,dt){
    this.t+=dt;if(!this.live)return;
    if(this.id==='gravity'&&this.t<GRAVITY.time){const k=GRAVITY.pull*Math.min(1,(GRAVITY.time-this.t)*3)*dt,x=Math.cos(this.d.a)*k,z=Math.sin(this.d.a)*k;this.used=true;for(let i=0;i<16;i++)if(sim.state[i]===MOVING){sim.vx[i]+=x;sim.vz[i]+=z}}
    if(this.id==='planet'&&this.t<PLANET.time){const p=this.d;for(let i=0;i<16;i++)if(sim.state[i]===MOVING){const dx=p.x-sim.x[i],dz=p.z-sim.z[i],q=Math.hypot(dx,dz);if(q>PLANET.range||q<1e-4)continue;this.used=true;const a=PLANET.pull*(1-q/PLANET.range)*Math.min(1,q/.05)*Math.min(1,(PLANET.time-this.t)*4);sim.vx[i]+=dx/q*a*dt;sim.vz[i]+=dz/q*a*dt}}
    if(this.trainOn)for(let i=0;i<16;i++)if(sim.state[i]===STILL&&Math.abs(sim.x[i])<TRAIN.half+sim.r[i]&&sim.z[i]-this.train>0&&sim.z[i]-this.train<TRAIN.long/2+sim.r[i]+TRAIN.speed*dt*2){sim.state[i]=MOVING;sim.calm[i]=0}
    for(let i=0;i<16;i++)if(this.cool[i]>0)this.cool[i]-=dt;
  }
  move(t){if(this.trainOn)this.train+=TRAIN.speed*t}
  after(sim){
    for(let i=0;i<16;i++)if(sim.state[i]===MOVING){const v=Math.hypot(sim.vx[i],sim.vz[i]);if(v>CRAZY.speedCap&&i){sim.vx[i]*=CRAZY.speedCap/v;sim.vz[i]*=CRAZY.speedCap/v}}
    // nobody stays inside of a block, or of the train
    if(this.id==='layout')for(let i=0;i<16;i++)if(sim.on(i))for(const b of this.d.b){const r=sim.wall[i],dx=sim.x[i]-b.x,dz=sim.z[i]-b.z,ox=b.hx+r-Math.abs(dx),oz=b.hz+r-Math.abs(dz);if(ox>OUT&&oz>OUT){if(ox<oz)sim.x[i]+=Math.sign(dx||1)*Math.min(ox,.002);else sim.z[i]+=Math.sign(dz||1)*Math.min(oz,.002)}}
    if(this.trainOn)for(let i=0;i<16;i++)if(sim.on(i)){const r=sim.wall[i],dz=sim.z[i]-this.train,ox=TRAIN.half+r-Math.abs(sim.x[i]),oz=TRAIN.long/2+r-Math.abs(dz);if(ox>1e-4&&oz>1e-4&&ox<oz&&ox<.02)sim.x[i]+=Math.sign(sim.x[i]||1)*Math.min(ox,.002)}
  }
  // What a ball would run into next, sooner than limit
  next(sim,i,limit){
    const x=sim.x[i],z=sim.z[i],vx=sim.vx[i],vz=sim.vz[i],d=this.d;let best=limit,e=null;
    if(this.id==='portal'&&this.cool[i]<=0)for(let k=0;k<2;k++){const p=d.p[k],t=timeTo(x-p.x,z-p.z,vx,vz,PORTAL);if(t<best){best=t;e={t,what:'portal',k}}}
    if(this.id==='pinball')for(let k=0;k<3;k++){const p=d.p[k],t=timeTo(x-p.x,z-p.z,vx,vz,POST+sim.r[i]*.98);if(t<best){best=t;e={t,what:'post',k}}}
    if(this.id==='layout')for(const o of d.b){const b=slab(x-o.x,z-o.z,vx,vz,o.hx+sim.wall[i],o.hz+sim.wall[i],best);if(b){best=b.t;e={t:b.t,what:'block',n:b.n}}}
    if(this.trainOn){const w=TRAIN.half+sim.wall[i],l=TRAIN.long/2+sim.wall[i],px=x,pz=z-this.train,ux=vx,uz=vz-TRAIN.speed;
      if(Math.abs(px)<w&&Math.abs(pz)<l){const ox=w-Math.abs(px),oz=l-Math.abs(pz),n=ox<oz?[Math.sign(px)||1,0]:[0,Math.sign(pz)||1];if(ux*n[0]+uz*n[1]<-1e-6){best=0;e={t:0,what:'train',n}}}
      else{let a=0,b=best,n=null;for(const [p,u,h,k] of [[px,ux,w,0],[pz,uz,l,1]]){if(Math.abs(u)<1e-9){if(Math.abs(p)>=h){a=1e9;break}continue}let t0=(-h-p)/u,t1=(h-p)/u;const s=u>0?-1:1;if(t0>t1)[t0,t1]=[t1,t0];if(t0>a){a=t0;n=k?[0,s]:[s,0]}b=Math.min(b,t1)}if(n&&a<b&&a<best){best=a;e={t:a,what:'train',n}}}}
    if(this.id==='big'&&i===0&&sim.r[0]>R*1.5)for(let k=0;k<6;k++){const p=POCKETS[k],s=(x-p.mx)*p.ax+(z-p.mz)*p.az,u=vx*p.ax+vz*p.az;if(u<=0||s>.02)continue;const t=Math.max(0,-s/u),side=Math.abs(-(x+vx*t-p.mx)*p.az+(z+vz*t-p.mz)*p.ax);if(t<best&&side<p.mouth/2){best=t;e={t,what:'mouth',k}}}
    return e;
  }
  hit(sim,i,e,now){
    if(e.what==='portal'){
      const from=this.d.p[e.k],to=this.d.p[1-e.k],a=this.d.turn*(e.k?-1:1),c=Math.cos(a),s=Math.sin(a),vx=sim.vx[i],vz=sim.vz[i],wx=sim.wx[i],wz=sim.wz[i];
      for(let j=0;j<16;j++)if(j!==i&&sim.on(j)&&Math.hypot(sim.x[j]-to.x,sim.z[j]-to.z)<2*Math.sqrt(sim.r[i]*sim.r[j])+.002){this.cool[i]=.12;this.say('blocked',now,{ball:i,k:e.k});return}
      sim.x[i]=to.x;sim.z[i]=to.z;sim.vx[i]=vx*c-vz*s;sim.vz[i]=vx*s+vz*c;sim.wx[i]=wx*c-wz*s;sim.wz[i]=wx*s+wz*c;this.cool[i]=.4;this.trips[i]++;sim.jumped=true;sim.note('portal',now,i,e.k,Math.hypot(vx,vz));this.say('portal',now,{ball:i,k:e.k,from,to});
    }else if(e.what==='post'){
      const p=this.d.p[e.k],dx=sim.x[i]-p.x,dz=sim.z[i]-p.z,l=Math.hypot(dx,dz)||1,nx=dx/l,nz=dz/l,vn=sim.vx[i]*nx+sim.vz[i]*nz,out=Math.min(CRAZY.speedCap*.8,Math.max(-vn*1.15,1.5));
      sim.vx[i]+=nx*(out-vn);sim.vz[i]+=nz*(out-vn);const first=!this.posts[e.k];this.posts[e.k]++;sim.note('post',now,i,e.k,out);this.say('post',now,{ball:i,k:e.k,first});
    }else if(e.what==='train'){
      const [nx,nz]=e.n,un=sim.vx[i]*nx+(sim.vz[i]-TRAIN.speed)*nz,out=Math.max(.25,-un*.75);sim.vx[i]+=nx*(out-un);sim.vz[i]+=nz*(out-un);if(!this.pushed[i])this.say('train',now,{ball:i});this.pushed[i]=1;sim.note('train',now,i,0,out);
    }else if(e.what==='block'){const [nx,nz]=e.n,vn=sim.vx[i]*nx+sim.vz[i]*nz,out=Math.max(.03,-vn*.78);sim.vx[i]+=nx*(out-vn);sim.vz[i]+=nz*(out-vn);sim.note('block',now,i,0,-vn);this.say('block',now,{ball:i,x:sim.x[i],z:sim.z[i]});
    }else if(e.what==='mouth'){sim.state[i]=FALLING;sim.hole[i]=e.k;sim.vy[i]=0;sim.note('pot',now,i,e.k,Math.hypot(sim.vx[i],sim.vz[i]))}
  }
  wall(sim,i,w,now){
    if(this.id!=='boost'||w.jaw>=0||w.rail!==this.d.rail||this.charges<=0)return null;this.charges--;this.say('boost',now,{ball:i,left:this.charges,x:sim.x[i],z:sim.z[i]});return (e,v)=>Math.min(CRAZY.speedCap/Math.max(v,.01),Math.max(e*1.75,1.6/Math.max(v,.2)));
  }
}
// When does a ball at p with speed u reach a box of half size w, l? Gives the time and the side it hits
function slab(px,pz,ux,uz,w,l,best){
  if(Math.abs(px)<w&&Math.abs(pz)<l){const ox=w-Math.abs(px),oz=l-Math.abs(pz),n=ox<oz?[Math.sign(px)||1,0]:[0,Math.sign(pz)||1];return ux*n[0]+uz*n[1]<-1e-6?{t:0,n}:null}
  let a=0,b=best,n=null;for(const [p,u,h,k] of [[px,ux,w,0],[pz,uz,l,1]]){if(Math.abs(u)<1e-9){if(Math.abs(p)>=h)return null;continue}let t0=(-h-p)/u,t1=(h-p)/u;const s=u>0?-1:1;if(t0>t1)[t0,t1]=[t1,t0];if(t0>a||t0>=-1e-9&&!n){a=Math.max(0,t0);n=k?[0,s]:[s,0]}b=Math.min(b,t1)}
  return n&&a<b&&a<best?{t:a,n}:null;
}
// A brass bumper across the mouth of a closed pocket
export function plug(k){
  const p=POCKETS[k],m=p.mouth/2+.004,back=p.side?.004:.012;return {ax:p.mx+p.az*m+p.ax*back,az:p.mz-p.ax*m+p.az*back,tx:-p.az,tz:p.ax,nx:-p.ax,nz:-p.az,len:m*2,rail:-1,jaw:-1,plug:k};
}
// Finds free places on the cloth for rings, posts and moons
function spots(sim,rnd,n,{apart=.35,edge=.13,clear=.02}={}){
  const out=[];for(let tries=0;tries<4000&&out.length<n;tries++){
    const loose=tries>1500?.5:1,x=rnd.range(-HX+edge,HX-edge),z=rnd.range(-HZ+edge,HZ-edge);if(out.some(o=>Math.hypot(o.x-x,o.z-z)<apart*loose))continue;if(POCKETS.some(p=>Math.hypot(p.mx-x,p.mz-z)<.2*loose))continue;
    let ok=true;for(let i=0;i<16&&ok;i++)if(sim.on(i)&&Math.hypot(sim.x[i]-x,sim.z[i]-z)<R*2+clear)ok=false;if(ok)out.push({x,z});
  }
  while(out.length<n)out.push({x:(out.length-1)*.4,z:.3});return out;
}
// Sets a twist up on this table, with places that come from the seed.
export function setTwist(sim,id,seed,opt={}){
  clearTwist(sim);const d=twistData(sim,id,seed,opt);sim.fx=new Fx(id,d);
  if(id==='big'){const big=2*R,ok=free(sim,sim.x[0],sim.z[0],{r:big});if(sim.on(0)){sim.size(0,big);if(!ok){const [x,z]=nearestFree(sim,sim.x[0],sim.z[0],{r:big});sim.put(0,x,z);sim.y[0]=big}}else sim.size(0,big)}
  if(id==='sizes')shrink(sim,d);return sim.fx;
}
// Makes the small balls of a table small
export function shrink(sim,d){for(const i of d.small)sim.size(i,SMALL)}
// Where its things go
export function twistData(sim,id,seed,opt={}){
  const rnd=random(seed);let d={};
  if(id==='portal'){const p=spots(sim,rnd,2,{apart:.7});d={p,turn:(rnd()<.5?-1:1)*rnd.pick([60,90,120])*Math.PI/180}}
  else if(id==='pinball')d={p:spots(sim,rnd,3,{apart:.38,edge:.16,clear:.03})};
  else if(id==='ice')d=rnd()<.5?{x:rnd.range(-.3,.35),z:0,hx:.2,hz:HZ}:{x:0,z:rnd.range(-.2,.2),hx:HX*.86,hz:.15};
  else if(id==='boost')d={rail:rnd.int(6)};
  else if(id==='planet')d=spots(sim,rnd,1,{edge:.3,clear:-.02})[0];
  else if(id==='shuffle')d={closed:closePair(rnd,opt.avoid)};
  else if(id==='gravity')d={a:rnd.pick([0,1,2,3,4,5,6,7])*Math.PI/4};
  else if(id==='sizes')d={small:rnd.shuffle([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]).slice(0,8)};
  else if(id==='layout')d={b:layout(sim,rnd)};
  return d;
}
export function closePair(rnd,avoid=[]){const pairs=[[0,3],[2,5],[1,4],[0,1],[2,1],[3,4],[5,4],[0,5],[2,3]].filter(p=>p.join()!==avoid.join());return rnd.pick(pairs)}
// Long cushions in the middle of the table, where no ball lies
function layout(sim,rnd){
  const T=[[[0,-.4,.02,.17],[0,.4,.02,.17]],[[-.42,-.34,.02,.2],[.42,.34,.02,.2]],[[0,0,.2,.03]],[[-.5,0,.02,.16],[.5,0,.02,.16]],[[-.36,.22,.16,.02],[.36,-.22,.16,.02]],[[0,0,.05,.05],[-.62,.3,.05,.05],[.62,-.3,.05,.05]]];
  for(let n=0;n<400;n++){const k=n<200?1:n<300?.7:.45,f=rnd()<.5?1:-1,ox=rnd.range(-.3,.3),oz=rnd.range(-.06,.06),b=rnd.pick(T).map(([x,z,hx,hz])=>({x:x+ox,z:z*f+oz,hx:Math.max(.02,hx*k),hz:Math.max(.02,hz*k)}));if(b.every(q=>Math.abs(q.x)+q.hx<HX-.17&&Math.abs(q.z)+q.hz<HZ-.07&&sim.x.every((x,i)=>!sim.on(i)||Math.abs(x-q.x)>q.hx+R*1.25||Math.abs(sim.z[i]-q.z)>q.hz+R*1.25)))return b}
  return spots(sim,rnd,1,{edge:.2,clear:.04}).map(p=>({...p,hx:.02,hz:.02}));
}
export function clearTwist(sim){
  sim.fx=null;const grow=[];for(let i=1;i<16;i++)if(sim.r[i]!==R){sim.size(i,R);if(sim.on(i)){sim.y[i]=R;grow.push(i)}}
  // a small ball can lie closer to a cushion than a big one fits
  for(const i of grow)if(!POCKETS.some(p=>Math.hypot(sim.x[i]-p.x,sim.z[i]-p.z)<.16)){const w=sim.wall[i];sim.x[i]=Math.max(w-HX,Math.min(HX-w,sim.x[i]));sim.z[i]=Math.max(w-HZ,Math.min(HZ-w,sim.z[i]))}
  for(const i of grow)if(sim.x.some((x,j)=>j!==i&&sim.on(j)&&Math.hypot(x-sim.x[i],sim.z[j]-sim.z[i])<2*R)){const x=sim.x[i],z=sim.z[i];sim.take(i);sim.put(i,...nearestFree(sim,x,z,{r:R}))}
  if(sim.r[0]!==R){sim.size(0,R);if(sim.on(0))sim.y[0]=R}}

export const EXTRAS={gold:{name:'Golden ball',points:200},double:{name:'Double shot',points:0},dark:{name:'Lights out',points:60},rush:{name:'Hurry up',points:100,time:12}};
// One run: ten shots, a choice of two twists before shots 1, 4, 7 and 10.
export class CrazyRun{
  constructor(o={}){Object.assign(this,{id:'c'+Date.now().toString(36),seed:1,shot:0,score:0,twist:null,twistSeed:0,until:0,offer:null,last:null,bag:[],down:[],over:false,cleared:false,hand:true,best:0,combo:0,pots:0,seen:[]},o);if(!o.bag)this.ask()}
  get left(){return CRAZY.shots-this.shot}
  draw(){                                                               // a shuffled bag: everything comes once before anything repeats
    if(!this.bag.length){const rnd=random((this.seed^(this.shot+1)*7919)>>>0);this.bag=rnd.shuffle(TWISTS.map(t=>t.id));if(this.bag[this.bag.length-1]===this.last)this.bag.unshift(this.bag.pop())}
    return this.bag.pop();
  }
  ask(){const a=this.draw();let b=this.draw();if(b===a)b=this.draw();if(a===this.twist){this.bag.unshift(a);this.offer=[b,this.draw()]}else if(b===this.twist){this.bag.unshift(b);this.offer=[a,this.draw()]}else this.offer=[a,b];if(this.offer[0]===this.offer[1])this.offer[1]=TWISTS.map(t=>t.id).find(t=>!this.offer.includes(t))}
  seedFor(id){return (this.seed*31+this.shot*977+TWISTS.findIndex(t=>t.id===id)*131)>>>0}
  choose(id){this.twist=this.last=id;if(!this.seen.includes(id))this.seen.push(id);this.twistSeed=this.seedFor(id);this.until=this.shot+CRAZY.every;this.offer=null}
  // Points for one shot, in the order things happened
  judge(log,fx,extra=null,inTime=true){
    const f=facts(log),lines=[];let mult=0,got=0;for(const q of f.pots){mult=Math.min(CRAZY.mostCombo,mult+1);let v=CRAZY.ball*mult;lines.push({text:`Ball ${q.ball}`+(mult>1?` ×${mult}`:''),points:v});if(q.rails.length){v+=CRAZY.bank;lines.push({text:'Bank',points:CRAZY.bank})}got+=v;this.down.push(q.ball)}
    for(const n of fx?fx.posts:[])if(n){got+=CRAZY.post;lines.push({text:'Post',points:CRAZY.post})}
    if(extra&&f.pots.length&&!f.scratch){const v=extra.id==='gold'?(f.pots.some(q=>q.ball===extra.ball)?extra.points:0):extra.id==='double'?got:extra.id==='dark'?extra.points*f.pots.length:inTime?extra.points:0;if(v){got+=v;lines.push({text:extra.name,points:v})}}
    this.shot++;this.combo=f.pots.length;this.pots+=f.pots.length;this.score+=got;this.hand=false;
    if(f.scratch){const lose=Math.min(this.score,CRAZY.scratch);this.score-=lose;lines.push({text:'Scratch',points:-lose});this.hand=true}
    this.cleared=this.down.length>=15;if(this.cleared&&this.left>0){const v=this.left*CRAZY.shotLeft;this.score+=v;lines.push({text:`${this.left} ${this.left===1?'shot':'shots'} left`,points:v})}
    this.over=this.cleared||this.left<=0;if(!this.over&&this.shot>=this.until)this.ask();
    return {facts:f,lines,got,scratch:f.scratch,line:f.pots.length?`${f.pots.length===1?'One ball':f.pots.length+' balls'}${f.pots.length>1?`, combo ×${Math.min(5,f.pots.length)}`:''}. +${got}`:f.scratch?'Scratch. Ball in hand.':got?`+${got}`:'Nothing dropped.'};
  }
  // Now and then a shot has something extra. It follows from the seed, so a run that is picked up again has the same ones.
  get extra(){
    if(this.shot<1||this.over||this.offer)return null;const rnd=random((this.seed*17+this.shot*6151)>>>0);if(rnd()>.42)return null;const left=Array.from({length:15},(_,i)=>i+1).filter(i=>!this.down.includes(i)),id=rnd.pick(['gold','double','dark','rush']);return {id,ball:rnd.pick(left),...EXTRAS[id]};
  }
  save(){return JSON.parse(JSON.stringify(this))}
}
