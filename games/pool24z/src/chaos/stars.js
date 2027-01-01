// Chaos events, part 4: the three big guests of China Mode and their smaller versions on single maps. All of them are cartoons. Every
// sentence is made up for this game, and every voice is the same babble of a few tones: nobody is recorded or imitated.
import {clamp,mix,Q,smooth} from '../math.js';
import {RAIL_TOP} from '../model.js';
import {POCKETS} from '../table.js';
import {DO} from '../crowd.js';
import {SPEECH} from './config.js';
import {FL,RAINBOW} from './stuff.js';
import {yawQ} from './ground.js';
import {drawMouth,speak} from './mouth.js';
import {mob,flashes} from './people.js';
import {walk} from './street.js';
import {big,bump,beams} from './things.js';

const PASTEL=[[1,.82,.88],[1,.96,.86],[.72,.9,1],[.8,1,.84],[.55,.36,.26]],shuffle=l=>[...l].sort(()=>Math.random()-.5);
// Somebody says sentences one after the other. The mouth moves as long as the babble goes on.
export class Talk{
  constructor(c,f=140,gap=.9){this.c=c;this.f=f;this.gap=gap;this.t=99;this.n=0;this.text=''}
  say(text,o={}){if(!text)return;this.text=text;this.t=0;this.n=clamp(Math.round(text.replace(/[^A-Za-z0-9]/g,'').length/3),2,18);this.c.noise.talk(this.n,{f:this.f,...o})}
  step(dt){this.t+=dt}
  get long(){return this.n/7.2+this.gap}
  get quiet(){return this.t>this.long}
  get open(){return speak(this.t,this.n)}
  get words(){return this.t<this.long?this.text:''}
}
const facing=(c,x,y,z,k=1)=>{const e=c.v.eye,a=Math.atan2(e[0]-x,e[2]-z)*k,b=Math.atan2(e[1]-y,Math.hypot(e[0]-x,e[2]-z));return Q.mul(yawQ(a),Q.axis(1,0,0,-b*.55))};

// 31. A very big black outfit, sunglasses, a stage made of nothing, and a theory about pool
function takeover(c,run,{lines=SPEECH.kanye,seat=null,floor=true}={}){
  const s=c.side(1.6),st=c.stuff,o=Math.min(1.35,s.deep-.5),T=run.time,P=seat||s.at(o,0),yaw=seat?0:s.yaw,talk=new Talk(c,112,1),say=shuffle(lines).slice(0,3),win=c.chance(.5),from=s.at(o,s.to+.4),out=s.at(o,s.from-.4),crowd=c.people(50)?mob(c,50,T,{acts:[DO.cheer,DO.dance,DO.film,DO.cheer],keep:.5,clear:P}):{l:[],draw(){}},photo=Array.from({length:Math.min(12,c.people(8))},(_,i)=>{const a=(i%2?1:-1)*(1.3+(i>>1)%3*.36),w=seat?[P[0]+a,P[1]+.5+(i>>2)*.35]:s.at(o-.3+(i>>2)*.3,a),x=w[0],z=w[1];return {x,z,p:Math.random(),yaw:Math.atan2(P[0]-x,P[1]-z)}});
  const e=c.v.eye,goal=POCKETS.slice().sort((a,b)=>Math.hypot(a.x-e[0],a.z-e[2])-Math.hypot(b.x-e[0],b.z-e[2]))[0],hand=[P[0]-s.nx*.5,FL+1.12,P[1]-s.nz*.5];let n=0,shot=0,done=false;
  const ball=t=>{const k=clamp((t-9.3)/1.35,0,1);return [mix(hand[0],goal.x,k),mix(hand[1],win?-.02:RAIL_TOP+.05,k)+Math.sin(k*Math.PI)*.75,mix(hand[2],goal.z,k),k]};
  return {
    react(kind){if(run.t<8&&talk.t>.8){talk.say(kind==='hit'?'YOU LEARNED THAT FROM ME. YOU ARE WELCOME.':'I WOULD HAVE MADE THAT. I WOULD HAVE MADE IT ART.')}},
    step(dt,t){
      talk.step(dt);const k=bump(t,1.6,T-.6);if(floor){c.dim*=mix(1,c.aiming?.85:.5,k);c.app.radio.soft(.12,.5);if(t>1.6&&t<T-1.5)c.sfx('stage',{gap:1.96,bar:Math.floor(t/2)})}c.look(P[0]*.9,.42,P[1]*.9,t>9?4.9:4.3,.15);
      if(n<3&&t>2.3&&t<8&&talk.quiet)talk.say(say[n++]);if(t>8.3&&!shot){shot=1;talk.say('WATCH THE POCKET. IT WILL MOVE. NOT ME.');c.sfx('gasp')}
      if(shot===1&&t>9.3){shot=2;c.sfx('clack',{n:2,long:.03});c.sfx('whoosh')}if(shot===2&&t>10.65){shot=3;if(win){c.sfx('clunk');c.sfx('cheer',{gap:.4});c.party(goal.x,.2,goal.z,70);talk.say(c.pick(SPEECH.kanyeHit))}else{c.sfx('clunk');c.sfx('aww',{gap:.4});c.swarm.add('ball',goal.x,RAIL_TOP+.06,goal.z,Math.sign(goal.x||1)*1.5,2.6,Math.sign(goal.z)*1.7,{r:.05,c:[.95,.85,.2],life:3,bounce:.6});talk.say(c.pick(SPEECH.kanyeMiss))}}
      if(!done&&t>T-2.4){done=true;talk.say(SPEECH.kanyeBye[0])}
    },
    // The balls that float behind the stage are real pool balls, only much too big
    more(d,i){const t=run.t,k=bump(t,1.8,T-.7);if(floor&&k>0)for(let j=0;j<6;j++){const w=s.at(Math.min(s.deep-.3,o+.75),(j-2.5)*.78),y=.35+Math.sin(j*2.3)*.5+Math.sin(t*.8+j)*.14;i=big(d,i,w[0],mix(FL-.5,y,k),w[1],(.2+.07*(j%3))*Math.max(.01,k),Q.mul(yawQ(s.yaw+Math.sin(t*.4+j)*.6),Q.axis(1,0,0,-.9+Math.sin(t*.5+j)*.3)),[8,1,14,3,10,6][j])}if(t>8.4&&t<10.66){const b=t<9.3?[...hand,0]:ball(t);i=big(d,i,b[0],b[1],b[2],.055,Q.axis(1,0,0,-t*9),9)}return i},
    draw(v,t){
      const k=bump(t,1.5,T-.8);if(floor)st.one('round',P[0],FL+.02,P[1],undefined,[1.15*k+.001,.11*k+.001,1.15*k+.001],{uTint:[.92,.92,.94,1]});if(floor){const w=s.at(Math.min(s.deep-.12,o+1.05),0);st.one('sun',w[0],FL+1.5,w[1],yawQ(s.yaw),1.28*k+.001)}const up=floor?.11*k:0;
      let x=P[0],z=P[1],y=yaw,act=seat?DO.sit:talk.words?DO.argue:DO.stand,here=1;if(!seat){const w=walk([[0,...from],[1.9,...P],[T-2,...P],[T,...out]],t);x=w[0];z=w[1];if(w[3]){y=w[2];act=DO.walk}}else here=bump(t,.1,T-.1);if(t>8.3&&t<9.5)act=DO.film;if(shot===3&&t<T-2.2&&win)act=DO.cheer;
      st.person(x,FL+up+(seat?.06:0),z,y,act,.5,{kind:'star',s:here*1.05+.001,c:[1,1,1]});if(t>8.3&&t<9.9){const q=t>9.2?.16:0,h=[x-s.nx*.1+s.tx*.28,FL+up+1.14,z-s.nz*.1+s.tz*.28];st.span('stick',[h[0]-s.nx*(.45+q),h[1],h[2]-s.nz*(.45+q)],[h[0]+s.nx*(.75-q),h[1]+.1,h[2]+s.nz*(.75-q)],.026)}
      if(talk.words)c.bubble('kanye',talk.words,[x,FL+up+2.12,z],'loud');for(const [i,a] of [[0,-.85],[1,.85]]){const g=[x+(seat?a:s.tx*a),z+(seat?.3:s.tz*a)];st.person(g[0],FL,g[1],y,act===DO.walk?DO.walk:DO.stand,.3+i*.4,{kind:'suit',c:[.06,.06,.08],wear:['shades'],s:here*1.09+.001})}
      const q=bump(t,.6,T-.3)+.001;for(const p of photo)st.person(p.x,FL,p.z,p.yaw,DO.film,p.p,{wear:['camera'],s:q});flashes(c,photo,t);crowd.draw(st,t);
    },
    glass(v){if(floor)beams(c,v,run.t*.7,4,bump(run.t,1.6,T-.8)*1.5,i=>{const w=s.at(o*.9,(i-1.5)*.9);return [w[0],Math.min(2.9,c.box.top-.05),w[1]]})}
  };
}

// 32. A restaurant where the wall was
function restaurant(c,run){
  const s=c.side(1.6),st=c.stuff,o=Math.min(1.8,s.deep-.45),T=run.time,C=s.at(o,0),talk=new Talk(c,190,1),n=Math.max(3,Math.min(7,c.people(5))),q=yawQ(s.yaw);let k1=0,line=0;
  return {
    step(dt,t){
      talk.step(dt);c.look(C[0]*.8,.42,C[1]*.8,4.9,.17);if(t>.8&&t<T-.9)c.skin='icecream';if(k1===0&&t>.1){k1=1;c.sfx('rumble');c.sfx('ding');c.shake(.5);c.dust(C[0],FL+.1,C[1],26,[1,.9,.92,.5],2)}
      if(line===0&&t>1.6){line=1;talk.say(SPEECH.dq[0])}if(line===1&&t>4.6){line=2;talk.say(SPEECH.dq[2])}if(line===2&&t>7.4){line=3;talk.say(SPEECH.dq[1])}if(line===3&&t>9.6){line=4;talk.say(SPEECH.dq[3]);c.sfx('error')}
      if(t>1.4&&t<9&&Math.random()<dt*2.6){const w=s.at(o-.4,c.rnd(-1.4,1.4));c.sfx('boing',{gap:.4,k:.5});c.swarm.add('cone',w[0],FL+1.2,w[1],-s.nx*c.rnd(1,3)+s.tx*c.rnd(-1.5,1.5),c.rnd(2.4,4),-s.nz*c.rnd(1,3)+s.tz*c.rnd(-1.5,1.5),{size:1.15,r:.05,life:4,c:c.pick(PASTEL),bounce:.3})}
      if(t>9.6&&t<12.8){c.sfx('machine',{gap:.24});c.sfx('squelch',{gap:.3});c.shake(dt*2);if(Math.random()<dt*c.bitsOf(40)){const a=c.chance(.5)?-1.1:-.35,w=s.at(o-.35,a*(s.nx?1:1));c.swarm.add('blob',w[0],FL+1.35,w[1],-s.nx*c.rnd(1.5,4.6)+s.tx*c.rnd(-2,2),c.rnd(1.4,4.2),-s.nz*c.rnd(1.5,4.6)+s.tz*c.rnd(-2,2),{size:c.rnd(.03,.08),r:.04,c:c.pick(PASTEL),life:4,bounce:.15})}}else if(t<9.6)c.sfx('machine',{gap:2.2,k:.5})
    },
    draw(v,t){
      const up=smooth(0,1.2,t)*smooth(T,T-1.2,t),y=FL-2.7*(1-up),bad=t>9.6&&t<12.8?Math.sin(t*53)*.012:0;st.one('counter',C[0]+bad,y,C[1],q);st.board('dq',(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#d2232a';g.beginPath();g.roundRect(w*.03,h*.07,w*.94,h*.86,h*.2);g.fill();g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font=`800 ${h*.5}px sans-serif`;g.fillText('DQ',w*.2,h*.53);g.font=`700 ${h*.2}px sans-serif`;g.fillText('NOW OWNS',w*.65,h*.38);g.fillText('THIS TABLE',w*.65,h*.66)},C[0]-s.nx*.05,y+2.3,C[1]-s.nz*.05,q,3.2,.72,{glow:1.5});
      for(let i=0;i<n;i++){const a=(i-(n-1)/2)*.62,w=s.at(o+(i%2?.48:-.62),a),act=t>9.6&&t<12.8?DO.run:i%3===0?DO.carry:i%3===1?DO.dance:DO.cheer;st.person(w[0],y,w[1],s.yaw+(act===DO.run?Math.sin(t*3+i)*1.4:0),act,i/7,{c:[.85,.14,.18],wear:['cap','apron'],wc:[1,1,1],s:up*.98+.001})}
      // The cup that is turned upside down to show that nothing falls out
      const f=t<5?0:t<5.8?smooth(5,5.8,t):t<8.2?1:1-smooth(8.2,9,t),w=s.at(o-1.15>.35?o-1.15:.35,1.35);st.put('cup',w[0],y+.05+f*1.66*1.05,w[1],{yaw:s.yaw,rx:f*Math.PI,s:2.05*up+.001});if(t>6.2&&t<8)c.bubble('cup','NOT ONE DROP. PROBABLY GLUE.',[w[0],FL+2.1,w[1]]);if(talk.words)c.bubble('dq',talk.words,[C[0]-s.tx*.6,FL+2.1,C[1]-s.tz*.6],'red');
    }
  };
}

// 33. It floats, it follows the cue ball, and it has an opinion about every shot
function mouth(c,run,{size=1.45,places=null,lines=SPEECH.mouth,spit=true,many=false,pitch=.16}={}){
  const s=c.side(1.3),o=Math.min(1.15,s.deep-.25),T=run.time,talk=new Talk(c,92,.8),say=shuffle(lines);let n=0,along=0,scream=0,smile=.35,next=4.5,puff=0,P=[0,1,0];
  const small=Array.from({length:many||c.level>1.6?4:0},(_,i)=>({a:i*1.57,f:i*.37}));
  const one=(v,x,y,z,z0,k=0,tilt=0,yaw=null)=>{const a=scream>0?Math.min(1,.5+scream):puff>0?.45:speak(talk.t-k,talk.n),w=scream>0?.1:puff>0?-.8:Math.sin(talk.t*9+k*7)*.35*(talk.words?1:0);drawMouth(v,x,y,z,Q.mul(yaw===null?facing(c,x,y,z):yawQ(yaw),Q.axis(0,0,1,Math.sin(run.t*1.3+k*9)*.07+tilt)),z0,{open:a,wide:w,smile:scream>0?-.7:smile+.15*Math.sin(run.t*.9+k)})};
  return {
    react(kind){if(kind==='miss'){scream=1;smile=-.3;talk.say(c.pick(SPEECH.mouthMiss));c.sfx('roar',{k:.35});c.shake(.5)}else{smile=.9;talk.say(c.pick(SPEECH.mouthHit));c.sfx('gulp')}},
    step(dt,t){
      talk.step(dt);scream=Math.max(0,scream-dt*.9);puff=Math.max(0,puff-dt);const sim=c.sim,x=sim.on(0)?sim.x[0]:0,z=sim.on(0)?sim.z[0]:0;along=mix(along,clamp((s.tx*x+s.tz*z)*.85,-1,1),1-Math.exp(-2.2*dt));const w=s.at(o,along),k=bump(t,.1,T-.1);P=[w[0],mix(-1.9,.98+Math.sin(t*1.1)*.07,k),w[1]];
      if(t>1.2&&t<T-2&&talk.quiet&&scream<=0)talk.say(say[n++%say.length]);if(!places)c.look(P[0]*.9,.35,P[2]*.9,4,.2);else c.look((places[0][0]+places[places.length-1][0])/2,places[0][1]-.2,places[0][2]+.4,3.6,pitch);
      next-=dt;if(spit&&next<0&&t<T-1.5){next=c.rnd(2.6,4.2);puff=.5;const at=places?c.pick(places):P,e=c.v.eye,a=Math.atan2(e[0]-at[0],e[2]-at[2]);c.sfx('squelch');c.sfx('pops',{n:5,long:.2});c.fly('ball',14,at,{up:1.6,out:.8,spread:.1,dir:[Math.sin(a)*2.6,.6,Math.cos(a)*2.6],r:.03,life:4,color:i=>RAINBOW[i%8]})}
    },
    draw(v,t){
      const k=bump(t,.1,T-.1);if(places)for(const [i,p] of places.entries()){one(v,p[0],p[1],p[2],(p[3]||size)*k+.001,i*.06,0,p[4]??null);if(p[5])c.stuff.board('dark',(g,w,h)=>{const q=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w*.6);q.addColorStop(0,'#3a0714');q.addColorStop(1,'#0c0206');g.fillStyle=q;g.fillRect(0,0,w,h)},p[0]-Math.sin(p[4])*.085,p[1],p[2]-Math.cos(p[4])*.085,yawQ(p[4]),p[5]*k+.001,p[6]*k+.001,{px:64})}else{one(v,...P,size*(.3+.7*k));v.halo(P[0],P[1],P[2]-.0,1.6,[1,.35,.4],.16*k)}
      for(const m of small){const a=m.a+t*.7,x=P[0]+Math.cos(a)*1.5,y=P[1]+.25+Math.sin(a*1.7)*.45,z=P[2]+Math.sin(a)*.5+(s.nz*-.3);one(v,x,y,z,.42*k+.001,m.f)}
      if(talk.words){const p=places?places[Math.floor(n%places.length)]:P;c.bubble('mouth',talk.words,[p[0],p[1]+(places?.34:size*.36),p[2]],'loud')}
    }
  };
}
export const stars={
  kanye:(c,run)=>takeover(c,run),
  kanye0:(c,run)=>takeover(c,run,{lines:['THIS CARPET. NOBODY DRY THIS CARPET.','SIX HUNDRED MILLION SQUARE MILES AND ONE WALLPAPER. THAT IS FOCUS.','THE LIGHTS HUM IN B FLAT. I RESPECT THAT.','I AM NOT LOST. THE EXIT IS LOST.'],floor:true}),
  gamerkanye:(c,run)=>takeover(c,run,{seat:[-2.6,-3.75],floor:false,lines:['CHAT, IS THIS REAL? IS THIS FELT?','WHO PUT FOUR MONITORS HERE? I NEED FIVE.','I JUST WON A GAME THAT WAS NOT RUNNING.','THIS CHAIR HAS MORE BUTTONS THAN I HAVE PLANS.']}),
  dq:restaurant,
  mouth:(c,run)=>mouth(c,run),
  // Dairy Queen: a row of mouths that waits for its order
  mouths(c,run){const s=c.side(1.2),o=Math.min(1.1,s.deep-.25);return mouth(c,run,{places:[-1.5,-.5,.5,1.5].map((a,i)=>{const w=s.at(o,a);return [w[0],.55+(i%2)*.4,w[1],.72]}),lines:['TWO CONES. NO. NINE CONES.','IS THE 2-BALL VANILLA?','EXTRA SPRINKLES ON THE CUE BALL, PLEASE.','WE HAVE BEEN OPEN ALL DAY.']})},
  // Backrooms: the wallpaper moves, and then it talks
  wallmouth(c,run){const s=c.side(1),w=s.at(Math.min(s.deep-.12,2.6),0),at=[w[0],.35,w[1],Math.min(2.4,1.5+s.deep*.25),s.yaw];const m=mouth(c,run,{places:[at],lines:['EXCUSE ME. ARE YOU THE PLUMBER?','I HAVE BEEN WALLPAPER SINCE 1988.','THE CARPET TOLD ME EVERYTHING.','ONE SMALL BLIZZARD, PLEASE. TO GO. I CANNOT GO.']}),draw=m.draw;m.draw=(v,t)=>{const k=bump(t,0,run.time);c.stuff.one('round',at[0]+s.nx*.2,at[1],at[2]+s.nz*.2,yawQ(s.yaw),[.8*at[3]*k+.001,.44*at[3]*k+.001,.2],{uTint:[.72,.6,.28,1]});draw(v,t)};return m},
  // Kristoff's Room: one on each monitor
  monitormouth(c,run){return mouth(c,run,{spit:false,pitch:.34,places:[[-2.75,.29,-4.76,.6,0,.84,.47],[-1.88,.27,-4.69,.5,-.42,.68,.42],[-3.44,.41,-4.69,.3,.4,.38,.68],[-2.75,.79,-4.84,.52,0,.86,.37]],lines:['YOUR FRAME RATE TASTES LIKE SIXTY.','WE ARE FOUR MOUTHS. WE SHARE ONE MOUSE.','CLOSE THE TAB. I DARE YOU.','THIS MEETING COULD HAVE BEEN A BANK SHOT.']})},
  icecream(c){let n=0;return {step(dt,t){if(t<6.6){n+=dt*c.bitsOf(26);c.sfx('squelch',{gap:.35,k:.5});c.sfx('machine',{gap:.7,k:.4});const b=c.box;while(n>1){n--;const a=c.chance(.5)?-1:1;c.swarm.add(c.chance(.4)?'cone':'blob',a*b.x1*.9,c.rnd(.2,1.1),c.rnd(b.z0,b.z1)*.8,-a*c.rnd(2,6),c.rnd(2,4.4),c.rnd(-1.5,1.5),{size:null,r:.05,life:3.6,c:c.pick(PASTEL),bounce:.2});const p=c.swarm.list[c.swarm.list.length-1];if(p)p.size=p.kind==='cone'?1.1:c.rnd(.03,.075)}}}}}
};
