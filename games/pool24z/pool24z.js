/* pool24z 0.1 beta, build 2026.12.28.1. Made from games/pool24z/src by build.cjs: change the files there. */
(()=>{'use strict';
const BUILD='202612281';
const defs={},made={};const def=(n,f)=>{defs[n]=f},$=n=>made[n]||(made[n]=defs[n]?defs[n]():(()=>{throw new Error('missing '+n)})());
const P=globalThis.POOL24Z={add(name,f){f(def,$);waits[name]&&waits[name]($(name+'.js'))},load(name,turn){return new Promise((yes,no)=>{waits[name]=yes;const s=document.createElement('script');s.src='parts/'+name.split('/').pop()+'.js?b='+BUILD+(turn?'&t='+turn:'');s.onerror=()=>{s.remove();no(new Error('not loaded: '+name))};document.head.append(s)})}},waits={};
def('data.js',()=>{
const GAME={title:'pool24z',version:'0.1',stage:'beta',build:'2026.12.28.1'};
const CHANGES=[{version:'0.1 beta',date:'December 29, 2026',list:['First version: Normal, Crazy, China Mode, Practice and Tutorial','Seven rooms, eight ball sets, nine cues, six cloths, 30 hidden secrets','Multiplayer is not part of this version']}];
const PHYSICS={
step:1/120,              // the fixed time step
gravity:9.81,
ballRadius:.028575, ballMass:.17, cueMass:.54,
slide:.2,                // cloth friction while a ball slips
roll:.0115,              // resistance while a ball rolls
spinLoss:20,             // side spin that dies away per second, in radians per second
ballBounce:.96,          // 1 would lose nothing
ballGrip:[.0099,.108,1.088], // friction between balls: least, extra at slow slip, how fast the extra fades
cushionBounce:[.91,.032],// bounce of the rubber, and what it loses per meter per second
cushionGrip:.18, jawBounce:.7,
tipLimit:.5,             // how far off center the cue tip may hit, in ball radiuses
slowest:.12, fastest:6.4,// speed of the cue at the lowest and at the highest power
curve:1.9,               // above 1: gentle shots get more room on the power meter
calmSpeed:.004, calmSpin:.35, calmTime:.1 // below this for that long, a ball lies still
};
const TABLE={
length:2.54, width:1.27,       // between the cushion noses
noseHeight:.0355, cushion:.05, rail:.105, height:.79,
cornerMouth:.127, cornerCut:38, cornerShelf:.03, cornerHole:.062,
sideMouth:.14, sideCut:76, sideShelf:.006, sideHole:.062,
tipRound:.007
};
const MODES=[
{id:'normal',name:'Normal',line:'Clear your group. Call the 8.'},
{id:'crazy',name:'Crazy',line:'Read the twist. Take the shot.'},
{id:'china',name:'China Mode',line:'The ceiling is a pocket now.'},
{id:'practice',name:'Practice',line:'Set up any shot. Try it again.'},
{id:'tutorial',name:'Tutorial',line:'Learn in six short lessons.'},
{id:'online',name:'Multiplayer',line:'Coming Soon',locked:true}
];
const RIVALS=[
{id:'rookie',name:'Rookie',line:'Spots the easy ones. Sometimes hits too hard.'},
{id:'regular',name:'Regular',line:'Thinks about where the cue ball stops.'},
{id:'expert',name:'Expert',line:'Cuts, banks, position and nasty leaves.'}
];
const START={coins:100,balls:'classic',cue:'maple',cloth:'green',room:'bay'};
const ITEMS={
balls:[
{id:'classic',name:'Classic',price:0,line:'The set every pool hall has.'},
{id:'seaglass',name:'Sea Glass',price:250,line:'Frosted by a hundred years of waves.'},
{id:'candy',name:'Candy Chrome',price:450,line:'Fifteen tiny custom paint jobs.'},
{id:'marble',name:'Black Marble',price:650,line:'Fine veins under a deep clear coat.'},
{id:'porcelain',name:'Porcelain Blue',price:900,line:'Hand-painted. Please break anyway.'},
{id:'neon',name:'Neon Circuit',price:1200,line:'Glowing rings under smoked resin.'},
{id:'solar',name:'Solar Flare',price:1600,line:'Keep away from paper cups.'},
{id:'space',name:'Deep Space',price:2200,line:'There is a small galaxy in the 9.'}
],
cues:[
{id:'maple',name:'House Maple',price:0,line:'Straight. Honest. Slightly sticky.'},
{id:'chalkblue',name:'Chalk Blue',earned:'Finish all six lessons',line:'You learned. It shows.'},
{id:'rosewood',name:'Rosewood Brass',price:200,line:'Smells like an old piano.'},
{id:'carbon',name:'Carbon Ice',price:350,line:'Woven, cold, very quiet.'},
{id:'midnight',name:'Midnight Express',price:600,line:'Runs all night, stops at every pocket.'},
{id:'runway',name:'Runway Lights',price:950,line:'Cleared to break.'},
{id:'jade',name:'Jade Spiral',price:1400,line:'One long carved turn from joint to bumper.'},
{id:'molten',name:'Molten Core',price:2000,line:'Cools down in about a million years.'},
{id:'afterhours',name:'After Hours',earned:'Find all 30 secrets',secret:true,line:'Thirty little symbols. You know every one.'}
],
cloth:[
{id:'green',name:'Tournament Green',price:0,color:'#12784a'},
{id:'blue',name:'Electric Blue',price:0,color:'#1766bf'},
{id:'red',name:'Wine Red',price:150,color:'#8a1a2f'},
{id:'teal',name:'Deep Teal',price:150,color:'#0c6a70'},
{id:'graphite',name:'Graphite',price:150,color:'#3d434c'},
{id:'violet',name:'Violet',price:150,color:'#5a34a3'}
],
rooms:[
{id:'bay',name:'Bay Lights',price:0,line:'A late-night hall above San Francisco Bay.'},
{id:'garage',name:'Garage 88',price:400,line:'Open door, half a coupe, orange sunset.'},
{id:'train',name:'Last Train',price:750,line:'A closed platform. The trains did not get the note.'},
{id:'hangar',name:'Hangar 08',price:1100,line:'A little airfield at blue hour.'},
{id:'shanghai',name:'Shanghai Midnight',price:1500,line:'Glass, red velvet, and the river below.'},
{id:'reef',name:'Glass Reef',price:2100,line:'The best seat under the sea.'},
{id:'lunar',name:'Lunar Club',price:3000,line:'The Earth comes up behind the bar.'}
]
};
const PAY={
normal:{rack:35,ball:5,ballMost:35,win:{rookie:60,regular:100,expert:150}},
crazy:{run:20,pointsPerCoin:50,most:100,clear:40},
china:{run:20,breakHit:10,pointsPerCoin:50,most:60},
tutorial:200, secret:25
};
const CRAZY={shots:10,every:3,ball:100,mostCombo:5,bank:50,shotLeft:200,scratch:100,post:25,speedCap:9};
const CHINA={breaks:3,bullseye:300,pot:150,clean:100,trigger:250,show:150,realTime:.6};
const CHALLENGES=[
{id:'bank2',coins:50,goal:2,text:'Make 2 bank shots',on:'bank'},
{id:'pots10',coins:50,goal:10,text:'Pot 10 balls in Normal',on:'pot'},
{id:'practice5',coins:50,goal:5,text:'Land the cue ball in 5 target circles in Practice',on:'target'},
{id:'china2',coins:50,goal:2,text:'Hit 2 breaks in China Mode',on:'chinaHit'},
{id:'twists3',coins:75,goal:3,text:'Trigger 3 different Crazy twists',on:'twist',distinct:true},
{id:'run3',coins:75,goal:3,text:'Pot 3 balls in a row in Normal',on:'streak',best:true},
{id:'combo3',coins:75,goal:1,text:'Pot 3 balls with one Crazy shot',on:'combo3'},
{id:'bull',coins:75,goal:1,text:'Score 250 precision points with one China Mode break',on:'bull'},
{id:'clean',coins:100,goal:1,text:'Win a rack without scratching',on:'cleanWin'},
{id:'clear',coins:100,goal:1,text:'Clear the table in Crazy',on:'crazyClear'},
{id:'win2',coins:100,goal:2,text:'Win 2 racks against Regular or Expert',on:'winHard'},
{id:'score2500',coins:100,goal:2500,text:'Score 2,500 points in one Crazy run',on:'crazyScore',best:true}
];
const QUALITY={
low:{name:'Chromebook',pixels:1280*720,scale:1,shadow:512,balls:[32,20],lamps:1,detail:0,particles:220},
mid:{name:'Balanced',pixels:1600*900,scale:1.25,shadow:1024,balls:[48,30],lamps:3,detail:1,particles:420},
high:{name:'High',pixels:2560*1440,scale:2,shadow:2048,balls:[64,40],lamps:3,detail:2,particles:700}
};
return {CHALLENGES,CHANGES,CHINA,CRAZY,GAME,ITEMS,MODES,PAY,PHYSICS,QUALITY,RIVALS,START,TABLE}});
def('gl.js',()=>{
class GPU{
constructor(canvas){
this.canvas=canvas;this.all=new Set();this.lost=false;this.onlost=this.onback=null;this.calls=0;this.tris=0;
const gl=this.gl=canvas.getContext('webgl2',{alpha:false,antialias:true,depth:true,stencil:false,powerPreference:'high-performance'});
if(!gl)throw new Error('no-webgl2');
this.start();
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.lost=true;this.onlost&&this.onlost()});
canvas.addEventListener('webglcontextrestored',()=>{this.lost=false;this.start();for(const r of this.all)r.make();this.onback&&this.onback()});
}
start(){
const gl=this.gl;this.aniso=gl.getExtension('EXT_texture_filter_anisotropic');this.maxAniso=this.aniso?gl.getParameter(this.aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT):1;
gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.depthFunc(gl.LEQUAL);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);this.program=null;this.blendMode='';this.units=[];
}
name(){const gl=this.gl,e=gl.getExtension('WEBGL_debug_renderer_info');return e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)}
keep(r){this.all.add(r);r.make();return r}
drop(r){if(!r)return;this.all.delete(r);if(!this.lost)r.free()}
blend(mode){
if(mode===this.blendMode)return;const gl=this.gl;this.blendMode=mode;
if(mode==='off'){gl.disable(gl.BLEND);gl.depthMask(true);return}
gl.enable(gl.BLEND);gl.depthMask(false);
if(mode==='mix')gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);else if(mode==='add')gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
else if(mode==='darken')gl.blendFunc(gl.ZERO,gl.SRC_COLOR);else gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
}
bind(unit,texture){const gl=this.gl;gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(texture.target,texture.id)}
}
class Program{
constructor(gpu,name,vs,fs){this.gpu=gpu;this.name=name;this.vs=vs;this.fs=fs;gpu.keep(this)}
make(){
const gl=this.gpu.gl,part=(type,text)=>{const s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DArray;precision highp sampler3D;precision highp sampler2DShadow;\n'+text);gl.compileShader(s);return s};
const a=part(gl.VERTEX_SHADER,this.vs),b=part(gl.FRAGMENT_SHADER,this.fs),p=this.id=gl.createProgram();
gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);this.parts=[a,b];this.set=null;
}
ready(){
if(this.set)return;const gl=this.gpu.gl,p=this.id;
if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost()){const why=this.parts.map(s=>gl.getShaderInfoLog(s)).join('\n')+gl.getProgramInfoLog(p);throw new Error('shader '+this.name+': '+why)}
const block=gl.getUniformBlockIndex(p,'Frame');if(block!==gl.INVALID_INDEX)gl.uniformBlockBinding(p,block,0);
this.set={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);let unit=0;
for(let i=0;i<n;i++){
const u=gl.getActiveUniform(p,i);if(!u)continue;const name=u.name.replace('[0]',''),at=gl.getUniformLocation(p,u.name),list=u.size>1;
const f={[gl.FLOAT]:v=>list?gl.uniform1fv(at,v):gl.uniform1f(at,v),[gl.INT]:v=>list?gl.uniform1iv(at,v):gl.uniform1i(at,v),[gl.BOOL]:v=>gl.uniform1i(at,v?1:0),
[gl.FLOAT_VEC2]:v=>gl.uniform2fv(at,v),[gl.FLOAT_VEC3]:v=>gl.uniform3fv(at,v),[gl.FLOAT_VEC4]:v=>gl.uniform4fv(at,v),[gl.FLOAT_MAT3]:v=>gl.uniformMatrix3fv(at,false,v),[gl.FLOAT_MAT4]:v=>gl.uniformMatrix4fv(at,false,v)}[u.type];
if(f)this.set[name]=f;else{const k=unit++;gl.useProgram(p);this.gpu.program=p;gl.uniform1i(at,k);this.set[name]=t=>this.gpu.bind(k,t)}
}
}
use(values){this.ready();const g=this.gpu;if(g.program!==this.id){g.program=this.id;g.gl.useProgram(this.id)}if(values)this.with(values);return this}
with(values){const s=this.set;for(const k in values){const f=s[k];if(f)f(values[k])}return this}
free(){const gl=this.gpu.gl;gl.deleteProgram(this.id);this.parts.forEach(s=>gl.deleteShader(s))}
}
const SIZES={float:4,byte:1,ubyte:1,short:2,ushort:2};
class Shape{
constructor(gpu,{layout,data,index=null,moving=false,each=null,mode='tris',room=0}){Object.assign(this,{gpu,layout,data,index,moving,each,mode,room});this.count=index?index.length:0;gpu.keep(this)}
make(){
const gl=this.gpu.gl,put=(layout,step)=>{
const types={float:gl.FLOAT,byte:gl.BYTE,ubyte:gl.UNSIGNED_BYTE,short:gl.SHORT,ushort:gl.UNSIGNED_SHORT},stride=layout.reduce((s,l)=>s+l[1]*SIZES[l[2]],0);let at=0;
for(const [place,n,type,norm,whole] of layout){gl.enableVertexAttribArray(place);if(whole)gl.vertexAttribIPointer(place,n,types[type],stride,at);else gl.vertexAttribPointer(place,n,types[type],!!norm,stride,at);if(step)gl.vertexAttribDivisor(place,step);at+=n*SIZES[type]}
return stride;
};
this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);this.vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.vb);
if(this.data)gl.bufferData(gl.ARRAY_BUFFER,this.data,this.moving?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);else gl.bufferData(gl.ARRAY_BUFFER,this.room,gl.DYNAMIC_DRAW);
this.stride=put(this.layout,0);if(!this.index)this.count=this.data?this.data.byteLength/this.stride:0;
if(this.index){this.ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,this.index,gl.STATIC_DRAW)}
if(this.each){this.eb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.eb);gl.bufferData(gl.ARRAY_BUFFER,this.each.room,gl.DYNAMIC_DRAW);put(this.each.layout,1)}
gl.bindVertexArray(null);
}
fill(array,n=array.length){const gl=this.gpu.gl;gl.bindBuffer(gl.ARRAY_BUFFER,this.vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,array,0,n)}
fillEach(array,n=array.length){const gl=this.gpu.gl;gl.bindBuffer(gl.ARRAY_BUFFER,this.eb);gl.bufferSubData(gl.ARRAY_BUFFER,0,array,0,n)}
draw(count=this.count,from=0,copies=0){
if(!count)return;const gl=this.gpu.gl,mode=this.mode==='strip'?gl.TRIANGLE_STRIP:gl.TRIANGLES;gl.bindVertexArray(this.vao);this.gpu.calls++;this.gpu.tris+=count/3*(copies||1);
if(this.index){const big=this.index.BYTES_PER_ELEMENT===4,type=big?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,at=from*(big?4:2);if(copies)gl.drawElementsInstanced(mode,count,type,at,copies);else gl.drawElements(mode,count,type,at)}
else if(copies)gl.drawArraysInstanced(mode,from,count,copies);else gl.drawArrays(mode,from,count);
}
free(){const gl=this.gpu.gl;gl.deleteVertexArray(this.vao);for(const b of [this.vb,this.ib,this.eb])if(b)gl.deleteBuffer(b)}
}
class Texture{
constructor(gpu,o){this.gpu=gpu;Object.assign(this,{kind:'2d',w:1,h:1,d:1,repeat:false,mips:true,smooth:true,srgb:false,aniso:true,source:null},o);const gl=gpu.gl;this.target={array:gl.TEXTURE_2D_ARRAY,'3d':gl.TEXTURE_3D,cube:gl.TEXTURE_CUBE_MAP}[this.kind]||gl.TEXTURE_2D;gpu.keep(this)}
make(){
const gl=this.gpu.gl,t=this.target,wrap=this.repeat?gl.REPEAT:gl.CLAMP_TO_EDGE;this.id=gl.createTexture();gl.bindTexture(t,this.id);this.levels=this.mips?Math.floor(Math.log2(Math.max(this.w,this.h)))+1:1;
const inside=this.kind==='depth'?gl.DEPTH_COMPONENT24:this.srgb?gl.SRGB8_ALPHA8:gl.RGBA8;
if(this.kind==='array'||this.kind==='3d')gl.texStorage3D(t,this.levels,inside,this.w,this.h,this.d);else gl.texStorage2D(t,this.levels,inside,this.w,this.h);
gl.texParameteri(t,gl.TEXTURE_WRAP_S,wrap);gl.texParameteri(t,gl.TEXTURE_WRAP_T,wrap);if(this.kind==='3d')gl.texParameteri(t,gl.TEXTURE_WRAP_R,wrap);
gl.texParameteri(t,gl.TEXTURE_MAG_FILTER,this.smooth?gl.LINEAR:gl.NEAREST);gl.texParameteri(t,gl.TEXTURE_MIN_FILTER,this.mips?gl.LINEAR_MIPMAP_LINEAR:this.smooth?gl.LINEAR:gl.NEAREST);
if(this.kind==='depth'){gl.texParameteri(t,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(t,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL)}
if(this.aniso&&this.mips&&this.gpu.aniso&&this.kind!=='3d'&&this.kind!=='cube')gl.texParameterf(t,this.gpu.aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,this.gpu.maxAniso));
if(this.source)this.put(this.source);
}
put(source){
const gl=this.gpu.gl,t=this.target;this.source=source;gl.bindTexture(t,this.id);
if(this.kind==='array')source.forEach((s,i)=>s&&(s.data||s.BYTES_PER_ELEMENT?gl.texSubImage3D(t,0,0,0,i,this.w,this.h,1,gl.RGBA,gl.UNSIGNED_BYTE,s.data||s):gl.texSubImage3D(t,0,0,0,i,this.w,this.h,1,gl.RGBA,gl.UNSIGNED_BYTE,s)));
else if(this.kind==='3d')gl.texSubImage3D(t,0,0,0,0,this.w,this.h,this.d,gl.RGBA,gl.UNSIGNED_BYTE,source);
else if(source.BYTES_PER_ELEMENT)gl.texSubImage2D(t,0,0,0,this.w,this.h,gl.RGBA,gl.UNSIGNED_BYTE,source);
else gl.texSubImage2D(t,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,source);
if(this.mips)gl.generateMipmap(t);return this;
}
mip(){const gl=this.gpu.gl;gl.bindTexture(this.target,this.id);gl.generateMipmap(this.target)}
free(){this.gpu.gl.deleteTexture(this.id)}
}
class Target{
constructor(gpu,{color=null,depth=null,w,h}){Object.assign(this,{gpu,color,depth,w,h});gpu.keep(this)}
make(){
const gl=this.gpu.gl;this.id=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.id);
if(this.depth)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,this.depth.id,0);
else{this.rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,this.rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,this.w,this.h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,this.rb)}
if(this.color&&this.color.kind!=='cube')gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.color.id,0);
if(!this.color){gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)}
gl.bindFramebuffer(gl.FRAMEBUFFER,null);
}
begin(face=-1){const gl=this.gpu.gl;gl.bindFramebuffer(gl.FRAMEBUFFER,this.id);if(face>=0)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_CUBE_MAP_POSITIVE_X+face,this.color.id,0);gl.viewport(0,0,this.w,this.h)}
end(){const gl=this.gpu.gl;gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
free(){const gl=this.gpu.gl;gl.deleteFramebuffer(this.id);if(this.rb)gl.deleteRenderbuffer(this.rb)}
}
return {GPU,Program,Shape,Target,Texture}});
def('math.js',()=>{
const TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const part=(a,b,v)=>clamp((v-a)/(b-a),0,1);
const deg=a=>a*Math.PI/180;
const wrap=a=>{a=(a+Math.PI)%TAU;return a<0?a+Math.PI:a-Math.PI};
const ease={
in:t=>t*t,out:t=>1-(1-t)*(1-t),both:t=>t*t*(3-2*t),
back:t=>1+2.7*(t-1)**3+1.7*(t-1)**2,
bounce:t=>{const n=7.5625,d=2.75;return t<1/d?n*t*t:t<2/d?n*(t-=1.5/d)*t+.75:t<2.5/d?n*(t-=2.25/d)*t+.9375:n*(t-=2.625/d)*t+.984375},
spring:t=>1-Math.exp(-6*t)*Math.cos(14*t)
};
function random(seed){
let a=seed>>>0;const next=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
next.range=(lo,hi)=>lo+(hi-lo)*next();next.int=n=>Math.floor(next()*n);next.pick=l=>l[next.int(l.length)];
next.shuffle=l=>{for(let i=l.length-1;i>0;i--){const j=next.int(i+1);[l[i],l[j]]=[l[j],l[i]]}return l};
next.bell=()=>{const u=1-next(),v=next();return Math.sqrt(-2*Math.log(u))*Math.cos(TAU*v)};
return next;
}
const newSeed=()=>Math.floor(Math.random()*4294967296)>>>0;
function hash(text){let h=2166136261;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const size=a=>Math.hypot(a[0],a[1],a[2]),unit=a=>{const l=size(a)||1;return [a[0]/l,a[1]/l,a[2]/l]},blend=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
const M4={
one:()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),
mul(a,b,o=new Float32Array(16)){
for(let c=0;c<16;c+=4){const x=b[c],y=b[c+1],z=b[c+2],w=b[c+3];for(let r=0;r<4;r++)o[c+r]=a[r]*x+a[r+4]*y+a[r+8]*z+a[r+12]*w}
return o;
},
set(o,x,y,z,q,sx=1,sy=sx,sz=sx){
const [a,b,c,w]=q,x2=a+a,y2=b+b,z2=c+c,xx=a*x2,xy=a*y2,xz=a*z2,yy=b*y2,yz=b*z2,zz=c*z2,wx=w*x2,wy=w*y2,wz=w*z2;
o[0]=(1-yy-zz)*sx;o[1]=(xy+wz)*sx;o[2]=(xz-wy)*sx;o[3]=0;o[4]=(xy-wz)*sy;o[5]=(1-xx-zz)*sy;o[6]=(yz+wx)*sy;o[7]=0;
o[8]=(xz+wy)*sz;o[9]=(yz-wx)*sz;o[10]=(1-xx-yy)*sz;o[11]=0;o[12]=x;o[13]=y;o[14]=z;o[15]=1;return o;
},
view(o,eye,at,up=[0,1,0]){
const f=unit(sub(at,eye)),s=unit(cross(f,up)),u=cross(s,f);
o[0]=s[0];o[1]=u[0];o[2]=-f[0];o[3]=0;o[4]=s[1];o[5]=u[1];o[6]=-f[1];o[7]=0;o[8]=s[2];o[9]=u[2];o[10]=-f[2];o[11]=0;
o[12]=-dot(s,eye);o[13]=-dot(u,eye);o[14]=dot(f,eye);o[15]=1;return o;
},
lens(o,fov,aspect,near,far,shiftX=0,shiftY=0){
const f=1/Math.tan(fov/2);o.fill(0);o[0]=f/aspect;o[5]=f;o[8]=shiftX;o[9]=shiftY;o[10]=(far+near)/(near-far);o[11]=-1;o[14]=2*far*near/(near-far);return o;
},
flat(o,l,r,b,t,n,f){o.fill(0);o[0]=2/(r-l);o[5]=2/(t-b);o[10]=-2/(f-n);o[12]=-(r+l)/(r-l);o[13]=-(t+b)/(t-b);o[14]=-(f+n)/(f-n);o[15]=1;return o},
flip(m,o=new Float32Array(16)){
const a=m[0],b=m[1],c=m[2],d=m[3],e=m[4],f=m[5],g=m[6],h=m[7],i=m[8],j=m[9],k=m[10],l=m[11],p=m[12],q=m[13],r=m[14],s=m[15];
const A=a*f-b*e,B=a*g-c*e,C=a*h-d*e,D=b*g-c*f,E=b*h-d*f,F=c*h-d*g,G=i*q-j*p,H=i*r-k*p,I=i*s-l*p,J=j*r-k*q,K=j*s-l*q,L=k*s-l*r;
let t=A*L-B*K+C*J+D*I-E*H+F*G;if(!t)return o;t=1/t;
o[0]=(f*L-g*K+h*J)*t;o[1]=(c*K-b*L-d*J)*t;o[2]=(q*F-r*E+s*D)*t;o[3]=(k*E-j*F-l*D)*t;o[4]=(g*I-e*L-h*H)*t;o[5]=(a*L-c*I+d*H)*t;o[6]=(r*C-p*F-s*B)*t;o[7]=(i*F-k*C+l*B)*t;
o[8]=(e*K-f*I+h*G)*t;o[9]=(b*I-a*K-d*G)*t;o[10]=(p*E-q*C+s*A)*t;o[11]=(j*C-i*E-l*A)*t;o[12]=(f*H-e*J-g*G)*t;o[13]=(a*J-b*H+c*G)*t;o[14]=(q*B-p*D-r*A)*t;o[15]=(i*D-j*B+k*A)*t;return o;
},
point:(m,p,w=1)=>{const [x,y,z]=p,k=(m[3]*x+m[7]*y+m[11]*z+m[15]*w)||1;return [(m[0]*x+m[4]*y+m[8]*z+m[12]*w)/k,(m[1]*x+m[5]*y+m[9]*z+m[13]*w)/k,(m[2]*x+m[6]*y+m[10]*z+m[14]*w)/k,k]}
};
const Q={
one:()=>[0,0,0,1],
axis(ax,ay,az,a){const l=Math.hypot(ax,ay,az)||1,s=Math.sin(a/2)/l;return [ax*s,ay*s,az*s,Math.cos(a/2)]},
mul:(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],
euler:(x,y,z)=>Q.mul(Q.mul(Q.axis(0,1,0,y),Q.axis(1,0,0,x)),Q.axis(0,0,1,z)),
spin:(q,v)=>{const [x,y,z,w]=q,tx=2*(y*v[2]-z*v[1]),ty=2*(z*v[0]-x*v[2]),tz=2*(x*v[1]-y*v[0]);return [v[0]+w*tx+y*tz-z*ty,v[1]+w*ty+z*tx-x*tz,v[2]+w*tz+x*ty-y*tx]},
between(a,b){a=unit(a);b=unit(b);const d=dot(a,b);if(d<-.99999){const c=Math.abs(a[0])<.9?[1,0,0]:[0,1,0],x=unit(cross(a,c));return [x[0],x[1],x[2],0]}const c=cross(a,b),w=1+d,l=Math.hypot(c[0],c[1],c[2],w);return [c[0]/l,c[1]/l,c[2]/l,w/l]},
blend(a,b,t){let d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3];const s=d<0?-1:1,q=[mix(a[0],b[0]*s,t),mix(a[1],b[1]*s,t),mix(a[2],b[2]*s,t),mix(a[3],b[3]*s,t)],l=Math.hypot(...q)||1;return [q[0]/l,q[1]/l,q[2]/l,q[3]/l]}
};
function track(keys,t,how=ease.both){
if(t<=keys[0][0])return keys[0].slice(1);const last=keys[keys.length-1];if(t>=last[0])return last.slice(1);
let i=1;while(keys[i][0]<t)i++;const a=keys[i-1],b=keys[i],k=how((t-a[0])/(b[0]-a[0]));return a.slice(1).map((v,n)=>mix(v,b[n+1],k));
}
const curve=(p0,v0,p1,v1,d,t)=>{const s=clamp(t/d,0,1),s2=s*s,s3=s2*s;return (2*s3-3*s2+1)*p0+(s3-2*s2+s)*d*v0+(3*s2-2*s3)*p1+(s3-s2)*d*v1};
return {M4,Q,TAU,add,blend,clamp,cross,curve,deg,dot,ease,hash,mix,mul,newSeed,part,random,size,smooth,sub,track,unit,wrap}});
def('mesh.js',()=>{
const {Q,TAU,clamp,cross,dot,sub,unit,size,mix}=$('math.js');
const LAYERS={plain:1,wood:1.1,planks:2,brick:1.2,concrete:2.4,tile:.9,brushed:.5,leather:.5,velvet:.35,plaster:2,stone:2.4,ribs:.8,plate:.6,windows:12,carbon:.09,marble:1.4,rust:1.6,carpet:1.2};
const NAMES=Object.keys(LAYERS),SIGN=255;
const layerOf=name=>name==='sign'?SIGN:Math.max(0,NAMES.indexOf(name));
const hex=c=>{if(typeof c!=='string')return c;const n=parseInt(c.slice(1),16);return [n>>16&255,n>>8&255,n&255]};
const LAYOUT=[[0,3,'float'],[1,4,'byte',true],[2,4,'ubyte',true],[3,4,'ubyte'],[4,2,'float'],[5,4,'ubyte',true]],BYTES=36;
class Mesh{
constructor({cut=.7}={}){
this.pos=[];this.nor=[];this.col=[];this.mat=[];this.uv=[];this.tri=[];this.bones=null;this.cut=cut;this.stack=[];
this.q=[0,0,0,1];this.t=[0,0,0];this.s=[1,1,1];this.now={c:[200,200,200],g:0,r:.7,m:0,t:0,w:1,f:0,b:0};
}
get count(){return this.pos.length/3}
move(x,y,z){const p=Q.spin(this.q,[x*this.s[0],y*this.s[1],z*this.s[2]]);this.t=[this.t[0]+p[0],this.t[1]+p[1],this.t[2]+p[2]];return this}
turn(x,y,z){this.q=Q.mul(this.q,Q.euler(x,y,z));return this}
scale(x,y=x,z=x){this.s=[this.s[0]*x,this.s[1]*y,this.s[2]*z];return this}
in(fn,x=0,y=0,z=0,rx=0,ry=0,rz=0){this.stack.push([this.q,this.t,this.s,this.now]);this.now={...this.now};if(x||y||z)this.move(x,y,z);if(rx||ry||rz)this.turn(rx,ry,rz);fn(this);[this.q,this.t,this.s,this.now]=this.stack.pop();return this}
use(c,o={}){const n=this.now={...this.now,g:0,m:0,r:.7,t:0,w:1,f:0,...o,c:hex(c)};if(typeof n.t==='string')n.t=layerOf(n.t);return this}
vert(x,y,z,nx,ny,nz,u=0,v=0){
const s=this.s,p=Q.spin(this.q,[x*s[0],y*s[1],z*s[2]]),n=unit(Q.spin(this.q,[nx/s[0],ny/s[1],nz/s[2]])),o=this.now,k=o.t===SIGN?1:1/(LAYERS[NAMES[o.t]]*o.w);
this.pos.push(p[0]+this.t[0],p[1]+this.t[1],p[2]+this.t[2]);this.nor.push(n[0],n[1],n[2]);this.col.push(o.c[0],o.c[1],o.c[2],clamp(o.g/4*255,0,255));
this.mat.push(clamp(o.r,0,1)*255,clamp(o.m,0,1)*255,o.t,o.f);this.uv.push(u*k,v*k);if(this.bones)this.bones.push(o.b);return this.count-1;
}
face(a,b,c){const flip=this.s[0]*this.s[1]*this.s[2]<0;if(flip)this.tri.push(a,c,b);else this.tri.push(a,b,c)}
quad(a,b,c,d,{uv=null,cut=this.cut,n=null,turn=false}={}){
const e1=sub(b,a),e2=sub(d,a),lu=Math.max(size(e1),size(sub(c,d))),lv=Math.max(size(e2),size(sub(c,b))),nn=n||unit(cross(size(e1)>1e-9?e1:sub(c,d),size(e2)>1e-9?e2:sub(c,b)));
const S=Math.max(...this.s.map(Math.abs)),nu=Math.max(1,Math.ceil(lu*S/cut-1e-6)),nv=Math.max(1,Math.ceil(lv*S/cut-1e-6)),at=this.count;
for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
const s=i/nu,t=j/nv,p=[0,1,2].map(k=>mix(mix(a[k],b[k],s),mix(d[k],c[k],s),t));
const U=uv?mix(uv[0],uv[2],s):s*lu*S,V=uv?mix(uv[3],uv[1],t):t*lv*S;this.vert(p[0],p[1],p[2],nn[0],nn[1],nn[2],turn?V:U,turn?U:V);
}
for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const k=at+j*(nu+1)+i;this.face(k,k+1,k+nu+2);this.face(k,k+nu+2,k+nu+1)}
return this;
}
box(x,y,z,w,h,d,{bevel=0,skip='',uv=null,cut,turn=false}={}){
const a=x-w/2,b=x+w/2,c=y,e=y+h,f=z-d/2,g=z+d/2,k=Math.min(bevel,w/2.01,h/2.01,d/2.01),o=(face,extra)=>({cut:cut||this.cut,turn,uv:uv&&uv[face],...extra}),no=s=>skip.includes(s);
if(!no('+z'))this.quad([a+k,c+k,g],[b-k,c+k,g],[b-k,e-k,g],[a+k,e-k,g],o('+z'));
if(!no('-z'))this.quad([b-k,c+k,f],[a+k,c+k,f],[a+k,e-k,f],[b-k,e-k,f],o('-z'));
if(!no('+x'))this.quad([b,c+k,g-k],[b,c+k,f+k],[b,e-k,f+k],[b,e-k,g-k],o('+x'));
if(!no('-x'))this.quad([a,c+k,f+k],[a,c+k,g-k],[a,e-k,g-k],[a,e-k,f+k],o('-x'));
if(!no('+y'))this.quad([a+k,e,g-k],[b-k,e,g-k],[b-k,e,f+k],[a+k,e,f+k],o('+y'));
if(!no('-y'))this.quad([a+k,c,f+k],[b-k,c,f+k],[b-k,c,g-k],[a+k,c,g-k],o('-y'));
if(k>0){
const r=Math.SQRT1_2,E=(p,q,s,t,n)=>this.quad(p,q,s,t,{n,cut:9});
for(const [sx,X] of [[1,b],[-1,a]])for(const [sz,Z] of [[1,g],[-1,f]]){const p=[X-sx*k,c+k,Z],q=[X,c+k,Z-sz*k],s=[X,e-k,Z-sz*k],t=[X-sx*k,e-k,Z],n=[sx*r,0,sz*r];sx*sz>0?E(p,q,s,t,n):E(q,p,t,s,n)}
for(const [sy,Y] of [[1,e],[-1,c]]){
if(no(sy>0?'+y':'-y'))continue;
for(const [sz,Z] of [[1,g],[-1,f]]){const p=[a+k,Y-sy*k,Z],q=[b-k,Y-sy*k,Z],s=[b-k,Y,Z-sz*k],t=[a+k,Y,Z-sz*k],n=[0,sy*r,sz*r];sy*sz>0?E(p,q,s,t,n):E(q,p,t,s,n)}
for(const [sx,X] of [[1,b],[-1,a]]){const p=[X,Y-sy*k,g-k],q=[X,Y-sy*k,f+k],s=[X-sx*k,Y,f+k],t=[X-sx*k,Y,g-k],n=[sx*r,sy*r,0];sy*sx>0?E(p,q,s,t,n):E(q,p,t,s,n)}
for(const [sx,X] of [[1,b],[-1,a]])for(const [sz,Z] of [[1,g],[-1,f]]){const n=[sx*.577,sy*.577,sz*.577],i=this.vert(X,Y-sy*k,Z-sz*k,...n),j=this.vert(X-sx*k,Y,Z-sz*k,...n),l=this.vert(X-sx*k,Y-sy*k,Z,...n);sx*sy*sz>0?this.face(i,j,l):this.face(i,l,j)}
}
}
return this;
}
lathe(outline,{sides=20,from=0,arc=TAU,sharp=.77,wave=null}={}){
const seg=[];for(let i=0;i+1<outline.length;i++){const [r1,y1]=outline[i],[r2,y2]=outline[i+1],l=Math.hypot(r2-r1,y2-y1)||1;seg.push([(y2-y1)/l,-(r2-r1)/l,l])}
let along=0;const rows=[];
seg.forEach((s,i)=>{
const p=seg[i-1],q=seg[i+1],soft=(a,b)=>a&&b&&a[0]*b[0]+a[1]*b[1]>sharp?unit([a[0]+b[0],a[1]+b[1],0]):null,n0=soft(p,s)||s,n1=soft(s,q)||s;
rows.push([outline[i],n0,along]);along+=s[2];rows.push([outline[i+1],n1,along]);
});
const at=this.count,n=sides+1;
for(const [[r,y],nn,l] of rows)for(let k=0;k<n;k++){const a=from+arc*k/sides,c=Math.cos(a),s=Math.sin(a),R=wave?r*wave(a,y):r;this.vert(R*c,y,R*s,nn[0]*c,nn[1],nn[0]*s,arc*k/sides*Math.max(r,.05),l)}
for(let i=0;i<rows.length;i+=2)for(let k=0;k<sides;k++){const a=at+i*n+k,b=a+1,c=a+n,d=c+1;if(rows[i][0][0]>1e-6)this.face(a,c,b);if(rows[i+1][0][0]>1e-6)this.face(b,c,d)}
return this;
}
rod(a,b,r1,r2=r1,{sides=12,caps=true}={}){
const d=sub(b,a),l=size(d);if(l<1e-6)return this;return this.in(()=>{this.q=Q.mul(this.q,Q.between([0,1,0],d));this.lathe([...(caps?[[0,0]]:[]),[r1,0],[r2,l],...(caps?[[0,l]]:[])],{sides})},a[0],a[1],a[2]);
}
ball(x,y,z,rx,ry=rx,rz=rx,{sides=16,rows=Math.max(4,Math.round(sides*.6)),from=0,to=1}={}){
return this.in(()=>{this.scale(rx,ry,rz);const o=[];for(let i=0;i<=rows;i++){const a=Math.PI*mix(from,to,i/rows);o.push([Math.max(0,Math.sin(a)),-Math.cos(a)])}this.lathe(o,{sides,sharp:-1})},x,y,z);
}
tube(points,radius,{sides=10,caps=true,closed=false,flat=1}={}){
const n=points.length,R=i=>Array.isArray(radius)?radius[i]:radius,dir=points.map((p,i)=>{const a=points[closed?(i-1+n)%n:Math.max(0,i-1)],b=points[closed?(i+1)%n:Math.min(n-1,i+1)];return unit(sub(b,a))});
let u=unit(cross(dir[0],Math.abs(dir[0][1])<.9?[0,1,0]:[1,0,0])),along=0;const at=this.count,N=sides+1,total=closed?n+1:n;
for(let k=0;k<total;k++){
const i=k%n,d=dir[i];if(k){along+=size(sub(points[i],points[(k-1)%n]));u=unit(sub(u,[d[0]*dot(u,d),d[1]*dot(u,d),d[2]*dot(u,d)]))}
const v=cross(d,u),r=R(i);for(let s=0;s<N;s++){const a=TAU*s/sides,c=Math.cos(a),e=Math.sin(a)*flat,x=u[0]*c+v[0]*e,y=u[1]*c+v[1]*e,z=u[2]*c+v[2]*e;this.vert(points[i][0]+x*r,points[i][1]+y*r,points[i][2]+z*r,x,y,z,a*r,along)}
}
for(let k=0;k<total-1;k++)for(let s=0;s<sides;s++){const a=at+k*N+s,b=a+1,c=a+N,d=c+1;this.face(a,b,c);this.face(b,d,c)}
if(caps&&!closed)for(const [k,sg] of [[0,-1],[n-1,1]]){const d=dir[k],c=this.vert(...points[k],d[0]*sg,d[1]*sg,d[2]*sg),first=this.count;for(let s=0;s<N;s++){const i=(at+k*N+s)*3;const l=this.pos.slice(i,i+3);this.pos.push(...l);this.nor.push(...this.nor.slice(c*3,c*3+3));this.col.push(...this.col.slice(c*4,c*4+4));this.mat.push(...this.mat.slice(c*4,c*4+4));this.uv.push(0,0);if(this.bones)this.bones.push(this.now.b)}
for(let s=0;s<sides;s++)sg>0?this.tri.push(c,first+s,first+s+1):this.tri.push(c,first+s+1,first+s)}
return this;
}
ring(x,y,z,R,r,{sides=24,tube=8,from=0,arc=TAU,rx=0,ry=0,rz=0}={}){const p=[],n=arc>=TAU-1e-6?sides:sides+1;for(let i=0;i<n;i++){const a=from+arc*i/sides;p.push([Math.cos(a)*R,0,Math.sin(a)*R])}return this.in(()=>this.tube(p,r,{sides:tube,closed:arc>=TAU-1e-6}),x,y,z,rx,ry,rz)}
prism(outline,y0,y1,{top=true,bottom=false,sides=true,smooth=false}={}){
let p=outline;if(area(p)<0)p=p.slice().reverse();                       // with z down the page, a positive area runs clockwise seen from above
const n=p.length;
if(sides){let u=0;for(let i=0;i<n;i++){const [ax,az]=p[i],[bx,bz]=p[(i+1)%n],l=Math.hypot(bx-ax,bz-az);if(l<1e-7)continue;
if(smooth){const N=(i0)=>{const a=p[(i0-1+n)%n],b=p[(i0+1)%n],d=[b[0]-a[0],b[1]-a[1]],q=Math.hypot(...d)||1;return [d[1]/q,0,-d[0]/q]},n0=N(i),n1=N((i+1)%n),k=this.vert(ax,y0,az,...n0,u,y0);this.vert(bx,y0,bz,...n1,u+l,y0);this.vert(bx,y1,bz,...n1,u+l,y1);this.vert(ax,y1,az,...n0,u,y1);this.face(k,k+2,k+1);this.face(k,k+3,k+2)}
else this.quad([bx,y0,bz],[ax,y0,az],[ax,y1,az],[bx,y1,bz]);u+=l}}
const cap=(y,up)=>{const at=this.count;for(const [x,z] of p)this.vert(x,y,z,0,up,0,x,z);for(const [a,b,c] of ears(p))up>0?this.face(at+a,at+c,at+b):this.face(at+a,at+b,at+c)};
if(top)cap(y1,1);if(bottom)cap(y0,-1);return this;
}
slab(outline,y0,y1,bevel=.005,{bottom=false}={}){
let p=outline;if(area(p)<0)p=p.slice().reverse();const n=p.length,dir=p.map((a,i)=>{const b=p[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[0]-a[0])/l,(b[1]-a[1])/l,l]});
const inner=p.map((a,i)=>{const d0=dir[(i-1+n)%n],d1=dir[i],k=bevel/Math.max(.35,1+d0[0]*d1[0]+d0[1]*d1[1]);return [a[0]-(d0[1]+d1[1])*k,a[1]+(d0[0]+d1[0])*k]});
const out=i=>[dir[i][1],-dir[i][0]],soft=(i,j)=>{const a=out(i),b=out(j);if(a[0]*b[0]+a[1]*b[1]<.8)return a;const s=[a[0]+b[0],a[1]+b[1]],l=Math.hypot(...s);return [s[0]/l,s[1]/l]},r=Math.SQRT1_2;let u=0;
for(let i=0;i<n;i++){
const j=(i+1)%n,a=p[i],b=p[j],c=inner[i],d=inner[j],na=soft(i,(i-1+n)%n),nb=soft(i,j),l=dir[i][2],parts=Math.max(1,Math.ceil(l/this.cut));if(l<1e-6)continue;
for(let k=0;k<parts;k++){
const s=k/parts,e=(k+1)/parts,A=[mix(a[0],b[0],s),mix(a[1],b[1],s)],B=[mix(a[0],b[0],e),mix(a[1],b[1],e)],C=[mix(c[0],d[0],s),mix(c[1],d[1],s)],D=[mix(c[0],d[0],e),mix(c[1],d[1],e)],N=q=>[mix(na[0],nb[0],q),mix(na[1],nb[1],q)],n0=N(s),n1=N(e),us=u+l*s,ue=u+l*e;
const v=[[A,y0,n0,0,us],[B,y0,n1,0,ue],[B,y1-bevel,n1,0,ue],[A,y1-bevel,n0,0,us],[A,y1-bevel,n0,1,us],[B,y1-bevel,n1,1,ue],[D,y1,n1,1,ue],[C,y1,n0,1,us]].map(([q,y,m,up,w])=>this.vert(q[0],y,q[1],up?m[0]*r:m[0],up?r:0,up?m[1]*r:m[1],w,y));
this.face(v[0],v[2],v[1]);this.face(v[0],v[3],v[2]);this.face(v[4],v[6],v[5]);this.face(v[4],v[7],v[6]);
}
u+=l;
}
const cap=(q,y,up)=>{const at=this.count;for(const [x,z] of q)this.vert(x,y,z,0,up,0,x,z);for(const [a,b,c] of ears(q))up>0?this.face(at+a,at+c,at+b):this.face(at+a,at+b,at+c)};
cap(inner,y1,1);if(bottom)cap(p,y0,-1);return this;
}
sheet(at,nu,nv,{both=false,uv=null,flip=false}={}){
const start=this.count,e=1e-3,su=size(sub(at(1,.5),at(0,.5)))||1,sv=size(sub(at(.5,1),at(.5,0)))||1;
for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
const u=i/nu,v=j/nv,p=at(u,v),a=at(Math.max(0,u-e),v),b=at(Math.min(1,u+e),v),c=at(u,Math.max(0,v-e)),d=at(u,Math.min(1,v+e));let n=unit(cross(sub(b,a),sub(d,c)));if(flip)n=[-n[0],-n[1],-n[2]];
this.vert(p[0],p[1],p[2],n[0],n[1],n[2],uv?mix(uv[0],uv[2],u):u*su,uv?mix(uv[3],uv[1],v):v*sv);
}
for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const k=start+j*(nu+1)+i,l=k+nu+1;if(flip){this.face(k,l+1,k+1);this.face(k,l,l+1)}else{this.face(k,k+1,l+1);this.face(k,l+1,l)}}
if(both)return this.sheet(at,nu,nv,{uv,flip:!flip});return this;
}
add(o){const k=this.count;for(const a of ['pos','nor','col','mat','uv'])for(const v of o[a])this[a].push(v);for(const i of o.tri)this.tri.push(i+k);return this}
pack(light=null){
const n=this.count,buf=new ArrayBuffer(n*BYTES),f=new Float32Array(buf),b=new Int8Array(buf),u=new Uint8Array(buf);
for(let i=0;i<n;i++){
const k=i*9,o=i*BYTES;f[k]=this.pos[i*3];f[k+1]=this.pos[i*3+1];f[k+2]=this.pos[i*3+2];
for(let j=0;j<3;j++)b[o+12+j]=Math.round(clamp(this.nor[i*3+j],-1,1)*127);if(this.bones)b[o+15]=this.bones[i];
for(let j=0;j<4;j++){u[o+16+j]=this.col[i*4+j];u[o+20+j]=this.mat[i*4+j]}f[k+6]=this.uv[i*2];f[k+7]=this.uv[i*2+1];
for(let j=0;j<3;j++)u[o+32+j]=light?light[i*3+j]:128;u[o+35]=255;
}
return {layout:LAYOUT,data:new Uint8Array(buf),index:n<65536?new Uint16Array(this.tri):new Uint32Array(this.tri)};
}
}
const area=p=>{let a=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];a+=p[i][0]*q[1]-q[0]*p[i][1]}return a/2};
function ears(p){
const n=p.length,left=[...Array(n).keys()],out=[],sg=Math.sign(area(p))||1,turn=(a,b,c)=>((p[b][0]-p[a][0])*(p[c][1]-p[a][1])-(p[b][1]-p[a][1])*(p[c][0]-p[a][0]))*sg;
let guard=n*n+10;
while(left.length>3&&guard-->0){
let cut=-1;
for(let i=0;i<left.length;i++){
const a=left[(i-1+left.length)%left.length],b=left[i],c=left[(i+1)%left.length];if(turn(a,b,c)<=1e-12)continue;
let ok=true;for(const k of left){if(k===a||k===b||k===c)continue;if(turn(a,b,k)>-1e-12&&turn(b,c,k)>-1e-12&&turn(c,a,k)>-1e-12){const same=[a,b,c].some(q=>Math.hypot(p[q][0]-p[k][0],p[q][1]-p[k][1])<1e-9);if(!same){ok=false;break}}}
if(ok){cut=i;out.push(sg>0?[a,b,c]:[a,c,b]);break}
}
if(cut<0)cut=left.findIndex((b,i)=>Math.abs(turn(left[(i-1+left.length)%left.length],b,left[(i+1)%left.length]))<1e-10);
if(cut<0)break;left.splice(cut,1);
}
if(left.length===3)out.push(sg>0?[left[0],left[1],left[2]]:[left[0],left[2],left[1]]);
return out;
}
const circle=(r,n,x=0,z=0,from=0,arc=TAU)=>Array.from({length:arc>=TAU-1e-6?n:n+1},(_,i)=>{const a=from+arc*i/n;return [x+Math.cos(a)*r,z+Math.sin(a)*r]});
return {BYTES,LAYERS,LAYOUT,Mesh,circle,ears,hex,layerOf}});
def('table.js',()=>{
const {TABLE,PHYSICS}=$('data.js');
const {deg,random}=$('math.js');
const R=PHYSICS.ballRadius,HX=TABLE.length/2,HZ=TABLE.width/2,HEAD=-HX/2,FOOT=HX/2;
const A=TABLE.cornerMouth/Math.SQRT2,S=TABLE.sideMouth/2;
const corner=(sx,sz,name)=>{const a=Math.SQRT1_2,ax=sx*a,az=sz*a,m=TABLE.cornerMouth/2,out=TABLE.cornerShelf+TABLE.cornerHole-m;
return {name,side:false,ax,az,mx:sx*HX-ax*m,mz:sz*HZ-az*m,mouth:TABLE.cornerMouth,x:sx*HX+ax*out,z:sz*HZ+az*out,r:TABLE.cornerHole}};
const middle=(sz,name)=>({name,side:true,ax:0,az:sz,mx:0,mz:sz*HZ,mouth:TABLE.sideMouth,x:0,z:sz*(HZ+TABLE.sideShelf+TABLE.sideHole),r:TABLE.sideHole});
const POCKETS=[corner(-1,-1,'top left'),middle(-1,'top middle'),corner(1,-1,'top right'),corner(1,1,'bottom right'),middle(1,'bottom middle'),corner(-1,1,'bottom left')];
const noses=[[-HX+A,-HZ,-S,-HZ],[S,-HZ,HX-A,-HZ],[HX,-HZ+A,HX,HZ-A],[HX-A,HZ,S,HZ],[-S,HZ,-HX+A,HZ],[-HX,HZ-A,-HX,-HZ+A]];
const SIDE_OF=[0,0,1,2,2,3];      // which side of the table a cushion belongs to
const WALLS=[],TIPS=[],RAILS=[];
noses.forEach(([px,pz,qx,qz],rail)=>{
const l=Math.hypot(qx-px,qz-pz),tx=(qx-px)/l,tz=(qz-pz)/l,nx=-tz,nz=tx,from=rail,to=(rail+1)%6,rt=TABLE.tipRound;
const end=(x,z,dir,pocket)=>{
const cut=deg(POCKETS[pocket].side?TABLE.sideCut:TABLE.cornerCut),c=Math.cos(cut),s=Math.sin(cut),back=rt*Math.tan(cut/2),len=TABLE.cushion/s;
const fx=dir*tx*c-nx*s,fz=dir*tz*c-nz*s,wx=nx*c+dir*tx*s,wz=nz*c+dir*tz*s;
WALLS.push({ax:x+fx*back,az:z+fz*back,tx:fx,tz:fz,nx:wx,nz:wz,len:len-back,rail,jaw:pocket});
TIPS.push({x:x-dir*tx*back-nx*rt,z:z-dir*tz*back-nz*rt,r:rt,rail,jaw:pocket});
return {x,z,fx,fz,len,back};
};
const a=end(px,pz,-1,from),b=end(qx,qz,1,to);
WALLS.push({ax:px+tx*a.back,az:pz+tz*a.back,tx,tz,nx,nz,len:l-a.back-b.back,rail,jaw:-1});
RAILS.push({rail,px,pz,qx,qz,tx,tz,nx,nz,l,a,b,from,to});
});
const railPoint=(rail,at)=>{const r=RAILS[rail];return [r.px+r.tx*r.l*at,r.pz+r.tz*r.l*at]};
function rack(seed){
const rnd=random(seed),solids=rnd.shuffle([1,2,3,4,5,6,7]),stripes=rnd.shuffle([9,10,11,12,13,14,15]),order=new Array(15).fill(0),left=rnd()<.5;
order[4]=8;order[10]=(left?solids:stripes).pop();order[14]=(left?stripes:solids).pop();const rest=rnd.shuffle([...solids,...stripes]);
for(let i=0;i<15;i++)if(!order[i])order[i]=rest.pop();
const gap=2*R+6e-5,spots=[];let k=0;
for(let row=0;row<5;row++)for(let i=0;i<=row;i++,k++)spots.push({id:order[k],x:FOOT+row*gap*Math.sqrt(.75)+rnd()*4e-5,z:(i-row/2)*gap+(rnd()-.5)*4e-5});
return spots;
}
function free(sim,x,z,{kitchen=false,ball=0,r=R}={}){
if(Math.abs(x)>HX-r||Math.abs(z)>HZ-r||(kitchen&&x>HEAD+1e-6))return false;
for(const p of POCKETS)if((x-p.mx)*p.ax+(z-p.mz)*p.az>-.004&&Math.hypot(x-p.mx,z-p.mz)<p.mouth)return false;
for(const t of TIPS)if(Math.hypot(x-t.x,z-t.z)<r+t.r)return false;
for(let i=0;i<16;i++)if(i!==ball&&(sim.state[i]===1||sim.state[i]===2)){const d=2*Math.sqrt(sim.r[i]*r);if(Math.hypot(x-sim.x[i],z-sim.z[i])<d+2e-4)return false}
return true;
}
function nearestFree(sim,x,z,opt={}){
if(free(sim,x,z,opt))return [x,z];
for(let d=.004;d<1.6;d+=.004)for(let k=0,n=Math.max(8,Math.round(d*500));k<n;k++){const a=k/n*Math.PI*2,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;if(free(sim,px,pz,opt))return [px,pz]}
return [HEAD,0];
}
function respot(sim,ball){for(let x=FOOT;x<HX-R;x+=.001)if(free(sim,x,0,{ball}))return [x,0];for(let x=FOOT;x>-HX+R;x-=.001)if(free(sim,x,0,{ball}))return [x,0];return nearestFree(sim,FOOT,0,{ball})}
return {FOOT,HEAD,HX,HZ,POCKETS,R,RAILS,SIDE_OF,TIPS,WALLS,free,nearestFree,rack,railPoint,respot}});
def('physics.js',()=>{
const {PHYSICS:P,TABLE}=$('data.js');
const {clamp}=$('math.js');
const {WALLS,TIPS,POCKETS,HX,HZ,R}=$('table.js');
const OFF=0,STILL=1,MOVING=2,FALLING=3,POTTED=4;
const NEAR=2.5e-4,HARD=4.4e9,NOSE=TABLE.noseHeight,CALM=Math.round(P.calmTime/P.step),DEEP=-.2;
const reach=r=>{const d=clamp((NOSE-r)/r,-.7,.7);return r*Math.sqrt(1-d*d)};
const cueSpeed=power=>P.slowest+(P.fastest-P.slowest)*clamp(power,0,1)**P.curve;
class Sim{
constructor(){
const f=()=>new Float64Array(16);
this.x=f();this.y=f();this.z=f();this.vx=f();this.vy=f();this.vz=f();this.wx=f();this.wy=f();this.wz=f();
this.r=f().fill(R);this.m=f().fill(P.ballMass);this.wall=f().fill(reach(R));
this.q=new Float64Array(64);for(let i=0;i<16;i++)this.q[i*4+3]=1;
this.state=new Uint8Array(16);this.calm=new Uint8Array(16);this.hole=new Int8Array(16).fill(-1);
this.time=0;this.log=[];this.fx=null;this.lite=false;this.stuck=0;
}
copy(o){
for(const k of ['x','y','z','vx','vy','vz','wx','wy','wz','r','m','wall','state','calm','hole'])this[k].set(o[k]);
if(!this.lite)this.q.set(o.q);this.time=o.time;this.log=[];this.fx=o.fx?o.fx.copy(this):null;this.stuck=0;return this;
}
size(i,r){this.r[i]=r;this.m[i]=P.ballMass*(r/R)**3;this.wall[i]=reach(r);if(this.state[i]===STILL)this.y[i]=r}
put(i,x,z){this.x[i]=x;this.z[i]=z;this.y[i]=this.r[i];this.vx[i]=this.vy[i]=this.vz[i]=this.wx[i]=this.wy[i]=this.wz[i]=0;this.state[i]=STILL;this.hole[i]=-1;this.calm[i]=0}
take(i){this.state[i]=OFF;this.vx[i]=this.vz[i]=this.vy[i]=0}
on(i){return this.state[i]===STILL||this.state[i]===MOVING}
get busy(){for(let i=0;i<16;i++)if(this.state[i]===MOVING||this.state[i]===FALLING)return true;return !!(this.fx&&this.fx.busy&&this.fx.busy(this))}
note(type,t,a,b,v){this.log.push({type,t,a,b,v,x:this.x[a],z:this.z[a]})}
strike(angle,speed,side=0,up=0){
const l=Math.hypot(side,up);if(l>P.tipLimit){side*=P.tipLimit/l;up*=P.tipLimit/l}
const v=2*speed/(1+P.ballMass/P.cueMass+2.5*(side*side+up*up)),dx=Math.cos(angle),dz=Math.sin(angle),w=2.5*v/this.r[0];
this.time=0;this.log=[];this.stuck=0;this.vx[0]=v*dx;this.vz[0]=v*dz;this.wx[0]=w*up*dz;this.wz[0]=-w*up*dx;this.wy[0]=w*side;this.state[0]=MOVING;this.calm[0]=0;
if(this.fx&&this.fx.struck)this.fx.struck(this);this.note('cue',0,0,-1,v);
}
step(){
const dt=P.step,{x,z,vx,vz,state,fx}=this;let left=dt,guard=0;
if(fx&&fx.before)fx.before(this,dt);
const walls=fx&&fx.walls?fx.walls:NONE;
while(left>1e-12&&guard++<400){
let best=left,kind=0,A=-1,B=null;
for(let i=0;i<16;i++){
const si=state[i];if(si!==STILL&&si!==MOVING)continue;
const xi=x[i],zi=z[i],vxi=vx[i],vzi=vz[i];
for(let j=i+1;j<16;j++){
const sj=state[j];if(sj!==MOVING&&(si!==MOVING||sj!==STILL))continue;
const dx=x[j]-xi,dz=z[j]-zi,ux=vx[j]-vxi,uz=vz[j]-vzi,b=dx*ux+dz*uz;if(b>=0)continue;
const rr=this.r[i]*this.r[j],c=dx*dx+dz*dz-4*rr,a=ux*ux+uz*uz;let t;
if(c<=1e-13){if(b>-1e-9)continue;t=0}else{const d=b*b-a*c;if(d<=0)continue;t=(-b-Math.sqrt(d))/a}
if(t<best){best=t;kind=1;A=i;B=j}
}
if(si!==MOVING)continue;
const w=this.wall[i];
if(Math.abs(xi)+Math.abs(vxi)*left>HX-w-1e-7||Math.abs(zi)+Math.abs(vzi)*left>HZ-w-1e-7){
for(const s of WALLS){
const vn=vxi*s.nx+vzi*s.nz;if(vn>=0)continue;
const px=xi-s.ax,pz=zi-s.az,d=px*s.nx+pz*s.nz-w;if(d<-w)continue;
const t=d>0?d/-vn:0;if(t>=best||(t===0&&vn>-1e-7))continue;
const k=(px+vxi*t)*s.tx+(pz+vzi*t)*s.tz;if(k<0||k>s.len)continue;
best=t;kind=2;A=i;B=s;
}
for(const s of TIPS){const t=hit(xi-s.x,zi-s.z,vxi,vzi,w+s.r);if(t<best){best=t;kind=3;A=i;B=s}}
for(let k=0;k<6;k++){
const h=POCKETS[k];if(fx&&fx.closed&&fx.closed[k])continue;
const px=xi-h.x,pz=zi-h.z,c=px*px+pz*pz-h.r*h.r;let t;
if(c<=0)t=0;else{const b=px*vxi+pz*vzi;if(b>=0)continue;const a=vxi*vxi+vzi*vzi,d=b*b-a*c;if(d<=0)continue;t=(-b-Math.sqrt(d))/a}
if(t<best){best=t;kind=4;A=i;B=k}
}
}
for(const s of walls){const vn=vxi*s.nx+vzi*s.nz;if(vn>=0)continue;const px=xi-s.ax,pz=zi-s.az,d=px*s.nx+pz*s.nz-w;if(d<-w*1.5)continue;const t=d>0?d/-vn:0;if(t>=best||(t===0&&vn>-1e-7))continue;const k=(px+vxi*t)*s.tx+(pz+vzi*t)*s.tz;if(k<-w||k>s.len+w)continue;best=t;kind=2;A=i;B=s}
if(fx&&fx.next){const e=fx.next(this,i,best);if(e){best=e.t;kind=5;A=i;B=e}}
}
if(best>0){for(let i=0;i<16;i++)if(state[i]===MOVING){x[i]+=vx[i]*best;z[i]+=vz[i]*best}if(fx&&fx.move)fx.move(best)}
left-=best;const now=this.time+dt-left;
if(kind===1)this.crash(A,B,now);
else if(kind===2)this.bounce(A,B.nx,B.nz,now,B,fx&&fx.wall?fx.wall(this,A,B,now):null);
else if(kind===3){const w=this.wall[A]+B.r;this.bounce(A,(x[A]-B.x)/w,(z[A]-B.z)/w,now,B)}
else if(kind===4){state[A]=FALLING;this.hole[A]=B;this.vy[A]=0;this.note('pot',now,A,B,Math.hypot(vx[A],vz[A]))}
else if(kind===5)fx.hit(this,A,B,now);
}
this.time+=dt;
for(let i=0;i<16;i++){if(state[i]===MOVING)this.cloth(i,dt);else if(state[i]===FALLING)this.fall(i,dt)}
if(fx&&fx.after)fx.after(this,dt);
}
cloth(i,dt){
const r=this.r[i],grip=this.fx&&this.fx.grip?this.fx.grip(this.x[i],this.z[i]):1,slide=P.slide*P.gravity*grip;
let vx=this.vx[i],vz=this.vz[i],wx=this.wx[i],wz=this.wz[i],left=dt;
const ux=vx+r*wz,uz=vz-r*wx,u=Math.hypot(ux,uz);
if(u>1e-7){
const end=u/(3.5*slide),t=Math.min(end,dt),k=slide*t/u;
vx-=ux*k;vz-=uz*k;wx+=2.5/r*uz*k;wz-=2.5/r*ux*k;left=dt-t;
}
if(left>0){const s=Math.hypot(vx,vz),loss=P.roll*P.gravity*grip*left,k=s<=loss?0:1-loss/s;vx*=k;vz*=k;wx=vz/r;wz=-vx/r}
const wy=this.wy[i],drop=P.spinLoss*(.4+.6*grip)*dt;this.wy[i]=Math.abs(wy)<=drop?0:wy-Math.sign(wy)*drop;
this.vx[i]=vx;this.vz[i]=vz;this.wx[i]=wx;this.wz[i]=wz;if(!this.lite)this.turn(i,dt);
if(Math.hypot(vx,vz)<P.calmSpeed&&Math.abs(this.wy[i])<P.calmSpin&&u<.02){if(++this.calm[i]>=CALM)this.rest(i)}else this.calm[i]=0;
}
rest(i){this.vx[i]=this.vz[i]=this.wx[i]=this.wy[i]=this.wz[i]=0;this.state[i]=STILL;this.calm[i]=0;this.note('rest',this.time,i,-1,0)}
turn(i,dt){
const q=this.q,k=i*4,a=q[k],b=q[k+1],c=q[k+2],d=q[k+3],h=dt/2,x=this.wx[i]*h,y=this.wy[i]*h,z=this.wz[i]*h;
const A=a+x*d+y*c-z*b,B=b+y*d+z*a-x*c,C=c+z*d+x*b-y*a,D=d-x*a-y*b-z*c,l=1/Math.hypot(A,B,C,D);q[k]=A*l;q[k+1]=B*l;q[k+2]=C*l;q[k+3]=D*l;
}
fall(i,dt){
const h=POCKETS[this.hole[i]],room=Math.max(.006,h.r-this.r[i]*.8);
this.vy[i]-=P.gravity*dt;this.y[i]+=this.vy[i]*dt;this.x[i]+=this.vx[i]*dt;this.z[i]+=this.vz[i]*dt;
const dx=this.x[i]-h.x,dz=this.z[i]-h.z,d=Math.hypot(dx,dz);
if(d>room&&(dx*h.ax+dz*h.az>0||this.y[i]<0)){
const nx=dx/d,nz=dz/d,vn=this.vx[i]*nx+this.vz[i]*nz;this.x[i]=h.x+nx*room;this.z[i]=h.z+nz*room;
if(vn>0){this.vx[i]-=nx*vn*1.25;this.vz[i]-=nz*vn*1.25;this.vx[i]*=.6;this.vz[i]*=.6;if(vn>.25)this.note('leather',this.time,i,this.hole[i],vn)}
}
if(!this.lite)this.turn(i,dt);
if(this.y[i]<DEEP||this.lite){this.state[i]=POTTED;this.vx[i]=this.vy[i]=this.vz[i]=0;this.note('down',this.time,i,this.hole[i],0)}
}
bounce(i,nx,nz,t,wall,extra){
const r=this.r[i],m=this.m[i],sin=clamp((NOSE-r)/r,-.7,.7),cos=Math.sqrt(1-sin*sin),wx=this.wx[i],wy=this.wy[i],wz=this.wz[i];
const cx=this.vx[i]-r*(wy*cos*nz+wz*sin),cy=-r*(wz*cos*nx-wx*cos*nz),cz=this.vz[i]-r*(-wx*sin-wy*cos*nx),vn=cos*(this.vx[i]*nx+this.vz[i]*nz);
if(vn>=0)return 0;
let e=Math.max(.4,P.cushionBounce[0]+P.cushionBounce[1]*vn);if(wall&&wall.jaw>=0)e*=P.jawBounce;if(extra)e=extra(e,-vn);
const J=-(1+e)*vn*m,n=[cos*nx,-sin,cos*nz],back=cx*n[0]+cy*n[1]+cz*n[2],sx=cx-back*n[0],sy=cy-back*n[1],sz=cz-back*n[2],s=Math.hypot(sx,sy,sz);
const F=s>1e-9?-Math.min(P.cushionGrip*J,s*m/3.5)/s:0,fx=F*sx,fy=F*sy,fz=F*sz,k=-r/(.4*m*r*r);
this.vx[i]+=(J*n[0]+fx)/m;this.vz[i]+=(J*n[2]+fz)/m;
this.wx[i]+=k*(n[1]*fz-n[2]*fy);this.wy[i]+=k*(n[2]*fx-n[0]*fz);this.wz[i]+=k*(n[0]*fy-n[1]*fx);
const out=this.vx[i]*nx+this.vz[i]*nz;if(out<0){this.vx[i]-=nx*out;this.vz[i]-=nz*out}
if(wall)this.note(wall.jaw>=0?'jaw':'rail',t,i,wall.jaw>=0?wall.jaw:wall.rail,-vn);
return -vn;
}
crash(A,B,t){
const group=[A,B],inside=new Uint8Array(16),{x,z,r,m,vx,vz}=this;inside[A]=inside[B]=1;
const close=(i,j)=>Math.hypot(x[j]-x[i],z[j]-z[i])-2*Math.sqrt(r[i]*r[j]);
for(let g=0;g<group.length;g++){const i=group[g];for(let j=0;j<16;j++)if(!inside[j]&&this.on(j)&&close(i,j)<NEAR){inside[j]=1;group.push(j)}}
const pairs=[];
for(let a=0;a<group.length;a++)for(let b=a+1;b<group.length;b++){
const i=Math.min(group[a],group[b]),j=Math.max(group[a],group[b]);if(!(a===0&&b===1)&&close(i,j)>=NEAR*3)continue;
const dx=x[j]-x[i],dz=z[j]-z[i],d=Math.hypot(dx,dz);
pairs.push({i,j,nx:dx/d,nz:dz/d,d:2*Math.sqrt(r[i]*r[j]),k:1/(1/m[i]+1/m[j]),hard:HARD*Math.sqrt(r[i]*r[j]/(r[i]+r[j])),J:0,most:0,on:false,v0:1});
}
const p=pairs[0],v=(vx[p.i]-vx[p.j])*p.nx+(vz[p.i]-vz[p.j])*p.nz;
if(group.length===2||v<.01){const J=(1+P.ballBounce)*Math.max(0,v)*p.k;p.J=J;p.most=v;vx[p.i]-=J*p.nx/m[p.i];vz[p.i]-=J*p.nz/m[p.i];vx[p.j]+=J*p.nx/m[p.j];vz[p.j]+=J*p.nz/m[p.j]}
else this.squeeze(group,pairs);
for(const p of pairs)if(p.J>0)this.grip(p);
for(const i of group)if(this.state[i]===STILL&&(vx[i]||vz[i])){this.state[i]=MOVING;this.calm[i]=0}
for(const p of pairs)if(p.J>1e-7)this.note('hit',t,p.i,p.j,p.most);
}
squeeze(group,pairs){
const {vx,vz,m}=this,h=4e-6,loss=.75*(1-P.ballBounce**2),px=new Float64Array(16),pz=new Float64Array(16);for(const i of group){px[i]=this.x[i];pz[i]=this.z[i]}
for(let n=0,met=false;n<2500;n++){
let touch=false;for(const i of group){px[i]+=vx[i]*h;pz[i]+=vz[i]*h}
for(const p of pairs){
const dx=px[p.j]-px[p.i],dz=pz[p.j]-pz[p.i],q=dx*dx+dz*dz;if(q>=p.d*p.d){p.on=false;continue}
const d=Math.sqrt(q),o=p.d-d,nx=dx/d,nz=dz/d,v=(vx[p.i]-vx[p.j])*nx+(vz[p.i]-vz[p.j])*nz;
if(!p.on){p.on=true;p.v0=Math.max(v,.001);p.most=Math.max(p.most,v)}
const F=p.hard*o*Math.sqrt(o)*(1+loss*v/p.v0)*h;touch=met=true;if(F<=0)continue;
p.J+=F;vx[p.i]-=F*nx/m[p.i];vz[p.i]-=F*nz/m[p.i];vx[p.j]+=F*nx/m[p.j];vz[p.j]+=F*nz/m[p.j];
}
if(!touch&&(met||n>5))break;
}
}  // Friction between two balls: throws the object ball a little and hands over some spin.
grip({i,j,nx,nz,J}){
const ri=this.r[i],rj=this.r[j],sx=ri*this.wx[i]+rj*this.wx[j],sy=ri*this.wy[i]+rj*this.wy[j],sz=ri*this.wz[i]+rj*this.wz[j];
let ux=this.vx[i]-this.vx[j]+sy*nz,uy=sz*nx-sx*nz,uz=this.vz[i]-this.vz[j]-sy*nx;const n=ux*nx+uz*nz;ux-=n*nx;uz-=n*nz;const u=Math.hypot(ux,uy,uz);if(u<1e-9||J<=0)return;
const [least,more,fade]=P.ballGrip,F=Math.min((least+more*Math.exp(-fade*u))*J,u/(3.5*(1/this.m[i]+1/this.m[j])))/u,fx=-F*ux,fy=-F*uy,fz=-F*uz;
this.vx[i]+=fx/this.m[i];this.vz[i]+=fz/this.m[i];this.vx[j]-=fx/this.m[j];this.vz[j]-=fz/this.m[j];
const tx=-nz*fy,ty=nz*fx-nx*fz,tz=nx*fy;
for(const [b,r] of [[i,ri],[j,rj]]){const k=2.5/(this.m[b]*r);this.wx[b]+=k*tx;this.wy[b]+=k*ty;this.wz[b]+=k*tz}
}
run(limit=40){let n=Math.round(limit/P.step);while(n-->0&&this.busy)this.step();return !this.busy}
energy(){let e=0;for(let i=0;i<16;i++)if(this.on(i))e+=.5*this.m[i]*(this.vx[i]**2+this.vz[i]**2)+.2*this.m[i]*this.r[i]**2*(this.wx[i]**2+this.wy[i]**2+this.wz[i]**2);return e}
}
class Ticker{
constructor(sim){this.sim=sim;this.rest=0;this.k=1;this.x=new Float64Array(16);this.y=new Float64Array(16);this.z=new Float64Array(16);this.sync()}
sync(){this.x.set(this.sim.x);this.y.set(this.sim.y);this.z.set(this.sim.z);this.rest=0;this.k=1}
run(seconds,each){
const s=this.sim;this.rest+=Math.min(seconds,.25);
while(this.rest>=P.step-1e-9){this.x.set(s.x);this.y.set(s.y);this.z.set(s.z);s.step();this.rest-=P.step;if(each&&each()===false){this.rest=0;break}}
this.k=clamp(this.rest/P.step,0,1);
}
at(i,out){const s=this.sim,k=Math.abs(s.x[i]-this.x[i])+Math.abs(s.z[i]-this.z[i])>.25?1:this.k;out[0]=this.x[i]+(s.x[i]-this.x[i])*k;out[1]=this.y[i]+(s.y[i]-this.y[i])*k;out[2]=this.z[i]+(s.z[i]-this.z[i])*k;return out}
}
const NONE=[];
function hit(px,pz,vx,vz,d){
const b=px*vx+pz*vz;if(b>=0)return Infinity;const c=px*px+pz*pz-d*d;if(c<=0)return b>-1e-9?Infinity:0;
const a=vx*vx+vz*vz,q=b*b-a*c;return q<=0?Infinity:(-b-Math.sqrt(q))/a;
}
const timeTo=hit;
function look(sim,x,z,angle,{r=sim.r[0],skip=0}={}){
const dx=Math.cos(angle),dz=Math.sin(angle);let best=Infinity,ball=-1,wall=null;const w=reach(r);
for(let i=0;i<16;i++)if(i!==skip&&sim.on(i)){const t=hit(x-sim.x[i],z-sim.z[i],dx,dz,2*Math.sqrt(r*sim.r[i]));if(t<best){best=t;ball=i;wall=null}}
for(const s of WALLS){const vn=dx*s.nx+dz*s.nz;if(vn>=0)continue;const px=x-s.ax,pz=z-s.az,d=px*s.nx+pz*s.nz-w;if(d<-1e-6)continue;const t=Math.max(0,d/-vn),k=(px+dx*t)*s.tx+(pz+dz*t)*s.tz;if(t<best&&k>=0&&k<=s.len){best=t;ball=-1;wall=s}}
for(const s of TIPS){const t=hit(x-s.x,z-s.z,dx,dz,w+s.r);if(t<best){best=t;ball=-1;wall=s}}
let pocket=-1;POCKETS.forEach((h,k)=>{const t=hit(x-h.x,z-h.z,dx,dz,h.r);if(t<best){best=t;ball=-1;wall=null;pocket=k}});
if(!Number.isFinite(best))best=3;
const gx=x+dx*best,gz=z+dz*best,o={t:best,x:gx,z:gz,ball,wall,pocket,nx:0,nz:0};
if(ball>=0){const ux=sim.x[ball]-gx,uz=sim.z[ball]-gz,l=Math.hypot(ux,uz)||1;o.nx=ux/l;o.nz=uz/l;o.cut=Math.acos(clamp(o.nx*dx+o.nz*dz,-1,1))}
return o;
}
return {FALLING,MOVING,OFF,POTTED,STILL,Sim,Ticker,cueSpeed,look,reach,timeTo}});
def('model.js',()=>{
const {TABLE}=$('data.js');
const {Mesh,circle,ears}=$('mesh.js');
const {R,HX,HZ,POCKETS,RAILS}=$('table.js');
const {clamp,deg,mix,unit,TAU}=$('math.js');
const RAIL_TOP=.043,OUT=TABLE.cushion+TABLE.rail,EX=HX+OUT,EZ=HZ+OUT,TRAY={y:-.17,z:EZ-.062,x:-.4286},FLOOR=-TABLE.height;
const trayPlace=k=>[TRAY.x+R+k*2*R,TRAY.y+R,TRAY.z];           // where the k-th potted ball ends up, behind the little window
const FLAP=[.63,-.128,EZ-.012];                                // the flap of the ball return
const wide=TABLE.cushion,PROFILE=[[.03,0],[.004,.029],[.0012,.0335],[0,.0355],[.0008,.0375],[.004,.0395],[.014,.0408],[wide,RAIL_TOP]];
const edge=(depth,cut)=>{const rt=TABLE.tipRound,back=rt*Math.tan(cut/2),round=rt*(1-Math.cos(cut));if(depth>=round)return -depth/Math.tan(cut);return back-rt*Math.sin(Math.acos(clamp(1-depth/rt,-1,1)))};
function cushion(m,index){
const r=RAILS[index],ca=deg(POCKETS[r.from].side?TABLE.sideCut:TABLE.cornerCut),cb=deg(POCKETS[r.to].side?TABLE.sideCut:TABLE.cornerCut);
const at=(along,depth,y)=>[r.px+r.tx*along-r.nx*depth,y,r.pz+r.tz*along-r.nz*depth],from=d=>edge(d,ca),to=d=>r.l-edge(d,cb);
const nrm=PROFILE.map((p,i)=>{const s=(a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y);return [-y/l,x/l]},a=i?s(PROFILE[i-1],p):null,b=i<PROFILE.length-1?s(p,PROFILE[i+1]):null,q=a&&b?[a[0]+b[0],a[1]+b[1]]:a||b,l=Math.hypot(...q);return [q[0]/l,q[1]/l]});
const parts=Math.ceil(r.l/.2),row=PROFILE.map(([d,y],i)=>{const k=m.count,[nd,ny]=nrm[i],s=nd<0?-1:1;for(let j=0;j<=parts;j++){const p=at(mix(from(d),to(d),j/parts),d,y);m.vert(...p,r.nx*Math.abs(nd)*(s<0?1:-1),ny,r.nz*Math.abs(nd)*(s<0?1:-1),p[0],p[2])}return k});
for(let i=0;i+1<row.length;i++)for(let j=0;j<parts;j++){const a=row[i]+j,b=row[i+1]+j;m.face(a,a+1,b+1);m.face(a,b+1,b)}
const low=d=>d>=.03?0:d>=.004?mix(.029,0,(d-.004)/.026):d>=.0012?mix(.0335,.029,(d-.0012)/.0028):mix(.0355,.0335,d/.0012),high=d=>{for(let i=3;i+1<PROFILE.length;i++){const [a,y]=PROFILE[i],[b,z]=PROFILE[i+1];if(d<=b)return mix(y,z,(d-a)/(b-a))}return RAIL_TOP};
for(const [f,sg] of [[from,-1],[to,1]]){
const ds=[0,.0004,.0012,.0025,.004,.0055,.012,.03,wide],pts=ds.map(d=>[f(d),d]);
for(let i=0;i+1<pts.length;i++){
const [a0,d0]=pts[i],[a1,d1]=pts[i+1],l=Math.hypot(a1-a0,d1-d0),na=sg*(d1-d0)/l,nd=-sg*(a1-a0)/l,n=[r.tx*na-r.nx*nd,0,r.tz*na-r.nz*nd];
const v=[[a0,d0,low(d0)],[a1,d1,low(d1)],[a1,d1,high(d1)],[a0,d0,high(d0)]].map(([a,d,y])=>{const p=at(a,d,y);return m.vert(...p,...n,p[0],p[2])});
if(sg<0){m.face(v[0],v[2],v[1]);m.face(v[0],v[3],v[2])}else{m.face(v[0],v[1],v[2]);m.face(v[0],v[2],v[3])}
}
}
}
const LIP=.034;
function holeEdge(p,n=18){
const lx=HX+LIP,lz=HZ+LIP,out=[];if(p.side){const dz=lz-Math.abs(p.z),a=Math.asin(clamp(dz/p.r,-1,1)),s=Math.sign(p.az);for(let i=0;i<=n;i++){const t=mix(Math.PI-a,TAU+a,i/n);out.push([p.x+Math.cos(t)*p.r,(Math.abs(p.z)+Math.sin(t)*p.r)*s])}if(s<0)return out;return out.reverse()}
const sx=Math.sign(p.ax),sz=Math.sign(p.az),cx=Math.abs(p.x),cz=Math.abs(p.z),a0=Math.PI-Math.asin(clamp((lz-cz)/p.r,-1,1)),a1=TAU+Math.PI/2*-1+Math.asin(clamp((lx-cx)/p.r,-1,1));
for(let i=0;i<=n;i++){const t=mix(a0,a1,i/n);out.push([sx*(cx+Math.cos(t)*p.r),sz*(cz+Math.sin(t)*p.r)])}return sx*sz>0?out.reverse():out;
}
function bedOutline(n=18){const e=POCKETS.map(p=>holeEdge(p,n));return e.flat()}
function bed(m){
const o=bedOutline(),at=m.count;for(const [x,z] of o)m.vert(x,0,z,0,1,0,x,z);
const sign=o.reduce((s,a,i)=>{const b=o[(i+1)%o.length];return s+a[0]*b[1]-b[0]*a[1]},0)>0;
for(const [a,b,c] of ears(o))sign?m.face(at+a,at+c,at+b):m.face(at+a,at+c,at+b);
for(const p of POCKETS){const e=holeEdge(p),rows=[[0,0,1],[.0035,-.0015,.7],[.005,-.012,0]].map(([d,y,ny])=>{const k=m.count;for(const [x,z] of e){const ux=(p.x-x)/p.r,uz=(p.z-z)/p.r,h=Math.sqrt(1-ny*ny);m.vert(x+ux*d,y,z+uz*d,ux*h,ny,uz*h,x,z)}return k});for(let r=0;r<2;r++)for(let i=0;i+1<e.length;i++){const a=rows[r]+i,b=rows[r+1]+i;m.face(a,a+1,b+1);m.face(a,b+1,b)}}
}
function clothMesh(){const m=new Mesh();m.use('#ffffff');bed(m);for(let i=0;i<6;i++)cushion(m,i);return m}
const long=.16,half=.098,hole=.0625;
const mirror=(p,sx,sz)=>p.map(([x,z])=>[x*sx,z*sz]);
function cornerPiece(){
const p=POCKETS[3],cx=p.x,cz=p.z,ix=HX+wide,iz=HZ+wide,a0=Math.PI-Math.asin((iz-cz)/hole),a1=-Math.PI/2+Math.asin((ix-cx)/hole),o=[[HX-long,iz]];
for(let i=0;i<=22;i++){const t=mix(a0,a1,i/22);o.push([cx+Math.cos(t)*hole,cz+Math.sin(t)*hole])}
o.push([ix,HZ-long],[EX,HZ-long]);const r=.075;for(let i=0;i<=10;i++){const t=i/10*Math.PI/2;o.push([EX-r+Math.cos(t)*r,EZ-r+Math.sin(t)*r])}o.push([HX-long,EZ]);return o;
}
function sidePiece(){const p=POCKETS[4],iz=HZ+wide,a=Math.asin((iz-p.z)/hole),o=[[-half,iz]];for(let i=0;i<=22;i++){const t=mix(Math.PI-a,a,i/22);o.push([Math.cos(t)*hole,p.z+Math.sin(t)*hole])}o.push([half,iz],[half,EZ],[-half,EZ]);return o}
const pocketRing=(p,r)=>{const iz=HZ+wide,ix=HX+wide,n=24,o=[];if(p.side){const a=Math.asin((iz-Math.abs(p.z))/hole),s=Math.sign(p.az);for(let i=0;i<=n;i++){const t=mix(Math.PI-a,a,i/n);o.push([Math.cos(t)*r,RAIL_TOP+.001,s*(Math.abs(p.z)+Math.sin(t)*r)])}return o}
const sx=Math.sign(p.ax),sz=Math.sign(p.az),cx=Math.abs(p.x),cz=Math.abs(p.z),a0=Math.PI-Math.asin((iz-cz)/hole),a1=-Math.PI/2+Math.asin((ix-cx)/hole);for(let i=0;i<=n;i++){const t=mix(a0,a1,i/n);o.push([sx*(cx+Math.cos(t)*r),RAIL_TOP+.001,sz*(cz+Math.sin(t)*r)])}return o};
const PLAIN_STYLE={wood:'#6b3d22',layer:'wood',rough:.34,trim:'#c9993f',trimRough:.3,body:'#3b2114',legs:'turned',inlay:'#efe6cf',leather:'#1d1512'};
function tableMesh(style={}){
const s={...PLAIN_STYLE,...style},m=new Mesh({cut:.22}),wood=()=>m.use(s.wood,{t:s.layer,r:s.rough,m:s.woodMetal||0}),trim=(g=0)=>m.use(s.trim,{r:s.trimRough,m:s.trimMetal??1,g}),body=()=>m.use(s.body,{t:s.layer,r:s.rough+.12,m:s.woodMetal||0}),dark=()=>m.use(s.leather,{r:.75,t:'leather'});
for(const sz of [-1,1])for(const sx of [-1,1]){wood();m.slab(mirror([[half+.0008,HZ+wide],[HX-long-.0008,HZ+wide],[HX-long-.0008,EZ],[half+.0008,EZ]],sx,sz),-.062,RAIL_TOP,.006);trim();m.slab(mirror(cornerPiece(),sx,sz),-.064,RAIL_TOP+.0008,.006)}
for(const sx of [-1,1]){wood();m.slab(mirror([[HX+wide,-HZ+long+.0008],[HX+wide,HZ-long-.0008],[EX,HZ-long-.0008],[EX,-HZ+long+.0008]],sx,1),-.062,RAIL_TOP,.006)}
for(const sz of [-1,1]){trim();m.slab(mirror(sidePiece(),1,sz),-.064,RAIL_TOP+.0008,.006)}
const gem=(x,z)=>{m.use(s.inlay,{r:.22,g:s.inlayGlow||0});m.slab(circle(1,4).map(([a,b])=>[x+a*(Math.abs(z)>HZ?.0115:.0065),z+b*(Math.abs(z)>HZ?.0065:.0115)]),RAIL_TOP-.002,RAIL_TOP+.0006,.0008)};
for(let k=1;k<8;k++)if(k!==4)for(const sz of [-1,1])gem(-HX+k*HX/4,sz*(HZ+wide+.053));for(let k=1;k<4;k++)for(const sx of [-1,1])gem(sx*(HX+wide+.053),-HZ+k*HZ/2);
for(const p of POCKETS){
trim();m.tube(pocketRing(p,hole+.0015),.0032,{sides:7});dark();
m.in(()=>m.lathe([[hole-.0005,.036],[hole-.0005,-.012]],{sides:26}),p.x,0,p.z);const near=p.side&&p.z>0;                                         // the ball return runs right below the near side pocket
m.use('#050404',{r:.95});m.in(()=>m.lathe(near?[[hole-.0005,-.012],[hole*.94,-.078],[0,-.082]]:[[hole-.0005,-.012],[hole*.96,-.13],[hole*.72,-.2],[0,-.215]],{sides:26}),p.x,0,p.z);
if(!near)m.use(s.leather,{r:.5,t:'leather'}).in(()=>m.lathe([[hole*.75,-.225],[hole+.004,-.13],[hole+.006,-.06]],{sides:22}),p.x,0,p.z);
}
const X=EX-.022,Z=EZ-.022,y0=-.215,y1=-.06,w=.47,ty=TRAY.y-.012,tt=-.088;body();
m.box(0,y0,-Z+.02,X*2,y1-y0,.04,{skip:'+y'});for(const sx of [-1,1])m.box(sx*(X-.02),y0,0,.04,y1-y0,Z*2-.08,{skip:'+y'});
m.box(-(X+w)/2,y0,Z-.02,X-w,y1-y0,.04,{skip:'+y'});m.box((X+w)/2,y0,Z-.02,X-w,y1-y0,.04,{skip:'+y'});m.box(0,y0,Z-.02,w*2,ty-y0,.04,{skip:'-x+x'});m.box(0,tt,Z-.02,w*2,y1-tt,.04,{skip:'-x+x+y'});
m.use('#0a0908',{r:.8});m.quad([-w,ty,Z-.1],[w,ty,Z-.1],[w,tt,Z-.1],[-w,tt,Z-.1]);m.use('#15120f',{r:.6});m.quad([-w,ty,Z],[w,ty,Z],[w,ty,Z-.1],[-w,ty,Z-.1]);m.quad([-w,tt,Z-.1],[w,tt,Z-.1],[w,tt,Z],[-w,tt,Z]);m.quad([-w,ty,Z],[-w,ty,Z-.1],[-w,tt,Z-.1],[-w,tt,Z]);m.quad([w,ty,Z-.1],[w,ty,Z],[w,tt,Z],[w,tt,Z-.1]);
trim();const f=.007;for(const [x,y,a,b] of [[0,ty-f,w*2+f*2,f],[0,tt,w*2+f*2,f],[-w-f/2,ty,f,tt-ty],[w+f/2,ty,f,tt-ty]])m.box(x,y,Z+.001,a,b,.008);
m.box(FLAP[0],FLAP[1]-.045,Z,.1,.09,.006,{bevel:.002});m.use('#0a0908',{r:.9});m.box(FLAP[0],FLAP[1]-.036,Z+.002,.082,.072,.0035);
m.use('#120d0a',{r:1});m.quad([-X,y0,Z],[-X,y0,-Z],[X,y0,-Z],[X,y0,Z]);m.quad([-HX,-.05,HZ],[HX,-.05,HZ],[HX,-.05,-HZ],[-HX,-.05,-HZ]);
if(s.legs==='turned')for(const x of [-1,0,1])for(const z of [-1,1]){m.in(()=>{wood();const h=FLOOR;m.lathe([[.055,h],[.06,h+.02],[.04,h+.05],[.036,h+.08],[.062,h+.2],[.07,h+.27],[.052,h+.34],[.044,h+.37],[.062,h+.4],[.062,h+.42]],{sides:18});m.box(0,h+.42,0,.13,y0-h-.42,.13,{bevel:.008});trim();m.lathe([[.045,h+.355],[.05,h+.362],[.045,h+.369]],{sides:18});m.lathe([[.064,h],[.066,h+.012],[.058,h+.022]],{sides:18})},x*(X-.12),0,z*(Z-.11))}
else if(s.legs==='block')for(const x of [-1,1])for(const z of [-1,1]){m.in(()=>{wood();m.box(0,FLOOR+.03,0,.17,y0-FLOOR-.03,.17,{bevel:.014});trim();m.box(0,FLOOR,0,.18,.03,.18,{bevel:.006});m.box(0,y0-.05,0,.178,.012,.178)},x*(X-.17),0,z*(Z-.13))}
else if(s.legs==='truss'){for(const x of [-1,1]){for(const z of [-1,1]){m.use('#aeb7bf',{r:.32,m:1,t:'brushed'});m.rod([x*(X-.12),FLOOR,z*(Z-.12)],[x*(X-.2),y0,z*(Z-.2)],.034,.034,{sides:14});m.rod([x*(X-.12),FLOOR,z*(Z-.12)],[x*(X-.55),y0,z*(Z-.2)],.018,.018,{sides:10});m.use('#1b1e21',{r:.9});m.lathe([[0,FLOOR],[.06,FLOOR],[.055,FLOOR+.022],[0,FLOOR+.03]].map(([r,y])=>[r,y]),{sides:14});m.in(()=>m.lathe([[0,FLOOR],[.06,FLOOR],[.05,FLOOR+.024],[0,FLOOR+.028]],{sides:14}),x*(X-.12),0,z*(Z-.12))}m.use('#aeb7bf',{r:.32,m:1,t:'brushed'});m.rod([x*(X-.135),FLOOR+.18,-(Z-.135)],[x*(X-.135),FLOOR+.18,Z-.135],.018,.018,{sides:10})}m.use('#d2572c',{r:.5});m.box(0,FLOOR+.3,0,X*1.5,.03,.05,{bevel:.004})}
else{for(const x of [-1,1])m.in(()=>{body();m.lathe([[.3,FLOOR],[.31,FLOOR+.02],[.2,FLOOR+.09],[.13,FLOOR+.2],[.13,y0-.1],[.24,y0]],{sides:30});trim(s.footGlow||0);m.lathe([[.312,FLOOR+.004],[.316,FLOOR+.012],[.31,FLOOR+.02]],{sides:30})},x*.72,0,0)}
return m;
}
const LAMP={hx:.8,hz:.155,y:.86,round:.05};
function lampMesh(kind='glass',o={}){
const m=new Mesh({cut:.3}),{hx,hz}=LAMP,brass=()=>m.use(o.trim||'#c9993f',{r:.28,m:1}),up=o.up||1.6;
if(kind==='glass'){
const h=.21,tx=hx-.16,tz=.045,W=hx+.03,D=hz+.03,g=o.glass||'#1f7a4d',n=9;
const side=(a,b,c,d,parts)=>{for(let i=0;i<parts;i++){const p=(q,r,t)=>q.map((v,k)=>mix(v,r[k],t)),s0=i/parts+.006,s1=(i+1)/parts-.006;m.use(i%3===1?(o.accent||'#d9902f'):g,{r:.2,g:i%3===1?.75:.42});m.quad(p(a,b,s0),p(a,b,s1),p(d,c,s1),p(d,c,s0))}};
side([-W,0,D],[W,0,D],[tx,h,tz],[-tx,h,tz],n);side([W,0,-D],[-W,0,-D],[-tx,h,-tz],[tx,h,-tz],n);side([W,0,D],[W,0,-D],[tx,h,-tz],[tx,h,tz],2);side([-W,0,-D],[-W,0,D],[-tx,h,tz],[-tx,h,-tz],2);
brass();for(const z of [-1,1]){m.rod([-W,0,z*D],[W,0,z*D],.007,.007,{sides:6});m.rod([-tx,h,z*tz],[tx,h,z*tz],.006,.006,{sides:6});for(let i=0;i<=n;i++){const t=i/n;m.rod([mix(-W,W,t),0,z*D],[mix(-tx,tx,t),h,z*tz],.0035,.0035,{sides:5})}}
for(const x of [-1,1]){m.rod([x*W,0,-D],[x*W,0,D],.007,.007,{sides:6});m.rod([x*tx,h,-tz],[x*tx,h,tz],.006,.006,{sides:6});m.rod([x*tx*.8,h,0],[x*tx*.8,h+up,0],.0045,.0045,{sides:6});}
m.box(0,h-.004,0,tx*2,.012,tz*2);m.use('#efe0c0',{r:.9,g:.35});m.quad([-W+.01,.03,D-.01],[-tx,h-.01,tz],[tx,h-.01,tz],[W-.01,.03,D-.01],{n:[0,-.6,-.8]});m.quad([W-.01,.03,-D+.01],[tx,h-.01,-tz],[-tx,h-.01,-tz],[-W+.01,.03,-D+.01],{n:[0,-.6,.8]});
}else{
m.use(o.shell||'#20242b',{r:.35,m:o.shellMetal??.8});m.slab(roundBox(hx+.03,hz+.03,.06),.006,.05,.012);m.slab(roundBox(hx+.03,hz+.03,.06).map(([x,z])=>[x,z]),-.012,.008,.002);
brass();for(const x of [-1,1])m.rod([x*hx*.7,.05,0],[x*hx*(o.spread||.7),.05+up,0],.005,.005,{sides:6});if(o.edge){m.use(o.edge,{g:2.4,r:.5});m.tube(roundBox(hx+.034,hz+.034,.062,6).map(([x,z])=>[x,.02,z]),.005,{sides:6,closed:true})}
}
m.use(o.light||'#fff1d6',{r:.9,g:3.4});const p=roundBox(hx,hz,LAMP.round,5),at=m.count;m.vert(0,.002,0,0,-1,0);for(const [x,z] of p)m.vert(x,.002,z,0,-1,0);for(let i=0;i<p.length;i++)m.face(at,at+1+i,at+1+(i+1)%p.length);
return m;
}
function roundBox(hx,hz,r,n=4){const o=[];for(const [sx,sz,a] of [[1,1,0],[-1,1,Math.PI/2],[-1,-1,Math.PI],[1,-1,Math.PI*1.5]])for(let i=0;i<=n;i++){const t=a+i/n*Math.PI/2;o.push([sx*(hx-r)+Math.cos(t)*r,sz*(hz-r)+Math.sin(t)*r])}return o}
const CUE=1.47;
const OUTLINE=[[0,.0002],[.0006,.0036],[.0022,.0058],[.0062,.0064],[.0064,.0066],[.03,.0066],[.0302,.0065],[.3,.0073],[.55,.0092],[.728,.0106],[.7285,.0112],[.752,.0112],[.7525,.0108],[.95,.0124],[1.17,.0138],[1.36,.0148],[1.44,.015],[1.4402,.0142],[1.462,.0138],[1.468,.0118],[1.47,.0004]];
function cueShape(sides=20){
const v=[],tri=[],n=sides+1;OUTLINE.forEach(([x,r],i)=>{const a=OUTLINE[Math.max(0,i-1)],b=OUTLINE[Math.min(OUTLINE.length-1,i+1)],[nx,nr]=(()=>{const q=[-(b[1]-a[1]),b[0]-a[0]],l=Math.hypot(...q);return [q[0]/l,q[1]/l]})();for(let k=0;k<n;k++){const t=k/sides*TAU;v.push(x,Math.cos(t)*r,Math.sin(t)*r,nx,Math.cos(t)*nr,Math.sin(t)*nr,x/CUE,k/sides)}});
for(let i=0;i+1<OUTLINE.length;i++)for(let k=0;k<sides;k++){const a=i*n+k,b=a+n;tri.push(a,a+1,b+1,a,b+1,b)}
return {layout:[[0,3,'float'],[1,3,'float'],[2,2,'float']],data:new Float32Array(v),index:new Uint16Array(tri)};
}
function ballShape(sides,rows){
const v=[],tri=[];for(let j=0;j<=rows;j++)for(let i=0;i<=sides;i++){const a=i/sides*TAU,b=j/rows*Math.PI;v.push(Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a))}
for(let j=0;j<rows;j++)for(let i=0;i<sides;i++){const k=j*(sides+1)+i,l=k+sides+1;if(j)tri.push(k,k+1,l);if(j<rows-1)tri.push(k+1,l+1,l)}
return {layout:[[0,3,'float']],data:new Float32Array(v),index:new Uint16Array(tri)};
}
return {CUE,EX,EZ,FLAP,FLOOR,LAMP,OUT,PLAIN_STYLE,RAIL_TOP,TRAY,ballShape,bed,bedOutline,clothMesh,cueShape,cushion,lampMesh,roundBox,tableMesh,trayPlace}});
def('paint.js',()=>{
const {LAYERS}=$('mesh.js');
const {random,TAU,clamp,mix,smooth}=$('math.js');
const FONT="'Pool24','Arial Narrow','Roboto Condensed',Impact,sans-serif",TEXT="'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif";
function canvas(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const N=256;let clouds=null;
function noise(){
if(clouds)return clouds;const rnd=random(77),out=new Float32Array(N*N);let sum=0;
for(const [cells,amp] of [[4,1],[8,.6],[16,.38],[32,.24],[64,.15],[128,.1]]){
const g=new Float32Array(cells*cells).map(()=>rnd()),k=cells/N;sum+=amp;
for(let y=0;y<N;y++){const gy=y*k,y0=Math.floor(gy),fy=gy-y0,ty=fy*fy*(3-2*fy),a=y0%cells*cells,b=(y0+1)%cells*cells;for(let x=0;x<N;x++){const gx=x*k,x0=Math.floor(gx),fx=gx-x0,tx=fx*fx*(3-2*fx),i=x0%cells,j=(x0+1)%cells;out[y*N+x]+=amp*((g[a+i]*(1-tx)+g[a+j]*tx)*(1-ty)+(g[b+i]*(1-tx)+g[b+j]*tx)*ty)}}
}
for(let i=0;i<out.length;i++)out[i]=clamp((out[i]/sum-.5)*1.7+.5,0,1);return clouds=out;
}
const at=(x,y)=>noise()[((Math.round(y)%N+N)%N)*N+((Math.round(x)%N+N)%N)];
const grain=random(5),dust=new Float32Array(N*N).map(()=>grain());
const speck=(x,y)=>dust[((y%N+N)%N)*N+((x%N+N)%N)];
const lines=(v,every,wide,soft=1)=>{const d=Math.abs((v%every+every)%every-every/2)-(every/2-wide/2);return clamp(d/soft+.5,0,1)};
const paint={
plain:()=>[1,1,1,.5],
wood:(x,y)=>{const w=at(x*.35,y*.06)*9+at(x*.1+40,y*.03)*5,r=.5+.5*Math.sin(w*TAU*.5),f=at(x*2.9,y*.12+90),p=speck(x,y>>4)*.12,v=.74+.26*r+.26*(f-.5)+p-.06;return [v*1.05,v,v*.9,.42+.2*(1-r)]},
planks:(x,y)=>{const b=Math.floor(x/32),j=lines(x+16,32,1.6),off=(b*97)%N,e=lines(y+off,N,1.8),w=at((x%32)*1.1+b*37,(y+off)*.09)*7,r=.5+.5*Math.sin(w*TAU*.6),t=.82+.3*speck(b*13,b*7),v=(.76+.2*r+.2*(at(x*3,y*.2+b*30)-.5))*t*(1-.62*Math.max(j,e));return [v*1.04,v,v*.92,.42+.25*Math.max(j,e)+.12*(at(x,y)-.5)]},
brick:(x,y)=>{const row=Math.floor(y/21.34),sx=x+(row%2)*21.34,b=Math.floor(sx/42.67),m=Math.max(lines(sx,42.67,3,1.4),lines(y,21.34,3,1.4)),t=.72+.46*speck(b*17+row*5,row*11+b),v=mix(t*(.86+.3*at(x*1.4,y*1.4)),.92+.2*at(x,y),m);return [mix(v*1.02,v*1.15,m),mix(v*.96,v*1.15,m),mix(v*.93,v*1.12,m),.62+.2*m]},
concrete:(x,y)=>{const v=.84+.3*at(x,y)+.1*(speck(x,y)-.5)-.22*smooth(.64,.7,at(x*2+50,y*2+9))*.4;const c=lines(x,128,1.2)*.25+lines(y,128,1.2)*.25;return [v*(1-c),v*(1-c),v*(1-c)*1.01,.42+.3*at(x+100,y+30)]},
tile:(x,y)=>{const sx=x+(Math.floor(y/21.34)%2)*21.34,m=Math.max(lines(sx,42.67,2.2,1.2),lines(y,21.34,2.2,1.2)),b=Math.floor(sx/42.67)*31+Math.floor(y/21.34)*7,v=mix(.95+.12*speck(b,b*3),.55,m);return [v,v,v*.985,.18+.6*m]},
brushed:(x,y)=>{const v=.9+.22*(at(x*.12,y*6)-.5)+.08*(speck(x>>4,y)-.5);return [v,v,v,.42+.3*speck(x>>5,y)]},
leather:(x,y)=>{const a=at(x*3,y*3),c=smooth(.42,.55,Math.abs(at(x*4+7,y*4)-.5)*2+a*.3),v=.82+.3*c*a;return [v,v,v,.5+.25*(1-c)]},
velvet:(x,y)=>{const v=.82+.36*at(x*2,y*5)+.1*(speck(x,y)-.5);return [v,v,v,.95]},
plaster:(x,y)=>{const v=.95+.1*at(x*.8,y*.8)+.05*(speck(x,y)-.5);return [v,v,v,.8]},
stone:(x,y)=>{const m=Math.max(lines(x,64,1.6),lines(y,64,1.6)),b=Math.floor(x/64)*5+Math.floor(y/64)*3,v=(.82+.22*speck(b*9,b)+.24*(at(x*1.3,y*1.3)-.5))*(1-.5*m);return [v,v,v*1.02,.3+.5*m+.3*(at(x*.7+60,y*.7)-.4)]},
ribs:(x,y)=>{const a=Math.sin(x/N*TAU*8),v=.86+.2*a+.05*(at(x,y)-.5);return [v,v,v,.4]},
plate:(x,y)=>{const u=x%64,w=y%64,d=(cx,cy,s)=>{const a=(u-cx)*s+(w-cy),b=(u-cx)-(w-cy)*s;return Math.max(Math.abs(a)/15,Math.abs(b)/4)},k=Math.min(d(16,16,1),d(48,48,1),d(48,16,-1),d(16,48,-1)),b=smooth(1.15,.8,k),v=.84+.32*b+.08*(at(x,y)-.5);return [v,v,v,.36+.2*(1-b)]},
windows:(x,y)=>{const i=Math.floor(x/8),j=Math.floor(y/8),u=x%8,w=y%8,lit=speck(i*7+3,j*13+5)>.52&&u>1&&u<6&&w>1&&w<6,t=.6+.8*speck(i+9,j*3),v=lit?1.9*t:.1;return [v,v*.93,v*.78,.3]},
carbon:(x,y)=>{const u=x>>4&3,w=y>>4&3,k=(u+w&3)<2,s=k?(x&15)/16:(y&15)/16,v=k?.62+.5*Math.sin(s*Math.PI):.34+.36*Math.sin(s*Math.PI);return [v,v,v*1.04,.3]},
marble:(x,y)=>{const w=at(x*.9,y*.9)*5+(x+y)/N*TAU*0,k=Math.abs(Math.sin(w*Math.PI+at(x*2,y*2)*3)),v=1.06-.5*Math.pow(1-k,5)-.12*at(x+30,y+90);return [v,v,v*1.01,.2]},
rust:(x,y)=>{const a=smooth(.45,.62,at(x*1.4,y*1.4)),v=.8+.3*at(x*3,y*3);return [mix(v,v*1.35,a),mix(v,v*.8,a),mix(v,v*.5,a),.4+.5*a]},
carpet:(x,y)=>{const a=(Math.floor(x/64)+Math.floor(y/64))%2,u=x%64-32,w=y%64-32,r=Math.hypot(u,w),d=a?smooth(20,17,r)-smooth(13,10,r):smooth(26,23,Math.abs(u)+Math.abs(w))-smooth(19,16,Math.abs(u)+Math.abs(w)),v=.74+.2*speck(x,y);return [v+d*.5,v+d*.36,v+d*.12,1]}
};
function layer(name){
const f=paint[name]||paint.plain,px=new Uint8Array(N*N*4);for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i+=4){const c=f(x,N-1-y);px[i]=clamp(c[0]*128,0,255);px[i+1]=clamp(c[1]*128,0,255);px[i+2]=clamp(c[2]*128,0,255);px[i+3]=clamp(c[3]*255,0,255)}
return px;
}
const LAYER_NAMES=Object.keys(LAYERS),LAYER_SIZE=N;
function felt(){
const n=256,px=new Uint8Array(n*n*4);for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i+=4){const w=.5+.25*Math.sin((x+y)*TAU/8)+.25*Math.sin((x-y)*TAU/8),v=.42+.3*w+.28*speck(x,y);px[i]=v*255;px[i+1]=clamp(at(x,y),0,1)*255;px[i+2]=speck(y*3,x)*255;px[i+3]=255}return px;
}
function noise3(n=32){
const px=new Uint8Array(n*n*n*4),rnd=random(9);
for(let ch=0;ch<4;ch++){
const acc=new Float32Array(n*n*n);let sum=0;
for(const [c,amp] of ch<2?[[4,1],[8,.55],[16,.3]]:[[8,1],[16,.6],[32,.35]]){
const g=new Float32Array(c*c*c).map(()=>rnd()),k=c/n;sum+=amp;const s=t=>t*t*(3-2*t);
for(let z=0,i=0;z<n;z++)for(let y=0;y<n;y++)for(let x=0;x<n;x++,i++){const X=x*k,Y=y*k,Z=z*k,a=X|0,b=Y|0,d=Z|0,u=s(X-a),v=s(Y-b),w=s(Z-d),q=(p,q2,r)=>g[(r%c)*c*c+(q2%c)*c+p%c];
acc[i]+=amp*mix(mix(mix(q(a,b,d),q(a+1,b,d),u),mix(q(a,b+1,d),q(a+1,b+1,d),u),v),mix(mix(q(a,b,d+1),q(a+1,b,d+1),u),mix(q(a,b+1,d+1),q(a+1,b+1,d+1),u),v),w)}
}
for(let i=0;i<acc.length;i++)px[i*4+ch]=clamp((acc[i]/sum-.5)*1.6+.5,0,1)*255;
}
return px;
}
function numbers(size=1024){
const c=canvas(size),g=c.getContext('2d'),s=size/4;g.fillStyle='#000';g.fillRect(0,0,size,size);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='alphabetic';
for(let i=1;i<16;i++){const x=(i%4+.5)*s,y=(Math.floor(i/4)+.5)*s,t=String(i),px=s*(t.length>1?.78:.86);g.font=`${px}px ${FONT}`;g.fillText(t,x,y+px*.35);if(i===6||i===9){g.fillRect(x-px*.16,y+px*.4,px*.32,px*.07)}}
return c;
}
const CW=2048,CH=128,X=m=>m/1.47*CW;
const CUE_SIZE=[CW,CH];
function cueSheets(id){
const a=canvas(CW,CH),b=canvas(CW,CH),c=a.getContext('2d'),s=b.getContext('2d'),rnd=random(id.length*977+id.charCodeAt(0));
const band=(from,to,color,rough=.3,metal=0,glow=0)=>{if(color){c.fillStyle=color;c.fillRect(X(from),0,X(to)-X(from),CH)}s.fillStyle=`rgb(${rough*255},${metal*255},${glow*255})`;s.fillRect(X(from),0,X(to)-X(from),CH)};
const wood=(from,to,base,dark,n=60,rough=.24)=>{band(from,to,base,rough);c.save();c.beginPath();c.rect(X(from),0,X(to)-X(from),CH);c.clip();for(let i=0;i<n;i++){c.globalAlpha=.06+.16*rnd();c.strokeStyle=dark;c.lineWidth=.6+rnd()*2.4;const y=rnd()*CH,x=X(from)-40+rnd()*(X(to)-X(from)),l=120+rnd()*700;for(const o of [-CH,0,CH]){c.beginPath();c.moveTo(x,y+o);c.bezierCurveTo(x+l*.3,y+o+rnd()*8-4,x+l*.6,y+o+rnd()*8-4,x+l,y+o);c.stroke()}}c.restore();c.globalAlpha=1};
const ring=(at,w,color,rough=.2,metal=1,glow=0)=>band(at-w/2,at+w/2,color,rough,metal,glow);
const points=(from,to,color,n=4,{off=0,rough=.22,metal=0,glow=0,wide=.86}={})=>{for(const [g,f] of [[c,color],[s,`rgb(${rough*255},${metal*255},${glow*255})`]]){g.fillStyle=f;for(let i=-1;i<=n;i++){const y=(i+off)/n*CH,h=CH/n*wide/2;g.beginPath();g.moveTo(X(from),y);g.lineTo(X(to),y-h);g.lineTo(X(to),y+h);g.closePath();g.fill()}}};
const wrap=(from,to,base,thread,rough=.85)=>{band(from,to,base,rough);c.fillStyle=thread;for(let x=X(from);x<X(to);x+=3)c.fillRect(x,0,1.2,CH)};
const front=(ferrule='#f3efe4')=>{band(0,.0063,'#3d6f93',.95);band(.0063,.0302,ferrule,.25)},back=()=>band(1.44,1.47,'#17171a',.8);
const joint=(color='#c9993f',metal=1)=>{band(.7285,.752,color,.22,metal);ring(.7265,.002,'#111',.4,0);ring(.754,.002,'#111',.4,0)};
const shaft=(base='#ead2a2',dark='#a9793e')=>wood(.0302,.7285,base,dark,50);
if(id==='maple'){shaft();wood(.752,1.44,'#c98f4e','#7d4a1c',90);joint('#d9d2c2',.2);points(.86,1.0,'#5a2f18',4);wrap(1.02,1.22,'#2b2f38','#4b515e');ring(1.02,.004,'#c9993f');ring(1.22,.004,'#c9993f');ring(1.36,.004,'#5a2f18',.3,0)}
else if(id==='chalkblue'){shaft();wood(.752,1.44,'#2f74b8','#163f6d',80);joint('#eef4fb',.1);points(.84,1.0,'#dcebf7',4);points(.88,1.0,'#7fb6e6',4,{wide:.5});wrap(1.02,1.22,'#dfe9f2','#9fc0dc');for(const x of [1.02,1.22,1.4])ring(x,.005,'#eef4fb',.3,0);c.fillStyle='#ffffff';for(let i=0;i<260;i++){c.globalAlpha=.1+.25*rnd();c.fillRect(X(1.23)+rnd()*X(.2),rnd()*CH,1+rnd()*3,1+rnd()*2)}c.globalAlpha=1}
else if(id==='rosewood'){shaft();wood(.752,1.44,'#5b1f1a','#1d0806',110,.18);joint();points(.82,1.0,'#c9993f',4,{metal:1,wide:.9});points(.832,1.0,'#5b1f1a',4,{wide:.76});points(.87,1.0,'#d8b168',4,{metal:1,wide:.36});wrap(1.02,1.22,'#3a1c12','#6f4128');for(const x of [1.02,1.22,1.3,1.42])ring(x,.006,'#d0a24a');for(let i=0;i<8;i++){c.fillStyle='#d0a24a';s.fillStyle='rgb(50,255,0)';for(const g of [c,s]){g.beginPath();const x=X(1.36),y=(i+.5)*CH/8;g.moveTo(x-16,y);g.lineTo(x,y-6);g.lineTo(x+16,y);g.lineTo(x,y+6);g.fill()}}}
else if(id==='carbon'){
band(.0302,.7285,'#23272c',.28);band(.752,1.44,'#1d2126',.26);for(const [f,t] of [[.04,.7285],[.752,1.44]])for(let x=X(f);x<X(t);x+=8)for(let y=0;y<CH;y+=8){c.fillStyle=((x-X(f))/8+y/8)%4<2?'#343b43':'#171a1e';c.fillRect(x,y,8,8)}
joint('#bfe9ff',.9);wrap(1.02,1.22,'#0f1114','#2a3037',.7);for(const x of [.78,1.02,1.22,1.4])ring(x,.004,'#9fe6ff',.2,.4,.35);points(.8,.98,'#9fe6ff',2,{wide:.12,glow:.3});front('#dff6ff')}
else if(id==='midnight'){
shaft('#dcc79a','#94703c');band(.752,1.44,'#101a3a',.16);joint('#c8ccd6',1);for(let i=0;i<70;i++){c.fillStyle=`rgba(255,240,200,${.3+.6*rnd()})`;const x=X(.76+rnd()*.24);c.fillRect(x,rnd()*CH,1.6,1.6)}
for(const y of [CH*.2,CH*.7]){c.fillStyle='#b9202b';c.fillRect(X(.8),y-9,X(.19),18);s.fillStyle='rgb(60,40,0)';s.fillRect(X(.8),y-9,X(.19),18);for(let i=0;i<13;i++){c.fillStyle='#ffe7a6';s.fillStyle='rgb(80,0,190)';for(const g of [c,s])g.fillRect(X(.808+i*.014),y-5,X(.009),8)}}
wrap(1.02,1.22,'#1b1f2e','#343b55');for(const x of [1.02,1.22,1.42])ring(x,.006,'#cfd4de');c.fillStyle='#d9b45a';s.fillStyle='rgb(60,255,0)';for(const g of [c,s])for(const y of [CH*.25,CH*.42]){g.fillRect(X(1.24),y,X(.17),2);for(let i=0;i<18;i++)g.fillRect(X(1.242+i*.0095),y-3,2,8)}}
else if(id==='runway'){
shaft('#d9d3c6','#9b9384');band(.752,1.44,'#2a2e34',.45);for(let i=0;i<900;i++){c.fillStyle=rnd()<.5?'#343940':'#22262b';c.fillRect(X(.76)+rnd()*X(.68),rnd()*CH,2,1.4)}joint('#aeb6be',1);
for(let i=0;i<9;i++){const x=X(.79+i*.024);for(const y of [CH*.1,CH*.4]){c.fillStyle=y<CH*.2?'#ffffff':'#ffd27a';s.fillStyle='rgb(80,0,230)';for(const g of [c,s]){g.beginPath();g.arc(x,y,3.4,0,TAU);g.fill()}}c.fillStyle='#e8e8e0';if(i%2)c.fillRect(x,CH*.25-1.5,X(.016),3)}
wrap(1.02,1.22,'#191c20','#33383f');for(const x of [1.02,1.22])ring(x,.005,'#aeb6be');c.fillStyle='#f0efe8';c.font=`44px ${FONT}`;c.textAlign='center';c.save();c.translate(X(1.32),CH*.3);c.fillText('24',0,14);c.fillText('06',0,14+CH/2);c.restore();ring(1.42,.008,'#48b3ff',.4,0,.9)}
else if(id==='jade'){
shaft('#e8dcc0','#b39a68');band(.752,1.44,'#1c6b4c',.14);joint('#d9b45a');for(let i=0;i<400;i++){c.globalAlpha=.08;c.fillStyle=rnd()<.5?'#9fe0bf':'#0c3f2c';c.beginPath();c.ellipse(X(.76)+rnd()*X(.68),rnd()*CH,20+rnd()*50,2+rnd()*8,rnd(),0,TAU);c.fill()}c.globalAlpha=1;
for(const [w,col,su] of [[26,'#0d4a33','rgb(70,0,0)'],[15,'#6fd0a2','rgb(40,0,0)'],[3.4,'#e2bd62','rgb(50,255,0)']])for(const [g,f] of [[c,col],[s,su]]){g.strokeStyle=f;g.lineWidth=w;for(const o of [-1,0,1]){g.beginPath();for(let x=X(.755);x<=X(1.44);x+=8){const t=(x-X(.755))/X(.685);const y=((t*5)%1)*CH;if(x===X(.755)||((t*5)%1)<8/X(.685)*5)g.moveTo(x,y+o*CH);else g.lineTo(x,y+o*CH)}g.stroke()}}
for(const x of [.76,1.02,1.22,1.43])ring(x,.005,'#e2bd62')}
else if(id==='molten'){
shaft('#4a4442','#1d1918');band(.752,1.44,'#17100e',.55);joint('#5a5250',1);
const web=(w,col,su)=>{const r=random(31);for(const [g,f] of [[c,col],[s,su]]){const q=random(31);g.strokeStyle=f;g.lineWidth=w;for(let i=0;i<64;i++){let x=X(.76)+q()*X(.66),y=q()*CH;for(const o of [-CH,0,CH]){const p=random(i*7+3);let u=x,v=y+o;g.beginPath();g.moveTo(u,v);for(let k=0;k<6;k++){u+=(p()-.3)*34;v+=(p()-.5)*30;g.lineTo(u,v)}g.stroke()}}}return r};
web(9,'#7a1c06','rgb(140,0,60)');web(4,'#ff5a12','rgb(140,0,200)');web(1.6,'#ffd36a','rgb(140,0,255)');for(const x of [1.02,1.22])ring(x,.006,'#3a3431',.4,1)}
else{
shaft('#d8c79c','#8a6d3e');band(.752,1.44,'#0a0f22',.14);joint('#35e0c2',.6,.4);wrap(1.02,1.22,'#0d1430','#1c2a58',.6);for(const x of [.76,1.02,1.22,1.43])ring(x,.005,'#35e0c2',.3,.4,.7);
const g1=[c,s];for(let i=0;i<30;i++){const col=i%15,row=i<15?0:1,x=X(1.032+col*.0132),y=(row+.5)*CH/2+(col%2?9:-9);for(const g of g1){g.strokeStyle=g===c?(i%3?'#f1d38a':'#7ff5dd'):'rgb(70,60,200)';g.fillStyle=g.strokeStyle;g.lineWidth=2;symbol(g,i,x,y,6.5)}}
points(.8,1.0,'#35e0c2',3,{wide:.16,glow:.7});points(.84,1.0,'#f1d38a',3,{wide:.1,off:.5,metal:1})}
if(id!=='carbon')front(id==='molten'?'#2a2523':id==='afterhours'?'#dffbf4':undefined);back();return [a,b];
}
function symbol(g,i,x,y,r){
const L=(...p)=>{g.beginPath();g.moveTo(x+p[0]*r,y+p[1]*r);for(let k=2;k<p.length;k+=2)g.lineTo(x+p[k]*r,y+p[k+1]*r);g.stroke()},O=(a,b,q,f)=>{g.beginPath();g.arc(x+a*r,y+b*r,q*r,0,TAU);f?g.fill():g.stroke()},A=(a,b,q,s,e)=>{g.beginPath();g.arc(x+a*r,y+b*r,q*r,s,e);g.stroke()};
[()=>{A(0,0,.9,.6,5.7);A(.45,0,.75,1.1,5.2)},()=>{O(0,0,.9);L(-.5,0,.5,0)},()=>{L(-.6,-.9,.6,-.9,.6,.9,.2,.6,-.2,.9,-.6,.6,-.6,-.9);L(-.3,-.3,.3,-.3)},()=>{L(0,-1,0,1);O(0,0,.35)},()=>{L(-.8,-.5,.8,-.5,.8,.1,-.8,.1,-.8,-.5);L(0,.1,0,1)},()=>{L(-.7,0,.7,0,.7,.9,-.7,.9,-.7,0);A(0,0,.5,Math.PI,TAU)},
()=>{L(-.9,.5,-.9,-.5,.9,-.5,.9,.5,-.9,.5);O(-.4,.8,.18);O(.4,.8,.18)},()=>{L(-.6,1,-.6,-1);L(.6,1,.6,-1);A(0,-1,.6,0,Math.PI);L(-1,.5,1,.5)},()=>{O(-.4,0,.45);L(.05,0,1,0,1,.4);L(.6,0,.6,.3)},()=>{O(0,0,.95);O(0,0,.4)},()=>{L(-.6,-1,.6,-1,.6,1,-.6,1,-.6,-1);L(-.3,.5,.3,.5)},()=>{O(0,0,.95);L(0,-.6,0,0,.5,.2)},
()=>{L(-1,.1,1,-.8,.1,.9,-.1,.2,-1,.1)},()=>{L(-.9,-1,-.9,1);L(-.9,-.7,.9,-.2,-.9,.2)},()=>{L(-.6,-.1,0,-.8,.6,-.1);L(-.6,.3,0,1,.6,.3)},()=>{L(-1,.2,1,.2,.6,.8,-.6,.8,-1,.2);L(0,.2,0,-.9,.6,-.2)},()=>{for(let a=0;a<3;a++)for(let b=0;b<=a;b++)O((b-a/2)*.75,(a-1)*.65,.28)},()=>{O(0,-.1,.75);L(-.4,.9,.4,.9)},
()=>{L(-.6,-.9,-.6,.9);L(.6,-.9,.6,.9);O(0,0,.3,1)},()=>{L(-.9,-.6,.9,-.6,.9,.6,-.9,.6,-.9,-.6);L(-.9,-.6,0,.1,.9,-.6)},()=>{L(-.9,.8,-.9,-.8,.9,-.8,.9,.8,-.1,.8,.2,.4)},()=>{O(-.6,.4,.33);O(.6,.4,.33);O(0,-.5,.33)},()=>{L(-.9,-.9,-.9,.9);L(.9,-.9,.9,.9);A(0,-.6,.95,.35,2.8)},()=>{O(0,-.45,.42);O(0,.45,.5)},()=>{L(-.9,-.6,.9,-.6,.9,.7,-.9,.7,-.9,-.6);O(0,.05,.4)},
()=>{A(-.45,0,.5,1.2,5.1);A(.45,0,.5,-1.9,1.9)},()=>{L(-.9,.4,-.9,-.4,.4,-.4,.9,.4,-.9,.4);O(-.4,.7,.2);O(.4,.7,.2)},()=>{L(-.9,-.3,-.3,-.3,.2,.1,.9,.3,.9,.6,-.9,.6,-.9,-.3)},()=>{O(0,.3,.5,1);for(const a of [-.75,-.25,.25,.75])O(a,-.45+Math.abs(a)*.4,.2,1)},()=>{O(0,0,.95);O(0,0,.6);O(0,0,.25,1)}][i]();
}
return {CUE_SIZE,FONT,LAYER_NAMES,LAYER_SIZE,TEXT,canvas,cueSheets,felt,layer,noise3,numbers,symbol}});
def('shaders.js',()=>{
const FRAME=`
layout(std140) uniform Frame{
mat4 VP;          // world to screen
vec4 Eye;         // camera, time
vec4 Lamp;        // middle of the lamp, brightness
vec4 LampB;       // half length, half width, round corners, how even the light is
vec4 LampC;       // color, exposure
vec4 Up;          // light from above, strength of reflections
vec4 Down;        // light from below, 1 while the surroundings are photographed for reflections
vec4 Fog;         // color, density
vec4 KeyD;        // direction of the big light of the room, detail level 0 to 2
vec4 KeyC;        // its color, white flash
vec4 BoxA;        // the room, for reflections in floors
vec4 BoxB;
vec4 Cloth;       // color of the cloth, 1 if the table is there
vec4 Wave;        // the slate as a trampoline: x, z, strength, time
};
const float HX=1.27,HZ=.635,PI=3.14159265;
`;
const COMMON=FRAME+`
uniform samplerCube uEnv;
vec3 lin(vec3 c){return c*(c*(c*.305306011+.682171111)+.012522878);}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec3 env(vec3 r,float rough){vec3 c=textureLod(uEnv,r,sqrt(rough)*5.5).rgb;return c*c*8.*Up.w;}
float lampE(vec3 p,vec3 n){
if(p.y>Lamp.y-.02)return 0.;float e=0.;
for(int i=-1;i<2;i++){vec3 d=Lamp.xyz+vec3(float(i)*LampB.x*.66,0,0)-p;float q=dot(d,d);e+=max(dot(n,d)+.02,0.)*d.y/(q*q);}
float a=e*.36,w=smoothstep(2.6,1.2,length(p.xz*vec2(.62,1.)));return mix(a,max(dot(n,normalize(vec3(clamp(p.x,-LampB.x,LampB.x),Lamp.y,Lamp.z)-p)),0.),LampB.w*w)*Lamp.w;
}
float lampSeen(vec3 p,vec3 r,float s){
float h=Lamp.y-p.y;if(r.y<.02||h<.02)return 0.;float t=h/r.y;vec2 q=abs(p.xz+r.xz*t-Lamp.xz)-LampB.xy+LampB.z;
float d=length(max(q,0.))+min(max(q.x,q.y),0.)-LampB.z,w=.012+s*t,a=LampB.x*LampB.y*4.;
return smoothstep(w,-w,d)*a/(a+w*w*3.)*Lamp.w;
}
vec3 around(vec3 n){return mix(Down.rgb,Up.rgb,n.y*.5+.5)+KeyC.rgb*max(dot(n,KeyD.xyz),0.);}
vec4 done(vec3 c,vec3 p){
float f=1.-exp(-Fog.a*max(0.,distance(p,Eye.xyz)-1.5));c=mix(c,Fog.rgb,f);
if(Down.w>.5)return vec4(sqrt(clamp(c/8.,0.,1.)),1);
c=c*LampC.w;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(.4545));c=mix(c,vec3(1),KeyC.w);
float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;return vec4(c+g/255.,1);
}
vec3 waved(vec3 p){                                                     // the slate, the balls and the rails jump on the trampoline
if(Wave.z==0.)return p;float d=distance(p.xz,Wave.xy),t=Wave.w-d*.22;if(t<0.)return p;
return p+vec3(0,Wave.z*exp(-t*2.6)*exp(-d*.55)*-sin(t*15.),0);
}
`;
const kitVS=(o='')=>o+FRAME+`
layout(location=0)in vec3 aP;layout(location=1)in vec4 aN;layout(location=2)in vec4 aC;layout(location=3)in vec4 aM;layout(location=4)in vec2 aUV;layout(location=5)in vec4 aL;
out vec3 vP,vN,vL;out vec4 vC;out vec2 vUV;flat out vec4 vM;uniform mat4 uModel;uniform float uWaved;
#ifdef BONES
uniform mat4 uBone[BONES];
#endif
#ifdef SOFT
layout(location=6)in vec4 aB;uniform mat4 uSkin[SOFT];
#endif
#ifdef MANY
layout(location=8)in vec4 iA;layout(location=9)in vec4 iB;layout(location=10)in vec4 iC;layout(location=11)in vec4 iTint;
#endif
void main(){
mat4 m=uModel;
#ifdef BONES
m=m*uBone[int(aN.w*127.+.5)];
#endif
#ifdef SOFT
float w=aB.z/255.;m=m*(uSkin[int(aB.x+.5)]*(1.-w)+uSkin[int(aB.y+.5)]*w);
#endif
#ifdef MANY
m=m*transpose(mat4(iA,iB,iC,vec4(0,0,0,1)));
#endif
vec4 p=m*vec4(aP,1);vP=p.xyz;if(uWaved>0.&&Wave.z!=0.){float d=distance(vP.xz,Wave.xy),t=Wave.w-d*.22;if(t>0.)vP.y+=uWaved*Wave.z*exp(-t*2.6)*exp(-d*.55)*-sin(t*15.);}
vN=mat3(m)*aN.xyz;vC=aC;vM=vec4(aM.xy/255.,aM.zw);vUV=aUV;vL=aL.rgb*aL.rgb*4.;
#ifdef MANY
vC.rgb*=iTint.rgb;vC.a*=iTint.a;
#endif
gl_Position=VP*vec4(vP,1);
}`;
const kitFS=(o='')=>o+COMMON+`
in vec3 vP,vN,vL;in vec4 vC;in vec2 vUV;flat in vec4 vM;out vec4 o;
uniform sampler2DArray uTex;uniform sampler2D uSign;uniform float uGlow[16];uniform float uOwn;uniform vec4 uTint;uniform float uBright;
#ifdef SHADOW
uniform sampler2DShadow uShadow;uniform mat4 uSun;
#endif
void main(){
vec3 n=normalize(gl_FrontFacing?vN:-vN),v=normalize(Eye.xyz-vP),a=lin(vC.rgb)*uTint.rgb;float rough=vM.x,metal=vM.y,glow=vC.a*4.*uGlow[int(vM.w+.5)];
if(vM.z>254.){vec4 s=texture(uSign,vUV);a*=lin(s.rgb);if(s.a<.35)discard;}
else if(vM.z>.5){vec4 t=texture(uTex,vec3(vUV,vM.z));a*=t.rgb*2.;rough=clamp(rough+(t.a-.5)*.7,.05,1.);}
vec3 l=vL*uBright;if(uOwn>.5){float e=lampE(vP,n);
#ifdef SHADOW
vec4 q=uSun*vec4(vP+n*.012,1);q.xyz=q.xyz/q.w*.5+.5;if(q.z<1.)e*=.25+.75*texture(uShadow,q.xyz-vec3(0,0,.002));
#endif
l=around(n)+LampC.rgb*e*.9;}
vec3 f0=mix(vec3(.04),a,metal),r=reflect(-v,n);float nv=max(dot(n,v),0.);vec3 F=f0+(max(vec3(1.-rough),f0)-f0)*pow(1.-nv,5.);
vec3 r2=r;if(rough<.6){vec3 k=(mix(BoxA.xyz,BoxB.xyz,step(0.,r))-vP)/r;r2=vP+r*max(min(min(k.x,k.y),k.z),0.)-vec3(0,.3,0);}
float seen=clamp(lum(l)*1.5+.08,.1,1.);vec3 s=env(r2,rough)*seen+LampC.rgb*lampE(vP,n)*metal*(.25+rough*.8)+LampC.rgb*lampSeen(vP,r,rough*rough*.8+.004)*5.*step(-.9,vP.y+max(0.,abs(vP.x)-1.6)*3.+max(0.,abs(vP.z)-.95)*3.);
o=done(a*(1.-metal)*l+F*s+a*glow,vP);o.a=uTint.a;
}`;
const clothVS=FRAME+`
layout(location=0)in vec3 aP;layout(location=1)in vec4 aN;out vec3 vP,vN,vQ;uniform mat4 uModel;
void main(){vec4 p=uModel*vec4(aP,1);vP=p.xyz;vQ=aP;vN=mat3(uModel)*aN.xyz;
if(Wave.z!=0.){float d=distance(vP.xz,Wave.xy),t=Wave.w-d*.22;if(t>0.)vP.y+=Wave.z*exp(-t*2.6)*exp(-d*.55)*-sin(t*15.);}
gl_Position=VP*vec4(vP,1);}`;
const clothFS=COMMON+`
in vec3 vP,vN,vQ;out vec4 o;uniform sampler2D uFelt;uniform float uWear;
#ifdef SHADOW
uniform sampler2DShadow uShadow;uniform mat4 uSun;
#endif
float dot1(vec2 p,vec2 c,float r){float d=length(p-c),w=fwidth(d);return smoothstep(r+w,r-w,d);}
void main(){
vec3 n=normalize(vN),v=normalize(Eye.xyz-vP);vec2 q=vQ.xz;float flat1=step(.97,n.y)*step(vQ.y,.004);
vec3 f=texture(uFelt,q/.022).rgb,g=texture(uFelt,q/1.1).rgb;float weave=mix(1.,f.r/.705,.55)*(.965+.07*g.g);
float e=lampE(vP,n);
vec2 d=vec2(HX,HZ)-abs(q);float edge=min(d.x+(1.-step(abs(q.y),HZ-.06))*.4,d.y+(1.-step(abs(q.x),HX-.06))*.4);
float ao=mix(1.,.62+.38*smoothstep(-.012,.045,edge),flat1);if(vQ.y>.004)ao*=mix(.5,1.,smoothstep(.0,.034,vQ.y+max(0.,n.y)*.03));
#ifdef SHADOW
vec4 k=uSun*vec4(vP+n*.006,1);k.xyz=k.xyz/k.w*.5+.5;if(k.z<1.){float s=0.;vec2 px=vec2(1.2)/vec2(textureSize(uShadow,0));for(int i=0;i<4;i++)s+=texture(uShadow,k.xyz+vec3(vec2(i&1,i>>1)*2.*px-px,-.0015));e*=.3+.7*s*.25;}
#endif
vec3 c=Cloth.rgb*weave*(LampC.rgb*e+around(n)*.55)*ao;
float marks=max(dot1(q,vec2(.635,0),.0062),dot1(q,vec2(-.635,0),.0045)*.7)*flat1,line=smoothstep(.0016,.0004,abs(q.x+.635))*flat1*.13;
c=mix(c,c*.32,marks);c+=c*line;c*=1.+uWear*.09*(texture(uFelt,q*.37+.2).g-.5)*flat1;
float nv=max(dot(n,v),0.);c+=Cloth.rgb*e*.22*pow(1.-nv,3.);
o=done(c,vP);
}`;
const ballVS=FRAME+`
layout(location=0)in vec3 aP;layout(location=1)in vec4 iP;layout(location=2)in vec4 iQ;layout(location=3)in vec4 iI;
out vec3 vP,vN,vO;flat out vec4 vI;
vec3 turn(vec4 q,vec3 v){vec3 t=2.*cross(q.xyz,v);return v+q.w*t+cross(q.xyz,t);}
void main(){vO=aP;vN=turn(iQ,aP);vec3 c=iP.xyz;if(Wave.z!=0.&&c.y>-.03){float d=distance(c.xz,Wave.xy),t=Wave.w-d*.22;if(t>0.)c.y+=Wave.z*exp(-t*2.6)*exp(-d*.55)*-sin(t*15.);}
vP=c+vN*iP.w;vI=vec4(iI.xyz,iP.w);gl_Position=VP*vec4(vP,1);}`;
const ballFS=(o='')=>o+COMMON+`
in vec3 vP,vN,vO;flat in vec4 vI;out vec4 o;
uniform sampler2D uNum;uniform sampler3D uNoise;uniform int uSet;uniform vec3 uPal[16];uniform vec4 uBall[16];uniform float uDots;uniform vec3 uBare;
struct Skin{vec3 a;vec3 glow;float rough,metal,coat,soft;};
float vein(vec3 p,float k){vec4 w=texture(uNoise,p*.55);float a=texture(uNoise,p*.9+w.xyz*.5).x;return pow(1.-abs(a*2.-1.),k);}
Skin skin(int id,vec3 q,vec3 v){
Skin s;s.rough=.05;s.metal=0.;s.coat=1.;s.soft=0.;s.glow=vec3(0);vec3 col=uPal[id],ivory=vec3(.86,.8,.66);
float w=max(fwidth(q.y),.001)*.75,ink=id==0?0.:id>8?smoothstep(.5+w,.5-w,abs(q.y)):1.;
float r=length(q.xy),rw=max(fwidth(r),.001)*.75,spot=id==0?0.:smoothstep(.375+rw,.375-rw,r),ring=0.,num=0.;
vec2 u=vec2(q.x*sign(q.z),-q.y)/.375*.36;num=texture(uNum,(vec2(id&3,id>>2)+.5+clamp(u,-.48,.48))/4.).r;num=smoothstep(.3,.7,num)*spot;
if(uSet==0){s.a=mix(ivory,col,ink);if(id==0)s.a=vec3(.9,.87,.78);s.a=mix(s.a,ivory,spot);s.a=mix(s.a,vec3(.012),num);}
else if(uSet==1){                                                     // Sea Glass: frosted, light comes through
float n=texture(uNoise,q*1.6).z;vec3 g=id==8?vec3(.03,.045,.045):mix(col,vec3(lum(col)),.18)*1.15+.05;s.a=mix(vec3(.66,.76,.72),g,ink)*(.86+.28*n);if(id==0)s.a=vec3(.8,.88,.85)*(.92+.16*n);
s.rough=.42+.2*n;s.soft=1.;s.coat=.55;s.a=mix(s.a,vec3(.82,.88,.84),spot);s.a=mix(s.a,vec3(.01,.03,.04),num);}
else if(uSet==2){                                                     // Candy Chrome: color over mirror, with flakes
float n=texture(uNoise,q*9.).w,f=smoothstep(.62,.8,n);vec3 pearl=vec3(.82,.8,.78);s.a=mix(pearl,col*1.35+.02,ink)*(1.+.5*f);if(id==0)s.a=vec3(.93,.92,.9);if(id==8)s.a=vec3(.035)*(1.+3.*f);
s.metal=id==0?.25:.82;s.rough=.16;s.a=mix(s.a,vec3(.86,.84,.8),spot);s.metal*=1.-spot;s.a=mix(s.a,vec3(.01),num);}
else if(uSet==3){                                                     // Black Marble: fine veins under a clear coat
float a=vein(q*.8+float(id)*.37,14.),b=vein(q*1.7+float(id)*.21,22.);vec3 stone=vec3(.012,.012,.014)+texture(uNoise,q*1.2).y*.012,white=vec3(.76,.74,.7)-a*.42-b*.24;
vec3 dark=stone+col*(.34+.5*texture(uNoise,q*.8).x)+(col*.9+vec3(.32,.28,.2))*a*.7+col*b*.5;if(id==8)dark=stone+vec3(.75,.58,.3)*a*.8+vec3(.4)*b*.35;
s.a=mix(white,dark,ink);if(id==0)s.a=vec3(.86,.84,.8)-a*.2;s.rough=.03;s.a=mix(s.a,vec3(.86,.82,.74),spot);s.a=mix(s.a,vec3(.01),num);}
else if(uSet==4){                                                     // Porcelain Blue: painted by hand
float an=atan(q.x,q.z),h=q.y,pt=0.;vec3 china=vec3(.88,.9,.92),blue=vec3(.02,.07,.34);float fl=abs(fract(an*8./6.2831853+.5)-.5)*2.;
float vine=smoothstep(.05,.0,abs(h-.075*sin(an*8.))),leaf=smoothstep(.1,.02,length(vec2((fl-.5)*.42,h-.02)))+smoothstep(.09,.02,length(vec2((1.-fl)*.4,abs(h)-.22)));
float rim=smoothstep(.02,.008,abs(abs(h)-.56))+smoothstep(.012,.004,abs(abs(h)-.62)),cap=smoothstep(.03,.0,abs(length(q.xz)-.42-.05*cos(an*10.)))*step(.62,abs(h));
s.a=mix(china,mix(col*.9+.01,china,clamp(vine+leaf*.85,0.,1.)*.62),ink);s.a=mix(s.a,blue,clamp(rim+cap,0.,1.)*(1.-ink)*.9);if(ink>.5&&id<8)s.a=mix(s.a,china,clamp(rim+cap,0.,1.)*.7);
if(id==0){s.a=mix(vec3(.93,.94,.94),blue,clamp(cap,0.,1.)*.5);}if(id==8)s.a=mix(vec3(.012,.014,.03),vec3(.2,.32,.75),clamp(vine+leaf+rim+cap,0.,1.)*.6);
s.rough=.04;ring=smoothstep(.375+rw,.375-rw,r)-smoothstep(.335+rw,.335-rw,r);s.a=mix(s.a,china,spot);s.a=mix(s.a,blue,ring*.9);s.a=mix(s.a,vec3(.01,.02,.09),num);}
else if(uSet==5){                                                     // Neon Circuit: rings under smoked resin
float n=texture(uNoise,q*.7).x,inn=max(dot(normalize(vN),v),0.);vec3 lit=id==8?vec3(.55,.62,.7):normalize(col+.04)*1.25;
float y=abs(q.y),e=id>8?abs(y-.42):abs(y-.0),g=exp(-e*e*900.)+.22*exp(-e*22.),an=atan(q.x,q.z)*7./PI,tr=smoothstep(.06,.02,abs(fract(an)-.5)*step(.1,y)*step(y,id>8?.3:.62)+step(y,.1)+step(id>8?.3:.62,y));
vec3 body=mix(vec3(.36,.38,.42),vec3(.012,.014,.02)+lit*.05,ink);if(id<8&&id>0)body=vec3(.014,.015,.022)+lit*.11*(.6+.8*n);if(id==0)body=vec3(.74,.78,.82);
s.a=body;s.glow=lit*(g*(id==8?1.1:2.1)+tr*.5)*(id==0?.35:1.)*(.5+.5*inn);if(id==0)s.glow=vec3(.25,.9,.85)*exp(-pow(abs(q.y)-.0,2.)*2600.)*.6;
s.rough=.04;s.a=mix(s.a,vec3(.015),spot);s.glow=mix(s.glow,vec3(0),spot);s.glow+=vec3(.95,.97,1.)*num*1.15;}
else if(uSet==6){                                                     // Solar Flare: moving fire
float t=Eye.w*.035;vec4 n=texture(uNoise,q*.55+vec3(t,-t*.6,t*.4)),m=texture(uNoise,q*1.3+n.xyz*.7-vec3(0,t*1.4,0));float k=smoothstep(.25,.85,m.x*.65+n.z*.5),h=pow(1.-abs(m.y*2.-1.),5.);
vec3 hot=col*1.5+vec3(.12,.03,.0),fire=mix(col*.16,hot,k)+(hot+vec3(.55,.35,.12))*h*.75,crust=vec3(.52,.47,.42)*(.55+.6*n.y)+vec3(1.,.45,.12)*h*.25;
if(id==8)fire=vec3(.012)+vec3(1.,.42,.08)*h*.85;s.a=mix(crust,fire*.5,ink);s.glow=fire*ink*(id==8?.9:.62);if(id==0){s.a=vec3(.9,.86,.78);s.glow=vec3(1.,.6,.25)*h*.14;}
s.rough=.12;s.a=mix(s.a,vec3(.9,.86,.76),spot);s.glow*=1.-spot;s.a=mix(s.a,vec3(.01),num);}
else{                                                                 // Deep Space: every ball its own nebula
vec3 p=q*.6+float(id)*.31;vec4 n=texture(uNoise,p),m=texture(uNoise,p*1.7+n.xyz*.45);float cl=smoothstep(.35,.9,m.x*.7+n.y*.45),st=pow(texture(uNoise,q*3.1+float(id)).w,22.)*9.+pow(texture(uNoise,q*5.3).z,26.)*7.;
vec3 sp=vec3(.006,.008,.02)+col*(.1+1.1*cl*cl)+vec3(.25,.18,.4)*pow(m.y,4.)*.5;if(id==8)sp=vec3(.004,.004,.01)+vec3(.24,.3,.5)*pow(cl,3.)*.35;
if(id==9){float an=atan(q.z,q.x),rr=length(vec3(q.x,q.y*2.4,q.z));sp+=vec3(1.,.8,.5)*pow(max(0.,cos(an*2.+q.y*14.)),6.)*.35;}
float cr=texture(uNoise,q*1.4).z,cr2=texture(uNoise,q*3.).x;vec3 moon=vec3(.56,.56,.58)*(.62+.55*cr)-.12*smoothstep(.62,.7,cr2);s.a=mix(moon,sp*.7,ink);s.glow=(sp*.35+vec3(.9,.95,1.)*st)*ink;if(id==0){s.a=vec3(.84,.85,.88)*(.8+.3*cr);s.glow=vec3(0);}
s.rough=.05;s.a=mix(s.a,vec3(.82,.84,.9),spot);s.glow*=1.-spot;s.a=mix(s.a,vec3(.01,.01,.03),num);}
return s;
}
void main(){
vec3 n=normalize(vN),v=normalize(Eye.xyz-vP),q=normalize(vO);int id=int(vI.x+.5);float rad=vI.w,alpha=vI.y;Skin s=skin(id,q,v);
vec3 aq=abs(q);float dd=length(vec3(1.-max(aq.x,max(aq.y,aq.z)),aq.x+aq.y+aq.z-max(aq.x,max(aq.y,aq.z)),0.)),dw=fwidth(dd);s.a=mix(s.a,vec3(.75,.05,.04),smoothstep(.13+dw,.13-dw,dd)*uDots*(id==0?1.:0.));
vec3 to=vec3(clamp(vP.x,Lamp.x-LampB.x,Lamp.x+LampB.x),Lamp.y,Lamp.z)-vP;float dl=dot(n,normalize(to)),E=lampE(vP-n*rad,vec3(0,1,0)),inside=vI.z;
float wrap=mix(.22,.6,s.soft),di=max(0.,(dl+wrap)/(1.+wrap));
float near1=1.;vec3 r=reflect(-v,n);float hitT=1e9;int hit=-1;
for(int i=0;i<16;i++){vec4 b=uBall[i];if(b.w<=0.||i==id)continue;vec3 d=b.xyz-vP;float q2=dot(d,d);near1-=.75*max(0.,dot(n,d)/sqrt(q2)+.15)*b.w*b.w/q2;
#ifdef MIRROR
float k=dot(d,r);if(k>0.){float h=k*k-q2+b.w*b.w;if(h>0.){float t=k-sqrt(h);if(t>0.&&t<hitT){hitT=t;hit=i;}}}
#endif
}
near1=max(near1,.25);
float low=clamp(.5-n.y*.5,0.,1.),gap=clamp((vP.y)/rad*.5,0.,1.),onTable=step(-.02,vP.y)*Cloth.w;
vec3 bounce=Cloth.rgb*(LampC.rgb*E+Up.rgb*.4)*low*(.25+.6*gap)*onTable,sky=around(n)*mix(1.,.35+.65*(n.y*.5+.5),onTable);
vec3 light=(LampC.rgb*E*di*1.12+sky*.8)*near1+bounce*near1;
float nv=max(dot(n,v),0.),fr=.045+.955*pow(1.-nv,5.);vec3 f0=mix(vec3(.045),s.a,s.metal),F=f0+(1.-f0)*pow(1.-nv,5.)*(1.-s.rough);
vec3 m;if(r.y<0.&&onTable>.5){float t=vP.y/-r.y;vec3 h=vP+r*t;float on=step(abs(h.x),HX+.05)*step(abs(h.z),HZ+.05);m=mix(env(r,s.rough),Cloth.rgb*(LampC.rgb*lampE(h,vec3(0,1,0))+Up.rgb*.4)*smoothstep(0.,rad*1.3,t+rad*.25),on);}else m=env(r,s.rough);
if(hit>=0){vec3 h=vP+r*hitT,hn=normalize(h-uBall[hit].xyz);m=mix(m,uPal[hit]*(LampC.rgb*E*max(0.,hn.y*.6+.4)+.02)+LampC.rgb*lampSeen(h,reflect(r,hn),.03)*2.5,.92);}
float spec=lampSeen(vP,r,s.rough*s.rough*1.6+.0015)*(1.-.0*nv)*near1;
vec3 c=s.a*(1.-s.metal)*light+F*(m*mix(1.,near1,.6)+LampC.rgb*spec*(s.metal>.1?4.2:9.))*mix(.4,1.,s.coat);
if(s.soft>0.)c+=s.a*LampC.rgb*E*(.22*pow(1.-nv,2.)+.18*max(0.,-dl))*s.soft;
if(s.metal>.1)c+=LampC.rgb*lampSeen(vP,r,.0015)*.35;
c+=s.glow*mix(1.,.6,onTable);c*=mix(1.,.16,smoothstep(-.02,-.11,vP.y)*(1.-inside));c=mix(c,c*.55,inside);
o=done(c,vP);o.a=alpha;if(alpha<1.){o.rgb=mix(uBare,o.rgb,.45);o.a=mix(alpha*.55,min(1.,alpha*1.6),pow(1.-nv,2.));}
}`;
const cueVS=FRAME+`
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aUV;out vec3 vP,vN;out vec2 vUV;uniform mat4 uModel;
void main(){vec4 p=uModel*vec4(aP,1);vP=p.xyz;vN=mat3(uModel)*aN;vUV=aUV;gl_Position=VP*vec4(vP,1);}`;
const cueFS=COMMON+`
in vec3 vP,vN;in vec2 vUV;out vec4 o;uniform sampler2D uSkin,uSurf;uniform float uAlpha,uHot,uLit;
void main(){
vec3 n=normalize(vN),v=normalize(Eye.xyz-vP),a=lin(texture(uSkin,vUV).rgb),q=texture(uSurf,vUV).rgb;float nv=max(dot(n,v),0.);
vec3 l=LampC.rgb*lampE(vP,n)*.95+around(n)*.9+Cloth.rgb*LampC.rgb*lampE(vec3(vP.x,0,vP.z),vec3(0,1,0))*max(0.,-n.y)*.4+uLit*(.35+.65*max(0.,dot(n,normalize(v+vec3(0,.6,0)))));
vec3 f0=mix(vec3(.045),a,q.g),F=f0+(max(vec3(1.-q.r),f0)-f0)*pow(1.-nv,5.),r=reflect(-v,n);
float heat=q.b*mix(1.,.72+.28*sin(Eye.w*1.7+vUV.x*40.),uHot);
vec3 c=a*(1.-q.g)*l+F*(env(r,q.r)+LampC.rgb*lampSeen(vP,r,q.r*q.r+.01)*4.+uLit*.5)+a*heat*2.6;
o=done(c,vP);o.a=uAlpha;
}`;
const flatVS=FRAME+`
layout(location=0)in vec3 aP;layout(location=1)in vec2 aU;layout(location=2)in vec4 aS;layout(location=3)in vec4 aC;out vec2 vU;flat out vec4 vS;out vec4 vC;
void main(){vU=aU;vS=aS;vC=aC;vec3 p=aP;if(Wave.z!=0.){float d=distance(p.xz,Wave.xy),t=Wave.w-d*.22;if(t>0.)p.y+=Wave.z*exp(-t*2.6)*exp(-d*.55)*-sin(t*15.);}gl_Position=VP*vec4(p,1);}`;
const flatFS=FRAME+`
in vec2 vU;flat in vec4 vS;in vec4 vC;out vec4 o;uniform sampler2D uFelt;uniform float uDark;
float W;float edge(float d){return smoothstep(W,-W,d);}
void main(){
vec2 fw=max(fwidth(vU),vec2(1e-5));W=(fw.x+fw.y)*.38;float a=1.,t=vS.x;vec3 c=vC.rgb;
if(t<.5){float d=abs(vU.y)-vS.y,k=fw.y;a=clamp(-d/k+.5,0.,1.)*min(1.,vS.y*2./k+.25);if(vS.z>0.){float s=abs(fract((vU.x+vS.w)/vS.z)-.5)*vS.z-vS.z*.29;a*=clamp(-s/fw.x+.5,0.,1.);}}
else if(t<1.5){float d=abs(length(vU)-vS.y)-vS.z;a=edge(d);if(vS.w>0.){float an=atan(vU.y,vU.x)/6.2831853+.5;a*=step(fract(an*vS.w),.55);}}
else if(t<2.5)a=smoothstep(vS.y,vS.y-vS.z,length(vU));
else if(t<3.5){                                                       // shadow of a ball under a long lamp: dark where it touches, soft around it
float q=length(vU)/vS.y,h=vS.w;float k=pow(1.+q*q*mix(1.,.5,h),-1.5)*mix(1.,.45,h);o=vec4(vec3(1.-vS.z*k*smoothstep(4.,2.6,q)),1);return;}
else if(t<4.5){vec2 q=abs(vU)-vS.yz+.01;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.01;a=vS.w>0.?edge(abs(d)-vS.w):edge(d);}
else if(t<5.5){vec2 q=abs(vU)-vS.yz;float n=texture(uFelt,vU*1.7).g,m=texture(uFelt,vU*3.9+.3).g,k=1.-abs(n*2.-1.),cr=smoothstep(.93,1.,k)+.6*smoothstep(.95,1.,1.-abs(m*2.-1.)),e=smoothstep(.0,-.03,max(q.x,q.y)+n*.02);a=(.34+.5*cr+.12*m)*e;c=mix(c,vec3(1),cr*.7);}   // ice
else if(t<6.5){float k=fract(vU.x/vS.y+abs(vU.y)*vS.z-Eye.w*vS.w);a=smoothstep(.5,.44,k)*smoothstep(.0,.06,k);}                              // chevrons that run along
else if(t<7.5){float l=length(vU),d=l/vS.y;a=max(0.,1.-d);a*=a*smoothstep(vS.z*.82,vS.z*1.02+.0001,l);}
else if(t<8.5){vec2 q=vU;float d=max(abs(q.x)*.866+q.y*.5,-q.y)-vS.y*.5;a=vS.z>0.?edge(abs(d)-vS.z):edge(d);}                                  // triangle
else{float d=min(max(abs(vU.x+vU.y)*.7071-vS.z,abs(vU.x-vU.y)*.7071-vS.y),max(abs(vU.x-vU.y)*.7071-vS.z,abs(vU.x+vU.y)*.7071-vS.y));a=edge(d);} // cross
if(uDark>.5){o=vec4(mix(vec3(1),c,a*vC.a),1);return;}
a*=vC.a;if(a<.004)discard;o=vec4(c,a);
}`;
const spriteVS=FRAME+`
layout(location=0)in vec2 aP;layout(location=1)in vec4 iP;layout(location=2)in vec4 iC;layout(location=3)in vec4 iS;out vec2 vU;out vec4 vC;flat out float vT;uniform vec3 uRight,uTop;
void main(){vU=aP;vC=iC;vT=iS.x;float c=cos(iS.y),s=sin(iS.y);vec2 q=vec2(aP.x*c-aP.y*s,aP.x*s+aP.y*c)*iP.w;vec3 p=iP.xyz;
if(iS.x>1.5&&iS.x<2.5){float f=cos(iS.z);p+=uRight*(aP.x*c-aP.y*f*s)*iP.w+uTop*(aP.x*s+aP.y*f*c)*iP.w*.62;}else p+=uRight*q.x*iS.w+uTop*q.y;gl_Position=VP*vec4(p,1);if(iS.x>.5&&iS.x<1.5)gl_Position.z-=.0006*gl_Position.w;}`;
const spriteFS=`
in vec2 vU;in vec4 vC;flat in float vT;out vec4 o;
void main(){float d=length(vU);vec3 c=vC.rgb;float a;
if(vT<.5){a=smoothstep(1.,.1,d);a*=a*vC.a;o=vec4(c*a,a);}                                      // puff
else if(vT<1.5){a=max(0.,1.-d);a=a*a*a*.8+.2*pow(max(0.,1.-d*2.6),2.);o=vec4(c*a*vC.a,0);}     // glow
else if(vT<2.5){a=step(abs(vU.x),.98)*step(abs(vU.y),.98)*vC.a;o=vec4(c*a,a);}                 // confetti
else if(vT<3.5){a=smoothstep(1.,.82,d)*smoothstep(.6,.8,d)*vC.a;o=vec4(c*a,a);}                // ring
else{a=smoothstep(1.,.0,abs(vU.x))*smoothstep(1.,.3,abs(vU.y))*vC.a;o=vec4(c*a,0);}            // streak
}`;
const skyVS=`layout(location=0)in vec2 aP;out vec2 vU;void main(){vU=aP;gl_Position=vec4(aP,1.,1.);}`;
const skyFS=body=>COMMON+`
in vec2 vU;out vec4 o;uniform mat4 uBack;uniform sampler2D uFelt;uniform vec4 uP[4];
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float clouds(vec2 p){return soft(p)*.5+soft(p*2.1+3.)*.27+soft(p*4.3+7.)*.15+soft(p*8.7)*.08;}
${body}
void main(){vec4 p=uBack*vec4(vU,1,1);vec3 d=normalize(p.xyz/p.w-Eye.xyz);vec3 c=sky(d);o=done(c,Eye.xyz);}`;
const paneFS=body=>COMMON+`
in vec3 vP,vN,vL;in vec4 vC;in vec2 vUV;flat in vec4 vM;out vec4 o;uniform sampler2D uFelt,uSign;uniform vec4 uP[4];
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
${body}
void main(){vec3 v=normalize(Eye.xyz-vP);vec4 c=pane(vUV,vP,v);if(Down.w>.5&&c.a<.5)discard;o=done(c.rgb/max(c.a,.001),vP);o=vec4(o.rgb*c.a,c.a);}`;
const depthFS=`void main(){}`;
return {FRAME,ballFS,ballVS,clothFS,clothVS,cueFS,cueVS,depthFS,flatFS,flatVS,kitFS,kitVS,paneFS,skyFS,skyVS,spriteFS,spriteVS}});
def('view.js',()=>{
const {GPU,Program,Shape,Texture,Target}=$('gl.js');
const {Mesh,hex}=$('mesh.js');
const {M4,Q,clamp,mix}=$('math.js');
const {R,HX,HZ}=$('table.js');
const {QUALITY}=$('data.js');
const {FALLING,POTTED,OFF}=$('physics.js');
const {tableMesh,clothMesh,lampMesh,cueShape,ballShape,LAMP,FLAP,EZ}=$('model.js');
const {layer,LAYER_NAMES,LAYER_SIZE,felt,noise3,numbers,cueSheets,CUE_SIZE,canvas}=$('paint.js');
const S=$('shaders.js');
const lin=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};
const linear=c=>hex(c).map(lin);
const base=['#f3ead2','#f3b50b','#1b45b0','#d0201d','#5a2f97','#ee6a14','#0c7a43','#8a1d24','#0b0b0c'];
const sets={seaglass:['#f3f3ee','#e9c04a','#4a86c9','#d8625c','#8b6cbe','#ee955a','#4aa57c','#a34f59','#101a1a'],candy:['#f3ead2','#ffb700','#0f49e0','#ea0f1c','#7a21c9','#ff5a00','#00994a','#a10a2a','#101012'],
porcelain:['#f3f3f3','#d99a00','#143c9c','#bb2020','#59329a','#dc6312','#10764a','#7c1d2c','#0b0d18'],neon:['#f3f3f3','#ffc400','#1767ff','#ff2234','#a13cff','#ff7a1a','#12d67a','#d1224f','#c9d4e2'],space:['#f3f3f3','#ffb52a','#2a62ff','#ff3a3a','#9a4dff','#ff7d2a','#1fc487','#d93a68','#1a1c28']};
const SETS=['classic','seaglass','candy','marble','porcelain','neon','solar','space'];
const palette=id=>{const c=sets[id]||base;return Array.from({length:16},(_,i)=>c[i>8?i-8:i])};
const QUADS=700;
class Flats{
constructor(gpu){
const idx=new Uint16Array(QUADS*6);for(let i=0;i<QUADS;i++)idx.set([0,1,2,0,2,3].map(k=>k+i*4),i*6);
const layout=[[0,3,'float'],[1,2,'float'],[2,4,'float'],[3,4,'ubyte',true]];this.buf=new ArrayBuffer(QUADS*160);this.f=new Float32Array(this.buf);this.u=new Uint8Array(this.buf);
this.shape=new Shape(gpu,{layout,index:idx,room:QUADS*160,moving:true});this.lists={dark:[],mix:[],add:[],top:[]};this.n=0;
}
clear(){this.n=0;for(const k in this.lists)this.lists[k].length=0}
put(list,x,y,z,hx,hz,turn,s0,s1,s2,s3,color,alpha,ux=hx,uz=hz,u0=0){
if(this.n>=QUADS)return;const n=this.n++,c=Math.cos(turn),s=Math.sin(turn),f=this.f,u=this.u;this.lists[list].push(n);
for(let k=0;k<4;k++){const a=k===0||k===3?-1:1,b=k<2?1:-1,i=n*40+k*10,px=a*hx,pz=b*hz;f[i]=x+px*c-pz*s;f[i+1]=y;f[i+2]=z+px*s+pz*c;f[i+3]=a*ux+u0;f[i+4]=b*uz;f[i+5]=s0;f[i+6]=s1;f[i+7]=s2;f[i+8]=s3;const j=i*4+36;u[j]=color[0];u[j+1]=color[1];u[j+2]=color[2];u[j+3]=clamp(alpha,0,1)*255}
}
line(x1,z1,x2,z2,w,color,alpha=1,{dash=0,shift=0,y=.0012,list='mix'}={}){const l=Math.hypot(x2-x1,z2-z1);if(l<1e-5)return;this.put(list,(x1+x2)/2,y,(z1+z2)/2,l/2,w/2+.002,Math.atan2(z2-z1,x2-x1),0,w/2,dash,shift,color,alpha,l/2,w/2+.002,l/2)}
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
class Sprites{
constructor(gpu,max){this.max=max;this.data=new Float32Array(max*12);this.n=0;this.shape=new Shape(gpu,{layout:[[0,2,'float']],data:new Float32Array([-1,-1,1,-1,-1,1,1,1]),mode:'strip',each:{layout:[[1,4,'float'],[2,4,'float'],[3,4,'float']],room:max*48}})}
add(x,y,z,size,r,g,b,a,kind=0,turn=0,flip=0,wide=1){if(this.n>=this.max)return;const i=this.n++*12,d=this.data;d[i]=x;d[i+1]=y;d[i+2]=z;d[i+3]=size;d[i+4]=r;d[i+5]=g;d[i+6]=b;d[i+7]=a;d[i+8]=kind;d[i+9]=turn;d[i+10]=flip;d[i+11]=wide}
}
class View{
constructor(el){
const gpu=this.gpu=new GPU(el),gl=gpu.gl;this.el=el;this.time=0;this.frame=new Float32Array(68);this.vp=new Float32Array(16);this.back=new Float32Array(16);this.v=new Float32Array(16);this.p=new Float32Array(16);
this.eye=[0,1,2];this.shift=[0,0];this.level='mid';this.wave=[0,0,0,0];this.glow=new Float32Array(16).fill(1);this.tint=[1,1,1,1];this.one=M4.one();this.lampSwing=[0,0];this.lampOn=1;this.flash=0;this.w=this.h=1;this.cloth=[.02,.2,.08];
this.ubo={gpu,make:()=>{this.ub=gl.createBuffer();gl.bindBuffer(gl.UNIFORM_BUFFER,this.ub);gl.bufferData(gl.UNIFORM_BUFFER,272,gl.DYNAMIC_DRAW)},free(){}};gpu.keep(this.ubo);
this.programs={};this.flats=new Flats(gpu);this.sprites=new Sprites(gpu,QUALITY.high.particles+260);
this.felt=new Texture(gpu,{w:256,h:256,repeat:true,source:felt()});this.noise=new Texture(gpu,{kind:'3d',w:32,h:32,d:32,repeat:true,source:noise3()});this.nums=new Texture(gpu,{w:1024,h:1024,source:numbers()});
this.layers=new Texture(gpu,{kind:'array',w:LAYER_SIZE,h:LAYER_SIZE,d:LAYER_NAMES.length,repeat:true,source:LAYER_NAMES.map(layer)});
this.noEnv=new Texture(gpu,{kind:'cube',w:1,h:1,mips:false});this.noEnv.make=function(){Texture.prototype.make.call(this);const g=this.gpu.gl;for(let i=0;i<6;i++)g.texSubImage2D(g.TEXTURE_CUBE_MAP_POSITIVE_X+i,0,0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([40,40,46,255]))};this.noEnv.make();
this.env=new Texture(gpu,{kind:'cube',w:128,h:128});this.envTarget=new Target(gpu,{color:this.env,w:128,h:128});this.white=new Texture(gpu,{w:2,h:2,source:new Uint8Array(16).fill(255)});
this.quad=new Shape(gpu,{layout:[[0,2,'float']],data:new Float32Array([-1,-1,3,-1,-1,3])});
this.clothShape=new Shape(gpu,clothMesh().pack());this.cues={};this.meshes=new Map();this.balls={};for(const k in QUALITY)this.ballsFor(k);
this.ballData=new Float32Array(40*12);this.ballPos=new Float32Array(64);this.setBalls('classic');this.quality('mid');this.resize(el.clientWidth||1280,el.clientHeight||720,1);
gpu.onback=()=>{this.capture()};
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
mesh(key,build){let s=this.meshes.get(key);if(!s){const m=build();s=new Shape(this.gpu,m.pack?m.pack():m);this.meshes.set(key,s)}return s}
setRoom(room,light={}){
const old=this.room;if(old)for(const s of old.shapes)this.gpu.drop(s);if(old&&old.sign)this.gpu.drop(old.sign);if(old)for(const p of old.own)this.gpu.drop(p);
const g=this.gpu,shapes=[],own=[],keep=s=>{shapes.push(s);return s},make=(fn,l)=>{const m=new Mesh();fn(m);return keep(new Shape(g,m.pack(l)))};
const o=this.room={def:room,shapes,own,baked:!!light.room,tableBaked:!!light.table};
o.main=make(m=>room.build(m),light.room);o.top=room.top?make(m=>room.top(m),light.top):null;
const t=tableMesh(room.style);o.table=keep(new Shape(g,t.pack(light.table)));o.lamp=keep(new Shape(g,lampMesh(room.lamp?.kind||'glass',room.lamp||{}).pack()));
o.props={};for(const k in room.props||{})o.props[k]=make(room.props[k]);
if(room.signs){const c=canvas(room.signSize||1024);room.signs(c.getContext('2d'),c.width,c);o.sign=new Texture(g,{w:c.width,h:c.height,source:c});o.signCanvas=c}
o.sky=new Program(g,'sky '+room.id,S.skyVS,S.skyFS(room.sky||'vec3 sky(vec3 d){return vec3(.01);}'));own.push(o.sky);
o.panes=(room.panes||[]).map(p=>{const pr=new Program(g,'pane '+room.id,S.kitVS(),S.paneFS(p.glsl));own.push(pr);return {...p,program:pr,shape:make(p.build)}});
this.params=new Float32Array(16);this.glow.fill(1);this.capture();return o;
}
repaint(){if(this.room?.sign)this.room.sign.put(this.room.signCanvas)}
look(){return this.room?.def.look||{}}
fill(vp,eye,photo=false){
const f=this.frame,L=this.look(),l=L.lamp||[1,.86,.66],set=(i,a,b,c,d)=>{f[i]=a;f[i+1]=b;f[i+2]=c;f[i+3]=d};f.set(vp);
const up=L.up||[.2,.2,.24],down=L.down||[.08,.07,.07],fog=L.fog||[0,0,0,0],key=L.key||{d:[0,1,0],c:[0,0,0]},box=L.box||[[-6,-.79,-5],[6,2.6,5]],kl=Math.hypot(...key.d)||1;
set(16,...eye,this.time);set(20,this.lampSwing[0],LAMP.y,this.lampSwing[1],this.lampOn*(L.power??1));set(24,LAMP.hx,LAMP.hz,LAMP.round,L.even??.62);set(28,...l,L.exposure??1);set(32,...up,L.env??1);set(36,...down,photo?1:0);set(40,...fog);
set(44,key.d[0]/kl,key.d[1]/kl,key.d[2]/kl,this.detail);set(48,...key.c,this.flash);set(52,...box[0],0);set(56,...box[1],0);set(60,...this.cloth,1);set(64,...this.wave);
const gl=this.gpu.gl;gl.bindBuffer(gl.UNIFORM_BUFFER,this.ub);gl.bufferSubData(gl.UNIFORM_BUFFER,0,f);gl.bindBufferBase(gl.UNIFORM_BUFFER,0,this.ub);
}
capture(){
if(!this.room)return;const gl=this.gpu.gl,eye=[0,.42,0],view=new Float32Array(16),lens=M4.lens(new Float32Array(16),Math.PI/2,1,.05,400),vp=new Float32Array(16),keep=this.env;this.env=this.noEnv;const w=this.wave;this.wave=[0,0,0,0];
const dirs=[[[1,0,0],[0,-1,0]],[[-1,0,0],[0,-1,0]],[[0,1,0],[0,0,1]],[[0,-1,0],[0,0,-1]],[[0,0,1],[0,-1,0]],[[0,0,-1],[0,-1,0]]];
dirs.forEach(([d,up],i)=>{this.envTarget.begin(i);M4.view(view,eye,[d[0],eye[1]+d[1],d[2]],up);M4.mul(lens,view,vp);this.fill(vp,eye,true);this.gpu.blend('off');gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);this.drawRoom(eye,vp,true)});
this.envTarget.end();keep.mip();this.env=keep;this.wave=w;
}
kit(variant=''){
const p=this.program('kit'+variant,S.kitVS(variant),S.kitFS(variant));return p.use({uEnv:this.env,uTex:this.layers,uSign:this.room?.sign||this.white,uGlow:this.glow,uModel:this.one,uOwn:0,uTint:this.tint,uBright:1,uWaved:0,...(this.shadow&&variant.includes('SHADOW')?{uShadow:this.shadow.map,uSun:this.shadow.vp}:{})});
}
drawRoom(eye,vp,photo){
const o=this.room,k=this.kit();k.with({uOwn:o.baked?0:1});o.main.draw();if(o.top&&(photo||eye[1]<1.75))o.top.draw();
if(o.def.draw){this.kitNow=k.with({uOwn:1});o.def.draw(this,photo,o.def.s||{})}
if(photo){k.use().with({uModel:this.one,uOwn:1,uTint:this.tint});if(!this.noLamp)o.lamp.draw()}
o.sky.use({uEnv:this.env,uBack:M4.flip(vp,this.back),uFelt:this.felt,uP:this.params});this.quad.draw();
if(photo&&o.panes.length)this.drawPanes(eye);
}
prop(name,x,y,z,q=null,s=1,o=null){const sh=this.room.props[name];if(!sh)return;const k=this.kitNow.use();M4.set(this.v2||(this.v2=new Float32Array(16)),x,y,z,q||[0,0,0,1],...(Array.isArray(s)?s:[s]));k.with({uModel:this.v2,...(o||{})});sh.draw();if(o)k.with({uTint:this.tint,uBright:1})}
thing(key,build,x,y,z,q=[0,0,0,1],s=1,o=null){const k=this.kit();M4.set(this.v3||(this.v3=new Float32Array(16)),x,y,z,q,...(Array.isArray(s)?s:[s]));k.with({uOwn:1,uModel:this.v3,...(o||{})});this.mesh(key,build).draw()}
build(fn){const m=new Mesh();fn(m);return m}
drawPanes(eye){for(const p of this.room.panes){if(p.when&&!p.when(eye))continue;this.gpu.blend('glass');p.program.use({uEnv:this.env,uFelt:this.felt,uSign:this.room.sign||this.white,uModel:this.one,uP:this.params,uWaved:0});if(p.both)this.gpu.gl.disable(this.gpu.gl.CULL_FACE);p.shape.draw();this.gpu.gl.enable(this.gpu.gl.CULL_FACE)}this.gpu.blend('off')}
photo(w,h,cam,scene){w=Math.min(w,this.el.width);h=Math.min(h,this.el.height);this.flats.clear();this.sprites.n=0;this.camera(cam,w,h);this.draw({bare:true,noLamp:true,alone:true,...scene},[0,0,w,h]);const c=canvas(w,h);c.getContext('2d').drawImage(this.el,0,this.el.height-h,w,h,0,0,w,h);return c}
camera(cam,w=this.w,h=this.h){
M4.view(this.v,cam.eye,cam.at,cam.up);M4.lens(this.p,cam.fov,w/h,cam.near||.03,cam.far||900,cam.shift?cam.shift[0]:0,cam.shift?cam.shift[1]:0);M4.mul(this.p,this.v,this.vp);M4.flip(this.vp,this.back);this.eye=cam.eye;this.cam=cam;this.thin=Math.hypot(cam.eye[0]-cam.at[0],cam.eye[1]-cam.at[1],cam.eye[2]-cam.at[2])*2*Math.tan(cam.fov/2)/h;
}
spot(x,y,z){const p=M4.point(this.vp,[x,y,z]);return [(p[0]*.5+.5)*this.w,(.5-p[1]*.5)*this.h,p[3]]}
ray(px,py){const x=px/this.w*2-1,y=1-py/this.h*2,a=M4.point(this.back,[x,y,-1]),b=M4.point(this.back,[x,y,.9]),d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d);return [[a[0],a[1],a[2]],[d[0]/l,d[1]/l,d[2]/l]]}
onPlane(px,py,y=R){const [o,d]=this.ray(px,py);if(Math.abs(d[1])<1e-4)return null;const t=(y-o[1])/d[1];return t>0?[o[0]+d[0]*t,o[2]+d[2]*t]:null}
draw(scene,area=null){
const gl=this.gpu.gl,g=this.gpu;if(g.lost||!this.room)return;g.calls=0;g.tris=0;const o=this.room;
const W=this.el.width,H=this.el.height;if(area){gl.enable(gl.SCISSOR_TEST);gl.scissor(...area);gl.viewport(...area)}else gl.viewport(0,0,W,H);
this.fill(this.vp,this.eye);g.blend('off');gl.clearColor(...(scene.paper||[0,0,0]),1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
this.collect(scene);
if(!scene.bare)this.drawTable(scene,o);
this.drawBalls(scene);this.drawCues(scene);
const lampSeen=!scene.noLamp&&this.eye[1]<LAMP.y+.12;
if(lampSeen&&!this.noLamp){const k=this.kit();M4.set(this.v2||(this.v2=new Float32Array(16)),this.lampSwing[0],LAMP.y,this.lampSwing[1],Q.euler(this.lampSwing[1]*.7,0,-this.lampSwing[0]*.7));k.with({uOwn:1,uModel:this.v2,uTint:this.tint});o.lamp.draw()}
if(scene.solid)scene.solid(this);
if(!scene.alone)this.drawRoom(this.eye,this.vp,false);
g.blend('mix');this.drawFlats('mix');g.blend('add');this.drawFlats('add');
if(o.panes.length&&!scene.alone)this.drawPanes(this.eye);
if(scene.ghost)for(const q of [].concat(scene.ghost))this.drawGhost(q);
if(scene.glass)scene.glass(this);
this.drawSprites();gl.disable(gl.DEPTH_TEST);g.blend('mix');this.drawFlats('top');gl.enable(gl.DEPTH_TEST);
g.blend('off');if(area)gl.disable(gl.SCISSOR_TEST);
}
drawTable(scene,o){
const g=this.gpu,sh=this.shadow&&this.shadow.on?'#define SHADOW\n':'',k=this.kit(sh);k.with({uOwn:o.tableBaked&&!sh?0:1,uWaved:.8});if(!scene.noBody){o.table.draw();this.thing('flap',()=>this.build(m=>{m.use('#c9993f',{r:.32,m:1});m.box(0,-.07,0,.08,.07,.004,{bevel:.0015});m.use('#8a6522',{r:.4,m:1});m.rod([0,-.056,.002],[0,-.056,.011],.006,.007,{sides:10})}),FLAP[0],FLAP[1]+.035,EZ-.0145,Q.axis(1,0,0,-(this.flap||0)*1.25))}
if(!scene.noCloth){const c=this.program('cloth'+sh,S.clothVS,sh+S.clothFS);c.use({uEnv:this.env,uFelt:this.felt,uModel:this.one,uWear:scene.wear??1,...(sh?{uShadow:this.shadow.map,uSun:this.shadow.vp}:{})});(scene.clothShape||this.clothShape).draw()}
g.blend('darken');this.drawFlats('dark');g.blend('off');
}
drawFlats(list){
const f=this.flats,l=f.lists[list];if(!l.length)return;if(this.flatsAt!==f.stamp){f.shape.fill(f.f,f.n*40);this.flatsAt=f.stamp}
const gl=this.gpu.gl;this.program('flat',S.flatVS,S.flatFS).use({uFelt:this.felt,uDark:list==='dark'?1:0});gl.disable(gl.CULL_FACE);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-1,-2);f.draw(list);gl.disable(gl.POLYGON_OFFSET_FILL);gl.enable(gl.CULL_FACE);
}
collect(scene){
const s=scene.sim,d=this.ballData,bp=this.ballPos,f=this.flats;let n=0;bp.fill(0);const at=this.tmp||(this.tmp=[0,0,0]);
if(s)for(let i=0;i<16;i++){
const st=s.state[i];if(st===OFF)continue;let x,y,z,tray=0;const r=s.r[i];
if(st===POTTED){const k=scene.tray?scene.tray(i):null;if(!k)continue;[x,y,z]=k;tray=1}else{scene.at(i,at);[x,y,z]=at}
const o=n++*12,q=i*4;d[o]=x;d[o+1]=y;d[o+2]=z;d[o+3]=r;d[o+4]=s.q[q];d[o+5]=s.q[q+1];d[o+6]=s.q[q+2];d[o+7]=s.q[q+3];d[o+8]=i;d[o+9]=1;d[o+10]=tray;d[o+11]=0;
if(!tray){bp[q]=x;bp[q+1]=y;bp[q+2]=z;bp[q+3]=st===FALLING?0:r;if(st!==FALLING&&y<.6&&!scene.bare){const h=clamp((y-r)/.25,0,1);f.shadow(x,z,r,.86*(1-h),h);const dx=(x-clamp(x,-.5,.5))*.07,dz=z*.09;f.shadow(x+dx*(1+h*4),z+dz*(1+h*4),r*(1.15+h*2),.42*(1-h*.6),h)}}
}
if(scene.more)n=scene.more(d,n);                                     // balls that are not part of the game: title, shop, shows
this.ballCount=n;f.stamp=(f.stamp||0)+1;
}
drawBalls(){
if(!this.ballCount)return;const lv=this.level,sh=this.balls[lv],mirror=this.detail>0?'#define MIRROR\n':'';sh.fillEach(this.ballData,this.ballCount*12);
this.program('ball'+mirror,S.ballVS,S.ballFS(mirror)).use({uEnv:this.env,uNum:this.nums,uNoise:this.noise,uSet:this.set,uPal:this.pal,uBall:this.ballPos,uDots:this.dots||0,uBare:[1,1,1]});sh.draw(sh.count,0,this.ballCount);
}
drawGhost(gh){
const d=this.gd||(this.gd=new Float32Array(12)),lv=this.level,sh=this.balls[lv];d.set([gh.x,gh.y??gh.r??R,gh.z,gh.r||R,...(gh.q||[0,0,0,1]),gh.id||0,gh.a??.5,0,0]);sh.fillEach(d,12);this.gpu.blend('mix');
this.program('ball',S.ballVS,S.ballFS('')).use({uEnv:this.env,uNum:this.nums,uNoise:this.noise,uSet:0,uPal:this.pal,uBall:this.noBalls||(this.noBalls=new Float32Array(64)),uDots:0,uBare:gh.color||[1,1,1]});sh.draw(sh.count,0,1);
}
drawCues(scene){
if(!scene.cues||!scene.cues.length)return;const shape=this.cueMesh||(this.cueMesh=new Shape(this.gpu,cueShape(24))),p=this.program('cue',S.cueVS,S.cueFS),m=this.cm||(this.cm=new Float32Array(16));
for(const c of scene.cues){const [a,b]=this.cue(c.id),q=c.q||Q.mul(Q.between([1,0,0],[-c.dx,-c.dy,-c.dz]),Q.axis(1,0,0,c.roll||0));M4.set(m,c.x,c.y,c.z,q,c.size||1);const see=(c.alpha??1)<.99;this.gpu.blend(see?'mix':'off');p.use({uEnv:this.env,uSkin:a,uSurf:b,uModel:m,uAlpha:c.alpha??1,uHot:c.id==='molten'||c.id==='runway'||c.id==='afterhours'?1:0,uLit:c.lit||0});shape.draw()}
this.gpu.blend('off');
}
drawSprites(){const s=this.sprites;if(!s.n)return;const v=this.v;s.shape.fillEach(s.data,s.n*12);this.gpu.blend('glass');this.program('sprite',S.spriteVS,S.spriteFS).use({uRight:[v[0],v[4],v[8]],uTop:[v[1],v[5],v[9]]});this.gpu.gl.disable(this.gpu.gl.CULL_FACE);s.shape.draw(4,0,s.n);this.gpu.gl.enable(this.gpu.gl.CULL_FACE)}
}
return {SETS,View,linear,palette}});
def('cameras.js',()=>{
const {clamp,mix,deg,wrap,dot,sub,cross}=$('math.js');
const {EX,EZ,RAIL_TOP}=$('model.js');
const {HX,HZ}=$('table.js');
const VIEWS=['cue','wide','top'],VIEW_NAMES={cue:'Down the cue',wide:'Broadcast',top:'Overhead'};
const CORNERS=[];for(const x of [-1,1])for(const z of [-1,1])CORNERS.push([x*(EX+.012),RAIL_TOP,z*(EZ+.012)]);
const back=(yaw,pitch)=>[Math.cos(pitch)*Math.sin(yaw),Math.sin(pitch),Math.cos(pitch)*Math.cos(yaw)];
const top=(yaw,pitch)=>[-Math.sin(pitch)*Math.sin(yaw),Math.cos(pitch),-Math.sin(pitch)*Math.cos(yaw)];
class Camera{
constructor(){this.now=null;this.goal={t:[0,0,0],yaw:.3,pitch:.6,dist:3,fov:deg(38)};this.speed=5;this.w=1280;this.h=720;this.area=[0,0,0,0];this.kick=0;this.time=0;this.motion=true;this.shakes=true;this.sx=this.sy=0;this.o={eye:[0,0,0],at:[0,0,0],up:[0,1,0],fov:1,shift:[0,0]}}
size(w,h,area=this.area){this.w=w;this.h=h;this.area=area}
get aspect(){return this.w/this.h}
free(){const [l,t,r,b]=this.area;return [Math.max(.2,(this.w-l-r)/this.w),Math.max(.2,(this.h-t-b)/this.h)]}
go(goal,speed=5){this.goal=goal;this.speed=speed;if(!this.now)this.jump(goal)}
jump(goal){this.goal=goal;this.now={...goal,t:[...goal.t]}}
hit(k){this.kick=Math.min(1,this.kick+k)}
step(dt){
this.time+=dt;const n=this.now,g=this.goal,k=this.motion?1-Math.exp(-this.speed*dt):1;if(!n)return;
for(let i=0;i<3;i++)n.t[i]=mix(n.t[i],g.t[i],k);n.yaw+=wrap(g.yaw-n.yaw)*k;n.pitch=mix(n.pitch,g.pitch,k);n.dist=mix(n.dist,g.dist,k);n.fov=mix(n.fov,g.fov,k);
const [l,t,r,b]=g.area||this.area;this.sx=mix(this.sx,-(l-r)/this.w-(g.sx||0),k);this.sy=mix(this.sy,(t-b)/this.h-(g.sy||0),k);this.kick*=Math.exp(-7*dt);
}
out(walls=null){
const n=this.now,o=this.o,b=back(n.yaw,n.pitch),q=this.shakes&&this.motion?this.kick*.012:0;let d=n.dist;
if(walls&&n.pitch<1.2)for(let i=0;i<3;i++)if(b[i]){const m=((b[i]>0?walls[1][i]:walls[0][i])-n.t[i])/b[i];if(m>.2&&m<d)d=m}
const j=q?[Math.sin(this.time*71)*q,Math.sin(this.time*93+1)*q,Math.sin(this.time*83+2)*q]:[0,0,0];
for(let i=0;i<3;i++){o.at[i]=n.t[i]+j[i];o.eye[i]=n.t[i]+b[i]*d+j[i]}const u=top(n.yaw,n.pitch);o.up[0]=u[0];o.up[1]=u[1];o.up[2]=u[2];o.fov=d<n.dist?Math.min(1.35,2*Math.atan(Math.tan(n.fov/2)*n.dist/d)):n.fov;o.shift[0]=this.sx;o.shift[1]=this.sy;return o;
}
fit(yaw,pitch,fov,points=CORNERS,t=[0,0,0],pad=1){
const b=back(yaw,pitch),u=top(yaw,pitch),s=cross(u,b),tan=Math.tan(fov/2),[fx,fy]=this.free(),X=tan*this.aspect*fx/pad,Y=tan*fy/pad;let d=1;t=[...t];
for(let k=0;k<5;k++){
d=0;const c=points.map(p=>{const q=sub(p,t);return [dot(q,s),dot(q,u),dot(q,b)]});for(const [x,y,z] of c)d=Math.max(d,z+Math.abs(x)/X,z+Math.abs(y)/Y);
if(k===4)break;let x0=9,x1=-9,y0=9,y1=-9;for(const [x,y,z] of c){const w=d-z;x0=Math.min(x0,x/w);x1=Math.max(x1,x/w);y0=Math.min(y0,y/w);y1=Math.max(y1,y/w)}
const mx=(x0+x1)/2*d,my=(y0+y1)/2*d;for(let i=0;i<3;i++)t[i]+=s[i]*mx+u[i]*my;
}
return {t,yaw,pitch,dist:d,fov};
}
}
function viewGoal(cam,kind,o){
const zoom=o.zoom||1,tall=cam.h>cam.w*1.08;
if(kind==='top'){const g=cam.fit(tall?Math.PI/2:0,Math.PI/2,deg(27)),k=1-1/zoom;g.dist/=zoom;g.t=[mix(g.t[0],clamp(o.x,-HX*k,HX*k),k),0,mix(g.t[2],clamp(o.z,-HZ*k,HZ*k),k)];return g}
if(kind==='wide'){const yaw=(tall?Math.PI/2-.12:.3)+(o.yaw||0),pitch=clamp(deg(tall?42:34)+(o.pitch||0),deg(9),deg(82)),g=cam.fit(yaw,pitch,deg(34));g.dist/=zoom;const k=(1-1/zoom)*.7;g.t=[mix(g.t[0],o.x,k),g.t[1],mix(g.t[2],o.z,k)];return g}
const dx=Math.cos(o.angle),dz=Math.sin(o.angle),far=tall?1.5:1.18,pitch=clamp(deg(15.5)+(o.pitch||0),deg(5),deg(80));
return {t:[o.x+dx*.44,.0,o.z+dz*.44],yaw:Math.atan2(-dx,-dz)+(o.yaw||0),pitch,dist:far/zoom,fov:deg(tall?52:43)};
}
function watchGoal(cam,angle,o={}){const yaw=Math.atan2(-Math.cos(angle),-Math.sin(angle)),g=cam.fit(yaw+(o.yaw||0),deg(30),deg(40),CORNERS,[0,0,0],.94);g.dist=Math.min(g.dist,3.1);return g}
const orbit=(t,yaw,pitch,dist,fov=deg(40),extra={})=>({t,yaw,pitch,dist,fov,...extra});
return {Camera,VIEWS,VIEW_NAMES,back,orbit,viewGoal,watchGoal}});
def('bits.js',()=>{
const {clamp}=$('math.js');
const PUFF=0,GLOW=1,PAPER=2,RING=3,STREAK=4;
const N=700,F=18;
class Bits{
constructor(){this.d=new Float32Array(N*F);this.n=0;this.most=N;this.seed=1}
rnd(){this.seed=Math.imul(this.seed^this.seed>>>15,2246822519)+0x6D2B79F5|0;return ((this.seed^this.seed>>>13)>>>0)/4294967296}
add(x,y,z,vx,vy,vz,c,o={}){
if(this.n>=this.most)return;const i=this.n++*F,d=this.d;d[i]=x;d[i+1]=y;d[i+2]=z;d[i+3]=vx;d[i+4]=vy;d[i+5]=vz;d[i+6]=c[0];d[i+7]=c[1];d[i+8]=c[2];d[i+9]=c[3]??1;
d[i+10]=0;d[i+11]=o.life||1;d[i+12]=o.size||.01;d[i+13]=o.grow||0;d[i+14]=o.gravity||0;d[i+15]=o.drag||0;d[i+16]=o.kind||0;d[i+17]=o.spin??this.rnd()*6.28;
}
chalk(x,y,z,n=8,k=1,c=[.35,.55,.75,.5]){for(let i=0;i<n;i++)this.add(x,y,z,(this.rnd()-.5)*.35*k,(this.rnd()*.3+.04)*k,(this.rnd()-.5)*.35*k,c,{life:.5+this.rnd()*.7,size:.006+this.rnd()*.008,grow:.05*k,drag:3})}
sparks(x,y,z,n,c,k=1){for(let i=0;i<n;i++){const a=this.rnd()*6.28,s=(.3+this.rnd()*.9)*k;this.add(x,y,z,Math.cos(a)*s,this.rnd()*.9*k,Math.sin(a)*s,c,{life:.25+this.rnd()*.4,size:.012,kind:GLOW,gravity:2.4,drag:1.5})}}
ring(x,y,z,size,c,life=.5){this.add(x,y,z,0,0,0,c,{life,size:size*.3,grow:size/life,kind:RING,spin:0})}
confetti(x,y,z,n,k=1,colors=[[.02,.02,.03],[.9,.88,.8],[.05,.05,.06]]){for(let i=0;i<n;i++){const a=this.rnd()*6.28,s=(.4+this.rnd()*2.2)*k,c=colors[Math.floor(this.rnd()*colors.length)];this.add(x,y,z,Math.cos(a)*s,(.8+this.rnd()*2.6)*k,Math.sin(a)*s,[...c,1],{life:2.4+this.rnd()*2,size:.011+this.rnd()*.012,kind:PAPER,gravity:2.2,drag:1.4})}}
step(dt){
const d=this.d;for(let k=0;k<this.n;k++){
const i=k*F;d[i+10]+=dt;if(d[i+10]>=d[i+11]){const l=--this.n*F;if(l!==i)d.copyWithin(i,l,l+F);k--;continue}
const q=Math.exp(-d[i+15]*dt);d[i+3]*=q;d[i+4]=d[i+4]*q-d[i+14]*dt;d[i+5]*=q;d[i]+=d[i+3]*dt;d[i+1]+=d[i+4]*dt;d[i+2]+=d[i+5]*dt;d[i+12]+=d[i+13]*dt;
if(d[i+16]===PAPER){const low=Math.abs(d[i])<1.42&&Math.abs(d[i+2])<.78?.004:-.785;if(d[i+1]<low){d[i+1]=low;d[i+3]=d[i+4]=d[i+5]=0}else d[i+17]+=dt*7}
}
}
paint(s){const d=this.d;for(let k=0;k<this.n;k++){const i=k*F,t=d[i+10]/d[i+11],kind=d[i+16],a=d[i+9]*(kind===PAPER?clamp((1-t)*4,0,1):(1-t)*(kind===PUFF?1-t*.5:1));s.add(d[i],d[i+1],d[i+2],d[i+12],d[i+6],d[i+7],d[i+8],a,kind,kind===PAPER?d[i+17]*.7:0,kind===PAPER?d[i+17]:0,1)}}
clear(){this.n=0}
}
return {Bits,GLOW,PAPER,PUFF,RING,STREAK}});
def('save.js',()=>{
const {START,ITEMS,PAY,CHALLENGES}=$('data.js');
const {random,hash,clamp}=$('math.js');
const KEY='pool24z.save.1',BACKUP=KEY+'.backup',VERSION=1;
const clone=v=>JSON.parse(JSON.stringify(v)),is=v=>v&&typeof v==='object'&&!Array.isArray(v);
const blank=()=>({
v:VERSION,n:0,coins:START.coins,earned:0,
settings:{quality:'auto',music:.55,effects:.85,ambience:.6,muted:false,captions:true,shake:true,flashes:true,motion:true,guide:'full',aim:'drag',numbers:false,fast:false,camera:'cue',board:'classic'},
owned:{balls:[START.balls],cues:[START.cue],cloth:['green','blue'],rooms:[START.room]},gear:{balls:START.balls,cue:START.cue,cloth:START.cloth,room:START.room},
sets:[{name:'Loadout 1',gear:null},{name:'Loadout 2',gear:null},{name:'Loadout 3',gear:null}],pin:null,paid:[],
lessons:[0,0,0,0,0,0],lessonsPaid:false,secrets:{},hints:{},daily:{day:'',list:[]},best:{crazy:0,china:0,run:0,combo:0},
stats:{racks:0,wins:0,won:{rookie:0,regular:0,expert:0},crazy:0,china:0,pots:0},last:null,resume:null,layouts:[null,null,null],china:{hit:false,scenes:[]},welcomed:false
});
const KINDS={balls:'balls',cues:'cue',cloth:'cloth',rooms:'room'};
const item=(kind,id)=>(ITEMS[kind]||[]).find(i=>i.id===id);
function repair(raw){
const o=blank();if(!is(raw)||raw.v!==VERSION)return null;const num=(v,d,lo=0,hi=1e9)=>typeof v==='number'&&Number.isFinite(v)?clamp(v,lo,hi):d;
o.n=num(raw.n,0);o.coins=Math.floor(num(raw.coins,o.coins));o.earned=Math.floor(num(raw.earned,0));
if(is(raw.settings))for(const k in o.settings)if(typeof raw.settings[k]===typeof o.settings[k])o.settings[k]=raw.settings[k];
for(const k in o.owned)if(is(raw.owned)&&Array.isArray(raw.owned[k]))for(const id of raw.owned[k])if(item(k,id)&&!o.owned[k].includes(id))o.owned[k].push(id);
for(const k in KINDS){const g=KINDS[k];if(is(raw.gear)&&o.owned[k].includes(raw.gear[g]))o.gear[g]=raw.gear[g]}
if(Array.isArray(raw.sets))raw.sets.slice(0,3).forEach((s,i)=>{if(!is(s))return;if(typeof s.name==='string'&&s.name.trim())o.sets[i].name=s.name.slice(0,18);if(is(s.gear)&&Object.keys(KINDS).every(k=>o.owned[k].includes(s.gear[KINDS[k]])))o.sets[i].gear=clone(s.gear)});
if(typeof raw.pin==='string'&&item(...raw.pin.split(':')))o.pin=raw.pin;if(Array.isArray(raw.paid))o.paid=raw.paid.filter(p=>typeof p==='string').slice(-300);
if(Array.isArray(raw.lessons))o.lessons=o.lessons.map((_,i)=>num(raw.lessons[i],0,0,9));o.lessonsPaid=raw.lessonsPaid===true;
for(let i=1;i<=30;i++){if(is(raw.secrets)&&raw.secrets[i])o.secrets[i]=num(raw.secrets[i],1,1,9e15);if(is(raw.hints)&&raw.hints[i])o.hints[i]=num(raw.hints[i],1,1,2)}
if(is(raw.daily)&&typeof raw.daily.day==='string'&&Array.isArray(raw.daily.list))o.daily={day:raw.daily.day,list:raw.daily.list.filter(c=>is(c)&&CHALLENGES.some(q=>q.id===c.id)).slice(0,3).map(c=>({id:c.id,have:num(c.have,0),got:c.got===true,seen:Array.isArray(c.seen)?c.seen.filter(s=>typeof s==='string').slice(0,20):[]}))};
for(const k in o.best)o.best[k]=Math.floor(num(raw.best&&raw.best[k],0));if(is(raw.stats)){for(const k of ['racks','wins','crazy','china','pots'])o.stats[k]=num(raw.stats[k],0);if(is(raw.stats.won))for(const k in o.stats.won)o.stats.won[k]=num(raw.stats.won[k],0)}
if(is(raw.last))o.last=clone(raw.last);if(is(raw.resume))o.resume=clone(raw.resume);if(Array.isArray(raw.layouts))o.layouts=[0,1,2].map(i=>is(raw.layouts[i])?clone(raw.layouts[i]):null);
if(is(raw.china)){o.china.hit=raw.china.hit===true;if(Array.isArray(raw.china.scenes))o.china.scenes=raw.china.scenes.filter(s=>typeof s==='string').slice(-8)}o.welcomed=raw.welcomed===true;
return o;
}
class Save{
constructor(storage,{now=()=>Date.now(),day=null}={}){this.storage=storage;this.now=now;this.day=day||(()=>{const d=new Date(this.now());return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`});this.works=true;this.newer=false;this.onchange=null;this.load()}
read(key){try{const t=this.storage.getItem(key);return t?JSON.parse(t):null}catch{return null}}
load(){
this.from='new';let d=null;
try{if(!this.storage)throw 0;const t=KEY+'.test';this.storage.setItem(t,'1');this.storage.removeItem(t)}catch{this.works=false}
if(this.works){const raw=this.read(KEY);if(is(raw)&&raw.v>VERSION){this.newer=true;this.works=false}else{d=repair(raw);if(d)this.from='save';else{d=repair(this.read(BACKUP));if(d)this.from='backup'}}}
this.data=d||blank();this.today();return this;
}
write(){
this.data.n++;if(this.works)try{const old=this.storage.getItem(KEY);if(old&&repair(this.read(KEY)))this.storage.setItem(BACKUP,old);this.storage.setItem(KEY,JSON.stringify(this.data))}catch{this.works=false;this.onblocked&&this.onblocked()}
this.onchange&&this.onchange(this.data);return this;
}
refresh(){const d=this.works&&repair(this.read(KEY));if(d&&d.n>this.data.n){this.data=d;this.onchange&&this.onchange(d);return true}return false}
set(k,v){this.data.settings[k]=v;return this.write()}
owns(kind,id){return this.data.owned[kind].includes(id)}
pay(id,lines){const total=lines.reduce((s,l)=>s+l.coins,0);if(this.data.paid.includes(id))return {paid:false,total:0,lines};this.data.paid.push(id);if(this.data.paid.length>300)this.data.paid.splice(0,this.data.paid.length-300);this.data.coins+=total;this.data.earned+=total;this.write();return {paid:true,total,lines}}
buy(kind,id){const it=item(kind,id);if(!it)return 'unknown';if(this.owns(kind,id))return 'owned';if(it.price===undefined)return 'earned';if(this.data.coins<it.price)return 'poor';this.data.coins-=it.price;this.data.owned[kind].push(id);if(this.data.pin===kind+':'+id)this.data.pin=null;this.write();return 'ok'}
give(kind,id){if(this.owns(kind,id))return false;this.data.owned[kind].push(id);this.write();return true}
equip(kind,id){if(!this.owns(kind,id))return false;this.data.gear[KINDS[kind]]=id;this.write();return true}
storeSet(i,name){const s=this.data.sets[i];s.gear=clone(this.data.gear);if(name)s.name=name.slice(0,18);this.write()}
wearSet(i){const s=this.data.sets[i];if(!s.gear)return false;this.data.gear=clone(s.gear);this.write();return true}
get found(){return Object.keys(this.data.secrets).length}
secret(id){if(this.data.secrets[id])return null;this.data.secrets[id]=this.now();this.data.coins+=PAY.secret;this.data.earned+=PAY.secret;const n=this.found;if(n===30&&!this.owns('cues','afterhours'))this.data.owned.cues.push('afterhours');this.write();return {n,mark:n===10||n===20||n===30?n:0,coins:PAY.secret}}
today(){const day=this.day(),d=this.data.daily;if(d.day===day&&d.list.length===3)return d.list;const rnd=random(hash('pool24z '+day));this.data.daily={day,list:[50,75,100].map(c=>({id:rnd.pick(CHALLENGES.filter(q=>q.coins===c)).id,have:0,got:false,seen:[]}))};return this.data.daily.list}
track(on,amount=1,key=''){
let changed=false;const done=[];for(const c of this.today()){const q=CHALLENGES.find(x=>x.id===c.id);if(q.on!==on||c.have>=q.goal)continue;if(q.distinct){if(c.seen.includes(key))continue;c.seen.push(key);c.have=c.seen.length}else if(q.best)c.have=Math.max(c.have,amount);else c.have+=amount;c.have=Math.min(c.have,q.goal);changed=true;if(c.have>=q.goal)done.push(q)}
if(changed)this.write();return done;
}
collect(id){const c=this.today().find(x=>x.id===id),q=CHALLENGES.find(x=>x.id===id);if(!c||c.got||c.have<q.goal)return 0;c.got=true;this.data.coins+=q.coins;this.data.earned+=q.coins;this.write();return q.coins}
export(){const t=btoa(unescape(encodeURIComponent(JSON.stringify(this.data))));return 'POOL24Z-1-'+hash(t).toString(36)+'-'+t}
inspect(text){const m=/^POOL24Z-1-([0-9a-z]+)-([A-Za-z0-9+/=]+)$/.exec(String(text).replace(/\s+/g,''));if(!m||hash(m[2]).toString(36)!==m[1])return null;try{return repair(JSON.parse(decodeURIComponent(escape(atob(m[2])))))}catch{return null}}
import(text){const d=this.inspect(text);if(!d)return false;d.n=Math.max(d.n,this.data.n);this.data=d;this.today();this.write();return true}
}
const payNormal=({rival,balls,won})=>{const p=PAY.normal,l=[{text:'Rack finished',coins:p.rack}],b=Math.min(p.ballMost,balls*p.ball);if(b)l.push({text:balls===1?'1 group ball':balls+' group balls',coins:b});if(won)l.push({text:'Win bonus',coins:p.win[rival]||0});return l};
const payCrazy=({points,cleared})=>{const p=PAY.crazy,l=[{text:'Run finished',coins:p.run}],b=Math.min(p.most,Math.floor(points/p.pointsPerCoin));if(b)l.push({text:points.toLocaleString('en-US')+' points',coins:b});if(cleared)l.push({text:'Table cleared',coins:p.clear});return l};
const payChina=({hits,skill})=>{const p=PAY.china;if(!hits)return [{text:'No break hit the rack',coins:0}];const l=[{text:'Three breaks finished',coins:p.run},{text:hits===1?'1 good break':hits+' good breaks',coins:hits*p.breakHit}],b=Math.min(p.most,Math.floor(skill/p.pointsPerCoin));if(b)l.push({text:skill.toLocaleString('en-US')+' skill points',coins:b});return l};
return {BACKUP,KEY,Save,VERSION,blank,item,payChina,payCrazy,payNormal,repair}});
def('sound.js',()=>{
const {clamp,mix,random}=$('math.js');
const note=n=>440*2**((n-69)/12);
const TUNES={
bay:{bpm:82,swing:.62,chords:[[50,57,60,65,69],[55,59,65,69,74],[48,55,59,64,71],[57,61,67,70,76]],scale:[62,64,65,67,69,71,72,74,77],keys:'rhodes',lead:'vibes',drums:'brush'},
garage:{bpm:90,swing:.56,chords:[[52,59,62,67,71],[52,59,62,66,69],[45,52,60,64,67],[47,54,57,62,66]],scale:[64,67,69,71,74,76,79],keys:'organ',lead:'pluck',drums:'break'},
train:{bpm:74,swing:.5,chords:[[45,52,55,60,64],[45,52,55,60,62],[41,48,57,60,64],[43,50,55,59,62]],scale:[69,72,74,76,79,81],keys:'pad',lead:'pluck',drums:'dub'},
hangar:{bpm:86,swing:.5,chords:[[42,54,57,61,64],[38,50,57,61,66],[45,52,57,61,64],[40,52,56,59,66]],scale:[66,69,71,73,76,78],keys:'pad',lead:'soft',drums:'drive'},
shanghai:{bpm:94,swing:.58,chords:[[41,53,56,60,63,67],[46,53,56,60,62],[39,51,55,58,62,65],[44,51,56,60,63]],scale:[65,67,68,70,72,75,77],keys:'rhodes',lead:'soft',drums:'house'},
reef:{bpm:60,swing:.5,chords:[[41,53,57,60,64,71],[43,55,59,62,66],[45,52,57,60,64],[40,52,59,62,67]],scale:[69,71,72,76,79,81,83],keys:'pad',lead:'vibes',drums:''},
lunar:{bpm:70,swing:.54,chords:[[48,55,59,64,66],[50,57,60,64,69],[45,52,59,62,66],[43,55,59,62,64]],scale:[71,74,76,78,79,83],keys:'rhodes',lead:'soft',drums:'dub'},
show:{bpm:148,swing:.5,chords:[[38,50,53,57],[38,50,53,58],[36,48,52,55],[41,53,57,60]],scale:[62,65,67,69,72,74],keys:'stab',lead:'',drums:'rush'}
};
class Sound{
constructor(settings){this.s=settings;this.ctx=null;this.ear=[1,0];this.voices=0;this.last=new Map();this.tune=null;this.room=null;this.oncaption=null;this.rnd=random(24);this.asleep=false}
unlock(){
if(this.ctx){if(this.ctx.state==='suspended'&&!this.asleep)this.ctx.resume().catch(()=>{});return}
const A=typeof window!=='undefined'&&(window.AudioContext||window.webkitAudioContext);if(!A)return;
try{
const c=this.ctx=new A({latencyHint:'interactive'}),bus=(to)=>{const g=c.createGain();g.connect(to);return g};
const press=c.createDynamicsCompressor();press.threshold.value=-12;press.ratio.value=5;press.release.value=.18;press.connect(c.destination);this.all=bus(press);this.fx=bus(this.all);this.mu=bus(this.all);this.am=bus(this.all);
const n=c.sampleRate*2,b=this.noise=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=this.rnd()*2-1;
const l=Math.round(c.sampleRate*1.3),ir=c.createBuffer(2,l,c.sampleRate);for(let k=0;k<2;k++){const q=ir.getChannelData(k);for(let i=0;i<l;i++)q[i]=(this.rnd()*2-1)*(1-i/l)**3.4*(i<200?i/200:1)}this.hall=c.createConvolver();this.hall.buffer=ir;const wet=c.createGain();wet.gain.value=.16;this.hall.connect(wet);wet.connect(this.all);
const r=this.rollSrc=c.createBufferSource();r.buffer=b;r.loop=true;this.rollF=c.createBiquadFilter();this.rollF.type='bandpass';this.rollF.frequency.value=340;this.rollF.Q.value=.8;this.rollG=c.createGain();this.rollG.gain.value=0;r.connect(this.rollF);this.rollF.connect(this.rollG);this.rollG.connect(this.fx);r.start();
this.levels();if(this.wantTune)this.music(this.wantTune);if(this.room)this.ambience(this.room);
}catch{this.ctx=null}
}
levels(){if(!this.ctx)return;const s=this.s,t=this.ctx.currentTime,set=(g,v)=>g.gain.setTargetAtTime(v,t,.04);set(this.all,s.muted?0:.9);set(this.fx,s.effects**1.5*1.25);set(this.mu,(this.hush?0:1)*s.music**1.5*.5);set(this.am,s.ambience**1.5*.6)}
sleep(on){this.asleep=on;if(!this.ctx)return;if(on)this.ctx.suspend().catch(()=>{});else this.ctx.resume().catch(()=>{})}
say(text){if(text&&this.oncaption)this.oncaption(text)}
get on(){return !!this.ctx&&this.ctx.state==='running'&&!this.s.muted}
out(pan=0,gain=1,bus=this.fx,wet=0){const c=this.ctx,g=c.createGain();g.gain.value=gain;let to=g;if(pan&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=clamp(pan,-.9,.9);g.connect(p);to=p}to.connect(bus);if(wet&&this.hall){const w=c.createGain();w.gain.value=wet;to.connect(w);w.connect(this.hall)}return g}
tone(f,{t=0,d=.2,g=.2,type='sine',to=0,pan=0,a=.002,bus,wet=0,det=0,cut=0}={}){
if(!this.on||this.voices>70)return;const c=this.ctx,at=c.currentTime+t,o=c.createOscillator(),e=c.createGain(),end=this.out(pan,1,bus,wet);o.type=type;o.frequency.setValueAtTime(f,at);if(to)o.frequency.exponentialRampToValueAtTime(Math.max(8,to),at+d);o.detune.value=det;
e.gain.setValueAtTime(0,at);e.gain.linearRampToValueAtTime(g,at+a);e.gain.exponentialRampToValueAtTime(.0001,at+a+d);if(cut){const f2=c.createBiquadFilter();f2.type='lowpass';f2.frequency.value=cut;o.connect(f2);f2.connect(e)}else o.connect(e);e.connect(end);o.start(at);o.stop(at+a+d+.03);this.voices++;o.onended=()=>{this.voices--;end.disconnect()};
}
hiss(f,{t=0,d=.1,g=.2,q=1,type='bandpass',to=0,pan=0,a=.001,bus,wet=0}={}){
if(!this.on||this.voices>70)return;const c=this.ctx,at=c.currentTime+t,s=c.createBufferSource(),b=c.createBiquadFilter(),e=c.createGain(),end=this.out(pan,1,bus,wet);s.buffer=this.noise;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,at);if(to)b.frequency.exponentialRampToValueAtTime(to,at+d);
e.gain.setValueAtTime(0,at);e.gain.linearRampToValueAtTime(g,at+a);e.gain.exponentialRampToValueAtTime(.0001,at+a+d);s.connect(b);b.connect(e);e.connect(end);s.start(at,this.rnd()*1.5);s.stop(at+a+d+.03);this.voices++;s.onended=()=>{this.voices--;end.disconnect()};
}
pan(x,z){return clamp((x*this.ear[0]+z*this.ear[1])/1.5,-.85,.85)}
hear(e){
if(!this.on)return;const p=this.pan(e.x||0,e.z||0),v=e.v||0,now=this.ctx.currentTime;
if(e.type==='cue'){const k=clamp(v/7,.08,1);this.hiss(1500+900*k,{d:.016+.012*k,g:.5*k**.7,q:.9,pan:p,wet:.4});this.tone(230-60*k,{d:.05,g:.4*k**.6,to:120,pan:p});this.tone(1150,{d:.02,g:.12*k,type:'triangle',pan:p})}
else if(e.type==='hit'){
const key=Math.round(now*160);if(this.last.get('h')===key&&(this.many=(this.many||0)+1)>3)return;if(this.last.get('h')!==key){this.last.set('h',key);this.many=0}
const k=clamp(v/5,.012,1),g=k**.72,b=2350+(e.a*37+e.b*61)%240;this.tone(b,{d:.02+.022*g,g:.34*g,pan:p,wet:.5});this.tone(b*1.72,{d:.014+.014*g,g:.2*g*k**.25,pan:p});if(k>.12)this.tone(b*2.66,{d:.012,g:.12*g*k**.4,pan:p});this.hiss(4600,{d:.006+.006*g,g:.35*g,q:.6,pan:p,wet:.5});if(k>.5)this.tone(420,{d:.03,g:.2*k,to:240,pan:p});
}
else if(e.type==='rail'){const k=clamp(v/4,.02,1);this.tone(118,{d:.07+.05*k,g:.42*k**.7,to:72,pan:p});this.hiss(420,{d:.045,g:.32*k**.8,q:.8,pan:p});if(k>.4)this.tone(56,{d:.13,g:.25*k,pan:p})}
else if(e.type==='jaw'){const k=clamp(v/3,.05,1);this.tone(196,{d:.05,g:.32*k**.7,to:120,pan:p});this.hiss(900,{d:.03,g:.3*k,q:1.1,pan:p,wet:.4})}
else if(e.type==='pot'){const k=clamp(v/3,.12,1);this.hiss(520,{d:.13,g:.5*k**.5,q:.7,type:'lowpass',pan:p,wet:.4});this.tone(92,{d:.16,g:.5*k**.4,to:52,pan:p,t:.015})}
else if(e.type==='leather'){this.hiss(700,{d:.05,g:.22,q:.7,pan:p})}
else if(e.type==='down'){this.hiss(260,{t:.1,d:.7,g:.12,q:2.4,pan:p*.6,to:340});this.tone(1500,{t:.95,d:.02,g:.06,pan:-.2});this.tone(170,{t:.95,d:.05,g:.1,pan:-.2})}
else if(e.type==='portal'){this.tone(420,{d:.35,g:.16,to:1300,type:'triangle',pan:p,wet:.8});this.tone(840,{d:.3,g:.08,to:2500,pan:p,wet:.8})}
else if(e.type==='post'){this.tone(660+110*e.b,{d:.18,g:.22,type:'square',cut:2400,pan:p,wet:.4});this.tone(1320+220*e.b,{d:.25,g:.14,pan:p});this.hiss(300,{d:.05,g:.3,pan:p})}
else if(e.type==='train'){this.tone(300,{d:.09,g:.2,to:180,type:'square',cut:900,pan:p})}
}
rolling(sim){if(!this.on||!this.rollG)return;let e=0,f=0;if(sim)for(let i=0;i<16;i++)if(sim.state[i]===2){const v=Math.hypot(sim.vx[i],sim.vz[i]);e+=v;f=Math.max(f,v)}const t=this.ctx.currentTime;this.rollG.gain.setTargetAtTime(clamp(e*.016,0,.075),t,.05);this.rollF.frequency.setTargetAtTime(240+clamp(f,0,5)*150,t,.06)}
play(name,o={}){
if(o.say)this.say(o.say);if(!this.on)return;const T=(...a)=>this.tone(...a),H=(...a)=>this.hiss(...a),p=o.pan||0,k=o.k??1,t=o.t||0;
const bell=(f,d=1.4,g=.16,at=0)=>{for(const [m,q] of [[1,1],[2.01,.5],[2.99,.32],[4.2,.2],[5.4,.1]])T(f*m,{t:t+at,d:d/(m**.6),g:g*q*k,pan:p,wet:.6})};
({
move:()=>T(520,{d:.03,g:.05,type:'triangle'}),click:()=>{T(660,{d:.05,g:.1,type:'triangle'});H(2600,{d:.012,g:.1})},back:()=>T(430,{d:.07,g:.09,to:330,type:'triangle'}),no:()=>{T(170,{d:.14,g:.16,type:'square',cut:700});T(150,{t:.09,d:.16,g:.16,type:'square',cut:700})},
coin:()=>{T(1318,{t,d:.12,g:.13,type:'triangle'});T(1976,{t:t+.07,d:.38,g:.15,type:'triangle',wet:.5})},cash:()=>{H(3000,{d:.05,g:.25});bell(2093,.9,.16,.06);H(1800,{t:.16,d:.12,g:.2,q:3})},buy:()=>{bell(1047,.8,.13);bell(1568,1,.13,.09);T(131,{d:.2,g:.2})},
win:()=>[0,4,7,11,14].forEach((n,i)=>T(note(62+n),{t:i*.09,d:.8,g:.13,type:'triangle',wet:.7})),lose:()=>[0,-3,-7].forEach((n,i)=>T(note(57+n),{t:i*.16,d:.5,g:.13,type:'triangle',wet:.5})),
good:()=>{T(784,{d:.12,g:.11,type:'triangle'});T(1175,{t:.08,d:.3,g:.12,type:'triangle',wet:.5})},foul:()=>{T(220,{d:.16,g:.16,to:165,type:'triangle'});T(165,{t:.13,d:.28,g:.16,to:124,type:'triangle'})},
secret:()=>[0,7,12,16,19,24].forEach((n,i)=>T(note(72+n),{t:i*.07,d:.7-.05*i,g:.1,wet:.8})),mark:()=>[0,4,7,12,16,19,24].forEach((n,i)=>{T(note(60+n),{t:i*.1,d:1,g:.12,type:'triangle',wet:.8});T(note(48+n),{t:i*.1,d:.6,g:.08})}),
tram:()=>{bell(1244,.7,.16);bell(1244,.7,.16,.24)},bell:()=>bell(o.f||880,1.6,.2),knock:()=>{for(const a of [0,.16])H(700,{t:a,d:.05,g:.3,q:2})},print:()=>{for(let i=0;i<9;i++)H(2300,{t:i*.055,d:.03,g:.13,q:4})},paper:()=>H(3200,{d:.22,g:.12,q:.7,to:1800}),pop:()=>T(300,{d:.08,g:.25,to:820}),
riff:()=>[0,3,7,10].forEach((n,i)=>bell(note(74+n),.9,.12,i*.17)),engine:()=>{for(let i=0;i<14;i++)T(48+i*4,{t:.05+i*.06,d:.12,g:.28,type:'sawtooth',cut:420});H(200,{t:.05,d:1.1,g:.3,q:.8,type:'lowpass',to:700})},whirr:()=>H(500,{d:.9,g:.16,q:3,to:240}),
squeak:()=>{T(1400,{d:.16,g:.09,to:2300,type:'triangle',pan:p});T(1900,{t:.14,d:.12,g:.07,to:1500,type:'triangle',pan:p})},clunk:()=>{T(140,{d:.12,g:.35,to:70});H(900,{d:.05,g:.25})},horn:()=>{T(155,{d:1.5,g:.14,type:'sawtooth',cut:600,a:.12,wet:.8});T(196,{d:1.5,g:.12,type:'sawtooth',cut:600,a:.12,wet:.8})},
chime:()=>{bell(988,1.3,.14);bell(784,1.6,.14,.32)},bubbles:()=>{for(let i=0;i<12;i++)T(300+this.rnd()*500,{t:this.rnd()*.8,d:.07,g:.07,to:900+this.rnd()*600})},plane:()=>{H(260,{d:2.2,g:.24,q:1.4,to:900,a:.5});T(92,{d:2.2,g:.12,to:190,type:'sawtooth',cut:500,a:.4})},wind:()=>H(420,{d:1.6,g:.2,q:.8,to:900,a:.5}),
tap:()=>{T(1720,{d:.03,g:.14,pan:p});T(2600,{d:.02,g:.06,pan:p})},stamp:()=>{T(90,{d:.12,g:.5,to:50});H(1200,{d:.05,g:.3})},rope:()=>{H(500,{d:.3,g:.12,to:900});bell(1760,.5,.08,.22)},camera:()=>{H(3500,{d:.03,g:.3});H(2500,{t:.08,d:.04,g:.25})},tick:()=>H(3800,{d:.01,g:.2,q:2}),
train:()=>{for(let i=0;i<8;i++){H(500,{t:i*.16,d:.05,g:.13,q:2,pan:p});H(380,{t:i*.16+.06,d:.05,g:.13,q:2,pan:p})}},toot:()=>{T(740,{d:.22,g:.1,type:'square',cut:2200,pan:p,a:.02});T(932,{d:.22,g:.08,type:'square',cut:2200,pan:p,a:.02});T(740,{t:.3,d:.34,g:.1,type:'square',cut:2200,pan:p,a:.02});T(932,{t:.3,d:.34,g:.08,type:'square',cut:2200,pan:p,a:.02})},
crossing:()=>{T(698,{d:.12,g:.06,type:'square',cut:1800});T(587,{t:.36,d:.12,g:.06,type:'square',cut:1800})},charge:()=>T(110,{d:.25,g:.24,to:660,type:'sawtooth',cut:1600,pan:p}),
boom:()=>{T(74,{d:1.5,g:1*k,to:22});H(130,{d:1.1,g:.95*k,q:.5,type:'lowpass',to:46});H(1700,{d:.24,g:.4*k,q:.4});T(150,{d:.25,g:.5*k,to:45,type:'triangle'})},shadow:()=>{T(41,{d:1.1,g:.55,a:.5,type:'sawtooth',cut:160});H(180,{d:1,g:.3,a:.6,q:.7,to:420})},fall:()=>T(1250,{d:.75,g:.14,to:210,type:'triangle',a:.04}),crack:()=>{H(2400,{d:.2,g:.6,q:.5});for(let i=0;i<8;i++)T(1500+this.rnd()*2600,{t:this.rnd()*.2,d:.05,g:.14})},
paw:()=>{const f=[64,55,72,49][(o.n||0)%4];T(f*1.7,{d:.15,g:.75*k,to:f*.7,pan:p});H(240,{d:.07,g:.35*k,type:'lowpass',pan:p})},roar:()=>{for(const [f,g] of [[86,.42],[131,.3],[173,.22]])T(f,{d:.85,g:g*k,to:f*.62,type:'sawtooth',cut:760,a:.06,pan:p,wet:.5});H(560,{d:.8,g:.5*k,q:.8,to:240,a:.05,pan:p,wet:.5})},whoosh:()=>H(500,{d:.34,g:.4*k,q:1.2,to:1900,a:.1,pan:p}),
bones:()=>{for(let i=0;i<4;i++)T([620,820,700,930][(i+(o.n||0))%4],{t:i*.028,d:.035,g:.17*k,type:'triangle',pan:p})},slip:()=>{T(1700,{d:.5,g:.16,to:340,type:'triangle',pan:p});H(1100,{d:.45,g:.2,q:3,to:600,pan:p})},shoe:()=>{T(210,{d:.07,g:.36*k,to:150,pan:p});H(1300,{d:.04,g:.2*k,pan:p})},ramp:()=>{T(180,{d:.18,g:.16,to:420,type:'square',cut:900,pan:p});H(900,{d:.12,g:.2,pan:p})},
plop:()=>T(note([62,65,69,72,74,77][(o.n||0)%6]),{t,d:.18,g:.2,type:'triangle',pan:p,wet:.4}),lift:()=>{H(170,{d:1.5,g:.35,q:.8,a:.3});for(let i=0;i<9;i++)H(900,{t:i*.16,d:.03,g:.12,q:3})},ding:()=>bell(1175,1.5,.22),rip:()=>H(1500,{d:.5,g:.5,q:.6,to:3800,a:.05}),creak:()=>{for(let i=0;i<16;i++)T(120+i*6,{t:i*.05,d:.04,g:.12,type:'sawtooth',cut:900})},
punch:()=>{H(900,{d:.2,g:.6,q:.5});T(110,{d:.3,g:.7,to:45})},fingertap:()=>{T(2350,{d:.05,g:.34,wet:1});H(4600,{d:.01,g:.3})},hop:()=>T(260,{d:.1,g:.16,to:520,type:'triangle'})
}[name]||(()=>{}))();
}
voice(syllables=9,o={}){
if(o.say)this.say(o.say);if(!this.on)return;const c=this.ctx,b=o.bus||this.am;let t=.06;for(let i=0;i<syllables;i++){const f=o.f||132,h=f*(1+.13*Math.sin(i*1.9)),d=.1+this.rnd()*.09,[a,e]=[[700,1200],[320,2200],[500,900],[400,1900],[620,1050]][Math.floor(this.rnd()*5)];
const at=c.currentTime+t,osc=c.createOscillator(),g=c.createGain(),end=this.out(o.pan||0,.75,b,.9);osc.type='sawtooth';osc.frequency.setValueAtTime(h,at);osc.frequency.linearRampToValueAtTime(h*.93,at+d);for(const [fr,q] of [[a,.8],[e,.4]]){const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=fr;bp.Q.value=6;const w=c.createGain();w.gain.value=q;osc.connect(bp);bp.connect(w);w.connect(g)}g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.5,at+.02);g.gain.setValueAtTime(.5,at+d*.7);g.gain.linearRampToValueAtTime(0,at+d);g.connect(end);osc.start(at);osc.stop(at+d+.02);t+=d+(this.rnd()<.22?.13:.025)}
}
music(name){this.wantTune=name;if(!this.ctx)return;if(!name){this.tune=null;return}if(this.tuneName===name&&this.tune)return;this.tuneName=name;this.tune={...TUNES[name]||TUNES.bay,step:0,at:this.ctx.currentTime+.25,rnd:random(name.length*97+3),last:4,motif:[]}}
quiet(on,fast=.03){this.hush=on;if(!this.ctx)return;this.mu.gain.cancelScheduledValues(this.ctx.currentTime);this.mu.gain.setTargetAtTime(on?0:this.s.music**1.5*.5,this.ctx.currentTime,fast)}
pump(){
const m=this.tune;if(!this.on||!m)return;const now=this.ctx.currentTime,q=60/m.bpm/4;if(m.at<now-.5)m.at=now+.1;
while(m.at<now+.22){const s=m.step%64,bar=s>>4,b=s%16,late=b%2?(m.swing-.5)*2*q:0;this.band(m,bar,b,m.at+late-now,q);m.step++;m.at+=q}
}
band(m,bar,b,t,q){
const c=m.chords[bar%m.chords.length],r=m.rnd,B=this.mu,T=(f,o)=>this.tone(f,{...o,bus:B,t:o.t??t}),H=(f,o)=>this.hiss(f,{...o,bus:B,t:o.t??t}),sec=m.step>>6,full=m.drums==='rush';
if(m.keys==='pad'){if(b===0)c.slice(1).forEach((n,i)=>{T(note(n),{d:q*15,g:.034,type:'sawtooth',cut:620,a:q*3,det:i%2?6:-6});T(note(n),{d:q*15,g:.05,a:q*2})})}
else if(m.keys==='stab'){if(b%4===2)c.slice(1).forEach(n=>T(note(n+12),{d:.09,g:.05,type:'sawtooth',cut:1700}))}
else if((b===0||(b===6&&r()<.6)||(b===10&&r()<.35))&&c)c.slice(1).forEach((n,i)=>{const g=(b?.6:1)*.062;if(m.keys==='organ'){T(note(n),{d:q*(b?2:5),g:g*.8,type:'triangle',a:.008});T(note(n+12),{d:q*(b?2:4),g:g*.3})}else{T(note(n),{d:q*(b?5:12),g,t:t+i*.008,wet:.3});T(note(n)*2.003,{d:q*3,g:g*.3,t:t+i*.008});T(note(n)*7.01,{d:.05,g:g*.12,t:t+i*.008})}});
const low=c[0]-(c[0]>47?12:0),walk=[low,low+7,low+12,low+7];if(full?b%2===0:m.drums==='house'?b%4===2||b===0:b===0||b===8&&r()<.8||b===11&&r()<.4)T(note(full?low+(b%8===6?12:0):b?walk[(b>>2)%4]:low),{d:q*(full?1.4:b?3:6),g:.2,type:'triangle',cut:520,a:.006});
const d=m.drums;if(d==='brush'){if(b%4===0)H(5200,{d:.12,g:.045,q:.5});if(b%8===4)H(2600,{d:.14,g:.075,q:.6});if(b%4===3&&r()<.7)H(7000,{d:.05,g:.035,q:.7});if(b===0)T(62,{d:.12,g:.16,to:44})}
else if(d==='break'){if(b===0||b===10||b===7&&r()<.5)T(88,{d:.14,g:.3,to:42});if(b===4||b===12)H(1700,{d:.12,g:.17,q:.6});if(b%2===0)H(8000,{d:.03,g:.045,q:.8})}
else if(d==='dub'){if(b===0||b===10)T(70,{d:.2,g:.26,to:38});if(b===8)H(1300,{d:.18,g:.1,q:.9,wet:.9});if(b%4===2)H(7500,{d:.035,g:.03,q:.8})}
else if(d==='drive'||d==='house'){if(b%4===0)T(96,{d:.13,g:.25,to:44});if(b%8===4)H(1900,{d:.1,g:.1,q:.6});if(b%4===2)H(8200,{d:.05,g:.05,q:.7})}
else if(full){if(b%4===0)T(120,{d:.12,g:.42,to:44});if(b%8===4)H(1800,{d:.13,g:.26,q:.5});H(8800,{d:.025,g:b%2?.03:.055,q:.8});if(bar===3&&b>11)T(180-b*6,{d:.08,g:.2,to:80})}
if(!m.lead||sec%4===0)return;if(m.step%16===0&&bar%2===0){m.motif=[];let i=m.last;for(let k=0;k<16;k++)if(k%2===0&&r()<.3){i=clamp(i+Math.round((r()-.5)*4.4),0,m.scale.length-1);m.motif.push([k,i])}m.last=i}
for(const [k,i] of m.motif)if(k===b&&r()<.92){const f=note(m.scale[i]+(bar%4===3&&k>10?-12:0));if(m.lead==='vibes'){T(f,{d:1.1,g:.055,wet:.7});T(f*3.98,{d:.16,g:.018})}else if(m.lead==='pluck'){T(f,{d:.26,g:.055,type:'triangle',wet:.6});T(f*2,{d:.08,g:.02})}else{T(f,{d:.6,g:.045,type:'triangle',a:.03,wet:.8,cut:2400})}}
}
ambience(room){
this.room=room;if(!this.ctx)return;for(const n of this.hums||[]){try{n.g.gain.setTargetAtTime(0,this.ctx.currentTime,.25);n.s.stop(this.ctx.currentTime+1.4)}catch{}}this.hums=[];if(!room||!room.sound)return;const c=this.ctx;
for(const [type,f,q,g] of room.sound.hum||[]){const s=c.createBufferSource(),b=c.createBiquadFilter(),e=c.createGain();s.buffer=this.noise;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;e.gain.value=0;e.gain.setTargetAtTime(g,c.currentTime,.6);s.connect(b);b.connect(e);e.connect(this.am);s.start(0,this.rnd());this.hums.push({s,g:e})}
this.next=(room.sound.now||[]).map(([a,b,f])=>({a,b,f,t:mix(a,b,this.rnd())*.6}));
}
life(dt,calm=false){if(!this.room||!this.next)return;for(const n of this.next){n.t-=dt;if(n.t<=0){n.t=mix(n.a,n.b,this.rnd());if(!calm)n.f(this)}}}
far(f,o){this.tone(f,{...o,bus:this.am})}
farHiss(f,o){this.hiss(f,{...o,bus:this.am})}
}
return {Sound,TUNES}});
def('dom.js',()=>{
const h=(tag,o={},...kids)=>{
const e=document.createElement(tag);
for(const k in o){const v=o[k];if(v==null||v===false)continue;if(k.startsWith('on')&&typeof v==='function')e.addEventListener(k.slice(2),v);else if(k==='class')e.className=v;else if(k==='html')e.innerHTML=v;else if(k==='css')e.style.cssText=v;else if(k==='data')Object.assign(e.dataset,v);else e.setAttribute(k,v===true?'':v)}
put(e,kids);return e;
};
const put=(e,kids)=>{for(const k of kids.flat(9))if(k!=null&&k!==false)e.append(k.nodeType?k:document.createTextNode(k));return e};
const MARK=`<g class="moon"><circle cx="50" cy="50" r="50" fill="transparent"/><path d="M64.6 6.2A46 46 0 1 0 96 50 46 46 0 0 0 64.6 6.2Z" fill="#5fe0d0"/></g><g class="eight"><circle cx="55" cy="47" r="40.5" fill="#07080c"/><path d="M27 30A33 33 0 0 1 57 13" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/><circle cx="57" cy="45" r="19" fill="#f3ead6"/><path d="M57 32.5a6 6 0 1 1 0 12 6 6 0 0 1 0-12Zm0 12a7 7 0 1 1 0 14 7 7 0 0 1 0-14Z" fill="none" stroke="#07080c" stroke-width="4.4"/></g>`;
const logo=(size=64,cls='')=>`<svg class="mark ${cls}" viewBox="-2 -2 104 104" width="${size}" height="${size}" aria-hidden="true">${MARK}</svg>`;
const LETTERS={p:['M0 0V74M0 14A14 14 0 0 1 28 14V36A14 14 0 0 1 0 36Z',28],o:['M0 14A14 14 0 0 1 28 14V36A14 14 0 0 1 0 36Z',28],l:['M0-28V50',0],2:['M0-10V-14A14 14 0 0 1 28-14C28 8 0 20 0 50H30',30],4:['M22 57V-28L-4 30H34',34],z:['M0 0H26L0 50H28',28]};
function wordmark(title){
const all=[...title].every(c=>LETTERS[c]);if(!all)return `<span class="word plain">${title.replace(/[<&]/g,'')}</span>`;let x=0;const out=[];for(const c of title){const [d,w]=LETTERS[c];out.push(`<path d="${d}" transform="translate(${x+(c==='4'?4:0)} 0)"${c==='2'||c==='4'?' class="num"':''}/>`);x+=w+(c==='4'?4:0)+21}
return `<svg class="word" viewBox="-8 -37 ${x-21+16} 119" role="img" aria-label="${title}"><g fill="none" stroke="currentColor" stroke-width="13.5" stroke-linejoin="round">${out.join('')}</g></svg>`;
}
const favicon=()=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 112 112"><rect x="-6" y="-6" width="112" height="112" rx="26" fill="#0b1326"/>${MARK}</svg>`;
const I={
pause:'<path d="M8 5v14M16 5v14"/>',cue:'<path d="M3 21 15 9"/><circle cx="18" cy="6" r="3.2"/>',wide:'<path d="M5 18 8 7h8l3 11Z"/><circle cx="12" cy="13" r="1.4" fill="currentColor"/>',top:'<rect x="3" y="6.5" width="18" height="11" rx="2"/><path d="M12 6.5v2M12 15.5v2"/>',plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',
pin:'<path d="M9 3h6l-1 6 3 3v2H7v-2l3-3Z"/><path d="M12 14v7"/>',replay:'<path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5"/>',lock:'<rect x="5" y="11" width="14" height="9.5" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',play:'<path d="M7 4.5v15l12-7.5Z" fill="currentColor"/>',back:'<path d="M14.5 5 7.5 12l7 7"/>',next:'<path d="m9.5 5 7 7-7 7"/>',check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
coin:'<circle cx="12" cy="12" r="8.6"/><path d="M12 7.6v8.8M9.4 9.6h3.9a1.8 1.8 0 0 1 0 3.6H10a1.8 1.8 0 0 0 0 3.6"/>',star:'<path d="m12 4 2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.7 9.6 9Z"/>',book:'<path d="M5 5a2 2 0 0 1 2-2h12v15H7a2 2 0 0 0-2 2ZM5 20a2 2 0 0 0 2 2h12"/>',shop:'<path d="M5 9h14l-1 11H6ZM9 9V7a3 3 0 0 1 6 0v2"/>',gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.2 2.2M16.2 16.2l2.2 2.2M18.4 5.6l-2.2 2.2M7.8 16.2l-2.2 2.2"/>',
locker:'<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M12 3v18M9.5 11v2M14.5 11v2"/>',eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.6"/>',slow:'<path d="M4 17a8 8 0 1 1 16 0M12 17l-3.5-5"/>',undo:'<path d="M8 6 4 10l4 4"/><path d="M4 10h10a5 5 0 0 1 0 10h-3"/>',redo:'<path d="m16 6 4 4-4 4"/><path d="M20 10H10a5 5 0 0 0 0 10h3"/>',full:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',hand:'<path d="M8 12V6.5a1.5 1.5 0 0 1 3 0V11m0-5.5a1.5 1.5 0 0 1 3 0V11m0-3.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6c-3 0-4-1.500-6-5l-1.500-2.600a1.500 1.500 0 0 1 2.500-1.500L8 13.500"/>',x:'<path d="m6 6 12 12M18 6 6 18"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5.500M12 7.500v.1"/>',tall:'<rect x="7.500" y="3" width="9" height="18" rx="2"/>'
};
const icon=(name,cls='')=>h('span',{class:'i '+cls,html:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[name]||''}</svg>`});
const ball=(x,y,c,n='',cls='')=>`<g class="${cls}" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="9" fill="${c}"/>${n?`<circle cx="${x}" cy="${y}" r="4.600" fill="#f3ead6"/><text x="${x}" y="${y+2.300}" font-size="6.500" text-anchor="middle" fill="#0b0c10" font-weight="700">${n}</text>`:''}<path d="M${x-5} ${y-3}a6 6 0 0 1 4-3.400" stroke="#fff" stroke-opacity=".6" stroke-width="1.500" fill="none" stroke-linecap="round"/></g>`;
const felt=(c='#12784a')=>`<rect width="160" height="90" fill="${c}"/><rect width="160" height="90" fill="url(#lamp)"/>`,DEFS='<defs><radialGradient id="lamp" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient></defs>';
const PREVIEW={
normal:felt()+'<circle cx="150" cy="10" r="15" fill="#050608" stroke="#c9993f" stroke-width="2"/><path d="M38 66 92 39" stroke="#fff" stroke-opacity=".7" stroke-dasharray="4 4"/>'+ball(34,68,'#f3ead6','','p-cue')+ball(100,35,'#0a0b0e','8','p-eight'),
crazy:felt('#28306b')+'<ellipse cx="44" cy="60" rx="17" ry="17" fill="none" stroke="#5fe0d0" stroke-width="4" class="p-ring"/><ellipse cx="118" cy="28" rx="17" ry="17" fill="none" stroke="#ffb84d" stroke-width="4" class="p-ring"/>'+ball(44,60,'#ea6a14','5','p-portal')+ball(118,28,'#ea6a14','5','p-portal b'),
china:felt()+'<rect x="44" y="70" width="72" height="6" rx="2" fill="#07331f"/><path d="M52 90h56" stroke="#000" stroke-opacity=".3" stroke-width="8"/>'+[0,1,2,3,4].map(i=>ball(56+i*12,68,['#d0201d','#1b45b0','#f3b50b','#0c7a43','#5a2f97'][i],'','p-jump j'+i)).join('')+'<g class="p-giant"><circle cx="80" cy="20" r="34" fill="#07080c"/><circle cx="80" cy="24" r="15" fill="#f3ead6"/><text x="80" y="31" font-size="20" text-anchor="middle" font-weight="800" fill="#07080c">8</text><path d="M56 8a28 28 0 0 1 16-14" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none"/></g>',
practice:felt('#1766bf')+'<path d="M30 70 84 40 126 74" stroke="#fff" stroke-dasharray="5 5" fill="none" class="p-dash"/><path d="M84 40 140 12" stroke="#5fe0d0" stroke-width="2" fill="none"/><circle cx="126" cy="70" r="13" fill="#5fe0d0" fill-opacity=".25" stroke="#5fe0d0"/>'+ball(30,70,'#f3ead6')+ball(92,35,'#f3b50b','1'),
tutorial:felt()+'<path d="M34 45h50" stroke="#fff" stroke-dasharray="3 4"/><circle cx="92" cy="45" r="9" fill="#fff" fill-opacity=".25" stroke="#fff" class="p-ghost"/>'+ball(34,45,'#f3ead6','','p-cue2')+ball(110,45,'#1b45b0','2')+'<circle cx="152" cy="45" r="12" fill="#050608"/>',
online:'<rect width="160" height="90" fill="#141a2c"/><path d="M0 74h160" stroke="#26304c" stroke-width="2"/>'
};
const preview=id=>`<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${DEFS}${PREVIEW[id]}</svg>`;
return {MARK,PREVIEW,favicon,h,icon,logo,preview,put,wordmark}});
def('ui.js',()=>{
const {h,put,icon,logo,wordmark,preview}=$('dom.js');
const {GAME,MODES,RIVALS,CHALLENGES,QUALITY,ITEMS,CHANGES}=$('data.js');
const {palette}=$('view.js');
const {clamp}=$('math.js');
const fmt=n=>Math.round(n).toLocaleString('en-US'),SVG='http://www.w3.org/2000/svg';
const coins=(n,cls='')=>h('span',{class:'coins '+cls},icon('coin'),h('b',{},fmt(n)));
const button=(text,act,o={})=>h('button',{type:'button',...o,class:'btn '+(o.class||''),onclick:act},o.icon?icon(o.icon):null,h('span',{},text));
const chip=(id,o={})=>h('i',{class:'chip'+(id>8?' stripe':'')+(o.off?' off':'')+(o.on?' on':''),css:`--c:${palette('classic')[id]}`},id?h('b',{},id):null);
class UI{
constructor(app,root){
this.app=app;this.root=root;this.hudKey={};this.back=null;this.onkey=null;
root.append(this.hud=h('div',{id:'hud',hidden:true}),this.screen=h('div',{id:'screen',hidden:true}),this.modal=h('div',{id:'modal',hidden:true}),this.film=h('div',{id:'film',hidden:true}),this.extra=h('div',{id:'extra'}),
h('div',{id:'deck'},this.line=h('div',{id:'line',role:'status','aria-live':'polite'}),this.foot=h('div',{class:'foot'})),this.caps=h('div',{id:'caps','aria-live':'off'}),this.tags=h('div',{id:'tags','aria-hidden':'true'}),this.words=h('div',{id:'words','aria-hidden':'true'}));
this.buildHud();addEventListener('pointerdown',()=>{this.byKeys=false;root.classList.remove('keys')},true);addEventListener('keydown',e=>{if(e.key==='Tab'||e.key.startsWith('Arrow')){this.byKeys=true;root.classList.add('keys')}},true);
}
get sound(){return this.app.sound}
get open(){return !this.modal.hidden||!this.screen.hidden}
hold(on){this.hud.inert=this.foot.inert=on}
show(name,kids,{back=null,cls='',focus=true,key=null}={}){
this.screen.className=name+' '+cls;this.screen.replaceChildren();put(this.screen,[kids]);this.screen.hidden=false;this.name=name;this.root.dataset.screen=name.split(' ')[0];this.back=back;this.onkey=key;this.hold(true);
if(focus){const f=this.screen.querySelector('[autofocus]')||this.screen.querySelector('button:not([disabled]),[tabindex="0"]');if(f)f.focus({preventScroll:true})}this.app.layout&&this.app.layout();
}
close(){this.screen.hidden=true;this.screen.replaceChildren();this.name='';this.root.dataset.screen='';this.back=null;this.onkey=null;this.hold(false);this.app.layout&&this.app.layout()}
ask({title,text='',body=null,buttons=[['OK',true,'main']],cls='',escape}){
return new Promise(done=>{
const before=document.activeElement,end=v=>{if(this.modal.hidden)return;this.modal.hidden=true;this.modal.replaceChildren();this.screen.inert=this.film.inert=false;this.hold(!this.screen.hidden);this.modalEnd=null;this.sound.play(v?'click':'back');if(before&&before.isConnected)before.focus({preventScroll:true});done(v)};
this.modalEnd=()=>end(escape===undefined?buttons[buttons.length-1][1]:escape);
this.modal.replaceChildren(h('div',{class:'box '+cls,role:'dialog','aria-modal':'true','aria-label':title},h('h2',{},title),text?h('p',{},text):null,body,h('div',{class:'row end'},buttons.map(([t,v,c],i)=>button(t,()=>end(v),{class:c||'',autofocus:i===0})))));
this.modal.hidden=false;this.hold(true);this.screen.inert=this.film.inert=true;const f=this.modal.querySelector('[autofocus]');f&&f.focus({preventScroll:true});this.modalClose=end;
});
}
key(e){
if(!this.modal.hidden){if(e.key==='Escape'){this.modalEnd&&this.modalEnd();return true}return this.walk(e,this.modal)}
if(this.screen.hidden)return false;if(this.onkey&&this.onkey(e))return true;
if(e.key==='Escape'&&this.back){this.sound.play('back');this.back();return true}return this.walk(e,this.screen);
}
walk(e,box){
const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key],a=document.activeElement;if(!d||(a&&(a.matches('input:not([type=checkbox]),select,textarea,[role=slider]'))))return false;
const all=[...box.querySelectorAll('button:not([disabled]),input,select,a[href],[tabindex="0"]')].filter(b=>b.offsetParent&&!b.closest('[inert]'));if(!all.length)return false;if(!all.includes(a)){all[0].focus();return true}
const r=a.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;let best=null,bd=1e9;for(const b of all)if(b!==a){const q=b.getBoundingClientRect(),dx=q.left+q.width/2-x,dy=q.top+q.height/2-y,along=dx*d[0]+dy*d[1],side=Math.abs(dx*d[1])+Math.abs(dy*d[0]);if(along<4)continue;const w=along+side*2.2;if(w<bd){bd=w;best=b}}
if(best){best.focus();this.sound.play('move')}return true;
}
home(o){
const s=this.app.save.data,item=(id,text,ic,act,note)=>h('button',{type:'button',class:'item',data:{id},onclick:()=>{this.sound.play('click');act()},onpointerenter:()=>this.app.point&&this.app.point(id),onfocus:()=>this.app.point&&this.app.point(id)},icon(ic),h('span',{},text),note?h('em',{},note):null);
const waiting=s.daily.list.filter(c=>!c.got&&c.have>=CHALLENGES.find(q=>q.id===c.id).goal).length;
this.show('home',[
h('div',{class:'left'},h('h1',{class:'title'},h('button',{type:'button',class:'logo',tabindex:'-1','aria-hidden':'true',html:logo(92),onclick:e=>o.logo(e)}),h('span',{html:wordmark(GAME.title)})),h('p',{class:'tag'},'Eight-ball after midnight.'),
h('nav',{'aria-label':'Main menu'},
h('button',{type:'button',class:'item big',data:{id:'play'},autofocus:true,onclick:()=>{this.sound.play('click');o.play()},onpointerenter:()=>this.app.point&&this.app.point('play'),onfocus:()=>this.app.point&&this.app.point('play')},icon('play'),h('span',{},'Play')),
o.again?item('again',o.again.text,'replay',o.again.act,o.again.note):null,item('locker','Locker','locker',o.locker),item('shop','Shop','shop',o.shop),item('challenges','Challenges','star',o.challenges,waiting?waiting+' ready':null),item('secrets','Secrets','book',o.secrets,this.app.save.found+'/30'),item('settings','Settings','gear',o.settings))),
h('div',{class:'corner'},coins(s.coins),s.stats&&this.app.save.found>=10?h('span',{class:'badge',title:'10 secrets found'},icon('star')):null),o.lobby||null,
h('footer',{},h('b',{class:'beta'},'Beta'),h('button',{type:'button',class:'plain',onclick:()=>this.news()},`${GAME.version} · Build ${GAME.build}`),this.app.save.works?null:h('span',{class:'warn'},this.app.save.newer?'This browser holds a save from a newer version. Nothing will be changed in it.':'This browser does not let games save. Your progress lasts until you close the page.'))
],{cls:o.cls||'',focus:this.byKeys});
}
news(){this.ask({title:'What is new',cls:'wide',body:h('div',{class:'news'},CHANGES.map(c=>[h('h3',{},`${c.version} · ${c.date}`),h('ul',{},c.list.map(t=>h('li',{},t)))]))})}
welcome(o){this.show('welcome',h('div',{class:'box'},h('div',{class:'hero',html:logo(76)}),h('h2',{},'Good evening.'),h('p',{},'The table is free. New here, or do you know how to hold a cue?'),h('div',{class:'stack'},button('Learn in six short lessons',o.learn,{class:'main',icon:'next',autofocus:true}),button('Play right away',o.play,{icon:'play'})),h('p',{class:'small'},'The tutorial pays 200 coins and a cue. You can start it any time.')),{back:o.play})}
modes(o){
const s=this.app.save.data;this.show('modes',[this.head('Choose your table',o.back),h('div',{class:'tiles'},MODES.map(m=>{
const best=m.id==='crazy'&&s.best.crazy?`Best ${fmt(s.best.crazy)}`:m.id==='china'&&s.best.china?`Best ${fmt(s.best.china)}`:m.id==='tutorial'?`${s.lessons.filter(Boolean).length} of 6`:m.id==='normal'&&s.stats.wins?`${s.stats.wins} won`:null;
if(m.locked)return h('div',{class:'tile locked',role:'group','aria-label':`${m.name}, coming soon`},h('div',{class:'pic',html:preview(m.id)}),h('div',{class:'txt'},h('h3',{},`${m.name} — ${m.line}`),h('p',{},'Not in this version.')),h('button',{type:'button',class:'padlock','aria-label':'Look at the padlock',onclick:e=>o.lock(e)},icon('lock')));
return h('button',{type:'button',class:'tile',data:{id:m.id},onclick:()=>{this.sound.play('click');o.pick(m.id)}},h('div',{class:'pic',html:preview(m.id)}),h('div',{class:'txt'},h('h3',{},m.name),h('p',{},m.line)),best?h('em',{},best):null)}))],{back:o.back});
}
setup(o){                                                              // who, and one rack or best of three
let rival=o.rival,best=o.best;const draw=()=>{this.show('setup',[this.head('Normal',o.back),h('div',{class:'panel'},h('h3',{},'Against the computer'),h('div',{class:'pick'},RIVALS.map(r=>h('button',{type:'button',class:'card'+(r.id===rival?' on':''),'aria-pressed':String(r.id===rival),onclick:()=>{rival=r.id;this.sound.play('move');draw();this.screen.querySelector('.card.on').focus()}},h('b',{},r.name),h('span',{},r.line),h('em',{},`Win bonus ${o.bonus[r.id]}`)))),h('h3',{},'How long'),h('div',{class:'seg'},[[1,'One rack'],[3,'Best of three']].map(([n,t])=>h('button',{type:'button',class:n===best?'on':'','aria-pressed':String(n===best),onclick:e=>{best=n;this.sound.play('move');draw();this.screen.querySelector('.seg .on').focus()}},t))),
h('p',{class:'small'},'House rules: ball in hand after a foul. Call only the pocket for the 8.'),h('div',{class:'row end'},button('Rack them up',()=>o.start(rival,best),{class:'main',icon:'play'})))],{back:o.back,focus:false});const m=this.screen.querySelector('.main');if(this.byKeys&&!this.screen.contains(document.activeElement))m.focus()};draw();
}
head(title,back,extra=null){return h('header',{},back?h('button',{type:'button',class:'round','aria-label':'Back',onclick:()=>{this.sound.play('back');back()}},icon('back')):null,h('h2',{},title),h('div',{class:'gap'}),extra||coins(this.app.save.data.coins))}
challenges(o){
const s=this.app.save,p=s.data.pin,[k,id]=p?p.split(':'):[],pin=p?ITEMS[k].find(i=>i.id===id):null;
this.show('challenges',[this.head('Challenges',o.back),h('div',{class:'panel'},h('p',{class:'small'},'Three new ones every day. No streaks, nothing to lose.'),h('div',{class:'list'},s.today().map(c=>{const q=CHALLENGES.find(x=>x.id===c.id),done=c.have>=q.goal;return h('div',{class:'job'+(done?' done':'')},h('div',{},h('b',{},q.text),h('div',{class:'bar',role:'img','aria-label':`${c.have} of ${q.goal}`},h('i',{css:`width:${clamp(c.have/q.goal,0,1)*100}%`})),h('span',{},`${fmt(c.have)} of ${fmt(q.goal)}`)),c.got?h('span',{class:'ok'},icon('check'),'Collected'):done?button('Collect '+q.coins,()=>{const n=s.collect(c.id);if(n){this.sound.play('coin');this.challenges(o)}},{class:'main'}):coins(q.coins))})),
pin?h('div',{class:'pinned'},icon('pin'),h('div',{},h('b',{},pin.name),h('div',{class:'bar'},h('i',{css:`width:${clamp(s.data.coins/pin.price,0,1)*100}%`})),h('span',{},s.data.coins>=pin.price?'You can buy it now.':`${fmt(pin.price-s.data.coins)} coins to go`)),button('Shop',o.shop)):h('p',{class:'small'},'Pin something in the Shop to see here how much you still need.'))],{back:o.back});
}
settings(o){
const s=this.app.save,d=s.data.settings,set=(k,v)=>{s.set(k,v);this.app.changed(k,v)};
const slider=(k,text)=>{const b=h('b',{},Math.round(d[k]*100)+'%');return h('label',{class:'opt'},h('span',{},text),h('input',{type:'range',min:0,max:100,step:5,value:Math.round(d[k]*100),oninput:e=>{set(k,+e.target.value/100);b.textContent=e.target.value+'%'},onchange:()=>this.sound.play('click')}),b)};
const flip=(k,text,note)=>h('label',{class:'opt flip'},h('span',{},text,note?h('small',{},note):null),h('input',{type:'checkbox',role:'switch',checked:d[k],onchange:e=>{set(k,e.target.checked);this.sound.play('click')}}));
const choice=(k,text,list,note)=>h('div',{class:'opt',role:'group','aria-label':text},h('span',{},text,note?h('small',{},note):null),h('div',{class:'seg'},list.map(([v,t])=>h('button',{type:'button',class:d[k]===v?'on':'','aria-pressed':String(d[k]===v),onclick:e=>{set(k,v);this.sound.play('move');for(const b of e.currentTarget.parentNode.children){const on=b===e.currentTarget;b.className=on?'on':'';b.setAttribute('aria-pressed',String(on))}}},t))));
this.show('settings',[this.head('Settings',o.back,h('span',{})),h('div',{class:'cols'},
h('section',{class:'panel'},h('h3',{},'Playing'),choice('guide','Aiming line',[['full','Full'],['short','Short'],['off','Off']]),choice('aim','Aiming',[['drag','Drag back'],['click','Click to aim']],'Click to aim: one click holds the line. Then hold Space, or use the bar and Shoot.'),flip('fast','Computer plays faster'),flip('numbers','Always show ball numbers'),button('Controls',()=>this.controls(),{icon:'info'})),
h('section',{class:'panel'},h('h3',{},'Sound'),slider('music','Music'),slider('effects','Effects'),slider('ambience','Room sounds'),flip('muted','Mute everything'),flip('captions','Captions for sounds')),
h('section',{class:'panel'},h('h3',{},'Picture'),choice('quality','Quality',[['auto','Auto'],...Object.entries(QUALITY).map(([k,q])=>[k,q.name])],d.quality==='auto'?`Right now: ${QUALITY[this.app.view.level].name}`:'All settings have the same balls, rules and secrets.'),flip('motion','Moving cameras','Off: reduced motion everywhere.'),flip('shake','Camera shake'),flip('flashes','Flashes'),document.fullscreenEnabled?button('Full screen',()=>this.app.fullscreen(),{icon:'full'}):null),
h('section',{class:'panel'},h('h3',{},'Your save'),h('p',{class:'small'},s.works?'Your coins and things are stored in this browser. Copy the save to move it to another computer.':'This browser does not store anything. Copy your save before you close the page.'),h('div',{class:'row'},button('Copy save',()=>this.copySave()),button('Load a save',()=>this.loadSave())),this.app.save.found>=20?choice('board','Scoreboard',[['classic','Classic'],['midnight','Midnight']]):null))],{back:o.back});
}
controls(){
const rows=[['Move the pointer','Aim'],['Press, pull back, let go','Shoot. A click without pulling does nothing.'],['A / D','Turn the aim a little. With Shift: a tiny bit'],['W / S','Power for the Shoot button'],['Hold Space, let go','Charge and shoot'],['Enter','Shoot with the power on the bar'],['Arrow keys','Move the tip on the cue ball (spin)'],['X','Tip back to the middle'],['P','Keep the spin after the shot'],['C','Next camera'],['Q / E','Turn the camera'],['+ / −','Zoom'],['Tab','Next pocket for the 8'],['R','Practice: back to before the shot'],['Escape','Cancel a drawn shot, or pause'],['F','Full screen'],['M','Sound on or off']];
this.ask({title:'Controls',cls:'wide',body:h('table',{class:'keys'},rows.map(([a,b])=>h('tr',{},h('th',{},a),h('td',{},b))))});
}
copySave(){const t=this.app.save.export(),area=h('textarea',{readonly:true,rows:5,'aria-label':'Your save'});area.value=t;const p=this.ask({title:'Copy save',text:'This text is your whole save. Keep it somewhere, or paste it on another computer.',body:h('div',{class:'copy'},area,button('Copy',async e=>{const b=e.currentTarget.lastChild;area.select();try{await navigator.clipboard.writeText(t);b.textContent='Copied'}catch{b.textContent=document.execCommand&&document.execCommand('copy')?'Copied':'Press Ctrl+C'}})),buttons:[['Done',true,'main']]});area.select();return p}
async loadSave(){
const area=h('textarea',{rows:5,placeholder:'POOL24Z-1-…','aria-label':'Paste a save here'}),note=h('p',{class:'small',role:'status'},'Paste the text of a copied save.');area.addEventListener('input',()=>{const d=this.app.save.inspect(area.value);note.textContent=!area.value.trim()?'Paste the text of a copied save.':d?`Found: ${fmt(d.coins)} coins, ${Object.values(d.owned).reduce((a,l)=>a+l.length,0)} things, ${Object.keys(d.secrets).length} secrets.`:'This is not a complete save.'});
const ok=await this.ask({title:'Load a save',text:'The save in this browser will be replaced. Copy it first if you want to keep it.',body:h('div',{class:'copy'},area,note),buttons:[['Replace my save',true,'main'],['Cancel',false]]});if(!ok)return;
if(this.app.save.import(area.value)){this.sound.play('coin');this.app.changed('all');this.say('Save loaded.','good')}else{this.sound.play('no');this.ask({title:'That did not work',text:'The text is not a complete save. Nothing was changed.'})}
}
pause(o){this.show('pause',h('div',{class:'box'},h('h2',{},'Paused'),h('p',{},o.text||''),h('div',{class:'stack'},button('Resume',o.resume,{class:'main',icon:'play',autofocus:true}),o.settings?button('Settings',o.settings,{icon:'gear'}):null,button('Controls',()=>this.controls(),{icon:'info'}),o.restart?button(o.restartText||'Restart',o.restart,{icon:'replay'}):null,button('Exit',o.exit,{icon:'back'}))),{back:o.resume,cls:'over'})}
results(o){
const rows=o.lines||[];this.show('results',h('div',{class:'box '+(o.tone||'')},o.over?h('p',{class:'over'},o.over):null,h('h2',{},o.title),o.text?h('p',{},o.text):null,o.score?h('div',{class:'score'},o.score):null,
rows.length?h('table',{class:'pay'},rows.map(l=>h('tr',{},h('th',{},l.text),h('td',{},l.points!==undefined?fmt(l.points):'+'+fmt(l.coins)))),o.total!==undefined?h('tr',{class:'sum'},h('th',{},o.paid===false?'Already paid':'Coins'),h('td',{},coins(o.total))):null):null,
o.balance!==undefined?h('p',{class:'small'},`You have ${fmt(o.balance)} coins.`+(o.pin?' '+o.pin:'')):null,o.extra||null,h('div',{class:'row'},o.buttons.map(([t,act,c,ic],i)=>button(t,()=>{this.sound.play('click');act()},{class:c||'',icon:ic,autofocus:i===0})))),{cls:'over',back:o.back||null});
}
buildHud(){
const A=this.app,b=(cls,ic,text,act)=>h('button',{type:'button',class:'round '+cls,'aria-label':text,title:text,onclick:e=>{this.sound.play('click');act(e);if(!this.byKeys)e.currentTarget.blur()}},icon(ic));
this.cards=[h('div',{class:'card l'}),h('div',{class:'mid'}),h('div',{class:'card r'})];
this.views={cue:b('','cue','View down the cue (C)',()=>A.act('view','cue')),wide:b('','wide','Broadcast view (C)',()=>A.act('view','wide')),top:b('','top','Overhead view (C)',()=>A.act('view','top'))};
this.replayB=b('replay','replay','Replay the last shot',()=>A.act('replay'));this.pinB=b('pin small','pin','Keep the spin after the shot (P)',()=>A.act('pin'));
const ns=(t,o)=>{const e=document.createElementNS(SVG,t);for(const k in o)e.setAttribute(k,o[k]);return e},spin=this.spin=ns('svg',{viewBox:'-50 -50 100 100',class:'spin',role:'slider',tabindex:'0','aria-label':'Where the cue hits the ball. Arrow keys move it, X puts it in the middle.','aria-valuenow':'0'});
spin.innerHTML='<defs><radialGradient id="sb" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#fffdf4"/><stop offset=".7" stop-color="#e3d9bf"/><stop offset="1" stop-color="#a89b7c"/></radialGradient></defs><circle r="46" fill="url(#sb)"/><circle r="26" fill="none" stroke="#0b1326" stroke-opacity=".35" stroke-dasharray="3 3"/><path d="M-9 0H9M0-9V9" stroke="#0b1326" stroke-opacity=".35"/><circle class="tiphint" r="10.5" fill="none" stroke="#12805f" stroke-width="3.5" hidden/><circle class="dot" r="7.5" fill="#2f7fd6" stroke="#0b1326" stroke-width="2"/>';this.dot=spin.querySelector('.dot');this.tipHint=spin.querySelector('.tiphint');
const tipAt=e=>{const r=spin.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*100-50,y=(e.clientY-r.top)/r.height*100-50;A.act('spin',[x/52,-y/52])};spin.addEventListener('pointerdown',e=>{spin.setPointerCapture(e.pointerId);this.spinning=true;tipAt(e);e.preventDefault()});spin.addEventListener('pointermove',e=>{if(this.spinning)tipAt(e)});spin.addEventListener('pointerup',()=>{this.spinning=false});spin.addEventListener('pointercancel',()=>{this.spinning=false});spin.addEventListener('dblclick',()=>A.act('spin',[0,0]));
const power=this.power=ns('svg',{viewBox:'0 0 74 260',class:'power',role:'slider',tabindex:'0','aria-label':'Power','aria-valuemin':'0','aria-valuemax':'100','aria-valuenow':'0'}),arc='M56 250Q6 130 56 10';
power.innerHTML=`<path d="${arc}" class="back"/><path d="${arc}" class="fill" pathLength="100"/><g class="ticks">${[.25,.5,.75].map(t=>{const y=250-240*t,x=(1-t)**2*56+2*t*(1-t)*6+t*t*56;return `<path d="M${x-11} ${y}h22"/>`}).join('')}</g><circle class="knob" r="7"/>`;this.fill=power.querySelector('.fill');this.knob=power.querySelector('.knob');
const powerAt=e=>{const r=power.getBoundingClientRect(),y=(e.clientY-r.top)/r.height*260;A.act('power',clamp((250-y)/240,.01,1))};power.addEventListener('pointerdown',e=>{power.setPointerCapture(e.pointerId);this.powering=true;powerAt(e);e.preventDefault()});power.addEventListener('pointermove',e=>{if(this.powering)powerAt(e)});power.addEventListener('pointerup',()=>{this.powering=false});power.addEventListener('pointercancel',()=>{this.powering=false});
power.addEventListener('keydown',e=>{const d={ArrowUp:.01,ArrowRight:.01,ArrowDown:-.01,ArrowLeft:-.01,PageUp:.1,PageDown:-.1}[e.key];if(d){A.act('power',clamp((this.lastPower||0)+d,.01,1));e.preventDefault();e.stopPropagation()}});
this.pct=h('b',{class:'pct'},'0%');this.shootB=h('button',{type:'button',class:'btn main shoot',onclick:e=>{A.act('shoot');if(!this.byKeys)e.currentTarget.blur()}},h('span',{},'Shoot'));this.sideBox=h('div',{class:'sidebox'});
put(this.hud,[h('div',{class:'top'},this.cards,b('pause','pause','Pause (Escape)',()=>A.act('pause'))),h('div',{class:'lcol'},this.views.cue,this.views.wide,this.views.top,h('hr'),b('small','plus','Zoom in (+)',()=>A.act('zoom',1.18)),b('small','minus','Zoom out (−)',()=>A.act('zoom',1/1.18)),this.replayB),h('div',{class:'spinbox'},spin,this.pinB),h('div',{class:'rcol'},power,this.pct,this.shootB),this.sideBox]);
}
set(part,key,fn){const k=JSON.stringify(key);if(this.hudKey[part]===k)return;this.hudKey[part]=k;fn()}
play(s){
if(this.hud.hidden){this.hud.hidden=false;this.app.layout()}
const card=(n,c)=>this.set('c'+n,c,()=>{const e=this.cards[n];e.hidden=!c;if(!c)return;e.className=(n===1?'mid':'card '+(n?'r':'l'))+(c.on?' on':'')+(c.cls?' '+c.cls:'');e.replaceChildren();put(e,[c.name?h('div',{class:'who'},h('b',{},c.name),c.note?h('span',{},c.note):null):null,c.balls?h('div',{class:'chips'},c.balls.map(b=>chip(b[0],{off:b[1]}))):null,c.big!==undefined?h('div',{class:'big'},c.big):null,c.text?h('p',{},c.text):null,c.facts?h('dl',{class:'facts'},c.facts.map(([k,v,b])=>h('div',{},h('dt',{},k),h('dd',{class:b?'hit':''},b?chip(b):null,b&&!v?`Ball ${b}`:v)))):null,c.dots?h('div',{class:'dots'},c.dots.map(d=>h('u',{class:d}))):null])});
card(0,s.left);card(1,s.mid);card(2,s.right);
this.set('view',[s.view,s.replay,s.pin,s.hide],()=>{for(const k in this.views){this.views[k].classList.toggle('on',s.view===k);this.views[k].setAttribute('aria-pressed',String(s.view===k))}this.replayB.hidden=!s.replay;this.pinB.classList.toggle('on',!!s.pin);this.pinB.setAttribute('aria-pressed',String(!!s.pin));const no=s.hide||[];this.hud.querySelector('.spinbox').hidden=no.includes('spin');this.hud.querySelector('.rcol').hidden=no.includes('power');this.hud.querySelector('.lcol').hidden=no.includes('views')});
const p=Math.round((s.live??s.power)*100);if(p!==this.shown||this.pulling!==s.pulling){this.shown=p;this.pulling=s.pulling;const t=p/100;this.fill.style.strokeDasharray=`${p} 200`;this.knob.setAttribute('cx',(1-t)**2*56+2*t*(1-t)*6+t*t*56);this.knob.setAttribute('cy',250-240*t);this.pct.textContent=p+'%';this.power.setAttribute('aria-valuenow',p);this.power.classList.toggle('hot',!!s.pulling)}this.lastPower=s.power;
this.dot.setAttribute('cx',(s.side*52).toFixed(1));this.dot.setAttribute('cy',(-s.up*52).toFixed(1));this.set('tip',[Math.round(s.side*20),Math.round(s.up*20)],()=>this.spin.setAttribute('aria-valuetext',s.side||s.up?`${s.up>0?'top':'bottom'} ${Math.abs(Math.round(s.up*200))}%, ${s.side>0?'right':'left'} ${Math.abs(Math.round(s.side*200))}%`:'middle'));
this.set('hint',[s.hint??null],()=>{const on=s.hint!=null;this.tipHint.toggleAttribute('hidden',!on);if(on)this.tipHint.setAttribute('cy',(-s.hint*52).toFixed(1))});
this.set('shoot',[s.shoot],()=>{this.shootB.disabled=!s.shoot});
this.set('foot',[(s.foot||[]).map(f=>[f[0],f[2],f[3]])],()=>{this.foot.replaceChildren();put(this.foot,(s.foot||[]).map(([t,act,c,ic])=>button(t,e=>{this.sound.play('click');act();if(!this.byKeys&&e.currentTarget)e.currentTarget.blur()},{class:c||'',icon:ic})))});
}
hideHud(){this.hud.hidden=true;this.sideBox.replaceChildren();this.foot.replaceChildren();this.hudKey={};this.say('')}
area(){
if(this.hud.hidden)return [0,0,0,0];const w=innerWidth,b=s=>{const e=this.hud.querySelector(s);if(!e||e.hidden)return null;const r=e.getBoundingClientRect();return r.width?r:null},t=b('.top'),l=b('.lcol'),r=b('.rcol'),sp=b('.spinbox'),side=this.sideBox.childElementCount?this.sideBox.getBoundingClientRect():null;
const narrow=w<620;return [Math.max(l?l.right+4:0,!narrow&&sp?sp.right+4:0,side&&side.left<w/2&&!narrow?side.right+8:0),(t?t.bottom:0)+4,r?w-r.left+2:0,this.deckRoom??(narrow?90:62)];
}
say(text,tone='',seconds=4.5){clearTimeout(this.sayT);this.line.className=tone;this.line.textContent=text;this.line.classList.toggle('on',!!text);if(text&&seconds)this.sayT=setTimeout(()=>this.line.classList.remove('on'),seconds*1000)}
pop(text,x,y,tone=''){const e=h('div',{class:'pop '+tone,css:`left:${x.toFixed(0)}px;top:${y.toFixed(0)}px`},text);this.extra.append(e);setTimeout(()=>e.remove(),1500);return e}
caption(text){if(!this.app.save.data.settings.captions)return;const e=h('span',{},text);this.caps.append(e);while(this.caps.childElementCount>3)this.caps.firstChild.remove();setTimeout(()=>e.remove(),3600)}
numbers(list){const t=this.tags;while(t.childElementCount<list.length)t.append(h('i',{}));[...t.children].forEach((e,i)=>{const b=list[i];e.hidden=!b;if(b){const s=`translate(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px)`;if(e.style.transform!==s)e.style.transform=s;if(e.textContent!==String(b.id)){e.textContent=b.id;e.className=b.id>8?'s':''}}})}
labels(list){const t=this.words;if(!list.length&&!t.childElementCount)return;while(t.childElementCount<list.length)t.append(h('span',{}));[...t.children].forEach((e,i)=>{const b=list[i];e.hidden=!b;if(b){e.style.transform=`translate(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px) translate(-50%,-50%)`;if(e.textContent!==b.text)e.textContent=b.text;if(e.className!==(b.cls||''))e.className=b.cls||''}})}
loading(text,k=0,thin=false){if(this.loadBox===undefined||!this.loadBox.isConnected)this.root.append(this.loadBox=h('div',{id:'load',role:'status'},h('div',{class:'spin8',html:logo(72)}),h('b',{}),h('div',{class:'bar'},h('i'))));this.loadBox.className=thin?'thin':'';this.loadBox.querySelector('b').textContent=text;this.loadBox.querySelector('i').style.width=Math.round(k*100)+'%';this.loadBox.hidden=false}
loaded(){if(this.loadBox)this.loadBox.hidden=true}
}
return {UI,button,chip,coins,fmt}});
def('input.js',()=>{
class Hands{
constructor(app,el){
this.app=app;this.el=el;this.held=new Set();this.p={x:innerWidth/2,y:innerHeight/2,dx:0,dy:0,touch:false,sx:0,sy:0,down:false,inside:false};this.id=null;
const p=this.p,at=e=>{p.dx=e.clientX-p.x;p.dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;p.touch=e.pointerType==='touch';p.shift=e.shiftKey},stage=()=>app.stage;
el.addEventListener('pointerdown',e=>{
if(e.button>0||this.id!==null)return;app.sound.unlock();at(e);p.dx=p.dy=0;p.sx=p.x;p.sy=p.y;p.down=true;this.id=e.pointerId;try{el.setPointerCapture(e.pointerId)}catch{}if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();const s=stage();s&&s.down&&s.down(p);e.preventDefault();
});
el.addEventListener('pointermove',e=>{if(this.id!==null&&e.pointerId!==this.id)return;p.inside=true;at(e);const s=stage();if(!s)return;if(p.down)s.drag&&s.drag(p);else if(!p.touch)s.hover&&s.hover(p)});
el.addEventListener('pointerup',e=>{if(e.pointerId!==this.id)return;at(e);this.id=null;p.down=false;const s=stage();s&&s.up&&s.up(p)});
el.addEventListener('pointercancel',()=>this.drop());el.addEventListener('pointerleave',()=>{p.inside=false});el.addEventListener('contextmenu',e=>e.preventDefault());
el.addEventListener('wheel',e=>{const s=stage();if(s&&s.wheel){s.wheel(e.deltaY);e.preventDefault()}},{passive:false});
addEventListener('keydown',e=>{
const typing=e.target&&e.target.matches&&e.target.matches('textarea,input:not([type=range]):not([type=checkbox]),select'),k=e.key.length===1?e.key.toLowerCase():e.key;
if((e.ctrlKey||e.metaKey)&&!e.altKey&&!typing&&(k==='z'||k==='y')){const s=app.stage;if(s&&s.undo&&!app.ui.open){s.undo(k==='y'||e.shiftKey?1:-1);e.preventDefault()}return}
if(e.ctrlKey||e.metaKey||e.altKey)return;app.sound.unlock();
if(!typing)this.held.add(k);if(app.key(e,k,typing))e.preventDefault();
});
addEventListener('keyup',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;this.held.delete(k);const s=stage();if(s&&s.keyup)s.keyup(e,k)});
addEventListener('blur',()=>this.drop());document.addEventListener('visibilitychange',()=>{if(document.hidden)this.drop()});
}
drop(){this.id=null;this.p.down=false;this.held.clear();const s=this.app.stage;s&&s.drop&&s.drop()}
}
return {Hands}});
def('replay.js',()=>{
const {PHYSICS:P}=$('data.js');
const {clamp}=$('math.js');
const {Sim,Ticker,cueSpeed}=$('physics.js');
const LEAD=.7,EVERY=60;                                          // seconds of cue movement before the hit; steps between two copies
class Film{
constructor(sim,cmd,o={}){this.start=new Sim().copy(sim);this.cmd={...cmd};this.keys=[];this.log=[];this.steps=0;Object.assign(this,o)}
step(sim){this.steps++;if(this.steps%EVERY===0&&this.keys.length<120){const k=new Sim().copy(sim);k.stepNo=this.steps;this.keys.push(k)}}
end(log){this.log=log.slice();return this}
get length(){return this.steps*P.step}
}
class Projector{
constructor(film){this.film=film;this.sim=new Sim();this.tick=new Ticker(this.sim);this.speed=1;this.playing=true;this.seek(-LEAD)}
get length(){return this.film.length}
seek(t){
const f=this.film;this.t=clamp(t,-LEAD,f.length);const want=Math.max(0,Math.round(this.t/P.step));let key=null;for(const k of f.keys)if(k.stepNo<=want)key=k;
this.sim.copy(key||f.start);this.n=key?key.stepNo:0;this.struck=!!key;if(!key&&this.t>=0)this.strike();while(this.n<want){this.sim.step();this.n++}this.tick.sync();return this;
}
strike(){const c=this.film.cmd;this.sim.strike(c.angle,cueSpeed(c.power),c.side,c.up);this.struck=true}
run(dt){
if(!this.playing)return [];const from=this.t,f=this.film;let t=this.t+dt*this.speed;if(t>=f.length){t=f.length;this.playing=false}
if(!this.struck&&t>=0){this.strike();this.tick.sync()}
if(this.struck&&t>0){this.tick.run(t-Math.max(0,from),()=>{this.n++;return this.n<f.steps})}
this.t=t;return f.log.filter(e=>e.t>=(from<0&&t>=0?-1:from)&&(e.t<t||!this.playing)&&!(from>=0&&e.t<from));
}
at(i,out){return this.tick.at(i,out)}
}
return {EVERY,Film,LEAD,Projector}});
def('play.js',()=>{
const {PHYSICS:P,TABLE}=$('data.js');
const {clamp,mix,deg,wrap,random,Q,TAU,smooth}=$('math.js');
const {R,HX,HZ,HEAD,POCKETS,free,nearestFree}=$('table.js');
const {Sim,Ticker,look,cueSpeed,STILL,MOVING,POTTED}=$('physics.js');
const {RAIL_TOP,trayPlace,TRAY,EX,EZ}=$('model.js');
const {Film,LEAD}=$('replay.js');
const MINT=[127,227,196],HOT=[255,106,43],BRASS=[231,180,90],GOLD=[255,196,60];   // gold: what a ball really did
const GAP=.0085,DRAW=.3,STEEP=deg(42);
const rightOf=a=>[-Math.sin(a),Math.cos(a)];
function inTray(sim,list,i,clock){
const k=list.findIndex(b=>b.id===i);if(k<0)return null;const [x,y,z]=trayPlace(k),far=Math.max(0,TRAY.x+.9-x-Math.max(0,clock-list[k].t-.25)*.62),r=sim.r[i]||R;
const q=Q.mul(Q.axis(0,0,1,far/r),Q.euler(-.22,(i*37%7-3)*.08,(i*53%9-4)*.07));sim.q.set(q,i*4);return [x+far,y,z];
}
function steepness(sim,x,z,angle,up){
const dx=Math.cos(angle),dz=Math.sin(angle),tip=R+up*R;let e=deg(2.4);
for(let q=.05;q<1.44;q+=.05){const px=x-dx*q,pz=z-dz*q;if((Math.abs(px)>HX-.01||Math.abs(pz)>HZ-.01)&&Math.abs(px)<EX+.02&&Math.abs(pz)<EZ+.02)e=Math.max(e,Math.atan((RAIL_TOP+.0165-tip)/q))}
for(let i=1;i<16;i++)if(sim.on(i)){const rx=sim.x[i]-x,rz=sim.z[i]-z,along=-(rx*dx+rz*dz),side=Math.abs(rx*dz-rz*dx);if(along>.02&&along<1.45&&side<sim.r[i]+.014)e=Math.max(e,Math.atan((sim.r[i]*2+.011-tip)/along))}
return Math.min(e,STEEP);
}
function cuePose(id,x,y,z,angle,side,up,e,gap,o={}){
const r=o.r||R,l=Math.hypot(side,up),k=l>P.tipLimit?P.tipLimit/l:1,s=side*k*r,u=up*k*r,deep=Math.sqrt(Math.max(0,r*r-s*s-u*u)),c=Math.cos(e),n=Math.sin(e),ax=Math.cos(angle),az=Math.sin(angle),d=[ax*c,-n,az*c],g=deep+gap;
return {id,x:x-d[0]*g-az*s+ax*n*u,y:y-d[1]*g+c*u,z:z-d[2]*g+ax*s+az*n*u,dx:d[0],dy:d[1],dz:d[2],alpha:1,...o};
}
const strokeGap=(t,power)=>{const back=GAP+DRAW*power*.9+.02,hit=.14-.07*power;return t>-hit?back*(1-((t+hit)/hit)**1.8):t<-LEAD+.1?GAP:mix(GAP,back,smooth(-LEAD+.1,-hit-.06,t))};
class Play{
constructor(app){
this.app=app;this.sim=new Sim();this.tick=new Ticker(this.sim);this.probe=new Sim();this.probe.lite=true;this.rolled=[];this.films=[];this.clock=0;this.steep=deg(3);
this.phase='off';this.power=.4;this.pulled=0;this.side=0;this.up=0;this.pin=false;this.angle=0;this.pocket=-1;this.call=false;this.legal=null;this.who=null;this.spot=[HEAD,0];this.hand=false;this.alpha=0;this.cueId='maple';this.heard=0;this.after=null;this.line=null;this.key='';this.paths=null;
}
lay(list,seed=1,{keep=false,face=false}={}){
const s=this.sim,rnd=random(seed^77);for(let i=0;i<16;i++){s.take(i);if(s.r[i]!==R)s.size(i,R)}for(const b of list){s.put(b.id,b.x,b.z);if(b.q)s.q.set(b.q,b.id*4);else this.tumble(b.id,rnd,face)}
if(!keep)this.rolled=[];this.tick.sync();this.phase='off';this.key='';this.paths=null;this.heard=s.log.length;
}
tumble(i,rnd,face=false){this.sim.q.set(face?Q.mul(Q.axis(0,1,0,.3+(rnd()-.5)*.5),Q.euler(-.85+(rnd()-.5)*.3,0,(rnd()-.5)*.4)):Q.mul(Q.axis(0,1,0,rnd()*TAU),Q.euler(-.5-rnd()*.75,0,(rnd()-.5)*.9)),i*4)}
fillTray(ids){this.rolled=ids.map(id=>({id,t:-99}));for(const id of ids)this.sim.state[id]=POTTED}
put(i,x,z){this.rolled=this.rolled.filter(b=>b.id!==i);this.sim.put(i,x,z);this.tick.sync();this.key=''}
balls(){const s=this.sim,o=[];for(let i=0;i<16;i++)if(s.on(i))o.push({id:i,x:s.x[i],z:s.z[i],q:[...s.q.subarray(i*4,i*4+4)].map(v=>Math.round(v*1e5)/1e5)});return o}
turn(o){
this.who=o;this.legal=o.legal||null;this.call=!!o.eight;this.pocket=-1;this.cueId=o.cue||'maple';this.pulled=0;this.key='';this.hand=o.hand||false;if(!this.pin){this.side=0;this.up=0}
if(o.hand){this.pick()}else{this.phase='aim';if(!o.keep)this.faceNearest()}
}
pick(){const s=this.sim,k=this.hand==='kitchen',r=s.r[0];let p=s.on(0)?[s.x[0],s.z[0]]:this.spot;s.take(0);if(!free(s,p[0],p[1],{kitchen:k,r}))p=nearestFree(s,k?HEAD:p[0],k?0:p[1],{kitchen:k,r});this.spot=p;this.spotOk=!s.fx||!s.fx.free||s.fx.free(p[0],p[1],r);this.phase='place'}
move(x,z){const k=this.hand==='kitchen',r=this.sim.r[0];x=clamp(x,-HX+r+.0005,(k?HEAD:HX-r-.0005));z=clamp(z,-HZ+r+.0005,HZ-r-.0005);this.spot=[x,z];const q=this.sim.fx;this.spotOk=free(this.sim,x,z,{kitchen:k,r})&&(!q||!q.free||q.free(x,z,r))}
confirm(){if(this.phase!=='place'||!this.spotOk)return false;this.put(0,...this.spot);this.sim.y[0]=this.sim.r[0];this.phase='aim';this.faceNearest();return true}
faceNearest(){
const s=this.sim,x=s.x[0],z=s.z[0];let best=null,d=1e9;for(const i of this.legal||[...Array(15).keys()].map(i=>i+1))if(s.on(i)){const l=Math.hypot(s.x[i]-x,s.z[i]-z),a=Math.atan2(s.z[i]-z,s.x[i]-x),h=look(s,x,z,a),w=l+(h.ball===i?0:3);if(w<d){d=w;best=a}}
this.angle=best===null?0:best;this.key='';
}
get aiming(){return this.phase==='aim'||this.phase==='pull'}
aimAt(x,z){const s=this.sim,dx=x-s.x[0],dz=z-s.z[0];if(Math.hypot(dx,dz)>s.r[0]*.9)this.angle=Math.atan2(dz,dx)}
nudge(a){if(this.phase==='aim')this.angle=wrap(this.angle+a)}
spin(side,up){const l=Math.hypot(side,up),k=l>P.tipLimit?P.tipLimit/l:1;this.side=side*k;this.up=up*k}
pull(p){if(this.phase!=='aim'&&this.phase!=='pull')return;this.phase='pull';this.pulled=clamp(p,0,1)}
letGo(){if(this.phase!=='pull')return false;const p=this.pulled;this.charge=0;if(p<.03){this.cancel();return false}return this.shoot(p)}
cancel(){if(this.phase==='pull'){this.phase='aim';this.pulled=0;this.charge=0;return true}return false}
hold(on){if(on&&this.phase==='aim'){this.phase='pull';this.charge=1e-4;this.pulled=0}else if(!on&&this.charge)this.letGo()}
shoot(power=this.power){
if(!this.aiming)return false;if(this.call&&this.pocket<0){this.cancel();this.app.needPocket&&this.app.needPocket();return false}
if(this.app.mayShoot&&this.app.mayShoot()===false){this.cancel();return false}
this.shot={angle:this.angle,power:clamp(power,.03,1),side:this.side,up:this.up,pocket:this.pocket};this.gap0=Math.max(this.gap||GAP,GAP+.02);this.phase='stroke';this.t=0;return true;
}
auto(cmd,{fast=false}={}){this.plan=cmd;this.phase='show';this.t=0;this.from=this.angle;this.fast=fast;this.pocket=cmd.pocket??-1;this.side=0;this.up=0}
hit(){
const c=this.shot,s=this.sim;this.film=new Film(s,c,{cue:this.cueId,rolled:this.rolled.map(b=>({id:b.id,t:-99})),steep:this.steep,clock:this.clock});
s.strike(c.angle,cueSpeed(c.power),c.side,c.up);this.heard=0;this.tick.sync();this.phase='roll';this.t=0;this.quiet=0;this.where=[s.x[0],s.z[0]];this.paths=this.wantPaths?{cue:[[s.x[0],s.z[0]]],ball:[],id:0}:null;this.app.struck&&this.app.struck(c);
}
update(dt){
this.clock+=dt;const s=this.sim;
if(this.charge&&this.phase==='pull'){this.charge+=dt/1.7;const c=this.charge%2;this.pulled=c<1?c:2-c}
if(this.phase==='show'){
this.t+=dt*(this.fast?3.2:1);const c=this.plan,k=smooth(0,.55,this.t);this.angle=this.from+wrap(c.angle-this.from)*k;this.side=c.side*k;this.up=c.up*k;this.pulled=c.power*smooth(.75,1.3,this.t);
if(this.t>1.42){this.angle=c.angle;this.side=c.side;this.up=c.up;this.shot={angle:c.angle,power:c.power,side:c.side,up:c.up,pocket:this.pocket};this.gap0=this.gap;this.phase='stroke';this.t=0;this.pulled=0}
}else if(this.phase==='stroke'){
this.t+=dt;const T=.14-.07*this.shot.power;this.gap=this.gap0*(1-Math.min(1,this.t/T)**1.8);if(this.t>=T){this.gap=0;this.hit()}
}else if(this.phase==='roll'){
this.t+=dt;let n=0;this.tick.run(dt,()=>{this.film.step(s);if(this.paths&&++n%2===0)this.trace();return true});this.listen();
if(this.t>38)for(let i=0;i<16;i++)if(s.state[i]===MOVING&&(this.t>48||Math.hypot(s.vx[i],s.vz[i])<.02))s.rest(i);
if(!s.busy){this.quiet+=dt;if(this.quiet>.32){this.phase='off';if(!this.pin){this.side=0;this.up=0}this.film.end(s.log);this.films.push(this.film);if(this.films.length>2)this.films.shift();const f=this.after;f&&f(s.log,this.shot,this.film)}}
}
const see=this.aiming||this.phase==='show'||this.phase==='stroke'||(this.phase==='roll'&&this.t<.12);this.alpha=clamp(this.alpha+(see?dt*6:-dt*4.5),0,1);
}
listen(){const s=this.sim;while(this.heard<s.log.length){const e=s.log[this.heard++];if(e.type==='down'&&e.a>0)this.rolled.push({id:e.a,t:this.clock});this.app.heard&&this.app.heard(e,s)}}
trace(){const s=this.sim,p=this.paths,add=(l,i)=>{const q=l[l.length-1],x=s.x[i],z=s.z[i];if(!q||Math.hypot(q[0]-x,q[1]-z)>.012)l.push([x,z])};if(s.on(0))add(p.cue,0);if(!p.id){const h=s.log.find(e=>e.type==='hit'&&e.a===0);if(h)p.id=h.b}if(p.id&&s.on(p.id))add(p.ball,p.id)}
promise(long=1){
const s=this.sim,key=[this.angle.toFixed(5),this.power.toFixed(2),this.side.toFixed(2),this.up.toFixed(2),s.x[0].toFixed(4),s.z[0].toFixed(4),long,s.r[0]].join();if(key===this.key)return this.line;this.key=key;if(s.fx)return this.line=this.trail(long);
const h=look(s,s.x[0],s.z[0],this.angle),g=this.probe,o=this.line={...h,cue:[],obj:null,legal:h.ball<0||!this.legal||this.legal.includes(h.ball)};
for(let i=0;i<16;i++)g.take(i);g.r.set(s.r);g.m.set(s.m);g.wall.set(s.wall);g.put(0,s.x[0],s.z[0]);if(h.ball>0)g.put(h.ball,s.x[h.ball],s.z[h.ball]);g.fx=null;g.strike(this.angle,cueSpeed(this.power),this.side,this.up);
let met=-1,went=0,px=0,pz=0;const reach=.56*long;for(let n=0;n<1400&&g.on(0)&&g.busy;n++){
const v=[g.vx[0],g.vz[0]];g.step();if(met<0){if(g.log.some(e=>e.type==='hit'||e.type==='rail'||e.type==='jaw')){met=n;o.cue.push([h.x,h.z]);px=h.x;pz=h.z;if(h.ball>0){const l=Math.hypot(g.vx[h.ball],g.vz[h.ball]);if(l>.001)o.obj=this.short([g.vx[h.ball]/l,g.vz[h.ball]/l,clamp(l/Math.hypot(...v)*.5,.08,.42)*long],h.ball)}}continue}
const x=g.x[0],z=g.z[0],d=Math.hypot(x-px,z-pz);if(d>.02){went+=d;o.cue.push([x,z]);px=x;pz=z;if(went>reach)break}if(n-met>130)break;
}
return o;
}
short(o,i){const s=this.sim,l=look(s,s.x[i],s.z[i],Math.atan2(o[1],o[0]),{r:s.r[i],skip:i});o[2]=Math.max(.012,Math.min(o[2],l.t-.004));return o}
trail(long){
const s=this.sim,g=this.probe,h={x:s.x[0],z:s.z[0],t:0,ball:-1,cue:[],obj:null,legal:true,lead:[[[s.x[0],s.z[0]]]]};g.copy(s);g.strike(this.angle,cueSpeed(this.power),this.side,this.up);let met=false,went=0,px=s.x[0],pz=s.z[0],after=0;
for(let n=0;n<1100&&g.on(0)&&g.busy;n++){
const from=g.log.length,sp=Math.hypot(g.vx[0],g.vz[0]);g.step();
if(!met){
let l=h.lead[h.lead.length-1];for(const e of g.log.slice(from)){if(e.a!==0)continue;if(e.type==='portal'){const p=g.fx.d.p[e.b];l.push([p.x,p.z]);h.lead.push(l=[[e.x,e.z]]);px=e.x;pz=e.z}else if(e.type==='post'||e.type==='train')l.push([e.x,e.z]);else if(['hit','rail','jaw','pot'].includes(e.type)){l.push([e.x,e.z]);h.x=px=e.x;h.z=pz=e.z;h.cue.push([px,pz]);met=true;if(e.type==='hit'){h.ball=e.b;const v=Math.hypot(g.vx[e.b],g.vz[e.b]);if(v>.001)h.obj=this.short([g.vx[e.b]/v,g.vz[e.b]/v,clamp(v/Math.max(sp,.01)*.5,.08,.42)*long],e.b)}break}}
if(met)continue;const d=Math.hypot(g.x[0]-px,g.z[0]-pz);if(d>.03){l.push([g.x[0],g.z[0]]);px=g.x[0];pz=g.z[0]}continue;
}
const d=Math.hypot(g.x[0]-px,g.z[0]-pz);if(d>.25){px=g.x[0];pz=g.z[0];break}if(d>.02){went+=d;h.cue.push([g.x[0],g.z[0]]);px=g.x[0];pz=g.z[0];if(went>.56*long)break}if(++after>130)break;
}
if(!met){h.x=g.x[0];h.z=g.z[0];h.lead[h.lead.length-1].push([h.x,h.z])}h.t=met?9:9;return h;
}
forecast(power=this.power){
const key='f'+[this.angle.toFixed(5),power.toFixed(3),this.side.toFixed(2),this.up.toFixed(2)].join()+this.balls().map(b=>b.x.toFixed(3)+b.z.toFixed(3)).join('');if(key===this.fkey)return this.plan2;this.fkey=key;
const g=this.probe;g.copy(this.sim);g.strike(this.angle,cueSpeed(power),this.side,this.up);const o=this.plan2={cue:[[g.x[0],g.z[0]]],ball:[],id:0,end:null};
for(let n=0;n<1500&&g.busy;n++){g.step();if(n%4===0){if(g.on(0))o.cue.push([g.x[0],g.z[0]]);if(!o.id){const h=g.log.find(e=>e.type==='hit'&&e.a===0);if(h)o.id=h.b}if(o.id&&g.on(o.id))o.ball.push([g.x[o.id],g.z[o.id]])}}
o.end=g.on(0)?[g.x[0],g.z[0]]:null;return o;
}
poseCue(dt){
const s=this.sim,id=this.cueId;if(this.alpha<=0||this.phase==='place')return null;const want=this.aiming||this.phase==='show'?steepness(s,s.x[0],s.z[0],this.angle,this.up):this.steep;this.steep=this.cueWas===undefined?want:mix(this.steep,want,1-Math.exp(-14*dt));this.cueWas=1;
let gap=this.gap||0,x=s.x[0],z=s.z[0];if(this.aiming||this.phase==='show'){const p=this.pulled,sway=p>0?0:Math.sin(this.clock*1.7)*.0024;gap=this.gap=mix(this.gap??GAP,GAP+p*DRAW+sway,1-Math.exp(-28*dt))}
else if(this.phase==='roll'){[x,z]=this.where;gap=-Math.min(.05,this.t*.6)*(this.shot.up<0?.35:1)}
else if(this.phase==='off')return null;
return cuePose(id,x,s.r[0],z,this.angle,this.side,this.up,this.steep+(this.phase==='roll'?this.t*.25:0),gap,{alpha:this.alpha,r:s.r[0]});
}
paint(v,o){
const f=v.flats,s=this.sim,g=v.guide,person=o.own!==false,t=this.clock;
if(this.phase==='place'){
const [x,z]=this.spot,k=this.hand==='kitchen',r=s.r[0],ok=this.spotOk;if(k)f.box((-HX+HEAD)/2,0,(HX+HEAD)/2-.006,HZ-.006,MINT,.13);f.box(k?(-HX+HEAD)/2:0,0,(k?(HX+HEAD)/2:HX)-.006,HZ-.006,MINT,.55+.2*Math.sin(t*3),{w:.0022});
f.ring(x,z,r+.012,.003,ok?MINT:HOT,.95);if(!ok)f.cross(x,z,r*1.5,HOT,1,{w:.004,list:'top',y:r*2});this.ghost={x,z,y:r,r,a:ok?.62:.5,color:ok?[.9,1,.97]:[1,.42,.2]};
}else this.ghost=null;
if(this.call&&(this.aiming||this.phase==='show'||this.phase==='stroke'||this.phase==='roll')){
POCKETS.forEach((p,i)=>{const on=i===this.pocket,y=RAIL_TOP+.0036;if(on){f.ring(p.x,p.z,.071,.007,MINT,1,{y});f.glow(p.x,p.z,.19,MINT,.55+.15*Math.sin(t*4),{y})}else if(person&&this.aiming&&this.pocket<0)f.ring(p.x,p.z,.071,.004,MINT,.4+.35*Math.sin(t*4+i),{y,dashes:12})});
}
const help=o.help||'full';
if(person&&this.aiming&&this.legal&&help!=='off'&&!o.quiet)for(const i of this.legal)if(s.on(i))f.ring(s.x[i],s.z[i],s.r[i]+.007,Math.max(.0016,(v.thin||0)*1.2),g,.5,{dashes:i>8?10:0,turn:t*.2});
if(this.aiming||(this.phase==='show'&&this.t>.3)){
const x=s.x[0],z=s.z[0],dx=Math.cos(this.angle),dz=Math.sin(this.angle),r=s.r[0],w1=Math.max(.0019,(v.thin||0)*1.7),w2=Math.max(.0016,(v.thin||0)*1.35);
if(help==='off'&&person){f.line(x+dx*(r+.004),z+dz*(r+.004),x+dx*(r+.06),z+dz*(r+.06),w1,g,.7);return}
const full=help==='full'||!person,h=this.promise(full?1:.42),a=person?1:.55,bad=!h.legal,len=full?h.t:Math.min(h.t,.55);
if(h.lead){let left=full?99:.55;for(const l of h.lead)for(let i=1;i<l.length&&left>0;i++){const p=l[i-1],q=l[i];f.line(p[0],p[1],q[0],q[1],w1,g,.85*a);left-=Math.hypot(q[0]-p[0],q[1]-p[1])}}
else f.line(x+dx*(r+.004),z+dz*(r+.004),x+dx*Math.max(r+.005,len-(full?r:0)),z+dz*Math.max(r+.005,len-(full?r:0)),w1,g,.85*a);
if(full||h.t<.56){
f.ring(h.x,h.z,r-.0008,w2,bad?HOT:g,.95*a);if(h.ball>0){if(bad)f.cross(h.x,h.z,r*.52,HOT,1,{w:.0032});else f.disc(h.x,h.z,.0042,MINT,.95*a)}
if(h.obj&&!bad){const [ux,uz,l]=h.obj,q=s.r[h.ball]+.004,bx=s.x[h.ball],bz=s.z[h.ball];f.line(bx+ux*q,bz+uz*q,bx+ux*(q+l),bz+uz*(q+l),w1*1.1,g,.9*a);f.tri(bx+ux*(q+l+.006),bz+uz*(q+l+.006),Math.max(.0085,w1*4),Math.atan2(uz,ux)-Math.PI/2,g,.9*a)}
for(let i=1;i<h.cue.length;i++){const p=h.cue[i-1],q=h.cue[i];f.line(p[0],p[1],q[0],q[1],w2,g,(.6-.45*i/h.cue.length)*a)}
if(full&&person)this.touch={x:h.x,z:h.z,y:r,r,a:.2,color:[1,1,1]};
}
}else this.touch=null;
if(!this.aiming)this.touch=null;
}
scene(o={}){const s=this.sim,c=this.poseCue(o.dt||0);return {sim:s,at:(i,p)=>this.tick.at(i,p),cues:c?[c]:[],ghost:this.ghost||(o.top?null:this.touch),tray:i=>inTray(s,this.rolled,i,this.clock)}}
}
const pocketNear=(x,z)=>POCKETS.findIndex(p=>Math.hypot(p.x-x,p.z-z)<(p.side?.1:.115));
return {BRASS,GOLD,HOT,MINT,Play,STILL,TABLE,cuePose,inTray,pocketNear,rightOf,steepness,strokeGap}});
def('title.js',()=>{
const {TAU,Q,clamp,mix,sub,unit,smooth,deg}=$('math.js');
const {R,HEAD,FOOT}=$('table.js');
const {FLAP,FLOOR,EZ}=$('model.js');
const {h}=$('dom.js');
const BALLS=[[8,.44,.3],[1,.56,.2],[9,.3,.23],[3,.62,.36],[12,.18,.36],[2,.72,.12],[15,.2,.05],[5,.46,.03],[10,.78,.3],[6,.34,-.16],[14,-.02,.2],[7,.62,-.14],[11,.04,-.22],[4,-.3,.02],[13,-.24,.32]];
const BOARD=['LUCKY CUES','HOT SOUP','BAD PUNS'],WORD='CHALK';
class Title{
constructor(app){
this.app=app;const p=app.play;p.films=[];p.after=null;p.sim.fx=null;p.lay([{id:0,x:.12,z:.5},...BALLS.map(([id,x,z])=>({id,x,z}))],24);p.phase='off';p.alpha=0;this.t=0;this.at=null;this.tip=null;this.flap=0;this.flapT=-9;this.opened=0;this.coin=-1;this.taps=0;this.back=0;this.letters='';this.wide=0;this.turns=BALLS.map((_,i)=>.22+(i*37%11)*.022);
}
leave(){this.app.view.flap=0}
point(id){this.want=id}
update(dt){
this.t+=dt;const s=this.app.play.sim;BALLS.forEach(([id],i)=>{const q=[...s.q.subarray(id*4,id*4+4)];s.q.set(Q.mul(Q.axis(0,1,0,dt*this.turns[i]*(i%2?1:-1)),q),id*4)});
this.flap=mix(this.flap,this.t-this.flapT<(this.coin>=0?5.5:1)?1:0,1-Math.exp(-9*dt));this.app.view.flap=this.flap;if(this.coin>=0){this.coin+=dt;if(this.coin>7)this.coin=-1}this.runClock(dt);
}
goal(){
const c=this.app.cam,tall=c.h>c.w*1.05,sway=this.app.cam.motion?Math.sin(this.t*.13)*.05:0;if(tall)return {t:[.1,-.02,.1],yaw:.62+sway,pitch:.5,dist:3.3,fov:deg(46),area:[0,0,0,0],sy:.42};
return {t:[.26,-.06,.12],yaw:.62+sway,pitch:.36+sway*.2,dist:2.36,fov:deg(41),area:[0,0,0,0],sx:.34*clamp(c.aspect-.4,0,1.2)}
}
speed(){return 2.2}
hud=null;
cue(dt){
const v=this.app.view,ui=this.app.ui,box=ui.name==='home'&&this.want?ui.screen.querySelector(`[data-id="${this.want}"]`):null;if(innerWidth<760||!box)return null;for(const b of ui.screen.querySelectorAll('.item'))b.classList.toggle('at',b===box);
const r=box.getBoundingClientRect(),to=[Math.min(r.right+26,innerWidth*.45),r.top+r.height/2],k=1-Math.exp(-9*dt);this.tip=this.tip?[mix(this.tip[0],to[0],k),mix(this.tip[1],to[1],k)]:to;
const at=(x,y,d)=>{const [o,q]=v.ray(x,y);return [o[0]+q[0]*d,o[1]+q[1]*d,o[2]+q[2]*d]},breath=this.app.cam.motion?Math.sin(this.t*1.6)*4:0,a=at(this.tip[0]+breath,this.tip[1],1.12),b=at(innerWidth*.86,innerHeight*1.24,.78),d=unit(sub(a,b));return {id:this.app.gear.cue,x:a[0],y:a[1],z:a[2],dx:d[0],dy:d[1],dz:d[2],alpha:1,lit:.35,roll:.3};
}
scene(dt){const p=this.app.play,c=this.cue(dt);return {sim:p.sim,at:(i,o)=>p.tick.at(i,o),cues:c?[c]:[],solid:v=>this.solid(v)}}
solid(v){
const t=this.coin;if(t<0)return;const y0=FLAP[1],z0=EZ-.02,rad=.052,half=s=>m=>{m.use('#d9a441',{r:.3,m:1});const n=12,o=[];for(let i=0;i<=n;i++){const a=-Math.PI/2+i/n*Math.PI;o.push([Math.cos(a)*rad*s,Math.sin(a)*rad])}m.turn(Math.PI/2,0,0);m.slab(o,-.003,.003,.0012,{bottom:true});m.use('#f3cf7c',{r:.35,m:1});m.slab(o.map(([x,z])=>[x*.72,z*.72]),-.0042,.0042,.0008,{bottom:true})};
let x=FLAP[0],y=y0,z=z0-.03,fold=0,roll=0,tilt=0;if(t<.5){z=mix(z0-.12,z0-.012,smooth(0,.5,t))}else if(t<1.7){z=z0-.012+Math.sin(t*46)*.004*(1-smooth(1.3,1.7,t));roll=Math.sin(t*38)*.1}else if(t<2.4){z=z0-.012;fold=smooth(1.7,2.3,t)*1.42}else if(t<2.9){fold=1.42;z=mix(z0-.012,z0+.09,smooth(2.4,2.9,t))}
else{const q=t-2.9,g=y0-4.9*q*q,low=FLOOR+rad;fold=1.42*(1-smooth(.35,.6,q));z=z0+.09+Math.min(q,1.6)*.24;y=Math.max(low,g);if(g<low){const u=q-.36;y=low+Math.abs(Math.sin(u*9))*.12*Math.exp(-u*3.4)}roll=-q*3;x+=q*.05;if(t>5.4)tilt=smooth(5.4,5.9,t)*1.5,y=mix(y,FLOOR+.006,smooth(5.4,5.9,t))}
const q=Q.mul(Q.axis(1,0,0,tilt),Q.axis(0,1,0,Math.PI/2*smooth(2.95,3.3,t)));for(const s of [-1,1])v.thing('coin'+s,()=>v.build(half(s)),x,y,z,Q.mul(q,Q.mul(Q.axis(0,1,0,s*fold),Q.axis(0,0,1,fold>.01?0:roll))));
}
down(p){
const v=this.app.view,f=v.spot(FLAP[0],FLAP[1],FLAP[2]),r=Math.max(34,v.w*.026);this.grab=null;if(Math.hypot(f[0]-p.x,f[1]-p.y)<r){this.openFlap();return}
}
hover(p){const v=this.app.view,f=v.spot(FLAP[0],FLAP[1],FLAP[2]);this.app.canvas.style.cursor=Math.hypot(f[0]-p.x,f[1]-p.y)<Math.max(34,v.w*.026)?'pointer':''}
openFlap(){if(this.t-this.flapT<.7||this.coin>=0)return;this.flapT=this.t;this.opened++;this.app.sound.play('clunk',{k:.5,say:'The flap of the ball return opens'});if(this.opened>=2){this.opened=0;this.coin=0;const s=this.app.sound;setTimeout(()=>s.play('clunk'),480);setTimeout(()=>s.play('creak'),1750);setTimeout(()=>s.play('coin'),3300);this.app.found(2,{wait:2.6})}}
lobby(){
const sign=this.sign=h('div',{class:'sign'},'Open late');this.clockEl=h('div',{class:'clock',html:'<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="46" fill="#0b1326" stroke="#c9993f" stroke-width="5"/>'+Array.from({length:12},(_,i)=>`<path d="M0-38V-32" stroke="#f4ecd8" stroke-width="3" transform="rotate(${i*30})"/>`).join('')+'<path class="hh" d="M0 5V-22" stroke="#f4ecd8" stroke-width="5" stroke-linecap="round"/><path class="mm" d="M0 8V-32" stroke="#f4ecd8" stroke-width="3.4" stroke-linecap="round"/><path class="ss" d="M0 12V-35" stroke="#7fe3c4" stroke-width="1.6"/><circle r="3.4" fill="#c9993f"/></svg>'});
const board=h('div',{class:'board',role:'group','aria-label':'Chalkboard in the lobby. Today: lucky cues, hot soup, bad puns.'},BOARD.map(l=>h('div',{},[...l].map(c=>c===' '?' ':h('button',{type:'button',tabindex:'-1',onclick:e=>this.letter(c,e.currentTarget)},c)))));return h('div',{class:'lobby'},board,h('div',{css:'display:grid;gap:.6rem;justify-items:center'},this.clockEl,sign));
}
runClock(dt){
if(!this.clockEl||!this.clockEl.isConnected)return;if(this.back>0){this.back-=dt;this.spun=(this.spun||0)-dt*(this.back>1?5200:5200*Math.max(0,this.back))}else if(this.spun){this.spun=Math.abs(this.spun)<20?0:this.spun*Math.exp(-2.2*dt)}
const d=new Date(),s=(d.getHours()%12)*3600+d.getMinutes()*60+d.getSeconds()+(this.spun||0),set=(c,a)=>{const e=this.clockEl.querySelector(c);e.setAttribute('transform',`rotate(${(a*360).toFixed(1)})`)};set('.hh',s/43200%1);set('.mm',s/3600%1);set('.ss',s/60%1);
}
moon(e){
if(e.detail&&!(e.target.closest&&e.target.closest('.moon')))return;const b=e.currentTarget;b.classList.add('tap');setTimeout(()=>b.classList.remove('tap'),130);this.app.sound.play('bell',{f:660+this.taps*70,k:.4});if(++this.taps>=8){this.taps=0;this.nightShift();this.app.found(1)}
}
nightShift(){this.back=6;const s=this.sign;if(!s)return;s.classList.add('flip');setTimeout(()=>{s.innerHTML='Open till<br>yesterday';s.classList.remove('flip')},340);setTimeout(()=>{if(s.isConnected){s.classList.add('flip');setTimeout(()=>{s.textContent='Open late';s.classList.remove('flip')},340)}},9000)}
letter(c,el){this.app.sound.play('tap');el.classList.add('on');this.spell(c.toLowerCase());setTimeout(()=>el.classList.remove('on'),900)}
spell(k){this.letters=(this.letters+k).slice(-5);if(this.letters.toUpperCase()===WORD){this.letters='';this.app.sound.play('print');this.app.found(3);return true}return false}
typed(k){return k.length===1&&/[a-z]/.test(k)&&this.app.ui.name==='home'?(this.spell(k),false):false}
lock(e){const b=e.currentTarget;b.classList.remove('knock');void b.offsetWidth;b.classList.add('knock');this.app.sound.play('knock');this.locks=(this.locks||0)+1;if(this.locks>=3){this.locks=0;this.app.found(6,{from:b})}}
}
return {FOOT,HEAD,R,TAU,Title}});
def('rules.js',()=>{
const {POCKETS}=$('table.js');
const SOLIDS=[1,2,3,4,5,6,7],STRIPES=[9,10,11,12,13,14,15];
const kind=b=>b===0?'cue':b===8?'eight':b<8?'solid':'stripe';
const ballsOf=g=>g==='solid'?SOLIDS:g==='stripe'?STRIPES:[],other=g=>g==='solid'?'stripe':'solid',WORD={solid:'solids',stripe:'stripes'};
function facts(log){
const f={first:0,firstT:Infinity,pots:[],scratch:false,railed:new Set(),cueRails:0,banks:[],jaws:0,cueRailsBefore:[]},rail={};
for(const e of log){
if(e.type==='hit'&&e.a===0&&!f.first){f.first=e.b;f.firstT=e.t;f.spot=[e.x,e.z]}
else if(e.type==='rail'||e.type==='jaw'){
if(e.t>=f.firstT)f.railed.add(e.a);if(e.a===0){f.cueRails++;if(!f.first&&e.type==='rail')f.cueRailsBefore.push(e.b)}
if(e.type==='rail')(rail[e.a]=rail[e.a]||[]).push(e.b);
}
else if(e.type==='pot'){if(e.a===0)f.scratch=true;else{f.pots.push({ball:e.a,pocket:e.b,t:e.t,rails:(rail[e.a]||[]).slice()});if((rail[e.a]||[]).length)f.banks.push(e.a)}}
}
return f;
}
class Match{
constructor(o={}){
Object.assign(this,{id:'m'+Date.now().toString(36),rival:'regular',best:1,seed:1,rack:0,turn:0,starter:0,names:['You','Computer'],wins:[0,0],over:false},o);if(!o.down)this.fresh();
}
fresh(){this.breaking=true;this.open=true;this.group=[null,null];this.hand='kitchen';this.offer=null;this.down=[];this.by={};this.shots=0;this.winner=-1;this.scratches=[0,0];this.streak=0;this.line='';this.why='';return this}
get rackId(){return this.id+'.'+this.rack}
left(p=this.turn){const g=this.group[p];return g?ballsOf(g).filter(b=>!this.down.includes(b)):[]}
onEight(p=this.turn){return !this.breaking&&!!this.group[p]&&!this.left(p).length}
legal(p=this.turn){const up=b=>!this.down.includes(b);if(this.breaking)return [...SOLIDS,8,...STRIPES].filter(up);if(!this.group[p])return [...SOLIDS,...STRIPES].filter(up);const l=this.left(p);return l.length?l:[8]}
next(){this.rack++;this.starter=1-this.starter;this.turn=this.starter;return this.fresh()}
save(){const {id,rival,best,seed,rack,turn,starter,names,wins,breaking,open,group,hand,offer,down,by,shots,winner,scratches,streak,over,line}=this;return JSON.parse(JSON.stringify({id,rival,best,seed,rack,turn,starter,names,wins,breaking,open,group,hand,offer,down,by,shots,winner,scratches,streak,over,line}))}
judge(log,called=-1){
const f=facts(log),p=this.turn,them=1-p,me=this.names[p],you=p===0,mine=this.group[p],eight=f.pots.find(q=>q.ball===8),balls=f.pots.filter(q=>q.ball!==8),wasEight=this.onEight(p),r={facts:f,foul:null,respot:[],cue:false,keep:false,assigned:null,win:-1,line:''};
const has=you?'You':me;this.shots++;this.offer=null;for(const q of balls)if(!this.down.includes(q.ball))this.down.push(q.ball);
const give=(line)=>{this.turn=them;this.hand='any';r.cue=true;r.line=line;this.streak=0},stop=()=>{this.line=r.line;return r};
if(f.scratch)this.scratches[p]++;
if(this.breaking){
const legal=balls.length>0||!!eight||[...f.railed].filter(b=>b>0).length>=4;if(eight)r.respot.push(8);
if(!f.scratch&&f.first)for(const q of balls)this.by[q.ball]=p;
if(f.scratch){r.foul='scratch';this.breaking=false;give(`The cue ball went in on the break. Ball in hand for ${you?this.names[1]:'you'}.`)}
else if(!f.first||!legal){r.foul='break';r.line=!f.first?`${has} missed the rack.`:'Not enough balls reached a cushion on the break.';this.turn=them;this.offer='break';r.cue=true;this.streak=0}
else{this.breaking=false;this.hand=false;if(balls.length||eight){r.keep=true;r.line=eight&&!balls.length?'The 8 goes back on its spot. Shoot again.':`${count(balls.length)} down on the break. The table stays open.`}else{this.turn=them;r.line='Fair break. The table is open.'}}
return stop();
}
const okFirst=!!f.first&&this.legalAt(p,f.first,wasEight),foul=f.scratch?'scratch':!f.first?'miss':!okFirst?'wrong':!f.pots.length&&!f.railed.size?'rail':null;r.foul=foul;this.hand=false;
if(eight){
const good=wasEight&&!foul&&eight.pocket===called;this.winner=good?p:them;this.wins[this.winner]++;r.win=this.winner;this.down.push(8);if(good)this.by[8]=p;
r.line=good?`${has} sank the 8 in the ${POCKETS[called].name} pocket.`:!wasEight?`The 8 went in too early. ${you?'You lose':me+' loses'} the rack.`:foul?`Foul while sinking the 8. ${you?'You lose':me+' loses'} the rack.`:`The 8 dropped in the wrong pocket. ${you?'You lose':me+' loses'} the rack.`;
if(this.wins[this.winner]>this.best/2)this.over=true;return stop();
}
if(foul){give({scratch:'The cue ball went in.',miss:'No ball was hit.',wrong:mine?`Wrong ball first: ${wasEight?'the 8 was next':`${you?'you are':me+' is'} on ${WORD[mine]}`}.`:'The 8 cannot be hit first on an open table.',rail:'No ball reached a cushion after the hit.'}[foul]+` Ball in hand for ${you?this.names[1]:'you'}.`);return stop()}
for(const q of balls)this.by[q.ball]=p;
if(!mine&&balls.length){const g=kind(balls[0].ball);this.group[p]=g;this.group[them]=other(g);this.open=false;r.assigned=g;const n=balls.filter(q=>kind(q.ball)===g).length;r.keep=true;this.streak+=n;r.line=`${has} ${you?'are':'is'} on ${WORD[g]}.`;return stop()}
const own=balls.filter(q=>kind(q.ball)===mine).length;
if(own){r.keep=true;this.streak+=own;r.line=this.left(p).length?`${count(own)} down. ${you?'Keep going':me+' keeps shooting'}.`:you?'Your group is clear. Call a pocket for the 8.':`${me} is on the 8.`}
else{this.turn=them;this.streak=0;const turn=you?this.names[1]+"'s turn.":'Your turn.';r.line=balls.length?`That was ${you?'their':'your'} ball. ${turn}`:turn}
return stop();
}
legalAt(p,ball,wasEight){const g=this.group[p];if(!g)return ball!==8;return wasEight?ball===8:kind(ball)===g}
choose(again){this.offer=null;if(again){const {wins}=this;this.fresh();this.wins=wins;this.starter=this.turn}else{this.breaking=false;this.hand='any'}return this}
legalPots(p=0){const g=this.group[p];return Object.entries(this.by).filter(([b,q])=>q===p&&kind(+b)===g).length}
}
const count=n=>['No ball','One ball','Two balls','Three balls','Four balls','Five balls','Six balls'][n]||n+' balls';
return {Match,SOLIDS,STRIPES,facts,kind}});
def('ai.js',()=>{
const {PHYSICS:P}=$('data.js');
const {clamp,wrap,deg}=$('math.js');
const {POCKETS,HX,HZ,R,HEAD,FOOT,free,nearestFree}=$('table.js');
const {Sim,look,reach}=$('physics.js');
const {facts,kind}=$('rules.js');
const LEVELS={
rookie:{aim:deg(1.05),power:.13,tries:4,plans:1,next:.12,banks:false,safe:false,spins:[[0,0]]},
regular:{aim:deg(.42),power:.06,tries:7,plans:2,next:.8,banks:false,safe:false,spins:[[0,0],[0,-.3]]},
expert:{aim:deg(.14),power:.025,tries:9,plans:3,next:1.35,banks:true,safe:true,spins:[[0,0],[0,.32],[0,-.36]]}
};
const D=2*R,W=reach(R);
const powerFor=v=>clamp((Math.max(0,v/(2/(1+P.ballMass/P.cueMass))-P.slowest)/(P.fastest-P.slowest))**(1/P.curve),.06,1);
const erf=x=>{const t=1/(1+.3275911*Math.abs(x)),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);return x<0?-y:y};
function open(sim,x1,z1,x2,z2,skip,w=D*.985){
const dx=x2-x1,dz=z2-z1,l=Math.hypot(dx,dz)||1e-6;for(let i=1;i<16;i++){if(i===skip||!sim.on(i))continue;const px=sim.x[i]-x1,pz=sim.z[i]-z1,t=clamp((px*dx+pz*dz)/(l*l),0,1);if(Math.hypot(px-dx*t,pz-dz*t)<w)return false}return true;
}
function shots(sim,targets,cx=sim.x[0],cz=sim.z[0]){
const out=[];
for(const b of targets){if(!sim.on(b))continue;const bx=sim.x[b],bz=sim.z[b];
POCKETS.forEach((p,k)=>{
const tx=p.mx+p.ax*.012-bx,tz=p.mz+p.az*.012-bz,d2=Math.hypot(tx,tz)||1e-6,ux=tx/d2,uz=tz/d2,in1=ux*p.ax+uz*p.az;if(in1<(p.side?.5:.62)&&d2>.05)return;
const gx=bx-ux*D,gz=bz-uz*D;if(Math.abs(gx)>HX-W+.001||Math.abs(gz)>HZ-W+.001)return;const dx=gx-cx,dz=gz-cz,d1=Math.hypot(dx,dz)||1e-6,cos=(dx*ux+dz*uz)/d1;if(cos<.17)return;
if(!open(sim,bx,bz,p.mx,p.mz,b)||!open(sim,cx,cz,gx,gz,b))return;
const room=Math.max(.004,p.mouth/2*(p.side?in1*.92:.55+.45*in1)-R*.82),ease=room/Math.max(d2,.04)*D*cos/Math.max(d1,.06);
out.push({ball:b,pocket:k,angle:Math.atan2(dz,dx),cos,d1,d2,ease:Math.min(ease,.2)});
})}
return out.sort((a,b)=>b.ease-a.ease);
}
const chance=(ease,aim)=>clamp(erf(ease/(aim*1.55+.0012)),0,1);
const best=(sim,targets,aim)=>{if(!sim.on(0))return .85;const s=shots(sim,targets)[0];return s?chance(s.ease,aim):0};
function* think(sim,ctx,level,rnd){
const L=LEVELS[level]||LEVELS.regular,t=new Sim();t.lite=true;const err=p=>({...p,angle:p.angle+rnd.bell()*L.aim,power:clamp(p.power*(1+rnd.bell()*L.power),.05,1),aimed:p.angle});
const run=(place,angle,power,side,up,stop)=>{t.copy(sim);if(place)t.put(0,place[0],place[1]);t.strike(angle,P.slowest+(P.fastest-P.slowest)*power**P.curve,side,up);let n=1900;while(n-->0&&t.busy){t.step();if(stop&&stop())break}return t};
if(ctx.breaking){
const z=rnd.range(.06,.2)*(rnd()<.5?-1:1),place=[HEAD-rnd.range(.02,.1),z];yield;
return {place,angle:Math.atan2(-z,FOOT-D*.98-place[0])+rnd.bell()*L.aim*.35,power:clamp(.97-Math.abs(rnd.bell())*L.power*.6,.7,1),side:0,up:.05,pocket:-1,why:'break'};
}
const legal=ctx.legal,after=b=>{const rest=legal.filter(x=>x!==b);return rest.length?rest:ctx.eight?[]:ctx.mine?[8]:rest};
let starts=[null];
if(ctx.hand){
const spots=[];for(const b of legal)for(const p of POCKETS){const tx=p.mx-sim.x[b],tz=p.mz-sim.z[b],d=Math.hypot(tx,tz);if(!sim.on(b)||(tx*p.ax+tz*p.az)/d<.7||!open(sim,sim.x[b],sim.z[b],p.mx,p.mz,b))continue;
for(const back of [.3,.18])for(const turn of [0,.28,-.28]){const a=Math.atan2(tz,tx)+turn,x=sim.x[b]-Math.cos(a)*(D+back),z=sim.z[b]-Math.sin(a)*(D+back);if(free(sim,x,z,{kitchen:ctx.hand==='kitchen'})&&open(sim,x,z,sim.x[b],sim.z[b],b)){spots.push([x,z,d+Math.abs(turn)*.3+(back<.2?.02:0)]);break}}}
spots.sort((a,b)=>a[2]-b[2]);starts=spots.length?spots.slice(0,level==='rookie'?1:level==='regular'?3:6).map(s=>[s[0],s[1]]):[nearestFree(sim,HEAD,0)];yield;
}
let list=[];for(const place of starts){const q=place||[sim.x[0],sim.z[0]];for(const s of shots(sim,legal,q[0],q[1]))list.push({...s,place})}
list.sort((a,b)=>b.ease-a.ease);if(level==='rookie'&&list.length>2&&rnd()<.3)list.splice(0,1);
let top=null;const consider=p=>{if(!top||p.value>top.value)top=p};
for(const s of list.slice(0,L.tries)){
const need=Math.sqrt(.5+.23*s.d2)/Math.max(.25,s.cos*.96),v0=Math.sqrt(need*need+.23*s.d1)*1.4;
const goes=(a,v)=>{const r=run(s.place,a,powerFor(v),0,0,()=>t.state[s.ball]===3||t.state[s.ball]===4||t.log.length>40||t.log.some(e=>e.type==='rail'&&e.a===s.ball));return r.log.some(e=>e.type==='pot'&&e.a===s.ball&&e.b===s.pocket)};
let line=null;const e=Math.min(s.ease*.6,.03);const hits=[];for(const k of [0,1,-1,2,-2,3,-3]){if(goes(s.angle+k*e*.5,v0*1.25))hits.push(k);yield;if(level==='rookie'&&hits.length)break;if(hits.length>1&&Math.abs(k)>=2)break}
if(!hits.length)continue;line=s.angle+hits.reduce((a,b)=>a+b,0)/hits.length*e*.5;
const speeds=L.plans===1?[1.35]:L.plans===2?[1.2,1.75]:[1.12,1.55,2.2];
for(const m of speeds)for(const [side,up] of L.spins){
const power=powerFor(v0*m*(up<0?1.12:1)*(1+.6*up*up)),r=run(s.place,line,power,side,up),f=facts(r.log);yield;
const ok=f.first===undefined?false:legal.includes(f.first)&&!f.scratch,mine=f.pots.some(q=>q.ball===s.ball&&q.pocket===s.pocket),early=f.pots.some(q=>q.ball===8)&&!ctx.eight;if(!ok||!mine||early)continue;
const c=chance(s.ease*(hits.length>1?1:.7),L.aim)*(1-.1*Math.max(0,m-1.2)),rest=after(s.ball).filter(b=>r.on(b)),nx=ctx.eight?1:rest.length?best(r,rest,L.aim):.5,extra=f.pots.filter(q=>q.ball!==s.ball).reduce((a,q)=>a+(kind(q.ball)===ctx.mine||!ctx.mine?.12:-.1),0);
consider({angle:line,power,side,up,place:s.place,ball:s.ball,pocket:s.pocket,sure:c,value:c*(1+L.next*nx)+extra-(1-c)*(level==='expert'?.35:.1),why:'pot'});
}
}
if(L.banks&&(!top||top.sure<.55)&&sim.on(0)&&!ctx.hand)for(const b of legal){if(!sim.on(b))continue;
const bx=sim.x[b],bz=sim.z[b],tried=[];
POCKETS.forEach((p,k)=>{for(const [ax,at] of [[0,HX-W],[0,-HX+W],[1,HZ-W],[1,-HZ+W]]){if((ax===0&&Math.sign(p.mx)===Math.sign(at)&&!p.side)||(ax===1&&Math.sign(p.mz)===Math.sign(at)))continue;const mx=ax===0?2*at-p.mx:p.mx,mz=ax===1?2*at-p.mz:p.mz,dx=mx-bx,dz=mz-bz,l=Math.hypot(dx,dz),gx=bx-dx/l*D,gz=bz-dz/l*D,cx=gx-sim.x[0],cz=gz-sim.z[0],d1=Math.hypot(cx,cz),cos=(cx*dx+cz*dz)/(d1*l);
if(cos<.55||l>2.4||!open(sim,sim.x[0],sim.z[0],gx,gz,b))continue;const q=(at-(ax===0?bx:bz))/(ax===0?dx:dz),rx=bx+dx*q,rz=bz+dz*q;if(!open(sim,bx,bz,rx,rz,b)||!open(sim,rx,rz,p.mx,p.mz,b))continue;tried.push({k,a:Math.atan2(cz,cx),l,cos,d1})}});
tried.sort((a,b)=>a.l+a.d1-b.l-b.d1);
for(const s of tried.slice(0,3)){const v=powerFor(Math.sqrt(1.6+.5*s.l)/s.cos*1.5);let win=[];for(let j=-6;j<=6;j++){const a=s.a+j*.004*Math.min(2,.5/s.d1),r=run(null,a,v,0,0),f=facts(r.log);yield;if(!f.scratch&&legal.includes(f.first)&&f.pots.some(q=>q.ball===b&&q.pocket===s.k)&&(ctx.eight||!f.pots.some(q=>q.ball===8)))win.push([a,r.on(0)?best(r,after(b).filter(x=>r.on(x)),L.aim):0])}
if(win.length){const m=win[win.length>>1],c=chance(win.length*.002*Math.min(2,.5/s.d1),L.aim)*.9;consider({angle:m[0],power:v,side:0,up:0,place:null,ball:b,pocket:s.k,sure:c,value:c*(1+L.next*m[1])-(1-c)*.35,why:'bank'})}}
}
if(top&&(top.sure>(L.safe?.34:.12)||!L.safe))return err(top);
const place=starts[0],q=place||[sim.x[0],sim.z[0]],them=ctx.theirs||[],seen=[];if(place){t.copy(sim);t.put(0,q[0],q[1])}else t.copy(sim);
for(let k=0;k<180;k++){const a=k/180*Math.PI*2,l=look(t,q[0],q[1],a);if(l.ball>0&&legal.includes(l.ball))seen.push([a,l.cut||0])}yield;
const pick=[];if(seen.length){const step=Math.max(1,Math.floor(seen.length/(L.safe?14:5)));for(let i=Math.floor(step/2);i<seen.length;i+=step)pick.push(seen[i][0])}
else for(let k=0;k<72;k++){pick.push(k/72*Math.PI*2+.02)}                                    // hidden behind other balls: over a cushion
let safe=null;const powers=L.safe?[.3,.42,.56]:seen.length?[.42]:[.55];
for(const a of pick)for(const pw of seen.length?powers:[.52]){const r=run(place,a,pw,0,0),f=facts(r.log);yield;if(!legal.includes(f.first)||f.scratch||(!f.pots.length&&!f.railed.size)||(!ctx.eight&&f.pots.some(x=>x.ball===8))||(ctx.eight&&f.pots.some(x=>x.ball===8)))continue;
const theirs=them.filter(b=>r.on(b)),v=-best(r,theirs.length?theirs:[8],L.aim)+(f.pots.some(x=>kind(x.ball)===ctx.mine)?.5:0)+rnd()*.02;if(!safe||v>safe.value)safe={angle:a,power:pw,side:0,up:0,place,ball:f.first,pocket:ctx.eight?nearestPocket(sim,8):-1,sure:0,value:v,why:'safe'};if(!L.safe&&safe)break}
if(top&&(!safe||top.value>safe.value+.4))return err(top);
if(safe)return err(safe);
let b=legal.find(i=>sim.on(i))||1,d=1e9;for(const i of legal){const l=Math.hypot(sim.x[i]-q[0],sim.z[i]-q[1]);if(sim.on(i)&&l<d){d=l;b=i}}
return err({angle:Math.atan2(sim.z[b]-q[1],sim.x[b]-q[0]),power:.5,side:0,up:0,place,ball:b,pocket:ctx.eight?nearestPocket(sim,8):-1,sure:0,value:-1,why:'hope'});
}
const nearestPocket=(sim,b)=>{let k=0,d=1e9;POCKETS.forEach((p,i)=>{const l=Math.hypot(sim.x[b]-p.mx,sim.z[b]-p.mz);if(l<d){d=l;k=i}});return k};
const accepts=(sim,level)=>level!=='expert'||true;                 // after an illegal break they gladly take ball in hand
const contextOf=match=>{const p=match.turn,e=match.onEight(p);return {legal:match.legal(p),eight:e,mine:match.group[p],theirs:match.legal(1-p),hand:match.hand,breaking:match.breaking}};
return {LEVELS,accepts,contextOf,shots,think,wrap}});
def('reel.js',()=>{
const {h,put,icon}=$('dom.js');
const {clamp,wrap}=$('math.js');
const {Projector,LEAD}=$('replay.js');
const {cuePose,strokeGap,inTray}=$('play.js');
const {viewGoal,watchGoal}=$('cameras.js');
const time=s=>s.toFixed(1)+' s';
function reelBar(ui,o){
const range=h('input',{type:'range',min:0,max:1000,value:0,'aria-label':'Place in the replay',oninput:e=>o.seek(o.from+(o.length-o.from)*e.target.value/1000)}),clock=h('span',{class:'t'}),play=h('button',{type:'button',class:'round on','aria-label':'Play or stop (Space)',onclick:()=>o.toggle()},icon('play')),
seg=(list,on,act,label)=>h('div',{class:'seg',role:'group','aria-label':label},list.map(([v,t])=>h('button',{type:'button',class:v===on?'on':'','aria-pressed':String(v===on),data:{v},onclick:e=>{act(v);mark(e.currentTarget.parentNode,v)}},t))),
mark=(box,v)=>{for(const b of box.children){const y=b.dataset.v===String(v);b.className=y?'on':'';b.setAttribute('aria-pressed',String(y))}},cams=o.cameras?seg(o.cameras,o.cam,o.camera,'Camera'):null,speeds=seg(o.speeds||[[.25,'¼×'],[.5,'½×'],[1,'1×']],o.now||1,o.speed,'Speed');
ui.film.replaceChildren();put(ui.film,[h('div',{class:'mark2'},o.title),h('div',{class:'reel'},play,range,clock,speeds,cams,o.more||null,h('button',{type:'button',class:'btn',onclick:()=>o.close()},'Close'))]);ui.film.hidden=false;if(ui.byKeys)play.focus();
let was=null;return {update(){const t=o.at(),p=o.playing();if(document.activeElement!==range||p)range.value=(t-o.from)/(o.length-o.from)*1000;clock.textContent=`${time(Math.max(0,t))} / ${time(o.length)}`;if(p!==was){was=p;play.replaceChildren(icon(p?'pause':'play'))}},cam(v){if(cams)mark(cams,v)},speed(v){mark(speeds,v)},close(){ui.film.hidden=true;ui.film.replaceChildren()}};
}
class Reel{
constructor(session,films,{index=films.length-1,cam='wide',speed=1}={}){this.s=session;this.app=session.app;this.films=films;this.cam=cam;this.speed0=speed;this.yaw=0;this.pitch=0;this.zoom=1;this.open(index)}
open(i){
this.index=i;const speed=this.p?this.p.speed:this.speed0;this.p=new Projector(this.films[i]);this.p.speed=speed;this.bar&&this.bar.close();
this.bar=reelBar(this.app.ui,{title:'Replay',length:this.p.length,from:-LEAD,at:()=>this.p.t,playing:()=>this.p.playing,toggle:()=>this.toggle(),seek:t=>{this.p.playing=false;this.p.seek(t)},speed:v=>{this.p.speed=v},now:speed,cameras:[['wide','Table'],['cue','Cue'],['ball','Ball'],['top','Above']],cam:this.cam,camera:v=>{this.cam=v;this.yaw=this.pitch=0},
more:this.films.length>1?h('div',{class:'seg',role:'group','aria-label':'Shot'},this.films.map((_,k)=>h('button',{type:'button',class:k===i?'on':'',onclick:()=>this.open(k)},k===this.films.length-1?'Last shot':'Before'))):null,close:()=>this.s.closeReel()});
}
toggle(){const p=this.p;if(!p.playing&&p.t>=p.length-.01)p.seek(-LEAD);p.playing=!p.playing}
update(dt){const p=this.p;for(const e of p.run(dt))this.app.sound.hear(e);this.app.sound.rolling(p.playing?p.sim:null);this.bar.update()}
close(){this.bar.close();this.app.sound.rolling(null)}
goal(){
const c=this.app.cam,p=this.p,f=p.film,s=p.sim,on=s.on(0)||s.state[0]===3,o={x:on?s.x[0]:0,z:on?s.z[0]:0,angle:f.cmd.angle,zoom:this.zoom,yaw:this.yaw,pitch:this.pitch};
if(this.cam==='cue')return p.t<.12?viewGoal(c,'cue',{...o,x:f.start.x[0],z:f.start.z[0]}):watchGoal(c,f.cmd.angle,{yaw:this.yaw});
if(this.cam==='ball'){const k=this.follow(s,f);return {t:[k[0],.02,k[1]],yaw:Math.atan2(-Math.cos(f.cmd.angle),-Math.sin(f.cmd.angle))+.7+this.yaw,pitch:clamp(.3+this.pitch,.08,1.4),dist:.85/this.zoom,fov:.72}}
if(this.cam==='top')o.x=o.z=0;return viewGoal(c,this.cam,o);
}
follow(s,f){const h=f.log.find(e=>e.type==='hit'&&e.a===0),i=h&&this.p.t>=h.t?h.b:0;return [clamp(s.x[i],-1.2,1.2),clamp(s.z[i],-.56,.56)]}
speed(){return this.held?14:this.cam==='ball'?6:3.5}
scene(){
const p=this.p,f=p.film,c=f.cmd,s=p.sim,b=f.start,out=p.t<.25;const cue=out?cuePose(f.cue,b.x[0],b.r[0],b.z[0],c.angle,c.side,c.up,f.steep,p.t<0?strokeGap(p.t,c.power):-Math.min(.05,p.t*.6),{r:b.r[0],alpha:clamp(1-p.t*5,0,1)}):null;
const list=f.rolled.slice();for(const e of f.log)if(e.type==='down'&&e.a>0&&e.t<=p.t)list.push({id:e.a,t:e.t});this.s.decorate(this.app.view,s,0,f);return this.s.dressScene({sim:s,at:(i,o)=>p.at(i,o),cues:cue?[cue]:[],tray:i=>inTray(s,list,i,p.t)},s,f);
}
down(p){this.held=[this.yaw,this.pitch,p.x,p.y]}
drag(p){const a=this.held;if(!a)return;this.yaw=wrap(a[0]-(p.x-a[2])*.0055);this.pitch=clamp(a[1]+(p.y-a[3])*.0035,-.6,1);if(this.cam==='top'&&Math.hypot(p.x-a[2],p.y-a[3])>5){this.cam='wide';this.bar.cam('wide')}}
up(p){const a=this.held;this.held=null;if(a&&Math.hypot(p.x-a[2],p.y-a[3])<6)this.tap&&this.tap(p)}
key(e,k){
if(k==='Escape'){this.s.closeReel();return true}if(k===' '){if(!e.repeat)this.toggle();return true}const onRange=document.activeElement&&document.activeElement.type==='range';
if((k==='ArrowLeft'||k==='ArrowRight')&&!onRange){this.p.playing=false;this.p.seek(this.p.t+(k==='ArrowRight'?1:-1)*(e.shiftKey?.02:.1));return true}if(k==='c'){const l=['wide','cue','ball','top'];this.cam=l[(l.indexOf(this.cam)+1)%4];this.bar.cam(this.cam);return true}return false;
}
act(n,v){if(n==='zoom')this.zoom=clamp(this.zoom*v,.7,2.4)}
}
return {Reel,reelBar}});
def('session.js',()=>{
const {clamp,wrap,deg}=$('math.js');
const {EX,EZ,RAIL_TOP}=$('model.js');
const {R,HX,HZ,POCKETS}=$('table.js');
const {pocketNear}=$('play.js');
const {VIEWS,viewGoal,watchGoal}=$('cameras.js');
const {Reel}=$('reel.js');
class Session{
constructor(app,id){
this.app=app;this.id=id;this.play=app.play;this.ui=app.ui;this.queue=[];this.mine=false;this.paused=false;this.reel=null;this.zoom=1;this.yaw=0;this.pitch=0;this.held=null;this.locked=false;this.rested=null;this.still=null;this.quiet=false;this.said='';
const p=this.play;p.after=(log,shot,film)=>this.settled(log,shot,film);p.wantPaths=false;p.films=[];p.sim.fx=null;app.hearer=this;
}
get set(){return this.app.save.data.settings}
get gear(){return this.app.save.data.gear}
get camera(){return this.set.camera}
settled(){}
tick(){}
decorate(){}
dressScene(o){return o}
cards(){return {}}
leave(){this.reel&&this.reel.close();this.play.phase='off';this.play.alpha=0;this.play.sim.fx=null;this.app.hearer=null;this.ui.numbers([]);this.ui.labels([])}
later(t,fn){this.queue.push({t,fn})}
say(text,tone,time){this.said=text;this.ui.say(text,tone,time)}
update(dt){
if(this.paused)return;if(this.reel){this.reel.update(dt);return}
for(const q of this.queue.slice()){q.t-=dt;if(q.t<=0){this.queue.splice(this.queue.indexOf(q),1);q.fn()}}
this.keys(dt);this.play.update(dt);this.tick(dt);
}
keys(dt){
const k=this.app.hands.held,p=this.play,ui=this.ui;if(ui.open||!k.size&&!this.edge()){this.keyT=0;return}
const n=(k.has('d')?1:0)-(k.has('a')?1:0),shift=k.has('Shift');
if(n&&p.phase==='aim'&&this.mine){this.keyT=(this.keyT||0)+dt;const fast=shift?.0045:clamp(.05+(this.keyT-.25)*.35,.05,.6);p.nudge(n*fast*dt);this.hold()}else if(!n)this.keyT=0;
const w=(k.has('w')?1:0)-(k.has('s')?1:0);if(w){this.powT=(this.powT||0)+dt;p.power=clamp(p.power+w*dt*(shift?.05:clamp(.1+this.powT*.35,.1,.6)),.01,1)}else this.powT=0;
const q=(k.has('e')?1:0)-(k.has('q')?1:0);if(q){this.yaw=wrap(this.yaw+q*dt*1.5)}
const s=(k.has('ArrowRight')?1:0)-(k.has('ArrowLeft')?1:0),u=(k.has('ArrowUp')?1:0)-(k.has('ArrowDown')?1:0);if((s||u)&&this.mine)p.spin(p.side+s*dt*.55,p.up+u*dt*.55);
const e=this.edge();if(e){p.nudge(e*dt*.8)}
}
edge(){const h=this.app.hands.p;if(this.camera!=='cue'||!this.mine||this.locked||this.play.phase!=='aim'||!h.inside||h.touch||h.down||this.still)return 0;return h.x<14?-1:h.x>innerWidth-15?1:0}
hold(){const h=this.app.hands.p;this.still=[h.x,h.y];this.rested=this.play.angle}
spotAt(p){return this.app.view.onPlane(p.x,p.y,R)}
ballUnder(p,more=1.3){const [o,d]=this.app.view.ray(p.x,p.y),s=this.play.sim;let best=-1,near=1e9;for(let i=0;i<16;i++)if(s.on(i)){const a=s.x[i]-o[0],b=s.r[i]-o[1],c=s.z[i]-o[2],t=a*d[0]+b*d[1]+c*d[2],q=Math.hypot(a-d[0]*t,b-d[1]*t,c-d[2]*t);if(t>0&&t<near&&q<s.r[i]*more){near=t;best=i}}return best}
onTable(q,more=0){return !!q&&Math.abs(q[0])<HX+more&&Math.abs(q[1])<HZ+more}
hover(p){
const y=this.play;if(this.reel){this.reel.hover&&this.reel.hover(p);return}if(this.paused||!this.mine)return;if(this.over&&this.over(p))return;
if(y.phase==='place'&&!this.set1){const q=this.spotAt(p);if(q)y.move(q[0],q[1]);return}
if(y.phase!=='aim'||this.locked)return;if(this.still){if(Math.hypot(p.x-this.still[0],p.y-this.still[1])<9)return;this.still=null}
this.steer(p,p.shift?.2:1);clearTimeout(this.restT);this.restT=setTimeout(()=>{if(this.play.phase==='aim')this.rested=this.play.angle},170);
}
steer(p,k=1){
const y=this.play;if(this.camera==='cue'&&!this.freeAim){y.nudge(p.dx*this.app.cam.now.fov/innerHeight*1.05*k);return}
const q=this.spotAt(p);if(q&&this.onTable(q,.3))y.aimAt(q[0],q[1]);
}
down(p){
if(this.reel){this.reel.down(p);return}if(this.paused)return;const y=this.play,q=this.spotAt(p);this.held={kind:'orbit',yaw:this.yaw,pitch:this.pitch};if(this.grab&&this.grab(p,q)){this.held={kind:'own'};return}
if(!this.mine)return;
if(y.phase==='place'){if(this.onTable(q,.06)){y.move(q[0],q[1]);this.held={kind:'place'};this.set1=false}return}
if(y.phase!=='aim')return;
if(y.call){const r=this.app.view.onPlane(p.x,p.y,RAIL_TOP),k=r?pocketNear(r[0],r[1]):-1;if(k>=0){this.choosePocket(k);this.held={kind:'none'};return}}
if(!this.onTable(q,.02)&&!(this.camera==='cue'&&this.onTable(q,.35)))return;
if(p.touch){this.held={kind:'turn',a:q?Math.atan2(q[1]-y.sim.z[0],q[0]-y.sim.x[0]):0,from:y.angle};return}
if(this.set.aim==='click'){this.locked=!this.locked;if(!this.locked)this.steer(p);this.app.sound.play('move');this.rested=y.angle;this.held={kind:'none'};if(this.locked&&!this.toldLock){this.toldLock=true;this.say('Line held. Hold Space and let go, or use the bar and Shoot.')}return}
const s=y.sim,v=this.app.view,a=v.spot(s.x[0],R,s.z[0]),b=v.spot(s.x[0]-Math.cos(y.angle)*.12,R,s.z[0]-Math.sin(y.angle)*.12),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;
this.held={kind:'pull',u:this.camera==='cue'?[0,1]:[dx/l,dy/l],long:clamp(Math.min(innerWidth,innerHeight)*.3,120,280)};y.pull(0);
}
drag(p){
if(this.reel){this.reel.drag(p);return}const h=this.held,y=this.play;if(!h||this.paused)return;
if(h.kind==='own'){this.dragOwn&&this.dragOwn(p,this.spotAt(p));return}
if(h.kind==='place'){const q=this.spotAt(p);if(q)y.move(q[0],q[1])}
else if(h.kind==='pull'){const x=p.x-p.sx,z=p.y-p.sy,d=Math.hypot(x,z),along=x*h.u[0]+z*h.u[1],pull=along>=0?d:Math.max(0,d+2*along);y.pull(Math.max(0,pull-5)/h.long)}
else if(h.kind==='turn'){if(this.camera==='cue')y.nudge(p.dx*this.app.cam.now.fov/innerHeight);else{const q=this.spotAt(p);if(q)y.angle=wrap(h.from+wrap(Math.atan2(q[1]-y.sim.z[0],q[0]-y.sim.x[0])-h.a))}this.rested=y.angle}
else if(h.kind==='orbit'&&Math.hypot(p.x-p.sx,p.y-p.sy)>4){this.yaw=wrap(h.yaw-(p.x-p.sx)*.0055);this.pitch=clamp(h.pitch+(p.y-p.sy)*.0035,-.5,.9);if(this.camera==='top')this.act('view','wide')}
}
up(p){
if(this.reel){this.reel.up(p);return}const h=this.held,y=this.play;this.held=null;if(!h)return;if(h.kind==='own'){this.dropOwn&&this.dropOwn(p);return}
if(h.kind==='place'){this.set1=true;if(y.spotOk)this.app.sound.play('tap')}else if(h.kind==='pull')y.letGo();else if(h.kind==='orbit'&&Math.hypot(p.x-p.sx,p.y-p.sy)<6)this.tap&&this.tap(p);
}
drop(){if(this.reel)return;this.held=null;this.play.cancel()}
key(e,k){
const y=this.play;if(this.reel)return this.reel.key(e,k);const a=document.activeElement,onButton=a&&a.closest&&a.closest('button,[role=slider],input,select');
if(k==='Escape'){if(y.phase==='pull'){y.cancel();this.held=null;this.say('Shot cancelled.');return true}this.act('pause');return true}
if(this.ownKey&&this.ownKey(e,k))return true;
if(k==='c'&&!e.repeat){this.act('view',VIEWS[(VIEWS.indexOf(this.camera)+1)%3]);return true}
if(k==='x'){this.act('spin',[0,0]);return true}if(k==='p'&&!e.repeat){this.act('pin');return true}if(k==='+'||k==='='){this.act('zoom',1.12);return true}if(k==='-'){this.act('zoom',1/1.12);return true}
if(k==='Tab'&&y.call&&this.mine&&y.phase==='aim'){this.choosePocket((y.pocket+(e.shiftKey?5:1)+6)%6);return true}
if((k==='Enter'||k===' ')&&onButton)return false;
if(k==='Enter'&&!e.repeat){if(!this.mine)return true;if(y.phase==='place')this.act('confirm');else if(y.phase==='aim')this.act('shoot');return true}
if(k===' '){if(!e.repeat&&this.mine&&y.phase==='aim'){if(y.call&&y.pocket<0)this.needPocket();else y.hold(true)}return true}
return ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','a','d','w','s','q','e'].includes(k);
}
keyup(e,k){if(k===' ')this.play.hold(false)}
act(name,v){
const y=this.play;if(this.reel&&name!=='pause'){this.reel.act&&this.reel.act(name,v);return}
if(name==='view'){this.app.save.set('camera',v);this.yaw=this.pitch=0}else if(name==='zoom')this.zoom=clamp(this.zoom*v,.75,2.6);
else if(name==='pause')this.app.pause();else if(name==='replay')this.openReel();else if(name==='pin'){y.pin=!y.pin;this.say(y.pin?'The spin stays after the shot.':'The spin goes back to the middle after the shot.','',2)}
else if(name==='spin'){if(this.mine)y.spin(v[0],v[1])}else if(name==='power')y.power=v;else if(name==='shoot'){if(this.mine)y.shoot()}
else if(name==='confirm'){if(y.confirm()){this.set1=false;this.app.sound.play('tap');this.placed&&this.placed()}else this.say('The cue ball does not fit there.','foul',2)}
else if(name==='rest'){if(this.rested!==null&&y.phase==='aim'&&!this.locked){y.angle=this.rested;this.hold()}}
}
choosePocket(k){this.play.pocket=k;this.app.sound.play('good');this.say(`The 8 goes into the ${POCKETS[k].name} pocket.`,'good',2.2)}
needPocket(){this.app.sound.play('no');this.say('Call a pocket first: click one, or press Tab.','',4)}
goal(){
const y=this.play,c=this.app.cam,s=y.sim,k=this.camera,o={x:s.on(0)||s.state[0]===3?s.x[0]:y.spot[0],z:s.on(0)||s.state[0]===3?s.z[0]:y.spot[1],angle:y.angle,zoom:this.zoom,yaw:this.yaw,pitch:this.pitch};
if(y.phase==='place')return viewGoal(c,k==='wide'?'wide':'top',{...o,zoom:1});
if(k==='cue'&&(!this.mine||y.phase==='roll'||y.phase==='off')){if(!this.mine)return viewGoal(c,'wide',{...o,zoom:Math.min(1.1,this.zoom)});return watchGoal(c,y.angle,{yaw:this.yaw})}
if(k==='wide'&&(y.phase==='roll'||y.phase==='off'))o.x=o.z=0;if(k==='top'&&y.phase==='roll'){o.x=o.z=0}return viewGoal(c,k,o);
}
speed(){const y=this.play;return y.phase==='roll'?1.7:this.held&&this.held.kind==='orbit'?14:this.camera==='cue'&&y.aiming?11:4.2}
scene(dt){
if(this.reel)return this.reel.scene(dt);const v=this.app.view,y=this.play;y.paint(v,{help:this.set.guide,own:this.mine,quiet:this.quiet});this.decorate(v,y.sim,dt);return this.dressScene(y.scene({dt,top:this.camera==='top'}),y.sim);
}
labels(sim,at){if(!this.set.numbers){if(this.hadTags){this.ui.numbers([]);this.hadTags=false}return}this.hadTags=true;const v=this.app.view,l=[],p=[0,0,0];for(let i=1;i<16;i++)if(sim.on(i)){at(i,p);const s=v.spot(p[0],p[1]+sim.r[i]*1.1,p[2]);if(s[2]>0)l.push({id:i,x:s[0]+13,y:s[1]-11})}this.ui.numbers(l)}
hud(){
const y=this.play,f=[...(this.foot?this.foot():[])];if(this.mine&&y.phase==='place')f.unshift(['Place the cue ball here',()=>this.act('confirm'),'main','check']);else if(this.mine&&y.phase==='aim'&&y.hand&&!this.noMove)f.push(['Move the cue ball',()=>{this.set1=false;y.pick()},'','hand']);
return {...this.cards(),view:this.camera,power:y.power,live:y.phase==='pull'||y.phase==='show'?y.pulled:undefined,pulling:y.phase==='pull',side:y.side,up:y.up,pin:y.pin,shoot:this.mine&&y.phase==='aim',replay:y.films.length>0&&(y.phase==='aim'||y.phase==='place'||y.phase==='off'),foot:f};
}
openReel(o){const y=this.play;if(!y.films.length||y.phase==='roll'||y.phase==='stroke'||y.phase==='pull'||y.phase==='show')return;this.app.sound.play('click');this.reel=new Reel(this,y.films,o);this.ui.hud.hidden=this.ui.foot.hidden=true;this.ui.say('');this.app.layout()}
closeReel(){if(!this.reel)return;this.reel.close();this.reel=null;this.ui.foot.hidden=false;this.app.layout()}
}
return {EX,EZ,Session,deg}});
def('normal.js',()=>{
const {RIVALS}=$('data.js');
const {random,newSeed}=$('math.js');
const {rack,respot,HEAD}=$('table.js');
const {Match,SOLIDS,STRIPES,facts}=$('rules.js');
const {think,contextOf}=$('ai.js');
const {payNormal}=$('save.js');
const {Session}=$('session.js');
const CUES={rookie:'maple',regular:'rosewood',expert:'carbon'},NAMES={solid:'Solids',stripe:'Stripes'};
class Normal extends Session{
constructor(app,{rival='regular',best=1,resume=null}={}){
super(app,'normal');const r=RIVALS.find(x=>x.id===(resume?resume.match.rival:rival))||RIVALS[1];
this.match=new Match(resume?resume.match:{rival:r.id,best,seed:newSeed(),names:['You',r.name]});if(resume)this.match.down=resume.match.down;app.save.data.last={mode:'normal',rival:r.id,best:this.match.best};
if(resume&&resume.balls&&resume.balls.length){this.play.lay(resume.balls,this.match.seed);this.play.fillTray(this.match.down);this.say('Welcome back. The table is just as you left it.','good')}else{this.rack();this.say(this.match.turn===0?'Your break. Put the cue ball behind the line and hit the rack hard.':`${r.name} breaks.`)}
this.store();this.later(.2,()=>this.turn());
}
rack(){const m=this.match,s=(m.seed+m.rack*7919+m.shots)>>>0;this.play.lay([{id:0,x:HEAD,z:0},...rack(s)],s)}
store(){const s=this.app.save;s.data.resume={mode:'normal',match:this.match.save(),balls:this.play.balls()};s.write()}
turn(){
const m=this.match,y=this.play;this.locked=false;this.rested=null;this.still=null;this.set1=false;
if(m.offer){if(m.turn===0)this.offer();else{m.choose(false);this.later(.6,()=>{this.say(`${m.names[1]} takes the table as it is, ball in hand.`);this.turn()})}return}
this.mine=m.turn===0;
if(this.mine){y.turn({hand:m.hand,legal:m.legal(),eight:m.onEight(),cue:this.gear.cue});if(m.hand&&m.shots)this.app.sound.play('move');if(m.onEight()&&!m.breaking)this.say('Call a pocket for the 8: click one, or press Tab.','',6)}
else{y.phase='off';y.call=m.onEight();this.brain=think(y.sim,contextOf(m),m.rival,random((m.seed+m.shots*613+m.rack*29)>>>0));this.thought=0;this.plan=null}
}
async offer(){
this.mine=true;this.play.phase='off';const m=this.match,again=await this.ui.ask({title:'That was not a legal break',text:`${m.names[1]} sent too few balls to the cushions. You choose:`,buttons:[['Play on, ball in hand',false,'main'],['Break again myself',true]],escape:false});if(this.gone)return;
m.choose(again);if(again)this.rack();this.store();this.turn();
}
tick(dt){
if(!this.brain)return;this.thought+=dt;const end=performance.now()+(dt>.025?9:6),m=this.match,y=this.play;let r=null;do{r=this.brain.next()}while(!r.done&&performance.now()<end);if(r.done)this.plan=this.plan||r.value;
if(!this.plan||this.thought<(this.set.fast?.15:.7))return;const p=this.plan;this.brain=null;this.plan=null;
if(p.place){y.put(0,...p.place);this.app.sound.play('tap')}else if(!y.sim.on(0))y.put(0,...respotCue(y.sim));y.turn({hand:false,legal:m.legal(),eight:m.onEight(),cue:CUES[m.rival],keep:true});y.auto(p,{fast:this.set.fast});
}
settled(log,shot){
const m=this.match,y=this.play,who=m.turn,wasBreak=m.breaking,r=m.judge(log,shot.pocket),app=this.app,s=app.save;this.mine=false;for(const b of r.respot)y.put(b,...respot(y.sim,b));if(r.cue&&!y.sim.on(0))y.sim.take(0);
if(who===0){
const f=facts(log);app.shotDone&&app.shotDone({log,shot,facts:f,mode:'normal',film:y.films[y.films.length-1],sim:y.sim,down:m.down});
if(!r.foul||wasBreak){const mine=f.pots.filter(q=>q.ball!==8&&(m.group[0]===null||(m.group[0]==='solid')===(q.ball<8)));if(mine.length&&!f.scratch){s.data.stats.pots+=mine.length;app.track('pot',mine.length)}const b=f.pots.filter(q=>q.rails.length).length;if(b&&!r.foul)app.track('bank',b)}
if(m.streak>1)app.track('streak',m.streak);if(m.streak>s.data.best.run)s.data.best.run=m.streak;
}
app.sound.play(r.win===0?'win':r.win===1?'lose':r.foul?'foul':r.keep&&who===0?'good':'move');this.say(r.line,r.foul?'foul':r.keep&&who===0?'good':'',5.5);
if(r.win>=0){this.later(1.5,()=>this.finish(r));return}this.store();this.later(r.foul?1.15:.55,()=>this.turn());
}
finish(r){
const m=this.match,app=this.app,s=app.save,won=r.win===0,balls=m.legalPots(0),pay=s.pay(m.rackId,payNormal({rival:m.rival,balls,won}));
if(pay.paid){s.data.stats.racks++;if(won){s.data.stats.wins++;s.data.stats.won[m.rival]++;if(!m.scratches[0])app.track('cleanWin',1);if(m.rival!=='rookie')app.track('winHard',1)}}
s.data.resume=m.over?null:{mode:'normal',match:{...m.save(),next:true},balls:[]};s.write();if(pay.total)app.sound.play('coin');
const names=m.names,score=m.best>1?`${m.wins[0]} : ${m.wins[1]}`:null,B=[];
if(!m.over)B.push(['Next rack',()=>{app.ui.close();this.nextRack()},'main','play']);else B.push(['Play again',()=>app.start('normal',{rival:m.rival,best:m.best}),'main','replay']);B.push(['Shop',()=>app.leaveTo('shop')],['Home',()=>app.leaveTo('home')]);
app.ui.results({over:m.over&&m.best>1?(m.wins[0]>m.wins[1]?'You win the match':`${names[1]} wins the match`):null,title:won?'You win the rack':`${names[1]} wins the rack`,text:r.line,score,lines:pay.lines,total:pay.total,paid:pay.paid,balance:s.data.coins,pin:app.pinText(),tone:won?'won':'',buttons:B});this.done=true;
}
nextRack(){this.done=false;this.match.next();this.rack();this.store();this.say(this.match.turn===0?'Your break.':`${this.match.names[1]} breaks.`);this.later(.3,()=>this.turn())}
cards(){
const m=this.match,card=p=>{const g=m.group[p],on=m.turn===p&&!this.done,list=g==='solid'?SOLIDS:g==='stripe'?STRIPES:null;return {name:m.names[p],note:m.onEight(p)?'On the 8':g?NAMES[g]:m.breaking?(on?'To break':'Waiting'):'Open table',balls:list?[...list.map(b=>[b,m.down.includes(b)]),[8,m.down.includes(8)||!m.onEight(p)]]:null,on}};
return {left:card(0),mid:m.best>1?{big:`${m.wins[0]} : ${m.wins[1]}`,text:'Best of three'}:{text:this.brain?'Thinking…':m.turn===0?'Your turn':this.play.phase==='show'?'Aiming…':m.names[1]+"'s turn"},right:card(1)};
}
placed(){this.say('')}
foot(){return this.brain&&!this.set.fast?[['Play faster',()=>{this.app.save.set('fast',true)},'','next']]:[]}
pauseInfo(){return {text:'Your match is saved after every shot. You can leave and come back later.',confirm:null,restart:'New match'}}
restart(){this.app.start('normal',{rival:this.match.rival,best:this.match.best})}
leave(){this.gone=true;this.brain=null;super.leave()}
}
const respotCue=sim=>{sim.put(0,HEAD,0);return [HEAD,0]};
return {Normal}});
def('parts.js',()=>{
const have=new Map();
function part(name,turn=0){
if(have.has(name))return have.get(name);const P=globalThis.POOL24Z,p=P&&P.load?P.load(name,turn):import('./'+name+'.js');have.set(name,p);p.catch(()=>have.delete(name));return p;
}
const ready=name=>have.has(name);
function bytes(text){if(!text)return null;const s=atob(text),o=new Uint8Array(s.length);for(let i=0;i<s.length;i++)o[i]=s.charCodeAt(i);return o}
return {bytes,part,ready}});
def('rooms/bay.js',()=>{
const room={id:'bay',style:{},lamp:{kind:'glass'},look:{exposure:1.05,up:[.16,.15,.17],down:[.07,.05,.04],fog:[.01,.015,.02,.02],box:[[-4,-.79,-3],[4,2.2,3]],walls:[[-3.7,-.7,-2.7],[3.7,3.4,2.7]]},
build(m){m.use('#5a3b26',{t:'planks',r:.45});m.quad([-5,-.79,4],[5,-.79,4],[5,-.79,-4],[-5,-.79,-4]);m.use('#2c3a4a',{t:'plaster',r:.9});m.quad([-5,-.79,-4],[5,-.79,-4],[5,2.4,-4],[-5,2.4,-4]);m.quad([5,-.79,-4],[5,-.79,4],[5,2.4,4],[5,2.4,-4]);m.quad([-5,-.79,4],[-5,-.79,-4],[-5,2.4,-4],[-5,2.4,4]);m.quad([5,-.79,4],[-5,-.79,4],[-5,2.4,4],[5,2.4,4])},
sky:'vec3 sky(vec3 d){return mix(vec3(.004,.007,.012),vec3(.02,.03,.05),d.y*.5+.5);}'};
const light=null;
return {light,room}});
def('minis.js',()=>{
const PAINT=['#12784a','#1766bf','#8a1a2f','#0c6a70','#3d434c','#5a34a3'];
const roller=()=>`<svg viewBox="0 0 128 58" class="rollo" role="img" aria-label="A tired little paint roller waves a white towel"><ellipse cx="52" cy="54" rx="36" ry="3" fill="#000" opacity=".3"/><g class="ro-body"><path d="M52 40V31H20V18" fill="none" stroke="#9aa4b5" stroke-width="3" stroke-linejoin="round"/><rect x="47.5" y="38" width="9" height="16" rx="3" fill="#d3a653"/><rect x="24" y="7" width="54" height="21" rx="8" fill="#e9edf5"/>${PAINT.map((c,i)=>`<path d="M${28+i*8} 7.500h8v20h-8z" fill="${c}"${i===0?' clip-path="inset(0 0 0 0 round 7px 0 0 7px)"':''}/>`).join('')}<g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M40 15q3 3 6 0M56 15q3 3 6 0"/></g><ellipse class="ro-mouth" cx="51" cy="22" rx="3.4" ry="2.4" fill="#2a0f12"/></g><g class="ro-arm"><path d="M77 20Q88 24 93 14" fill="none" stroke="#9aa4b5" stroke-width="3" stroke-linecap="round"/><path class="ro-towel" d="M92 13q6-9 14-7t15-3q-2 9 0 16-8 0-14 3t-13-1Z" fill="#fff" stroke="#c7cfdd"/></g><g class="ro-sweat" fill="#7fd6ff"><path d="M31 3q3 4 0 5t0-5M72 2q3 4 0 5t0-5"/></g></svg>`;
return {roller}});
def('visit.js',()=>{
const {clamp,deg,wrap}=$('math.js');
const {h,icon}=$('dom.js');
const {item}=$('save.js');
const place=(s,state)=>typeof s.at==='function'?s.at(state):s.at;
function spotUnder(view,room,x,y){
let best=null,bd=1;for(const s of room.spots||[]){const p=place(s,room.s);if(!p)continue;const q=view.spot(...p);if(q[2]<.05)continue;const r=Math.max(20,s.r/(q[2]*Math.tan(view.cam.fov/2))*view.h/2),d=Math.hypot(q[0]-x,q[1]-y)/r;if(d<bd){bd=d;best=s}}return best;
}
class Visit{
constructor(app,shop){this.app=app;this.shop=shop;this.yaw=.3;this.pitch=.13;this.dist=2.5;this.t=[0,.22,0];this.held=null;this.over=null;this.idle=0;this.fast=0}
leave(){this.app.canvas.style.cursor='';this.app.ui.labels([])}
open(){
const a=this.app,r=a.room,name=item('rooms',r.id).name;a.ui.show('shop visit',[a.ui.head(name,()=>this.back(),h('span',{})),
h('aside',{class:'shelf looks'},h('h3',{},'Things to look at'),h('div',{class:'goods scroll'},(r.spots||[]).map(s=>h('button',{type:'button',class:'look',data:{k:s.id},onclick:()=>this.go(s),onpointerenter:()=>{this.over=s},onpointerleave:()=>{this.over=null},onfocus:()=>{this.over=s},onblur:()=>{this.over=null}},s.name)),(r.spots||[]).length?null:h('p',{class:'small'},'Nothing to touch here yet.')),
h('div',{class:'row'},[['minus','Further away',1.2],['plus','Closer',1/1.2]].map(([ic,t,k])=>h('button',{type:'button',class:'round small','aria-label':t,title:t,onclick:()=>{this.near(k)}},icon(ic))),h('button',{type:'button',class:'btn',onclick:()=>{this.whole();a.sound.play('move')}},'Whole room'))),
h('div',{class:'under'},h('p',{class:'mixing'},'Drag to look around. Click things.'))],{back:()=>this.back(),cls:'visit'});
}
back(){this.shop.again()}
whole(){this.t=[0,.22,0];this.dist=2.5;this.pitch=.13}
near(k){this.dist=clamp(this.dist*k,.5,3.6);this.idle=0}
go(s){
const a=this.app,p=place(s,a.room.s);if(p){const q=a.view.spot(...p),[l,t,r,b]=this.area(),seen=q[2]>.1&&q[0]>l+20&&q[0]<innerWidth-r-20&&q[1]>t+20&&q[1]<innerHeight-b-20;if(!seen||s.cam)this.face(p,s)}
this.idle=0;s.poke(a.room.s,a);
}
face(p,s){this.fast=1.2;if(s.cam){Object.assign(this,{yaw:s.cam.yaw,pitch:s.cam.pitch,dist:s.cam.dist,t:[...s.cam.t]});return}this.t=[p[0]*.3,clamp(p[1]*.5,.1,1),p[2]*.3];this.yaw=Math.atan2(-p[0],-p[2]);this.pitch=clamp(.14-(p[1]-.5)*.12,-.05,.5);this.dist=2.3}
area(){return this.shop.area.call({app:this.app,tab:'rooms'})}
update(dt){
this.idle+=dt;this.fast=Math.max(0,this.fast-dt);const k=this.app.hands.held,n=(k.has('d')||k.has('e')?1:0)-(k.has('a')||k.has('q')?1:0),m=(k.has('w')?1:0)-(k.has('s')?1:0);if(n||m){this.yaw=wrap(this.yaw+n*dt*1.3);this.pitch=clamp(this.pitch+m*dt*.8,-.2,1.2);this.idle=0}
if(this.idle>6&&!this.held&&this.app.cam.motion)this.yaw=wrap(this.yaw+dt*.04);this.app.play.tick.sync();
}
goal(){return {t:this.t,yaw:this.yaw,pitch:this.pitch,dist:this.dist,fov:deg(52)}}
speed(){return this.held?16:this.fast>0?4.5:5}
scene(){return {...this.shop.scene(),noLamp:false}}
labels(){const a=this.app,s=this.over,p=s&&place(s,a.room.s);if(!p){a.ui.labels([]);return}const q=a.view.spot(p[0],p[1],p[2]);a.ui.labels(q[2]>.05?[{text:s.name,x:clamp(q[0],60,innerWidth-60),y:clamp(q[1]-26,70,innerHeight-20)}]:[])}
hover(p){this.over=spotUnder(this.app.view,this.app.room,p.x,p.y);this.app.canvas.style.cursor=this.over?'pointer':'grab'}
down(p){this.idle=0;this.held={yaw:this.yaw,pitch:this.pitch,x:p.x,y:p.y,far:0}}
drag(p){const a=this.held;if(!a)return;a.far=Math.max(a.far,Math.hypot(p.x-a.x,p.y-a.y));if(a.far<6)return;this.app.canvas.style.cursor='grabbing';this.yaw=wrap(a.yaw-(p.x-a.x)*.0052);this.pitch=clamp(a.pitch+(p.y-a.y)*.0036,-.2,1.2);this.idle=0}
up(p){const a=this.held;this.held=null;if(!a||a.far>=6)return;const s=spotUnder(this.app.view,this.app.room,p.x,p.y);if(s)s.poke(this.app.room.s,this.app);else this.app.sound.play('none')}
drop(){this.held=null}
wheel(dy){this.near(Math.exp(dy*.001))}
}
return {Visit,place,spotUnder}});
def('shop.js',()=>{
const {ITEMS}=$('data.js');
const {Q,clamp,mix,deg,wrap}=$('math.js');
const {R}=$('table.js');
const {h,icon}=$('dom.js');
const {coins,button,fmt}=$('ui.js');
const {item}=$('save.js');
const {MINT}=$('play.js');
const {roller}=$('minis.js');
const {Visit}=$('visit.js');
const TABS=[['balls','Balls','balls'],['cues','Cues','cue'],['cloth','Cloth','cloth'],['rooms','Rooms','room']],SPOT={balls:'balls',cues:'cue',cloth:'cloth',rooms:'room'},PAPER=[.075,.115,.215];
const SHOW=[[1,-.17,.13],[2,-.085,.145],[3,0,.15],[4,.085,.145],[5,.17,.13],[6,-.215,.045],[7,-.13,.055],[8,-.044,.062],[0,.044,.062],[9,.13,.055],[10,.215,.045],[11,-.17,-.035],[12,-.085,-.024],[13,0,-.02],[14,.085,-.024],[15,.17,-.035]],
GAME=[[0,-.62,.12],[1,.3,.02],[9,.42,-.2],[2,.62,.3],[10,.75,-.05],[3,-.2,-.35],[8,.55,.05],[11,-.05,.28],[4,.95,.22],[12,1.02,-.32],[5,.12,-.42],[13,-.95,-.3],[6,-1.02,.35],[14,-.38,.42],[7,.32,.45],[15,-.42,-.12]],
CLOSE={all:null,tip:[.035,.17],inlay:[.91,.42],wrap:[1.12,.42]};
class Shop{
constructor(app,where){
this.app=app;this.where=where;this.tab='balls';this.try={...app.gear};this.t=0;this.yaw=0;this.pitch=0;this.zoom=1;this.close='all';this.tilt=0;this.turn=0;this.held=null;this.seen=new Set();this.pics=new Map();this.jobs=[];this.level=null;this.straight=0;
const p=app.play;p.films=[];p.after=null;p.sim.fx=null;p.lay(SHOW.map(([id,x,z])=>({id,x,z})),5,{face:true});p.phase='off';p.alpha=0;this.base=Array.from({length:16},(_,i)=>[...p.sim.q.subarray(i*4,i*4+4)]);this.pose={m:[0,.012,-.27],q:[0,0,0,1]};
}
get mine(){return this.where==='locker'}
get kind(){return this.tab}
leave(){this.app.canvas.style.cursor=''}
open(){this.draw(true)}
goods(k=this.tab){const s=this.app.save;return ITEMS[k].filter(i=>!this.mine||s.owns(k,i.id))}
draw(fresh=false){
const a=this.app,s=a.save,d=s.data,ui=a.ui,was=document.activeElement&&document.activeElement.dataset?document.activeElement.dataset.k:null,old=ui.screen.querySelector('.goods'),top=old&&!fresh?old.scrollTop:0,tab=(id,text)=>h('button',{type:'button',role:'tab',data:{k:'t-'+id},'aria-selected':String(this.tab===id),class:this.tab===id?'on':'',onclick:()=>this.shelf(id)},text);
const go=where=>()=>{if(this.where===where)return;this.where=where;a.sound.play('click');if(where==='shop'&&this.tab==='sets')this.tab='balls';if(where==='locker'){for(const [k,,g] of TABS)if(!s.owns(k,this.try[g]))this.try[g]=a.gear[g];this.show(true)}else this.draw(true)};
ui.show('shop',[ui.head('',()=>a.leaveTo('home'),h('div',{class:'right'},coins(d.coins))),
h('aside',{class:'shelf'},h('div',{class:'tabs',role:'tablist','aria-label':'Shelves'},TABS.map(([id,t])=>tab(id,t)),this.mine?tab('sets','Sets'):null),this.tab==='sets'?this.sets():[h('div',{class:'goods scroll '+this.tab,role:'tabpanel'},this.goods().map(i=>this.tile(i)),this.tab==='cloth'?h('div',{class:'tray'+(this.rolled?' open':'')},h('div',{html:this.rolled?roller():''}),h('span',{},this.rolled?'Six coats. No break.':'')):null),this.about()]),
h('div',{class:'under'},this.tools(),this.mix())],{back:()=>a.leaveTo('home'),focus:false});
const title=ui.screen.querySelector('header h2');title.replaceChildren(h('div',{class:'seg'},[['shop','Shop'],['locker','Locker']].map(([w,t])=>h('button',{type:'button',data:{k:'w-'+w},class:this.where===w?'on':'','aria-pressed':String(this.where===w),onclick:go(w)},t))));
const box=ui.screen.querySelector('.goods');if(box)box.scrollTop=top;const f=was&&ui.screen.querySelector(`[data-k="${was}"]`)||(ui.byKeys?ui.screen.querySelector('[data-k^="i-"].at,[data-k^="t-"].on'):null);if(f)f.focus({preventScroll:!fresh});a.layout();
}
shelf(id){if(this.tab===id)return;this.tab=id;this.close='all';this.tilt=this.turn=this.yaw=this.pitch=0;this.zoom=1;this.level=null;this.app.sound.play('move');this.draw(true)}
state(k,i){const s=this.app.save;return s.data.gear[SPOT[k]]===i.id?'on':s.owns(k,i.id)?'own':i.price===undefined?'earn':'sale'}
tile(i){
const k=this.tab,at=this.try[SPOT[k]]===i.id,st=this.state(k,i),d=this.app.save.data,pin=d.pin===k+':'+i.id;
return h('button',{type:'button',class:'good'+(at?' at':''),data:{k:'i-'+i.id},'aria-pressed':String(at),onclick:()=>this.pick(i)},this.picture(k,i),h('b',{},i.name),h('span',{class:'st '+st},st==='on'?[icon('check'),'In use']:st==='own'?'Yours':st==='earn'?[icon('lock'),'Earned']:coins(i.price),pin?icon('pin'):null));
}
picture(k,i){
if(k==='cloth')return h('div',{class:'pic felt',css:'background-color:'+i.color});if(k==='rooms')return h('div',{class:'pic',css:`background-image:url(parts/${i.id}.jpg)`});
const key=k+i.id,c=this.pics.get(key),box=h('div',{class:'pic'});if(c)box.append(c);else if(!this.jobs.some(j=>j.key===key))this.jobs.push({key,k,id:i.id});box.dataset.pic=key;return box;
}
shoot(job){
const v=this.app.view,p=this.app.play,w=264,hh=job.k==='cues'?96:132;let c;
if(job.k==='balls'){const s=this.mini||(this.mini={state:new Uint8Array(16),r:p.sim.r,q:new Float32Array(64)}),l=[[1,-.062,.02],[8,0,-.02],[9,.062,.02],[0,.004,.052]];s.state.fill(0);for(const [id] of l){s.state[id]=1;s.q.set(Q.euler(-.32,id===9?-.3:id===1?.3:0,id===9?.25:0),id*4)}v.setBalls(job.id);c=v.photo(w,hh,{eye:[0,.17,.42],at:[0,.024,.012],up:[0,1,0],fov:.235},{sim:s,at:(i,o)=>{const q=l.find(b=>b[0]===i);o[0]=q[1];o[1]=R;o[2]=q[2]},paper:PAPER});v.setBalls(this.try.balls)}
else c=v.photo(w,hh,{eye:[0,.3,.5],at:[0,.2,0],up:[0,1,0],fov:.225},{cues:[{id:job.id,x:-1.0,y:.13,z:0,q:Q.mul(Q.axis(0,0,1,.07),Q.axis(1,0,0,1.2)),alpha:1,lit:.6}],paper:PAPER});
this.pics.set(job.key,c);const e=this.app.ui.screen.querySelector(`[data-pic="${job.key}"]`);if(e&&!e.childElementCount)e.append(c);
}
about(){
const a=this.app,s=a.save,d=s.data,k=this.tab,i=item(k,this.try[SPOT[k]]),st=this.state(k,i),short=i.price-d.coins,pin=d.pin===k+':'+i.id,B=(text,act,o={})=>button(text,act,{data:{k:'b-'+text.split(' ')[0]},...o});
return h('div',{class:'about'},h('h3',{},i.name),h('p',{},i.line),h('p',{class:'small'},st==='on'?'You are using it.':st==='own'?'Yours.':st==='earn'?`Not for sale. ${i.earned}.`:short>0?`${fmt(i.price)} coins. You need ${fmt(short)} more.`:`${fmt(i.price)} coins.`),
h('div',{class:'row'},k==='rooms'?B('Look around',()=>this.visit(),{icon:'eye'}):null,
st==='on'?h('button',{type:'button',class:'btn',disabled:true},icon('check'),h('span',{},'Equipped')):st==='own'?B('Equip',()=>this.equip(),{class:'main'}):st==='sale'?[short>0?null:B(`Buy for ${fmt(i.price)}`,()=>this.buy(),{class:'main',icon:'shop'}),B(pin?'Unpin':'Pin',()=>{d.pin=pin?null:k+':'+i.id;s.write();a.sound.play('tap');a.say(pin?'Not pinned any more.':`Pinned. ${short>0?fmt(short)+' coins to go.':'You can buy it now.'}`);this.draw()},{icon:'pin','aria-pressed':String(pin)})]:null));
}
tools(){
if(this.tab!=='cues')return null;const c=[['all','Whole cue'],['tip','Tip'],['inlay','Inlay'],['wrap','Wrap']],r=(ic,text,n)=>h('button',{type:'button',class:'round small','aria-label':text,title:text,data:{k:'r'+n},onclick:()=>{this.close='all';this.tilt=wrap(this.tilt+n*deg(15));this.app.sound.play('move');this.draw()}},icon(ic));
return h('div',{class:'row'},h('div',{class:'seg',role:'group','aria-label':'Look at'},c.map(([id,t])=>h('button',{type:'button',data:{k:'c-'+id},class:this.close===id?'on':'','aria-pressed':String(this.close===id),onclick:()=>{this.close=id;this.tilt=this.turn=0;this.app.sound.play('move');this.draw()}},t))),r('undo','Tilt to the left',1),r('redo','Tilt to the right',-1));
}
mix(){
const a=this.app,g=a.gear,t=this.try,diff=TABS.filter(([k,,s])=>g[s]!==t[s]);if(!diff.length)return h('p',{class:'mixing'},'Try things in any mix. Nothing is bought until you say so.');const all=diff.every(([k,,s])=>a.save.owns(k,t[s]));
return h('div',{class:'mixing'},h('span',{},'Trying: '+diff.map(([k,,s])=>item(k,t[s]).name).join(', ')),h('button',{type:'button',class:'btn',data:{k:'mine'},onclick:()=>{this.try={...a.gear};a.sound.play('back');this.show()}},'Back to mine'),all&&diff.length>1?h('button',{type:'button',class:'btn main',data:{k:'all'},onclick:()=>{for(const [k,,s] of diff)a.save.equip(k,t[s]);a.sound.play('good');a.say('Equipped.','good',2);this.draw()}},'Equip all'):null);
}
async show(fresh=false){this.draw(fresh);const a=this.app,want={...this.try};const ok=await a.dress(want,{thin:true});if(!ok&&a.stage===this&&this.try.room===want.room){this.try.room=a.worn.room;this.draw()}}
pick(i){
const k=this.tab;this.app.sound.play('click');this.try[SPOT[k]]=i.id;if(k==='cloth'){this.seen.add(i.id);if(this.seen.size===6&&!this.rolled){this.rolled=true;this.app.sound.play('creak');this.app.found(5,{from:this.app.ui.screen.querySelector('.tray')})}}this.show();
}
equip(){const a=this.app,k=this.tab;if(a.save.equip(k,this.try[SPOT[k]])){a.sound.play('good');a.say(`${item(k,this.try[SPOT[k]]).name}: equipped.`,'good',2);this.draw()}}
async buy(){
const a=this.app,s=a.save,k=this.tab,i=item(k,this.try[SPOT[k]]);if(this.busy)return;this.busy=true;
const ok=await a.ui.ask({title:`Buy ${i.name}?`,text:`${fmt(i.price)} coins. You have ${fmt(s.data.coins)}, so ${fmt(s.data.coins-i.price)} are left.`,buttons:[['Buy',true,'main'],['Not now',false]]});this.busy=false;if(!ok)return;const r=s.buy(k,i.id);
if(r==='ok'){a.sound.play('cash');a.say(`${i.name} is yours.`,'good')}else{a.sound.play('no');a.say(r==='owned'?'You already have it.':r==='poor'?'Not enough coins.':'That is not for sale.','foul')}this.draw();const e=a.ui.screen.querySelector('[data-k="b-Equip"]');if(e&&a.ui.byKeys)e.focus();
}
visit(){const a=this.app;a.sound.play('click');a.enter(new Visit(a,this));a.stage.open()}
again(){const a=this.app;a.enter(this);this.draw()}
sets(){
const a=this.app,s=a.save;return h('div',{class:'goods scroll sets',role:'tabpanel'},h('p',{class:'small'},'Keep three complete sets: balls, cue, cloth and room.'),s.data.sets.map((l,n)=>h('div',{class:'set'},h('input',{type:'text',maxlength:18,value:l.name,data:{k:'n'+n},'aria-label':'Name of set '+(n+1),onchange:e=>{l.name=e.target.value.trim().slice(0,18)||'Loadout '+(n+1);e.target.value=l.name;s.write()}}),
h('p',{class:'small'},l.gear?TABS.map(([k,,g])=>item(k,l.gear[g]).name).join(' · '):'Empty'),h('div',{class:'row'},button(l.gear?'Replace':'Keep what I use',()=>{s.storeSet(n);a.sound.play('tap');a.say(`${l.name}: saved.`,'good',2);this.draw()},{data:{k:'s'+n}}),l.gear?button('Use this set',()=>{if(s.wearSet(n)){this.try={...a.gear};a.sound.play('good');this.show()}},{class:'main',data:{k:'g'+n}}):null))));
}
area(){const s=this.app.ui.screen,e=s.querySelector('.shelf'),b=s.querySelector('.under'),r=e&&e.getBoundingClientRect(),u=b&&b.getBoundingClientRect();if(!r||!r.width)return [0,0,0,0];const low=r.top>innerHeight*.3;return low?[0,54,0,innerHeight-r.top]:[0,54,innerWidth-r.left,u&&this.tab!=='rooms'?innerHeight-u.top:0]}
update(dt){
this.t+=dt;if(this.jobs.length)this.shoot(this.jobs.shift());const s=this.app.play.sim,list=this.tab==='balls'?SHOW:GAME,k=1-Math.exp(-4.5*dt);
for(const [i,x,z] of list){const dx=(x-s.x[i])*k,dz=(z-s.z[i])*k,l=Math.hypot(dx,dz);if(l>1e-5){s.x[i]+=dx;s.z[i]+=dz;const q=Q.mul(Q.axis(dz,0,-dx,l/R),[...s.q.subarray(i*4,i*4+4)]);s.q.set(q,i*4);this.away=1}else if(this.tab==='balls'){const w=Q.mul(Q.axis(0,1,0,this.t*.5+i*1.1),this.base[i]);s.q.set(Q.blend([...s.q.subarray(i*4,i*4+4)],w,Math.min(1,k*1.4)),i*4)}}
this.app.play.tick.sync();this.poseCue(dt);if(!this.held&&this.app.cam.motion)this.yaw+=dt*(this.tab==='rooms'?.07:0);
const straight=this.tab==='cues'&&this.mine&&Math.abs(Q.spin(this.pose.q,[1,0,0])[1])>Math.cos(deg(5));this.straight=straight?this.straight+dt:0;if(this.straight>2&&!this.level){this.level={t:0};this.app.sound.play('bubbles')}if(this.level){this.level.t+=dt;if(this.level.t>1.5&&!this.level.done){this.level.done=true;this.app.sound.play('ding');this.app.found(4)}if(!straight&&this.level.t>2.5)this.level=null}
}
poseCue(dt){
const p=this.pose,on=this.tab==='cues',a=Math.abs(Math.sin(this.tilt)),k=1-Math.exp(-6*dt);this.roll=(this.roll||0)+(on&&this.close!=='tip'&&this.app.cam.motion?dt*.55:0);const near=this.close!=='all',m=on?[0,mix(.34,.2,a),mix(.5,1.02,a)]:this.tab==='balls'?[.06,.0112,-.3]:[-.25,.0112,-.5];
const q=on?Q.mul(Q.mul(Q.axis(0,1,0,this.turn+(near?0:Math.sin(this.t*.35)*.12)),Q.axis(0,0,1,this.tilt)),Q.axis(1,0,0,this.roll)):Q.mul(Q.axis(0,1,0,this.tab==='balls'?.04:.06),Q.axis(0,0,1,.0057));for(let i=0;i<3;i++)p.m[i]=mix(p.m[i],m[i],k);p.q=Q.blend(p.q,q,this.held?1-Math.exp(-20*dt):k);
}
along(x){const d=Q.spin(this.pose.q,[1,0,0]),p=this.pose.m;return [p[0]+d[0]*(x-.735),p[1]+d[1]*(x-.735),p[2]+d[2]*(x-.735)]}
goal(){
const c=this.app.cam,y=this.yaw,sway=c.motion&&!this.held?Math.sin(this.t*.21)*.1:0,z=this.zoom,P=this.pitch;
if(this.tab==='cues'){if(this.level)return {t:this.along(0),yaw:.25,pitch:.18,dist:.42,fov:deg(30)};const q=CLOSE[this.close];if(q)return {t:this.along(q[0]),yaw:.12,pitch:.22,dist:q[1]*1.5/z,fov:deg(34)};const e=[this.along(-.06),this.along(1.53)],g=c.fit(0,.12,deg(36),[...e,...e.map(p=>[p[0],p[1]+.12,p[2]])]);g.dist=Math.max(1.1,g.dist)/z;return g}
if(this.tab==='balls'){const g=c.fit(y+sway,clamp(.5+P,.1,1.45),deg(32),SHOW.map(b=>[b[1],R,b[2]]).flatMap(b=>[[b[0]-.03,b[1]-.02,b[2]+.02],[b[0]+.03,b[1]+.04,b[2]-.02]]),[0,0,0],1.1);g.dist/=z;return g}
if(this.tab==='rooms')return {t:[0,.22,0],yaw:y+.3,pitch:clamp(.13+P,-.1,1.1),dist:2.5/z,fov:deg(50)};
const g=c.fit(.3+y+sway,clamp(.52+P,.12,1.45),deg(34));g.dist/=z;return g;
}
speed(){return this.held?14:3.2}
scene(){
const p=this.app.play,v=this.app.view,d=Q.spin(this.pose.q,[1,0,0]),t=this.along(0);if(this.tab==='cloth'){const f=v.flats,g=v.guide,w=Math.max(.0022,(v.thin||0)*1.8),a=[-.62,.12],b=[.3,.02],u=[(b[0]-a[0]),(b[1]-a[1])],l=Math.hypot(...u),e=[u[0]/l,u[1]/l],c=[b[0]-e[0]*2*R,b[1]-e[1]*2*R];f.line(a[0]+e[0]*R*1.2,a[1]+e[1]*R*1.2,c[0]-e[0]*R,c[1]-e[1]*R,w,g,.85);f.ring(c[0],c[1],R,w,g,.95);f.disc(c[0],c[1],.0042,MINT,.95);f.line(b[0]+e[0]*R*1.2,b[1]+e[1]*R*1.2,b[0]+e[0]*.24,b[1]+e[1]*.24,w,g,.85)}
return {sim:p.sim,at:(i,o)=>p.tick.at(i,o),noLamp:this.tab==='cues',cues:[{id:this.try.cue,x:t[0],y:t[1],z:t[2],q:this.pose.q,dx:-d[0],dy:-d[1],dz:-d[2],alpha:1,lit:this.tab==='cues'?.5:0}],solid:q=>this.solid(q)};
}
solid(v){
const l=this.level;if(!l)return;const t=this.along(0),a=clamp(l.t*3,0,1),off=.017*Math.exp(-l.t*2.2)*Math.cos(l.t*9),q=[0,0,0,1],k=a*(2-a),b=o=>[t[0]+o[0]*k,t[1]+.0085+o[1]*k,t[2]+o[2]*k];
v.thing('level',()=>v.build(m=>{m.use('#f0b429',{r:.35});m.box(0,-.0075,0,.075,.015,.013,{bevel:.0015});m.use('#20242b',{r:.5});for(const s of [-1,1])m.box(s*.036,-.0079,0,.005,.0158,.0138,{bevel:.001})}),...b([0,0,0]),q,k);
v.thing('tube',()=>v.build(m=>{m.use('#b8ff7a',{r:.1,g:.8});m.in(()=>m.rod([-.02,0,0],[.02,0,0],.0044,.0044,{sides:14}),0,.0052,.0035);m.use('#16311a',{r:.6});for(const x of [-.0065,.0065])m.in(()=>m.ring(0,0,0,.0046,.0004,{sides:16,tube:5,rz:Math.PI/2}),x,.0052,.0035)}),...b([0,0,0]),q,k);
v.thing('bubble',()=>v.build(m=>{m.use('#fdfff2',{r:.05,g:1.2});m.ball(0,0,0,.0054,.0026,.0026,{sides:12})}),...b([off,.0074,.0058]),q,k);
}
down(p){this.held={x:p.x,y:p.y,yaw:this.yaw,pitch:this.pitch,tilt:this.tilt,turn:this.turn};this.app.canvas.style.cursor='grabbing'}
drag(p){const a=this.held;if(!a)return;const x=p.x-a.x,y=p.y-a.y;if(this.tab==='cues'){if(Math.hypot(x,y)<5)return;if(this.close!=='all'){this.close='all';this.draw()}if(!a.way)a.way=Math.abs(y)>Math.abs(x)*.8?'tilt':'turn';if(a.way==='tilt')this.tilt=wrap(a.tilt-y*.0085*(a.x<this.middle()?-1:1));else this.turn=clamp(a.turn+x*.008,-1.2,1.2)}else{this.yaw=a.yaw-x*.006;this.pitch=clamp(a.pitch+y*.004,-.5,.95)}}
middle(){const a=this.area();return a[0]+(innerWidth-a[0]-a[2])/2}
up(){this.held=null;this.app.canvas.style.cursor=''}
drop(){this.up()}
hover(){this.app.canvas.style.cursor='grab'}
wheel(dy){this.zoom=clamp(this.zoom*Math.exp(-dy*.0012),.7,2.6)}
}
return {Shop}});
def('book.js',()=>{
class Book{}
return {Book}});
def('twists.js',()=>{
const {CRAZY}=$('data.js');
const {random,clamp,TAU}=$('math.js');
const {POCKETS,RAILS,HX,HZ,R,free,nearestFree}=$('table.js');
const {STILL,MOVING,FALLING,timeTo}=$('physics.js');
const {facts}=$('rules.js');
const TWISTS=[
{id:'portal',name:'Portal Pair',icon:'◎',rule:'Roll into one ring, come out of the other. Same speed, new direction.'},
{id:'pinball',name:'Pinball Night',icon:'●',rule:'Three rubber posts kick balls away. Each pays +25 once per shot.'},
{id:'ice',name:'Ice Rink',icon:'❄',rule:'Balls glide on the frozen strip. Normal cloth starts again at its edge.'},
{id:'boost',name:'Boost Rail',icon:'»',rule:'The lit cushion kicks hard for the first two touches of each shot.'},
{id:'planet',name:'Tiny Planet',icon:'☽',rule:'A little moon bends the path of moving balls near it for two seconds.'},
{id:'train',name:'Rush Hour',icon:'▤',rule:'A toy train crosses the middle once, right after you shoot.'},
{id:'big',name:'Big Trouble',icon:'⬤',rule:'The cue ball is twice as wide. If its middle crosses a pocket mouth, it counts as a scratch.'},
{id:'shuffle',name:'Pocket Shuffle',icon:'✕',rule:'Two pockets are closed. After every pot, two others close.'}
];
const twist=id=>TWISTS.find(t=>t.id===id);
const PORTAL=.046,POST=.023,ICE_GRIP=.1,TRAIN={half:.034,long:.2,speed:.6,start:.45,end:1.02},PLANET={range:.46,time:2,pull:1.5};
class Fx{
constructor(id,data){this.id=id;this.d=data;this.t=0;this.live=false;this.cool=new Float64Array(16);this.trips=new Uint8Array(16);this.posts=[0,0,0];this.charges=2;this.train=-TRAIN.end;this.pushed=new Uint8Array(16);this.events=[];this.used=false;
this.closed=id==='shuffle'?POCKETS.map((_,i)=>data.closed.includes(i)):null;this.walls=id==='shuffle'?data.closed.map(plug):null}
copy(){const f=new Fx(this.id,this.d);f.t=this.t;f.live=this.live;f.cool.set(this.cool);f.trips.set(this.trips);f.posts=[...this.posts];f.charges=this.charges;f.train=this.train;f.pushed.set(this.pushed);return f}
reset(){this.t=0;this.live=false;this.cool.fill(0);this.trips.fill(0);this.posts=[0,0,0];this.charges=2;this.train=-TRAIN.end;this.pushed.fill(0);this.events=[];this.used=false}
struck(){this.reset();this.live=true;this.used=this.id==='big'||this.id==='shuffle'}
say(type,t,o){this.used=true;this.events.push({type,t,...o})}
free(x,z,r){return this.id==='pinball'?this.d.p.every(p=>Math.hypot(p.x-x,p.z-z)>POST+r+.002):this.id==='portal'?this.d.p.every(p=>Math.hypot(p.x-x,p.z-z)>PORTAL+.004):true}
get trainOn(){return this.id==='train'&&this.live&&this.t>=TRAIN.start&&this.train<TRAIN.end}
busy(){return this.id==='train'&&this.live&&this.train<TRAIN.end}
grip(x,z){if(this.id!=='ice')return 1;const d=this.d;if(Math.abs(x-d.x)>=d.hx||Math.abs(z-d.z)>=d.hz)return 1;this.used=true;return ICE_GRIP}
before(sim,dt){
this.t+=dt;if(!this.live)return;
if(this.id==='planet'&&this.t<PLANET.time){const p=this.d;for(let i=0;i<16;i++)if(sim.state[i]===MOVING){const dx=p.x-sim.x[i],dz=p.z-sim.z[i],q=Math.hypot(dx,dz);if(q>PLANET.range||q<1e-4)continue;this.used=true;const a=PLANET.pull*(1-q/PLANET.range)*Math.min(1,q/.05)*Math.min(1,(PLANET.time-this.t)*4);sim.vx[i]+=dx/q*a*dt;sim.vz[i]+=dz/q*a*dt}}
if(this.trainOn)for(let i=0;i<16;i++)if(sim.state[i]===STILL&&Math.abs(sim.x[i])<TRAIN.half+sim.r[i]&&sim.z[i]-this.train>0&&sim.z[i]-this.train<TRAIN.long/2+sim.r[i]+TRAIN.speed*dt*2){sim.state[i]=MOVING;sim.calm[i]=0}
for(let i=0;i<16;i++)if(this.cool[i]>0)this.cool[i]-=dt;
}
move(t){if(this.trainOn)this.train+=TRAIN.speed*t}
after(sim){
for(let i=0;i<16;i++)if(sim.state[i]===MOVING){const v=Math.hypot(sim.vx[i],sim.vz[i]);if(v>CRAZY.speedCap&&i){sim.vx[i]*=CRAZY.speedCap/v;sim.vz[i]*=CRAZY.speedCap/v}}
if(this.trainOn)for(let i=0;i<16;i++)if(sim.on(i)){const r=sim.wall[i],dz=sim.z[i]-this.train,ox=TRAIN.half+r-Math.abs(sim.x[i]),oz=TRAIN.long/2+r-Math.abs(dz);if(ox>1e-4&&oz>1e-4&&ox<oz&&ox<.02)sim.x[i]+=Math.sign(sim.x[i]||1)*Math.min(ox,.002)}
}
next(sim,i,limit){
const x=sim.x[i],z=sim.z[i],vx=sim.vx[i],vz=sim.vz[i],d=this.d;let best=limit,e=null;
if(this.id==='portal'&&this.cool[i]<=0)for(let k=0;k<2;k++){const p=d.p[k],t=timeTo(x-p.x,z-p.z,vx,vz,PORTAL);if(t<best){best=t;e={t,what:'portal',k}}}
if(this.id==='pinball')for(let k=0;k<3;k++){const p=d.p[k],t=timeTo(x-p.x,z-p.z,vx,vz,POST+sim.r[i]*.98);if(t<best){best=t;e={t,what:'post',k}}}
if(this.trainOn){const w=TRAIN.half+sim.wall[i],l=TRAIN.long/2+sim.wall[i],px=x,pz=z-this.train,ux=vx,uz=vz-TRAIN.speed;
if(Math.abs(px)<w&&Math.abs(pz)<l){const ox=w-Math.abs(px),oz=l-Math.abs(pz),n=ox<oz?[Math.sign(px)||1,0]:[0,Math.sign(pz)||1];if(ux*n[0]+uz*n[1]<-1e-6){best=0;e={t:0,what:'train',n}}}
else{let a=0,b=best,n=null;for(const [p,u,h,k] of [[px,ux,w,0],[pz,uz,l,1]]){if(Math.abs(u)<1e-9){if(Math.abs(p)>=h){a=1e9;break}continue}let t0=(-h-p)/u,t1=(h-p)/u;const s=u>0?-1:1;if(t0>t1)[t0,t1]=[t1,t0];if(t0>a){a=t0;n=k?[0,s]:[s,0]}b=Math.min(b,t1)}if(n&&a<b&&a<best){best=a;e={t:a,what:'train',n}}}}
if(this.id==='big'&&i===0&&sim.r[0]>R*1.5)for(let k=0;k<6;k++){const p=POCKETS[k],s=(x-p.mx)*p.ax+(z-p.mz)*p.az,u=vx*p.ax+vz*p.az;if(u<=0||s>.02)continue;const t=Math.max(0,-s/u),side=Math.abs(-(x+vx*t-p.mx)*p.az+(z+vz*t-p.mz)*p.ax);if(t<best&&side<p.mouth/2){best=t;e={t,what:'mouth',k}}}
return e;
}
hit(sim,i,e,now){
if(e.what==='portal'){
const from=this.d.p[e.k],to=this.d.p[1-e.k],a=this.d.turn*(e.k?-1:1),c=Math.cos(a),s=Math.sin(a),vx=sim.vx[i],vz=sim.vz[i],wx=sim.wx[i],wz=sim.wz[i];
for(let j=0;j<16;j++)if(j!==i&&sim.on(j)&&Math.hypot(sim.x[j]-to.x,sim.z[j]-to.z)<2*Math.sqrt(sim.r[i]*sim.r[j])+.002){this.cool[i]=.12;this.say('blocked',now,{ball:i,k:e.k});return}
sim.x[i]=to.x;sim.z[i]=to.z;sim.vx[i]=vx*c-vz*s;sim.vz[i]=vx*s+vz*c;sim.wx[i]=wx*c-wz*s;sim.wz[i]=wx*s+wz*c;this.cool[i]=.4;this.trips[i]++;sim.jumped=true;sim.note('portal',now,i,e.k,Math.hypot(vx,vz));this.say('portal',now,{ball:i,k:e.k,from,to});
}else if(e.what==='post'){
const p=this.d.p[e.k],dx=sim.x[i]-p.x,dz=sim.z[i]-p.z,l=Math.hypot(dx,dz)||1,nx=dx/l,nz=dz/l,vn=sim.vx[i]*nx+sim.vz[i]*nz,out=Math.min(CRAZY.speedCap*.8,Math.max(-vn*1.15,1.5));
sim.vx[i]+=nx*(out-vn);sim.vz[i]+=nz*(out-vn);const first=!this.posts[e.k];this.posts[e.k]++;sim.note('post',now,i,e.k,out);this.say('post',now,{ball:i,k:e.k,first});
}else if(e.what==='train'){
const [nx,nz]=e.n,un=sim.vx[i]*nx+(sim.vz[i]-TRAIN.speed)*nz,out=Math.max(.25,-un*.75);sim.vx[i]+=nx*(out-un);sim.vz[i]+=nz*(out-un);if(!this.pushed[i])this.say('train',now,{ball:i});this.pushed[i]=1;sim.note('train',now,i,0,out);
}else if(e.what==='mouth'){sim.state[i]=FALLING;sim.hole[i]=e.k;sim.vy[i]=0;sim.note('pot',now,i,e.k,Math.hypot(sim.vx[i],sim.vz[i]))}
}
wall(sim,i,w,now){
if(this.id!=='boost'||w.jaw>=0||w.rail!==this.d.rail||this.charges<=0)return null;this.charges--;this.say('boost',now,{ball:i,left:this.charges,x:sim.x[i],z:sim.z[i]});return (e,v)=>Math.min(CRAZY.speedCap/Math.max(v,.01),Math.max(e*1.75,1.6/Math.max(v,.2)));
}
}
function plug(k){
const p=POCKETS[k],m=p.mouth/2+.004,back=p.side?.004:.012;return {ax:p.mx+p.az*m+p.ax*back,az:p.mz-p.ax*m+p.az*back,tx:-p.az,tz:p.ax,nx:-p.ax,nz:-p.az,len:m*2,rail:-1,jaw:-1,plug:k};
}
function spots(sim,rnd,n,{apart=.35,edge=.13,clear=.02}={}){
const out=[];for(let tries=0;tries<4000&&out.length<n;tries++){
const loose=tries>1500?.5:1,x=rnd.range(-HX+edge,HX-edge),z=rnd.range(-HZ+edge,HZ-edge);if(out.some(o=>Math.hypot(o.x-x,o.z-z)<apart*loose))continue;if(POCKETS.some(p=>Math.hypot(p.mx-x,p.mz-z)<.2*loose))continue;
let ok=true;for(let i=0;i<16&&ok;i++)if(sim.on(i)&&Math.hypot(sim.x[i]-x,sim.z[i]-z)<R*2+clear)ok=false;if(ok)out.push({x,z});
}
while(out.length<n)out.push({x:(out.length-1)*.4,z:.3});return out;
}
function setTwist(sim,id,seed,opt={}){
clearTwist(sim);const d=twistData(sim,id,seed,opt);sim.fx=new Fx(id,d);
if(id==='big'){const big=2*R,ok=free(sim,sim.x[0],sim.z[0],{r:big});if(sim.on(0)){sim.size(0,big);if(!ok){const [x,z]=nearestFree(sim,sim.x[0],sim.z[0],{r:big});sim.put(0,x,z);sim.y[0]=big}}else sim.size(0,big)}
return sim.fx;
}
function twistData(sim,id,seed,opt={}){
const rnd=random(seed);let d={};
if(id==='portal'){const p=spots(sim,rnd,2,{apart:.7});d={p,turn:(rnd()<.5?-1:1)*rnd.pick([60,90,120])*Math.PI/180}}
else if(id==='pinball')d={p:spots(sim,rnd,3,{apart:.38,edge:.16,clear:.03})};
else if(id==='ice')d=rnd()<.5?{x:rnd.range(-.3,.35),z:0,hx:.2,hz:HZ}:{x:0,z:rnd.range(-.2,.2),hx:HX*.86,hz:.15};
else if(id==='boost')d={rail:rnd.int(6)};
else if(id==='planet')d=spots(sim,rnd,1,{edge:.3,clear:-.02})[0];
else if(id==='shuffle')d={closed:closePair(rnd,opt.avoid)};
return d;
}
function closePair(rnd,avoid=[]){const pairs=[[0,3],[2,5],[1,4],[0,1],[2,1],[3,4],[5,4],[0,5],[2,3]].filter(p=>p.join()!==avoid.join());return rnd.pick(pairs)}
function clearTwist(sim){sim.fx=null;if(sim.r[0]!==R){sim.size(0,R);if(sim.on(0))sim.y[0]=R}}
class CrazyRun{
constructor(o={}){Object.assign(this,{id:'c'+Date.now().toString(36),seed:1,shot:0,score:0,twist:null,twistSeed:0,until:0,offer:null,last:null,bag:[],down:[],over:false,cleared:false,hand:true,best:0,combo:0,pots:0,seen:[]},o);if(!o.bag)this.ask()}
get left(){return CRAZY.shots-this.shot}
draw(){                                                               // a shuffled bag: everything comes once before anything repeats
if(!this.bag.length){const rnd=random((this.seed^(this.shot+1)*7919)>>>0);this.bag=rnd.shuffle(TWISTS.map(t=>t.id));if(this.bag[this.bag.length-1]===this.last)this.bag.unshift(this.bag.pop())}
return this.bag.pop();
}
ask(){const a=this.draw();let b=this.draw();if(b===a)b=this.draw();if(a===this.twist){this.bag.unshift(a);this.offer=[b,this.draw()]}else if(b===this.twist){this.bag.unshift(b);this.offer=[a,this.draw()]}else this.offer=[a,b];if(this.offer[0]===this.offer[1])this.offer[1]=TWISTS.map(t=>t.id).find(t=>!this.offer.includes(t))}
seedFor(id){return (this.seed*31+this.shot*977+TWISTS.findIndex(t=>t.id===id)*131)>>>0}
choose(id){this.twist=this.last=id;if(!this.seen.includes(id))this.seen.push(id);this.twistSeed=this.seedFor(id);this.until=this.shot+CRAZY.every;this.offer=null}
judge(log,fx){
const f=facts(log),lines=[];let mult=0,got=0;for(const q of f.pots){mult=Math.min(CRAZY.mostCombo,mult+1);let v=CRAZY.ball*mult;lines.push({text:`Ball ${q.ball}`+(mult>1?` ×${mult}`:''),points:v});if(q.rails.length){v+=CRAZY.bank;lines.push({text:'Bank',points:CRAZY.bank})}got+=v;this.down.push(q.ball)}
for(const n of fx?fx.posts:[])if(n){got+=CRAZY.post;lines.push({text:'Post',points:CRAZY.post})}
this.shot++;this.combo=f.pots.length;this.pots+=f.pots.length;this.score+=got;this.hand=false;
if(f.scratch){const lose=Math.min(this.score,CRAZY.scratch);this.score-=lose;lines.push({text:'Scratch',points:-lose});this.hand=true}
this.cleared=this.down.length>=15;if(this.cleared&&this.left>0){const v=this.left*CRAZY.shotLeft;this.score+=v;lines.push({text:`${this.left} ${this.left===1?'shot':'shots'} left`,points:v})}
this.over=this.cleared||this.left<=0;if(!this.over&&this.shot>=this.until)this.ask();
return {facts:f,lines,got,scratch:f.scratch,line:f.pots.length?`${f.pots.length===1?'One ball':f.pots.length+' balls'}${f.pots.length>1?`, combo ×${Math.min(5,f.pots.length)}`:''}. +${got}`:f.scratch?'Scratch. Ball in hand.':got?`+${got}`:'Nothing dropped.'};
}
save(){return JSON.parse(JSON.stringify(this))}
}
return {CrazyRun,Fx,ICE_GRIP,PLANET,PORTAL,POST,TRAIN,TWISTS,clearTwist,closePair,plug,setTwist,twist,twistData}});
def('fxview.js',()=>{
const {POCKETS,RAILS,HX,HZ}=$('table.js');
const {TRAIN,PLANET,PORTAL,plug}=$('twists.js');
const {RAIL_TOP}=$('model.js');
const {Q,clamp,mix,smooth,TAU}=$('math.js');
const ONE=[111,232,255],TWO=[186,140,255],GOLD=[255,205,96],MINT=[127,227,196],POST_C=[[255,205,96],[111,232,255],[186,140,255]],WIDE=TRAIN.half;
const svg=s=>`<svg viewBox="0 0 64 64" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s}</svg>`;
const ART={
portal:svg('<circle cx="17" cy="42" r="12"/><circle cx="47" cy="20" r="12" stroke="#ba8cff"/><path d="M17 42h.1M47 20h.1" stroke-width="8"/>'),pinball:svg('<circle cx="32" cy="16" r="9"/><circle cx="15" cy="45" r="9" stroke="#ffcd60"/><circle cx="49" cy="45" r="9" stroke="#ba8cff"/><path d="m32 30 4 6-8 2 4 6" stroke-width="3"/>'),
ice:svg('<path d="M32 6v52M9.500 19l45 26M54.500 19l-45 26M25 10l7 7 7-7M25 54l7-7 7 7"/>'),boost:svg('<path d="m10 16 16 16-16 16M30 16l16 16-16 16" stroke="#ffcd60"/><path d="M56 10v44"/>'),
planet:svg('<circle cx="32" cy="32" r="11"/><ellipse cx="32" cy="32" rx="27" ry="10" transform="rotate(-24 32 32)" stroke-width="3"/>'),train:svg('<path d="M12 44V22h16v22M28 28h20v16H12M42 28V18h6"/><circle cx="19" cy="48" r="4.500"/><circle cx="41" cy="48" r="4.500"/>'),
big:svg('<circle cx="36" cy="32" r="22"/><circle cx="8" cy="46" r="5" stroke="#ffcd60"/><path d="M26 22a14 14 0 0 1 8-6" stroke-width="3"/>'),shuffle:svg('<path d="M14 14l12 12M26 14 14 26M38 38l12 12M50 38 38 50"/><circle cx="46" cy="18" r="9"/><circle cx="18" cy="46" r="9"/>')
};
const post=m=>{m.use('#1a2036',{r:.4});m.lathe([[.0245,0],[.0245,.005],[.019,.008]],{sides:22});m.use('#20263c',{r:.6});m.lathe([[.019,.007],[.019,.014]],{sides:22});m.use('#e8e2d0',{r:.42});m.lathe([[.0185,.013],[.0225,.018],[.0235,.027],[.0225,.036],[.0185,.041]],{sides:24});m.use('#c9993f',{r:.25,m:1});m.lathe([[.0185,.04],[.02,.043],[.0185,.046]],{sides:22})};
const postCap=m=>{m.use('#ffffff',{r:.3,g:1});m.lathe([[.0178,.0455],[.0165,.052],[.011,.0565],[0,.0585]],{sides:22})};
const moon=m=>{m.use('#c9c6bd',{r:.95});m.ball(0,0,0,.034,.034,.034,{sides:26,rows:18});m.use('#8f8c86',{r:1});for(const [a,b,r] of [[.4,.5,.012],[1.9,.2,.009],[3.1,.7,.011],[4.4,-.2,.013],[5.3,.6,.008],[2.6,-.6,.01],[.9,-.5,.009]]){const c=Math.cos(b),p=[Math.cos(a)*c*.0252,Math.sin(b)*.0252,Math.sin(a)*c*.0252];m.ball(...p,r,r,r,{sides:12,rows:8})}};
const train=m=>{
m.use('#1b2030',{r:.5});m.box(0,.0085,0,.044,.012,TRAIN.long-.012,{bevel:.002});m.use('#0c1020',{r:.5});for(const z of [-.082,-.05,.008,.04,.072])for(const x of [-1,1]){m.rod([x*.0215,.0105,z],[x*.0275,.0105,z],.0105,.0105,{sides:14})}
m.use('#0f7c74',{r:.25});m.rod([0,.0375,-.002],[0,.0375,.088],.0185,.0185,{sides:18});m.box(0,.02,-.018,.052,.047,.036,{bevel:.003});m.use('#c9993f',{r:.25,m:1});m.box(0,.067,-.018,.06,.005,.044,{bevel:.002});for(const z of [.02,.045,.07])m.ring(0,.0375,z,.0188,.0013,{rx:Math.PI/2,sides:20,tube:5});m.rod([0,.053,.07],[0,.083,.07],.006,.0095,{sides:14});m.rod([0,.054,.035],[0,.066,.035],.0075,.006,{sides:12});
m.use('#101423',{r:.4});m.rod([0,.0375,.088],[0,.0375,.0925],.0165,.0165,{sides:18});m.use('#ffeec0',{g:3.2});m.rod([0,.0375,.092],[0,.0375,.095],.0062,.0062,{sides:12});m.use('#ffe2a4',{g:1.6});for(const x of [-1,1])m.box(x*.0262,.042,-.018,.0012,.014,.02);
m.use('#b3262f',{r:.4});m.prism([[-.026,.086],[.026,.086],[.012,.1],[-.012,.1]],.004,.016);m.use('#24386e',{r:.35});m.box(0,.02,-.069,.052,.02,.052,{bevel:.002});m.use('#c9993f',{r:.3,m:1});m.box(0,.038,-.069,.056,.0035,.056);m.use('#0b0b0e',{r:.06});m.ball(0,.0545,-.069,.0175,.0175,.0175,{sides:18});m.use('#f3ead6',{r:.3});m.in(()=>m.lathe([[.0078,.0167],[0,.0178]],{sides:14}),0,.0545,-.069);
};
const signal=m=>{m.use('#d8dce2',{r:.4,m:.6});m.rod([0,0,0],[0,.078,0],.0026,.0026,{sides:8});m.use('#f3f0e6',{r:.5});for(const a of [.7,-.7])m.in(()=>m.box(0,-.0025,.0025,.05,.005,.002),0,.074,0,0,0,a);m.use('#15181f',{r:.5});m.box(0,.05,.0015,.036,.013,.006,{bevel:.002})},bulb=m=>{m.use('#ff2a2a',{g:3});m.ball(0,0,0,.0046,.0046,.0046,{sides:10})};
const bumper=p=>m=>{const w=p.mouth+.006;m.use('#c9993f',{r:.24,m:1});m.box(0,0,.011,w,.044,.018,{bevel:.004});m.use('#7a1f28',{r:.7});m.box(0,.008,.0015,w-.01,.024,.004,{bevel:.0018});
m.in(()=>{m.use('#c9993f',{r:.26,m:1});m.lathe([[.0655,RAIL_TOP+.001],[.0655,RAIL_TOP+.006],[.061,RAIL_TOP+.0085],[0,RAIL_TOP+.0095]],{sides:36});m.use('#241606',{r:.6});for(const a of [.785,-.785])m.in(()=>m.box(0,RAIL_TOP+.0092,0,.062,.0016,.011,{bevel:.0006}),0,0,0,0,a,0)},0,0,p.side?p.r+.006:.095-.0635+.03);
};
class TwistLook{
constructor(){this.hot=[0,0,0];this.kick=0;this.warp=[0,0]}
clear(){this.hot=[0,0,0];this.kick=0;this.warp=[0,0]}
note(e){if(e.type==='post')this.hot[e.k]=1;else if(e.type==='boost')this.kick=1;else if(e.type==='portal')this.warp=[1,1]}
step(dt){for(let i=0;i<3;i++)this.hot[i]*=Math.exp(-4.5*dt);this.kick*=Math.exp(-4*dt);for(let i=0;i<2;i++)this.warp[i]*=Math.exp(-3*dt)}
flats(v,fx,t,k=1){
if(!fx||k<=0)return;const f=v.flats,d=fx.d,id=fx.id;
if(id==='portal')d.p.forEach((p,i)=>{const c=i?TWO:ONE,w=this.warp[i],r=PORTAL;f.glow(p.x,p.z,.17+w*.08,c,(.7+w*.3)*k,{hole:r});f.disc(p.x,p.z,r,[5,7,17],.95*k,{soft:.004});for(let j=0;j<3;j++){const q=(t*.55+j/3)%1;f.ring(p.x,p.z,r*(1-q)+.002,.0022,c,(q*.75)*k,{dashes:7,turn:t*2+j*2,list:'add'})}f.ring(p.x,p.z,r,.0055+w*.003,c,k);f.ring(p.x,p.z,r+.011,.0016,c,.55*k,{dashes:12,turn:-t})});
else if(id==='pinball')d.p.forEach((p,i)=>{const h=this.hot[i],used=fx.posts[i]>0;f.shadow(p.x,p.z,.021,.8*k,0);f.glow(p.x,p.z,.1+h*.16,POST_C[i],(.34+h*.9+(used?0:.1*Math.sin(t*3+i)))*k);f.ring(p.x,p.z,.034+h*.02,.0018,POST_C[i],(used?.35:.8)*k,{dashes:used?9:0,turn:t*.5})});
else if(id==='ice'){f.ice(d.x,d.z,d.hx,d.hz,[178,222,248],.94*k);const z0=Math.max(-HZ,d.z-d.hz),z1=Math.min(HZ,d.z+d.hz);for(const s of [-1,1])f.line(d.x+s*d.hx,z0,d.x+s*d.hx,z1,.003,[232,248,255],.8*k);if(d.hz<HZ-.01)for(const s of [-1,1])f.line(d.x-d.hx,d.z+s*d.hz,d.x+d.hx,d.z+s*d.hz,.003,[232,248,255],.8*k)}
else if(id==='boost'){
const r=RAILS[d.rail],on=fx.charges>0,o=(a,b)=>[r.px+r.nx*b+r.tx*a,r.pz+r.nz*b+r.tz*a],[x1,z1]=o(.02,.028),[x2,z2]=o(r.l-.02,.028),[a1,b1]=o(0,-.028),[a2,b2]=o(r.l,-.028),c=on?GOLD:[120,110,90];f.arrows(x1,z1,x2,z2,.034,c,(on?.75:.16)*k,{size:.05,speed:on?2.4:0});
f.line(a1,b1,a2,b2,.022,c,(on?.62+.18*Math.sin(t*5):.2)*k+this.kick*.6,{y:RAIL_TOP+.0012});f.glow((x1+x2)/2,(z1+z2)/2,.42,GOLD,(on?.22:0)*k+this.kick*.6);for(let i=0;i<2;i++){const [x,z]=o(r.l/2+(i-.5)*.05,-.104);f.disc(x,z,.011,i<fx.charges?GOLD:[44,40,38],k,{y:RAIL_TOP+.002});f.ring(x,z,.013,.0024,[250,238,210],.9*k,{y:RAIL_TOP+.002})}
}else if(id==='planet'){const left=fx.live?clamp((PLANET.time-fx.t)*2,0,1):1,q=(.3+.7*left)*k;f.ring(d.x,d.z,PLANET.range,.0024,[214,220,240],.75*q,{dashes:40,turn:t*.12});for(let j=0;j<4;j++){const a=(t*.3+j/4)%1;f.ring(d.x,d.z,PLANET.range*(1-a),.0016,[180,196,240],.42*a*q,{list:'add'})}f.glow(d.x,d.z,.3,[150,170,255],.3*q);f.shadow(d.x,d.z,.03,.5*k,.4)}
else if(id==='train'){f.line(0,-HZ,0,HZ,.074,[52,36,24],.62*k,{dash:.05});for(const s of [-1,1])f.line(s*.0225,-HZ,s*.0225,HZ,.0042,[206,212,220],.92*k);if(fx.trainOn)f.shadow(0,clamp(fx.train,-HZ,HZ),.045,.7,0);else if(!fx.live)f.arrows(0,-.2,0,.2,.05,[255,120,110],.4*k,{size:.09,speed:.8})}
else if(id==='shuffle')for(let i=0;i<6;i++){const p=POCKETS[i],shut=d.closed.includes(i);if(shut)continue;f.ring(p.x,p.z,.071,.0036,MINT,(.4+.14*Math.sin(t*2+i))*k,{y:RAIL_TOP+.0036})}
}
solids(v,fx,t,k=1){
if(!fx||k<=.02)return;const d=fx.d,id=fx.id,none=[0,0,0,1];
if(id==='pinball')d.p.forEach((p,i)=>{const h=this.hot[i],s=.3+.7*k,c=POST_C[i].map(q=>(q/255)**3.4*(fx.posts[i]?.45:1)*(.95+h*2.4));v.thing('post',()=>v.build(post),p.x,0,p.z,none,[s*(1+h*.12),s*(1-h*.14),s*(1+h*.12)]);v.thing('postcap',()=>v.build(postCap),p.x,0,p.z,none,[s*(1+h*.12),s*(1-h*.14),s*(1+h*.12)],{uTint:[...c,1]});v.sprites.add(p.x,.056,p.z,.05+h*.05,c[0],c[1],c[2],.5+h*.5,1)});
else if(id==='planet'){const y=.1+Math.sin(t*1.3)*.008,s=.3+.7*k;v.thing('moon',()=>v.build(moon),d.x,y,d.z,Q.euler(.35,t*.5,.2),s);v.sprites.add(d.x,y,d.z,.12,.32,.36,.6,.5,1)}
else if(id==='shuffle')for(const i of d.closed){const p=POCKETS[i],drop=(1-smooth(0,1,k))*.16;v.thing(p.side?'plugS':'plugC',()=>v.build(bumper(p)),p.mx+p.ax*(p.side?.004:.012),drop,p.mz+p.az*(p.side?.004:.012),Q.axis(0,1,0,Math.atan2(p.ax,p.az)))}
else if(id==='train'){
const z=fx.train,edge=HZ+.02,out=clamp((Math.abs(z)-edge)/.16,0,1);if(fx.trainOn&&Math.abs(z)<HZ+.2){const y=-.13*out*out,tilt=-Math.sign(z)*out*.62*-1;v.thing('train',()=>v.build(train),0,y+Math.abs(Math.sin(z*95))*.0012,z,Q.axis(1,0,0,tilt*(z<0?1:1)));if(out<.3){v.sprites.add(0,.0375,z+.1,.05,1,.85,.5,.5,1);for(let i=0;i<4;i++){const a=(t*1.6+i/4)%1;v.sprites.add(Math.sin(i*4+t)*.006,.09+a*.1,z+.07-a*.12,.01+a*.022,.62,.64,.68,.4*(1-a),0)}}}
const warn=!fx.live||fx.train<TRAIN.end-.2,on=Math.floor(t*2.6)%2;for(const s of [-1,1]){const x=s*.125,zz=s*(HZ+.103),turn=s<0?none:Q.axis(0,1,0,Math.PI);v.thing('signal',()=>v.build(signal),x,RAIL_TOP,zz,turn);for(let j=0;j<2;j++){const lit=warn&&(on===j),q=(j-.5)*.022*(s<0?1:-1),zf=zz+(s<0?.0055:-.0055);v.thing('bulb',()=>v.build(bulb),x+q,RAIL_TOP+.0565,zf,none,1,{uTint:lit?[1.6,1.6,1.6,1]:[.12,.05,.05,1]});if(lit)v.sprites.add(x+q,RAIL_TOP+.0565,zf,.035,1,.12,.1,.9*k,1)}}
}
}
}
return {ART,HX,TAU,TwistLook,WIDE,mix,plug}});
def('crazy.js',()=>{
const {CRAZY}=$('data.js');
const {random,newSeed,mix,ease,wrap,smooth}=$('math.js');
const {rack,HEAD,R,POCKETS,nearestFree}=$('table.js');
const {TWISTS,twist,setTwist,twistData,clearTwist,closePair,CrazyRun,Fx}=$('twists.js');
const {TwistLook,ART}=$('fxview.js');
const {payCrazy}=$('save.js');
const {viewGoal}=$('cameras.js');
const {Session}=$('session.js');
const {h}=$('dom.js');
const num=n=>n.toLocaleString('en-US');
class Crazy extends Session{
constructor(app,{resume=null,seed=null}={}){
super(app,'crazy');this.look=new TwistLook();this.show1=0;const s=app.save.data,y=this.play;
if(resume){this.run=new CrazyRun({...resume.run,best:s.best.crazy});y.lay(resume.balls,this.run.seed);y.fillTray(this.run.down);if(resume.fx&&!this.run.offer){y.sim.fx=new Fx(resume.fx.id,resume.fx.d);this.show1=1}}
else{const q=seed??newSeed();this.run=new CrazyRun({seed:q,best:s.best.crazy});y.lay([{id:0,x:HEAD,z:0},...rack(q)],q)}
s.last={mode:'crazy'};this.seen=0;this.mult=0;this.store();
}
ready(){this.turn()}
resumed(){if(this.run.offer&&!this.done)this.offer()}
store(){const s=this.app.save,f=this.play.sim.fx;s.data.resume={mode:'crazy',run:this.run.save(),balls:this.play.balls().map(b=>({id:b.id,x:b.x,z:b.z,q:b.q})),fx:f?{id:f.id,d:f.d}:null};s.write()}
turn(){this.locked=false;this.rested=null;this.still=null;this.set1=false;if(this.run.over){this.finish();return}if(this.run.offer){this.offer();return}if(this.run.twist==='big'){this.grow=0;this.app.sound.play('charge')}else this.aim()}
aim(){
const r=this.run,y=this.play;this.mine=true;y.turn({hand:r.hand?(r.shot===0?'kitchen':'any'):false,legal:null,cue:this.gear.cue});
if(r.shot===0)this.say('Clear the rack in ten shots, in any order.','',5);
}
offer(){
const r=this.run,y=this.play;this.mine=false;y.phase='off';clearTwist(y.sim);this.show1=0;this.peek=null;
const card=id=>{const t=twist(id);return h('button',{type:'button',class:'tw',data:{id},onclick:()=>this.choose(id),onpointerenter:()=>this.preview(id),onfocus:()=>this.preview(id)},h('span',{class:'ic',html:ART[id]}),h('span',{class:'tx'},h('b',{},t.name),h('span',{},t.rule)))};
this.ui.show('twists',[h('h2',{},r.shot?'Pick the next twist':'Pick a twist'),h('div',{class:'cards2'},r.offer.map(card)),h('p',{class:'small'},r.left>=CRAZY.every?'It stays for three shots.':r.left===1?'It stays for the last shot.':'It stays until the end.')],{focus:true,key:e=>{if(e.key==='Escape'){this.app.pause();return true}return false}});
this.preview(r.offer[0]);
}
area(){const a=this.ui.area();if(this.ui.name==='twists'){const b=this.ui.screen.getBoundingClientRect(),c=this.ui.screen.querySelector('h2');if(c)a[3]=Math.max(a[3],b.bottom-c.getBoundingClientRect().top+10)}return a}
preview(id){
if(this.peek&&this.peek.id===id)return;const r=this.run,was=this.play.sim,seed=r.seedFor(id);this.peek=id==='big'?new Fx('big',{}):new Fx(id,twistData(was,id,seed));this.show1=0;this.look.clear();this.app.sound.play('move');for(const b of this.ui.screen.querySelectorAll('.tw'))b.classList.toggle('at',b.dataset.id===id);
}
choose(id){
const r=this.run;r.choose(id);setTwist(this.play.sim,id,r.twistSeed);if(id==='big')this.play.sim.size(0,R);this.peek=null;this.ui.close();this.app.sound.play(id==='train'?'crossing':id==='boost'?'charge':'good');this.say(twist(id).rule,'good',7);this.store();this.turn();
}
tick(dt){
this.look.step(dt);const s=this.play.sim,f=s.fx;this.show1=Math.min(1,this.show1+dt*2.4);
if(this.grow!==undefined){this.grow+=dt/.42;const big=R*mix(1,2,ease.back(Math.min(1,this.grow)));s.size(0,Math.min(big,R*2.05));if(s.on(0))s.y[0]=s.r[0];if(this.grow>=1){this.grow=undefined;s.size(0,2*R);if(s.on(0)){const [x,z]=nearestFree(s,s.x[0],s.z[0],{r:2*R});this.play.put(0,x,z)}this.play.tick.sync();this.aim()}}
if(f)for(;this.seen<f.events.length;this.seen++){const e=f.events[this.seen];this.look.note(e);if(e.type==='portal'){for(const p of [e.from,e.to])this.app.bits.ring(p.x,.012,p.z,.09,[.45,.85,1,.8],.45)}else if(e.type==='boost'){this.app.sound.play('charge');this.app.bits.sparks(e.x,.03,e.z,14,[1,.75,.3,1])}else if(e.type==='post'){const p=f.d.p[e.k];this.app.bits.sparks(p.x,.04,p.z,8,[1,.85,.5,1],.7);if(e.first)this.pop('+'+CRAZY.post,p.x,.09,p.z)}}
if(this.play.phase==='roll'&&f&&f.id==='train'&&f.trainOn&&!this.toot){this.toot=true;this.app.sound.play('toot');this.app.sound.play('train')}
}
pop(text,x,y,z,tone=''){const q=this.app.view.spot(x,y,z);this.ui.pop(text,q[0],q[1],tone)}
event(e){
if(this.play.phase!=='roll'&&this.play.phase!=='stroke')return;if(e.type==='cue'){this.mult=0;this.seen=0;this.toot=false}
else if(e.type==='pot'){const p=POCKETS[e.b];if(e.a===0)this.pop('Scratch',p.x,.08,p.z,'bad');else{this.mult=Math.min(CRAZY.mostCombo,this.mult+1);this.pop(`+${CRAZY.ball*this.mult}`+(this.mult>1?`  ×${this.mult}`:''),p.x,.08,p.z,this.mult>2?'big':'')}}
}
settled(log,shot){
const r=this.run,y=this.play,s=y.sim,fx=s.fx,app=this.app,o=r.judge(log,fx),f=o.facts;this.mine=false;if(r.twist==='big')s.size(0,R);if(s.on(0))s.y[0]=s.r[0];y.tick.sync();
app.shotDone&&app.shotDone({log,shot,facts:f,mode:'crazy',film:y.films[y.films.length-1],sim:s,down:r.down});
if(fx&&fx.used)app.track('twist',1,fx.id);if(f.pots.length>=3)app.track('combo3',1);const banks=f.pots.filter(q=>q.rails.length).length;if(banks&&!f.scratch)app.track('bank',banks);app.save.data.best.combo=Math.max(app.save.data.best.combo,f.pots.length);
app.sound.play(f.scratch?'foul':f.pots.length?'good':'move');this.say(o.line,f.scratch?'foul':f.pots.length?'good':'',5);
if(r.over||r.offer){clearTwist(s);this.show1=0}else if(fx&&fx.id==='shuffle'){fx.reset();if(f.pots.length){s.fx=new Fx('shuffle',{closed:closePair(random((r.seed+r.shot*571)>>>0),fx.d.closed)});this.show1=0;app.sound.play('clunk')}}else if(fx)fx.reset();
this.seen=0;this.store();this.later(r.over?1.1:f.scratch?1:.45,()=>this.turn());
}
finish(){
const r=this.run,app=this.app,s=app.save,best=s.data.best.crazy,record=r.score>best;clearTwist(this.play.sim);this.done=true;const pay=s.pay(r.id,payCrazy({points:r.score,cleared:r.cleared}));
if(pay.paid){s.data.stats.crazy++;if(record)s.data.best.crazy=r.score;if(r.cleared)app.track('crazyClear',1);app.track('crazyScore',r.score)}s.data.resume=null;s.write();app.sound.play(r.cleared||record?'win':'coin');
app.ui.results({over:record?'New personal best':null,title:r.cleared?'Table cleared':'Out of shots',score:num(r.score),text:r.cleared?`Fifteen balls, ${r.shot===1?'one shot':r.shot+' shots'}.`:`${r.down.length} of 15 balls. Personal best: ${num(Math.max(best,r.score))}.`,lines:pay.lines,total:pay.total,paid:pay.paid,balance:s.data.coins,pin:app.pinText(),
buttons:[['Retry same layout',()=>app.start('crazy',{seed:r.seed}),'main','replay'],['New mix',()=>app.start('crazy',{}),'','play'],['Home',()=>app.leaveTo('home')]]});
}
goal(){if(this.ui.name==='twists')return viewGoal(this.app.cam,'top',{x:0,z:0,angle:0,zoom:1});return super.goal()}
decorate(v,sim,dt,film){
const f=film?sim.fx:this.peek||sim.fx,t=v.time;if(!f)return;this.look.flats(v,f,t,film?1:smooth(0,1,this.show1));
if(this.peek&&this.peek.id==='big'&&sim.on(0))v.flats.ring(sim.x[0],sim.z[0],2*R,.004,[255,255,255],.6+.3*Math.sin(t*5),{dashes:14,turn:t});
}
dressScene(o,sim,film){const f=film?sim.fx:this.peek||sim.fx;if(f)o.solid=v=>this.look.solids(v,f,v.time,film?1:this.show1);return o}
cards(){
const r=this.run,t=r.twist&&!r.offer?twist(r.twist):null,left=Math.min(r.until,CRAZY.shots)-r.shot;return {left:{name:'Score',note:`Best ${num(Math.max(r.best,r.score))}`,big:num(r.score),cls:'lit'},mid:{big:String(r.left),text:r.left===1?'shot left':'shots left',dots:Array.from({length:CRAZY.shots},(_,i)=>i<r.shot?'on':'')},right:t?{name:t.name,note:left===1?'last shot':`${left} shots`,text:t.rule,cls:'lit'}:{name:'Twist',note:`${15-r.down.length} balls left`}};
}
pauseInfo(){return {text:'Your run is saved after every shot. You can leave and come back later.',restart:'New run',confirm:this.done?null:'This run is not finished. Its points will be lost.'}}
restart(){this.app.start('crazy',{force:true})}
leave(){clearTwist(this.play.sim);super.leave()}
}
return {Crazy,TWISTS,wrap}});
def('coach.js',()=>{
const {R,HX,HZ,HEAD,POCKETS,RAILS,rack,free}=$('table.js');
const {Sim,cueSpeed}=$('physics.js');
const {facts}=$('rules.js');
const {shots}=$('ai.js');
const {PHYSICS:P}=$('data.js');
const {wrap,deg}=$('math.js');
const turned=(u,a)=>[u[0]*Math.cos(a)-u[1]*Math.sin(a),u[0]*Math.sin(a)+u[1]*Math.cos(a)],unit=(x,z)=>{const l=Math.hypot(x,z)||1;return [x/l,z/l]};
function shotLine(x,z,k,far,cut=0){const p=POCKETS[k],u=unit(p.mx-x,p.mz-z),g=[x-u[0]*2*R,z-u[1]*2*R],d=turned(u,deg(cut));return {u,ghost:g,cue:[g[0]-d[0]*far,g[1]-d[1]*far],angle:Math.atan2(d[1],d[0])}}
const ball=(id,x,z)=>({id,x,z});
const before=(k,far,off=0)=>{const p=POCKETS[k],u=turned([p.ax,p.az],deg(off));return [p.mx-u[0]*far,p.mz-u[1]*far]};
const straight=(id,x,z,k,far)=>[ball(0,...shotLine(x,z,k,far).cue),ball(id,x,z)];
const PRESETS=[
{id:'rack',name:'Full rack',note:'Everything on the table.',balls:s=>[ball(0,HEAD,0),...rack(s)],power:.6},
{id:'empty',name:'Empty cloth',note:'Only the cue ball. Add what you like.',balls:()=>[ball(0,HEAD,0)],power:.4},
{id:'straight',name:'Straight shot',note:'Cue ball, ball and pocket on one line.',balls:()=>straight(1,.42,-.06,2,.7),power:.4},
{id:'cut',name:'Cut shot',note:'Hit the ball on its side to send it away at an angle.',balls:()=>{const l=shotLine(.62,-.16,2,.78,34);return [ball(0,...l.cue),ball(3,.62,-.16)]},power:.4},
{id:'bank',name:'Bank shot',note:'The ball goes to a cushion first, then into the pocket.',balls:()=>[ball(0,.6,.42),ball(5,.42,-.2)],power:.45},
{id:'kick',name:'Kick shot',note:'The way is blocked: go over a cushion with the cue ball.',balls:()=>[ball(0,-.45,.05),ball(11,.35,.3),ball(4,1.14,.53)],power:.45},
{id:'stop',name:'Stop shot',note:'A little below the middle: the cue ball stays where it hits.',balls:()=>straight(2,.4,-.08,2,.6),power:.55,up:-.17},
{id:'draw',name:'Draw',note:'Low on the cue ball: it comes back.',balls:()=>straight(6,.35,-.1,2,.45),power:.6,up:-.42},
{id:'follow',name:'Follow',note:'High on the cue ball: it runs after the ball.',balls:()=>straight(7,.1,.05,2,.45),power:.4,up:.4},
{id:'break',name:'Break',note:'Full power at the front ball.',balls:s=>[ball(0,HEAD-.12,.16),...rack(s)],power:1,up:.06}
];
function study(film){
const f=facts(film.log),s=new Sim().copy(film.start),c=film.cmd;s.strike(c.angle,cueSpeed(c.power),c.side,c.up);const o={facts:f,spin:null,from:[film.start.x[0],film.start.z[0]],rails:[f.cueRails,f.first?film.log.filter(e=>e.type==='rail'&&e.a===f.first).length:0]};
if(f.first){while(s.time+P.step<f.firstT)s.step();const v=Math.hypot(s.vx[0],s.vz[0])||1e-6,dx=s.vx[0]/v,dz=s.vz[0]/v,r=s.r[0];o.speed=v;o.dir=[dx,dz];o.spin={roll:(s.wx[0]*dz-s.wz[0]*dx)*r/v,side:s.wy[0]*r/v};o.touch=[f.spot[0],f.spot[1]];const b=f.first;o.object=[film.start.x[b],film.start.z[b]];o.push=unit(o.object[0]-o.touch[0],o.object[1]-o.touch[1])}
return o;
}
function spinText(s){
if(!s)return '–';const r=s.roll,side=Math.abs(s.side)>.12?`, ${s.side>0?'right':'left'} side`:'';return (r>1.12?`Topspin ${Math.round((r-1)*100)}%`:r>.82?'Rolling':r>.12?'Half rolling':r>-.12?'Sliding':`Backspin ${Math.round(-r*100)}%`)+side;
}
function tidy(l,off=.0012){
if(l.length<3)return l.slice();const o=[l[0]];let a=0;
for(let i=2;i<l.length;i++){const [x,z]=l[a],dx=l[i][0]-x,dz=l[i][1]-z,d=Math.hypot(dx,dz)||1e-9;for(let k=a+1;k<i;k++)if(Math.abs((l[k][0]-x)*dz-(l[k][1]-z)*dx)/d>off){a=i-1;o.push(l[a]);break}}
o.push(l[l.length-1]);return o;
}
function challenge(rnd){
const s=new Sim();
for(let n=0;n<600;n++){
const k=rnd.int(6),side=POCKETS[k].side,id=1+rnd.int(15),[x,z]=before(k,rnd.range(.2,.75),rnd.range(-1,1)*(side?24:20)),cut=rnd.range(6,36)*(rnd()<.5?-1:1),l=shotLine(x,z,k,rnd.range(.3,.7),cut);if(id===8)continue;
for(let i=0;i<16;i++)s.take(i);if(!free(s,x,z)||Math.abs(x)>HX-.1||Math.abs(z)>HZ-.1)continue;s.put(id,x,z);if(!free(s,...l.cue)||Math.abs(l.cue[0])>HX-.09||Math.abs(l.cue[1])>HZ-.09)continue;s.put(0,...l.cue);
const shot={angle:l.angle,power:rnd.range(.28,.5),side:0,up:rnd.pick([0,0,.3,-.35])};s.strike(shot.angle,cueSpeed(shot.power),0,shot.up);s.run(16);
if(!s.on(0)||s.on(id)||!s.log.some(e=>e.type==='pot'&&e.a===id&&e.b===k)||Math.abs(s.x[0])>HX-.16||Math.abs(s.z[0])>HZ-.14||Math.hypot(s.x[0]-l.cue[0],s.z[0]-l.cue[1])<.32)continue;
return {balls:[ball(0,...l.cue),ball(id,x,z)],target:{x:s.x[0],z:s.z[0],r:.13},ball:id,pocket:k,shot};
}
return null;
}
function rebound(film,id,rail){
const l=film.log.filter(e=>(e.a===id||e.type==='hit'&&e.b===id)&&['hit','rail','jaw','pot'].includes(e.type)),i=l.findIndex(e=>e.type==='rail'&&e.a===id&&e.b===rail);if(i<0)return null;const n=RAILS[rail],at=l[i],a=i?l[i-1]:{x:film.start.x[id],z:film.start.z[id]},b=l[i+1]||film.rest&&film.rest[id];if(!b)return null;const one=p=>{const dx=p.x-at.x,dz=p.z-at.z;return Math.atan2(Math.abs(dx*n.tx+dz*n.tz),Math.abs(dx*n.nx+dz*n.nz))*180/Math.PI};return {x:at.x,z:at.z,a,b,in:one(a),out:one(b)};
}
const diamonds=(x,z)=>`${((x+HX)/(2*HX)*8).toFixed(1)} · ${((z+HZ)/(2*HZ)*4).toFixed(1)}`;
function thickness(o,u){const d=o.dir,ang=n=>wrap(Math.atan2(n[1],n[0])-Math.atan2(d[1],d[0])),need=ang(u),got=ang(o.push)*Math.sign(need||1),off=got-Math.abs(need);return {off,side:Math.abs(off)<deg(.35)?'right':off<0?'thick':'thin'}}
const L1=before(2,.4,-10),L2=before(2,.22),L3=before(2,.4),L4=before(2,.8,-15),L6=before(3,.45,-6);
const A1=shotLine(...L1,2,.4),A2=shotLine(...L2,2,.35,28),A3=shotLine(...L3,2,.4,32),A4=shotLine(...L4,2,.35),A6=shotLine(...L6,3,.45,10);
const potted=(o,id)=>o.facts.pots.find(p=>p.ball===id),miss=o=>!o.facts.first?'You missed the ball completely. Try again.':o.facts.scratch?'The cue ball went in as well. Try a little softer.':'Not in yet. Try again.';
const B5={cue:[.519,-.019],ball:[.4,-.44],angle:-1.8376,power:.5,mark:.353};
const LESSONS=[
{name:'Line it up',steps:[
{text:'Aim until the see-through ball sits on the ring.',near:[.62,-.12],aimOnly:true,balls:[ball(0,...A1.cue),ball(1,...L1)],turn:.13,power:.3,ghost:A1.ghost,pocket:2,demo:{angle:A1.angle,power:.3,side:0,up:0}},
{text:'Now press, pull back and let go to sink the ball.',near:[.62,-.12],balls:[ball(0,...A1.cue),ball(1,...L1)],keep:true,power:.3,ghost:A1.ghost,pocket:2,demo:{angle:A1.angle,power:.3,side:0,up:0},judge:o=>potted(o,1)?{ok:true,say:o.facts.scratch?'Straight in. A little softer, and the cue ball stays out.':'Straight in.'}:{ok:false,say:o.facts.first?'Close. Put the see-through ball exactly on the ring first.':miss(o)}}]},
{name:'Find the speed',steps:[
{text:'Sink the ball so gently that the cue ball stops inside the circle.',near:[.68,-.1],balls:[ball(0,...A2.cue),ball(2,...L2)],aim:A2.angle+.004,power:.75,zone:{x:1,z:-.21,r:.2},pocket:2,demo:{angle:A2.angle,power:.32,side:0,up:0},judge:(o,s,q)=>{const pot=potted(o,2),z=q.zone,d=s.on(0)?Math.hypot(s.x[0]-z.x,s.z[0]-z.z):9;if(pot&&d<z.r)return {ok:true,say:'That is the right speed.'};
if(o.facts.scratch)return {ok:false,say:'The cue ball fell in. Pull back less.'};if(!pot)return {ok:false,say:miss(o)};const went=Math.hypot(s.x[0]-o.touch[0],s.z[0]-o.touch[1]);return {ok:false,say:went>.45?'In, but too fast: the cue ball ran out of the circle.':'In, but the cue ball did not reach the circle. A bit more power.'}}}]},
{name:'Cut the angle',steps:[
{text:'Hit the ball on its side so that it leaves towards the lit pocket.',near:[.68,-.1],balls:[ball(0,...A3.cue),ball(3,...L3)],aim:Math.atan2(L3[1]-A3.cue[1],L3[0]-A3.cue[0]),power:.36,pocket:2,cut:A3.u,demo:{angle:A3.angle,power:.36,side:0,up:0},judge:(o,s,q)=>{if(potted(o,3))return o.facts.scratch?{ok:false,say:'In, but the cue ball too. Try a little softer.'}:{ok:true,say:'Clean cut.'};if(!o.facts.first)return {ok:false,say:miss(o)};const t=thickness(o,q.cut);
return {ok:false,mark:t.side,say:t.side==='thick'?'Too thick: you hit too much of the ball. Aim further to the marked side.':t.side==='thin'?'Too thin: you hit too little of the ball. Aim a bit fuller.':'The line was good. Try another speed.'}}}]},
{name:'Own the spin',steps:[
{text:'Move the blue dot up, sink the ball, and let the cue ball run past the line.',near:[.6,.04],balls:[ball(0,...A4.cue),ball(4,...L4)],aim:A4.angle,power:.4,spinHint:.4,pocket:2,past:1,line:A4,demo:{angle:A4.angle,power:.36,side:0,up:.38},judge:spinJudge(1)},
{text:'Now move the dot down, sink it again, and bring the cue ball back behind the line.',near:[.6,.04],balls:[ball(0,...A4.cue),ball(4,...L4)],aim:A4.angle,power:.5,spinHint:-.4,pocket:2,past:-1,line:A4,demo:{angle:A4.angle,power:.58,side:0,up:-.42},judge:spinJudge(-1)}]},
{name:'Use the rail',steps:[
{view:'top',text:'Send the ball into the mark on the cushion so that it comes back into the lit pocket.',balls:[ball(0,...B5.cue),ball(5,...B5.ball)],aim:B5.angle+.09,power:.5,long:2.6,pocket:4,rail:1,mark:[B5.mark,-HZ],demo:{angle:B5.angle,power:B5.power,side:0,up:0},judge:o=>{const p=potted(o,5);if(p&&p.pocket===4&&p.rails.includes(1))return o.facts.scratch?{ok:false,say:'In, but the cue ball fell in too.'}:{ok:true,say:'Off the cushion and in.'};return {ok:false,say:!o.facts.first?miss(o):p?'It has to touch the marked cushion first, then the lit pocket.':'Look where it hit the cushion, then aim a little to the other side.'}}}]},
{name:'Finish a rack',steps:[
{text:'Watch: Regular sinks the cue ball, and that foul gives you ball in hand.',watch:true,legal:[10],balls:[ball(0,-.5,-.1),ball(10,...L6),ball(8,.3,-.36)],foul:{angle:Math.atan2(HZ-.0+.1,.5),power:.42,side:0,up:0}},
{text:'You have the stripes: put the cue ball down where the 10 is easy, then sink it.',hand:true,balls:[ball(10,...L6),ball(8,.3,-.36)],power:.35,legal:[10],demo:{place:A6.cue,angle:A6.angle,power:.36,side:0,up:0},judge:(o,s)=>{const f=o.facts;if(f.pots.some(p=>p.ball===8))return {ok:false,say:'The 8 went in too early. In a match that loses the rack.'};if(potted(o,10)&&f.first===10)return f.scratch?{ok:false,say:'The 10 is in, but so is the cue ball. That is a foul.'}:{ok:true,say:'Your group is clear.'};return {ok:false,say:f.first===8?'The 8 may not be hit first while you still have a stripe.':miss(o)}}},
{text:'Only the 8 is left: click the pocket you want, then sink the 8 in it.',eight:true,balls:[ball(0,.62,.12),ball(8,.3,-.36)],stay:true,power:.35,legal:[8],demo:null,judge:(o,s,q,called)=>{const p=potted(o,8);if(!p)return {ok:false,say:o.facts.scratch?'The cue ball went in. In a match your rival would now have ball in hand.':miss(o)};if(o.facts.scratch)return {ok:false,say:'The 8 is in, but so is the cue ball. That loses a rack.'};return p.pocket===called?{ok:true,say:'That is how you win a rack.'}:{ok:false,say:'The 8 went into another pocket than the one you called. That loses a rack.'}}}]}
];
function spinJudge(way){return (o,s,q)=>{if(!potted(o,4))return {ok:false,say:miss(o)};if(o.facts.scratch)return {ok:false,say:way>0?'The cue ball ran into the pocket. Softer.':'The cue ball fell in. Try again.'};const l=q.line,d=(s.x[0]-l.ghost[0])*l.u[0]+(s.z[0]-l.ghost[1])*l.u[1];if(d*way>.06)return {ok:true,say:way>0?'That is follow.':'That is draw.'};return {ok:false,say:way>0?'In, but the cue ball stayed. Set the dot higher.':'In, but the cue ball did not come back. Lower, and with more speed.'}}}
function findShot(sim,id){
const t=new Sim();for(const s of shots(sim,[id]).slice(0,4))for(const power of [.32,.42,.55,.25])for(const off of [0,.004,-.004,.009,-.009]){t.copy(sim);t.strike(s.angle+off,cueSpeed(power),0,0);t.run(14);if(t.on(0)&&t.log.some(e=>e.type==='pot'&&e.a===id&&e.b===s.pocket))return {angle:s.angle+off,power,side:0,up:0,pocket:s.pocket}}
return null;
}
return {LESSONS,PRESETS,before,challenge,diamonds,findShot,rebound,shotLine,spinText,study,thickness,tidy}});
def('practice.js',()=>{
const {R,HX,HZ,POCKETS,nearestFree}=$('table.js');
const {clamp,newSeed,random,Q}=$('math.js');
const {RAIL_TOP}=$('model.js');
const {MINT,GOLD}=$('play.js');
const {viewGoal}=$('cameras.js');
const {Session}=$('session.js');
const {PRESETS,study,spinText,diamonds,tidy,challenge}=$('coach.js');
const {h,icon}=$('dom.js');
const {chip}=$('ui.js');
const SIZES=[['S',.08],['M',.12],['L',.18]],plural=(n,t)=>`${n} ${t}${n===1?'':'s'}`;
class Practice extends Session{
constructor(app){
super(app,'practice');app.save.data.last={mode:'practice'};app.save.write();const y=this.play;y.wantPaths=true;this.noMove=true;
this.hist=[];this.at=-1;this.edit=false;this.sel=-1;this.target=null;this.task=null;this.hits=0;this.size=1;this.last=null;this.shown=null;this.whole=true;this.marks=false;this.preset='rack';this.rest=0;this.cost=0;this.plan=null;this.power=.4;
this.setUp('rack',true);this.say('This table is yours. R puts everything back to before your last shot.','',6);
}
ready(){this.turn()}
leave(){this.app.view.dots=0;this.app.canvas.style.cursor='';super.leave()}
snap(){return {balls:this.play.balls(),tray:this.play.rolled.map(b=>b.id),target:this.target&&{...this.target},task:this.task}}
push(what=''){
const same=what&&this.what===what&&this.at===this.hist.length-1;this.what=what;if(same)this.hist.pop();else this.hist.length=this.at+1;this.hist.push(this.snap());if(this.hist.length>80)this.hist.shift();this.at=this.hist.length-1;
}
put(s){const y=this.play;y.lay(s.balls);y.fillTray(s.tray.filter(i=>!y.sim.on(i)));this.target=s.target&&{...s.target};this.task=s.task;this.plan=null;this.sel=-1}
undo(d=-1){
const k=this.at+d;if(k<0||k>=this.hist.length||this.busy){this.app.sound.play('no');return}this.at=k;this.what='';this.put(this.hist[k]);this.app.sound.play('move');this.turn(true);
}
get busy(){return ['roll','stroke','show'].includes(this.play.phase)}
reset(){
const y=this.play,f=y.phase==='roll'?y.film:this.shown;if(!f||y.phase==='stroke'){this.app.sound.play('no');if(!f)this.say('Shoot first. Then R brings everything back.','',3);return}
const s=f.start,balls=[];for(let i=0;i<16;i++)if(s.on(i))balls.push({id:i,x:s.x[i],z:s.z[i],q:[...s.q.subarray(i*4,i*4+4)]});const c=f.cmd;this.edit=false;this.put({balls,tray:f.rolled.map(b=>b.id),target:f.target||this.target,task:f.task||null});this.push();
this.turn(true);y.angle=c.angle;y.power=c.power;y.spin(c.side,c.up);this.hold();this.app.sound.play('tap');
}
setUp(id,quiet){
const p=PRESETS.find(q=>q.id===id),seed=newSeed(),y=this.play;this.preset=id;y.lay(p.balls(seed),seed,{face:!['rack','break'].includes(id)});y.power=p.power;y.side=0;y.up=p.up||0;this.target=null;this.task=null;this.shown=null;this.last=null;this.plan=null;this.sel=-1;this.edit=false;this.push();if(!quiet){this.app.sound.play('tap');this.turn();y.up=p.up||0;this.say(p.note)}
}
turn(keep=false){
const y=this.play,s=y.sim;this.locked=false;this.rested=null;this.still=null;this.set1=false;this.plan=null;this.app.canvas.style.cursor='';
if(this.edit){this.mine=false;y.phase='off';y.ghost=null;return}this.mine=true;const up=y.up,side=y.side;if(s.on(0))y.turn({hand:false,cue:this.gear.cue,keep});else y.turn({hand:'any',cue:this.gear.cue});if(keep){y.up=up;y.side=side;this.hold()}
}
mode(edit){if(this.busy||edit===this.edit)return;if(edit&&this.play.phase==='place')this.act('confirm');this.edit=edit;this.sel=-1;this.app.sound.play('click');this.turn(true);this.say(edit?'Drag the balls. Off the table is away.':'')}
toggle(id){
if(this.busy)return;const y=this.play,s=y.sim;if(s.on(id)){this.remove(id);return}const [x,z]=nearestFree(s,.32+((id*37)%9-4)*.05,((id*53)%7-3)*.07,{ball:id});y.put(id,x,z);y.tumble(id,random(newSeed()),true);this.sel=id;this.push();this.app.sound.play('tap');this.preset='';this.plan=null;
}
remove(id){if(id<1)return;this.play.sim.take(id);this.play.key='';this.play.rolled=this.play.rolled.filter(b=>b.id!==id);if(this.sel===id)this.sel=-1;this.push();this.app.sound.play('back');this.preset='';this.plan=null}
carry(i,x,z){const s=this.play.sim,dx=x-s.x[i],dz=z-s.z[i],d=Math.hypot(dx,dz);if(d<1e-5)return;const q=Q.mul(Q.axis(dz,0,-dx,d/s.r[i]),[...s.q.subarray(i*4,i*4+4)]);this.play.put(i,x,z);s.q.set(q,i*4);this.play.tick.sync()}
grab(p,q){
if(!this.edit||!q)return false;const s=this.play.sim,b=this.ballUnder(p),t=this.target;
if(b>=0){this.sel=b;this.drags={id:b,dx:s.x[b]-q[0],dz:s.z[b]-q[1],moved:false};this.app.canvas.style.cursor='grabbing';return true}
if(t&&Math.hypot(q[0]-t.x,q[1]-t.z)<t.r){this.drags={target:true,dx:t.x-q[0],dz:t.z-q[1]};return true}this.sel=-1;return false;
}
dragOwn(p,q){
const m=this.drags,s=this.play.sim;if(!m||!q)return;const x=q[0]+m.dx,z=q[1]+m.dz;m.moved=true;
if(m.target){this.target.x=clamp(x,-HX+.08,HX-.08);this.target.z=clamp(z,-HZ+.08,HZ-.08);return}
m.off=m.id>0&&!this.onTable([x,z],.075);if(m.off){m.ghost=[x,z];if(s.on(m.id))s.take(m.id);return}
const r=s.r[m.id],[a,b]=nearestFree(s,clamp(x,-HX+r+.0005,HX-r-.0005),clamp(z,-HZ+r+.0005,HZ-r-.0005),{ball:m.id,r});if(!s.on(m.id))this.play.put(m.id,a,b);else this.carry(m.id,a,b);
}
dropOwn(){const m=this.drags;this.drags=null;this.app.canvas.style.cursor='';if(!m||!m.moved)return;this.preset='';if(m.off){this.play.rolled=this.play.rolled.filter(b=>b.id!==m.id);this.sel=-1;this.app.sound.play('back')}else this.app.sound.play('tap');this.push()}
drop(){if(this.drags)this.dropOwn();super.drop()}
over(p){if(!this.edit)return false;return true}
hover(p){if(this.edit&&!this.reel){const b=this.ballUnder(p);this.hot=b;this.app.canvas.style.cursor=b>=0?'grab':'';return}super.hover(p)}
circle(on=!this.target){
if(this.busy)return;if(!on){this.target=null;this.task=null}else{const rnd=random(newSeed()),s=this.play.sim;let x=0,z=0;for(let i=0;i<60;i++){x=rnd.range(-1,1)*(HX-.2);z=rnd.range(-1,1)*(HZ-.18);if(!s.on(0)||Math.hypot(x-s.x[0],z-s.z[0])>.45)break}this.target={x,z,r:SIZES[this.size][1]};this.task=null;this.hits=0;this.say('Hit a ball first, then stop the cue ball in the circle.','',5)}this.push();this.app.sound.play('move');
}
resizeCircle(k){this.size=k;if(this.target){this.target.r=SIZES[k][1];this.push('size')}this.app.sound.play('move')}
dare(){
if(this.busy)return;const c=challenge(random(newSeed()));if(!c)return;const y=this.play;this.edit=false;y.lay(c.balls,newSeed(),{face:true});y.power=.4;y.side=y.up=0;this.target={...c.target,r:SIZES[this.size][1]};this.task={ball:c.ball,pocket:c.pocket};this.shown=null;this.last=null;this.preset='';this.sel=-1;this.push();this.turn();this.app.sound.play('tap');this.say(`Sink the ${c.ball} in the lit pocket and stop in the circle. It can be done.`,'',7);
}
settled(log,shot,film){
const y=this.play,s=y.sim,o=study(film),f=o.facts,app=this.app,p=y.paths||{cue:[],ball:[]};this.mine=false;
Object.assign(film,{paths:{cue:tidy(p.cue),ball:tidy(p.ball)},end:s.on(0)?[s.x[0],s.z[0]]:null,touch:o.touch,target:this.target&&{...this.target},task:this.task});this.shown=film;this.last={first:f.first,rails:o.rails,spin:spinText(o.spin),end:film.end?diamonds(...film.end):'in a pocket'};
app.shotDone&&app.shotDone({log,shot,facts:f,mode:'practice',film,sim:s,down:[]});
const t=this.target;if(t){
const inside=film.end&&Math.hypot(film.end[0]-t.x,film.end[1]-t.z)<t.r,fair=f.first&&Math.hypot(film.start.x[0]-t.x,film.start.z[0]-t.z)>=t.r,sunk=this.task&&f.pots.some(q=>q.ball===this.task.ball&&q.pocket===this.task.pocket);
if(inside&&fair){this.hits++;const at=app.view.spot(t.x,.03,t.z);this.ui.pop(sunk?'Both!':'In the circle',at[0],at[1],sunk?'big':'');app.sound.play('good');app.track('target',1);app.bits.ring(t.x,.01,t.z,t.r,[.5,.9,.78,.9],.6);this.say(this.task?sunk?'Ball in the pocket, cue ball in the circle.':`In the circle. Now sink the ${this.task.ball} as well.`:`${plural(this.hits,'time')} in the circle.`,'good',5)}
else if(inside)this.say('That only counts if the cue ball comes from outside and hits a ball first.','',5);else if(sunk)this.say('The ball is in. Now with a little more or less power.','',5);
}
if(f.scratch)this.say('The cue ball fell in. Put it wherever you like.','',4);this.push();this.turn();
}
tick(dt){
this.app.view.dots=this.marks?1:0;const y=this.play;
if(!this.whole||!y.aiming){this.rest=0;if(!y.aiming)this.plan=null;return}
const pow=y.phase==='pull'?Math.max(.03,y.pulled):y.power,key=[y.angle.toFixed(5),pow.toFixed(3),y.side.toFixed(2),y.up.toFixed(2)].join();if(key!==this.key0){this.key0=key;this.rest=0;if(this.cost>4)this.plan=null}else this.rest+=dt;
if(this.cost<=4||this.rest>.13){if(this.plan&&this.planKey===key)return;const a=performance.now(),q=y.forecast(pow);this.planKey=key;this.plan={cue:tidy(q.cue,.0016),ball:tidy(q.ball,.0016),end:q.end};this.cost=this.cost*.6+(performance.now()-a)*.4}
}
ownKey(e,k){
if(k==='r'&&!e.repeat){this.reset();return true}if(k==='b'&&!e.repeat){this.mode(!this.edit);return true}if(k==='t'&&!e.repeat){this.circle();return true}if(!this.edit)return false;
const d={ArrowUp:[0,1],ArrowDown:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[k],i=this.sel,s=this.play.sim;
if(d){if(i>=0&&s.on(i)){const a=this.app.cam.now.yaw,m=e.shiftKey?.001:.01,x=(d[0]*Math.cos(a)-d[1]*Math.sin(a))*m,z=(-d[0]*Math.sin(a)-d[1]*Math.cos(a))*m,[u,w]=nearestFree(s,clamp(s.x[i]+x,-HX+R,HX-R),clamp(s.z[i]+z,-HZ+R,HZ-R),{ball:i});this.carry(i,u,w);this.push('k'+i);this.preset=''}return true}
if((k==='Delete'||k==='Backspace')&&i>0){this.remove(i);return true}if(k==='Enter'&&!(document.activeElement&&document.activeElement.closest('button,select'))){this.mode(false);return true}return false;
}
act(name,v){if(name==='confirm'){super.act(name,v);if(this.play.phase==='aim')this.push();return}super.act(name,v)}
placed(){this.say('')}
store(i){
const d=this.app.save.data,go=()=>{d.layouts[i]={balls:this.play.balls().map(b=>({id:b.id,x:+b.x.toFixed(5),z:+b.z.toFixed(5)})),target:this.target&&{...this.target}};this.app.save.write();this.app.sound.play('good');this.say(`Layout ${i+1} saved.`,'good',2.5)};
if(this.play.phase==='place')this.act('confirm');if(d.layouts[i])this.ui.ask({title:`Replace layout ${i+1}?`,text:'The layout that is stored there now will be gone.',buttons:[['Replace',true,'main'],['Cancel',false]]}).then(ok=>ok&&go());else go();
}
load(i){
const l=this.app.save.data.layouts[i];if(!l||this.busy)return;const seen=new Set(),balls=(Array.isArray(l.balls)?l.balls:[]).filter(b=>b&&Number.isInteger(b.id)&&b.id>=0&&b.id<16&&!seen.has(b.id)&&seen.add(b.id)&&Math.abs(b.x)<=HX&&Math.abs(b.z)<=HZ);
this.play.lay(balls,i+5,{face:true});const t=l.target;this.target=t&&Number.isFinite(t.x+t.z+t.r)?{x:clamp(t.x,-HX,HX),z:clamp(t.z,-HZ,HZ),r:clamp(t.r,.05,.3)}:null;this.task=null;this.shown=null;this.last=null;this.preset='';this.edit=false;this.sel=-1;this.push();this.turn();this.app.sound.play('tap');this.say(`Layout ${i+1}.`,'',2);
}
tools(){
const s=this.play.sim,d=this.app.save.data,on=[...Array(15).keys()].map(i=>s.on(i+1)||!!(this.drags&&this.drags.id===i+1&&!this.drags.off)),t=!!this.target,key=[this.edit,on,this.preset,this.at>0,this.at<this.hist.length-1,t,this.size,this.whole,this.marks,this.sel,d.layouts.map(l=>l?l.balls.length:-1)];
this.ui.set('tools',key,()=>{
const S=this.app.sound,was=document.activeElement&&document.activeElement.dataset?document.activeElement.dataset.k:null,b=(k,text,act,o={})=>h('button',{type:'button',...o,data:{k},class:'btn '+(o.class||''),onclick:e=>{act();if(!this.ui.byKeys)e.currentTarget.blur()}},o.icon?icon(o.icon):null,text?h('span',{},text):null),
seg=(name,list,now,act)=>h('div',{class:'seg',role:'group','aria-label':name},list.map(([v,x])=>h('button',{type:'button',data:{k:name+v},class:v===now?'on':'','aria-pressed':String(v===now),onclick:e=>{act(v);if(!this.ui.byKeys)e.currentTarget.blur()}},x))),
flip=(k,text,val,act)=>h('label',{class:'flipper'},h('input',{type:'checkbox',role:'switch',data:{k},checked:val,onchange:e=>{act(e.target.checked);S.play('click');if(!this.ui.byKeys)e.target.blur()}}),h('span',{},text));
const box=h('div',{class:'tools scroll'},seg('What the pointer does',[[false,'Shoot'],[true,'Move balls']],this.edit,v=>this.mode(v)),
h('select',{'aria-label':'Set up a shot',data:{k:'preset'},onchange:e=>{const v=e.target.value;e.target.blur();if(v&&!this.busy)this.setUp(v)}},h('option',{value:'',selected:!this.preset,disabled:!!this.preset},'Your own table'),PRESETS.map(p=>h('option',{value:p.id,selected:p.id===this.preset},p.name))),
h('div',{class:'grid',role:'group','aria-label':'Balls on the table'},on.map((v,i)=>h('button',{type:'button',data:{k:'b'+(i+1)},class:'pip'+(this.sel===i+1?' at':''),'aria-pressed':String(v),'aria-label':`Ball ${i+1}, ${v?'on the table. Take away':'not on the table. Add'}`,title:v?'Take away':'Add',onclick:e=>{this.toggle(i+1);if(!this.ui.byKeys)e.currentTarget.blur()},onfocus:()=>{if(this.edit&&s.on(i+1))this.sel=i+1}},chip(i+1,{off:!v})))),
h('div',{class:'two'},b('undo','Undo',()=>this.undo(-1),{icon:'undo',disabled:this.at<=0,title:'Ctrl + Z'}),b('redo','Redo',()=>this.undo(1),{icon:'redo',disabled:this.at>=this.hist.length-1,title:'Ctrl + Y'})),
h('h3',{},'Challenge'),h('div',{class:'two'},b('ring',t?'No circle':'Circle',()=>this.circle(),{title:'A circle for the cue ball to stop in (T)'}),b('dare','New shot',()=>this.dare(),{title:'Sink the ball and stop in the circle'})),t?seg('Size of the circle',SIZES.map(([n],i)=>[i,n]),this.size,v=>this.resizeCircle(v)):null,
h('h3',{},'Your layouts'),d.layouts.map((l,i)=>h('div',{class:'slot'},b('l'+i,l?`${i+1}: ${plural(l.balls.filter(q=>q.id).length,'ball')}`:`${i+1}: empty`,()=>this.load(i),{disabled:!l}),b('s'+i,'Save',()=>this.store(i),{'aria-label':`Save the table as layout ${i+1}`}))),
flip('whole','Show the whole path',this.whole,v=>{this.whole=v;this.plan=null}),flip('marks','Dots on the cue ball',this.marks,v=>{this.marks=v}));
const y=this.ui.sideBox.firstChild?this.ui.sideBox.firstChild.scrollTop:0;this.ui.sideBox.replaceChildren(box);box.scrollTop=y;if(was){const e=box.querySelector(`[data-k="${was}"]`);e&&e.focus({preventScroll:true})}if(!this.fitted){this.fitted=true;this.app.layout()}
});
}
hud(){this.tools();const o=super.hud();if(this.edit)o.hide=['spin','power'];return o}
cards(){
const p=PRESETS.find(q=>q.id===this.preset),l=this.last;return {left:{name:'Practice',note:p?p.name:'Your own table',cls:'lit slim'},mid:this.target?{big:String(this.hits),text:'in the circle'}:null,right:l?{cls:'lit fit',facts:[['First hit',l.first?'':'nothing',l.first],['Cushions',l.rails[1]?`Cue ball ${l.rails[0]}, ball ${l.rails[1]}`:String(l.rails[0])],['Spin at contact',l.spin],['Cue ball stops at',l.end]]}:{cls:'lit fit',text:'After a shot you can see here what the cue ball did.'}};
}
foot(){const o=[];if(this.edit)o.push(['Done',()=>this.mode(false),'main','check']);else if(this.shown&&!this.busy||this.play.phase==='roll')o.push(['Again (R)',()=>this.reset(),'main','undo']);if(this.shown&&!this.busy&&!this.edit)o.push(['Slow motion',()=>this.openReel({speed:.25}),'','slow']);return o}
goal(){if(this.edit&&this.camera==='cue')return viewGoal(this.app.cam,'wide',{x:0,z:0,angle:0,zoom:this.zoom,yaw:this.yaw,pitch:this.pitch});return super.goal()}
decorate(v,s,dt,film){
const f=v.flats,g=v.guide,t=v.time,y=this.play,thin=v.thin||0,w=Math.max(.0022,thin*1.9),T=film?film.target:this.target,K=film?film.task:this.task;
if(T){const at=s.on(0)&&Math.hypot(s.x[0]-T.x,s.z[0]-T.z)<T.r;f.disc(T.x,T.z,T.r,MINT,at?.3:.15);f.ring(T.x,T.z,T.r,Math.max(.004,thin*2),MINT,.9);f.ring(T.x,T.z,T.r*.62,Math.max(.0018,thin),MINT,.5,{dashes:16,turn:t*.25});f.disc(T.x,T.z,.006,MINT,.9)}
if(K){const p=POCKETS[K.pocket],o={y:RAIL_TOP+.0036};f.ring(p.x,p.z,.071,.006,MINT,.95,o);f.glow(p.x,p.z,.18,MINT,.45+.12*Math.sin(t*4),o)}
const l=film?film.paths:y.phase==='roll'&&y.paths?{cue:tidy(y.paths.cue),ball:tidy(y.paths.ball)}:this.shown&&!this.edit?this.shown.paths:null,q=film||this.shown;
if(l){f.path(l.cue,w*1.05,GOLD,.95);f.path(l.ball,w*.8,GOLD,.6);if(q&&(film||y.phase!=='roll')&&q.end){f.ring(q.end[0],q.end[1],R,w,GOLD,.95);f.cross(q.end[0],q.end[1],R*.5,GOLD,.9,{w})}if(q&&q.touch&&(film||y.phase!=='roll'))f.ring(q.touch[0],q.touch[1],R,w*.7,GOLD,.7,{dashes:12})}
const p=!film&&y.aiming&&this.whole?this.plan:null;if(p){f.path(p.cue,w,g,.95,.026);f.path(p.ball,w*.85,g,.75,.02);if(p.end)f.ring(p.end[0],p.end[1],R,w*.9,g,.95,{dashes:10})}
if(this.edit&&!film){for(let i=0;i<16;i++)if(s.on(i)&&(i===this.sel||i===this.hot))f.ring(s.x[i],s.z[i],R+.011,i===this.sel?.004:.0025,MINT,i===this.sel?1:.7)}
}
dressScene(o,sim,film){const m=this.drags;if(!film&&m&&m.off&&m.ghost){const s=this.play.sim;o.ghost={x:m.ghost[0],z:m.ghost[1],y:.07,r:R,id:m.id,q:[...s.q.subarray(m.id*4,m.id*4+4)],a:.55,color:[1,.75,.65]}}return o}
pauseInfo(){return {text:'Nothing is counted here. Save a layout if you want to keep this table.'}}
}
return {Practice}});
def('lessons.js',()=>{
const {R,POCKETS,RAILS}=$('table.js');
const {clamp,wrap}=$('math.js');
const {PAY}=$('data.js');
const {Sim,cueSpeed}=$('physics.js');
const {RAIL_TOP}=$('model.js');
const {MINT,HOT,GOLD,cuePose,strokeGap,steepness}=$('play.js');
const {Film,Projector}=$('replay.js');
const {Session}=$('session.js');
const {LESSONS,study,tidy,rebound,findShot}=$('coach.js');
const {viewGoal}=$('cameras.js');
const {h,put,icon}=$('dom.js');
class Lessons extends Session{
constructor(app,{lesson=null}={}){
super(app,'tutorial');const d=app.save.data;d.last={mode:'tutorial'};app.save.write();this.play.wantPaths=true;this.n=lesson??Math.max(0,d.lessons.findIndex(v=>!v));this.k=0;this.tries=0;this.ghosts=null;this.past=null;this.over=false;this.view=null;
this.ui.hud.append(this.bar=h('div',{class:'lesson'}));
}
ready(){this.open(this.n)}
leave(){this.bar.remove();super.leave()}
get q(){return LESSONS[this.n].steps[this.k]}
get camera(){return this.view||this.set.camera}
area(){const a=this.ui.area(),r=this.bar.getBoundingClientRect();if(r.height)a[1]=Math.max(a[1],r.bottom+6);return a}
open(n,k=0,again=false){
const y=this.play,q=LESSONS[n].steps[k],was={angle:y.angle,power:y.power,side:y.side,up:y.up},stay=!again&&(q.keep||q.stay)&&this.n===n&&this.k===k-1;
this.n=n;this.k=k;this.queue.length=0;this.ghosts=null;this.over=false;this.calm=0;this.locked=false;this.still=null;this.set1=false;if(!again){this.tries=0;this.past=null;this.view=q.view||null;this.from=null}
if(!stay)y.lay(again&&this.from?this.from:q.balls,11+n*7+k,{face:true});if(!q.hand)this.from=y.balls();
if(q.watch){this.mine=false;y.turn({hand:false,legal:q.legal,cue:'rosewood',keep:true});y.angle=q.foul.angle-.3;y.phase='off';this.later(1.6,()=>y.auto({...q.foul,pocket:-1}));this.say('');return}
this.mine=true;y.turn({hand:q.hand?'any':false,legal:q.legal||null,eight:!!q.eight,cue:this.gear.cue,keep:true});
if(again&&!q.hand){y.angle=was.angle;y.power=was.power;y.spin(was.side,was.up)}else if(!stay||q.stay){if(q.demo&&!q.hand)y.angle=q.aim??q.demo.angle+(q.turn||0);y.power=q.power||.4;if(q.stay)y.faceNearest()}this.hold();
if(q.eight&&this.tries>=2){y.hand='any';this.say('Not an easy one. You may move the cue ball now.','',6)}else if(!again)this.say('');
}
mayShoot(){if(!this.q.aimOnly)return true;this.say('Not yet. First put the see-through ball on the ring.','',3);return false}
settled(log,shot,film){
const y=this.play,s=y.sim,q=this.q,o=study(film),p=y.paths||{cue:[],ball:[]},rest={};this.mine=false;for(let i=0;i<16;i++)if(s.on(i))rest[i]={x:s.x[i],z:s.z[i]};Object.assign(film,{rest,paths:{cue:tidy(p.cue),ball:tidy(p.ball)}});
if(q.watch){this.app.sound.play('foul');this.say(o.facts.scratch?'Foul. You may put the cue ball anywhere.':'Your turn.','foul',4);this.later(1.5,()=>this.next());return}
const r=q.judge(o,s,q,shot.pocket);this.tries++;this.past={film,touch:o.touch,object:o.object,mark:r.mark||null,ok:r.ok,bounce:q.rail!==undefined?rebound(film,5,q.rail):null};
if(r.ok){this.app.sound.play('good');this.say(r.say,'good',4);this.later(1.3,()=>this.next())}else{this.app.sound.play('move');this.say(r.say,'',7);this.later(1.7,()=>this.open(this.n,this.k,true))}
}
next(){if(this.k+1<LESSONS[this.n].steps.length){this.open(this.n,this.k+1);this.app.sound.play('tap')}else this.finish()}
finish(){
const s=this.app.save,d=s.data;d.lessons[this.n]=Math.min(9,(d.lessons[this.n]||0)+1);s.write();this.over=true;this.mine=false;this.play.phase='off';this.app.sound.play('win');
if(d.lessons.every(Boolean)&&!d.lessonsPaid){this.later(1,()=>this.reward());return}const left=this.later1();this.say(left<0?`Lesson ${this.n+1} is done.`:`Lesson ${this.n+1} is done. Next: ${LESSONS[left].name}.`,'good',9);
}
later1(){const d=this.app.save.data.lessons;for(let i=1;i<=6;i++){const k=(this.n+i)%6;if(!d[k])return k}return -1}
go(){const k=this.later1();if(k>=0)this.open(k);else this.match()}
match(){this.app.start('normal',{rival:'rookie',best:1})}
reward(){
const app=this.app,s=app.save,pay=s.pay('tutorial',[{text:'Six lessons',coins:PAY.tutorial}]);s.data.lessonsPaid=true;s.give('cues','chalkblue');s.write();this.done=true;app.sound.play('coin');
let worn=false;const wear=h('button',{type:'button',class:'btn',onclick:e=>{if(worn)return;worn=s.equip('cues','chalkblue');app.sound.play('buy');e.currentTarget.lastChild.textContent='In your hand';e.currentTarget.disabled=true}},icon('locker'),h('span',{},'Use the new cue'));
app.ui.results({over:'All six lessons',title:'You can play',text:'The Chalk Blue cue is yours. It waits in the Locker.',lines:pay.lines,total:pay.total,paid:pay.paid,balance:s.data.coins,pin:app.pinText(),extra:h('div',{class:'row'},wear),buttons:[['Play my first match',()=>this.match(),'main','play'],['Home',()=>app.leaveTo('home')]]});
}
showMe(){
const y=this.play,q=this.q;if(this.ghosts||this.over||!this.mine||!['aim','place'].includes(y.phase))return;const s=new Sim().copy(y.sim);if(q.demo&&q.demo.place)s.put(0,...q.demo.place);else if(!s.on(0))s.put(0,...y.spot);
const c=q.demo||findShot(s,8);if(!c){y.hand='any';this.say('There is no easy way from here. Move the cue ball first.','',5);return}
const f=new Film(s,c,{cue:this.gear.cue,rolled:[],steep:steepness(s,s.x[0],s.z[0],c.angle,c.up)}),t=new Sim().copy(s),way={cue:[[s.x[0],s.z[0]]],ball:[]};let id=0,n=0;t.strike(c.angle,cueSpeed(c.power),c.side,c.up);
while(t.busy&&t.time<16){t.step();f.step(t);if(++n%4===0){if(t.on(0))way.cue.push([t.x[0],t.z[0]]);if(!id){const e=t.log.find(e=>e.type==='hit'&&e.a===0);if(e)id=e.b}if(id&&t.on(id))way.ball.push([t.x[id],t.z[id]])}}f.end(t.log);
this.ghosts={p:new Projector(f),cmd:c,way:{cue:tidy(way.cue,.002),ball:tidy(way.ball,.002)},phase:y.phase,wait:.5};this.mine=false;y.phase='off';this.app.sound.play('click');this.say(q.eight?`Like this, into the ${POCKETS[c.pocket].name} pocket.`:'Like this.','',4);
}
endShow(){const g=this.ghosts;if(!g)return;this.ghosts=null;this.mine=true;this.play.phase=g.phase;this.hold();this.say('Now you.','',2.5)}
tick(dt){
const g=this.ghosts,y=this.play,q=this.q;if(g){for(const e of g.p.run(dt))this.app.sound.hear({...e,v:(e.v||0)*.45});if(!g.p.playing&&(g.wait-=dt)<0)this.endShow();return}
if(q.aimOnly&&this.mine&&y.phase==='aim'){const off=Math.abs(wrap(y.angle-q.demo.angle)),moved=Math.abs(wrap(y.angle-(this.was??0)));this.was=y.angle;this.near=clamp(1-off/.09,0,1);if(off<.012&&moved<.004){this.calm+=dt;if(this.calm>.4){this.calm=0;this.app.sound.play('good');this.next()}}else this.calm=0}
}
down(p){if(this.ghosts){this.endShow();return}super.down(p)}
act(name,v){if(name==='view'&&!this.reel)this.view=null;if(this.ghosts&&name!=='pause'&&name!=='view'&&name!=='zoom')return;super.act(name,v)}
ownKey(e,k){if(this.over&&k==='Enter'&&!(document.activeElement&&document.activeElement.closest('button'))){this.go();return true}if(k==='h'&&!e.repeat){this.showMe();return true}return false}
restart(){this.open(this.n)}
pauseInfo(){return {text:`Lesson ${this.n+1} of 6. Finished lessons stay finished.`,restart:'Start this lesson again'}}
hud(){
const d=this.app.save.data.lessons,q=this.q,L=LESSONS[this.n],can=!this.over&&!q.watch;
this.ui.set('lesson',[this.n,this.k,this.over,d,can,!!this.ghosts],()=>{
const was=document.activeElement&&this.bar.contains(document.activeElement)?document.activeElement.dataset.k:null,b=e=>{if(!this.ui.byKeys)e.currentTarget.blur()};
this.bar.replaceChildren();put(this.bar,[h('div',{class:'steps',role:'group','aria-label':'Lessons'},LESSONS.map((l,i)=>h('button',{type:'button',data:{k:i},class:(i===this.n?'on ':'')+(d[i]?'ok1':''),title:l.name,'aria-label':`Lesson ${i+1}: ${l.name}${d[i]?', done':''}`,'aria-current':i===this.n?'step':null,onclick:e=>{b(e);this.app.sound.play('click');this.open(i)}},d[i]&&i!==this.n?icon('check'):i+1))),
h('b',{},L.name),h('p',{role:'status'},this.over?'Done. Go on, or play it once more.':q.text),can?h('button',{type:'button',class:'btn',data:{k:'show'},disabled:!!this.ghosts,title:'See how it is done (H)',onclick:e=>{b(e);this.showMe()}},icon('eye'),h('span',{},'Show me')):null]);
if(was){const e=this.bar.querySelector(`[data-k="${was}"]`);e&&e.focus({preventScroll:true})}const t=this.bar.offsetHeight;if(t!==this.tall){this.tall=t;this.app.layout()}
});
const o=super.hud(),g=this.ghosts;if(g){o.side=g.cmd.side;o.up=g.cmd.up;o.power=g.cmd.power;o.shoot=false;o.foot=[]}o.hint=this.over?null:q.spinHint??null;if(q.watch)o.replay=false;return o;
}
cards(){return {left:null,mid:null,right:null}}
foot(){if(!this.over||this.done)return [];const k=this.later1();return [k>=0?['Next lesson',()=>this.go(),'main','next']:['Play a match',()=>this.match(),'main','play'],['Once more',()=>this.open(this.n),'','replay']]}
goal(){const q=this.q;if(!q.near||this.camera!=='wide'||this.play.phase==='place')return super.goal();const g=viewGoal(this.app.cam,'wide',{x:0,z:0,angle:0,zoom:1,yaw:this.yaw,pitch:this.pitch}),z=1.62*this.zoom;g.dist/=z;g.t=[q.near[0],0,q.near[1]];return g}
decorate(v,s,dt,film){
const q=this.q,f=v.flats,t=v.time,thin=v.thin||0,w=Math.max(.0024,thin*1.9),beat=.5+.5*Math.sin(t*4),g=this.ghosts,P=this.past;if(this.done)return;
if(q.pocket!==undefined&&!q.eight){const p=POCKETS[q.pocket],o={y:RAIL_TOP+.0036};f.ring(p.x,p.z,.071,.006,MINT,.95,o);f.glow(p.x,p.z,.19,MINT,.42+.2*beat,o)}
if(q.ghost){const n=this.near||0;f.ring(q.ghost[0],q.ghost[1],R,w*1.5,MINT,1,{dashes:n>.85?0:12,turn:t*.5});f.glow(q.ghost[0],q.ghost[1],.08,MINT,.2+.5*n)}
if(q.zone){const z=q.zone,on=s.on(0)&&Math.hypot(s.x[0]-z.x,s.z[0]-z.z)<z.r;f.disc(z.x,z.z,z.r,MINT,on?.32:.17);f.ring(z.x,z.z,z.r,Math.max(.004,thin*2.2),MINT,.95)}
if(q.line){const l=q.line,u=l.u,a=l.ghost,n=[-u[1],u[0]],m=q.past,d=.11;f.line(a[0]-n[0]*.24,a[1]-n[1]*.24,a[0]+n[0]*.24,a[1]+n[1]*.24,w*1.5,MINT,1,{dash:.03});for(const k of [-.16,0,.16]){const x=a[0]+n[0]*k+u[0]*m*.045,z=a[1]+n[1]*k+u[1]*m*.045;f.arrows(x,z,x+u[0]*m*d,z+u[1]*m*d,.05,MINT,.8,{size:.055,speed:1.4,list:'mix'})}}
if(q.rail!==undefined){const r=RAILS[q.rail],i=.012;f.line(r.px+r.nx*i,r.pz+r.nz*i,r.qx+r.nx*i,r.qz+r.nz*i,.007,MINT,.55);const [x,z]=q.mark;f.tri(x+r.nx*.045,z+r.nz*.045,.03+.004*beat,Math.atan2(-r.nz,-r.nx)-Math.PI/2,MINT,1);f.glow(x+r.nx*.02,z+r.nz*.02,.1,MINT,.4+.3*beat)}
const l=film?film.paths:P&&!this.over&&(this.mine||g||s===this.play.sim&&this.play.phase==='off')?P.film.paths:null;if(l&&!g){f.path(l.cue,w*.8,GOLD,film?.9:.5);f.path(l.ball,w,GOLD,film?.9:.8)}
if(!film&&P&&q.cut&&P.mark&&P.touch&&!g){                          // where the ball was hit, and where it should be hit
const [x,z]=P.object,h1=[P.touch[0],P.touch[1]],h2=[x-q.cut[0]*2*R,z-q.cut[1]*2*R];f.ring(h1[0],h1[1],R,w,HOT,.95,{dashes:12});f.ring(h2[0],h2[1],R,w*1.4,MINT,1);f.disc((x+h1[0])/2,(z+h1[1])/2,.0065,HOT,1,{y:R,list:'top'});f.disc((x+h2[0])/2,(z+h2[1])/2,.0065,MINT,1,{y:R,list:'top'})}
if(!film&&P&&P.bounce&&!g){const b=P.bounce;f.line(b.a.x,b.a.z,b.x,b.z,w,GOLD,.9);const d=Math.hypot(b.b.x-b.x,b.b.z-b.z)||1,k=Math.min(1,.6/d);f.line(b.x,b.z,b.x+(b.b.x-b.x)*k,b.z+(b.b.z-b.z)*k,w,GOLD,.9);const r=RAILS[q.rail];f.line(b.x,b.z,b.x+r.nx*.2,b.z+r.nz*.2,w*.7,[255,255,255],.6,{dash:.02})}
if(g){f.path(g.way.cue,w,MINT,.9,.026);f.path(g.way.ball,w,MINT,.9,.026)}
}
dressScene(o,sim,film){
const g=this.ghosts;if(film||!g)return o;const p=g.p,s=p.sim,a=[0,0,0],real=this.play.sim,l=[],c=g.cmd,b=p.film.start;
for(let i=0;i<16;i++)if(s.on(i)||s.state[i]===3){p.at(i,a);if(real.on(i)&&Math.hypot(a[0]-real.x[i],a[2]-real.z[i])<.0015)continue;l.push({id:i,x:a[0],y:a[1],z:a[2],r:s.r[i],q:[...s.q.subarray(i*4,i*4+4)],a:.55,color:[.8,1,.93]})}
if(p.t<.25)o.cues=[cuePose(this.gear.cue,b.x[0],b.r[0],b.z[0],c.angle,c.side,c.up,p.film.steep,p.t<0?strokeGap(p.t,c.power):-Math.min(.05,p.t*.6),{r:b.r[0],alpha:.62*clamp(1-p.t*5,0,1)})];o.ghost=l;return o;
}
labels(sim,at){
super.labels(sim,at);const P=this.past,q=this.q,v=this.app.view,l=[],put=(text,x,z,cls,dy=0,dx=0)=>{const s=v.spot(x,R,z);if(s[2]>0)l.push({text,x:s[0]+dx,y:s[1]+dy,cls})};
if(!this.over&&!this.ghosts&&P&&!P.ok){
if(q.cut&&P.mark&&P.mark!=='right'&&P.touch)put(P.mark==='thick'?'Too thick here':'Too thin here',P.touch[0],P.touch[1],'bad',34);
if(P.bounce){const b=P.bounce,m=(a,k)=>[b.x+(a.x-b.x)*k,b.z+(a.z-b.z)*k],d1=Math.hypot(b.a.x-b.x,b.a.z-b.z)||1,d2=Math.hypot(b.b.x-b.x,b.b.z-b.z)||1;const way=Math.sign(b.a.x-b.b.x)||1;put(`in ${Math.round(b.in)}°`,...m(b.a,Math.min(1,.12/d1)),'gold',0,42*way);put(`out ${Math.round(b.out)}°`,...m(b.b,Math.min(1,.24/d2)),'gold',0,-42*way)}
}this.ui.labels(l);
}
}
return {Lessons}});
def('app.js',()=>{
const {GAME,ITEMS,QUALITY,PAY,MODES,RIVALS}=$('data.js');
const {View}=$('view.js');
const {Camera}=$('cameras.js');
const {Bits}=$('bits.js');
const {Save}=$('save.js');
const {Sound}=$('sound.js');
const {UI,button,fmt}=$('ui.js');
const {Hands}=$('input.js');
const {Play}=$('play.js');
const {Title}=$('title.js');
const {Normal}=$('normal.js');
const {part,bytes}=$('parts.js');
const {h,logo}=$('dom.js');
const bay=$('rooms/bay.js');
class App{
constructor(canvas,root,o={}){
this.canvas=canvas;this.o=o;let store=null;try{store=window.localStorage}catch{}
this.save=new Save(store);this.sound=new Sound(this.save.data.settings);this.ui=new UI(this,root);this.sound.oncaption=t=>this.ui.caption(t);this.save.onblocked=()=>this.ui.say('This browser stopped saving. Your progress lasts until you close the page. Settings can copy it.','foul',8);
this.cam=new Camera();this.bits=new Bits();this.stage=null;this.hearer=null;this.paused=false;this.slow=[];this.watchers=[];
}
get data(){return this.save.data}
get gear(){return this.save.data.gear}
async boot(){
this.ui.loading('Chalking the cues',.1);try{await Promise.race([document.fonts.load('40px Pool24','8'),new Promise(r=>setTimeout(r,2500))])}catch{}
try{this.view=new View(this.canvas)}catch(e){this.noPicture(e);return false}
this.view.gpu.onlost=()=>{this.ui.loading('The graphics card needs a moment',.5);this.lostT=setTimeout(()=>this.noPicture(new Error('context-lost')),9000)};const back=this.view.gpu.onback;this.view.gpu.onback=()=>{clearTimeout(this.lostT);back&&back();this.ui.loaded()};
this.play=new Play(this);this.hands=new Hands(this,this.canvas);this.pickQuality();this.settings();
addEventListener('resize',()=>this.layout());document.addEventListener('fullscreenchange',()=>this.layout());document.addEventListener('visibilitychange',()=>this.hidden(document.hidden));
addEventListener('storage',e=>{if(e.key&&e.key.startsWith('pool24z.save'))this.save.refresh()});addEventListener('pointerdown',()=>this.sound.unlock(),true);
this.ui.loading('Switching on the lamp',.55);await this.dress(this.gear);this.layout();this.ui.loading('Ready',1);
this.last=performance.now();this.loop=t=>{this.frame(t);if(!this.stop)requestAnimationFrame(this.loop)};requestAnimationFrame(this.loop);
if(!this.data.welcomed)this.welcome();else this.home();this.ui.loaded();return true;
}
noPicture(e){
this.stop=true;this.ui.loaded();const lost=e&&e.message==='context-lost';this.ui.show('welcome',h('div',{class:'box'},h('div',{class:'hero',html:logo(72)}),h('h2',{},'No 3D picture'),h('p',{},lost?'The graphics card stopped answering. Your save is safe.':'pool24z needs WebGL 2, and this browser does not offer it right now.'),h('ul',{class:'small'},['Update the browser, then try again.','In the browser settings, switch on “graphics acceleration” and restart the browser.','Close other tabs with games or videos.'].map(t=>h('li',{},t))),h('div',{class:'row end'},button('Try again',()=>location.reload(),{class:'main'}))));
}
frame(now){
const raw=now-this.last;this.last=now;if(document.hidden||this.asleep)return;const dt=Math.min(.1,Math.max(0,raw/1000)),s=this.stage,v=this.view;if(!s||v.gpu.lost)return;this.measure(raw);
this.advance(dt);
}
advance(dt){
const s=this.stage,v=this.view,c=this.cam;if(!this.paused){v.time+=dt;s.update(dt);this.bits.step(dt);if(this.room&&this.room.live)this.room.live(dt,this.room.s,this);for(const w of this.watchers)w(dt)}
const g=(s.reel&&s.reel.goal?s.reel:s).goal();if(g)c.go(g,(s.reel&&s.reel.speed?s.reel:s).speed());if(!this.paused||!c.now)c.step(dt);
v.flats.clear();v.sprites.n=0;const box=v.look().walls,o=c.out(box);v.camera(o);const e=this.sound.ear,yaw=c.now.yaw;e[0]=Math.cos(yaw);e[1]=-Math.sin(yaw);
const scene=s.scene(dt);if(this.over)this.over.paint(v,dt,scene);this.bits.paint(v.sprites);v.draw(scene);if(s.after)s.after(v,scene);
if(s.labels&&scene.sim&&!s.reel)s.labels(scene.sim,scene.at);if(s.hud&&!s.reel&&!this.ui.hud.inert||s.hud&&!s.reel&&this.ui.hud.hidden)this.ui.play(s.hud());
if(!s.reel)this.sound.rolling(this.play.phase==='roll'&&!this.paused?this.play.sim:null);this.sound.pump();if(!this.paused)this.sound.life(dt,this.play.phase==='roll'||this.play.phase==='pull');
}
measure(ms){
if(ms>400){this.slow.length=0;return}const l=this.slow;l.push(ms);if(l.length<90)return;const a=l.slice().sort((x,y)=>x-y),mid=a[45],high=a[80];this.pace=mid;l.length=0;if(this.data.settings.quality!=='auto')return;const v=this.view,now=v.soften||1;
if(mid>30||high>46){if(now>.7)v.soften=Math.max(.65,now-.12);else if(v.level!=='low'){v.soften=1;v.quality(v.level==='high'?'mid':'low')}else return;this.layout()}
else if(mid<14&&now<1&&(this.calmed=(this.calmed||0)+1)>4){this.calmed=0;v.soften=Math.min(1,now+.08);this.layout()}
}
pickQuality(){
const q=this.data.settings.quality,v=this.view;v.soften=1;if(q!=='auto'){v.quality(q);return}let n='';try{n=v.gpu.name()}catch{}const cores=navigator.hardwareConcurrency||4,mem=navigator.deviceMemory||8,cros=/CrOS|Android/.test(navigator.userAgent),weak=/SwiftShader|llvmpipe|Mali|Adreno|PowerVR|Intel.*(HD|UHD)|Celeron|Pentium/i.test(n);
v.quality(cros&&(weak||mem<=4)||/SwiftShader|llvmpipe/i.test(n)||mem<=4&&cores<=4?'low':weak||cros?'mid':/RTX|RX [5-9]|GTX 1[06-9]|Apple M|Arc/i.test(n)?'high':'mid');
}
layout(){
if(!this.view)return;const w=innerWidth,h=innerHeight;this.view.resize(w,h,devicePixelRatio||1);this.cam.size(w,h,this.stage&&this.stage.area?this.stage.area():this.ui.area());this.stage&&this.stage.resize&&this.stage.resize();
}
settings(){const s=this.data.settings,c=document.documentElement.classList;this.cam.motion=s.motion;this.cam.shakes=s.shake;this.sound.s=s;this.sound.levels();c.toggle('still',!s.motion);c.toggle('midnight',s.board==='midnight'&&this.save.found>=20)}
changed(k){if(k==='all'){this.settings();this.pickQuality();this.dress(this.gear);this.home();return}if(k==='quality'){this.pickQuality();this.layout()}this.settings()}
hidden(on){this.sound.sleep(on);this.last=performance.now();this.slow.length=0;if(on&&this.stage&&this.stage.hud&&!this.ui.open&&this.stage.pauseInfo)this.pause()}
fullscreen(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().catch(()=>this.ui.say('This browser does not allow full screen here.'))}
async dress(gear,{quiet=false,thin=false}={}){
const v=this.view,cloth=ITEMS.cloth.find(c=>c.id===gear.cloth)||ITEMS.cloth[0];if(this.worn?.balls!==gear.balls)v.setBalls(gear.balls);if(this.worn?.cloth!==gear.cloth)v.setCloth(cloth.color);const before=this.worn?.room;this.worn={...gear,room:before};
if(before!==gear.room){const want=this.wanted=gear.room,m=await this.fetchRoom(want,quiet,thin);if(!m||this.wanted!==want)return false;this.room=m.room;m.room.s=m.room.state?m.room.state():{};const l=m.light;v.setRoom(m.room,{room:l&&bytes(l.room),top:l&&bytes(l.top),table:l&&bytes(l.table)});this.worn.room=want;this.sound.ambience(m.room);this.sound.music(this.musicName||want);this.stage&&this.stage.moved&&this.stage.moved()}
else if(this.worn.cloth!==this.photographed)v.capture();this.photographed=gear.cloth;return true;
}
async fetchRoom(id,quiet,thin){if(id==='bay')return bay;return this.fetchPart('rooms/'+id,'Opening '+(ITEMS.rooms.find(r=>r.id===id)||{}).name,quiet,thin)}
async fetchPart(name,text,quiet=false,thin=false){
let k=.12,t;for(let turn=0;;turn++){
if(!quiet){this.ui.loading(text,k,thin);t=setInterval(()=>{k+=(.92-k)*.12;this.ui.loading(text,k,thin)},90)}
try{const m=await part(name,turn);clearInterval(t);if(!quiet)this.ui.loaded();return m}catch(e){clearInterval(t);this.ui.loaded();if(!await this.ui.ask({title:'That did not load',text:'Something is missing: the connection may be gone. Your save is safe.',buttons:[['Try again',true,'main'],['Go back',false]]}))return null}
}
}
enter(stage){if(this.stage&&this.stage.leave)this.stage.leave();this.stage=stage;this.paused=false;this.layout()}
welcome(){this.enter(new Title(this));this.ui.hideHud();const go=()=>{this.data.welcomed=true;this.save.write()};this.ui.welcome({learn:()=>{go();this.start('tutorial')},play:()=>{go();this.start('normal',{rival:'rookie',best:1})}})}
home(){
this.musicName=null;this.sound.quiet(false);this.sound.music(this.worn?.room);if(!(this.stage instanceof Title))this.enter(new Title(this));this.ui.hideHud();this.dress(this.gear);const d=this.data,r=d.resume,l=d.last;let again=null;
if(r){const n=MODES.find(m=>m.id===r.mode)?.name;again={text:'Continue',note:r.mode==='normal'?`${n} vs ${(RIVALS.find(x=>x.id===r.match.rival)||{}).name}`:n,act:()=>this.resume()}}else if(l){const m=MODES.find(x=>x.id===l.mode);if(m)again={text:'Again',note:m.name+(l.rival?` vs ${RIVALS.find(x=>x.id===l.rival)?.name}`:''),act:()=>this.start(l.mode,l)}}
this.ui.home({again,lobby:this.stage.lobby(),logo:e=>this.stage.moon(e),play:()=>this.modes(),locker:()=>this.leaveTo('locker'),shop:()=>this.leaveTo('shop'),challenges:()=>this.ui.challenges({back:()=>this.home(),shop:()=>this.leaveTo('shop')}),secrets:()=>this.leaveTo('secrets'),settings:()=>this.ui.settings({back:()=>this.home()})});this.stage.point('play');
}
point(id){this.stage&&this.stage.point&&this.stage.point(id)}
modes(){this.ui.modes({back:()=>this.home(),lock:e=>this.stage.lock&&this.stage.lock(e),pick:id=>id==='normal'?this.setup():this.start(id)})}
setup(){const l=this.data.last&&this.data.last.rival?this.data.last:{};this.ui.setup({rival:l.rival||'regular',best:l.best||1,bonus:PAY.normal.win,back:()=>this.modes(),start:(rival,best)=>this.start('normal',{rival,best})})}
async leaveTo(where){
if(where==='home'){this.home();return}if(!(this.stage instanceof Title)&&this.stage)this.home();
if(where==='shop'||where==='locker'){const {Shop}=await Promise.resolve($('shop.js'));this.enter(new Shop(this,where));this.stage.open()}else if(where==='secrets'){const {Book}=await Promise.resolve($('book.js'));new Book(this).open()}
}
async start(mode,o={}){
const r=this.data.resume;if(r&&!o.resume&&!o.force){const n=MODES.find(m=>m.id===r.mode)?.name;const ok=await this.ui.ask({title:'You have a game waiting',text:`A game of ${n} is still open. If you start something new, it is gone.`,buttons:[['Start new',true,'main'],['Continue the old one',null],['Cancel',false]],escape:false});if(ok===null){this.resume();return}if(!ok)return}
if(!o.resume){this.data.resume=null}await this.dress(this.gear);this.ui.close();this.bits.clear();
if(mode==='normal')this.enter(new Normal(this,o));
else{const m=await this.modeOf(mode);if(!m){this.home();return}this.enter(new m(this,o))}
if(this.stage.ready)this.stage.ready();this.ui.hud.inert=false;this.layout();
}
async modeOf(mode){if(mode==='crazy')return (await Promise.resolve($('crazy.js'))).Crazy;if(mode==='practice')return (await Promise.resolve($('practice.js'))).Practice;if(mode==='tutorial')return (await Promise.resolve($('lessons.js'))).Lessons;if(mode==='china'){const m=await this.fetchPart('show/china','Waking up the tiger');return m&&m.China}return null}
resume(){const r=this.data.resume;if(!r){this.home();return}this.start(r.mode,{...r,resume:r})}
pause(){
const s=this.stage;if(!s||!s.pauseInfo||this.paused||s.done)return;if(s.reel)s.closeReel();s.drop&&s.drop();const i=s.pauseInfo();this.paused=true;this.sound.play('back');
const resume=()=>{this.paused=false;this.ui.close();this.last=performance.now();s.resumed&&s.resumed()},sure=async(text)=>!i.confirm||await this.ui.ask({title:'Start again?',text:i.confirm,buttons:[[text,true,'main'],['Keep playing',false]]});
const show=()=>this.ui.pause({text:i.text,resume,settings:()=>this.ui.settings({back:show}),restartText:i.restart,restart:i.restart?async()=>{if(await sure('Restart')){this.paused=false;this.ui.close();s.restart()}}:null,exit:async()=>{if(!i.leave||await this.ui.ask({title:'Leave this run?',text:i.leave,buttons:[['Leave',true,'main'],['Keep playing',false]]})){this.paused=false;s.quit&&s.quit();this.home()}}});show();
}
act(name,v){const s=this.stage;s&&s.act&&s.act(name,v)}
say(text,tone,t){this.ui.say(text,tone,t)}
found(id,o={}){this.secrets&&this.secrets.found(id,o)}
typed(k){return !!(this.stage&&this.stage.typed&&this.stage.typed(k))}
needPocket(){this.stage.needPocket&&this.stage.needPocket()}
mayShoot(){const s=this.stage;return !(s&&s.mayShoot&&s.mayShoot()===false)}
struck(c){this.sound.play('none');this.cam.hit(c.power>.8?.35:0);const s=this.play.sim;this.bits.chalk(s.x[0]-Math.cos(c.angle)*.03,.03,s.z[0]-Math.sin(c.angle)*.03,Math.round(3+c.power*7),.3+c.power*.6)}
heard(e,s){this.sound.hear(e);if(e.type==='hit'&&e.v>4.2)this.cam.hit(.5);this.hearer&&this.hearer.event&&this.hearer.event(e,s)}
track(on,n,key){for(const q of this.save.track(on,n,key)){this.sound.play('coin');this.ui.say(`Challenge done: ${q.text}. Collect ${q.coins} coins on the Challenges page.`,'good',5)}}
pinText(){const p=this.data.pin;if(!p)return '';const [k,id]=p.split(':'),i=ITEMS[k].find(x=>x.id===id);if(!i)return '';return this.data.coins>=i.price?`Enough for ${i.name}.`:`${fmt(i.price-this.data.coins)} more for ${i.name}.`}
key(e,k,typing){
if(typing&&k!=='Escape')return false;if(this.stop)return false;if(this.ui.key(e))return true;if(this.typed(k))return true;
if(!this.ui.modal.hidden)return false;if(k==='f'&&!e.repeat){this.fullscreen();return true}if(k==='m'&&!e.repeat){const s=!this.data.settings.muted;this.save.set('muted',s);this.settings();this.ui.say(s?'Sound off':'Sound on','',1.5);return true}
if(!this.ui.screen.hidden)return false;return !!(this.stage&&this.stage.key&&this.stage.key(e,k));
}
}
return {App,GAME,QUALITY}});
def('main.js',()=>{
const {App}=$('app.js');
function begin(o={}){
const app=new App(document.getElementById('table'),document.getElementById('ui'),o);app.boot().catch(e=>{console.error(e);app.noPicture(e)});return app;
}
return {begin}});
const app=$('main.js').begin();
})();
