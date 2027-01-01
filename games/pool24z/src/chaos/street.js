// Chaos events, part 1: everything with wheels, wings or a rotor. Each one is a function that gets the ground (ground.js) and gives back
// what to do in every moment (step), what to draw (draw), and how to tidy up (end). Nobody is ever hurt: everybody walks away.
import {clamp,mix,Q,TAU,smooth} from '../math.js';
import {EX,EZ,RAIL_TOP} from '../model.js';
import {HX,HZ} from '../table.js';
import {DO} from '../crowd.js';
import {concorde} from '../roomkit.js';
import {FL} from './stuff.js';
import {yawQ} from './ground.js';

const PAINT=[[.9,.16,.14],[.15,.42,.9],[.98,.76,.1],[.2,.7,.35],[.95,.95,.95],[.6,.25,.75],[.98,.5,.12]],ease=t=>1-(1-t)**3;
// Somebody who walks along a line of places: [[time, x, z], …]
const walk=(path,t)=>{if(t<=path[0][0])return [path[0][1],path[0][2],0,false];for(let i=1;i<path.length;i++)if(t<path[i][0]){const a=path[i-1],b=path[i],k=(t-a[0])/(b[0]-a[0]);return [mix(a[1],b[1],k),mix(a[2],b[2],k),Math.atan2(b[1]-a[1],b[2]-a[2]),Math.hypot(b[1]-a[1],b[2]-a[2])>.05]}const l=path[path.length-1],p=path[path.length-2];return [l[1],l[2],Math.atan2(l[1]-p[1],l[2]-p[2]),false]};
// People run away from a place and come back when it is over
const scared=(c,n,[x0,z0],T)=>{const l=[];for(let i=0;i<n;i++){const [x,z]=c.spot(),a=Math.atan2(x-x0,z-z0),b=c.box;l.push({x,z,a,tx:clamp(x+Math.sin(a)*1.6,b.x0+.2,b.x1-.2),tz:clamp(z+Math.cos(a)*1.6,b.z0+.2,b.z1-.2),p:Math.random(),d:Math.random()*.5})}return (st,t)=>{for(const p of l){const k=smooth(.3+p.d,1.3+p.d,t),out=smooth(T-.8,T,t);if(out>=1)continue;st.person(mix(p.x,p.tx,k),FL,mix(p.z,p.tz,k),k<.02||k>.98?p.a+Math.PI:p.a,k>.02&&k<.98?DO.run:t<.3?DO.stand:DO.film,p.p,{s:1-out})}}};

export const street={
  // 1. Through the wall, a skid, and the driver walks off as if nothing had happened
  car(c){
    const s=c.side(2.6),st=c.stuff,paint=c.pick(PAINT),head=s.deep>2.4,z0=c.rnd(-.5,.5),from=s.at(s.deep+1.6,z0+1),stop=s.at(Math.min(1.45,s.deep-.5),z0-.35),hole=s.at(s.deep-.04,z0+.9),run=scared(c,c.people(10),stop,9),ring=c.rnd(0,1);let hit=false,rest=false,out=false,driver=null;c.sfx('rumble',{x:hole[0],z:hole[1]});
    const at=t=>{const k=ease(clamp((t-.55)/1.05,0,1)),b=smooth(7.3,8.5,t),q=k*(1-b);return [mix(from[0],stop[0],q),mix(from[1],stop[1],q),s.yaw+smooth(.35,1,k)*1.05*(1-b)]};
    return {
      step(dt,t){
        c.look(stop[0],-.35,stop[1],4.4,.3);if(t<.5)c.shake(.9*dt*3);
        if(!hit&&t>.5){hit=true;c.sfx('crash',{x:hole[0],z:hole[1]});c.sfx('screech',{x:stop[0],z:stop[1]});c.shake(1);c.jolt(.07);c.dust(hole[0],FL+.9,hole[1],34,[.75,.6,.5,.55],2);c.fly('brick',46,[hole[0],FL+1,hole[1]],{up:2.4,out:1.6,spread:1.4,dir:[-s.nx*3.4,0,-s.nz*3.4],size:1,r:.05,life:6});
          for(const [kind,n] of [['chair',5],['crate',3],['bag',2]])c.fly(kind,n,[stop[0],FL+.5,stop[1]],{up:3.4,out:3.2,spread:.8,size:.8,r:.16,life:7,c:c.pick(PAINT),spin:5})}
        if(!rest&&t>1.6){rest=true;c.sfx('clunk');c.sfx('honk',{d:1.1,x:stop[0],z:stop[1]});c.jolt(.03)}
        if(t>7.3&&t<8.4)c.sfx('motor',{gap:.3,f:70,x:stop[0],z:stop[1]});if(!out&&t>8.5){out=true;c.poof(hole[0],FL+1,hole[1],.8)}
      },
      draw(v,t){
        const [x,z,y]=at(t),open=t<.5?0:t<8.5?1:1-smooth(8.5,9,t);if(open>0)st.one('hole',hole[0],FL+.85,hole[1],yawQ(s.yaw),1.3*open);if(t>.5)st.put('car',x,FL+Math.abs(Math.sin(t*23))*.012*(1-smooth(1.2,1.8,t)),z,{yaw:y,s:.64,c:paint});
        if(t>2.3&&t<7.2){if(!driver){const e=c.spot();driver=[[2.3,stop[0]+s.tx*.9,stop[1]+s.tz*.9],[3.4,stop[0]+s.tx*1.3,stop[1]+s.tz*1.3],[7.2,e[0],e[1]]]}const [a,b,w,m]=walk(driver,t);st.person(a,FL,b,w,m?DO.walk:DO.stand,.31,{kind:'suit',c:[.2,.22,.3],s:smooth(2.3,2.7,t)*smooth(7.2,6.8,t)+.001});if(t<5.4)c.bubble('driver',t<3.9?'I parked.':'Do not touch my car.',[a,FL+1.95,b])}
        run(st,t);
      }};
  },
  // 8. Somebody rides a shopping cart around the table and loses the shopping
  cart(c){return race(c,1,.74,['MILK! WHERE IS THE MILK?','SORRY! NO BRAKES!'])},
  cartrace(c){return race(c,4,.6,['LAST ONE PAYS!','MY WHEEL SQUEAKS!'])},
  // 14. Tiny cars on the cloth. They drive in lanes and wait politely for balls.
  traffic(c){
    const st=c.stuff,lanes=[-.44,-.15,.15,.44].map((z,i)=>({z:z*HZ/.56,d:i%2?1:-1})),n=Math.min(16,Math.max(6,c.bitsOf(13))),cars=Array.from({length:n},(_,i)=>({l:lanes[i%4],x:-HX-.15-Math.floor(i/4)*.36-Math.random()*.12,v:0,c:c.pick(PAINT),s:.052+Math.random()*.012,h:0}));let beep=1;
    return {
      step(dt,t,k){
        beep-=dt;if(beep<0){beep=.5+Math.random()*.9;c.sfx('honk',{f:520+Math.random()*420,d:.12,k:.45})}const s=c.sim,away=t>c.rnd(10.6,10.7);
        for(const a of cars){let stop=false;for(let i=0;i<16;i++)if(s.on(i)){const dx=(s.x[i]-a.x*a.l.d)*a.l.d,dz=Math.abs(s.z[i]-a.l.z);if(dx>0&&dx<.2&&dz<.055)stop=true;if(Math.abs(dx)<.1&&dz<.05&&Math.hypot(s.vx[i],s.vz[i])>.3&&!a.h){a.h=.01;c.sfx('boing',{f:420,k:.6,x:a.x,z:a.l.z})}}
          for(const b of cars)if(b!==a&&b.l===a.l&&b.x>a.x&&b.x-a.x<.27)stop=true;a.v=mix(a.v,stop&&!away?0:.42,1-Math.exp(-7*dt));a.x+=a.v*dt*(away?3:1);if(a.h){a.h+=dt*1.7;if(a.h>1)a.h=0}if(a.x>HX+.2&&!away&&k<.7)a.x=-HX-.2-Math.random()*.3}
      },
      draw(v,t){const f=v.flats;for(const z of [-.3,0,.3])for(let i=0;i<9;i++){const x=-HX+.14+i*.28;f.line(x,z*HZ/.56,x+.11,z*HZ/.56,.006,[255,244,190],.34*smooth(0,.6,t)*smooth(13,12.2,t))}
        for(const a of cars){const x=a.x*a.l.d,over=Math.abs(x)>HX?RAIL_TOP:0,j=a.h?Math.sin(a.h*Math.PI)*.16:0;if(Math.abs(x)<EX+.06)st.put('car',x,over+j,a.l.z,{yaw:a.l.d*Math.PI/2,rx:a.h*TAU,s:a.s*smooth(EX+.06,EX-.04,Math.abs(x)),c:a.c})}}
    };
  },
  // 12. A helicopter takes the table for a little flight and puts it down exactly where it was
  heli(c,run){
    const st=c.stuff,T=run.time,top=c.box.top,e=c.v.eye,dir=e[0]>0?-1:1,up=Math.min(.95,Math.max(.45,top-1.7));let turn=0,said=false;
    const fly=t=>{const k=smooth(1.5,2.9,t)*smooth(T-.9,T-2.2,t);return {y:up*k,a:k*(Math.sin(t*1.7)*.16),b:k*Math.sin(t*2.3+1)*.07,x:k*Math.sin(t*1.1)*.28}};
    return {
      step(dt,t){c.sfx('rotor',{gap:.33,k:.75});c.look(0,.75,0,5.2,.26);const f=fly(t);if(f.y>.002)c.table(f.x,f.y,0,Q.mul(yawQ(f.a),Q.axis(0,0,1,f.b)));turn+=dt*23;if(t>1.4&&!said){said=true;c.shake(.5);c.sfx('creak')}if(Math.random()<dt*14)c.dust(c.rnd(-2,2),FL+.05,c.rnd(-1.4,1.4),2,[.8,.8,.78,.25],.8);if(t>T-.9&&run.down!==true){run.down=true;c.sfx('drop',{k:.6});c.shake(.6);c.jolt(.03)}},
      draw(v,t){
        const come=smooth(0,1.3,t),go=smooth(T-.8,T+.2,t),f=fly(t),x=f.x+mix(-dir*5,0,come)+dir*6*go,y=1.25+f.y+mix(.8,0,come)+1.4*go,tilt=(1-come)*.3-go*.35;st.one('heli',x,y,0,Q.mul(yawQ(dir*Math.PI/2),Q.axis(1,0,0,tilt)),.62);st.one('rotor',x,y+.66,0,Q.mul(yawQ(c.calm?0:turn),Q.axis(0,0,1,0)),.62);
        if(t>1.1&&t<T-.6)for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const p=Q.spin(Q.mul(yawQ(f.a),Q.axis(0,0,1,f.b)),[a*(EX-.05),RAIL_TOP,b*(EZ-.05)]),k=smooth(1.1,1.5,t);st.span('cable',[x+a*.16,y-.3,b*.2],[mix(x+a*.16,p[0]+f.x,k),mix(y-.3,p[1]+f.y,k),mix(b*.2,p[2],k)],.022)}
        st.person(x-dir*.1,y-.62,0,dir*Math.PI/2,DO.sit,.4,{s:.5,c:[1,.55,.1]});
      }};
  },
  // Airport: a train of luggage drives around the table
  luggage(c){
    const st=c.stuff,n=4,start=Math.random();let u=start;
    return {
      step(dt,t){u+=dt*.085;c.sfx('motor',{gap:.34,f:48,k:.5});if(Math.random()<dt*.9){const p=c.ring(u-.1,.95);c.swarm.add('bag',p[0],FL+.9,p[1],c.rnd(-.8,.8),2.4,c.rnd(-.8,.8),{size:.8,r:.16,c:c.pick(PAINT),life:4});c.sfx('boing',{f:150,k:.5})}},
      draw(v,t){const show=smooth(0,.6,t)*smooth(10,9.4,t)+.001;for(let i=0;i<=n;i++){const p=c.ring(u-i*.105,.95);st.one(i?'flat':'tug',p[0],FL,p[1],yawQ(p[2]),.62*show);if(i)for(let k=0;k<3;k++){const o=(k-1)*.3;st.put('bag',p[0]+Math.sin(p[2])*o,FL+.18*show,p[1]+Math.cos(p[2])*o,{yaw:p[2]+k,s:.72*show,c:PAINT[(i*3+k)%7]})}else st.person(p[0]-Math.sin(p[2])*.2,FL+.05,p[1]-Math.cos(p[2])*.2,p[2],DO.sit,.2,{c:[1,.6,.1],s:.8*show})}}
    };
  },
  // Airport: little airplanes take off from the cloth and fly circles
  miniplane(c){
    const st=c.stuff,l=Array.from({length:6},(_,i)=>({d:i*.9,c:PAINT[i],r:.95+i*.11,y:.42+(i%3)*.17}));
    return {
      step(dt,t){c.sfx('plane',{gap:2.1,k:.35})},
      draw(v,t){for(const p of l){const a=t-p.d;if(a<0)continue;const run=clamp(a/1.2,0,1),k=a-1.2;let x,y,z,w,b=0;if(run<1){x=-HX+.15+run*run*1.9;y=.04+smooth(.55,1,run)*.1;z=0;w=Math.PI/2}else{const g=k*1.05,e=smooth(0,1.5,k);x=mix(HX-.3+k*1.4,Math.cos(g-.3)*p.r*1.25,e);z=mix(0,Math.sin(g-.3)*p.r*.85,e);y=.14+(p.y-.14)*smooth(0,1.6,k)+smooth(8,9.6,t)*1.4;w=mix(Math.PI/2,-g+.3,e);b=.45*e}st.put('jet',x,y,z,{yaw:w,rz:b,s:.26,c:p.c})}v.flats.line(-HX+.1,0,HX-.1,0,.012,[255,255,255],.3*smooth(0,.5,t)*smooth(7,6,t))}
    };
  },
  // Backrooms: somebody drives from room to room and never finds the way out
  carrooms(c){
    const s=c.side(1.2),st=c.stuff,a=s.at(Math.min(1.5,Math.max(.9,s.deep-.7)),s.from),b=s.at(Math.min(1.5,Math.max(.9,s.deep-.7)),s.to),paint=c.pick(PAINT),go=[[.5,1.9,1],[2.9,4.3,-1],[5.2,6.4,1]];let n=0;
    const at=t=>{for(const [x,y,d] of go)if(t>=x&&t<=y){const k=(t-x)/(y-x)*1.5-.25;return [d>0?k:1-k,d]}return null};
    return {
      step(dt,t){c.look((a[0]+b[0])/2,-.3,(a[1]+b[1])/2,4.3,.3);for(let i=0;i<3;i++)for(const [j,w] of [[0,.24],[1,1.12]])if(n===i*2+j&&t>go[i][0]+w){n++;const p=(go[i][2]>0)===(j===0)?a:b;c.sfx('crash',{x:p[0],z:p[1],k:.8});c.shake(.7);c.dust(p[0],FL+.8,p[1],22,[.85,.78,.5,.5],1.6);c.fly('brick',18,[p[0],FL+.9,p[1]],{up:2,out:1.8,spread:1,size:1,r:.05,life:4,c:[1,.95,.6]});c.jolt(.03)}if(at(t))c.sfx('motor',{gap:.28,f:84})},
      draw(v,t){for(const [p,d] of [[a,1],[b,-1]])if(n>0)st.one('hole',p[0],FL+.8,p[1],yawQ(s.along+(d>0?0:Math.PI)),1.15*Math.min(1,smooth(7,6.5,t)));const k=at(t);if(k)st.put('car',mix(a[0],b[0],k[0]),FL,mix(a[1],b[1],k[0]),{yaw:s.along+(k[1]>0?0:Math.PI),s:.6,c:paint})}
    };
  },
  // Kristoff's Room: a very small car is late for work
  tinycar(c){
    const st=c.stuff,y=FL+.745,x0=-4.2,x1=-1.1,z=-4.55;let skid=false;
    return {step(dt,t){c.look((x0+x1)/2,-.1,z,3.2,.3);c.sfx('motor',{gap:.24,f:190,k:.35});if(!skid&&t>4.4){skid=true;c.sfx('screech',{k:.4});c.sfx('honk',{f:900,d:.2,k:.5})}},
      draw(v,t){const k=t<4.4?smooth(0,4.4,t):t<5.4?1:1-smooth(5.4,8.6,t),back=t>=5.4;st.put('car',mix(x0,x1,k),y+Math.abs(Math.sin(t*31))*.004,z+Math.sin(t*3)*.05,{yaw:(back?-1:1)*Math.PI/2+(t>4.4&&t<5.4?smooth(4.4,5.4,t)*Math.PI:0),s:.075,c:[1,.2,.2]});if(t>4.5&&t<7)c.bubble('tinycar','beep beep. meeting in five.',[mix(x0,x1,k),y+.25,z])}};
  },
  // Apartment: a sofa on its way through a door that is too narrow
  couch(c){
    const s=c.side(1.6),st=c.stuff,out=Math.min(1.25,s.deep-.4);let n=0;
    return {step(dt,t){const p=s.at(out,-.1);c.look(p[0],-.3,p[1],4.1,.3);if(t>1.2+n*.9&&n<5){n++;c.sfx('clunk');c.shake(.35);c.jolt(.018);c.dust(p[0],FL+.4,p[1],8);if(n===5){c.sfx('crash',{k:.7});c.fly('chair',5,[p[0],FL+.6,p[1]],{up:3,out:2.6,size:.8,r:.16,life:4,c:c.pick(PAINT)})}}},
      draw(v,t){const k=clamp((t-.2)/1,0,1),q=smooth(5.8,7.4,t),a=mix(-2.6,0,k)+q*3,j=t>1.2&&t<5.8?Math.sin(t*7)*.16:0,p=s.at(out,a),e=s.along;st.one('door',...[s.at(out,.55)].flatMap(w=>[w[0],FL,w[1]]),yawQ(e),smooth(0,.4,t)*smooth(8,7.5,t)+.001);st.put('sofa',p[0],FL+.62,p[1],{yaw:e+Math.PI/2+j,rz:j*1.4,s:.85,c:[.75,.3,.25]});for(const o of [-.85,.85]){const w=s.at(out,a+o);st.person(w[0],FL,w[1],e+(o>0?Math.PI:0),DO.carry,o>0?.2:.7,{s:.95})}if(t>1.6&&t<5.6)c.bubble('couch',Math.floor(t*1.2)%2?'PIVOT!':'IT FIT IN THE STORE!',[p[0],FL+2.1,p[1]])}};
  },
  // Backrooms: an enormous 8-ball rolls after everybody
  chase(c){
    const st=c.stuff,n=Math.min(26,c.people(16,5)),l=Array.from({length:n},(_,i)=>({u:.05+i*.011+Math.random()*.01,o:c.rnd(-.25,.25),p:Math.random()}));let u=Math.random(),spin=0;const r=.44;
    return {
      step(dt){u+=dt*.125;spin+=dt*.125*9/r;const q=c.ring(u+.04,.72);c.look(q[0]*.75,-.15,q[1]*.75,4.6,.36);c.sfx('feet',{gap:.35});c.sfx('rumble',{gap:.9,k:.5});c.shake(dt*.8);if(Math.random()<dt*.6)c.jolt(.012)},
      more(d,i){const p=c.ring(u,.72),q=Q.mul(yawQ(p[2]),Q.axis(1,0,0,spin)),o=i*12;if(i>=40)return i;d[o]=p[0];d[o+1]=FL+r;d[o+2]=p[1];d[o+3]=r;d[o+4]=q[0];d[o+5]=q[1];d[o+6]=q[2];d[o+7]=q[3];d[o+8]=8;d[o+9]=1;d[o+10]=1;d[o+11]=0;return i+1},
      draw(v,t){const s=smooth(0,.5,t)*smooth(9,8.4,t)+.001;for(const a of l){const p=c.ring(u+a.u,.72+a.o);st.person(p[0],FL,p[1],p[2],DO.run,a.p,{s:s*.95})}}
    };
  },
  // Kristoff's Room: the model on the shelf grows into an airplane, flies over the table and shrinks again
  concorde(c){
    const st=c.stuff,home=[1.15,1.19,-3.65];let roar=0;
    return {
      step(dt,t){c.look(0,.7,-1.2,4.6,.2);roar-=dt;if(roar<0){roar=1.6;c.sfx('plane',{k:.8})}c.shake(dt*1.4*smooth(1,3,t)*smooth(10.5,8,t))},
      draw(v,t){const k=smooth(1,4,t)*smooth(10.4,8,t),s=mix(.55,5.2,k),x=mix(home[0],Math.sin(t*.9)*.5,k),y=mix(home[1],1.05+Math.sin(t*2)*.08,k),z=mix(home[2],-.55,k);c.stuff.used.add('concorde');v.thing('chaos concorde',()=>v.build(m=>concorde(m,1)),x,y,z,Q.mul(Q.axis(0,1,0,.15*Math.sin(t*.6)*k),Q.axis(1,0,0,.1*Math.sin(t*1.3)*k)),s);for(const o of [-.11,.11])if(k>.05)v.halo(x+s*.47,y-.02*s,z+o*s,.5*k,[1,.6,.25],.7)}
    };
  }
};
function race(c,n,speed,words){
  const st=c.stuff,l=Array.from({length:n},(_,i)=>({u:Math.random()*.05+i*.16,v:speed*(.9+Math.random()*.25),g:.55+i*.16%.5,p:Math.random(),w:0}));let fall=.6;c.sfx('whoosh');
  return {
    step(dt,t,k){fall-=dt;for(const a of l){const p=c.ring(a.u,a.g);a.u+=a.v*dt*3.1/p.long*smooth(0,.7,t);a.w=p}c.sfx('rattle',{gap:.42,k:.6});if(fall<0){fall=.35;const p=c.pick(l).w,w=p[2]+Math.PI;c.swarm.add(c.pick(['crate','cone','ball','cup']),p[0],FL+.9,p[1],Math.sin(w)*.8+c.rnd(-.6,.6),2.2,Math.cos(w)*.8+c.rnd(-.6,.6),{size:c.pick([.16,.2]),r:.05,life:4,c:c.pick(PAINT)})}if(k>.93&&!this.end1){this.end1=true;const p=l[0].w;c.sfx('crash',{k:.6});c.poof(p[0],FL+.5,p[1],.7);c.shake(.4)}},
    draw(v,t){const s=smooth(0,.4,t);for(const [i,a] of l.entries()){const p=a.w;if(!p)continue;const b=p[2],x=p[0],z=p[1];st.put('cart',x,FL,z,{yaw:b,rz:Math.sin(t*9+i)*.05,s:s*1.05});st.person(x,FL+.34,z,b,i%2?DO.cheer:DO.sit,a.p,{s:.72*s});if(n>1||i===0&&t>3){const q=[x-Math.sin(b)*.62,z-Math.cos(b)*.62];st.person(q[0],FL,q[1],b,DO.run,1-a.p,{s:s*.95})}}const p=l[0].w;if(p&&t>1&&t<4.2)c.bubble('cart',words[t<2.6?0:1],[p[0],FL+1.9,p[1]])}
  };
}
export {walk,scared,PAINT};
