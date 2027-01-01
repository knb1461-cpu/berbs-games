// Parts of a save that were written in the middle of something: a game that is still open, a layout, the last mode. Are they
// complete enough to go on with? A save that was cut off or changed by hand must never end at a table nobody can play.
import {MODES,RIVALS,CRAZY} from './data.js';
import {HX,HZ,R,POCKETS} from './table.js';
import {TWISTS,SMALL} from './twists.js';
import {reach} from './physics.js';

const clone=v=>JSON.parse(JSON.stringify(v)),is=v=>!!v&&typeof v==='object'&&!Array.isArray(v),num=(...l)=>l.every(v=>typeof v==='number'&&Number.isFinite(v)),whole=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi,yes=(...l)=>l.every(v=>typeof v==='boolean'),
  list=(l,most,ok)=>Array.isArray(l)&&l.length<=most&&l.every(ok),once=l=>new Set(l).size===l.length,pair=(l,ok)=>list(l,2,ok)&&l.length===2,text=(v,most)=>typeof v==='string'&&v.length<=most,ids=l=>list(l,15,b=>whole(b,1,15))&&once(l),kind=id=>TWISTS.some(t=>t.id===id);
// On the cloth, or on the edge of a pocket, where a ball may lie a little behind the line of the cushions
const lies=(x,z,r=R)=>Math.abs(x)<=HX-reach(r)*.93&&Math.abs(z)<=HZ-reach(r)*.93||POCKETS.some(p=>Math.hypot(x-p.x,z-p.z)<.16),ball=(b,small=[])=>is(b)&&whole(b.id,0,15)&&num(b.x,b.z)&&lies(b.x,b.z,small.includes(b.id)?SMALL:R)&&(b.q===undefined||list(b.q,4,v=>num(v))&&b.q.length===4&&Math.abs(Math.hypot(...b.q)-1)<.01),balls=(l,small)=>list(l,16,b=>ball(b,small))&&once(l.map(b=>b.id));
// Balls that are on the table cannot be in the tray, and without a cue ball it has to be in somebody's hand
const fits=(l,down,hand)=>l.every(b=>!down.includes(b.id))&&(!!hand||l.some(b=>b.id===0));

const match=m=>is(m)&&text(m.id,40)&&RIVALS.some(r=>r.id===m.rival)&&[1,3].includes(m.best)&&num(m.seed,m.winner)&&whole(m.rack,0,99)&&whole(m.shots,0,1e5)&&whole(m.streak,0,99)&&[0,1].includes(m.turn)&&[0,1].includes(m.starter)&&pair(m.names,t=>text(t,24))&&pair(m.wins,v=>whole(v,0,9))&&pair(m.scratches,v=>whole(v,0,1e5))
  &&yes(m.breaking,m.open)&&m.over===false&&pair(m.group,g=>g===null||g==='solid'||g==='stripe')&&['kitchen','any',false].includes(m.hand)&&(m.offer===null||m.offer==='break')&&ids(m.down)&&is(m.by)&&Object.values(m.by).every(v=>v===0||v===1)&&text(m.line,200);
const run=r=>is(r)&&text(r.id,40)&&num(r.seed,r.score,r.twistSeed,r.best,r.combo,r.pots)&&whole(r.shot,0,CRAZY.shots)&&whole(r.until,0,99)&&(r.twist===null||kind(r.twist))&&(r.last===null||kind(r.last))&&(r.offer===null?r.over||r.twist!==null:pair(r.offer,kind)&&once(r.offer))&&list(r.bag,TWISTS.length,kind)&&list(r.seen,TWISTS.length,kind)&&ids(r.down)&&yes(r.over,r.cleared,r.hand);
const spot=p=>is(p)&&num(p.x,p.z),THINGS={portal:d=>pair(d.p,spot)&&num(d.turn),pinball:d=>list(d.p,3,spot)&&d.p.length===3,ice:d=>num(d.x,d.z,d.hx,d.hz),boost:d=>whole(d.rail,0,5),planet:spot,train:()=>true,big:()=>true,shuffle:d=>pair(d.closed,k=>whole(k,0,5)),gravity:d=>num(d.a),sizes:d=>ids(d.small),layout:d=>list(d.b,3,b=>spot(b)&&num(b.hx,b.hz)&&b.hx>0&&b.hz>0&&b.hx<=.4&&b.hz<=.4)&&d.b.length>0},things=(f,id)=>is(f)&&f.id===id&&is(f.d)&&THINGS[id](f.d);

// The game that waits, or null
export function openGame(o){
  if(!is(o))return null;const few=o.mode==='crazy'&&is(o.fx)&&o.fx.id==='sizes'&&is(o.fx.d)&&Array.isArray(o.fx.d.small)?o.fx.d.small:[];if(!balls(o.balls,few))return null;   // tiny balls come closer to a cushion
  if(o.mode==='normal'||o.mode==='china'){const m=o.match,mode=o.mode;if(!match(m))return null;if(m.next===true)return clone({mode,match:m,balls:[]});return m.next===undefined&&m.winner<0&&o.balls.length&&fits(o.balls,m.down,m.hand)?clone({mode,match:m,balls:o.balls}):null}
  if(o.mode==='crazy'){const r=o.run;return run(r)&&fits(o.balls,r.down,r.hand)&&o.balls.length&&(r.offer||r.over||things(o.fx,r.twist))?clone({mode:'crazy',run:r,balls:o.balls,fx:r.offer||r.over?null:o.fx}):null}
  return null;
}
// What was played last, for “Again” on the title
export function lastMode(o){
  if(!is(o)||o.mode!=='breaks'&&!MODES.some(m=>m.id===o.mode&&!m.locked))return null;const l={mode:o.mode};if(o.mode==='normal'||o.mode==='china'){if(RIVALS.some(r=>r.id===o.rival))l.rival=o.rival;if([1,3].includes(o.best))l.best=o.best}return l;
}
// A table somebody saved in Practice: the balls that are fine, and the circle if it is one
export function layout(o){
  if(!is(o)||!Array.isArray(o.balls))return null;const seen=new Set(),l=o.balls.filter(b=>ball(b,[])&&!seen.has(b.id)&&seen.add(b.id)).map(b=>({id:b.id,x:b.x,z:b.z})),t=o.target;return {balls:l,target:is(t)&&num(t.x,t.z,t.r)&&Math.abs(t.x)<=HX&&Math.abs(t.z)<=HZ&&t.r>=.05&&t.r<=.3?{x:t.x,z:t.z,r:t.r}:null};
}
