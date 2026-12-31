// Glass Reef: a room under the sea. The window curves over the table, the kelp bends, and now and then somebody large flies past.
import {TAU,Q,clamp,mix,smooth,random} from '../math.js';
import {FONT,TEXT} from '../paint.js';
import {F,brass,at,wall,floor,ceiling,booth,roundTable,glass,framed,neon,arcLine} from '../props.js';
import {light} from '../light/reef.js';

const X=5.4,Z0=-4.3,Z1=4.2,LOW=-.42,BEND=.55,R=2.15,TOP=BEND+R,ROOF=.9,SAND=-1.45,TEAL='#23757c',CREAM='#e6dcc4',PANE=Z0-.32;
const S=1024,uv=(x,y,w,h)=>[x/S,y/S,(x+w)/S,(y+h)/S],ROSE=uv(0,0,384,384),CHART=uv(384,0,384,256),GAUGE=uv(768,0,192,192),PEARL=uv(384,256,128,128),NAME=uv(512,256,384,128),DEEP=uv(0,384,256,320);
// The window from the sill up and over: t from 0 to 1 gives height and depth
const profile=(()=>{const a=BEND-LOW,b=Math.PI*R/2,c=ROOF-Z0-R,L=a+b+c;return t=>{let l=t*L;if(l<a)return [LOW+l,Z0];l-=a;if(l<b)return [BEND+Math.sin(l/R)*R,Z0+R-Math.cos(l/R)*R];return [TOP,Z0+R+l-b]}})();
const roofAt=z=>z<Z0+R?BEND+Math.sqrt(Math.max(0,R*R-(Z0+R-z)**2)):TOP,HOLES=[[-1.05,.36,.43],[2.35,.36,.43]];

function build(m){
  m.use('#8b623a',{t:'planks',r:.34});floor(m,-X,X,Z0,Z1,F,.22);m.use('#ffffff',{t:'sign',r:.4,thin:1});m.quad([-4.0,F+.002,3.75],[-2.0,F+.002,3.75],[-2.0,F+.002,1.75],[-4.0,F+.002,1.75],{uv:ROSE,cut:.4});
  // under the window
  m.in(()=>{m.use(TEAL,{r:.4,m:.15});wall(m,-X,X,F,LOW,[],.35);m.use('#1a565c',{r:.4,m:.2});for(let i=0;i<=8;i++)m.box(-X+i*X/4,F,.012,.09,LOW-F,.024,{skip:'-z-y'});brass(m);for(let i=0;i<40;i++)for(const y of [F+.05,LOW-.05])m.ball(-X+.14+i*.274,y,.004,.011,.011,.008,{sides:6,rows:3});m.use('#a67c4c',{t:'wood',r:.35});m.box(0,LOW-.01,.09,X*2,.04,.3,{bevel:.012,cut:.4})},0,0,Z0);
  for(const s of [-1,1])m.in(()=>side(m,s),s*(X-.001),0,0,0,-s*Math.PI/2);
  m.in(()=>back(m),0,0,Z1-.001,0,Math.PI);ribs(m,0,.42);sea(m);
}
function ribs(m,t0,t1){for(let i=0;i<=8;i++){const x=-X+i*X/4,p=Array.from({length:13},(_,k)=>{const [y,z]=profile(mix(t0,t1,k/12));return [x,y,z]});m.use('#c79a4a',{r:.34,m:.55});m.tube(p,.042,{sides:8,caps:false})}for(const t of [0,.131,.36,.587,.8,1])if(t>=t0&&t<=t1+.001&&!(t===t0&&t0>0)){const [y,z]=profile(t);m.use('#c79a4a',{r:.34,m:.55});m.tube([[-X,y,z],[X,y,z]],.032,{sides:7,caps:false})}}
// A round window in a wall at z=0: a plate with a round hole, a deep rim, brass and bolts
function porthole(m,x,y,r,paint){
  const h=r+.07;paint();m.sheet((u,v)=>{const a=u*TAU,c=Math.cos(a),s=Math.sin(a),k=mix(r,h/Math.max(Math.abs(c),Math.abs(s)),v);return [x+c*k,y+s*k,0]},40,1,{flip:true});m.sheet((u,v)=>{const a=u*TAU;return [x+Math.cos(a)*r,y+Math.sin(a)*r,-.26*v]},36,1);
  brass(m);m.in(()=>{m.ring(0,0,0,r+.04,.034,{sides:36,tube:8});for(let i=0;i<10;i++){const a=i/10*TAU;m.ball(Math.cos(a)*(r+.042),.034,Math.sin(a)*(r+.042),.017,.012,.017,{sides:8,rows:4})}},x,y,.006,Math.PI/2);
}
// The walls at both ends. In here x runs along the wall; on the left it is mirrored.
function side(m,s){
  const w=z=>s>0?z:-z,span=(a,b)=>s>0?[a,b]:[-b,-a],up=()=>m.use(CREAM,{t:'plaster',r:.8}),low=()=>m.use(TEAL,{r:.42,m:.1}),holes=HOLES.map(([z,y,r])=>[...span(z-r-.07,z+r+.07),y-r-.07,y+r+.07]);
  const [a,b]=span(Z0+R,Z1);up();wall(m,a,b,-.14,TOP,holes,.28);low();wall(m,a,b,F,-.14,[],.28);for(const [f,y0,y1] of [[up,-.14,null],[low,F,-.14]]){f();m.sheet((u,v)=>{const x=mix(...span(Z0,Z0+R),u),z=s>0?x:-x;return [x,mix(y0,y1??Math.max(y0+.01,roofAt(z)),v),0]},12,6)}
  m.use('#b98f45',{r:.32,m:1});m.box(0,-.155,.014,Z1-Z0,.03,.028,{skip:'-z',cut:.5});for(const [z,y,r] of HOLES)porthole(m,w(z),y,r,low);
  if(s>0){ // chest, wheel (it turns, so it is a prop), helmet
    brass(m);m.in(()=>m.lathe([[.07,0],[.06,.05],[.03,.07],[.03,.12]],{sides:16}),.65,.36,0,Math.PI/2);
    at(m,-2.75,.66,.12,()=>{m.use('#6b4322',{t:'wood',r:.55});m.box(0,.02,0,.86,.36,.5,{bevel:.012});m.use('#2a1a10',{r:.9});m.box(0,.375,0,.78,.008,.42);m.in(()=>{m.use('#6b4322',{t:'wood',r:.55});m.sheet((u,v)=>{const a=v*Math.PI;return [mix(-.43,.43,u),Math.sin(a)*.19,.25-Math.cos(a)*.25]},4,9);m.use('#3a2412',{t:'wood',r:.8});m.sheet((u,v)=>{const a=v*Math.PI;return [mix(-.42,.42,u),Math.sin(a)*.17,.25-Math.cos(a)*.24]},4,9,{flip:true})},0,.39,-.25,-1.85);brass(m);for(const x of [-.32,0,.32])m.box(x,.02,0,.06,.37,.515,{bevel:.004});m.box(0,.26,.262,.12,.13,.016,{bevel:.005});const r=random(5);for(let i=0;i<34;i++){m.use(['#e8b93c','#f0d070','#e9e4da','#d7a22c'][i%4],{r:.2,m:i%4===2?0:1});const x=(r()-.5)*.66,z=(r()-.5)*.32;i%4===2?m.ball(x,.4+r()*.03,z,.022):m.in(()=>m.lathe([[0,0],[.03,0],[.03,.008],[0,.008]],{sides:10}),x,.385+r()*.04,z,r()*.6,0,r()*.6)}m.use('#0b0b0c',{r:.08});m.ball(.12,.43,.05,.034,.034,.034,{sides:14})});
    at(m,3.72,.42,.3,()=>{m.use('#6b4322',{t:'wood',r:.5});m.box(0,0,0,.5,.7,.5,{bevel:.02});m.in(()=>helmet(m),0,.7,0,0,.1,0)});
  }else{ // a green velvet corner and the air pump
    booth(m,2.75,.02,0,2.1,{seat:'#1d7a78',base:'#5a3a20'});roundTable(m,2.65,1.15,{r:.32,h:.6,top:'#8a5f36'});glass(m,2.55,F+.6,1.2,{fill:'#5fd8d0'});shell(m,2.76,F+.6,1.08);
    at(m,-3.35,.32,0,()=>{m.use('#8a3a24',{r:.45,m:.3});m.lathe([[.0,0],[.26,0],[.26,.05],[.2,.08],[.2,.8],[.14,.92],[.05,.97],[.05,1.04]],{sides:20});brass(m);for(const y of [.2,.68])m.ring(0,y,0,.203,.014,{sides:22,tube:6});m.tube([[0,1.02,0],[0,1.22,0],[-.12,1.32,0],[-.3,1.32,-.2],[-.3,1.32,-.34]],.03,{sides:8});m.in(()=>{m.lathe([[.115,0],[.12,.03],[.1,.045]],{sides:20});m.use('#ffffff',{t:'sign',r:.3,g:.3});m.quad([-.075,.034,.075],[.075,.034,.075],[.075,.034,-.075],[-.075,.034,-.075],{uv:GAUGE,cut:9})},0,.5,.2,Math.PI/2);m.use('#c0392b',{r:.4});m.ring(.24,.86,.0,.07,.013,{rz:Math.PI/2,sides:16,tube:6});m.rod([.15,.86,0],[.24,.86,0],.014,.014,{sides:6})});
    framed(m,-.65,.42,.96,.64,CHART,{frame:brass});
  }
}
const shell=(m,x,y,z)=>m.in(()=>{m.use('#f0b8a0',{r:.35});for(const s of [-1,1])m.in(()=>m.sheet((u,v)=>{const a=mix(.35,Math.PI-.35,u),r=.095*v*(1+.05*Math.cos(u*42));return [Math.cos(a)*r,Math.sin(v*1.9)*.03,Math.sin(a)*r-.05]},22,4,{both:true}),0,.015,0,s>0?-.75:-.1)},x,y,z);
const helmet=m=>{m.use('#b87333',{r:.26,m:.95});m.lathe([[.2,0],[.22,.03],[.15,.08],[.13,.12],[.17,.17],[.2,.26],[.18,.36],[.1,.43],[.03,.45],[.03,.47],[0,.475]],{sides:26});brass(m);const eye=(x,y,z,ry,rx=0,r=.075)=>m.in(()=>{m.ring(0,0,0,r,.015,{sides:20,tube:7});m.use('#0e2a30',{r:.05});m.lathe([[r,.002],[0,.012]],{sides:18});brass(m);for(const t of [-.3,.3])m.rod([t*r,.02,-r],[t*r,.02,r],.004,.004,{sides:5});for(let i=0;i<6;i++){const a=i/6*TAU;m.ball(Math.cos(a)*(r+.004),.014,Math.sin(a)*(r+.004),.008,.006,.008,{sides:6,rows:3})}},x,y,z,Math.PI/2+rx,0,0);m.in(()=>eye(0,.25,.192),0,0,0);for(const s of [-1,1])m.in(()=>eye(0,.25,.19,0,0,.058),0,0,0,0,s*1.35,0);m.in(()=>eye(0,.36,.15,0,-.75,.05),0,0,0);for(let i=0;i<12;i++){const a=i/12*TAU;m.ball(Math.cos(a)*.212,.035,Math.sin(a)*.212,.012,.012,.012,{sides:7,rows:4})}};
function back(m){
  m.use(CREAM,{t:'plaster',r:.8});wall(m,-X,X,-.14,TOP,[],.32);m.use(TEAL,{r:.42,m:.1});wall(m,-X,X,F,-.14,[],.32);m.use('#b98f45',{r:.32,m:1});m.box(0,-.155,.014,X*2,.03,.028,{skip:'-z',cut:.5});
  booth(m,.35,.02,0,3.3,{seat:'#1d7a78',base:'#5a3a20'});for(const x of [-.55,1.25]){roundTable(m,x,1.15,{r:.32,h:.62,top:'#8a5f36'});glass(m,x+.1,F+.62,1.1,{fill:x<0?'#ff9a5c':'#5fd8d0',h:.12})}shell(m,-.68,F+.62,1.2);framed(m,3.3,.75,1.0,1.25,DEEP,{frame:brass});
  // neon fish on a dark board, looking at each other
  m.use('#0f3a44',{r:.45});m.box(.35,.34,.012,3.0,1.22,.024,{bevel:.008,cut:.3});m.use('#c79a4a',{r:.34,m:.55});for(const y of [.32,1.56])m.box(.35,y,.02,3.08,.03,.04,{cut:.5});for(const x of [-1.17,1.87])m.box(x,.34,.02,.03,1.23,.04,{cut:.5});
  const fish=(x,y,k,s,c)=>{const p=[];for(let i=0;i<=22;i++){const a=i/22*TAU;p.push([x+s*(Math.cos(a)*.36-.02)*k,y+Math.sin(a)*.2*k*(1-.25*Math.cos(a))])}neon(m,[p,[[x-s*.36*k,y],[x-s*.62*k,y+.2*k],[x-s*.55*k,y],[x-s*.62*k,y-.2*k],[x-s*.36*k,y]],arcLine(x+s*.2*k,y+.04*k,.028*k,0,TAU,9),[[x+s*.3*k,y-.05*k],[x+s*.22*k,y-.07*k],[x+s*.17*k,y-.05*k]]],c,{z:.055,g:2.3,r:.015})};fish(-.35,1.12,1.15,1,'#ff6a48');fish(1.15,1.2,.85,-1,'#4fe0d4');m.use('#ffffff',{t:'sign',r:.5,g:.5,thin:1});m.quad([-.45,.37,.026],[1.15,.37,.026],[1.15,.83,.026],[-.45,.83,.026],{uv:NAME});
  // shelf with things that were found
  m.use('#8a5f36',{t:'wood',r:.4});for(const y of [.25,.75,1.25])m.box(-3.55,y,.14,1.7,.035,.26,{bevel:.008});m.in(()=>m.in(()=>helmet(m),0,0,0,0,.35,0),-3.95,.285,.15,0,0,0);shell(m,-3.2,.29,.17);shell(m,-3.9,1.29,.16);branch(m,-3.1,.785,.15,.34,'#ff7a5a',3,.013);branch(m,-3.6,1.285,.15,.3,'#f0c04a',8,.012);const C=['#2a7a6a','#7a4a12','#3a5a7a'];for(let i=0;i<3;i++)m.in(()=>{m.use(C[i],{r:.1});m.lathe([[0,0],[.05,.002],[.055,.05],[.05,.13],[.016,.17],[.016,.22],[.02,.225],[0,.23]],{sides:14})},-4.15+i*.17,.785,.14);m.use('#e9dcc0',{r:.8});m.in(()=>{m.box(0,0,0,.2,.05,.14,{bevel:.004});m.box(.01,.05,0,.18,.04,.13,{bevel:.004})},-3.35,1.285,.14,0,.2,0);
}
// ── outside ──
const dune=(x,z)=>SAND-.035*Math.max(0,-z-5)+Math.sin(x*.55+z*.3)*.1+Math.sin(x*.21-z*.62+2)*.13+Math.sin(x*1.9+z*1.3)*.03;
function branch(m,x,y,z,h,color,seed,r=.035){const q=random(seed);m.use(color,{r:.8});const grow=(a,d,l,w,n)=>{const b=a.map((v,k)=>v+d[k]*l);m.rod(a,b,w,w*.72,{sides:6});m.ball(...b,w*.74,w*.74,w*.74,{sides:6,rows:4});if(n)for(let i=0;i<(n>1?3:2);i++){const e=[d[0]+(q()-.5)*1.5,d[1]*.8+.35,d[2]+(q()-.5)*1.5],k=Math.hypot(...e);grow(b,e.map(v=>v/k),l*(.62+q()*.3),w*.74,n-1)}};grow([x,y,z],[0,1,0],h*.34,r,3)}
const rock=(m,x,y,z,a,b,c,color,seed)=>m.in(()=>{m.use(color,{t:'stone',r:.95});const q=random(seed),k=[q()*6,q()*6,q()*6];m.sheet((u,v)=>{const t=u*TAU,p=v*Math.PI,s=1+.17*Math.sin(t*2+k[0])*Math.sin(p*2+k[1])+.1*Math.sin(t*5+k[2])*Math.sin(p*3)+.055*Math.sin(t*9+k[1]*2)*Math.sin(p*7+k[0])+.03*Math.sin(t*17+k[0])*Math.sin(p*12+k[2]);return [-Math.cos(t)*Math.sin(p)*a*s,-Math.cos(p)*b*s,Math.sin(t)*Math.sin(p)*c*s]},28,16)},x,y,z);
const sponge=(m,x,y,z,k,color)=>m.in(()=>{for(const [a,b,h,r] of [[0,0,.62,.085],[.16,.05,.42,.07],[-.13,.09,.5,.075],[.05,-.14,.34,.06]]){m.in(()=>{m.use(color,{r:.85});m.lathe([[r*.7,0],[r*.85,h*.4],[r*1.1,h*.92],[r,h]],{sides:11});m.use('#2a1030',{r:.95});m.lathe([[r,h],[r*.7,h*.95],[0,h*.9]],{sides:11})},a,0,b,b*.8,0,-a*.8)}},x,y,z,0,0,0);
function sea(m){
  m.use('#cdbb8a',{t:'plaster',r:.95,w:2});m.sheet((u,v)=>{const x=mix(-30,30,u),z=mix(Z0-.12,-40,v*v);return [x,dune(x,z),z]},44,26);for(const s of [-1,1])m.sheet((u,v)=>{const x=s*mix(X+.3,24,u),z=mix(11,Z0-.12,v);return [x,dune(x,z),z]},12,12,{flip:s<0});
  for(const [x,y,z,a,b,c,k,q] of [[-3.1,-1.25,-6.0,1.0,.62,.7,'#98a28c',1],[-1.75,-1.35,-6.6,.8,.75,.7,'#a89a7c',2],[2.9,-1.3,-6.2,1.1,.66,.75,'#98a28c',3],[4.5,-1.3,-7.5,1.2,1.15,.9,'#87968e',4],[-5.2,-1.4,-8.4,1.5,1.7,1.1,'#87968e',5],[.8,-1.7,-9.2,1.3,1.0,.9,'#98a28c',6],[8.2,-1.5,-10.5,2.0,2.4,1.5,'#74878a',7],[-9,-1.6,-13,2.4,3.2,2,'#74878a',8],[7.6,-1.2,-1.2,.9,.8,1.1,'#98a28c',9],[-7.7,-1.2,1.6,.9,.8,1.1,'#98a28c',10],[8.6,-1.3,2.8,1.1,1.3,1.1,'#87968e',11],[-8.4,-1.3,-1.4,1,1.2,1.1,'#87968e',12]])rock(m,x,y,z,a,b,c,k,q);
  for(const [x,y,z,h,c,q] of [[-3.5,-.72,-5.8,.95,'#ff6f52',11],[-2.65,-.78,-5.95,.62,'#ffb04a',12],[2.45,-.74,-6.0,.85,'#ff8fb0',13],[3.35,-.78,-5.9,1.05,'#ff6f52',14],[4.3,-.3,-7.2,.9,'#ffb04a',15],[-5.0,.1,-8.1,1.0,'#d84a8a',16],[.7,-.9,-8.7,.9,'#ff8fb0',17],[7.4,-.55,-1.05,.95,'#ff6f52',18],[-7.5,-.55,1.9,1.0,'#ff8fb0',19],[7.9,-.3,2.4,.8,'#ffb04a',20],[-7.9,-.4,-1.1,.9,'#ffb04a',21]])branch(m,x,y,z,h,c,q,.05);
  for(const [x,y,z,k,c] of [[1.7,-1.3,-5.55,1,'#b06ad8'],[-4.4,-1.35,-5.6,1.15,'#e8c43c'],[5.0,-1.35,-5.7,1.1,'#b06ad8'],[-.9,-1.4,-7.6,1.3,'#e8c43c']])m.in(()=>{m.scale(k);sponge(m,0,0,0,1,c)},x,y,z);
  for(const [x,y,z,r,c] of [[-1.35,-1.3,-5.3,.3,'#e08a6a'],[3.95,-1.32,-5.3,.36,'#9ac46a'],[.35,-1.38,-6.1,.42,'#d8a0c8'],[-5.6,-1.4,-6.4,.5,'#9ac46a']]){m.use(c,{r:.9});m.sheet((u,v)=>{const t=u*TAU,p=v*Math.PI*.6,k=r*(1+.035*Math.sin(t*9+4*Math.sin(p*6)));return [x+Math.cos(t)*Math.sin(p)*k,y+Math.cos(p)*k*.85,z+Math.sin(t)*Math.sin(p)*k]},34,12)}
  // a sea star holds on to the glass
  m.in(()=>{m.use('#ff8a3c',{r:.8});m.slab(Array.from({length:20},(_,i)=>{const a=i/20*TAU,r=.045+.085*Math.pow(.5+.5*Math.cos(a*5),1.6);return [Math.cos(a)*r,Math.sin(a)*r]}),0,.02,.007,{bottom:true});m.use('#ffd0a0',{r:.8});for(let i=0;i<5;i++)for(let k=1;k<4;k++)m.ball(Math.cos(i/5*TAU)*k*.03,.021,Math.sin(i/5*TAU)*k*.03,.006,.004,.006,{sides:6,rows:3})},2.15,.12,Z0-.045,Math.PI/2);
  // a clam on its rock, with an unusual pearl
  m.in(()=>{for(const s of [0,1])m.in(()=>{m.use(s?'#e9dcc8':'#d8c8b4',{r:.7});m.sheet((u,v)=>{const a=mix(.12,Math.PI-.12,u),r=.42*v*(1+.07*Math.cos(u*34)*v);return [Math.cos(a)*r,.1*Math.sin(v*2.4)*(s?1:-1),Math.sin(a)*r-.16]},34,6,{both:true});m.use('#8a5ad0',{r:.5});m.tube(Array.from({length:23},(_,i)=>{const a=mix(.2,Math.PI-.2,i/22),r=.39*(1+.07*Math.cos(i/22*34));return [Math.cos(a)*r,.1*Math.sin(2.3)*(s?1:-1)+(s?-.012:.012),Math.sin(a)*r-.16]}),.02,{sides:6})},0,0,0,s?-.72:0);m.use('#0b0b0c',{r:.06});m.ball(0,.06,.03,.085,.085,.085,{sides:18});m.use('#ffffff',{t:'sign',r:.2});m.in(()=>m.quad([-.042,-.042,.0815],[.042,-.042,.0815],[.042,.042,.0815],[-.042,.042,.0815],{uv:PEARL,cut:9}),0,.06,.03,-.35)},-1.75,-.55,-6.25,0,.12,0);
}
function top(m){
  ribs(m,.42,1);m.use(CREAM,{t:'plaster',r:.8});ceiling(m,-X,X,ROOF,Z1,TOP,.6);m.use('#b98f45',{r:.32,m:1});m.box(0,TOP-.1,ROOF,X*2,.12,.1,{cut:.6});for(let i=1;i<8;i++)m.box(-X+i*X/4,TOP-.05,(ROOF+Z1)/2,.05,.05,Z1-ROOF,{cut:.7});
  for(const [x,y,z,c] of JELLY)m.loose(()=>m.in(()=>{m.use(c,{r:.5,g:1.35});m.lathe([[.17,-.02],[.2,.02],[.19,.09],[.13,.17],[.05,.205],[0,.21]],{sides:20});m.use('#fff0e0',{r:.7,g:2.6});m.lathe([[0,.05],[.16,.0]],{sides:18});m.use(c,{r:.5,g:1.0});for(let i=0;i<9;i++){const a=i/9*TAU,l=.34+.16*((i*7)%5)/5;m.tube(Array.from({length:6},(_,k)=>{const t=k/5;return [Math.cos(a+t*.5)*(.15-.05*t),-.01-l*t,Math.sin(a+t*.5)*(.15-.05*t)]}),.0055,{sides:4})}brass(m);m.rod([0,.2,0],[0,TOP-y,0],.006,.006,{sides:5,caps:false})},x,y,z));
}
const JELLY=[[-3.2,1.75,2.4,'#ff9a7a'],[.35,1.95,3.1,'#ff9a7a'],[3.3,1.7,2.5,'#ff9a7a']];
// ── things that move ──
const kelp=seed=>m=>{const r=random(seed);for(let i=0;i<4;i++){const x=(r()-.5)*1.3,z=(r()-.5)*.9,h=4.6+r()*2.2,b=r()*6;m.use('#7d8a2c',{r:.8});m.tube(Array.from({length:9},(_,k)=>[x+Math.sin(k*.6+b)*.07,k/8*h,z+Math.cos(k*.5+b)*.07]),.017,{sides:5});for(let k=1;k<20;k++){const y=k/20*h+.1,a=k*2.2+b,l=.74*(1-.35*k/20),dx=Math.cos(a),dz=Math.sin(a);m.use(k%3?'#8fa634':'#b4c04a',{r:.65});m.sheet((u,v)=>{const w=.085*Math.sin(Math.PI*Math.min(1,v*.93+.05))*(u-.5)*2;return [x+dx*l*v-dz*w,y+.24*v-.34*v*v+Math.sin(v*9)*.012,z+dz*l*v+dx*w]},1,5,{both:true})}}};
const fishes=(n,L,spread,seed,main,band)=>m=>{const r=random(seed);for(let i=0;i<n;i++)m.in(()=>{const k=L*(.8+.4*r());m.use(main,{r:.35});m.ball(0,0,0,.5*k,.21*k,.09*k,{sides:10,rows:7});m.quad([-.42*k,0,0],[-.78*k,.2*k,0],[-.66*k,0,0],[-.78*k,-.2*k,0],{cut:9});m.quad([-.78*k,-.2*k,0],[-.66*k,0,0],[-.78*k,.2*k,0],[-.42*k,0,0],{cut:9});m.quad([-.2*k,.17*k,0],[.18*k,.19*k,0],[.0,.32*k,0],[-.22*k,.27*k,0],{cut:9});m.quad([-.22*k,.27*k,0],[.0,.32*k,0],[.18*k,.19*k,0],[-.2*k,.17*k,0],{cut:9});if(band){m.use(band,{r:.35});for(const x of [.17,-.15])m.ball(x*k,0,0,.05*k,.206*k*Math.sqrt(1-(x*2)**2)+.006*k,.094*k,{sides:10,rows:7})}m.use('#0b0b0c',{r:.1});for(const s of [-1,1])m.ball(.34*k,.045*k,s*.055*k,.026*k,.026*k,.018*k,{sides:6,rows:4})},(r()-.5)*spread[0],(r()-.5)*spread[1],(r()-.5)*spread[2],0,(r()-.5)*.35,0)};
const BACK='#1d3040',BELLY='#eef0ea';
const wing=(s,tip)=>m=>m.in(()=>{m.scale(1,1,s);const at=(u,v)=>{const lead=tip?mix(.42,-.62,v**1.25):mix(.78,.42,v),trail=tip?mix(-.52,-.78,v):mix(-.86,-.52,v**.8),z=(tip?1.25:1.3)*v;return [mix(trail,lead,u),.028*Math.sin(Math.PI*u)*(1-v*.6)+(tip?-.06*v*v:0),z]};m.use(BACK,{r:.45});m.sheet((u,v)=>at(u,v),7,7,{flip:true});m.use(BELLY,{r:.5});m.sheet((u,v)=>{const p=at(u,v);return [p[0],p[1]-.03*Math.sin(Math.PI*u)-.002,p[2]]},7,7)});

export const room={
  id:'reef',style:{wood:'#d8c8a4',layer:'wood',rough:.38,trim:'#c79a4a',trimRough:.3,trimMetal:.5,body:'#1d5f66',legs:'turned',inlay:'#1d5f66'},
  lamp:{kind:'glass',glass:'#1f8a8f',accent:'#f0e6cc',up:1.84},
  look:{exposure:1.04,up:[.16,.27,.28],down:[.11,.13,.11],env:1,fog:[.02,.2,.245,.032],lamp:[1,.95,.82],box:[[-X,F,Z0-1],[X,TOP,Z1]],walls:[[-X+.4,F+.2,Z0+.95],[X-.4,TOP-.55,Z1-.35]],key:{d:[-.22,1,-.5],c:[.1,.2,.19]},fx:{v:[1,.85,.62,.34],c:[.55,1,.92]}},
  suns:[{d:[-.22,1,-.5],c:[.85,1.45,1.35],soft:.07}],
  lights:[...JELLY.map(([x,y,z])=>({p:[x,y-.04,z],r:.15,c:[2.5,1.75,1.25]})),{p:[.35,1.1,Z1-.35],r:.5,c:[.9,.62,.5],n:[0,0,-1]},{p:[-X+.7,1.5,-2.6],r:.2,c:[.7,.6,.42]}],
  air:d=>{const y=d[1];return y>0?[.07+.16*y,.32+.62*y,.36+.58*y]:[.015,.12,.14]},
  halos:JELLY.map(([x,y,z])=>[x,y+.06,z,.6,[1,.6,.45],.42]),hatch:{y:TOP,cut:.2,kind:'pool',color:'#b98f45'},
  build,top,signSize:S,signs,
  props:{kelpA:kelp(3),kelpB:kelp(9),reefFish:fishes(13,.17,[1.5,.55,.8],4,'#ff7a1c','#fff3df'),silver:fishes(24,.2,[2.6,1.0,1.3],7,'#9ec8d8',null),grouper:fishes(1,1.1,[0,0,0],1,'#4f6a5a','#7f9a82'),
    helm:m=>{m.use('#8a5f36',{t:'wood',r:.35});m.ring(0,0,0,.3,.026,{rx:Math.PI/2,sides:36,tube:8});for(let i=0;i<8;i++)m.in(()=>{m.use('#8a5f36',{t:'wood',r:.35});m.rod([0,.05,0],[0,.29,0],.013,.017,{sides:7});m.lathe([[.012,.32],[.02,.35],[.017,.41],[.02,.44],[0,.455]],{sides:9})},0,0,0,0,0,i/8*TAU);brass(m);m.ring(0,0,.018,.3,.009,{rx:Math.PI/2,sides:36,tube:5});m.in(()=>m.lathe([[.065,-.03],[.065,.03],[.03,.045],[0,.047]],{sides:18}),0,0,0,Math.PI/2)},
    grass:m=>{const r=random(12);for(let i=0;i<22;i++){const a=r()*TAU,k=r()*.26,h=.35+r()*.42,l=.05+r()*.14,b=r()*TAU;m.use(['#7fae3c','#5f9a48','#a6c04a'][i%3],{r:.7});m.sheet((u,v)=>[Math.cos(a)*k+Math.cos(b)*l*v*v+(u-.5)*.022*(1-v)*Math.sin(b),h*v,Math.sin(a)*k+Math.sin(b)*l*v*v-(u-.5)*.022*(1-v)*Math.cos(b)],1,4,{both:true})}},
    anemone:m=>{const r=random(6);m.use('#c05a8a',{r:.8});m.lathe([[.16,0],[.13,.1],[.17,.18]],{sides:14});for(let i=0;i<46;i++){const a=i*2.4,k=Math.sqrt(i/46)*.17,l=.16+r()*.1;m.use(i%2?'#ff9ac0':'#ffc0a0',{r:.6});m.tube([[Math.cos(a)*k,.16,Math.sin(a)*k],[Math.cos(a)*(k+.03),.16+l*.6,Math.sin(a)*(k+.03)],[Math.cos(a)*(k+.07),.16+l,Math.sin(a)*(k+.07)]],.011,{sides:5})}},
    body:m=>{m.use(BELLY,{r:.5});m.ball(0,0,0,1.05,.2,.52,{sides:22,rows:12,from:0,to:.5});m.use(BACK,{r:.45});m.ball(0,0,0,1.05,.24,.52,{sides:22,rows:12,from:.5,to:1});m.rod([-.95,.02,0],[-2.5,.06,0],.045,.006,{sides:7});m.in(()=>m.slab([[0,0],[-.32,0],[-.26,.12],[-.12,.1]],-.012,.012,.004,{bottom:true}),-.75,.16,0,-Math.PI/2);for(const s of [-1,1]){m.sheet((u,v)=>[.86+v*.42,-.02-.09*v*v,s*(.3+.05*Math.cos(v*2.4)+(u-.5)*.13*(1-v*.5))],2,6,{both:true});m.use('#0b1016',{r:.1});m.ball(.72,.04,s*.42,.045,.045,.03,{sides:8});m.use('#24384a',{r:.6});for(let i=0;i<4;i++)m.box(.3-i*.12,-.205+i*.004,s*.2,.018,.012,.15);m.use(BACK,{r:.45})}m.use('#24384a',{r:.6});m.ring(-.25,-.2,0,.075,.012,{sides:18,tube:4});m.ring(-.1,-.2,0,.06,.012,{sides:18,tube:4})},
    wingL:wing(-1,0),wingR:wing(1,0),tipL:wing(-1,1),tipR:wing(1,1)},
  state:()=>({t:0,manta:-1,wait:6,dir:1,side:1,helm:0,helmV:0,rack:-1,from:[0,3,-3],fly:null}),
  // The way of the manta: out of the blue, up over the curved window, across the roof and away. Every other time the other way round.
  where(s,u=s.manta/11){if(s.dir<0)u=1-u;const z=mix(-18,8.5,u);return [mix(-3.6,2.2,u)*s.side+Math.sin(z*.35)*.5,mix(.95,TOP+1.15,smooth(-11.5,-5.2,z))+Math.sin(s.t*.7)*.08,z]},
  live(dt,s,app){
    s.t+=dt;app.view.params[5]=s.t;s.helmV*=Math.exp(-.7*dt);s.helm+=s.helmV*dt;
    if(s.manta<0){s.wait-=dt;if(s.wait<0){s.manta=0;app.sound.play('whoosh',{k:.35,pan:-s.dir*.7,say:'Something large glides over the glass'})}}else{s.manta+=dt;if(s.manta>11){s.manta=-1;s.wait=14+Math.random()*9;s.dir=-s.dir;if(s.dir>0)s.side=-s.side}}
    if(s.rack>=0){const was=s.rack;s.rack+=dt;if(was<2.9&&s.rack>=2.9)app.sound.play('crack',{k:.35,say:'Bubbles scatter'});if(was<1.2&&s.rack>=1.2)app.sound.play('bubbles',{k:.6});if(s.rack>6)s.rack=-1}
  },
  touch(s,a){
    a.sound.play('fingertap',{k:.7});if(s.manta>=0&&room.where(s)[2]>-14.5&&room.where(s)[2]<4.5){if(s.rack<0){s.rack=0;s.from=room.where(s);a.sound.play('bubbles',{say:'A trail of bubbles'});a.found(17,{wait:3.4})}}
    else a.say(s.manta>=0?'It is already looking the other way.':'The glass is cool. Somebody large is on the way.');
  },
  draw(v,photo,s){
    v.prop('helm',X-.13,.36,.65,Q.mul(Q.axis(0,1,0,-Math.PI/2),Q.axis(0,0,1,s.helm)));const t=s.t;
    KELP.forEach(([x,z,k,r],i)=>v.prop(i%2?'kelpA':'kelpB',x,dune(x,z)-.05,z,Q.axis(0,1,0,r),k,{uSway:[.13,dune(x,z),.62,.5],uBright:1.5}));for(const [x,y,z] of [[.55,-1.32,-5.15],[-2.35,-.72,-5.6],[4.9,-.32,-7.0]])v.prop('anemone',x,y,z,null,1.25,{uSway:[1.1,y,1.3,2],uBright:1.35});GRASS.forEach(([x,z,k],i)=>v.prop('grass',x,dune(x,z)-.02,z,Q.axis(0,1,0,i*1.9),k,{uSway:[.55,dune(x,z),1.1,1.5],uBright:1.5}));
    if(photo)return;
    const swim=(name,c,r,w,p,bob)=>{const a=t*w+p,x=c[0]+Math.cos(a)*r[0],y=c[1]+Math.sin(a*2)*bob,z=c[2]+Math.sin(a)*r[1],h=Math.atan2(-Math.cos(a)*r[1]*Math.sign(w),-Math.sin(a)*r[0]*Math.sign(w));v.prop(name,x,y,z,Q.mul(Q.axis(0,1,0,h),Q.axis(0,1,0,Math.sin(t*5)*.05)))};
    swim('reefFish',[.9,.25,-6.0],[3.1,.75],.2,0,.18);swim('silver',[-.5,1.5,-9],[6,2.2],-.16,2,.4);swim('grouper',[1.5,-.1,-8],[6.5,1.4],.075,4,.15);swim('reefFish',[8.2,.35,.6],[.8,2.6],-.22,1,.15);
    // columns of bubbles: from the clam and from the pump
    for(const [x,y,z,n,q] of [[-1.72,-.35,-6.1,9,0],[-X-.9,-1.2,1.0,10,3],[X+.8,-1.2,-.2,8,5]])for(let i=0;i<n;i++){const u=(t*.16+i/n+q*.1)%1,h=u*4.2,r=.018+u*.028;v.sprites.add(x+Math.sin(t*2+i*2+u*8)*.05,y+h,z+Math.cos(t*1.7+i)*.05,r,.7,1,1,.75*Math.min(1,u*9)*(1-u),3)}
    if(s.manta>=0){const [x,y,z]=room.where(s),w=room.where(s,s.manta/11+.012),dx=w[0]-x,dy=w[1]-y,dz=w[2]-z,q=Q.mul(Q.mul(Q.axis(0,1,0,Math.atan2(-dz,dx)),Q.axis(0,0,1,Math.atan2(dy,Math.hypot(dx,dz)))),Q.axis(1,0,0,.1*Math.sin(t*.8))),a=.3*Math.sin(t*2)+.05,b=a+.42*Math.sin(t*2-.9);v.prop('body',x,y,z,q);for(const k of [-1,1]){const n=k>0?'R':'L',q1=Q.mul(q,Q.axis(1,0,0,-k*a)),o=Q.spin(q,[0,.02,k*.32]),e=Q.spin(q1,[0,0,k*1.29]);v.prop('wing'+n,x+o[0],y+o[1],z+o[2],q1);v.prop('tip'+n,x+o[0]+e[0],y+o[1]+e[1],z+o[2]+e[2],Q.mul(q,Q.axis(1,0,0,-k*b)))}}
    // fifteen bubbles, a perfect rack, and a break
    if(s.rack>=0){const u=s.rack;let i=0;for(let r=0;r<5;r++)for(let k=0;k<=r;k++,i++){const hx=(k-r/2)*.165,hy=1.02-r*.143,come=clamp((u-i*.05)/1.15,0,1),e=smooth(0,1,come),wob=(1-e)*.5,X1=mix(s.from[0]+(i%4-1.5)*.3,hx,e)+Math.sin(u*6+i)*.12*wob,Y1=mix(s.from[1],hy,e)+Math.sin(come*Math.PI)*.3,Z2=mix(s.from[2],PANE,e);const g=Math.max(0,u-2.9),a=Math.atan2(hy-1.2,hx*1.15)+Math.sin(i*7)*.5,f=(1-Math.exp(-g*1.5))*(.7+(i*5%7)*.16),x=X1+Math.cos(a)*f,y=Y1+Math.sin(a)*f*.75+g*g*.12,al=clamp((5.8-u)*1.1,0,1)*Math.min(1,come*5);v.sprites.add(x,y,Z2,.071,.72,1,1,al,3);v.sprites.add(x,y,Z2,.05,.35,.8,.8,al*.3,0);v.sprites.add(x-.022,y+.026,Z2+.02,.02,1,1,1,al*.9,1)}if(u>2.35&&u<2.95){const k=(u-2.35)/.55;v.sprites.add(0,2.1-k*.95,PANE,.075,1,1,1,1,3);v.sprites.add(0,2.1-k*.95,PANE,.05,1,1,1,.5,0)}}
  },
  spots:[
    {id:'window',name:'Observation window',at:[0,.55,Z0],r:1.5,poke:(s,a)=>room.touch(s,a)},
    {id:'helm',name:'Ship’s wheel',at:[X-.1,.36,.65],r:.42,poke:(s,a)=>{s.helmV+=5;a.sound.play('creak',{pan:.6});a.say('The room does not turn. The sea does.')}},
    {id:'chest',name:'Treasure chest',at:[X-.66,F+.42,-2.75],r:.4,poke:(s,a)=>{a.sound.play('coin',{pan:.6});a.say('Gold, pearls, and one eight ball. The eight ball is worth the most.')}},
    {id:'helmet',name:'Diving helmet',at:[X-.42,F+.95,3.72],r:.26,poke:(s,a)=>{a.sound.play('clunk',{pan:.6});a.say('Hello, says the echo. It has been practicing.')}},
    {id:'clam',name:'Clam with a pearl',at:[-1.75,-.45,-6.2],r:.42,poke:(s,a)=>{a.sound.play('bubbles',{k:.7,pan:-.3});a.say('The pearl has a number on it.')}},
    {id:'pump',name:'Air pump',at:[-X+.35,F+.55,3.35],r:.4,poke:(s,a)=>{a.sound.play('engine',{k:.3,pan:-.6});a.say('Pressure: none. It is only a game.')}},
    {id:'rose',name:'Compass on the floor',at:[-3,F,2.75],r:.8,poke:(s,a)=>{a.sound.play('click');a.say('North is wherever the cue ball ends up.')}},
    {id:'neon',name:'Neon fish',at:[-.35,1.15,Z1],r:.8,poke:(s,a)=>{a.sound.play('charge',{k:.4});a.say('They have been about to kiss since the opening.')}},
    {id:'jelly',name:'Jellyfish lamp',at:[3.3,1.72,2.5],r:.25,poke:(s,a)=>{a.sound.play('chime',{k:.35,f:900,pan:.4});a.say('It is a lamp. Please stop asking it questions.')}}
  ],
  sound:{hum:[['lowpass',140,.8,.15],['bandpass',360,.6,.022]],now:[[5,13,s=>{for(let i=0;i<4;i++)s.far(700+Math.random()*700,{t:i*.07+Math.random()*.04,d:.07,g:.012,pan:Math.random()*1.4-.7,wet:.8})}],[26,60,s=>{s.far(196,{d:2.2,g:.035,a:.5,pan:-.5,wet:1});s.far(262,{t:1.5,d:2.4,g:.03,a:.5,pan:-.2,wet:1})}],[17,40,s=>s.far(74,{d:1.6,g:.05,type:'triangle',a:.3,pan:.6,wet:.7})]]},
  sky:`
  float web2(vec2 p,float t){vec2 q=p+.5*vec2(sin(p.y*1.3+t),sin(p.x*1.5-t*.8));return pow(max(0.,1.-.6*abs(sin(q.x*1.7)+sin(q.y*1.9)+sin((q.x-q.y)*1.2+t*.5))),4.);}
  vec3 sky(vec3 d){
    float t=uP[1].y,y=d.y;vec3 c=mix(vec3(.004,.05,.075),vec3(.016,.2,.245),smoothstep(-.4,.1,y));c=mix(c,vec3(.13,.6,.62),smoothstep(.02,.95,y)*.9);
    vec3 s=normalize(vec3(-.22,1.,-.5)),a=normalize(cross(s,vec3(0,0,1))),b=cross(s,a);float k=max(dot(d,s),0.);vec2 p=d.xz/max(y,.12)*2.4;c+=vec3(.16,.42,.38)*web2(p+vec2(t*.12,0.),t*.5)*smoothstep(.25,.85,y);
    float g=atan(dot(d,b),dot(d,a)),r=soft(vec2(g*6.,t*.16))*soft(vec2(g*15.+4.,t*.11));c+=vec3(.10,.32,.3)*r*smoothstep(-.15,.8,dot(d,s));c+=vec3(.7,1.05,.95)*(pow(k,22.)*.55+pow(k,160.)*1.4);
    vec2 q=d.xy*44./(.4+abs(d.z))+vec2(t*.13,t*.07);float n=hash(floor(q));c+=vec3(.2,.42,.4)*step(.965,n)*smoothstep(.22,.02,length(fract(q)-.5))*.6;return c;}`,
  panes:[{both:true,build:m=>m.sheet((u,v)=>{const [y,z]=profile(v);return [mix(-X,X,u),y,z]},8,30),glsl:`vec4 pane(vec2 uv,vec3 p,vec3 v){vec3 n=normalize(vN);if(dot(n,v)<0.)n=-n;float f=.03+.97*pow(1.-dot(n,v),5.);vec3 c=env(reflect(-v,n),.04)*min(f,.3)*.8;
    float a=min(f*.45,.16)+.02,s=smoothstep(.62,.95,soft(p.xy*vec2(.7,.5)+p.z*.5))*.03;return vec4(c+vec3(.10,.3,.28)*(s+.01),a+s);}`}]
};
const KELP=[[-6.6,-9.2,1,0],[-3.3,-11,1.1,2],[2.3,-10.4,1,4],[6.3,-9,.95,1],[9.4,-12.5,1.2,3],[-10.5,-12,1.25,5],[-.4,-14.5,1.2,2.5],[8.8,.2,.8,1.4],[-8.7,2.9,.85,3.3]];
const GRASS=[[-2.2,-5.2,1],[.95,-5.4,.8],[-4.7,-5.0,1.1],[3.2,-5.1,.9],[-.6,-6.4,1.2],[1.9,-7.3,1.3],[5.2,-6.5,1.2],[6.4,.9,1],[-6.4,-.2,1]];
export {light};

function signs(g){
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},text=(t,x,y,size,c,al='center',f=FONT)=>{g.fillStyle=c;g.font=`${size}px ${f}`;g.textAlign=al;g.textBaseline='alphabetic';g.fillText(t,x,y)};g.clearRect(0,0,S,S);
  g.save();g.translate(192,192);g.strokeStyle='#1d5f66';g.lineWidth=9;g.beginPath();g.arc(0,0,180,0,TAU);g.stroke();g.lineWidth=3;g.beginPath();g.arc(0,0,162,0,TAU);g.stroke();for(let i=0;i<8;i++){const l=i%2?96:150;g.fillStyle=i%2?'#b98f45':'#1d5f66';g.beginPath();g.moveTo(0,-l);g.lineTo(17,-20);g.lineTo(0,0);g.closePath();g.fill();g.fillStyle=i%2?'#e0c078':'#3f9aa0';g.beginPath();g.moveTo(0,-l);g.lineTo(-17,-20);g.lineTo(0,0);g.closePath();g.fill();g.rotate(TAU/8)}g.restore();g.fillStyle='#0b0b0c';g.beginPath();g.arc(192,192,27,0,TAU);g.fill();text('8',192,205,38,'#fff');
  box(384,0,384,256,'#e4d3a4');g.strokeStyle='#8a6a3a';g.lineWidth=1.5;for(let i=1;i<8;i++){g.beginPath();g.moveTo(384+i*48,0);g.lineTo(384+i*48,256);g.moveTo(384,i*36);g.lineTo(768,i*36);g.stroke()}g.fillStyle='#b98f55';for(const p of [[[384,0],[470,0],[500,40],[450,90],[400,80],[384,120]],[[640,256],[660,190],[720,170],[768,190],[768,256]],[[560,90],[600,70],[640,96],[610,130],[566,122]]]){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}g.strokeStyle='#a3281c';g.lineWidth=4;g.setLineDash([9,7]);g.beginPath();g.moveTo(480,70);g.bezierCurveTo(520,190,600,150,684,200);g.stroke();g.setLineDash([]);text('X',690,214,40,'#a3281c');text('HERE BE POCKETS',520,226,28,'#5a3a1c');
  g.fillStyle='#f4ecd8';g.beginPath();g.arc(864,96,96,0,TAU);g.fill();g.strokeStyle='#1a1a1a';g.lineWidth=5;for(let i=0;i<=10;i++){const a=Math.PI*.75+i/10*Math.PI*1.5;g.beginPath();g.moveTo(864+Math.cos(a)*84,96+Math.sin(a)*84);g.lineTo(864+Math.cos(a)*68,96+Math.sin(a)*68);g.stroke()}text('DEPTH',864,146,26,'#1a1a1a');text('24',864,176,28,'#a3281c');g.strokeStyle='#a3281c';g.lineWidth=8;g.beginPath();g.moveTo(864,96);g.lineTo(908,56);g.stroke();
  g.fillStyle='#fff';g.beginPath();g.arc(448,320,58,0,TAU);g.fill();text('8',448,353,92,'#0b0b0c');text('GLASS REEF',704,350,76,'#ffe2ac');
  box(0,384,256,320,'#0f3f4a');const s=g.createLinearGradient(0,384,0,704);s.addColorStop(0,'#3fb0b4');s.addColorStop(1,'#062430');g.fillStyle=s;g.fillRect(0,384,256,320);text('HOW DEEP',128,424,40,'#f4ecd8');[['swimmers',462],['whales',512],['this room',562],['eight balls',612],['nobody asks',668]].forEach(([t,y],i)=>{text(t,24,y,23,i===2?'#ffd071':'#d6f0ee','left',TEXT);g.fillStyle=i===2?'#ffd071':'#7fc8c8';g.fillRect(196,y-8,44,3)});
}
