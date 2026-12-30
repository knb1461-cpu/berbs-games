// Real shadows for the big guests: tiger, skeleton, giant ball. The table is looked at from the light once per picture, and
// whatever is hidden from there lies in the shadow. Small balls keep their own soft shadows and are not part of this.
import {Texture,Target} from '../gl.js';
import {M4} from '../math.js';
import {QUALITY} from '../data.js';
import * as S from '../shaders.js';

const HIGH=2.75;
export class Shadow{
  constructor(view){
    this.view=view;this.on=false;this.vp=new Float32Array(16);this.a=new Float32Array(16);this.b=new Float32Array(16);this.fit()}
  fit(){
    const g=this.view.gpu,w=QUALITY[this.view.level].shadow*1.5,h=QUALITY[this.view.level].shadow;if(this.map&&this.map.w===w)return;this.free();
    this.map=new Texture(g,{kind:'depth',w,h,mips:false});this.target=new Target(g,{depth:this.map,w,h});
  }
  // draw(kit): draws everything that throws a shadow. kit(variant) gives the program for it, like View.kit does. tilt: where the light has moved to
  paint(draw,x=0,z=0){
    const v=this.view,gl=v.gpu.gl;this.fit();this.on=true;const eye=[x,HIGH,z];M4.view(this.a,eye,[0,0,0],[0,0,-1]);M4.lens(this.b,1.02,1.5,.7,HIGH+1);M4.mul(this.b,this.a,this.vp);
    v.fill(this.vp,eye);this.target.begin();v.gpu.blend('off');gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,4);this.busy=true;
    draw(name=>v.program('depth'+name,S.kitVS(name),S.depthFS).use({uModel:v.one,uWaved:0,uSway:[0,0,0,0]}));this.busy=false;gl.disable(gl.POLYGON_OFFSET_FILL);this.target.end();
  }
  free(){if(this.map){this.view.gpu.drop(this.target);this.view.gpu.drop(this.map);this.map=null}}
}
