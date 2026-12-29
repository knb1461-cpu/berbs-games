// The computer players. They look for shots like people do (ball, pocket, angle), try the best ones in the same physics the
// player uses, choose one, and then shoot it with the small mistakes of a human hand. They get no other help.
// think() works in small bites (yield), so the picture keeps moving while they plan.
import {PHYSICS as P} from './data.js';
import {clamp,wrap,deg} from './math.js';
import {POCKETS,HX,HZ,R,HEAD,FOOT,free,nearestFree} from './table.js';
import {Sim,look,reach} from './physics.js';
import {facts,kind} from './rules.js';

export const LEVELS={
  rookie:{aim:deg(1.05),power:.13,tries:4,plans:1,next:.12,banks:false,safe:false,spins:[[0,0]]},
  regular:{aim:deg(.42),power:.06,tries:7,plans:2,next:.8,banks:false,safe:false,spins:[[0,0],[0,-.3]]},
  expert:{aim:deg(.14),power:.025,tries:9,plans:3,next:1.35,banks:true,safe:true,spins:[[0,0],[0,.32],[0,-.36]]}
};
const D=2*R,W=reach(R);
// From the speed the cue ball needs to the power on the meter
const powerFor=v=>clamp((Math.max(0,v/(2/(1+P.ballMass/P.cueMass))-P.slowest)/(P.fastest-P.slowest))**(1/P.curve),.06,1);
const erf=x=>{const t=1/(1+.3275911*Math.abs(x)),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);return x<0?-y:y};

// Is there room for a rolling ball between two points?
function open(sim,x1,z1,x2,z2,skip,w=D*.985){
  const dx=x2-x1,dz=z2-z1,l=Math.hypot(dx,dz)||1e-6;for(let i=1;i<16;i++){if(i===skip||!sim.on(i))continue;const px=sim.x[i]-x1,pz=sim.z[i]-z1,t=clamp((px*dx+pz*dz)/(l*l),0,1);if(Math.hypot(px-dx*t,pz-dz*t)<w)return false}return true;
}
// All shots straight into a pocket, with how much the aim may be off (ease, in radians)
export function shots(sim,targets,cx=sim.x[0],cz=sim.z[0]){
  const out=[];
  for(const b of targets){if(!sim.on(b))continue;const bx=sim.x[b],bz=sim.z[b];
    POCKETS.forEach((p,k)=>{
      const tx=p.mx+p.ax*.012-bx,tz=p.mz+p.az*.012-bz,d2=Math.hypot(tx,tz)||1e-6,ux=tx/d2,uz=tz/d2,in1=ux*p.ax+uz*p.az;if(in1<(p.side?.5:.62)&&d2>.05)return;
      const gx=bx-ux*D,gz=bz-uz*D;if(Math.abs(gx)>HX-W+.001||Math.abs(gz)>HZ-W+.001)return;const dx=gx-cx,dz=gz-cz,d1=Math.hypot(dx,dz)||1e-6,cos=(dx*ux+dz*uz)/d1;if(cos<.17)return;
      if(!open(sim,bx,bz,p.mx,p.mz,b)||!open(sim,cx,cz,gx,gz,b))return;
      const room=Math.max(.004,p.mouth/2*(p.side?in1*.92:.55+.45*in1)-R*.82),ease=room/Math.max(d2,.04)*D*cos/Math.max(d1,.06);
      out.push({ball:b,pocket:k,angle:Math.atan2(dz,dx),cos,d1,d2,ease:Math.min(ease,.2)});
    })}
  return out.sort((a,b)=>b.ease-a.ease);
}
const chance=(ease,aim)=>clamp(erf(ease/(aim*1.55+.0012)),0,1);
const best=(sim,targets,aim)=>{if(!sim.on(0))return .85;const s=shots(sim,targets)[0];return s?chance(s.ease,aim):0};

// ctx: {legal: balls that may be hit first, eight: must a pocket be called, mine: 'solid' | 'stripe' | null, theirs, hand: ball in hand?, breaking}
export function* think(sim,ctx,level,rnd){
  const L=LEVELS[level]||LEVELS.regular,t=new Sim();t.lite=true;const err=p=>({...p,angle:p.angle+rnd.bell()*L.aim,power:clamp(p.power*(1+rnd.bell()*L.power),.05,1),aimed:p.angle});
  const run=(place,angle,power,side,up,stop)=>{t.copy(sim);if(place)t.put(0,place[0],place[1]);t.strike(angle,P.slowest+(P.fastest-P.slowest)*power**P.curve,side,up);let n=1900;while(n-->0&&t.busy){t.step();if(stop&&stop())break}return t};
  if(ctx.breaking){
    const z=rnd.range(.06,.2)*(rnd()<.5?-1:1),place=[HEAD-rnd.range(.02,.1),z];yield;
    return {place,angle:Math.atan2(-z,FOOT-D*.98-place[0])+rnd.bell()*L.aim*.35,power:clamp(.97-Math.abs(rnd.bell())*L.power*.6,.7,1),side:0,up:.05,pocket:-1,why:'break'};
  }
  const legal=ctx.legal,after=b=>{const rest=legal.filter(x=>x!==b);return rest.length?rest:ctx.eight?[]:ctx.mine?[8]:rest};
  // Where the cue ball could stand, if it may be put somewhere
  let starts=[null];
  if(ctx.hand){
    const spots=[];for(const b of legal)for(const p of POCKETS){const tx=p.mx-sim.x[b],tz=p.mz-sim.z[b],d=Math.hypot(tx,tz);if(!sim.on(b)||(tx*p.ax+tz*p.az)/d<.7||!open(sim,sim.x[b],sim.z[b],p.mx,p.mz,b))continue;
      for(const back of [.3,.18])for(const turn of [0,.28,-.28]){const a=Math.atan2(tz,tx)+turn,x=sim.x[b]-Math.cos(a)*(D+back),z=sim.z[b]-Math.sin(a)*(D+back);if(free(sim,x,z,{kitchen:ctx.hand==='kitchen'})&&open(sim,x,z,sim.x[b],sim.z[b],b)){spots.push([x,z,d+Math.abs(turn)*.3+(back<.2?.02:0)]);break}}}
    spots.sort((a,b)=>a[2]-b[2]);starts=spots.length?spots.slice(0,level==='rookie'?1:level==='regular'?3:6).map(s=>[s[0],s[1]]):[nearestFree(sim,HEAD,0)];yield;
  }
  // 1. shots straight into a pocket
  let list=[];for(const place of starts){const q=place||[sim.x[0],sim.z[0]];for(const s of shots(sim,legal,q[0],q[1]))list.push({...s,place})}
  list.sort((a,b)=>b.ease-a.ease);if(level==='rookie'&&list.length>2&&rnd()<.3)list.splice(0,1);
  let top=null;const consider=p=>{if(!top||p.value>top.value)top=p};
  for(const s of list.slice(0,L.tries)){
    // speed: enough to reach the pocket with a little to spare
    const need=Math.sqrt(.5+.23*s.d2)/Math.max(.25,s.cos*.96),v0=Math.sqrt(need*need+.23*s.d1)*1.4;
    // the exact line: balls throw each other a little, so look for the middle of the window that works
    const goes=(a,v)=>{const r=run(s.place,a,powerFor(v),0,0,()=>t.state[s.ball]===3||t.state[s.ball]===4||t.log.length>40||t.log.some(e=>e.type==='rail'&&e.a===s.ball));return r.log.some(e=>e.type==='pot'&&e.a===s.ball&&e.b===s.pocket)};
    let line=null;const e=Math.min(s.ease*.6,.03);const hits=[];for(const k of [0,1,-1,2,-2,3,-3]){if(goes(s.angle+k*e*.5,v0*1.25))hits.push(k);yield;if(level==='rookie'&&hits.length)break;if(hits.length>1&&Math.abs(k)>=2)break}
    if(!hits.length)continue;line=s.angle+hits.reduce((a,b)=>a+b,0)/hits.length*e*.5;
    const speeds=L.plans===1?[1.35]:L.plans===2?[1.2,1.75]:[1.12,1.55,2.2];
    for(const m of speeds)for(const [side,up] of L.spins){
      const power=powerFor(v0*m*(up<0?1.12:1)*(1+.6*up*up)),r=run(s.place,line,power,side,up),f=facts(r.log);yield;
      const ok=f.first===undefined?false:legal.includes(f.first)&&!f.scratch,mine=f.pots.some(q=>q.ball===s.ball&&q.pocket===s.pocket),early=f.pots.some(q=>q.ball===8)&&!ctx.eight;if(!ok||!mine||early)continue;
      const c=chance(s.ease*(hits.length>1?1:.7),L.aim)*(1-.1*Math.max(0,m-1.2)),rest=after(s.ball).filter(b=>r.on(b)),nx=ctx.eight?1:rest.length?best(r,rest,L.aim):.5,extra=f.pots.filter(q=>q.ball!==s.ball).reduce((a,q)=>a+(kind(q.ball)===ctx.mine||!ctx.mine?.12:-.1),0);
      consider({angle:line,power,side,up,place:s.place,ball:s.ball,pocket:s.pocket,sure:c,value:c*(1+L.next*nx)+extra-(1-c)*(level==='expert'?.35:.1),why:'pot'});
    }
  }
  // 2. off a cushion into a pocket
  if(L.banks&&(!top||top.sure<.55)&&sim.on(0)&&!ctx.hand)for(const b of legal){if(!sim.on(b))continue;
    const bx=sim.x[b],bz=sim.z[b],tried=[];
    POCKETS.forEach((p,k)=>{for(const [ax,at] of [[0,HX-W],[0,-HX+W],[1,HZ-W],[1,-HZ+W]]){if((ax===0&&Math.sign(p.mx)===Math.sign(at)&&!p.side)||(ax===1&&Math.sign(p.mz)===Math.sign(at)))continue;const mx=ax===0?2*at-p.mx:p.mx,mz=ax===1?2*at-p.mz:p.mz,dx=mx-bx,dz=mz-bz,l=Math.hypot(dx,dz),gx=bx-dx/l*D,gz=bz-dz/l*D,cx=gx-sim.x[0],cz=gz-sim.z[0],d1=Math.hypot(cx,cz),cos=(cx*dx+cz*dz)/(d1*l);
      if(cos<.55||l>2.4||!open(sim,sim.x[0],sim.z[0],gx,gz,b))continue;const q=(at-(ax===0?bx:bz))/(ax===0?dx:dz),rx=bx+dx*q,rz=bz+dz*q;if(!open(sim,bx,bz,rx,rz,b)||!open(sim,rx,rz,p.mx,p.mz,b))continue;tried.push({k,a:Math.atan2(cz,cx),l,cos,d1})}});
    tried.sort((a,b)=>a.l+a.d1-b.l-b.d1);
    for(const s of tried.slice(0,3)){const v=powerFor(Math.sqrt(1.6+.5*s.l)/s.cos*1.5);let win=[];for(let j=-6;j<=6;j++){const a=s.a+j*.004*Math.min(2,.5/s.d1),r=run(null,a,v,0,0),f=facts(r.log);yield;if(!f.scratch&&legal.includes(f.first)&&f.pots.some(q=>q.ball===b&&q.pocket===s.k)&&(ctx.eight||!f.pots.some(q=>q.ball===8)))win.push([a,r.on(0)?best(r,after(b).filter(x=>r.on(x)),L.aim):0])}
      if(win.length){const m=win[win.length>>1],c=chance(win.length*.002*Math.min(2,.5/s.d1),L.aim)*.9;consider({angle:m[0],power:v,side:0,up:0,place:null,ball:b,pocket:s.k,sure:c,value:c*(1+L.next*m[1])-(1-c)*.35,why:'bank'})}}
  }
  if(top&&(top.sure>(L.safe?.34:.12)||!L.safe))return err(top);
  // 3. nothing good to pot: hit a legal ball. The expert also leaves the table as ugly as possible.
  const place=starts[0],q=place||[sim.x[0],sim.z[0]],them=ctx.theirs||[],seen=[];if(place){t.copy(sim);t.put(0,q[0],q[1])}else t.copy(sim);
  for(let k=0;k<180;k++){const a=k/180*Math.PI*2,l=look(t,q[0],q[1],a);if(l.ball>0&&legal.includes(l.ball))seen.push([a,l.cut||0])}yield;
  const pick=[];if(seen.length){const step=Math.max(1,Math.floor(seen.length/(L.safe?14:5)));for(let i=Math.floor(step/2);i<seen.length;i+=step)pick.push(seen[i][0])}
  else for(let k=0;k<72;k++){pick.push(k/72*Math.PI*2+.02)}                                    // hidden behind other balls: over a cushion
  let safe=null;const powers=L.safe?[.3,.42,.56]:seen.length?[.42]:[.55];
  for(const a of pick)for(const pw of seen.length?powers:[.52]){const r=run(place,a,pw,0,0),f=facts(r.log);yield;if(!legal.includes(f.first)||f.scratch||(!f.pots.length&&!f.railed.size)||(!ctx.eight&&f.pots.some(x=>x.ball===8))||(ctx.eight&&f.pots.some(x=>x.ball===8)))continue;
    const theirs=them.filter(b=>r.on(b)),v=-best(r,theirs.length?theirs:[8],L.aim)+(f.pots.some(x=>kind(x.ball)===ctx.mine)?.5:0)+rnd()*.02;if(!safe||v>safe.value)safe={angle:a,power:pw,side:0,up:0,place,ball:f.first,pocket:ctx.eight?nearestPocket(sim,8):-1,sure:0,value:v,why:'safe'};if(!L.safe&&safe)break}
  if(top&&(!safe||top.value>safe.value+.4))return err(top);
  if(safe)return err(safe);
  // 4. no way found: straight at the closest legal ball
  let b=legal.find(i=>sim.on(i))||1,d=1e9;for(const i of legal){const l=Math.hypot(sim.x[i]-q[0],sim.z[i]-q[1]);if(sim.on(i)&&l<d){d=l;b=i}}
  return err({angle:Math.atan2(sim.z[b]-q[1],sim.x[b]-q[0]),power:.5,side:0,up:0,place,ball:b,pocket:ctx.eight?nearestPocket(sim,8):-1,sure:0,value:-1,why:'hope'});
}
const nearestPocket=(sim,b)=>{let k=0,d=1e9;POCKETS.forEach((p,i)=>{const l=Math.hypot(sim.x[b]-p.mx,sim.z[b]-p.mz);if(l<d){d=l;k=i}});return k};
export const accepts=(sim,level)=>level!=='expert'||true;                 // after an illegal break they gladly take ball in hand
export const contextOf=match=>{const p=match.turn,e=match.onEight(p);return {legal:match.legal(p),eight:e,mine:match.group[p],theirs:match.legal(1-p),hand:match.hand,breaking:match.breaking}};
export {wrap};
