// A show in China Mode is worked out once, right after the real break, and from then on it is only played: forward, back, slowly
// or skipped. That is why playing, Skip and every replay end the same, and why each ball goes down exactly once.
// Time 0 is the moment the cue ball touches the rack. Works without a browser.
import {R,HX,HZ,POCKETS} from '../table.js';
import {STILL,MOVING,FALLING,POTTED} from '../physics.js';
import {Q,clamp,mix,ease,part,random} from '../math.js';
import {axes} from './pose.js';

export const RATE=120,DT=1/RATE;
// Where all sixteen balls are, 120 times a second
export class Tape{
  constructor(from,seconds){const n=Math.ceil(seconds*RATE)+4;this.from=from;this.n=0;this.room=n;this.p=new Float32Array(n*48);this.q=new Float32Array(n*64);this.s=new Uint8Array(n*16);this.r=new Float32Array(16).fill(R)}
  get to(){return this.from+(this.n-1)*DT}
  add(sim,path=null){
    if(this.n>=this.room)return;const k=this.n++,P=k*48,q=k*64,S=k*16;this.q.set(sim.q,q);
    for(let i=0;i<16;i++){const w=path&&path[i];this.p[P+i*3]=w?w.x:sim.x[i];this.p[P+i*3+1]=w?w.y:sim.y[i];this.p[P+i*3+2]=w?w.z:sim.z[i];this.s[S+i]=w?w.state:sim.state[i]}
  }
}
// The balls at one moment of a tape. The painter takes this for a simulation.
export class Stand{
  constructor(){this.state=new Uint8Array(16);this.r=new Float64Array(16).fill(R);this.q=new Float64Array(64);this.x=new Float64Array(16);this.y=new Float64Array(16);this.z=new Float64Array(16)}
  on(i){return this.state[i]===STILL||this.state[i]===MOVING}
  seek(tape,t){
    const f=clamp((t-tape.from)*RATE,0,tape.n-1),a=Math.floor(f),b=Math.min(tape.n-1,a+1),k=f-a,p=tape.p,q=tape.q,A=a*48,B=b*48;this.r.set(tape.r);
    for(let i=0;i<16;i++){
      const sa=tape.s[a*16+i],sb=tape.s[b*16+i];this.state[i]=k<.5?sa:sb;const u=A+i*3,v=B+i*3,dx=p[v]-p[u],dy=p[v+1]-p[u+1],dz=p[v+2]-p[u+2],jump=!sa||!sb||sa===POTTED||sb===POTTED||dx*dx+dz*dz>.0625,w=jump?(k<.5?0:1):k;
      this.x[i]=p[u]+dx*w;this.y[i]=p[u+1]+dy*w;this.z[i]=p[u+2]+dz*w;const m=a*64+i*4,n=b*64+i*4,d=q[m]*q[n]+q[m+1]*q[n+1]+q[m+2]*q[n+2]+q[m+3]*q[n+3],s=d<0?-w:w;let l=0;for(let j=0;j<4;j++){const e=q[m+j]*(1-w)+q[n+j]*s;this.q[i*4+j]=e;l+=e*e}l=1/Math.sqrt(l||1);for(let j=0;j<4;j++)this.q[i*4+j]*=l;
    }
    return this;
  }
  at(i,o){o[0]=this.x[i];o[1]=this.y[i];o[2]=this.z[i];return o}
}

// Builds the tape. Free balls follow the ordinary physics plus visible pushes at fixed times; a ball that is led follows a path.
export class Rig{
  constructor(sim,tape,t0,seed){
    this.sim=sim;this.tape=tape;this.t0=t0;this.t=sim.time-t0;this.rnd=random(seed);this.path=new Array(16).fill(null);this.jobs=[];this.forces=[];this.down=[];this.log=[];this.seen=sim.log.length;
  }
  at(t,fn){this.jobs.push([t,fn]);this.jobs.sort((a,b)=>a[0]-b[0]);return this}
  push(from,to,fn){this.forces.push({from,to,fn});return this}
  on(i){return this.sim.on(i)||!!this.path[i]&&!this.path[i].gone}
  get left(){const l=[];for(let i=1;i<16;i++)if(this.on(i))l.push(i);return l}
  where(i){const w=this.path[i],s=this.sim;return w?[w.x,w.z,w.y]:[s.x[i],s.z[i],s.y[i]]}
  // ── pushes ──
  // Sets a speed; the ball rolls with it instead of slipping
  move(i,vx,vz){const s=this.sim,r=s.r[i];s.vx[i]=vx;s.vz[i]=vz;s.wx[i]=vz/r;s.wz[i]=-vx/r;if(s.state[i]===STILL&&(vx||vz))s.state[i]=MOVING;s.calm[i]=0}
  // Slows all balls down. k: how much per second
  brake(from,to,k,ids=null){return this.push(from,to,(s,dt)=>{const q=Math.exp(-k*dt);for(let i=0;i<16;i++)if(s.state[i]===MOVING&&(!ids||ids.includes(i))){s.vx[i]*=q;s.vz[i]*=q;s.wx[i]*=q;s.wz[i]*=q}})}
  // Brings a ball to a place, there at time `to`, and keeps it there until `until`
  lead(i,x,z,from,to,until=to,most=15){
    return this.push(from,until,(s,dt,t)=>{
      if(!s.on(i))return;const q=Math.max(to-t,.17);let ax=6*(x-s.x[i])/(q*q)-4*s.vx[i]/q,az=6*(z-s.z[i])/(q*q)-4*s.vz[i]/q;const l=Math.hypot(ax,az);if(l>most){ax*=most/l;az*=most/l}
      if(l<.02&&Math.hypot(s.vx[i],s.vz[i])<.004)return;this.move(i,s.vx[i]+ax*dt,s.vz[i]+az*dt);
    });
  }
  // Keeps some balls out of the pockets while the show needs them
  guard(ids,from,to){return this.push(from,to,(s,dt)=>{for(const i of ids)if(s.on(i))for(const p of POCKETS){const dx=s.x[i]-p.x,dz=s.z[i]-p.z,d=Math.hypot(dx,dz),far=p.r+.16;if(d<far){const k=(1-(d-p.r)/.16)*34*dt,v=(s.vx[i]*dx+s.vz[i]*dz)/d;this.move(i,s.vx[i]+dx/d*(k-Math.min(0,v)*9*dt),s.vz[i]+dz/d*(k-Math.min(0,v)*9*dt))}}})}
  // Something wide comes through: balls inside of the circle are shoved out of its way. at(t) → [x, z, its speed x, z]
  shove(from,to,at,r,k=1){return this.push(from,to,(s,dt,t)=>{const [x,z,ux=0,uz=0]=at(t);for(let i=0;i<16;i++)if(s.on(i)){let dx=s.x[i]-x,dz=s.z[i]-z,d=Math.hypot(dx,dz);if(d>=r+R)continue;if(d<1e-4){dx=0;dz=1;d=1}const nx=dx/d,nz=dz/d,v=(s.vx[i]-ux)*nx+(s.vz[i]-uz)*nz,want=(r+R-d)*9*k+.12;if(v<want)this.move(i,s.vx[i]+nx*(want-v),s.vz[i]+nz*(want-v))}})}
  // ── led balls ──
  // fn(t) → [x, y, z]. spin: turns per second around the vertical axis, for a ball that stands and spins.
  // path[i].still = true: it is carried and does not roll. path[i].under = true: it rolls along something above it
  guide(i,fn,spin=null){const s=this.sim,[x,z,y]=this.where(i);s.take(i);const p=fn(this.t)||[x,y,z];this.path[i]={x:p[0],y:p[1],z:p[2],fn,spin,state:MOVING};return this}
  // Turns a led ball until its number looks along d. up: where the top of the number points then
  face(i,d,up,from,to){let q0=null;const q1=Q.mul(axes(d,up),Q.axis(0,1,0,Math.PI/2)),n=i*4;return this.push(from,to+DT,(s,dt,t)=>{if(!q0)q0=[...s.q.subarray(n,n+4)];const q=Q.blend(q0,q1,ease.both(part(from,to,t)));for(let j=0;j<4;j++)s.q[n+j]=q[j]})}
  // Gives a led ball back to the physics, with a speed
  free(i,vx=0,vz=0){const w=this.path[i],s=this.sim;if(!w)return this;this.path[i]=null;s.x[i]=w.x;s.y[i]=Math.max(s.r[i],w.y);s.z[i]=w.z;s.state[i]=MOVING;s.vy[i]=0;s.hole[i]=-1;this.move(i,vx,vz);return this}
  // Takes balls out of the physics gently: each one rolls out over a few centimeters and waits there for its turn. Nobody can bump
  // into it any more. Gives back where they wait, ready for schedule(). k: how hard they brake
  rest(ids,k=14){
    const s=this.sim,t0=this.t,l=ids.map(id=>{const [x,z]=this.where(id),r=s.r[id],led=!!this.path[id];return {id,x,z,r,a:led?0:clamp(x+s.vx[id]/k,r-HX,HX-r)-x,b:led?0:clamp(z+s.vz[id]/k,r-HZ,HZ-r)-z}});
    for(let n=0;n<3;n++)for(const p of l)for(const q of l)if(p.id<q.id&&Math.hypot(p.x+p.a-q.x-q.a,p.z+p.b-q.z-q.b)<p.r+q.r)p.a=p.b=q.a=q.b=0;   // two that would meet stop where they are
    return l.map(({id,x,z,r,a,b})=>{const slip=t=>{const e=-Math.exp(-k*(t-t0));return [a*e,b*e]},X=x+a,Z=z+b;this.guide(id,t=>{const e=slip(t);return [X+e[0],r,Z+e[1]]});return {id,x:X,z:Z,slip}});
  }
  // This ball is gone for good, and not through the hole of a pocket. k: the pocket it belongs to, or -1
  lose(i,k=-1){const w=this.path[i];if(w){w.gone=true;w.state=POTTED}else this.sim.state[i]=POTTED;if(i)this.down.push({id:i,t:this.t,k});return this}
  step(){
    const s=this.sim,dt=DT,t=this.t=s.time-this.t0;
    while(this.jobs.length&&this.jobs[0][0]<=t+1e-9)this.jobs.shift()[1](this);
    for(const f of this.forces)if(t>=f.from&&t<f.to)f.fn(s,dt,t);
    s.step();const now=this.t=s.time-this.t0;
    for(let i=0;i<16;i++){
      const w=this.path[i];if(!w||w.gone)continue;const p=w.fn(now);if(!p)continue;const dx=p[0]-w.x,dz=p[2]-w.z,r=s.r[i];w.x=p[0];w.y=p[1];w.z=p[2];
      const roll=w.still?0:w.under?-1:1;s.wx[i]=roll*dz/r/dt;s.wz[i]=-roll*dx/r/dt;s.wy[i]=w.spin?w.spin(now)*Math.PI*2:0;s.turn(i,dt);s.wx[i]=s.wy[i]=s.wz[i]=0;
    }
    for(;this.seen<s.log.length;this.seen++){const e=s.log[this.seen];this.log.push({...e,t:e.t-this.t0});if(e.type==='down'&&e.a>0)this.down.push({id:e.a,t:e.t-this.t0,k:e.b})}
    this.tape.add(s,this.path);
  }
}

// ── ways into the pockets ──
// A soft bend from a place on the cloth into a pocket. lip: stops at the very edge instead. Gives [x, z] for 0 to 1.
export function way(x,z,k,lip=false){
  const p=POCKETS[k],far=Math.min(.3,Math.hypot(p.mx-x,p.mz-z)*.45),cx=p.mx-p.ax*far,cz=p.mz-p.az*far,d=lip?p.r+.0016:p.r-.004,ex=p.x-p.ax*d,ez=p.z-p.az*d;
  return u=>{const a=(1-u)*(1-u),b=2*u*(1-u),c=u*u;return [a*x+b*cx+c*ex,a*z+b*cz+c*ez]};
}
const long=w=>{let l=0,a=w(0);for(let i=1;i<=12;i++){const b=w(i/12);l+=Math.hypot(b[0]-a[0],b[1]-a[1]);a=b}return l};
// The little ramp in front of a pocket: how much higher a ball runs at this place
export const RAMP={near:.064,far:.235,high:.034};
export const rampHigh=(x,z,k)=>{const p=POCKETS[k],d=Math.hypot(x-p.x,z-p.z);if(d>RAMP.far||d<RAMP.near)return 0;const u=(d-RAMP.near)/(RAMP.far-RAMP.near);return RAMP.high*(u<.34?Math.sin(u/.34*Math.PI/2):Math.cos((u-.34)/.66*Math.PI/2)**1.2)};
export const hop=(high,u)=>high*4*u*(1-u);

// Every ball that is left gets a pocket and a beat, and nobody runs through anybody.
// list: [{id, x, z}]. beats: times when one goes in; the same time twice means two at once. o: {from: nobody moves earlier,
// still: other balls as [x, y, z] or as functions of time, pockets: allowed ones, flat: no ramps, last: {id, pockets, time} hangs on the lip}
export function schedule(rnd,list,beats,o){
  const out=[],home=new Map(list.map(b=>[b.id,b])),left=list.filter(b=>!o.last||b.id!==o.last.id).map(b=>b.id),all=[...home.keys()],still=o.still||[],near=(2*R*.985)**2,from=o.from;
  const spot=(i,t)=>{const g=out.find(p=>p.id===i),h=home.get(i);return !g||t<g.from?[h.x,R,h.z]:t>g.to?null:g.at(t)},close=(p,q)=>q&&(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2<near;
  const clear=(i,g)=>{for(let t=g.from;t<=g.to+1e-6;t+=1/60){const p=g.at(t);for(const j of all)if(j!==i&&close(p,spot(j,t)))return false;for(const f of still)if(close(p,typeof f==='function'?f(t):f))return false}return true};
  const make=(i,k,T,high,lip)=>{
    const h=home.get(i),w=way(h.x,h.z,k,lip),l=long(w),d=clamp(.24+l*.5,.26,Math.max(.27,T-from)),a=.75;
    return {id:i,k,from:T-d,to:T,high,lip,end:l/d*(1+a),at:t=>{const u=clamp((t-T+d)/d,0,1),s=lip?1-(1-u)**2.2:u*(1-a)+a*u*u,q=w(s),e=h.slip?h.slip(t):[0,0];return [q[0]+e[0],R+(o.flat?0:rampHigh(q[0],q[1],k))+hop(high,s),q[1]+e[1]]}};
  };
  const pick=(ids,pockets,T,lip)=>{
    const c=[];for(const i of ids)for(const k of pockets){const h=home.get(i),p=POCKETS[k];if(out.some(g=>g.k===k&&Math.abs(T-g.to)<.05))continue;c.push([Math.hypot(h.x-p.mx,h.z-p.mz)+out.filter(g=>g.k===k&&T-g.to<.34).length*.7+rnd()*.12,i,k])}
    c.sort((a,b)=>a[0]-b[0]);for(const high of [0,.075,.13,.2,.3])for(const [,i,k] of c){const g=make(i,k,T,high,lip);if(clear(i,g))return g}
    return make(c[0][1],c[0][2],T,.42,lip);
  };
  const pockets=o.pockets||[0,1,2,3,4,5],lastK=o.last?o.last.pockets:[];
  for(const T of beats){if(!left.length)break;const g=pick(left,o.last&&T>o.last.time-.62?pockets.filter(k=>!lastK.includes(k)):pockets,T,false);out.push(g);left.splice(left.indexOf(g.id),1)}
  if(o.last&&home.has(o.last.id))out.push(pick([o.last.id],lastK,o.last.time,true));
  return out;
}
// The way to a place: along the cloth, or with a hop that begins and ends straight up and down, so that close neighbors stay untouched
const leap=(a,b,from,d,high)=>t=>{const u=part(from,from+d,t),e=ease.both(high?part(.1,.86,u):u);return [mix(a.x,b.x,e),R+hop(high,u),mix(a.z,b.z,e)]};
// Brings many balls to new places, and nobody touches anybody. list: where they are now, goals: [{id, x, z}] in the order in which they
// should go, starts: possible times, time(way): how long one needs, highs: how high it may hop. Gives a plan for carry().
export function settle(list,goals,{starts,time,highs}){
  const home=new Map(list.map(q=>[q.id,q])),near=(2*R*.985)**2,t0=starts[0],most=Math.max(...goals.map(g=>time(9))),N=Math.ceil((starts[starts.length-1]+most+.1-t0)/DT)+1,plan=[],todo=goals.filter(g=>home.has(g.id)).map((g,i)=>({...g,i}));
  const trace=f=>{const a=new Float32Array(N*3);for(let n=0;n<N;n++)a.set(f(t0+n*DT),n*3);return a},stay=new Map(list.map(q=>[q.id,trace(()=>[q.x,R,q.z])]));
  const gap=(id,a,skip,enough)=>{let low=9;for(const [i,b] of stay){if(i===id||skip&&skip.has(i))continue;for(let n=0;n<N*3;n+=3){const x=a[n]-b[n],y=a[n+1]-b[n+1],z=a[n+2]-b[n+2],d=x*x+y*y+z*z;if(d<low){low=d;if(low<enough)return low}}}return low};
  const ways=g=>{const h=home.get(g.id),d=time(Math.hypot(h.x-g.x,h.z-g.z)),k=Math.min(Math.max(0,starts.length-4),g.i>>1),l=[];for(const high of highs)for(const from of [...starts.slice(k),...starts.slice(0,k).reverse()])l.push({from,d,high,at:leap(h,g,from,d,high)});return l};
  const take=(g,w,a)=>{stay.set(g.id,a);plan.push({id:g.id,from:w.from,to:w.from+w.d,at:w.at,lip:true,x:g.x,z:g.z});todo.splice(todo.indexOf(g),1)};
  while(todo.length){
    let some=false;for(const g of [...todo])for(const w of ways(g)){const a=trace(w.at);if(gap(g.id,a,null,near)>=near){take(g,w,a);some=true;break}}if(some)continue;
    // everybody waits for somebody else: the first one jumps late, and whoever stands on its place has to leave before it lands
    const g=todo[0],on=new Set(todo.filter(q=>q!==g&&Math.hypot(home.get(q.id).x-g.x,home.get(q.id).z-g.z)<2.1*R).map(q=>q.id));let best=null;for(const w of ways(g).reverse()){const a=trace(w.at),d=gap(g.id,a,on,0);if(!best||d>best.d)best={d,w,a};if(d>=near)break}take(g,best.w,best.a);
  }
  return plan;
}
// The way of one more ball (usually the cue ball) to a place, while the others follow their plan: it starts at the first of the given
// times at which it touches nobody, and hops if it has to. list: where the others wait. Gives {from, at}
export function between(a,b,starts,d,list,plan,until,highs=[0,.08,.14,.22]){
  const home=new Map(list.map(q=>[q.id,q])),near=(2*R)**2,go=(from,high)=>({from,at:leap(a,b,from,d,high)});
  const clear=w=>{for(let t=starts[0];t<until;t+=DT){const p=w.at(t);for(const g of plan){const h=home.get(g.id),q=t<g.from?[h.x,R,h.z]:t>g.to&&!g.lip?null:g.at(t);if(q&&(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2<near)return false}}return true};
  for(const high of highs)for(const t of starts){const w=go(t,high);if(clear(w))return w}return go(starts[starts.length-1],highs[highs.length-1]+.08);
}
// Puts such a plan into action for the balls in it
export function carry(rig,plan){
  for(const g of plan)if(typeof g.id==='number'){
    rig.at(g.from,()=>rig.guide(g.id,g.at));
    if(!g.lip)rig.at(g.to,()=>{const p=POCKETS[g.k],v=Math.min(1.6,g.end);rig.free(g.id,p.ax*v,p.az*v)});
  }
  return rig;
}
export {HX,HZ,FALLING,POTTED};
