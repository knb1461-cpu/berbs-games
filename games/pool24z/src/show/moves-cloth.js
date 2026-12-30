// The tablecloth trick as movements of the balls: the cloth is gone, they stay where they are, and one after the other they notice.
import {R} from '../table.js';
import {ease,part,unit} from '../math.js';
import {returnWay,calmSpin} from './finale-times.js';

export const T={take:.6,land:1.62,grab:2.36,yank:3,off:3.3,drop:4.1,step:.10135,look:5.58,down:5.9,fall:6.06,slip:6.3,back:6.76,flat:7.16,wave:7.22,end:8.2};
export const SPOT=[-.52,.1],DEEP=1.5,G=9,SUNK=Math.sqrt(2*DEEP/G);      // where the last ball waits, how deep the dark is, how long a fall takes
export const LOOK=unit([.36,.075,.24]);                                  // from the last ball towards the camera
export function build(rig,o){
  const s=rig.sim,m={dir:1,drops:[],last:0},fall=(b,t0)=>t=>[b.x,R-G/2*Math.max(0,t-t0)**2,b.z];
  rig.guard([0,8],T.take,T.yank).brake(1.2,T.yank,1.7).brake(2.3,T.yank,6);
  rig.at(1.55,()=>{
    const l=rig.left,d=i=>Math.hypot(rig.where(i)[0]-SPOT[0],rig.where(i)[1]-SPOT[1]);m.last=l.includes(8)?8:l.slice().sort((a,b)=>d(a)-d(b))[0]||0;rig.guard(l,1.55,T.yank);
    // the last ball gets a place where everybody can see it, and the others keep away from it and from the hands
    if(m.last)rig.lead(m.last,...SPOT,1.6,2.55,T.yank,13);
    rig.push(1.6,T.yank-.25,(q,dt)=>{for(let i=0;i<16;i++)if(q.on(i)&&i!==m.last){const x=q.x[i]-SPOT[0],z=q.z[i]-SPOT[1],e=Math.hypot(x,z)||1;if(e<.17)rig.move(i,q.vx[i]+x/e*7*dt,q.vz[i]+z/e*7*dt);if(q.x[i]<-1.08&&Math.abs(q.z[i])<.4)rig.move(i,q.vx[i]+6*dt,q.vz[i])}});
  });
  // from here on nobody touches them any more: they hang in the air
  rig.at(T.yank-.02,()=>{
    const w=rig.rest(rig.on(0)?[...rig.left,0]:rig.left),l=w.filter(b=>b.id&&b.id!==m.last),e=w.find(b=>b.id&&b.id===m.last),mix=new Map(l.map(b=>[b.id,b.x+rig.rnd()*.5]));l.sort((a,b)=>mix.get(a.id)-mix.get(b.id));const step=T.step*(l.length<8?1.5:1);
    const drop=(b,t)=>{m.drops.push({id:b.id,t,x:b.x,z:b.z});rig.at(t,()=>rig.guide(b.id,fall(b,t)));rig.at(t+SUNK,()=>rig.lose(b.id))};l.forEach((b,q)=>drop(b,T.drop+q*step));
    // the last one looks at you, then it looks down
    if(e){rig.face(e.id,LOOK,[0,1,0],T.look,T.look+.2);rig.face(e.id,[0,-1,0],LOOK,T.down,T.down+.14);drop(e,T.fall);m.at=[e.x,e.z]}
  });
  // the cloth comes back under the cue ball, and it rolls to the middle
  rig.at(T.flat,()=>{if(rig.on(0)){const [x,z]=rig.where(0);rig.guide(0,t=>{const u=1-ease.both(part(T.flat,T.flat+.42,t));return [x*u,R,z*u]},calmSpin(T.flat+.3))}else{m.back=T.flat;s.r[0]=R;rig.path[0]=null;rig.guide(0,returnWay(m.back),calmSpin(m.back))}});
  return m;
}
export const rate=(rig,m,o)=>rig.down.length*10+(m.last===8||!o.had8?8:0)+m.drops.length+(m.at?6-20*Math.min(.3,Math.hypot(m.at[0]-SPOT[0],m.at[1]-SPOT[1])):0)-(m.back&&!o.scratch?8:0);
export const good=(rig,m,o)=>(m.last===8||!o.had8)&&(!m.at||Math.hypot(m.at[0]-SPOT[0],m.at[1]-SPOT[1])<.03)&&(m.drops.length>9||rig.down.length<12)&&(!m.back||o.scratch);
