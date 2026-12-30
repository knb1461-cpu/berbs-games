// The freight elevator as movements of the balls: a second table arrives upside down, and fourteen balls fall up. One stays.
import {R,POCKETS} from '../table.js';
import {ease,part,unit,clamp,mix} from '../math.js';
import {returnWay,calmSpin} from './finale-times.js';
import {way,settle,schedule,carry,hop,DT} from './tape.js';

export const STEP=.10135,beat=n=>1.62+n*STEP,UP=.78;                       // UP: how high the cloth of the second table hangs
export const T={take:.6,hatch:1.2,rise:1.5,top:beat(8),slide:2.47,over:beat(14),still:2.05,first:3.2,quiet:beat(41),look:5.94,try:6.3,land:6.74,ask:6.82,go:7.2,in:7.62,end:8.45};
export const FLY=.32,SINK=.15,SPOT=[.02,-.35];                             // how long a ball is in the air, how long it needs through the hole, where the last one waits
const BEATS=[22,24,26,27,28,30,31,32,34,35,36,38,39,40];
const long=w=>{let l=0,a=w(0);for(let i=1;i<=12;i++){const b=w(i/12);l+=Math.hypot(b[0]-a[0],b[1]-a[1]);a=b}return l};
// The way of one ball: straight up, a small bounce on the other cloth, and along it into a pocket up there. to: when it drops in
function flight(b,k,to){
  const w=way(b.x,b.z,k),l=long(w),p=POCKETS[k],roll=clamp(.17+l*.44,.22,Math.max(.22,to-FLY-T.first)),from=to-roll-FLY,land=from+FLY,v=l/roll*1.5,end=w(1);
  return {id:b.id,k,l,from,land,to,x:b.x,z:b.z,at:t=>{
    const a=part(from,land,t);if(a<1)return [b.x,R+(UP-2*R)*a*a,b.z];if(t>to){const d=t-to,q=Math.min(v,1.5)*d;return [end[0]+p.ax*q,UP-R+4.6*d*d,end[1]+p.az*q]}
    const u=(t-land)/roll,s=u*.45+.55*u*u,[x,z]=w(s);return [x,UP-R-hop(.034,part(land,land+.15,t))-hop(.008,part(land+.15,land+.23,t)),z]}};
}
// Who goes when, and through which pocket. Nobody touches anybody, down here, up there and in between.
function flights(rnd,list,still){
  const out=[],near=(2*R*.985)**2,home=[...list,...still],left=list.slice(),beats=BEATS.slice(BEATS.length-left.length),spot=(b,t)=>{const g=out.find(q=>q.id===b.id);return !g||t<g.from?[b.x,R,b.z]:t>g.to+SINK?null:g.at(t)};
  const clear=g=>{for(let t=g.from;t<=g.to+SINK;t+=DT){const p=g.at(t);for(const b of home){if(b.id===g.id)continue;const q=spot(b,t);if(q&&(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2<near)return false}}return true};
  for(const n of beats){
    const T1=beat(n)-.02,c=[];for(const b of left)for(let k=0;k<6;k++){const p=POCKETS[k];if(out.some(g=>g.k===k&&T1-g.to<.17))continue;c.push([Math.hypot(b.x-p.mx,b.z-p.mz)+out.filter(g=>g.k===k).length*.16+out.filter(g=>g.k===k&&T1-g.to<.45).length*.5+rnd()*.14,b,k])}
    c.sort((p,q)=>p[0]-q[0]);let g=null;for(const [,b,k] of c){const f=flight(b,k,T1);if(f.from>=T.first-.03&&clear(f)){g=f;break}}
    if(!g)for(const [,b,k] of c)for(const late of [.05,-.05,.1,.15]){const f=flight(b,k,T1+late);if(clear(f)){g=f;break}}
    g=g||flight(c[0][1],c[0][2],T1);out.push(g);left.splice(left.findIndex(b=>b.id===g.id),1);
  }
  return out;
}
export function build(rig,o){
  const s=rig.sim,m={dir:1,flights:[],last:0,spot:null};
  rig.guard([0,8],T.take,T.still).brake(1.15,T.still,2.1);rig.at(1.2,()=>rig.guard(rig.left,1.2,T.still));
  rig.at(T.still,()=>{
    const w=rig.rest(rig.on(0)?[...rig.left,0]:rig.left),d=b=>Math.hypot(b.x-SPOT[0],b.z-SPOT[1]),l=w.filter(b=>b.id);m.last=l.some(b=>b.id===8)?8:l.slice().sort((a,b)=>d(a)-d(b)).map(b=>b.id)[0]||0;
    // the last ball and the cue ball get places where they stand well in the picture and in nobody's way
    const taken=w.filter(b=>b.id&&b.id!==m.last).map(b=>[b.x,b.z]),free=(x0,z0)=>{for(let n=0;n<90;n++){const r=.012*n,a=n*2.4,x=x0+Math.cos(a)*r,z=z0+Math.sin(a)*r*.7;if(taken.every(q=>Math.hypot(q[0]-x,q[1]-z)>2.5*R)){taken.push([x,z]);return [x,z]}}return [x0,z0]};
    const a=free(...SPOT),c=free(.4,-.12),starts=[];for(let t=T.still+.05;t<2.6;t+=.0507)starts.push(t);const goals=[{id:m.last||-1,x:a[0],z:a[1]},{id:0,x:c[0],z:c[1]}];carry(rig,settle(w,goals,{starts,time:l=>clamp(.32+l*.3,.34,.8),highs:[0,.09,.15,.24]}));
    const wait=l.filter(b=>b.id!==m.last).map(b=>({id:b.id,x:b.x,z:b.z})),still=[...(m.last?[{id:m.last,x:a[0],z:a[1]}]:[]),...(rig.on(0)?[{id:0,x:c[0],z:c[1]}]:[])];m.flights=flights(rig.rnd,wait,still);
    for(const f of m.flights){rig.at(f.from,()=>rig.guide(f.id,f.at));rig.at(f.land,()=>{const q=rig.path[f.id];if(q)q.under=true});rig.at(f.to+SINK,()=>rig.lose(f.id,f.k))}
    // the last one looks up, tries it too, and leaves the ordinary way
    if(m.last){
      const [x,z]=m.spot=a;rig.face(m.last,unit([-.12,1,.2]),[0,0,-1],T.look,T.look+.2);rig.at(T.try,()=>rig.guide(m.last,t=>[x,R+.085*Math.sin(Math.PI*part(T.try,T.land,t))**.8+hop(.007,part(T.land,T.land+.1,t)),z]));
      rig.face(m.last,unit([-.42,.24,.62]),[0,1,0],T.ask,T.ask+.2);rig.at(T.go-.01,()=>carry(rig,schedule(rig.rnd,[{id:m.last,x,z}],[T.in],{from:T.go,pockets:[1],flat:true,still:rig.on(0)?[[c[0],R,c[1]]]:[]})));
    }
  });
  rig.at(T.quiet,()=>{if(!rig.on(0)){m.back=T.quiet;s.r[0]=R;rig.path[0]=null;const go=returnWay(m.back);rig.guide(0,t=>{const p=go(t),u=ease.both(part(m.back+.42,m.back+1.05,t));return [p[0]+.4*u,p[1],p[2]-.12*u]},calmSpin(m.back))}});
  return m;
}
export const rate=(rig,m,o)=>rig.down.length*10+(m.last===8||!o.had8?8:0)+m.flights.length-(m.back&&!o.scratch?8:0);
export const good=(rig,m,o)=>(m.last===8||!o.had8)&&(m.flights.length>9||rig.down.length<13)&&(!m.back||o.scratch);
export {mix};
