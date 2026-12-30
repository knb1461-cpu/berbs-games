// The props of China Mode. Each one is drawn from the time alone, so shows can run forward, backward and stand still.
import {Shape,Texture} from '../gl.js';
import {Mesh,circle} from '../mesh.js';
import {canvas,FONT,TEXT} from '../paint.js';
import {M4,Q,TAU,add,mul,unit,clamp,mix,random,smooth} from '../math.js';
import {R,HX,HZ,POCKETS,RAILS} from '../table.js';
import {cushion,bed,clothMesh,roundBox,EX,EZ,FLOOR,RAIL_TOP} from '../model.js';
import {RAMP,rampHigh} from './tape.js';
import {Bones} from './pose.js';
import * as S from '../shaders.js';

const M=new Float32Array(16),M2=new Float32Array(16);
// Draws one shape with a finished matrix
export function put(v,key,build,m,o=null,variant=''){v.kit(variant).with({uOwn:1,uModel:m,...(o||{})});v.mesh(key,build).draw()}
export const matrix=(x,y,z,q=[0,0,0,1],a=1,b=a,c=a,out=M)=>M4.set(out,x,y,z,q,a,b,c);
const make=fn=>()=>{const m=new Mesh();fn(m);return m};

// ── paper with something drawn on it ──
export class Paper{
  constructor(view,w,h){this.c=canvas(w,h);this.g=this.c.getContext('2d');this.view=view;this.tex=null;this.key=''}
  draw(key,fn){if(key!==this.key||!this.tex){this.key=key;this.g.clearRect(0,0,this.c.width,this.c.height);fn(this.g,this.c.width,this.c.height);if(this.tex)this.tex.put(this.c);else this.tex=new Texture(this.view.gpu,{w:this.c.width,h:this.c.height,source:this.c})}return this.tex}
  free(){if(this.tex)this.view.gpu.drop(this.tex);this.tex=null}
}
const word=(g,t,x,y,size,color,{font=FONT,align='center',most=1e4}={})=>{g.font=`${size}px ${font}`;g.fillStyle=color;g.textAlign=align;g.textBaseline='middle';g.fillText(t,x,y,most)};

// ── the honest scoreboard behind the table ──
export const BOARD={x:.2,y:.47,z:-1.12,w:.92,h:.4};
const panelMesh=make(m=>{
  const {w,h}=BOARD,brass=()=>m.use('#c9993f',{r:.3,m:.9}),wood=()=>m.use('#3a2114',{r:.45,t:'wood'});
  m.use('#ffffff',{r:.75,t:'sign'});m.quad([-w/2,-h/2,.012],[w/2,-h/2,.012],[w/2,h/2,.012],[-w/2,h/2,.012],{uv:[0,0,1,1],cut:9});m.quad([w/2,-h/2,-.012],[-w/2,-h/2,-.012],[-w/2,h/2,-.012],[w/2,h/2,-.012],{uv:[0,0,1,1],cut:9});
  wood();m.box(0,h/2,0,w+.06,.032,.05,{bevel:.006});m.box(0,-h/2-.032,0,w+.06,.032,.05,{bevel:.006});for(const s of [-1,1])m.box(s*(w/2+.015),-h/2,0,.03,h,.05,{bevel:.006});
  brass();for(const s of [-1,1])for(const t of [-1,1])m.in(()=>m.lathe([[.012,0],[.012,.004],[.007,.008],[0,.009]],{sides:12}),s*(w/2+.015),t*(h/2+.016),.025,Math.PI/2);
});
const standMesh=make(m=>{const {w,h}=BOARD,wood=()=>m.use('#3a2114',{r:.45,t:'wood'}),low=FLOOR-BOARD.y;for(const s of [-1,1]){wood();m.box(s*(w/2-.07),low+.03,-.03,.036,-low-h/2-.05,.036,{bevel:.004});m.box(s*(w/2-.07),low,-.03,.05,.034,.36,{bevel:.008})}m.rod([-(w/2-.07),low+.3,-.03],[w/2-.07,low+.3,-.03],.011,.011,{sides:8});
});
// The same board between two posts, so that it can turn over
const pivotMesh=make(m=>{const {w}=BOARD,low=FLOOR-BOARD.y,X=w/2+.056;for(const s of [-1,1]){m.use('#3a2114',{r:.45,t:'wood'});m.box(s*X,low+.03,0,.034,-low+.02,.04,{bevel:.004});m.box(s*X,low,0,.05,.034,.36,{bevel:.008});m.use('#c9993f',{r:.3,m:.9});m.rod([s*(w/2+.02),0,0],[s*(X+.026),0,0],.011,.011,{sides:12})}m.rod([-X,low+.3,0],[X,low+.3,0],.011,.011,{sides:8})});
export function board(v,paper,{text,sub='DOWN FOR GOOD',tall=.15,hole=0,midnight=false,q=null,pivot=false,x=BOARD.x,y=BOARD.y,z=BOARD.z,base=null}){
  const tex=paper.draw([text,sub,hole.toFixed(2),midnight].join(),(g,w,h)=>{
    const back=midnight?'#0a1730':'#1d2b26',ink=midnight?'#5fe0d0':'#f4ecd8',warm=midnight?'#8fd8ff':'#f0c878';g.fillStyle=back;g.fillRect(0,0,w,h);g.fillStyle='rgba(255,255,255,.03)';for(let i=0;i<60;i++)g.fillRect((i*137)%w,(i*53)%h,60,2);
    const [a,b]=text.split('/');for(const [t,x0] of [[a.padStart(2,' '),w*.27],[b.padStart(2,' '),w*.73]])for(const k of [0,1]){const cx=x0+(k-.5)*w*.175;g.fillStyle='#0b0f12';g.beginPath();g.roundRect(cx-w*.08,h*.1,w*.16,h*.62,14);g.fill();g.fillStyle='rgba(255,255,255,.055)';g.fillRect(cx-w*.08,h*.1,w*.16,h*.31);word(g,t[k],cx,h*.425,h*.62,ink);g.fillStyle='rgba(0,0,0,.75)';g.fillRect(cx-w*.08,h*.405,w*.16,3)}
    word(g,'/',w*.5,h*.41,h*.5,warm);word(g,sub,w*.5,h*.86,h*tall,warm);
    if(hole>0){g.globalCompositeOperation='destination-out';g.beginPath();const rnd=random(5);for(let i=0;i<=26;i++){const t=i/26*TAU,r=h*.33*hole*(i%2?1.14+rnd()*.3:.78+rnd()*.15),px=w*.5+Math.cos(t)*r,py=h*.45+Math.sin(t)*r;i?g.lineTo(px,py):g.moveTo(px,py)}g.fill();g.globalCompositeOperation='source-over'}
  });
  put(v,'show board',panelMesh,matrix(x,y,z,q||[0,0,0,1]),{uSign:tex},v.shade());put(v,pivot?'show pivot':'show stand',pivot?pivotMesh:standMesh,base?matrix(...base):matrix(x,y,z),null,v.shade());
}

// ── the scorecard on its stick ──
const cardMesh=make(m=>{
  const w=.27,h=.18;m.use('#ffffff',{r:.8,t:'sign'});m.quad([-w/2,.13,.004],[w/2,.13,.004],[w/2,.13+h,.004],[-w/2,.13+h,.004],{uv:[0,0,1,1],cut:9});m.quad([w/2,.13,-.004],[-w/2,.13,-.004],[-w/2,.13+h,-.004],[w/2,.13+h,-.004],{uv:[0,0,1,1],cut:9});
  m.use('#c9993f',{r:.35,m:.8});m.tube(roundBox(w/2,h/2,.014,3).map(([x,y])=>[x,y+.13+h/2,0]),.0052,{sides:6,closed:true});m.use('#e2c08a',{r:.6});m.rod([0,-.035,0],[0,.14,0],.0062,.0062,{sides:10});
});
export function card(v,paper,m,{text='16/15',scratch=false}={}){
  const tex=paper.draw(text+scratch,(g,w,h)=>{g.fillStyle='#fbf6e6';g.fillRect(0,0,w,h);g.fillStyle='rgba(90,70,40,.07)';for(let i=0;i<9;i++)g.fillRect(0,h*(.12+i*.1),w,2);word(g,text,w*.5,h*(scratch?.44:.54),h*(scratch?.66:.78),'#14161c',{most:w*.92});if(scratch){g.save();g.translate(w*.5,h*.86);g.rotate(-.05);word(g,'+ 1 scratch',0,0,h*.2,'#d0201d',{font:TEXT});g.fillStyle='#d0201d';g.fillRect(-w*.27,h*.1,w*.54,4);g.restore()}});
  put(v,'show card',cardMesh,m,{uSign:tex});
}

// ── small things ──
export const CUBE=.034;
const cubeMesh=make(m=>{const s=CUBE;m.use('#3f86d9',{r:.96});m.box(0,0,0,s,s,s,{bevel:.0022});m.use('#1d3f86',{r:.7});m.box(0,s*.06,0,s*1.03,s*.62,s*1.03,{bevel:.0014,skip:'+y-y'});m.use('#f0c878',{r:.6});for(const a of [0,1,2,3])m.in(()=>m.quad([-s*.3,s*.27,s*.519],[s*.3,s*.27,s*.519],[s*.3,s*.47,s*.519],[-s*.3,s*.47,s*.519]),0,0,0,0,a*Math.PI/2);m.use('#6aa8ee',{r:1});m.in(()=>m.lathe([[s*.34,s*1.004],[s*.24,s*.93],[0,s*.9]],{sides:16}),0,0,0)});
export const cube=(v,x,y,z,q)=>put(v,'show cube',cubeMesh,matrix(x,y,z,q),null,v.shade());

// ── ramps in front of the pockets ──
const rampWide=k=>POCKETS[k].side?.118:.108;
const rampMesh=k=>make(m=>{
  const w=rampWide(k),n=14,p=POCKETS[k],h=d=>rampHigh(p.x-p.ax*d,p.z-p.az*d,k)+.0012,X=u=>-mix(RAMP.far-.001,RAMP.near+.001,u);
  for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,x0=X(a),x1=X(b),y0=h(-x0),y1=h(-x1);m.use(i%4<2?'#c9993f':'#14304a',{r:.3,m:i%4<2?.85:.2});m.quad([x0,y0,w/2],[x1,y1,w/2],[x1,y1,-w/2],[x0,y0,-w/2],{cut:1});m.use('#8a6522',{r:.4,m:.8});for(const s of [-1,1]){const A=[x0,0,s*w/2],B=[x1,0,s*w/2],C=[x1,y1,s*w/2],D=[x0,y0,s*w/2];s>0?m.quad(A,B,C,D,{cut:1}):m.quad(B,A,D,C,{cut:1})}}
  m.use('#5fe0d0',{r:.4,g:1.6});for(const s of [-1,1]){const l=[];for(let i=0;i<=n;i++){const x=X(i/n);l.push([x,h(-x)+.0022,s*w/2])}m.tube(l,.0026,{sides:6})}
  m.use('#fff3d0',{g:1.2});m.prism([[-.178,-.013],[-.155,0],[-.178,.013],[-.172,0]],.0,.0301);
});
// u: 0 folded into the pocket, 1 lying on the cloth. It swings out like a tongue.
export function ramp(v,k,u){
  if(u<=.001)return;const p=POCKETS[k],yaw=Q.axis(0,1,0,-Math.atan2(p.az,p.ax)),a=(1-clamp(u,0,1.2))*1.9,d=RAMP.near,q=Q.mul(yaw,Q.axis(0,0,1,-a)),h=Q.spin(q,[d,0,0]),s=clamp(u*2.5,.05,1);
  put(v,'show ramp'+k,rampMesh(k),matrix(p.x-p.ax*d+h[0]*s,.0004+h[1]*s+Math.sin(clamp(a,0,1))*.004,p.z-p.az*d+h[2]*s,q,s,s,1),null,v.shade());
}

// ── the giant ball ──
const NUMBER=Q.mul(Q.axis(0,1,0,-Math.PI/2),Q.axis(1,0,0,Math.PI/2));   // the 8 looks down at the table
// Balls with their own size, in the finish the player wears. list: [{x, y, z, r, q, id}]
export function balls(v,list,mirror=true,pit=0){
  const n=list.length;if(!n)return;const d=v.big||(v.big=new Float32Array(16*12)),sh=v.balls.high;list.forEach((b,i)=>d.set([b.x,b.y,b.z,b.r,...(b.q||NUMBER),b.id,1,0,0],i*12));sh.fillEach(d,n*12);
  const o=(mirror&&v.detail>0?'#define MIRROR\n':'')+v.shade();v.gpu.blend('off');v.program('ball'+o,S.ballVS,S.ballFS(o)).use({uEnv:v.env,uNum:v.nums,uNoise:v.noise,uSet:v.set,uPal:v.pal,uBall:v.ballPos,uDots:0,uPit:pit,uBare:[1,1,1],...(v.shade()?{uShadow:v.shadow.map,uSun:v.shadow.vp}:{})});sh.draw(sh.count,0,n);
}
export {NUMBER};

// The same ball in twenty pieces: the faces of a twenty-sided die, bent onto the ball
const G=(1+Math.sqrt(5))/2,TIPS=[[-1,G,0],[1,G,0],[-1,-G,0],[1,-G,0],[0,-1,G],[0,1,G],[0,-1,-G],[0,1,-G],[G,0,-1],[G,0,1],[-G,0,-1],[-G,0,1]].map(unit);
const FACES=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
export const PIECES=FACES.map(f=>unit(f.reduce((s,i)=>add(s,TIPS[i]),[0,0,0])));
const shardMesh=()=>{
  const m=new Mesh();m.bones=[];FACES.forEach((f,b)=>{
    const [A,B,C]=f.map(i=>TIPS[i]),n=5,p=(i,j,r)=>mul(unit(add(add(mul(A,(n-i-j)/n),mul(B,i/n)),mul(C,j/n))),r),ix=(i,j)=>{let k=0;for(let q=0;q<i;q++)k+=n-q+1;return k+j};
    for(const [r,out] of [[1,true],[.8,false]]){
      m.use(out?'#ffffff':'#1c1c22',{r:out?.04:.35,b,t:out?'sign':0});const at=m.count;for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const q=p(i,j,r),u=unit(q),s=u[2]<0?-1:1;m.vert(...q,...(out?u:mul(u,-1)),u[0]*s*.5+.5,.5-u[1]*.5)}
      for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){const a=at+ix(i,j),c=at+ix(i+1,j),d=at+ix(i,j+1);out?m.face(a,c,d):m.face(a,d,c);if(j<n-i-1){const e=at+ix(i+1,j+1);out?m.face(c,e,d):m.face(c,d,e)}}
    }
    m.use('#0c0c10',{r:.12,b});const rim=[];for(let i=0;i<n;i++)rim.push([i,0]);for(let i=0;i<n;i++)rim.push([n-i,i]);for(let i=0;i<n;i++)rim.push([0,n-i]);
    rim.forEach((a,i)=>{const c=rim[(i+1)%rim.length];m.quad(p(...c,1),p(...a,1),p(...a,.8),p(...c,.8),{cut:9})});
  });return m;
};
export const PARTED='#define BONES 20\n';
export class Pieces{
  constructor(view,turn=NUMBER,seed=3){this.v=view;this.turn=turn;this.b=new Bones(PIECES);const rnd=random(seed);this.d=PIECES.map(()=>({s:rnd.range(.75,1.25),up:rnd.range(1.1,2.5),ax:unit([rnd()-.5,rnd()-.5,rnd()-.5]),w:rnd.range(-7,7)}));this.skin=new Paper(view,256,256)}
  // Where piece i is, u seconds after the ball broke at c
  at(i,u,c,r){const n=Q.spin(this.turn,PIECES[i]),d=this.d[i],h=Math.hypot(n[0],n[2])||1,out=(1.25+1.1*h)*d.s,k=(1-Math.exp(-1.5*u))/1.5,y=c[1]+n[1]*r*.86+(d.up+Math.max(0,n[1])*.9)*k*1.1-3.1*u*u;return [c[0]+n[0]*r*.86+n[0]/h*out*k,Math.max(.03,y),c[2]+n[2]*r*.86+n[2]/h*out*k]}
  // They shrink while the confetti takes over
  size(i,u){const e=.30+.02*(i%7);return 1-smooth(e,e+.34,u)}
  pose(u,c,r){for(let i=0;i<20;i++){const d=this.d[i];this.b.put(i,Q.mul(Q.axis(...d.ax,d.w*u),this.turn),this.at(i,u,c,r),1,null,Math.max(1e-4,r*this.size(i,u)))}}
  draw(){
    const v=this.v,ink=v.pal,hexOf=i=>{const f=k=>Math.round(255*(k<=.0031308?k*12.92:1.055*k**(1/2.4)-.055));return `rgb(${f(ink[i*3])},${f(ink[i*3+1])},${f(ink[i*3+2])})`};
    const tex=this.skin.draw('8'+v.set,(g,w)=>{g.fillStyle=hexOf(8);g.fillRect(0,0,w,w);const r=w*.5*.375;g.fillStyle='#ebe3cd';g.beginPath();g.arc(w/2,w/2,r,0,TAU);g.fill();word(g,'8',w/2,w/2+r*.06,r*1.5,'#0d0d10')});
    v.kit(PARTED).with({uOwn:1,uBone:this.b.m,uSign:tex});v.mesh('show pieces',shardMesh).draw();
  }
  cast(kit){kit(PARTED).with({uBone:this.b.m});this.v.mesh('show pieces',shardMesh).draw()}
  free(){this.skin.free()}
}

// ── the way through the ceiling ──
export const HOLE=.76,SKY={wood:['#0a1330','#6b4a2c'],metal:['#0a1330','#5c6670'],tile:['#0b142c','#b9ad90'],glass:['#160d2c','#8a6a34'],pool:['#0c5560','#2a7f86'],iris:['#03040a','#cfd6dd']};
const shaftMesh=kind=>make(m=>{
  const wall=(SKY[kind]||SKY.wood)[1],top=1.15,far=8.6;m.use(wall,{r:.8,t:kind==='wood'?'planks':kind==='tile'?'tile':kind==='metal'?'ribs':0});m.lathe([[HOLE,top],[HOLE,0]],{sides:44});
  if(kind==='iris'||kind==='pool')for(const y of [.12,.5,.9]){m.use('#5fe0d0',{g:2.2});m.ring(0,y,0,HOLE-.012,.009,{sides:44,tube:6})}
  m.use('#5fe0d0',{r:1,g:3.4});m.in(()=>m.lathe([[0,far-.3],[1.52,far-.3]],{sides:60}),.12,0,.05);
});
// The night above it. A glass roof already shows the sky, so there the night only fills the opening.
const clear=kind=>kind==='glass'||kind==='pool';
const nightMesh=kind=>make(m=>{
  const flat=clear(kind),far=flat?.01:8.6,big=flat?HOLE:7,k=flat?.16:1;m.use((SKY[kind]||SKY.wood)[0],{r:1,g:.9});m.in(()=>m.lathe([[0,far],[big,far]],{sides:44}));
  const rnd=random(9);for(let i=0;i<60;i++){const a=rnd()*TAU,r=(1.9+rnd()*2.6)*k,s=(.012+rnd()*.02)*k;m.use('#ffffff',{g:2+rnd()*2});m.in(()=>m.lathe([[0,0],[s,0]],{sides:5}),Math.cos(a)*r,far-(flat?.004:.2),Math.sin(a)*r)}
});
const rimMesh=(kind,color)=>make(m=>{
  const metal=kind!=='wood'&&kind!=='tile';m.use(color,{r:.4,m:metal?.8:0,t:kind==='wood'?'wood':0});m.lathe([[HOLE-.006,.03],[HOLE-.006,-.012],[HOLE+.02,-.03],[HOLE+.085,-.03],[HOLE+.1,-.012],[HOLE+.1,.03]],{sides:48});
  m.use(metal?'#5fe0d0':'#c9993f',{r:.35,m:metal?0:.9,g:metal?1.5:0});for(let i=0;i<12;i++){const a=i/12*TAU;m.in(()=>m.ball(0,0,0,.016,.01,.016,{sides:8,rows:5}),Math.cos(a)*(HOLE+.052),-.033,Math.sin(a)*(HOLE+.052))}
});
const lidMesh=make(m=>{m.use('#000000');m.in(()=>m.lathe([[1,0],[0,0]],{sides:48}))});
// open: 0 to 1. inside(): draws what is above the ceiling. Has to come before the room.
export function shaft(v,x,z,open,inside=null){
  if(open<=.01)return;const h=v.room.def.hatch||{y:2.5,kind:'wood',color:'#6b3f22'},y=h.y-(h.cut||0)-.006,gl=v.gpu.gl,k=clamp(open,0,1);if(v.eye[1]>y-.02)return;
  matrix(x,y,z,undefined,k,1,k);gl.depthMask(!clear(h.kind));put(v,'show night '+h.kind,nightMesh(h.kind),M);gl.depthMask(true);put(v,'show shaft '+h.kind,shaftMesh(h.kind),M,{uOwn:1});if(inside)inside();
  // a lid of nothing but depth: the ceiling behind it is not drawn any more
  gl.colorMask(false,false,false,false);gl.disable(gl.CULL_FACE);put(v,'show lid',lidMesh,matrix(x,y,z,undefined,HOLE*k,1,HOLE*k));gl.colorMask(true,true,true,true);gl.enable(gl.CULL_FACE);
  put(v,'show rim '+h.kind+h.color,rimMesh(h.kind,h.color),matrix(x,y,z,undefined,k,1,k));
}
// A hole in the table, as deep as you like. inside() draws what is down there; it is only seen through the opening. Then the opening
// is closed with nothing but depth, so that whatever is drawn later stays out of it. Has to come before the table.
export function hole(v,hx,hz,y,inside,x=0,z=0){
  const gl=v.gpu.gl,lid=deep=>{gl.colorMask(false,false,false,false);gl.depthMask(deep);gl.disable(gl.CULL_FACE);put(v,'show seal',make(m=>{m.use('#000000');m.quad([-1,0,1],[1,0,1],[1,0,-1],[-1,0,-1],{cut:9})}),matrix(x,y,z,undefined,hx,1,hz));gl.enable(gl.CULL_FACE);gl.depthMask(true);gl.colorMask(true,true,true,true)};
  gl.clear(gl.STENCIL_BUFFER_BIT);gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.ALWAYS,1,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.REPLACE);lid(false);gl.stencilFunc(gl.EQUAL,1,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP);inside();gl.disable(gl.STENCIL_TEST);lid(true);
}
// The same table a second time, upside down, with its cloth at height y. It is drawn in its own world, with its own lamp, so it looks as
// good as the first one. o: {sim, at, tray} balls in the places of that world, extra() draws whatever else belongs to it
const FLIP=[0,0,1,0],VP2=new Float32Array(16),M3=new Float32Array(16),HANG=[0,0,0,0];
export const flipped=(q,out)=>{const r=Q.mul([0,0,-1,0],q);out[0]=r[0];out[1]=r[1];out[2]=r[2];out[3]=r[3];return out};
export function second(v,x,y,z,o={}){
  const f=v.flats,e=v.eye,keep=f.lists.dark,swing=v.lampSwing,on=v.lampOn,flap=v.flap;M4.mul(v.vp,M4.set(M3,x,y,z,FLIP,1,1,1),VP2);f.lists.dark=[];v.lampSwing=HANG;v.lampOn=o.light??1;v.flap=0;const L=v.look();v.fill(VP2,[x-e[0],y-e[1],e[2]-z],false,{...L,up:L.down,down:(L.up||[.2,.2,.24]).map(c=>c*1.5),key:{d:[.25,-1,.35],c:[.34,.29,.22]}});
  if(o.sim)v.collect(o);v.drawTable({wear:1,live:true},v.room);if(o.sim)v.drawBalls({});if(o.extra)o.extra();f.lists.dark=keep;v.lampSwing=swing;v.lampOn=on;v.flap=flap;v.fill(v.vp,v.eye);
}
// Something round that throws a shadow from high up
export function disc(v,kit,x,y,z,r){kit('').with({uModel:matrix(x,y,z,undefined,r,1,r,M2)});const gl=v.gpu.gl;gl.disable(gl.CULL_FACE);v.mesh('show lid',lidMesh).draw();gl.enable(gl.CULL_FACE)}

// ── cushions that jump ──
const oneCushion=i=>()=>{const m=new Mesh();m.use('#ffffff');cushion(m,i);return m},onlyBed=()=>{const m=new Mesh();m.use('#ffffff');bed(m);return m};
export const bare=v=>v.mesh('show bed',onlyBed);
export const bedded=v=>v.mesh('show cloth',()=>clothMesh());
export function cloth(v,shape,m,o={}){const sh=v.shade(),c=v.program('cloth'+sh,S.clothVS,sh+S.clothFS);c.use({uEnv:v.env,uFelt:v.felt,uModel:m,uWear:1,...(sh?{uShadow:v.shadow.map,uSun:v.shadow.vp}:{}),...o});shape.draw()}
// The cloth of the table as something that flies: every strip of it hangs on its own bone
export const FOLD=S.FOLD,LINKS='#define BONES '+FOLD+'\n';               // LINKS: the same for solid things that bend
export function folded(v,build,bones){const sh=v.shade();v.program('fold'+sh,S.foldVS,sh+S.clothFS).use({uEnv:v.env,uFelt:v.felt,uModel:v.one,uBone:bones,uWear:1,...(sh?{uShadow:v.shadow.map,uSun:v.shadow.vp}:{})});v.mesh('show fold',build).draw()}
// up(i) → [how high, how far tilted]
export function cushions(v,up){
  for(let i=0;i<6;i++){const [y,a]=up(i),r=RAILS[i],q=Q.axis(r.tx,0,r.tz,a),mx=r.px+r.tx*r.l/2-r.nx*.05,mz=r.pz+r.tz*r.l/2-r.nz*.05,c=Q.spin(q,[mx,0,mz]);cloth(v,v.mesh('show cushion'+i,oneCushion(i)),matrix(mx-c[0],y-c[1],mz-c[2],q))}
}

// ── prints of paws ──
const TOES=[[.036,-.026,.0125],[.047,-.0085,.0135],[.047,.0095,.0135],[.036,.027,.0125]];
// list: [{x, y, z, t}] in the order they were made. dir: which way the animal went
export function prints(v,list,t,fade,dir=1){
  const f=v.flats,c=[246,232,200];for(const p of list){if(t<p.t)continue;const a=.62*fade*Math.min(1,(t-p.t)*14),y=p.y+.0014,X=x=>p.x+x*dir;f.disc(X(-.004),p.z,.029,c,a,{soft:.008,y});f.disc(X(.008),p.z-.012,.016,c,a*.7,{soft:.006,y});f.disc(X(.008),p.z+.012,.016,c,a*.7,{soft:.006,y});for(const [x,z,r] of TOES)f.disc(X(x),p.z+z*dir,r,c,a,{soft:.004,y})}
}

// ── confetti and dust that know where they are at any time ──
const over=(x,z)=>Math.abs(x)<EX&&Math.abs(z)<EZ?(Math.abs(x)<HX&&Math.abs(z)<HZ?.004:RAIL_TOP+.004):FLOOR+.006;
export class Burst{
  constructor(){this.l=[]}
  // p: place, v: speed. o: {t, life, size, c: color, kind: 0 dust 1 glow 2 paper 3 ring, g: gravity, drag, grow, spin}
  add(p,v,o){
    const e={p,v,t:0,life:2,size:.012,c:[1,1,1,1],kind:0,g:0,drag:1.4,grow:0,spin:0,...o};if(e.kind===2){let a=0,b=e.life;const y=u=>this.y(e,u),low=u=>{const [x,z]=this.xz(e,u);return over(x,z)};if(y(b)<low(b)){for(let i=0;i<14;i++){const m=(a+b)/2;y(m)<low(m)?b=m:a=m}e.stop=b}}this.l.push(e);return e;
  }
  xz(e,u){const k=(1-Math.exp(-e.drag*u))/e.drag;return [e.p[0]+e.v[0]*k,e.p[2]+e.v[2]*k]}
  y(e,u){const k=(1-Math.exp(-e.drag*u))/e.drag,g=e.g/e.drag;return e.p[1]+(e.v[1]+g)*k-g*u}
  paint(s,t,fade=1){for(const e of this.l){const u=t-e.t;if(u<0||u>e.life)continue;const w=e.stop!==undefined?Math.min(u,e.stop):u,[x,z]=this.xz(e,w),y=e.stop!==undefined&&u>=e.stop?over(x,z):this.y(e,w),q=u/e.life,a=e.c[3]*fade*(e.kind===2?Math.min(1,(1-q)*5):(1-q)*(e.kind===0?1-q*.5:1)),turn=e.kind===2?e.spin+w*7:e.spin;s.add(x,y,z,e.size+e.grow*u,e.c[0],e.c[1],e.c[2],a,e.kind,e.kind===2?turn*.7:e.spin,e.kind===2?turn:0,1)}}
  // a soft puff of chalk or dust
  puff(p,t,n=8,k=1,c=[.75,.72,.62,.5],seed=1){const r=random(seed);for(let i=0;i<n;i++)this.add([...p],[(r()-.5)*.9*k,(r()*.4+.08)*k,(r()-.5)*.9*k],{t,life:.5+r()*.6,size:.012+r()*.014,grow:.08*k,drag:3.2,c});return this}
}
export {M,M2,Shape,circle,smooth};
