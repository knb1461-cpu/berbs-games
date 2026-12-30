// What all modes at the table have in common: aiming with pointer and keys, cameras, pause, messages, replays.
// A mode adds its own rules on top (normal.js, crazy.js, practice.js, lessons.js, china.js).
import {clamp,wrap,deg} from './math.js';
import {EX,EZ,RAIL_TOP} from './model.js';
import {R,HX,HZ,POCKETS} from './table.js';
import {pocketNear} from './play.js';
import {VIEWS,viewGoal,watchGoal} from './cameras.js';
import {Reel} from './reel.js';

export class Session{
  constructor(app,id){
    this.app=app;this.id=id;this.play=app.play;this.ui=app.ui;this.queue=[];this.mine=false;this.paused=false;this.reel=null;this.zoom=1;this.yaw=0;this.pitch=0;this.held=null;this.locked=false;this.rested=null;this.still=null;this.quiet=false;this.said='';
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
    this.keys(dt);this.play.update(dt);this.tick(dt);
  }
  keys(dt){
    const k=this.app.hands.held,p=this.play,ui=this.ui;if(ui.open||!k.size&&!this.edge()){this.keyT=0;return}
    const n=(k.has('d')?1:0)-(k.has('a')?1:0),shift=k.has('Shift');
    if(n&&p.phase==='aim'&&this.mine){this.keyT=(this.keyT||0)+dt;const fast=shift?.0045:clamp(.05+(this.keyT-.25)*.35,.05,.6);p.nudge(n*fast*dt);this.hold()}else if(!n)this.keyT=0;
    const w=(k.has('w')?1:0)-(k.has('s')?1:0);if(w){this.powT=(this.powT||0)+dt;p.power=clamp(p.power+w*dt*(shift?.05:clamp(.1+this.powT*.35,.1,.6)),.01,1)}else this.powT=0;
    const q=(k.has('e')?1:0)-(k.has('q')?1:0);if(q){this.yaw=wrap(this.yaw+q*dt*1.5)}
    const s=(k.has('ArrowRight')?1:0)-(k.has('ArrowLeft')?1:0),u=(k.has('ArrowUp')?1:0)-(k.has('ArrowDown')?1:0);if((s||u)&&this.mine)p.spin(p.side+s*dt*.55,p.up+u*dt*.55);
    const e=this.edge();if(e){p.nudge(e*dt*.8)}
  }
  // In the view down the cue the pointer pushes against the edge of the window to keep turning
  edge(){const h=this.app.hands.p;if(this.camera!=='cue'||!this.mine||this.locked||this.play.phase!=='aim'||!h.inside||h.touch||h.down||this.still)return 0;return h.x<14?-1:h.x>innerWidth-15?1:0}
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
    if(y.phase!=='aim'||this.locked)return;if(this.still){if(Math.hypot(p.x-this.still[0],p.y-this.still[1])<9)return;this.still=null}
    this.steer(p,p.shift?.2:1);clearTimeout(this.restT);this.restT=setTimeout(()=>{if(this.play.phase==='aim')this.rested=this.play.angle},170);
  }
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
  key(e,k){
    const y=this.play;if(this.reel)return this.reel.key(e,k);const a=document.activeElement,onButton=a&&a.closest&&a.closest('button,[role=slider],input,select');
    if(k==='Escape'){if(y.phase==='pull'){y.cancel();this.held=null;this.say('Shot cancelled.');return true}this.act('pause');return true}
    if(this.ownKey&&this.ownKey(e,k))return true;
    if(k==='c'&&!e.repeat){this.act('view',VIEWS[(VIEWS.indexOf(this.camera)+1)%3]);return true}
    if(k==='x'){this.act('spin',[0,0]);return true}if(k==='p'&&!e.repeat){this.act('pin');return true}if(k==='+'||k==='='){this.act('zoom',1.12);return true}if(k==='-'){this.act('zoom',1/1.12);return true}
    if(k==='Tab'&&y.call&&this.mine&&y.phase==='aim'){this.choosePocket((y.pocket+(e.shiftKey?5:1)+6)%6);return true}
    if((k==='Enter'||k===' ')&&onButton)return false;
    if(k==='Enter'&&!e.repeat){if(!this.mine)return true;if(y.phase==='place')this.act('confirm');else if(y.phase==='aim')this.act('shoot');return true}
    if(k===' '){if(!e.repeat&&this.mine&&y.phase==='aim'){if(y.call&&y.pocket<0)this.needPocket();else y.hold(true)}return true}
    return ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','a','d','w','s','q','e'].includes(k);
  }
  keyup(e,k){if(k===' ')this.play.hold(false)}
  act(name,v){
    const y=this.play;if(this.reel&&name!=='pause'){this.reel.act&&this.reel.act(name,v);return}
    if(name==='view'){this.app.save.set('camera',v);this.yaw=this.pitch=0}else if(name==='zoom')this.zoom=clamp(this.zoom*v,.75,2.6);
    else if(name==='pause')this.app.pause();else if(name==='replay')this.openReel();else if(name==='pin'){y.pin=!y.pin;this.say(y.pin?'The spin stays after the shot.':'The spin goes back to the middle after the shot.','',2)}
    else if(name==='spin'){if(this.mine)y.spin(v[0],v[1])}else if(name==='power')y.power=v;else if(name==='shoot'){if(this.mine)y.shoot()}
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
    if(k==='wide'&&(y.phase==='roll'||y.phase==='off'))o.x=o.z=0;if(k==='top'&&y.phase==='roll'){o.x=o.z=0}return viewGoal(c,k,o);
  }
  speed(){const y=this.play;return y.phase==='roll'?1.7:this.held&&this.held.kind==='orbit'?14:this.camera==='cue'&&y.aiming?11:4.2}

  // ── the picture ──
  scene(dt){
    if(this.reel)return this.reel.scene(dt);const v=this.app.view,y=this.play;y.paint(v,{help:this.set.guide,own:this.mine,quiet:this.quiet});this.decorate(v,y.sim,dt);return this.dressScene(y.scene({dt,top:this.camera==='top'}),y.sim);
  }
  // The little numbers beside the balls
  labels(sim,at){if(!this.set.numbers){if(this.hadTags){this.ui.numbers([]);this.hadTags=false}return}this.hadTags=true;const v=this.app.view,l=[],p=[0,0,0];for(let i=1;i<16;i++)if(sim.on(i)){at(i,p);const s=v.spot(p[0],p[1]+sim.r[i]*1.1,p[2]);if(s[2]>0)l.push({id:i,x:s[0]+13,y:s[1]-11})}this.ui.numbers(l)}
  hud(){
    const y=this.play,f=[...(this.foot?this.foot():[])];if(this.mine&&y.phase==='place')f.unshift(['Place the cue ball here',()=>this.act('confirm'),'main','check']);else if(this.mine&&y.phase==='aim'&&y.hand&&!this.noMove)f.push(['Move the cue ball',()=>{this.set1=false;y.pick()},'','hand']);
    return {...this.cards(),view:this.camera,power:y.power,live:y.phase==='pull'||y.phase==='show'?y.pulled:undefined,pulling:y.phase==='pull',side:y.side,up:y.up,pin:y.pin,shoot:this.mine&&y.phase==='aim',replay:y.films.length>0&&(y.phase==='aim'||y.phase==='place'||y.phase==='off'),foot:f};
  }

  // ── replay ──
  openReel(o){const y=this.play;if(!y.films.length||y.phase==='roll'||y.phase==='stroke'||y.phase==='pull'||y.phase==='show')return;this.app.sound.play('click');this.reel=new Reel(this,y.films,o);this.ui.hud.hidden=this.ui.foot.hidden=true;this.ui.say('');this.app.layout()}
  closeReel(){if(!this.reel)return;this.reel.close();this.reel=null;this.ui.foot.hidden=false;this.app.layout()}
}
export {EX,EZ,deg};
