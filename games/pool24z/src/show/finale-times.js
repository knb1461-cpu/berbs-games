// The clock of the signature break. Balls, guests, cameras and sounds all read it, so they always fit together.
import {R,FOOT} from '../table.js';
import {Q,clamp,mix,ease,part} from '../math.js';
import {hop} from './tape.js';
import {FLAP} from '../model.js';

// When things happen, in seconds after the first contact
export const T={take:.6,up:.76,hit:1.3,crack:1.4,tiger:2.1,row:1.62,line:2.8,tail1:2.98,tail2:3.17,bones:3.6,slip:4.16,bank1:4.42,bank2:4.66,nudge:4.88,ramps:5,beat:5.354,step:.10135,lip:6.2,mute:6.26,tap:6.62,card:6.95,end:8};
export const GIANT={r:.62,x:FOOT+.02,z:0},ROW=.115,CHALK=[-.06,.13];    // CHALK: here the cube lies when the skeleton comes
// Where the shoe is in the air: it leaves the foot, banks off both long cushions, and stops at the stripe
export const SHOE=[[T.slip+.04,-.06,.2,.13],[T.bank1,.3,.075,-.585],[T.bank2,.5,.07,.585],[T.nudge,.62,.03,-.2]];
export function shoeAt(t,dir=1){
  const s=SHOE;if(t<=s[0][0])return [s[0][1]*dir,s[0][2],s[0][3]];for(let i=1;i<s.length;i++)if(t<s[i][0]){const a=s[i-1],b=s[i],u=part(a[0],b[0],t);return [mix(a[1],b[1],u)*dir,mix(a[2],b[2],u)+hop([.3,.17,.1][i-1],u),mix(a[3],b[3],u)]}const l=s[s.length-1],u=ease.out(part(l[0],l[0]+.16,t));return [(l[1]+u*.02)*dir,l[2],l[3]+u*.015];
}
// How far the skeleton has slid on its back
export const slideAt=(t,dir=1)=>{const u=ease.out(part(T.slip+.12,T.slip+.68,t));return [mix(-.02,.86,u)*dir,mix(.13,.03,u)]};
// The way back for a cue ball that fell in: out of the flap, over the rail, to the middle
export const returnWay=(t0)=>t=>{const u=part(t0,t0+.42,t),v=ease.out(part(t0+.42,t0+1.05,t));return u<1?[mix(FLAP[0],.34,u),mix(FLAP[1]+.02,R,u)+hop(.26,u),mix(FLAP[2]+.03,.27,u)]:[mix(.34,0,v),R,mix(.27,0,v)]};
export const calmSpin=t0=>t=>2.4*Math.exp(-Math.max(0,t-t0)*.12);
// The slate swings like a trampoline after the giant ball: how much higher a place is now
export const WAVE=.06;
export const bounce=(d,t)=>{const u=t-T.hit-d*.22;return u<0?0:WAVE*Math.exp(-u*2.6)*Math.exp(-d*.55)*-Math.sin(u*15)};
// The lamp is a pendulum: x, z and how much higher it hangs
const LONG=1.64,WIDE=.95,ROUND=2.57;
export function lampAt(t){const z=t<.62?0:t<T.hit?-WIDE*ease.both(part(.62,T.hit+.06,t)):-WIDE*Math.cos((t-T.hit-.06)/ROUND*Math.PI*2)*Math.exp(-Math.max(0,t-T.hit)*.3),h=LONG*(1-Math.sqrt(1-(z/LONG)**2));return [0,z,h]}
export const giantAt=t=>t<T.hit?GIANT.r+6.6*(1-part(.7,T.hit,t)**2):GIANT.r+bounce(0,t);
// While it falls it turns: first the 8 looks down at you, then at the people beside the table
export const giantTurn=t=>Q.mul(Q.axis(1,0,0,-Math.PI/2*(1-.86*ease.both(part(1.0,1.32,t)))),Q.axis(0,0,1,-.12));
export {clamp};
