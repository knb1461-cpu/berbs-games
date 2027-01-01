// Chaos events, part 5: what only happens on one map, because of something that stands there. None of them touches the real balls.
import {clamp,mix,Q,TAU,smooth} from '../math.js';
import {DO} from '../crowd.js';
import {FL} from './stuff.js';
import {bump} from './things.js';
import {PAINT} from './street.js';

const person=(c,x,z,act,p,o)=>c.stuff.person(x,FL,z,Math.atan2(-x,-z),act,p,o);
// A stream of small things until a moment. make() gives [kind, place, speed, options]
const pour=(c,rate,from,until,make)=>{let n=0;return (dt,t)=>{if(t<from||t>until)return;n+=dt*c.bitsOf(rate);c.swarm.most=c.most;while(n>1){n--;const [kind,a,v,o]=make();c.swarm.add(kind,...a,...v,o)}}};
// A few people who have an opinion about it
const crowd=(c,n,act,t,end)=>{for(let i=0;i<Math.min(n,c.people(n));i++){const [x,z]=[[2,-1.15],[-2,-1.1],[1.25,-1.5],[-1.25,-1.5],[2.15,1],[-2.15,.9]][i%6];person(c,x,z,act[i%act.length],i/7,{s:bump(t,.5,end)+.001})}};

// A place beside the table, where the player can see it while aiming; now and then anywhere in the room
const beside=(c,a,b,far=.25)=>{if(c.chance(far))return c.spot();const [x,z]=c.ring(c.rnd(0,1),c.rnd(a,b)),q=c.box;return [clamp(x,q.x0,q.x1),clamp(z,q.z0,q.z1)]};
// Nothing big floats right in front of the camera
const clear=(v,x,y,z)=>smooth(1,1.9,Math.hypot(x-v.eye[0],y-v.eye[1],z-v.eye[2]));

export const local={
  // Classic Pool Hall: the jukebox knows only one way to change a record
  records(c){
    const at=[1.9,.3,-4.2],run=pour(c,15,.9,6.6,()=>['record',at,[c.rnd(-2.6,1.2),c.rnd(1.4,3.4),c.rnd(2.2,5.4)],{size:c.rnd(.8,1.1),r:.02,life:5,g:5,drag:.5,bounce:.25,flat:true,spin:9,c:c.pick(PAINT)}]);
    return {step(dt,t){run(dt,t);if(t>.9&&t<6.6){c.sfx('whoosh',{gap:.42,k:.45});c.sfx('pops',{gap:.9,n:3,k:.4})}if(t<.9)c.sfx('machine',{gap:.5,k:.6});c.look(.9,.05,-1.9,4.3,.24)},draw(v,t){v.halo(...at,.75*bump(t,0,7),[1,.55,.2],.5+.2*Math.sin(t*9*(c.calm?.2:1)));crowd(c,4,[DO.cheer,DO.dance],t,8);if(t>2&&t<5.5)c.bubble('juke','NOT MY FIRST PRESSING!',[2,FL+2,-1.15])}};
  },
  // Retro Arcade: every machine pays at once. They take no money and give no money, they only make a mess
  tokens(c){
    const s=c.side(1.2),o=Math.min(2.6,s.deep-.15),l=[-1.9,-.65,.65,1.9].map(a=>s.at(o,a)),run=pour(c,60,.5,6.2,()=>{const w=c.pick(l);return ['token',[w[0],FL+.75,w[1]],[-s.nx*c.rnd(1.2,5.4)+s.tx*c.rnd(-1.4,1.4),c.rnd(.8,2.6),-s.nz*c.rnd(1.2,5.4)+s.tz*c.rnd(-1.4,1.4)],{size:1.35,r:.014,life:5.4,bounce:.42,flat:true,spin:12}]});
    return {step(dt,t){run(dt,t);if(t>.5&&t<6.2){c.sfx('ding',{gap:.13,k:.35});c.sfx('rattle',{gap:.4,k:.4})}const m=s.at(o*.6,0);c.look(m[0],-.2,m[1],4.2,.26)},draw(v,t){const k=bump(t,.1,6.6);for(const [i,w] of l.entries())v.halo(w[0],FL+1.1,w[1],.5*k,[[1,.3,.6],[.3,.8,1],[1,.8,.2],[.5,1,.4]][i],.55);crowd(c,4,[DO.cheer,DO.argue],t,7.6)}};
  },
  // School Cafeteria: somebody said the two words
  food(c){
    const b=c.box,K=[['pizza',1,.02,[1,1,1]],['ball',.045,.045,[.86,.12,.1]],['milk',1,.05,[1,1,1]],['blob',.05,.04,[.95,.86,.55]]],run=pour(c,26,.5,6.8,()=>{const a=c.chance(.5)?-1:1,[k,size,r,col]=c.pick(K);return [k,[a*b.x1*.72,c.rnd(-.1,.5),c.rnd(b.z0,b.z1)*.55],[-a*c.rnd(3,6.4),c.rnd(2.2,4.4),c.rnd(-1.4,1.4)],{size,r,c:col,life:4,bounce:.2,spin:8}]});
    return {step(dt,t){run(dt,t);if(t<6.8){c.sfx('squelch',{gap:.32,k:.45});c.sfx('whoosh',{gap:.5,k:.3})}c.look(0,.1,0,4.6,.24)},draw(v,t){crowd(c,6,[DO.cheer,DO.argue,DO.cheer],t,8);if(t>.5&&t<3.4)c.bubble('food','FOOD FIGHT!',[-2,FL+2,-1.1]);if(t>4&&t<7)c.bubble('food2','THAT WAS MY HOMEWORK.',[2,FL+2,-1.15])}};
  },
  // Underground Basement: the big pipe was touched
  pipe(c,run){
    const at=[-1.5,1.3,-3.75],go=pour(c,90,1,7,()=>['blob',[at[0]+c.rnd(-.06,.06),at[1],at[2]],[c.rnd(-1,2.2),c.rnd(-.4,1.3),c.rnd(1.8,4.4)],{size:c.rnd(.02,.05),r:.03,c:c.pick([[.45,.75,1],[.6,.86,1],[.3,.62,.95]]),life:2.2,bounce:.1}]);c.sfx('clunk');
    return {step(dt,t){go(dt,t);if(t<1)c.sfx('rattle',{gap:.2,k:.7});else if(t<7){c.sfx('hover',{gap:.35,k:.6});c.shake(dt*.8)}c.look(-.6,.1,-1.7,4.2,.2)},draw(v,t){const k=smooth(1,5,t)*smooth(run.time,run.time-1.4,t);if(k>0){v.flats.disc(-.9,-2.9,2.1*k,[70,140,190],.45,{y:FL+.006});v.flats.ring(-.9,-2.9,2.1*k*(.5+.5*((t*.5)%1)),.012,[200,235,255],.4*(1-(t*.5)%1),{y:FL+.008})}crowd(c,2,[DO.argue],t,8.4);if(t>1.6&&t<5)c.bubble('pipe','WHO TOUCHED THE BIG PIPE?',[2,FL+2,-1.15])}};
  },
  // Japanese Arcade: after thirty years the claws let go
  capsules(c){
    const s=c.side(1.2),o=Math.min(2.4,s.deep-.15),run=pour(c,26,.7,6.2,()=>{const w=s.at(o,c.rnd(-2.2,2.2)),big=c.chance(.35);return [big?'plush':'capsule',[w[0],FL+1.3,w[1]],[-s.nx*c.rnd(.8,2.9)+s.tx*c.rnd(-.9,.9),c.rnd(1,2.8),-s.nz*c.rnd(.8,2.9)+s.tz*c.rnd(-.9,.9)],{size:big?.85:1,r:big?.1:.05,c:c.pick(PAINT),life:4.8,bounce:big?.35:.55,spin:5}]});
    return {step(dt,t){run(dt,t);if(t<.7)c.sfx('machine',{gap:.3,k:.6});else if(t<6.2){c.sfx('boing',{gap:.5,k:.35});c.sfx('pops',{gap:.35,n:3,k:.35})}const m=s.at(o*.6,0);c.look(m[0],0,m[1],4.3,.24)},draw(v,t){crowd(c,5,[DO.cheer,DO.dance],t,7.8);if(t>2&&t<5.4)c.bubble('claw','I GOT ONE! I GOT FORTY!',[-2,FL+2,-1.1])}};
  },
  // Casino Lounge: dice as big as a chair. Nothing can be bet and nothing can be won
  dice(c,run){
    const l=Array.from({length:Math.max(4,Math.min(9,c.bitsOf(7)))},(_,i)=>{const to=beside(c,.45,1.05,0),b=c.box,a=Math.atan2(to[1],to[0]);return {to,from:[clamp(to[0]+Math.cos(a)*2,b.x0,b.x1),clamp(to[1]+Math.sin(a)*2,b.z0,b.z1)],d:.25+i*.38,n:[c.pick([0,1,2,3]),c.pick([0,1,2,3])],w:c.rnd(0,TAU),s:c.rnd(.34,.5),c:i%2?[1,1,1]:[.95,.16,.2],hops:0}});
    return {step(dt,t){for(const p of l){const u=clamp((t-p.d)/1.7,0,1),h=Math.floor(u*3.5);if(u>0&&u<1&&h>p.hops){p.hops=h;c.sfx('clack',{n:2,k:.8-.15*h});c.jolt(.008);c.shake(.18)}}c.look(0,-.1,0,4.7,.3)},
      draw(v,t){for(const p of l){const u=clamp((t-p.d)/1.7,0,1);if(t<p.d)continue;const e=1-(1-u)**2,k=smooth(run.time,run.time-.6,t),y=FL+.02+Math.abs(Math.cos(u*Math.PI*3.5))*(1-u)**1.4*1.5;c.stuff.put('die',mix(p.from[0],p.to[0],e),y+p.s*.5,mix(p.from[1],p.to[1],e),{yaw:p.w,rx:(1-e)*9+p.n[0]*Math.PI/2,rz:(1-e)*7+p.n[1]*Math.PI/2,s:p.s*k,c:p.c})}crowd(c,3,[DO.cheer,DO.argue],t,run.time-.6);if(t>3&&t<6)c.bubble('dice','WE ONLY PLAY FOR FUN HERE.',[2,FL+2,-1.15])}};
  },
  // Chinatown Rooftop and Shanghai Midnight: the lanterns come loose and go where they always wanted to go
  lanterns(c,run){
    const b=c.box,l=Array.from({length:Math.max(8,c.bitsOf(26))},(_,i)=>{const [x,z]=beside(c,.3,1.1);return {x,z,d:c.rnd(0,3.4),v:c.rnd(.32,.55),p:c.rnd(0,9),s:c.rnd(.8,1.25),c:i%3?[.95,.16,.14]:[1,.66,.2]}});
    return {step(dt,t){c.sfx('chime',{gap:3.2,k:.35});c.look(0,.35,0,4.8,.16)},draw(v,t){for(const [i,p] of l.entries()){const u=t-p.d;if(u<0)continue;const y=FL+.25+u*p.v,k=smooth(0,.5,u)*smooth(b.top+.1,b.top-.5,y)*smooth(run.time,run.time-1.2,t);if(k<=0)continue;const x=p.x+Math.sin(u*.8+p.p)*.14,z=p.z+Math.cos(u*.6+p.p)*.14,f=clear(v,x,y,z);if(f<=0)continue;c.stuff.put('lantern',x,y,z,{yaw:p.p+u*.3,rx:.06*Math.sin(u+p.p),s:p.s*k*f,c:p.c});if(i<10)v.halo(x,y+.14,z,.42*k*p.s,[1,.5,.2],.34*k)}crowd(c,3,[DO.stand,DO.cheer],t,run.time-.5)}};
  },
  // Glass Reef and Underwater Laboratory: a school that has no idea what glass is for
  fish(c,run){
    const n=Math.max(8,c.bitsOf(34)),l=Array.from({length:n},(_,i)=>({u:i/n*.55+c.rnd(-.02,.02),g:c.rnd(.35,1.15),y:c.rnd(-.25,1.1),p:c.rnd(0,9),s:c.rnd(.55,1.1),c:c.pick([[1,.5,.1],[1,.82,.15],[.2,.6,1],[.95,.3,.45],[.35,.9,.7]])}));let big=-.12;const air=pour(c,20,.3,8.6,()=>{const [x,z]=c.spot();return ['ball',[x,FL+.1,z],[0,.5,0],{size:c.rnd(.012,.035),r:.01,g:-.7,drag:.5,flutter:.25,life:3.4,bounce:0,c:[.72,.92,1]}]});
    return {step(dt,t){air(dt,t);for(const p of l)p.u+=dt*.075;big+=dt*.06;c.mood='water';c.moodK=.22*bump(t,.1,run.time);c.sfx('pops',{gap:1,n:5,k:.35});c.look(0,.15,0,4.6,.2)},draw(v,t){const k=bump(t,.1,run.time);for(const p of l){const [x,z,w]=c.ring(p.u,p.g);c.stuff.put('fish',x,p.y+Math.sin(t*1.3+p.p)*.1,z,{yaw:w+.22*Math.sin(t*7+p.p),s:p.s*k,c:p.c})}const [x,z,w]=c.ring(big,1),y=.55+Math.sin(t*.9)*.08;c.stuff.put('fish',x,y,z,{yaw:w+.1*Math.sin(t*3),s:4.2*k,c:[.5,.66,.86]});const q=t<4?'IS THE CUE BALL AN EGG?':'DO YOU EVEN SWIM?';if(t>1&&t<8&&Math.floor(t)%4!==3)c.bubble('fish',q,[x,y+.45,z])}};
  },
  // Level 188: every window opens an eye
  eyes(c,run){
    const l=Array.from({length:c.calm?8:Math.max(9,c.bitsOf(24))},()=>{const [x,z]=beside(c,.5,1.4);return {x,z,y:c.rnd(-.1,1.3),d:c.rnd(.1,2.6),p:c.rnd(0,9),s:c.rnd(.1,.24)}});
    return {step(dt,t){c.sfx('squelch',{gap:1.5,k:.25});c.sfx('hover',{gap:.9,k:.35});c.dim*=mix(1,c.aiming?.8:.55,bump(t,.2,run.time));c.look(0,.25,0,4.7,.16)},draw(v,t){const s=c.sim,cue=s.on(0)?[s.x[0],0,s.z[0]]:[0,0,0],near=!c.aiming;for(const p of l){const wink=Math.sin(t*1.1+p.p*3)>.965?.15:1,k=smooth(p.d,p.d+.3,t)*smooth(run.time-p.d*.2,run.time-.4-p.d*.2,t)*wink*clear(v,p.x,p.y,p.z);if(k<=0)continue;const q=near&&Math.sin(t*.7+p.p)>-.2?v.eye:cue,dx=q[0]-p.x,dy=q[1]-p.y,dz=q[2]-p.z;c.stuff.put('eye',p.x,p.y,p.z,{yaw:Math.atan2(dx,dz),rx:-Math.atan2(dy,Math.hypot(dx,dz)),s:p.s*k})}}};
  }
};
