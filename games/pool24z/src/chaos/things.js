// Chaos events, part 3: what happens to the table, the balls, the light and the room itself. Whatever moves the table moves only its
// picture. Where balls really lie changes in one place only (ground.js: pot and place), and only between two shots.
import {clamp,mix,Q,TAU,smooth,M4} from '../math.js';
import {EX,EZ,RAIL_TOP} from '../model.js';
import {HX,HZ,POCKETS} from '../table.js';
import {DO} from '../crowd.js';
import {FL,RAINBOW,ballColor} from './stuff.js';
import {yawQ} from './ground.js';
import {Force,LONG} from './force.js';
import {mob} from './people.js';
import {scared,PAINT} from './street.js';
import {ERRORS,MEMES} from './config.js';

const LIGHTS=[[255,60,120],[60,190,255],[255,200,50],[120,255,140],[190,90,255],[255,120,40]],bump=(t,a,b)=>smooth(a,a+.5,t)*smooth(b,b-.5,t);
const big=(d,i,x,y,z,r,q,id=8)=>{if(i>=40)return i;const o=i*12;d[o]=x;d[o+1]=y;d[o+2]=z;d[o+3]=r;d[o+4]=q[0];d[o+5]=q[1];d[o+6]=q[2];d[o+7]=q[3];d[o+8]=id;d[o+9]=1;d[o+10]=1;d[o+11]=0;return i+1};
// Spots of colored light that wander over the floor and the cloth
const spots=(c,t,n,k)=>{const f=c.v.flats;for(let i=0;i<n;i++){const a=i*2.4+t*.55*(i%2?1:-1),r=.5+(i*.37%1)*3.4,x=Math.cos(a)*r*1.25,z=Math.sin(a)*r,y=c.onTable(x,z)?.002:FL+.012;f.glow(x,z,.2+(i%3)*.09,LIGHTS[i%6],.55*k,{y})}};
// Cones of light from above. Drawn see-through, after everything else.
const beams=(c,v,t,n,k,from)=>{v.gpu.blend('add');for(let i=0;i<n;i++){const [x,y,z]=from(i),a=Math.sin(t*.9+i*1.3)*.5,b=Math.sin(t*.7+i*2.1)*.45,l=LIGHTS[i%6];c.stuff.one('beam',x,y,z,Q.mul(Q.axis(1,0,0,a),Q.axis(0,0,1,b)),[.34,3.1,.34],{uTint:[l[0]/255,l[1]/255,l[2]/255,.11*k]})}v.gpu.blend('mix')};
const person=(c,x,z,act,p,o)=>c.stuff.person(x,FL,z,Math.atan2(-x,-z),act,p,o);

export const things={
  // 4. The biggest 8-ball there is falls onto the table. What it knocks into the pockets counts for whoever owns it.
  giant8(c){
    const ids=c.loose(1+Math.floor(Math.random()*3)),r=.33,near=c.onCloth();let best=[0,0],d=-1;for(let i=0;i<40;i++){const x=c.rnd(-.75,.75),z=c.rnd(-.22,.22),q=Math.min(...near.map(j=>Math.hypot(c.sim.x[j]-x,c.sim.z[j]-z)),9);if(q>d){d=q;best=[x,z]}}
    const [X,Z]=best,go=ids.map(i=>{const [x,z]=c.xz(i);let p=POCKETS[0],q=9;for(const k of POCKETS){const l=Math.hypot(k.x-x,k.z-z);if(l<q){q=l;p=k}}return {i,x,z,p}}),e=c.v.eye,side=e[2]>0?-1:1;let hit=false,done=false;const commit=()=>{if(hit&&!done){done=true;if(ids.length)c.pot(ids)}};c.sfx('whirr');
    return {
      step(dt,t){
        c.look(X*.4,.25,-.1*side,3.7,.3);if(!hit&&t>.85){hit=true;c.sfx('boom');c.sfx('clack',{n:10});c.shake(1);c.jolt(.13);c.bits.ring(X,.02,Z,1.1,[1,.9,.7,.8],.6);c.dust(X,.05,Z,26,[.7,.78,.7,.5],1.4);c.fly('ball',16,[X,.1,Z],{up:2.6,out:2,r:.018,life:3,color:i=>RAINBOW[i%8]})}
        if(hit)for(const g of go){const k=clamp((t-.9)/.95,0,1);if(!done){c.move(g.i,(g.p.x-g.x)*k,Math.sin(Math.min(1,k*1.05)*Math.PI)*.3-(k>.93?(k-.93)*1.6:0),(g.p.z-g.z)*k)}if(k>=1&&!g.in){g.in=true;c.sfx('clunk',{gap:.03});c.sparkle(g.p.x,.06,g.p.z,10)}}if(t>1.95)commit();if(t>2.55&&!this.off){this.off=true;c.sfx('drop',{k:.6});c.shake(.5)}
      },
      more(dd,i){const t=this.t;let y,x=X,z=Z,a=0;if(t<.85)y=r+3.4*(1-(t/.85)**2);else if(t<1.7)y=r+.5*Math.sin((t-.85)/.85*Math.PI);else{const k=t-1.7,out=Math.min(1,k/.85);z=mix(Z,side*(EZ+r+.1),out);y=out<1?r+.35*Math.sin(out*Math.PI*.8)-out*out*.2:Math.max(FL+r,r-.2-(k-.85)**2*6);if(k>1){x=X+(k-1)*2.4*(X<0?-1:1)}a=k*4}return big(dd,i,x,y,z,r,Q.mul(Q.axis(1,0,0,-.9+a*side),yawQ(.2)))},
      draw(v,t){this.t=t;if(t<.85)v.flats.disc(X,Z,.1+.24*t/.85,[0,0,0],.5*t/.85)},tick(t){this.t=t},t:0,end:commit};
  },
  // 9. Another table comes down beside the first
  double(c){
    const s=c.side(1.7),k=Math.min(1,(s.deep-.1)/1.66),o=.06+.8*k,[x,z]=s.at(o,0),q=s.nx?yawQ(Math.PI/2):undefined,y0=FL*(1-k);let n=0;const fans=Array.from({length:Math.min(9,c.people(6))},()=>[...c.spot(),Math.random()]);
    return {step(dt,t){c.look(x*.7,0,z*.7,4.9,.34);const a=t-.3,y=a<0?9:a<.75?4*(1-(a/.75)**2):a<1.2?.28*Math.sin((a-.75)/.45*Math.PI):0,down=smooth(7.5,9,t)*2.2;if(y<8)c.twin(x,y0+y-down,z,q,k);if(n===0&&a>.75){n=1;c.sfx('boom');c.sfx('clack',{n:12});c.shake(1);c.jolt(.07);c.dust(x,FL+.1,z,30,[.75,.7,.62,.5],2);c.fly('ball',24,[x,.15,z],{up:3.2,out:2.3,r:.0286,life:5,color:i=>RAINBOW[i%8]})}if(n===1&&a>1.2){n=2;c.sfx('drop',{k:.4});c.shake(.4)}if(n===2&&t>7.5){n=3;c.sfx('warp');}if(t>7.5)c.shake(dt)},
      draw(v,t){for(const [a,b,p] of fans)if(t>1.4)person(c,a,b,t<3?DO.cheer:DO.argue,p,{s:bump(t,1.4,9)+.001})}};
  },
  // 11. A giant hand tidies up
  hand(c){
    const l=c.onCloth().filter(i=>i&&i!==8).sort(()=>Math.random()-.5).slice(0,3),used=[],jobs=l.map((i,n)=>{let to;for(let k=0;k<20;k++){to=c.freePlace();if(used.every(u=>Math.hypot(u[0]-to[0],u[1]-to[1])>.09))break}used.push(to);const [x,z]=c.xz(i);return {i,x,z,to,from:.35+n*1.55}});if(!jobs.length)return null;
    const at=t=>{let j=jobs.find(q=>t<q.from+1.55)||jobs[jobs.length-1],a=clamp(t-j.from,0,1.55),k=smooth(.5,1.15,a),up=a<.4?1-smooth(0,.4,a):a<1.25?smooth(.45,.7,a)*smooth(1.25,1,a):smooth(1.3,1.55,a);return {j,x:mix(j.x,j.to[0],k),z:mix(j.z,j.to[1],k),up:up*.34+smooth(5,5.4,t)*2,hold:a>.4&&a<1.27}};
    return {step(dt,t){c.look(0,.3,0,3.8,.36);const h=at(t);if(h.hold&&!h.j.done){c.move(h.j.i,h.x-h.j.x,Math.max(0,h.up),h.z-h.j.z);if(!h.j.got){h.j.got=true;c.sfx('tap',{k:1})}}for(const j of jobs)if(!j.done&&t>j.from+1.24){j.done=true;c.place(j.i,...j.to);c.sfx('tap');c.dust(j.to[0],.02,j.to[1],4,[.6,.75,.65,.4],.4)}},
      draw(v,t){const h=at(t),e=c.v.eye,w=Math.atan2(e[0],e[2])*.35;c.stuff.one(h.hold?'pinch':'hand',h.x,h.up-.012+(1-smooth(0,.35,t))*1.8,h.z,yawQ(w),1.55)}};
  },
  // 26. Somebody loses patience. The table turns over once, with everything on it, and lands as it was.
  flip(c){
    const e=c.v.eye,s=e[2]>0?-1:1,x=c.rnd(-.5,.5);let n=0;return {
      step(dt,t){const a=clamp((t-1.1)/1.5,0,1);c.look(0,.45,0,4.8,.26);if(a>0&&a<1){c.table(0,Math.sin(a*Math.PI)*1.35,0,Q.axis(1,0,0,-s*a*TAU));for(const i of c.onCloth())c.move(i,0,Math.sin(a*Math.PI)*.12*(1+i%4*.3),0)}if(n===0&&t>1.05){n=1;c.sfx('whoosh');c.sfx('gasp');c.slow=.7}if(n===1&&a>=1){n=2;c.sfx('boom');c.sfx('clack',{n:14});c.shake(1);c.jolt(.06);c.dust(0,FL+.1,0,30,[.75,.7,.62,.5],2.2)}},
      draw(v,t){const z=s*(EZ+.3);c.stuff.person(x,FL,z,s>0?Math.PI:0,t<1?DO.argue:t<1.5?DO.cheer:t<3?DO.stand:DO.cheer,.27,{c:[.85,.3,.25],s:bump(t,0,5)+.001});c.bubble('flip',t<1.1?'I WAS WINNING!':t>2.8?'...I feel better now.':'',[x,FL+2,z])}};
  },
  // 27. The table shrinks, and everybody wants to see it
  tiny(c){
    const n=Math.min(14,c.people(10)),l=Array.from({length:n},(_,i)=>{const a=i/n*TAU+.2;return [Math.cos(a)*1.05,Math.sin(a)*.95,Math.random()]});let a=0;
    return {step(dt,t){const k=mix(1,.2,smooth(.3,1.1,t)*smooth(5.7,4.9,t)),w=1+Math.sin(t*19)*.03*smooth(1.5,1,t);c.table(0,FL*(1-k*w),0,yawQ(smooth(1.2,4.8,t)*TAU*.5*0),k*w);c.look(0,mix(0,FL+.25,smooth(.3,1.1,t)*smooth(5.7,4.9,t)),0,mix(3.9,2.7,smooth(.3,1.2,t)*smooth(5.6,4.8,t)),.66);if(!a&&t>.3){a=1;c.sfx('boing',{f:520});c.sfx('gasp')}if(a===1&&t>4.9){a=2;c.sfx('boing',{f:140})}if(t>1.6&&t<4.6)c.sfx('murmur',{gap:.7,k:.6})},
      draw(v,t){const k=bump(t,.7,5.3);if(k<=0)return;l.forEach(([x,z,p],i)=>c.stuff.person(x,FL,z,Math.atan2(-x,-z),i%3?DO.film:DO.argue,p,{s:k,rx:.28}));if(t>1.5&&t<4.6)c.bubble('tiny',t<3?'AWWW. LOOK AT ITS LITTLE POCKETS.':'DO NOT BREATHE ON IT.',[l[0][0],FL+2,l[0][1]])}};
  },
  // Backrooms: the table falls through the floor, and comes back through the ceiling
  noclip(c){
    let n=0;return {step(dt,t){const a=t<.9?0:t<2?-((t-.9)**2)*2.1:t<2.9?-9:t<3.5?3.6*(1-((t-2.9)/.6)**2):t<4?.22*Math.sin((t-3.5)/.5*Math.PI):0,j=t<.9?Math.sin(t*71)*.012*t:0;c.table(j,a,-j,Q.axis(0,0,1,t<2?smooth(.9,2,t)*.25:0));c.look(0,-.1,0,4.3,.36);c.vhs=t<3.4;if(t<.9)c.sfx('glitch',{gap:.35,k:.5});if(n===0&&t>.9){n=1;c.sfx('warp');c.dust(0,FL+.05,0,16,[.85,.78,.45,.5],2)}if(n===1&&t>3.48){n=2;c.sfx('boom');c.sfx('clack',{n:12});c.shake(1);c.jolt(.06);c.dust(0,FL+.1,0,26,[.85,.78,.45,.5],2.2)}},
      draw(v,t){if(t>1.2&&t<3.2){const k=bump(t,1.1,3.3);for(let i=0;i<4;i++)v.flats.ring(0,0,.4+i*.35+Math.sin(t*6+i)*.05,.02,[255,235,120],.6*k,{y:FL+.014,dashes:18,turn:t*(i%2?1:-1)})}}};
  },
  // 7. Two wobbly towers of pool balls with faces and party hats, and one bouncing beach ball
  towers(c){
    const s=c.side(1.5),o=Math.min(1.35,s.deep-.45),rows=Math.max(8,Math.round(13*Math.min(1,c.most/420))),T=[-.95,.95].map((a,i)=>({a,hit:0,i})),r=.062,pin=k=>k<.32?.2+.1*Math.sin(k/.32*Math.PI/2):k<.68?mix(.3,.1,smooth(.32,.68,k)):.1+.07*Math.sin((k-.68)/.32*Math.PI),balls=[];
    for(let j=0;j<rows;j++){const k=j/(rows-1),R0=pin(k),n=Math.max(3,Math.round(R0*TAU/(r*2.05)));for(let i=0;i<n;i++)balls.push([R0,i/n*TAU+j*.3,j*r*1.78+r,j])}const H=rows*r*1.78,from=s.at(o,s.to+.6),fans=Array.from({length:Math.min(10,c.people(8))},()=>[...c.spot(),Math.random()]);
    const P=t=>{const k=(t-1.6)/1;if(k<0)return [...from,1.2];const a=mix(s.to+.5,s.from-.8,clamp(k/4.2,0,1)),w=s.at(o,a);return [w[0],w[1],FL+.3+Math.abs(Math.cos(k*Math.PI*1.05))*.95,a]};
    return {
      step(dt,t){const m=s.at(o,0);c.look(m[0]*.9,-.1,m[1]*.9,4.4,.24);const p=P(t);if(t>1.6&&t<6)c.sfx('boing',{gap:.9,f:130,k:.6});for(const q of T)if(!q.hit&&t>1.7&&p[3]<q.a+.38){q.hit=t;const w=s.at(o,q.a);c.sfx('collapse');c.sfx('clack',{n:16,long:.8});c.sfx('crash',{k:.5});c.shake(.9);c.jolt(.04);c.poof(w[0],FL+.3,w[1],1.1);for(const [R0,a,y,j] of balls){if(Math.random()>Math.min(1,c.most/340))continue;c.swarm.most=c.most;c.swarm.add('ball',w[0]+Math.cos(a)*R0,FL+y,w[1]+Math.sin(a)*R0,-s.tx*(1+y)*c.rnd(.6,1.5)+c.rnd(-.6,.6)-s.nx*c.rnd(0,.9),c.rnd(.4,2.3),-s.tz*(1+y)*c.rnd(.6,1.5)+c.rnd(-.6,.6)-s.nz*c.rnd(0,.9),{r,c:RAINBOW[j%8],life:5.5,bounce:.55})}}},
      draw(v,t){const st=c.stuff,k=smooth(0,.8,t);for(const q of T){if(q.hit)continue;const w=s.at(o,q.a),n=Math.ceil(balls.length*k);for(let i=0;i<n;i++){const [R0,a,y,j]=balls[i],wob=Math.sin(t*2.6+q.i*2)*.05*(y/H)**1.5;st.put('ball',w[0]+Math.cos(a)*R0+s.tx*wob,FL+y,w[1]+Math.sin(a)*R0+s.tz*wob,{s:r,c:RAINBOW[j%8]})}if(k>.95){const wob=Math.sin(t*2.6+q.i*2)*.045,y=FL+H*.86;for(const e of [-1,1]){const x=w[0]-s.nx*.17+s.tx*(wob+e*.075),z=w[1]-s.nz*.17+s.tz*(wob+e*.075);st.put('ball',x,y,z,{s:.05,c:[1,1,1]});st.put('ball',x-s.nx*.038,y+Math.sin(t*3+e)*.008,z-s.nz*.038,{s:.024,c:[.02,.02,.02]})}st.put('cone',w[0]+s.tx*wob,FL+H+.34,w[1]+s.tz*wob,{rx:Math.PI,s:1.2,c:q.i?[1,.4,.7]:[.4,.8,1]})}}
        if(t>1.6&&t<6.4){const p=P(t);st.one('beach',p[0],p[2],p[1],Q.mul(yawQ(s.along),Q.axis(1,0,0,-t*4)),.3)}for(const [x,z,p] of fans)person(c,x,z,t<2.4?DO.film:t<5?DO.cheer:DO.argue,p,{s:bump(t,.2,11)+.001});if(t>7&&t<9.6)c.bubble('tower','WHO IS GOING TO PICK THOSE UP?',[fans[0][0],FL+2,fans[0][1]])}
    };
  },
  // 15. It rains tiny balls
  rain(c){let n=0;return {step(dt,t){if(t<6.3){n+=dt*c.bitsOf(85);const b=c.box;c.swarm.most=c.most;while(n>1){n--;c.swarm.add('ball',c.rnd(b.x0,b.x1),b.top+c.rnd(.2,.9),c.rnd(b.z0,b.z1),0,-1,0,{r:c.rnd(.016,.036),c:ballColor(Math.floor(Math.random()*8)),life:3.6,bounce:.55})}c.sfx('clack',{gap:.16,n:4,long:.16,k:.4})}},draw(v,t){const [x,z]=[1.75,-1.15];person(c,x,z,DO.cheer,.3,{s:bump(t,.5,7.8)+.001});if(t>1.5&&t<4.5)c.bubble('rain','MY UMBRELLA IS FOR SOLIDS ONLY.',[x,FL+2,z])}}},
  // 23. Money that is worth nothing
  money(c){let n=0;return {step(dt,t){if(t<6.5){n+=dt*c.bitsOf(38);const b=c.box;c.swarm.most=c.most;while(n>1){n--;c.swarm.add('bill',c.rnd(b.x0,b.x1),b.top+.3,c.rnd(b.z0,b.z1),0,-.4,0,{r:.01,size:1.25,life:7,g:3.2,drag:2.3,flutter:.6,bounce:0,flat:true,spin:3,c:[1,1,1]})}if(Math.random()<dt*2)c.sfx('ding',{gap:.5,k:.25})}},draw(v,t){for(let i=0;i<Math.min(6,c.people(5));i++){const [x,z]=[[2,-1.1],[-2,-1],[1.3,-1.5],[-1.2,-1.5],[2.1,1],[-2.1,.9]][i];person(c,x,z,i%2?DO.cheer:DO.dance,i/7,{s:bump(t,.8,8.8)+.001})}}}},
  // 25. Chalk, but more
  chalk(c){
    const s=c.side(1),[x,z]=s.at(Math.min(.75,s.deep-.4),c.rnd(-.3,.3));let n=0;return {step(dt,t){c.look(x*.8,.2,z*.8,4,.24);if(t>1.2&&t<5.2){c.sfx('squeak',{gap:.5});c.sfx('suck',{gap:.7,k:.2});if(Math.random()<dt*26)c.dust(x+c.rnd(-.2,.2),.72,z+c.rnd(-.2,.2),3,[.3,.55,.95,.6],1.1)}if(!n&&t>5.4){n=1;c.sfx('blast');c.shake(.5);c.dust(x,.8,z,40,[.3,.55,.95,.7],2.6)}},
      draw(v,t){const up=smooth(0,.8,t)*smooth(7,6.2,t),st=c.stuff,y=mix(-2.4,.52,up);st.span('stick',[x,y-2.2,z],[x,y,z],.34);st.one('round',x,y,z,undefined,[.15,.1,.15],{uTint:[.35,.55,.85,1]});if(t<5.4){const d=mix(2.6,.33,smooth(.3,1.2,t));st.one('cube',x+Math.sin(t*9)*.03,y+d,z+Math.cos(t*9)*.03,Q.mul(yawQ(Math.sin(t*6)*.9),Q.axis(0,0,1,Math.PI+Math.sin(t*5)*.07)),.58)}for(let i=0;i<Math.min(4,c.people(4));i++){const [a,b]=s.at(.4+i%2*.5,(i-1.5)*.9+(i>1?.6:-.6));person(c,a,b,t<5.4?DO.film:DO.argue,i*.23,{s:bump(t,.3,7)+.001,c:t>5.4?[.3,.5,.95]:null})}}};
  },
  // 20. A cue that does not end
  longcue(c){
    const s=c.side(1),y=.66,st=c.stuff,z=-.12,L=1.5,W=Math.min(4.6,Math.max(-s.from,s.to)),hold=[-W*.82,-W*.6,W*.55,W*.8];return {step(dt,t){const m=s.at(z,0);c.look(m[0]*.6,.2,m[1]*.6,4.5,.25);if(t>.6&&t<8)c.sfx('creak',{gap:1.3,k:.4});if(Math.random()<dt*.9&&t<8)c.sfx('boing',{f:95,gap:1,k:.4})},
      draw(v,t){const run=t*1.9,k=smooth(8.8,8.2,t),y1=mix(2.9,y,smooth(0,.7,t))+Math.sin(t*3)*.02;for(let i=-4;i<5;i++){const a=i*L+run%L,b=a+L;if(b<-W-1||a>W+1)continue;const p=s.at(z,0),f=q=>[p[0]+s.tx*q,y1,p[1]+s.tz*q];st.span('stick',f(a),f(b),.075*k+.0001)}hold.forEach((a,i)=>{const p=s.at(z+(i%2?.18:-.1),0),x=p[0]+s.tx*a,q=p[1]+s.tz*a;if(!c.onTable(x,q))st.person(x,FL,q,s.along,DO.carry,i*.21,{s:bump(t,.2,8.9)*1.03+.001})});const m=s.at(.45,0);st.person(m[0],FL,m[1],s.along,DO.walk,.4,{rx:-.55,s:bump(t,1,8.4)+.001});if(t>2&&t<5)c.bubble('cue','IS THIS THE END OR THE START?',[...(w=>[w[0],FL+1.95,w[1]])(s.at(z,hold[0]))])}};
  },
  // 24. Music, a mirror ball, and everybody dances
  disco(c,run){
    const m=mob(c,110,run.time,{acts:[DO.dance,DO.dance,DO.cheer]}),top=Math.min(1.75,c.box.top-.35);return {
      step(dt,t){const k=bump(t,.2,13);c.dim*=mix(1,c.aiming?.8:.55,k);c.app.radio.soft(.06,.5);if(t<12.2)c.sfx('groove',{gap:1.96,bar:Math.floor(t/2)});c.look(0,0,0,5,.3);for(const i of c.onCloth())if(!c.aiming)c.move(i,0,Math.abs(Math.sin(t*6.28+i))*.012*k,0)},
      draw(v,t){const k=bump(t,.2,13),y=mix(3.6,top,smooth(0,1.4,t)*smooth(13,11.9,t));c.stuff.one('disco',0,y,-.0,yawQ(t*.7),.62);spots(c,t,c.calm?14:34,k);m.draw(c.stuff,t);for(let i=0;i<7;i++){const a=t*1.1+i*.9;v.halo(Math.cos(a)*.24,y+Math.sin(i*2.1)*.17,Math.sin(a)*.24,.12,[1,1,1],.5*k)}},
      glass(v){beams(c,v,this.T||0,6,1,i=>[Math.cos(i/6*TAU)*.12,top-.1,Math.sin(i/6*TAU)*.12])},tick(t){this.T=t}};
  },
  concert(c,run){const b=c.box,y=Math.min(3.2,b.top);return {step(dt,t){c.dim*=mix(1,c.aiming?.85:.6,bump(t,.1,run.time));c.app.radio.soft(.1,.5);if(t<run.time-1)c.sfx('stage',{gap:1.96,bar:Math.floor(t/2)});c.look(0,.1,-.5,5,.24)},draw(v,t){spots(c,t*.8,20,bump(t,.1,run.time));if(t%3<.03)c.party(c.rnd(-2,2),2.4,-1.6,30)},glass(v){const k=bump(this.T||0,.1,run.time);beams(c,v,(this.T||0)*1.5,10,k*1.2,i=>[(i-4.5)*.62,y,-1.9])},tick(t){this.T=t}}},

  // 17. to 19. The physics of one shot
  quake(c,run){
    const f=c.mode.arm(new Force('quake',{a:c.rnd(0,6),b:c.rnd(0,6),k:.8+.3*c.level})),r=scared(c,c.people(12),[0,0],6);return {step(dt,t){if(t<LONG.quake+.2){c.shake(dt*5);c.sfx('rumble',{gap:.8});if(Math.random()<dt*9){const [x,z]=c.spot();c.dust(x,c.box.top,z,3,[.85,.82,.78,.5],.8)}if(Math.random()<dt*3){const [x,z]=c.spot();c.fly('crate',1,[x,c.box.top,z],{up:0,out:.4,size:.6,r:.15,life:4})}}},draw(v,t){r(c.stuff,t)},end(){c.mode.disarm(f)}};
  },
  zerog(c,run){return float(c,run,'zerog',.17)},
  lowg(c,run){return float(c,run,'lowg',.08)},
  hole(c){
    let best=[0,0],d=-1;for(let i=0;i<40;i++){const x=c.rnd(-.7,.7),z=c.rnd(-.25,.25),q=Math.min(...c.onCloth().map(j=>Math.hypot(c.sim.x[j]-x,c.sim.z[j]-z)),9);if(q>d){d=q;best=[x,z]}}const [x,z]=best,f=c.mode.arm(new Force('hole',{x,z,r:.72,k:3.2+c.level}));for(let i=0;i<c.bitsOf(60);i++){const a=c.rnd(0,TAU),r=c.rnd(.5,2);c.swarm.add(c.chance(.5)?'ball':'flake',x+Math.cos(a)*r,c.rnd(.2,1),z+Math.sin(a)*r,-Math.sin(a)*1.4,0,Math.cos(a)*1.4,{r:.015,size:c.chance(.5)?.015:1,g:0,life:4,c:RAINBOW[i%8]})}
    return {step(dt,t){const on=t<LONG.hole+.3;if(on){c.sfx('warp',{gap:1,k:.7});c.shake(dt*1.5);c.look(x,.1,z,3.5,.4);c.pull=p=>{const a=x-p.x,b=.2-p.y,e=z-p.z,q=Math.hypot(a,b,e)||1,k=Math.min(9,1.6/(q*q+.05));p.vx+=a/q*k*dt;p.vy+=b/q*k*dt;p.vz+=e/q*k*dt;if(q<.12)p.t=p.life}}else if(!this.out){this.out=true;c.sfx('boing',{f:90});c.poof(x,.1,z,.6)}},
      draw(v,t){const k=smooth(0,.6,t)*smooth(LONG.hole+.35,LONG.hole,t);if(k<=0)return;const g=v.flats;for(let i=0;i<5;i++)g.ring(x,z,(.1+i*.075)*(1+.06*Math.sin(t*5+i)),.011,[[255,150,60],[255,90,160],[150,90,255],[90,120,255],[70,60,140]][i],.85*k*(1-i*.13),{dashes:9+i*5,turn:t*(3.4-i*.5)});g.disc(x,z,.085*k,[0,0,0],1);c.stuff.one('round',x,.13,z,undefined,.082*k,{uTint:[0,0,0,1],uBright:0});v.halo(x,.13,z,.34*k,[.75,.35,1],.75*k)},end(){c.mode.disarm(f)}};
  },
  floaters(c,run){const n=c.bitsOf(34),l=Array.from({length:n},(_,i)=>{const [x,z]=c.spot();return {x,z,y:c.rnd(-.5,1.6),r:c.rnd(.05,.16),p:c.rnd(0,9),c:RAINBOW[i%8]}});return {step(dt,t){c.sfx('hover',{gap:1.4,k:.3});for(const p of l){p.x+=Math.sin(t*.4+p.p)*dt*.12;p.z+=Math.cos(t*.5+p.p)*dt*.12}},draw(v,t){const k=bump(t,.1,run.time);for(const p of l)c.stuff.put('round',p.x,mix(FL+p.r,p.y+Math.sin(t*.7+p.p)*.15,smooth(0,2,t)*smooth(run.time,run.time-1.6,t)),p.z,{s:p.r*k,c:p.c,yaw:t*.3})}}},

  // 29. Reality stutters: things stand there twice
  glitch(c,run){
    const l=[];let n=-1;const s=c.side(1);return {step(dt,t){c.vhs=true;const i=Math.floor(t/.42);if(i!==n){n=i;c.sfx('glitch',{k:.55});this.w=[c.rnd(-.3,.3),c.rnd(0,.25),c.rnd(-.3,.3),c.rnd(-.25,.25)];if(l.length<36){const [x,z]=c.spot(),k=c.pick(['chair','sofa','crate','trunk','cart','bag']),col=c.pick(PAINT);for(let q=0;q<3;q++)l.push({k,x:x+q*.16*s.tx,z:z+q*.16*s.tz,y:q*.22,c:col,w:c.rnd(0,6)})}}const w=this.w,q=c.aiming?0:1;c.twin(s.nx*(1.1+w[0])*(s.nx?2:1),w[1],s.nz*(1.1+w[2])*1.6,yawQ(w[3]),.97);if(q)for(const j of c.onCloth())if((j+n)%4===0)c.move(j,w[0]*.09,0,w[2]*.09)},
      draw(v,t){const k=smooth(run.time,run.time-.4,t)+.001;for(const p of l)c.stuff.put(p.k,p.x,FL+p.y,p.z,{yaw:p.w,c:p.c,s:(p.k==='sofa'?.7:.9)*k})}};
  },
  merge(c,run){
    const b=c.box,l=[];for(let i=0;i<Math.max(9,c.bitsOf(16));i++){const [x,z]=c.spot();l.push({k:['trunk','hoop','frame','shutter','sofa','counter','trunk','cup'][i%8],x,z,w:Math.atan2(-x,-z)+c.rnd(-.4,.4),d:i*.28,c:c.pick(PAINT)})}let n=0;
    return {step(dt,t){c.vhs=t<3;if(n<l.length&&t>l[n].d){const p=l[n++];c.sfx('boing',{f:120+n*18,k:.5});c.dust(p.x,FL+.1,p.z,6)}c.look(0,-.1,0,5,.34)},draw(v,t){for(const p of l){const k=smooth(p.d,p.d+.35,t)*smooth(run.time-.1,run.time-.9,t),s={hoop:.8,frame:.8,shutter:.65,sofa:.85,counter:.55,cup:1.5,trunk:1}[p.k]*(k+.14*Math.sin(Math.min(1,k)*Math.PI));if(k<=0)continue;const fly=Math.abs(p.x)>b.x1?0:0;if(['trunk','frame','sofa','cup','shutter'].includes(p.k))c.stuff.put(p.k,p.x,FL+fly,p.z,{yaw:p.w,s,c:p.k==='sofa'?p.c:[1,1,1]});else c.stuff.one(p.k,p.x,FL,p.z,yawQ(p.w),s)}}};
  },
  furniture(c,run){
    const l=Array.from({length:64},(_,i)=>{const [x,z]=c.spot();return {x,z,k:['chair','sofa','chair','crate'][i%4],w:c.rnd(0,TAU),c:PAINT[i%7]}});let n=0;return {step(dt,t){const m=t>run.time-1.6?64:Math.min(64,2**Math.floor(t/.9));if(m>n){n=m;c.sfx('pops',{n:Math.min(12,n)});c.sfx('boing',{f:200+n*4})}},draw(v,t){l.forEach((p,i)=>{if(i>=n)return;const from=Math.ceil(Math.log2(i+1))*.9,k=smooth(from,from+.25,t)*smooth(run.time-i*.012,run.time-.4-i*.012,t);if(k>0)c.stuff.put(p.k,p.x,FL+(p.k==='chair'&&i>30?.44:0),p.z,{yaw:p.w,c:p.c,s:(p.k==='sofa'?.72:.95)*k})})}};
  },
  // Backrooms: rooms inside of rooms inside of rooms
  copies(c,run){const s=c.side(1),w=s.at(Math.min(s.deep-.1,1.7),0);return {step(dt,t){const k=bump(t,0,run.time);c.look(w[0]*.8,.3,w[1]*.8,4.4,.15);c.sfx('hover',{gap:.5,k:.5*k})},draw(v,t){const k=bump(t,0,run.time);if(k>.02)c.stuff.echo(w[0],.55,w[1],yawQ(s.yaw),3.3*k,1.95*k)},glass(){c.stuff.catch()}}},
  // Backrooms: water comes in. It is not even wet.
  toPool(c,run){
    const v=c.v,was=[v.fx,v.fxColor,!!c.app.room.under],b=c.box,l=Array.from({length:7},(_,i)=>{const [x,z]=c.spot();return {x,z,i}});return {step(dt,t){const k=bump(t,.2,run.time);this.k=k;v.fx=[1,.55,1,.55*k];v.fxColor=[.5,.95,1];c.mood='water';c.moodK=.5*k;if(t>.5&&!this.u){this.u=true;c.app.radio.under(true)}c.sfx('pops',{gap:1.3,n:6,k:.4});c.look(0,-.1,0,4.8,.4)},
      draw(w,t){const y=FL+.5*this.k;w.flats.box((b.x0+b.x1)/2,(b.z0+b.z1)/2,(b.x1-b.x0)/2+.4,(b.z1-b.z0)/2+.4,[70,190,200],.42*this.k,{y});for(const p of l)c.stuff.one('beach',p.x+Math.sin(t*.5+p.i)*.2,y+.12+Math.sin(t*1.6+p.i)*.03,p.z+Math.cos(t*.4+p.i)*.2,Q.euler(Math.sin(t+p.i)*.3,p.i,0),.24*this.k+.001)},end(){v.fx=was[0];v.fxColor=was[1];c.app.radio.under(was[2])}};
  },
  dark(c,run){const l=Array.from({length:c.calm?3:9},(_,i)=>{const [x,z]=c.spot();return {x,z,y:c.rnd(.2,1),d:c.rnd(.8,4)}});c.sfx('clunk');return {step(dt,t){const k=smooth(0,.35,t)*smooth(run.time,run.time-.5,t);c.dim*=mix(1,c.aiming?.5:.16,k);if(t>1)c.sfx('hover',{gap:1.1,k:.3});if(t>run.time-.5&&!this.b){this.b=true;c.sfx('clunk')}},draw(v,t){for(const p of l){const k=bump(t,p.d,p.d+2);if(k<=0||Math.sin(t*3+p.d*9)>.94)continue;const e=v.eye,a=Math.atan2(e[0]-p.x,e[2]-p.z);for(const s of [-1,1])v.halo(p.x+Math.cos(a)*s*.06,FL+1.3+p.y*.5,p.z-Math.sin(a)*s*.06,.075,[1,.9,.55],.95*k)}}}},
  bednoclip(c,run){const s=c.side(1),l=[];for(let i=-3;i<4;i++)l.push([...s.at(Math.min(1.2,s.deep-.15),i*1.02),s.yaw,Math.abs(i)*.12]);return {step(dt,t){const k=bump(t,0,run.time);c.mood='yellow';c.moodK=.42*k;c.sfx('hover',{gap:.5,k:.45});c.dim*=mix(1,.92,k);c.look(0,-.1,0,4,.34);if(t<.9)c.sfx('glitch',{gap:.4,k:.5})},draw(v,t){for(const [x,z,w,d] of l){const k=smooth(d,d+.5,t)*smooth(run.time-d,run.time-d-.5,t);if(k>0)c.stuff.put('plank',x,FL-2.9*(1-k),z,{yaw:w,s:.9})}if(t>2&&t<6){const p=s.at(.5,-.8);c.stuff.person(p[0],FL,p[1],s.yaw,DO.argue,.36,{s:bump(t,2,6)+.001});c.bubble('bed','THIS IS NOT IN THE FLOOR PLAN.',[p[0],FL+2,p[1]])}}}},
  // Mall
  shutters(c,run){const s=c.side(1.2),o=Math.min(1.7,s.deep-.1),l=[-1.7,0,1.7].map((a,i)=>({w:s.at(o,a),d:.5+i*.7,i}));return {step(dt,t){for(const p of l)if(!p.h&&t>p.d+.34){p.h=true;c.sfx('crash',{k:.5});c.shake(.5);c.jolt(.02);c.dust(p.w[0],FL+.1,p.w[1],12)}const m=s.at(o,0);c.look(m[0]*.9,.1,m[1]*.9,4.5,.22)},draw(v,t){for(const p of l){const y=(1-clamp((t-p.d)/.34,0,1)**2)*3+smooth(run.time-.8,run.time,t)*3;c.stuff.put('shutter',p.w[0],FL+y,p.w[1],{yaw:s.yaw,s:.72});c.stuff.board('sale'+p.i,(g,w,h)=>{g.fillStyle=['#ffd23e','#ff4f6d','#35d0ff'][p.i];g.fillRect(0,0,w,h);g.fillStyle='#14161c';g.textAlign='center';g.textBaseline='middle';g.font=`800 ${h*.34}px sans-serif`;const q=[['CLOSED','FOREVER'],['SALE','-400%'],['BACK IN','5 YEARS']][p.i];g.fillText(q[0],w/2,h*.3);g.fillText(q[1],w/2,h*.7)},p.w[0]-s.nx*.06,FL+y+.85,p.w[1]-s.nz*.06,yawQ(s.yaw),.9,.5,{px:256,glow:1})}}}},
  // Airport
  announce(c,run){const def=run.def,l=[...def.say].sort(()=>Math.random()-.5),s=c.side(1),p=s.at(Math.min(1.5,s.deep-.1),0);c.sfx('chime');c.noise.talk(16,{f:170});return {step(dt,t){c.look(p[0]*.85,.55,p[1]*.85,4.4,.15);if(!this.b&&t>2.6){this.b=true;c.shout(l[1],{small:'Attention please'});c.noise.talk(12,{f:170})}},draw(v,t){c.stuff.board('gate',(g,w,h)=>{g.fillStyle='#0b0d12';g.fillRect(0,0,w,h);g.font=`700 ${h*.15}px monospace`;[['08:08','THE 8-BALL','DELAYED'],['08:15','LAS VEGAS','BANKED'],['24:24','TABLE 24Z','BOARDING'],['99:99','EARTH','CANCELLED']].forEach((r,i)=>{g.fillStyle=i===2?'#5fffa0':'#ffd23e';g.fillText(r[0],w*.04,h*(.22+i*.23));g.fillText(r[1],w*.27,h*(.22+i*.23));g.fillText(r[2],w*.68,h*(.22+i*.23))})},p[0],mix(3.3,1.35,bump(t,0,6)),p[1],yawQ(s.yaw),1.9,.75,{glow:1.1})}}},
  // Kristoff's Room: the computer says no, and then it says balls
  pcerror(c){const at=[-2.6,.28,-4.5];let n=0;return {step(dt,t){c.look(-1.6,0,-2.4,3.9,.24);if(n<3&&t>.3+n*.7){c.over.error(ERRORS[n===2?6:n],{time:4.5});c.sfx('error',{gap:.2});n++}if(t>2.6&&t<6.4){c.swarm.most=c.most;if(Math.random()<dt*c.bitsOf(34)){c.swarm.add('ball',at[0]+c.rnd(-.3,.3),at[1],at[2],c.rnd(-.7,1.9),c.rnd(1.6,3.6),c.rnd(2.6,5),{r:.0286,c:ballColor(Math.floor(Math.random()*8)),life:4.5,bounce:.6})}c.sfx('pops',{gap:.3,n:3,long:.25})}},draw(v,t){if(t>.3&&t<7)v.halo(at[0],at[1]+.1,at[2]+.1,1.1,t<2.6?[1,.25,.2]:[.3,.6,1],.45)}}},

  // Hidden: the music
  silence(c,run){const ok=c.app.radio.silence(run.time-.5);if(!ok)return null;c.mode.found('silence');return {}},
  wronguniverse(c){c.app.radio.backwards(5.5);c.mode.found('wrong');return {step(dt,t){c.vhs=t<5.5}}},

  // 30. Several at once
  brainrot(c,run){return storm(c,run,c.level>1?5:4)},
  dqbrainrot(c,run){const st=storm(c,run,2);return {...st,step(dt,t){st.step(dt,t);if(Math.random()<dt*9){const b=c.box;c.swarm.add('cone',c.rnd(b.x0,b.x1),c.rnd(.8,2),b.z0,c.rnd(-1,1),c.rnd(1,3),c.rnd(2,5),{size:1.1,r:.06,life:3})}}}}
};
// Balls, chairs and people lose the ground under them
function float(c,run,kind,high){
  const f=c.mode.arm(new Force(kind)),T=LONG[kind],n=Math.min(12,c.people(7)),l=Array.from({length:n},()=>({w:c.spot(),p:Math.random(),d:Math.random()*.6,h:c.rnd(.25,1)})),s=Array.from({length:c.bitsOf(12)},(_,i)=>({w:c.spot(),p:i,k:['chair','crate','bag'][i%3],h:c.rnd(.2,1.3),c:c.pick(PAINT)}));c.sfx('warp');
  return {step(dt,t){const k=smooth(0,.9,t)*smooth(T+.3,T-.5,t);for(const i of c.onCloth())c.move(i,0,k*high*(.55+.45*Math.sin(t*1.5+i*1.9)),0);c.sfx('hover',{gap:.7,k:.4});c.look(0,.2,0,4.3,.27);if(!this.d&&t>T+.1){this.d=true;c.sfx('clack',{n:9});c.jolt(.02)}},
    draw(v,t){const k=smooth(0,1.2,t)*smooth(T+1,T-.3,t),q=bump(t,-.1,run.time);for(const p of l)c.stuff.person(p.w[0],FL+k*p.h,p.w[1],p.p*6+t*.4*k,k>.1?DO.bones:DO.stand,p.p,{rx:k*Math.sin(t*.8+p.p*5)*1.1,s:q+.001});for(const p of s)c.stuff.put(p.k,p.w[0],FL+k*p.h+.05,p.w[1],{yaw:p.p+t*.5*k,rx:k*Math.sin(t*.6+p.p),rz:k*.5*Math.cos(t*.5+p.p),s:.85*q,c:p.c})},end(){c.mode.disarm(f)}};
}
// Starts one event after the other, as long as they fit together, and covers everything in confetti and words
function storm(c,run,most){
  let next=0,left=most,word=.4;return {step(dt,t){const m=c.mode.chaos;next-=dt;word-=dt;if(left>0&&next<=0){next=.85;const l=m.events.filter(e=>e.kind==='any'&&e.w>1&&!e.hidden&&!m.refuse(e,{forced:true,by:run}));l.sort(()=>Math.random()-.5);for(const e of l.slice(0,6))if(m.start(e,{forced:true,by:run,quiet:true,counts:run.how.counts!==false&&!run.how.remote})){left--;break}}if(word<0&&t<run.time-1){word=c.calm?2:.9;if(c.set.memes)c.over.meme(c.pick(MEMES),{aiming:c.aiming});c.sfx(c.pick(['airhorn','drop','boing','blast','pops','horns']),{k:.5});if(c.chance(.5)){const b=c.box;c.party(c.rnd(b.x0,b.x1)*.6,1.3,c.rnd(b.z0,b.z1)*.6,40)}if(!c.aiming)c.shake(.4)}},end(){}};
}
export {spots,beams,storm,big,bump};
