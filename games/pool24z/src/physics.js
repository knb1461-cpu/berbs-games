// The balls. A fixed step of 1/120 second, and inside of it every contact at its exact time, so nothing can fly through
// anything. The same simulation runs in every mode, for the computer players' plans and for the dotted lines.
// It knows nothing about rules, points or pictures: it only writes down what happened (log).
import {PHYSICS as P,TABLE} from './data.js';
import {clamp} from './math.js';
import {WALLS,TIPS,POCKETS,HX,HZ,R} from './table.js';

export const OFF=0,STILL=1,MOVING=2,FALLING=3,POTTED=4;
// NEAR: balls closer together than this can feel the same hit. HARD: how stiff the balls are, from the stiffness of real ones.
// CROWD: after so many contacts, each less than a MOMENT (seconds) after the one before, balls in a cluster stop bouncing.
const NEAR=2.5e-4,HARD=4.4e9,CROWD=8,MOMENT=2e-5,NOSE=TABLE.noseHeight,CALM=Math.round(P.calmTime/P.step),DEEP=-.2;

// How far the middle of a ball stays away from a cushion. The rubber sits a little higher than the middle of the ball.
export const reach=r=>{const d=clamp((NOSE-r)/r,-.7,.7);return r*Math.sqrt(1-d*d)};
export const cueSpeed=power=>P.slowest+(P.fastest-P.slowest)*clamp(power,0,1)**P.curve;

export class Sim{
  constructor(){
    const f=()=>new Float64Array(16);
    this.x=f();this.y=f();this.z=f();this.vx=f();this.vy=f();this.vz=f();this.wx=f();this.wy=f();this.wz=f();
    this.r=f().fill(R);this.m=f().fill(P.ballMass);this.wall=f().fill(reach(R));
    this.q=new Float64Array(64);for(let i=0;i<16;i++)this.q[i*4+3]=1;
    this.state=new Uint8Array(16);this.calm=new Uint8Array(16);this.hole=new Int8Array(16).fill(-1);
    this.time=0;this.log=[];this.fx=null;this.lite=false;this.when=-1;this.rush=0;
  }
  copy(o){
    for(const k of ['x','y','z','vx','vy','vz','wx','wy','wz','r','m','wall','state','calm','hole'])this[k].set(o[k]);
    if(!this.lite)this.q.set(o.q);this.time=o.time;this.log=[];this.fx=o.fx?o.fx.copy(this):null;this.when=o.when;this.rush=o.rush;return this;
  }
  size(i,r){this.r[i]=r;this.m[i]=P.ballMass*(r/R)**3;this.wall[i]=reach(r);if(this.state[i]===STILL)this.y[i]=r}
  put(i,x,z){this.x[i]=x;this.z[i]=z;this.y[i]=this.r[i];this.vx[i]=this.vy[i]=this.vz[i]=this.wx[i]=this.wy[i]=this.wz[i]=0;this.state[i]=STILL;this.hole[i]=-1;this.calm[i]=0}
  take(i){this.state[i]=OFF;this.vx[i]=this.vz[i]=this.vy[i]=0}
  on(i){return this.state[i]===STILL||this.state[i]===MOVING}
  get busy(){for(let i=0;i<16;i++)if(this.state[i]===MOVING||this.state[i]===FALLING)return true;return !!(this.fx&&this.fx.busy&&this.fx.busy(this))}
  note(type,t,a,b,v){this.log.push({type,t,a,b,v,x:this.x[a],z:this.z[a]})}

  // The cue: a push along the line, and a turn from hitting off center. side: right is positive, up: top is positive.
  // tilt: how far the back of the cue is raised, in radians. A part of the push then goes into the slate, and side spin also turns
  // the ball around its line, so the cloth pulls it into a curve: a massé.
  strike(angle,speed,side=0,up=0,tilt=0){
    const l=Math.hypot(side,up);if(l>P.tipLimit){side*=P.tipLimit/l;up*=P.tipLimit/l}
    const v=2*speed/(1+P.ballMass/P.cueMass+2.5*(side*side+up*up)),dx=Math.cos(angle),dz=Math.sin(angle),w=2.5*v/this.r[0],flat=tilt?Math.cos(tilt):1,curl=tilt?w*side*Math.sin(tilt):0;
    this.time=0;this.log=[];this.when=-1;this.rush=0;this.vx[0]=v*flat*dx;this.vz[0]=v*flat*dz;this.wx[0]=w*up*dz+curl*dx;this.wz[0]=-w*up*dx+curl*dz;this.wy[0]=w*side*flat;this.state[0]=MOVING;this.calm[0]=0;
    if(this.fx&&this.fx.struck)this.fx.struck(this);this.note('cue',0,0,-1,v);
  }

  step(){
    const dt=P.step,{x,z,vx,vz,state,fx}=this;let left=dt,guard=0;
    if(fx&&fx.before)fx.before(this,dt);
    const walls=fx&&fx.walls?fx.walls:NONE;
    while(left>1e-12&&guard++<400){
      let best=left,kind=0,A=-1,B=null;
      for(let i=0;i<16;i++){
        const si=state[i];if(si!==STILL&&si!==MOVING)continue;
        const xi=x[i],zi=z[i],vxi=vx[i],vzi=vz[i];
        for(let j=i+1;j<16;j++){
          const sj=state[j];if(sj!==MOVING&&(si!==MOVING||sj!==STILL))continue;
          const dx=x[j]-xi,dz=z[j]-zi,ux=vx[j]-vxi,uz=vz[j]-vzi,b=dx*ux+dz*uz;if(b>=0)continue;
          const rr=this.r[i]*this.r[j],c=dx*dx+dz*dz-4*rr,a=ux*ux+uz*uz;let t;
          if(c<=1e-13){if(b>-1e-9)continue;t=0}else{const d=b*b-a*c;if(d<=0)continue;t=(-b-Math.sqrt(d))/a}
          if(t<best){best=t;kind=1;A=i;B=j}
        }
        if(si!==MOVING)continue;
        const w=this.wall[i];
        if(Math.abs(xi)+Math.abs(vxi)*left>HX-w-1e-7||Math.abs(zi)+Math.abs(vzi)*left>HZ-w-1e-7){
          for(const s of WALLS){
            const vn=vxi*s.nx+vzi*s.nz;if(vn>=0)continue;
            const px=xi-s.ax,pz=zi-s.az,d=px*s.nx+pz*s.nz-w;if(d<-w)continue;
            const t=d>0?d/-vn:0;if(t>=best||(t===0&&vn>-1e-7))continue;
            const k=(px+vxi*t)*s.tx+(pz+vzi*t)*s.tz;if(k<0||k>s.len)continue;
            best=t;kind=2;A=i;B=s;
          }
          for(const s of TIPS){const t=hit(xi-s.x,zi-s.z,vxi,vzi,w+s.r);if(t<best){best=t;kind=3;A=i;B=s}}
          for(let k=0;k<6;k++){
            const h=POCKETS[k];if(fx&&fx.closed&&fx.closed[k])continue;
            const px=xi-h.x,pz=zi-h.z,c=px*px+pz*pz-h.r*h.r;let t;
            if(c<=0)t=0;else{const b=px*vxi+pz*vzi;if(b>=0)continue;const a=vxi*vxi+vzi*vzi,d=b*b-a*c;if(d<=0)continue;t=(-b-Math.sqrt(d))/a}
            if(t<best){best=t;kind=4;A=i;B=k}
          }
        }
        for(const s of walls){const vn=vxi*s.nx+vzi*s.nz;if(vn>=0)continue;const px=xi-s.ax,pz=zi-s.az,d=px*s.nx+pz*s.nz-w;if(d<-w*1.5)continue;const t=d>0?d/-vn:0;if(t>=best||(t===0&&vn>-1e-7))continue;const k=(px+vxi*t)*s.tx+(pz+vzi*t)*s.tz;if(k<-w||k>s.len+w)continue;best=t;kind=2;A=i;B=s}
        if(fx&&fx.next){const e=fx.next(this,i,best);if(e){best=e.t;kind=5;A=i;B=e}}
      }
      if(best>0){for(let i=0;i<16;i++)if(state[i]===MOVING){x[i]+=vx[i]*best;z[i]+=vz[i]*best}if(fx&&fx.move)fx.move(best)}
      left-=best;const now=this.time+dt-left;
      if(kind===1)this.crash(A,B,now);
      else if(kind===2)this.bounce(A,B.nx,B.nz,now,B,fx&&fx.wall?fx.wall(this,A,B,now):null);
      else if(kind===3){const w=this.wall[A]+B.r;this.bounce(A,(x[A]-B.x)/w,(z[A]-B.z)/w,now,B)}
      else if(kind===4){state[A]=FALLING;this.hole[A]=B;this.vy[A]=0;this.note('pot',now,A,B,Math.hypot(vx[A],vz[A]))}
      else if(kind===5)fx.hit(this,A,B,now);
    }
    this.time+=dt;
    for(let i=0;i<16;i++){if(state[i]===MOVING)this.cloth(i,dt);else if(state[i]===FALLING)this.fall(i,dt)}
    if(fx&&fx.after)fx.after(this,dt);
  }

  // Cloth: it grabs the bottom of the ball until the ball rolls. After that only a little resistance is left.
  cloth(i,dt){
    const r=this.r[i],grip=this.fx&&this.fx.grip?this.fx.grip(this.x[i],this.z[i]):1,slide=P.slide*P.gravity*grip;
    let vx=this.vx[i],vz=this.vz[i],wx=this.wx[i],wz=this.wz[i],left=dt;
    const ux=vx+r*wz,uz=vz-r*wx,u=Math.hypot(ux,uz);
    if(u>1e-7){
      const end=u/(3.5*slide),t=Math.min(end,dt),k=slide*t/u;
      vx-=ux*k;vz-=uz*k;wx+=2.5/r*uz*k;wz-=2.5/r*ux*k;left=dt-t;
    }
    if(left>0){const s=Math.hypot(vx,vz),loss=P.roll*P.gravity*grip*left,k=s<=loss?0:1-loss/s;vx*=k;vz*=k;wx=vz/r;wz=-vx/r}
    const wy=this.wy[i],drop=P.spinLoss*(.4+.6*grip)*dt;this.wy[i]=Math.abs(wy)<=drop?0:wy-Math.sign(wy)*drop;
    this.vx[i]=vx;this.vz[i]=vz;this.wx[i]=wx;this.wz[i]=wz;if(!this.lite)this.turn(i,dt);
    // A ball that is almost still for a moment lies still. A ball that shivers between two others does too.
    if(Math.hypot(vx,vz)<P.calmSpeed&&Math.abs(this.wy[i])<P.calmSpin&&u<.02){if(++this.calm[i]>=CALM)this.rest(i)}else this.calm[i]=0;
  }
  rest(i){this.vx[i]=this.vz[i]=this.wx[i]=this.wy[i]=this.wz[i]=0;this.state[i]=STILL;this.calm[i]=0;this.note('rest',this.time,i,-1,0)}
  turn(i,dt){
    const q=this.q,k=i*4,a=q[k],b=q[k+1],c=q[k+2],d=q[k+3],h=dt/2,x=this.wx[i]*h,y=this.wy[i]*h,z=this.wz[i]*h;
    const A=a+x*d+y*c-z*b,B=b+y*d+z*a-x*c,C=c+z*d+x*b-y*a,D=d-x*a-y*b-z*c,l=1/Math.hypot(A,B,C,D);q[k]=A*l;q[k+1]=B*l;q[k+2]=C*l;q[k+3]=D*l;
  }
  // Down the pocket: free fall between leather walls.
  fall(i,dt){
    const h=POCKETS[this.hole[i]],room=Math.max(.006,h.r-this.r[i]*.8);
    this.vy[i]-=P.gravity*dt;this.y[i]+=this.vy[i]*dt;this.x[i]+=this.vx[i]*dt;this.z[i]+=this.vz[i]*dt;
    const dx=this.x[i]-h.x,dz=this.z[i]-h.z,d=Math.hypot(dx,dz);
    if(d>room&&(dx*h.ax+dz*h.az>0||this.y[i]<0)){
      const nx=dx/d,nz=dz/d,vn=this.vx[i]*nx+this.vz[i]*nz;this.x[i]=h.x+nx*room;this.z[i]=h.z+nz*room;
      if(vn>0){this.vx[i]-=nx*vn*1.25;this.vz[i]-=nz*vn*1.25;this.vx[i]*=.6;this.vz[i]*=.6;if(vn>.25)this.note('leather',this.time,i,this.hole[i],vn)}
    }
    if(!this.lite)this.turn(i,dt);
    if(this.y[i]<DEEP||this.lite){this.state[i]=POTTED;this.vx[i]=this.vy[i]=this.vz[i]=0;this.note('down',this.time,i,this.hole[i],0)}
  }

  // Rubber: it gives most of the speed back, and grips the ball, so side spin changes the way out.
  bounce(i,nx,nz,t,wall,extra){
    const r=this.r[i],m=this.m[i],sin=clamp((NOSE-r)/r,-.7,.7),cos=Math.sqrt(1-sin*sin),wx=this.wx[i],wy=this.wy[i],wz=this.wz[i];
    const cx=this.vx[i]-r*(wy*cos*nz+wz*sin),cy=-r*(wz*cos*nx-wx*cos*nz),cz=this.vz[i]-r*(-wx*sin-wy*cos*nx),vn=cos*(this.vx[i]*nx+this.vz[i]*nz);
    if(vn>=0)return 0;
    let e=Math.max(.4,P.cushionBounce[0]+P.cushionBounce[1]*vn);if(wall&&wall.jaw>=0)e*=P.jawBounce;if(extra)e=extra(e,-vn);
    const J=-(1+e)*vn*m,n=[cos*nx,-sin,cos*nz],back=cx*n[0]+cy*n[1]+cz*n[2],sx=cx-back*n[0],sy=cy-back*n[1],sz=cz-back*n[2],s=Math.hypot(sx,sy,sz);
    const F=s>1e-9?-Math.min(P.cushionGrip*J,s*m/3.5)/s:0,fx=F*sx,fy=F*sy,fz=F*sz,k=-r/(.4*m*r*r);
    this.vx[i]+=(J*n[0]+fx)/m;this.vz[i]+=(J*n[2]+fz)/m;
    this.wx[i]+=k*(n[1]*fz-n[2]*fy);this.wy[i]+=k*(n[2]*fx-n[0]*fz);this.wz[i]+=k*(n[0]*fy-n[1]*fx);
    const out=this.vx[i]*nx+this.vz[i]*nz;if(out<0){this.vx[i]-=nx*out;this.vz[i]-=nz*out}
    if(wall)this.note(wall.jaw>=0?'jaw':'rail',t,i,wall.jaw>=0?wall.jaw:wall.rail,-vn);
    return -vn;
  }

  // Balls against balls. Two balls: one push. More balls close together (a rack, a cluster): they squeeze each other at the same
  // time, so that is played in steps of 4 millionths of a second. That is what makes a break spread like a real one.
  crash(A,B,t){
    const group=[A,B],inside=new Uint8Array(16),{x,z,r,m,vx,vz}=this;inside[A]=inside[B]=1;
    const close=(i,j)=>Math.hypot(x[j]-x[i],z[j]-z[i])-2*Math.sqrt(r[i]*r[j]);
    for(let g=0;g<group.length;g++){const i=group[g];for(let j=0;j<16;j++)if(!inside[j]&&this.on(j)&&close(i,j)<NEAR){inside[j]=1;group.push(j)}}
    const pairs=[];
    for(let a=0;a<group.length;a++)for(let b=a+1;b<group.length;b++){
      const i=Math.min(group[a],group[b]),j=Math.max(group[a],group[b]);if(!(a===0&&b===1)&&close(i,j)>=NEAR*3)continue;
      const dx=x[j]-x[i],dz=z[j]-z[i],d=Math.hypot(dx,dz);
      pairs.push({i,j,nx:dx/d,nz:dz/d,d:2*Math.sqrt(r[i]*r[j]),k:1/(1/m[i]+1/m[j]),hard:HARD*Math.sqrt(r[i]*r[j]/(r[i]+r[j])),J:0,most:0,on:false,v0:1});
    }
    const p=pairs[0],v=(vx[p.i]-vx[p.j])*p.nx+(vz[p.i]-vz[p.j])*p.nz;if(t-this.when>MOMENT)this.rush=0;this.when=t;this.rush++;
    if(group.length===2||v<.01){p.most=v;this.push(p,(1+P.ballBounce)*Math.max(0,v)*p.k)}
    else if(this.rush>CROWD)this.settle(pairs);
    else this.squeeze(group,pairs);
    for(const p of pairs)if(p.J>0)this.grip(p);
    for(const i of group)if(this.state[i]===STILL&&(vx[i]||vz[i])){this.state[i]=MOVING;this.calm[i]=0}
    for(const p of pairs)if(p.J>1e-7)this.note('hit',t,p.i,p.j,p.most);
  }
  push(p,J){const {vx,vz,m}=this;p.J+=J;vx[p.i]-=J*p.nx/m[p.i];vz[p.i]-=J*p.nz/m[p.i];vx[p.j]+=J*p.nx/m[p.j];vz[p.j]+=J*p.nz/m[p.j]}
  squeeze(group,pairs){
    const {vx,vz,m}=this,h=4e-6,loss=.75*(1-P.ballBounce**2),px=new Float64Array(16),pz=new Float64Array(16);for(const i of group){px[i]=this.x[i];pz[i]=this.z[i]}
    for(let n=0,met=false;n<2500;n++){
      let touch=false;for(const i of group){px[i]+=vx[i]*h;pz[i]+=vz[i]*h}
      for(const p of pairs){
        const dx=px[p.j]-px[p.i],dz=pz[p.j]-pz[p.i],q=dx*dx+dz*dz;if(q>=p.d*p.d){p.on=false;continue}
        const d=Math.sqrt(q),o=p.d-d,nx=dx/d,nz=dz/d,v=(vx[p.i]-vx[p.j])*nx+(vz[p.i]-vz[p.j])*nz;
        if(!p.on){p.on=true;p.v0=Math.max(v,.001);p.most=Math.max(p.most,v)}
        const F=p.hard*o*Math.sqrt(o)*(1+loss*v/p.v0)*h;touch=met=true;if(F<=0)continue;
        p.J+=F;vx[p.i]-=F*nx/m[p.i];vz[p.i]-=F*nz/m[p.i];vx[p.j]+=F*nx/m[p.j];vz[p.j]+=F*nz/m[p.j];
      }
      if(!touch&&(met||n>5))break;
    }
  }
  // A few hard breaks would knock the same balls together hundreds of times in one moment, and everything would stand still for it.
  // So after a while the balls that touch only push each other, until none of them comes closer to another one.
  settle(pairs){
    const {x,z,vx,vz}=this,near=pairs.filter(p=>Math.hypot(x[p.j]-x[p.i],z[p.j]-z[p.i])-p.d<1e-7);
    for(let n=0,go=true;go&&n<2000;n++){go=false;for(const p of near){const v=(vx[p.i]-vx[p.j])*p.nx+(vz[p.i]-vz[p.j])*p.nz;if(v<=0)continue;go=true;p.most=Math.max(p.most,v);this.push(p,(v+1e-7)*p.k)}}
  }
  // Friction between two balls: throws the object ball a little and hands over some spin.
  grip({i,j,nx,nz,J}){
    const ri=this.r[i],rj=this.r[j],sx=ri*this.wx[i]+rj*this.wx[j],sy=ri*this.wy[i]+rj*this.wy[j],sz=ri*this.wz[i]+rj*this.wz[j];
    let ux=this.vx[i]-this.vx[j]+sy*nz,uy=sz*nx-sx*nz,uz=this.vz[i]-this.vz[j]-sy*nx;const n=ux*nx+uz*nz;ux-=n*nx;uz-=n*nz;const u=Math.hypot(ux,uy,uz);if(u<1e-9||J<=0)return;
    const [least,more,fade]=P.ballGrip,F=Math.min((least+more*Math.exp(-fade*u))*J,u/(3.5*(1/this.m[i]+1/this.m[j])))/u,fx=-F*ux,fy=-F*uy,fz=-F*uz;
    this.vx[i]+=fx/this.m[i];this.vz[i]+=fz/this.m[i];this.vx[j]-=fx/this.m[j];this.vz[j]-=fz/this.m[j];
    const tx=-nz*fy,ty=nz*fx-nx*fz,tz=nx*fy;
    for(const [b,r] of [[i,ri],[j,rj]]){const k=2.5/(this.m[b]*r);this.wx[b]+=k*tx;this.wy[b]+=k*ty;this.wz[b]+=k*tz}
  }

  // Plays until everything lies still. Only for plans and tests: a real shot is stepped by the game's clock.
  run(limit=40){let n=Math.round(limit/P.step);while(n-->0&&this.busy)this.step();return !this.busy}
  energy(){let e=0;for(let i=0;i<16;i++)if(this.on(i))e+=.5*this.m[i]*(this.vx[i]**2+this.vz[i]**2)+.2*this.m[i]*this.r[i]**2*(this.wx[i]**2+this.wy[i]**2+this.wz[i]**2);return e}
}
// Runs the simulation by the game's clock. A slow screen gets several steps per picture, a fast one none now and then, and
// k says how far the picture is between the last two steps. So the balls do the same on every computer.
export class Ticker{
  constructor(sim){this.sim=sim;this.rest=0;this.k=1;this.x=new Float64Array(16);this.y=new Float64Array(16);this.z=new Float64Array(16);this.sync()}
  sync(){this.x.set(this.sim.x);this.y.set(this.sim.y);this.z.set(this.sim.z);this.rest=0;this.k=1}
  run(seconds,each){
    const s=this.sim;this.rest+=Math.min(seconds,.25);
    while(this.rest>=P.step-1e-9){this.x.set(s.x);this.y.set(s.y);this.z.set(s.z);s.step();this.rest-=P.step;if(each&&each()===false){this.rest=0;break}}
    this.k=clamp(this.rest/P.step,0,1);
  }
  at(i,out){const s=this.sim,k=Math.abs(s.x[i]-this.x[i])+Math.abs(s.z[i]-this.z[i])>.25?1:this.k;out[0]=this.x[i]+(s.x[i]-this.x[i])*k;out[1]=this.y[i]+(s.y[i]-this.y[i])*k;out[2]=this.z[i]+(s.z[i]-this.z[i])*k;return out}
}
const NONE=[];
// When does a moving point come this close to 0,0? Infinity if it never does.
function hit(px,pz,vx,vz,d){
  const b=px*vx+pz*vz;if(b>=0)return Infinity;const c=px*px+pz*pz-d*d;if(c<=0)return b>-1e-9?Infinity:0;
  const a=vx*vx+vz*vz,q=b*b-a*c;return q<=0?Infinity:(-b-Math.sqrt(q))/a;
}
export const timeTo=hit;

// What the cue ball would touch first on this line, and where it would be then.
export function look(sim,x,z,angle,{r=sim.r[0],skip=0}={}){
  const dx=Math.cos(angle),dz=Math.sin(angle);let best=Infinity,ball=-1,wall=null;const w=reach(r);
  for(let i=0;i<16;i++)if(i!==skip&&sim.on(i)){const t=hit(x-sim.x[i],z-sim.z[i],dx,dz,2*Math.sqrt(r*sim.r[i]));if(t<best){best=t;ball=i;wall=null}}
  for(const s of WALLS){const vn=dx*s.nx+dz*s.nz;if(vn>=0)continue;const px=x-s.ax,pz=z-s.az,d=px*s.nx+pz*s.nz-w;if(d<-1e-6)continue;const t=Math.max(0,d/-vn),k=(px+dx*t)*s.tx+(pz+dz*t)*s.tz;if(t<best&&k>=0&&k<=s.len){best=t;ball=-1;wall=s}}
  for(const s of TIPS){const t=hit(x-s.x,z-s.z,dx,dz,w+s.r);if(t<best){best=t;ball=-1;wall=s}}
  let pocket=-1;POCKETS.forEach((h,k)=>{const t=hit(x-h.x,z-h.z,dx,dz,h.r);if(t<best){best=t;ball=-1;wall=null;pocket=k}});
  if(!Number.isFinite(best))best=3;
  const gx=x+dx*best,gz=z+dz*best,o={t:best,x:gx,z:gz,ball,wall,pocket,nx:0,nz:0};
  if(ball>=0){const ux=sim.x[ball]-gx,uz=sim.z[ball]-gz,l=Math.hypot(ux,uz)||1;o.nx=ux/l;o.nz=uz/l;o.cut=Math.acos(clamp(o.nx*dx+o.nz*dz,-1,1))}
  return o;
}
