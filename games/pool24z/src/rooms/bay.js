// Bay Lights: a late-night hall above San Francisco Bay. Rain on tall windows, a street with cable car tracks, a bridge in the fog.
import {TAU,Q,clamp,mix} from '../math.js';
import {FONT,TEXT} from '../paint.js';
import {F,brass,steel,at,wall,reveal,bars,floor,ceiling,stool,chair,roundTable,booth,plant,bottles,bottle,glass,framed,poster,cueRack,pendant,sconce,radiator,neon,arcLine,book,person} from '../props.js';
import {light} from '../light/bay.js';

const X=5.3,Z=4.2,TOP=2.5,WIN=[[-4.5,-1.72],[-1.34,1.34],[1.72,4.5]],SILL=-.46,HEAD=1.98,ROAD=-1.02,CAR=-7.15,GO=26,SPEED=3.6,PILLARS=[-4.9,-1.53,4.9],HANG=[[-1.7,Z-1.1],[.55,Z-1.1],[-3.95,2.4]];
const BRIDGE={t:[.34,.42,-1.4],yaw:0,pitch:.04,dist:2.2},S=1024,uv=(x,y,w,h)=>[x/S,y/S,(x+w)/S,(y+h)/S];
const BOARD=uv(0,0,640,384),NIGHT=uv(640,0,384,80),SIX=uv(640,80,384,80),PIC1=uv(640,160,192,224),PIC2=uv(832,160,192,224),PIC3=uv(0,384,320,200),RULES=uv(320,384,240,320),CLOCK=uv(560,384,256,256),MENU=uv(816,384,208,256),TAG=uv(0,584,320,60);

function build(m){
  // floor, walls, ceiling
  m.use('#6a4226',{t:'planks',r:.36});floor(m,-X,X,-Z,Z,F,.2);
  const low='#17383a',up='#6d5844',brick='#7a4a36';
  // the window side
  m.in(()=>{m.use(brick,{t:'brick',r:.85});wall(m,-X,X,F,TOP,WIN.map(([a,b])=>[a,b,SILL,HEAD]),.3);m.use('#2c211a',{t:'wood',r:.5});for(const [a,b] of WIN){reveal(m,a,b,SILL,HEAD,.22);m.box((a+b)/2,SILL-.045,.07,b-a+.16,.045,.34,{bevel:.01});m.in(()=>{m.use('#14181d',{r:.45,m:.3});bars(m,a,b,SILL,HEAD,3,3)},0,0,-.13)}},0,0,-Z);
  for(const x of [-3.1,3.1])radiator(m,x,-Z+.02,0,1.75,'#8d8574',.165);for(const x of PILLARS)m.in(()=>sconce(m,x,.78),0,0,-Z);
  // green panels below, plaster above, on the other three sides
  const panels=(w,cut)=>{m.use(low,{r:.5});wall(m,-w,w,F,.28,[],.32);m.use(up,{t:'plaster',r:.9});wall(m,-w,w,.28,TOP,[],cut);m.use(low,{r:.42});m.box(0,F,.012,w*2,.14,.024,{skip:'-z-y-x+x'});m.box(0,.25,.02,w*2,.055,.04,{skip:'-z-x+x',bevel:.008});const n=Math.round(w*2/.78);for(let i=0;i<=n;i++)m.box(mix(-w,w,i/n),F+.14,.009,.075,.9,.018,{skip:'-z-y+y'})};
  m.in(()=>panels(Z,.3),X,0,0,0,-Math.PI/2);m.in(()=>panels(Z,.22),-X,0,0,0,Math.PI/2);m.in(()=>panels(X,.17),0,0,Z,0,Math.PI);
  bar(m);boards(m);seats(m);ledge(m);street(m);
}
// The bar on the right side
function bar(m){
  m.in(()=>{                                                             // now +z looks into the room, x runs along the wall
    m.use('#4a2615',{t:'wood',r:.3});m.box(-.55,F,.95,4.3,1.06,.5,{skip:'-y'});m.use('#2c150b',{t:'wood',r:.22});m.box(-.55,F+1.06,.95,4.44,.05,.66,{bevel:.016});m.use('#5b301a',{t:'wood',r:.35});for(let i=0;i<7;i++)m.box(-2.4+i*.617,F+.14,1.205,.5,.78,.02,{bevel:.008});
    brass(m);m.rod([-2.6,F+.2,1.34],[1.5,F+.2,1.34],.021,.021,{sides:8});for(let i=0;i<5;i++)m.rod([-2.4+i*.92,F+.2,1.2],[-2.4+i*.92,F+.2,1.34],.012,.012,{sides:6});
    // shelves with light under them, in front of a dark mirror
    m.use('#0d1416',{r:.08,m:.6});m.quad([-2.45,.2,.02],[1.35,.2,.02],[1.35,1.75,.02],[-2.45,1.75,.02]);m.use('#2c150b',{t:'wood',r:.3});m.box(-.55,F,.17,4.0,.94,.34);m.box(-2.52,F+.94,.13,.1,1.72,.26);m.box(1.42,F+.94,.13,.1,1.72,.26);m.box(-.55,1.8,.15,4.2,.14,.34,{bevel:.02});m.box(-.55,F+.94,.18,4.0,.03,.38);
    for(const y of [.62,1.14]){m.use('#8d6a48',{t:'wood',r:.3});m.box(-.55,y,.13,3.84,.028,.24);m.use('#ffca86',{r:.9,g:2.1});m.box(-.55,y-.012,.225,3.8,.01,.012)}m.use('#ffca86',{r:.9,g:2.1});m.box(-.55,1.788,.225,3.8,.01,.012);
    bottles(m,-2.35,1.25,.18,.14,3);bottles(m,-2.35,1.25,.65,.13,8);bottles(m,-2.35,1.25,1.17,.13,21,.105);
    // taps, glasses, till
    brass(m);m.lathe([[.05,.32],[.05,.34],[.028,.36],[.028,.62],[.036,.64]],{sides:14});m.rod([-.09,.6,.95],[.09,.6,.95],.022,.022,{sides:10});for(const x of [-.06,.06]){m.rod([x,.6,.95],[x,.55,1.02],.009,.009,{sides:6});m.use('#17383a',{r:.3});m.rod([x,.62,.95],[x,.78,.95],.012,.017,{sides:8});brass(m)}
    glass(m,-.9,.32,1.05);glass(m,-1.35,.32,1.12,{fill:'#7a1f16',r:.03,h:.085});glass(m,.62,.32,1.08,{h:.13,fill:'#c98a2a'});bottle(m,.74,.32,.95,1,'#23451f');m.use('#1c1512',{r:.4,m:.4});m.box(1.15,.32,.86,.34,.2,.3,{bevel:.02});m.in(()=>m.box(0,0,0,.3,.16,.03,{bevel:.01}),1.15,.5,.8,-.5);m.use('#7fe3c4',{r:.5,g:1.2});m.in(()=>m.quad([-.09,.05,.017],[.09,.05,.017],[.09,.12,.017],[-.09,.12,.017]),1.15,.5,.8,-.5);
    m.use('#ffffff',{t:'sign',r:.7});m.in(()=>m.quad([-.13,0,0],[.13,0,0],[.13,.3,0],[-.13,.3,0],{uv:MENU}),-2.25,.32,1.02,-.12,.1,0);
    // the sign above: an eight and a moon
    const e=.21;neon(m,[arcLine(2.72,1.09,.082,0,TAU,18),arcLine(2.72,.915,.1,0,TAU,18)],'#ffd9a0',{z:.07,g:2.8,r:.012});neon(m,[arcLine(2.72,.99,.29,.75,TAU-.75,28),arcLine(2.84,.99,.215,1.16,TAU-1.16,22)],'#5fe0d0',{z:.05,g:2.6,r:.012});
    word(m,'LATE',-2.05,1.96,e,'#ff8a70');
  },X-.001,0,0,0,-Math.PI/2);
  for(const z of [-1.55,-.62,.32,1.3,2.2])stool(m,X-1.78,z-.02,{ry:z});for(const z of [-1.25,.55,2.1])m.loose(()=>pendant(m,X-1.0,1.28,z,{up:TOP-1.28,shade:'#7a2a1c',g:2.6}));
}
const GLYPH={L:[[[0,1],[0,0],[.5,0]]],A:[[[0,0],[.28,1],[.56,0]],[[.1,.36],[.46,.36]]],T:[[[0,1],[.6,1]],[[.3,1],[.3,0]]],E:[[[.5,1],[0,1],[0,0],[.5,0]],[[0,.52],[.4,.52]]]};
function word(m,t,x,y,s,color){for(const c of t){neon(m,GLYPH[c].map(l=>l.map(([a,b])=>[a*s,b*s])),color,{x,y,z:.27,g:3,r:.012});x+=s*.82}}
// The chalkboard, the cues, the door and the clock on the left side
function boards(m){
  m.in(()=>{
    framed(m,-.25,.92,2.3,1.3,BOARD,{frame:q=>q.use('#5d3d22',{t:'wood',r:.4}),t:.07,d:.04});m.use('#5d3d22',{t:'wood',r:.4});m.box(-.25,.185,.07,2.3,.02,.1);m.use('#f4f1e6',{r:.9});m.rod([-.8,.212,.08],[-.73,.212,.085],.006,.006,{sides:6});m.rod([-.5,.212,.09],[-.45,.212,.07],.006,.006,{sides:6});m.use('#3d6f93',{r:.95});m.box(.3,.205,.08,.024,.024,.024);m.use('#8a5a3a',{r:.9});m.box(.55,.205,.08,.13,.03,.05,{bevel:.006});
    brass(m);m.rod([-.9,1.78,.02],[-.9,1.78,.24],.008,.008,{sides:6});m.rod([.4,1.78,.02],[.4,1.78,.24],.008,.008,{sides:6});m.use('#c9993f',{r:.3,m:1});m.rod([-1.05,1.76,.25],[.55,1.76,.25],.035,.035,{sides:10});m.use('#ffdca8',{r:.9,g:2.4});m.rod([-1.0,1.742,.236],[.5,1.742,.236],.024,.024,{sides:8});
    cueRack(m,2.05,.66,6);
    // the door to the stairs
    m.use('#2a1a10',{t:'wood',r:.4});m.box(-2.75,F,.03,1.1,2.24,.06,{skip:'-z-y'});m.use('#17383a',{r:.4});m.box(-2.75,F+.02,.05,.92,2.1,.05,{skip:'-z-y'});m.use('#0b1016',{r:.1});m.box(-2.75,.3,.078,.6,.72,.004);brass(m);m.ball(-2.4,.12,.11,.032);m.box(-2.4,.02,.078,.05,.22,.008);m.use('#7fe3c4',{r:.6,g:1.7});m.box(-2.75,1.55,.09,.44,.14,.05);
    m.in(()=>{m.use('#c9993f',{r:.3,m:1});m.lathe([[.24,0],[.25,.02],[.24,.045],[.215,.05]],{sides:28});},-1.86,1.55,0,Math.PI/2);poster(m,-1.86,1.55,.42,.42,CLOCK,{r:.4});
  },-X+.001,0,0,0,Math.PI/2);
  roundTable(m,-3.95,2.45,{});chair(m,-3.45,2.75,-2.1);chair(m,-4.3,1.9,.5);glass(m,-3.9,F+.72,2.5);glass(m,-4.08,F+.72,2.36,{fill:null});m.use('#e9dcc0',{r:.8});m.box(-3.82,F+.72,2.3,.1,.016,.07);
}
// Seats and pictures behind the camera side
function seats(m){
  m.in(()=>{
    booth(m,-.6,.06,0,4.4);booth(m,3.7,.06,0,1.9);framed(m,-2.1,1.05,.62,.72,PIC1);framed(m,-.95,1.1,.62,.72,PIC2);framed(m,.45,1.08,.94,.59,PIC3);framed(m,3.65,1.12,.6,.8,RULES);sconce(m,-2.85,1.05);sconce(m,1.45,1.05);sconce(m,2.55,1.05);
    // the jukebox
    at(m,-4.05,.42,0,()=>{m.use('#5b1f1a',{t:'wood',r:.25});m.box(0,0,0,.86,.72,.5,{bevel:.03});m.in(()=>{m.use('#5b1f1a',{t:'wood',r:.25});const o=arcLine(0,.72,.43,0,Math.PI,16);for(let i=0;i<16;i++)m.quad([o[i][0],o[i][1],-.25],[o[i+1][0],o[i+1][1],-.25],[o[i+1][0],o[i+1][1],.25],[o[i][0],o[i][1],.25]);m.use('#1a0d0c',{r:.3});const at0=m.count;m.vert(0,.72,.24,0,0,1);for(const [x,y] of o)m.vert(x,y,.24,0,0,1);for(let i=0;i<16;i++)m.face(at0,at0+1+i,at0+2+i)});
      for(const [r,c,g] of [[.4,'#ffb84d',2.2],[.335,'#5fe0d0',2],[.27,'#ff6a5a',1.9]]){m.use(c,{r:.5,g});m.tube([[r,.12,.27],...arcLine(0,.72,r,0,Math.PI,14).map(([x,y])=>[x,y,.27]),[-r,.12,.27]],.017,{sides:7})}m.use('#ffdfae',{r:.6,g:1.1});m.box(0,.5,.255,.42,.2,.012);m.use('#1a0d0c',{r:.6});for(let i=0;i<7;i++)m.box(0,.15+i*.045,.257,.42,.012,.02)},0);
  },0,0,Z-.001,0,Math.PI);
  for(const [x,z,s] of [[-1.7,Z-1.1,.3],[.55,Z-1.1,.3]]){roundTable(m,x,z,{r:s,h:.62});glass(m,x+.08,F+.62,z-.05)}for(const [x,z] of HANG)m.loose(()=>pendant(m,x,1.02,z,{up:TOP-1.02,shade:'#17383a',r:.2,g:2.8}));plant(m,X-.45,Z-.5,{h:1.5,seed:4,n:16});
}
// Things on the window sills, and the old streetcar bell
function ledge(m){
  const y=SILL,z=-Z+.07;plant(m,-4.15,z,{h:.5,y,n:9,seed:9,pot:'#3d6f93'});book(m,-3.55,y,z,.2,.03,.15,'#7a1f22',.2);book(m,-3.56,y+.03,z,.19,.026,.14,'#c9993f',-.1);book(m,-3.54,y+.056,z,.17,.03,.13,'#17383a',.35);bottle(m,-1.05,y,z,1,'#23451f');m.use('#f4ecd8',{r:.9});m.rod([-1.05,y+.25,z],[-1.05,y+.36,z],.011,.01,{sides:7});m.use('#ffd890',{r:.9,g:3.4});m.ball(-1.05,y+.385,z,.009,.022,.009,{sides:7});
  glass(m,.95,y,z,{h:.12});plant(m,4.1,z,{h:.62,y,n:11,seed:2,pot:'#c98f4e'});m.use('#2f74b8',{r:.95});m.box(2.2,y,z+.02,.026,.026,.026);
  // the bracket of the bell; the bell itself swings
  m.in(()=>{brass(m);m.box(0,.98,.012,.09,.2,.024,{bevel:.006});m.tube([[0,1.1,.02],[0,1.12,.14],[0,1.08,.22]],.011,{sides:8});m.use('#ffffff',{t:'sign',r:.6});m.quad([-.17,1.24,.01],[.17,1.24,.01],[.17,1.304,.01],[-.17,1.304,.01],{uv:TAG})},1.53,0,-Z);
}
// Outside: pavement, a lamp, a rail, the other side of the road
function street(m){
  m.use('#4a4d52',{t:'stone',r:.55});m.quad([-16,ROAD+.13,-Z-.25],[16,ROAD+.13,-Z-.25],[16,ROAD+.13,-5.15],[-16,ROAD+.13,-5.15],{cut:.8,turn:true});m.use('#6b6f74',{r:.7});m.box(0,ROAD,-5.2,32,.13,.12,{skip:'-z-y'});m.box(0,ROAD,-10.6,32,.13,.12,{skip:'-z-y'});m.use('#3b3e43',{t:'stone',r:.6});m.quad([-20,ROAD+.13,-10.6],[20,ROAD+.13,-10.6],[20,ROAD+.13,-12.2],[-20,ROAD+.13,-12.2],{cut:1.6});
  m.use('#20252b',{r:.5,m:.5});for(let i=-13;i<=13;i++)m.rod([i*1.4,ROAD+.13,-12],[i*1.4,ROAD+1.05,-12],.02,.02,{sides:5,caps:false});for(const y of [1.05,.62])m.rod([-19,ROAD+y,-12],[19,ROAD+y,-12],.024,.024,{sides:5});
  for(const x of [-7.6,-.05,7.4]){m.in(()=>{m.use('#1b2226',{r:.5,m:.4});m.lathe([[.1,ROAD+.13],[.1,ROAD+.3],[.045,ROAD+.42],[.034,ROAD+3.3],[.06,ROAD+3.34]],{sides:8});m.use('#ffd9a0',{r:.8,g:3.6});m.lathe([[.06,ROAD+3.35],[.13,ROAD+3.5],[.14,ROAD+3.64],[.08,ROAD+3.72]],{sides:10});m.use('#1b2226',{r:.5,m:.4});m.lathe([[.15,ROAD+3.71],[.06,ROAD+3.8],[0,ROAD+3.84]],{sides:10})},x,0,-10.95)}
  // a fire hydrant and a mailbox, because every street has one
  at(m,-3.6,-4.82,0,()=>{m.use('#a5302a',{r:.5});m.lathe([[.11,0],[.11,.05],[.08,.07],[.08,.42],[.1,.44],[.1,.47],[.06,.56],[.02,.6]],{sides:10});m.rod([-.13,.32,0],[.13,.32,0],.04,.04,{sides:8})},ROAD+.13);
}
function top(m){
  m.use('#4b3a2c',{t:'plaster',r:.95});ceiling(m,-X,X,-Z,Z,TOP);m.use('#2a1c12',{t:'wood',r:.6});for(const x of [-3.5,-1.2,1.2,3.5])m.box(x,TOP-.2,0,.18,.2,Z*2,{skip:'+y-z+z'});m.box(0,TOP-.12,-Z+.08,X*2,.12,.16,{skip:'+y'});m.box(0,TOP-.12,Z-.08,X*2,.12,.16,{skip:'+y'});
  m.loose(()=>{steel(m,{r:.5});m.rod([-X,TOP-.36,2.7],[X,TOP-.36,2.7],.15,.15,{sides:14,caps:false});for(const x of [-3,0,3])m.ring(x,TOP-.36,2.7,.155,.012,{rz:Math.PI/2,sides:14,tube:5})});m.loose(()=>m.in(()=>{brass(m);m.lathe([[.0,TOP-.52],[.05,TOP-.5],[.06,TOP-.44],[.02,TOP-.4],[.018,TOP]],{sides:10})},-3.95,0,.9),'fan',[[-4.57,TOP-.5,.28],[-3.33,TOP-.4,1.52]]);
}

// ── things that move ──
function carMesh(m){                                                      // 6 meters long, wheels at y=0
  const red='#7a1f22',cream='#d9c79a',L=2.95,W=1.05;m.use('#101214',{r:.8});m.box(0,.16,0,5.2,.26,1.5);for(const x of [-1.75,1.75])for(const z of [-.62,.62])m.in(()=>m.rod([0,0,-.05],[0,0,.05],.24,.24,{sides:14}),x,.24,z);
  m.use(red,{r:.35});m.box(0,.42,0,L*2,.62,W*2,{bevel:.04});brass(m);for(const z of [-W,W])m.box(0,.72,z,L*2-.12,.018,.012);m.use(cream,{r:.45});m.box(0,1.02,0,L*2,.1,W*2+.02,{bevel:.012});
  m.use('#2c150b',{t:'wood',r:.4});m.box(0,.46,0,L*2+.5,.05,W*2+.1);
  m.use('#ffc27a',{r:.9,g:1.15});m.quad([-1.7,1.12,.1],[L-.1,1.12,.1],[L-.1,2.06,.1],[-1.7,2.06,.1]);m.quad([L-.1,1.12,-.1],[-1.7,1.12,-.1],[-1.7,2.06,-.1],[L-.1,2.06,-.1]);
  m.use(cream,{r:.45});for(let i=0;i<=6;i++)for(const z of [-W+.03,W-.03])m.box(mix(-1.7,L-.05,i/6),1.12,z,.07,.98,.06);for(const x of [-L+.05,-2.3])for(const z of [-W+.06,W-.06])m.box(x,1.12,z,.05,.98,.05);
  for(const [x,c] of [[-.9,'#2b2f45'],[.2,'#4a2a2a'],[1.3,'#253c33'],[2.2,'#3a3320']]){m.use(c,{r:.9});m.lathe([[.16,1.1],[.19,1.42],[.1,1.52],[.05,1.55]].map(([r,y])=>[r,y]),{sides:8});m.in(()=>{m.use(c,{r:.9});m.lathe([[.17,1.1],[.2,1.4],[.08,1.54]],{sides:8});m.use('#1f1712',{r:.9});m.ball(0,1.68,0,.095,.12,.1,{sides:8})},x,0,.52)}
  m.use(red,{r:.35});m.box(0,2.1,0,L*2+.3,.12,W*2+.16,{bevel:.03});m.use('#3b2417',{r:.6});m.slab([[-L-.12,-W-.05],[L+.12,-W-.05],[L+.12,W+.05],[-L-.12,W+.05]],2.22,2.4,.16);m.use(cream,{r:.5});m.box(.2,2.38,0,4.6,.2,1.1,{bevel:.04});m.use('#ffc27a',{r:.9,g:.9});for(const z of [-.553,.553])for(let i=0;i<7;i++)m.box(-1.75+i*.65,2.43,z,.42,.09,.004);
  brass(m);m.ball(-L-.12,1.2,0,.12);m.use('#fff0cc',{r:.9,g:4});m.in(()=>m.lathe([[0,.13],[.1,.13]].reverse(),{sides:12}),-L-.12,1.2,0,0,0,Math.PI/2);m.box(-L-.02,2.24,0,.06,.1,.16);m.use('#ff4a30',{r:.9,g:2});m.box(L+.01,.7,.7,.04,.1,.1);
  // the one who drives, on the open platform in front
  person(m,-2.42,.5,.45,-Math.PI/2,{coat:'#1e2a44',cap:'#101a30',arm:.7});steel(m);m.rod([-2.72,.5,.35],[-2.72,1.55,.3],.018,.014,{sides:6});brass(m);m.in(()=>m.lathe([[.1,2.6],[.095,2.66],[.05,2.73],[0,2.74]],{sides:12}),-2.3,0,0);
}
const plate=(at,g)=>m=>{m.use('#2c150b',{r:.5});m.box(.55,2.6,.6,1.98,.38,.05,{bevel:.01});m.use('#ffffff',{t:'sign',r:.5,g});m.quad([-.4,2.63,.63],[1.5,2.63,.63],[1.5,2.95,.63],[-.4,2.95,.63],{uv:at})};
const BELL=m=>{m.use('#e0ab4a',{r:.34,m:.72});m.lathe([[.115,-.17],[.118,-.155],[.09,-.1],[.074,-.045],[.045,-.012],[0,0]],{sides:22});m.use('#6b4a18',{r:.4,m:1});m.lathe([[0,-.006],[.07,-.05],[.11,-.165]],{sides:16});m.ball(0,-.17,0,.022);m.use('#e9dcc0',{r:.9});m.rod([0,-.18,0],[0,-.5,0],.006,.006,{sides:5});m.use('#b9202b',{r:.8});m.ball(0,-.52,0,.02,.032,.02)};

export const room={
  id:'bay',style:{wood:'#5f3520',layer:'wood',rough:.36,trim:'#c9993f',body:'#321b10',legs:'turned'},
  lamp:{kind:'glass',up:1.55},
  hatch:{y:TOP,cut:.21,kind:'wood',color:'#6b3f22'},
  look:{exposure:1.12,up:[.15,.13,.125],down:[.085,.06,.045],env:1,fog:[.012,.02,.03,.012],lamp:[1,.86,.66],box:[[-X,F,-Z],[X,TOP,Z]],walls:[[-X+.35,F+.2,-Z+.35],[X-.35,TOP-.37,Z-.3],[-X+.35,-Z+.35,4.15,3.35]],key:{d:[0,.3,-1],c:[.02,.035,.06]}},
  lights:[...[-1.25,.55,2.1].map(z=>({p:[X-1,1.29,z],r:.05,c:[2.4,1.6,.92],n:[0,-1,0],wide:.6})),...HANG.map(([x,z])=>({p:[x,1.03,z],r:.06,c:[2.2,1.5,.86],n:[0,-1,0],wide:.6})),{p:[X-.3,.6,-1.9],to:[X-.3,.6,1.85],r:.02,c:[1.8,1.1,.52]},{p:[X-.3,1.7,-1.9],to:[X-.3,1.7,1.85],r:.02,c:[1.5,.92,.44]},{p:[-X+.3,1.68,-1],to:[-X+.3,1.68,.55],r:.03,c:[1.5,1.04,.6],n:[-.45,-1,0]},
    ...[2.85,-1.45,-2.55].map(x=>({p:[x,1.16,Z-.27],r:.05,c:[.8,.52,.27]})),...PILLARS.map(x=>({p:[x,.89,-Z+.27],r:.05,c:[.75,.48,.25]})),{p:[X-.32,1.0,2.72],r:.16,c:[.16,.6,.54]},{p:[X-.42,2.12,-1.7],r:.14,c:[.8,.3,.2]},{p:[0,2.1,-1.6],r:.5,c:[.5,.4,.34]},{p:[4.05,F+.95,Z-.75],r:.2,c:[.5,.3,.14]},{p:[-X+.2,1.62,2.75],r:.08,c:[.05,.2,.16]},{p:[-1.05,SILL+.4,-Z+.1],r:.02,c:[.12,.07,.03]},
    ...[-7.6,-.05,7.4].map(x=>({p:[x,ROAD+3.5,-10.95],r:.14,c:[7,4.6,2.4]})),{p:[-3,3.2,-5.2],r:.3,c:[.8,1.1,1.5]},{p:[3.2,3.2,-5.2],r:.3,c:[.8,1.1,1.5]}],
  air:d=>{const h=Math.max(0,1-Math.abs(d[1])*2.6);return d[2]<.2?[.035+.05*h,.055+.07*h,.095+.1*h]:[.02,.03,.05]},
  halos:[...[-1.25,.55,2.1].map(z=>[X-1,1.31,z,.34,[1,.72,.42],.5]),...HANG.map(([x,z])=>[x,1.05,z,.36,[1,.72,.42],.5]),...[2.85,-1.45,-2.55].map(x=>[x,1.15,Z-.1,.4,[1,.66,.34],.55]),...PILLARS.map(x=>[x,.88,-Z+.1,.4,[1,.66,.34],.5]),
    ...[-7.6,-.05,7.4].flatMap(x=>[[x,ROAD+3.55,-10.95,1.9,[1,.7,.38],.75],[x,ROAD+3.55,-10.95,.5,[1,.9,.7],.8]]),[X-.08,.99,2.72,.85,[.25,.9,.82],.5],[X-.3,2.06,-1.7,.8,[1,.4,.3],.42],[4.05,.1,Z-.75,.75,[1,.6,.34],.4],[-X+.12,1.62,2.75,.4,[.35,1,.8],.4],[-1.05,SILL+.385,-Z+.07,.17,[1,.72,.36],.8]],
  build,top,signSize:S,signs,
  props:{car:carMesh,night:plate(NIGHT,1),six:plate(SIX,1.7),bell:BELL,
    fan:m=>{m.use('#3b2417',{t:'wood',r:.4});for(let i=0;i<4;i++)m.in(()=>m.box(.36,0,0,.5,.012,.12,{bevel:.004}),0,0,0,.12,i*Math.PI/2);brass(m);m.lathe([[0,-.05],[.07,-.04],[.08,.03],[.03,.06]],{sides:12})}},
  state:()=>({x:-GO-6,go:1,wait:3,stop:0,ring:9,six:false,taps:[],a:0,b:0,riff:9,t:0}),
  // The car comes along about every half minute. It stops when somebody rings at the right moment.
  live(dt,s,app){
    s.t+=dt;s.ring+=dt;s.riff+=dt;s.a=Math.max(0,s.a-dt*1.6);s.b=Math.max(0,s.b-dt*1.6);const snd=app.sound;
    if(s.wait>0){s.wait-=dt;if(s.wait<=0){s.x=-GO;s.six=false;s.bells=0}}
    else{const v=SPEED*(s.stop>0?0:1);s.v=mix(s.v??v,v,1-Math.exp(-(v?1.2:3.2)*dt));s.x+=s.v*dt;if(s.stop>0){s.stop-=dt;if(s.stop<=0)snd.play('tram',{k:.7})}if(!s.bells&&s.x>-9){s.bells=1;snd.far(1244,{d:.6,g:.05,pan:-.6,wet:.8});snd.far(1244,{t:.26,d:.6,g:.05,pan:-.6,wet:.8})}if(s.x>GO){s.wait=16+Math.random()*12;s.six=false}}
    const p=app.view.params;p[0]=s.x;p[1]=s.wait>0?0:1;p[2]=s.a;p[3]=s.b;p[4]=s.riff;p[5]=s.t;
  },
  ringBell(s,app){
    if(s.ring<.5)return;s.ring=0;app.sound.play('tram',{pan:.2,say:'The streetcar bell rings'});const seen=s.wait<=0&&Math.abs(s.x)<6.4;if(seen&&!s.six){s.stop=5.5;s.six=true;setTimeout(()=>app.sound.play('squeak'),260);app.found(7,{wait:1.1})}else if(s.wait>5)s.wait=1.5;
  },
  tower(s,app,k){app.sound.play('bell',{f:k?880:660,k:.5,pan:k?.4:-.4,say:k?'The right tower lights up':'The left tower lights up'});if(k)s.b=1;else s.a=1;s.taps=[...s.taps,k].slice(-3);if(s.taps.join('')==='010'){s.taps=[];s.riff=-.35;setTimeout(()=>app.sound.play('riff',{say:'The bridge plays four notes'}),350);app.found(8,{wait:1.4})}},
  draw(v,photo,s){
    if(photo)return;if(!(s.wait>0)&&Math.abs(s.x)<GO+4){const y=ROAD+.02+Math.sin(s.t*9)*.004;v.prop('car',s.x,y,CAR);v.halo(s.x-3.1,y+1.2,CAR,1.5,[1,.88,.66],.7);v.halo(s.x+.5,y+1.6,CAR+.9,2.6,[1,.62,.3],.22);v.prop(s.six?'six':'night',s.x,y,CAR)}
    const r=s.ring<3?Math.sin(s.ring*13)*Math.exp(-s.ring*1.7)*.75:0;v.prop('bell',1.53,1.075,-Z+.22,Q.axis(0,0,1,r));if(v.seen('fan')>.5)v.prop('fan',-3.95,TOP-.46,.9,Q.axis(0,1,0,s.t*1.3));
  },
  spots:[
    {id:'bell',name:'Streetcar bell',at:[1.53,.95,-Z+.22],r:.24,poke:(s,a)=>room.ringBell(s,a)},
    {id:'left',name:'Bridge, left tower',at:[-60,13,-200],r:14,cam:BRIDGE,poke:(s,a)=>room.tower(s,a,0)},
    {id:'right',name:'Bridge, right tower',at:[33.6,13,-200],r:14,cam:BRIDGE,poke:(s,a)=>room.tower(s,a,1)},
    {id:'board',name:'Chalkboard',at:[-X,.92,.25],r:.7,poke:(s,a)=>{a.sound.play('tap');a.say('House record: 8 balls in 8 shots, by a player called 8.')}},
    {id:'jukebox',name:'Jukebox',at:[4.05,-.1,Z-.45],r:.45,poke:(s,a)=>{a.sound.play('riff');a.say('It only knows this one song.')}},
    {id:'cues',name:'House cues',at:[-X,.7,-2.05],r:.5,poke:(s,a)=>{a.sound.play('bones',{k:.5});a.say('All straight. Well, all the same shape.')}},
    {id:'hydrant',name:'Fire hydrant outside',at:[-3.6,-.55,-4.82],r:.3,poke:(s,a)=>{a.sound.play('clunk');a.say('It has seen every race on this street.')}}
  ],
  sound:{hum:[['lowpass',420,.5,.12],['bandpass',5200,.4,.035]],now:[[14,34,s=>{s.far(1244,{d:.7,g:.022,pan:.5,wet:1});s.far(1244,{t:.3,d:.7,g:.022,pan:.5,wet:1})}],[40,80,s=>{s.far(98,{d:2.6,g:.05,type:'sawtooth',cut:240,a:.5,wet:1});s.far(73,{t:.1,d:2.8,g:.05,type:'sawtooth',cut:200,a:.5,wet:1})}],[7,18,s=>s.farHiss(2400,{d:.06,g:.05,q:3,pan:-.4})]]},
  // Night over the bay: hills with lights, the bridge, fog that drifts through it
  sky:`
  float tower(vec2 q,float x){float d=abs(q.x-x);return (smoothstep(.0042,.0028,abs(d-.0105))+smoothstep(.0026,.0012,min(min(abs(q.y-.126),abs(q.y-.092)),min(abs(q.y-.06),abs(q.y-.033))))*step(d,.0125))*step(q.y,.129)*step(-.012,q.y);}
  vec3 lights(vec2 q,float up){                                                // everything that shines on the bridge: q = sideways, up
    float t=uP[1].y,r=uP[1].x;vec3 c=vec3(0);float A=-.3,B=.168,x=q.x;
    float s=clamp((x-A)/(B-A),0.,1.),cable=x<A?mix(.125,.0,clamp((A-x)/.42,0.,1.)):x>B?mix(.125,.0,clamp((x-B)/.5,0.,1.)):.018+.107*pow(abs(s*2.-1.),2.);
    float k=smoothstep(.0035,.0012,length(vec2((fract(x*78.)-.5)/78.,q.y-cable)));c+=vec3(1.,.82,.5)*k*1.3*step(-.72,x)*step(x,.68);
    float k2=smoothstep(.0028,.0009,length(vec2((fract(x*52.)-.5)/52.,q.y-.0125)));c+=vec3(1.,.66,.32)*k2*step(-1.2,x)*step(x,1.2)*1.1;
    for(int i=0;i<2;i++){float X=i==0?A:B,on=i==0?uP[0].z:uP[0].w,g=exp(-pow(abs(x-X)*62.,2.))*step(q.y,.13)*step(-.004,q.y);c+=vec3(1.,.45,.2)*g*.16+vec3(.5,1.,.95)*g*on*1.6+vec3(1.,.12,.08)*smoothstep(.005,.001,length(q-vec2(X,.135)))*(1.2+.8*sin(t*2.6+float(i)));}
    if(r>0.&&r<2.6){float n=floor(r/.17),pos=mix(A,B,clamp(n/3.,0.,1.));float f=exp(-r*.9);c+=vec3(.45,1.,.92)*exp(-pow((x-pos)*13.,2.))*f*1.6*step(q.y,.13)*step(-.01,q.y);c+=vec3(.45,1.,.92)*k*f*3.;}
    return c;
  }
  vec3 sky(vec3 d){
    float t=uP[1].y;vec3 night=mix(vec3(.022,.036,.062),vec3(.006,.011,.024),smoothstep(0.,.5,d.y));if(d.z>-.05)return night*.7;
    vec2 q=vec2(d.x/-d.z,d.y/-d.z);float fog=clouds(vec2(q.x*2.2+t*.012,q.y*7.-t*.006)),low=exp(-abs(q.y-.02)*16.);vec3 c=night+vec3(.05,.045,.045)*exp(-max(q.y,0.)*7.);
    if(q.y>-.004){
      float hill=.03+.028*soft(vec2(q.x*2.2+9.,1.))+.012*soft(vec2(q.x*9.,4.));vec2 g=vec2(q.x*110.,q.y*150.);float on=step(.86,hash(floor(g)))*smoothstep(.45,.1,length(fract(g)-.5));
      if(q.y<hill){c=mix(vec3(.010,.014,.024),c,.35);c+=mix(vec3(1.,.72,.4),vec3(.7,.85,1.),hash(floor(g)+3.))*on*.75*smoothstep(hill,hill*.3,q.y);}
      float b=tower(q,-.3)+tower(q,.168);c=mix(c,vec3(.16,.06,.035),clamp(b,0.,1.));c+=lights(q,0.);
      c=mix(c,vec3(.075,.085,.105),clamp((fog-.42)*2.4,0.,1.)*smoothstep(.16,.0,q.y)*.78);
      float m=length(q-vec2(.62,.42));c+=vec3(.9,.92,.85)*smoothstep(.034,.032,m)*.8+vec3(.35,.4,.45)*exp(-m*9.)*.5;
    }else{                                                                       // water: everything again, upside down and pulled apart by the waves
      float y=-q.y,w=(soft(vec2(q.x*30.,y*260.-t*1.3))-.5)*.022*(1.+y*20.);c=mix(vec3(.012,.022,.036),vec3(.05,.055,.065),exp(-y*30.));
      float rip=soft(vec2(q.x*24.+w*30.,y*420./(1.+y*22.)-t*1.2)),st=smoothstep(.5,.06,abs(fract((q.x+w*.5)*39.)-.5)),st2=smoothstep(.5,.1,abs(fract((q.x+w*.5)*17.+.3)-.5));c+=(vec3(1.,.7,.4)*st*exp(-y*24.)*.55+vec3(.75,.85,1.)*st2*exp(-y*40.)*.25)*(.12+.88*rip*rip)*step(abs(q.x),1.4);
      for(int i=0;i<2;i++){float X=i==0?-.3:.168,on=i==0?uP[0].z:uP[0].w;c+=(vec3(1.,.4,.15)*.3+vec3(.5,1.,.95)*on*1.2)*exp(-pow((q.x-X+w)*50.,2.))*exp(-y*8.)*(.3+.7*rip);}
      if(uP[1].x>0.&&uP[1].x<2.6){float f=exp(-uP[1].x*.9),pos=mix(-.3,.168,clamp(floor(uP[1].x/.17)/3.,0.,1.));c+=vec3(.45,1.,.92)*f*(exp(-pow((q.x-pos+w)*12.,2.))*1.5+st*.7*step(-.5,q.x)*step(q.x,.4))*exp(-y*9.)*(.35+.65*rip);}
      c+=vec3(.9,.92,.85)*exp(-pow((q.x-.62+w)*24.,2.))*.2*(.2+.8*rip);
      c=mix(c,vec3(.075,.085,.105),low*clamp((fog-.35)*1.6,0.,.7));
    }
    return c;
  }`,
  panes:[
    // the wet road: it mirrors the lamps, the bay and the lit windows of the passing car
    {glsl:`
    vec4 pane(vec2 uv,vec3 p,vec3 v){
      float t=uP[1].y,a=soft(p.xz*vec2(2.1,3.)),b=soft(p.xz*vec2(7.,9.)+5.),wet=smoothstep(.3,.62,a);vec3 n=normalize(vec3((b-.5)*mix(.16,.03,wet)+(soft(p.xz*21.)-.5)*.03,1.,(soft(p.xz*vec2(8.,6.)+20.)-.5)*mix(.22,.05,wet))),r=reflect(-v,n);
      vec3 c=vec3(.012,.014,.018)*(.6+.8*b);float f=mix(.10,.42,wet)*(.35+.65*pow(1.-max(dot(n,v),0.),3.));vec3 m=vec3(.02,.03,.048);
      for(int i=0;i<3;i++){vec3 L=vec3(i==0?-7.6:i==1?-.05:7.4,2.5,-10.95)-p;float dl=length(L);L/=dl;c+=vec3(.05,.035,.018)*40./(dl*dl*dl)*.35;m+=vec3(3.4,2.3,1.2)*exp(-pow((r.x/-r.z-L.x/-L.z)*(5.+20.*wet),2.)-pow((r.y-L.y)*3.2,2.));}
      if(uP[0].y>.5){float z=-7.15+(p.z>-7.15?1.06:-1.06),k=(z-p.z)/r.z;if(k>0.){vec3 h=p+r*k;float x=h.x-uP[0].x,y=h.y+1.0;float in1=step(abs(x),2.95)*smoothstep(1.02,1.16,y)*smoothstep(2.12,2.04,y),w=smoothstep(.0,.12,abs(fract((x+1.7)/.775)-.5)-.04);m=mix(m,vec3(.05,.012,.012),step(abs(x),3.)*step(y,2.6)*step(.1,y));m+=vec3(1.7,1.05,.5)*in1*(.35+.65*w)*step(-1.7,x);}
        float dx=max(0.,abs(p.x-uP[0].x)-2.6),dz=max(0.,abs(p.z+7.15)-1.);c+=vec3(.10,.06,.028)*exp(-dx*1.1-dz*.9);vec2 hl=p.xz-vec2(uP[0].x+3.1,-7.15);c+=vec3(.16,.13,.08)*exp(-abs(hl.y)*1.3-max(hl.x,0.)*.4)*step(0.,hl.x);}
      c+=m*f;for(int i=0;i<4;i++){float z=i==0?-6.62:i==1?-7.68:i==2?-8.77:-9.83,e=smoothstep(.045,.03,abs(p.z-z));c=mix(c,vec3(.05,.055,.06)+m*.55,e);}
      c=mix(c,vec3(.006),smoothstep(.03,.02,abs(p.z+7.15))+smoothstep(.03,.02,abs(p.z+9.3)));return vec4(c,1.);
    }`,build:m=>{m.use('#101318');m.quad([-24,ROAD,-5.2],[24,ROAD,-5.2],[24,ROAD,-10.6],[-24,ROAD,-10.6],{cut:60})}},
    // rain on the glass
    {glsl:`
    vec3 drop(vec2 u,float s,float t){vec2 g=u*s,i=floor(g);float h=hash(i),h2=hash(i+7.);vec2 c=vec2(.25+.5*h,.25+.5*h2),q=fract(g)-c;float r=.09+.22*hash(i+3.);float d=length(q*vec2(1.,.8))/r;return vec3(q/r,smoothstep(1.,.72,d)*step(.42,h2));}
    vec4 pane(vec2 uv,vec3 p,vec3 v){
      float t=uP[1].y;vec3 n=vec3(0,0,1),r=reflect(-v,n);float nv=abs(v.z),fr=.04+.8*pow(1.-nv,5.);vec4 o=vec4(env(r,.02)*fr+LampC.rgb*lampSeen(p,r,.006)*1.1,fr*.6);
      vec3 a=drop(p.xy,13.,t),b=KeyD.w>.5?drop(p.xy+vec2(.31,.17),27.,t):vec3(0);float col=floor(p.x*9.),sp=.10+.25*hash(vec2(col,2.)),y=fract(p.y*.55+t*sp*.4+hash(vec2(col,5.))),x=(fract(p.x*9.)-.5)+.16*sin(p.y*9.+col);float run=smoothstep(.13,.05,abs(x))*smoothstep(.0,.02,y)*smoothstep(.45,.0,y)*step(.55,hash(vec2(col,9.)));
      vec3 warm=vec3(1.,.72,.42),cold=vec3(.3,.42,.6);for(int i=0;i<2;i++){vec3 q=i==0?a:b;float hi=smoothstep(.45,.0,length(q.xy-vec2(-.25,.38))),low=smoothstep(-.1,-.8,q.y);vec3 c=cold*(.05+.32*low)+warm*hi*.9;o.rgb=mix(o.rgb,c*.55,q.z*.6);o.a=mix(o.a,.42,q.z);}
      o.rgb=mix(o.rgb,cold*.13+warm*.12*smoothstep(.06,.0,y),run*.6);o.a=mix(o.a,.35,run*.7);return o;
    }`,build:m=>{m.use('#ffffff');for(const [a,b] of WIN)m.quad([a,SILL,-Z-.13],[b,SILL,-Z-.13],[b,HEAD,-Z-.13],[a,HEAD,-Z-.13],{cut:9})}}
  ]
};
export {light};

function signs(g){
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},text=(t,x,y,size,c,al='left',f=FONT)=>{g.fillStyle=c;g.font=`${size}px ${f}`;g.textAlign=al;g.textBaseline='alphabetic';g.fillText(t,x,y)};g.clearRect(0,0,S,S);
  // chalkboard
  box(0,0,640,384,'#1d2b25');for(let i=0;i<90;i++){g.globalAlpha=.03+.05*((i*37%11)/11);g.strokeStyle='#dfe9df';g.lineWidth=8+(i*13%23);g.beginPath();const x=(i*97)%640,y=(i*53)%384;g.moveTo(x,y);g.quadraticCurveTo(x+60,y-24,x+130,y+10);g.stroke()}g.globalAlpha=1;
  const c='#e6efe4';text('TONIGHT',34,62,46,c);text('RAIN, MOSTLY',606,60,30,'#8fd6c6','right');g.strokeStyle=c;g.lineWidth=3;g.beginPath();g.moveTo(34,78);g.lineTo(604,82);g.stroke();
  const tally=(n,x,y)=>{g.strokeStyle=c;g.lineWidth=4;g.lineCap='round';for(let i=0;i<n;i++){const k=Math.floor(i/5),j=i%5,X=x+k*66;g.beginPath();if(j<4){g.moveTo(X+j*12,y-26+(i*7%4));g.lineTo(X+j*12+(i%3)-1,y)}else{g.moveTo(X-8,y-6);g.lineTo(X+46,y-22)}g.stroke()}};
  [['MARGE',13],['OTIS',9],['THE NEW ONE',4],['YOU',1]].forEach(([n,k],i)=>{text(n,36,128+i*50,32,i===3?'#f0c878':c);tally(k,266,128+i*50)});text('FASTEST RACK  8 MIN 08',36,340,28,'#f0c878');text('LOSER BUYS SOUP',604,340,28,'#ff9f86','right');
  // where the car goes
  box(640,0,384,80,'#0c0f14');text('NIGHT LOOP',832,59,56,'#ffd071','center');box(640,80,384,80,'#0c0f14');text('POCKET 6.',832,139,60,'#7ff5dd','center');
  // pictures: a ship, a hill, the bridge
  box(640,160,192,224,'#d9c7a0');box(640,300,192,84,'#2d4b5a');g.fillStyle='#7a1f22';g.beginPath();g.moveTo(668,296);g.lineTo(804,296);g.lineTo(784,330);g.lineTo(690,330);g.fill();g.fillStyle='#f4ecd8';g.beginPath();g.moveTo(732,190);g.lineTo(732,290);g.lineTo(672,290);g.fill();g.beginPath();g.moveTo(740,206);g.lineTo(740,290);g.lineTo(796,290);g.fill();
  box(832,160,192,224,'#e6b26a');g.fillStyle='#c4622d';g.beginPath();g.arc(928,250,36,0,TAU);g.fill();g.fillStyle='#3f5e4a';g.beginPath();g.moveTo(832,330);g.quadraticCurveTo(900,240,1024,320);g.lineTo(1024,384);g.lineTo(832,384);g.fill();g.fillStyle='#24392e';g.beginPath();g.moveTo(832,360);g.quadraticCurveTo(950,300,1024,356);g.lineTo(1024,384);g.lineTo(832,384);g.fill();
  box(0,384,320,200,'#24435c');box(0,520,320,64,'#15303f');g.strokeStyle='#c4492d';g.lineWidth=7;for(const x of [90,232]){g.beginPath();g.moveTo(x-9,540);g.lineTo(x-9,420);g.moveTo(x+9,540);g.lineTo(x+9,420);g.stroke()}g.lineWidth=3;g.beginPath();g.moveTo(0,470);g.quadraticCurveTo(50,500,90,424);g.quadraticCurveTo(160,560,232,424);g.quadraticCurveTo(270,500,320,480);g.stroke();g.lineWidth=5;g.beginPath();g.moveTo(0,522);g.lineTo(320,522);g.stroke();
  box(320,384,240,320,'#efe6cf');text('HOUSE RULES',440,430,34,'#5b1f1a','center');['Chalk first.','Then talk.','No sitting on','the table.','Rain is not','an excuse.'].forEach((t,i)=>text(t,440,478+i*36,25,'#2b2320','center',TEXT));
  g.save();g.translate(688,512);g.fillStyle='#f4ecd8';g.beginPath();g.arc(0,0,126,0,TAU);g.fill();g.strokeStyle='#1a1512';for(let i=0;i<12;i++){g.lineWidth=i%3?5:10;g.beginPath();g.moveTo(0,-114);g.lineTo(0,i%3?-100:-92);g.stroke();g.rotate(TAU/12)}g.lineCap='round';g.lineWidth=11;g.beginPath();g.moveTo(0,0);g.lineTo(-46,-52);g.stroke();g.lineWidth=7;g.beginPath();g.moveTo(0,0);g.lineTo(0,-94);g.stroke();g.restore();
  box(816,384,208,256,'#17383a');text('SOUP',920,440,52,'#f0c878','center');['tomato','also tomato','coffee, brave'].forEach((t,i)=>text(t,920,494+i*40,26,'#f4ecd8','center',TEXT));box(0,584,320,60,'#c9993f');text('RING FOR CABLE CAR',160,626,34,'#1a1206','center');
}
