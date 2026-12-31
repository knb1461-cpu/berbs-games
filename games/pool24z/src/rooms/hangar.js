// Hangar 08: a little airfield at blue hour. The big door is open, a prop plane waits outside, blue lights lead down to the bay.
import {TAU,Q,clamp,mix,smooth,random} from '../math.js';
import {FONT,TEXT} from '../paint.js';
import {F,brass,steel,black,at,wall,floor,stool,framed,tire,crate,glass,bottle,plant} from '../props.js';

import {light} from '../light/hangar.js';

const X=6.3,Z0=-4.6,Z1=4.4,TOP=2.95,DOOR=5.1,HEAD=2.42,APRON=F-.03,PLANE=[-3.35,-9.4,-.62],SOCK=[3.75,-7.9],SOCKY=2.05,RUN=-64;
const S=1024,uv=(x,y,w,h)=>[x/S,y/S,(x+w)/S,(y+h)/S],EIGHT=uv(0,0,512,384),BOARD=uv(512,0,512,256),MAPP=uv(512,256,320,192),REG=uv(832,256,192,64),DRUM=uv(832,320,128,128),FL=uv(0,384,384,384),SLIP=uv(960,320,64,256),RADAR=uv(512,448,128,128),HOURS=uv(640,448,256,128);

function build(m){
  m.use('#a7adb2',{t:'concrete',r:.17});floor(m,-X,X,Z0,Z1,F,.22);m.use('#ffffff',{t:'sign',r:.3,thin:1});m.quad([1.75,F+.002,3.9],[3.75,F+.002,3.9],[3.75,F+.002,1.9],[1.75,F+.002,1.9],{uv:FL,cut:.4});
  // the yellow line everybody follows home
  const line=[[-5.4,3.2],[-3.6,2.9],[-2.5,1.9],[-2.25,.4],[-2.2,-1.4],[-1.6,-3.0],[-.4,-4.6],[1.4,-7],[3.4,-11],[4.4,-16]];const curve=t=>{const i=clamp(Math.floor(t*(line.length-1)),0,line.length-2),u=t*(line.length-1)-i,p=k=>line[clamp(k,0,line.length-1)],a=p(i-1),b=p(i),c=p(i+1),d=p(i+2),q=k=>.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(3*b[k]-a[k]-3*c[k]+d[k])*u*u*u);return [q(0),q(1)]};
  for(const [w,c,h] of [[.115,'#16181c',.0022],[.062,'#e2ab1c',.0034]]){m.use(c,{r:.4});m.sheet((u,v)=>{const p=curve(u),e=curve(Math.min(1,u+.004)),b=curve(Math.max(0,u-.004)),l=Math.hypot(e[0]-b[0],e[1]-b[1])||1,n=[-(e[1]-b[1])/l,(e[0]-b[0])/l],k=(v-.5)*2*w;return [p[0]+n[0]*k,(p[1]<Z0?APRON:F)+h,p[1]+n[1]*k]},60,1,{flip:false})}
  shell(m);seats(m);number(m);office(m);apron(m);
}
function shell(m){
  const tin='#a9b8c2',navy='#25405f';
  const panel=(a,b,holes=[],high=TOP+.5,cut=.3)=>{m.use(navy,{r:.45});wall(m,a,b,F,.12,holes.map(h=>[h[0],h[1],h[2],Math.min(.12,h[3])]),cut);m.use(tin,{t:'ribs',w:.9,r:.5,m:.12});wall(m,a,b,.12,high,holes.filter(h=>h[3]>.12).map(h=>[h[0],h[1],Math.max(.12,h[2]),h[3]]),cut);m.use('#e06a1c',{r:.4});let p=a;for(const [u,v] of [...holes.map(h=>[h[0],h[1]]),[b,b]]){if(u-p>.02)m.box((p+u)/2,.1,.006,u-p,.07,.012,{skip:'-z',cut});p=v}};
  m.in(()=>panel(-X,X),0,0,Z1,0,Math.PI);m.in(()=>panel(Z0,Z1,[],TOP+.85),X,0,0,0,-Math.PI/2);m.in(()=>panel(-Z1,-Z0,[[-3.3,-1.1,.05,1.15]],TOP+.85),-X,0,0,0,Math.PI/2);
  // front wall with the big opening, the folded door leaves at both sides
  m.in(()=>{panel(-X,X,[[-DOOR,DOOR,F,HEAD]]);m.use('#59656e',{r:.45,m:.6});m.box(0,HEAD,.06,DOOR*2+.4,.16,.2,{cut:.6});m.box(0,HEAD+.02,-.1,DOOR*2+.4,.12,.12,{cut:.6});for(const s of [-1,1])for(let i=0;i<3;i++){m.use(i%2?'#a9b8c2':'#93a4af',{t:'ribs',w:.9,r:.5,m:.12});m.box(s*(DOOR-.12-i*.13),F,.03-i*.05,.86-i*.06,HEAD-F,.05,{cut:.5});m.use('#1d2f47',{r:.45});m.box(s*(DOOR-.12-i*.13),F+.02,.03-i*.05,.87-i*.06,.14,.058)}m.use('#59656e',{r:.5,m:.6});m.box(0,F,.0,DOOR*2,.012,.1,{skip:'-y',cut:.6});m.box(0,F,-.1,DOOR*2,.012,.05,{skip:'-y',cut:.6})},0,0,Z0);
  // columns
  for(const x of [-X+.12,X-.12])for(const z of [-3.2,-.9,1.4,3.6]){m.use('#c3cbd1',{r:.3,m:.85});m.box(x,F,z,.09,TOP-F,.12);m.box(x+(x<0?.09:-.09),F,z,.02,TOP-F,.16)}
}
const seat=(m,x,z,ry)=>at(m,x,z,ry,()=>{m.use('#24476e',{r:.55,t:'leather'});m.box(0,.36,.05,.46,.13,.48,{bevel:.05});m.in(()=>{m.box(0,0,0,.46,.66,.13,{bevel:.05});m.use('#e9dcc0',{r:.7});m.box(0,.46,.07,.28,.18,.02,{bevel:.008})},0,.42,-.16,-.16);m.use('#8b959d',{r:.35,m:.8});for(const s of [-1,1]){m.box(s*.255,.52,.04,.045,.05,.42,{bevel:.012});m.rod([s*.2,0,-.12],[s*.2,.38,-.05],.016,.016,{sides:6});m.rod([s*.2,0,.22],[s*.2,.38,.18],.016,.016,{sides:6})}m.box(0,.05,.05,.46,.03,.4,{bevel:.008});m.use('#c0241c',{r:.7});m.box(-.05,.495,.09,.05,.008,.34)});
const drum=(m,x,z,c='#e06a1c',h=.88,label=true)=>at(m,x,z,x*3,()=>{m.use(c,{r:.35,m:.25});m.lathe([[0,0],[.275,0],[.285,.012],[.275,.03],[.275,h*.33],[.29,h*.345],[.275,h*.36],[.275,h*.65],[.29,h*.665],[.275,h*.68],[.275,h-.03],[.285,h-.012],[.275,h],[0,h-.008]],{sides:22});if(label){m.use('#ffffff',{t:'sign',r:.5});m.sheet((u,v)=>{const a=Math.PI/2-(u-.5)*.95;return [Math.cos(a)*.2775,h*.38+v*.23,Math.sin(a)*.2775]},8,1,{uv:DRUM})}});
function seats(m){
  m.in(()=>{
    for(let i=0;i<4;i++)seat(m,-2.0+i*.56,.42,0);drum(m,.72,.55,'#1d2f47',.6);glass(m,.68,F+.6,.6,{h:.11});m.use('#e9dcc0',{r:.9});m.box(.85,F+.6,.48,.16,.006,.12);
    m.use('#14181d',{r:.4});m.box(-1.15,.92,.03,2.7,1.36,.06,{bevel:.012});m.use('#ffffff',{t:'sign',r:.3,g:.75});m.quad([-2.44,.97,.062],[.14,.97,.062],[.14,2.23,.062],[-2.44,2.23,.062],{uv:BOARD,cut:.6});
    // a propeller on the wall
    m.in(()=>{m.use('#6b3d22',{t:'wood',r:.25});for(const s of [0,Math.PI])m.in(()=>m.sheet((u,v)=>{const w=.045+.085*Math.sin(Math.PI*Math.min(1,v*.85+.12)),t=.9-v*1.0;return [v*1.12+.04,(u-.5)*2*w*Math.cos(t),.05+(u-.5)*2*w*Math.sin(t)*.35]},4,10,{both:true}),0,0,0,0,0,s);brass(m);m.in(()=>m.lathe([[.1,.0],[.1,.1],[.06,.13],[0,.135]],{sides:16}),0,0,0,Math.PI/2)},2.6,1.35,.05,0,0,.32);
    // lockers
    for(let i=0;i<4;i++){m.use(i===2?'#e06a1c':'#3d5a75',{r:.4,m:.2});m.box(4.15+i*.42,F+.05,.25,.4,1.86,.46,{bevel:.01});m.use('#1a222b',{r:.6});for(let j=0;j<3;j++)m.box(4.15+i*.42,.72+j*.05,.482,.24,.012,.006);steel(m);m.box(4.29+i*.42,.1,.485,.02,.12,.02,{bevel:.004})}m.use('#c98f4e',{r:.8});m.box(4.35,F+1.91,.25,.5,.3,.36);
    crate(m,-4.1,.4,.1,.6,'#8a7a52');crate(m,-4.75,.42,-.12,.52,'#7a6a44');crate(m,-4.3,.42,.3,.42,'#94845a',F+.6);framed(m,-4.4,1.25,1.0,.62,MAPP);
  },0,0,Z1-.001,0,Math.PI);
}
// The right side: the big number, a radial engine on its stand, drums as a bar
function number(m){
  m.in(()=>{
    m.use('#ffffff',{t:'sign',r:.45,thin:1});m.quad([-1.45,.32,.022],[1.35,.32,.022],[1.35,2.42,.022],[-1.45,2.42,.022],{uv:EIGHT,cut:.35});
    // the engine: nine cylinders around a hub
    m.in(()=>{m.use('#e06a1c',{r:.4});m.rod([-.34,-.62,-.1],[0,0,-.12],.022,.022,{sides:7});m.rod([.34,-.62,-.1],[0,0,-.12],.022,.022,{sides:7});m.box(0,-.7,.02,.86,.06,.5,{bevel:.015});for(const x of [-.36,.36])for(const z of [-.16,.2])m.in(()=>m.lathe([[0,-.02],[.05,-.02],[.055,0],[.05,.02],[0,.02]],{sides:10}),x,-.735,z,0,0,Math.PI/2);
      m.use('#7d868c',{r:.35,m:.8});m.in(()=>{m.lathe([[0,-.16],[.17,-.14],[.18,.06],[.12,.14],[.05,.2],[.04,.3],[0,.3]],{sides:20})},0,0,0,Math.PI/2);for(let i=0;i<9;i++)m.in(()=>{m.use('#4c5359',{r:.45,m:.7});for(let k=0;k<5;k++)m.lathe([[.052,.19+k*.032],[.074,.194+k*.032],[.074,.204+k*.032],[.052,.21+k*.032]],{sides:12});m.use('#9aa4ab',{r:.35,m:.8});m.lathe([[.05,.15],[.05,.36],[.062,.365],[.05,.4],[0,.405]],{sides:12});m.use('#c9cfd4',{r:.25,m:1});m.rod([.035,.12,.075],[.035,.37,.06],.008,.008,{sides:5});m.use('#b06a3a',{r:.35,m:.8});m.tube([[-.03,.37,-.05],[-.05,.38,-.13],[-.02,.24,-.18],[0,.1,-.16]],.018,{sides:6})},0,0,0,0,0,i/9*TAU)},-1.05,-.02,.75);
    // drums with a wooden top
    drum(m,.75,.62);drum(m,1.75,.62,'#2f74b8');m.use('#8a6238',{t:'wood',r:.4});m.box(1.25,F+.88,.62,1.75,.05,.62,{bevel:.012});glass(m,.8,F+.93,.7);bottle(m,1.2,F+.93,.55,0,'#7a4a12');bottle(m,1.31,F+.93,.62,1,'#23451f');glass(m,1.75,F+.93,.75,{fill:null});m.use('#c0241c',{r:.4});m.box(2.0,F+.93,.5,.16,.1,.1,{bevel:.02});m.use('#e9dcc0',{r:.8});m.box(2.0,F+.98,.552,.05,.018,.002);m.box(2.0,F+.965,.552,.018,.05,.002);
    // extinguisher on wheels, a ladder
    m.use('#c98f4e',{t:'wood',r:.5});for(const s of [-1,1])m.rod([-2.95+s*.2,F,.5],[-2.95+s*.16,1.35,.08],.018,.018,{sides:6});for(let i=0;i<7;i++)m.rod([-3.14+i*.005,F+.25+i*.28,.45-i*.052],[-2.76-i*.005,F+.25+i*.28,.45-i*.052],.013,.013,{sides:6});
  },X-.001,0,0,0,-Math.PI/2);
  for(const z of [.2,1.25])stool(m,X-1.35,z+.35,{leg:steel,seat:'#24476e',h:.66,ry:z});
}
// The left side: the office with its lit window, a radio desk
function office(m){
  m.in(()=>{
    m.use('#c3cbd1',{r:.35,m:.6});m.box(-2.2,.0,.03,2.36,.06,.12);m.box(-2.2,1.15,.03,2.36,.06,.12);for(const x of [-3.33,-2.2,-1.07])m.box(x,.06,.03,.06,1.09,.12);
    m.use('#7a5a3a',{r:.8});m.quad([-3.3,.05,-1.5],[-1.1,.05,-1.5],[-1.1,1.15,-1.5],[-3.3,1.15,-1.5]);m.use('#5a4632',{r:.8});m.quad([-3.3,.05,0],[-3.3,.05,-1.5],[-3.3,1.15,-1.5],[-3.3,1.15,0]);m.quad([-1.1,.05,-1.5],[-1.1,.05,0],[-1.1,1.15,0],[-1.1,1.15,-1.5]);m.quad([-3.3,.05,0],[-1.1,.05,0],[-1.1,.05,-1.5],[-3.3,.05,-1.5]);m.quad([-3.3,1.15,-1.5],[-1.1,1.15,-1.5],[-1.1,1.15,0],[-3.3,1.15,0]);
    m.use('#ffdba0',{r:.8,g:2.4});m.box(-2.2,1.08,-.75,.9,.03,.2);m.use('#6b3d22',{t:'wood',r:.4});m.box(-2.2,.05,-1.15,1.9,.22,.5);m.use('#ffffff',{t:'sign',r:.4,g:1.3});m.quad([-2.7,.3,-1.2],[-2.3,.3,-1.2],[-2.3,.7,-1.2],[-2.7,.7,-1.2],{uv:RADAR});m.use('#22262a',{r:.5});m.box(-2.5,.27,-1.26,.48,.48,.1);plant(m,-1.45,-1.05,{h:.5,y:.27,seed:8,n:9});m.use('#d9dee2',{r:.6});for(let i=0;i<7;i++)m.box(-2.76,1.1-i*.035,-.03,1.05,.004,.03);
    // door
    m.use('#59656e',{r:.45});m.box(-.05,F,.02,1.02,2.18,.06,{skip:'-z-y'});m.use('#e06a1c',{r:.4});m.box(-.05,F,.045,.9,2.1,.05,{skip:'-z-y'});m.use('#ffdba0',{r:.4,g:1.2});m.box(-.05,.55,.075,.4,.5,.004);steel(m);m.ball(-.4,.1,.1,.028);m.use('#ffffff',{t:'sign',r:.4,g:.4});m.quad([-.4,1.5,.03],[.3,1.5,.03],[.3,1.85,.03],[-.4,1.85,.03],{uv:HOURS});
    // tool cart and a desk with the radio
    m.use('#24476e',{r:.4});m.box(2.2,F+.72,.36,1.5,.05,.6,{bevel:.01});m.use('#59656e',{r:.4,m:.6});for(const x of [1.52,2.88])for(const z of [.1,.62])m.box(x,F,z,.04,.72,.04);m.use('#22262a',{r:.5});m.box(1.95,F+.77,.24,.62,.32,.26,{bevel:.018});m.use('#7fe3c4',{r:.5,g:1.2});m.box(1.84,F+.93,.372,.24,.07,.004);m.use('#d9a02b',{r:.4,g:.4});for(let i=0;i<3;i++)m.in(()=>m.lathe([[.022,0],[.02,.018],[0,.02]],{sides:10}),2.05+i*.06,F+.85,.37,Math.PI/2);black(m);m.ring(2.5,F+.86,.36,.085,.012,{rx:Math.PI/2-.3,from:0,arc:Math.PI,sides:12,tube:6});for(const s of [-1,1])m.ball(2.5+s*.085,F+.85,.37,.03,.04,.04,{sides:10});m.use('#e9dcc0',{r:.9});m.box(2.62,F+.77,.5,.2,.006,.15);
    framed(m,2.2,1.15,1.35,.8,MAPP);
  },-X+.001,0,0,0,Math.PI/2);
  tireRow(m);
}
function tireRow(m){for(let i=0;i<3;i++)m.in(()=>tire(m,.27,.17),-X+.55,F+i*.172,-3.85,0,i,0)}
// ── outside ──
function apron(m){
  m.use('#6f7880',{t:'concrete',r:.5});m.quad([-26,APRON,Z0-.12],[26,APRON,Z0-.12],[26,APRON,-22],[-26,APRON,-22],{cut:1.3});m.use('#2b3a2f',{t:'carpet',r:.95});m.quad([-90,APRON-.03,-22],[90,APRON-.03,-22],[90,APRON-.03,-57],[-90,APRON-.03,-57],{cut:7});m.quad([-90,APRON-.03,-72],[90,APRON-.03,-72],[90,APRON-.03,-96],[-90,APRON-.03,-96],{cut:9});m.use('#3d444c',{t:'stone',r:.5});m.quad([-120,APRON-.02,-57],[120,APRON-.02,-57],[120,APRON-.02,-72],[-120,APRON-.02,-72],{cut:9});
  m.quad([1.5,APRON-.015,-22],[8,APRON-.015,-22],[8,APRON-.015,-57],[1.5,APRON-.015,-57],{cut:4});m.use('#e9ecef',{r:.7});for(let i=-9;i<=9;i++)m.quad([i*11-2.4,APRON-.01,RUN+.3],[i*11+2.4,APRON-.01,RUN+.3],[i*11+2.4,APRON-.01,RUN-.3],[i*11-2.4,APRON-.01,RUN-.3],{cut:9});m.use('#e2ab1c',{r:.5});m.quad([4.6,APRON-.01,-16],[4.8,APRON-.01,-16],[4.8,APRON-.01,-57],[4.6,APRON-.01,-57],{cut:5});
  // blue lights along the taxiway, down to the water
  m.use('#3f7dff',{r:.8,g:4});for(const [x,z] of BLUE){m.ball(x,APRON+.3,z,.05+Math.abs(z)*.0012,.07+Math.abs(z)*.0014,.05+Math.abs(z)*.0012,{sides:6,rows:4})}m.use('#59656e',{r:.6});for(const [x,z] of BLUE.slice(0,8))m.rod([x,APRON,z],[x,APRON+.24,z],.022,.022,{sides:5});
  // tower, other hangars
  at(m,21,-41,.3,()=>{m.use('#8b959d',{r:.7});m.lathe([[1.5,0],[1.15,7.4]],{sides:8});m.use('#59656e',{r:.6});m.lathe([[1.2,7.4],[2.3,7.9],[2.3,8.1]],{sides:8});m.use('#ffd79a',{r:.4,g:1.15});m.lathe([[2.15,8.1],[2.5,9.5]],{sides:8});m.use('#2c3540',{r:.6});m.lathe([[2.75,9.5],[2.75,9.75],[1.2,10.2],[0,10.3]],{sides:8});for(let i=0;i<8;i++){const a=i/8*TAU;m.rod([Math.cos(a)*2.18,8.1,Math.sin(a)*2.18],[Math.cos(a)*2.53,9.5,Math.sin(a)*2.53],.05,.05,{sides:4,caps:false})}m.rod([0,10.2,0],[0,12,0],.05,.03,{sides:5});m.use('#ff4030',{r:.6,g:4});m.ball(0,12,0,.13)},APRON);
  for(const [x,z,w,c,on] of [[-24,-30,13,'#5d6b76',1],[-40,-34,14,'#4d5a66',0],[36,-37,13,'#55626e',1]])at(m,x,z,x<0?.25:-.25,()=>{m.use(c,{t:'ribs',w:3,r:.6,m:.3});m.sheet((u,v)=>{const a=Math.PI*(1-v);return [Math.cos(a)*w/2,Math.sin(a)*4.4,mix(4,-4,u)]},4,12,{flip:true});m.sheet((u,v)=>{const a=Math.PI*(1-u);return [Math.cos(a)*mix(w*.42,w/2,v),Math.sin(a)*mix(3.6,4.4,v),4.01]},14,1);m.use(on?'#ffcf8a':'#2c3540',{r:.6,g:on?1.0:0});const k=m.count;m.vert(0,0,4,0,0,1);for(let i=0;i<=12;i++){const a=Math.PI*i/12;m.vert(Math.cos(a)*w*.43,Math.sin(a)*3.7,4.02,0,0,1)}for(let i=0;i<12;i++)m.face(k,k+1+i,k+2+i)},APRON);
  // the parked plane; its propeller is a prop of its own
  m.in(plane,PLANE[0],APRON,PLANE[1],0,PLANE[2],0);
  // floodlight, chocks, fuel cart, cones
  at(m,-DOOR-1.0,-6.6,0,()=>{m.use('#59656e',{r:.5,m:.5});m.rod([0,0,0],[0,4.2,0],.06,.04,{sides:7});m.in(()=>{m.box(0,0,0,.7,.3,.2,{bevel:.03});m.use('#eaf4ff',{r:.8,g:4});m.box(0,.03,.1,.6,.22,.02)},0,4.2,.05,.7,.35,0)},APRON);
  at(m,1.35,-9.8,.5,()=>{m.use('#e2ab1c',{r:.4});m.box(0,.3,0,1.6,.5,.8,{bevel:.05});m.use('#22262a',{r:.6});m.box(-.5,.8,0,.5,.4,.7,{bevel:.04});for(const x of [-.5,.5])for(const z of [-.42,.42])m.in(()=>tire(m,.2,.12),x,.2,z,z>0?Math.PI/2:-Math.PI/2);m.tube([[.7,.6,.3],[1.0,.3,.5],[1.2,.03,.9],[.8,.03,1.3],[.3,.03,1.0]],.03,{sides:6})},APRON);
  for(const [x,z] of [[-5.6,-11.6],[-.7,-11.9],[-1.2,-7.2]])at(m,x,z,0,()=>{m.use('#e06a1c',{r:.5});m.box(0,0,0,.34,.03,.34);m.lathe([[.13,.03],[.03,.55],[0,.56]],{sides:12});m.use('#f4ecd8',{r:.5});m.lathe([[.098,.2],[.07,.33]],{sides:12})},APRON);
  // the mast of the windsock
  at(m,SOCK[0],SOCK[1],0,()=>{m.use('#59656e',{r:.5,m:.4});m.lathe([[.16,0],[.16,.06],[.05,.1]],{sides:10});m.use('#e9ecef',{r:.4});m.rod([0,.06,0],[0,SOCKY-APRON+.12,0],.036,.028,{sides:8});m.use('#e06a1c',{r:.4});for(const y of [.7,1.7])m.lathe([[.037,y],[.036,y+.4]],{sides:8})},APRON);
}
const BLUE=[...Array.from({length:10},(_,i)=>[1.2-i*.0,-13-i*4.9-i*i*.28]),...Array.from({length:10},(_,i)=>[8.3,-13-i*4.9-i*i*.28]),...Array.from({length:7},(_,i)=>[-6-i*6.5,-23-i*.6]),...Array.from({length:5},(_,i)=>[15+i*6.5,-23-i*.8]),...Array.from({length:6},(_,i)=>[1.2,-76-i*5]),...Array.from({length:6},(_,i)=>[8.3,-76-i*5])];
function plane(m){                                                       // nose towards +x, wheels at y=0
  const cream='#ece4d2',orange='#e06a1c',body=[[-3.05,.06,.1,1.28],[-2.7,.1,.17,1.24],[-1.9,.2,.3,1.16],[-1,.33,.43,1.1],[-.35,.41,.56,1.12],[.2,.43,.6,1.12],[.75,.43,.5,1.04],[1.3,.41,.43,.98],[1.62,.38,.39,.97],[1.72,.31,.32,.97]],sec=x=>{let i=0;while(i<body.length-2&&x>body[i+1][0])i++;const a=body[i],b=body[i+1],t=clamp((x-a[0])/(b[0]-a[0]),0,1),e=t*t*(3-2*t)*.5+t*.5;return [1,2,3].map(k=>mix(a[k],b[k],e))};
  const skin=(x0,x1,nu,from,to,nv,c,o={r:.25})=>{m.use(c,o);m.sheet((u,v)=>{const x=mix(x0,x1,u),[w,h,y]=sec(x),a=mix(from,to,v);return [x,y+Math.sin(a)*h*(Math.sin(a)>0?1:.92),Math.cos(a)*w]},nu,nv)};
  skin(-3.05,1.72,26,-Math.PI/2,Math.PI*1.5,20,cream);for(const s of [0,1])skin(-2.9,1.66,22,s?Math.PI-.12:-.1,s?Math.PI+.1:.12,2,orange,{r:.22});
  // stripe is laid a hair over the skin
  m.use('#22262a',{r:.5});m.in(()=>{m.lathe([[0,.0],[.31,-.004]].reverse(),{sides:18})},1.722,.97,0,0,0,-Math.PI/2);for(const s of [-1,1]){m.use('#0e1114',{r:.9});m.box(1.725,.99,s*.17,.01,.14,.18,{bevel:.004})}
  // cabin windows
  const pane=(x0,x1,a0,a1)=>{m.use('#1b2733',{r:.06});m.sheet((u,v)=>{const x=mix(x0,x1,u),[w,h,y]=sec(x),a=mix(a0,a1,v);return [x,y+Math.sin(a)*(h+.006),Math.cos(a)*(w+.006)]},6,5)};for(const s of [0,1]){const f=a=>s?Math.PI-a:a,p=(x0,x1,a,b)=>s?pane(x0,x1,f(b),f(a)):pane(x0,x1,a,b);p(-.02,.44,.38,1.2);p(-.5,-.08,.42,1.15);p(-.92,-.56,.5,1.0)}pane(.5,.74,.55,Math.PI-.55);
  // wings, tail
  const half=(s)=>m.in(()=>{m.use(cream,{r:.28});m.slab([[.62,0],[.5,s*3.3],[.32,s*3.55],[-.1,s*3.58],[-.42,s*3.4],[-.62,0]],-.05,.06,.03,{bottom:true});m.use(orange,{r:.24});m.slab([[.505,s*2.75],[.5,s*3.3],[.32,s*3.56],[-.1,s*3.59],[-.42,s*3.41],[-.475,s*2.75]],-.054,.064,.03,{bottom:true});m.use('#59656e',{r:.6});m.box(-.47,.058,s*1.9,.012,.006,1.7);m.use(s>0?'#22ff88':'#ff3a2a',{r:.5,g:4});m.ball(.22,.0,s*3.6,.05)},.25,.72,0,-s*.085,0,0);half(1);half(-1);
  m.use(cream,{r:.28});m.slab([[.34,-1.15],[.34,1.15],[.16,1.3],[-.24,1.3],[-.3,0],[-.24,-1.3],[.16,-1.3]].map(([x,z])=>[x-2.65,z]),1.27,1.33,.02,{bottom:true});m.use(orange,{r:.24});m.in(()=>m.slab([[-.5,-.04],[-3.02+2.35,-.04],[-3.02+2.28,-1.02],[-.34,-1.08],[-.02,-.5],[.32,-.04]],-.035,.035,.02,{bottom:true}),-2.55,1.3,0,Math.PI/2);m.use('#ffffff',{t:'sign',r:.3});for(const s of [-1,1])m.quad(...(q=>s>0?q:[q[1],q[0],q[3],q[2]])([[-1.95,1.02,s*.262],[-1.2,1.02,s*.375],[-1.2,1.25,s*.375],[-1.95,1.25,s*.262]]),{uv:REG});
  // wheels in their shoes, exhaust
  for(const [x,z] of [[.1,.95],[.1,-.95],[1.28,0]]){m.use('#c3cbd1',{r:.3,m:.8});m.rod([x-(z?.05:0),.75,z*.72],[x,.2,z],.032,.028,{sides:7});m.in(()=>tire(m,.19,.13),x,.19,z+.065,-Math.PI/2);m.use(cream,{r:.25});m.sheet((u,v)=>{const a=v*Math.PI,k=Math.sin(Math.PI*clamp(u*.96+.02,0,1))**.6;return [mix(-.38,.3,u)+x,.2+Math.sin(a)*.16*k+.02,z+Math.cos(a)*.1*k]},8,6)}
  m.use('#b06a3a',{r:.4,m:.8});m.tube([[1.35,.62,.2],[1.2,.55,.24],[1.0,.53,.25]],.035,{sides:7});m.use('#22262a',{r:.8});for(const z of [-.95,.95])for(const s of [-1,1])m.box(.1+s*.24,0,z,.1,.09,.2,{bevel:.012});
}
const truss=(m,x)=>{const z0=Z0+.1,z1=Z1-.1,n=10,y=t=>TOP+.12+.55*Math.sin(Math.PI*t);m.use('#c9d1d7',{r:.28,m:.9});for(const o of [-.07,.07])m.rod([x+o,TOP-.12,z0],[x+o,TOP-.12,z1],.02,.02,{sides:6,caps:false});m.tube(Array.from({length:n+1},(_,i)=>[x,y(i/n),mix(z0,z1,i/n)]),.028,{sides:7,caps:false});for(let i=0;i<n;i++){const a=mix(z0,z1,i/n),b=mix(z0,z1,(i+.5)/n),c=mix(z0,z1,(i+1)/n);m.rod([x,y(i/n),a],[x,TOP-.12,b],.014,.014,{sides:5,caps:false});m.rod([x,TOP-.12,b],[x,y((i+1)/n),c],.014,.014,{sides:5,caps:false})}};
function top(m){
  m.use('#7f8f9a',{t:'ribs',w:1.1,r:.5,m:.35});m.sheet((u,v)=>[mix(-X,X,u),TOP+.2+.55*Math.sin(Math.PI*v),mix(Z0,Z1,v)],20,12);for(const x of [-4.8,-1.7,1.7,4.8])truss(m,x);
  for(const [x,z] of BAY){m.in(()=>{m.use('#59656e',{r:.4,m:.5});m.lathe([[.24,0],[.2,.1],[.07,.2],[.05,.32]],{sides:18});m.use('#fff1d2',{r:.8,g:3});m.lathe([[0,.02],[.22,.02]].reverse().reverse(),{sides:16});m.quad([-.15,.015,-.15],[.15,.015,-.15],[.15,.015,.15],[-.15,.015,.15]);m.rod([0,.3,0],[0,.6,0],.01,.01,{sides:5})},x,TOP-.62,z)}
  // a rope of small lamps, and a model plane that never lands
  m.use('#22262a',{r:.8});const rope=(a,b)=>{const p=t=>[mix(a[0],b[0],t),mix(a[1],b[1],t)-.36*Math.sin(Math.PI*t),mix(a[2],b[2],t)];m.use('#22262a',{r:.8});m.tube(Array.from({length:13},(_,i)=>p(i/12)),.006,{sides:4,caps:false});m.use('#ffd79a',{r:.8,g:3.6});for(let i=1;i<12;i++){const q=p(i/12);m.ball(q[0],q[1]-.035,q[2],.022,.03,.022,{sides:7,rows:5})}};for(const [a,b] of ROPES)rope(a,b);
}
const BAY=[[-3.2,-2.4],[3.2,-2.4],[-3.2,2.2],[3.2,2.2]],ROPES=[[[-4.8,TOP-.15,-4.2],[-1.7,TOP-.15,4]],[[1.7,TOP-.15,4],[4.8,TOP-.15,-4.2]],[[-4.8,TOP-.15,4],[-1.7,TOP-.15,-4.2]],[[1.7,TOP-.15,-4.2],[4.8,TOP-.15,4]]];
// ── things that move ──
const jet=m=>{m.use('#d9dee4',{r:.35});m.in(()=>m.lathe([[0,-7],[.3,-6.6],[.8,-5],[.95,-3],[.95,4.4],[.7,5.8],[.3,6.7],[0,7]],{sides:12}),0,0,0,0,0,-Math.PI/2);m.slab([[1.6,-.6],[-1.6,-7.2],[-2.7,-7.2],[-1.8,-.6],[-1.8,.6],[-2.7,7.2],[-1.6,7.2],[1.6,.6]],-.35,-.15,.05,{bottom:true});m.slab([[-5.2,0],[-6.6,-2.6],[-7.2,-2.6],[-6.6,0],[-7.2,2.6],[-6.6,2.6]],.2,.32,.04,{bottom:true});m.use('#e06a1c',{r:.35});m.in(()=>m.slab([[-4.6,-.5],[-6.4,-3.1],[-7.2,-3.1],[-6.7,-.5]],-.08,.08,.03,{bottom:true}),0,0,0,Math.PI/2);m.use('#8b959d',{r:.4});for(const s of [-1,1])m.in(()=>m.lathe([[.0,-1.1],[.42,-1],[.48,.8],[.3,1.1]],{sides:10}),-.2,-.75,s*2.5,0,0,-Math.PI/2);m.use('#ffe2a8',{r:.5,g:2});for(let i=0;i<11;i++)for(const s of [-1,1])m.box(-3.6+i*.72,.12,s*.94,.2,.2,.04,{cut:9})};
const rowOf=s=>m=>{m.use('#fff3d2',{r:.8,g:4});for(let i=0;i<9;i++)for(const z of [RUN+7,RUN-7.4])m.ball(s*(5.5+i*4.8),APRON+.25,z,.17,.17,.17,{sides:6,rows:4})};
const LOOSE=[[2.55,F+.004,2.6,.4],[-2.5,F+.004,2.7,1.3],[4.95,F+.934,.95,.2],[-4.1,F+.775,2.1,-.4],[-.75,F+.604,3.8,.9],[3.0,F+.004,-2.9,2]];

export const room={
  id:'hangar',style:{wood:'#aeb7bf',layer:'brushed',rough:.34,woodMetal:.85,trim:'#e06a1c',trimRough:.35,trimMetal:.5,body:'#24333f',legs:'truss',inlay:'#ffffff'},
  lamp:{kind:'bar',shell:'#aeb7bf',shellMetal:.9,accent:'#e06a1c',edge:'#e06a1c',up:2.0},
  hatch:{y:TOP,cut:.5,kind:'metal',color:'#9aa4ad'},
  look:{exposure:1.06,up:[.2,.23,.28],down:[.13,.13,.15],env:1,fog:[.05,.09,.18,.0045],lamp:[1,.93,.82],box:[[-X,F,Z0-2],[X,TOP,Z1]],walls:[[-X+.4,F+.2,Z0+.35],[X-.4,TOP-.78,Z1-.35],[-X+.4,Z0+.35,X-.4,3.75]],key:{d:[0,.25,-1],c:[.07,.12,.24]}},
  lights:[...BAY.map(([x,z])=>({p:[x,TOP-.64,z],r:.16,c:[8.6,7.2,5.2],n:[0,-1,0],wide:.6})),...ROPES.map(([a,b])=>({p:[a[0],a[1]-.3,a[2]],to:[b[0],b[1]-.3,b[2]],r:.05,c:[1.1,.8,.45]})),{p:[-X-.75,1.0,2.2],r:.2,c:[1.3,.95,.55]},{p:[-DOOR-.9,3.3,-6.4],r:.1,c:[24,27,31],n:[-.35,.75,.45],wide:.8},{p:[1.15,1.6,Z1-.4],r:.4,c:[.22,.2,.14]}],
  air:d=>{const y=Math.max(0,d[1]),k=Math.exp(-y*6);return d[2]<.3?[.10+.32*k,.19+.2*k,.42+.05*k]:[.06,.1,.2]},
  halos:[...[0,1,2,3,4,5,6].flatMap(i=>[[1.2,APRON+.3,BLUE[i][1],.7+i*.13,[.25,.5,1],.65],[8.3,APRON+.3,BLUE[i][1],.7+i*.13,[.25,.5,1],.65]]),...[0,1,2,3].map(i=>[BLUE[20+i][0],APRON+.3,BLUE[20+i][1],1.1,[.25,.5,1],.6]),[-X-.75,1.02,2.2,.8,[1,.78,.45],.35],[-DOOR-.75,3.4,-6.35,1.6,[.8,.92,1],.55],[21,11.2,-41,2.2,[1,.25,.18],.6]],
  build,top,signSize:S,signs,
  props:{blade:m=>{m.use('#22262a',{r:.4});for(const s of [0,Math.PI])m.in(()=>m.sheet((u,v)=>{const w=.03+.075*Math.sin(Math.PI*Math.min(1,v*.8+.16)),t=.8-v*.55;return [(u-.5)*2*w*Math.sin(t)*.6,.1+v*.86,(u-.5)*2*w*Math.cos(t)]},3,7,{both:true}),0,0,0,s,0,0);m.use('#e06a1c',{r:.22});m.in(()=>m.lathe([[.14,-.04],[.14,.02],[.1,.16],[.04,.24],[0,.25]],{sides:16}),0,0,0,0,0,-Math.PI/2)},
    jet,left:rowOf(-1),right:rowOf(1),
    hoop:m=>{steel(m);m.ring(.1,0,0,.2,.012,{rz:Math.PI/2,sides:20,tube:6});for(let i=0;i<3;i++){const a=i/3*TAU;m.rod([0,0,0],[.1,Math.cos(a)*.2,Math.sin(a)*.2],.007,.007,{sides:5})}},
    ...Object.fromEntries([0,1,2,3,4,5].map(i=>['sock'+i,m=>{const r=k=>.2-.017*k;m.use(i%2?'#f4ecd8':'#e8601a',{r:.85});m.in(()=>{m.lathe([[r(i),0],[r(i+1),.25]],{sides:16});m.lathe([[r(i+1)*.985,.25],[r(i)*.985,0]],{sides:16})},0,0,0,0,0,-Math.PI/2)}])),
    paper:m=>{m.use('#f7f1e2',{r:.85});const A=[.17,0,0],B=[-.13,.02,-.1],C=[-.13,.02,.1],D=[-.13,-.045,0],E=[-.13,.02,-.012],G=[-.13,.02,.012];for(const [a,b,c] of [[A,E,B],[A,C,G],[A,D,E],[A,G,D]]){m.quad(a,a,b,c,{cut:9,n:[0,1,0]});m.quad(a,a,c,b,{cut:9,n:[0,-1,0]})}m.use('#e06a1c',{r:.8});m.quad([-.02,.0215,-.045],[-.06,.0215,-.045],[-.06,.0215,-.07],[-.02,.0215,-.06],{cut:9,n:[0,1,0]})},
    gear:m=>{m.use('#d9cfb8',{r:.9});for(const [x,z] of [[.07,0],[-.07,.035],[-.07,-.035]]){m.rod([x,-.02,z],[x,-.075,z],.0025,.0025,{sides:4});m.in(()=>m.lathe([[0,-.003],[.018,-.003],[.018,.003],[0,.003]],{sides:10}),x,-.075,z,Math.PI/2)}}},
  state:()=>({t:0,jet:-1,wait:7,prop:0,propV:0,sock:.35,sockV:0,turned:0,line:0,left:0,right:0,seq:'',fly:-1,gust:0}),
  live(dt,s,app){
    s.t+=dt;const p=app.view.params;p[5]=s.t;p[0]=s.left;p[1]=s.right;
    if(s.jet<0){s.wait-=dt;if(s.wait<0){s.jet=0;app.sound.play('plane',{k:.4,pan:-.5})}}else{s.jet+=dt;if(s.jet>17){s.jet=-1;s.wait=20+Math.random()*18}}
    s.propV*=Math.exp(-.5*dt);s.prop+=s.propV*dt;
    // the sock points where the wind goes; a push makes it spin
    const was=s.sock,home=.35+Math.sin(s.t*.23)*.25;s.sockV*=Math.exp(-.55*dt);let d=((home-s.sock)%TAU+TAU*1.5)%TAU-Math.PI;if(Math.abs(s.sockV)<1.1)s.sockV+=d*dt*.9;s.sock+=s.sockV*dt;if(s.pushed){s.turned+=Math.abs(s.sock-was);if(s.turned>=TAU){s.pushed=false;s.turned=0;s.family=1;app.sound.play('paper',{pan:.4,say:'All the loose receipts take off'});app.found(14,{wait:1.6})}else if(Math.abs(s.sockV)<.12){s.pushed=false;s.turned=0}}
    s.line=clamp(s.line+(s.family?dt*.55:-dt*.5),0,1);if(s.family){s.family+=dt;if(s.family>13)s.family=0}
    if(s.fly>=0){s.fly+=dt;if(s.fly>9)s.fly=-1}
  },
  lamp0(s,a,k){const on=s[k]=s[k]?0:1;a.sound.play('click',{pan:k==='left'?-.5:.5,say:`Runway lights ${k}: ${on?'on':'off'}`});a.sound.play('charge',{k:.4,pan:k==='left'?-.5:.5});s.seq=on?(s.seq+(k==='left'?'L':'R')).slice(-2):''},
  tapPlane(s,a){s.propV=Math.max(s.propV,16);a.sound.play('engine',{k:.5,pan:-.4});if(s.left&&s.right&&s.seq==='LR'){if(s.fly<0){s.fly=0;s.seq='';setTimeout(()=>a.sound.play('whoosh',{pan:-.3,say:'Something small takes off'}),1500);a.found(13,{wait:2.2})}}else a.say('The propeller turns twice and thinks better of it.')},
  pushSock(s,a){s.sockV+=s.sockV<0?-3.4:3.4;s.sockV=clamp(s.sockV,-9,9);if(!s.pushed){s.pushed=true;s.turned=0}a.sound.play('whirr',{pan:.4,k:.5,say:'The windsock turns'})},
  draw(v,photo,s){
    const [px,pz,py]=PLANE;if(photo){v.prop('left',0,0,0);v.prop('right',0,0,0);return}
    v.prop('blade',px+Math.cos(py)*1.76,APRON+.97,pz-Math.sin(py)*1.76,Q.mul(Q.axis(0,1,0,py),Q.axis(1,0,0,s.prop+.5)));
    if(s.left)v.prop('left',0,0,0);if(s.right)v.prop('right',0,0,0);for(const [k,g] of [[-1,s.left],[1,s.right]])if(g)for(let i=0;i<9;i+=2)v.halo(k*(5.5+i*4.8),APRON+.3,RUN+7,1.7,[1,.93,.74],.6);
    if(s.jet>=0){const t=s.jet,x=-70+t*2+t*t*.62,up=Math.max(0,x-4),y=APRON+1.25+up*up*.0042,n=clamp(up*.03,0,.24);v.prop('jet',x,y,RUN-1,Q.axis(0,0,1,n),.72);v.halo(x+5,y+.2,RUN,2.4,[1,.95,.85],.8);if(Math.floor(t*1.6)%2)v.halo(x-4.8,y+1.8,RUN,1.5,[1,.25,.2],.8)}
    // the windsock: a hoop and six rings of cloth, each hanging a little more than the one before
    let q=Q.axis(0,1,0,s.sock),x=SOCK[0],y=SOCKY,z=SOCK[1];v.prop('hoop',x,y,z,q);let o=Q.spin(q,[.1,0,0]);x+=o[0];y+=o[1];z+=o[2];const fast=clamp(Math.abs(s.sockV)*.08,0,.35);for(let i=0;i<6;i++){q=Q.mul(q,Q.euler(0,Math.sin(s.t*3.1-i*.9)*.075-Math.sign(s.sockV)*fast*.28,-.035-.05*Math.sin(s.t*1.3)*.5+Math.sin(s.t*4.3-i*1.1)*.05));v.prop('sock'+i,x,y,z,q);o=Q.spin(q,[.25,0,0]);x+=o[0];y+=o[1];z+=o[2]}
    // loose receipts; after a full turn they line up behind the big one
    const e=smooth(0,1,s.line),d=[Math.cos(s.sock),-Math.sin(s.sock)];LOOSE.forEach(([a,b,c,r],i)=>{const pts=[],k=clamp(e*1.6-i*.12,0,1),kk=k*k*(3-2*k),L=.26-.02*i,hx=x+d[0]*(.35+i*.42),hy=SOCKY-.12+Math.sin(s.t*2.4-i)*.05-i*.02,hz=z+d[1]*(.35+i*.42),lift=Math.sin(Math.PI*kk)*.8;for(let j=0;j<6;j++){const u=j/5,gx=a+Math.cos(r)*u*L,gz=c+Math.sin(r)*u*L,gy=b+.004+Math.max(0,Math.sin(s.t*1.7+i*2)-.6)*.05*u*u,wx=hx+d[0]*u*L,wy=hy-u*u*.05+Math.sin(s.t*9-u*6-i)*.02*u,wz=hz+d[1]*u*L+Math.sin(s.t*7-u*5-i)*.03*u;pts.push([mix(gx,wx,kk),mix(gy,wy,kk)+lift*(1-kk*.4),mix(gz,wz,kk)])}v.ribbon('slip'+i,pts,[-Math.sin(r)*.034*(1-kk)-d[1]*.0*kk,.034*kk,Math.cos(r)*.034*(1-kk)],{color:'#ffffff',uv:SLIP})});
    if(s.fly>=0){const t=s.fly,run=Math.min(t,1.9),far=1.1*run*run+(t>1.9?(t-1.9)*4.2+(t-1.9)**2*1.5:0),up=t>1.7?(t-1.7)**2*.34:0,X0=px+2.6,Z0a=pz+1.9,dx=.42,dz=-.907,X1=X0+dx*far,Y1=APRON+.095+up,Z2=Z0a+dz*far,q=Q.mul(Q.axis(0,1,0,Math.atan2(-dz,dx)),Q.euler(Math.sin(t*2.2)*.12*clamp(t-2,0,1),0,clamp((t-1.6)*.4,0,.3))),g=1.9;v.prop('paper',X1,Y1,Z2,q,g);const w=1-clamp((t-2.8)/1.1,0,1);if(w>0)v.prop('gear',X1,Y1,Z2,q,[g,g*w,g]);if(t>4)v.halo(X1,Y1,Z2,.25,[1,.9,.7],clamp(1-(t-4)/4,0,1)*.7)}
  },
  spots:[
    {id:'left',name:'Runway lights, left',at:[-24,F,RUN+7],r:9,cam:{t:[0,.45,-1.2],yaw:0,pitch:.03,dist:2.2},poke:(s,a)=>room.lamp0(s,a,'left')},
    {id:'right',name:'Runway lights, right',at:[24,F,RUN+7],r:9,cam:{t:[0,.45,-1.2],yaw:0,pitch:.03,dist:2.2},poke:(s,a)=>room.lamp0(s,a,'right')},
    {id:'plane',name:'Parked plane',at:[PLANE[0]+.4,APRON+1.05,PLANE[1]-.2],r:1.3,poke:(s,a)=>room.tapPlane(s,a)},
    {id:'sock',name:'Windsock',at:s=>[SOCK[0]+Math.cos(s.sock)*.7,SOCKY-.08,SOCK[1]-Math.sin(s.sock)*.7],r:.6,poke:(s,a)=>room.pushSock(s,a)},
    {id:'engine',name:'Radial engine',at:[X-.75,-.02,-1.05],r:.45,poke:(s,a)=>{a.sound.play('clunk',{pan:.6});a.say('Nine cylinders. It still wants to be somewhere else.')}},
    {id:'board',name:'Departure board',at:[1.15,1.6,Z1],r:.9,poke:(s,a)=>{a.sound.play('print');a.say('Next rack: gate 8, on time. Your luck: delayed.')}},
    {id:'radio',name:'Radio desk',at:[-X+.3,.05,-1.95],r:.4,poke:(s,a)=>{a.sound.voice&&a.sound.voice(6,{f:170,say:'Tower: cue ball, you are cleared to roll'});a.say('Tower: “Cue ball, you are cleared to roll.”')}},
    {id:'office',name:'Office window',at:[-X,.6,2.2],r:.8,poke:(s,a)=>{a.sound.play('knock',{pan:-.6});a.say('Somebody left the light on and a plant in charge.')}},
    {id:'seats',name:'Airplane seats',at:[1.2,-.1,Z1-.4],r:.7,poke:(s,a)=>{a.sound.play('click');a.say('Please fasten your seat belt until the balls have come to a complete stop.')}}
  ],
  sound:{hum:[['bandpass',330,.6,.05],['lowpass',150,.5,.06]],now:[[12,30,s=>s.farHiss(500,{d:2.2,g:.05,q:.7,pan:Math.random()*1.6-.8})],[30,70,s=>{s.far(150,{d:3.2,g:.05,type:'sawtooth',cut:320,a:1,pan:-.6,wet:.8})}],[18,40,s=>{for(let i=0;i<3;i++)s.far(1500,{t:i*.09,d:.04,g:.014,pan:-.7,wet:.5})}]]},
  sky:`
  vec3 sky(vec3 d){
    float t=uP[1].y,y=max(d.y,0.);vec3 c=mix(vec3(.55,.26,.13),vec3(.15,.2,.33),smoothstep(0.,.08,y));c=mix(c,vec3(.03,.085,.26),smoothstep(.05,.27,y));c=mix(c,vec3(.01,.026,.11),smoothstep(.22,.85,y));
    vec2 q=d.xz/(y+.2)*.5+vec2(t*.004,0.);float k=smoothstep(.52,.84,clouds(q*vec2(.7,2.4)));c=mix(c,mix(vec3(.6,.32,.24),vec3(.1,.16,.3),smoothstep(.02,.22,y)),k*.6*smoothstep(.01,.08,y));
    vec2 g=d.xz/(abs(d.y)+.35)*38.;float s=hash(floor(g));c+=vec3(.8,.9,1.)*step(.985,s)*smoothstep(.32,.05,length(fract(g)-.5))*smoothstep(.12,.5,y)*(.5+.5*sin(t*2.+s*90.))*.55;
    if(d.z<-.02){vec2 p=vec2(d.x/-d.z,d.y/-d.z);
      float hill=.016+.02*soft(vec2(p.x*2.6+2.,1.))+.006*soft(vec2(p.x*11.,3.));
      if(p.y>-.0085&&p.y<hill){c=mix(vec3(.035,.06,.11),c,.18);vec2 w=vec2(p.x*170.+3.*hash(vec2(floor(p.y*260.),2.)),p.y*260.);float n=hash(floor(w));c+=mix(vec3(1.,.72,.4),vec3(.75,.88,1.),hash(floor(w)+4.))*step(.87,n)*smoothstep(.45,.1,length(fract(w)-.5))*smoothstep(hill,-.004,p.y)*.8;}
      if(p.y<=-.0085){float r=-p.y-.0085,w=(soft(vec2(p.x*60.,r*900.-t))-.5)*.02;vec3 m=mix(vec3(.4,.25,.17),vec3(.1,.18,.3),smoothstep(0.,.03,r));c=m*(.55+.4*soft(vec2(p.x*30.,r*1400.-t*1.5)));c+=vec3(1.,.74,.42)*smoothstep(.5,.1,abs(fract((p.x+w)*36.)-.5))*exp(-r*150.)*.35;}
    }
    return c;
  }`
};
export {light};

function signs(g){
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},text=(t,x,y,size,c,al='left',f=FONT)=>{g.fillStyle=c;g.font=`${size}px ${f}`;g.textAlign=al;g.textBaseline='alphabetic';g.fillText(t,x,y)};g.clearRect(0,0,S,S);const r=random(3);
  const worn=(x,y,w,h,n)=>{g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.globalCompositeOperation='destination-out';for(let i=0;i<n;i++){g.globalAlpha=.3+.6*r();g.fillRect(x+r()*w,y+r()*h,2+r()*24,1+r()*4)}g.restore();g.globalCompositeOperation='source-over';g.globalAlpha=1};
  text('08',256,352,410,'#f1ece0','center');worn(0,0,512,384,170);
  box(512,0,512,256,'#101418');text('DEPARTURES',530,40,34,'#f0c878');text('24:00',1006,40,34,'#7fe3c4','right');[['NEXT RACK','GATE 8','ON TIME','#7fe3c4'],['YOUR LUCK','GATE ?','DELAYED','#ff9a6a'],['BAY LIGHTS','GATE 1','BOARDING','#f4ecd8'],['THE MOON','GATE 7','SOON','#f4ecd8']].forEach(([a,b,c,k],i)=>{const y=60+i*48;for(let j=0;j<21;j++)box(524+j*23.4,y,21,40,j%2?'#1b2026':'#20262d');text(a,530,y+34,32,'#f4ecd8');text(b,744,y+34,32,'#f4ecd8');text(c,1008,y+34,32,k,'right');box(524,y+19,490,1.5,'#0a0c0f')});
  box(512,256,320,192,'#1d4a66');g.fillStyle='#d9c79a';for(const p of [[[530,300],[590,276],[640,300],[620,350],[580,380],[548,350]],[[690,280],[770,272],[812,310],[780,360],[720,350],[676,320]],[[640,390],[690,380],[708,420],[650,432]]]){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}g.strokeStyle='#e06a1c';g.lineWidth=3;g.setLineDash([7,5]);g.beginPath();g.moveTo(580,330);g.quadraticCurveTo(660,262,750,312);g.quadraticCurveTo(740,400,672,408);g.stroke();g.setLineDash([]);for(const [x,y] of [[580,330],[750,312],[672,408]]){g.fillStyle='#c0241c';g.beginPath();g.arc(x,y,6,0,TAU);g.fill()}
  text('P-24Z',928,308,60,'#1d2f47','center');box(832,320,128,128,'#f4ecd8');g.fillStyle='#1d2f47';g.beginPath();g.arc(896,372,34,0,TAU);g.fill();text('8',896,394,60,'#f4ecd8','center');text('FUEL',896,440,30,'#c0241c','center');
  g.save();g.translate(192,576);g.strokeStyle='#e2ab1c';g.lineWidth=20;g.beginPath();g.arc(0,0,165,0,TAU);g.stroke();text('H8',0,64,200,'#e2ab1c','center');g.restore();worn(0,384,384,384,150);
  box(512,448,128,128,'#06201a');g.strokeStyle='#2fae8a';g.lineWidth=2;for(const q of [18,38,58]){g.beginPath();g.arc(576,512,q,0,TAU);g.stroke()}g.beginPath();g.moveTo(518,512);g.lineTo(634,512);g.moveTo(576,454);g.lineTo(576,570);g.stroke();g.fillStyle='rgba(127,227,196,.35)';g.beginPath();g.moveTo(576,512);g.arc(576,512,58,-1.2,-.4);g.fill();g.fillStyle='#baffea';for(const [x,y] of [[602,490],[556,536],[596,540]]){g.beginPath();g.arc(x,y,4,0,TAU);g.fill()}
  box(640,448,256,128,'#e06a1c');text('OFFICE',768,506,54,'#fff4dc','center');text('knock twice for the 8',768,546,22,'#fff4dc','center',TEXT);
  box(960,320,64,256,'#fbf7ec');for(let i=0;i<15;i++)box(968,336+i*15,18+r()*30,4,'#8a8478');box(968,552,48,14,'#2b2320');
}
