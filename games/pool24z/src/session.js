// What all modes at the table have in common: aiming with pointer and keys, cameras, pause, messages, replays.
// A mode adds its own rules on top (normal.js, crazy.js, practice.js, lessons.js, china.js).
import {clamp,wrap} from './math.js';
import {RAIL_TOP} from './model.js';
import {R,HX,HZ,POCKETS} from './table.js';
import {VIEWS,viewGoal,watchGoal} from './cameras.js';
import {Reel} from './reel.js';
import {MINT,HOT,pocketNear} from './play.js';

export class Session{
  constructor(app,id){
    this.app=app;this.id=id;this.play=app.play;this.ui=app.ui;this.queue=[];this.mine=false;this.paused=false;this.reel=null;this.zoom=1;this.yaw=0;this.pitch=0;this.held=null;this.locked=false;this.rested=null;this.still=null;this.quiet=false;this.said='';this.sel=null;this.began=0;
    const p=this.play;p.after=(log,shot,film)=>this.settled(log,shot,film);p.wantPaths=false;p.until=null;p.films=[];p.sim.fx=null;app.hearer=this;
  }
  get set(){return this.app.save.data.settings}
  get gear(){return this.app.save.data.gear}
  get camera(){return this.set.camera}
  settled(){}
  tick(){}
  decorate(){}
  dressScene(o){return o}
  cards(){return {}}
  leave(){this.reel&&this.reel.close();this.play.phase='off';this.play.alpha=0;this.play.sim.fx=null;this.play.until=null;this.app.hearer=null;this.ui.foot.hidden=false;this.ui.sideBox.replaceChildren();this.ui.hudKey={};this.ui.numbers([]);this.ui.labels([])}
  // Something that happens a moment later. Waits while the game is paused.
  later(t,fn){this.queue.push({t,fn})}
  say(text,tone,time){this.said=text;this.ui.say(text,tone,time)}

  // ── time ──
  update(dt){
    if(this.paused)return;if(this.reel){this.reel.update(dt);return}
    for(const q of this.queue.slice()){q.t-=dt;if(q.t<=0){this.queue.splice(this.queue.indexOf(q),1);q.fn()}}
    this.began+=dt;this.keys(dt);this.play.update(dt);this.tick(dt);
  }
  keys(dt){
    const k=this.app.keys,p=this.play,ui=this.ui;if(ui.open||!k.held.size&&!this.edge()){this.keyT=0;return}
    const n=k.axis('aimLeft','aimRight'),shift=k.is('fine');if(p.phase==='place'&&this.mine&&this.slide(dt,k,shift))return;
    if(n&&p.phase==='aim'&&this.mine){this.keyT=(this.keyT||0)+dt;const fast=shift?.0045:clamp(.05+(this.keyT-.25)*.35,.05,.6);p.nudge(n*fast*dt);this.hold()}else if(!n)this.keyT=0;
    const w=k.axis('powerDown','powerUp');if(w&&this.mine){this.powT=(this.powT||0)+dt;p.power=clamp(p.power+w*dt*(shift?.05:clamp(.1+this.powT*.35,.1,.6)),.01,1)}else this.powT=0;
    const q=k.axis('camLeft','camRight'),up=k.axis('camDown','camUp');if(q)this.yaw=wrap(this.yaw+q*dt*1.5);if(up)this.pitch=clamp(this.pitch+up*dt*.7,-.5,.9);if((q||up)&&this.camera==='top')this.act('view','wide');
    const t=k.axis('tiltDown','tiltUp');if(t&&this.mine&&p.phase==='aim')p.lean(p.tilt+t*dt*(shift?.16:.6));
    const s=k.axis('spinLeft','spinRight'),u=k.axis('spinDown','spinUp');if((s||u)&&this.mine)p.spin(p.side+s*dt*.55,p.up+u*dt*.55);
    const e=this.edge();if(e){p.nudge(e*dt*.8)}
  }
  // The cue ball in the hand, along the edges of the table that fit best to what the key says on the screen
  slide(dt,k,slow){const x=k.axis('aimLeft','aimRight')+k.axis('spinLeft','spinRight'),y=k.axis('powerDown','powerUp')+k.axis('spinDown','spinUp');if(!x&&!y)return false;const a=Math.round(this.app.cam.now.yaw/(Math.PI/2))*Math.PI/2,m=dt*(slow?.05:.5),c=Math.cos(a),s=Math.sin(a),p=this.play;p.move(p.spot[0]+(x*c-y*s)*m,p.spot[1]+(-x*s-y*c)*m);this.set1=true;return true}
  // In the view down the cue the pointer pushes against the edge of the window to keep turning
  edge(){const h=this.app.hands.p;if(this.onlyKeys||this.camera!=='cue'||!this.mine||this.locked||this.play.phase!=='aim'||!h.inside||h.touch||h.down||this.still)return 0;return h.x<14?-1:h.x>innerWidth-15?1:0}
  // Remembers the line and ignores small movements of the pointer after using keys
  hold(){const h=this.app.hands.p;this.still=[h.x,h.y];this.rested=this.play.angle}

  // ── the pointer ──
  spotAt(p){return this.app.view.onPlane(p.x,p.y,R)}
  // The ball under the pointer, or -1
  ballUnder(p,more=1.3){const [o,d]=this.app.view.ray(p.x,p.y),s=this.play.sim;let best=-1,near=1e9;for(let i=0;i<16;i++)if(s.on(i)){const a=s.x[i]-o[0],b=s.r[i]-o[1],c=s.z[i]-o[2],t=a*d[0]+b*d[1]+c*d[2],q=Math.hypot(a-d[0]*t,b-d[1]*t,c-d[2]*t);if(t>0&&t<near&&q<s.r[i]*more){near=t;best=i}}return best}
  onTable(q,more=0){return !!q&&Math.abs(q[0])<HX+more&&Math.abs(q[1])<HZ+more}
  hover(p){
    const y=this.play;if(this.reel){this.reel.hover&&this.reel.hover(p);return}if(this.paused||!this.mine)return;if(this.over&&this.over(p))return;
    if(y.phase==='place'&&!this.set1){const q=this.spotAt(p);if(q)y.move(q[0],q[1]);return}
    if(y.phase!=='aim'||this.locked||this.onlyKeys)return;if(this.still){if(Math.hypot(p.x-this.still[0],p.y-this.still[1])<9)return;this.still=null}
    this.app.pointed++;this.steer(p,p.shift?.2:1);clearTimeout(this.restT);this.restT=setTimeout(()=>{if(this.play.phase==='aim')this.rested=this.play.angle},170);
  }
  // Somebody who plays with the keyboard alone: the pointer never moves the aim
  get onlyKeys(){return this.app.more.controls.preset==='keyboard'}
  steer(p,k=1){
    const y=this.play;if(this.camera==='cue'&&!this.freeAim){y.nudge(p.dx*this.app.cam.now.fov/innerHeight*1.05*k);return}
    const q=this.spotAt(p);if(q&&this.onTable(q,.3))y.aimAt(q[0],q[1]);
  }
  down(p){
    if(this.reel){this.reel.down(p);return}if(this.paused)return;const y=this.play,q=this.spotAt(p);this.held={kind:'orbit',yaw:this.yaw,pitch:this.pitch};if(this.grab&&this.grab(p,q)){this.held={kind:'own'};return}
    if(!this.mine)return;
    if(y.phase==='place'){if(this.onTable(q,.06)){y.move(q[0],q[1]);this.held={kind:'place'};this.set1=false}return}
    if(y.phase!=='aim')return;
    if(y.call){const r=this.app.view.onPlane(p.x,p.y,RAIL_TOP),k=r?pocketNear(r[0],r[1]):-1;if(k>=0){this.choosePocket(k);this.held={kind:'none'};return}}
    if(!this.onTable(q,.02)&&!(this.camera==='cue'&&this.onTable(q,.35)))return;
    if(p.touch){this.held={kind:'turn',a:q?Math.atan2(q[1]-y.sim.z[0],q[0]-y.sim.x[0]):0,from:y.angle};return}
    if(this.set.aim==='click'){this.locked=!this.locked;if(!this.locked)this.steer(p);this.app.sound.play('move');this.rested=y.angle;this.held={kind:'none'};if(this.locked&&!this.toldLock){this.toldLock=true;this.say('Line held. Hold Space and let go, or use the bar and Shoot.')}return}
    const s=y.sim,v=this.app.view,a=v.spot(s.x[0],R,s.z[0]),b=v.spot(s.x[0]-Math.cos(y.angle)*.12,R,s.z[0]-Math.sin(y.angle)*.12),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;
    this.held={kind:'pull',u:this.camera==='cue'?[0,1]:[dx/l,dy/l],long:clamp(Math.min(innerWidth,innerHeight)*.3,120,280)};y.pull(0);
  }
  drag(p){
    if(this.reel){this.reel.drag(p);return}const h=this.held,y=this.play;if(!h||this.paused)return;
    if(h.kind==='own'){this.dragOwn&&this.dragOwn(p,this.spotAt(p));return}
    if(h.kind==='place'){const q=this.spotAt(p);if(q)y.move(q[0],q[1])}
    else if(h.kind==='pull'){const x=p.x-p.sx,z=p.y-p.sy,d=Math.hypot(x,z),along=x*h.u[0]+z*h.u[1],pull=along>=0?d:Math.max(0,d+2*along);y.pull(Math.max(0,pull-5)/h.long)}
    else if(h.kind==='turn'){if(this.camera==='cue')y.nudge(p.dx*this.app.cam.now.fov/innerHeight);else{const q=this.spotAt(p);if(q)y.angle=wrap(h.from+wrap(Math.atan2(q[1]-y.sim.z[0],q[0]-y.sim.x[0])-h.a))}this.rested=y.angle}
    else if(h.kind==='orbit'&&Math.hypot(p.x-p.sx,p.y-p.sy)>4){this.yaw=wrap(h.yaw-(p.x-p.sx)*.0055);this.pitch=clamp(h.pitch+(p.y-p.sy)*.0035,-.5,.9);if(this.camera==='top')this.act('view','wide')}
  }
  up(p){
    if(this.reel){this.reel.up(p);return}const h=this.held,y=this.play;this.held=null;if(!h)return;if(h.kind==='own'){this.dropOwn&&this.dropOwn(p);return}
    if(h.kind==='place'){this.set1=true;if(y.spotOk)this.app.sound.play('tap')}else if(h.kind==='pull')y.letGo();else if(h.kind==='orbit'&&Math.hypot(p.x-p.sx,p.y-p.sy)<6)this.tap&&this.tap(p);
  }
  drop(){if(this.reel)return;this.held=null;this.play.cancel()}
  // Nice to have: everything also works without a wheel
  wheel(dy){if(!this.paused)this.act('zoom',Math.exp(clamp(-dy,-120,120)*.0012))}

  // ── keys and buttons ──
  // What is open right now, the closest first. See keys.js.
  places(){return ['game']}
  key(e,k,say=k){
    if(this.reel)return this.reel.key(e,k);if(this.ownKey&&this.ownKey(e,k))return true;const a=this.app.keys.find(say,this.places());if(!a)return false;
    const f=document.activeElement;if((a.id==='shoot'||a.id==='shootBar')&&(k==='Enter'||k===' ')&&f&&f.closest&&f.closest('button,[role=slider],input,select'))return false;return this.perform(a,e);
  }
  // Does what an action says. true: used up
  perform(a,e={}){
    const y=this.play,once=!e.repeat;if(this.reel||this.paused)return false;if(a.ball!==undefined){if(once)this.chooseBall(a.ball);return true}if(a.hold)return true;
    const step=d=>{if(y.call&&this.mine&&y.phase==='aim')this.choosePocket(((y.pocket<0?d>0?-1:0:y.pocket)+d+6)%6);else this.nextBall(d)};
    const DO={pause:()=>{if(y.phase==='pull'){y.cancel();this.held=null;this.say('Shot cancelled.')}else this.act('pause')},view:()=>once&&this.act('view',VIEWS[(VIEWS.indexOf(this.camera)+1)%3]),overhead:()=>once&&this.act('view',this.camera==='top'?'cue':'top'),
      spinReset:()=>this.act('spin',[0,0]),pin:()=>once&&this.act('pin'),zoomIn:()=>this.act('zoom',1.12),zoomOut:()=>this.act('zoom',1/1.12),camReset:()=>{this.yaw=this.pitch=0;this.zoom=1},next:()=>step(1),prev:()=>step(-1),
      shootBar:()=>{if(!once||!this.mine)return;if(y.phase==='place')this.act('confirm');else if(y.phase==='aim')this.act('shoot')},shoot:()=>{if(once&&this.mine&&y.phase==='aim'){if(y.call&&y.pocket<0)this.needPocket();else y.hold(true)}},
      reset:()=>once&&this.prepare(),guide:()=>{if(!once)return;const l=['full','short','off'],n=l[(l.indexOf(this.set.guide)+1)%3];this.app.save.set('guide',n);y.key='';this.say({full:'Full aiming line.',short:'Short aiming line.',off:'No aiming line.'}[n],'',1.6)},
      inspect:()=>once&&this.inspect(),touch:()=>once&&this.touchRoom()}[a.id];
    if(DO){DO();return true}return !!(this.more&&this.more(a,e));
  }
  keyup(){if(this.play.charge&&!this.app.keys.is('shoot'))this.play.hold(false)}
  // Everything about the next shot back to the start: spin, power, height of the cue, and the aim at the nearest good ball
  prepare(){const y=this.play;if(!this.mine||y.phase!=='aim')return;y.cancel();y.spin(0,0);y.lean(0);y.power=.4;this.sel=null;this.locked=false;y.faceNearest();this.hold();this.app.sound.play('move');this.say('Shot reset.','',1.4)}

  // ── choosing a ball ──
  // May this ball be hit first right now?
  mayHit(id){const l=this.play.legal;return id>0&&(!l||l.includes(id))}
  chooseBall(id){
    const y=this.play,s=y.sim;if(!s.on(id)){if(id===0&&y.phase==='place')return;this.app.sound.play('no');this.say(id?`The ${id} is not on the table.`:'The cue ball is in your hand.','',1.8);return}
    if(this.sel===id&&id===0&&this.mine&&y.phase==='aim'&&y.hand&&!this.noMove){this.sel=null;this.set1=false;y.pick();return}this.sel=id;this.app.sound.play('move');
    if(id&&this.app.more.controls.auto&&this.mine&&y.phase==='aim'){y.aimAt(s.x[id],s.z[id]);this.locked=false;this.hold()}
    this.say(id?`Ball ${id}, ${id===8?'the 8':id<8?'solid':'striped'}: ${this.mayHit(id)?'legal target':'not a legal target now'}.`:'The cue ball.'+(this.mine&&y.hand&&!this.noMove?' Press 0 again to move it.':''),id&&!this.mayHit(id)?'foul':'',2);this.onChoose&&this.onChoose(id);
  }
  // The next ball around the cue ball, the ones that may be hit first if there are any
  nextBall(d){
    const s=this.play.sim,x=s.on(0)?s.x[0]:0,z=s.on(0)?s.z[0]:0;let l=[...Array(15).keys()].map(i=>i+1).filter(i=>s.on(i));const good=l.filter(i=>this.mayHit(i));if(good.length)l=good;if(!l.length)return;
    l.sort((a,b)=>Math.atan2(s.z[a]-z,s.x[a]-x)-Math.atan2(s.z[b]-z,s.x[b]-x));const at=l.indexOf(this.sel);this.chooseBall(l[at<0?(d>0?0:l.length-1):(at+d+l.length)%l.length]);
  }
  inspect(on=!this.looking){this.looking=on;this.app.sound.play('click')}
  // F: the thing of the room that is closest to the middle of the picture
  touchRoom(){
    const a=this.app,r=a.room,v=a.view;let best=null,d=1e9;for(const q of r.spots||[]){const p=typeof q.at==='function'?q.at(r.s):q.at;if(!p)continue;const w=v.spot(...p),k=Math.hypot(w[0]-innerWidth/2,w[1]-innerHeight*.35);if(w[2]>.1&&w[0]>0&&w[0]<innerWidth&&w[1]>0&&w[1]<innerHeight&&k<d&&q!==this.lastTouch){d=k;best=q}}
    if(!best){this.lastTouch=null;this.say('Nothing to touch from here. Turn the camera a little.','',2);return}this.lastTouch=best;best.poke(r.s,a);
  }
  // A ring around the chosen ball: mint if it may be hit, orange with a cross if not
  markChosen(v){const s=this.play.sim,i=this.sel;if(i===null||i<0)return;if(!s.on(i)){this.sel=null;return}const ok=i===0||this.mayHit(i),c=ok?MINT:HOT,t=v.time,f=v.flats;f.ring(s.x[i],s.z[i],s.r[i]+.013+.002*Math.sin(t*5),Math.max(.0035,(v.thin||0)*2),c,1);f.ring(s.x[i],s.z[i],s.r[i]+.024,Math.max(.002,v.thin||0),c,.7,{dashes:8,turn:t});if(!ok)f.cross(s.x[i],s.z[i],s.r[i]*.7,HOT,1,{w:.004,list:'top',y:s.r[i]*2.05})}
  act(name,v){
    const y=this.play;if(this.reel&&name!=='pause'){this.reel.act&&this.reel.act(name,v);return}
    if(name==='view'){this.app.save.set('camera',v);this.yaw=this.pitch=0}else if(name==='zoom')this.zoom=clamp(this.zoom*v,.75,2.6);
    else if(name==='pause')this.app.pause();else if(name==='replay')this.openReel();else if(name==='pin'){y.pin=!y.pin;this.say(y.pin?'The spin stays after the shot.':'The spin goes back to the middle after the shot.','',2)}
    else if(name==='spin'){if(this.mine)y.spin(v[0],v[1])}else if(name==='lean'){if(this.mine&&y.phase==='aim')y.lean(y.tilt+v)}else if(name==='power')y.power=v;else if(name==='shoot'){if(this.mine)y.shoot()}
    else if(name==='confirm'){if(y.confirm()){this.set1=false;this.app.sound.play('tap');this.placed&&this.placed()}else this.say('The cue ball does not fit there.','foul',2)}
    else if(name==='rest'){if(this.rested!==null&&y.phase==='aim'&&!this.locked){y.angle=this.rested;this.hold()}}
  }
  choosePocket(k){this.play.pocket=k;this.app.sound.play('good');this.say(`The 8 goes into the ${POCKETS[k].name} pocket.`,'good',2.2)}
  needPocket(){this.app.sound.play('no');this.say('Call a pocket first: click one, or press Tab.','',4)}

  // ── cameras ──
  goal(){
    const y=this.play,c=this.app.cam,s=y.sim,k=this.camera,o={x:s.on(0)||s.state[0]===3?s.x[0]:y.spot[0],z:s.on(0)||s.state[0]===3?s.z[0]:y.spot[1],angle:y.angle,zoom:this.zoom,yaw:this.yaw,pitch:this.pitch};
    if(y.phase==='place')return viewGoal(c,k==='wide'?'wide':'top',{...o,zoom:1});
    if(k==='cue'&&(!this.mine||y.phase==='roll'||y.phase==='off')){if(!this.mine)return viewGoal(c,'wide',{...o,zoom:Math.min(1.1,this.zoom)});return watchGoal(c,y.angle,{yaw:this.yaw})}
    if(k==='cue')o.pitch+=y.tilt*.92;                                    // a raised cue: the camera stays above it
    if(k==='wide'&&(y.phase==='roll'||y.phase==='off'))o.x=o.z=0;if(k==='top'&&y.phase==='roll'){o.x=o.z=0}return viewGoal(c,k,o);
  }
  speed(){const y=this.play;return y.phase==='roll'?1.7:this.held&&this.held.kind==='orbit'?14:this.camera==='cue'&&y.aiming?11:4.2}

  // ── the picture ──
  scene(dt){
    if(this.reel)return this.reel.scene(dt);const v=this.app.view,y=this.play;y.paint(v,{help:this.set.guide,own:this.mine,quiet:this.quiet});this.decorate(v,y.sim,dt);this.markChosen(v);return this.dressScene(y.scene({dt,top:this.camera==='top'}),y.sim);
  }
  // The little numbers beside the balls
  labels(sim,at){const all=this.set.numbers||this.app.more.access.marks,one=this.sel>0?this.sel:0;if(!all&&!one){if(this.hadTags){this.ui.numbers([]);this.hadTags=false}return}this.hadTags=true;const v=this.app.view,l=[],p=[0,0,0];for(let i=1;i<16;i++)if(sim.on(i)&&(all||i===one)){at(i,p);const s=v.spot(p[0],p[1]+sim.r[i]*1.1,p[2]);if(s[2]>0)l.push({id:i,x:s[0]+13,y:s[1]-11,on:i===one})}this.ui.numbers(l)}
  // What the keys do right now, for the line at the lower edge: [[actions], word]
  hints(){
    const y=this.play,p=y.phase;if(!this.mine)return p==='roll'||p==='off'||p==='show'?[[['view'],'camera'],[['overhead'],'from above'],[['camLeft','camRight'],'turn'],[['pause'],'pause']]:null;
    if(p==='place')return [[['aimLeft','aimRight','powerUp','powerDown'],'move the cue ball'],[['shootBar'],'put it down'],[['fine'],'small steps']];if(p==='pull')return [[['pause'],'cancel']];
    if(p==='aim')return [[['aimLeft','aimRight'],'aim'],[['powerUp','powerDown'],'power'],[['shoot'],'hold and let go'],[['next'],y.call?'pocket':'next ball'],[['tiltUp','tiltDown'],'raise the cue'],[['inspect'],'balls'],[['help'],'all keys']];return p==='roll'?[[['view'],'camera'],[['overhead'],'from above']]:null;
  }
  get modeName(){return {normal:'Normal',crazy:'Crazy',china:'China Mode',breaks:'The Break Show',practice:'Practice',tutorial:'Tutorial'}[this.id]||''}
  hud(){
    const y=this.play,f=[...(this.foot?this.foot():[])];if(this.mine&&y.phase==='place')f.unshift(['Place the cue ball here',()=>this.act('confirm'),'main','check']);else if(this.mine&&y.phase==='aim'&&y.hand&&!this.noMove)f.push(['Move the cue ball',()=>{this.set1=false;y.pick()},'','hand']);
    return {...this.cards(),view:this.camera,power:y.power,live:y.phase==='pull'||y.phase==='show'?y.pulled:undefined,pulling:y.phase==='pull',side:y.side,up:y.up,tilt:y.tilt,pin:y.pin,time:this.began,mode:this.modeName,sel:this.sel,ok:this.sel>0&&this.mayHit(this.sel),hints:this.app.more.controls.hints?this.hints():null,balls:this.looking?[...Array(15).keys()].map(i=>[i+1,!y.sim.on(i+1),this.mayHit(i+1)]):null,rest:[...Array(15).keys()].filter(i=>y.sim.on(i+1)).length,shoot:this.mine&&y.phase==='aim',replay:y.films.length>0&&(y.phase==='aim'||y.phase==='place'||y.phase==='off'),foot:f};
  }

  // ── replay ──
  openReel(o){const y=this.play;if(!y.films.length||y.phase==='roll'||y.phase==='stroke'||y.phase==='pull'||y.phase==='show')return;this.app.sound.play('click');this.reel=new Reel(this,y.films,o);this.ui.hud.hidden=this.ui.foot.hidden=true;this.ui.say('');this.app.layout()}
  closeReel(){if(!this.reel)return;this.reel.close();this.reel=null;this.ui.foot.hidden=false;this.app.layout()}
}
