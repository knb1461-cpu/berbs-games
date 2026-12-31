// Shanghai Midnight: a glass lounge on a roof, a river far below, and a skyline that never goes to bed.
import {TAU,Q,clamp,mix,smooth,random} from '../math.js';
import {FONT,TEXT} from '../paint.js';
import {F,brass,at,wall,reveal,floor,stool,roundTable,glass,bottles,framed,neon,arcLine,plant} from '../props.js';
import {light} from '../light/shanghai.js';

const X=5.6,Z0=-4.5,Z1=4.2,TOP=2.6,RIVER=-26,BANK=-336,SHIP=-150,GOLD='#c99b46',PINK='#ff3f86',LACK='#4a0f18';
const S=1024,uv=(x,y,w,h)=>[x/S,y/S,(x+w)/S,(y+h)/S],SHOWN=uv(0,0,192,96),KEYS=uv(0,96,192,480),AD1=uv(192,0,512,192),AD2=uv(192,192,512,192),MENU=uv(704,0,320,384),HALF=uv(0,576,128,64),CHECK=uv(576,384,128,128),SCROLL=uv(192,384,192,512);
const PANEL=[.17,.2],KEY=['9','8','7','6','5','4','3','2','1','L'],keyAt=i=>[PANEL[0]+(i%2-.5)*.088,PANEL[1]+.18-Math.floor(i/2)*.09],MINI=1.02;
const gold=(m,o)=>m.use(GOLD,{r:.24,m:1,...o});

function build(m){
  m.use('#3a3138',{t:'stone',r:.13});floor(m,-X,X,Z0,Z1,F,.21);
  gold(m,{thin:1});m.sheet((u,v)=>{const a=u*TAU,r=2.3+v*.035;return [Math.cos(a)*r*1.12,F+.0018,Math.sin(a)*r*.96]},80,1);m.sheet((u,v)=>{const a=u*TAU,r=2.4+v*.012;return [Math.cos(a)*r*1.12,F+.0018,Math.sin(a)*r*.96]},80,1);
  frames(m);m.in(()=>right(m),X-.001,0,0,0,-Math.PI/2);m.in(()=>bar(m),0,0,Z1-.001,0,Math.PI);left(m);terrace(m);banks(m);city(m);towers(m);
}
// Glass in slim golden frames, in front and on the left
function frames(m){
  const post=(x,z)=>{gold(m);m.box(x,F,z,.05,TOP-F,.07,{skip:'-y',cut:.5})};for(let i=0;i<=7;i++)post(-X+i*X*2/7,Z0);for(let i=1;i<=5;i++)post(-X,mix(Z0,Z1,i/6));
  gold(m);m.box(0,F,Z0,X*2,.05,.1,{skip:'-y',cut:.4});m.box(-X,F,(Z0+Z1)/2,.1,.05,Z1-Z0,{skip:'-y',cut:.4});m.box(0,TOP-.08,Z0,X*2,.1,.1,{cut:.5});m.box(-X,TOP-.08,(Z0+Z1)/2,.1,.1,Z1-Z0,{cut:.5});
  m.use(PINK,{r:.6,g:2.7});m.box(0,F+.052,Z0+.045,X*2-.1,.014,.012,{cut:.4});
}
const sofa=(m,x,z,ry,w,arms=3)=>at(m,x,z,ry,()=>{                             // back at z=0, looking towards +z
  gold(m);m.box(0,.03,.42,w-.12,.045,.62,{bevel:.01});const n=Math.max(1,Math.round(w/.72)),k=w/n;m.use('#b3142e',{t:'velvet',r:.88});
  for(let i=0;i<n;i++){const c=(i+.5)*k-w/2;m.box(c,.085,.47,k-.01,.33,.72,{bevel:.06});m.in(()=>{for(let j=0;j<4;j++)m.box((j-1.5)*k/4,0,0,k/4-.006,.5,.17,{bevel:.07})},c,.36,.15,-.12)}
  for(const s of [-1,1])if(arms&(s<0?1:2))m.box(s*(w/2+.08),.085,.44,.17,.5,.8,{bevel:.075});
  m.use(PINK,{r:.6,g:2.4});m.box(0,.014,.75,w-.24,.014,.012,{cut:.3});
});
const mushroom=(m,x,y,z)=>m.in(()=>{gold(m);m.lathe([[.05,0],[.05,.008],[.012,.02],[.01,.15]],{sides:14});m.use('#ffb9a0',{r:.7,g:2.5});m.lathe([[.085,.13],[.088,.15],[.07,.19],[.035,.215],[0,.22]],{sides:16});m.lathe([[0,.13],[.085,.13]],{sides:16})},x,y,z);
const lowTable=(m,x,z)=>{roundTable(m,x,z,{r:.31,h:.5,top:'#d8ccc0',leg:brass,surface:'marble'});mushroom(m,x-.08,F+.5,z-.06);glass(m,x+.12,F+.5,z+.08,{fill:'#d8a03a'});glass(m,x+.02,F+.5,z+.18,{fill:'#ff7aa0',h:.13,r:.026})};
function left(m){sofa(m,-X+.12,-2.75,Math.PI/2,2.9,1);sofa(m,-4.0,Z0+.14,0,1.5,2);sofa(m,-X+.12,1.35,Math.PI/2,2.2);lowTable(m,-4.15,-2.55);lowTable(m,-4.2,1.35);plant(m,-X+.5,3.25,{h:1.5,pot:'#1a1114',leaf:'#2f6a4a',seed:4,n:16});plant(m,X-.5,Z0+.55,{h:1.2,pot:'#8a1424',leaf:'#2f6a4a',seed:9,n:14});plant(m,-X+.42,-.55,{h:.9,pot:'#1a1114',leaf:'#3a7a52',seed:12,n:12})}
// The right wall: the elevator, its panel, and a much smaller elevator
function right(m){
  const a=[-1.72,-.28,F,1.24],b=[MINI-.14,MINI+.14,F,F+.4];m.use(LACK,{r:.17});wall(m,Z0,Z1,F,TOP+.1,[a,b],.3);gold(m);for(let x=Z0+.36;x<Z1;x+=.62)if(x<-2||x>1.4)m.box(x,F+.09,.008,.014,TOP-F-.1,.016,{skip:'-z-y',cut:.5});
  for(const [p,q] of [[Z0,-1.8],[-.2,MINI-.18],[MINI+.18,Z1]]){m.box((p+q)/2,F,.012,q-p,.08,.024,{skip:'-z-y',cut:.4});m.box((p+q)/2,1.62,.01,q-p,.02,.02,{skip:'-z',cut:.4})}
  // frame, car and light inside
  gold(m);m.box(-1.76,F,.03,.08,2.07,.08);m.box(-.24,F,.03,.08,2.07,.08);m.box(-1,1.24,.03,1.6,.08,.08);reveal(m,...a,.24);m.use('#d8bf8c',{r:.35,g:.1});m.quad([-1.72,F,-1.5],[-.28,F,-1.5],[-.28,1.24,-1.5],[-1.72,1.24,-1.5]);m.quad([-1.72,F,-.24],[-1.72,F,-1.5],[-1.72,1.24,-1.5],[-1.72,1.24,-.24]);m.quad([-.28,F,-1.5],[-.28,F,-.24],[-.28,1.24,-.24],[-.28,1.24,-1.5]);m.use('#7a1420',{t:'carpet',r:.95});m.quad([-1.72,F+.001,-.2],[-.28,F+.001,-.2],[-.28,F+.001,-1.5],[-1.72,F+.001,-1.5]);m.use('#fff0d0',{r:.8,g:1.8});m.quad([-1.72,1.238,-1.5],[-.28,1.238,-1.5],[-.28,1.238,-.24],[-1.72,1.238,-.24]);
  m.use('#120a0d',{r:.3});m.box(-1,1.36,.03,.52,.24,.05,{bevel:.01});m.use('#ffffff',{t:'sign',r:.4,g:1.7});m.quad([-1.2,1.385,.057],[-.8,1.385,.057],[-.8,1.575,.057],[-1.2,1.575,.057],{uv:SHOWN});
  gold(m);m.box(PANEL[0],PANEL[1]-.3,.014,.25,.62,.028,{bevel:.008});m.use('#ffffff',{t:'sign',r:.3,g:.85});m.quad([PANEL[0]-.09,PANEL[1]-.225,.03],[PANEL[0]+.09,PANEL[1]-.225,.03],[PANEL[0]+.09,PANEL[1]+.225,.03],[PANEL[0]-.09,PANEL[1]+.225,.03],{uv:KEYS});
  // the small one
  gold(m);m.box(MINI-.155,F,.016,.03,.43,.04);m.box(MINI+.155,F,.016,.03,.43,.04);m.box(MINI,F+.4,.016,.34,.03,.04);reveal(m,...b,.05);m.use('#ffe2ae',{r:.4,g:.8});m.quad([MINI-.14,F,-.34],[MINI+.14,F,-.34],[MINI+.14,F+.4,-.34],[MINI-.14,F+.4,-.34]);m.quad([MINI-.14,F,-.05],[MINI-.14,F,-.34],[MINI-.14,F+.4,-.34],[MINI-.14,F+.4,-.05]);m.quad([MINI+.14,F,-.34],[MINI+.14,F,-.05],[MINI+.14,F+.4,-.05],[MINI+.14,F+.4,-.34]);m.quad([MINI-.14,F+.001,-.04],[MINI+.14,F+.001,-.04],[MINI+.14,F+.001,-.34],[MINI-.14,F+.001,-.34]);
  m.use('#120a0d',{r:.3});m.box(MINI,F+.45,.012,.13,.07,.02,{bevel:.004});m.use('#ffffff',{t:'sign',r:.4,g:1.5});m.quad([MINI-.055,F+.458,.023],[MINI+.055,F+.458,.023],[MINI+.055,F+.512,.023],[MINI-.055,F+.512,.023],{uv:HALF});
  // a black sideboard under the neon eight
  m.use('#170c10',{r:.12});m.box(2.75,F+.12,.27,1.7,.62,.46,{bevel:.015});gold(m);m.box(2.75,F+.74,.27,1.76,.025,.5,{bevel:.006});for(const x of [2.0,3.5])for(const z of [.1,.44])m.box(x,F,z,.035,.12,.035);for(let i=0;i<4;i++){m.box(2.1+i*.433,F+.42,.503,.03,.05,.014,{bevel:.004});if(i)m.box(1.885+i*.433,F+.14,.5,.006,.58,.008)}
  m.in(()=>{m.use('#eef0ee',{r:.12});m.lathe([[.04,0],[.075,.03],[.09,.09],[.06,.17],[.03,.2],[.036,.22]],{sides:18});m.use('#5a3c24',{r:.9});for(const [p,q] of [[[0,.2,0],[-.16,.58,.02]],[[0,.2,0],[.12,.68,0]],[[-.09,.42,.01],[-.03,.62,.06]]])m.rod(p,q,.007,.003,{sides:5});m.use('#ff8fb4',{r:.7});const r=random(6);for(let i=0;i<26;i++){const k=r(),s=r()<.5;m.ball((s?-.16:.12)*(.35+k*.65)+(r()-.5)*.07,.2+(s?.38:.48)*(.35+k*.65)+(r()-.5)*.06,(r()-.5)*.08,.016,.012,.016,{sides:6,rows:4})}},3.25,F+.765,.26);
  tea(m,2.45,F+.765,.28);neon(m,[[[-.05,.34],[-.1,.12],[-.22,-.12],[-.44,-.33]],[[-.02,.4],[.1,.4],[.17,.1],[.29,-.14],[.5,-.33]]],PINK,{x:2.72,y:.78,z:.05,g:3.6,r:.021});neon(m,[arcLine(2.75,.8,.66,-.5,3.9,30)],'#5fe0d0',{z:.045,g:2.7,r:.011});
}
const tea=(m,x,y,z)=>m.in(()=>{m.use('#8a5a2c',{t:'wood',r:.5});m.box(0,0,0,.42,.02,.28,{bevel:.006});m.use('#7a2d1c',{r:.45});m.lathe([[.03,.02],[.06,.04],[.07,.08],[.05,.12],[.02,.13]],{sides:16});m.ball(0,.14,0,.012);m.tube([[.06,.06,0],[.1,.09,0],[.12,.125,0]],.01,{sides:6});m.ring(-.075,.08,0,.032,.007,{rx:Math.PI/2,sides:12,tube:5});for(const [a,b] of [[.12,.07],[.15,-.04],[-.1,.09]]){m.use('#eef0ee',{r:.15});m.lathe([[.014,.02],[.026,.05],[.024,.05],[.012,.026]],{sides:12});m.in(()=>{m.use('#eef0ee',{r:.15});m.lathe([[.014,.02],[.026,.05]],{sides:12});m.use('#c98a2c',{r:.1});m.lathe([[.024,.043],[0,.043]],{sides:12})},a,0,b)}},x,y,z);
// The bar at the back
function bar(m){
  m.use('#35151b',{t:'wood',r:.35});wall(m,-X,X,F,TOP+.1,[],.32);m.use('#ffa860',{r:.7,g:.8});m.quad([-3.3,.3,.02],[1.1,.3,.02],[1.1,1.66,.02],[-3.3,1.66,.02],{cut:.5});gold(m);for(let j=0;j<4;j++)m.box(-1.1,.29+j*.455,.14,4.5,.02,.26,{cut:.5});for(const x of [-3.34,1.14])m.box(x,.29,.14,.03,1.39,.26);for(let j=0;j<3;j++)bottles(m,-3.22,1.02,.31+j*.455,.16,j*7+2,.1);
  m.use('#1a0d11',{r:.14});m.box(-1.1,F,1.05,4.6,1.0,.5,{bevel:.02,skip:'-y',cut:.4});gold(m);for(let i=0;i<=12;i++)m.box(-3.38+i*.38,F+.1,1.302,.012,.84,.01,{skip:'-z',cut:1});m.use('#e4d8cc',{t:'marble',r:.12});m.box(-1.1,F+1.0,1.08,4.8,.045,.64,{bevel:.012,cut:.35});m.use(PINK,{r:.6,g:2.6});m.box(-1.1,F+.03,1.312,4.5,.016,.012,{cut:.4});
  for(let i=0;i<4;i++)stool(m,-2.7+i*1.02,1.85,{h:.76,seat:'#b3142e',ry:i});for(const [x,c] of [[-2.5,'#d8a03a'],[-1.6,'#ff7aa0'],[.35,'#8fd0c0']])glass(m,x,F+1.045,1.2,{fill:c,h:.12});mushroom(m,-3.15,F+1.045,1.05);mushroom(m,.95,F+1.045,1.05);cat(m,-.35,F+1.045,1.02);
  sofa(m,3.75,.14,0,2.2);framed(m,3.75,1.0,.9,1.08,MENU,{frame:gold});m.use('#ffffff',{t:'sign',r:.7,thin:1});m.quad([-4.75,.0,.012],[-4.15,.0,.012],[-4.15,1.6,.012],[-4.75,1.6,.012],{uv:SCROLL});m.use('#3a2418',{t:'wood',r:.4});for(const y of [-.02,1.6])m.rod([-4.83,y,.02],[-4.07,y,.02],.022,.022,{sides:8});
}
const cat=(m,x,y,z)=>m.in(()=>{m.use('#e2a92e',{r:.2,m:.75});m.ball(0,.075,0,.068,.08,.06,{sides:16});m.ball(0,.185,.008,.062,.055,.052,{sides:16});for(const s of [-1,1]){m.in(()=>m.lathe([[.021,0],[0,.042]],{sides:8}),s*.036,.222,.005,0,0,-s*.28);m.ball(s*.045,.02,.045,.026,.02,.032,{sides:10})}m.ball(-.055,.095,.045,.02,.035,.02,{sides:8});m.use('#f7f1e2',{r:.3});m.ball(0,.08,.022,.045,.05,.045,{sides:12});m.use('#141012',{r:.2});for(const s of [-1,1])m.ball(s*.024,.192,.054,.006,.009,.005,{sides:7});m.use('#ff8fa8',{r:.4});m.ball(0,.178,.06,.006,.004,.004,{sides:6});m.use('#c01f2c',{r:.6});m.ring(0,.135,.005,.045,.008,{sides:16,tube:6});m.use('#f4d06a',{r:.15,m:1});m.ball(0,.122,.052,.012);m.use('#a3122c',{t:'velvet',r:.9});m.box(0,-.012,0,.2,.022,.18,{bevel:.009})},x,y,z);
const lantern=(m,x,y,z,s=1)=>m.in(()=>{m.use('#e0242f',{r:.6,g:1.7});m.lathe([[.06,-.105],[.12,-.08],[.155,-.025],[.155,.025],[.12,.08],[.06,.105]],{sides:16});m.use('#ff8a5a',{r:.6,g:2.6});for(let i=0;i<8;i++){const a=i/8*TAU;m.box(Math.cos(a)*.152,-.03,Math.sin(a)*.152,.006,.06,.006,{cut:9})}gold(m);for(const q of [-.12,.1])m.lathe([[.055,q],[.06,q+.01],[.055,q+.02],[0,q+.02]],{sides:12});m.lathe([[0,-.12],[.055,-.12]],{sides:12});m.use('#e8b23c',{r:.7});m.rod([0,-.12,0],[0,-.26,0],.012,.018,{sides:6})},x,y,z,0,0,0);
function terrace(m){
  const z1=Z0-1.9,e=X+1.3;m.use('#3a3138',{t:'stone',r:.1});m.quad([-e,F-.02,Z0-.05],[e,F-.02,Z0-.05],[e,F-.02,z1],[-e,F-.02,z1],{cut:.42});m.use('#1b1418',{r:.7});m.quad([-e,F-.02,z1],[e,F-.02,z1],[e,F-3,z1],[-e,F-3,z1],{cut:3});gold(m);m.tube([[-e,.14,z1+.05],[e,.14,z1+.05]],.02,{sides:8});for(let i=0;i<=8;i++)m.rod([-e+i*e/4,F-.02,z1+.05],[-e+i*e/4,.14,z1+.05],.011,.011,{sides:6,caps:false});
  for(const x of [-3.7,3.5]){lantern(m,x,F+.24,Z0-1.15,1.2);m.use('#120a0d',{r:.4});m.box(x,F-.02,Z0-1.15,.3,.03,.3)}for(const [x,s] of [[-5.3,21],[5.4,22]]){m.use('#23161a',{r:.35});m.box(x,F-.02,Z0-1.35,1.1,.34,.42,{bevel:.02});for(let i=0;i<3;i++)plant(m,x-.35+i*.35,Z0-1.35,{h:.55,pot:'#23161a',leaf:'#3a7a52',seed:s+i,n:9,y:F+.1})}
  m.in(()=>{m.use('#22262a',{r:.4});for(let i=0;i<3;i++){const a=i/3*TAU+.4;m.rod([Math.cos(a)*.3,0,Math.sin(a)*.3],[0,.86,0],.012,.016,{sides:6})}gold(m,{r:.2});m.rod([.14,.86,.3],[-.12,1.02,-.42],.034,.05,{sides:14});m.rod([.17,.84,.38],[.14,.86,.3],.022,.024,{sides:10});m.lathe([[.055,0],[.055,.05]],{sides:12});m.ball(0,.9,0,.045)},1.9,F-.02,Z0-1.1);
}
// ── the river and the other side ──
function banks(m){
  m.use('#1c161d',{r:.9});m.quad([-420,RIVER+1,-20],[420,RIVER+1,-20],[420,RIVER+1,-46],[-420,RIVER+1,-46],{cut:60});m.quad([-420,RIVER+1,-46],[420,RIVER+1,-46],[420,RIVER-1,-46],[-420,RIVER-1,-46],{cut:60});m.use('#ffcf8a',{r:.8,g:3.6});for(let i=-22;i<=22;i++)m.ball(i*8.4,RIVER+4.6,-43,.34,.34,.34,{sides:5,rows:3});
  m.use('#2b1c26',{r:.9});m.box(0,RIVER,BANK-6,1100,2.4,10,{cut:80,skip:'-y-z'});m.use('#ffb46a',{r:.8,g:1.7});m.box(0,RIVER+2.4,BANK-1.2,1000,.55,.5,{cut:90,skip:'-y-z'});m.use('#ffd79a',{r:.8,g:3.4});for(let i=-44;i<=44;i++)m.ball(i*9.5+3,RIVER+6.5,BANK-2,.55,.55,.55,{sides:5,rows:3});
}
const TALL=[[-66,24],[52,20],[86,22],[27,17],[-14,20],[-128,18]];
function city(m){
  const r=random(88),lit=['#ffcf8a','#ffd9a8','#c9dcff','#ffc0d0','#ffe6c0'],edge=[PINK,'#5fe0d0','#ffc05a','#8f7bff'];const block=(x,z,w,h,d,g=1,wide=8)=>{m.use(r.pick(lit),{t:'windows',g:(.16+.24*r())*g,r:.5,w:wide+r()*2});m.box(x,RIVER,z,w,h,d,{skip:'-y-z',cut:300});const k=r();if(k<.28){m.use(r.pick(edge),{r:.6,g:2.3});m.box(x,RIVER+h,z,w,.7,d,{cut:400,skip:'-y-z'})}else if(k<.42){m.use(r.pick(edge),{r:.6,g:2});m.box(x+w*.5-.5,RIVER+4,z+d/2+.1,.8,h-5,.4,{cut:400,skip:'-y-z'})}else if(k<.6){m.use('#2b1c26',{r:.8});m.box(x,RIVER+h,z,w*.5,3+r()*4,d*.5,{cut:400,skip:'-y-z'})}if(r()<.2){m.use('#ff3a3a',{r:.6,g:4});m.ball(x,RIVER+h+4,z,.6,.6,.6,{sides:5,rows:3})}};
  for(const [z,n,h0,h1,w0,w1,g] of [[-352,34,13,34,13,22,1],[-392,30,30,60,14,26,.85],[-446,26,48,92,18,32,.6]])for(let i=0;i<n;i++){const x=(i+.5)/n*980-490+(r()-.5)*14;let h=mix(h0,h1,r()**1.3);if(TALL.some(([a,b])=>Math.abs(x-a)<b))h=Math.min(h,h0+6);block(x,z-r()*14,mix(w0,w1,r()),h,mix(12,20,r()),g)}
  // this side of the river, seen through the left windows
  for(let i=0;i<20;i++){const a=mix(1.35,3.3,(i+.5)/20)+Math.PI/2*1,d=48+r()*110,x=-Math.abs(Math.sin(a))*d-26,z=-Math.cos(a)*d*.9+4;m.in(()=>{const w=12+r()*14,h=12+r()*34;m.use(r.pick(lit),{t:'windows',g:.2+.22*r(),r:.5,w:6});m.box(0,RIVER,0,w,h,w*.8,{skip:'-y',cut:300});if(r()<.5){m.use(r.pick(edge),{r:.6,g:2.2});m.box(0,RIVER+h,0,w,.5,w*.8,{cut:400})}},x,0,z,0,r()*.6-.3)}
}
function towers(m){
  // the one with the pearls
  at(m,-66,-352,0,()=>{
    m.use('#b9a6cc',{r:.5,g:.35});for(const a of [.5,2.6,4.7]){m.rod([Math.cos(a)*12,0,Math.sin(a)*12],[Math.cos(a)*2.6,24,Math.sin(a)*2.6],1.4,1.1,{sides:7,caps:false});m.rod([Math.cos(a)*2.6,0,Math.sin(a)*2.6],[Math.cos(a)*2.2,82,Math.sin(a)*2.2],1.3,1.05,{sides:7,caps:false})}
    const pearl=(y,r)=>{m.use('#d62a72',{r:.3,g:.95});m.ball(0,y,0,r,r,r,{sides:22,rows:13});m.use('#ffd0e4',{r:.4,g:2.7});for(const k of [-.42,-.14,.14,.42])m.ring(0,y+r*k,0,r*Math.sqrt(1-k*k)+.06,.2,{sides:26,tube:4})};pearl(27,11);pearl(67,7.4);pearl(87,3);m.use('#ffb0d0',{r:.4,g:1.8});for(const y of [41,47,53])m.ball(0,y,0,3.1,2.4,3.1,{sides:12,rows:7});
    m.use('#e0d2ee',{r:.5,g:.8});m.rod([0,82,0],[0,104,0],1.1,.6,{sides:7,caps:false});m.rod([0,104,0],[0,126,0],.45,.12,{sides:6});m.use('#ff3a3a',{g:4});m.ball(0,126,0,.8,.8,.8,{sides:6,rows:4})},RIVER);
  // the one that turns around itself
  at(m,52,-376,0,()=>{const H=134,R=(a,v)=>(13-5.6*v)*(1+.13*Math.cos(3*a)),p=(u,v,k=1)=>{const a=-u*TAU+v*2.1,r=R(u*TAU,v)*k;return [Math.cos(a)*r,v*H,Math.sin(a)*r]};m.use('#cfe0ff',{t:'windows',g:.36,r:.25,w:8});m.sheet((u,v)=>p(u,v),30,14);m.use('#a8ecff',{r:.5,g:3});for(const u of [.0,.3333])m.tube(Array.from({length:19},(_,i)=>p(u,i/18,1.02)),.42,{sides:5});m.sheet((u,v)=>{const q=p(u,1);return [q[0]*(1-v),H,q[2]*(1-v)]},24,1)},RIVER);
  // the one with the window for the wind
  at(m,86,-358,0,()=>{const part=(x0,x1,y0,y1,k0,k1,z0,z1)=>{m.quad([x0*k0,y0,z0],[x1*k0,y0,z0],[x1*k1,y1,z1],[x0*k1,y1,z1],{cut:300});m.quad([x1*k0,y0,z0],[x1*k0,y0,-z0],[x1*k1,y1,-z1],[x1*k1,y1,z1],{cut:300});m.quad([x0*k0,y0,-z0],[x0*k0,y0,z0],[x0*k1,y1,z1],[x0*k1,y1,-z1],{cut:300})};m.use('#bcd8ff',{t:'windows',g:.4,r:.2,w:8});part(-9.5,9.5,0,90,1,.84,8,4.4);part(-9.5,-5.6,90,105,.84,.8,4.4,3.6);part(5.6,9.5,90,105,.84,.8,4.4,3.6);part(-9.5,9.5,105,113,.8,.78,3.6,3);m.use('#8fc8ff',{r:.5,g:2.8});for(const s of [-1,1])m.tube([[s*9.6,0,8.1],[s*8.1,90,4.5],[s*7.5,113,3.1]],.3,{sides:4});m.tube([[-7.5,113,3.1],[7.5,113,3.1]],.3,{sides:4});m.tube([[-4.7,90,4.5],[4.7,90,4.5],[4.4,105,3.7],[-4.4,105,3.7],[-4.7,90,4.5]],.26,{sides:4})},RIVER);
  // the one built like a pagoda
  at(m,27,-350,0,()=>{for(let i=0;i<12;i++){const w=13.5-i*.86,y=i*6.6;m.use('#ffd9a0',{t:'windows',g:.42,r:.4,w:7});m.box(0,y,0,w,6.6,w,{skip:'-y-z',cut:300});m.use('#ffbf5c',{r:.4,g:1.9});m.box(0,y+6.1,0,w+1.7,.5,w+1.7,{skip:'-z',cut:300})}m.use('#ffe0a0',{r:.4,g:2.4});m.lathe([[1.7,79],[1.1,83],[.35,89],[.1,99]],{sides:8})},RIVER);
  // two buildings with something to say
  for(const [x,z,u,w,h] of [[-14,-347,AD1,32,42],[-128,-347,AD2,30,36]]){m.use('#ffd9a8',{t:'windows',g:.26,r:.5,w:8});m.box(x,RIVER,z,w,h,14,{skip:'-y-z',cut:300});m.use('#ffffff',{t:'sign',r:.5,g:1.7});m.quad([x-14,RIVER+h-13.5,z+7.3],[x+14,RIVER+h-13.5,z+7.3],[x+14,RIVER+h-3,z+7.3],[x-14,RIVER+h-3,z+7.3],{uv:u,cut:300})}
}
function top(m){
  gold(m);for(let i=0;i<=7;i++)m.box(-X+i*X*2/7,TOP,(Z0+Z1)/2,.05,.09,Z1-Z0,{cut:.7});for(let i=1;i<5;i++)m.box(0,TOP+.02,mix(Z0,Z1,i/5),X*2,.06,.05,{cut:.7});
  for(const [x,z] of DOWN){m.in(()=>{m.use('#170c10',{r:.4});m.lathe([[.055,-.12],[.06,0]],{sides:14});m.use('#fff0d4',{r:.8,g:3.4});m.lathe([[0,-.118],[.052,-.118]],{sides:14})},x,TOP,z)}
  for(let i=0;i<6;i++)m.loose(()=>{const x=-4.8+i*1.92;lantern(m,x,TOP-.52,Z0+.42);m.use('#120a0d',{r:.8});m.rod([x,TOP-.4,Z0+.42],[x,TOP,Z0+.42],.004,.004,{sides:4,caps:false})});
}
const DOWN=[[-4,-2],[-4,1.4],[4.2,-1],[4.2,2.6],[0,-3],[-1.6,3],[1.8,3]];
// ── things that move ──
const ferry=m=>{
  m.use('#8a1c26',{r:.5,g:.12});m.slab([[-13,-3],[9,-3],[14,0],[9,3],[-13,3]],-.8,1.5,.1);m.use('#f1e9dc',{r:.5,g:.16});m.slab([[-13.1,-3.1],[9.2,-3.1],[14.3,0],[9.2,3.1],[-13.1,3.1]],1.5,2.1,.05);m.box(-2,2.1,0,19,2.5,5);m.box(-3,4.9,0,14,2.4,4.2);m.box(3.4,7.6,0,4,1.9,3.4);m.use('#b98a3a',{r:.4,g:.5});m.box(-2,4.6,0,20.4,.3,5.8);m.box(-3,7.3,0,15.4,.3,5);
  m.use('#ffdc9c',{r:.5,g:3});for(const s of [-1,1]){for(let i=0;i<11;i++)m.box(-10.4+i*1.66,2.7,s*2.52,1.1,1.3,.05,{cut:9});for(let i=0;i<8;i++)m.box(-8.9+i*1.66,5.4,s*2.12,1.1,1.3,.05,{cut:9});m.box(3.6,8.3,s*1.72,2.8,.8,.05,{cut:9})}m.box(5.42,8.2,0,.05,.9,2.8);m.use('#1a1418',{r:.6});m.rod([-6,7.5,0],[-6.4,10.6,0],1,1.1,{sides:12});m.use('#d8232f',{r:.5,g:.5});m.rod([-6.2,9,0],[-6.33,9.9,0],1.12,1.14,{sides:12,caps:false});m.use('#e8e2d8',{r:.5});m.rod([4,9.5,0],[4,13,0],.1,.07,{sides:5});
  m.use('#ffe9c0',{r:.6,g:4});for(let i=0;i<=20;i++){const t=i/20,x=mix(-12.6,13.6,t),y=t<.63?mix(4.6,13,t/.63):mix(13,2.6,(t-.63)/.37);m.ball(x,y-Math.sin(t*Math.PI)*.4,0,.17,.17,.17,{sides:5,rows:3})}
};
const barge=m=>{m.use('#2c3a52',{r:.6,g:.1});m.slab([[-17,-3.4],[12,-3.4],[17,0],[12,3.4],[-17,3.4]],-.8,2.2,.1);const C=['#b0442c','#2f6a8a','#c99b46','#4a7a52'];for(let i=0;i<6;i++){m.use(C[i%4],{r:.7,g:.12});m.box(-7+i*3.2,2.2,0,3,2.4+(i%2)*2.2,5.4)}m.use('#e8e2d8',{r:.5,g:.3});m.box(-13.4,2.2,0,4,5.6,4.6);m.use('#ffdc9c',{r:.5,g:3});m.box(-13.4,6,2.33,3.2,1,.05);m.box(-11.38,6,0,.05,1,3.6);m.use('#4dff9a',{r:.6,g:4});m.ball(12,3.4,2.6,.35,.35,.35,{sides:5,rows:3})};
const goal=m=>{for(const z of [-3.4,3.4]){m.use('#ff6a2b',{r:.5,g:.6});m.ball(0,.2,z,1,.8,1,{sides:12});m.use('#f1e9dc',{r:.5,g:.4});m.rod([0,.6,z],[0,6.2,z],.11,.09,{sides:6});m.use('#ffffff',{t:'sign',r:.6,g:.9});m.quad([.1,4.2,z],[3.1,4.2,z],[3.1,6.1,z],[.1,6.1,z],{uv:CHECK,cut:9});m.quad([3.1,4.2,z-.02],[.1,4.2,z-.02],[.1,6.1,z-.02],[3.1,6.1,z-.02],{uv:CHECK,cut:9})}};
const MIRROR={uTint:[.5,.45,.6,1],uSway:[.045,RIVER,2.1,.11]};
const upsideDown=f=>m=>m.in(()=>{m.scale(1,-1,1);f(m)});

export const room={
  id:'shanghai',style:{wood:'#5a0f1c',layer:'plain',rough:.12,trim:GOLD,trimRough:.22,trimMetal:1,body:'#1a0c10',legs:'pedestal',inlay:'#ffd071',inlayGlow:.5,footGlow:1.2},
  lamp:{kind:'glass',glass:'#b3142e',accent:'#ecb64e',trim:GOLD,up:1.75},
  look:{exposure:1.06,up:[.17,.12,.15],down:[.12,.055,.08],env:1,fog:[.16,.05,.1,.0016],lamp:[1,.89,.72],box:[[-X-.6,F,Z0-2.5],[X,TOP,Z1]],walls:[[-X+.35,F+.2,Z0+.35],[X-.4,TOP-.25,Z1-.35],[-X+.35,Z0+.35,X-.4,2.5]],key:{d:[-.2,.1,-1],c:[.16,.05,.1]}},
  lights:[...DOWN.map(([x,z])=>({p:[x,TOP-.14,z],r:.05,c:[4.6,3.7,2.6],n:[0,-1,0],wide:2.2})),{p:[-X+.3,F+.09,Z0+.12],to:[X-.3,F+.09,Z0+.12],r:.03,c:[1.5,.24,.62],n:[0,.35,1]},{p:[-X+.92,F+.06,-4.1],to:[-X+.92,F+.06,-1.4],r:.03,c:[.8,.13,.34]},{p:[-X+.92,F+.06,.35],to:[-X+.92,F+.06,2.35],r:.03,c:[.7,.11,.3]},{p:[-.95,1.0,Z1-.35],to:[3.1,1.0,Z1-.35],r:.3,c:[1.7,1.0,.52],n:[0,-.15,-1]},{p:[-3.3,F+.06,Z1-1.4],to:[1.1,F+.06,Z1-1.4],r:.03,c:[.9,.15,.38]},{p:[X-.12,.8,2.72],r:.3,c:[1.6,.28,.6]},{p:[X+.7,1.1,-1],r:.2,c:[1.0,.8,.5]},...[-3.7,3.5].map(x=>({p:[x,F+.3,Z0-1.15],r:.17,c:[.75,.16,.12]})),...[0,1,2,3,4,5].map(i=>({p:[-4.8+i*1.92,TOP-.5,Z0+.42],r:.16,c:[.42,.1,.08]})),...[[-4.23,-2.61],[-4.28,1.29],[3.15,3.15],[-.95,3.15]].map(([x,z])=>({p:[x,x<-1?F+.68:F+1.22,z],r:.08,c:[.42,.26,.17]}))],
  air:d=>{const y=Math.max(0,d[1]),k=Math.exp(-y*4);return d[2]<.35?[.09+.3*k,.045+.13*k,.1+.19*k]:[.07,.04,.08]},
  halos:[...[-3.7,3.5].map(x=>[x,F+.24,Z0-1.15,.62,[1,.25,.16],.5]),...[0,1,2,3,4,5].map(i=>[-4.8+i*1.92,TOP-.52,Z0+.42,.5,[1,.25,.16],.4]),[X-.08,.8,2.72,1.0,[1,.2,.45],.36],[-4.23,F+.66,-2.61,.34,[1,.62,.45],.5],[-4.28,F+.66,1.29,.34,[1,.62,.45],.5],[-66,RIVER+27,-338,26,[1,.2,.5],.5],[-66,RIVER+67,-338,17,[1,.2,.5],.45],[27,RIVER+82,-338,14,[1,.7,.3],.4]],
  hatch:{y:TOP+.1,cut:.2,kind:'glass',color:'#c99b46'},
  build,top,signSize:S,signs,
  props:{ferry,ferryDown:upsideDown(ferry),barge,goal,goalDown:upsideDown(goal),
    leaf:m=>{gold(m,{r:.34,m:.6});m.box(0,F,0,.715,2.03,.03,{cut:3});m.use('#8a6a2c',{r:.35,m:1});m.box(0,F+.12,.017,.5,.74,.006);m.box(0,F+1.05,.017,.5,.82,.006);m.use('#f0d48a',{r:.2,m:1});m.ring(0,F+1.46,.02,.17,.008,{rx:Math.PI/2,sides:26,tube:5})},
    mini:m=>{gold(m,{r:.3});m.box(0,F,0,.138,.4,.012);m.use('#8a6a2c',{r:.35,m:1});m.box(0,F+.05,.007,.09,.3,.003)},
    paw:m=>{m.use('#e2a92e',{r:.2,m:.75});m.rod([0,0,0],[0,.075,.012],.017,.02,{sides:8});m.ball(0,.085,.016,.023,.02,.022,{sides:9})},
    chalk:m=>{m.use('#2f7fc0',{r:.95});m.box(0,.05,0,.11,.1,.11,{bevel:.008});m.use('#e9dcc0',{r:.8});m.box(0,.05,0,.113,.055,.113,{bevel:.004});m.use('#8fc8f0',{r:1});m.lathe([[.038,.15],[.03,.151],[.0,.143]],{sides:14});m.use('#15100f',{r:.3});for(const s of [-1,1]){m.ball(s*.02,.085,.058,.006,.01,.004,{sides:7});m.rod([s*.013,.106,.058],[s*.032,.1,.058],.0025,.0025,{sides:4});m.rod([s*.025,.05,0],[s*.028,.004,0],.0045,.0045,{sides:5});m.box(s*.028,0,.012,.022,.01,.04,{bevel:.003})}m.rod([-.012,.066,.058],[.012,.066,.058],.0022,.0022,{sides:4})}},
  state:()=>({t:0,fx:-46,rx:0,v:3,race:-1,line:0,won:0,last:'',bx:110,lift:0,liftT:0,small:-1,keys:'',floor:'24'}),
  live(dt,s,app){
    s.t+=dt;const p=app.view.params;p[5]=s.t;
    if(s.race>=0){s.race+=dt;s.v=mix(s.v,s.race<8.6?0:7.5,1-Math.exp(-1.6*dt));if(s.race<7.4)s.rx+=dt*Math.min(6.2,2+s.race*3);else if(s.race>8.6)s.rx=Math.max(0,s.rx-s.v*dt);if(!s.won&&s.fx+s.rx+14>s.line){s.won=1;app.sound.play('horn',{k:.45,pan:.3,say:'A cheer from below the water'});app.sound.play('win',{k:.4})}if(s.race>9&&s.rx<=0){s.race=-1;s.won=0}}
    else s.v=mix(s.v,3,1-Math.exp(-.8*dt));s.fx+=s.v*dt;if(s.fx>210&&s.race<0)s.fx=-210;s.bx-=dt*2.1;if(s.bx<-260)s.bx=260;p[8]=s.fx+s.rx;p[9]=SHIP;p[10]=1;
    s.liftT=Math.max(0,s.liftT-dt);s.lift=mix(s.lift,s.liftT>0?1:0,1-Math.exp(-3.4*dt));if(s.small>=0){const was=s.small;s.small+=dt;if(s.small>1&&s.small<6.4&&Math.floor(was/.45)!==Math.floor(s.small/.45))app.sound.play('tap',{pan:.7,k:.5});if(s.small>8)s.small=-1}
  },
  show(t,a){const o=a.view.room;if(!o||o.def!==room)return;const g=o.signCanvas.getContext('2d');g.fillStyle='#14060a';g.fillRect(0,0,192,96);g.fillStyle='#ffb45a';g.font=`78px ${FONT}`;g.textAlign='center';g.textBaseline='alphabetic';g.fillText(t,96,75);a.view.repaint()},
  // Before a new rack the elevator counts down. Quietly, some people are playing pool.
  racked(a){[3,2,1].forEach((n,i)=>setTimeout(()=>{if(a.room!==room)return;room.show(String(n),a);a.sound.play('chime',{k:.22,f:[660,590,520][i],pan:.6,say:i?null:'Elevator chime'})},350+i*560));setTimeout(()=>{if(a.room!==room)return;room.show('24',a);room.s.liftT=1.7;a.sound.play('chime',{k:.3,f:880,pan:.6})},350+3*560)},
  press(n,s,a){
    a.sound.play('click',{pan:.7});s.keys=(s.keys+n).slice(-2);room.show(n==='L'?'L':n,a);
    if(s.keys==='88'){s.keys='';if(s.small<0){s.small=0;setTimeout(()=>a.sound.play('chime',{k:.5,f:1500,pan:.75,say:'A much smaller chime'}),500);a.found(15,{wait:1.6})}setTimeout(()=>room.show('8½',a),450)}
    else if(n!=='8'){s.liftT=2.4;setTimeout(()=>{a.sound.play('chime',{k:.35,pan:.7});a.say({L:'Lobby. Everybody who wants to go home is already home.',1:'One. The loneliest ball.',9:'Nine. Wrong game, right building.'}[n]||'The doors open. Nobody gets out. The doors close.');room.show('24',a)},600)}
  },
  tapFerry(s,a){s.last='ferry';s.when=s.t;a.sound.play('horn',{k:.5,pan:clamp(s.fx/150,-.8,.8),say:'The ferry answers'});a.say('The captain waves. The water waves back.')},
  tapMirror(s,a){if(s.last==='ferry'&&s.t-s.when<25&&s.race<0){s.last='';s.race=0;s.rx=0;s.won=0;s.line=s.fx+44;a.sound.play('chime',{k:.4,f:700});a.found(16,{wait:5.2})}else{a.sound.play('plop',{k:.5});a.say('It copies everything the ferry does. For now.')}},
  draw(v,photo,s){
    const q=Q.axis(0,1,0,-Math.PI/2),lift=smooth(0,1,s.lift)*.66;for(const [k,z] of [[-1,-1.36],[1,-.64]])v.prop('leaf',X+.16,0,z+k*lift,q,1,{uBright:1.9});
    const o=s.small<0?0:smooth(0,1,s.small/.8)*smooth(0,1,(7.6-s.small)/.8);for(const k of [-1,1])v.prop('mini',X+.03,0,MINI+k*(.069+o*.122),q);
    if(o>.02){const j=s.small,h=j<6.6?Math.abs(Math.sin(j*7))*.045:0,out=smooth(.8,1.3,j)*.2-smooth(6.6,7.2,j)*.2;v.prop('chalk',X+.16-out,F+h,MINI,Q.mul(q,Q.axis(0,1,0,Math.sin(j*3.5)*.35)),1.5)}
    v.prop('paw',.35-.062,F+1.045+.115,Z1-1.0,Q.mul(Q.axis(0,1,0,Math.PI),Q.euler(Math.sin(s.t*2.6)*.55-.1,0,.35)));
    if(photo)return;const y=RIVER+.15+Math.sin(s.t*.9)*.18,roll=Q.euler(Math.sin(s.t*.7)*.012,0,Math.sin(s.t*.5)*.006);v.prop('ferry',s.fx,y,SHIP,roll);v.prop('ferryDown',s.fx+s.rx,RIVER*2-y,SHIP,roll,1,MIRROR);v.prop('barge',s.bx,RIVER+.1,-238,Q.axis(0,1,0,Math.PI));
    if(s.race>=0){const k=smooth(0,.8,s.race)*smooth(0,2,22-s.race);v.prop('goal',s.line,RIVER+(k-1)*8,SHIP,null,1);v.prop('goalDown',s.line,RIVER-(k-1)*8,SHIP,null,1,MIRROR);if(s.won){const t=s.race;for(let i=0;i<26;i++){const a=i*2.4,r=(3+i%7)*Math.min(1,(t-5)*.7),h=8*Math.max(0,1-(t-6.2)**2*.12)*(.4+(i%5)*.15);v.sprites.add(s.line+Math.cos(a)*r*1.4,RIVER+2+h,SHIP+6+Math.sin(a)*r,.55,...[[1,.8,.3],[1,.3,.5],[.4,.9,.8]][i%3],clamp((10-t)*.6,0,1),1)}}}
  },
  spots:[
    ...KEY.map((n,i)=>({id:'key'+n,name:'Elevator button '+n,short:n,group:'Elevator buttons',at:[X-.03,keyAt(i)[1],keyAt(i)[0]],r:.04,cam:{t:[X-.75,.2,.2],yaw:-Math.PI/2-.08,pitch:.03,dist:.75},poke:(s,a)=>room.press(n,s,a)})),
    {id:'ferry',name:'Ferry',at:s=>[s.fx,RIVER+5,SHIP],r:11,cam:s=>({t:[0,.55,-3.2],yaw:clamp(-s.fx/150,-.8,.8),pitch:.17,dist:.9}),poke:(s,a)=>room.tapFerry(s,a)},
    {id:'mirror',name:'The ferry’s reflection',at:s=>[s.fx+s.rx,RIVER-6,SHIP],r:9,cam:s=>({t:[0,.55,-3.2],yaw:clamp(-s.fx/150,-.8,.8),pitch:.17,dist:.9}),poke:(s,a)=>room.tapMirror(s,a)},
    {id:'cat',name:'Lucky cat',at:[.35,F+1.16,Z1-1.02],r:.12,poke:(s,a)=>{a.sound.play('chime',{k:.4,f:1200});a.say('It has been waving since 1988. Nobody has waved back.')}},
    {id:'neon',name:'Neon eight',at:[X,.8,2.72],r:.6,poke:(s,a)=>{a.sound.play('charge',{k:.4,pan:.6});a.say('Two strokes of light. It means eight.')}},
    {id:'tea',name:'Tea set',at:[X-.28,F+.84,2.45],r:.2,poke:(s,a)=>{a.sound.play('chime',{k:.3,f:1800,pan:.6});a.say('Jasmine. Still warm. Nobody remembers making it.')}},
    {id:'scope',name:'Telescope',at:[1.9,.15,Z0-1.15],r:.35,poke:(s,a)=>{a.sound.play('click');a.say('On the other bank, somebody is looking at you through a telescope.')}},
    {id:'menu',name:'Midnight menu',at:[-3.75,1.0,Z1],r:.6,poke:(s,a)=>{a.sound.play('paper',{k:.6});a.say('Number 8 is always sold out. That is how you know it is good.')}}
  ],
  sound:{hum:[['lowpass',210,.5,.07],['bandpass',520,.7,.018]],now:[[16,40,s=>s.far(138,{d:2.6,g:.05,type:'sawtooth',cut:260,a:.25,pan:Math.random()*1.4-.7,wet:.9})],[9,24,s=>s.far(1300+Math.random()*900,{d:.6,g:.008,pan:Math.random()*1.6-.8,wet:.9})],[14,34,s=>s.farHiss(420,{d:2.6,g:.03,q:.6,pan:-.6})]]},
  sky:`vec3 sky(vec3 d){
    float t=uP[1].y,y=max(d.y,0.);vec3 c=mix(vec3(.30,.085,.17),vec3(.105,.04,.13),smoothstep(0.,.2,y));c=mix(c,vec3(.018,.013,.05),smoothstep(.14,.8,y));
    vec2 q=d.xz/(y+.17)*.7+vec2(t*.006,0.);float k=smoothstep(.46,.82,clouds(q*vec2(1.,1.9)));c=mix(c,vec3(.36,.12,.2),k*.55*smoothstep(.02,.2,y)*smoothstep(1.1,.25,y));
    if(d.y<0.)c=mix(vec3(.2,.06,.12),vec3(.02,.014,.03),smoothstep(0.,-.2,d.y));
    vec3 m=normalize(vec3(.30,.52,-.8)),r=normalize(cross(m,vec3(0,1,0))),u=cross(r,m);vec2 e=vec2(dot(d,r),dot(d,u));if(dot(d,m)>0.){float a=length(e),b=length(e-vec2(.016,.009));c+=vec3(.45,1.,.92)*1.5*smoothstep(.034,.031,a)*smoothstep(.029,.034,b)+vec3(.1,.22,.22)*exp(-a*17.)*.6;}
    vec2 g=d.xz/(y+.35)*34.;float s=hash(floor(g));c+=vec3(.8,.85,1.)*step(.988,s)*smoothstep(.3,.04,length(fract(g)-.5))*smoothstep(.3,.8,y)*(1.-k)*.5;return c;}`,
  panes:[
    {build:m=>{m.quad([-520,RIVER,-46],[520,RIVER,-46],[520,RIVER,BANK-1],[-520,RIVER,BANK-1],{cut:2000})},glsl:`vec4 pane(vec2 uv,vec3 p,vec3 v){
      float t=Eye.w,far=smoothstep(50.,330.,-p.z);vec2 q=p.xz;
      vec2 w=vec2(soft(q*vec2(.07,.22)+vec2(t*.3,t*.12))-.5,soft(q*vec2(.09,.3)+vec2(-t*.2,t*.25)+9.)-.5)*.13+vec2(soft(q*vec2(.33,.9)-t*.6)-.5,soft(q*vec2(.4,1.1)+t*.5)-.5)*mix(.11,.05,far);
      vec3 n=normalize(vec3(w.x*.7,1.,w.y)),r=reflect(-v,n);r.y=abs(r.y)+.01;r.z=min(r.z,-.05);vec3 h=p+r*((-348.-p.z)/r.z);vec3 d=normalize(h-vec3(0.,.42,0.));
      float f=.1+.9*pow(1.-clamp(dot(n,v),0.,1.),3.);vec3 c=env(d,.03+.05*far)*f*1.25+vec3(.014,.007,.018);
      vec2 e=abs(p.xz-vec2(uP[2].x,uP[2].y+19.))-vec2(16.,21.);float k=smoothstep(5.,-3.,max(e.x,e.y))*uP[2].z,a=mix(.97,.32,k);return vec4(c*a,a);}`},
    {both:true,build:m=>{m.quad([-X,F,Z0],[X,F,Z0],[X,TOP,Z0],[-X,TOP,Z0],{cut:99});m.quad([-X,F,Z1],[-X,F,Z0],[-X,TOP,Z0],[-X,TOP,Z1],{cut:99});m.quad([-X,TOP+.1,Z0],[X,TOP+.1,Z0],[X,TOP+.1,Z1],[-X,TOP+.1,Z1],{cut:99})},glsl:`vec4 pane(vec2 uv,vec3 p,vec3 v){
      vec3 n=normalize(vN);if(dot(n,v)<0.)n=-n;float f=.035+.965*pow(1.-dot(n,v),5.);vec3 c=env(reflect(-v,n),.03)*min(f,.35);float a=min(f*.5,.2);
      vec2 g=uv*8.,i=floor(g),q=fract(g)-.5;float h=hash(i),d=smoothstep(.11*h,.02,length((q-(vec2(hash(i+3.),hash(i+7.))-.5)*.6)*vec2(1.,.8)))*step(.66,h);c+=vec3(.75,.32,.5)*.22*d;a+=.1*d;return vec4(c,a);}`}
  ]
};
export {light};

function signs(g){
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},text=(t,x,y,size,c,al='center',f=FONT)=>{g.fillStyle=c;g.font=`${size}px ${f}`;g.textAlign=al;g.textBaseline='alphabetic';g.fillText(t,x,y)};g.clearRect(0,0,S,S);
  box(0,0,192,96,'#14060a');text('24',96,75,78,'#ffb45a');box(0,96,192,480,'#8a6a2c');KEY.forEach((n,i)=>{const x=48+i%2*96,y=144+Math.floor(i/2)*96;g.fillStyle='#fff6e0';g.beginPath();g.arc(x,y,38,0,TAU);g.fill();g.strokeStyle='#c9571b';g.lineWidth=5;g.beginPath();g.arc(x,y,33,0,TAU);g.stroke();text(n,x,y+18,50,'#2a0d12')});
  const glow=(x,y,w,h,a,b)=>{const k=g.createLinearGradient(x,y,x+w,y+h);k.addColorStop(0,a);k.addColorStop(1,b);g.fillStyle=k;g.fillRect(x,y,w,h)};glow(192,0,512,192,'#3a0a3a','#7a1040');text('NICE BREAK',448,130,112,'#ffd6e6');glow(192,192,512,192,'#06303a','#0c5a5a');text('MORE TEA',400,322,112,'#d6fff2');g.fillStyle='#d6fff2';g.beginPath();g.moveTo(600,262);g.lineTo(680,262);g.quadraticCurveTo(678,330,640,332);g.quadraticCurveTo(602,330,600,262);g.fill();g.strokeStyle='#d6fff2';g.lineWidth=5;for(const x of [622,640,658]){g.beginPath();g.moveTo(x,250);g.quadraticCurveTo(x-10,238,x,226);g.quadraticCurveTo(x+8,216,x,206);g.stroke()}
  box(704,0,320,384,'#f3e6cc');g.strokeStyle='#a3122c';g.lineWidth=5;g.strokeRect(716,12,296,360);text('MIDNIGHT MENU',864,60,38,'#a3122c');[['1','jasmine tea'],['2','plum soda'],['3','sesame rolls'],['5','cold noodles'],['8','dumplings']].forEach(([n,t],i)=>{text(n,760,112+i*48,36,'#a3122c');text(t,790,110+i*48,27,'#2a1a18','left',TEXT)});g.strokeStyle='#2a1a18';g.lineWidth=4;g.beginPath();g.moveTo(788,294);g.lineTo(918,294);g.stroke();text('open until the last ball',864,352,20,'#7a5a4a','center',TEXT);
  box(0,576,128,64,'#14060a');text('8½',64,627,54,'#ffb45a');for(let i=0;i<4;i++)for(let j=0;j<4;j++)box(576+i*32,384+j*32,32,32,(i+j)%2?'#111':'#fff');box(704,384,320,96,'#c99b46');
  // a hanging picture: mountains, mist and one small black ball for a moon
  box(192,384,192,512,'#efe3c8');box(192,384,192,26,'#8a1c26');box(192,870,192,26,'#8a1c26');const hill=(y,h,c,s)=>{const r=random(s);g.fillStyle=c;g.beginPath();g.moveTo(192,896-26);for(let x=192;x<=384;x+=8)g.lineTo(x,y-h*Math.abs(Math.sin(x*.021+s))-r()*7);g.lineTo(384,870);g.closePath();g.fill()};hill(690,120,'#c3c4b4',2);hill(750,100,'#8fa096',5);hill(810,80,'#4f6a62',9);g.fillStyle='rgba(239,227,200,.75)';g.fillRect(192,745,192,16);g.fillStyle='#141012';g.beginPath();g.arc(326,476,30,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(326,476,13,0,TAU);g.fill();text('8',326,484,22,'#141012');g.fillStyle='#a3122c';g.fillRect(214,820,26,26);
}
