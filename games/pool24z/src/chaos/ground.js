// What an event gets to work with: the room around the table, people, flying things, sounds, words, light, camera, and the balls.
// Light, camera, slow motion and everything that moves the table are forgotten after every picture and have to be asked for again. So
// when an event ends, no matter how, all of this is back to normal at once.
import {clamp,Q,M4} from '../math.js';
import {EX,EZ,RAIL_TOP} from '../model.js';
import {HX,HZ,R,nearestFree,free} from '../table.js';
import {QUALITY} from '../data.js';
import {POTTED} from '../physics.js';
import {Stuff,Swarm,FL} from './stuff.js';
import {Noise} from './noise.js';
import {Overlay} from './overlay.js';

export const UP=[0,0,0,1],yawQ=a=>Q.axis(0,1,0,a);
export class Ground{
  constructor(mode){
    this.mode=mode;const app=this.app=mode.app;this.v=app.view;this.bits=app.bits;this.stuff=new Stuff(app);this.swarm=new Swarm(this.most);this.noise=new Noise(app.sound,()=>this.set.sounds);this.over=new Overlay(app);
    this.lift=new Float32Array(48);this.sways=new Float32Array(16);this.joltT=9;this.joltK=0;this.reset();
  }
  get set(){return this.app.more.chaos}
  get level(){return this.set.level}
  get most(){return Math.round((QUALITY[this.v.level]||QUALITY.mid).particles*this.set.particles*.9)}
  get calm(){return !this.app.cam.motion}
  get map(){return this.app.room.id}
  get aiming(){return this.mode.mine&&this.mode.play.aiming}
  // How many of these people are there on this computer and with these settings?
  people(n,least=3){const q=(QUALITY[this.v.level]||QUALITY.mid).crowd;return this.set.npcs?Math.max(least,Math.round(n*Math.min(1.4,q*(.3+.7*this.set.crowd)*(.65+.35*this.level)))):0}
  bitsOf(n){return Math.max(4,Math.round(n*this.set.particles*Math.min(1.3,(QUALITY[this.v.level]||QUALITY.mid).particles/420)))}
  chance(k){return Math.random()<k}
  pick(l){return l[Math.floor(Math.random()*l.length)]}
  rnd(a,b){return a+Math.random()*(b-a)}

  // ── the room ──
  get box(){const w=this.v.look().walls||this.v.look().box;return {x0:Math.max(-6.5,w[0][0]),x1:Math.min(6.5,w[1][0]),z0:Math.max(-6,w[0][2]),z1:Math.min(6,w[1][2]),top:Math.min(3.6,w[1][1])}}
  // The side of the table that lies in the picture: away from the camera, and with enough room. at(out, along): a place on it.
  side(need=1.6){
    const b=this.box,e=this.v.eye,t=this.app.cam.now.t,l=Math.hypot(t[0]-e[0],t[2]-e[2])||1,lx=(t[0]-e[0])/l,lz=(t[2]-e[2])/l;let best=null,top=-9;
    for(const [nx,nz] of [[0,-1],[0,1],[1,0],[-1,0]]){const half=nx?EX:EZ,wall=nx>0?b.x1:nx<0?-b.x0:nz>0?b.z1:-b.z0,deep=wall-half,from=nx?b.z0:b.x0,to=nx?b.z1:b.x1,k=nx*lx+nz*lz+Math.min(0,deep-need)*.9+(nz?.12:0);if(k>top){top=k;best={nx,nz,half,deep,from,to,wide:to-from}}}
    const s=best;s.tx=s.nz?1:0;s.tz=s.nx?1:0;s.yaw=Math.atan2(-s.nx,-s.nz);s.at=(out,along=0)=>{const a=clamp(along,s.from+.25,s.to-.25);return [s.nx*(s.half+out)+s.tx*a,s.nz*(s.half+out)+s.tz*a]};s.along=Math.atan2(s.tx,s.tz);return s;
  }
  // A path around the table. u: part of a turn. gap: how far from the table. Gives x, z and the direction it goes.
  ring(u,gap=.75){
    const b=this.box,X=Math.min(EX+gap,Math.min(b.x1,-b.x0)-.15),Z=Math.min(EZ+gap,Math.min(b.z1,-b.z0)-.15),r=Math.min(.7,Math.min(X,Z)*.6),a=2*(X-r),c=2*(Z-r),q=Math.PI/2*r,L=2*a+2*c+4*q;let d=((u%1)+1)%1*L;
    for(const [l,f] of [[a,t=>[-X+r+t,Z,Math.PI/2]],[q,t=>{const g=t/r;return [X-r+Math.sin(g)*r,Z-r+Math.cos(g)*r,Math.PI/2+g]}],[c,t=>[X,Z-r-t,Math.PI]],[q,t=>{const g=t/r;return [X-r+Math.cos(g)*r,-Z+r-Math.sin(g)*r,Math.PI+g]}],[a,t=>[X-r-t,-Z,-Math.PI/2]],[q,t=>{const g=t/r;return [-X+r-Math.sin(g)*r,-Z+r-Math.cos(g)*r,-Math.PI/2+g]}],[c,t=>[-X,-Z+r+t,0]],[q,t=>{const g=t/r;return [-X+r-Math.cos(g)*r,Z-r+Math.sin(g)*r,g]}]]){if(d<=l){const o=f(d);o.long=L;return o}d-=l}return [-X+r,Z,Math.PI/2];
  }
  // A free place on the floor somewhere around the table
  spot(){const b=this.box,e=this.v.eye;for(let i=0;i<40;i++){const x=this.rnd(b.x0+.3,b.x1-.3),z=this.rnd(b.z0+.3,b.z1-.3);if((Math.abs(x)>EX+.45||Math.abs(z)>EZ+.45)&&(i>30||Math.hypot(x-e[0],z-e[2])>1.7&&this.stuff.clear(x-e[0],z-e[2],FL+2)>=1))return [x,z]}return [b.x0+.4,b.z0+.4]}
  onTable(x,z){return Math.abs(x)<EX&&Math.abs(z)<EZ}
  hot(x,z){return Math.abs(x)<EX-.13&&Math.abs(z)<EZ-.13?0:this.onTable(x,z)?RAIL_TOP:FL}

  // ── senses ──
  sfx(name,o){this.noise.play(name,o)}
  // The announcer
  shout(text,o){if(text)this.over.shout(text,o)}
  bubble(key,text,[x,y,z],tone){const p=this.v.spot(x,y,z);if(p[2]>0&&text)this.over.bubble(key,text,p[0],p[1],tone)}
  shake(k){if(this.set.shake>0)this.app.cam.rumble=Math.min(1,(this.app.cam.rumble||0)+k*this.set.shake);if(k>.5)this.app.cam.hit(.4*this.set.shake)}
  // All balls hop a little, and land where they were
  jolt(k){if(k>this.joltK*(1-this.joltT)){this.joltK=k;this.joltT=0}}
  dust(x,y,z,n=12,c=[.72,.68,.62,.5],k=1){n=this.bitsOf(n);for(let i=0;i<n;i++)this.bits.add(x+(Math.random()-.5)*.3*k,y+Math.random()*.1*k,z+(Math.random()-.5)*.3*k,(Math.random()-.5)*1.6*k,Math.random()*.9*k,(Math.random()-.5)*1.6*k,c,{life:.9+Math.random()*1.1,size:.06*k+Math.random()*.08*k,grow:.24*k,drag:2.2})}
  sparkle(x,y,z,n=14,c=[1,.8,.4,1],k=1){this.bits.sparks(x,y,z,this.bitsOf(n),c,k)}
  // A cartoon explosion: a ring, smoke and paper, no flash
  poof(x,y,z,k=1,colors=null){this.bits.ring(x,y,z,.7*k,[1,.8,.45,.8],.5);this.dust(x,y,z,14,[.95,.72,.42,.55],k);this.dust(x,y+.1,z,10,[.3,.28,.3,.5],k*1.2);if(colors)this.bits.confetti(x,y,z,this.bitsOf(40),.9*k,colors);this.sfx('blast',{k:.7*k,x,z});this.shake(.5*k)}
  party(x,y,z,n=90){this.bits.confetti(x,y,z,this.bitsOf(n),1.1,[[1,.25,.5],[.2,.7,1],[1,.8,.2],[.4,1,.5],[.75,.4,1]])}
  fly(kind,n,at,o){this.swarm.most=this.most;this.swarm.burst(kind,this.bitsOf(n),at,o)}

  // ── what is asked for anew in every picture ──
  reset(){this.sway=null;this.twins=[];this.rooms=[];this.dim=1;this.slow=1;this.focus=null;this.mood='';this.moodK=1;this.vhs=false;this.hue=null;this.lift.fill(0);this.hidden=0;this.skin=null}
  // Moves the whole table with its balls: place, turn, size
  table(x,y,z,q=UP,s=1){this.sway=M4.set(this.sways,x,y,z,q,s,s,s)}
  // Another picture of the table, somewhere else
  twin(x,y,z,q=UP,s=1){this.twins.push(M4.set(new Float32Array(16),x,y,z,q,s,s,s))}
  // The first other table also gets its balls
  copies(d,n){const m=this.twins[0],s=this.sim;if(m)for(let i=0;i<16&&n<40;i++)if(s.on(i)){const p=M4.point(m,[s.x[i],s.y[i],s.z[i]]),o=n++*12,k=Math.hypot(m[4],m[5],m[6]);d.set([p[0],p[1],p[2],s.r[i]*k,s.q[i*4],s.q[i*4+1],s.q[i*4+2],s.q[i*4+3],i,1,1,0],o)}return n}
  look(x,y,z,dist=3.9,pitch=.34){this.focus={at:[x,y,z],dist,pitch}}
  move(i,x,y,z){const l=this.lift,k=i*3;l[k]+=x;l[k+1]+=y;l[k+2]+=z}

  // ── the balls: only between two shots ──
  get sim(){return this.mode.play.sim}
  onCloth(){const s=this.sim,o=[];for(let i=0;i<16;i++)if(s.on(i))o.push(i);return o}
  xz(i){return [this.sim.x[i],this.sim.z[i]]}
  // Balls an event may take away: never the cue ball, never the 8, and at least one ball of each group stays
  loose(n){const l=this.onCloth().filter(i=>i&&i!==8),low=l.filter(i=>i<8),high=l.filter(i=>i>8),mix1=[...low.slice(1),...high.slice(1)].sort(()=>Math.random()-.5);return mix1.slice(0,n)}
  // They go into the return as if they had dropped. The match counts them for whoever owns them, and nobody gets a foul.
  pot(ids){const y=this.mode.play,m=this.mode.match;for(const i of ids){y.sim.take(i);y.sim.state[i]=POTTED;y.rolled.push({id:i,t:y.clock});if(!m.down.includes(i))m.down.push(i)}y.tick.sync();this.mode.changed()}
  place(i,x,z){const s=this.sim;s.take(i);const r=s.r[i];if(!free(s,x,z,{r}))[x,z]=nearestFree(s,clamp(x,-HX+r*2,HX-r*2),clamp(z,-HZ+r*2,HZ-r*2),{r});this.mode.play.put(i,x,z);return [x,z]}
  // Where else could this ball lie?
  freePlace(){const s=this.sim;for(let i=0;i<80;i++){const x=this.rnd(-HX+.12,HX-.12),z=this.rnd(-HZ+.12,HZ-.12);if(free(s,x,z,{r:R*1.15}))return [x,z]}return nearestFree(s,0,0,{r:R})}
  get free(){return !this.mode.play.sim.busy&&this.mode.play.phase==='off'}

  // ── time ──
  step(dt){
    this.joltT+=dt;if(this.joltK&&this.joltT<1.1){const k=this.joltK,s=this.sim;for(let i=0;i<16;i++)if(s.on(i)){const a=this.joltT*(7+i%5*.6)-i*.05,h=a>0?Math.abs(Math.sin(a))*Math.exp(-this.joltT*4.2)*k:0;this.lift[i*3+1]+=h}}else this.joltK=0;
    this.swarm.dt=dt;this.swarm.step(dt,this.pull||null);this.pull=null;
  }
  clear(){this.swarm.clear();this.over.clear();this.joltK=0;this.reset();this.v.dim=1;this.app.cam.rumble=0}
  free2(){this.clear();this.stuff.free();this.over.free()}
}
