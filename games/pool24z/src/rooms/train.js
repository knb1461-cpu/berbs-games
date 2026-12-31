// Last Train: a closed platform under the city. Cream tiles, red benches, a humming vending machine, and trains that pass anyway.
import {TAU,Q,clamp,mix,random} from '../math.js';
import {FONT,TEXT} from '../paint.js';
import {F,brass,steel,black,at,wall,reveal,floor,poster,neon,arcLine,glass,crate,book,person} from '../props.js';
import {light} from '../light/train.js';

const X=6.2,Z=4.1,EDGE=-2.95,FAR=-6.15,PIT=-1.95,SPRING=1.15,RISE=1.65,MID=(Z+FAR)/2,HALF=(Z-FAR)/2,VM=[5.15,1.02],CLOCK=[-1.75,1.3,-2.3],TRACK=-4.42,CAR=6.05,SPEED=9.5;
const S=1024,uv=(x,y,w,h)=>[x/S,y/S,(x+w)/S,(y+h)/S],NAME=uv(0,0,640,96),LINE=uv(0,96,512,256),SOUP=uv(512,96,176,256),SHOE=uv(688,96,176,256),MIND=uv(864,96,160,256),KEYS=uv(0,352,192,256),SHOW=uv(192,352,192,64),EXIT=uv(384,352,256,64),BOARD=uv(384,416,384,96),SIDE=uv(640,352,384,64),NEWS=uv(768,416,256,192),FACE=uv(384,512,192,192),WET=uv(576,512,128,192),CLUB=uv(0,608,384,96);
const vault=z=>SPRING+RISE*Math.sqrt(Math.max(0,1-((z-MID)/HALF)**2));

function build(m){
  const cream='#e4d8ba',green='#23413c',red='#9b2226';
  m.use('#6c665d',{t:'stone',r:.24});floor(m,-X,X,EDGE+.62,Z,F,.21);m.use('#cfc6b2',{t:'stone',r:.4});floor(m,-X-14,X+14,EDGE,EDGE+.16,F,.4);m.use('#d8a21f',{r:.55});floor(m,-X,X,EDGE+.16,EDGE+.62,F,.21);m.use('#c08c12',{r:.5});for(let i=0;i<62;i++)for(let j=0;j<4;j++)m.box(-X+.1+i*.2,F,EDGE+.22+j*.108,.034,.008,.034,{skip:'-y',cut:9});
  // tiled wall behind the seats, up into the vault
  m.in(()=>{m.use(green,{t:'tile',r:.16});wall(m,-X,X,F,F+.42,[],.32);m.use(cream,{t:'tile',r:.14});wall(m,-X,X,F+.42,SPRING,[],.24);m.use(red,{r:.25});m.box(0,F+.4,.008,X*2,.045,.016,{skip:'-z-x+x'});m.box(0,.93,.008,X*2,.05,.016,{skip:'-z-x+x'})},0,0,Z,0,Math.PI);
  // ends of the platform
  for(const s of [-1,1])m.in(()=>{const w=(EDGE+Z)/2,a=EDGE-w-0,b=Z-w;m.use(green,{t:'tile',r:.16});const A=s>0?-b:a,B=s>0?-a:b;const holes=s<0?[[-1.35,1.35,F,1.05]]:[];wall(m,A,B,F,F+.42,holes.map(h=>[h[0],h[1],F,F+.42]),.3);m.use(cream,{t:'tile',r:.14});wall(m,A,B,F+.42,2.85,holes.map(h=>[h[0],h[1],F+.42,h[3]]),.26);m.use(red,{r:.25});if(s>0)m.box((A+B)/2,F+.4,.008,B-A,.045,.016,{skip:'-z-x+x'})},s*X,0,(EDGE+Z)/2,0,-s*Math.PI/2);
  pit(m);columns(m);seats(m);machine(m);stairs(m);corner(m);
}
function pit(m){
  const L=X+16;m.use('#4b463f',{t:'concrete',r:.8});m.quad([-L,PIT,EDGE],[L,PIT,EDGE],[L,PIT,FAR],[-L,PIT,FAR],{cut:.9});m.quad([L,PIT,EDGE],[-L,PIT,EDGE],[-L,F,EDGE],[L,F,EDGE],{cut:.9});m.use('#8f877a',{r:.6});m.box(0,F-.06,EDGE+.02,L*2,.06,.12,{skip:'+y-x+x',cut:.9});
  // far wall: tiles, name, posters
  m.in(()=>{m.use('#39332c',{t:'concrete',r:.8});wall(m,-L,L,PIT,F-.2,[],.9);m.use('#23413c',{t:'tile',r:.16});wall(m,-X-.6,X+.6,F-.2,F+.35,[],.5);m.use('#d9cdae',{t:'tile',r:.14});wall(m,-X-.6,X+.6,F+.35,SPRING,[],.38);m.use('#2b2823',{t:'concrete',r:.85});for(const s of [-1,1])wall(m,s>0?X+.6:-L,s>0?L:-X-.6,F-.2,1.5,[],1);
    m.use('#9b2226',{r:.25});m.box(0,F+.33,.01,X*2+1.2,.05,.02,{skip:'-z',cut:.6});m.use('#1a1c20',{r:.4});m.box(-.2,.33,.02,3.3,.58,.04,{bevel:.01});m.use('#ffffff',{t:'sign',r:.35,g:.3});m.quad([-1.8,.38,.045],[1.4,.38,.045],[1.4,.86,.045],[-1.8,.86,.045],{uv:NAME});
    const ad=(x,w,h,u)=>{m.use('#1a1c20',{r:.4});m.box(x,-.32,.02,w+.1,h+.1,.03,{bevel:.008});m.use('#ffffff',{t:'sign',r:.4,g:.12});m.quad([x-w/2,-.27,.04],[x+w/2,-.27,.04],[x+w/2,-.27+h,.04],[x-w/2,-.27+h,.04],{uv:u})};ad(-4.6,.9,1.3,SOUP);ad(-3.0,.9,1.3,SHOE);ad(3.0,.82,1.3,MIND);ad(4.7,.9,1.3,SOUP)},0,0,FAR);
  // rails, sleepers, the live rail, a puddle of oil
  m.use('#2f2a25',{r:.95});for(let i=-26;i<=26;i++)m.box(i*.82,PIT,TRACK,.24,.07,2.3,{skip:'-y',cut:3});m.use('#9ea6ad',{r:.22,m:1});for(const z of [-.72,.72])m.box(0,PIT+.07,TRACK+z,L*2,.13,.07,{skip:'-y',cut:1.6});m.use('#c9a04a',{r:.5,m:.4});m.box(0,PIT+.16,TRACK-1.12,L*2,.07,.1,{skip:'-y',cut:1.6});m.use('#cfc6b2',{r:.7});for(let i=-11;i<=11;i++)m.box(i*2,PIT,TRACK-1.12,.1,.16,.14,{skip:'-y',cut:3});
  // tunnel roofs, lamps along the walls and signals
  m.use('#26231f',{t:'concrete',r:.9});for(const s of [-1,1]){const a=s>0?X:-L,b=s>0?L:-X;m.quad([a,1.5,FAR],[b,1.5,FAR],[b,1.5,EDGE],[a,1.5,EDGE],{cut:1.2});m.in(()=>wall(m,-8,8,F,1.5,[],1),s*(X+8),0,EDGE,0,Math.PI);m.use('#e4d8ba',{t:'tile',r:.2});m.in(()=>{wall(m,EDGE<0?-(EDGE-FAR)/2:0,(EDGE-FAR)/2,1.42,2.85,[],.5)},s*X,0,(EDGE+FAR)/2,0,-s*Math.PI/2);m.use('#26231f',{t:'concrete',r:.9})}
  for(const s of [-1,1])for(let i=0;i<5;i++){m.use('#30343a',{r:.5,m:.5});m.box(s*(X+1.6+i*2.9),.72,FAR+.06,.3,.12,.1);m.use(i===0?'#ff5a3a':'#ffd9a0',{r:.8,g:3.4});m.box(s*(X+1.6+i*2.9),.735,FAR+.115,.22,.075,.02)}
  m.use('#1b1d20',{r:.7});m.tube([[-L,1.12,FAR+.05],[-X-3,1.08,FAR+.05],[-X-1.5,1.12,FAR+.05]],.03,{sides:5});for(const s of [-1,1])m.rod([s*(X+.7),1.3,FAR+.06],[s*L,1.3,FAR+.06],.035,.035,{sides:6,caps:false});
}
function columns(m){for(const x of [-5.3,-2.65,2.65,5.3])m.loose(()=>m.in(()=>{m.use('#9b2226',{r:.28});m.box(0,F,0,.24,3.6,.035,{cut:.3});m.box(0,F,-.11,.24,3.6,.03,{cut:.3});m.box(0,F,.11,.24,3.6,.03,{cut:.3});m.use('#7a1a1e',{r:.35});m.box(0,F,0,.32,.12,.34,{bevel:.012});m.use('#e4d8ba',{r:.3});m.box(0,.35,.128,.241,.3,.006);m.use('#7a1a1e',{r:.4});for(let i=0;i<14;i++)for(const s of [-1,1])m.ball(s*.09,F+.25+i*.2,.127,.012,.012,.008,{sides:5,rows:3})},x,0,EDGE+.86))}
const bench=(m,x,z,ry,w=1.7)=>at(m,x,z,ry,()=>{m.use('#b3262a',{r:.28});for(let i=0;i<4;i++)m.box(0,.42,.05+i*.105,w,.028,.088,{bevel:.009});for(let i=0;i<4;i++)m.in(()=>m.box(0,0,0,w,.088,.026,{bevel:.009}),0,.53+i*.108,-.02-i*.022,-.2);m.use('#22262a',{r:.45,m:.5});for(const s of [-1,1]){const X=s*(w/2-.14);m.tube([[X,0,.4],[X,.4,.42],[X,.4,-.02],[X,.95,-.11]],.021,{sides:7});m.rod([X,0,-.08],[X,.4,.0],.02,.02,{sides:7});m.tube([[X,.62,-.04],[X,.64,.36],[X,.42,.41]],.017,{sides:6})}});
function seats(m){
  m.in(()=>{bench(m,-3.9,.18,0);bench(m,.55,.18,0,2.3);bench(m,3.5,.18,0);
    m.use('#1a1c20',{r:.4});m.box(-1.55,-.14,.02,1.95,1.02,.035,{bevel:.01});m.use('#ffffff',{t:'sign',r:.25,g:.2});m.quad([-2.5,-.09,.042],[-.6,-.09,.042],[-.6,.86,.042],[-2.5,.86,.042],{uv:LINE});for(const [x,u] of [[2.25,SHOE],[4.9,MIND]]){m.use('#1a1c20',{r:.4});m.box(x,-.2,.02,.74,1.08,.03,{bevel:.008});m.use('#ffffff',{t:'sign',r:.4,g:.12});m.quad([x-.32,-.15,.04],[x+.32,-.15,.04],[x+.32,.83,.04],[x-.32,.83,.04],{uv:u})}
    m.use('#1a1c20',{r:.4});m.box(.55,.22,.02,1.9,.36,.035,{bevel:.01});m.use('#ffffff',{t:'sign',r:.35,g:.3});m.quad([-.35,.27,.042],[1.45,.27,.042],[1.45,.53,.042],[-.35,.53,.042],{uv:NAME});
    // forgotten things
    m.in(()=>{m.use('#6b3d22',{r:.5,t:'leather'});m.box(0,0,0,.52,.36,.17,{bevel:.025});brass(m);for(const s of [-.16,.16])m.box(s,.24,.09,.05,.06,.01);m.use('#3a2010',{r:.6});m.tube([[-.07,.36,0],[-.06,.41,0],[.06,.41,0],[.07,.36,0]],.012,{sides:6})},-2.65,F,.42,0,.35);
    m.use('#e9e1cc',{r:.9});m.in(()=>m.quad([-.16,.004,.12],[.16,.004,.12],[.16,.004,-.12],[-.16,.004,-.12]),.3,F+.45,.24,0,.3);m.use('#1c6a72',{r:.6});m.rod([1.42,F+.02,.08],[1.36,F+.78,-.04],.017,.022,{sides:8});m.tube([[1.36,F+.78,-.04],[1.355,F+.86,-.05],[1.32,F+.88,-.03],[1.3,F+.84,-.02]],.01,{sides:6});
  },0,0,Z-.001,0,Math.PI);
  bench(m,-4.1,-1.35,0,1.4);
  // bin, wet floor sign, mop
  m.in(()=>{m.use('#23413c',{r:.4});m.lathe([[.15,0],[.19,.03],[.19,.66],[.21,.68],[.21,.74],[.13,.78]],{sides:16});black(m);m.lathe([[0,.74],[.13,.74]].reverse().reverse(),{sides:14})},-2.62,F,-1.62);
  for(const s of [-1,1])m.in(()=>{m.use('#e8b91c',{r:.45});m.box(0,0,0,.3,.6,.018,{bevel:.006});m.use('#ffffff',{t:'sign',r:.5});m.quad([-.12,.12,.0105],[.12,.12,.0105],[.12,.5,.0105],[-.12,.5,.0105],{uv:WET})},2.55+s*0,F,-1.72+s*.1,-s*.17,s>0?0:Math.PI);
}
function machine(m){                                                     // free-standing, front towards the table (−x)
  m.in(()=>{
    m.use('#a5242a',{r:.25});m.box(0,.05,-.36,1.0,1.82,.03);m.box(-.485,.05,0,.03,1.82,.72);m.box(.485,.05,0,.03,1.82,.72);m.box(0,1.84,0,1.0,.05,.74,{bevel:.012});m.box(0,.05,.0,1.0,.05,.72);m.box(.33,.05,.35,.34,1.8,.03);m.box(-.17,.05,.35,.66,.37,.03);m.box(-.17,1.6,.35,.66,.27,.03);m.box(-.475,.42,.35,.05,1.2,.03);m.box(.17,.42,.35,.03,1.2,.03);black(m);for(const x of [-.4,.4])for(const z of [-.28,.28])m.box(x,0,z,.08,.05,.08);
    m.use('#ffffff',{t:'sign',r:.3,g:1.5});m.quad([-.44,1.63,.367],[.44,1.63,.367],[.44,1.83,.367],[-.44,1.83,.367],{uv:SIDE});
    m.use('#efe9da',{r:.6,g:.75});m.quad([-.45,.42,-.3],[.15,.42,-.3],[.15,1.6,-.3],[-.45,1.6,-.3]);const r=random(5),C=['#d8431c','#2f74b8','#e8b91c','#1c8a5c','#e9dcc0','#8a3a9a','#1b1d22','#5fc8d8'];
    for(let j=0;j<5;j++){const y=.46+j*.228;m.use('#c9ced2',{r:.3,m:.7});m.box(-.15,y-.016,0,.6,.012,.6);m.use('#fff3d6',{r:.8,g:1.8});m.box(-.15,y-.026,.29,.58,.008,.012);for(let i=0;i<7;i++){const c=C[(i+j*3)%8];for(const z of [.2]){if(j===1&&i===3)continue;m.in(()=>{m.use(c,{r:.25,m:.25,g:.12});m.lathe([[.026,0],[.031,.012],[.031,.108],[.025,.12]],{sides:9});m.use('#f4ecd8',{r:.4,g:.1});m.lathe([[.0313,.04],[.0313,.075]],{sides:9});m.use('#c9ced2',{r:.25,m:1});m.lathe([[.025,.12],[0,.119]],{sides:9})},-.4+i*.083,y,z+r()*.01)}}}
    // keys, display, coin slot, the slot below
    m.use('#16181c',{r:.4});m.box(.33,.72,.366,.25,.62,.012,{bevel:.004});m.use('#ffffff',{t:'sign',r:.35,g:.7});m.quad([.225,.76,.374],[.435,.76,.374],[.435,1.04,.374],[.225,1.04,.374],{uv:KEYS});m.use('#ffffff',{t:'sign',r:.3,g:1.8});m.quad([.23,1.17,.374],[.43,1.17,.374],[.43,1.24,.374],[.23,1.24,.374],{uv:SHOW});steel(m);m.box(.33,1.09,.374,.05,.045,.008,{bevel:.003});black(m);m.box(.33,1.098,.38,.005,.03,.004);
    black(m,{r:.9});m.box(-.17,.13,.33,.46,.2,.05);m.use('#30343a',{r:.4,m:.4});m.box(-.17,.34,.37,.5,.02,.03);
  },VM[0],F,VM[1],0,-Math.PI/2);
}
function stairs(m){                                                      // on the left: closed off by a grille
  const x0=-X;for(let i=0;i<9;i++){m.use('#7d766a',{t:'stone',r:.5});m.box(x0-.35-i*.3,F+i*.17-.6,.575,.31,.6+.17,2.7,{skip:'-y-x',cut:.5});m.use('#d8a21f',{r:.5});m.box(x0-.215-i*.3,F+(i+1)*.17,.575,.04,.006,2.7,{skip:'-y',cut:.9})}
  m.use('#d9cdae',{t:'tile',r:.2});m.quad([x0,F,1.925],[x0-3.4,F,1.925],[x0-3.4,2.9,1.925],[x0,2.9,1.925],{cut:.5});m.quad([x0-3.4,F,-.775],[x0,F,-.775],[x0,2.9,-.775],[x0-3.4,2.9,-.775],{cut:.5});m.use('#2b2823',{r:.9});m.quad([x0-3.2,F,1.925],[x0-3.2,F,-.775],[x0-3.2,2.9,-.775],[x0-3.2,2.9,1.925]);m.quad([x0-3.4,1.05,-.775],[x0,1.05,-.775],[x0,1.05,1.925],[x0-3.4,1.05,1.925]);
  m.use('#ffd9a0',{r:.8,g:2.6});m.box(x0-1.6,1.02,.575,.5,.03,.16);m.use('#8d9399',{r:.35,m:.9});for(let i=0;i<=17;i++)m.rod([x0+.02,F,-.72+i*.152],[x0+.02,1.04,-.72+i*.152],.009,.009,{sides:5,caps:false});for(let j=0;j<7;j++)m.box(x0+.02,F+.12+j*.27,.575,.02,.022,2.66);m.box(x0+.03,F,.575,.05,.06,2.66);m.use('#1a1c20',{r:.4});m.box(x0+.03,1.12,.575,.05,.38,1.5,{bevel:.01});m.use('#ffffff',{t:'sign',r:.4,g:.9});m.quad([x0+.06,1.16,1.28],[x0+.06,1.16,-.13],[x0+.06,1.46,-.13],[x0+.06,1.46,1.28],{uv:EXIT});
  brass(m);m.box(x0+.05,F+.72,.575,.05,.07,.055,{bevel:.01});m.ring(x0+.055,F+.81,.575,.022,.006,{rx:Math.PI/2,ry:Math.PI/2,sides:12,tube:5});
  // turnstiles
  for(const z of [-1.55,2.75])at(m,x0+.75,z,0,()=>{m.use('#8d9399',{r:.3,m:.9});m.box(0,0,0,.9,.92,.2,{bevel:.03});m.use('#9b2226',{r:.3});m.box(0,.92,0,.9,.03,.2,{bevel:.01});steel(m);for(let i=0;i<3;i++){const a=i/3*TAU+.5;m.rod([0,.72,.1],[Math.cos(a)*.2,.72+Math.sin(a)*.2,.42],.014,.014,{sides:6})}});
}
function corner(m){                                                      // right side: kiosk with its shutter down, map board
  m.in(()=>{m.use('#23413c',{r:.35});m.box(-1.5,F,.3,1.7,1.95,.62,{bevel:.03});m.use('#8d9399',{r:.4,m:.6,t:'ribs',w:.35});m.quad([-2.25,-.02,.62],[-.75,-.02,.62],[-.75,.86,.62],[-2.25,.86,.62],{turn:true});m.use('#7d5a36',{t:'wood',r:.5});m.box(-1.5,-.08,.7,1.76,.04,.24,{bevel:.01});m.use('#ffffff',{t:'sign',r:.5,g:.35});m.quad([-2.25,.9,.622],[-.75,.9,.622],[-.75,1.13,.622],[-2.25,1.13,.622],{uv:BOARD});
    m.use('#ffffff',{t:'sign',r:.7});m.in(()=>m.quad([-.2,0,0],[.2,0,0],[.2,.3,0],[-.2,.3,0],{uv:NEWS}),-2.0,-.04,.76,-.25);book(m,-1.0,-.04,.72,.2,.05,.15,'#9b2226',.2);book(m,-1.01,.01,.72,.19,.04,.14,'#e4d8ba',-.1);glass(m,-1.35,-.04,.72,{h:.09,fill:null});
    // fire hose box, a wall phone
    m.use('#b3262a',{r:.3});m.box(2.5,-.1,.08,.5,.62,.16,{bevel:.015});m.use('#e4d8ba',{r:.4});m.ring(2.5,.21,.165,.15,.03,{rx:Math.PI/2,sides:22,tube:7});steel(m);m.box(.35,.0,.07,.26,.42,.12,{bevel:.02});black(m);m.tube([[.27,.33,.15],[.22,.3,.18],[.22,.1,.18],[.27,.07,.15]],.02,{sides:7});m.tube([[.27,.07,.15],[.3,-.2,.12],[.4,-.28,.1],[.45,-.1,.1],[.42,.02,.12]],.007,{sides:5});
  },X-.001,0,0,0,-Math.PI/2);
  crate(m,-5.75,3.6,.2,.4);
}
function top(m){
  m.use('#e4d8ba',{t:'tile',r:.16});m.sheet((u,v)=>{const a=Math.PI*(1-v),z=MID-Math.cos(a)*-HALF;return [mix(-X-.6,X+.6,u),SPRING+RISE*Math.sin(a),MID+Math.cos(a)*HALF]},22,22);
  m.use('#9b2226',{r:.3});for(const x of [-5.3,-2.65,0,2.65,5.3])m.sheet((u,v)=>{const a=Math.PI*(1-v);return [x+(u-.5)*.26,SPRING+(RISE-.03)*Math.sin(a),MID+Math.cos(a)*(HALF-.03)]},1,20);
  // rows of lamps
  for(const [z,y] of LAMPS)for(let i=0;i<4;i++)m.loose(()=>{const x=-4.6+i*3.07,f=i===1&&z>0?1:0;m.use('#22262a',{r:.4});m.box(x,y,z,1.7,.07,.17,{bevel:.012});m.use('#fff4d8',{r:.8,g:3,f});m.box(x,y-.03,z,1.62,.03,.11);m.use('#22262a',{r:.5});for(const s of [-1,1])m.rod([x+s*.6,y+.07,z],[x+s*.6,vault(z)-.02,z],.008,.008,{sides:5,caps:false})});
  // station clock with two faces, hanging sign
  m.loose(()=>m.in(()=>{black(m,{r:.35});m.rod([0,.34,0],[0,vault(CLOCK[2])-CLOCK[1],0],.018,.018,{sides:7});for(const s of [-1,1])m.in(()=>{m.use('#1a1c20',{r:.35});m.lathe([[.31,0],[.315,.045],[.3,.06],[.27,.062]],{sides:26});m.use('#ffffff',{t:'sign',r:.35,g:.75});m.quad([-.215,.057,.215],[.215,.057,.215],[.215,.057,-.215],[-.215,.057,-.215],{uv:FACE,cut:.6})},0,0,0,s>0?Math.PI/2:-Math.PI/2,0,0)},...CLOCK),'clock');
  m.loose(()=>m.in(()=>{m.use('#1a1c20',{r:.4});m.box(0,0,0,2.6,.42,.07,{bevel:.01});for(const s of [-1,1]){m.use('#ffffff',{t:'sign',r:.4,g:.8});m.in(()=>m.quad([-1.22,.05,.037],[1.22,.05,.037],[1.22,.38,.037],[-1.22,.38,.037],{uv:NAME}),0,0,0,0,s>0?0:Math.PI)}black(m);for(const s of [-1,1])m.rod([s*1.1,.42,0],[s*1.1,vault(-2.2)-1.55,0],.01,.01,{sides:5})},.55,1.55,-2.2),'sign');
}
const LAMPS=[[2.5,2.0],[-1.75,2.12]],LIT={uTint:[1.9,1.75,1.45,1]};
// ── the trains ── one carriage: 6 meters along x, floor at y=0 of the platform. club: the one with a table in it.
const coach=(club)=>m=>{
  const L=2.92,W=1.24,H=2.32,body=club?'#23413c':'#9b2226',cream='#e4d8ba';
  m.in(()=>{const holes=club?[[-2.6,-1.85,.82,1.85],[-1.6,1.6,.62,1.95],[1.85,2.6,.82,1.85]]:[[-2.62,-1.98,.85,1.8],[-1.72,-.98,.1,1.98],[-.72,-.05,.85,1.8],[.05,.72,.85,1.8],[.98,1.72,.1,1.98],[1.98,2.62,.85,1.8]];m.use(body,{r:.25});wall(m,-L,L,-.35,.72,holes,3);m.use(cream,{r:.25});wall(m,-L,L,.72,H,holes,3);for(const [a,b,c,d] of holes)reveal(m,a,b,c,d,.06);if(!club)for(const [a,b] of [[-1.72,-.98],[.98,1.72]]){m.use(cream,{r:.3});m.box((a+b)/2,.1,-.03,.03,1.88,.03);m.use(body,{r:.3});m.box((a+b)/2,.1,-.045,b-a,.62,.02)}brass(m);m.box(0,.69,.01,L*2,.025,.012,{skip:'-z'})},0,0,W);
  m.use('#c9c2b0',{r:.4});m.quad([-L,-.35,W],[-L,-.35,-W],[-L,H,-W],[-L,H,W],{cut:3});m.quad([L,-.35,-W],[L,-.35,W],[L,H,W],[L,H,-W],{cut:3});m.use('#6d6a62',{r:.6});m.sheet((u,v)=>{const a=Math.PI*(1-v);return [mix(-L,L,u),H-.02+.26*Math.sin(a),-Math.cos(a)*-W]},1,10,{flip:true});m.use('#16181b',{r:.9});m.box(0,-.98,0,4.9,.62,1.7,{cut:3});for(const x of [-1.9,-1.1,1.1,1.9])for(const z of [-.78,.78])m.in(()=>m.lathe([[0,-.06],[.36,-.06],[.36,.06],[0,.06]],{sides:14}),x,-.75,z,Math.PI/2);
  // inside: warm light, seats, poles, people
  m.use(club?'#5a3420':'#e2c088',{r:.6,g:club?.3:.5});m.quad([-L+.05,.0,.02-W+.1],[L-.05,.0,.02-W+.1],[L-.05,H-.05,.02-W+.1],[-L+.05,H-.05,.02-W+.1],{cut:3});m.use('#8a8070',{r:.7,g:.16});m.quad([-L,.0,W-.05],[L,.0,W-.05],[L,.0,-W+.05],[-L,.0,-W+.05],{cut:3});m.use('#fff3d6',{r:.8,g:club?1:2.2});m.quad([-L+.2,H-.04,-.3],[L-.2,H-.04,-.3],[L-.2,H-.04,.3],[-L+.2,H-.04,.3],{cut:3});
  if(!club){m.use('#b3262a',{r:.5,g:.2});for(const x of [-2.3,-.0,2.3]){m.box(x,.38,-W+.42,1.15,.1,.5,{bevel:.03});m.box(x,.48,-W+.2,1.15,.5,.1,{bevel:.03})}m.use('#d9b36a',{r:.3,m:.6,g:.3});for(const x of [-1.35,1.35])m.rod([x,0,0],[x,H,0],.02,.02,{sides:6,caps:false});const C=['#26334d','#4a2a2a','#253c33','#3a3320'];person(m,-2.2,0,-W+.42,0,{coat:C[0],sit:true,arm:0});person(m,.18,0,-W+.42,.2,{coat:C[1],sit:true,arm:.3,cap:'#22262a'});person(m,-1.22,0,.1,1.2,{coat:C[2],arm:.9});person(m,2.3,0,-W+.42,-.3,{coat:C[3],sit:true,arm:.6})}
  else{
    m.use('#5b2a1a',{t:'wood',r:.3,g:.12});m.box(0,.62,-.1,1.9,.16,1.05,{bevel:.02});m.box(-.8,0,-.1,.14,.62,.7);m.box(.8,0,-.1,.14,.62,.7);m.use('#12a05a',{r:.9,g:.5});m.box(0,.76,-.1,1.72,.03,.88);const B=['#f3b50b','#d0201d','#1b45b0','#f3ead2','#0b0b0c','#ee6a14','#0c7a43'];B.forEach((c,i)=>{m.use(c,{r:.1,g:.5});m.ball(-.6+(i*.37)%1.3,.815,-.4+(i*.23)%.62,.034,.034,.034,{sides:8})});
    m.use('#12805a',{r:.3,g:.3});m.lathe([[.0,1.75],[.3,1.5]].reverse(),{sides:14});m.use('#fff0c8',{r:.8,g:3.4});m.lathe([[0,1.51],[.27,1.51]].reverse().reverse(),{sides:14});m.quad([-.28,1.5,.2],[-.28,1.5,-.4],[.28,1.5,-.4],[.28,1.5,.2]);person(m,-1.35,0,-.1,1.4,{coat:'#8a2a3a',arm:.5,cap:'#1a1c20'});person(m,1.25,0,-.55,-1.0,{coat:'#1c6a72',arm:.9});m.use('#ead2a2',{r:.4,g:.4});m.rod([-1.55,.98,.1],[-.35,.84,-.05],.017,.008,{sides:6});m.rod([1.2,.1,-.2],[1.1,1.65,-.25],.016,.008,{sides:6});
    neon(m,[arcLine(2.2,1.52,.1,0,TAU,14),arcLine(2.2,1.3,.13,0,TAU,14)],'#5fe0d0',{z:W-.12,g:3,r:.016});m.use('#ffffff',{t:'sign',r:.4,g:1.6});m.quad([-1.5,2.0,W+.012],[1.5,2.0,W+.012],[1.5,2.29,W+.012],[-1.5,2.29,W+.012],{uv:CLUB});
  }
};
const front=m=>{m.use('#9b2226',{r:.25});m.slab([[0,-1.24],[.5,-1.05],[.62,-.6],[.62,.6],[.5,1.05],[0,1.24]],-.35,2.3,.05);m.use('#e4d8ba',{r:.25});m.box(.6,.55,0,.06,.14,1.3);m.use('#10151a',{r:.08});m.box(.6,1.05,0,.05,.75,1.1,{bevel:.02});m.use('#fff3d6',{r:.8,g:4});for(const z of [-.42,.42])m.in(()=>m.lathe([[.11,0],[.12,.03],[0,.035]],{sides:12}),.61,.24,z,0,0,-Math.PI/2);m.use('#ffb057',{r:.8,g:1.6});m.box(.6,1.88,0,.05,.18,.8)};
const toy=k=>m=>{const c=['#9b2226','#23413c','#c9993f'][k];m.use(c,{r:.3});m.box(0,.03,0,.15,.06,.075,{bevel:.008});if(k===0){m.box(-.045,.09,0,.055,.045,.07,{bevel:.006});m.use('#22262a',{r:.4});m.lathe([[.012,.09],[.016,.14],[.02,.145],[.0,.145]].map(([r,y])=>[r,y]),{sides:8});m.in(()=>{m.use('#22262a',{r:.4});m.rod([-.02,.075,0],[.08,.075,0],.028,.028,{sides:10})});m.in(()=>{m.use('#22262a',{r:.4});m.lathe([[.012,.0],[.016,.04],[.02,.045]],{sides:8})},.05,.1,0);m.use('#fff0c8',{r:.8,g:4});m.ball(.083,.075,0,.012)}else{m.use('#ffd9a0',{r:.6,g:1.4});for(const s of [-1,1])for(const x of [-.045,0,.045])m.box(x,.055,s*.038,.026,.022,.002)}black(m);for(const x of [-.045,.045])for(const s of [-1,1])m.in(()=>m.lathe([[0,-.006],[.02,-.006],[.02,.006],[0,.006]],{sides:9}),x,.02,s*.036,Math.PI/2)};
// The way of the toy train: out of the can slot and once around the machine
const LAP=(()=>{const [x,z]=VM,a=x-.36-.02,p=[[a+.06,z-.17],[a-.16,z-.17],[a-.27,z-.3],[a-.27,z-.6],[a-.12,z-.72],[x+.4,z-.72],[x+.58,z-.56],[x+.58,z+.5],[x+.42,z+.68],[a-.1,z+.68],[a-.27,z+.52],[a-.27,z-.02],[a-.16,z-.17],[a+.06,z-.17]],out=[];let l=0;p.forEach((q,i)=>{if(i)l+=Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]);out.push([...q,l])});return out})(),LAPS=LAP[LAP.length-1][2];
const along=d=>{d=clamp(d,0,LAPS);let i=1;while(i<LAP.length-1&&LAP[i][2]<d)i++;const a=LAP[i-1],b=LAP[i],t=(d-a[2])/((b[2]-a[2])||1);return [mix(a[0],b[0],t),mix(a[1],b[1],t),Math.atan2(-(b[1]-a[1]),b[0]-a[0])]};

export const room={
  id:'train',style:{wood:'#6e2320',layer:'wood',rough:.3,trim:'#c3c9ce',trimRough:.28,trimMetal:1,body:'#2a1614',legs:'block',inlay:'#f4ecd8'},
  lamp:{kind:'glass',glass:'#9b2226',accent:'#e4d8ba',up:1.9},
  hatch:{y:2.74,cut:.06,kind:'tile',color:'#e4d8ba'},
  look:{exposure:1.06,up:[.2,.19,.165],down:[.1,.09,.08],env:1,fog:[.03,.028,.024,.012],lamp:[1,.9,.74],box:[[-X,F,FAR],[X,2.8,Z]],walls:[[-X+.4,F+.2,EDGE+.2],[X-.4,1.95,Z-1],[-X+.4,EDGE+.2,4.6,Z-1]],key:{d:[0,.0,-1],c:[0,0,0]},fx:{v:[2,0,1/1.02,0],c:[1.5,1.25,.85]}},
  lights:[...LAMPS.flatMap(([z,y])=>[0,1,2,3].map(i=>({p:[-5.35+i*3.07,y-.06,z],to:[-3.85+i*3.07,y-.06,z],r:.04,c:i===1&&z>0?[.6,.54,.42]:[2.9,2.6,1.95],n:[0,-1,0],wide:.55}))),{p:[VM[0]-.55,.35,VM[1]],r:.3,c:[.75,.66,.5],n:[1,0,0],wide:.5},{p:[-X-1.6,.95,.575],r:.15,c:[1.2,.85,.5]},{p:[-.2,.75,FAR+.45],r:.4,c:[.3,.28,.22]},...[-1,1].flatMap(s=>[0,1,2].map(i=>({p:[s*(X+1.6+i*2.9),.77,FAR+.3],r:.06,c:i?[1.0,.7,.38]:[1.1,.3,.15]}))),{p:[-1.75,1.3,-1.9],r:.2,c:[.22,.2,.15]}],
  air:()=>[.02,.02,.025],
  halos:[...[-1,1].flatMap(s=>[0,1,2,3].map(i=>[s*(X+1.6+i*2.9),.77,FAR+.15,.5,i?[1,.75,.42]:[1,.3,.16],.55])),[-X-1.6,.98,.575,.6,[1,.75,.42],.5]],
  build,top,signSize:S,signs,
  props:{coach:coach(false),club:coach(true),front,toy0:toy(0),toy1:toy(1),toy2:toy(2),hour:m=>{black(m);m.box(0,-.02,0,.018,.13,.004)},minute:m=>{black(m);m.box(0,-.03,0,.012,.2,.004)}},
  state:()=>({t:0,x:-60,wait:4,dir:1,v:SPEED,cars:4,club:-1,flick:1,toy:-1,code:'',on:0,horn:0,shown:'88'}),
  live(dt,s,app){
    s.t+=dt;const snd=app.sound,look=room.look,v=app.view;
    if(s.wait>0){s.wait-=dt;if(s.wait<1.6&&!s.horn){s.horn=1;snd.play('train',{k:.55,pan:-s.dir*.6})}if(s.wait<=0){s.x=-24;s.v=SPEED;s.club=-1}}
    else{let want=SPEED;if(s.club>=0){const c=s.x-s.club*CAR;if(c>-9&&c<6.5)want=c>-3.6&&c<2.2?1.15:3.2}s.v=mix(s.v,want,1-Math.exp(-2.4*dt));s.x+=s.v*dt;if(s.x-s.cars*CAR>24){s.wait=13+Math.random()*13;s.dir=-s.dir;s.horn=0;s.club=-1}}
    // how much of the train is in the station decides about the light it throws
    const a=s.x-s.cars*CAR,b=s.x,on=s.wait>0?0:clamp((Math.min(b,7)-Math.max(a,-7))/9,0,1);s.on=mix(s.on,on,1-Math.exp(-6*dt));const f=look.fx.v;f[1]=s.dir*s.x;f[3]=s.on*.62;const w=Math.abs(((-s.dir*s.x/1.02)%1+1)%1-.5),k=s.on*clamp((.34-w)*5,0,1);look.key.c[0]=.34*k;look.key.c[1]=.28*k;look.key.c[2]=.18*k;
    s.flick=Math.random()<dt*1.2?.15:mix(s.flick,1,1-Math.exp(-9*dt));v.glow[1]=s.flick;
    if(s.toy>=0){const was=s.toy;s.toy+=dt*.52;if(Math.floor(was*2.2)!==Math.floor(s.toy*2.2))snd.play('tick',{pan:.6,k:.5});if(s.toy>LAPS+.5)s.toy=-1}
  },
  // Keys of the vending machine
  press(n,s,a){
    a.sound.play('click',{pan:.6});s.code=(s.code+n).slice(-2);room.display(s.code.padStart(2,'·'),a);
    if(s.code==='08'){s.code='';setTimeout(()=>{a.sound.play('clunk',{pan:.6});a.sound.play('toot',{pan:.6,t:.35,say:'A tiny whistle'});if(s.toy<0)s.toy=0;a.found(11,{wait:1.2});room.display('08',a)},450)}
    else if(s.code.length===2){const c=s.code;setTimeout(()=>{a.sound.play('clunk',{pan:.6});a.say(+c<36?`Number ${c}: ${['Soup, sparkling','Tomato juice, still tomato','Lemon water without lemon','Midnight cola'][+c%4]}. Sold out.`:'That number is not in this machine.');if(s.code===c)s.code=''},380)}
  },
  display(t,a){const o=a.view.room;if(!o||!o.signCanvas)return;const g=o.signCanvas.getContext('2d');g.fillStyle='#071310';g.fillRect(192,352,192,64);g.fillStyle='#7ff5dd';g.font=`50px ${FONT}`;g.textAlign='center';g.fillText(t,288,402);a.view.repaint()},
  tapClock(s,a){
    a.sound.play('tick',{pan:-.3});const here=s.wait<=0&&s.x>-9&&s.x-(s.cars-1)*CAR<4;if(!here){a.say('Five to midnight. It has been five to midnight for years.');return}
    const next=Math.max(0,Math.ceil((s.x+4.5)/CAR));if(next>=s.cars)s.cars=next+1;if(s.club<0){s.club=next;a.sound.play('chime',{pan:-.3});a.sound.play('riff',{t:1.1,k:.7,say:'Music from inside the train'})}a.found(12,{wait:2.2});
  },
  // A rack is set: somewhere above, a voice says something nobody has ever understood.
  racked(a){a.sound.voice&&setTimeout(()=>a.sound.voice(7,{f:150,say:'Muffled station announcement'}),500)},
  draw(v,photo,s){
    const h=(11+55/60)/12*TAU,mi=55/60*TAU;if(!photo&&v.seen('clock')>.5)for(const d of [-1,1]){const q=d>0?[0,0,0,1]:Q.axis(0,1,0,Math.PI);for(const [n,a] of [['hour',h],['minute',mi]])v.prop(n,CLOCK[0],CLOCK[1],CLOCK[2]+d*.064,Q.mul(q,Q.axis(0,0,1,-a)))}
    if(photo)return;if(s.wait<=0){const q=s.dir>0?null:Q.axis(0,1,0,Math.PI);for(let i=0;i<s.cars;i++){const x=s.dir*(s.x-3-i*CAR);if(Math.abs(x)<27)v.prop(i===s.club?'club':'coach',x,F+.0+Math.sin(s.t*17+i*2)*.004*clamp(s.v/6,0,1),TRACK+.05,null,1,LIT)}const x=s.dir*(s.x-.08);if(Math.abs(x)<26){v.prop('front',x,F,TRACK+.05,q);for(const z of [-.42,.42])v.halo(x+s.dir*.66,F+.24,TRACK+.05+z,1.1,[1,.92,.72],.8)}}
    if(s.toy>=0)for(let i=0;i<3;i++){const d=s.toy-i*.175;if(d<=0)continue;const [x,z,a]=along(d);v.prop('toy'+i,x,F+.004,z,Q.axis(0,1,0,a));if(!i){v.halo(x+Math.cos(a)*.1,F+.08,z-Math.sin(a)*.1,.14,[1,.9,.65],.9);for(let j=0;j<4;j++){const u=((s.toy*3+j/4)%1),[px,pz]=along(d-u*.25);v.sprites.add(px,F+.16+u*.16,pz,.02+u*.05,.8,.8,.78,(1-u)*.4,0)}}}
  },
  spots:[
    {id:'clock',name:'Station clock',at:CLOCK,r:.34,poke:(s,a)=>room.tapClock(s,a)},
    ...'1234567890'.split('').map((n,i)=>{const c=n==='0'?1:(n-1)%3,r=n==='0'?3:Math.floor((n-1)/3);return {id:'key'+n,name:'Vending machine, key '+n,short:n,group:'Keys of the vending machine',at:[VM[0]-.376,F+1.04-.035-r*.07,VM[1]+.33+(c-1)*.066],r:.032,cam:{t:[3.6,.02,.95],yaw:-Math.PI/2-.12,pitch:.04,dist:1.0},poke:(s,a)=>room.press(n,s,a)}}),
    {id:'map',name:'Map of the line',at:[1.55,.38,Z],r:.8,poke:(s,a)=>{a.sound.play('paper',{k:.6});a.say('Every station is called POCKET. They are numbered 1 to 6.')}},
    {id:'case',name:'Forgotten suitcase',at:[2.65,F+.2,Z-.42],r:.28,poke:(s,a)=>{a.sound.play('knock');a.say('Something inside knocks back.')}},
    {id:'gate',name:'Closed gate',at:[-X,F+.76,.575],r:.8,poke:(s,a)=>{a.sound.play('clunk',{pan:-.7});a.say('Closed since tomorrow.')}},
    {id:'phone',name:'Wall phone',at:[X,.2,.35],r:.26,poke:(s,a)=>{a.sound.play('chime',{pan:.6,k:.6});a.say('Nobody answers. Politely.')}},
    {id:'poster',name:'Lost and found poster',at:[-3.0,.38,FAR],r:.7,poke:(s,a)=>{a.sound.play('paper',{pan:-.4,k:.6});a.say('LOST: one running shoe, left. Very fast. Owner is thin.')}},
    {id:'wet',name:'Wet floor sign',at:[2.55,F+.3,-1.72],r:.3,poke:(s,a)=>{a.sound.play('squeak',{pan:.3});a.say('It is dry. The sign is just careful.')}}
  ],
  sound:{hum:[['lowpass',120,.6,.09],['bandpass',118,3,.05]],now:[[18,46,s=>s.voice&&s.voice(4+Math.floor(Math.random()*4),{f:140})],[6,20,s=>{s.far(1900+Math.random()*500,{d:.05,g:.02,pan:Math.random()*2-1,wet:1})}],[24,50,s=>s.farHiss(300,{d:2.4,g:.05,q:.6,pan:.7})]]},
  sky:`vec3 sky(vec3 d){return vec3(.006,.006,.007)+vec3(.05,.035,.02)*pow(max(0.,abs(d.x)),40.);}`,
  panes:[]
};
export {light};

function signs(g){
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},text=(t,x,y,size,c,al='left',f=FONT)=>{g.fillStyle=c;g.font=`${size}px ${f}`;g.textAlign=al;g.textBaseline='alphabetic';g.fillText(t,x,y)};g.clearRect(0,0,S,S);
  box(0,0,640,96,'#16243a');box(0,84,640,12,'#9b2226');text('POCKET 8',320,74,76,'#f4ecd8','center');box(20,30,60,34,'#5fe0d0');text('24',50,58,30,'#0b1326','center');box(560,30,60,34,'#5fe0d0');text('24',590,58,30,'#0b1326','center');
  // the map: six pockets and one more
  box(0,96,512,256,'#f1e8d2');text('THE NIGHT LINE',256,136,38,'#16243a','center');g.strokeStyle='#9b2226';g.lineWidth=11;g.lineJoin='round';g.beginPath();g.moveTo(50,300);g.lineTo(50,190);g.lineTo(256,190);g.lineTo(462,190);g.lineTo(462,300);g.lineTo(256,300);g.closePath();g.stroke();g.strokeStyle='#1c6a72';g.lineWidth=8;g.beginPath();g.moveTo(256,300);g.lineTo(340,246);g.lineTo(430,246);g.stroke();
  [[50,190],[256,190],[462,190],[462,300],[256,300],[50,300]].forEach(([x,y],i)=>{g.fillStyle='#f1e8d2';g.strokeStyle='#16243a';g.lineWidth=5;g.beginPath();g.arc(x,y,13,0,TAU);g.fill();g.stroke();text(String(i+1),x,y+8,22,'#16243a','center')});g.fillStyle='#0b0b0c';g.beginPath();g.arc(430,246,15,0,TAU);g.fill();text('8',430,254,22,'#fff','center');text('you are here, probably',150,250,19,'#16243a','center',TEXT);
  box(512,96,176,256,'#c9571b');text('SOUP',600,150,60,'#fff4dc','center');g.fillStyle='#fff4dc';g.beginPath();g.ellipse(600,262,58,20,0,0,TAU);g.fill();g.beginPath();g.moveTo(542,262);g.quadraticCurveTo(548,318,600,320);g.quadraticCurveTo(652,318,658,262);g.fill();g.fillStyle='#e8b91c';g.beginPath();g.ellipse(600,260,46,13,0,0,TAU);g.fill();g.strokeStyle='#fff4dc';g.lineWidth=5;for(const x of [576,600,624]){g.beginPath();g.moveTo(x,236);g.bezierCurveTo(x-12,220,x+12,206,x,186);g.stroke()}
  box(688,96,176,256,'#f1e8d2');text('LOST',776,150,58,'#9b2226','center');g.fillStyle='#2f74b8';g.beginPath();g.moveTo(712,250);g.lineTo(716,214);g.quadraticCurveTo(738,226,752,206);g.lineTo(790,236);g.quadraticCurveTo(836,240,838,256);g.closePath();g.fill();box(710,250,130,10,'#16243a');g.strokeStyle='#f4ecd8';g.lineWidth=3;for(let i=0;i<3;i++){g.beginPath();g.moveTo(758+i*10,216+i*7);g.lineTo(748+i*10,228+i*7);g.stroke()}text('one left shoe',776,296,23,'#16243a','center',TEXT);text('very fast',776,324,20,'#16243a','center',TEXT);
  box(864,96,160,256,'#1c6a72');text('MIND',944,146,52,'#ffd071','center');text('THE GAP',944,190,40,'#f4ecd8','center');text('and',944,220,22,'#f4ecd8','center',TEXT);text('THE CAT',944,262,40,'#f4ecd8','center');g.fillStyle='#ff9a3c';for(const [x,y,r] of [[944,322,15],[924,302,7],[938,296,7],[952,296,7],[966,302,7]]){g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
  // keys, display
  box(0,352,192,256,'#16181c');'123456789 0 '.split('').forEach((n,i)=>{if(n===' ')return;const x=32+(i%3)*64,y=384+Math.floor(i/3)*64;g.fillStyle='#e4d8ba';g.beginPath();g.roundRect(x-25,y-25,50,50,8);g.fill();text(n,x,y+15,40,'#16181c','center')});box(192,352,192,64,'#071310');text('88',288,402,50,'#7ff5dd','center');
  box(384,352,256,64,'#16181c');text('CLOSED',512,402,50,'#ff7a5a','center');box(384,416,384,96,'#23413c');text('NEWS & SOUP',576,486,64,'#f4ecd8','center');box(640,352,384,64,'#fff0d0');text('COLD DRINKS',832,402,52,'#a5242a','center');
  box(768,416,256,192,'#f1e8d2');text('THE LATE EDITION',896,452,29,'#16181c','center');box(784,462,224,3,'#16181c');text('BALL FOUND',896,496,34,'#16181c','center');text('IN CORNER',896,528,34,'#16181c','center');for(let i=0;i<4;i++)box(786,544+i*14,220-(i===3?90:0),4,'#8a8478');
  g.save();g.translate(480,608);g.fillStyle='#fbf4e0';g.beginPath();g.arc(0,0,95,0,TAU);g.fill();g.strokeStyle='#16181c';for(let i=0;i<12;i++){g.lineWidth=i%3?5:10;g.beginPath();g.moveTo(0,-88);g.lineTo(0,i%3?-76:-68);g.stroke();g.rotate(TAU/12)}g.restore();text('24',480,576,20,'#9b2226','center');
  box(576,512,128,192,'#e8b91c');text('WET?',640,560,48,'#16181c','center');g.strokeStyle='#16181c';g.lineWidth=9;g.lineCap='round';g.beginPath();g.arc(648,590,9,0,TAU);g.fill();g.moveTo(640,604);g.lineTo(622,640);g.lineTo(650,656);g.lineTo(628,684);g.moveTo(634,614);g.lineTo(604,604);g.moveTo(634,614);g.lineTo(668,626);g.stroke();
  box(0,608,384,96,'#10231f');text('ROLLING RACK CLUB',192,678,50,'#ffd071','center');
}
