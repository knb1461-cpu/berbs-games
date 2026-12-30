// The giant cue as movements of the balls: they line up in front of the scoreboard, get broken, and leave on the beat.
import {R,POCKETS} from '../table.js';
import {returnWay,calmSpin} from './finale-times.js';
import {schedule,carry,between,settle} from './tape.js';

export const STEP=.10135,beat=n=>1.72+n*STEP;                             // everything here happens on the music
export const T={take:.6,rattle:1.2,punch:beat(0),chalk:beat(4),rack:1.68,shot:beat(12),go:3.56,first:beat(21),lip:beat(36),look:5.42,turn:5.94,poke:beat(45),tap:beat(46),spin:6.6,still:7.4,end:8.1};
export const APEX=[.2,-.1],HEAD=[.2,-.38];                               // the front ball of the new triangle, and the place of the cue ball
const ROW=.0498,GAP=.0574,SLOTS=[];for(let r=0;r<5;r++)for(let j=0;j<=r;j++)SLOTS.push([APEX[0]+(j-r/2)*GAP,APEX[1]+r*ROW]);
export function build(rig,o){
  const s=rig.sim,m={dir:1,plan:[],last:0,pocket:1,hops:[]};
  rig.guard([0,8],T.take,T.go).brake(1.1,T.rack,2.6);
  // room for the new triangle
  rig.at(1.12,()=>{rig.guard(rig.left,1.12,T.go);rig.push(1.12,T.rack,(q,dt)=>{for(let i=0;i<16;i++)if(q.on(i)){const x=q.x[i]-APEX[0],z=q.z[i]-APEX[1]-.1,d=Math.hypot(x,z)||1,e=Math.hypot(q.x[i]-HEAD[0],q.z[i]-HEAD[1]);if(d<.25)rig.move(i,q.vx[i]+x/d*15*dt,q.vz[i]+z/d*15*dt);if(e<.09)rig.move(i,q.vx[i]+(Math.sign(q.x[i]-HEAD[0])||1)*12*dt,q.vz[i])}})});
  // everybody hops into line, one after the other, and nobody lands on anybody
  rig.at(T.rack,()=>{
    const w=rig.rest(rig.on(0)?[...rig.left,0]:rig.left),l=w.filter(b=>b.id),n=l.length,eight=l.find(b=>b.id===8),mid=n>4?4:n-1,free=SLOTS.slice(0,n).map((p,k)=>({p,k})),goal=new Map();
    if(eight){goal.set(8,free[mid].p);free.splice(mid,1)}for(const q of free.slice().reverse()){const c=l.filter(b=>!goal.has(b.id)).sort((a,b)=>Math.hypot(a.x-q.p[0],a.z-q.p[1])-Math.hypot(b.x-q.p[0],b.z-q.p[1]))[0];if(c)goal.set(c.id,q.p)}if(w.some(b=>b.id===0))goal.set(0,HEAD);
    const starts=[];for(let t=T.rack+.02;t<2.42;t+=.0507)starts.push(t);const goals=w.map(b=>({id:b.id,x:goal.get(b.id)[0],z:goal.get(b.id)[1]})).sort((a,b)=>b.z-a.z),plan=settle(w,goals,{starts,time:()=>.36,highs:[.1,.17,.26,.36]});carry(rig,plan);for(const g of plan)m.hops.push({t:g.to,x:g.x,z:g.z});
  });
  // the break
  rig.at(T.shot,()=>{
    for(let i=0;i<16;i++)if(rig.path[i]&&!rig.path[i].gone)rig.free(i);if(s.on(0))rig.move(0,(rig.rnd()-.5)*.25,8.4);
    rig.at(T.shot+(s.on(0)?.055:.0),()=>{for(let i=1;i<16;i++)if(s.on(i)){const x=s.x[i]-APEX[0],z=s.z[i]-APEX[1]-.06,d=Math.hypot(x,z)||1,v=(1.0+.75*rig.rnd())*(.85+.3*o.vary);rig.move(i,s.vx[i]*.6+x/d*v,s.vz[i]*.5+z/d*v)}});
  });
  rig.brake(T.shot+.16,T.go,3.1);
  rig.at(T.go,()=>{
    const l=rig.left;m.last=l.includes(8)?8:l.slice().sort((a,b)=>rig.where(a)[1]-rig.where(b)[1])[0]||0;const w=rig.rest(rig.on(0)?[...l,0]:l),c=w.find(b=>b.id===0),list=w.filter(b=>b.id),n=list.length-(m.last?1:0),wide=n<=7?2:1,beats=[];for(let i=0;i<n;i++)beats.push(T.first+i*STEP*wide);
    m.plan=schedule(rig.rnd,list,beats,{from:T.go+.03,still:c?[[0,R,0],[c.x,R,c.z]]:[],flat:true,last:m.last?{id:m.last,pockets:[1],time:T.lip}:null});carry(rig,m.plan);
    if(c){const g=between(c,{x:0,z:0},[.3,.45,.6,.8,1,1.2,1.4,1.7].map(q=>T.go+q),.4,list,m.plan,T.lip+.1);rig.at(g.from,()=>{if(rig.on(0))rig.guide(0,g.at,calmSpin(g.from+.1))})}
  });
  // the poke shakes the last ball off the edge
  rig.at(T.tap,()=>{if(m.last&&rig.path[m.last]){const p=POCKETS[1],w=rig.path[m.last];w.x+=p.ax*.004;w.z+=p.az*.004;rig.free(m.last,p.ax*.32,p.az*.32)}});
  rig.at(T.spin+.2,()=>{if(!rig.on(0)){m.back=T.spin+.2;s.r[0]=R;rig.path[0]=null;rig.guide(0,returnWay(m.back),calmSpin(m.back))}});
  return m;
}
export const rate=(rig,m,o)=>rig.down.length*10+(m.last===8||!o.had8?6:0)+m.plan.length*2-(m.back&&!o.scratch?8:0);
export const good=(rig,m,o)=>(m.last===8||!o.had8)&&(m.plan.length>8||rig.down.length<13)&&(!m.back||o.scratch);
