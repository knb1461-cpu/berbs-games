// What you can buy for the table besides balls, cue and cloth: frame, pockets, a light under the frame, a picture on the cloth, and
// effects. Nothing here changes how a ball rolls.
import {ITEMS} from './data.js';
import {POCKETS,HX,HZ} from './table.js';
import {EX,EZ,FLOOR} from './model.js';
import {canvas} from './paint.js';
import {Texture} from './gl.js';
import {clamp,TAU} from './math.js';
import {GLOW,PAPER} from './bits.js';

const find=(k,id)=>ITEMS[k].find(i=>i.id===id)||ITEMS[k][0],b255=c=>c.map(v=>clamp(v*255,0,255));
// The colors of a rainbow that turns slowly, without bright jumps
export const rainbow=t=>[0,1,2].map(k=>.55+.45*Math.cos(t*.5+k*TAU/3));
// The looks of frame and pockets together, for tableMesh()
export const frameOf=gear=>({...(find('tables',gear.table).style||{}),...(find('pockets',gear.pocket).ring?{ring:find('pockets',gear.pocket).ring}:{})});

// The pictures for the cloth: white on nothing, 2 to 1
export function decalSheet(id,c=canvas(1024,512)){
  const g=c.getContext('2d'),W=1024,H=512;g.clearRect(0,0,W,H);g.strokeStyle=g.fillStyle='#fff';g.lineWidth=7;g.lineCap=g.lineJoin='round';const ring=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,TAU);g.stroke()};
  if(id==='eight'){ring(512,256,190);ring(512,256,206);g.lineWidth=34;ring(512,182,52);ring(512,314,68)}
  else if(id==='moon'){g.beginPath();g.arc(512,256,190,.75,TAU-.75);g.arc(600,256,139,TAU-1.18,1.18,true);g.fill();g.lineWidth=5;ring(512,256,216);for(let i=0;i<24;i++){const a=i/24*TAU;g.beginPath();g.arc(512+Math.cos(a)*236,256+Math.sin(a)*236,4,0,TAU);g.fill()}}
  else if(id==='bolt'){for(const [x,s] of [[330,1],[694,-1]]){g.save();g.translate(x,256);g.scale(s,1);g.beginPath();for(const [a,b] of [[40,-210],[-95,30],[-5,30],[-45,210],[105,-45],[12,-45]])g.lineTo(a,b);g.closePath();g.fill();g.restore()}}
  else if(id==='grid'){g.lineWidth=4;for(let i=-9;i<=9;i++){g.beginPath();g.moveTo(512+i*26,250);g.lineTo(512+i*130,500);g.stroke()}for(let i=0;i<8;i++){const y=250+250*(i/7)**2;g.beginPath();g.moveTo(60,y);g.lineTo(964,y);g.stroke()}g.beginPath();g.arc(512,232,150,Math.PI,TAU);g.fill();g.globalCompositeOperation='destination-out';for(let i=0;i<6;i++)g.fillRect(340,210-i*22,344,9-i);g.globalCompositeOperation='source-over'}
  else if(id==='stars'){const P=[[170,140],[262,210],[352,172],[452,262],[420,372],[566,400],[560,258],[668,150],[790,190],[884,110],[846,330],[720,372]];g.lineWidth=3;for(const l of [[0,1,2,3,6,7,8,9],[3,4,5,6],[8,10,11,5]]){g.beginPath();for(const i of l)g.lineTo(...P[i]);g.stroke()}for(const [x,y] of P){g.beginPath();for(let k=0;k<8;k++){const r=k%2?6:17,a=k/8*TAU;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.closePath();g.fill()}for(let i=0;i<70;i++){g.beginPath();g.arc((i*211)%960+32,(i*i*37)%440+36,1.6+i%3,0,TAU);g.fill()}}
  else if(id==='arrow'){g.lineWidth=14;g.beginPath();for(const [x,y] of [[230,196],[620,196],[620,110],[800,256],[620,402],[620,316],[230,316]])g.lineTo(x,y);g.closePath();g.stroke();g.font='92px Pool24,sans-serif';g.textAlign='center';g.fillText('THIS WAY UP',446,290)}
  return c;
}

// Small pictures of these things for the shelves of the Shop
const PICS=new Map();
export function swatch(kind,i){
  const key=kind+i.id,W=264,H=132;let c=PICS.get(key);if(!c){c=canvas(W,H);const g=c.getContext('2d');PICS.set(key,c);g.fillStyle='#120d26';g.fillRect(0,0,W,H);const s=i.style||{},hexa=a=>`rgb(${a.map(v=>Math.round(clamp(v,0,1)*255))})`,dot=(x,y,r,f)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
    if(kind==='tables'||kind==='pockets'){
      const wood=s.wood||'#6b3a1f',trim=(s.trim||'#c9993f'),k=kind==='pockets'?1.55:1;g.save();g.scale(k,k);const q=g.createLinearGradient(0,0,0,44);q.addColorStop(0,wood);q.addColorStop(1,s.body||'#3f2212');g.fillStyle=q;g.fillRect(0,0,W,H);g.fillStyle='rgba(255,255,255,.08)';for(let n=0;n<9;n++)g.fillRect(0,4+n*4,W,1);g.fillStyle='#0c5234';g.fillRect(40,40,W,H);g.fillStyle='#12784a';g.fillRect(52,52,W,H);g.fillStyle=trim;g.beginPath();g.moveTo(0,0);g.lineTo(74,0);g.quadraticCurveTo(70,40,40,42);g.quadraticCurveTo(38,72,0,76);g.fill();const r=i.ring;if(r&&r.glow){g.shadowColor=r.color;g.shadowBlur=22}dot(34,34,27,r?r.color:'#a97a2c');g.shadowBlur=0;dot(34,34,22,'#050507');if(i.swirl){g.lineWidth=3;for(let n=0;n<3;n++){g.strokeStyle=`rgba(255,${150+n*30},60,${.9-n*.2})`;g.beginPath();g.arc(34,34,18-n*5,n,n+4.4);g.stroke()}}g.fillStyle=s.inlay||'#f2ead2';for(const x of [110,166,222]){g.beginPath();g.moveTo(x,15);g.lineTo(x+5,21);g.lineTo(x,27);g.lineTo(x-5,21);g.fill()}g.restore()}
    else if(kind==='lights'){const l=i.id==='rainbow'?[['#ff5a7a',.2],['#ffe14a',.5],['#4ad8ff',.8]]:[[i.color?hexa(i.color):'#3a3454',.5]];for(const [f,x] of l){const q=g.createRadialGradient(W*x,98,4,W*x,98,i.id==='rainbow'?80:120);q.addColorStop(0,f);q.addColorStop(1,'transparent');g.fillStyle=q;g.fillRect(0,0,W,H)}g.fillStyle='#4a2a18';g.fillRect(42,44,180,22);g.fillStyle='#12784a';g.fillRect(50,38,164,7);g.fillStyle='#2a170d';for(const x of [56,128,200])g.fillRect(x,66,9,42)}
    else if(kind==='decals'){const q=g.createRadialGradient(W/2,H/2,10,W/2,H/2,150);q.addColorStop(0,'#178a57');q.addColorStop(1,'#0a4a2d');g.fillStyle=q;g.fillRect(0,0,W,H);if(i.id!=='none'){g.globalAlpha=.8;g.drawImage(decalSheet(i.id),0,0,W,H);g.globalAlpha=1}}
    else{const q=g.createRadialGradient(W/2,H/2,8,W/2,H/2,150);q.addColorStop(0,'#12784a');q.addColorStop(1,'#07301d');g.fillStyle=q;g.fillRect(0,0,W,H);const rnd=n=>{const v=Math.sin(n*91.7)*43758.5;return v-Math.floor(v)};
      if(i.id==='puff'||i.id==='none')for(let n=0;n<(i.id==='puff'?26:5);n++)dot(W/2-30+rnd(n)*74-(i.id==='puff'?0:-10),H/2-22+rnd(n+40)*46,(i.id==='puff'?9:2)+rnd(n+80)*9,'rgba(150,185,230,.28)');
      else if(i.id==='sparks'){g.strokeStyle='#ffc45a';g.lineWidth=2.5;for(let n=0;n<22;n++){const a=rnd(n)*TAU,r=14+rnd(n+9)*16,l=10+rnd(n+30)*26;g.beginPath();g.moveTo(W/2+Math.cos(a)*r,H/2+Math.sin(a)*r);g.lineTo(W/2+Math.cos(a)*(r+l),H/2+Math.sin(a)*(r+l));g.stroke()}}
      else if(i.id==='confetti'){const f=['#ff4d80','#4dc8ff','#ffd940','#80ff80','#c066ff'];for(let n=0;n<60;n++){g.save();g.translate(20+rnd(n)*224,8+rnd(n+70)*116);g.rotate(rnd(n+140)*6);g.fillStyle=f[n%5];g.fillRect(-5,-2.5,10,5);g.restore()}}
      else if(i.id==='comet'){const t=g.createLinearGradient(20,0,196,0);t.addColorStop(0,'transparent');t.addColorStop(1,'#6ac8ff');g.fillStyle=t;g.beginPath();g.moveTo(16,104);g.lineTo(196,46);g.lineTo(206,80);g.fill()}
      else if(i.id==='shock'){for(let n=0;n<4;n++){g.strokeStyle=`rgba(200,160,255,${.9-n*.2})`;g.lineWidth=5-n;g.beginPath();g.ellipse(W/2,H/2,26+n*26,15+n*14,0,0,TAU);g.stroke()}}
      else for(let n=0;n<46;n++){g.fillStyle=['#ff00cc','#00ffff','#fff','#0c0c0c'][n%4];g.fillRect(W/2-64+Math.floor(rnd(n)*16)*8,H/2-44+Math.floor(rnd(n+50)*11)*8,8,8)}
      const bx=i.id==='comet'?204:W/2,by=i.id==='comet'?62:H/2;if(i.id!=='confetti'){dot(bx,by,17,'#f3ead2');dot(bx-5,by-6,4,'#fff')}}}
  const o=canvas(W,H);o.getContext('2d').drawImage(c,0,0);return o;
}

export class Decor{
  constructor(app){this.app=app;this.gear={};this.sheets={};this.trail=[];this.demo=0}
  wear(gear){this.gear={light:gear.light,pocket:gear.pocket,decal:gear.decal,effect:gear.effect}}
  get effect(){return this.app.data.settings.motion||this.gear.effect==='none'?this.gear.effect:'none'}
  light(t){const l=find('lights',this.gear.light);return l.id==='none'?null:l.color||rainbow(t)}
  // Flat light on the cloth and the floor. Called before a picture is drawn.
  paint(v,scene){
    if(scene.noBody||scene.bare||scene.reel)return;const t=v.time,f=v.flats,p=find('pockets',this.gear.pocket),l=this.light(t);
    if(l){const c=b255(l);for(const [x,z,r] of [[0,0,2.5],[-1.1,0,1.5],[1.1,0,1.5]])f.glow(x,z,r,c,.34,{y:FLOOR+.006})}
    if(p.glow){const c=b255(p.color);for(const q of POCKETS){f.glow(q.x,q.z,.15,c,.3*p.glow,{y:.0016,hole:.055});f.ring(q.x,q.z,.0585,.006,c,.85,{y:-.004,list:'add'});if(p.swirl)for(let k=0;k<3;k++)f.ring(q.x,q.z,.05-.014*k,.007,c,.7-.16*k,{y:-.016-.018*k,list:'add',dashes:3+k,turn:t*(1.4+k*.7)*(k%2?-1:1)})}}
  }
  // The strip of light below the frame
  solid(v){
    const l=this.light(v.time);if(!l)return;v.thing('gearstrip',()=>v.build(m=>{m.use('#ffffff',{r:.5,g:1.6});const X=EX-.012,Z=EZ-.012,y=-.222;for(const s of [-1,1]){m.box(0,y,s*Z,X*2,.008,.01);m.box(s*X,y,0,.01,.008,Z*2)}}),0,0,0,[0,0,0,1],1,{uTint:[...l,1]});v.kit().with({uTint:v.tint});
  }
  ink(v){
    const id=this.gear.decal;if(!id||id==='none')return;const s=this.sheets[id]||(this.sheets[id]=new Texture(v.gpu,{w:1024,h:512,source:decalSheet(id)})),dark=v.cloth[0]*.3+v.cloth[1]*.59+v.cloth[2]*.11>.2;v.ink(s,0,0,.96,.48,0,dark?[16,18,26]:[255,250,232],dark?.34:.24);
  }
  // ── effects ──
  event(e,s){
    const id=this.effect,b=this.app.bits;if(!id||id==='none')return;const x=e.x||0,z=e.z||0;
    if(e.type==='hit'&&id==='sparks'&&e.v>1.2)b.sparks(x,.03,z,Math.min(16,Math.round(e.v*4)),[1,.72,.28,1],.5+e.v*.16);
    else if(e.type==='hit'&&id==='shock'&&e.v>1.6)b.ring(x,.004,z,.12+e.v*.05,[.75,.6,1,.5],.5);
    else if(e.type==='cue'&&id==='puff'){b.chalk(x,.04,z,34,2.2,[.45,.62,.85,.55]);b.chalk(x,.05,z,14,3.4,[.8,.86,.95,.3])}
    else if(e.type==='pot'){if(id==='confetti')b.confetti(x,.08,z,46,.55,[[1,.3,.5],[.3,.8,1],[1,.85,.25],[.5,1,.5],[.75,.4,1]]);else if(id==='shock')b.ring(x,.006,z,.5,[.75,.6,1,.7],.7);else if(id==='sparks')b.sparks(x,.03,z,22,[1,.72,.28,1],1.1);else if(id==='glitch')this.pixels(x,z,38)}
    else if(e.type==='rail'&&id==='glitch'&&e.v>1)this.pixels(x,z,8);
  }
  pixels(x,z,n){const b=this.app.bits;for(let i=0;i<n;i++){const q=Math.round((b.rnd()-.5)*10)*.016,w=Math.round((b.rnd()-.5)*10)*.016,c=[[1,0,.8],[0,1,1],[1,1,1],[.05,.05,.05]][i%4];b.add(x+q,.01+Math.round(b.rnd()*9)*.016,z+w,0,.05,0,[...c,1],{kind:PAPER,life:.35+b.rnd()*.9,size:.008,spin:0,drag:2})}}
  step(dt){const p=this.app.play;if(this.effect==='comet'&&p&&p.sim&&p.phase==='roll'){const s=p.sim;if(s.on(0)&&s.y[0]>-.02)this.tail(s.x[0],s.z[0],s.vx[0],s.vz[0],dt,s.y[0])}}
  // The glow behind a fast cue ball
  tail(x,z,vx,vz,dt,y=.0286){if(this.effect!=='comet')return;const sp=Math.hypot(vx,vz);if(sp<.25)return;const b=this.app.bits,n=Math.min(4,Math.ceil(sp*.9));for(let i=0;i<n;i++)b.add(x-vx*dt*i/n,y+.004,z-vz*dt*i/n,0,.01,0,[.35,.75,1,.5],{kind:GLOW,life:.35+.2*b.rnd(),size:.045,grow:-.06,spin:0})}
}
