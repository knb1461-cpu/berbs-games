// Lunar Club: a lounge in a ring that turns around the moon side of the sky. The floor climbs away in both directions; only here it is flat, for the table.
import {TAU,Q,mix,smooth} from '../math.js';
import {FONT,TEXT} from '../paint.js';
import {F,steel,plant,neon,arcLine,glass} from '../props.js';
import {light} from '../light/lunar.js';

const RAD=15,FLAT=2.1,HIGH=3.25,Z0=-4.2,Z1=4.2,FAR=21,W=4.7,SILL=.44,LINTEL=2.72,WHITE='#e9edf1',AQUA='#5fe0d0',ORANGE='#ff7433',CUBE=[.55,1.0],POLE=[1.95,-5.0],TIP=.93,BEAT=4.6;
const S=1024,uv=(x,y,w,h)=>[x/S,y/S,(x+w)/S,(y+h)/S],GRAV=uv(0,0,768,72),CLUB=uv(0,72,512,120),ORBIT=uv(0,192,320,224),VITAL=uv(320,192,320,224),DOOR=uv(640,232,160,160),FLAG=uv(800,232,192,128);
// A place in the ring: s along the floor, h above it. Also how far the floor has turned there.
const bend=(s,h=0)=>{const a=Math.max(0,Math.abs(s)-FLAT)/RAD,k=s<0?-1:1;return [k*(Math.min(Math.abs(s),FLAT)+(RAD-h)*Math.sin(a)),F+RAD-(RAD-h)*Math.cos(a),k*a]};
const on=(m,s,z,ry,fn,h=0)=>{const [x,y,a]=bend(s,h);m.in(()=>m.in(fn,0,0,0,0,ry,0),x,y,z,0,0,a)};
const strip=(m,s0,s1,h0,h1,z,front,step=.5)=>m.sheet((u,v)=>{const [x,y]=bend(mix(s0,s1,u),mix(h0,h1,v));return [x,y,z]},Math.max(1,Math.ceil((s1-s0)/step)),Math.max(1,Math.ceil((h1-h0)/step)),{flip:!front});
const deck=(m,s0,s1,z0,z1,h,up=true,step=.45)=>m.sheet((u,v)=>{const [x,y]=bend(mix(s0,s1,u),h);return [x,y,mix(z1,z0,v)]},Math.max(1,Math.ceil((s1-s0)/step)),Math.max(1,Math.ceil((z1-z0)/step)),{flip:!up});

function build(m){
  m.use('#c4ccd4',{r:.2});deck(m,-FAR,FAR,Z0,Z1,0,true,.34);m.use('#59636e',{r:.45});for(let i=-13;i<=13;i++)if(Math.abs(i*1.5)>2.6)deck(m,i*1.5-.012,i*1.5+.012,Z0,Z1,.002,true,2);
  for(const z of [-1,1]){m.use(AQUA,{r:.6,g:2.4});deck(m,-FAR,FAR,z*3.98-.018,z*3.98+.018,.004,true,.6);m.use('#8b96a2',{r:.4});deck(m,-FAR,FAR,z*3.98-.12,z*3.98+.12,.002,true,.6)}
  // the ring of light around the table: in here down is down
  const oval=(a,b,r,g,c)=>{m.use(c,{r:.6,g});m.tube(Array.from({length:72},(_,i)=>[Math.cos(i/72*TAU)*a,F+.006,Math.sin(i/72*TAU)*b]),r,{sides:6,closed:true})};oval(2.04,1.5,.014,3,'#d6f6ff');oval(2.09,1.55,.005,2,AQUA);m.use('#ffffff',{t:'sign',r:.4,g:.35,thin:1});m.quad([-.96,F+.004,1.86],[.96,F+.004,1.86],[.96,F+.004,1.68],[-.96,F+.004,1.68],{uv:GRAV});m.quad([.96,F+.004,-1.86],[-.96,F+.004,-1.86],[-.96,F+.004,-1.68],[.96,F+.004,-1.68],{uv:GRAV});
  // the wall with the window
  const panel=(s0,s1,h0,h1,z,front)=>{m.use(WHITE,{r:.42});strip(m,s0,s1,h0,h1,z,front)};panel(-FAR,FAR,0,SILL,Z0,true);panel(-FAR,FAR,LINTEL,HIGH,Z0,true);panel(-FAR,-W,SILL,LINTEL,Z0,true);panel(W,FAR,SILL,LINTEL,Z0,true);panel(-FAR,FAR,0,HIGH,Z1,false);
  windowFrame(m);m.use(ORANGE,{r:.4});for(const [z,f] of [[Z0+.004,true],[Z1-.004,false]])for(const [a,b] of f?[[-FAR,-W-.12],[W+.12,FAR]]:[[-FAR,FAR]])strip(m,a,b,1.02,1.1,z,f,.6);
  arches(m);console_(m);lounge(m);outside(m);
}
function windowFrame(m){
  const r=.42,p=[],add=(s,h,a0)=>{for(let i=0;i<=6;i++){const a=a0+i/6*Math.PI/2;p.push([s+Math.cos(a)*r,h+Math.sin(a)*r])}},line=(s0,h0,s1,h1,n)=>{for(let i=1;i<n;i++)p.push([mix(s0,s1,i/n),mix(h0,h1,i/n)])};
  add(W-r,SILL+r,-Math.PI/2);add(W-r,LINTEL-r,0);line(W-r,LINTEL,-W+r,LINTEL,26);add(-W+r,LINTEL-r,Math.PI/2);add(-W+r,SILL+r,Math.PI);line(-W+r,SILL,W-r,SILL,26);
  const path=(z,k=0)=>p.map(([s,h])=>{const [x,y]=bend(s-Math.sign(s)*k,h);return [x,y,z]});m.use('#f4f6f8',{r:.25});m.tube(path(Z0+.03),.075,{sides:10,closed:true});m.use('#15191e',{r:.7});m.tube(path(Z0-.05),.05,{sides:8,closed:true});steel(m);for(let i=0;i<p.length;i+=2){const [x,y]=bend(...p[i]);m.ball(x,y,Z0+.1,.013,.013,.01,{sides:7,rows:3})}
  // corners between the round frame and the straight opening
  m.use(WHITE,{r:.42});for(const [sx,h,a] of [[1,SILL,-Math.PI/2],[1,LINTEL,0],[-1,LINTEL,Math.PI/2],[-1,SILL,Math.PI]]){const cs=sx*(W-r),ch=h===SILL?SILL+r:LINTEL-r;m.sheet((u,v)=>{const q=a+u*Math.PI/2,s=mix(cs+Math.cos(q)*r,sx*W,v),k=mix(ch+Math.sin(q)*r,h,v),[x,y]=bend(s,k);return [x,y,Z0]},6,1,{flip:true})}
}
function arches(m){for(let i=-6;i<=6;i++){const s=i*3;if(!i)continue;for(const z of [-1,1]){if(z<0&&Math.abs(s)<W+.3)continue;on(m,s,z*(Z1-.05),0,()=>{m.use('#f4f6f8',{r:.3});m.box(0,0,0,.26,HIGH,.12,{bevel:.03,cut:.6});m.use('#dff4ff',{r:.7,g:2.0});m.box(0,.5,-z*.062,.035,1.7,.012,{cut:.6})})}}
  for(const [s,z] of [[-7.5,1],[7.5,-1],[7.5,1],[-7.5,-1],[13.5,1],[-13.5,1]])on(m,s,z*(Z1-.012),z>0?Math.PI:0,()=>{m.use('#59636e',{r:.4,m:.4});m.box(0,0,0,1.24,2.2,.06,{bevel:.05});m.use('#b9c3cd',{r:.35,m:.3});m.box(-.29,.05,.02,.55,2.06,.05,{bevel:.02});m.box(.29,.05,.02,.55,2.06,.05,{bevel:.02});m.use('#ffffff',{t:'sign',r:.4,g:.4,thin:1});m.quad([-.3,1.05,.047],[.3,1.05,.047],[.3,1.65,.047],[-.3,1.65,.047],{uv:DOOR});m.use(s>0?'#7dff9a':ORANGE,{r:.6,g:3});m.box(0,2.26,.0,.3,.04,.05)});
}
// A desk with screens and a small bar, where the wall is straight
function console_(m){m.in(()=>{
  m.use('#d5dce3',{r:.35});m.box(0,F,.38,3.9,.72,.62,{bevel:.05,skip:'-y'});m.use('#2a323b',{r:.3});m.box(0,F+.72,.42,4.0,.05,.76,{bevel:.018});m.use(AQUA,{r:.6,g:2});m.box(0,F+.62,.702,3.7,.014,.01,{cut:.5});
  const screen=(x,u,w,h)=>{m.use('#14191f',{r:.3});m.in(()=>{m.box(0,0,0,w+.08,h+.08,.05,{bevel:.018});m.use('#ffffff',{t:'sign',r:.25,g:1.4});m.quad([-w/2,.04,.027],[w/2,.04,.027],[w/2,.04+h,.027],[-w/2,.04+h,.027],{uv:u})},x,F+.95,.2,-.12)};screen(-1.25,ORBIT,.9,.63);screen(-.2,VITAL,.9,.63);const C=['#ff5a3a','#ffc34a','#7dff9a','#5fe0d0'];for(let i=0;i<22;i++){m.use(C[(i*7)%4],{r:.6,g:2.2,f:1+i%4});m.box(-1.66+(i%11)*.17,F+.77,.56+Math.floor(i/11)*.09,.05,.014,.05,{bevel:.004})}
  // a drink without a glass, in its own little weightlessness
  m.in(()=>{m.use('#f4f6f8',{r:.3});m.lathe([[.14,0],[.15,.02],[.14,.05],[0,.05]],{sides:22});m.lathe([[0,.5],[.13,.5],[.14,.52],[.12,.56],[0,.57]],{sides:22});m.use(AQUA,{r:.6,g:2.4});m.ring(0,.052,0,.115,.006,{sides:22,tube:5});for(let i=0;i<3;i++){const a=i/3*TAU+.5;steel(m);m.rod([Math.cos(a)*.13,.05,Math.sin(a)*.13],[Math.cos(a)*.13,.5,Math.sin(a)*.13],.005,.005,{sides:5,caps:false})}},1.32,F+.77,.42);glass(m,.75,F+.77,.5,{fill:'#7fe3c4'});glass(m,1.72,F+.77,.38,{fill:'#ff9a5c',h:.12});
  m.use('#ffffff',{t:'sign',r:.4,g:1.9,thin:1});m.quad([-1.25,1.36,.012],[1.25,1.36,.012],[1.25,1.945,.012],[-1.25,1.945,.012],{uv:CLUB});neon(m,[arcLine(0,1.65,1.5,-.42,.42,14),arcLine(0,1.65,1.5,Math.PI-.42,Math.PI+.42,14)],ORANGE,{z:.04,g:2.6,r:.012});
},0,0,Z1-.001,0,Math.PI)}
const pod=(m,s,z,ry,c=ORANGE)=>on(m,s,z,ry,()=>{
  const ball=(r,in_)=>Array.from({length:12},(_,i)=>{const a=mix(-1.25,1.22,i/11);return [Math.max(.001,Math.cos(a)*r),.62+Math.sin(a)*r*1.06]})[in_?'reverse':'slice'](),o={sides:26,from:Math.PI/2+.17*TAU,arc:.66*TAU};m.use('#f4f6f8',{r:.16});m.lathe(ball(.52),o);m.use(c,{t:'velvet',r:.9});m.lathe(ball(.475,1),o);m.use('#f4f6f8',{r:.16});for(const k of [0,1]){const a=o.from+k*o.arc;m.tube(Array.from({length:12},(_,i)=>{const b=mix(-1.25,1.22,i/11);return [Math.cos(b)*.497*Math.cos(a),.62+Math.sin(b)*.5*1.06,Math.cos(b)*.497*Math.sin(a)]}),.026,{sides:7})}
  m.use(c,{t:'velvet',r:.9});m.ball(0,.36,.03,.38,.12,.36,{sides:18});m.in(()=>m.ball(0,0,0,.33,.26,.1,{sides:16}),0,.66,-.27,-.2);steel(m);m.lathe([[.27,0],[.28,.015],[.05,.05],[.04,.12]],{sides:22});
});
function lounge(m){
  pod(m,-3.7,-2.7,.95);pod(m,-4.55,-.95,1.45,'#ffb04a');pod(m,3.75,-2.75,-.95,'#ffb04a');pod(m,4.6,.75,-1.6);pod(m,-4.35,2.3,2.1);pod(m,10,-1,-1.4);pod(m,-10.4,1.4,1.5,'#ffb04a');
  const table=(s,z)=>on(m,s,z,0,()=>{m.use('#f4f6f8',{r:.2});m.lathe([[.17,0],[.17,.012],[.03,.05],[.028,.46],[.26,.5],[.28,.515],[.27,.53],[0,.53]],{sides:26});m.use(AQUA,{r:.6,g:2.2});m.ring(0,.512,0,.283,.007,{sides:28,tube:5});m.use('#ffe6c8',{r:.7,g:1.9});m.ball(.05,.61,-.04,.07,.07,.07,{sides:14});steel(m);m.lathe([[.035,.53],[.03,.55]],{sides:10})});table(-3.4,-1.8);table(3.55,-1.9);table(4.0,1.75);
  // small gardens
  const garden=(s,z,k)=>on(m,s,z,0,()=>{m.use('#f4f6f8',{r:.25});m.lathe([[.34,0],[.36,.03],[.33,.42],[.36,.46],[.36,.5],[.31,.5]],{sides:26});m.use('#3a2a20',{r:.95});m.lathe([[.31,.47],[0,.49]],{sides:20});m.use('#ff9adf',{r:.6,g:1.6});m.ring(0,.505,0,.345,.007,{sides:28,tube:5});for(let i=0;i<3;i++)plant(m,Math.cos(i*2.1+k)*.13,Math.sin(i*2.1+k)*.13,{h:.62,pot:'#3a2a20',leaf:['#3f9a56','#58b048','#2f8a6a'][i],n:8,seed:k*5+i,y:.3})});for(const [s,z,k] of GARDEN)garden(s,z,k);
}
const GARDEN=[[3.05,3.35,1],[-2.85,3.4,2],[6.1,-3.2,3],[-6.2,-3.1,4],[9,2.9,5],[-9.2,-2.7,6]];
// ── outside: a wing of solar cells, a dish, a visitor, and a very small moon ──
function outside(m){
  m.in(()=>{m.use('#9aa4ae',{r:.4,m:.7});m.rod([-9,0,0],[3,0,0],.07,.07,{sides:7});for(let i=0;i<4;i++){for(const y of [.18,-2.88]){m.use('#2f55b8',{r:.25});m.box(-7.6+i*2.3,y,0,2.1,2.7,.05,{cut:.55});m.use('#a9bff0',{r:.4});for(let k=1;k<5;k++)m.box(-8.65+i*2.3+k*.42,y,.026,.022,2.7,.006,{skip:'-z',cut:9});for(let k=1;k<6;k++)m.box(-7.6+i*2.3,y+k*.45,.026,2.1,.022,.006,{skip:'-z',cut:9})}m.use('#d9a441',{r:.35,m:1});for(const y of [.18,2.86,-2.9,-.22])m.box(-7.6+i*2.3,y,.02,2.14,.05,.07)}},-6.4,1.35,-11,.05,.5,.1);
  m.in(()=>{m.use('#c9d1d9',{r:.4});m.sheet((u,v)=>{const a=u*TAU,r=1.25*v;return [Math.cos(a)*r,.42*v*v,Math.sin(a)*r]},26,6,{both:true});m.rod([0,0,0],[0,.85,0],.025,.015,{sides:6});m.use('#ff4030',{r:.6,g:4});m.ball(0,.9,0,.06);m.use('#9aa4ae',{r:.4,m:.7});m.rod([0,0,0],[.2,-2.6,-.3],.08,.1,{sides:7})},6.9,1.0,-10,.9,0,-.45);
  // the shuttle
  m.in(()=>{m.use('#eef1f4',{r:.3});m.in(()=>m.lathe([[0,-2.2],[.5,-2.05],[.72,-1.4],[.74,.6],[.5,1.5],[.16,1.95],[0,2]],{sides:20}),0,0,0,0,0,-Math.PI/2);m.use(ORANGE,{r:.35});m.in(()=>m.lathe([[.745,-.4],[.745,-.1]],{sides:20}),0,0,0,0,0,-Math.PI/2);m.use('#101820',{r:.05});m.ball(1.35,.24,0,.36,.2,.34,{sides:14});m.use('#ffe9b8',{r:.6,g:3});for(let i=0;i<5;i++)for(const s of [-1,1])m.ball(-1.1+i*.42,.12,s*.72,.085,.085,.04,{sides:10});m.use('#c9d1d9',{r:.35});for(const s of [-1,1])m.slab([[-.6,s*.6],[-1.7,s*1.7],[-2.1,s*1.7],[-1.9,s*.4]],-.05,.05,.02,{bottom:true});m.use(AQUA,{r:.6,g:3.4});for(const s of [-.3,.3])m.in(()=>m.lathe([[0,0],[.17,0]].reverse(),{sides:14}),-2.12,0,s,0,0,Math.PI/2)},3.6,2.0,-15,.1,2.5,.06);
  // the moon in a club size, with a flagpole that looks familiar
  m.in(()=>{m.use('#9a9ea4',{t:'concrete',r:.95});m.sheet((u,v)=>{const t=u*TAU,p=v*Math.PI,k=.34*(1+.07*Math.sin(t*3+1)*Math.sin(p*3)+.05*Math.sin(t*7+p*5));return [Math.cos(t)*Math.sin(p)*k*1.25,Math.cos(p)*k*.7,Math.sin(t)*Math.sin(p)*k]},24,14);m.use('#6f747b',{r:.95});for(const [x,z,r] of [[-.2,.12,.07],[.22,.1,.05],[.05,.24,.045]])m.ring(x,.2-(x*x+z*z)*.9,z,r,.012,{sides:14,tube:5});m.use('#1d2126',{r:.4});m.rod([0,.2,0],[0,.48,0],.013,.0115,{sides:10});m.use('#d9b27a',{r:.35});m.rod([0,.48,0],[0,.92,0],.0115,.0085,{sides:10});m.use('#fbfaf5',{r:.3});m.rod([0,.92,0],[0,.945,0],.0085,.0082,{sides:10});m.use('#3a5a78',{r:.95});m.lathe([[.0084,.945],[.0084,.952],[.005,.957],[0,.958]],{sides:10});m.use('#ffffff',{t:'sign',r:.6,g:.5});m.quad([.012,.64,0],[.3,.64,0],[.3,.83,0],[.012,.83,0],{uv:FLAG});m.quad([.3,.64,-.004],[.012,.64,-.004],[.012,.83,-.004],[.3,.83,-.004],{uv:FLAG});m.use('#9aa4ae',{r:.4,m:.7});m.rod([0,-.15,.0],[0,-.55,.55],.02,.02,{sides:6})},POLE[0],TIP-.95,POLE[1]);
}
function top(m){
  m.use('#dfe4ea',{r:.6});deck(m,-FAR,FAR,Z0,Z1,HIGH,false,.6);for(let i=-6;i<=6;i++){const s=i*3;if(i){m.use('#f4f6f8',{r:.3});on(m,s,0,0,()=>m.box(0,-.12,0,.26,.13,Z1-Z0,{bevel:.03,cut:.7}),HIGH)}m.use('#ffffff',{r:.8,g:2.9});for(const k of [-1,1])if(k*1.5+s>-FAR&&k>0)on(m,s+1.5*k,0,0,()=>{m.box(0,-.03,0,.2,.03,5.4,{cut:.7})},HIGH)}
  m.use('#ffffff',{r:.8,g:2.9});on(m,-FAR+1.5,0,0,()=>m.box(0,-.03,0,.2,.03,5.4),HIGH);m.use('#9aa4ae',{r:.4,m:.6});for(const z of [-3.3,3.3])for(let i=-12;i<12;i++){const [x0,y0]=bend(i*1.6,HIGH-.1),[x1,y1]=bend(i*1.6+1.6,HIGH-.1);m.rod([x0,y0,z],[x1,y1,z],.035,.035,{sides:7,caps:false})}
}
const cube=m=>{m.use('#2f7fc0',{r:.95});m.box(0,-.055,0,.115,.11,.115,{bevel:.008});m.use('#e9dcc0',{r:.8});m.box(0,-.028,0,.118,.052,.118,{bevel:.004});m.use('#8fc8f0',{r:1});m.lathe([[.04,.056],[.03,.055],[0,.045]],{sides:14})};

export const room={
  id:'lunar',style:{wood:'#e3e8ed',layer:'plain',rough:.17,trim:'#8f9ba7',trimRough:.25,trimMetal:.9,body:'#59636e',legs:'pedestal',inlay:'#5fe0d0',inlayGlow:1.8,footGlow:1.6},
  lamp:{kind:'bar',shell:'#e3e8ed',shellMetal:0,accent:'#5fe0d0',edge:'#5fe0d0',up:1.58},
  look:{exposure:1.02,up:[.25,.27,.31],down:[.16,.17,.19],env:1,fog:[.2,.24,.3,.004],lamp:[.97,.98,1],box:[[-7,F,Z0-1],[7,F+HIGH,Z1]],walls:[[-5.2,F+.25,Z0+.35],[5.2,F+HIGH-.4,Z1-.35],[-4.05,Z0+.35,4.05,Z1-.35]],key:{d:[0,.4,-1],c:[.05,.07,.1]}},
  lights:[...[-7.5,-4.5,-1.5,1.5,4.5,7.5,10.5,-10.5,13.5,-13.5].map(s=>{const [x,y]=bend(s,HIGH-.08);return {p:[x,y,-2.6],to:[x,y,2.6],r:.05,c:[2.25,2.35,2.5],n:bend(s)[2]?[Math.sin(bend(s)[2]),-Math.cos(bend(s)[2]),0]:[0,-1,0],wide:.8}}),...GARDEN.slice(0,4).map(([s,z])=>{const [x,y]=bend(s,.75);return {p:[x,y,z],r:.25,c:[.5,.22,.42]}}),{p:[0,1.65,Z1-.4],r:.6,c:[.35,.33,.28],n:[0,0,-1]},{p:[POLE[0]-.5,2.4,Z0-.35],r:.06,c:[7,7,7.4],n:[.1,-1,-.35]}],
  suns:[{d:[.42,.62,.55],c:[2.5,2.35,2.1],soft:.03}],air:d=>d[2]<0&&d[1]<.05?[.05,.09,.16]:[.012,.014,.02],
  halos:[...GARDEN.slice(0,4).map(([s,z])=>{const [x,y]=bend(s,.62);return [x,y,z,.55,[1,.45,.85],.22]}),[6.9+.32,1.0+.55,-10+.72,.7,[1,.3,.2],.6]],hatch:{y:F+HIGH,kind:'iris',color:'#c9d1d9'},
  build,top,signSize:S,signs,
  props:{cube,blob:m=>{m.use('#ff7a3a',{r:.05,g:.35});m.ball(0,0,0,.075,.075,.075,{sides:20})},
    robot:m=>{m.use('#f4f6f8',{r:.2});m.lathe([[.15,.02],[.165,.04],[.16,.08],[.1,.115],[0,.12]],{sides:24});m.use('#22282f',{r:.5});m.lathe([[.13,0],[.15,.02]],{sides:20});m.use(AQUA,{r:.6,g:3});m.ring(0,.095,0,.09,.005,{sides:22,tube:5});for(const s of [-1,1])m.ball(.145,.065,s*.045,.014,.02,.014,{sides:8});m.use('#ff4030',{r:.6,g:3});m.rod([-.05,.11,0],[-.05,.2,0],.003,.003,{sides:4});m.ball(-.05,.2,0,.01)},
    astro:m=>{const w='#eef1f4';m.use(w,{r:.6});m.ball(0,.2,0,.075,.09,.06,{sides:14});m.box(0,.14,-.075,.11,.13,.05,{bevel:.015});m.ball(0,.335,0,.068,.066,.066,{sides:16});m.use('#0f1a24',{r:.03});m.ball(0,.337,.02,.054,.045,.054,{sides:14});m.use('#ffd071',{r:.1,m:1});m.ring(0,.337,.032,.05,.005,{rx:Math.PI/2,sides:18,tube:5});m.use(w,{r:.6});for(const s of [-1,1]){m.rod([s*.036,.14,0],[s*.05,.045,.01],.032,.028,{sides:8});m.ball(s*.052,.03,.02,.03,.022,.042,{sides:8});m.rod([s*.066,.24,0],[s*.085,.21,.07],.025,.021,{sides:8});m.rod([s*.085,.21,.07],[s*.045,.23,.125],.021,.019,{sides:8});m.use(ORANGE,{r:.5});m.ball(s*.045,.23,.13,.022,.022,.022,{sides:8});m.ring(s*.047,.075,.006,.03,.006,{sides:12,tube:5});m.use(w,{r:.6})}m.use(ORANGE,{r:.5});m.box(0,.245,.052,.05,.03,.012,{bevel:.004})}},
  state:()=>({t:0,taps:0,beat:-1,show:-1,rob:-6,robDir:1,spin:0,dance:0,flash:0}),
  gap(s){const p=(s.t/BEAT)%1;return 1.25*4*p*(1-p)},
  live(dt,s,app){
    const was=Math.floor(s.t/BEAT);s.t+=dt;app.view.params[5]=s.t;const now=Math.floor(s.t/BEAT);if(now!==was&&(s.show<0||s.show>8))app.sound.play('fingertap',{k:.45,f:1500,pan:.1,say:now%4===1?'Something small taps the window':null});
    const g=app.view.glow;for(let i=1;i<5;i++)g[i]=.25+.75*(Math.sin(s.t*(1.1+i*.7)+i*2)>-.2?1:0);s.flash=Math.max(0,s.flash-dt*2);
    s.dance=Math.max(0,s.dance-dt);if(s.dance>0)s.spin+=dt*9;else{s.rob+=s.robDir*dt*.75;if(Math.abs(s.rob)>15)s.robDir=-Math.sign(s.rob)}
    if(s.show>=0){const w=s.show;s.show+=dt;if(Math.floor(w*3)!==Math.floor(s.show*3)&&s.show>3.1&&s.show<5.6)app.sound.play('squeak',{k:.3,pan:.4});if(s.show>9){s.show=-1;s.taps=0;s.beat=-1}}
  },
  tapCube(s,a){
    if(s.show>=0)return;const p=(s.t/BEAT)%1,near=p<.11?Math.floor(s.t/BEAT):p>.91?Math.floor(s.t/BEAT)+1:-1;if(near<0){a.sound.play('fingertap',{k:.4});a.say('It is out there. Wait until it touches the glass.');return}
    if(near===s.beat)return;s.beat=near;s.taps++;s.flash=1;a.sound.play('tap',{k:.8,f:900+s.taps*220,pan:.1});if(s.taps<3){a.say(s.taps===1?'You tapped back. Something out there noticed.':'Once more.');return}
    s.show=0;a.sound.play('charge',{k:.5,say:'A very small radio'});a.found(18,{wait:2.6});
  },
  draw(v,photo,s){
    const d=room.gap(s),t=s.t;v.prop('blob',-1.32,F+.77+.28+Math.sin(t*.9)*.03,Z1-.42,null,[1+.09*Math.sin(t*2.1),1+.09*Math.sin(t*2.1+2.1),1+.09*Math.sin(t*2.1+4.2)]);
    const [rx,ry,ra]=bend(s.rob);v.prop('robot',rx,ry,-3.35,Q.mul(Q.axis(0,0,1,ra),Q.axis(0,1,0,(s.robDir>0?0:Math.PI)+s.spin)));if(photo)return;
    let c=[CUBE[0]+Math.sin(t*.5)*.05,CUBE[1]+Math.sin(t*.37)*.06,Z0-.12-d],q=Q.euler(t*.35,t*.5,t*.22);
    if(s.show>=0){
      const u=s.show,e=(a,b)=>smooth(a,b,u),start=[4.4,2.3,-7.5],hold=c,tip=[POLE[0]+.02,TIP+.075,POLE[1]],a=e(0,1.7),b=e(1.9,3.1),z=e(6.3,8.6);let p=start.map((k,i)=>mix(k,[hold[0]+.02,hold[1]-.23,hold[2]-.17][i],a));p=p.map((k,i)=>mix(k,[tip[0]+.0,tip[1]-.21,tip[2]-.16][i],b));const rub=u>3.1&&u<5.6?Math.sin((u-3.1)*9.5)*.03:0,bye=e(5.7,6.2)*(1-e(6.2,6.6));p=p.map((k,i)=>mix(k,[5.2,2.6,-9][i],z));p[0]+=rub;const face=mix(mix(-.6,-.15,a),.25,b)+z*1.6;
      v.prop('astro',p[0],p[1]+Math.sin(t*1.7)*.01,p[2],Q.mul(Q.axis(0,1,0,face),Q.euler(-.12,0,Math.sin(t*1.3)*.08+bye*.35)),1);if(u>1.7&&u<6.2){const o=Q.spin(Q.axis(0,1,0,face),[0,.23,.17]);c=[p[0]+o[0],p[1]+o[1]+(u>3.1?.012*Math.sin(u*19):0),p[2]+o[2]];q=Q.mul(Q.axis(0,1,0,face),Q.axis(1,0,0,u>3?Math.PI:0))}else if(u>=6.2){const k=e(6.2,8.8);c=c.map((w,i)=>mix([tip[0]+.1,tip[1]+.12,tip[2]+.1][i],w,k))}
      if(u>3.1&&u<6.6)for(let i=0;i<14;i++){const k=((u*.7+i/14)%1);v.sprites.add(tip[0]+Math.sin(i*5)*.16*k,tip[1]-.05+Math.cos(i*3)*.1*k-.02*k,tip[2]+Math.cos(i*7)*.14*k,.012+.03*k,.35,.62,.85,(1-k)*.55,0)}
    }
    v.prop('cube',...c,q,s.show<0?1.35:s.show<6.2?mix(1.35,.8,smooth(1.2,2.2,s.show)):mix(.8,1.35,smooth(6.2,8.8,s.show)));if(d<.08&&s.show<0)v.sprites.add(c[0],c[1],Z0-.02,.05+d*2.4,.6,1,.95,(1-d/.08)*.8,3);if(s.flash>0)v.sprites.add(CUBE[0],CUBE[1],Z0+.02,.12+(1-s.flash)*.3,.4,1,.9,s.flash,3);
  },
  spots:[
    {id:'chalk',name:'Floating chalk cube',at:s=>[CUBE[0]+Math.sin(s.t*.5)*.05,CUBE[1]+Math.sin(s.t*.37)*.06,Z0-.12-room.gap(s)],r:.2,cam:{t:[.5,.85,-2.7],yaw:.05,pitch:.04,dist:.75},poke:(s,a)=>room.tapCube(s,a)},
    {id:'earth',name:'Wide window',at:[-1.6,.75,Z0],r:1.0,poke:(s,a)=>{a.sound.play('chime',{k:.3,f:520});a.say('Earth. From here it looks like somebody forgot to pot it.')}},
    {id:'robot',name:'Cleaning robot',at:s=>{const [x,y]=bend(s.rob,.1);return Math.abs(s.rob)<9?[x,y,-3.35]:null},r:.24,poke:(s,a)=>{s.dance=1.4;a.sound.play('toot',{k:.4,f:1300,say:'Happy beeps'});a.say('It has been around the ring 4,024 times. It has never found a corner.')}},
    {id:'drink',name:'Drink without a glass',at:[-1.32,F+1.05,Z1-.42],r:.17,poke:(s,a)=>{a.sound.play('plop');a.say('One orange, weightless. Please drink it from all sides.')}},
    {id:'screens',name:'Screens',at:[.7,F+1.3,Z1-.2],r:.7,poke:(s,a)=>{a.sound.play('click');a.say('Gravity: 1.0. Luck: not measured.')}},
    {id:'garden',name:'Little garden',at:()=>{const [x,y]=bend(GARDEN[0][0],.7);return [x,y,GARDEN[0][1]]},r:.4,poke:(s,a)=>{a.sound.play('paper',{k:.4});a.say('The plants grow toward the table. They like the game.')}},
    {id:'pod',name:'Pod chair',at:()=>{const [x,y]=bend(-3.7,.6);return [x,y,-2.7]},r:.45,poke:(s,a)=>{a.sound.play('whirr',{k:.4});a.say('It hugs back a little.')}},
    {id:'moon',name:'Very small moon',at:[POLE[0],.05,POLE[1]],r:.3,poke:(s,a)=>{a.sound.play('fingertap',{k:.5});a.say('One small step. There is only room for one.')}}
  ],
  sound:{hum:[['lowpass',95,.8,.13],['bandpass',230,2.4,.02]],now:[[9,22,s=>{s.far(1760,{d:.07,g:.009,wet:.7,pan:.5});s.far(2217,{t:.13,d:.09,g:.009,wet:.7,pan:.5})}],[15,38,s=>s.farHiss(900,{d:1.1,g:.018,q:1.4,pan:-.6})],[28,60,s=>s.voice&&s.voice(4,{f:210})]]},
  sky:`
  float land(vec3 n){n+=.35*vec3(soft(n.yz*3.1+2.),soft(n.zx*3.3+6.),soft(n.xy*2.9+11.));return (clouds(mat2(.8,.6,-.6,.8)*n.xy*1.9+4.)+clouds(mat2(.6,-.8,.8,.6)*n.yz*2.1+9.)+clouds(mat2(.7,.71,-.71,.7)*n.zx*1.7+15.))/3.;}
  float star(vec2 a,float k,float r){vec2 i=floor(a);return step(k,hash(i))*smoothstep(r,r*.2,length(fract(a)-.25-.5*vec2(hash(i+3.),hash(i+5.))));}
  vec3 sky(vec3 d){
    float t=uP[1].y,w=t*.0262,k0=cos(w),k1=sin(w);vec3 e=vec3(k0*d.x-k1*d.y,k1*d.x+k0*d.y,d.z),c=vec3(.0015,.002,.005);
    vec2 g=e.xy/(abs(e.z)+.25);float band=exp(-pow(dot(e,normalize(vec3(.5,.75,.1)))*3.2,2.));c+=vec3(.05,.045,.075)*band*clouds(g*3.+3.);
    vec2 a=g*105.;c+=mix(vec3(.7,.85,1.),vec3(1.,.85,.65),hash(floor(a)+3.))*star(a,.955-.03*band,.24)*(.25+1.4*pow(hash(floor(a)+8.),4.));a=g*36.+7.;c+=vec3(.9,.95,1.)*(star(a,.982,.095)*2.2+star(a,.982,.3)*.16);
    vec3 C=normalize(vec3(.05,-.5,-.86)),L=normalize(vec3(.7,.55,.3));const float R0=.455;float b=dot(e,C),h=sqrt(max(0.,1.-b*b));
    if(b>0.){
      if(h<R0){
        vec3 n=(e*(b-sqrt(max(0.,b*b-1.+R0*R0)))-C)/R0;float day=smoothstep(-.12,.35,dot(n,L)),q=t*.012;vec3 m=vec3(cos(q)*n.x-sin(q)*n.z,n.y,sin(q)*n.x+cos(q)*n.z);
        float l=land(m),z=smoothstep(.515,.532,l),dry=clouds(m.xy*2.4+m.z+20.);vec3 o=mix(vec3(.008,.05,.17),vec3(.02,.16,.26),smoothstep(.43,.52,l)),G=mix(vec3(.05,.13,.045),vec3(.32,.24,.12),smoothstep(.38,.62,dry));G=mix(G,vec3(.8),smoothstep(.72,.86,abs(m.y)));vec3 u=mix(o,G,z);
        vec2 f=m.xy*3.4+vec2(t*.006,0.)+soft(m.zy*4.)*1.2;float v=smoothstep(.54,.82,clouds(f*vec2(1.,1.8))+.12*soft(m.zx*9.));u=mix(u,vec3(.92,.95,1.),v*.9);
        float rim=pow(1.-max(dot(n,-e),0.),3.);u=u*(day*1.5+.004)+vec3(1.,.72,.36)*step(.86,hash(floor(m.xy*88.)))*z*(1.-v)*(1.-day)*.35;u+=vec3(.16,.42,1.)*rim*(day*1.4+.03);c=u;
      }else{float x=(h-R0)*26.;vec3 p=normalize(e-C*b);c+=vec3(.14,.4,1.)*exp(-x*1.7)*(.08+1.0*smoothstep(-.5,.7,dot(p,L)));}
    }
    return c;}`,
  panes:[
    {both:true,build:m=>m.sheet((u,v)=>{const [x,y]=bend(mix(-W,W,u),mix(SILL,LINTEL,v));return [x,y,Z0-.02]},16,2),glsl:`vec4 pane(vec2 uv,vec3 p,vec3 v){vec3 n=vec3(0.,0.,1.);float f=.03+.97*pow(1.-max(abs(v.z),0.),5.);vec3 c=env(reflect(-v,n),.03)*min(f,.22)*.55;return vec4(c,min(f*.4,.12));}`},
    {both:true,build:m=>{for(const [s,z] of GARDEN)on(m,s,z,0,()=>m.lathe([[.32,.5],[.32,.86],[.25,1.04],[.12,1.14],[0,1.16]],{sides:22}))},glsl:`vec4 pane(vec2 uv,vec3 p,vec3 v){vec3 n=normalize(vN);if(dot(n,v)<0.)n=-n;float f=.05+.95*pow(1.-max(dot(n,v),0.),3.);vec3 c=env(reflect(-v,n),.04)*f*.8+vec3(.5,.75,.8)*f*.12;return vec4(c,f*.5);}`}
  ]
};
export {light};

function signs(g){
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},text=(t,x,y,size,c,al='center',f=FONT)=>{g.fillStyle=c;g.font=`${size}px ${f}`;g.textAlign=al;g.textBaseline='alphabetic';g.fillText(t,x,y)};g.clearRect(0,0,S,S);
  text('ARTIFICIAL GRAVITY  1.0 G',384,56,58,'#3a4a58');text('LUNAR CLUB',256,164,104,'#fff3df');
  box(0,192,320,224,'#06141c');g.strokeStyle='#5fe0d0';g.lineWidth=3;g.beginPath();g.ellipse(160,312,120,56,-.3,0,TAU);g.stroke();g.lineWidth=1.5;g.beginPath();g.ellipse(160,312,84,84,0,0,TAU);g.stroke();g.fillStyle='#4a8ad8';g.beginPath();g.arc(160,312,34,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(262,272,9,0,TAU);g.fill();text('ORBIT 24',18,226,30,'#5fe0d0','left');text('you',274,262,18,'#fff','left',TEXT);
  box(320,192,320,224,'#06141c');text('CUE BALL PULSE',338,226,30,'#ffb04a','left');g.strokeStyle='#7dff9a';g.lineWidth=4;g.lineJoin='round';g.beginPath();g.moveTo(330,310);for(let i=0;i<3;i++){const x=350+i*95;for(const [a,b] of [[20,0],[30,-14],[40,0],[48,56],[58,-52],[66,0]])g.lineTo(x+a,310-b)}g.lineTo(630,310);g.stroke();text('calm',338,398,22,'#7dff9a','left',TEXT);text('1.0 G',622,398,26,'#5fe0d0','right');
  box(640,72,320,160,'#06141c');text('EARTHRISE',800,120,44,'#5fe0d0');text('04:00',800,206,82,'#fff3df');g.fillStyle='#59636e';g.beginPath();g.arc(720,312,78,0,TAU);g.fill();text('8',720,362,140,'#e9edf1');
  box(800,232,192,128,'#0f7a74');g.fillStyle='#0b0b0c';g.beginPath();g.arc(896,296,46,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(896,296,24,0,TAU);g.fill();text('8',896,311,40,'#0b0b0c');box(0,416,256,128,'#e9edf1');text('NO RUNNING',128,470,40,'#c0392b');text('unless uphill',128,512,24,'#3a4a58','center',TEXT);
}
