// One table and one cue: from aiming to the moment the last ball lies still. All modes play on this. It knows no rules:
// the mode says who shoots and what may be hit, and gets the log of the shot back.
import {PHYSICS as P} from './data.js';
import {clamp,mix,deg,wrap,random,Q,TAU,smooth} from './math.js';
import {R,HX,HZ,HEAD,POCKETS,free,nearestFree} from './table.js';
import {Sim,Ticker,look,cueSpeed,MOVING,POTTED} from './physics.js';
import {RAIL_TOP,trayPlace,TRAY,EX,EZ} from './model.js';
import {Film,LEAD} from './replay.js';

export const MINT=[127,227,196],HOT=[255,106,43],GOLD=[255,196,60];   // gold: what a ball really did
const GAP=.0085,DRAW=.3,STEEP=deg(42);
export const MOST=deg(60);                                            // how far somebody can raise the back of the cue

// Balls in the return: they roll in from the right and line up behind the little window, numbers to the front.
export function inTray(sim,list,i,clock){
  const k=list.findIndex(b=>b.id===i);if(k<0)return null;const [x,y,z]=trayPlace(k),far=Math.max(0,TRAY.x+.9-x-Math.max(0,clock-list[k].t-.25)*.62),r=sim.r[i]||R;
  const q=Q.mul(Q.axis(0,0,1,far/r),Q.euler(-.22,(i*37%7-3)*.08,(i*53%9-4)*.07));sim.q.set(q,i*4);return [x+far,y,z];
}
// How steep the cue has to be to clear cushions and balls behind the cue ball
export function steepness(sim,x,z,angle,up){
  const dx=Math.cos(angle),dz=Math.sin(angle),tip=R+up*R;let e=deg(2.4);
  for(let q=.05;q<1.44;q+=.05){const px=x-dx*q,pz=z-dz*q;if((Math.abs(px)>HX-.01||Math.abs(pz)>HZ-.01)&&Math.abs(px)<EX+.02&&Math.abs(pz)<EZ+.02)e=Math.max(e,Math.atan((RAIL_TOP+.0165-tip)/q))}
  for(let i=1;i<16;i++)if(sim.on(i)){const rx=sim.x[i]-x,rz=sim.z[i]-z,along=-(rx*dx+rz*dz),side=Math.abs(rx*dz-rz*dx);if(along>.02&&along<1.45&&side<sim.r[i]+.014)e=Math.max(e,Math.atan((sim.r[i]*2+.011-tip)/along))}
  return Math.min(e,STEEP);
}
// Where the cue is: tip and direction, for a gap to the ball
export function cuePose(id,x,y,z,angle,side,up,e,gap,o={}){
  const r=o.r||R,l=Math.hypot(side,up),k=l>P.tipLimit?P.tipLimit/l:1,s=side*k*r,u=up*k*r,deep=Math.sqrt(Math.max(0,r*r-s*s-u*u)),c=Math.cos(e),n=Math.sin(e),ax=Math.cos(angle),az=Math.sin(angle),d=[ax*c,-n,az*c],g=deep+gap;
  return {id,x:x-d[0]*g-az*s+ax*n*u,y:y-d[1]*g+c*u,z:z-d[2]*g+ax*s+az*n*u,dx:d[0],dy:d[1],dz:d[2],alpha:1,...o};
}
// The movement before the hit, also for replays. t: seconds until the hit (negative)
export const strokeGap=(t,power)=>{const back=GAP+DRAW*power*.9+.02,hit=.14-.07*power;return t>-hit?back*(1-((t+hit)/hit)**1.8):t<-LEAD+.1?GAP:mix(GAP,back,smooth(-LEAD+.1,-hit-.06,t))};

export class Play{
  constructor(app){
    this.app=app;this.sim=new Sim();this.tick=new Ticker(this.sim);this.probe=new Sim();this.probe.lite=true;this.rolled=[];this.films=[];this.clock=0;this.steep=deg(3);
    this.phase='off';this.power=.4;this.pulled=0;this.side=0;this.up=0;this.tilt=0;this.pin=false;this.angle=0;this.pocket=-1;this.call=false;this.legal=null;this.who=null;this.spot=[HEAD,0];this.hand=false;this.alpha=0;this.cueId='maple';this.heard=0;this.after=null;this.until=null;this.line=null;this.key='';this.paths=null;
  }
  // ── the balls ──
  // face: the numbers look up and to the front, so everybody can tell the balls apart
  lay(list,seed=1,{keep=false,face=false}={}){
    const s=this.sim,rnd=random(seed^77);for(let i=0;i<16;i++){s.take(i);if(s.r[i]!==R)s.size(i,R)}for(const b of list){s.put(b.id,b.x,b.z);if(b.q)s.q.set(b.q,b.id*4);else this.tumble(b.id,rnd,face)}
    if(!keep)this.rolled=[];this.tick.sync();this.phase='off';this.key='';this.paths=null;this.heard=s.log.length;
  }
  tumble(i,rnd,face=false){this.sim.q.set(face?Q.mul(Q.axis(0,1,0,.3+(rnd()-.5)*.5),Q.euler(-.85+(rnd()-.5)*.3,0,(rnd()-.5)*.4)):Q.mul(Q.axis(0,1,0,rnd()*TAU),Q.euler(-.5-rnd()*.75,0,(rnd()-.5)*.9)),i*4)}
  // Potted balls that are already in the return, for a stored match
  fillTray(ids){this.rolled=ids.map(id=>({id,t:-99}));for(const id of ids)this.sim.state[id]=POTTED}
  put(i,x,z){this.rolled=this.rolled.filter(b=>b.id!==i);this.sim.put(i,x,z);this.tick.sync();this.key=''}
  balls(){const s=this.sim,o=[];for(let i=0;i<16;i++)if(s.on(i))o.push({id:i,x:s.x[i],z:s.z[i],q:[...s.q.subarray(i*4,i*4+4)].map(v=>Math.round(v*1e5)/1e5)});return o}

  // ── a turn ──
  // o: {hand: false, 'any' or 'kitchen', legal: numbers, eight: must a pocket be called?, cue: id, keep: leave the aim}
  turn(o){
    this.who=o;this.legal=o.legal||null;this.call=!!o.eight;this.pocket=-1;this.cueId=o.cue||'maple';this.pulled=0;this.key='';this.hand=o.hand||false;if(!this.pin){this.side=0;this.up=0;this.tilt=0}
    if(o.hand){this.pick()}else{this.phase='aim';if(!o.keep)this.faceNearest()}
  }
  // Takes the cue ball into the hand
  pick(){const s=this.sim,k=this.hand==='kitchen',r=s.r[0];let p=s.on(0)?[s.x[0],s.z[0]]:this.spot;s.take(0);if(!free(s,p[0],p[1],{kitchen:k,r}))p=nearestFree(s,k?HEAD:p[0],k?0:p[1],{kitchen:k,r});this.spot=p;this.spotOk=!s.fx||!s.fx.free||s.fx.free(p[0],p[1],r);this.phase='place'}
  move(x,z){const k=this.hand==='kitchen',r=this.sim.r[0];x=clamp(x,-HX+r+.0005,(k?HEAD:HX-r-.0005));z=clamp(z,-HZ+r+.0005,HZ-r-.0005);this.spot=[x,z];const q=this.sim.fx;this.spotOk=free(this.sim,x,z,{kitchen:k,r})&&(!q||!q.free||q.free(x,z,r))}
  confirm(){if(this.phase!=='place'||!this.spotOk)return false;this.put(0,...this.spot);this.sim.y[0]=this.sim.r[0];this.phase='aim';this.faceNearest();return true}
  faceNearest(){
    const s=this.sim,x=s.x[0],z=s.z[0];let best=null,d=1e9;for(const i of this.legal||[...Array(15).keys()].map(i=>i+1))if(s.on(i)){const l=Math.hypot(s.x[i]-x,s.z[i]-z),a=Math.atan2(s.z[i]-z,s.x[i]-x),h=look(s,x,z,a),w=l+(h.ball===i?0:3);if(w<d){d=w;best=a}}
    this.angle=best===null?0:best;this.key='';
  }
  get aiming(){return this.phase==='aim'||this.phase==='pull'}
  aimAt(x,z){const s=this.sim,dx=x-s.x[0],dz=z-s.z[0];if(Math.hypot(dx,dz)>s.r[0]*.9)this.angle=Math.atan2(dz,dx)}
  nudge(a){if(this.phase==='aim')this.angle=wrap(this.angle+a)}
  spin(side,up){const l=Math.hypot(side,up),k=l>P.tipLimit?P.tipLimit/l:1;this.side=side*k;this.up=up*k}
  // The back of the cue, up to 60 degrees
  lean(a){this.tilt=clamp(a,0,MOST)}
  pull(p){if(this.phase!=='aim'&&this.phase!=='pull')return;this.phase='pull';this.pulled=clamp(p,0,1)}
  letGo(){if(this.phase!=='pull')return false;const p=this.pulled;this.charge=0;if(p<.03){this.cancel();return false}return this.shoot(p)}
  cancel(){if(this.phase==='pull'){this.phase='aim';this.pulled=0;this.charge=0;return true}return false}
  // The bar goes up and down again while Space is held
  hold(on){if(on&&this.phase==='aim'){this.phase='pull';this.charge=1e-4;this.pulled=0}else if(!on&&this.charge)this.letGo()}
  shoot(power=this.power){
    if(!this.aiming)return false;if(this.call&&this.pocket<0){this.cancel();this.app.needPocket&&this.app.needPocket();return false}
    if(this.app.mayShoot&&this.app.mayShoot()===false){this.cancel();return false}
    this.shot={angle:this.angle,power:clamp(power,.03,1),side:this.side,up:this.up,tilt:this.tilt,pocket:this.pocket};this.gap0=Math.max(this.gap||GAP,GAP+.02);this.phase='stroke';this.t=0;return true;
  }
  // A shot somebody else planned: turn the cue there, draw it back, shoot. fast: without the show.
  auto(cmd,{fast=false}={}){this.plan=cmd;this.phase='show';this.t=0;this.from=this.angle;this.fast=fast;this.pocket=cmd.pocket??-1;this.side=0;this.up=0;this.tilt=0}
  hit(){
    const c=this.shot,s=this.sim;this.film=new Film(s,c,{cue:this.cueId,rolled:this.rolled.map(b=>({id:b.id,t:-99})),steep:this.steep,clock:this.clock});
    s.strike(c.angle,cueSpeed(c.power),c.side,c.up,c.tilt||0);this.heard=0;this.tick.sync();this.phase='roll';this.t=0;this.quiet=0;this.where=[s.x[0],s.z[0]];this.paths=this.wantPaths?{cue:[[s.x[0],s.z[0]]],ball:[],id:0}:null;this.app.struck&&this.app.struck(c);
  }
  // ── time ──
  // until(sim): asked after every step of a rolling shot. If it says yes, the clock stops at exactly this step, on every computer.
  update(dt){
    this.clock+=dt;const s=this.sim;
    if(this.charge&&this.phase==='pull'){this.charge+=dt/1.7;const c=this.charge%2;this.pulled=c<1?c:2-c}
    if(this.phase==='show'){
      this.t+=dt*(this.fast?3.2:1);const c=this.plan,k=smooth(0,.55,this.t);this.angle=this.from+wrap(c.angle-this.from)*k;this.side=c.side*k;this.up=c.up*k;this.pulled=c.power*smooth(.75,1.3,this.t);
      if(this.t>1.42){this.angle=c.angle;this.side=c.side;this.up=c.up;this.shot={angle:c.angle,power:c.power,side:c.side,up:c.up,pocket:this.pocket};this.gap0=this.gap;this.phase='stroke';this.t=0;this.pulled=0}
    }else if(this.phase==='stroke'){
      this.t+=dt;const T=.14-.07*this.shot.power;this.gap=this.gap0*(1-Math.min(1,this.t/T)**1.8);if(this.t>=T){this.gap=0;this.hit()}
    }else if(this.phase==='roll'){
      this.t+=dt;let n=0;this.tick.run(dt,()=>{this.film.step(s);if(this.paths&&++n%2===0)this.trace();return !(this.until&&this.until(s))});this.listen();if(this.phase!=='roll')return;
      if(this.t>38)for(let i=0;i<16;i++)if(s.state[i]===MOVING&&(this.t>48||Math.hypot(s.vx[i],s.vz[i])<.02))s.rest(i);
      if(!s.busy){this.quiet+=dt;if(this.quiet>.32){this.phase='off';if(!this.pin){this.side=0;this.up=0;this.tilt=0}this.film.end(s.log);this.films.push(this.film);if(this.films.length>2)this.films.shift();const f=this.after;f&&f(s.log,this.shot,this.film)}}
    }
    const see=this.aiming||this.phase==='show'||this.phase==='stroke'||(this.phase==='roll'&&this.t<.12);this.alpha=clamp(this.alpha+(see?dt*6:-dt*4.5),0,1);
  }
  listen(){const s=this.sim;while(this.heard<s.log.length){const e=s.log[this.heard++];if(e.type==='down'&&e.a>0)this.rolled.push({id:e.a,t:this.clock});this.app.heard&&this.app.heard(e,s)}}
  trace(){const s=this.sim,p=this.paths,add=(l,i)=>{const q=l[l.length-1],x=s.x[i],z=s.z[i];if(!q||Math.hypot(q[0]-x,q[1]-z)>.012)l.push([x,z])};if(s.on(0))add(p.cue,0);if(!p.id){const h=s.log.find(e=>e.type==='hit'&&e.a===0);if(h)p.id=h.b}if(p.id&&s.on(p.id))add(p.ball,p.id)}

  // ── what the aim promises ──
  // The first contact, a short line for the ball, and roughly where the cue ball goes. Worked out with only these two balls.
  promise(long=1){
    const s=this.sim,key=[this.angle.toFixed(5),this.power.toFixed(2),this.side.toFixed(2),this.up.toFixed(2),this.tilt.toFixed(2),s.x[0].toFixed(4),s.z[0].toFixed(4),long,s.r[0]].join();if(key===this.key)return this.line;this.key=key;if(s.fx||this.tilt*Math.abs(this.side)>.03)return this.line=this.trail(long);
    const h=look(s,s.x[0],s.z[0],this.angle),g=this.probe,o=this.line={...h,cue:[],obj:null,legal:h.ball<0||!this.legal||this.legal.includes(h.ball)};
    for(let i=0;i<16;i++)g.take(i);g.r.set(s.r);g.m.set(s.m);g.wall.set(s.wall);g.put(0,s.x[0],s.z[0]);if(h.ball>0)g.put(h.ball,s.x[h.ball],s.z[h.ball]);g.fx=null;g.strike(this.angle,cueSpeed(this.power),this.side,this.up,this.tilt);
    let met=-1,went=0,px=0,pz=0;const reach=.56*long;for(let n=0;n<1400&&g.on(0)&&g.busy;n++){
      const v=[g.vx[0],g.vz[0]];g.step();if(met<0){if(g.log.some(e=>e.type==='hit'||e.type==='rail'||e.type==='jaw')){met=n;o.cue.push([h.x,h.z]);px=h.x;pz=h.z;if(h.ball>0){const l=Math.hypot(g.vx[h.ball],g.vz[h.ball]);if(l>.001)o.obj=this.short([g.vx[h.ball]/l,g.vz[h.ball]/l,clamp(l/Math.hypot(...v)*.5,.08,.42)*long],h.ball)}}continue}
      const x=g.x[0],z=g.z[0],d=Math.hypot(x-px,z-pz);if(d>.02){went+=d;o.cue.push([x,z]);px=x;pz=z;if(went>reach)break}if(n-met>130)break;
    }
    return o;
  }
  // The line of the ball ends where the ball meets something
  short(o,i){const s=this.sim,l=look(s,s.x[i],s.z[i],Math.atan2(o[1],o[0]),{r:s.r[i],skip:i});o[2]=Math.max(.012,Math.min(o[2],l.t-.004));return o}
  // With a twist on the table a straight line would lie. So the cue ball rolls on a copy until it touches something.
  trail(long){
    const s=this.sim,g=this.probe,h={x:s.x[0],z:s.z[0],t:0,ball:-1,cue:[],obj:null,legal:true,lead:[[[s.x[0],s.z[0]]]]};g.copy(s);g.strike(this.angle,cueSpeed(this.power),this.side,this.up,this.tilt);let met=false,went=0,px=s.x[0],pz=s.z[0],after=0;
    for(let n=0;n<1100&&g.on(0)&&g.busy;n++){
      const from=g.log.length,sp=Math.hypot(g.vx[0],g.vz[0]);g.step();
      if(!met){
        let l=h.lead[h.lead.length-1];for(const e of g.log.slice(from)){if(e.a!==0)continue;if(e.type==='portal'){const p=g.fx.d.p[e.b];l.push([p.x,p.z]);h.lead.push(l=[[e.x,e.z]]);px=e.x;pz=e.z}else if(e.type==='post'||e.type==='train')l.push([e.x,e.z]);else if(['hit','rail','jaw','pot'].includes(e.type)){l.push([e.x,e.z]);h.x=px=e.x;h.z=pz=e.z;h.cue.push([px,pz]);met=true;if(e.type==='hit'){h.ball=e.b;const v=Math.hypot(g.vx[e.b],g.vz[e.b]);if(v>.001)h.obj=this.short([g.vx[e.b]/v,g.vz[e.b]/v,clamp(v/Math.max(sp,.01)*.5,.08,.42)*long],e.b)}break}}
        if(met)continue;const d=Math.hypot(g.x[0]-px,g.z[0]-pz);if(d>.03){l.push([g.x[0],g.z[0]]);px=g.x[0];pz=g.z[0]}continue;
      }
      const d=Math.hypot(g.x[0]-px,g.z[0]-pz);if(d>.25){px=g.x[0];pz=g.z[0];break}if(d>.02){went+=d;h.cue.push([g.x[0],g.z[0]]);px=g.x[0];pz=g.z[0];if(went>.56*long)break}if(++after>130)break;
    }
    if(!met){h.x=g.x[0];h.z=g.z[0];h.lead[h.lead.length-1].push([h.x,h.z])}h.t=met?9:9;return h;
  }
  // The whole shot with all balls, for Practice
  forecast(power=this.power){
    const key='f'+[this.angle.toFixed(5),power.toFixed(3),this.side.toFixed(2),this.up.toFixed(2),this.tilt.toFixed(2)].join()+this.balls().map(b=>b.x.toFixed(3)+b.z.toFixed(3)).join('');if(key===this.fkey)return this.plan2;this.fkey=key;
    const g=this.probe;g.copy(this.sim);g.strike(this.angle,cueSpeed(power),this.side,this.up,this.tilt);const o=this.plan2={cue:[[g.x[0],g.z[0]]],ball:[],id:0,end:null};
    for(let n=0;n<1500&&g.busy;n++){g.step();if(n%4===0){if(g.on(0))o.cue.push([g.x[0],g.z[0]]);if(!o.id){const h=g.log.find(e=>e.type==='hit'&&e.a===0);if(h)o.id=h.b}if(o.id&&g.on(o.id))o.ball.push([g.x[o.id],g.z[o.id]])}}
    o.end=g.on(0)?[g.x[0],g.z[0]]:null;return o;
  }

  // ── the picture ──
  poseCue(dt){
    const s=this.sim,id=this.cueId;if(this.alpha<=0||this.phase==='place')return null;const want=this.aiming||this.phase==='show'?Math.max(this.tilt,steepness(s,s.x[0],s.z[0],this.angle,this.up)):this.steep;this.steep=this.cueWas===undefined?want:mix(this.steep,want,1-Math.exp(-14*dt));this.cueWas=1;
    let gap=this.gap||0,x=s.x[0],z=s.z[0];if(this.aiming||this.phase==='show'){const p=this.pulled,sway=p>0?0:Math.sin(this.clock*1.7)*.0024;gap=this.gap=mix(this.gap??GAP,GAP+p*DRAW+sway,1-Math.exp(-28*dt))}
    else if(this.phase==='roll'){[x,z]=this.where;gap=-Math.min(.05,this.t*.6)*(this.shot.up<0?.35:1)}
    else if(this.phase==='off')return null;
    return cuePose(id,x,s.r[0],z,this.angle,this.side,this.up,this.steep+(this.phase==='roll'?this.t*.25:0),gap,{alpha:this.alpha,r:s.r[0]});
  }
  // Guides, rings and marks on the cloth. o: {help: full, short or off, own: is a person shooting?, paths, forecast}
  paint(v,o){
    const f=v.flats,s=this.sim,g=v.guide,person=o.own!==false,t=this.clock;
    if(this.phase==='place'){
      const [x,z]=this.spot,k=this.hand==='kitchen',r=s.r[0],ok=this.spotOk;if(k)f.box((-HX+HEAD)/2,0,(HX+HEAD)/2-.006,HZ-.006,MINT,.13);f.box(k?(-HX+HEAD)/2:0,0,(k?(HX+HEAD)/2:HX)-.006,HZ-.006,MINT,.55+.2*Math.sin(t*3),{w:.0022});
      f.ring(x,z,r+.012,.003,ok?MINT:HOT,.95);if(!ok)f.cross(x,z,r*1.5,HOT,1,{w:.004,list:'top',y:r*2});this.ghost={x,z,y:r,r,a:ok?.62:.5,color:ok?[.9,1,.97]:[1,.42,.2]};
    }else this.ghost=null;
    if(this.call&&(this.aiming||this.phase==='show'||this.phase==='stroke'||this.phase==='roll')){
      POCKETS.forEach((p,i)=>{const on=i===this.pocket,y=RAIL_TOP+.0036;if(on){f.ring(p.x,p.z,.071,.007,MINT,1,{y});f.glow(p.x,p.z,.19,MINT,.55+.15*Math.sin(t*4),{y})}else if(person&&this.aiming&&this.pocket<0)f.ring(p.x,p.z,.071,.004,MINT,.4+.35*Math.sin(t*4+i),{y,dashes:12})});
    }
    const help=o.help||'full';
    if(person&&this.aiming&&this.legal&&help!=='off'&&!o.quiet)for(const i of this.legal)if(s.on(i))f.ring(s.x[i],s.z[i],s.r[i]+.007,Math.max(.0016,(v.thin||0)*1.2),g,.5,{dashes:i>8?10:0,turn:t*.2});
    if(this.aiming||(this.phase==='show'&&this.t>.3)){
      const x=s.x[0],z=s.z[0],dx=Math.cos(this.angle),dz=Math.sin(this.angle),r=s.r[0],w1=Math.max(.0019,(v.thin||0)*1.7),w2=Math.max(.0016,(v.thin||0)*1.35);
      if(help==='off'&&person){f.line(x+dx*(r+.004),z+dz*(r+.004),x+dx*(r+.06),z+dz*(r+.06),w1,g,.7);return}
      const full=help==='full'||!person,h=this.promise(full?1:.42),a=person?1:.55,bad=!h.legal,len=full?h.t:Math.min(h.t,.55);
      if(h.lead){let left=full?99:.55;for(const l of h.lead)for(let i=1;i<l.length&&left>0;i++){const p=l[i-1],q=l[i];f.line(p[0],p[1],q[0],q[1],w1,g,.85*a);left-=Math.hypot(q[0]-p[0],q[1]-p[1])}}
      else f.line(x+dx*(r+.004),z+dz*(r+.004),x+dx*Math.max(r+.005,len-(full?r:0)),z+dz*Math.max(r+.005,len-(full?r:0)),w1,g,.85*a);
      if(full||h.t<.56){
        f.ring(h.x,h.z,r-.0008,w2,bad?HOT:g,.95*a);if(h.ball>0){if(bad)f.cross(h.x,h.z,r*.52,HOT,1,{w:.0032});else f.disc(h.x,h.z,.0042,MINT,.95*a)}
        if(h.obj&&!bad){const [ux,uz,l]=h.obj,q=s.r[h.ball]+.004,bx=s.x[h.ball],bz=s.z[h.ball];f.line(bx+ux*q,bz+uz*q,bx+ux*(q+l),bz+uz*(q+l),w1*1.1,g,.9*a);f.tri(bx+ux*(q+l+.006),bz+uz*(q+l+.006),Math.max(.0085,w1*4),Math.atan2(uz,ux)-Math.PI/2,g,.9*a)}
        for(let i=1;i<h.cue.length;i++){const p=h.cue[i-1],q=h.cue[i];f.line(p[0],p[1],q[0],q[1],w2,g,(.6-.45*i/h.cue.length)*a)}
        if(full&&person)this.touch={x:h.x,z:h.z,y:r,r,a:.2,color:[1,1,1]};
      }
    }else this.touch=null;
    if(!this.aiming)this.touch=null;
  }
  // The parts of a scene that belong to the table
  scene(o={}){const s=this.sim,c=this.poseCue(o.dt||0);return {sim:s,at:(i,p)=>this.tick.at(i,p),cues:c?[c]:[],ghost:this.ghost||(o.top?null:this.touch),tray:i=>inTray(s,this.rolled,i,this.clock)}}
}
export const pocketNear=(x,z)=>POCKETS.findIndex(p=>Math.hypot(p.x-x,p.z-z)<(p.side?.1:.115));
