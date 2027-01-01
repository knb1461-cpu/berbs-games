// What Practice and the lessons know about shots: layouts, what counts as done, a shot that works, and what a shot did.
// No page and no pictures in here, so the tests can play every lesson.
import {R,HX,HZ,HEAD,POCKETS,RAILS,rack,free} from './table.js';
import {Sim,cueSpeed} from './physics.js';
import {facts} from './rules.js';
import {shots} from './ai.js';
import {PHYSICS as P} from './data.js';
import {wrap,deg} from './math.js';

const turned=(u,a)=>[u[0]*Math.cos(a)-u[1]*Math.sin(a),u[0]*Math.sin(a)+u[1]*Math.cos(a)],unit=(x,z)=>{const l=Math.hypot(x,z)||1;return [x/l,z/l]};
// A ball at x, z that should go into pocket k: u is the way there, ghost the place of the cue ball at the touch, cue a place for
// the cue ball that far away. cut: how many degrees the shot is off the straight line.
export function shotLine(x,z,k,far,cut=0){const p=POCKETS[k],u=unit(p.mx-x,p.mz-z),g=[x-u[0]*2*R,z-u[1]*2*R],d=turned(u,deg(cut));return {u,ghost:g,cue:[g[0]-d[0]*far,g[1]-d[1]*far],angle:Math.atan2(d[1],d[0])}}
const ball=(id,x,z)=>({id,x,z});
// A place this far from the mouth of pocket k. off: how many degrees beside the middle line of the pocket
export const before=(k,far,off=0)=>{const p=POCKETS[k],u=turned([p.ax,p.az],deg(off));return [p.mx-u[0]*far,p.mz-u[1]*far]};

// ── ready-made layouts for Practice ──
const straight=(id,x,z,k,far)=>[ball(0,...shotLine(x,z,k,far).cue),ball(id,x,z)];
export const PRESETS=[
  {id:'rack',name:'Full rack',note:'Everything on the table.',balls:s=>[ball(0,HEAD,0),...rack(s)],power:.6},
  {id:'empty',name:'Empty cloth',note:'Only the cue ball. Add what you like.',balls:()=>[ball(0,HEAD,0)],power:.4},
  {id:'straight',name:'Straight shot',note:'Cue ball, ball and pocket on one line.',balls:()=>straight(1,.42,-.06,2,.7),power:.4},
  {id:'cut',name:'Cut shot',note:'Hit the ball on its side to send it away at an angle.',balls:()=>{const l=shotLine(.62,-.16,2,.78,34);return [ball(0,...l.cue),ball(3,.62,-.16)]},power:.4},
  {id:'bank',name:'Bank shot',note:'The ball goes to a cushion first, then into the pocket.',balls:()=>[ball(0,.6,.42),ball(5,.42,-.2)],power:.45},
  {id:'kick',name:'Kick shot',note:'The way is blocked: go over a cushion with the cue ball.',balls:()=>[ball(0,-.45,.05),ball(11,.35,.3),ball(4,1.14,.53)],power:.45},
  {id:'stop',name:'Stop shot',note:'A little below the middle: the cue ball stays where it hits.',balls:()=>straight(2,.4,-.08,2,.6),power:.55,up:-.17},
  {id:'draw',name:'Draw',note:'Low on the cue ball: it comes back.',balls:()=>straight(6,.35,-.1,2,.45),power:.6,up:-.42},
  {id:'follow',name:'Follow',note:'High on the cue ball: it runs after the ball.',balls:()=>straight(7,.1,.05,2,.45),power:.4,up:.4},
  {id:'break',name:'Break',note:'Full power at the front ball.',balls:s=>[ball(0,HEAD-.12,.16),...rack(s)],power:1,up:.06}
];

// ── what one shot did ──
// film: the shot as stored for replays. Everything is read from the same simulation that was played.
export function study(film){
  const f=facts(film.log),s=new Sim().copy(film.start),c=film.cmd;s.strike(c.angle,cueSpeed(c.power),c.side,c.up,c.tilt||0);const o={facts:f,spin:null,from:[film.start.x[0],film.start.z[0]],rails:[f.cueRails,f.first?film.log.filter(e=>e.type==='rail'&&e.a===f.first).length:0]};
  if(f.first){while(s.time+P.step<f.firstT)s.step();const v=Math.hypot(s.vx[0],s.vz[0])||1e-6,dx=s.vx[0]/v,dz=s.vz[0]/v,r=s.r[0];o.speed=v;o.dir=[dx,dz];o.spin={roll:(s.wx[0]*dz-s.wz[0]*dx)*r/v,side:s.wy[0]*r/v};o.touch=[f.spot[0],f.spot[1]];const b=f.first;o.object=[film.start.x[b],film.start.z[b]];o.push=unit(o.object[0]-o.touch[0],o.object[1]-o.touch[1])}
  return o;
}
export function spinText(s){
  if(!s)return '–';const r=s.roll,side=Math.abs(s.side)>.12?`, ${s.side>0?'right':'left'} side`:'';return (r>1.12?`Topspin ${Math.round((r-1)*100)}%`:r>.82?'Rolling':r>.12?'Half rolling':r>-.12?'Sliding':`Backspin ${Math.round(-r*100)}%`)+side;
}
// A path with as few points as possible: off is how far a point may lie beside the straight line
export function tidy(l,off=.0012){
  if(l.length<3)return l.slice();const o=[l[0]];let a=0;
  for(let i=2;i<l.length;i++){const [x,z]=l[a],dx=l[i][0]-x,dz=l[i][1]-z,d=Math.hypot(dx,dz)||1e-9;for(let k=a+1;k<i;k++)if(Math.abs((l[k][0]-x)*dz-(l[k][1]-z)*dx)/d>off){a=i-1;o.push(l[a]);break}}
  o.push(l[l.length-1]);return o;
}
// A shot with a circle for the cue ball. The computer has made it once, so it can be done.
export function challenge(rnd){
  const s=new Sim();
  for(let n=0;n<600;n++){
    const k=rnd.int(6),side=POCKETS[k].side,id=1+rnd.int(15),[x,z]=before(k,rnd.range(.2,.75),rnd.range(-1,1)*(side?24:20)),cut=rnd.range(6,36)*(rnd()<.5?-1:1),l=shotLine(x,z,k,rnd.range(.3,.7),cut);if(id===8)continue;
    for(let i=0;i<16;i++)s.take(i);if(!free(s,x,z)||Math.abs(x)>HX-.1||Math.abs(z)>HZ-.1)continue;s.put(id,x,z);if(!free(s,...l.cue)||Math.abs(l.cue[0])>HX-.09||Math.abs(l.cue[1])>HZ-.09)continue;s.put(0,...l.cue);
    const shot={angle:l.angle,power:rnd.range(.28,.5),side:0,up:rnd.pick([0,0,.3,-.35])};s.strike(shot.angle,cueSpeed(shot.power),0,shot.up);s.run(16);
    if(!s.on(0)||s.on(id)||!s.log.some(e=>e.type==='pot'&&e.a===id&&e.b===k)||Math.abs(s.x[0])>HX-.16||Math.abs(s.z[0])>HZ-.14||Math.hypot(s.x[0]-l.cue[0],s.z[0]-l.cue[1])<.32)continue;
    return {balls:[ball(0,...l.cue),ball(id,x,z)],target:{x:s.x[0],z:s.z[0],r:.13},ball:id,pocket:k,shot};
  }
  return null;
}
// The angle of a ball before and after a cushion, measured from the straight way in
export function rebound(film,id,rail){
  const l=film.log.filter(e=>(e.a===id||e.type==='hit'&&e.b===id)&&['hit','rail','jaw','pot'].includes(e.type)),i=l.findIndex(e=>e.type==='rail'&&e.a===id&&e.b===rail);if(i<0)return null;const n=RAILS[rail],at=l[i],a=i?l[i-1]:{x:film.start.x[id],z:film.start.z[id]},b=l[i+1]||film.rest&&film.rest[id];if(!b)return null;const one=p=>{const dx=p.x-at.x,dz=p.z-at.z;return Math.atan2(Math.abs(dx*n.tx+dz*n.tz),Math.abs(dx*n.nx+dz*n.nz))*180/Math.PI};return {x:at.x,z:at.z,a,b,in:one(a),out:one(b)};
}
// Places in diamonds, the way players say it: eight along the table, four across. 0 · 0 is the far left corner.
export const diamonds=(x,z,digits=1)=>`${((x+HX)/(2*HX)*8).toFixed(digits)} · ${((z+HZ)/(2*HZ)*4).toFixed(digits)}`;
// Too thick or too thin? Compares where the ball was hit with where it should have been hit for the way u.
export function thickness(o,u){const d=o.dir,ang=n=>wrap(Math.atan2(n[1],n[0])-Math.atan2(d[1],d[0])),need=ang(u),got=ang(o.push)*Math.sign(need||1),off=got-Math.abs(need);return {off,side:Math.abs(off)<deg(.35)?'right':off<0?'thick':'thin'}}

// ── the lessons ──
// A step: text, balls, start of the aim, what is shown, and judge(study, end, step) → {ok, say}. demo: a shot that passes.
const L1=before(2,.4,-10),L2=before(2,.22),L3=before(2,.4),L4=before(2,.8,-15),L6=before(3,.45,-6),L7=before(2,.34,-6);
const A1=shotLine(...L1,2,.4),A2=shotLine(...L2,2,.35,28),A3=shotLine(...L3,2,.4,32),A4=shotLine(...L4,2,.35),A6=shotLine(...L6,3,.45,10),A7=shotLine(...L7,2,.42,7);
const potted=(o,id)=>o.facts.pots.find(p=>p.ball===id),miss=o=>!o.facts.first?'You missed the ball completely. Try again.':o.facts.scratch?'The cue ball went in as well. Try a little softer.':'Not in yet. Try again.';
// Lesson 5: from the ball to the cushion to the pocket. mark: where the ball has to meet the cushion
const B5={cue:[.519,-.019],ball:[.4,-.44],angle:-1.8376,power:.5,mark:.353};
const N7=[ball(0,...A7.cue),ball(3,...L7),ball(6,.1,.4),ball(11,.9,.38)];
export const LESSONS=[
  {name:'Line it up',steps:[
    {text:'Aim until the see-through ball sits on the ring.',near:[.62,-.12],aimOnly:true,balls:[ball(0,...A1.cue),ball(1,...L1)],turn:.13,power:.3,ghost:A1.ghost,pocket:2,demo:{angle:A1.angle,power:.3,side:0,up:0}},
    {text:'Now press, pull back and let go to sink the ball.',near:[.62,-.12],balls:[ball(0,...A1.cue),ball(1,...L1)],keep:true,power:.3,ghost:A1.ghost,pocket:2,demo:{angle:A1.angle,power:.3,side:0,up:0},judge:o=>potted(o,1)?{ok:true,say:o.facts.scratch?'Straight in. A little softer, and the cue ball stays out.':'Straight in.'}:{ok:false,say:o.facts.first?'Close. Put the see-through ball exactly on the ring first.':miss(o)}}]},
  {name:'Find the speed',steps:[
    {text:'Sink the ball so gently that the cue ball stops inside the circle.',near:[.68,-.1],balls:[ball(0,...A2.cue),ball(2,...L2)],aim:A2.angle+.004,power:.75,zone:{x:1,z:-.21,r:.2},pocket:2,demo:{angle:A2.angle,power:.32,side:0,up:0},judge:(o,s,q)=>{const pot=potted(o,2),z=q.zone,d=s.on(0)?Math.hypot(s.x[0]-z.x,s.z[0]-z.z):9;if(pot&&d<z.r)return {ok:true,say:'That is the right speed.'};
      if(o.facts.scratch)return {ok:false,say:'The cue ball fell in. Pull back less.'};if(!pot)return {ok:false,say:miss(o)};const went=Math.hypot(s.x[0]-o.touch[0],s.z[0]-o.touch[1]);return {ok:false,say:went>.45?'In, but too fast: the cue ball ran out of the circle.':'In, but the cue ball did not reach the circle. A bit more power.'}}}]},
  {name:'Cut the angle',steps:[
    {text:'Hit the ball on its side so that it leaves towards the lit pocket.',near:[.68,-.1],balls:[ball(0,...A3.cue),ball(3,...L3)],aim:Math.atan2(L3[1]-A3.cue[1],L3[0]-A3.cue[0]),power:.36,pocket:2,cut:A3.u,demo:{angle:A3.angle,power:.36,side:0,up:0},judge:(o,s,q)=>{if(potted(o,3))return o.facts.scratch?{ok:false,say:'In, but the cue ball too. Try a little softer.'}:{ok:true,say:'Clean cut.'};if(!o.facts.first)return {ok:false,say:miss(o)};const t=thickness(o,q.cut);
      return {ok:false,mark:t.side,say:t.side==='thick'?'Too thick: you hit too much of the ball. Aim further to the marked side.':t.side==='thin'?'Too thin: you hit too little of the ball. Aim a bit fuller.':'The line was good. Try another speed.'}}}]},
  {name:'Own the spin',steps:[
    {text:'Move the blue dot up, sink the ball, and let the cue ball run past the line.',near:[.6,.04],balls:[ball(0,...A4.cue),ball(4,...L4)],aim:A4.angle,power:.4,spinHint:.4,pocket:2,past:1,line:A4,demo:{angle:A4.angle,power:.36,side:0,up:.38},judge:spinJudge(1)},
    {text:'Now move the dot down, sink it again, and bring the cue ball back behind the line.',near:[.6,.04],balls:[ball(0,...A4.cue),ball(4,...L4)],aim:A4.angle,power:.5,spinHint:-.4,pocket:2,past:-1,line:A4,demo:{angle:A4.angle,power:.58,side:0,up:-.42},judge:spinJudge(-1)}]},
  {name:'Use the rail',steps:[
    {view:'top',text:'Send the ball into the mark on the cushion so that it comes back into the lit pocket.',balls:[ball(0,...B5.cue),ball(5,...B5.ball)],aim:B5.angle+.09,power:.5,long:2.6,pocket:4,rail:1,mark:[B5.mark,-HZ],demo:{angle:B5.angle,power:B5.power,side:0,up:0},judge:o=>{const p=potted(o,5);if(p&&p.pocket===4&&p.rails.includes(1))return o.facts.scratch?{ok:false,say:'In, but the cue ball fell in too.'}:{ok:true,say:'Off the cushion and in.'};return {ok:false,say:!o.facts.first?miss(o):p?'It has to touch the marked cushion first, then the lit pocket.':'Look where it hit the cushion, then aim a little to the other side.'}}}]},
  {name:'Finish a rack',steps:[
    {text:'Watch: Regular sinks the cue ball, and that foul gives you ball in hand.',watch:true,legal:[10],balls:[ball(0,-.5,-.1),ball(10,...L6),ball(8,.3,-.36)],foul:{angle:Math.atan2(HZ-.0+.1,.5),power:.42,side:0,up:0}},
    {text:'You have the stripes: put the cue ball down where the 10 is easy, then sink it.',hand:true,balls:[ball(10,...L6),ball(8,.3,-.36)],power:.35,legal:[10],demo:{place:A6.cue,angle:A6.angle,power:.36,side:0,up:0},judge:(o,s)=>{const f=o.facts;if(f.pots.some(p=>p.ball===8))return {ok:false,say:'The 8 went in too early. In a match that loses the rack.'};if(potted(o,10)&&f.first===10)return f.scratch?{ok:false,say:'The 10 is in, but so is the cue ball. That is a foul.'}:{ok:true,say:'Your group is clear.'};return {ok:false,say:f.first===8?'The 8 may not be hit first while you still have a stripe.':miss(o)}}},
    {text:'Only the 8 is left: click the pocket you want, then sink the 8 in it.',eight:true,balls:[ball(0,.62,.12),ball(8,.3,-.36)],stay:true,power:.35,legal:[8],demo:null,judge:(o,s,q,called)=>{const p=potted(o,8);if(!p)return {ok:false,say:o.facts.scratch?'The cue ball went in. In a match your rival would now have ball in hand.':miss(o)};if(o.facts.scratch)return {ok:false,say:'The 8 is in, but so is the cue ball. That loses a rack.'};return p.pocket===called?{ok:true,say:'That is how you win a rack.'}:{ok:false,say:'The 8 went into another pocket than the one you called. That loses a rack.'}}}]},
  {name:'No mouse needed',steps:[
    {text:K=>`Press ${K('ball3')}: the 3 is marked and the aim turns to it.`,near:[.6,0],balls:N7,aim:A7.angle+1.2,power:.35,pass:s=>s.sel===3,well:'That is ball selection. Shift and 1 to 6 are the balls 10 to 15, 0 is the cue ball.'},
    {text:K=>`Hold ${K('powerUp')} until the power is above 80%, then hold ${K('powerDown')} until it is below 40%.`,near:[.6,0],balls:N7,keep:true,power:.35,pass:s=>{if(s.play.power>.8)s.flagged=true;return s.flagged&&s.play.power<.4},well:'With Shift both go slower.'},
    {text:K=>`Press ${K('overhead')} to look from above, and once more to come back down.`,balls:N7,keep:true,pass:s=>{if(s.camera==='top')s.flagged=true;return s.flagged&&s.camera!=='top'},well:'C goes through all cameras. J and L turn them.'},
    {text:K=>`Hold ${K('tiltUp')} to raise the back of the cue above 20°, then hold ${K('tiltDown')} to bring it down again.`,near:[.6,0],balls:N7,keep:true,pass:s=>{if(s.play.tilt>.35)s.flagged=true;return s.flagged&&s.play.tilt<.05},well:'A raised cue with side spin makes the cue ball curve.'},
    {text:K=>`Without the mouse: aim with ${K('aimLeft')} and ${K('aimRight')}, hold ${K('shoot')}, let go, and sink the 3 in the lit pocket.`,near:[.6,0],balls:N7,keep:true,power:.35,pocket:2,ghost:A7.ghost,demo:{angle:A7.angle,power:.34,side:0,up:0},judge:o=>potted(o,3)?o.facts.scratch?{ok:false,say:'In, but the cue ball fell in too. A little softer.'}:{ok:true,say:'No mouse needed.'}:{ok:false,say:miss(o)}}]},
  {name:'Fouls and rules',steps:[
    {text:'You have the solids: hit a solid ball first, and let any ball touch a cushion after that.',balls:[ball(0,-.5,.08),ball(2,.35,.2),ball(6,.5,-.3),ball(13,.05,.02),ball(9,.75,.05)],aim:.05,power:.4,legal:[2,6],demo:{angle:Math.atan2(.12,.85),power:.42,side:0,up:0},judge:o=>{const f=o.facts;if(!f.first)return {ok:false,say:'Nothing was hit. That is a foul.'};if(f.first>8)return {ok:false,say:`The ${f.first} is striped. Hitting it first is a foul.`};if(f.scratch)return {ok:false,say:'A solid first, but the cue ball fell in. That is a scratch, and a foul too.'};return f.pots.length||f.railed.size?{ok:true,say:'A legal shot: your ball first, then a cushion or a pocket.'}:{ok:false,say:'Right ball, but nothing touched a cushion afterwards. That is a foul too.'}}},
    {text:'Now a foul on purpose: hit a striped ball first.',balls:[ball(0,-.5,.08),ball(2,.35,.2),ball(13,.05,.02),ball(9,.75,.05)],aim:.3,power:.3,legal:[2],demo:{angle:Math.atan2(-.06,.55),power:.3,side:0,up:0},judge:o=>o.facts.first>8?{ok:true,say:'That is a foul. In a match your rival may now put the cue ball anywhere.'}:{ok:false,say:'That was not a foul on a stripe. Aim at the 13 or the 9.'}},
    {text:'One more foul, the scratch: sink the cue ball itself.',balls:[ball(0,.6,.3),ball(4,-.5,-.2)],aim:-1.2,power:.4,pocket:5,demo:{angle:Math.atan2(POCKETS[5].mz-.3,POCKETS[5].mx-.6),power:.36,side:0,up:0},judge:o=>o.facts.scratch?{ok:true,say:'Scratch. Ball in hand for your rival, and on the 8 it costs the rack.'}:{ok:false,say:'The cue ball is still there. Send it straight into a pocket.'}}]}
];
function spinJudge(way){return (o,s,q)=>{if(!potted(o,4))return {ok:false,say:miss(o)};if(o.facts.scratch)return {ok:false,say:way>0?'The cue ball ran into the pocket. Softer.':'The cue ball fell in. Try again.'};const l=q.line,d=(s.x[0]-l.ghost[0])*l.u[0]+(s.z[0]-l.ghost[1])*l.u[1];if(d*way>.06)return {ok:true,say:way>0?'That is follow.':'That is draw.'};return {ok:false,say:way>0?'In, but the cue ball stayed. Set the dot higher.':'In, but the cue ball did not come back. Lower, and with more speed.'}}}
// A shot that sinks this ball from where the cue ball lies now, tried out before it is shown. null: there is no easy one.
export function findShot(sim,id){
  const t=new Sim();for(const s of shots(sim,[id]).slice(0,4))for(const power of [.32,.42,.55,.25])for(const off of [0,.004,-.004,.009,-.009]){t.copy(sim);t.strike(s.angle+off,cueSpeed(power),0,0);t.run(14);if(t.on(0)&&t.log.some(e=>e.type==='pot'&&e.a===id&&e.b===s.pocket))return {angle:s.angle+off,power,side:0,up:0,pocket:s.pocket}}
  return null;
}
