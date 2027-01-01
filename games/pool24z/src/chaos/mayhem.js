// China Mode: a full match of eight-ball while everything else goes wrong. The match, the referee and the computer are those of Normal
// (normal.js). This file lets the ChaosEventManager loose on it and keeps it fair: events never take the last ball of a group, never the
// cue ball, and what the 8 does in an earthquake does not count against anybody. So every match can be finished.
import {clamp,mix,deg,smooth} from '../math.js';
import {POCKETS,respot} from '../table.js';
import {Match,facts} from '../rules.js';
import {Normal} from '../normal.js';
import {payNormal} from '../save.js';
import {PAY} from '../data.js';
import {DO} from '../crowd.js';
import {ChaosEventManager} from './manager.js';
import {STAGES,MEMES,COMBOS,GOOD,BAD,ERRORS,event} from './config.js';
import {Ground,yawQ} from './ground.js';
import {FL} from './stuff.js';
import {street} from './street.js';
import {people} from './people.js';
import {things} from './things.js';
import {stars} from './stars.js';
import {local} from './local.js';
import {dropMouth,parkour} from './mouth.js';
import {Cat} from './cat.js';

export const MAKERS={...street,...people,...things,...stars,...local};
// What somebody gets for seeing an event that came by itself
const BADGE={car:'traffic',crowd:'people',hallway:'people',squeeze:'people',pit:'people',tiger:'tiger',skeletons:'skeletons',noclip:'noclip',kanye:'poolout',kanye0:'poolout',gamerkanye:'poolout',dqbrainrot:'dq',zerog:'zerog',brainrot:'brainrot',glitch:'reality',merge:'reality',concorde:'concorde',mouth:'mouth',mouths:'mouth',silence:'silence',wallmouth:'mouth',monitormouth:'mouth'};

export class Mayhem extends Normal{
  constructor(app,o={}){
    super(app,o,'china');const self=this,m=this.match;this.g=new Ground(this);
    this.chaos=new ChaosEventManager({level:()=>this.chaosSet.level,quality:()=>app.view.level,get room(){return app.room.id},people:()=>this.chaosSet.npcs&&this.chaosSet.crowd>0,horror:()=>!!this.chaosSet.horror,on:()=>this.chaosSet.events,
      make:(def,run)=>{const f=MAKERS[def.id];return f?f(self.g,run):null},started:r=>self.started(r),ended:r=>self.ended(r),broke:(def,e)=>console.error('pool24z: event '+def.id,e)},{seed:(m.seed^0x5eed)>>>0});
    this.chaos.guests();this.chaos.plan=this.chaos.plan.filter(p=>p.turn>m.shots);this.holding=null;this.force=null;this.armedAt=-1;this.heldAt=o.resume&&!o.resume.match.next?m.shots:-1;this.watched=0;this.slowT=0;this.zoomT=0;this.zoomIn=0;this.memeT=6;this.errT=14;this.gagT=9;this.fans=[];this.tvT=0;this.lampUp=0;this.skin=null;this.focusing=false;this.wantShot=null;this.cat=new Cat(app.view);this.stageOld=1;this.progress(true);
  }
  get chaosSet(){return this.app.more.chaos}
  get cinema(){return this.chaosSet.cinema&&this.app.cam.motion}

  // ── hooks of Normal ──
  payFor(o){return payNormal(o,PAY.china)}
  rack(){super.rack();this.armedAt=this.heldAt=-1}
  changed(){if(!this.gone){this.store();this.progress()}}
  found(id){this.app.achieve&&this.app.achieve(id)}

  // ── a turn ──
  // Between two shots: guests that are due, and now and then something happens to the table itself
  turn(){
    const m=this.match;if(this.gone)return;this.watched=0;if(!this.chaos){super.turn();return}
    if(!m.offer&&!m.breaking&&m.shots!==this.heldAt){
      this.heldAt=m.shots;for(const id of this.chaos.due(m.rack?99:m.shots))this.chaos.start(id);
      const e=this.wantHold?event(this.wantHold):this.chaos.hold(),how=this.wantHold?{remote:true}:{};this.wantHold=null;if(e&&this.hold(e,how))return;
    }
    super.turn();
  }
  hold(e,how={}){const r=this.chaos.start(e,how);if(!r)return false;this.holding=r;this.mine=false;this.play.phase='off';this.brain=null;this.say(`${e.name}. Space skips it.`,'',3);return true}
  skip(){const r=this.holding;if(r)this.chaos.end(r,'skipped')}
  tick(dt){if(!this.mine&&this.brain&&this.cinema&&this.g.focus&&!this.set.fast&&this.watched<3.2){this.watched+=dt;return}super.tick(dt)}   // the computer also wants to see this

  // ── the physics of one shot ──
  beforeShot(){
    const m=this.match,c=this.chaos;this.armedAt=m.shots;this.slowAt=c.level>0&&c.stage>1&&this.app.cam.motion&&this.chaosSet.events&&Math.random()<.16*c.level?.25+Math.random()*.5:0;if(this.play.sim.fx)return;
    const e=this.wantShot?event(this.wantShot):m.breaking?null:c.shot(),how=this.wantShot?{remote:true}:{};this.wantShot=null;if(e&&c.start(e,how))this.say(`${e.name}! The 8 is safe during this shot.`,'',3.5);
  }
  arm(f){this.force=f;this.play.sim.fx=f;return f}
  disarm(f){if(this.force!==f)return;if(this.play.phase==='roll'||this.play.phase==='stroke')return;this.calmDown()}
  calmDown(){this.force=null;this.play.sim.fx=null}

  settled(log,shot,film){
    const m=this.match,y=this.play,c=this.chaos,g=this.g,forced=!!this.force,who=m.turn;this.calmDown();let back=false;
    // In a shot with changed physics nobody loses the rack because of the 8: it goes back onto the table
    if(forced&&log.some(e=>e.type==='pot'&&e.a===8)&&!m.breaking){const t=new Match(JSON.parse(JSON.stringify(m.save()))).judge(log,shot.pocket);if(t.win>=0&&t.win!==who){log=log.filter(e=>!(e.a===8&&e.type==='pot'));y.put(8,...respot(y.sim,8));back=true}}
    const f=facts(log);super.settled(log,shot,film);if(who===0&&m.winner===0&&f.pots.some(p=>p.ball===8))this.found('final8');this.progress();if(back)this.say('The 8 does not count in an event like this. It goes back.','',4);
    if(c.level<=0||!this.chaosSet.events)return;const own=f.pots.filter(p=>p.ball!==8).length,good=m.turn===who&&own>0;
    for(const p of f.pots){const h=POCKETS[p.pocket];if(h)g.party(h.x,.1,h.z,26+24*c.level)}if(own>1)g.shout(COMBOS[Math.min(own,COMBOS.length-1)],{tone:'combo',time:1.8});
    for(const r of c.active)if(r.it.react)r.it.react(good?'hit':'miss');if(Math.random()<.22*c.level&&own<2)g.shout(g.pick(good?GOOD:f.scratch||!f.first?BAD:['']),{time:2});
  }
  // Which stage is it? Says so when a new one begins
  progress(quietly=false){
    const m=this.match,c=this.chaos;if(!c)return;const s=c.progress({down:m.down.length,shots:m.shots,eight:m.onEight(0)||m.onEight(1)});
    if(!quietly&&s>this.stageOld&&c.level>0&&this.chaosSet.events){this.g.shout(STAGES[s].toUpperCase(),{small:`Stage ${s}`,tone:'stage',time:2.8});this.g.sfx(s>4?'drop':'horns',{k:.6});if(s===5&&!this.final){this.final=true;this.later(1.6,()=>{if(!this.done)this.chaos.start('brainrot',{forced:true})})}}
    this.stageOld=s;
  }
  finish(r){
    const won=r.win===0,c=this.chaos,g=this.g;if(this.holding)this.skip();this.ending=true;super.finish(r);if(c.level>0&&this.chaosSet.events){for(const h of POCKETS)g.party(h.x,.1,h.z,won?80:20);g.sfx(won?'fanfare':'aww');if(won&&c.level>=2)this.found('maxchaos')}
  }
  // Called by Normal once the rack has been paid
  booked(pay){if(pay.paid){this.app.save.data.stats.china++;this.app.track('chinaMatch',1)}}
  nextRack(){this.chaos.clear('next');this.g.clear();this.final=this.ending=false;this.stageOld=1;super.nextRack();this.progress(true)}

  // ── events ──
  started(r){
    const d=r.def,how=r.how,m=this.app.more,own=!how.remote&&how.counts!==false;if(!how.quiet&&d.say.length)this.g.shout(this.g.pick(d.say),{small:d.n?`Chaos event ${d.n}`:''});
    if(own){m.seen[d.id]=(m.seen[d.id]||0)+1;this.app.count&&this.app.count('events');if(BADGE[d.id])this.found(BADGE[d.id])}
  }
  ended(r){
    if(this.holding===r){this.holding=null;if(!this.gone&&!this.done)this.later(.12,()=>{this.progress();super.turn()})}
  }
  // The Chaos Remote: somebody wants to see this event now. It does not count for achievements. DQ Brainrot calls the three guests,
  // and the rest follows by itself.
  remote(id){
    const e=event(id),y=this.play;if(!e)return false;if(id==='dqbrainrot'){this.dqb=false;for(const k of ['kanye','dq','mouth'])if(!this.chaos.has(k))this.remote(k);return true}   // the three guests, and the rest follows
    if(e.kind==='shot'){this.wantShot=id;this.say(`${e.name} comes with the next shot.`,'good',3);return true}
    if(e.kind==='hold'){if(this.holding)return false;if(this.mine&&(y.phase==='aim'||y.phase==='place')){if(y.phase==='place')y.put(0,...y.spot);this.heldAt=this.match.shots;return this.hold(e,{remote:true})}this.wantHold=id;this.heldAt=-1;this.say(`${e.name} comes before the next shot.`,'good',3);return true}
    const why=this.chaos.refuse(e,{forced:true});if(why.startsWith('tag')||why.startsWith('not'))this.chaos.stop(why.split(' ').pop());return !!this.chaos.start(e,{remote:true});
  }

  // ── time ──
  update(dt){
    if(this.reel){this.g.over.box.hidden=true;super.update(dt);return}this.g.over.box.hidden=false;const g=this.g,c=this.chaos,y=this.play;if(!this.cat.ready&&this.began>2&&!(y.phase==='roll'))this.cat.grow(3);
    g.reset();if(y.phase==='stroke'&&this.armedAt!==this.match.shots)this.beforeShot();c.step(dt,{quietly:!!this.holding||!!this.done||this.ending||this.match.breaking&&this.began<4});g.step(dt);
    if(!this.dqb&&c.has('kanye')&&c.has('dq')&&c.has('mouth')){this.dqb=true;c.start('dqbrainrot',c.active.some(a=>a.how.remote)?{remote:true}:{})}this.season(dt);
    let slow=g.slow;if(y.phase==='roll'&&this.slowAt&&y.t>this.slowAt){this.slowAt=0;this.slowT=1.3}if(this.slowT>0){this.slowT-=dt;slow*=.34}super.update(dt*slow);
  }
  // Small things between the events: captions, fake errors, a zoom, money, people who dance along
  season(dt){
    const g=this.g,c=this.chaos,s=this.chaosSet,l=s.events?c.level:0;this.zoomT=Math.max(0,this.zoomT-dt);if(l<=0||this.done||this.match.breaking)return;const wild=l*(.45+.22*c.stage);
    if((this.memeT-=dt*wild)<0){this.memeT=g.rnd(7,15);if(s.memes)g.over.meme(g.pick(MEMES),{aiming:g.aiming});if(g.chance(.45))g.sfx(g.pick(['boing','pops','squeak','ding','gulp','whistle','airhorn']),{k:.3})}
    if(c.stage>2&&(this.errT-=dt*l)<0){this.errT=g.rnd(18,38);if(s.memes){g.over.error(g.pick(ERRORS));g.sfx('error',{k:.4})}}
    if(c.stage>1&&(this.gagT-=dt*l)<0){this.gagT=g.rnd(10,22);const b=g.box,x=g.rnd(b.x0,b.x1)*.7,z=b.z0*.75;[()=>{g.party(x,.9,z,60);g.sfx('pops')},()=>g.fly('bill',16,[x,1.4,z],{up:1.5,out:1.5,g:3,drag:2.2,flutter:.6,bounce:0,flat:true,size:1.2,r:.01,life:5}),()=>{g.poof(x,.2,z,.8)},()=>{if(!g.aiming&&!g.calm)this.zoomT=.55;g.sfx('whoosh',{k:.4})},()=>g.fly('beach',1,[x,1.5,z],{up:1,out:2.4,size:.24,r:.24,life:7,g:5,bounce:.8})][Math.floor(Math.random()*5)]()}
    const want=s.npcs&&s.animations>0?Math.min(26,g.people(2+4*c.stage,0)):0;if(this.fans.length<want&&Math.random()<dt*3){const [x,z]=g.spot();this.fans.push({x,z,p:Math.random(),k:0,a:g.pick([DO.dance,DO.dance,DO.cheer,DO.stand,DO.argue])})}
  }

  // ── the picture ──
  get watching(){const y=this.play;return !!this.g.focus&&this.cinema&&!this.done&&(!!this.holding||!this.mine&&(y.phase==='off'||y.phase==='place'))}
  goal(){
    const c=this.app.cam;if(!this.watching||!c.now){this.focusing=false;const o=super.goal();if(this.zoomT>0&&this.camera!=='top')o.dist*=.8;return o}
    if(!this.focusing){this.focusing=true;this.focusYaw=c.now.yaw;if(c.now.pitch>1)this.focusYaw=.3}const f=this.g.focus,t=this.app.view.time;return {t:f.at,yaw:this.focusYaw+Math.sin(t*.35)*.1,pitch:f.pitch,dist:f.dist*(c.h>c.w?1.3:1),fov:deg(42)};
  }
  speed(){return this.watching?2.4:super.speed()}
  dressScene(o,sim){
    const g=this.g,l=g.lift,at=o.at,more=o.more,solid=o.solid,glass=o.glass,v=this.app.view,runs=this.chaos.active;for(const r of runs)if(r.it.tick)r.it.tick(r.t);
    const up=g.sway||this.watching?1.9:0;this.lampUp=mix(this.lampUp,up,.16);if(this.lampUp>.01||v.lampSwing[2])v.lampSwing[2]=this.lampUp>.01?this.lampUp:0;v.dim=mix(v.dim||1,g.dim,.14);if(g.skin!==this.skin){this.skin=g.skin;v.setBalls(g.skin||this.gear.balls)}
    return {...o,at:(i,p)=>{at(i,p);p[0]+=l[i*3];p[1]+=l[i*3+1];p[2]+=l[i*3+2];return p},sway:g.sway,twins:g.twins,rooms:g.rooms,more:(d,n)=>{if(more)n=more(d,n);for(const r of runs)if(r.it.more)n=r.it.more(d,n);return Math.min(40,g.copies(d,n))},solid:w=>{solid&&solid(w);this.paintAll(w)},glass:w=>{glass&&glass(w);for(const r of runs)if(r.it.glass)r.it.glass(w,r.t)}};
  }
  paintAll(v){
    const g=this.g,st=g.stuff,c=this.chaos;st.begin();for(const r of c.active.slice())if(r.it.draw)try{r.it.draw(v,r.t)}catch(e){console.error('pool24z: event '+r.def.id,e);c.end(r,'broke')}
    const crowded=c.active.some(r=>r.def.tags.includes('crowd')||r.def.tags.includes('floor'))||!this.chaosSet.npcs||!this.chaosSet.events;for(const f of this.fans){f.k=clamp(f.k+(crowded?-.05:.03),0,1);if(f.k>0)st.person(f.x,FL,f.z,Math.atan2(-f.x,-f.z),f.a,f.p,{s:f.k*(.9+f.p*.2)})}
    g.swarm.draw(st);if(c.stage>1&&this.chaosSet.animations>0&&c.level>0&&this.chaosSet.events)this.screens(v);st.flush();v.flats.stamp=(v.flats.stamp||0)+1;const o=g.over;o.sweep();o.tone(g.mood,g.moodK);o.lines(g.vhs&&!g.calm);
  }
  // Two televisions come down from the ceiling and show somebody who runs over roofs
  screens(v){
    const g=this.g,b=g.box,st=g.stuff;this.tvT=Math.min(1,this.tvT+.02);const k=smooth(0,1,this.tvT),y=mix(3.4,Math.min(1.5,b.top-.5),k),z=Math.max(b.z0+.3,-3.2),X=Math.min(2.1,b.x1-.7);this.frameN=(this.frameN||0)+1;
    for(const [i,x] of [[0,-X],[1,X]]){const q=yawQ(Math.atan2(-x,2.6)*.6);st.one('tv',x,y,z,q);const live=(this.frameN+i*3)%6===0||!st.boards.has('tv'+i);st.board('tv'+i,(c,w,h)=>parkour(c,w,h,v.time+i*40,i),x+Math.sin(Math.atan2(-x,2.6)*.6)*.006,y,z+.006,q,1.04,.58,{px:224,glow:1.25*this.chaosSet.animations,live})}
  }

  // ── around it ──
  cards(){const c=super.cards(),s=this.chaos;if(s&&this.chaosSet.events&&s.level>0){c.mid={...c.mid,cls:'chaos',dots:[1,2,3,4,5].map(i=>i<=s.stage?'on':''),title:`Stage ${s.stage} of 5: ${STAGES[s.stage]}`};if(this.holding)c.mid.text=this.holding.def.name}return c}
  hints(){return this.holding?[[['shoot'],'skip'],[['pause'],'pause']]:super.hints()}
  hud(){const o=super.hud();o.chaos=this.chaosSet.events?Math.round(this.chaos.level*100):0;return o}
  foot(){return this.holding?[['Skip',()=>this.skip(),'main','next']]:super.foot()}
  ownKey(e,k){if(this.holding&&(k===' '||k==='Enter')){if(!e.repeat)this.skip();return true}return false}
  down(p){if(this.holding&&!this.paused){this.skip();return}super.down(p)}
  more(a){
    const s=this.chaosSet,flip=(k,on,off)=>{s[k]=!s[k];this.app.save.write();this.app.sound.play('click');this.say(s[k]?on:off,'',2);return true};
    if(a.id==='chaos'){const r=flip('events','Chaos events on.','Chaos events off. This is almost normal pool.');if(!s.events){this.chaos.clear('off');this.g.clear();this.app.view.dim=1}return r}
    if(a.id==='cinema')return flip('cinema','Cinematic camera on.','Cinematic camera off.');if(a.id==='memes')return flip('memes','Meme captions on.','Meme captions off.');
    if(a.id==='npcs'){const r=flip('npcs','Background people on.','Background people off.');if(!s.npcs)for(const q of this.chaos.active.slice())if(q.def.people)this.chaos.end(q,'off');return r}return super.more?super.more(a):false;
  }
  pauseInfo(){return {...super.pauseInfo(),extra:[['Chaos Remote',p=>this.app.ui.remote({room:this.app.room.id,set:this.chaosSet,seen:this.app.more.seen,can:e=>this.chaos.refuse(e,{forced:true}),back:p.back,start:id=>{p.resume();this.remote(id)}}),'remote']]}}
  places(){return ['china','game']}
  leave(){this.gone=true;this.chaos.clear('left');this.g.free2();this.cat.free();dropMouth(this.app.view);const v=this.app.view;v.lampSwing[2]=0;v.dim=1;v.setBalls(this.gear.balls);super.leave()}
}
