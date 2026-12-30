// Tiger, skeleton and shoes on the graphics card: shaped once when China Mode opens, a little at a time, then only moved.
// Every setting has the same guests with the same movements. The simple setting has fewer corners and no fur layers.
import {Shape} from '../gl.js';
import {M4} from '../math.js';
import {Mesh} from '../mesh.js';
import * as tiger from './tiger.js';
import * as cat from './tiger-moves.js';
import * as skeleton from './skeleton.js';
import * as bony from './skeleton-moves.js';
import {Shadow} from './shadow.js';

const FINE={low:{cell:.0215,bones:0},mid:{cell:.017,bones:1},high:{cell:.014,bones:2}},FUR={low:0,mid:6,high:10},NL='\n';
const SOFT='#define SOFT '+tiger.COUNT+NL;
export class Guests{
  constructor(view){this.view=view;this.level=view.level;this.cat=cat.makeBones();this.man=bony.makeBones();this.mm=new Float32Array(16);this.sm=new Float32Array(16);this.shadow=new Shadow(view);this.shapes=[];this.tigerOn=this.manOn=false;this.feet=[true,true]}
  // Makes everything, piece by piece. Yields how far it is, 0 to 1.
  *make(){
    const f=FINE[this.level]||FINE.mid,keep=d=>{const s=new Shape(this.view.gpu,d);this.shapes.push(s);return s};
    const g=tiger.shape(f.cell);let r=g.next();while(!r.done){yield r.value*.86;r=g.next()}this.coat=r.value.coat;this.tiger=keep(r.value);yield .88;
    this.bones=keep(skeleton.shape(f.bones).pack());yield .94;this.shoes=[];for(const i of [0,1]){const m=new Mesh();skeleton.shoe(m,!!i);this.shoes.push(keep(m.pack()));yield .96+i*.03}yield 1;
  }
  get ready(){return !!(this.shoes&&this.shoes.length===2)}
  // ── where they are now ──
  // dir -1 turns the whole animal round. x, y, z: moves it.
  poseTiger(plan,t,{dir=1,x=0,y=0,z=0,turn=null}={}){cat.posture(this.cat,plan,t);cat.place(this.mm,dir,x,y,z);if(turn)M4.mul(turn,this.mm.slice(),this.mm);this.dir=dir;this.at=[x,y,z];this.tigerOn=true;return this.cat}
  // shoes: which feet wear one. turn: a matrix for a tipped floor and the like
  poseMan(plan,t,{shoes=[true,true],turn=null}={}){bony.posture(this.man,plan,t);this.feet=shoes;this.turn=turn;this.manOn=true;return this.man}
  hide(){this.tigerOn=this.manOn=false;this.loose=null}
  // A shoe on its own. m: its matrix, or place and turn
  lay(which,x,y,z,q,s=1){const m=this.lm||(this.lm=new Float32Array(16));M4.set(m,x,y,z,q,s,s,s);this.loose=which}
  // ── drawing ──
  footMat(i){const b=this.man.m,o=(skeleton.LEG[i]+2)*16,m=this.sm;m.set(b.subarray(o,o+16));const z=skeleton.REST[skeleton.LEG[i]+2][2];m[12]+=m[8]*z;m[13]+=m[9]*z;m[14]+=m[10]*z;if(this.turn)M4.mul(this.turn,m.slice(),m);return m}
  // Draws what throws a shadow
  cast(kit){
    if(this.tigerOn){kit(SOFT).with({uModel:this.mm,uSkin:this.cat.m});this.tiger.draw(this.coat)}
    if(this.manOn){kit(skeleton.VARIANT).with({uModel:this.turn||this.view.one,uBone:this.man.m});this.bones.draw();const k=kit('');for(const i of [0,1])if(this.feet[i]){k.with({uModel:this.footMat(i)});this.shoes[i].draw()}}
    if(this.loose!==null&&this.loose!==undefined){kit('').with({uModel:this.lm});this.shoes[this.loose].draw()}
  }
  draw(v){
    if(this.tigerOn){
      const k=v.kit(tiger.COAT);k.with({uOwn:1,uModel:this.mm,uSkin:this.cat.m,uFelt:v.felt,uFur:0});this.tiger.draw();const n=FUR[v.level]??6;for(let i=1;i<=n;i++){k.with({uFur:i/n});this.tiger.draw(this.coat)}
    }
    if(this.manOn){v.kit(skeleton.VARIANT).with({uOwn:1,uModel:this.turn||v.one,uBone:this.man.m});this.bones.draw();for(const i of [0,1])if(this.feet[i]){v.kit().with({uOwn:1,uModel:this.footMat(i)});this.shoes[i].draw()}}
    if(this.loose!==null&&this.loose!==undefined){v.kit().with({uOwn:1,uModel:this.lm});this.shoes[this.loose].draw()}
  }
  free(){for(const s of this.shapes)this.view.gpu.drop(s);this.shapes=[];this.shoes=null;this.view.shadow=null;this.shadow.free()}
}
export {cat,bony,tiger,skeleton,SOFT};
