// Small things that happen on the table after a shot has found a secret. They are only pictures: no ball ever notices them.
// A gag: {len: seconds, flats(view, t): marks on the cloth, solid(view, t): things, begin(app), step(app, gag), end(app)}.
import {Q,mix,ease,part,smooth,deg} from './math.js';
import {R,HX,HZ,POCKETS} from './table.js';
import {FLAP,EZ,FLOOR,RAIL_TOP} from './model.js';
import {Texture} from './gl.js';
import {canvas,FONT,TEXT} from './paint.js';
import {Projector} from './replay.js';
import {inTray} from './play.js';

const WHITE=[250,248,240];
// Something drawn once and kept: a sheet for signs, or a stencil for ink
const sheet=(v,key,w,h,draw)=>{const all=v.sheets||(v.sheets={});if(!all[key]){const c=canvas(w,h);draw(c.getContext('2d'),w,h);all[key]=new Texture(v.gpu,{w,h,source:c})}return all[key]};
const turned=a=>Q.axis(0,1,0,-a);
// Which way letters on the cloth must lie: for the camera of the next shot, even while the picture is still swinging there
const reading=app=>{const s=app.stage,g=s&&s.goal&&!s.reel?s.goal():null;return g&&Number.isFinite(g.yaw)?-g.yaw:app.view.reading};
// A place next to a ball where nothing else lies. way: the line of the shot, which should stay free as well
export function beside(sim,x,z,d,need=.05,way=null){
  let best=null,most=-1;for(let i=0;i<16;i++){const a=i/16*Math.PI*2,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;if(Math.abs(px)>HX-need||Math.abs(pz)>HZ-need)continue;let near=.4;for(let k=0;k<16;k++)if(sim.on(k))near=Math.min(near,Math.hypot(sim.x[k]-px,sim.z[k]-pz));if(way!==null)near*=.3+.7*Math.abs(Math.sin(a-way));if(near>most+.002){most=near;best=[px,pz]}}return best||[x*.8,z*.8];
}

// 19: two parking lines and a P
export function parking({x,z,angle:a},sim){
  // the P stands outside the lines, on the side with more room
  const c=Math.cos(a),s=Math.sin(a),at=(u,w)=>[x+c*u-s*w,z+s*u+c*w],room=d=>{const [px,pz]=at(0,d*.108);let n=Math.min(HX-Math.abs(px),HZ-Math.abs(pz));for(let k=1;k<16;k++)if(sim.on(k))n=Math.min(n,Math.hypot(sim.x[k]-px,sim.z[k]-pz)-R);return n},side=room(1)>=room(-1)?1:-1;let turn=0;return {len:7,begin(app){turn=reading(app)},
    flats(v,t){const k=ease.out(part(.1,.5,t)),o=smooth(0,.1,t)*(1-smooth(6.2,7,t));for(const d of [-1,1]){const p=at(-.1,d*.055),q=at(-.1+.2*k,d*.055);v.flats.line(p[0],p[1],q[0],q[1],.0085,WHITE,.95*o)}},
    solid(v,t){const p=at(0,side*.108);v.ink(sheet(v,'park',128,128,(g,w,h)=>{g.font=`${h}px ${FONT}`;g.textAlign='center';g.fillText('P',w/2,h*.86)}),p[0],p[1],.04,.04,turn,WHITE,smooth(.45,.7,t)*(1-smooth(6.2,7,t)))}};
}

// 20: a rubber stamp comes down beside the cue ball
const stampBody=m=>{
  m.use('#7d4a1c',{r:.35,t:'wood'});m.lathe([[.012,.016],[.0115,.034],[.007,.046],[.0075,.056],[.013,.066],[.015,.078],[.0125,.089],[.006,.095],[0,.096]],{sides:20});m.box(0,.006,0,.108,.012,.05,{bevel:.0025});m.use('#c9993f',{r:.3,m:1});m.lathe([[.0135,.0165],[.0135,.022],[.0115,.0225]],{sides:20});m.use('#2a2c33',{r:.8});m.box(0,0,0,.104,.006,.046);
};
// A block of red ink with light letters: that can be read on every cloth
const words=(g,w,h)=>{g.lineWidth=5;g.beginPath();g.roundRect(19,19,w-38,h-38,12);g.stroke();g.textAlign='center';g.font=`88px ${FONT}`;g.fillText('RETURN',w/2,h*.475,w-66);g.fillText('TO SENDER',w/2,h*.85,w-66)};
const worn=(g,w,h)=>{g.globalCompositeOperation='destination-out';let a=7;for(let i=0;i<420;i++){a=a*16807%2147483647;const u=a%w;a=a*16807%2147483647;g.globalAlpha=.3+.45*((a>>8)%100)/100;g.fillRect(u,a%h,2+a%4,1+a%3)}};
export function stamp({x,z,angle},sim){
  const G=1.7;let turn=0,yaw=null,px=x,pz=z;return {len:7.5,begin(app){[px,pz]=beside(sim,x,z,.17,.1,app.play.aiming?app.play.angle:angle);turn=reading(app)-.12;yaw=turned(turn);app.sound.play('whoosh',{k:.4})},
    step(app,g){if(g.t>=.42&&!g.hit){g.hit=true;app.sound.play('stamp',{pan:app.sound.pan(px,pz)});app.cam.hit(.25);app.bits.chalk(px,.004,pz,12,.7,[.75,.2,.2,.45])}},
    solid(v,t){
      const o=smooth(.42,.46,t)*.95*(1-smooth(6.6,7.5,t));v.ink(sheet(v,'stamp',512,232,(g,w,h)=>{g.beginPath();g.roundRect(4,4,w-8,h-8,24);g.fill();worn(g,w,h)}),px,pz,.054*G,.0245*G,turn,[190,26,40],o);v.ink(sheet(v,'stamp words',512,232,(g,w,h)=>{words(g,w,h);worn(g,w,h)}),px,pz,.054*G,.0245*G,turn,[255,240,214],o);
      const y=t<.42?mix(.36,.0,ease.in(part(.02,.42,t))):t<.72?0:.42*ease.in(part(.72,1.25,t)),k=smooth(0,.12,t)*(1-smooth(1.05,1.25,t));if(k>.02)v.thing('gag stamp',()=>v.build(stampBody),px,y+.0008,pz,Q.mul(yaw,Q.axis(0,0,1,t<.42?(1-part(.02,.42,t))*.5:smooth(.72,1.2,t)*-.4)),k*G);
    }};
}

// 22: the ball return rings like a till and prints three tickets
const ticket=m=>{m.use('#fbf6e6',{r:.9});m.box(0,0,0,.036,.0012,.066);m.use('#d3a653',{r:.6});m.box(0,.0011,-.025,.036,.0004,.01);m.use('#20242e',{r:.9});for(let i=0;i<4;i++)m.box(0,.0011,-.01+i*.009,.024-(i%2)*.008,.0004,.0024)};
export function tickets(){
  return {len:6,begin(app){app.sound.play('cash',{say:'The ball return rings like a till'});},step(app,g){for(let i=0;i<3;i++)if(g.t>.45+i*.42&&!(g.n>i)){g.n=i+1;app.sound.play('print')}app.view.flap=smooth(.1,.3,g.t)*(1-smooth(2.4,2.8,g.t))},end(app){app.view.flap=0},
    solid(v,t){for(let i=0;i<3;i++){const u=t-.45-i*.42;if(u<0)continue;const out=ease.out(part(0,.4,u)),d=Math.max(0,u-.55),y=Math.max(FLOOR+.004+i*.001,FLAP[1]-.012-1.1*d*d-(d>0?.0:0)),low=y<=FLOOR+.0045+i*.001;v.thing('gag ticket',()=>v.build(ticket),FLAP[0]-.03+i*.03+Math.sin(d*7+i)*.02*Math.exp(-d*1.4)*(low?0:1),y,EZ-.03+out*.06+Math.min(d,.8)*(.13+i*.05),Q.mul(Q.axis(0,1,0,(i-1)*.5*Math.min(1,d*1.5)),Q.axis(1,0,0,low?0:.25+Math.sin(d*9+i)*.5*Math.min(1,d*3))),1)}}};
}

// 23: a velvet rope across the pocket
const post=m=>{m.use('#d9a441',{r:.24,m:1});m.lathe([[0,0],[.0135,0],[.0135,.0022],[.0105,.0046],[.0032,.0062],[.003,.062],[.0052,.0645],[.0052,.0675],[.0036,.0695],[.0056,.0735],[.0046,.0785],[0,.0805]].slice(1),{sides:18})};
const velvet=m=>{const l=[];for(let i=0;i<=18;i++){const u=i/18;l.push([u,-.024*4*u*(1-u),0])}m.use('#a3172a',{r:.95,t:'velvet'});m.tube(l,.0052,{sides:8})};
const plate=m=>{const w=.026,h=.0115;m.use('#ffffff',{r:.7,t:'sign'});m.quad([-w,-h,.001],[w,-h,.001],[w,h,.001],[-w,h,.001],{uv:[0,0,1,1]});m.quad([w,-h,-.001],[-w,-h,-.001],[-w,h,-.001],[w,h,-.001],{uv:[0,0,1,1]})};
export function rope(k){
  const G=1.3,p=POCKETS[k],w=p.side?.094:.088,b=p.side?.018:.036,cx=p.x-p.ax*b,cz=p.z-p.az*b,ux=-p.az,uz=p.ax,q=Q.axis(0,1,0,-Math.atan2(uz,ux)),A=[cx-ux*w,cz-uz*w];return {len:9,
    begin(app){app.sound.play('tap',{pan:app.sound.pan(p.x,p.z)})},step(app,g){if(g.t>.55&&!g.shut){g.shut=true;app.sound.play('rope',{pan:app.sound.pan(p.x,p.z)})}},
    solid(v,t){
      const up=ease.back(part(.05,.45,t))*(1-ease.in(part(8.6,9,t))),r=ease.out(part(.5,.95,t))*(1-ease.in(part(8.2,8.6,t))),sway=Math.sin(t*5)*.09*Math.exp(-Math.max(0,t-.95)*1.2);if(up>.02)for(const s of [-1,1])v.thing('gag post',()=>v.build(post),cx+ux*w*s,RAIL_TOP-.001,cz+uz*w*s,q,[up*G,up*G,up*G]);
      if(r>.02){v.thing('gag rope',()=>v.build(velvet),A[0],RAIL_TOP+.0655*G,A[1],Q.mul(q,Q.axis(1,0,0,sway)),[2*w*r,G,G]);if(r>.9)v.thing('gag plate',()=>v.build(plate),cx,RAIL_TOP+(.0655-.038)*G,cz,Q.mul(q,Q.axis(1,0,0,sway*1.6)),G*1.15,{uSign:sheet(v,'closed',256,112,(g,W,H)=>{g.fillStyle='#14100c';g.fillRect(0,0,W,H);g.strokeStyle='#d9a441';g.lineWidth=8;g.strokeRect(8,8,W-16,H-16);g.fillStyle='#f0c878';g.font=`72px ${FONT}`;g.textAlign='center';g.fillText('CLOSED',W/2,H*.73,W-40)})})}
    }};
}

// 24: the scoreboard does sums
export const sums=()=>({len:6.5,begin(app){app.sound.play('tick')},step(app,g){const n=g.t<.9?0:g.t<1.8?1:2;if(n!==g.n){g.n=n;app.ui.flash=[{big:'8 × 8',text:'one moment'},{big:'8 × 8 =',text:'carry the 6'},{big:'64',text:'8 × 8'}][n];app.sound.play(n===2?'ding':'tick')}},end(app){app.ui.flash=null}});

// 25: the photo of the judges. Two pockets, the same moment, a line to cross. Made from the replay, so it shows what really happened.
export function photo(v,film,{t,dt,a,b}){
  const W=236,H=250,out=canvas(W*2+8,H),g=out.getContext('2d'),p=new Projector(film).seek(t),list=film.rolled.slice();for(const e of film.log)if(e.type==='down'&&e.a>0&&e.t<=t)list.push({id:e.a,t:e.t});g.fillStyle='#07080c';g.fillRect(0,0,out.width,H);
  [a,b].forEach((q,i)=>{
    const o=POCKETS[q.pocket],eye=[o.x-o.ax*.3,.36,o.z-o.az*.3],pic=v.photo(W,H,{eye,at:[o.x-o.ax*.05,0,o.z-o.az*.05],up:[0,1,0],fov:deg(44)},{sim:p.sim,at:(k,w)=>p.at(k,w),tray:k=>inTray(p.sim,list,k,t),bare:false,alone:false}),x=i*(W+8);g.save();g.filter='grayscale(1) contrast(1.25)';g.drawImage(pic,x,0);g.restore();
    // the finish line, at the mouth of the pocket
    const l=[-1,1].map(s=>v.spot(o.mx-o.az*s*.09,R*.6,o.mz+o.ax*s*.09)),k=W/v.w,ky=H/v.h;g.strokeStyle='#ff4a3d';g.lineWidth=2.5;g.beginPath();g.moveTo(x+l[0][0]*k,l[0][1]*ky);g.lineTo(x+l[1][0]*k,l[1][1]*ky);g.stroke();g.fillStyle='rgba(7,8,12,.8)';g.fillRect(x+6,H-30,92,24);g.fillStyle='#fff';g.font=`600 15px ${TEXT}`;g.textAlign='left';g.fillText(i?`+${dt.toFixed(3)} s`:'first',x+13,H-13);
  });return out;
}
