// How the skeleton moves. A plan names places for hips, feet, hands and head at certain times; knees and elbows are worked out.
import {Q,add,sub,mul,unit,size,clamp,mix,smooth,part,ease,blend} from '../math.js';
import {REST,ARM,LEG,FINGER,BALL} from './skeleton.js';
import {Bones,aim,axes,back,bend,flow,foot,yaw,pitch,roll,turns} from './pose.js';

const Z=[0,0,1],J=REST,d=(a,b)=>size(sub(J[a],J[b])),UP=d(ARM[0],ARM[0]+1),LOW=d(ARM[0]+1,ARM[0]+2),THIGH=d(LEG[0],LEG[0]+1),SHIN=d(LEG[0]+1,LEG[0]+2);
export const makeBones=()=>new Bones(REST),STAND=.43;                     // hips above the ground, legs straight
// A track of places: each entry is {t, p} in the world, {t, r} measured from the chest, or {t, run} for arms that swing by themselves
function reach(list,t,world){
  const n=list.length;if(t<=list[0].t)return world(list[0]);for(let i=1;i<n;i++)if(t<list[i].t){const a=list[i-1],b=list[i],u=part(a.t,b.t,t),k=(b.how||ease.both)(u),q=blend(world(a),world(b),k);if(b.lift)q[1]+=b.lift*Math.sin(Math.PI*u);return q}return world(list[n-1]);
}
// plan: {body: [[t, x, y, z, yaw, pitch, roll, bend, twist], …], feet: [left, right] (see foot() in pose.js), hands: [left, right] (see reach),
// head: [[t, yaw, pitch, roll, jaw], …], point: [[t, left, right], …] 1 is a pointing finger, 0 a loose fist, 2 an open hand}
// y is the height of the hips. pitch: leans back when positive. bend: rounds the back forward. Fills b.
export function posture(b,plan,t){
  const [x,y,z,ya=0,pi=0,ro=0,be=0,tw=0]=flow(plan.body,t),flat=yaw(ya),q0=turns(flat,pitch(pi),roll(ro)),P=[x,y,z];b.put(0,q0,P);
  const q1=turns(q0,pitch(-be*.4),yaw(tw*.4)),q2=turns(q1,pitch(-be*.45),yaw(tw*.6));b.put(1,q1,b.on(0,J[1]));b.put(2,q2,b.on(1,J[2]));
  const [hy=0,hp=0,hr=0,jaw=0]=plan.head?flow(plan.head,t):[],qh=turns(yaw(ya+hy),pitch(hp),roll(hr)),qn=Q.blend(q2,qh,.5);b.put(3,qn,b.on(2,J[3]));b.put(4,qh,b.on(3,J[4]));b.put(5,turns(qh,pitch(-jaw)),b.on(4,J[5]));
  const body=r=>add(P,Q.spin(flat,r)),S=b.steps||(b.steps=[]);
  // legs
  for(let i=0;i<2;i++){
    const n=LEG[i],f=foot(plan.feet[i],t,body,plan.high??.1),r=[J[n],J[n+1],J[n+2]];S[i]=f;let tilt=0;
    if(f.down>=0)tilt=-.85*smooth(.62,1,f.down)+.22*smooth(.12,0,f.down);else{const u=f.air;tilt=mix(mix(-.85,-1.15,smooth(0,.3,u)),mix(.38,.22,smooth(.85,1,u)),smooth(.3,.8,u));if(!f.next&&!f.last)tilt=-.35}
    const spec=plan.feet[i][f.k]||plan.feet[i][0];if(spec&&spec.tilt!==undefined&&(f.down>=0||!f.next))tilt=spec.tilt;const qf=turns(flat,yaw((i?-1:1)*(plan.out||.08)),pitch(tilt)),A=add(f.p,Q.spin(qf,sub(r[2],[BALL[0],BALL[1]-.004,r[2][2]]))),h=b.on(0,r[0]),side=i?1:-1;
    const [K,end]=bend(h,A,THIGH,SHIN,Q.spin(q0,[1,.15,(plan.knees||.12)*side])),lat=Q.spin(q0,Z),d1=unit(sub(r[1],r[0])),d2=unit(sub(r[2],r[1]));b.put(n,aim(d1,Z,sub(K,h),lat),h);b.put(n+1,aim(d2,Z,sub(end,K),lat),K);b.put(n+2,qf,end);
  }
  // arms: while running each hand goes along with the foot of the other side
  const [pl=0,pr=0]=plan.point?flow(plan.point,t):[];
  for(let i=0;i<2;i++){
    const n=ARM[i],r=[J[n],J[n+1],J[n+2]],side=i?1:-1,s=b.on(2,r[0]),other=b.p[LEG[1-i]+2],ahead=Q.spin(back(flat),sub(other,P))[0],swing=clamp(ahead*1.15,-.24,.24);
    const run=k=>add(s,Q.spin(q2,[.055+swing*.62,-.155+Math.abs(swing-.05)*.42+(k-1)*.1,-.035*side*smooth(-.05,.2,swing)+.012*side])),W=reach(plan.hands&&plan.hands[i]||[{t:0,run:1}],t,e=>e.p?e.p:e.r?add(b.on(2,[0,.62,0]),Q.spin(e.flat?flat:q2,[e.r[0],e.r[1],e.r[2]*side])):run(e.run));
    const [E,end]=bend(s,W,UP,LOW,Q.spin(q2,plan.elbow||[-1,-.25,.45*side])),lat=Q.spin(q2,Z),d1=unit(sub(r[1],r[0])),d2=unit(sub(r[2],r[1])),qf=aim(d2,Z,sub(end,E),lat);b.put(n,aim(d1,Z,sub(E,s),lat),s);b.put(n+1,qf,E);
    const aimAt=plan.finger&&plan.finger[i],k=i?pr:pl;let qw=qf;if(aimAt){const g=aimAt(t);if(g){const w=clamp(g.k??1,0,1),to=axes(unit(sub(g.p,end)),Q.spin(q2,Z)),from=axes([0,-1,0],Z);qw=Q.blend(qf,Q.mul(to,back(from)),w)}}else if(plan.flatHand&&plan.flatHand[i])qw=Q.blend(qf,plan.flatHand[i],.85);
    b.put(n+2,qw,end);const curl=(a)=>turns(qw,roll(0),pitch(a)),loose=1.15,straight=clamp(k,0,1),open=clamp(k-1,0,1);b.put(n+3,curl(mix(loose,.02,straight)),b.on(n+2,J[n+3]));b.put(n+4,curl(mix(loose,mix(1.9,.12,open),straight)),b.on(n+2,J[n+4]));
  }
  b.tips=[0,1].map(i=>b.on(ARM[i]+3,[J[ARM[i]+3][0]+.004,J[ARM[i]+3][1]-FINGER*.86,J[ARM[i]+3][2]]));b.face=b.on(4,[.06,.74,0]);b.hips=P;return b;
}
// Running: hips and footsteps along a line. from, to: times; a, b: [x, z] at both ends; pace: seconds per step
export function run(from,to,a,b,{pace=.17,y=0,first=0,up=.018,lean=-.24,lane=.036,bend:be=.12}={}){
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]),ya=l>1e-6?-Math.atan2(b[1]-a[1],b[0]-a[0]):0,c=Math.cos(ya),s=-Math.sin(ya),at=t=>{const u=(t-from)/(to-from);return [mix(a[0],b[0],u),mix(a[1],b[1],u)]},body=[],feet=[[],[]],n=Math.round((to-from)/pace);
  for(let i=0;i<=n;i++){
    const t=from+i*pace,k=(i+first)%2,side=k?1:-1,[mx,mz]=at(t+pace*.3);if(i<n)feet[k].push({from:t,to:t+pace*.62,p:[mx+c*.04-s*lane*side,y,mz+s*.04+c*lane*side],high:.085});
    for(const [u,h] of [[0,.0],[.3,-1],[.68,.35]]){const q=t+u*pace;if(q>to+1e-6)continue;const [px,pz]=at(q);body.push([q,px,y+.392+h*up,pz,ya,lean,.03*side*(u<.6?1:-1),be,-.22*side*(u<.5?1:.2)])}
  }
  return {body,feet};
}
// Puts plans that follow each other into one
export const join=(...l)=>({body:l.flatMap(p=>p.body||[]).sort((a,b)=>a[0]-b[0]),feet:[0,1].map(i=>l.flatMap(p=>p.feet?p.feet[i]:[]).sort((a,b)=>(a.from??a.at)-(b.from??b.at)))});
export {clamp,mul};
