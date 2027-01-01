// What an event may do to the physics of one shot. It plugs into the simulation from outside, exactly like the twists of Crazy, and it is
// only there for that one shot: take it away (sim.fx = null) and the table is the old one. Everything follows from the time and a few
// numbers, never from luck, so a replay shows the same shot again.
import {STILL,MOVING} from '../physics.js';

export const LONG={quake:3.4,hole:3.3,zerog:5.5,lowg:6.5},CAP=8;
export class Force{
  constructor(kind,d={}){this.kind=kind;this.d=d;this.t=0;this.live=false}
  copy(){const f=new Force(this.kind,this.d);f.t=this.t;f.live=this.live;return f}
  struck(){this.t=0;this.live=true}
  get on(){return this.live&&this.t<LONG[this.kind]}
  // Friction: balls that float hardly roll out
  grip(){return !this.on?1:this.kind==='zerog'?.16:this.kind==='lowg'?.34:1}
  before(sim,dt){
    this.t+=dt;if(!this.on)return;const t=this.t,d=this.d,wake=i=>{if(sim.state[i]===STILL){sim.state[i]=MOVING;sim.calm[i]=0}};
    if(this.kind==='quake'){                                             // the floor shakes back and forth, softer towards the end
      const k=Math.min(1,t*2.5)*Math.min(1,(LONG.quake-t)*1.2)*(d.k||1),ax=k*2.3*Math.sin(t*17+d.a)*Math.cos(t*3.1+d.b),az=k*2*Math.sin(t*14.3+d.b)*Math.cos(t*2.3+d.a);for(let i=0;i<16;i++)if(sim.on(i)){wake(i);if(sim.state[i]===MOVING){sim.vx[i]+=ax*dt;sim.vz[i]+=az*dt}}
    }else if(this.kind==='hole'&&t>.25){                                 // pulls, and turns what it pulls. In its middle it lets go, so nothing gets stuck
      const g=Math.min(1,(t-.25)*2)*Math.min(1,(LONG.hole-t)*2);for(let i=0;i<16;i++)if(sim.on(i)){const x=d.x-sim.x[i],z=d.z-sim.z[i],q=Math.hypot(x,z);if(q>d.r||q<.03)continue;const a=g*d.k*(1-q/d.r)*Math.min(1,q/.09);if(a>.25)wake(i);if(sim.state[i]===MOVING){sim.vx[i]+=(x/q*a-z/q*a*.42)*dt;sim.vz[i]+=(z/q*a+x/q*a*.42)*dt}}
    }
  }
  after(sim){if(!this.on)return;for(let i=0;i<16;i++)if(sim.state[i]===MOVING){const v=Math.hypot(sim.vx[i],sim.vz[i]);if(v>CAP&&i){sim.vx[i]*=CAP/v;sim.vz[i]*=CAP/v}}}
}
