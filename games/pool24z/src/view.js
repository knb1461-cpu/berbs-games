// Draws one picture: the room, the table, the balls, the cue and everything on the cloth. It only looks at positions.
import {GPU,Program,Shape,Texture,Target} from './gl.js';
import {Mesh,hex,LAYOUT} from './mesh.js';
import {M4,Q,clamp,mix} from './math.js';
import {R} from './table.js';
import {QUALITY} from './data.js';
import {FALLING,POTTED,OFF} from './physics.js';
import {tableMesh,clothMesh,lampMesh,cueShape,ballShape,LAMP,FLAP,EZ} from './model.js';
import {blocks} from './cameras.js';
import {layer,LAYER_NAMES,LAYER_SIZE,felt,noise3,numbers,cueSheets,CUE_SIZE,canvas} from './paint.js';
import {quickLight} from './roomkit.js';
import * as S from './shaders.js';

const HOT=new Set(['molten','runway','afterhours','neoncue','galaxy','glitchcue','developer']);
const NONE=[0,0,0,0],NONE3=[0,0,0];
// How far a shape reaches from its own middle, and the largest of its sizes. Something without corners to look at is always drawn.
const reach=m=>{const p=m.pos;if(!p)return 1e9;let r=0;for(let i=0;i<p.length;i+=3)r=Math.max(r,p[i]*p[i]+p[i+1]*p[i+1]+p[i+2]*p[i+2]);return Math.sqrt(r)},big=s=>Array.isArray(s)?Math.max(Math.abs(s[0]),Math.abs(s[1]),Math.abs(s[2])):Math.abs(s);
const lin=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};
export const linear=c=>hex(c).map(lin);
// Solid colors of the balls for each set. 0 is the cue ball.
const base=['#f3ead2','#f3b50b','#1b45b0','#d0201d','#5a2f97','#ee6a14','#0c7a43','#8a1d24','#0b0b0c'];
const sets={seaglass:['#f3f3ee','#e9c04a','#4a86c9','#d8625c','#8b6cbe','#ee955a','#4aa57c','#a34f59','#101a1a'],candy:['#f3ead2','#ffb700','#0f49e0','#ea0f1c','#7a21c9','#ff5a00','#00994a','#a10a2a','#101012'],
  porcelain:['#f3f3f3','#d99a00','#143c9c','#bb2020','#59329a','#dc6312','#10764a','#7c1d2c','#0b0d18'],neon:['#f3f3f3','#ffc400','#1767ff','#ff2234','#a13cff','#ff7a1a','#12d67a','#d1224f','#c9d4e2'],retro:['#efdcae','#d39a1c','#31508f','#a9382c','#5d3f74','#c8662a','#3f6d43','#6e2b2c','#1a1614'],minimal:['#f6f6f6','#ffc21a','#2158e8','#e8303a','#7c3fe0','#ff7a1f','#12a861','#a3263a','#15161a'],icecream:['#fbeccb','#f6cf62','#7fb2ea','#f0788c','#b58ae0','#f8a566','#8fd3a4','#c0566b','#4b2a1c'],metallic:['#eeeeee','#f0b020','#2458d8','#dc2a2a','#7a3ec8','#f0721c','#159a5a','#9a2038','#1c1d20'],clear:['#f5fbff','#ffcb2e','#2f7bff','#ff3d47','#9b55ff','#ff8a2e','#1fc97a','#c9304e','#2a2d33'],glitch:['#f3f3f3','#ffcf1a','#2a55ff','#ff2a3a','#a326ff','#ff7a14','#0fbf6a','#b01c46','#0b0b0c'],space:['#f3f3f3','#ffb52a','#2a62ff','#ff3a3a','#9a4dff','#ff7d2a','#1fc487','#d93a68','#1a1c28']};
export const SETS=['classic','seaglass','candy','marble','porcelain','neon','solar','space','retro','minimal','icecream','metallic','clear','glitch'];
export const palette=id=>{const c=sets[id]||base;return Array.from({length:16},(_,i)=>c[i>8?i-8:i])};

// Everything flat on the cloth, collected for one picture and drawn at once.
const QUADS=700,SHEET=[1024,512];
class Flats{
  constructor(gpu,QUADS){
    const idx=new Uint16Array(QUADS*6);for(let i=0;i<QUADS;i++)idx.set([0,1,2,0,2,3].map(k=>k+i*4),i*6);
    const layout=[[0,3,'float'],[1,2,'float'],[2,4,'float'],[3,4,'ubyte',true]];this.buf=new ArrayBuffer(QUADS*160);this.f=new Float32Array(this.buf);this.u=new Uint8Array(this.buf);
    this.shape=new Shape(gpu,{layout,index:idx,room:QUADS*160,moving:true});this.lists={dark:[],mix:[],add:[],top:[]};this.n=0;
  }
  clear(){this.n=0;for(const k in this.lists)this.lists[k].length=0}
  // four corners x, z around a middle, turned; s: the kind of shape and its three numbers
  put(list,x,y,z,hx,hz,turn,s0,s1,s2,s3,color,alpha,ux=hx,uz=hz,u0=0){
    if(this.n>=QUADS)return;const n=this.n++,c=Math.cos(turn),s=Math.sin(turn),f=this.f,u=this.u;this.lists[list].push(n);
    for(let k=0;k<4;k++){const a=k===0||k===3?-1:1,b=k<2?1:-1,i=n*40+k*10,px=a*hx,pz=b*hz;f[i]=x+px*c-pz*s;f[i+1]=y;f[i+2]=z+px*s+pz*c;f[i+3]=a*ux+u0;f[i+4]=b*uz;f[i+5]=s0;f[i+6]=s1;f[i+7]=s2;f[i+8]=s3;const j=i*4+36;u[j]=color[0];u[j+1]=color[1];u[j+2]=color[2];u[j+3]=clamp(alpha,0,1)*255}
  }
  line(x1,z1,x2,z2,w,color,alpha=1,{dash=0,shift=0,y=.0012,list='mix'}={}){const l=Math.hypot(x2-x1,z2-z1);if(l<1e-5)return;this.put(list,(x1+x2)/2,y,(z1+z2)/2,l/2,w/2+.002,Math.atan2(z2-z1,x2-x1),0,w/2,dash,shift,color,alpha,l/2,w/2+.002,l/2)}
  // a line through many points; dash: length of the dots
  path(list,w,color,alpha=1,dash=0,o={}){let shift=0;for(let i=1;i<list.length;i++){const a=list[i-1],b=list[i];this.line(a[0],a[1],b[0],b[1],w,color,alpha,{dash,shift,...o});shift+=Math.hypot(b[0]-a[0],b[1]-a[1])}}
  ring(x,z,r,w,color,alpha=1,{dashes=0,y=.0012,list='mix',turn=0}={}){const s=r+w+.003;this.put(list,x,y,z,s,s,turn,1,r,w/2,dashes,color,alpha)}
  disc(x,z,r,color,alpha=1,{soft=.002,y=.0012,list='mix'}={}){this.put(list,x,y,z,r,r,0,2,r,soft,0,color,alpha)}
  shadow(x,z,r,k,high,y=.0006){this.put('dark',x,y,z,r*4,r*4,0,3,r,k,high,[0,0,0],1)}
  box(x,z,hx,hz,color,alpha=1,{w=0,turn=0,y=.0012,list='mix'}={}){this.put(list,x,y,z,hx+w+.002,hz+w+.002,turn,4,hx,hz,w,color,alpha)}
  ice(x,z,hx,hz,color,alpha){this.put('mix',x,.0009,z,hx,hz,0,5,hx,hz,0,color,alpha)}
  arrows(x1,z1,x2,z2,w,color,alpha,{size=.06,speed=3,y=.0012,list='add'}={}){const l=Math.hypot(x2-x1,z2-z1);this.put(list,(x1+x2)/2,y,(z1+z2)/2,l/2,w/2,Math.atan2(z2-z1,x2-x1),6,size,1/w*.6,speed,color,alpha,l/2,w/2,l/2)}
  glow(x,z,r,color,alpha=1,{y=.0014,list='add',hole=0}={}){this.put(list,x,y,z,r,r,0,7,r,hole,0,color,alpha)}
  tri(x,z,r,turn,color,alpha=1,{w=0,y=.0012,list='mix'}={}){this.put(list,x,y,z,r,r,turn,8,r*.9,w,0,color,alpha)}
  cross(x,z,r,color,alpha=1,{w=.0025,y=.0012,list='mix'}={}){this.put(list,x,y,z,r,r,0,9,w,r*.8,0,color,alpha)}
  draw(list){const l=this.lists[list];for(let i=0;i<l.length;){let j=i+1;while(j<l.length&&l[j]===l[j-1]+1)j++;this.shape.draw((j-i)*6,l[i]*6);i=j}}
}
// Dust, sparks, glow. A fixed number of places that are used again and again.
class Sprites{
  constructor(gpu,max){this.max=max;this.data=new Float32Array(max*12);this.n=0;this.shape=new Shape(gpu,{layout:[[0,2,'float']],data:new Float32Array([-1,-1,1,-1,-1,1,1,1]),mode:'strip',each:{layout:[[1,4,'float'],[2,4,'float'],[3,4,'float']],room:max*48}})}
  add(x,y,z,size,r,g,b,a,kind=0,turn=0,flip=0,wide=1){if(this.n>=this.max)return;const i=this.n++*12,d=this.data;d[i]=x;d[i+1]=y;d[i+2]=z;d[i+3]=size;d[i+4]=r;d[i+5]=g;d[i+6]=b;d[i+7]=a;d[i+8]=kind;d[i+9]=turn;d[i+10]=flip;d[i+11]=wide}
}

export class View{
  constructor(el){
    const gpu=this.gpu=new GPU(el),gl=gpu.gl;this.el=el;this.time=0;this.frame=new Float32Array(68);this.vp=new Float32Array(16);this.back=new Float32Array(16);this.v=new Float32Array(16);this.p=new Float32Array(16);
    this.eye=[0,1,2];this.shift=[0,0];this.level='mid';this.wave=[0,0,0,0];this.glow=new Float32Array(16).fill(1);this.tint=[1,1,1,1];this.one=M4.one();this.lampSwing=[0,0,0,0,0,0];this.lampOn=1;this.flash=0;this.w=this.h=1;this.cloth=[.02,.2,.08];
    this.ubo={gpu,make:()=>{this.ub=gl.createBuffer();gl.bindBuffer(gl.UNIFORM_BUFFER,this.ub);gl.bufferData(gl.UNIFORM_BUFFER,272,gl.DYNAMIC_DRAW)},free(){}};gpu.keep(this.ubo);
    this.programs={};this.flats=new Flats(gpu,QUADS);this.shades=new Flats(gpu,90);this.shaded=-1;this.sprites=new Sprites(gpu,QUALITY.high.particles+260);
    this.felt=new Texture(gpu,{w:256,h:256,repeat:true,source:felt()});this.noise=new Texture(gpu,{kind:'3d',w:32,h:32,d:32,repeat:true,source:noise3()});this.nums=new Texture(gpu,{w:1024,h:1024,source:numbers()});
    this.layers=new Texture(gpu,{kind:'array',w:LAYER_SIZE,h:LAYER_SIZE,d:LAYER_NAMES.length,repeat:true,source:LAYER_NAMES.map(layer)});
    this.noEnv=new Texture(gpu,{kind:'cube',w:1,h:1,mips:false});this.noEnv.make=function(){Texture.prototype.make.call(this);const g=this.gpu.gl;for(let i=0;i<6;i++)g.texSubImage2D(g.TEXTURE_CUBE_MAP_POSITIVE_X+i,0,0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([40,40,46,255]))};this.noEnv.make();
    this.env=new Texture(gpu,{kind:'cube',w:128,h:128});this.envTarget=new Target(gpu,{color:this.env,w:128,h:128});this.white=new Texture(gpu,{w:2,h:2,source:new Uint8Array(16).fill(255)});
    this.sheet=new Texture(gpu,{w:SHEET[0],h:SHEET[1],mips:false});this.sheetTarget=new Target(gpu,{color:this.sheet,w:SHEET[0],h:SHEET[1],plain:true});
    this.quad=new Shape(gpu,{layout:[[0,2,'float']],data:new Float32Array([-1,-1,3,-1,-1,3])});
    this.clothShape=new Shape(gpu,clothMesh().pack());this.cues={};this.meshes=new Map();this.balls={};for(const k in QUALITY)this.ballsFor(k);
    this.ballData=new Float32Array(40*12);this.ballPos=new Float32Array(64);this.setBalls('classic');this.quality('mid');this.resize(el.clientWidth||1280,el.clientHeight||720,1);
    gpu.onback=()=>{this.shaded=-1;this.capture()};
  }
  ballsFor(k){const [a,b]=QUALITY[k].balls;return this.balls[k]=new Shape(this.gpu,{...ballShape(a,b),each:{layout:[[1,4,'float'],[2,4,'float'],[3,4,'float']],room:40*48}})}
  program(name,vs,fs){return this.programs[name]||(this.programs[name]=new Program(this.gpu,name,vs,fs))}
  quality(level){this.level=level;this.detail=QUALITY[level].detail;return this}
  resize(w,h,dpr){                                                       // the picture may be smaller than the window, never the buttons
    const q=QUALITY[this.level],want=Math.min(dpr,q.scale||1)*(this.soften||1),k=Math.min(want,Math.sqrt(q.pixels*(this.soften||1)**2/(w*h)));this.w=w;this.h=h;const W=Math.max(2,Math.round(w*k)),H=Math.max(2,Math.round(h*k));
    if(this.el.width!==W||this.el.height!==H){this.el.width=W;this.el.height=H}
  }
  setBalls(id){this.set=Math.max(0,SETS.indexOf(id));this.pal=new Float32Array(palette(id).flatMap(linear))}
  setCloth(color){this.cloth=linear(color);const l=this.cloth[0]*.3+this.cloth[1]*.59+this.cloth[2]*.11;this.guide=l>.16?[20,22,30]:[255,252,240]}
  cue(id){return this.cues[id]||(this.cues[id]=cueSheets(id).map(c=>new Texture(this.gpu,{w:CUE_SIZE[0],h:CUE_SIZE[1],source:c})))}
  mesh(key,build){let s=this.meshes.get(key);if(!s){const m=build();s=new Shape(this.gpu,m.pack?m.pack():m);s.reach=reach(m);this.meshes.set(key,s)}return s}

  // ── the room ──
  setRoom(room,light={}){
    const old=this.room;if(old)for(const s of old.shapes)this.gpu.drop(s);if(old&&old.sign)this.gpu.drop(old.sign);if(old)for(const p of old.own)this.gpu.drop(p);
    const g=this.gpu,shapes=[],own=[],keep=s=>{shapes.push(s);return s},fits=(m,l)=>l&&l.length===m.count*3?l:null,quick=room.quick&&!light.room,make=(fn,l,q=false)=>{const m=new Mesh();fn(m);const s=keep(new Shape(g,m.pack(fits(m,l)||(q?quickLight(room,m):null))));s.parts=m.parts||[];s.reach=reach(m);return s};
    const o=this.room={def:room,shapes,own,baked:!!light.room||quick,tableBaked:!!light.table};
    o.main=make(m=>room.build(m),light.room,quick);o.top=room.top?make(m=>room.top(m),light.top,quick):null;
    o.loose=[o.main,o.top].flatMap(s=>s?s.parts.map(p=>Object.assign(p,{shape:s,see:1})):[]);o.halos=(room.halos||[]).map(h=>[h,o.loose.find(p=>[0,1,2].every(k=>h[k]>p.lo[k]-.05&&h[k]<p.hi[k]+.05))]);
    const t=tableMesh({...room.style,...this.frameStyle});o.tableLight=light.table;if(light.table&&!fits(t,light.table))console.warn('The light of the room '+room.id+' is out of date: run bake.cjs');o.table=keep(new Shape(g,t.pack(fits(t,light.table))));o.lamp=keep(new Shape(g,lampMesh(room.lamp?.kind||'glass',room.lamp||{}).pack()));
    o.props={};for(const k in room.props||{})o.props[k]=make(room.props[k]);
    if(room.signs){const c=canvas(room.signSize||1024);room.signs(c.getContext('2d'),c.width,c);o.sign=new Texture(g,{w:c.width,h:c.height,source:c});o.signCanvas=c}
    o.sky=new Program(g,'sky '+room.id,S.skyVS,S.skyFS(room.sky||'vec3 sky(vec3 d){return vec3(.01);}'));own.push(o.sky);
    o.panes=(room.panes||[]).map(p=>{const pr=new Program(g,'pane '+room.id,S.kitVS(),S.paneFS(p.glsl));own.push(pr);return {...p,program:pr,shape:make(p.build)}});
    this.params=new Float32Array(16);this.glow.fill(1);const x=room.look&&room.look.fx;this.fx=x?x.v:null;this.fxColor=x?x.c:null;this.capture();return o;
  }
  get share(){return this.crowd??QUALITY[this.level].crowd}
  // Another frame around the same table. The stored light still fits, because every corner stays where it is.
  setFrame(style){const k=JSON.stringify(style);if(k===this.frameKey)return;this.frameKey=k;this.frameStyle=style;const o=this.room;if(!o)return;const t=tableMesh({...o.def.style,...style}),l=o.tableLight,s=new Shape(this.gpu,t.pack(l&&l.length===t.count*3?l:null)),i=o.shapes.indexOf(o.table);this.gpu.drop(o.table);o.shapes[i]=s;o.table=s;this.fresh=true}
  // Lets a room or a show repaint a part of its signs
  repaint(){if(this.room?.sign)this.room.sign.put(this.room.signCanvas)}
  look(){return this.room?.def.look||{}}
  fill(vp,eye,photo=false,L=this.look()){
    const f=this.frame,l=L.lamp||[1,.86,.66],set=(i,a,b,c,d)=>{f[i]=a;f[i+1]=b;f[i+2]=c;f[i+3]=d};f.set(vp);
    const up=L.up||[.2,.2,.24],down=L.down||[.08,.07,.07],fog=L.fog||[0,0,0,0],key=L.key||{d:[0,1,0],c:[0,0,0]},box=L.box||[[-6,-.79,-5],[6,2.6,5]],H=L.hang,kl=Math.hypot(...key.d)||1;
    set(16,...eye,this.time);if(H){set(20,H[0],H[1],H[2],L.power??1);set(24,H[3],H[4],H[5],L.even??0)}else{set(20,this.lampSwing[0]+(this.lampSwing[4]||0),LAMP.y+(this.lampSwing[2]||0)+(this.lampSwing[3]||0),this.lampSwing[1],this.lampOn*(L.power??1));set(24,LAMP.hx,LAMP.hz,LAMP.round,L.even??.62)}set(28,...l,(L.exposure??1)*(photo?1:this.dim??1));set(32,...up,L.env??1);set(36,...down,photo?1:0);set(40,...fog);
    set(44,key.d[0]/kl,key.d[1]/kl,key.d[2]/kl,this.detail);set(48,...key.c,this.flash);set(52,...box[0],0);set(56,...box[1],0);set(60,...this.cloth,1);set(64,...this.wave);
    this.sides(vp);const gl=this.gpu.gl;gl.bindBuffer(gl.UNIFORM_BUFFER,this.ub);gl.bufferSubData(gl.UNIFORM_BUFFER,0,f);gl.bindBufferBase(gl.UNIFORM_BUFFER,0,this.ub);
  }
  // The four sides of what the camera sees. A thing that lies wholly outside of one of them is not drawn at all.
  sides(m){const p=this.planes||(this.planes=new Float32Array(16));for(let i=0;i<4;i++){const a=i>>1,s=i%2?-1:1,o=i*4;let l=0;for(let k=0;k<4;k++){p[o+k]=m[k*4+3]+s*m[k*4+a];if(k<3)l+=p[o+k]**2}l=Math.sqrt(l)||1;for(let k=0;k<4;k++)p[o+k]/=l}}
  sees(x,y,z,r){const p=this.planes;for(let i=0;i<16;i+=4)if(p[i]*x+p[i+1]*y+p[i+2]*z+p[i+3]<-r){this.gpu.left++;return false}return true}
  // Photographs the room once, all around. The balls, the cue and the floors mirror that photograph.
  capture(){
    if(!this.room)return;const gl=this.gpu.gl,eye=[0,.42,0],view=new Float32Array(16),lens=M4.lens(new Float32Array(16),Math.PI/2,1,.05,400),vp=new Float32Array(16),keep=this.env;this.env=this.noEnv;const w=this.wave;this.wave=[0,0,0,0];
    const dirs=[[[1,0,0],[0,-1,0]],[[-1,0,0],[0,-1,0]],[[0,1,0],[0,0,1]],[[0,-1,0],[0,0,-1]],[[0,0,1],[0,-1,0]],[[0,0,-1],[0,-1,0]]];
    dirs.forEach(([d,up],i)=>{this.envTarget.begin(i);M4.view(view,eye,[d[0],eye[1]+d[1],d[2]],up);M4.mul(lens,view,vp);this.fill(vp,eye,true);this.gpu.blend('off');gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);this.drawRoom(eye,vp,true)});
    this.envTarget.end();keep.mip();this.env=keep;this.wave=w;
  }
  kit(variant=''){
    const p=this.program('kit'+variant,S.kitVS(variant),S.kitFS(variant));return p.use({uEnv:this.env,uTex:this.layers,uSign:this.room?.sign||this.white,uGlow:this.glow,uModel:this.one,uOwn:0,uTint:this.tint,uBright:1,uWaved:0,uSway:NONE,uFx:this.fx||NONE,uFxC:this.fxColor||NONE3,...(this.shadow&&variant.includes('SHADOW')?{uShadow:this.shadow.map,uSun:this.shadow.vp}:{})});
  }
  drawRoom(eye,vp,photo){
    const o=this.room,k=this.kit();k.with({uOwn:o.baked?0:1});this.solid(o.main,photo);if(o.top&&(photo||this.under))this.solid(o.top,photo);
    if(o.def.draw){this.kitNow=k.with({uOwn:1});o.def.draw(this,photo,o.def.s||{})}
    if(photo){k.use().with({uModel:this.one,uOwn:1,uTint:this.tint});if(!this.noLamp)o.lamp.draw()}
    o.sky.use({uEnv:this.env,uBack:M4.flip(vp,this.back),uFelt:this.felt,uP:this.params});this.quad.draw();
    if(photo&&o.panes.length)this.drawPanes(eye);
  }
  // Is the camera below the ceiling? From above, the room has none.
  get under(){const w=this.look().walls;return this.eye[1]<(w?w[1][1]+.12:1.75)}
  // A part of the room without the things that are fading right now
  solid(s,photo){let at=0;if(!photo)for(const p of s.parts)if(p.see<1){s.draw(p.from-at,at);at=p.from+p.count}s.draw(s.count-at,at)}
  // Lamps on cords and columns fade while they are in the way. In a room that was just opened, and when the picture cuts to another
  // place, there is nothing to see of that.
  fade(o,tour){const t=this.time,e=this.eye,w=o.was||(o.was=[99,0,0]),k=Math.hypot(e[0]-w[0],e[1]-w[1],e[2]-w[2])>.8?1:clamp((t-o.faded)*5,0,1);o.faded=t;for(let i=0;i<3;i++)w[i]=e[i];for(const p of o.loose)p.see=clamp(p.see+(blocks(p,this.eye,this.cam.at,p.see<.5?.12:0,tour)?-k:k),0,1)}
  // How much of a named thing can be seen
  seen(name){const p=this.room.loose.find(q=>q.name===name);return p?this.left(p):1}
  left(p){return p.shape===this.room.top&&!this.under?0:p.see}
  // Half faded: first only the depth, then the color. Otherwise a column would show its own far side.
  drawFading(o){
    const l=o.loose.filter(p=>p.see<1&&this.left(p)>.02);if(!l.length)return;const g=this.gpu,gl=g.gl,k=this.kit(),[r,e,b]=this.tint;
    for(const p of l){g.blend('off');gl.colorMask(false,false,false,false);p.shape.draw(p.count,p.from);gl.colorMask(true,true,true,true);g.blend('mix');k.with({uOwn:o.baked?0:1,uTint:[r,e,b,p.see]});p.shape.draw(p.count,p.from)}
    k.with({uTint:this.tint});g.blend('off');
  }
  // A movable thing of the room: name, place, turn, size
  prop(name,x,y,z,q=null,s=1,o=null){const sh=this.room.props[name];if(!sh||!this.sees(x,y,z,sh.reach*big(s)+(o&&o.uSway?1e9:.1)))return;const k=this.kitNow.use();M4.set(this.v2||(this.v2=new Float32Array(16)),x,y,z,q||[0,0,0,1],...(Array.isArray(s)?s:[s]));k.with({uModel:this.v2,...(o||{})});sh.draw();if(o)k.with({uTint:this.tint,uBright:1,uSway:NONE})}
  // A strip of paper or cloth along points; half: half of its width as a direction. Made anew for every picture.
  ribbon(name,pts,half,{color='#f4ecd8',uv=null,glow=0}={}){
    const n=pts.length;let r=(this.strips||(this.strips={}))[name];if(!r||r.n!==n){const idx=[];for(let i=0;i<n-1;i++){const a=i*2;idx.push(a,a+1,a+3,a,a+3,a+2)}const buf=new ArrayBuffer(n*2*36);r=this.strips[name]={n,f:new Float32Array(buf),b:new Int8Array(buf),u:new Uint8Array(buf),s:new Shape(this.gpu,{layout:LAYOUT,index:new Uint16Array(idx),room:n*72,moving:true})}}
    const c=hex(color);for(let i=0;i<n;i++){const p=pts[i],a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],t=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],m=[half[1]*t[2]-half[2]*t[1],half[2]*t[0]-half[0]*t[2],half[0]*t[1]-half[1]*t[0]],l=Math.hypot(...m)||1;
      for(let k=0;k<2;k++){const v=i*2+k,g=k?1:-1,q=v*9,o=v*36;r.f[q]=p[0]+half[0]*g;r.f[q+1]=p[1]+half[1]*g;r.f[q+2]=p[2]+half[2]*g;for(let j=0;j<3;j++){r.b[o+12+j]=m[j]/l*127;r.u[o+16+j]=c[j]}r.u[o+19]=glow/4*255;r.u[o+20]=200;r.u[o+21]=0;r.u[o+22]=uv?255:0;r.u[o+23]=0;r.f[q+6]=uv?mix(uv[0],uv[2],k):0;r.f[q+7]=uv?mix(uv[3],uv[1],i/(n-1)):0}}
    r.s.fill(r.f,n*18);const k=this.kitNow.use(),gl=this.gpu.gl;k.with({uModel:this.one,uOwn:1});gl.disable(gl.CULL_FACE);r.s.draw();gl.enable(gl.CULL_FACE);
  }
  // Something movable that belongs to no room: built once, drawn anywhere. key: its name
  thing(key,build,x,y,z,q=[0,0,0,1],s=1,o=null){const sh=this.mesh(key,build);if(!this.sees(x,y,z,sh.reach*big(s)+(o&&o.uSway?1e9:.1)))return;const k=this.kit();M4.set(this.v3||(this.v3=new Float32Array(16)),x,y,z,q,...(Array.isArray(s)?s:[s]));k.with({uOwn:1,uModel:this.v3,...(o||{})});sh.draw()}
  build(fn){const m=new Mesh();fn(m);return m}
  // Ink on the cloth: what is painted in the sheet, in one color. hw, hh: half its size; turn: the direction it is read in
  ink(sheet,x,z,hw,hh,turn,color,alpha=1){
    if(alpha<.01)return;const g=this.gpu,gl=g.gl;this.square||(this.square=new Shape(g,{layout:[[0,2,'float']],data:new Float32Array([-1,-1,1,-1,-1,1,1,1]),mode:'strip'}));g.blend('mix');gl.disable(gl.CULL_FACE);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-1,-2);
    this.program('ink',S.inkVS,S.inkFS).use({uInk:sheet,uAt:[x,z,Math.cos(turn),Math.sin(turn)],uBig:[hw,hh,.0011],uColor:[...color.map(lin),alpha]});this.square.draw();gl.disable(gl.POLYGON_OFFSET_FILL);gl.enable(gl.CULL_FACE);g.blend('off');
  }
  // Which way a word has to be turned so that you can read it from here
  get reading(){return Math.atan2(this.v[8],this.v[0])}
  // What only some moments need. Made while nobody waits for it.
  early(){this.program('ink',S.inkVS,S.inkFS)}
  // Soft light around a bulb. It stands a little closer to the camera, so the wall behind the bulb does not cut it. Right beside the
  // camera it fades out, instead of lying over the whole picture.
  halo(x,y,z,r,c,a=1){const e=this.eye,dx=e[0]-x,dy=e[1]-y,dz=e[2]-z,l=Math.hypot(dx,dy,dz)||1,k=Math.min(r*.6,l*.3)/l,far=clamp((l/r-1.3)/1.3,0,1);if(far)this.sprites.add(x+dx*k,y+dy*k,z+dz*k,r,c[0],c[1],c[2],a*far,1)}
  drawPanes(eye){for(const p of this.room.panes){if(p.when&&!p.when(eye))continue;this.gpu.blend('glass');p.program.use({uEnv:this.env,uFelt:this.felt,uSign:this.room.sign||this.white,uModel:this.one,uP:this.params,uWaved:0});if(p.both)this.gpu.gl.disable(this.gpu.gl.CULL_FACE);p.shape.draw();this.gpu.gl.enable(this.gpu.gl.CULL_FACE)}this.gpu.blend('off')}

  // A small picture of a few things in front of a plain color, for the shelves of the Shop. Call it before the real picture is drawn.
  // scene.keep: the marks on the cloth are already there
  photo(w,h,cam,scene){const k=Math.min(1,this.el.width/w,this.el.height/h);w=Math.round(w*k);h=Math.round(h*k);if(!scene.keep){this.flats.clear();this.sprites.n=0}this.camera(cam,w,h);this.draw({bare:true,noLamp:true,alone:true,...scene},[0,0,w,h]);const c=canvas(w,h);c.getContext('2d').drawImage(this.el,0,this.el.height-h,w,h,0,0,w,h);return c}

  // ── one picture ──
  camera(cam,w=this.w,h=this.h){
    M4.view(this.v,cam.eye,cam.at,cam.up);M4.lens(this.p,cam.fov,w/h,cam.near||.03,cam.far||900,cam.shift?cam.shift[0]:0,cam.shift?cam.shift[1]:0);M4.mul(this.p,this.v,this.vp);M4.flip(this.vp,this.back);this.eye=cam.eye;this.cam=cam;this.thin=Math.hypot(cam.eye[0]-cam.at[0],cam.eye[1]-cam.at[1],cam.eye[2]-cam.at[2])*2*Math.tan(cam.fov/2)/h;
  }
  // From a place in the world to a place in the window, and back
  spot(x,y,z){const p=M4.point(this.vp,[x,y,z]);return [(p[0]*.5+.5)*this.w,(.5-p[1]*.5)*this.h,p[3]]}
  ray(px,py){const x=px/this.w*2-1,y=1-py/this.h*2,a=M4.point(this.back,[x,y,-1]),b=M4.point(this.back,[x,y,.9]),d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d);return [[a[0],a[1],a[2]],[d[0]/l,d[1]/l,d[2]/l]]}
  onPlane(px,py,y=R){const [o,d]=this.ray(px,py);if(Math.abs(d[1])<1e-4)return null;const t=(y-o[1])/d[1];return t>0?[o[0]+d[0]*t,o[2]+d[2]*t]:null}

  // scene: {sim, at(i), cue, ghost, hide…}. See game.js.
  draw(scene,area=null){
    const gl=this.gpu.gl,g=this.gpu;if(g.lost||!this.room)return;g.calls=0;g.tris=0;g.left=0;const o=this.room;
    this.collect(scene);const sheet=!scene.bare&&!scene.noCloth&&this.shadeBalls();
    const W=this.el.width,H=this.el.height;if(scene.frame){gl.viewport(0,0,W,H);gl.clearColor(.018,.03,.066,1);gl.clear(gl.COLOR_BUFFER_BIT)}if(area){gl.enable(gl.SCISSOR_TEST);gl.scissor(...area);gl.viewport(...area)}else gl.viewport(0,0,W,H);
    this.fill(this.vp,this.eye);g.blend('off');gl.clearColor(...(scene.paper||[0,0,0]),1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const T=scene.sway,home=()=>this.fill(this.vp,this.eye);              // sway: the whole table with its balls is somewhere else for a moment (China Mode)
    if(scene.first)scene.first(this);if(!scene.alone)this.fade(o,scene.tour);if(T)this.shifted(T);
    if(!scene.bare)this.drawTable(scene,o,sheet);
    this.drawBalls(scene);this.drawCues(scene);if(scene.twins&&scene.twins.length)for(const m of scene.twins){this.shifted(m);this.drawTable({...scene,wear:0},o,true)}if(T||scene.twins)home();
    const lift=this.lampSwing[2]||0,lampSeen=!scene.noLamp&&(scene.lampSeen||this.eye[1]<LAMP.y+.12+lift);   // lift: a lamp that swings far also rises
    if(lampSeen&&!this.noLamp){const k=this.kit();M4.set(this.v2||(this.v2=new Float32Array(16)),this.lampSwing[0],LAMP.y+lift,this.lampSwing[1],Q.euler(-this.lampSwing[1]*.7,0,this.lampSwing[5]||this.lampSwing[0]*.7));k.with({uOwn:1,uModel:this.v2,uTint:this.tint});o.lamp.draw()}
    if(scene.solid)scene.solid(this);
    if(!scene.alone)this.drawRoom(this.eye,this.vp,false);if(scene.rooms&&scene.rooms.length){for(const m of scene.rooms){this.shifted(m);this.kit().with({uOwn:o.baked?0:1});this.solid(o.main,false)}home()}
    if(T)this.shifted(T);g.blend('mix');this.drawFlats('mix');g.blend('add');this.drawFlats('add');if(T)home();
    if(o.panes.length&&!scene.alone)this.drawPanes(this.eye);
    if(scene.ghost)for(const q of [].concat(scene.ghost))this.drawGhost(q);
    if(scene.glass)scene.glass(this);if(!scene.alone)for(const [h,p] of o.halos)this.halo(h[0],h[1],h[2],h[3],h[4],(h[5]??1)*(p?this.left(p):1));
    this.drawSprites();if(!scene.alone)this.drawFading(o);gl.disable(gl.DEPTH_TEST);g.blend('mix');this.drawFlats('top');gl.enable(gl.DEPTH_TEST);
    g.blend('off');if(area)gl.disable(gl.SCISSOR_TEST);
  }
  // Draws what follows as if it had been moved, turned or made smaller by m
  shifted(m){const a=M4.mul(this.vp,m,this.vpT||(this.vpT=new Float32Array(16))),e=M4.point(M4.flip(m),this.eye);this.fill(a,[e[0],e[1],e[2]])}
  // sheet: the shadows of the balls are already in the sheet that the cloth wears
  drawTable(scene,o,sheet=false){
    const g=this.gpu,sh=this.shade(),k=this.kit(sh);k.with({uOwn:o.tableBaked&&!scene.live?0:1,uWaved:.8});if(!scene.noBody){o.table.draw();this.thing('flap',()=>this.build(m=>{m.use('#c9993f',{r:.32,m:1});m.box(0,-.07,0,.08,.07,.004,{bevel:.0015});m.use('#8a6522',{r:.4,m:1});m.rod([0,-.056,.002],[0,-.056,.011],.006,.007,{sides:10})}),FLAP[0],FLAP[1]+.035,EZ-.0145,Q.axis(1,0,0,-(this.flap||0)*1.25));if(this.decor)this.decor.solid(this)}
    if(!scene.noCloth){const c=this.program('cloth'+sh,S.clothVS,sh+S.clothFS);c.use({uEnv:this.env,uFelt:this.felt,uModel:this.one,uWear:scene.wear??1,uShade:sheet?this.sheet:this.white,...(sh?{uShadow:this.shadow.map,uSun:this.shadow.vp}:{})});(scene.clothShape||this.clothShape).draw();if(this.decor&&!scene.clothShape)this.decor.ink(this)}
    if(!sheet){g.blend('darken');this.drawFlats('dark');g.blend('off')}
  }
  // Paints the soft shadows of the balls, seen from above, into a small sheet for the cloth. As large see-through squares on the screen
  // they were the most expensive part of the picture. While nothing moves, the sheet of the last picture stays.
  shadeBalls(){
    const g=this.gpu,gl=g.gl,f=this.flats,l=f.lists.dark,s=this.shades,w=s.f,n=Math.min(l.length,90);let same=this.shaded===n;for(let i=0,k=0;i<n;i++)for(let j=l[i]*40,e=j+40;j<e;j++,k++)if(w[k]!==f.f[j]){w[k]=f.f[j];same=false}
    if(same)return true;this.shaded=n;this.sheetTarget.begin();gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT);
    if(n){s.shape.fill(w,n*40);g.blend('darken');gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);this.program('shade',S.shadeVS,S.shadeFS).use();s.shape.draw(n*6);gl.enable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);g.blend('off')}
    this.sheetTarget.end();return true;
  }
  // The shadows of the big guests, if there are any in this picture. See show/shadow.js.
  shade(){return this.shadow&&this.shadow.on?'#define SHADOW\n':''}
  drawFlats(list){
    const f=this.flats,l=f.lists[list];if(!l.length)return;if(this.flatsAt!==f.stamp){f.shape.fill(f.f,f.n*40);this.flatsAt=f.stamp}
    const gl=this.gpu.gl;this.program('flat',S.flatVS,S.flatFS).use({uFelt:this.felt,uDark:list==='dark'?1:0});gl.disable(gl.CULL_FACE);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-1,-2);f.draw(list);gl.disable(gl.POLYGON_OFFSET_FILL);gl.enable(gl.CULL_FACE);
  }
  // Gathers the balls and their shadows
  collect(scene){
    const s=scene.sim,d=this.ballData,bp=this.ballPos,f=this.flats;let n=0;bp.fill(0);const at=this.tmp||(this.tmp=[0,0,0]);
    if(s)for(let i=0;i<16;i++){
      const st=s.state[i];if(st===OFF)continue;let x,y,z,tray=0;const r=s.r[i];
      if(st===POTTED){const k=scene.tray?scene.tray(i):null;if(!k)continue;[x,y,z]=k;tray=1}else{scene.at(i,at);[x,y,z]=at}
      const o=n++*12,q=i*4;d[o]=x;d[o+1]=y;d[o+2]=z;d[o+3]=r;d[o+4]=s.q[q];d[o+5]=s.q[q+1];d[o+6]=s.q[q+2];d[o+7]=s.q[q+3];d[o+8]=i;d[o+9]=1;d[o+10]=tray;d[o+11]=0;
      if(!tray){bp[q]=x;bp[q+1]=y;bp[q+2]=z;bp[q+3]=st===FALLING?0:r;if(st!==FALLING&&y<.6&&!scene.bare&&!scene.noShade){const h=clamp((y-r)/.25,0,1);f.shadow(x,z,r,.86*(1-h),h);const dx=(x-clamp(x,-.5,.5))*.07,dz=z*.09;f.shadow(x+dx*(1+h*4),z+dz*(1+h*4),r*(1.15+h*2),.42*(1-h*.6),h)}}
    }
    if(scene.more)n=scene.more(d,n);                                     // balls that are not part of the game: title, shop, shows
    this.ballCount=n;f.stamp=(f.stamp||0)+1;
  }
  drawBalls(scene){
    if(!this.ballCount)return;const lv=this.level,sh=this.balls[lv],mirror=(this.detail>0?'#define MIRROR\n':'')+this.shade();sh.fillEach(this.ballData,this.ballCount*12);
    this.program('ball'+mirror,S.ballVS,S.ballFS(mirror)).use({uEnv:this.env,uNum:this.nums,uNoise:this.noise,uSet:this.set,uPal:this.pal,uBall:this.ballPos,uDots:this.dots||0,uPit:scene.noShade?1:0,uBare:[1,1,1],...(this.shade()?{uShadow:this.shadow.map,uSun:this.shadow.vp}:{})});sh.draw(sh.count,0,this.ballCount);
  }
  // See-through ball: where the cue ball will touch, where a ball is going to be put, or a shot somebody shows
  drawGhost(gh){
    const d=this.gd||(this.gd=new Float32Array(12)),lv=this.level,sh=this.balls[lv];d.set([gh.x,gh.y??gh.r??R,gh.z,gh.r||R,...(gh.q||[0,0,0,1]),gh.id||0,gh.a??.5,0,0]);sh.fillEach(d,12);this.gpu.blend('mix');
    this.program('ball',S.ballVS,S.ballFS('')).use({uEnv:this.env,uNum:this.nums,uNoise:this.noise,uSet:0,uPal:this.pal,uBall:this.noBalls||(this.noBalls=new Float32Array(64)),uDots:0,uPit:0,uBare:gh.color||[1,1,1]});sh.draw(sh.count,0,1);
  }
  // cue: {id, x, y, z (the tip), dx, dy, dz (where it points), alpha, lit}
  drawCues(scene){
    if(!scene.cues||!scene.cues.length)return;const shape=this.cueMesh||(this.cueMesh=new Shape(this.gpu,cueShape(24))),p=this.program('cue',S.cueVS,S.cueFS),m=this.cm||(this.cm=new Float32Array(16));
    for(const c of scene.cues){const [a,b]=this.cue(c.id),q=c.q||Q.mul(Q.between([1,0,0],[-c.dx,-c.dy,-c.dz]),Q.axis(1,0,0,c.roll||0));M4.set(m,c.x,c.y,c.z,q,c.size||1);const alpha=(c.alpha??1)*(c.id==='clearcue'?.62:1),see=alpha<.99;this.gpu.blend(see?'mix':'off');p.use({uEnv:this.env,uSkin:a,uSurf:b,uModel:m,uAlpha:alpha,uHot:HOT.has(c.id)?1:0,uLit:c.lit||0});shape.draw()}
    this.gpu.blend('off');
  }
  drawSprites(){const s=this.sprites;if(!s.n)return;const v=this.v;s.shape.fillEach(s.data,s.n*12);this.gpu.blend('glass');this.program('sprite',S.spriteVS,S.spriteFS).use({uRight:[v[0],v[4],v[8]],uTop:[v[1],v[5],v[9]]});this.gpu.gl.disable(this.gpu.gl.CULL_FACE);s.shape.draw(4,0,s.n);this.gpu.gl.enable(this.gpu.gl.CULL_FACE)}
}
