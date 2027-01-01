// Replays. A film is only the table before the shot, the shot itself, and a copy of the table twice a second. Playing it runs
// the same simulation again, so a replay cannot differ from the shot, and it is tiny. It never touches a match or coins.
import {PHYSICS as P} from './data.js';
import {clamp} from './math.js';
import {Sim,Ticker,cueSpeed} from './physics.js';

export const LEAD=.7,EVERY=60;                                          // seconds of cue movement before the hit; steps between two copies
export class Film{
  constructor(sim,cmd,o={}){this.start=new Sim().copy(sim);this.cmd={...cmd};this.keys=[];this.log=[];this.steps=0;Object.assign(this,o)}
  // Called after every step of the real shot
  step(sim){this.steps++;if(this.steps%EVERY===0&&this.keys.length<120){const k=new Sim().copy(sim);k.stepNo=this.steps;this.keys.push(k)}}
  end(log){this.log=log.slice();return this}
  get length(){return this.steps*P.step}
}
export class Projector{
  constructor(film){this.film=film;this.sim=new Sim();this.tick=new Ticker(this.sim);this.speed=1;this.playing=true;this.seek(-LEAD)}
  get length(){return this.film.length}
  seek(t){
    const f=this.film;this.t=clamp(t,-LEAD,f.length);const want=Math.max(0,Math.round(this.t/P.step));let key=null;for(const k of f.keys)if(k.stepNo<=want)key=k;
    this.sim.copy(key||f.start);this.n=key?key.stepNo:0;this.struck=!!key;if(!key&&this.t>=0)this.strike();while(this.n<want){this.sim.step();this.n++}this.tick.sync();return this;
  }
  strike(){const c=this.film.cmd;this.sim.strike(c.angle,cueSpeed(c.power),c.side,c.up,c.tilt||0);this.struck=true}
  // Plays on. Gives back what is heard in this moment.
  run(dt){
    if(!this.playing)return [];const from=this.t,f=this.film;let t=this.t+dt*this.speed;if(t>=f.length){t=f.length;this.playing=false}
    if(!this.struck&&t>=0){this.strike();this.tick.sync()}
    if(this.struck&&t>0){this.tick.run(t-Math.max(0,from),()=>{this.n++;return this.n<f.steps})}
    this.t=t;return f.log.filter(e=>e.t>=(from<0&&t>=0?-1:from)&&(e.t<t||!this.playing)&&!(from>=0&&e.t<from));
  }
  at(i,out){return this.tick.at(i,out)}
}
