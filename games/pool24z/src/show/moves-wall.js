// The floor tips upright, as movements of the balls: the foot of the table is down now, so they roll there and pour into the two lower
// pockets while the room rocks with the music. The last ball and the cue ball lie on the little ledges of the middle pockets.
import {R,POCKETS} from '../table.js';
import {ease,part,unit,mix} from '../math.js';
import {returnWay,calmSpin} from './finale-times.js';
import {schedule,carry} from './tape.js';

export const STEP=.10135,beat=n=>1.62+n*STEP;
export const T={take:.6,tip:1.22,up:beat(4),run:2.56,top:3.46,slip:3.84,go:4.5,thud:5.02,sweep:4.42,last:beat(36),look:5.42,push:6.0,off:6.78,back:7.0,flat:7.44,end:8.6};
export const LEDGE=[.041,.6215],CAT={x:2.5,v:3.3};                        // where a ball lies on the lower jaw of a middle pocket; where the tiger comes from, and how fast
const PULL=8.2,SIDE=5.4;                                                // how hard the balls are pulled down the wall, and to the side while it rocks
// How far the floor is tipped (0 to a quarter turn), and how far it rocks to the side: + is toward the pocket with z > 0
const ring=(t,at,k,q,w)=>t<at?0:k*Math.exp(-(t-at)*q)*Math.sin((t-at)*w);
export const tipped=t=>Math.PI/2*(t<T.back?part(T.tip,T.up,t)**1.7:1-part(T.back,T.flat,t)**1.7)+(t<T.back?ring(t,T.up,-.05,7,26):ring(t,T.flat,.035,8,26));
const ROCK=STEP*12,swing=t=>Math.sin((t-T.up)/ROCK*Math.PI*2)*part(T.up,T.up+.2,t)*(1-part(T.last-.3,T.last+.05,t));
export const rock=t=>.17*swing(t);
// The cat pushes a little, waits, pushes a little more
const NUDGE=[[T.push,0],[T.push+.16,.34],[T.push+.36,.34],[T.push+.5,.68],[T.push+.68,.68],[T.off,1]],EDGE=[.012,.642];
export const STAGES=NUDGE;
export const nudge=t=>{if(t<=NUDGE[0][0])return 0;for(let i=1;i<NUDGE.length;i++)if(t<NUDGE[i][0])return mix(NUDGE[i-1][1],NUDGE[i][1],ease.both(part(NUDGE[i-1][0],NUDGE[i][0],t)));return 1};
export const eightAt=t=>{const u=nudge(t);return [mix(LEDGE[0],EDGE[0],u),R,mix(LEDGE[1],EDGE[1],u)]};
// The way of the tiger along the middle of the table, from the foot to the head
export const catAt=t=>CAT.x-CAT.v*(Math.min(t,T.top)-T.run);
export function build(rig,o){
  const s=rig.sim,m={dir:1,last:0};rig.guard([0,8],T.take,1.6);
  rig.at(T.tip,()=>{
    const d=i=>Math.hypot(rig.where(i)[0]-LEDGE[0],rig.where(i)[1]-LEDGE[1]),l=rig.left;m.last=l.includes(8)?8:l.slice().sort((a,b)=>d(a)-d(b))[0]||0;
    if(m.last)rig.lead(m.last,LEDGE[0],LEDGE[1]-.012,T.tip,2.3,2.62,16);if(rig.on(0))rig.lead(0,LEDGE[0],-LEDGE[1]+.012,T.tip,2.3,2.62,16);
    // the others follow the new "down". Balls that bounce up again soon lose their swing, and the ones in a corner find the hole.
    rig.push(T.tip,T.back,(q,dt,t)=>{
      const a=PULL*Math.sin(tipped(t)),b=SIDE*swing(t);for(let i=1;i<16;i++)if(q.on(i)&&i!==m.last){
        let vx=q.vx[i]+a*dt,vz=q.vz[i]+b*dt;if(vx<0&&q.x[i]>.5)vx*=Math.exp(-7*dt);const z=Math.abs(q.z[i]);if(q.x[i]>1.14&&z>.47){const p=POCKETS[q.z[i]<0?2:3],dx=p.x-q.x[i],dz=p.z-q.z[i],e=Math.hypot(dx,dz)||1;vx=vx*Math.exp(-5*dt)+dx/e*13*dt;vz=vz*Math.exp(-5*dt)+dz/e*13*dt}rig.move(i,vx,vz)}
    });
    // nobody disturbs the two on the ledges
    rig.push(1.6,T.back,(q,dt)=>{for(let i=1;i<16;i++)if(q.on(i)&&i!==m.last)for(const z of [LEDGE[1],-LEDGE[1]]){const x=q.x[i]-LEDGE[0]+.02,w=q.z[i]-z,e=Math.hypot(x,w)||1;if(e<.115)rig.move(i,q.vx[i]+x/e*22*dt,q.vz[i]+w/e*22*dt)}});
  });
  rig.at(2.6,()=>{const at=(i,z)=>{const [x,w]=rig.where(i),t0=rig.t;rig.guide(i,t=>{const u=ease.both(part(t0,t0+.12,t));return [mix(x,LEDGE[0],u),R,mix(w,z,u)]})};if(m.last)at(m.last,LEDGE[1]);if(rig.on(0))at(0,-LEDGE[1])});
  rig.shove(T.run+.1,T.run+.62,t=>[catAt(t)-.3,0,-CAT.v,0],.12,1);
  // whoever is still there when the tiger comes down leaves on the beat
  rig.at(T.sweep,()=>{
    m.safe=rig.on(0);const l=rig.left.filter(i=>i!==m.last);if(!l.length)return;const w=rig.rest(l,20),beats=l.map((_,i)=>beat(36-((l.length-1-i)>>1))),still=[[LEDGE[0],R,LEDGE[1]],[LEDGE[0],R,-LEDGE[1]]];m.plan=schedule(rig.rnd,w,beats,{from:T.sweep+.04,pockets:[2,3],flat:true,still});carry(rig,m.plan);
  });
  rig.at(T.look-.2,()=>{
    if(!m.last)return;const k=POCKETS[4];rig.face(m.last,unit([-.1,.92,-.27]),[-1,0,0],T.look-.2,T.look+.1);rig.at(T.push,()=>rig.guide(m.last,eightAt));rig.at(T.off,()=>rig.free(m.last,k.ax*.35-.04,k.az*.35));
  });
  // the floor is level again: the cue ball rolls to the middle, or comes back through the flap
  rig.at(T.back+.12,()=>{
    const t0=T.back+.12;if(rig.on(0)){const [x,z]=rig.where(0);rig.guide(0,t=>{const u=ease.both(part(t0,t0+.9,t));return [mix(x,-.3,u),R,mix(z,-.1,u)]});return}
    m.back=t0;s.r[0]=R;rig.path[0]=null;const go=returnWay(t0);rig.guide(0,t=>{const p=go(t),u=ease.both(part(t0+.42,t0+1.05,t));return [p[0]-.3*u,p[1],p[2]-.1*u]},calmSpin(t0));
  });
  return m;
}
export const rate=(rig,m,o)=>rig.down.length*10+(m.last===8||!o.had8?8:0)-(m.plan?m.plan.length:0)-(m.back&&!o.scratch?8:0);
export const good=(rig,m,o)=>(m.last===8||!o.had8)&&(!m.plan||m.plan.length<5)&&(!m.back||o.scratch);
