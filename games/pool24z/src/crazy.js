// Crazy: ten shots, fifteen balls, a new twist every three shots. Points and twists are in twists.js, this is the evening around it.
import {CRAZY,PAY} from './data.js';
import {random,newSeed,mix,ease,smooth} from './math.js';
import {rack,HEAD,R,POCKETS,nearestFree} from './table.js';
import {twist,setTwist,twistData,clearTwist,closePair,shrink,CrazyRun,Fx} from './twists.js';
import {TwistLook,ART} from './fxview.js';
import {payCrazy} from './save.js';
import {viewGoal} from './cameras.js';
import {Session} from './session.js';
import {h} from './dom.js';

const num=n=>n.toLocaleString('en-US');
export class Crazy extends Session{
  constructor(app,{resume=null,seed=null}={}){
    super(app,'crazy');this.look=new TwistLook();this.show1=0;const s=app.save.data,y=this.play;
    if(resume){this.run=new CrazyRun({...resume.run,best:s.best.crazy});y.lay(resume.balls,this.run.seed);y.fillTray(this.run.down);if(resume.fx&&!this.run.offer){y.sim.fx=new Fx(resume.fx.id,resume.fx.d);if(resume.fx.id==='sizes')shrink(y.sim,resume.fx.d);y.tick.sync();this.show1=1}}
    else{const q=seed??newSeed();this.run=new CrazyRun({seed:q,best:s.best.crazy});y.lay([{id:0,x:HEAD,z:0},...rack(q)],q)}
    s.last={mode:'crazy'};this.seen=0;this.mult=0;this.store();
  }
  ready(){this.turn()}
  resumed(){if(this.run.offer&&!this.done)this.offer()}
  store(){const s=this.app.save,f=this.play.sim.fx;s.data.resume={mode:'crazy',run:this.run.save(),balls:this.play.balls().map(b=>({id:b.id,x:b.x,z:b.z,q:b.q})),fx:f?{id:f.id,d:f.d}:null};s.write()}
  turn(){this.locked=false;this.rested=null;this.still=null;this.set1=false;if(this.run.over){this.finish();return}if(this.run.offer){this.offer();return}if(this.run.twist==='big'){this.grow=0;this.app.sound.play('charge')}else this.aim()}
  aim(){
    const r=this.run,y=this.play,x=this.extra=r.extra;this.hurry=x&&x.time||0;if(x){this.app.sound.play('charge');this.say({gold:`The ${x.ball} is golden. Pot it with this shot for +${x.points}.`,double:'Double shot: everything counts twice.',dark:`Lights out. Every ball you pot in the dark pays +${x.points}.`,rush:`Hurry up! Shoot within ${x.time} seconds and pot something for +${x.points}.`}[x.id],'good',6)}this.mine=true;y.turn({hand:r.hand?(r.shot===0?'kitchen':'any'):false,legal:null,cue:this.gear.cue});
    if(r.shot===0)this.say(`Ten shots, any order. ${num(PAY.crazy.goal)} points or an empty table win.`,'',5);
  }

  // ── choosing a twist ──
  offer(){
    const r=this.run,y=this.play;this.mine=false;y.phase='off';clearTwist(y.sim);this.show1=0;this.peek=null;
    const card=id=>{const t=twist(id);return h('button',{type:'button',class:'tw',data:{id},onclick:()=>this.choose(id),onpointerenter:()=>this.preview(id),onfocus:()=>this.preview(id)},h('span',{class:'ic',html:ART[id]}),h('span',{class:'tx'},h('b',{},t.name),h('span',{},t.rule)))};
    this.ui.show('twists',[h('h2',{},r.shot?'Pick the next twist':'Pick a twist'),h('div',{class:'cards2'},r.offer.map(card)),h('p',{class:'small'},r.left>=CRAZY.every?'It stays for three shots.':r.left===1?'It stays for the last shot.':'It stays until the end.')],{focus:true,key:e=>{if(e.key==='Escape'){this.app.pause();return true}return false}});
    this.preview(r.offer[0]);
  }
  area(){const a=this.ui.area();if(this.ui.name==='twists'){const b=this.ui.screen.getBoundingClientRect(),c=this.ui.screen.querySelector('h2');if(c)a[3]=Math.max(a[3],b.bottom-c.getBoundingClientRect().top+10)}return a}
  preview(id){
    if(this.peek&&this.peek.id===id)return;const r=this.run,was=this.play.sim,seed=r.seedFor(id);this.peek=id==='big'?new Fx('big',{}):new Fx(id,twistData(was,id,seed));this.show1=0;this.look.clear();this.app.sound.play('move');for(const b of this.ui.screen.querySelectorAll('.tw'))b.classList.toggle('at',b.dataset.id===id);
  }
  choose(id){
    const r=this.run;r.choose(id);setTwist(this.play.sim,id,r.twistSeed);if(id==='big')this.play.sim.size(0,R);this.peek=null;this.ui.close();this.app.sound.play(id==='train'?'crossing':id==='boost'?'charge':'good');this.say(twist(id).rule,'good',7);this.store();this.turn();
  }

  tick(dt){
    if(this.extra&&this.mine&&this.play.aiming&&!this.ui.open)this.hurry=Math.max(0,this.hurry-dt);this.app.view.dim=mix(this.app.view.dim||1,this.extra&&this.extra.id==='dark'&&!this.done?.34:1,1-Math.exp(-3*dt));
    this.look.step(dt);const s=this.play.sim,f=s.fx;this.show1=Math.min(1,this.show1+dt*2.4);
    if(this.grow!==undefined){this.grow+=dt/.42;const big=R*mix(1,2,ease.back(Math.min(1,this.grow)));s.size(0,Math.min(big,R*2.05));if(s.on(0))s.y[0]=s.r[0];if(this.grow>=1){this.grow=undefined;s.size(0,2*R);if(s.on(0)){const [x,z]=nearestFree(s,s.x[0],s.z[0],{r:2*R});this.play.put(0,x,z)}this.play.tick.sync();this.aim()}}
    if(f)for(;this.seen<f.events.length;this.seen++){const e=f.events[this.seen];this.look.note(e);if(e.type==='portal'){for(const p of [e.from,e.to])this.app.bits.ring(p.x,.012,p.z,.09,[.45,.85,1,.8],.45)}else if(e.type==='boost'){this.app.sound.play('charge');this.app.bits.sparks(e.x,.03,e.z,14,[1,.75,.3,1])}else if(e.type==='post'){const p=f.d.p[e.k];this.app.bits.sparks(p.x,.04,p.z,8,[1,.85,.5,1],.7);if(e.first)this.pop('+'+CRAZY.post,p.x,.09,p.z)}}
    if(this.play.phase==='roll'&&f&&f.id==='train'&&f.trainOn&&!this.toot){this.toot=true;this.app.sound.play('toot');this.app.sound.play('train')}
  }
  pop(text,x,y,z,tone=''){const q=this.app.view.spot(x,y,z);this.ui.pop(text,q[0],q[1],tone)}
  // Called for everything the physics write down while the balls roll
  event(e){
    if(this.play.phase!=='roll'&&this.play.phase!=='stroke')return;if(e.type==='cue'){this.mult=0;this.seen=0;this.toot=false}
    else if(e.type==='pot'){const p=POCKETS[e.b];if(e.a===0)this.pop('Scratch',p.x,.08,p.z,'bad');else{this.mult=Math.min(CRAZY.mostCombo,this.mult+1);this.pop(`+${CRAZY.ball*this.mult}`+(this.mult>1?`  ×${this.mult}`:''),p.x,.08,p.z,this.mult>2?'big':'')}}
  }
  settled(log,shot){
    const r=this.run,y=this.play,s=y.sim,fx=s.fx,app=this.app,o=r.judge(log,fx,this.extra,this.hurry>0),f=o.facts;this.extra=null;this.mine=false;if(r.twist==='big')s.size(0,R);if(s.on(0))s.y[0]=s.r[0];y.tick.sync();
    app.shotDone&&app.shotDone({log,shot,facts:f,mode:'crazy',film:y.films[y.films.length-1],sim:s,down:r.down});
    if(fx&&fx.used)app.track('twist',1,fx.id);if(f.pots.length>=3)app.track('combo3',1);const banks=f.pots.filter(q=>q.rails.length).length;if(banks&&!f.scratch)app.track('bank',banks);app.save.data.best.combo=Math.max(app.save.data.best.combo,f.pots.length);
    app.sound.play(f.scratch?'foul':f.pots.length?'good':'move');this.say(o.line,f.scratch?'foul':f.pots.length?'good':'',5);
    if(r.over||r.offer){clearTwist(s);y.tick.sync();this.show1=0}else if(fx&&fx.id==='shuffle'){fx.reset();if(f.pots.length){s.fx=new Fx('shuffle',{closed:closePair(random((r.seed+r.shot*571)>>>0),fx.d.closed)});this.show1=0;app.sound.play('clunk')}}else if(fx)fx.reset();
    this.seen=0;this.store();this.later(r.over?1.1:f.scratch?1:.45,()=>this.turn());
  }
  finish(){
    const r=this.run,app=this.app,s=app.save,best=s.data.best.crazy,record=r.score>best;clearTwist(this.play.sim);this.done=true;const pay=s.pay(r.id,payCrazy({points:r.score,cleared:r.cleared}));
    if(pay.paid){s.data.stats.crazy++;if(record)s.data.best.crazy=r.score;if(r.cleared)app.track('crazyClear',1);app.track('crazyScore',r.score)}s.data.resume=null;s.write();app.progress.match({mode:'crazy',won:r.cleared||r.score>=PAY.crazy.goal});app.sound.play(r.cleared||record?'win':'coin');
    app.ui.results({over:record?'New personal best':null,title:r.cleared?'Table cleared':r.score>=PAY.crazy.goal?'You win':'Out of shots',score:num(r.score),text:r.cleared?`Fifteen balls, ${r.shot===1?'one shot':r.shot+' shots'}.`:`${r.down.length} of 15 balls. Personal best: ${num(Math.max(best,r.score))}.`,lines:pay.lines,total:pay.total,paid:pay.paid,balance:s.data.coins,pin:app.pinText(),
      buttons:[['Retry same layout',()=>app.start('crazy',{seed:r.seed}),'main','replay'],['New mix',()=>app.start('crazy',{}),'','play'],['Home',()=>app.leaveTo('home')]]});
  }

  // ── picture ──
  goal(){if(this.ui.name==='twists')return viewGoal(this.app.cam,'top',{x:0,z:0,angle:0,zoom:1});return super.goal()}
  decorate(v,sim,dt,film){
    const f=film?sim.fx:this.peek||sim.fx,t=v.time;if(!f)return;this.look.flats(v,f,t,film?1:smooth(0,1,this.show1));
    if(!film&&this.extra&&this.extra.id==='gold'&&sim.on(this.extra.ball)){const i=this.extra.ball;v.flats.glow(sim.x[i],sim.z[i],.13,[255,205,90],.5);v.flats.ring(sim.x[i],sim.z[i],sim.r[i]*1.5,.005,[255,214,110],.9,{dashes:8,turn:t*2})}
    if(this.peek&&this.peek.id==='big'&&sim.on(0))v.flats.ring(sim.x[0],sim.z[0],2*R,.004,[255,255,255],.6+.3*Math.sin(t*5),{dashes:14,turn:t});
  }
  dressScene(o,sim,film){const f=film?sim.fx:this.peek||sim.fx;if(f)o.solid=v=>this.look.solids(v,f,v.time,film?1:this.show1);return o}
  cards(){
    const r=this.run,t=r.twist&&!r.offer?twist(r.twist):null,left=Math.min(r.until,CRAZY.shots)-r.shot;return {left:{name:'Score',note:this.extra?this.extra.name+(this.extra.time?` ${Math.ceil(this.hurry)} s`:''):r.score<PAY.crazy.goal?`${num(PAY.crazy.goal)} wins`:`Best ${num(Math.max(r.best,r.score))}`,big:num(r.score),cls:'lit'},mid:{big:String(r.left),text:r.left===1?'shot left':'shots left',dots:Array.from({length:CRAZY.shots},(_,i)=>i<r.shot?'on':'')},right:t?{name:t.name,note:left===1?'last shot':`${left} shots`,text:t.rule,cls:'lit'}:{name:'Twist',note:`${15-r.down.length} balls left`}};
  }
  pauseInfo(){return {text:'Your run is saved after every shot. You can leave and come back later.',restart:'New run',confirm:this.done?null:'This run is not finished. Its points will be lost.'}}
  restart(){this.app.start('crazy',{force:true})}
  leave(){clearTwist(this.play.sim);this.app.view.dim=1;super.leave()}
}
