// The tiger of the break show as a guest in a running match. Its body is grown from formulas, which takes a while, so it happens a few
// milliseconds at a time during the first shots. Until then the tiger event is simply not drawn.
import {Shape} from '../gl.js';
import {shape,COAT} from '../show/tiger.js';
import {makeBones,posture,place,gallop} from '../show/tiger-moves.js';

const CELL={potato:.026,low:.0235,mid:.019,high:.0165,ultra:.0145},FUR={potato:0,low:0,mid:4,high:7,ultra:9};
export class Cat{
  constructor(v){this.v=v;this.work=shape(CELL[v.level]||.019);this.ready=false;this.bones=makeBones();this.m=new Float32Array(16);this.plans=new Map()}
  // Works on it for so many milliseconds
  grow(ms){if(this.ready||!this.work)return;const end=performance.now()+ms;let r;do r=this.work.next();while(!r.done&&performance.now()<end);if(r.done){this.work=null;this.coat=r.value.coat;this.shape=new Shape(this.v.gpu,r.value);this.ready=true}}
  finish(){this.grow(1e6)}
  // from: second in which it is at x0. v: how fast. dir: 1 to the right, -1 to the left
  draw(v,t,{from=0,x0=-5,v:speed=3.9,dir=1,y=0,z=0}){
    const key=from+'/'+x0+'/'+speed;let p=this.plans.get(key);if(!p){p=gallop(from,from+6,x0,speed);this.plans.set(key,p)}posture(this.bones,p,t);place(this.m,dir,0,y,z);
    const k=v.kit(COAT);k.with({uOwn:1,uModel:this.m,uSkin:this.bones.m,uFelt:v.felt,uFur:0});this.shape.draw();const n=FUR[v.level]??4;for(let i=1;i<=n;i++){k.with({uFur:i/n});this.shape.draw(this.coat)}v.kit();
  }
  free(){if(this.shape)this.v.gpu.drop(this.shape);this.shape=null;this.ready=false;this.work=null}
}
