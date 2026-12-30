// China Mode: three breaks, one shot each, and a show after every hit. The real break is what counts as skill. The show is worked
// out from it once. Playing it, skipping it and every replay use the same finished take, so they always end the same.
import {CHINA,GAME} from '../data.js';
import {newSeed} from '../math.js';
import {rack,HEAD,FOOT,R} from '../table.js';
import {Sim} from '../physics.js';
import {payChina} from '../save.js';
import {Session} from '../session.js';
import {fmt} from '../ui.js';
import {BOARD} from './things.js';
import {Guests} from './guests.js';
import {Show,mark} from './show.js';
import {Act} from './act.js';
import {Finale} from './finale.js';
import {ClothPull} from './cloth.js';
import {BigCue} from './bigcue.js';
import {Subway} from './subway.js';
import {Lift} from './lift.js';
import {Wall} from './wall.js';
import {make,takeNow,LEADIN} from './take.js';
import {ChinaRun} from './score.js';
import {liveBar,clearBar,pointsCard,threeBreaks,ShowReel} from './screen.js';
import {equipment,catScan} from './jokes.js';

// The scenes, and the moments of each that are drawn once before the first show, so that nothing has to be prepared in the middle of it
const SCENES={intro:Act,finale:Finale,cloth:ClothPull,cue:BigCue,subway:Subway,lift:Lift,wall:Wall},LOOK={finale:[-.2,1,1.25,1.5,2.5,4.3,5.3,7.4],cloth:[1.5,3.15,3.6,7.05],cue:[1.8,2.98,6.3],subway:[1.9,2.5,4.6],lift:[2.0,2.7,4.4],wall:[1.6,3.0,4.2,6.1]};
export class China extends Session{
  // Everybody who plays a part is made before the first break. That takes a moment, so there is a bar.
  static async prepare(app){
    if(app.cast){if(app.cast.level===app.view.level)return;app.cast.show.free();app.cast.guests.free();app.cast=null}   // other quality: other models
    const ui=app.ui,g=new Guests(app.view),show=new Show(app,g,SCENES),text='Waking up the tiger';let t=performance.now();
    const breathe=async(k,now=false)=>{if(!now&&performance.now()-t<34)return;ui.loading(text,k);await new Promise(r=>setTimeout(r,now?16:0));t=performance.now()},gpu=app.view.gpu,want=show.early(),since=t;app.asleep=true;
    try{
      for(const k of g.make())await breathe(.1+k*.4);let left;while((left=want.filter(p=>!gpu.finished(p)).length)&&performance.now()-since<15000)await breathe(.5+.3*(1-left/want.length),true);
      const s=new Sim();s.put(0,HEAD,.02);for(const b of rack(7))s.put(b.id,b.x,b.z);const cmd={angle:0,power:1,side:0,up:0,pocket:-1},names=Object.keys(LOOK);let n=0;const all=names.reduce((q,k)=>q+LOOK[k].length,0);
      for(const id of names){const k=takeNow(s,cmd,{scene:id,seed:7});for(const _ of show.warm(k,LOOK[id]))await breathe(.8+.2*++n/all)}
      app.cast={guests:g,show,level:app.view.level};
    }finally{app.asleep=false;app.last=performance.now();ui.loaded()}
  }
  constructor(app,{seed=null}={}){
    super(app,'china');const s=app.save.data;this.show=app.cast.show;this.step='aim';this.takes=[];this.work=null;this.take=null;app.gameName=GAME.title;
    this.run=new ChinaRun({seed:seed??newSeed(),first:!s.china.hit,recent:s.china.scenes.slice(),best:s.best.china});s.last={mode:'china'};app.save.write();this.lay();
  }
  ready(){this.turn()}
  resumed(){if(this.step==='after'&&!this.reel)this.card();else if(this.step==='show'&&this.show.playing)this.show.retune()}
  get showing(){return this.show.on}                                     // the show has the picture for itself
  lay(){const q=this.run.rackSeed();this.play.lay([{id:0,x:HEAD,z:0},...rack(q)],q)}

  // ── a break ──
  turn(){
    const r=this.run,y=this.play;this.step='aim';this.work=this.take=null;this.mine=true;this.locked=this.set1=false;this.rested=this.still=null;this.lay();y.turn({hand:false,legal:null,cue:this.gear.cue});y.hand='kitchen';y.angle=0;this.ui.foot.hidden=false;this.app.layout();
    this.say(['Hit the glowing target. You have one shot.','Second break. A new target, one shot.','Last break. Make it count.'][r.round]||'','',5);
  }
  // Called for everything the physics write down. The first entry of a shot is the hit of the cue.
  event(e){if(e.type==='cue'&&this.step==='aim')this.struck()}
  struck(){
    const y=this.play,f=this.film=y.film,r=this.run;this.mine=false;this.step='roll';this.say('');const work=make(f.start,f.cmd,{...r.scene(),goal:r.target,cue:f.cue,steep:f.steep}),first=work.next();
    if(first.done){this.later(1.5,()=>this.missed());return}              // it will never touch the rack
    this.work=work;this.take=first.value;const at=this.take.facts.t0-LEADIN-1e-9;if(y.sim.time>=at)this.begin();else y.until=s=>{if(s.time<at)return false;this.begin();return true};
  }
  // From here on the balls on the table are the balls of the show
  begin(){
    const y=this.play,w=this.show;y.until=null;y.phase='off';y.alpha=0;this.step='show';this.shown=0;this.ui.hud.hidden=this.ui.foot.hidden=true;this.ui.labels([]);this.ui.numbers([]);
    w.speed=1;w.open(this.take,{from:y.sim.time-this.take.facts.t0});w.tune(false);liveBar(this.app,()=>this.skip());this.app.layout();
  }
  // Works on the rest of the show, for so many milliseconds
  build(ms){const end=performance.now()+ms;let r;do r=this.work.next();while(!r.done&&performance.now()<end);if(r.done){this.work=null;this.take=r.value;this.show.swap(r.value)}}
  update(dt){
    if(this.reel){this.reel.update(dt);return}if(this.step!=='show'){super.update(dt);return}
    const w=this.show;this.shown+=dt;if(this.work)this.build(7);w.run(dt);if(this.work&&w.t>=CHINA.realTime-.03)this.build(1e6);this.app.sound.rolling(w.playing?w.rolling():null);if(!w.playing&&!this.work)this.finished();
  }
  skip(){if(this.step!=='show')return;if(this.work)this.build(1e6);const w=this.show;w.seek(w.to);w.playing=false;this.ui.caps.replaceChildren();this.app.sound.play('whoosh',{k:.5});this.finished()}
  // The show is over, played or skipped: here the break is booked, exactly once
  finished(){
    if(this.step!=='show')return;this.step='after';const f=this.take.facts;clearBar(this.app);this.app.sound.rolling(null);this.show.tune('room');this.points=this.book({hit:true,x:f.x,z:f.z,pots:f.pots,scratch:f.scratch});this.takes.push({take:this.take,points:this.points,round:this.run.round,film:this.film});this.card();
  }
  missed(){
    if(this.step!=='roll')return;this.step='miss';const b=this.app.bits,q=this.app.view.spot(FOOT-.05,.12,0);this.book({hit:false});b.chalk(FOOT-R*1.6,.035,0,9,.55,[.62,.76,.9,.6]);this.app.sound.play('paper');this.ui.pop('THE TABLE IS FINE.',q[0],q[1],'fine');this.app.sound.say('A tiny puff of chalk');this.later(2.7,()=>this.next());
  }
  book(b){
    const r=this.run,app=this.app,d=app.save.data,scene=b.hit?this.take.scene:'',j=r.book(b);if(!b.hit)return j;
    d.china.hit=true;d.china.scenes=[...d.china.scenes,scene].slice(-8);app.save.write();app.track('chinaHit',1);if(j.precision>=250)app.track('bull',1);return j;
  }
  next(){if(this.run.over)this.finish();else this.turn()}
  go(){this.ui.close();this.closeShow();this.next()}
  closeShow(){clearBar(this.app);if(this.show.on)this.show.close()}

  // ── points and coins ──
  card(){
    const last=this.run.over;pointsCard(this.ui,{round:this.run.round,of:CHINA.breaks,points:this.points,buttons:[[last?'Results':'Next break',()=>this.go(),'main','next'],['Replay',()=>this.openReel(),'','replay'],['Highlight',()=>this.openReel({clip:true}),'','tall']],key:e=>{if(e.key==='Escape'){this.app.pause();return true}return false}});
  }
  finish(){
    const r=this.run,app=this.app,s=app.save,best=s.data.best.china,record=r.hits>0&&r.score>best;this.done=true;this.step='end';this.paid={...s.pay(r.id,payChina({hits:r.hits,skill:r.skill})),record,best};
    if(this.paid.paid){s.data.stats.china++;if(record)s.data.best.china=r.score}s.write();app.sound.play(record||r.hits===3?'win':r.hits?'coin':'lose');this.results();
  }
  results(){
    const r=this.run,p=this.paid,app=this.app;app.ui.results({over:p.record?'New personal best':null,title:r.hits===3?'Three breaks, three hits':r.hits?`${r.hits} of 3 breaks hit`:'The table is fine',score:fmt(r.score),text:r.hits?`${fmt(r.skill)} of these are skill points. Personal best: ${fmt(Math.max(p.best,r.score))}.`:'No break touched the rack.',extra:threeBreaks(r.breaks),lines:p.lines,total:p.total,paid:p.paid,balance:app.data.coins,pin:app.pinText(),
      buttons:[['Play again',()=>this.restart(),'main','replay'],...(this.takes.length?[['Highlight',()=>this.openReel({clip:true,index:this.strongest()}),'','tall'],['Replays',()=>this.openReel(),'','play']]:[]),['Home',()=>app.leaveTo('home')]]});
  }
  // The break that was worth the most. The giant ball wins if two are equal.
  strongest(){let b=0;this.takes.forEach((t,i)=>{const a=this.takes[b];if(t.points.total>a.points.total||t.points.total===a.points.total&&t.take.scene==='finale')b=i});return b}

  // ── replays: they only look at finished takes ──
  openReel(o={}){
    if(this.reel||!this.takes.length||['show','roll','miss'].includes(this.step))return;const open=!this.ui.screen.hidden;this.app.sound.play('click');this.ui.close();this.was=this.show.on?this.show.take:null;this.reopen=open;this.play.cancel();
    this.reel=new ShowReel(this,this.takes,o);this.ui.hud.hidden=this.ui.foot.hidden=true;this.ui.say('');this.ui.labels([]);this.ui.numbers([]);this.app.layout();
  }
  closeReel(){
    if(!this.reel)return;this.reel.close();this.reel=null;if(this.was){this.show.open(this.was,{from:this.was.to});this.show.playing=false}else this.show.close();
    this.ui.foot.hidden=this.step!=='aim';if(this.reopen){if(this.done)this.results();else this.card()}this.app.layout();
  }

  // Something in a replay that stands still was tapped. Three secrets begin here; from elsewhere there is only a friendly word.
  async touched(q,reel){
    const app=this.app,w=this.show,say=t=>app.ui.say(t,'',3.4);
    if(q.id==='shoe'){app.sound.play('squeak');const done=equipment(app,w,w.act.man.loose);app.found(28);await done}
    else if(q.id==='giant'){if(reel.view==='low'){app.found(30);reel.enter()}else say('It is very shiny. The camera Low could look right into it.')}
    else if(reel.view!=='top')say('Nice prints. From above you could read them.');
    else if(q.id==='print')say('No paw is on a cushion right now.');
    else{app.sound.play('camera');const done=catScan(app,w,w.act.paws.filter(p=>p.t<=w.t));app.found(29);await done}
  }

  // ── picture and hands ──
  scene(dt){if(this.reel)return this.reel.scene(dt);return this.show.on?this.show.scene():super.scene(dt)}
  goal(){return this.show.on?null:super.goal()}
  labels(sim,at){if(!this.show.on)super.labels(sim,at)}
  decorate(v){if(this.step==='aim'||this.step==='roll')mark(v,this.run.target)}
  dressScene(o){const s=this.run.over?{}:this.run.scene();o.solid=()=>this.show.sign(0,{x:BOARD.x*(s.other&&s.scene==='finale'?-1:1)});return o}
  cards(){
    const r=this.run,l=r.breaks[r.breaks.length-1];return {left:{name:'Score',note:`Best ${fmt(Math.max(r.best,r.score))}`,big:fmt(r.score),cls:'lit'},mid:{big:`${Math.min(CHINA.breaks,r.round+1)}/${CHINA.breaks}`,text:'break',dots:Array.from({length:CHINA.breaks},(_,i)=>i<r.round?'on':'')},
      right:{name:'Target',note:l?'last break':`${CHINA.bullseye} points`,text:l?l.hit?`${l.precision} of ${CHINA.bullseye} points for precision.`:'No contact. The attempt is spent.':'Put the cue ball into the rings when it touches the rack.',cls:'lit'}};
  }
  hud(){return {...super.hud(),replay:this.takes.length>0&&this.step==='aim'}}
  // The aiming line stays short here: finding the target is the game
  get set(){const s=super.set;return s.guide==='full'?{...s,guide:'short'}:s}
  down(p){if(this.reel||!this.show.on)super.down(p)}
  drag(p){if(this.reel||!this.show.on)super.drag(p)}
  key(e,k){
    if(this.reel||this.step!=='show')return super.key(e,k);if(k==='Escape'){this.app.pause();return true}const a=document.activeElement;
    if((k==='Enter'||k===' ')&&!(a&&a.closest&&a.closest('button'))){if(k==='Enter'&&!e.repeat&&this.shown>.5)this.skip();return true}return false;
  }
  act(name,v){if(this.reel||!this.show.on||name==='pause')super.act(name,v)}
  pauseInfo(){return {text:this.step==='aim'?'Three breaks, one shot each.':'The show waits for you.',restart:'New run',confirm:'This run is not finished. Its points will be lost.',leave:'This run is not finished. Its points will be lost.'}}
  restart(){this.app.start('china',{force:true})}
  leave(){if(this.reel){this.reel.close();this.reel=null}else if(this.show.on)this.show.tune('room');this.closeShow();super.leave()}
}
export {Guests,Show,Finale};
