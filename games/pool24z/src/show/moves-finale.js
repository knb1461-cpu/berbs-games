// The signature break as movements of the balls: giant ball, tiger, skeleton, ramps, the last tap. The pictures are in finale.js.
import {R,POCKETS} from '../table.js';
import {part} from '../math.js';
import {schedule,carry,between} from './tape.js';
import {T,GIANT,ROW,CHALK,shoeAt,slideAt,returnWay,calmSpin} from './finale-times.js';
import {tigerPlan} from './cast-finale.js';
import {falls} from './tiger-moves.js';

// rig: the balls. o: {other: second version, runs the other way; vary: another try, 0 to 1; scratch: the cue ball fell in the real break}
export function build(rig,o){
  const dir=o.other?-1:1,k=.8+.35*o.vary,m={dir,row:[],stripe:0,plan:[],last:0,pocket:3,shoe:null,cue:null},P=GIANT,s=rig.sim;
  rig.brake(T.take,T.hit,.35);
  // the impact pushes every ball away from the place where the giant ball lands
  rig.at(T.hit-.012,()=>{for(let i=0;i<16;i++)if(s.on(i)){let dx=s.x[i]-P.x,dz=s.z[i]-P.z,d=Math.hypot(dx,dz);if(d<.008){const a=rig.rnd()*6.283;dx=Math.cos(a);dz=Math.sin(a);d=1}const v=(1.05+2.5*Math.exp(-d/.42))*k;rig.move(i,s.vx[i]*.25+dx/d*v,s.vz[i]*.25+dz/d*v)}});
  rig.brake(T.hit+.12,T.tail1,1.7).brake(T.tail1,T.ramps,2.6);rig.guard([0,8],T.take,T.ramps+.4);
  // nobody stands where a paw, a foot or the chalk is about to land
  for(const p of falls(tigerPlan(dir)))if(p.y<.02)rig.shove(p.t-.13,p.to,()=>[p.x*dir,p.z*dir],.066,.7);
  rig.shove(1.8,T.slip,()=>[CHALK[0]*dir,CHALK[1]],.03,.5).shove(3.6,T.slip+.1,t=>[Math.min(-.02,-1.36+(t-3.6)*2.35)*dir,.095,1.2*dir,0],.075,.6);
  // who does what
  rig.at(T.row,()=>{
    const l=rig.left,n=l.length;m.last=l.includes(8)?8:0;let rest=l.filter(i=>i!==m.last);const spot=[.66*dir,-.24],far=(i,x,z)=>Math.hypot(rig.where(i)[0]-x,rig.where(i)[1]-z);
    const st=rest.filter(i=>i>8);m.stripe=n>1&&(st.length?st:rest).sort((a,b)=>far(a,...spot)-far(b,...spot))[0]||0;if(m.stripe){rest=rest.filter(i=>i!==m.stripe);rig.guard([m.stripe],T.row,T.ramps);rig.lead(m.stripe,spot[0],spot[1],2.4,T.slip,T.nudge)}
    const want=Math.min(rest.length,n>=11?5:n>=9?4:n>=6?3:n>=4?2:n>=3?1:0);m.row=rest.sort((a,b)=>Math.abs(rig.where(a)[0])-Math.abs(rig.where(b)[0])).slice(0,want).sort((a,b)=>rig.where(a)[1]-rig.where(b)[1]);rest=rest.filter(i=>!m.row.includes(i));
    m.row.forEach((i,q)=>{const z=(q-(want-1)/2)*ROW,end=z<-.01?T.tail1:T.tail2;rig.guard([i],T.row,end);rig.lead(i,0,z,T.row,T.line,end,22)});
    // the others stay out of the way of paws and feet, and out of the pockets until it is their turn
    rig.guard(rest,T.row+.3,T.ramps);if(m.last)rig.lead(m.last,.84*dir,.3,2.2,T.slip,T.ramps,6);
    for(const i of [0,...rest])rig.push(T.row+.2,T.tail2,(q,dt)=>{if(q.on(i)&&Math.abs(q.x[i])<.13&&Math.abs(q.z[i])<.42){const g=Math.sign(q.x[i])||1;rig.move(i,q.vx[i]+g*6*dt,q.vz[i])}});
  });
  // the tail: first one way, then the other
  const flick=(sign,t)=>rig.at(t,()=>{const p=POCKETS[sign<0?1:4];for(const i of m.row)if(s.on(i)){const z=s.z[i];if(sign<0?z<-.01:z>=-.01)rig.at(t+Math.abs(z)*.11,()=>{const dx=p.x-s.x[i],dz=p.z-s.z[i],d=Math.hypot(dx,dz);rig.move(i,dx/d*2.7,dz/d*2.7)})}});flick(-1,T.tail1);flick(1,T.tail2);
  // the skeleton slides through
  rig.shove(T.slip+.1,T.slip+.72,t=>[...slideAt(t,dir),1.5*dir*(1-part(T.slip+.12,T.slip+.68,t)),0],.17,.8);
  rig.at(T.nudge,()=>{if(m.stripe&&s.on(m.stripe)){const a=shoeAt(T.nudge,dir),[x,z]=rig.where(m.stripe),dx=x-a[0],dz=z-a[2],d=Math.hypot(dx,dz)||1;rig.move(m.stripe,dx/d*.55,dz/d*.55)}});
  if(!o.scratch)rig.lead(0,0,0,T.slip+.5,T.ramps+.25,T.ramps+.3,20);
  rig.brake(T.nudge+.03,T.ramps,16);
  // the ramps, on the beat
  rig.at(T.ramps,()=>{
    const l=rig.left;if(!m.last||!l.includes(m.last))m.last=l.includes(8)?8:l.sort((a,b)=>rig.where(b)[0]*dir-rig.where(a)[0]*dir)[0]||0;const all0=rig.rest(rig.on(0)?[...l,0]:l),c=all0.find(b=>b.id===0),list=all0.filter(b=>b.id),sh=shoeAt(T.ramps,dir),n=list.length-(m.last?1:0);
    // the shoe takes a ramp too, unless it has to be the last one
    if(n>0)list.push({id:'shoe',x:sh[0],z:sh[2]});const all=n+(n>0?1:0),slow=all<=5,most=slow?5:9,step=slow?T.step*2:T.step,first=T.beat+(slow?0:Math.max(0,most-all))*step,beats=[];for(let i=0;i<all;i++)beats.push(first+(i%most)*step);beats.sort((a,b)=>a-b);
    const still=c?[[0,R,0],[c.x,R,c.z]]:[];
    m.plan=schedule(rig.rnd,list,beats,{from:T.ramps+.03,still,last:m.last?{id:m.last,pockets:dir>0?[3,2]:[5,0],time:T.lip}:null});const g=m.plan.find(q=>q.lip),b=m.plan.find(q=>q.id==='shoe');m.pocket=g?g.k:dir>0?3:5;m.shoe=b||null;carry(rig,m.plan);
    // the cue ball rolls to the middle and spins there
    if(c){const w=between(c,{x:0,z:0},[.3,.42,.55,.7,.9,1.1].map(q=>T.ramps+q),.3,list,m.plan,T.tap);m.cue=w.from;rig.at(w.from,()=>{if(rig.on(0))rig.guide(0,w.at,calmSpin(w.from+.1))})}
  });
  rig.at(T.tap,()=>{if(m.last&&rig.path[m.last]){const p=POCKETS[m.pocket];const w=rig.path[m.last];w.x+=p.ax*.004;w.z+=p.az*.004;rig.free(m.last,p.ax*.32,p.az*.32)}});
  // a cue ball that fell in comes back through the flap
  rig.at(T.tap+.2,()=>{if(!rig.on(0)){m.back=T.tap+.2;s.r[0]=R;rig.path[0]=null;rig.guide(0,returnWay(m.back),calmSpin(m.back))}});
  m.end=T.end;return m;
}
// Is this a good take? Higher is better.
export function rate(rig,m,o){let g=rig.down.length*10;if(m.last===8||!o.had8)g+=6;g+=Math.min(5,m.plan.length)*2+Math.min(3,m.row.length)*3+(m.stripe>8?3:0);if(m.back&&!o.scratch)g-=8;return g}
// Nothing is missing: then no other try is needed
export const good=(rig,m,o)=>(m.last===8||!o.had8)&&(m.row.length>2&&m.stripe>8||rig.down.length<9)&&(!m.back||o.scratch);
export {T};
