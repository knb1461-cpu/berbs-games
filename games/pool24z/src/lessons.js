// The tutorial: eight lessons that are played, not read. The shots and what counts as done are in coach.js. This file puts the
// balls down, watches, shows a shot as a ghost if somebody asks, and remembers which lessons are done.
import {R,POCKETS,RAILS} from './table.js';
import {clamp,wrap} from './math.js';
import {PAY} from './data.js';
import {Sim,cueSpeed} from './physics.js';
import {RAIL_TOP} from './model.js';
import {MINT,HOT,GOLD,cuePose,strokeGap,steepness} from './play.js';
import {Film,Projector} from './replay.js';
import {Session} from './session.js';
import {LESSONS,study,tidy,rebound,findShot} from './coach.js';
import {viewGoal} from './cameras.js';
import {h,put,icon} from './dom.js';

export class Lessons extends Session{
  constructor(app,{lesson=null}={}){
    super(app,'tutorial');const d=app.save.data;d.last={mode:'tutorial'};app.save.write();this.play.wantPaths=true;this.n=lesson??Math.max(0,d.lessons.findIndex(v=>!v));this.k=0;this.tries=0;this.ghosts=null;this.past=null;this.over=false;this.view=null;
    this.ui.hud.append(this.bar=h('div',{class:'lesson'}));
  }
  ready(){this.open(this.n)}
  leave(){this.bar.remove();this.ui.hud.style.removeProperty('--bar');super.leave()}
  // The bar at the top can have more than one line. The buttons below it make room.
  resize(){const t=this.bar.offsetHeight;if(!t||t===this.tall)return;this.tall=t;this.ui.hud.style.setProperty('--bar',t+'px');this.app.layout()}
  get q(){return LESSONS[this.n].steps[this.k]}
  get camera(){return this.view||this.set.camera}
  area(){const a=this.ui.area(),r=this.bar.getBoundingClientRect();if(r.height)a[1]=Math.max(a[1],r.bottom+6);return a}

  // ── one step of a lesson ──
  open(n,k=0,again=false){
    const y=this.play,q=LESSONS[n].steps[k],was={angle:y.angle,power:y.power,side:y.side,up:y.up,tilt:y.tilt},stay=!again&&(q.keep||q.stay)&&this.n===n&&this.k===k-1;
    this.n=n;this.k=k;this.queue.length=0;this.ghosts=null;this.over=false;this.calm=0;this.flagged=false;this.sel=null;this.locked=false;this.still=null;this.set1=false;if(!again){this.tries=0;this.past=null;this.view=q.view||null;this.from=null}
    if(!stay)y.lay(again&&this.from?this.from:q.balls,11+n*7+k,{face:true});if(!q.hand)this.from=y.balls();
    if(q.watch){this.mine=false;y.turn({hand:false,legal:q.legal,cue:'rosewood',keep:true});y.angle=q.foul.angle-.3;y.phase='off';this.later(1.6,()=>y.auto({...q.foul,pocket:-1}));this.say('');return}
    this.mine=true;y.turn({hand:q.hand?'any':false,legal:q.legal||null,eight:!!q.eight,cue:this.gear.cue,keep:true});
    if(again&&!q.hand){y.angle=was.angle;y.power=was.power;y.spin(was.side,was.up);y.lean(was.tilt)}else if(!stay||q.stay){if(!q.hand&&(q.demo||q.aim!==undefined))y.angle=q.aim??q.demo.angle+(q.turn||0);y.power=q.power||.4;if(q.stay)y.faceNearest()}this.hold();
    if(q.eight&&this.tries>=2){y.hand='any';this.say('Not an easy one. You may move the cue ball now.','',6)}else if(!again)this.say('');
  }
  mayShoot(){if(this.q.pass){this.say('Not yet. First do what it says at the top.','',3);return false}if(!this.q.aimOnly)return true;this.say('Not yet. First put the see-through ball on the ring.','',3);return false}
  settled(log,shot,film){
    const y=this.play,s=y.sim,q=this.q,o=study(film),p=y.paths||{cue:[],ball:[]},rest={};this.mine=false;for(let i=0;i<16;i++)if(s.on(i))rest[i]={x:s.x[i],z:s.z[i]};Object.assign(film,{rest,paths:{cue:tidy(p.cue),ball:tidy(p.ball)}});
    if(q.watch){this.app.sound.play('foul');this.say(o.facts.scratch?'Foul. You may put the cue ball anywhere.':'Your turn.','foul',4);this.later(1.5,()=>this.next());return}
    if(!q.judge){this.open(this.n,this.k,true);this.say('Not yet. First do what it says at the top.','',3);return}const r=q.judge(o,s,q,shot.pocket);this.tries++;this.past={film,touch:o.touch,object:o.object,mark:r.mark||null,ok:r.ok,bounce:q.rail!==undefined?rebound(film,5,q.rail):null};
    if(r.ok){this.app.sound.play('good');this.say(r.say,'good',4);this.later(1.3,()=>this.next())}else{this.app.sound.play('move');this.say(r.say,'',7);this.later(1.7,()=>this.open(this.n,this.k,true))}
  }
  next(){if(this.k+1<LESSONS[this.n].steps.length){this.open(this.n,this.k+1);this.app.sound.play('tap')}else this.finish()}
  finish(){
    const s=this.app.save,d=s.data;d.lessons[this.n]=Math.min(9,(d.lessons[this.n]||0)+1);s.write();this.over=true;this.mine=false;this.play.phase='off';this.app.sound.play('win');
    if(d.lessons.every(Boolean)&&!d.lessonsPaid){this.later(1,()=>this.reward());return}const left=this.later1();this.say(left<0?`Lesson ${this.n+1} is done.`:`Lesson ${this.n+1} is done. Next: ${LESSONS[left].name}.`,'good',9);
  }
  // The next lesson that is still open, or -1
  later1(){const d=this.app.save.data.lessons;for(let i=1;i<=LESSONS.length;i++){const k=(this.n+i)%LESSONS.length;if(!d[k])return k}return -1}
  go(){const k=this.later1();if(k>=0)this.open(k);else this.match()}
  match(){this.app.start('normal',{rival:'rookie',best:1})}
  reward(){
    const app=this.app,s=app.save,pay=s.pay('tutorial',[{text:'All lessons',coins:PAY.tutorial}]);s.data.lessonsPaid=true;s.give('cues','chalkblue');s.write();this.done=true;this.say('');this.ui.play(this.hud());app.sound.play('coin');
    let worn=false;const wear=h('button',{type:'button',class:'btn',onclick:e=>{if(worn)return;worn=s.equip('cues','chalkblue');app.sound.play('buy');e.currentTarget.lastChild.textContent='In your hand';e.currentTarget.disabled=true}},icon('locker'),h('span',{},'Use the new cue'));
    app.ui.results({over:'All eight lessons',title:'You can play',text:'The Chalk Blue cue is yours. It waits in the Inventory.',lines:pay.lines,total:pay.total,paid:pay.paid,balance:s.data.coins,pin:app.pinText(),extra:h('div',{class:'row'},wear),buttons:[['Play my first match',()=>this.match(),'main','play'],['Home',()=>app.leaveTo('home')]]});
  }

  // ── somebody shows it ──
  // A see-through cue and see-through balls make the shot. The real ones stay where they are.
  showMe(){
    const y=this.play,q=this.q;if(this.ghosts||this.over||!this.mine||!['aim','place'].includes(y.phase))return;const s=new Sim().copy(y.sim);if(q.demo&&q.demo.place)s.put(0,...q.demo.place);else if(!s.on(0))s.put(0,...y.spot);
    const c=q.demo||findShot(s,8);if(!c){y.hand='any';this.say('There is no easy way from here. Move the cue ball first.','',5);return}
    const f=new Film(s,c,{cue:this.gear.cue,rolled:[],steep:steepness(s,s.x[0],s.z[0],c.angle,c.up)}),t=new Sim().copy(s),way={cue:[[s.x[0],s.z[0]]],ball:[]};let id=0,n=0;t.strike(c.angle,cueSpeed(c.power),c.side,c.up);
    while(t.busy&&t.time<16){t.step();f.step(t);if(++n%4===0){if(t.on(0))way.cue.push([t.x[0],t.z[0]]);if(!id){const e=t.log.find(e=>e.type==='hit'&&e.a===0);if(e)id=e.b}if(id&&t.on(id))way.ball.push([t.x[id],t.z[id]])}}f.end(t.log);
    this.ghosts={p:new Projector(f),cmd:c,way:{cue:tidy(way.cue,.002),ball:tidy(way.ball,.002)},phase:y.phase,wait:.5};this.mine=false;y.phase='off';this.app.sound.play('click');this.say(q.eight?`Like this, into the ${POCKETS[c.pocket].name} pocket.`:'Like this.','',4);
  }
  endShow(){const g=this.ghosts;if(!g)return;this.ghosts=null;this.mine=true;this.play.phase=g.phase;this.hold();this.say('Now you.','',2.5)}
  tick(dt){
    const g=this.ghosts,y=this.play,q=this.q;if(g){for(const e of g.p.run(dt))this.app.sound.hear({...e,v:(e.v||0)*.45});if(!g.p.playing&&(g.wait-=dt)<0)this.endShow();return}
    if(q.pass&&this.mine&&!this.over&&q.pass(this)){this.mine=false;this.app.sound.play('good');this.say(q.well,'good',4.5);this.later(1.9,()=>this.next());return}
    if(q.aimOnly&&this.mine&&y.phase==='aim'){const off=Math.abs(wrap(y.angle-q.demo.angle)),moved=Math.abs(wrap(y.angle-(this.was??0)));this.was=y.angle;this.near=clamp(1-off/.09,0,1);if(off<.012&&moved<.004){this.calm+=dt;if(this.calm>.4){this.calm=0;this.app.sound.play('good');this.next()}}else this.calm=0}
  }
  down(p){if(this.ghosts){this.endShow();return}super.down(p)}
  act(name,v){if(name==='view'&&!this.reel)this.view=null;if(this.ghosts&&name!=='pause'&&name!=='view'&&name!=='zoom')return;super.act(name,v)}
  ownKey(e,k){if(this.over&&k==='Enter'&&!(document.activeElement&&document.activeElement.closest('button'))){this.go();return true}return false}
  places(){return ['learn','game']}
  more(a,e){if(a.id!=='showMe')return false;if(!e.repeat)this.showMe();return true}
  restart(){this.open(this.n)}
  pauseInfo(){return {text:`Lesson ${this.n+1} of ${LESSONS.length}. Finished lessons stay finished.`,restart:'Start this lesson again'}}

  // ── the edge of the screen ──
  hud(){
    const d=this.app.save.data.lessons,q=this.q,L=LESSONS[this.n],can=!this.over&&!q.watch&&!q.pass;
    this.ui.set('lesson',[this.n,this.k,this.over,d,can,!!this.ghosts],()=>{
      const was=document.activeElement&&this.bar.contains(document.activeElement)?document.activeElement.dataset.k:null,b=e=>{if(!this.ui.byKeys)e.currentTarget.blur()};
      this.bar.replaceChildren();put(this.bar,[h('div',{class:'steps',role:'group','aria-label':'Lessons'},LESSONS.map((l,i)=>h('button',{type:'button',data:{k:i},class:(i===this.n?'on ':'')+(d[i]?'ok1':''),title:l.name,'aria-label':`Lesson ${i+1}: ${l.name}${d[i]?', done':''}`,'aria-current':i===this.n?'step':null,onclick:e=>{b(e);this.app.sound.play('click');this.open(i)}},d[i]&&i!==this.n?icon('check'):i+1))),
        h('b',{},L.name),h('p',{role:'status'},this.over?'Done. Go on, or play it once more.':typeof q.text==='function'?q.text(id=>this.app.keys.label(id)):q.text),can?h('button',{type:'button',class:'btn',data:{k:'show'},disabled:!!this.ghosts,title:`See how it is done (${this.app.keys.label('showMe')})`,onclick:e=>{b(e);this.showMe()}},icon('eye'),h('span',{},'Show me')):null]);
      if(was){const e=this.bar.querySelector(`[data-k="${was}"]`);e&&e.focus({preventScroll:true})}this.resize();
    });
    const o=super.hud(),g=this.ghosts;if(g){o.side=g.cmd.side;o.up=g.cmd.up;o.power=g.cmd.power;o.shoot=false;o.foot=[]}o.hint=this.over?null:q.spinHint??null;if(q.watch)o.replay=false;o.hide=[...(o.hide||[]),'strip'];o.hints=null;return o;
  }
  cards(){return {left:null,mid:null,right:null}}
  foot(){if(!this.over||this.done)return [];const k=this.later1();return [k>=0?['Next lesson',()=>this.go(),'main','next']:['Play a match',()=>this.match(),'main','play'],['Once more',()=>this.open(this.n),'','replay']]}

  // ── picture ──
  // Close to the part of the table that matters
  goal(){const q=this.q;if(!q.near||this.camera!=='wide'||this.play.phase==='place')return super.goal();const g=viewGoal(this.app.cam,'wide',{x:0,z:0,angle:0,zoom:1,yaw:this.yaw,pitch:this.pitch}),z=1.62*this.zoom;g.dist/=z;g.t=[q.near[0],0,q.near[1]];return g}
  decorate(v,s,dt,film){
    const q=this.q,f=v.flats,t=v.time,thin=v.thin||0,w=Math.max(.0024,thin*1.9),beat=.5+.5*Math.sin(t*4),g=this.ghosts,P=this.past;if(this.done)return;
    if(q.pocket!==undefined&&!q.eight){const p=POCKETS[q.pocket],o={y:RAIL_TOP+.0036};f.ring(p.x,p.z,.071,.006,MINT,.95,o);f.glow(p.x,p.z,.19,MINT,.42+.2*beat,o)}
    if(q.ghost){const n=this.near||0;f.ring(q.ghost[0],q.ghost[1],R,w*1.5,MINT,1,{dashes:n>.85?0:12,turn:t*.5});f.glow(q.ghost[0],q.ghost[1],.08,MINT,.2+.5*n)}
    if(q.zone){const z=q.zone,on=s.on(0)&&Math.hypot(s.x[0]-z.x,s.z[0]-z.z)<z.r;f.disc(z.x,z.z,z.r,MINT,on?.32:.17);f.ring(z.x,z.z,z.r,Math.max(.004,thin*2.2),MINT,.95)}
    if(q.line){const l=q.line,u=l.u,a=l.ghost,n=[-u[1],u[0]],m=q.past,d=.11;f.line(a[0]-n[0]*.24,a[1]-n[1]*.24,a[0]+n[0]*.24,a[1]+n[1]*.24,w*1.5,MINT,1,{dash:.03});for(const k of [-.16,0,.16]){const x=a[0]+n[0]*k+u[0]*m*.045,z=a[1]+n[1]*k+u[1]*m*.045;f.arrows(x,z,x+u[0]*m*d,z+u[1]*m*d,.05,MINT,.8,{size:.055,speed:1.4,list:'mix'})}}
    if(q.rail!==undefined){const r=RAILS[q.rail],i=.012;f.line(r.px+r.nx*i,r.pz+r.nz*i,r.qx+r.nx*i,r.qz+r.nz*i,.007,MINT,.55);const [x,z]=q.mark;f.tri(x+r.nx*.045,z+r.nz*.045,.03+.004*beat,Math.atan2(-r.nz,-r.nx)-Math.PI/2,MINT,1);f.glow(x+r.nx*.02,z+r.nz*.02,.1,MINT,.4+.3*beat)}
    // the last try: in gold what the balls did
    const l=film?film.paths:P&&!this.over&&(this.mine||g||s===this.play.sim&&this.play.phase==='off')?P.film.paths:null;if(l&&!g){f.path(l.cue,w*.8,GOLD,film?.9:.5);f.path(l.ball,w,GOLD,film?.9:.8)}
    if(!film&&P&&q.cut&&P.mark&&P.touch&&!g){                          // where the ball was hit, and where it should be hit
      const [x,z]=P.object,h1=[P.touch[0],P.touch[1]],h2=[x-q.cut[0]*2*R,z-q.cut[1]*2*R];f.ring(h1[0],h1[1],R,w,HOT,.95,{dashes:12});f.ring(h2[0],h2[1],R,w*1.4,MINT,1);f.disc((x+h1[0])/2,(z+h1[1])/2,.0065,HOT,1,{y:R,list:'top'});f.disc((x+h2[0])/2,(z+h2[1])/2,.0065,MINT,1,{y:R,list:'top'})}
    if(!film&&P&&P.bounce&&!g){const b=P.bounce;f.line(b.a.x,b.a.z,b.x,b.z,w,GOLD,.9);const d=Math.hypot(b.b.x-b.x,b.b.z-b.z)||1,k=Math.min(1,.6/d);f.line(b.x,b.z,b.x+(b.b.x-b.x)*k,b.z+(b.b.z-b.z)*k,w,GOLD,.9);const r=RAILS[q.rail];f.line(b.x,b.z,b.x+r.nx*.2,b.z+r.nz*.2,w*.7,[255,255,255],.6,{dash:.02})}
    if(g){f.path(g.way.cue,w,MINT,.9,.026);f.path(g.way.ball,w,MINT,.9,.026)}
  }
  dressScene(o,sim,film){
    const g=this.ghosts;if(film||!g)return o;const p=g.p,s=p.sim,a=[0,0,0],real=this.play.sim,l=[],c=g.cmd,b=p.film.start;
    for(let i=0;i<16;i++)if(s.on(i)||s.state[i]===3){p.at(i,a);if(real.on(i)&&Math.hypot(a[0]-real.x[i],a[2]-real.z[i])<.0015)continue;l.push({id:i,x:a[0],y:a[1],z:a[2],r:s.r[i],q:[...s.q.subarray(i*4,i*4+4)],a:.55,color:[.8,1,.93]})}
    if(p.t<.25)o.cues=[cuePose(this.gear.cue,b.x[0],b.r[0],b.z[0],c.angle,c.side,c.up,p.film.steep,p.t<0?strokeGap(p.t,c.power):-Math.min(.05,p.t*.6),{r:b.r[0],alpha:.62*clamp(1-p.t*5,0,1)})];o.ghost=l;return o;
  }
  labels(sim,at){
    super.labels(sim,at);const P=this.past,q=this.q,v=this.app.view,l=[],put=(text,x,z,cls,dy=0,dx=0)=>{const s=v.spot(x,R,z);if(s[2]>0)l.push({text,x:s[0]+dx,y:s[1]+dy,cls})};
    if(!this.over&&!this.ghosts&&P&&!P.ok){
      if(q.cut&&P.mark&&P.mark!=='right'&&P.touch)put(P.mark==='thick'?'Too thick here':'Too thin here',P.touch[0],P.touch[1],'bad',34);
      if(P.bounce){const b=P.bounce,m=(a,k)=>[b.x+(a.x-b.x)*k,b.z+(a.z-b.z)*k],d1=Math.hypot(b.a.x-b.x,b.a.z-b.z)||1,d2=Math.hypot(b.b.x-b.x,b.b.z-b.z)||1;const way=Math.sign(b.a.x-b.b.x)||1;put(`in ${Math.round(b.in)}°`,...m(b.a,Math.min(1,.12/d1)),'gold',0,42*way);put(`out ${Math.round(b.out)}°`,...m(b.b,Math.min(1,.24/d2)),'gold',0,-42*way)}
    }this.ui.labels(l);
  }
}
