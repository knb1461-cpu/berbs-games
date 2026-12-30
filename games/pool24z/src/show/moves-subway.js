// The miniature subway as movements of the balls. Everybody walks to a station, gets a seat exactly on the beat and rides away
// through the last pocket. One ball is late.
import {R} from '../table.js';
import {Q,add,sub,mul,unit,ease,part,clamp,mix} from '../math.js';
import {axes,flow} from './pose.js';
import {returnWay,calmSpin} from './finale-times.js';
import {settle,carry,hop} from './tape.js';

// ── the line: a loop inside of the cushions. It comes out of the far middle pocket and ends there ──
const A=1.07,B=.435,C=.2,END=.635,P=Math.PI,line=(x,z,dx,dz,l)=>({l,at:s=>[x+dx*s,z+dz*s,dx,dz]}),bow=(x,z,a0,turn)=>({l:C*P/2,at:s=>{const a=a0+turn*s/C;return [x+Math.cos(a)*C,z+Math.sin(a)*C,-Math.sin(a)*turn,Math.cos(a)*turn]}});
const WAY=[bow(-C,-END,0,1),line(-C,-B,-1,0,A-2*C),bow(C-A,C-B,-P/2,-1),line(-A,C-B,0,1,2*(B-C)),bow(C-A,B-C,P,-1),line(C-A,B,1,0,2*(A-C)),bow(A-C,B-C,P/2,-1),line(A,B-C,0,-1,2*(B-C)),bow(A-C,C-B,0,-1),line(A-C,-B,-1,0,A-2*C),bow(C,-END,P/2,1)];
const FROM=[];let sum=0;for(const w of WAY){FROM.push(sum);sum+=w.l}
export const LEN=sum,STOP=[FROM[2]+C*P/4,FROM[9]+.51,FROM[8]+C*P/4,FROM[6]+C*P/4,FROM[5]+A-C,FROM[4]+C*P/4];   // by number of the pocket
const EDGE=.03,dive=d=>{const a=Math.min(P/2,d/EDGE);return [[0,-EDGE*(1-Math.cos(a))-Math.max(0,d-EDGE*P/2),-END-EDGE*Math.sin(a)],a]};
// A place on the line: {p: where, d: which way, u: up}. Before the beginning and behind the end it goes down into the pocket.
export function track(s){
  if(s<0||s>LEN){const [p,a]=dive(s<0?-s:s-LEN),k=s<0?1:-1;return {p,d:[0,k*Math.sin(a),k*Math.cos(a)],u:[0,Math.cos(a),-Math.sin(a)]}}
  let i=WAY.length-1;while(i&&FROM[i]>s)i--;const [x,z,dx,dz]=WAY[i].at(Math.min(WAY[i].l,s-FROM[i]));return {p:[x,0,z],d:[dx,0,dz],u:[0,1,0]};
}
// Next to the line, on the outside
export const beside=(s,k)=>{const {p,d}=track(s);return [p[0]-d[2]*k,p[2]+d[0]*k]};

// ── the train ──
export const STEP=.10135,beat=n=>1.72+n*STEP,PITCH=.1926,V=PITCH/STEP,CARS=7,FIRST=.2015,SIDE=.082,HOP=.17,SEAT=.0203+R;   // one car goes by on every beat
const LATE=STOP[2]+.26,OFF=j=>FIRST-.048+j*PITCH/2,start=beat(4.6),gone=start+(LATE+OFF(13)+.13)/V,lip=gone+.7;
export const T={take:.6,signs:beat(-5),rails:1.28,laid:2.1,walk:1.68,start,gone,lip,flip:lip+.14,look:lip+.36,ask:lip+.74,go:lip+1.22,end:lip+2.2};
export const head=t=>V*(t-T.start);                                       // how far the engine has come
export function wagon(s){const a=track(s-.055),b=track(s+.055);return {p:mul(add(a.p,b.p),.5),q:axes(unit(sub(b.p,a.p)),unit(add(a.u,b.u)))}}
export const seat=(j,t)=>{const w=wagon(head(t)-FIRST-(j>>1)*PITCH);return add(w.p,Q.spin(w.q,[j%2?-.048:.048,SEAT,0]))};
const GRID=PITCH/2,ZERO=V*(beat(0)-.08-T.start)-OFF(0);                    // a passenger who waits at ZERO + a·GRID gets seat j on beat (a + j) / 2

// Who waits where: every station gets two before one gets three
function places(rnd,list){
  const c=[],full=[0,0,0,0,0,0],got=new Map();for(const b of list)STOP.forEach((s,k)=>{const p=beside(s,SIDE);c.push([Math.hypot(b.x-p[0],b.z-p[1])+rnd()*.08,b,k])});c.sort((p,q)=>p[0]-q[0]);
  for(const most of [2,3])for(const [,b,k] of c)if(!got.has(b.id)&&full[k]<most){got.set(b.id,{...b,k});full[k]++}
  const out=[];for(let k=0;k<6;k++){const s=STOP[k],{d}=track(s),l=[...got.values()].filter(b=>b.k===k).sort((p,q)=>(p.x-q.x)*d[0]+(p.z-q.z)*d[2]),mid=Math.round((s-ZERO)/GRID),o=l.length===1?[0]:l.length===2?[[-1,0],[0,1],[-1,1]][rnd.int(3)]:[-1,0,1];l.forEach((b,i)=>out.push({...b,a:mid+o[i]}))}
  return out.sort((p,q)=>p.a-q.a);
}
// Who gets which seat: every seat once, nobody at the same time, spread over the whole ride and on the beat where possible
function tickets(l){
  const n=l.length;if(!n)return l;const lo=l[0].a/2,hi=(l[n-1].a+13)/2,times=new Set(),used=new Set();let work=6000;
  const go=i=>{if(i===n)return true;if(--work<0)return false;const want=mix(lo,hi,(i+.5)/n),c=[];for(let j=0;j<14;j++)if(!used.has(j)){const b=(l[i].a+j)/2;if(!times.has(b))c.push([Math.abs(b-want)+(b%1?1.6:0),j,b])}c.sort((p,q)=>p[0]-q[0]);for(const [,j,b] of c.slice(0,5)){times.add(b);used.add(j);l[i].j=j;l[i].n=b;if(go(i+1))return true;times.delete(b);used.delete(j)}return false};
  if(!go(0))l.forEach((b,i)=>{b.j=i;b.n=(b.a+i)/2});return l;
}
export function build(rig,o){
  const s=rig.sim,m={dir:1,riders:[],last:0},spot=beside(LATE,SIDE);
  rig.guard([0,8],T.take,T.walk).brake(1.15,T.walk,1.9);rig.at(1.2,()=>rig.guard(rig.left,1.2,T.walk));
  rig.at(T.walk,()=>{
    const w=rig.rest(rig.on(0)?[...rig.left,0]:rig.left),l=w.filter(b=>b.id),d=b=>Math.hypot(b.x-spot[0],b.z-spot[1]);m.last=l.some(b=>b.id===8)?8:l.slice().sort((a,b)=>d(a)-d(b)).map(b=>b.id)[0]||0;
    m.riders=tickets(places(rig.rnd,l.filter(b=>b.id!==m.last))).map(b=>{const L=beat(b.n),[x,z]=beside(ZERO+b.a*GRID,SIDE);return {id:b.id,k:b.k,j:b.j,at:L,x,z}});
    // everybody walks to a place, nobody bumps into anybody, and the first station fills up first
    const starts=[];for(let t=T.walk+.02;t<2.05;t+=.0507)starts.push(t);
    const goals=[...m.riders.map(r=>({id:r.id,x:r.x,z:r.z})),{id:m.last||-1,x:spot[0],z:spot[1]},{id:0,x:0,z:0}];m.walk=settle(w,goals,{starts,time:l=>clamp(.3+l*.24,.32,.7),highs:[0,.09,.15,.24]});carry(rig,m.walk);
    for(const r of m.riders){
      rig.at(r.at-HOP,()=>rig.guide(r.id,t=>{const u=part(r.at-HOP,r.at,t),e=ease.both(u),q=seat(r.j,t);return [mix(r.x,q[0],e),mix(R,q[1],e)+hop(.062,u),mix(r.z,q[2],e)]}));
      rig.at(r.at,()=>{rig.guide(r.id,t=>seat(r.j,t));rig.path[r.id].still=true});
      rig.at(T.start+(LEN+.13+OFF(r.j))/V,()=>rig.lose(r.id,1));
    }
    // the last one runs after the train
    if(m.last){
      const K=[[T.gone,LATE,SIDE],[T.gone+.2,LATE+.15,.05],[T.gone+.4,LATE+.5,0],[T.lip-.13,LEN-.1,0],[T.lip,LEN+.0044,0]];
      rig.at(T.gone,()=>rig.guide(m.last,t=>{const [a,k]=flow(K,t),[x,z]=beside(a,k);return [x,R,z]}));
      rig.face(m.last,unit([-.3,.2,-.05]),[0,1,0],T.look,T.look+.22);rig.face(m.last,unit([.12,.3,.55]),[0,1,0],T.ask,T.ask+.2);rig.at(T.go,()=>rig.free(m.last,0,-.24));
    }
  });
  rig.at(T.flip,()=>{if(!rig.on(0)){m.back=T.flip;s.r[0]=R;rig.path[0]=null;rig.guide(0,returnWay(m.back),calmSpin(m.back))}});
  return m;
}
export const rate=(rig,m,o)=>rig.down.length*10+(m.last===8||!o.had8?8:0)+m.riders.length*2-m.riders.filter(r=>r.k===undefined).length*4-(m.back&&!o.scratch?8:0);
export const good=(rig,m,o)=>(m.last===8||!o.had8)&&(m.riders.length>9||rig.down.length<13)&&(!m.back||o.scratch);
