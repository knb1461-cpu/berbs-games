// How the tiger moves. A plan says where the body is at certain times and where each paw stands from when to when; everything
// between that is worked out here: legs that reach the ground, shoulder blades that rise under weight, a tail that follows.
import {Q,add,sub,mul,unit,size,clamp,mix,smooth,blend,part,ease} from '../math.js';
import {REST,LEG,TAIL,TAILS,TAILLONG,TOE,COUNT} from './tiger.js';
import {Bones,aim,bend,flow,foot,yaw,pitch,roll,turns} from './pose.js';

export const SIZE=1.12;                                                 // the resting animal is 1 unit = 1 m; on the table it is a little bigger
const Z=[0,0,1],BACK=[-1,.12,0],FRONT=[1,.1,0],J=REST,WAIST=[.02,.51,0],LOIN=[-.28,.51,0];
export const makeBones=()=>new Bones(REST);
// Where the paws touch down: [{t, i: which paw, x, y, z}], in the order of time. Good for thumps, dust and pawprints.
export const falls=plan=>plan.feet.flatMap((s,i)=>s.filter(k=>k.p).map(k=>({t:k.from,to:k.to,i,x:k.p[0],y:k.p[1],z:k.p[2]}))).sort((a,b)=>a.t-b.t);

// plan: {body: [[t, x, y, z, pitch, arch, yaw, roll, side bend], …], feet: [front left, front right, hind left, hind right] (see foot() in pose.js),
// tail: [{t, m: middle, e: end, w: 1 if these are places in the world, else measured from the tail's root}], head: [[t, pitch, yaw, roll, jaw], …], high}
// Lengths in meters on the table, the animal runs along +x. Fills b, which then holds everything for the graphics card.
export function posture(b,plan,t){
  const k=1/SIZE,[X,Y,z0,pi,ar,ya=0,ro=0,sb=0]=flow(plan.body,t),q0=turns(yaw(ya),pitch(pi),roll(ro)),M=[X*k,Y*k,z0*k],flat=yaw(ya);
  b.put(1,q0,M);const qc=turns(q0,pitch(-ar*.62),yaw(sb*.5)),qh=turns(q0,pitch(ar),yaw(-sb*.5));
  b.put(2,qc,add(b.on(1,WAIST),Q.spin(qc,sub(J[2],WAIST))));b.put(0,qh,add(b.on(1,LOIN),Q.spin(qh,sub(J[0],LOIN))));
  // head: it stays steady while the body bounces
  const [hp=0,hy=0,hr=0,jaw=0]=plan.head?flow(plan.head,t):[];const qhead=turns(yaw(ya+hy),pitch(hp),roll(hr)),qn=turns(Q.blend(qc,qhead,.55),pitch(.05-pi*.2));b.put(3,qn,b.on(2,J[3]));b.put(4,qhead,b.on(3,J[4]));b.put(5,turns(qhead,pitch(-jaw)),b.on(4,J[5]));
  const body=r=>add([X,Y,z0],Q.spin(flat,r)),S=b.steps||(b.steps=[]);
  for(let i=0;i<4;i++){
    const front=i<2,side=i%2?1:-1,n=LEG[i],f=foot(plan.feet[i],t,body,(plan.high||.15)*(front?1:.85)),P=mul(f.p,k),[r0,r1,r2,r3]=[J[n],J[n+1],J[n+2],J[n+3]];S[i]=f;let tilt=0,mu=0;
    if(f.down>=0){tilt=-.95*smooth(.62,1,f.down);mu=mix(-.12,-.85,smooth(.45,1,f.down))+(f.down<.2?.25*(1-f.down/.2):0)}
    else{const u=f.air;tilt=mix(mix(-.95,-1.25,smooth(0,.3,u)),mix(.3,0,smooth(.86,1,u)),smooth(.35,.8,u));mu=mix(mix(-.85,.55,smooth(0,.45,u)),.13,smooth(.6,1,u));if(!f.next&&f.last){tilt=-1.1;mu=-.7}else if(!f.next&&!f.last){tilt=front?-.25:-1;mu=-.6}}
    // a step can say itself how the paw is turned
    const here=plan.feet[i][Math.max(0,f.k)],then=f.down<0&&plan.feet[i][f.k+1];if(f.down>=0){if(here.tilt!==undefined){tilt=here.tilt;mu=-.12}}else if(then&&then.tilt!==undefined){const u=f.air;tilt=mix(here.tilt??tilt,then.tilt,here.tilt===undefined?smooth(.5,1,u):u);if(here.tilt!==undefined)mu=-.12}
    const qp=turns(flat,pitch(tilt)),toe=[front?TOE.front[0]:TOE.hind[0],TOE.front[1],r3[2]];
    if(front){
      const load=f.down>=0?Math.sin(Math.PI*clamp(f.down*1.15,0,1)):0,inv=[-qc[0],-qc[1],-qc[2],qc[3]],rel=Q.spin(inv,sub(P,b.on(2,r1))),a=clamp(rel[0]*1.25+.05,-.55,.62),B=add(b.on(2,r0),Q.spin(qc,[a*.03,load*.034-Math.max(0,-rel[1]-.42)*.12,0])),qb=turns(qc,pitch(a));b.put(n,qb,B);
      const s=b.on(n,r1),W=add(P,Q.spin(qp,sub(r3,toe))),l1=size(sub(r2,r1)),l2=size(sub(r3,r2)),[E,end,long]=bend(s,W,l1,l2,Q.spin(qc,BACK)),st=clamp(long,1,1.1),lat=Q.spin(qc,Z);
      const e2=st>1?add(s,mul(sub(E,s),st)):E,w2=st>1?add(s,mul(sub(end,s),st)):end,d1=unit(sub(r2,r1)),d2=unit(sub(r3,r2));b.put(n+1,aim(d1,Z,sub(e2,s),lat),s,st,d1);b.put(n+2,aim(d2,Z,sub(w2,e2),lat),e2,st,d2);b.put(n+3,qp,w2);
    }else{
      const h=b.on(0,r0),TJ=add(P,Q.spin(qp,sub(r3,toe))),K=add(TJ,Q.spin(turns(flat,pitch(mu)),sub(r2,r3))),l1=size(sub(r1,r0)),l2=size(sub(r2,r1)),[N,end,long]=bend(h,K,l1,l2,Q.spin(qh,FRONT)),st=clamp(long,1,1.1),lat=Q.spin(qh,Z),d0=unit(sub(r1,r0)),d1=unit(sub(r2,r1)),d2=unit(sub(r3,r2));
      const n2=st>1?add(h,mul(sub(N,h),st)):N,k2=st>1?add(h,mul(sub(end,h),st)):end,gone=sub(k2,K),tj=add(TJ,mul(gone,.35));b.put(n,aim(d0,Z,sub(n2,h),lat),h,st,d0);b.put(n+1,aim(d1,Z,sub(k2,n2),lat),n2,st,d1);b.put(n+2,aim(d2,Z,sub(tj,k2),lat),k2,size(sub(tj,k2))/size(sub(r3,r2)),d2);b.put(n+3,qp,tj);
    }
  }
  // tail: a soft bend through a middle and an end, then every joint is set along it
  const R=b.on(0,J[TAIL]),out=Q.spin(qh,[-1,-.05,0]);let m,e;
  if(plan.tail){const at=(p,w)=>w?mul(p,k):add(R,mul(Q.spin(flat,p),k)),l=flow(plan.tail.map(q=>[q.t,...at(q.m,q.w),...at(q.e,q.w)]),t);m=l.slice(0,3);e=l.slice(3)}
  else{const w=Math.sin(t*9);m=add(R,Q.spin(flat,[-.45,.06+.05*w,.05*Math.sin(t*5)]));e=add(R,Q.spin(flat,[-.9,-.02+.12*Math.sin(t*9-1.1),.12*Math.sin(t*5-1)]))}
  const c=[R,add(R,mul(out,.2)),m,e],line=u=>{const v=1-u;return [0,1,2].map(a=>v*v*v*c[0][a]+3*v*v*u*c[1][a]+3*v*u*u*c[2][a]+u*u*u*c[3][a])};let p=R,u=0;
  for(let i=0;i<TAILS;i++){let g=u,q=p,l=0;while(g<1&&l<TAILLONG){g=Math.min(1,g+.02);q=line(g);l=size(sub(q,p))}let d=sub(q,p);if(size(d)<TAILLONG*.5)d=sub(e,m);d=unit(d);b.put(TAIL+i,aim([-1,0,0],[0,1,0],d,Math.abs(d[1])>.97?[1,0,0]:[0,1,0]),p);p=add(p,mul(d,TAILLONG));u=g}
  b.tip=mul(p,SIZE);b.nose=mul(b.on(4,[.78,.6,0]),SIZE);b.eyes=mul(b.on(4,[.68,.63,0]),SIZE);b.spot=[X,Y,z0];return b;
}
// A gallop that never ends, on the spot of a moving ground: for the places where the tiger only has to run. v: meters per second
export function gallop(from,to,x0,v,{y=.045,z=0,lane=.11,yaw:ya=0}={}){
  const T=.46,body=[],feet=[[],[],[],[]],n=Math.ceil((to-from)/T)+2,at=t=>x0+v*(t-from);
  for(let c=-1;c<n;c++){const s=from+c*T;for(const [u,h,p,a] of [[0,.0,.13,-.14],[.17,-.03,-.03,.12],[.36,.02,-.15,.42],[.55,-.035,.0,.3],[.78,.02,.16,-.2]]){const t=s+u*T;body.push([t,at(t),.57+y+h,z,p,a,ya,.03*Math.sin(u*TAU2),0])}
    const step=(i,u,d,dx)=>{const t=s+u*T;feet[i].push({from:t,to:t+d*T,p:[at(t)+dx,y,z+(i%2?lane:-lane)]})};step(1,.0,.27,.84);step(0,.1,.27,.86);step(2,.42,.3,.03);step(3,.5,.3,.05)}
  for(const f of feet)f.sort((a,b)=>a.from-b.from);return {body,feet,high:.17,head:[[from,-.05,0,0,.12],[to,-.05,0,0,.12]]};
}
const TAU2=Math.PI*2;
// The same animal in the other direction, or somewhere else: puts its whole pose into one matrix for the drawing
export function place(o,dir=1,x=0,y=0,z=0){const s=SIZE*dir;o.fill(0);o[0]=s;o[5]=SIZE;o[10]=s;o[12]=x;o[13]=y;o[14]=z;o[15]=1;return o}
export {COUNT,blend,ease,part};
