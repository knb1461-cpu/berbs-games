// Chaos events, part 2: everything with people, skeletons and a tiger. All of them are cartoon figures without names, and however hard
// somebody is thrown through the air, they get up and walk away.
import {clamp,mix,Q,TAU,smooth} from '../math.js';
import {EX,EZ} from '../model.js';
import {DO} from '../crowd.js';
import {SPEECH} from './config.js';
import {FL,RAINBOW} from './stuff.js';
import {yawQ} from './ground.js';
import {walk,scared,PAINT} from './street.js';

// People who are thrown: they tumble, lie there for a moment, get up, and leave
class Dolls{
  constructor(c){this.c=c;this.l=[]}
  throw(x,z,vx,vy,vz,o={}){this.l.push({x,y:FL+.1,z,vx,vy,vz,rx:0,yaw:Math.atan2(vx,vz),p:Math.random(),t:0,down:-1,...o})}
  step(dt){for(const d of this.l){d.t+=dt;if(d.down<0){d.vy-=7.5*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;d.rx+=dt*7;const low=this.c.onTable(d.x,d.z)?.06:FL;if(d.y<low&&d.vy<0){if(low>FL){d.y=low;d.vy=2.2;d.vx*=1.2;d.vz*=1.2;this.c.jolt(.012)}else{d.y=FL;d.down=0;this.c.dust(d.x,FL+.05,d.z,4);this.c.sfx('tap',{gap:.1})}}}else d.down+=dt}}
  draw(st){for(const d of this.l){if(d.down<0)st.person(d.x,d.y+.3,d.z,d.yaw,DO.bones,d.p,{rx:d.rx});else{const k=smooth(.7,1.3,d.down),w=Math.max(0,d.down-1.4),s=smooth(4.2,3.4,d.down);if(s>0)st.person(d.x+Math.sin(d.yaw)*w*.9,d.y+.12*(1-k),d.z+Math.cos(d.yaw)*w*.9,d.yaw,w?DO.walk:DO.stand,d.p,{rx:-Math.PI/2*(1-k),s})}}}
}
// Many people who come in from the edges, do something, and leave again
// clear: nobody stands close to this place, or between it and the table
function mob(c,n,T,{acts,face=true,keep=.42,words=null,clear=null,size=1}={}){
  const close=(x,z)=>{if(!clear)return false;const k=clamp((x*clear[0]+z*clear[1])/(clear[0]**2+clear[1]**2),0,1.3);return Math.hypot(x-clear[0]*k,z-clear[1]*k)<1.15};
  const b=c.box,N=c.people(n),l=[];for(let i=0;i<N;i++){let x,z,k=0;do{x=c.rnd(b.x0+.15,b.x1-.15);z=c.rnd(b.z0+.15,b.z1-.15)}while((Math.abs(x)<EX+keep&&Math.abs(z)<EZ+keep||close(x,z))&&++k<40);if(k>=40)continue;const e=Math.random()<.5,fx=e?(x<0?b.x0-.3:b.x1+.3):x+c.rnd(-1,1),fz=e?z+c.rnd(-1,1):z<0?b.z0-.3:b.z1+.3;l.push({x,z,fx,fz,p:Math.random(),d:Math.random()*2.2,a:c.pick(acts),s:size*(.88+Math.random()*.24),y:face?Math.atan2(-x,-z)+c.rnd(-.5,.5):c.rnd(0,TAU)})}
  return {l,draw(st,t){for(const p of l){const i=smooth(p.d,p.d+1.5,t),o=smooth(T-2+p.d*.3,T-.5+p.d*.2,t),k=i*(1-o);if(k<=0)continue;const moving=k<.99;st.person(mix(p.fx,p.x,k),FL,mix(p.fz,p.z,k),moving?Math.atan2(p.x-p.fx,p.z-p.fz)+(o>0?Math.PI:0):p.y,moving?DO.run:p.a,p.p,{s:p.s})}if(words)l.slice(0,3).forEach((p,i)=>{const w=t-2.5-i*2.3;if(w>0&&w<2.4)c.bubble('mob'+i,words[i%words.length],[p.x,FL+2.05*size,p.z])})}};
}
const flashes=(c,l,t,o)=>{for(const p of l)if(Math.sin(t*(3.1+p.p*2)+p.p*40)>(c.calm?.995:.975)){c.v.halo(p.x+Math.sin(p.yaw)*.45,FL+1.7,p.z+Math.cos(p.yaw)*.45,.42,[.95,.98,1],.85);c.sfx('flash',{gap:.3,k:.4})}};

export const people={
  // 2. Hundreds of people who have no idea what this is
  crowd(c,run){const m=mob(c,300,run.time,{acts:[DO.dance,DO.cheer,DO.argue,DO.film,DO.dance],words:['IS THIS THE LINE?','I DO NOT EVEN PLAY POOL.','WHO IS WINNING? WHAT?']}),d=jammed(c,8);c.sfx('feet');return {step(dt,t){c.sfx(t<3?'feet':'murmur',{gap:.5});if(Math.random()<dt*.35)c.sfx('cheer',{k:.5,gap:2});c.look(0,-.3,0,5,.5);d.step(dt,t)},draw(v,t){m.draw(c.stuff,t);d.draw(v,t,run.time)}}},
  hallway(c,run){const s=c.side(1),n=c.people(70),b=Math.min(1.5,s.deep-.3),l=Array.from({length:n},(_,i)=>({u:Math.random(),d:i%2?1:-1,o:c.rnd(.45,b),p:Math.random(),v:.045+Math.random()*.05})),m=mob(c,90,run.time,{acts:[DO.argue,DO.dance,DO.stand]});return {step(dt){for(const p of l)p.u=((p.u+p.v*p.d*dt)%1+1)%1;c.sfx('murmur',{gap:.6})},draw(v,t){const k=smooth(0,1,t)*smooth(run.time,run.time-1,t)+.001;for(const p of l){const [x,z]=s.at(p.o,mix(s.from,s.to,p.u));c.stuff.person(x,FL,z,s.along+(p.d>0?0:Math.PI),DO.walk,p.p,{s:k})}m.draw(c.stuff,t);const q=s.at(1,0);if(t>3&&t<6)c.bubble('hall','EXCUSE ME. I LIVE HERE.',[q[0],FL+2.1,q[1]])}}},
  pit(c,run){const m=mob(c,280,run.time,{acts:[DO.dance,DO.cheer,DO.cheer,DO.film],words:['ONE MORE SONG!','PLAY THE ONE WITH THE CUE!']});return {step(dt,t){c.sfx('cheer',{gap:2.4,k:.6});c.look(0,-.2,0,5,.42)},draw(v,t){m.draw(c.stuff,t);for(const p of m.l)if(p.a===DO.film&&t>p.d+1.6&&t<run.time-2)v.halo(p.x+Math.sin(p.y)*.4,FL+1.62,p.z+Math.cos(p.y)*.4,.07,[.8,.9,1],.8)}}},
  squeeze(c,run){const m=mob(c,210,run.time,{acts:[DO.dance,DO.argue,DO.film,DO.stand],keep:.3,size:.92,words:['NICE MONITORS.','IS THAT A REAL CONCORDE?','MY ELBOW IS IN A DRAWER.']});return {step(dt,t){c.sfx('murmur',{gap:.5});if(Math.random()<dt*.5)c.jolt(.01);c.look(0,-.3,0,4,.6)},draw(v,t){m.draw(c.stuff,t)}}},
  // Backrooms: they walk, stop, turn around, and walk again
  lost(c,run){
    const b=c.box,n=c.people(170),l=Array.from({length:n},()=>{const [x,z]=c.spot();return {x,z,y:c.rnd(0,TAU),p:Math.random(),w:0}}),say=['HAVE YOU SEEN A DOOR?','IT HUMS. WHY DOES IT HUM?','WE TURNED LEFT FOR NINE DAYS.'];
    return {step(dt){c.sfx('murmur',{gap:.9,k:.6});for(const p of l){p.w-=dt;if(p.w<0){p.w=.8+Math.random()*2.6;p.stop=Math.random()<.3;p.y+=c.rnd(-1.7,1.7)}if(p.stop)continue;const x=p.x+Math.sin(p.y)*dt*.85,z=p.z+Math.cos(p.y)*dt*.85;if(x<b.x0||x>b.x1||z<b.z0||z>b.z1||Math.abs(x)<EX+.3&&Math.abs(z)<EZ+.3){p.y+=Math.PI*.7;continue}p.x=x;p.z=z}},
      draw(v,t){const q=run.time;l.forEach((p,i)=>{const k=smooth(i/n*2.5,i/n*2.5+.6,t)*smooth(q,q-1,t);if(k>0)c.stuff.person(p.x,FL,p.z,p.y,p.stop?DO.stand:DO.walk,p.p,{s:k});if(i<3&&t>2+i*3&&t<4.6+i*3)c.bubble('lost'+i,say[i],[p.x,FL+2,p.z])})}};
  },
  // 3. A celebrity nobody has heard of, with guards and photographers
  celebrity(c){
    const s=c.side(1.4),st=c.stuff,o=Math.min(1.25,s.deep-.5),photo=Array.from({length:Math.min(22,c.people(15))},(_,i)=>{const a=(i%2?1:-1)*(1+(i>>1)%4*.34),w=s.at(o-.35+(i>>3)*.45+(i%3)*.06,a);return {x:w[0],z:w[1],a,p:Math.random(),yaw:0}});
    const at=t=>{const k=t<3.4?smooth(0,3.4,t)*.5:t<8.2?.5:.5+smooth(8.2,11.6,t)*.5;return s.at(o+.25,mix(s.from-.2,s.to+.2,k))};
    return {
      step(dt,t){const p=at(t);c.look(p[0],-.2,p[1],3.9,.27);c.sfx('murmur',{gap:.8,k:.6});if(t<.1||Math.abs(t-3.6)<.03)c.sfx('cheer',{gap:1,k:.8})},
      draw(v,t){const p=at(t),go=t<3.4||t>8.2,f=go?s.along:s.yaw,k=smooth(0,.4,t)*smooth(12,11.5,t)+.001;st.person(p[0],FL,p[1],f,go?DO.walk:t<6?DO.cheer:DO.dance,.2,{c:[1,.78,.16],wear:['shades'],s:1.04*k});for(const [a,b] of [[-.55,-.3],[.55,-.3],[-.5,.38],[.5,.38]]){const q=[p[0]+s.tx*a+s.nx*b,p[1]+s.tz*a+s.nz*b];st.person(q[0],FL,q[1],f,go?DO.walk:DO.stand,.4+a*.1,{kind:'suit',c:[.07,.07,.09],wear:['shades'],s:1.08*k})}
        for(const q of photo){q.yaw=Math.atan2(p[0]-q.x,p[1]-q.z);st.person(q.x,FL,q.z,q.yaw,DO.film,q.p,{wear:['camera'],s:k})}flashes(c,photo,t);if(t>3.6&&t<8)c.bubble('celeb',t<5.6?'I AM BASICALLY A POOL PLAYER NOW.':'LINK IN MY FOREHEAD.',[p[0],FL+2.15,p[1]])}
    };
  },
  // 5. A tiger jumps onto the table, over it, and away
  tiger(c){
    const cat=c.mode.cat;if(!cat||!cat.ready)return null;const d=c.chance(.5)?1:-1,run=scared(c,c.people(14),[0,0],6.5),b=c.box,back=Math.max(b.z0+.45,-EZ-.95),v=3.9,x0=-5.4;let roar=false,n=0;
    return {
      step(dt,t){const X=(t-.5)*v+x0;c.look(0,.1,0,4.3,.26);if(!roar&&t>.25){roar=true;c.sfx('roar');c.shake(.5)}if(Math.abs(X)<EX&&t<4)c.sfx('paw',{gap:.13,n:n++,x:X*d});if(X>-EX-.1&&!this.on){this.on=true;c.shake(.6);c.jolt(.045);c.dust(-EX*d,.06,0,10)}if(X>EX+.9&&!this.off){this.off=true;c.shake(.4);c.dust((EX+.9)*d,FL+.05,0,12)}if(t>5&&!this.r2){this.r2=true;c.sfx('roar',{k:.6})}},
      draw(w,t){const X=(t-.5)*v+x0,a=Math.abs(X),lift=mix(FL,0,smooth(EX+1.15,EX+.12,a))+.22*Math.sin(Math.PI*clamp((a-EX-.1)/1.05,0,1))*(a<EX+1.15?1:0);if(t>.4&&X<5.6)cat.draw(w,t,{from:.5,x0,v,dir:d,y:lift});else if(t>3.5)cat.draw(w,t,{from:3.6,x0,v,dir:-d,y:FL,z:back});run(c.stuff,t)}
    };
  },
  // 6. Skeletons play tag around the table
  skeletons(c){
    const st=c.stuff,n=Math.min(44,Math.max(7,c.bitsOf(26))),l=Array.from({length:n},(_,i)=>({u:i/n,g:.5+Math.random()*.6,p:Math.random(),d:i%5===0}));let u=0;
    return {step(dt,t){u+=dt*.06;c.sfx('bones',{gap:.16,n:Math.floor(t*7),k:.55});if(Math.random()<dt*.5){const p=c.ring(Math.random(),.7);c.sfx('boing',{k:.5});c.fly('ball',5,[p[0],FL+1.2,p[1]],{up:2,out:1.2,r:.035,c:[.95,.92,.84],life:3})}c.look(0,-.3,0,4.7,.4)},
      draw(v,t){const s=smooth(0,.5,t)*smooth(11,10.3,t)+.001;for(const p of l){const [x,z,y]=c.ring(u+p.u+Math.sin(t*.8+p.p*9)*.012,p.g);st.person(x,FL+Math.abs(Math.sin(t*8+p.p*9))*.08,z,p.d?y+t*5:y,DO.bones,p.p,{kind:'skeleton',s})}if(t>2&&t<5)c.bubble('skel','RATTLE RATTLE',(q=>[q[0],FL+2,q[1]])(c.ring(u+l[0].u,l[0].g)))}};
  },
  // 10. Somebody vacuums. Very thoroughly.
  vacuum(c){
    const st=c.stuff;let u=Math.random(),full=false;for(let i=0;i<c.bitsOf(46);i++){const p=c.ring(Math.random(),c.rnd(.35,1.1));c.swarm.add('ball',p[0],FL+1.5+Math.random(),p[1],0,0,0,{r:.032,c:RAINBOW[i%8],life:12,bounce:.3})}
    return {
      step(dt,t){u+=dt*.055*(full?0:1);const p=c.ring(u,.72);c.look(p[0]*.8,-.1,p[1]*.8,4.4,.34);const h=[p[0]+Math.sin(p[2])*1.05,p[1]+Math.cos(p[2])*1.05];if(t<8.2){c.sfx('hover',{gap:.42,k:.7});c.pull=q=>{const dx=h[0]-q.x,dz=h[1]-q.z,d=Math.hypot(dx,dz);if(q.y<-.2&&d<1.1){q.still=0;q.vx+=dx/d*.5;q.vz+=dz/d*.5;if(d<.2){q.t=q.life;c.sfx('suck',{gap:.2,k:.5})}}}}else if(!full){full=true;c.sfx('blast');c.poof(p[0],FL+.4,p[1],1);c.fly('ball',90,[p[0],FL+.5,p[1]],{up:4.4,out:2.6,r:.032,life:4,color:i=>RAINBOW[i%8]})}},
      draw(v,t){const p=c.ring(u,.72),s=smooth(0,.5,t)*smooth(11,10.4,t)+.001,x=p[0]+Math.sin(p[2])*.45,z=p[1]+Math.cos(p[2])*.45,g=1+(t<8.2?Math.sin(t*26)*.02+t*.05:0);st.person(p[0],FL,p[1],p[2],full?DO.stand:DO.carry,.63,{c:[.95,.55,.15],s,wear:['cap'],wc:[.2,.3,.6]});st.one('vac',x,FL,z,yawQ(p[2]),s*g,{uTint:[.85,.2,.2,1]});st.span('cable',[x,FL+.3,z],[p[0]+Math.sin(p[2])*1.3,FL+.06,p[1]+Math.cos(p[2])*1.3],.035*s);if(full&&t<10.4)c.bubble('vac','Every single time.',[p[0],FL+2,p[1]])}
    };
  },
  // 13. A band that marches. It was not booked.
  band(c){
    const st=c.stuff,rows=Math.max(3,Math.min(9,Math.round(c.people(24)/3))),l=[];for(let i=0;i<rows;i++)for(const o of [-.38,0,.38])l.push({i,o,drum:i%3===1,p:(i%2)*.5+.1});let u=Math.random(),bar=-1;
    return {step(dt,t){u+=dt*.035;c.app.radio.soft(.08,.5);const b=Math.floor(t/2);if(b!==bar&&t<12.2){bar=b;c.sfx('march',{bar:b,gap:1})}c.look(0,-.3,0,4.7,.36);c.shake(dt*.3)},
      draw(v,t){const s=smooth(0,.6,t)*smooth(13,12.3,t)+.001;for(const p of l){const [x,z,y]=c.ring(u-p.i*.032,.85+p.o);st.person(x,FL,z,y,p.drum?DO.carry:DO.film,p.p,{c:[.82,.1,.14],s,wear:['shako',p.drum?'drum':'horn'],wc:p.drum?[1,1,1]:[1,1,1]});if(p.i===0&&p.o===0){st.person(x+Math.sin(y)*.8,FL,z+Math.cos(y)*.8,y,DO.cheer,.1,{c:[1,1,1],wear:['shako'],s:s*1.06})}}}};
  },
  // 16. Somebody throws their cue into the ceiling
  rage(c){
    const s=c.side(1),st=c.stuff,p=s.at(.62,c.rnd(-.7,.7)),top=Math.min(c.box.top+.25,2.9),who=c.mode.match?c.mode.match.names[1]:'Somebody',out=c.spot();let a=0;
    return {step(dt,t){c.look(p[0],.35,p[1],3.9,.16);if(t>1.1&&!a){a=1;c.sfx('whoosh');c.sfx('gasp')}if(t>1.5&&a===1){a=2;c.sfx('clunk');c.dust(p[0],top,p[1],20,[.9,.88,.84,.55]);c.shake(.4);c.fly('brick',7,[p[0],top-.05,p[1]],{up:.2,out:.7,size:.6,r:.03,life:3,c:[1.3,1.9,2.2]})}if(t>5.6&&a===2){a=3;c.sfx('clack',{n:9})}},
      draw(v,t){const w=walk([[2.6,...p],[6.6,...out]],t),arm=t<1.1;st.person(w[0],FL,w[1],t<2.6?s.yaw:w[2],t<1.1?DO.argue:t<2.6?DO.cheer:DO.walk,.47,{c:[.2,.3,.75],s:smooth(0,.3,t)*smooth(7,6.6,t)+.001});
        const y=arm?FL+1:t<1.5?mix(FL+1.5,top-1.2,(t-1.1)/.4):t<5.3?top-1.25:Math.max(FL+.03,top-1.25-(t-5.3)**2*5),lie=smooth(5.5,5.75,t),sw=t>1.5&&t<2.4?Math.sin((t-1.5)*40)*.05*(2.4-t):0;st.span('stick',[p[0]+.28,y,p[1]],[p[0]+.28+sw+(arm?.2:0)+lie*1.3,y+1.4*(1-lie)+.01,p[1]+(arm?.15:0)],.026*smooth(7,6.7,t)+.0001);if(t>.2&&t<4.6)c.bubble('rage',t<1.1?'THE TABLE IS TILTED!':t<2.7?'THE CEILING IS TILTED!':`${who} has left the chat.`,[w[0],FL+2,w[1]])}};
  },
  // 21. Basketball, for some reason
  sport(c){
    const s=c.side(1.7),st=c.stuff,o=Math.min(1.7,s.deep-.55),hoop=s.at(o,0),team=Array.from({length:6},(_,i)=>{const w=s.at(.45+(i%3)*.32,(i-2.5)*.66);return {x:w[0],z:w[1],p:(i+.3)/6.5}}),rim=[hoop[0]-s.nx*.22,FL+2.1,hoop[1]-s.nz*.22];let n=-1,points=24;const H=1.15;
    return {
      step(dt,t){c.look(hoop[0]*.8,0,hoop[1]*.8,4.5,.2);const i=Math.floor((t-.8)/H);if(i!==n&&i>=0&&t<10.2){if(n>=0&&n%3===2){points+=8;c.sfx('swish');c.sfx('cheer',{k:.8,gap:.5});c.party(...rim,40)}else c.sfx('dribble');n=i}if(t<.1)c.sfx('whistle',{gap:1})},
      draw(v,t){const q=yawQ(s.yaw),k=smooth(0,.6,t)*smooth(11,10.4,t)+.001;st.one('hoop',hoop[0],FL,hoop[1],q,k);st.board('sport'+points,(g,w,h)=>{g.fillStyle='#0c0f16';g.fillRect(0,0,w,h);g.fillStyle='#ffb02e';g.textAlign='center';g.font=`800 ${h*.4}px sans-serif`;g.fillText(`HOME ${points}`,w*.28,h*.64);g.fillStyle='#ff4f6d';g.fillText('AWAY Z',w*.73,h*.64)},hoop[0]+s.nx*.1,FL+2.62,hoop[1]+s.nz*.1,q,1.3*k,.34*k,{px:256,glow:1.3});
        const i=Math.max(0,n),f=clamp((t-.8)/H-i,0,1),a=team[(i*5)%6],shot=i%3===2,b=shot?rim:team[((i+1)*5)%6],A=[a.x,FL+1.5,a.z],B=shot?rim:[b.x,FL+1.5,b.z],fall=shot&&f>.72?(f-.72)*4:0,m=shot?Math.min(1,f/.72):f;if(t>.8&&t<10.3)st.put('basket',mix(A[0],B[0],m),mix(A[1],B[1],m)+Math.sin(m*Math.PI)*(shot?.95:.45)-fall*.9,mix(A[2],B[2],m),{s:.12,rx:t*7,yaw:t*3});for(const [j,p] of team.entries())st.person(p.x,FL,p.z,Math.atan2(hoop[0]-p.x,hoop[1]-p.z)+(shot?0:.6),shot&&f<.3&&p===a?DO.cheer:j%2?DO.run:DO.argue,p.p,{c:j%2?[.95,.35,.1]:[.15,.45,.95],s:k})}
    };
  },
  // 22. One door, forty people
  jam(c,run){const d=jammed(c,44,true);return {step(dt,t){d.step(dt,t);c.look(d.at[0],-.2,d.at[1],4,.28)},draw(v,t){d.draw(v,t,run.time)}}},
  // 28. A judge looks into the legality of the last shot
  court(c){
    const s=c.side(1.5),st=c.stuff,o=Math.min(1.75,s.deep-.5),J=s.at(o,0),B=s.at(o-.32,0),law=[s.at(.55,-1),s.at(.55,1)],jury=Array.from({length:Math.min(14,c.people(10))},(_,i)=>{const w=s.at(.95+(i%2)*.42,(i<7?-1:1)*(1.75+(Math.floor(i/2)%4)*.4));return {x:w[0],z:w[1],p:Math.random()}}),say=[...SPEECH.court].sort(()=>Math.random()-.5),end=c.pick(SPEECH.verdict);let done=false;
    return {
      step(dt,t){c.look(J[0]*.9,-.1,J[1]*.9,4.1,.22);c.sfx('murmur',{gap:1,k:.5});if(t<.2)c.sfx('gavel',{gap:1});if(!done&&t>9.6){done=true;c.sfx('gavel',{gap:.5});c.shout(end,{small:'The court has decided',time:3});c.sfx('gasp')}},
      draw(v,t){const k=smooth(0,.5,t)*smooth(13,12.4,t)+.001,q=yawQ(s.yaw),hit=t<.9||t>9.5&&t<10.4?Math.abs(Math.sin(t*12)):0;st.one('bench',B[0],FL,B[1],q,k);st.person(J[0],FL+.34*k,J[1],s.yaw,t>9.5?DO.argue:DO.stand,.5,{kind:'suit',c:[.06,.06,.08],wear:['wig'],s:k});const g=[B[0]+s.tx*.55,B[1]+s.tz*.55];st.one('gavel',g[0],FL+1.14*k,g[1],Q.mul(q,Q.axis(1,0,0,-.4-hit*1.1)),1.15*k);
        law.forEach((w,i)=>st.person(w[0],FL,w[1],Math.atan2(law[1-i][0]-w[0],law[1-i][1]-w[1])+(i?-.4:.4),DO.argue,.25+i*.5,{kind:'suit',c:i?[.25,.2,.35]:[.3,.3,.34],s:k}));for(const p of jury)st.person(p.x,FL,p.z,s.yaw,t>9.6?DO.cheer:DO.stand,p.p,{s:k*.96});
        const i=Math.floor((t-.9)/2.15);if(i>=0&&i<4&&t<9.5){const w=i%2?law[1]:i===0?law[0]:[J[0],J[1]];c.bubble('court',say[i],[w[0],FL+(i%2||i===0?2:2.35),w[1]])}}
    };
  },
  staff(c){
    const s=c.side(1.2),st=c.stuff,n=Math.min(11,c.people(8));return {step(dt,t){c.sfx('groove',{gap:1.98,bar:Math.floor(t/2)});c.app.radio.soft(.12,.5);c.look(...(w=>[w[0],-.3,w[1]])(s.at(.9,0)),4.1,.28)},
      draw(v,t){const k=smooth(0,.5,t)*smooth(11,10.4,t)+.001;for(let i=0;i<n;i++){const [x,z]=s.at(Math.min(1.05,s.deep-.3)+Math.sin(t*2)*.12,(i-(n-1)/2)*.58+Math.sin(t*1.25)*.35);st.person(x,FL,z,s.yaw+Math.sin(t*2.5)*.3,DO.dance,.3,{c:[.85,.14,.18],wear:['cap','apron'],wc:[1,1,1],s:k})}}};
  },
  // Mall: they stand there. They stood somewhere else a moment ago.
  mannequins(c){
    const st=c.stuff,l=Array.from({length:Math.min(20,c.people(13))},()=>{const [x,z]=c.spot();return {x,z,y:0,p:Math.random()}});let next=2,blink=9;const step=()=>{blink=0;c.sfx('creak',{k:.5});for(const p of l){const d=Math.hypot(p.x,p.z),k=c.onTable(p.x*.8,p.z*.8)||Math.abs(p.x)<EX+.6&&Math.abs(p.z)<EZ+.6?1:.84;p.x*=k;p.z*=k;p.y=Math.atan2(c.v.eye[0]-p.x,c.v.eye[2]-p.z)}};
    return {step(dt,t){blink+=dt;next-=dt*(c.aiming?1.6:1);if(next<0&&t<11.5){next=2.1;step()}c.dim*=1-.72*smooth(.32,.0,blink)},draw(v,t){const k=smooth(0,.3,t)*smooth(13,12.6,t)+.001;for(const p of l)st.person(p.x,FL,p.z,p.y,DO.stand,p.p,{kind:'manny',s:k})}};
  },
  // Backrooms: something very tall would like to play
  entity(c){
    const s=c.side(1.1),st=c.stuff,a=s.at(Math.min(s.deep,2.8),1.4),b=s.at(.42,.25),say=SPEECH.entity;
    return {step(dt,t){c.look(b[0]*.9,.52,b[1]*.9,4.9,.13);c.dim*=mix(1,.62,smooth(0,1.5,t)*smooth(12,10.5,t));c.mood='dark';c.moodK=.55*smooth(0,1.5,t)*smooth(12,10.5,t);if(Math.abs(t-6.6)<.04)c.sfx('tap',{gap:1});if(Math.abs(t-7.2)<.04)c.sfx('aww',{gap:1});if(Math.random()<dt*.5)c.sfx('creak',{k:.35,gap:1.5})},
      draw(v,t){const w=walk([[.2,...a],[3.4,...b],[9,...b],[12,...a]],t),low=smooth(3.8,4.8,t)*smooth(8,7.2,t),aim=t>4.6&&t<7.4,push=t>6&&t<6.7?Math.sin((t-6)/.35*Math.PI/2)*.16:aim?Math.sin(t*3)*.03:0;st.person(w[0],FL,w[1],w[3]?w[2]:s.yaw,w[3]?DO.walk:aim?DO.film:DO.stand,.05,{kind:'entity',rx:low*.34,s:1.28});if(t>3.2&&t<8.6){const h=[w[0]-s.nx*(.5*low)+s.tx*.2,mix(FL+1.35,.22,low),w[1]-s.nz*(.5*low)+s.tz*.2];st.span('stick',[h[0]+s.nx*(.8-push),h[1]+.18*low+(1-low)*-.9,h[2]+s.nz*(.8-push)],[h[0]-s.nx*(.45+push),h[1]-.1*low+(1-low)*.5,h[2]-s.nz*(.45+push)],.024)}
        const i=t<3.4?-1:t<4.6?0:t<6?1:t<7?2:t<8.4?3:t<10.4?4:-1;if(i>=0)c.bubble('entity',say[i],[w[0],FL+2.75-low*.5,w[1]],'low')}};
  }
};
// A door frame with people stuck in it. burst: in the end they all come through at once
function jammed(c,n,burst=false){
  const s=c.side(1.6),st=c.stuff,o=Math.min(1.9,s.deep-.25),at=s.at(o,burst?0:s.to*.55),off=burst?0:s.to*.55,N=Math.min(70,c.people(n,5)),dolls=new Dolls(c),l=Array.from({length:N},(_,i)=>{const r=Math.sqrt(i/N)*1.5,a=c.rnd(-1,1);return {b:i<5?c.rnd(-.25,.35):.25+r*.9,a:i<5?(i-2)*.2:a*(.35+r*.6),p:Math.random(),d:Math.random()*1.5,y:c.rnd(-.5,.5)}});let out=false;
  return {at,step(dt,t){if(burst){c.sfx('murmur',{gap:.5});if(Math.random()<dt*.7)c.sfx('honk',{f:c.rnd(300,700),k:.4,gap:.5});if(t<7&&Math.random()<dt*1.2)c.shake(.2);if(!out&&t>7){out=true;c.sfx('blast');c.sfx('boing');c.shake(.8);c.jolt(.03);c.poof(at[0],FL+1,at[1],1);l.forEach((p,i)=>{if(i<26){const k=c.rnd(1.6,3.8),e=c.rnd(-2.2,2.2);dolls.throw(at[0],at[1],-s.nx*k+s.tx*e,c.rnd(3.2,5.6),-s.nz*k+s.tz*e)}})}}dolls.step(dt)},
    draw(v,t,T){const k=smooth(0,.4,t)*smooth(T,T-.5,t)+.001,q=yawQ(s.yaw);st.put('frame',at[0],FL,at[1],{yaw:s.yaw,s:k});if(!out)for(const p of l){const i=smooth(p.d,p.d+1.1,t),w=s.at(o+p.b+(1-i)*1.4+Math.sin(t*9+p.p*20)*.02,off+p.a+Math.sin(t*7+p.p*30)*.03);if(i>0)st.person(w[0],FL,w[1],s.yaw+p.y,i<1?DO.run:p.p<.5?DO.argue:DO.cheer,p.p,{s:i*k})}dolls.draw(st);if(burst&&t>1.5&&t<6.8)c.bubble('jam',['AFTER YOU.','NO, AFTER YOU.','I INSIST.','SOMEBODY HAS A SOFA.'][Math.floor((t-1.5)/1.4)%4],[at[0]-s.nx*.1,FL+2.3,at[1]-s.nz*.1])}};
}
export {mob,flashes,Dolls};
