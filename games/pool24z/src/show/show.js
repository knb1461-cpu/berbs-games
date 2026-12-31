// Plays a take: the clock, slow motion, sounds, film cameras, captions. The live show, every replay and the upright highlight
// all run through this one player, so they cannot differ from each other.
import {clamp,smooth} from '../math.js';
import {R,FOOT} from '../table.js';
import {POTTED,MOVING} from '../physics.js';
import {Stand,DT} from './tape.js';
import {Fx,TRAIN,twist} from '../twists.js';
import {TwistLook} from '../fxview.js';
import {cuePose,strokeGap,inTray} from '../play.js';
import {Camera,viewGoal} from '../cameras.js';
import {h} from '../dom.js';
import * as S from '../shaders.js';
import {tiger,skeleton,SOFT} from './guests.js';
import {Paper,BOARD,PARTED,LINKS,board} from './things.js';

const NONE=[0,0,0,0],MOON=[95,224,208],GOLD=[255,196,60],WHITE=[255,255,255];
// The glowing target: rings on the cloth where the cue ball should be when it touches the rack, and rings upright in front of the ball
export function mark(v,g,k=1){
  if(k<=.01)return;const f=v.flats,{x,z,a}=g,p=.5+.5*Math.sin(v.time*4.2),bx=FOOT-Math.cos(a)*R*1.12,bz=Math.sin(a)*R*1.12,add={list:'add'};
  f.glow(x,z,.17,MOON,(.3+.14*p)*k);f.ring(x,z,2*R,.0026,MOON,.85*k,add);f.ring(x,z,2*R*.66,.002,MOON,.7*k,add);f.ring(x,z,2*R*.33,.002,GOLD,.95*k,add);f.disc(x,z,.0052,GOLD,k,add);
  for(const [r,c,q] of [[.052+.004*p,MOON,.55],[.034,MOON,.7],[.017,GOLD,.9]])v.sprites.add(bx,R,bz,r,c[0]/255,c[1]/255,c[2]/255,q*k,3);v.sprites.add(bx,R,bz,.011,1,.86,.45,k,1);
}
export class Show{
  // acts: {name: class of the scene}
  constructor(app,guests,acts){
    Object.assign(this,{app,g:guests,kinds:acts,acts:{},act:null,take:null,t:0,speed:1,playing:false,on:false,view:'show',tall:false,parts:null,part:0,loud:true,was:''});const v=app.view;this.paper={board:new Paper(v,768,336),card:new Paper(v,512,340)};
    this.stand=new Stand();this.look=new TwistLook();this.lens=new Camera();this.word=h('p',{class:'filmword','aria-live':'polite'});this.tag=h('p',{class:'filmtag'});this.roll={state:new Uint8Array(16),vx:new Float32Array(16),vz:new Float32Array(16)};
  }
  // clip: only the best parts, upright
  open(take,{from=take.from,clip=false,tall=clip,view='show',tag=''}={}){
    this.wear(take);this.parts=clip?this.act.cuts:null;this.tall=tall;this.view=view;this.part=0;this.t=clip?this.from:clamp(from,take.from,take.to);this.playing=true;this.tag.textContent=tag;
    if(!this.on){this.on=true;this.app.ui.root.append(this.word,this.tag);this.app.ui.root.classList.add('film24')}return this;
  }
  // The whole take is ready and goes on where the beginning is now
  swap(take){this.wear(take);this.playing=true}
  wear(take){this.take=take;const k=take.scene;this.act=this.acts[k]||(this.acts[k]=new this.kinds[k](this));if(this.act.take!==take)this.act.open(take);this.fx=take.twist?new Fx(take.twist.id,take.twist.d):null}
  get from(){return this.parts?this.parts[0][0]:this.take.from}
  get to(){return this.parts?this.parts[this.parts.length-1][1]:this.take.to}
  seek(t){this.t=clamp(t,this.from,this.to);if(this.parts){this.part=0;while(this.part<this.parts.length-1&&this.t>this.parts[this.part][1])this.part++;if(this.t<this.parts[this.part][0])this.t=this.parts[this.part][0]}}
  // A highlight has gaps. This is its own clock without them.
  get length(){return this.parts?this.parts.reduce((s,[a,b])=>s+b-a,0):this.take.to}
  get clock(){if(!this.parts)return this.t;let s=0;for(let i=0;i<this.part;i++)s+=this.parts[i][1]-this.parts[i][0];return s+this.t-this.parts[this.part][0]}
  go(c){if(!this.parts){this.seek(c);return}for(let i=0;i<this.parts.length;i++){const [a,b]=this.parts[i];if(c<=b-a||i===this.parts.length-1){this.part=i;this.t=clamp(a+c,a,b);return}c-=b-a}}
  // Plays on. The pace of the scene changes on the way, so this goes in small steps.
  run(dt){
    if(!this.playing)return;const a=this.act;let left=Math.min(dt,.1)*this.speed,t=this.t;const from=t;
    while(left>1e-6){const s=Math.min(left,1/240);t+=s*a.pace(t);left-=s;const end=this.parts?this.parts[this.part][1]:this.to;if(t>=end){this.sounds(from,end);if(this.parts&&this.part<this.parts.length-1){this.part++;this.t=this.parts[this.part][0];this.retune();return}this.t=end;this.playing=false;return}}
    this.sounds(from,t);this.t=t;
  }
  sounds(a,b){
    if(!this.loud)return;const s=this.app.sound;for(const e of this.take.log)if(e.t>=a&&e.t<b)s.hear(e);for(const [t,f] of this.act.cues)if(t>=a&&t<b)f(s,this);for(const [t,on] of this.act.music)if(t>=a&&t<b)this.tune(on);
  }
  // How fast the balls roll right now, for the quiet sound of rolling
  rolling(){const k=this.take.tape,n=clamp(Math.floor((this.t-k.from)/DT),0,k.n-2),r=this.roll;for(let i=0;i<16;i++){const m=k.s[n*16+i]===MOVING,p=n*48+i*3,q=p+48;r.state[i]=m?MOVING:0;if(m){const x=(k.p[q]-k.p[p])/DT,z=(k.p[q+2]-k.p[p+2])/DT,l=Math.hypot(x,z);r.vx[i]=l>9?0:x;r.vz[i]=l>9?0:z}}return r}
  // The music of the show. 'room': back to what plays in this room. late: it should have started this many seconds ago
  tune(on,late=0){
    const s=this.app.sound;if(on==='room'){s.music(this.app.musicName||this.app.worn.room);s.quiet(false,.5);return}if(!on||this.speed!==1){s.quiet(true);return}
    s.tuneName='';s.music('show');if(late>0&&s.tune&&s.ctx){const q=60/s.tune.bpm/4,n=Math.max(0,Math.ceil((late-.19)/q));s.tune.step=n;s.tune.at=s.ctx.currentTime+n*q+.25-late}s.quiet(false);
  }
  // Somebody jumped to another place: what should play there?
  retune(){let w=null;for(const m of this.act.music)if(m[0]<=this.t)w=m;if(w)this.tune(w[1],this.t-w[0]);else this.tune(false)}
  // ── the picture ──
  get frame(){if(!this.tall)return null;const v=this.app.view,k=v.el.height/v.h,hh=v.h*.86,w=Math.min(v.w*.96,hh*9/16),H=w*16/9;return {x:(v.w-w)/2,y:(v.h-H)*.3,w,h:H,k}}
  get still(){return !this.tall&&!this.app.data.settings.motion}              // reduced motion: one camera that stands still
  camera(t){
    const v=this.app.view,a=this.act,s=this.app.data.settings,walls=v.look().walls;let c;
    if(this.view==='top'){const l=this.lens;l.motion=false;l.size(v.w,v.h,[0,0,0,90]);l.sx=l.sy=0;l.jump(viewGoal(l,'top',{x:0,z:0}));l.step(0);const o=l.out(null);return {...o,near:.03,far:900}}
    if(this.view==='low')c=a.low(t);else c=this.still?a.calm(t):a.shot(t,this.tall);
    // a room can be smaller than the shot: then the camera comes closer and sees wider
    if(walls){let k=1;for(let i=0;i<3;i++){const d=c.eye[i]-c.at[i],lo=walls[0][i],hi=walls[1][i],e=c.eye[i];if(i===1&&e<hi)continue;if(e<lo&&d<0)k=Math.min(k,(lo-c.at[i])/d);else if(e>hi&&d>0)k=Math.min(k,(hi-c.at[i])/d)}if(k<1&&k>.2){c={...c,eye:c.eye.map((e,i)=>c.at[i]+(e-c.at[i])*k),fov:Math.min(1.5,2*Math.atan(Math.tan(c.fov/2)/k))}}}
    // narrow windows see at least as much from left to right as a 4:3 picture
    const wide=this.tall?9/16:v.w/v.h;if(!this.tall&&wide<1.3)c={...c,fov:Math.min(1.75,2*Math.atan(Math.tan(c.fov/2)*1.3/wide))};
    const j=s.shake&&s.motion?a.jolt(t):0;if(j>1e-4){const w=[Math.sin(t*97)*j,Math.sin(t*131+1)*j,Math.sin(t*113+2)*j*.6];c={...c,eye:c.eye.map((e,i)=>e+w[i]),at:c.at.map((e,i)=>e+w[i]*.6)}}
    return c;
  }
  // The scoreboard behind the table. n: balls that are down
  sign(n,o={}){if(this.plain)return;const s=this.app;board(s.view,this.paper.board,{x:BOARD.x,text:n+'/15',midnight:s.data.settings.board==='midnight'&&s.save.found>=20,...o})}
  cue(t){const q=this.take.shot;if(!q)return [];const u=t+this.take.facts.t0,c=q.cmd;return u>.25?[]:[cuePose(q.cue,q.x,q.r,q.z,c.angle,c.side,c.up,q.steep,u<0?strokeGap(u,c.power):-Math.min(.05,u*.6),{alpha:clamp(1-u*5,0,1)})]}
  // The twist that is on for a while: how it looked at this moment
  twist(t){
    const w=this.take.twist,f=this.fx;if(!w||t<w.from||t>w.to+.3)return 0;f.live=true;f.t=t-w.from;f.posts=[0,0,0];f.charges=2;const l=this.look;l.clear();for(const e of w.events)if(e.t<=t){const u=t-e.t;if(e.type==='post'){f.posts[e.k]++;l.hot[e.k]=Math.max(l.hot[e.k],Math.exp(-4.5*u))}else if(e.type==='boost'){f.charges--;l.kick=Math.exp(-4*u)}else if(e.type==='portal'){const q=Math.exp(-3*u);l.warp=[q,q]}}
    if(f.id==='train')f.train=-TRAIN.end+Math.max(0,f.t-TRAIN.start)*TRAIN.speed;return smooth(w.from,w.from+.16,t)*(1-smooth(w.to,w.to+.3,t));
  }
  words(t){const w=this.take.twist;return this.act.words(t)||(w&&t>w.from+.02&&t<w.from+.95?twist(w.id).name:'')}
  // own: a camera from somewhere else, for a look at this moment. Then there are no words over the picture.
  scene(own=null){
    const v=this.app.view,t=this.t,a=this.act,k=this.take,s=this.stand.seek(k.tape,t),g=this.g,p=a.lamp(t);
    g.hide();a.pose(t);v.lampSwing[0]=p[0];v.lampSwing[1]=p[1];v.lampSwing[2]=p[2];v.lampSwing[3]=p[3]||0;v.lampSwing[4]=p[4]||0;v.lampSwing[5]=p[5]||0;v.lampOn=a.light(t);v.wave=a.wave(t)||NONE;v.flap=a.flap(t);
    const f=own?null:this.frame,c=own||this.camera(t);if(f)v.camera(c,f.w,f.h);else v.camera(c);
    if(a.shades(t)){v.shadow=g.shadow;const [x,z]=a.sun(t);g.shadow.paint(kit=>{g.cast(kit);a.cast(kit,t)},x,z)}else g.shadow.on=false;
    const w=this.twist(t),down=k.down.filter(d=>d.t<=t&&s.state[d.id]===POTTED).sort((x,y)=>x.t-y.t),o={sim:s,at:(i,q)=>s.at(i,q),cues:this.cue(t),tray:i=>inTray(s,down,i,t)};
    if(w)this.look.flats(v,this.fx,v.time,w);a.flats(v,t);a.change(o,t);
    // where it should have touched, and where it did
    if(k.goal&&t<.5){mark(v,k.goal,1-smooth(.04,.4,t));if(t>0)v.flats.ring(k.facts.x,k.facts.z,R-.001,.0022,WHITE,.9*(1-smooth(.15,.5,t)))}
    o.first=()=>a.first(v,t);o.solid=()=>{if(w)this.look.solids(v,this.fx,v.time,w);g.draw(v);a.solid(v,t)};o.glass=()=>{a.glass(v,t);a.burst.paint(v.sprites,t)};if(f)o.frame=[Math.round(f.x*f.k),Math.round((v.h-f.y-f.h)*f.k),Math.round(f.w*f.k),Math.round(f.h*f.k)];
    if(!own)this.tell(this.words(t));return o;
  }
  tell(text){const v=this.app.view,b=this.frame||{x:0,y:0,w:v.w,h:v.h},put=(e,y)=>{e.style.transform=`translate(${(b.x+b.w/2).toFixed(0)}px,${y.toFixed(0)}px) translate(-50%,-50%)`},size=v.w+'x'+v.h;if(!this.app.data.settings.captions)text='';
    if(text!==this.was||size!==this.size){this.was=text;this.size=size;this.word.textContent=text;this.word.classList.toggle('on',!!text);const bar=this.app.ui.film.querySelector('.reel');this.room=bar?bar.getBoundingClientRect().top-20:1e9}   // above the bar of the replay
    if(text)put(this.word,Math.min(b.y+b.h*.8,this.room));if(this.tag.textContent)put(this.tag,b.y+b.h*.045);const low=this.tag.textContent?Math.round(b.y+b.h*.045)+14:0;if(low!==this.low){this.low=low;this.app.ui.root.style.setProperty('--tag',low+'px')}}
  // All programs of the graphics card a show needs. They are translated on the side while the guests are being made.
  early(){
    const v=this.app.view,sh='#define SHADOW\n',ball=(v.detail>0?'#define MIRROR\n':'')+sh,l=[v.program('cue',S.cueVS,S.cueFS),v.program('cloth'+sh,S.clothVS,sh+S.clothFS),v.program('fold'+sh,S.foldVS,sh+S.clothFS),v.program('fold',S.foldVS,S.clothFS),v.program('ball'+ball,S.ballVS,S.ballFS(ball))];
    for(const k of [sh,PARTED,LINKS+sh,tiger.COAT,skeleton.VARIANT])l.push(v.program('kit'+k,S.kitVS(k),S.kitFS(k)));for(const k of ['',PARTED,LINKS,SOFT,skeleton.VARIANT])l.push(v.program('depth'+k,S.kitVS(k),S.depthFS));return l;
  }
  // Draws a few moments very small, so that everything is ready on the graphics card before the show
  *warm(take,times){const v=this.app.view;this.open(take);this.playing=false;for(const t of times){this.seek(t);v.flats.clear();v.sprites.n=0;v.draw(this.scene(),[0,0,64,36]);yield}this.close()}
  // Gives everything on the table back to normal play
  close(){const v=this.app.view;v.lampSwing.fill(0);v.lampOn=1;v.wave=NONE;v.flap=0;v.shadow=null;this.g.shadow.on=false;this.g.hide();this.playing=this.on=false;this.word.remove();this.tag.remove();this.was='';this.word.textContent='';this.word.classList.remove('on');this.app.ui.root.classList.remove('film24');this.app.ui.root.style.removeProperty('--tag');this.low=0}
  free(){for(const k in this.acts)this.acts[k].free();this.acts={};this.paper.board.free();this.paper.card.free()}
}
