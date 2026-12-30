// What the tiger does when the floor tips upright: up the wall, down again, and then that business with the last ball.
import {R} from '../table.js';
import {flow} from './pose.js';
import {gallop} from './tiger-moves.js';
import {T,CAT,STAGES,eightAt} from './moves-wall.js';

const C=.043,QUARTER=Math.PI/2;
// Up and down, measured on the table. A plan always runs toward +x, so this one is drawn turned round: the tiger runs toward the head.
export const SCRATCH={front:.62,hind:-.42,lanes:[-.2,.21,-.24,.23],from:T.slip,to:T.go};
export function climbPlan(){
  const g=gallop(T.run,T.top,-CAT.x,CAT.v,{y:0,lane:.12}),body=g.body.filter(k=>k[0]<3.32).concat([[3.44,.42,.50,0,.05,-.1],[3.56,.60,.43,0,.0,.25],[3.70,.63,.40,0,-.02,.12],[T.slip,.62,.40,0,.0,.05],[3.93,.52,.36,0,.02,.1,0,.05],[4.1,.24,.35,0,0,.0,0,-.05],[4.3,-.2,.35,0,0,.1,0,.05],[T.go,-.74,.38,0,.1,.0],[4.64,-1.22,.62,0,.5,.3],[4.8,-1.95,.92,0,1.0,.5],[5.0,-3.1,1.1,0,1.4,.5]]);
  const L=SCRATCH.lanes,feet=g.feet.map(l=>l.filter(s=>s.to<3.39)),X=t=>flow(body,t)[0];
  feet[1].push({from:3.36,to:T.slip,p:[1.345,C,.16]});feet[0].push({from:3.41,to:T.slip-.03,p:[1.345,C,-.15]});feet[2].push({from:3.52,to:T.slip-.03,p:[.22,0,-.2]});feet[3].push({from:3.57,to:T.slip,p:[.27,0,.2]});
  // the claws hold on, but the cloth comes along
  for(let i=0;i<4;i++){const off=i<2?SCRATCH.front:SCRATCH.hind,w=i%2?1:-1;for(let t=T.slip+.05;t<T.go;t+=.075)feet[i].push({from:t,to:t+.02,p:[X(t)+off+.03*Math.sin(t*60+i*2),0,L[i]],high:0,tilt:.12});feet[i].push({at:T.go+.13,rel:i<2?[.55,-.2,.32*w]:[-.5,-.35,.28*w]},{at:4.9,rel:i<2?[.45,-.5,.36*w]:[-.3,-.6,.3*w]})}
  return {body,feet,high:.17,head:[[2.5,-.05,0,0,.12],[3.3,0,0,0,.2],[3.5,.1,0,0,0],[3.64,.12,0,0,0],[3.73,.45,.7,0,0],[T.slip-.02,.45,.7,0,.02],[3.95,.1,0,0,.5],[4.4,.15,.1,0,.6],[4.7,.6,0,0,.6],[5,1.2,0,0,.6]]};
}

// The rest is measured in the world of the camera, where down stays down: x away from the wall, y up, z to the left. The middle of the
// table is 0. The tiger stands on its hind legs on the cushion at the foot, sideways to us, and what it does it does without looking.
export const FOOT=-1.3;                                                  // the height of the edge around which the floor tips
const paw=u=>{const [x,y,z]=eightAt(u);return [y+.012,-x-.004,z-R-.021]};
export function ledgePlan(){
  const S=-QUARTER,low=.62,A=.22,D=-.06,E=-1.05,body=[[5.34,A,-.5-low,D-.1,1.2,.3,S],[5.52,A,-.5-low*.55,D-.1,1.2,.3,S],[5.72,A,-.47,D-.07,1.24,.3,S],[5.82,A,-.5,D-.07,1.24,.32,S],[T.push,A,-.49,D-.06,1.22,.3,S]];
  STAGES.forEach(([t,u],i)=>{if(i)body.push([t,A,-.49,D-.06+.03*u,1.22-.05*u,.3,S])});
  body.push([T.back,A,-.49,D-.04,1.18,.3,S],[7.12,A-.04,-.56,D-.04,1.0,.5,S+.05],[7.27,-.18,-.36,-.06,.35,-.1,-1.35],[7.4,-.5,-.55,-.02,-.05,-.12,-1.15],[7.5,-.62,-.84,0,-.03,.22,E],[7.62,-.62,-.76,0,0,.04,E],[7.72,-.62,-.735,0,0,0,E],[T.end,-.62,-.735,0,0,0,E]);
  const push=[{at:5.34,rel:[.3,.0,.05]},{at:5.6,rel:[.36,.12,.06]},{at:T.push-.24,rel:[.44,.42,.12]},{from:T.push-.05,to:T.push,p:paw(T.push),tilt:.1,high:.03}];for(let i=1;i<STAGES.length;i+=2){const a=STAGES[i][0],b=STAGES[i+1]?STAGES[i+1][0]:a+.12;push.push({from:a,to:b,p:paw(a),tilt:.1,high:0})}
  push.push({at:T.back-.02,rel:[.4,.2,.08]},{at:7.25,rel:[.45,-.3,.1]},{from:7.44,to:99,p:[-.498,FOOT,.461],tilt:0});
  return {body,feet:[[{at:5.34,rel:[.3,-.1,-.08]},{at:6.0,rel:[.3,.02,-.1]},{at:T.off,rel:[.3,.0,-.1]},{at:7.25,rel:[.45,-.3,-.1]},{from:7.46,to:99,p:[-.283,FOOT,.337],tilt:0}],push,
    [{at:5.34,rel:[-.15,-.75,-.1]},{from:5.68,to:7.1,p:[A+.11,FOOT+.04,D-.12],tilt:0},{at:7.27,rel:[-.3,-.5,-.1]},{from:7.5,to:99,p:[-.731,FOOT,-.443],tilt:0}],[{at:5.34,rel:[-.15,-.75,.1]},{from:5.7,to:7.12,p:[A-.11,FOOT+.04,D-.06],tilt:0},{at:7.29,rel:[-.3,-.5,.1]},{from:7.52,to:99,p:[-.947,FOOT,-.319],tilt:0}]],
    // at the ball, into the camera, and it stays there
    head:[[5.34,-.1,-.2,0,0],[5.62,-.35,-.5,0,0],[5.8,-.42,-.55,0,0],[5.9,-.1,1.42,.05,0],[T.push+.1,-.14,1.45,.08,0],[T.off+.02,-.14,1.45,.1,0],[7.02,-.1,1.4,.04,0],[7.2,-.1,.5,0,.1],[7.42,-.1,-.4,0,.1],[7.6,.17,-1.38,0,0],[T.end,.17,-1.36,.14,0]],high:.12,
    tail:[[5.3,-.2,-.35,.05,-.3,-.8,.1],[5.9,-.22,-.34,-.1,-.25,-.78,-.22],[6.35,-.2,-.35,.1,-.3,-.74,.26],[6.8,-.22,-.34,-.08,-.25,-.78,-.2],[7.1,-.3,-.25,.02,-.5,-.6,.05],[7.3,-.42,.12,0,-.88,.16,0],[7.5,-.36,.16,.02,-.7,.3,.05],[7.75,-.27,-.1,.06,-.42,-.44,.16],[8.1,-.28,-.12,-.05,-.44,-.42,-.14],[T.end,-.27,-.1,.06,-.42,-.44,.16]].map(([t,a,b,c,d,e,f])=>({t,m:[a,b,c],e:[d,e,f]}))};
}
