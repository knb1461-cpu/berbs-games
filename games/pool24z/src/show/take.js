// From a real break to a finished show: finds the first contact, lets the real physics run for 0.6 seconds, writes down what the
// player earned, and then works out the scene. A few variations are tried and the best one is kept. Works without a browser.
import {CHINA} from '../data.js';
import {Sim,cueSpeed,FALLING,POTTED} from '../physics.js';
import {setTwist,clearTwist} from '../twists.js';
import {Tape,Rig,DT} from './tape.js';
import * as finale from './moves-finale.js';
import * as cloth from './moves-cloth.js';
import * as cue from './moves-cue.js';
import * as subway from './moves-subway.js';
import * as lift from './moves-lift.js';
import * as wall from './moves-wall.js';

export const LEADIN=.5,TRIES=4,MOVES={finale,cloth,cue,subway,lift,wall};
const gone=s=>s===FALLING||s===POTTED;
// The first contact of a shot, if there is one: runs a copy
export function contact(start,cmd){
  const s=new Sim();s.lite=true;s.copy(start);s.strike(cmd.angle,cueSpeed(cmd.power),cmd.side,cmd.up);let seen=0;
  for(let n=0;n<4800&&s.busy;n++){s.step();for(;seen<s.log.length;seen++){const e=s.log[seen];if(e.type==='hit'&&e.a===0)return e}if(gone(s.state[0]))return null}return null;
}
// Has the real break lasted long enough? The same step on every computer.
export const over=(sim,t0)=>sim.time>=t0+CHINA.realTime-1e-9;
// What the player did, read from the table in the moment of the takeover
export function facts(sim,hit){const natural=[];for(let i=1;i<16;i++)if(gone(sim.state[i]))natural.push(i);return {hit:true,t0:hit.t,ball:hit.b,x:hit.x,z:hit.z,natural,pots:natural.length,scratch:gone(sim.state[0]),clicks:sim.log.filter(e=>e.type==='hit').length}}

// o: {scene, twist, other, seed, and for the picture: goal (the target), cue, steep}. A generator, so that the work can be spread over
// several pictures. First it hands out the beginning, so that the show can start at once. At the end it gives back the whole take.
export function* make(start,cmd,o){
  const hit=contact(start,cmd);if(!hit)return null;const t0=hit.t,strike=()=>{const s=new Sim().copy(start);s.strike(cmd.angle,cueSpeed(cmd.power),cmd.side,cmd.up);return s};
  const s=strike(),lead=Math.max(0,Math.floor((t0-LEADIN)/DT)),name=MOVES[o.scene]?o.scene:'finale',moves=MOVES[name],tape=new Tape(lead*DT-t0,LEADIN+moves.T.end+.1);let n=0;while(n<lead){s.step();n++}tape.add(s);while(!over(s,t0)){s.step();tape.add(s)}
  const f=facts(s,hit),log=s.log.map(e=>({...e,t:e.t-t0})),down=log.filter(e=>e.type==='down'&&e.a>0).map(e=>({id:e.a,t:e.t,k:e.b})),intro=tape.n,had8=!f.natural.includes(8);
  const base={scene:name,other:!!o.other,seed:o.seed,facts:f,goal:o.goal||null,shot:{cmd,cue:o.cue||'maple',steep:o.steep??.05,x:start.x[0],z:start.z[0],r:start.r[0]}};
  yield {...base,scene:'intro',tape,from:tape.from,to:CHINA.realTime,down,log,marks:{dir:o.other&&name==='finale'?-1:1},twist:null};
  let best=null;for(let v=0;v<TRIES;v++){
    const sim=new Sim().copy(s),t=new Tape(tape.from,LEADIN+moves.T.end+.1);t.p.set(tape.p);t.q.set(tape.q);t.s.set(tape.s);t.n=intro;const rig=new Rig(sim,t,t0,(o.seed+v*977)>>>0),c={other:!!o.other,vary:(v*.61803)%1,scratch:f.scratch,had8};let twist=null;
    if(o.twist){const fx=setTwist(sim,o.twist,(o.seed+v*131)>>>0);fx.struck();twist={id:o.twist,d:fx.d,from:CHINA.realTime,to:moves.TWIST||1.6,events:fx.events};rig.at(twist.to,()=>clearTwist(sim))}
    const marks=moves.build(rig,c);for(let k=0;sim.time-t0<moves.T.end;k++){rig.step();if(k%40===39)yield}
    const all=[...down,...rig.down],ids=new Set(all.map(d=>d.id)),full=ids.size===15&&all.length===15,score=(full?1000:0)+moves.rate(rig,marks,c);
    if(!best||score>best.score)best={...base,try:v,score,full,tape:t,from:tape.from,to:moves.T.end,down:all,log:[...log,...rig.log],marks,twist:twist&&{...twist,events:twist.events.map(e=>({...e,t:e.t-t0}))}};
    if(full&&(!moves.good||moves.good(rig,marks,c)))break;yield;
  }
  return best;
}
// All at once, for tests and for Skip
export function takeNow(start,cmd,o){const g=make(start,cmd,o);let r=g.next();while(!r.done)r=g.next();return r.value}
// How many of the fifteen are down at this time: that is what the honest scoreboard shows
export const count=(take,t)=>{let n=0;for(const d of take.down)if(d.t<=t)n++;return n};
