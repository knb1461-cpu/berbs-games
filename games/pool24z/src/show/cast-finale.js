// Who does what in the signature break: every step of the tiger and of the skeleton. The balls are in moves-finale.js.
// dir: 1 runs from the head of the table to the foot, -1 the other way round (the second version).
import {R,POCKETS} from '../table.js';
import {ease,mix,part,add,sub,mul,dot,unit} from '../math.js';
import {T,CHALK,slideAt} from './finale-times.js';
import {ARM} from './skeleton.js';
import {run,join,posture,makeBones} from './skeleton-moves.js';

const L=-.115,S=.115,C=1.325,c=.043;                                    // left and right lane, where the cushion is, how high it is
export function tigerPlan(dir=1){
  const p={
    body:[[2.02,-2.5,.40,0,.5,-.2],[2.10,-2.16,.57,0,.24,-.2],[2.17,-1.9,.55,0,.05,-.02],[2.23,-1.66,.555,0,-.1,.15],[2.30,-1.38,.565,0,-.17,.36],[2.365,-1.125,.535,0,-.12,.46],[2.45,-.8,.505,0,.03,.2],[2.535,-.465,.545,0,.17,-.2],[2.60,-.21,.55,0,.06,-.16],[2.69,.142,.53,0,-.1,.18],[2.80,.42,.49,0,-.12,.34],[2.90,.53,.45,0,-.1,.24,0,0,.05],[3.05,.555,.435,0,-.09,.2,0,.05,-.12],[3.2,.545,.44,0,-.07,.26,0,-.05,.14],[3.3,.57,.435,0,.04,.34],[3.38,.76,.52,0,.2,0],[3.46,1.08,.61,0,.22,-.28],[3.6,1.72,.68,0,0,-.2],[3.8,2.6,.5,0,-.3,0]],
    feet:[
      [{at:2.0,rel:[.7,-.1,L]},{from:2.135,to:2.25,p:[-1.32,c,L]},{from:2.59,to:2.71,p:[.52,0,L]},{from:2.87,to:3.34,p:[C,c,L-.02]},{at:3.48,rel:[.8,-.22,L]},{at:3.7,rel:[.95,-.3,L]}],
      [{at:2.0,rel:[.75,-.15,S]},{from:2.10,to:2.22,p:[-1.33,c,S]},{from:2.55,to:2.67,p:[.40,0,S]},{from:2.93,to:3.36,p:[C,c,S+.02]},{at:3.5,rel:[.85,-.25,S]},{at:3.7,rel:[.95,-.3,S]}],
      [{at:2.0,rel:[-.85,-.32,L]},{from:2.35,to:2.51,p:[-1.17,0,L]},{from:2.78,to:3.38,p:[.40,0,L-.03]},{at:3.52,rel:[-.85,-.25,L]},{at:3.75,rel:[-.7,-.5,L]}],
      [{at:2.0,rel:[-.8,-.36,S]},{from:2.385,to:2.545,p:[-1.1,0,S]},{from:2.83,to:3.40,p:[.50,0,S+.03]},{at:3.54,rel:[-.85,-.25,S]},{at:3.75,rel:[-.7,-.5,S]}]],
    tail:[{t:2.0,m:[-.4,-.1,0],e:[-.9,-.25,0]},{t:2.2,m:[-.45,.12,.03],e:[-.95,.05,.05]},{t:2.4,m:[-.4,.22,-.03],e:[-.85,.32,-.05]},{t:2.55,m:[-.45,.02,.02],e:[-.95,.1,.03]},{t:2.7,m:[-.4,.1,.05],e:[-.9,.0,.08]},
      {t:2.86,m:[-.2,.62,.1],e:[-.02,.34,.16],w:1},{t:2.95,m:[-.16,.42,-.08],e:[.02,.06,.0],w:1},{t:3.03,m:[-.1,.3,-.26],e:[.02,.045,-.3],w:1},{t:3.08,m:[-.12,.42,-.3],e:[.0,.13,-.46],w:1},{t:3.125,m:[-.16,.62,-.1],e:[-.05,.36,-.3],w:1},{t:3.16,m:[-.16,.42,.05],e:[.02,.065,-.07],w:1},{t:3.23,m:[-.1,.3,.24],e:[.02,.045,.29],w:1},{t:3.29,m:[-.1,.44,.32],e:[.02,.18,.5],w:1},{t:3.42,m:[-.35,.1,.12],e:[-.7,-.05,.25]},{t:3.6,m:[-.45,.05,0],e:[-.95,.02,.0]}],
    head:[[2.0,.05,0,0,.35],[2.3,-.05,0,0,.2],[2.6,0,0,0,.3],[2.85,-.08,0,0,.1],[2.98,-.04,-.25,0,.05],[3.08,.0,-1.05,.08,0],[3.2,.0,-1.1,.08,0],[3.3,0,-.3,0,.05],[3.45,.05,0,0,.4],[3.7,0,0,0,.3]],high:.16};
  return dir>0?p:flipped(p);
}
// Left and right change places. Together with the half turn in place() that is the same scene in a mirror.
export function flipped(p){
  const z=v=>v&&[v[0],v[1],-v[2]],f=p.feet.map(l=>l.map(s=>({...s,...(s.p?{p:z(s.p)}:{}),...(s.rel?{rel:z(s.rel)}:{})})));
  return {...p,body:p.body.map(([t,x,y,q,a,b,yaw=0,roll=0,side=0])=>[t,x,y,-q,a,b,-yaw,-roll,-side]),feet:[f[1],f[0],f[3],f[2]],tail:p.tail&&p.tail.map(k=>({...k,m:z(k.m),e:z(k.e)})),head:p.head&&p.head.map(([t,a,b=0,r=0,j=0])=>[t,a,-b,-r,j])};
}

// Where the last ball hangs, and where the finger touches it
export const lipOf=k=>{const p=POCKETS[k],d=p.r+.0016;return [p.x-p.ax*d,R,p.z-p.az*d]};
const PI=Math.PI,BACK=.7071;
// m: the marks that build() in moves-finale.js left: the last ball, its pocket
export function skeletonPlan(m){
  const dir=m.dir,X=x=>x*dir,A=a=>dir>0?a:PI-a,k=POCKETS[m.pocket],s=k.z>0?1:-1,loose=dir>0?1:0,other=1-loose,near=dir*s,lat=i=>i?1:-1,q=.036;
  // over the cushion and along the table
  const enter={body:[[3.44,X(-1.95),.46,.1,A(0),-.1,0,.1],[3.54,X(-1.62),.60,.098,A(0),-.05,0,.12],[3.62,X(-1.4),.50,.096,A(0),-.2,0,.12]],feet:[[],[]]};
  enter.feet[loose].push({at:3.44,rel:[.12,-.3,q*lat(loose)]},{at:3.55,rel:[.34,-.16,q*lat(loose)]});enter.feet[other].push({at:3.44,rel:[-.1,-.36,q*lat(other)]},{at:3.56,rel:[-.3,-.24,q*lat(other)]});
  const sprint=run(3.66,T.slip-.001,[X(-1.3),.094],[X(-.13),.094],{pace:.125,first:loose,up:.02,lean:-.3});
  // the cube
  const slip={body:[[T.slip+.03,X(-.07),.405,.1,A(0),-.1,0,.1],[T.slip+.09,X(-.02),.40,.115,A(0),.45,0,.0,.3],[T.slip+.16,X(slideAt(T.slip+.16)[0]),.27,.12,A(.1),1.15,0,-.05,.3]],feet:[[],[]]};
  slip.feet[loose].push({from:T.slip,to:T.slip+.035,p:[X(CHALK[0]),.026,CHALK[1]]},{at:T.slip+.11,rel:[.33,.1,.05*lat(loose)]},{at:T.slip+.24,rel:[.30,.31,.07*lat(loose)]},{at:T.slip+.42,rel:[.36,.2,.11*lat(loose)]},{at:T.slip+.56,rel:[.33,.27,.09*lat(loose)]});
  slip.feet[other].push({at:T.slip+.06,rel:[-.16,-.2,.04*lat(other)]},{at:T.slip+.2,rel:[.33,.06,.06*lat(other)]},{at:T.slip+.33,rel:[.28,.3,.09*lat(other)]},{at:T.slip+.5,rel:[.37,.17,.1*lat(other)]});
  for(let t=T.slip+.24;t<T.slip+.67;t+=.06){const [x,z]=slideAt(t);slip.body.push([t,X(x),.068+.012*Math.sin((t-T.slip)*31),z,A(.1+.5*(t-T.slip-.24)),1.42,.1*Math.sin((t-T.slip)*17),-.1])}
  // up again: one shoe is enough
  const g=T.slip+.72,rise={body:[[g,X(.865),.09,.03,A(.32),1.2,0,-.2],[g+.09,X(.9),.17,.0,A(.3),.25,0,.3],[g+.17,X(.955),.33,-.02*near,A(.35*near),-.35,0,.3]],feet:[[],[]]};
  rise.feet[loose].push({from:g+.06,to:g+.19,p:[X(.985),0,.03+.03*lat(loose)*dir]});rise.feet[other].push({at:g-.02,rel:[.3,.1,.05*lat(other)]},{from:g+.1,to:g+.24,p:[X(.93),0,.03+.05*lat(other)*dir]});
  // round the corner: onto the cushion at the end, along it, and down again in front of the last pocket
  const p0=[X(.98),-.03*s],p1=[X(1.345),-.40*s],p2=[X(1.35),.19*s],at=[X(1.03),.39*s],b0=g+.2,b1=b0+.25,b2=b1+.5;
  const loop1=run(b0,b1,p0,p1,{pace:.125,first:other,y:.02,lane:.03}),loop2=run(b1,b2,p1,p2,{pace:.125,first:other,y:c,lane:.03});
  loop1.feet.flat().forEach(f=>{f.p[1]=Math.abs(f.p[0])>1.26?c:0});
  // run() knows only its own direction. Here all of them become one turning movement.
  const w1=A(Math.atan2(.37*s,.365)),w2=A(-PI/2*s),face=A(s>0?-1.25*PI:1.25*PI),fix=(p,v)=>p.body.forEach(e=>{e[4]=v});fix(loop1,w1);fix(loop2,w2);
  const stop=b2+.03,B=[at[0],at[1]],f=[-BACK*dir,-BACK*s],r=[-f[1],f[0]],ft=(i,d)=>[B[0]+f[0]*d+r[0]*.055*lat(i),0,B[1]+f[1]*d+r[1]*.055*lat(i)];
  const lean=.88,low=.17,end={body:[[stop+.09,mix(p2[0],B[0],.55),.47,mix(p2[1],B[1],.55),mix(w2,face,.5),-.1,0,.1],[stop+.2,B[0],.33,B[1],face,.1,0,.2],[stop+.3,B[0]+f[0]*.02,low+.01,B[1]+f[1]*.02,face,lean-.05,0,.35],[T.tap+.04,B[0],low,B[1],face,lean,0,.35],[T.tap+.12,B[0],low+.01,B[1],face,lean-.1,0,.3]],feet:[[],[]]};
  end.feet[0].push({from:stop+.17,to:T.tap+.16,p:ft(0,.02)});end.feet[1].push({from:stop+.2,to:T.tap+.2,p:ft(1,.05)});
  // the scorecard
  const J=[X(.95),.30*s],turn=A(s>0?-PI/2:1.5*PI),h0=T.card,stand={body:[[T.tap+.24,mix(B[0],J[0],.6),.36,mix(B[1],J[1],.6),mix(face,turn,.75),.0,0,.1],[h0,J[0],.417,J[1],turn,.02,0,0],[h0+.35,J[0],.424,J[1],turn,.03,.03,-.03],[h0+.7,J[0],.417,J[1],turn,.02,-.03,0],[h0+1.05,J[0],.424,J[1],turn,.03,.03,-.03],[h0+1.4,J[0],.42,J[1],turn,.02,0,0]],feet:[[],[]]};
  for(const i of [0,1])stand.feet[i].push({from:T.tap+.27+.03*i,to:99,p:[J[0]+Math.sin(turn)*.05*lat(i),0,J[1]+Math.cos(turn)*.05*lat(i)]});
  const plan=join(enter,sprint,slip,rise,loop1,loop2,end,stand),lip=lipOf(m.pocket),hand=dir*s>0?0:1,free=1-hand,tip=[lip[0]-k.ax*R*.92,R*1.68,lip[2]-k.az*R*.92],poke=t=>{const u=t<T.tap?ease.in(part(T.tap-.09,T.tap,t)):1-ease.out(part(T.tap+.05,T.tap+.3,t));return u},hold=[.13,-.06,.15];
  const goal=[...tip],off=[0,0,0],reachAt=u=>[tip[0]-k.ax*(.082+.05*(1-u))+off[0],tip[1]+.074+.016*(1-u)+off[1],tip[2]-k.az*(.082+.05*(1-u))+off[2]];
  plan.hands=[];
  // arms up on the slide, one arm back for the last ball, then the card
  const fly=[{t:T.slip-.02,run:1},{t:T.slip+.1,r:[.1,.2,.12]},{t:T.slip+.2,r:[.12,.16,.2]},{t:T.slip+.34,r:[.2,.1,.13]},{t:T.slip+.48,r:[.1,.17,.2]},{t:T.slip+.66,r:[.14,.08,.16]},{t:g+.1,r:[.13,-.1,.12]},{t:g+.24,run:1}];
  plan.hands[hand]=[...fly,{t:b2,run:1},{t:T.lip-.03,r:[-.06,-.05,.12]},{t:T.tap-.24,p:reachAt(0)},{t:T.tap-.09,p:reachAt(0)},{t:T.tap,p:reachAt(1),how:ease.in},{t:T.tap+.05,p:reachAt(1)},{t:T.tap+.2,r:[.07,-.02,.01]},{t:T.card-.07,r:[.065,.0,.0]},{t:T.card+.06,r:hold,how:ease.back}];
  plan.hands[free]=[...fly.map(e=>({...e,t:e.t+.03})),{t:b2,run:1},{t:T.lip,r:[.1,-.17,.04]},{t:T.tap+.12,r:[.1,-.17,.04]},{t:T.card,r:[-.01,-.2,.1]}];
  const one=v=>hand?[0,v]:[v,0];plan.point=[[T.lip-.1,0,0],[T.tap-.2,...one(1)],[T.tap+.1,...one(1)],[T.tap+.22,0,0]];plan.finger=[];plan.finger[hand]=t=>t>T.tap-.3&&t<T.tap+.2?{p:t<T.tap?sub(goal,[k.ax*.05*(1-poke(t)),-.006*(1-poke(t)),k.az*.05*(1-poke(t))]):goal,k:Math.min(1,(t-T.tap+.3)/.08,(T.tap+.2-t)/.1)}:null;
  // it looks where it runs, then nowhere, and after the drop straight into the camera
  const over=near>0?PI:-PI;plan.head=[[3.5,0,0,0,.15],[T.slip,0,-.1,0,.2],[T.slip+.1,0,.5,0,.5],[T.slip+.3,.2,1.1,.1,.55],[g,-.3,.9,0,.3],[g+.2,0,0,0,.15],[b2,0,0,0,.1],[T.lip,.0,.12,0,.02],[T.tap+.05,.0,.12,0,.0],[T.tap+.13,over,-.05,0,.0],[T.tap+.2,over,-.05,0,.25],[T.card-.02,0,0,0,.0],[T.card+.2,0,.05,.1,.12],[T.end,0,.05,-.06,.1]];
  plan.high=.1;
  // the hand comes closer and the finger turns until its tip really touches the ball
  const b=makeBones(),arm=plan.hands[hand],at1=arm.filter(e=>e.p),us=at1.map((e,i)=>i<2?0:1);for(let n=0;n<8;n++){posture(b,plan,T.tap);const q=b.tips[hand],w=b.p[ARM[hand]+2],e=sub(tip,q),d=unit(sub(q,w)),l=dot(e,d);for(let a=0;a<3;a++){off[a]+=d[a]*l;goal[a]+=e[a]-d[a]*l}at1.forEach((e,i)=>{e.p=reachAt(us[i])})}
  plan.arm=hand;plan.loose=loose;plan.spot=J;plan.turn=turn;return plan;
}
