// China Mode in numbers: three breaks, what each one is worth, and which scene comes next. No pictures, no page.
import {CHINA} from '../data.js';
import {random,clamp,deg} from '../math.js';
import {R,FOOT} from '../table.js';

// The scenes of round one and two, and the twists that go with them. The giant ball always has round three.
export const SETS=['cloth','subway','wall','lift','cue'],TWISTED=['ice','pinball','portal','boost','planet','train'];
// How far the target sits beside the middle of the front ball, for each round
const AIM=[9,18,27];

// Where the cue ball should be when it touches the rack: the glowing target
export function target(seed,round){
  const rnd=random((seed^(round+1)*9176)>>>0),a=deg(rnd.range(AIM[round]*.35,AIM[round]))*(rnd()<.5?-1:1);
  return {a,x:FOOT-Math.cos(a)*2*R,z:Math.sin(a)*2*R};
}
export const precision=(x,z,t)=>Math.round(CHINA.bullseye*clamp(1-Math.hypot(x-t.x,z-t.z)/(2*R),0,1));

// What one break is worth. b: {hit, x, z, pots, scratch}. Only the real break counts as skill, the show is one bonus.
export function judge(b,t){
  if(!b.hit)return {hit:false,precision:0,pots:0,clean:0,skill:0,total:0,lines:[]};
  const p=precision(b.x,b.z,t),pots=b.pots*CHINA.pot,clean=b.scratch?0:CHINA.clean,skill=p+pots+clean,total=skill+CHINA.trigger+CHINA.show;
  return {hit:true,precision:p,pots:b.pots,scratch:b.scratch,clean,skill,total,lines:[{text:'Precision',points:p},...(b.pots?[{text:b.pots===1?'1 ball in the real break':b.pots+' balls in the real break',points:pots}]:[]),b.scratch?{text:'Cue ball fell in',points:0}:{text:'Cue ball survived',points:clean},{text:'Scene set off',points:CHINA.trigger},{text:'The show',points:CHINA.show}]};
}

// One run. first: nobody has ever hit a break in this save. recent: the scenes that were shown last.
export class ChinaRun{
  constructor(o={}){Object.assign(this,{id:'h'+Date.now().toString(36),seed:1,first:false,recent:[],round:0,breaks:[],shown:[],best:0},o);this.sets=null;this.plan()}
  // Two scenes that were not on for the longest time, and a twist for each
  plan(){const rnd=random((this.seed^0x51f3)>>>0),age=id=>{const i=this.recent.lastIndexOf(id);return i<0?-99+rnd():i},l=SETS.map(id=>[age(id),id]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]),t=rnd.shuffle([...TWISTED]);for(const k of [0,1])if(l[k]==='subway'&&t[k]==='train')[t[k],t[3]]=[t[3],t[k]];this.sets=[{scene:l[0],twist:t[0]},{scene:l[1],twist:t[1]}];this.extra=t[2]}
  get over(){return this.round>=CHINA.breaks}
  get hits(){return this.breaks.filter(b=>b.hit).length}
  get skill(){return this.breaks.reduce((s,b)=>s+b.skill,0)}
  get score(){return this.breaks.reduce((s,b)=>s+b.total,0)}
  get target(){return target(this.seed,this.round)}
  rackSeed(){return (this.seed*17+this.round*7919+5)>>>0}
  // What happens if this break hits. The very first hit ever gets the giant ball at once, and then round three ends differently.
  scene(){
    const seed=(this.seed*13+this.round*331)>>>0;if(this.first)return {scene:'finale',twist:null,other:false,seed};
    if(this.round===CHINA.breaks-1){const again=this.shown.includes('finale');return {scene:'finale',twist:again?this.extra:null,other:again,seed}}return {...this.sets[this.round],other:false,seed};
  }
  // Books a break. Gives back its points.
  book(b){const j=judge(b,this.target),s=this.scene();if(j.hit){this.shown.push(s.scene);this.first=false}this.breaks.push(j);this.round++;return j}
}
