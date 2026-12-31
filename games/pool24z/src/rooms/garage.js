// Garage 88: polished concrete, an open roller door, half a coupe under work lights, and the sun going down over a quiet street.
import {TAU,Q,clamp,mix,random} from '../math.js';
import {FONT,TEXT} from '../paint.js';
import {F,brass,steel,black,at,wall,reveal,floor,ceiling,stool,booth,framed,poster,neon,arcLine,tire,wheel,car,house,tree,crate,glass,bottle,plant} from '../props.js';
import {light} from '../light/garage.js';

const X0=-5.1,X1=6.4,Z=4.3,TOP=2.6,DOOR=3.05,HEAD=1.74,CAR=[4.45,.35],FAN=[2.42,-2.95],TIRE=[-3.32,F+.33,-3.62];
const S=1024,uv=(x,y,w,h)=>[x/S,y/S,(x+w)/S,(y+h)/S],BIG=uv(0,0,384,384),NAME=uv(384,0,640,128),CAL=uv(384,128,192,256),MAP=uv(576,128,256,192),ODO=uv(576,320,256,64),TAGS=uv(832,128,192,128),FLOOR8=uv(0,384,384,384),PUMP=uv(384,384,192,256),RADIO=uv(576,384,192,96),NOTE=uv(768,384,128,256),FUEL=uv(384,640,320,96),SLIP=uv(896,384,64,256);

function build(m){
  m.use('#8f8d86',{t:'concrete',r:.2});floor(m,X0,X1,-Z,Z,F,.21);
  // painted numbers and lines on the floor
  m.use('#ffffff',{t:'sign',r:.35});m.quad([-3.3,F+.002,3.2],[-1.5,F+.002,3.2],[-1.5,F+.002,1.4],[-3.3,F+.002,1.4],{uv:FLOOR8,cut:.3});m.use('#d9a02b',{r:.5});m.quad([3.02,F+.002,3.1],[3.1,F+.002,3.1],[3.1,F+.002,-2.5],[3.02,F+.002,-2.5],{cut:.3});m.quad([-DOOR,F+.002,-3.98],[DOOR,F+.002,-3.98],[DOOR,F+.002,-4.06],[-DOOR,F+.002,-4.06],{cut:.3});
  const cream='#c2b49c',blue='#2c4a55';
  m.in(()=>{m.use(cream,{t:'brick',r:.9});wall(m,X0,X1,F,TOP,[[-DOOR,DOOR,F,HEAD]],.32);m.use('#3a3f44',{r:.6,m:.5});m.box(-DOOR-.05,F,.05,.1,HEAD-F+.3,.1);m.box(DOOR+.05,F,.05,.1,HEAD-F+.3,.1);reveal(m,-DOOR,DOOR,F,HEAD,.24)},0,0,-Z);
  // the rolled-up door
  m.in(()=>{m.use('#7d868c',{r:.42,m:.6,t:'ribs',w:.35});m.in(()=>m.lathe([[.24,-DOOR-.05],[.24,DOOR+.05]],{sides:16}),0,2.08,.3,0,0,Math.PI/2);m.use('#7d868c',{r:.42,m:.6});for(let i=0;i<4;i++)m.box(0,HEAD-.09+i*.085,.08,DOOR*2,.075,.03,{bevel:.01});m.use('#d9a02b',{r:.5});m.box(0,HEAD-.15,.08,DOOR*2,.055,.05,{bevel:.012});black(m);m.box(0,HEAD-.2,.09,.3,.05,.03,{bevel:.01});m.tube([[2.86,1.85,.36],[2.86,.6,.34],[2.9,.1,.33],[2.94,.62,.34],[2.94,1.85,.36]],.007,{sides:5})},0,0,-Z);
  // the other walls: blue below, cream above
  const plain=(a,b,cut)=>{m.use(blue,{r:.6});wall(m,a,b,F,.2,[],cut);m.use(cream,{t:'plaster',r:.92});wall(m,a,b,.2,TOP,[],cut);m.use('#d9a02b',{r:.5});m.box((a+b)/2,.17,.004,b-a,.05,.008,{skip:'-z-x+x'});m.use('#22262a',{r:.7});m.box((a+b)/2,F,.01,b-a,.1,.02,{skip:'-z-x+x-y'})};
  m.in(()=>plain(-Z,Z,.3),X1,0,0,0,-Math.PI/2);m.in(()=>plain(-Z,Z,.3),X0,0,0,0,Math.PI/2);m.in(()=>plain(-X1,-X0,.3),0,0,Z,0,Math.PI);
  m.in(coupe,CAR[0],F,CAR[1],.045,0,0);tools(m);bench(m);lounge(m);outside(m);
}
// ── the coupe ── front towards the door (−z), wheels at y=0. No glass, no hood, no left door, one wheel short.
const curve=(k,s)=>{for(let i=0;i+1<k.length;i++)if(s<=k[i+1][0]){const [a,b]=k[i],[c,d]=k[i+1],t=clamp((s-a)/(c-a),0,1);return mix(b,d,t*t*(3-2*t))}return k[k.length-1][1]};
const HALF=[[0,.64],[.06,.74],[.17,.83],[.5,.85],[.82,.85],[.95,.77],[1,.68]],SHOULDER=[[0,.6],[.08,.69],[.3,.79],[.5,.82],[.76,.9],[.93,.86],[1,.78]],ARCH=[-1.29,1.24];
const wide=z=>curve(HALF,(z+2.05)/4.1),high=z=>curve(SHOULDER,(z+2.05)/4.1),low=z=>{let y=.2;for(const a of ARCH){const d=Math.abs(z-a);if(d<.385)y=Math.max(y,.3+Math.sqrt(.385*.385-d*d))}return y};
const SKIN=[[.9,0],[.975,.1],[1,.3],[1,.52],[.985,.72],[.955,.88],[.9,.965],[.8,1]];
function coupe(m){
  const teal='#1c6a72',grey='#83868a',orange='#c9571b',paint=(c,o={})=>m.use(c,{r:c===grey?.75:.22,...o}),side=(s,z0,z1,nu)=>m.sheet((u,v)=>{const z=mix(z0,z1,u),y0=low(z),i=Math.min(6,Math.floor(v*7)),t=v*7-i,[a,b]=SKIN[i],[c,d]=SKIN[i+1];return [s*wide(z)*mix(a,c,t),y0+(high(z)-y0)*mix(b,d,t),z]},nu,7,{flip:s>0});
  const seam=(s,z)=>{m.use('#0c0d0f',{r:.9});m.tube(SKIN.map(([a,b])=>[s*(wide(z)*a+.001),low(z)+(high(z)-low(z))*b,z]),.0055,{sides:4,caps:false})};
  paint(grey);side(-1,-2.05,-.52,26);paint(teal);side(-1,.54,2.05,26);paint(teal);side(1,-2.05,-.52,26);paint(orange);side(1,-.52,.54,7);paint(teal);side(1,.54,2.05,26);for(const z of [-.52,.54])for(const s of [-1,1])seam(s,z);
  // nose, tail, lids
  const nose=(z,dir,c,y0,y1)=>{paint(c);m.sheet((u,v)=>{const x=(u*2-1),b=Math.sin(v*Math.PI);return [x*wide(z)*.985,mix(y0,y1,v),z+dir*(.1*(1-x*x)+.05*b)]},14,6,{flip:dir<0})};nose(-2.05,-1,teal,.2,.6);nose(2.05,1,teal,.2,.78);
  paint(teal);m.sheet((u,v)=>{const z=mix(-2.05,-1.76,v),x=(u*2-1)*wide(z)*.98;return [x,high(z)+.02*(1-(u*2-1)**2),z-(1-v)*.1*(1-(u*2-1)**2)]},12,3,{flip:true});paint(grey);m.sheet((u,v)=>{const z=mix(1.18,2.05,v),x=(u*2-1);return [x*wide(z)*.98,high(z)+.035*(1-x*x),z+(v>.99?.1*(1-x*x):0)]},12,6,{flip:true});
  paint(teal);m.sheet((u,v)=>{const z=mix(-.66,-.48,v),x=(u*2-1);return [x*wide(z)*.98,high(z)+.03*(1-x*x),z]},10,2,{flip:true});
  // roof and pillars: bare metal
  paint(orange);m.sheet((u,v)=>{const x=(u*2-1),z=mix(-.06,.74,v);return [x*(.585-.02*v),1.2+.035*(1-x*x)-.03*(v-.35)**2,z]},10,6,{flip:true});m.use('#2a2c30',{r:.9});m.sheet((u,v)=>{const x=(u*2-1),z=mix(-.06,.74,v);return [x*(.58-.02*v),1.185,z]},4,3);
  paint(teal);for(const s of [-1,1]){m.rod([s*.72,.8,-.5],[s*.585,1.2,-.06],.028,.022,{sides:7});m.quad(...(q=>s>0?q:[q[1],q[0],q[3],q[2]])([[s*.76,.86,1.32],[s*.735,.86,.62],[s*.575,1.19,.52],[s*.575,1.19,.74]]));m.rod([s*.72,.87,1.36],[s*.57,1.195,.74],.03,.022,{sides:7});m.rod([s*.735,.86,.6],[s*.578,1.195,.5],.02,.018,{sides:6});m.rod([s*.585,1.2,-.06],[s*.572,1.2,.74],.018,.018,{sides:6})}m.rod([-.585,1.205,-.06],[.585,1.205,-.06],.02,.02,{sides:6});m.rod([-.57,1.2,.74],[.57,1.2,.74],.02,.02,{sides:6});
  // engine room and engine: a V8, of course
  black(m,{r:.9});m.box(0,.24,-1.2,1.36,.03,1.16,{skip:'-y'});for(const s of [-1,1])m.quad(...(q=>s>0?q:[q[1],q[0],q[3],q[2]])([[s*.66,.26,-1.76],[s*.66,.26,-.62],[s*.66,.8,-.62],[s*.66,.66,-1.76]]));m.box(0,.24,-.62,1.4,.56,.03);m.use('#30343a',{r:.5,m:.6,t:'ribs',w:.12});m.box(0,.3,-1.7,.86,.34,.05);
  m.use('#6d7278',{r:.45,m:.7});m.box(0,.3,-1.1,.34,.26,.62,{bevel:.03});for(const s of [-1,1])m.in(()=>{m.use('#6d7278',{r:.45,m:.7});m.box(0,0,0,.17,.16,.6,{bevel:.02});m.use('#d8431c',{r:.3});m.box(0,.15,0,.15,.06,.58,{bevel:.02});m.use('#111',{r:.8});for(let i=0;i<4;i++)m.tube([[s*.07,.14,-.22+i*.145],[s*.16,.2,-.2+i*.13],[s*-.06,.34,-.05+i*.03]],.007,{sides:5})},s*.17,.48,-1.1,0,0,-s*.55);
  m.use('#c9ced2',{r:.2,m:1});m.lathe([[0,.72],[.17,.72],[.185,.735],[.185,.785],[.17,.8],[.02,.805],[.015,.825],[0,.826]],{sides:24});m.in(()=>m.lathe([[0,0],[.17,0],[.185,.015],[.185,.065],[.17,.08],[.02,.085],[.016,.1],[0,.101]],{sides:24}),0,.74,-1.1);black(m);m.tube([[.2,.55,-1.4],[.3,.62,-1.55],[.28,.58,-1.68]],.025,{sides:7});m.tube([[-.18,.5,-1.4],[-.32,.5,-1.52],[-.3,.4,-1.66]],.025,{sides:7});m.box(.48,.42,-.85,.24,.2,.17,{bevel:.012});m.use('#d9a02b',{r:.5});m.box(.48,.62,-.85,.24,.015,.17);m.use('#e6e2d6',{r:.4});m.box(-.48,.46,-.86,.17,.17,.2,{bevel:.02});
  // inside: two seats, a dashboard, a wheel, the lock for the key
  black(m,{r:.95});m.box(0,.25,.35,1.5,.03,1.75,{skip:'-y'});m.use('#2a2320',{r:.8});m.box(0,.62,-.42,1.36,.2,.24,{bevel:.05});m.use('#0d1012',{r:.3});for(const [x,g] of [[-.44,.052],[-.31,.052],[-.2,.03]])m.in(()=>{m.use('#0d1012',{r:.3});m.lathe([[0,.006],[g,.004]].reverse(),{sides:14});m.use('#7fe3c4',{r:.5,g:1.1});m.box(g*.3,.007,0,g*.8,.002,.005)},x,.745,-.297,1.25);
  for(const x of [-.36,.36]){m.use('#8a2a1c',{r:.45,t:'leather'});m.box(x,.3,.12,.46,.16,.5,{bevel:.05});m.in(()=>{m.box(0,0,0,.45,.56,.14,{bevel:.055});m.box(0,.54,.01,.24,.16,.1,{bevel:.04})},x,.4,.36,.22)}
  m.in(()=>{black(m,{r:.5});m.ring(0,0,0,.175,.014,{sides:22,tube:7});for(let i=0;i<3;i++)m.in(()=>m.box(.085,-.006,0,.16,.012,.03),0,0,0,0,i/3*TAU+.5);m.use('#c9993f',{r:.3,m:1});m.lathe([[0,.01],[.035,.01],[.03,.022],[0,.026]],{sides:12})},-.36,.79,-.16,1.12);black(m);m.rod([-.36,.78,-.17],[-.36,.64,-.4],.03,.034,{sides:8});steel(m);m.in(()=>m.lathe([[0,.012],[.016,.012],[.018,0]].reverse(),{sides:10}),-.24,.7,-.3,1.4);
  m.use('#5a4a3a',{r:.8});m.box(0,.3,1.0,1.4,.3,.36,{bevel:.04});
  // sill on the open side, wheels, the empty corner on its stand
  paint(teal);m.box(-.8,.2,.01,.08,.1,1.06,{bevel:.02});for(const [x,z,on] of [[-1,ARCH[0],0],[-1,ARCH[1],1],[1,ARCH[0],1],[1,ARCH[1],1]]){if(on)m.in(()=>wheel(m,.315,.2,'#c8a04a',5),x*.62,.3,z,0,0,-x*Math.PI/2);else{steel(m,{r:.25});m.in(()=>{m.lathe([[.0,.0],[.15,0],[.15,.02],[.07,.02],[.06,.05],[0,.05]],{sides:22});for(let i=0;i<5;i++)m.rod([Math.cos(i*1.257)*.045,.05,Math.sin(i*1.257)*.045],[Math.cos(i*1.257)*.045,.075,Math.sin(i*1.257)*.045],.006,.006,{sides:5});m.use('#d8431c',{r:.4});m.box(.1,-.01,0,.09,.05,.12,{bevel:.01})},x*.6,.3,z,0,0,-x*Math.PI/2)}}
  for(const x of [-.62,.62])m.in(()=>{m.use('#d8431c',{r:.45});m.lathe([[.13,-.09],[.13,-.07],[.03,.1],[.03,.22]],{sides:4});steel(m);m.box(0,.2,0,.09,.03,.07)},x,-.02,-.72);
  // lights: one is in, one is still a hole with a wire
  m.in(()=>{steel(m);m.lathe([[.0,.0],[.105,0],[.11,.02],[.09,.03]],{sides:18});m.use('#fff1cf',{r:.3,g:.35});m.lathe([[.09,.03],[.05,.045],[0,.05]],{sides:18})},.5,.5,-2.12,-Math.PI/2);m.in(()=>{black(m,{r:1});m.lathe([[0,.004],[.1,.0]].reverse(),{sides:18});steel(m);m.ring(0,.004,0,.1,.009,{sides:18,tube:5});m.use('#d9a02b',{r:.6});m.tube([[0,0,0],[.02,.05,-.02],[.0,.08,-.07],[.03,.09,-.12]],.005,{sides:5})},-.5,.5,-2.115,-Math.PI/2);black(m,{r:.7});m.box(0,.3,-2.17,.62,.13,.03,{bevel:.01});steel(m);for(let i=0;i<4;i++)m.box(0,.315+i*.03,-2.19,.6,.008,.008);
  m.use('#ff4a30',{r:.4,g:.5});for(const s of [-1,1])m.box(s*.5,.58,2.12,.26,.09,.03,{bevel:.01});
  // masking tape
  m.use('#6f9ed0',{r:.9});m.box(0,1.236,-.02,1.0,.004,.035);;
}
// ── tools, lights and the wall behind the car ──
const lampStand=(m,x,z,ry,h=1.15)=>at(m,x,z,ry,()=>{m.use('#d9a02b',{r:.5});for(let i=0;i<3;i++){const a=i/3*TAU+.4;m.rod([Math.cos(a)*.3,0,Math.sin(a)*.3],[0,.42,0],.012,.012,{sides:6})}m.rod([0,.3,0],[0,h,0],.014,.014,{sides:7});m.box(0,h,0,.52,.03,.03);for(const s of [-1,1])m.in(()=>{m.use('#d9a02b',{r:.5});m.box(0,-.1,-.04,.22,.2,.09,{bevel:.014});m.use('#fff0cc',{r:.8,g:4});m.quad([-.09,-.08,.052],[.09,-.08,.052],[.09,.08,.052],[-.09,.08,.052]);black(m);for(let i=0;i<3;i++)m.box(0,-.06+i*.055,.058,.2,.004,.004)},s*.17,h+.13,.03,-.12)});
function tools(m){
  lampStand(m,5.85,-2.35,-2.3,1.05);lampStand(m,3.22,2.72,1.0,1.0);
  // cable on the floor
  m.use('#e06a1c',{r:.6});m.tube([[3.22,F+.01,2.72],[3.6,F+.01,3.0],[3.3,F+.01,3.5],[2.6,F+.01,3.65],[2.3,F+.01,Z-.05]],.009,{sides:5});
  // the red cabinet, one drawer is a prop
  m.in(()=>{at(m,1.95,.32,0,()=>{m.use('#a8231c',{r:.3});m.box(0,.12,0,1.0,.82,.5,{bevel:.018});steel(m);for(let i=0;i<5;i++){if(i===1)continue;m.use('#b52a21',{r:.3});m.box(0,.17+i*.15,.25,.92,.135,.02,{bevel:.006});steel(m);m.box(0,.265+i*.15,.268,.86,.016,.018,{bevel:.004})}black(m);m.box(0,.94,0,1.0,.02,.5);for(const x of [-.42,.42])for(const z of [-.18,.18])m.in(()=>m.lathe([[.05,-.02],[.055,0],[.05,.02]],{sides:10}),x,.055,z,0,0,Math.PI/2);
      steel(m);m.rod([-.3,.97,.05],[.02,.97,.12],.012,.012,{sides:6});m.box(-.32,.96,.04,.06,.018,.04,{bevel:.004});m.use('#d8431c',{r:.4});m.rod([.1,.972,-.05],[.26,.972,0],.016,.013,{sides:7});steel(m);m.rod([.26,.972,0],[.42,.972,.05],.005,.005,{sides:5})});
    // the big number
    m.use('#ffffff',{t:'sign',r:.6});m.quad([-1.25,.42,.006],[.55,.42,.006],[.55,2.22,.006],[-1.25,2.22,.006],{uv:BIG,cut:.3});framed(m,2.75,1.05,.72,.54,MAP);poster(m,-3.0,1.0,.42,.56,CAL);
    neon(m,[arcLine(-.35,1.32,.98,.35,TAU+.05,40)],'#ff8a3a',{z:.05,g:2.4,r:.014});
  },X1-.001,0,.35,0,-Math.PI/2);
  at(m,X1-.25,-3.2,0,()=>{m.use('#c0241c',{r:.3});m.lathe([[0,0],[.085,0],[.09,.02],[.09,.42],[.06,.48],[.03,.5]],{sides:14});black(m);m.box(0,.5,0,.05,.06,.12);m.tube([[0,.53,.04],[-.1,.5,.06],[-.11,.3,.04],[-.09,.16,.03]],.011,{sides:6})});
  m.in(()=>{m.use('#c9571b',{r:.22});m.sheet((u,v)=>[mix(-.52,.52,u),mix(0,.62,v),.05*Math.sin(v*2.6)],8,5);m.use('#8d9094',{r:.6,m:.4});m.box(0,0,-.03,1.04,.62,.02);steel(m);m.box(.34,.48,.055,.13,.02,.03,{bevel:.006})},X1-.3,F+.02,2.72,-.16,-Math.PI/2);
}
// ── the workbench on the left, tires by the door ──
function bench(m){
  m.in(()=>{
    m.use('#7d5a36',{t:'wood',r:.6});m.box(-.5,.04,.36,3.5,.07,.68,{bevel:.01});m.use('#3a3f44',{r:.6,m:.4});for(const x of [-2.15,-.5,1.15])for(const z of [.1,.62])m.box(x,F,z,.07,.04-F,.07);m.use('#5a4128',{t:'wood',r:.7});m.box(-.5,-.55,.36,3.3,.03,.6);
    m.use('#a98a5c',{r:.9});m.quad([-2.25,.34,.012],[1.25,.34,.012],[1.25,1.42,.012],[-2.25,1.42,.012]);
    // wrenches, a saw, hammers, screwdrivers on the board
    steel(m,{r:.36});for(let i=0;i<8;i++){const h=.16+i*.034,x=-2.05+i*.125;m.rod([x,1.3-h,.035],[x,1.3,.035],.009,.009,{sides:6});m.ring(x,1.31,.035,.02,.0075,{rx:Math.PI/2,sides:10,tube:5});m.box(x,1.27-h,.035,.034,.03,.012)}
    m.in(()=>{m.use('#c98f4e',{t:'wood',r:.5});m.box(-.22,-.05,0,.15,.11,.02,{bevel:.01});m.use('#c9ced2',{r:.3,m:.9});m.quad([-.14,-.05,.004],[.36,.02,.004],[.36,.05,.004],[-.14,.07,.004])},-.62,1.12,.03);for(let i=0;i<3;i++){const x=-.95+i*.14;m.use('#8a5a34',{t:'wood',r:.6});m.rod([x,.62,.04],[x,.86,.04],.011,.013,{sides:7});steel(m);m.box(x,.86,.04,.11,.04,.036,{bevel:.006})}
    for(let i=0;i<6;i++){const x=-.05+i*.085;m.use(['#d8431c','#d9a02b','#2f74b8'][i%3],{r:.4});m.rod([x,1.12,.04],[x,1.22,.04],.013,.011,{sides:7});steel(m);m.rod([x,.98+i*.008,.04],[x,1.12,.04],.0045,.0045,{sides:5})}m.use('#d9c9a4',{r:.8});m.ring(.88,1.12,.04,.11,.018,{rx:Math.PI/2,sides:18,tube:6});m.use('#c9571b',{r:.7});m.ring(.88,1.12,.05,.075,.012,{rx:Math.PI/2,sides:16,tube:6});
    // vise, radio, cans, a mug, parts
    m.in(()=>{m.use('#2f5f86',{r:.45,m:.3});m.box(0,0,0,.16,.05,.18,{bevel:.012});m.box(0,.05,-.03,.13,.1,.08,{bevel:.014});m.box(0,.05,.09,.13,.1,.05,{bevel:.012});steel(m);m.rod([0,.08,.1],[0,.08,.22],.013,.013,{sides:8});m.rod([-.08,.08,.21],[.08,.08,.21],.006,.006,{sides:6})},-1.9,.11,.5);
    m.use('#7a3a24',{t:'wood',r:.4});m.box(.62,.11,.24,.42,.23,.16,{bevel:.02});m.use('#ffffff',{t:'sign',r:.5,g:.25});m.quad([.43,.13,.323],[.81,.13,.323],[.81,.32,.323],[.43,.32,.323],{uv:RADIO});steel(m);m.rod([.78,.34,.2],[.9,.66,.16],.003,.002,{sides:4});
    const C=['#c9571b','#1c6a72','#d9a02b','#a8231c','#e9dcc0','#2f74b8'];for(let i=0;i<4;i++)paintCan(m,-1.25+i*.2,.11,.2+(i%2)*.09,C[i]);m.use('#e9dcc0',{r:.4});m.lathe([[0,0],[.038,0],[.042,.09],[.038,.09],[.034,.01]].map(([r,y])=>[r,y]),{sides:12});m.in(()=>{m.use('#e9dcc0',{r:.4});m.lathe([[.036,0],[.041,.09],[.037,.09],[.034,.02]],{sides:12});m.ring(.052,.045,0,.024,.006,{rx:Math.PI/2,sides:10,tube:5})},.2,.11,.5);
    m.use('#5a4128',{t:'wood',r:.7});m.box(-.5,1.56,.16,3.5,.03,.3);for(let i=0;i<11;i++){if(i===4||i===9)continue;paintCan(m,-2.08+i*.31,1.59,.16,C[(i*5+1)%6],i%3===2)}m.use('#22262a',{r:.6});for(const x of [-2.1,1.1])m.rod([x,1.56,.28],[x,1.32,.02],.012,.012,{sides:5});
    // a lamp on an arm over the bench
    black(m,{r:.5});m.tube([[-.3,1.56,.2],[-.3,1.3,.42],[-.3,1.14,.5]],.012,{sides:6});m.loose(()=>m.in(()=>{m.use('#1c6a72',{r:.3});m.lathe([[.14,-.02],[.12,.05],[.04,.1],[.03,.13]],{sides:16});m.use('#fff0cc',{r:.8,g:3.4});m.lathe([[0,.02],[.115,.02]].reverse().reverse(),{sides:14})},-.3,1.05,.52,.25));
    // crates and a bucket below
    crate(m,-1.6,.36,.1,.4);crate(m,-.95,.38,-.15,.34,'#6f5a3c');    m.in(()=>{m.use('#7d868c',{r:.4,m:.8});m.lathe([[0,0],[.12,0],[.15,.27],[.14,.27],[.112,.02]],{sides:14})},.4,F,.4);
  },X0+.001,0,.35,0,Math.PI/2);
  for(let i=0;i<5;i++)m.in(()=>tire(m,.33,.21),-4.55+Math.sin(i*2.1)*.03,F+i*.212,-3.75+Math.cos(i*1.7)*.03,0,i,0);for(let i=0;i<3;i++)m.in(()=>tire(m,.33,.21),-3.86+Math.sin(i*1.3)*.03,F+i*.212,-3.78+Math.cos(i*2.7)*.03,0,i,0);
  m.use('#e06a1c',{r:.55});m.in(()=>{m.box(0,0,0,.36,.03,.36,{bevel:.01});m.lathe([[.15,.03],[.03,.62],[0,.63]],{sides:16});m.use('#f4ecd8',{r:.5});m.lathe([[.108,.24],[.079,.38]],{sides:16})},2.75,F,-3.62);
}
const paintCan=(m,x,y,z,c,run=false)=>m.in(()=>{m.use('#b9c0c6',{r:.35,m:.8});m.lathe([[0,0],[.07,0],[.07,.15],[.062,.155],[0,.152]],{sides:14});m.use(c,{r:.5});m.lathe([[.0712,.025],[.0712,.125]],{sides:14});m.lathe([[0,.156],[.05,.155]].reverse().reverse(),{sides:12});if(run)for(const a of [.3,.9,1.3])m.box(Math.cos(a)*.0715,.04,Math.sin(a)*.0715,.012,.115,.012)},x,y,z);
// ── the corner behind the camera: a back seat as a sofa, an old pump, a fridge ──
function lounge(m){
  m.in(()=>{
    booth(m,.6,.25,0,1.9,{seat:'#8a2a1c',base:'#3a3f44',h:.8});m.in(()=>{tire(m,.36,.22);m.in(()=>tire(m,.36,.22),0,.22,0,0,1);m.use('#9fb0b4',{r:.06});m.lathe([[0,.44],[.4,.44],[.4,.455],[0,.456]],{sides:22})},.6,F,1.45);glass(m,.5,F+.456,1.4,{h:.12});bottle(m,.75,F+.456,1.5,1,'#23451f');m.use('#e9dcc0',{r:.9});m.box(.62,F+.456,1.62,.2,.008,.14);
    m.use('#ffffff',{t:'sign',r:.5,g:.55});m.quad([-1.35,1.18,.03],[2.15,1.18,.03],[2.15,1.88,.03],[-1.35,1.88,.03],{uv:NAME});m.use('#22262a',{r:.5});m.box(.4,1.15,.012,3.6,.76,.02);
    // the pump
    m.in(()=>{m.use('#b52a21',{r:.3});m.box(0,0,0,.52,1.42,.4,{bevel:.04});m.use('#e9dcc0',{r:.35});m.box(0,.62,.19,.4,.6,.04,{bevel:.012});m.use('#ffffff',{t:'sign',r:.35,g:.5});m.quad([-.17,.66,.212],[.17,.66,.212],[.17,1.19,.212],[-.17,1.19,.212],{uv:PUMP});steel(m);m.box(0,1.3,.2,.44,.03,.02);black(m,{r:.6});m.tube([[.27,.95,.05],[.38,.8,.12],[.4,.35,.16],[.33,.2,.18],[.29,.5,.12],[.28,.72,.05]],.016,{sides:7});steel(m);m.box(.28,.72,.05,.05,.2,.07,{bevel:.012});m.use('#efe0c0',{r:.5,g:.5});m.ball(0,1.62,0,.2,.2,.1,{sides:18});m.use('#b52a21',{r:.4});m.lathe([[.1,1.42],[.07,1.46]],{sides:12});m.use('#ffffff',{t:'sign',r:.5,g:.9});m.quad([-.16,1.565,.103],[.16,1.565,.103],[.16,1.675,.103],[-.16,1.675,.103],{uv:FUEL})},-2.7,F,.3);
    // the fridge
    m.in(()=>{m.use('#7fb8b0',{r:.25});m.box(0,.05,0,.62,1.35,.55,{bevel:.06});m.use('#0f1416',{r:.6});m.box(0,1.0,.27,.6,.006,.02);steel(m);m.box(-.23,1.08,.3,.03,.2,.03,{bevel:.008});m.box(-.23,.6,.3,.03,.3,.03,{bevel:.008});m.use('#ffffff',{t:'sign',r:.7});m.quad([.0,.62,.279],[.2,.62,.279],[.2,.98,.279],[0,.98,.279],{uv:NOTE});for(const [x,y,c] of [[-.05,1.2,'#d9a02b'],[.12,1.25,'#d8431c'],[.2,1.13,'#2f74b8']]){m.use(c,{r:.5});m.box(x,y,.28,.05,.05,.01,{bevel:.004})}},3.4,F,.32);plant(m,3.4,.32,{h:.55,y:F+1.4,seed:5,n:10,pot:'#d9a02b'});
    // a real door, for people
    m.use('#3a3f44',{r:.5});m.box(-4.6,F,.03,1.06,2.2,.06,{skip:'-z-y'});m.use('#4c6a72',{r:.45});m.box(-4.6,F,.05,.92,2.1,.05,{skip:'-z-y'});brass(m);m.ball(-4.24,.1,.1,.03);
  },0,0,Z-.001,0,Math.PI);
  stool(m,-3.95,.9,{seat:'#c9571b',leg:steel,h:.66});stool(m,-3.7,-.85,{seat:'#1c6a72',leg:steel,h:.6,ry:1});
}
// ── the street ──
function outside(m){
  const y=F-.04,low=-1.02;m.use('#8b867c',{t:'concrete',r:.85});m.quad([-DOOR-.7,y+.03,-Z-.02],[DOOR+.7,y+.03,-Z-.02],[DOOR+.9,low+.12,-8.6],[-DOOR-.9,low+.12,-8.6],{cut:.7});m.use('#4c6a34',{t:'carpet',r:.95});for(const s of [-1,1])m.quad(...(q=>s>0?q:[q[1],q[0],q[3],q[2]])([[s*(DOOR+.7),y,-Z-.02],[s*24,y,-Z-.02],[s*24,low+.12,-8.6],[s*(DOOR+.9),low+.12,-8.6]]),{cut:1.6});
  m.use('#a09a8e',{t:'concrete',r:.85});m.quad([-26,low+.12,-8.6],[26,low+.12,-8.6],[26,low+.12,-9.5],[-26,low+.12,-9.5],{cut:1.4});m.box(0,low,-9.56,52,.12,.14,{skip:'-y-z',cut:1.4});m.use('#3b3c40',{t:'stone',r:.75});m.quad([-30,low,-9.6],[30,low,-9.6],[30,low,-13.4],[-30,low,-13.4],{cut:1.4});m.use('#c9c2ae',{r:.8});for(let i=-9;i<=9;i++)m.quad([i*3-.7,low+.004,-11.45],[i*3+.7,low+.004,-11.45],[i*3+.7,low+.004,-11.58],[i*3-.7,low+.004,-11.58],{cut:3});
  m.use('#a09a8e',{t:'concrete',r:.85});m.box(0,low,-13.46,60,.12,.14,{skip:'-y-z',cut:1.4});m.quad([-30,low+.12,-13.5],[30,low+.12,-13.5],[30,low+.12,-14.6],[-30,low+.12,-14.6],{cut:1.8});m.use('#4c6a34',{t:'carpet',r:.95});m.quad([-60,low+.12,-14.6],[60,low+.12,-14.6],[60,low+.3,-60],[-60,low+.3,-60],{cut:5});
  const g=low+.15;house(m,-24.5,-37,.12,{y:g,w:10,wall:'#c9a98a',roof:'#5a3a34',lit:[1,0,1,1]});house(m,-1.2,-38,0,{y:g,w:9.4,wall:'#9db0a8',roof:'#3a3f4c',lit:[1,1,0,1],door:'#c9993f'});house(m,11.5,-36.5,-.08,{y:g,w:10,h:3.2,wall:'#d8c29a',roof:'#6a3a2c',lit:[0,1,1,0],door:'#1c6a72'});house(m,25,-37,-.15,{y:g,wall:'#b98a7a',roof:'#43363c',lit:[1,1,1,0]});house(m,-38,-39,.2,{y:g,wall:'#a8a08c',lit:[0,0,1,0]});
  tree(m,-9.3,-18.5,5.6,{seed:3,y:g});tree(m,4.4,-24.5,5.2,{seed:7,y:g,leaf:'#5c5a2c'});tree(m,17.6,-26,6.6,{seed:12,y:g});tree(m,-19,-24,5.6,{seed:19,y:g,leaf:'#4a5a30'});tree(m,-7.4,-7.4,3.6,{seed:23,y:low+.1,leaf:'#48602f'});tree(m,8.6,-7.2,4.1,{seed:29,y:low+.1});
  // a car at the curb, mailbox, bins, hydrant, poles with wires
  m.in(()=>car(m,'#c9b27a',{lights:false}),-6.4,low,-13.0);at(m,DOOR+1.4,-8.2,0,()=>{m.use('#5a4128',{r:.9});m.rod([0,0,0],[0,.95,0],.04,.04,{sides:6});m.use('#2f5f86',{r:.4});m.box(0,.95,0,.2,.14,.42,{bevel:.03});m.use('#d8431c',{r:.5});m.box(.115,1.04,-.1,.01,.12,.05)},low+.12);
  at(m,-DOOR-1.1,-5.3,.1,()=>{for(const [x,c] of [[0,'#2f5f46'],[-.62,'#3a4a5c']]){m.use(c,{r:.6});m.lathe([[.0,.03],[.2,.03],[.26,.86],[.28,.88],[.28,.92],[.2,.98],[0,1]],{sides:4,from:Math.PI/4})}},F-.06);
  for(const x of [-13,1.6,16.5]){m.use('#3f3024',{r:.95});m.rod([x,low,-14.1],[x+.08,6.4,-14.1],.13,.09,{sides:7,caps:false});m.box(x,5.7,-14.1,2.2,.12,.12,{cut:3});m.box(x,5.1,-14.1,1.5,.1,.1,{cut:3})}m.use('#1a1614',{r:.9});for(const [a,b] of [[-13,1.6],[1.6,16.5],[-29,-13],[16.5,32]])for(const [o,h] of [[-1,5.84],[0,5.84],[1,5.84],[-.6,5.2]])m.tube(Array.from({length:7},(_,i)=>[mix(a,b,i/6)+o,h-Math.sin(i/6*Math.PI)*.75,-14.1]),.016,{sides:4,caps:false});
  // a fence and hedges
  m.use('#d9cfba',{r:.85});for(let i=0;i<26;i++){const x=9.5+i*.42;if(i%1===0)m.box(x,g,-16.2,.09,.85,.04,{cut:3})}m.box(14.7,g+.55,-16.22,10.6,.08,.03,{cut:3});m.box(14.7,g+.2,-16.22,10.6,.08,.03,{cut:3});m.use('#3a5230',{r:.95});for(let i=0;i<7;i++)m.ball(-20+i*1.5,g+.4,-16.3,.95,.62,.6,{sides:9});
}
function top(m){
  m.use('#8a8f92',{t:'ribs',w:.8,r:.6,m:.3});ceiling(m,X0,X1,-Z,Z,TOP);m.use('#5a3428',{r:.6});for(const z of [-2.9,-1.35,1.35,2.9]){m.box((X0+X1)/2,TOP-.26,z,X1-X0,.03,.16,{skip:'+x-x'});m.box((X0+X1)/2,TOP-.23,z,X1-X0,.23,.03,{skip:'+x-x+y'})}
  for(const [x,z] of [[-2.6,-2.1],[-2.6,2.1],[2.4,2.1],[2.4,-2.1]])m.loose(()=>{m.use('#c9ced2',{r:.5});m.box(x,TOP-.36,z,1.5,.06,.2,{bevel:.01});m.use('#e6fbff',{r:.9,g:2.6});for(const o of [-.05,.05])m.rod([x-.7,TOP-.375,z+o],[x+.7,TOP-.375,z+o],.016,.016,{sides:6})});
  m.loose(()=>{m.use('#d9a02b',{r:.5});m.box(4.45,TOP-.42,-.8,.1,.14,5.4)});m.loose(()=>m.box(4.45,TOP-.62,-.85,.24,.2,.3,{bevel:.02}),'hook',[[4.33,TOP-1.38,-1],[4.57,TOP-.6,-.7]]);
}
// ── things that move ──
const fanBody=m=>{m.use('#d8d2c0',{r:.4});for(const s of [-1,1]){m.box(s*.27,.09,0,.05,.58,.2,{bevel:.014});m.box(0,s>0?.62:.09,0,.5,.05,.2,{bevel:.014})}black(m,{r:.6});for(const z of [-.09,.09]){for(let i=1;i<9;i++)m.rod([-.245+i*.0545,.14,z],[-.245+i*.0545,.62,z],.0032,.0032,{sides:4,caps:false});for(const r of [.08,.16,.225])m.ring(0,.38,z,r,.0035,{rx:Math.PI/2,sides:20,tube:4})}m.use('#d8431c',{r:.4});m.box(.17,.68,.02,.05,.03,.05,{bevel:.008});steel(m);m.tube([[-.1,.66,0],[-.1,.75,0],[.1,.75,0],[.1,.66,0]],.011,{sides:6});black(m);for(const x of [-.25,.25])for(const z of [-.12,.12]){m.in(()=>m.lathe([[0,-.012],[.036,-.012],[.04,0],[.036,.012],[0,.012]],{sides:10}),x,.04,z,0,0,Math.PI/2);m.rod([x,.05,z],[x*.98,.1,z*.62],.009,.009,{sides:5})}};
const blades=m=>{m.use('#7fb8b0',{r:.35});for(let i=0;i<5;i++)m.in(()=>m.sheet((u,v)=>[mix(-.045,.05,u)*(1+v*.9),mix(.03,.215,v),mix(-.03,.03,u)],3,3,{both:true}),0,0,0,0,0,i/5*TAU);black(m);m.in(()=>m.lathe([[0,-.03],[.045,-.03],[.045,.03],[0,.035]],{sides:12}),0,0,0,Math.PI/2)};

export const room={
  id:'garage',style:{wood:'#2b2e33',layer:'plain',rough:.4,trim:'#c9571b',trimRough:.35,trimMetal:.6,body:'#1b1d21',legs:'block',inlay:'#ffb057',inlayGlow:.4},
  lamp:{kind:'bar',shell:'#23262b',shellMetal:.5,accent:'#e06a1c',edge:'#e06a1c',up:1.6},
  hatch:{y:TOP,cut:.27,kind:'metal',color:'#8a8f92'},
  look:{exposure:1.05,up:[.2,.21,.22],down:[.14,.115,.1],env:1,fog:[.42,.22,.14,.004],lamp:[1,.94,.84],box:[[X0,F,-Z-1.5],[X1,TOP,Z]],walls:[[X0+.4,F+.2,-Z+.85],[X1-.45,TOP-.42,Z-.35],[X0+.4,-Z+.85,3.95,3.4]],key:{d:[-.32,.16,-1],c:[.5,.24,.1]}},
  suns:[{d:[-.32,.14,-1],c:[5.2,2.3,.8],soft:.03}],
  lights:[...[[-2.6,-2.1],[-2.6,2.1],[2.4,2.1],[2.4,-2.1]].map(([x,z])=>({p:[x-.7,TOP-.42,z],to:[x+.7,TOP-.42,z],r:.04,c:[2.3,2.6,2.7],n:[0,-1,0],wide:.7})),{p:[5.7,F+1.2,-2.2],r:.1,c:[4.6,3.7,2.5],n:[.75,.1,-.66],wide:.7},{p:[3.32,F+1.15,2.6],r:.1,c:[2.6,2.05,1.4],n:[-.8,.1,.55],wide:.7},{p:[X0+.55,1.0,.05],r:.06,c:[1.7,1.3,.8],n:[-.2,-1,0],wide:.7},
    {p:[X1-.35,1.32,0],r:.5,c:[.7,.32,.1]},{p:[2.7,F+1.62,Z-.45],r:.18,c:[.6,.48,.32]},{p:[-.4,1.5,Z-.4],to:[1.4,1.5,Z-.4],r:.1,c:[.55,.4,.2]}],
  air:d=>{if(d[2]>.1)return [.05,.05,.07];const y=Math.max(0,d[1]),k=Math.exp(-y*4.5);return [.34+1.5*k,.27+.58*k,.42+.05*k]},
  halos:[[5.72,F+1.18,-2.24,.75,[1,.86,.6],.6],[3.34,F+1.13,2.62,.7,[1,.86,.6],.5],[X0+.52,1.05,.05,.3,[1,.8,.5],.5],[X1-.1,1.32,0,1.5,[1,.45,.15],.28],[2.7,F+1.62,Z-.32,.5,[1,.8,.5],.4],[-1.0,1.1,-34.6,1.6,[1,.7,.35],.5],[11.7,1.1,-33.2,1.6,[1,.7,.35],.5]],
  build,top,signSize:S,signs,
  props:{fan:fanBody,blades,traffic:m=>car(m,'#8a2a3a'),
    loose:m=>{m.in(()=>wheel(m,.33,.22,'#d9dde0',6),0,0,-.11,Math.PI/2);},odo:m=>{m.use('#ffffff',{t:'sign',r:.3,g:.5});m.quad([-.115,-.03,.128],[.115,-.03,.128],[.115,.0275,.128],[-.115,.0275,.128],{uv:ODO});m.use('#22262a',{r:.5});m.box(0,-.036,.115,.25,.07,.012,{bevel:.004})},
    tag:m=>{m.use('#ffffff',{t:'sign',r:.8});m.quad([-.075,-.1,0],[.075,-.1,0],[.075,0,0],[-.075,0,0],{uv:TAGS});m.quad([.075,-.1,-.002],[-.075,-.1,-.002],[-.075,0,-.002],[.075,0,-.002],{uv:TAGS});m.use('#c9571b',{r:.8});m.rod([0,-.005,0],[0,.06,0],.0025,.0025,{sides:4})},
    drawer:m=>{m.use('#b52a21',{r:.3});m.box(0,0,0,.92,.135,.02,{bevel:.006});steel(m);m.box(0,.095,.018,.86,.016,.018,{bevel:.004});m.use('#5a1512',{r:.6});m.box(0,.01,-.2,.86,.1,.38,{skip:'+y'});m.use('#d9a02b',{r:.5});m.rod([-.3,.07,-.15],[.05,.07,-.22],.013,.013,{sides:6});steel(m);m.rod([.12,.07,-.1],[.36,.07,-.22],.01,.01,{sides:6})},
    hook:m=>{steel(m);for(let i=0;i<9;i++)m.ring(0,-.05-i*.055,0,.02,.005,{rx:i%2?Math.PI/2:0,rz:i%2?0:Math.PI/2,sides:8,tube:4});m.use('#d9a02b',{r:.4});m.box(0,-.62,0,.09,.1,.05,{bevel:.012});steel(m);m.tube(arcLine(0,-.7,.055,1.4,-3.4,12).map(([x,y])=>[x,y,0]),.013,{sides:7})},
    key:m=>{m.use('#c9993f',{r:.3,m:1});m.box(0,0,.02,.006,.02,.04);m.use('#e06a1c',{r:.5,g:.3});m.box(0,-.012,.05,.01,.042,.035,{bevel:.004});m.use('#f4ecd8',{r:.6});m.tube([[0,-.01,.06],[0,-.05,.07],[0,-.07,.066]],.0022,{sides:4});m.box(0,-.125,.066,.012,.055,.034,{bevel:.004})}},
  state:()=>({t:0,key:0,rev:0,crank:0,fan:0,fanV:0,hop:0,blade:0,wind:1,tire:0,spin:0,taps:0,tag:0,fall:0,odo:false,car:-30,wait:6,drawer:0,open:0,hook:0,hookV:.15,puff:0}),
  live(dt,s,app){
    s.t+=dt;s.blade+=dt*(14+s.rev*20)*s.wind;s.rev=Math.max(0,s.rev-dt*.45);s.crank=Math.max(0,s.crank-dt);s.drawer=mix(s.drawer,s.open,1-Math.exp(-7*dt));
    s.fanV+=(-s.fan*2.4-s.fanV*2.2)*dt*(s.hold>0?0:1);s.hold=Math.max(0,(s.hold||0)-dt);if(s.hold>0)s.fanV*=Math.exp(-2.6*dt);s.fan+=s.fanV*dt;s.hop=Math.max(0,s.hop-dt);
    s.spin*=Math.exp(-.85*dt);s.tire+=s.spin*dt;if(s.tag===1){s.fall=Math.min(1,s.fall+dt*1.7);if(s.fall>=1){s.tag=2;app.sound.play('paper',{pan:-.6})}}
    s.hookV+=(-s.hook*7-s.hookV*.1)*dt;s.hook+=s.hookV*dt;if(Math.abs(s.hook)<.02&&Math.abs(s.hookV)<.02)s.hookV=.04;
    if(s.wait>0){s.wait-=dt;if(s.wait<=0){s.dir=-(s.dir||-1);s.car=0;app.sound.play('whirr',{k:.25,pan:-.5*s.dir})}}else{s.car+=dt*6.4;if(s.car>62)s.wait=14+Math.random()*16}
    const p=app.view.params;p[5]=s.t;app.view.lampSwing[0]*=1;
  },
  turnKey(s,a){if(s.crank>0)return;s.key=1;s.crank=1.2;a.sound.play('engine',{k:.45,say:'The engine tries to start'});s.puff=s.t},
  pushFan(s,a){
    if(s.key){s.key=0;s.rev=1;s.fanV=-3.1;s.hold=2.6;s.hop=.5;s.puff=s.t;a.sound.play('engine',{k:1,say:'The engine roars'});setTimeout(()=>a.sound.play('squeak',{pan:.4}),180);a.cam.hit(.5);a.found(9,{wait:1})}
    else{s.wind=s.wind>.5?.12:1;a.sound.play('click',{pan:.4,say:s.wind>.5?'The fan speeds up':'The fan slows down'})}
  },
  spinTire(s,a){s.spin=Math.min(26,s.spin+9);s.taps=s.t-(s.last||-9)>6?1:s.taps+1;s.last=s.t;a.sound.play('whirr',{pan:-.6,k:.6,say:'The tire spins'});if(s.taps>=3){s.taps=0;if(!s.tag){s.tag=1;s.fall=0}s.odo=true;a.sound.play('paper',{pan:-.6,t:.2});a.found(10,{wait:1.2})}},
  draw(v,photo,s){
    if(photo)return;const fz=FAN[1]+s.fan,fy=F+Math.max(0,Math.sin(Math.min(1,s.hop/.5)*Math.PI))*.09,fq=Q.axis(0,1,0,-.42);v.prop('fan',FAN[0],fy,fz,fq);v.prop('blades',FAN[0],fy+.38,fz,Q.mul(fq,Q.axis(0,0,1,s.blade)));
    // the receipt on the fan: one end is taped on, the rest wants to leave
    const dir=[-Math.sin(.42),Math.cos(.42)],w=s.wind,pts=[];for(let i=0;i<9;i++){const u=i/8,l=u*.62*(.35+.65*w),k=u*u*(.05+.05*w);pts.push([FAN[0]+dir[0]*(.1+l)+Math.sin(s.t*13-u*7)*k*.7,fy+.47-u*(.6-.52*w)*.62+Math.sin(s.t*11-u*8)*k,fz+dir[1]*(.1+l)])}v.ribbon('receipt',pts,[dir[1]*.032,0,-dir[0]*.032],{color:'#ffffff',uv:SLIP});
    v.prop('loose',TIRE[0],TIRE[1],TIRE[2],Q.mul(Q.euler(-.1,.22,0),Q.axis(0,0,1,-s.tire)));if(s.odo)v.prop('odo',TIRE[0],TIRE[1],TIRE[2],Q.euler(-.1,.22,0));
    const f=s.fall;if(s.tag<2)v.prop('tag',TIRE[0]+.03+f*.05,TIRE[1]+.1-f*f*.36,TIRE[2]+.16+f*.1,Q.euler(-f*1.4,.22+f*.6,Math.sin(s.t*2)*.08+f*1.5));else v.prop('tag',TIRE[0]+.09,F+.006,TIRE[2]+.34,Q.euler(-Math.PI/2,0,.5));
    if(s.wait<=0){const x=(s.dir>0?-31:31)+s.car*s.dir,z=s.dir>0?-10.6:-11.2;v.prop('traffic',x,-1.02,z,s.dir>0?null:Q.axis(0,1,0,Math.PI));for(const o of [-.55,.55])v.halo(x+s.dir*2.02,-.46,z+o,.9,[1,.88,.66],.7);v.halo(x-s.dir*2.0,-.46,z,.5,[1,.2,.1],.5)}
    v.prop('drawer',X1-.32-.25-s.drawer*.3,F+.32,.35+1.95,Q.axis(0,1,0,-Math.PI/2));if(v.seen('hook')>.5)v.prop('hook',4.45,TOP-.6,-.85,Q.axis(1,0,0,s.hook));
    v.prop('key',CAR[0]-.24,F+.715+.012,CAR[1]-.275,Q.euler(-.17+(s.crank>0?Math.sin(s.t*60)*.05:0),0,s.key||s.crank>0?.9:0));
    const age=s.t-s.puff;if(s.puff&&age<2.4)for(let i=0;i<9;i++){const u=age-i*.09;if(u<0||u>1.6)continue;const k=u/1.6;v.sprites.add(CAR[0]-.4+Math.sin(i*3)*.1-k*.2,F+.3+k*.5,CAR[1]+2.2+k*.9,.1+k*.34,.62,.58,.54,(1-k)*.4,0)}
    if(s.rev>.05){v.halo(CAR[0]+.5,F+.6,CAR[1]-2.2,.9,[1,.9,.7],s.rev);}
  },
  spots:[
    {id:'key',name:'Ignition key',at:[CAR[0]-.24,F+.72,CAR[1]-.25],r:.12,cam:{t:[2.9,.05,.2],yaw:-1.35,pitch:.2,dist:1.3},poke:(s,a)=>room.turnKey(s,a)},
    {id:'fan',name:'Box fan',at:s=>[FAN[0],F+.4,FAN[1]+s.fan],r:.32,poke:(s,a)=>room.pushFan(s,a)},
    {id:'tire',name:'Loose tire by the door',at:TIRE,r:.34,poke:(s,a)=>room.spinTire(s,a)},
    {id:'engine',name:'V8 without a hood',at:[CAR[0],F+.78,CAR[1]-1.1],r:.34,poke:(s,a)=>{a.sound.play('clunk',{pan:.6});a.say('Eight cylinders. Seven of them agree.')}},
    {id:'drawer',name:'Tool cabinet',at:[X1-.6,F+.5,2.3],r:.4,poke:(s,a)=>{s.open=s.open?0:1;a.sound.play('clunk',{pan:.6});a.say(s.open?'Every wrench except the one you need.':'Closed.')}},
    {id:'pump',name:'Old gas pump',at:[2.7,.2,Z-.35],r:.5,poke:(s,a)=>{a.sound.play('bell',{k:.5});a.say('It has been stuck on 8.88 since 1988.')}},
    {id:'radio',name:'Radio on the bench',at:[X0+.25,.23,-.27],r:.24,poke:(s,a)=>{a.sound.play('riff',{pan:-.6});a.say('Traffic report: one car, twice.')}},
    {id:'fridge',name:'Fridge',at:[-3.4,-.05,Z-.35],r:.5,poke:(s,a)=>{a.sound.play('knock',{pan:-.5});a.say('One lemon. One spark plug. Both labeled LUNCH.')}},
    {id:'hook',name:'Chain hoist',at:s=>[4.45,TOP-1.2,-.85],r:.3,poke:(s,a)=>{s.hookV+=1.6;a.sound.play('creak',{pan:.6})}}
  ],
  sound:{hum:[['bandpass',210,.7,.05],['lowpass',160,.5,.06]],now:[[9,26,s=>{const f=3600+Math.random()*900;for(let i=0;i<5;i++)s.far(f,{t:i*.055,d:.03,g:.012,pan:-.5,wet:.6})}],[26,60,s=>{s.far(420,{d:.12,g:.02,type:'square',cut:900,pan:.6,wet:1});s.far(400,{t:.2,d:.16,g:.02,type:'square',cut:900,pan:.6,wet:1})}]]},
  sky:`
  vec3 sky(vec3 d){
    float t=uP[1].y,y=max(d.y,0.);vec3 c=mix(vec3(.98,.34,.07),vec3(.66,.17,.11),smoothstep(0.,.17,y));c=mix(c,vec3(.24,.11,.24),smoothstep(.12,.42,y));c=mix(c,vec3(.055,.065,.19),smoothstep(.34,.95,y));
    vec3 s=normalize(vec3(-.32,.128,-1.));float m=max(dot(d,s),0.);c+=vec3(1.1,.42,.1)*pow(m,120.)*.7+vec3(.8,.28,.06)*pow(m,12.)*.3;c=mix(c,vec3(7.,3.4,1.),smoothstep(.9990,.9994,m));
    vec2 q=d.xz/(y+.16)*.6+vec2(t*.008,0.);float k=smoothstep(.46,.8,clouds(q*vec2(.8,2.6)));vec3 lit=mix(vec3(1.15,.3,.1),vec3(.34,.14,.25),smoothstep(.06,.42,y));c=mix(c,lit+vec3(.8,.28,.06)*pow(m,14.)*.6,k*.72*smoothstep(.015,.09,y));
    if(d.y<.05){float h=.018+.022*soft(vec2(d.x/-d.z*3.+4.,1.));if(d.z<0.&&d.y/-d.z<h)c=mix(vec3(.17,.075,.13),c,.25);}
    return c;
  }`
};
export {light};

function signs(g){
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},text=(t,x,y,size,c,al='left',f=FONT)=>{g.fillStyle=c;g.font=`${size}px ${f}`;g.textAlign=al;g.textBaseline='alphabetic';g.fillText(t,x,y)};g.clearRect(0,0,S,S);const r=random(8);
  // the round 88
  g.fillStyle='#c9571b';g.beginPath();g.arc(192,192,186,0,TAU);g.fill();g.fillStyle='#e9dcc0';g.beginPath();g.arc(192,192,168,0,TAU);g.fill();g.fillStyle='#1b2a30';g.beginPath();g.arc(192,192,156,0,TAU);g.fill();text('88',192,282,250,'#f0b458','center');g.globalCompositeOperation='destination-out';for(let i=0;i<60;i++){g.globalAlpha=.25+.4*r();g.fillRect(r()*384,r()*384,2+r()*14,1+r()*3)}g.globalCompositeOperation='source-over';g.globalAlpha=1;
  box(384,0,640,128,'#14191c');g.strokeStyle='#c9571b';g.lineWidth=6;g.strokeRect(392,8,624,112);text('GARAGE 88',704,98,104,'#ffb057','center');
  box(384,128,192,256,'#efe6cf');box(384,128,192,96,'#c9571b');text('AUGUST',480,192,54,'#fff4dc','center');for(let i=0;i<30;i++){const x=402+(i%7)*24,y=252+Math.floor(i/7)*27;text(String(i+1),x,y,18,i===7?'#c9571b':'#2b2320','left',TEXT);if(i<7){g.strokeStyle='#2b2320';g.lineWidth=2;g.beginPath();g.moveTo(x-2,y-14);g.lineTo(x+14,y+2);g.stroke()}}
  box(576,128,256,192,'#22485a');g.strokeStyle='#e9dcc0';g.lineWidth=3;for(let i=0;i<7;i++){g.beginPath();g.moveTo(576,150+i*26);g.bezierCurveTo(640,140+i*30,740,170+i*20,832,146+i*27);g.stroke()}g.strokeStyle='#ff9a3c';g.lineWidth=6;g.beginPath();g.moveTo(590,300);g.lineTo(650,250);g.lineTo(700,262);g.lineTo(806,146);g.stroke();text('SHORTCUT',704,228,34,'#ffd071','center');
  box(576,320,256,64,'#101416');['0','0','0','0','8'].forEach((n,i)=>{box(588+i*34,328,30,48,i===4?'#e9dcc0':'#2a3034');text(n,603+i*34,368,42,i===4?'#c0241c':'#f4ecd8','center')});text('MILES',764,340,17,'#ffb057','left',TEXT);text('all',764,356,15,'#f4ecd8','left',TEXT);text('sideways',764,372,15,'#f4ecd8','left',TEXT);
  box(832,128,192,128,'#e2cfa0');text('$88',928,204,84,'#a8231c','center');text('low miles!',928,238,28,'#2b2320','center',TEXT);
  text('88',192,680,330,'#d9a02b','center');g.globalCompositeOperation='destination-out';for(let i=0;i<160;i++){g.globalAlpha=.3+.6*r();g.fillRect(r()*384,384+r()*384,2+r()*26,1+r()*4)}g.globalCompositeOperation='source-over';g.globalAlpha=1;
  box(384,384,192,256,'#f4ecd8');text('GALLONS',480,424,34,'#2b2320','center');box(404,436,152,58,'#14191c');text('8.88',480,486,54,'#ffd071','center');text('PRICE',480,534,34,'#2b2320','center');box(404,546,152,58,'#14191c');text('8.88',480,596,54,'#7fe3c4','center');
  box(576,384,192,96,'#e9dcc0');g.strokeStyle='#7a3a24';g.lineWidth=2;for(let i=0;i<13;i++){g.beginPath();g.moveTo(588+i*13.5,392);g.lineTo(588+i*13.5,i%3?402:410);g.stroke()}text('88  92  96  100',672,436,24,'#7a3a24','center',TEXT);box(590,392,3,48,'#d8431c');g.fillStyle='#2b2320';for(const x of [606,738]){g.beginPath();g.arc(x,458,14,0,TAU);g.fill()}
  box(768,384,128,256,'#fff6cf');text('LUNCH',832,424,34,'#a8231c','center');['1 lemon','1 spark plug','(mine!)'].forEach((t,i)=>text(t,832,462+i*34,21,'#2b2320','center',TEXT));g.strokeStyle='#2b2320';g.lineWidth=3;g.beginPath();g.arc(832,590,24,0,TAU);g.stroke();g.beginPath();g.arc(832,594,12,.2,Math.PI-.2);g.stroke();
  box(896,384,64,256,'#fbf7ec');for(let i=0;i<15;i++)box(904,400+i*15,20+r()*28,4,'#8a8478');box(904,614,48,14,'#2b2320');box(384,640,320,96,'#fff0d0');text('OCTANE 88',544,712,76,'#b52a21','center');
}
