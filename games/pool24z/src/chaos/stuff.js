// The prop room of China Mode: every thing that can fall, drive or dance through the picture. Things that exist many times are drawn in
// one call (crowd.js), single things one by one. All shapes are made by hand from simple parts, nothing is loaded.
import {Many,figure,small,skeleton,coat} from '../crowd.js';
import {K} from '../roomkit.js';
import {Texture} from '../gl.js';
import {Mesh} from '../mesh.js';
import {Q,TAU} from '../math.js';
import {EX,EZ,RAIL_TOP} from '../model.js';

export const FL=-.79;
// Four sloping sides and a top. half width x0 from z0 to z1 below, x1 from z2 to z3 above
const taper=(m,[x0,z0,z1],y0,[x1,z2,z3],y1,top=true)=>{const a=[-x0,y0,z0],b=[x0,y0,z0],c=[x0,y0,z1],d=[-x0,y0,z1],A=[-x1,y1,z2],B=[x1,y1,z2],C=[x1,y1,z3],D=[-x1,y1,z3];m.quad(d,c,C,D);m.quad(b,a,A,B);m.quad(c,b,B,C);m.quad(a,d,D,A);if(top)m.quad(D,C,B,A)};
const jag=a=>.8+.14*Math.sin(a*5+1)+.09*Math.sin(a*9+2)+.06*Math.sin(a*17);

// ── things ──
const S={
  // 4.1 m long, looks towards +z. White paint takes the color of each car.
  car(m){
    m.use('#ffffff',{r:.22,m:.1});taper(m,[.84,-2,2],.3,[.86,-2.02,1.98],.62,false);taper(m,[.86,-2.02,1.98],.62,[.76,-1.9,1.72],.82);m.use('#101418',{r:.08,m:.2});taper(m,[.75,-1.5,.95],.82,[.58,-1.05,.2],1.3,false);m.use('#ffffff',{r:.22,m:.1});taper(m,[.6,-1.1,.24],1.3,[.55,-1,.14],1.35);for(const s of [-1,1]){m.rod([s*.755,.82,.97],[s*.585,1.31,.2],.03,.03,{sides:5});m.rod([s*.755,.82,-1.5],[s*.585,1.31,-1.06],.04,.04,{sides:5});m.rod([s*.755,.82,-.25],[s*.59,1.31,-.3],.03,.03,{sides:5})}
    m.use('#1b1d21',{r:.6});m.box(0,.24,0,1.62,.12,3.9);m.box(0,.34,2,1.5,.16,.08,{bevel:.02});m.box(0,.34,-2.02,1.5,.16,.08,{bevel:.02});m.use('#fff6d8',{r:.2,g:2.4});for(const s of [-1,1])m.box(s*.62,.56,1.985,.3,.12,.04,{bevel:.02});m.use('#ff2a20',{r:.3,g:1.6});for(const s of [-1,1])m.box(s*.62,.56,-2.01,.3,.1,.04,{bevel:.02});
    for(const [x,z] of [[-.78,1.25],[.78,1.25],[-.78,-1.3],[.78,-1.3]])m.in(()=>{m.use('#141416',{r:.85});m.lathe([[0,-.11],[.3,-.11],[.33,-.07],[.33,.07],[.3,.11],[0,.11]],{sides:16});m.use('#c8ccd0',{r:.25,m:.9});m.lathe([[.19,.1],[.18,.118],[0,.122]],{sides:10});m.lathe([[0,-.122],[.18,-.118],[.19,-.1]],{sides:10})},x,.33,z,0,0,Math.PI/2);
  },
  crate(m){m.use('#b98a52',{r:.8,t:'planks'});m.box(0,0,0,.5,.5,.5,{bevel:.01});m.use('#8f6637',{r:.8,t:'wood'});for(const s of [-1,1]){m.box(0,.0,s*.255,.5,.07,.02);m.box(0,.43,s*.255,.5,.07,.02);m.box(s*.255,0,0,.02,.07,.5);m.box(s*.255,.43,0,.02,.07,.5)}},
  chair(m){m.use('#ffffff',{r:.6});m.box(0,.43,0,.42,.05,.42,{bevel:.015});m.box(0,.55,-.19,.4,.4,.035,{bevel:.012});m.use('#2c2e33',{r:.4,m:.6});for(const [x,z] of [[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]])m.rod([x,0,z],[x,z<0?.9:.44,z],.016,.016,{sides:6})},
  sofa(m){K.sofa(m,0,0,0,1.8,'#ffffff',{y:0})},
  cart(m){K.cart(m,0,0,0,{y:0,c:'#e2e8ee'})},
  brick(m){m.use('#a8452f',{r:.95,t:'concrete'});m.box(0,-.035,0,.2,.07,.1,{bevel:.006})},
  ball(m){m.use('#ffffff',{r:.1});m.ball(0,0,0,1,1,1,{sides:10,rows:7})},
  round(m){m.use('#ffffff',{r:.18});m.ball(0,0,0,1,1,1,{sides:28,rows:18})},
  beach(m){const C=['#ff4f6d','#ffffff','#39b6ff','#ffffff','#ffd23e','#ffffff'];C.forEach((c,i)=>{m.use(c,{r:.35});m.sheet((u,v)=>{const a=(i+u)/6*TAU,b=(v-.5)*Math.PI;return [Math.cos(b)*Math.sin(a),Math.sin(b),Math.cos(b)*Math.cos(a)]},5,16)})},
  basket(m){m.use('#e0702a',{r:.8,t:'leather'});m.ball(0,0,0,1,1,1,{sides:22,rows:14});m.use('#1c1410',{r:.8});for(const [rx,rz] of [[0,0],[Math.PI/2,0],[0,Math.PI/2]])m.ring(0,0,0,1,.022,{sides:26,tube:4,rx,rz})},
  bill(m){m.use('#8fd18a',{r:.9});m.box(0,-.002,0,.15,.004,.066);m.use('#e9ffe2',{r:.9});m.ball(0,.0015,0,.02,.002,.02,{sides:8,rows:3})},
  cone(m){m.use('#d99b4e',{r:.8});m.lathe([[0,0],[.045,.14],[.05,.145]],{sides:9});m.use('#ffffff',{r:.45});m.lathe([[.052,.14],[.062,.165],[.05,.195],[.05,.2],[.034,.228],[.033,.232],[.014,.26],[0,.275]],{sides:11,wave:a=>1+.05*Math.sin(a*5)})},
  blob(m){m.use('#ffffff',{r:.4});m.ball(0,0,0,1,.8,1,{sides:9,rows:6})},
  cup(m){m.use('#ffffff',{r:.6});m.lathe([[0,0],[.16,0],[.235,.52],[.24,.52],[.25,.54],[.235,.55]],{sides:26});m.use('#d2232a',{r:.55});m.lathe([[.187,.16],[.214,.35],[.212,.36]],{sides:26});m.use('#1f57a8',{r:.55});m.lathe([[.181,.11],[.1885,.16]],{sides:26});m.use('#fff6e6',{r:.5});m.lathe([[.235,.52],[.2,.6],[.16,.63],[.15,.68],[.08,.71],[.06,.76],[0,.8]],{sides:22,wave:a=>1+.05*Math.sin(a*4)});m.use('#e03c42',{r:.5});m.rod([.07,.6,.04],[.17,.98,.1],.014,.014,{sides:7});m.ball(.18,1,.105,.035,.05,.012,{sides:8});m.use('#3a2418',{r:.7});for(let i=0;i<9;i++)m.box(Math.cos(i*2.4)*.12,.645+(i%3)*.02,Math.sin(i*2.4)*.12,.035,.02,.03,{bevel:.004})},
  cube(m){m.use('#2f6fc4',{r:.95,t:'plaster'});m.box(0,-.5,0,1,1,1,{bevel:.05});m.use('#f0f2f5',{r:.8});for(const [x,z] of [[0,.502],[0,-.502]])m.quad(...(z>0?[[-.5,-.5,z],[.5,-.5,z],[.5,.08,z],[-.5,.08,z]]:[[.5,-.5,z],[-.5,-.5,z],[-.5,.08,z],[.5,.08,z]]));for(const x of [.502,-.502])m.quad(...(x>0?[[x,-.5,.5],[x,-.5,-.5],[x,.08,-.5],[x,.08,.5]]:[[x,-.5,-.5],[x,-.5,.5],[x,.08,.5],[x,.08,-.5]]));m.use('#1d4f95',{r:1});m.ball(0,.5,0,.34,.1,.34,{sides:16,from:.5})},
  bag(m){m.use('#ffffff',{r:.5,t:'ribs'});m.box(0,.05,0,.34,.5,.22,{bevel:.03});m.use('#202226',{r:.5});m.rod([-.09,.55,0],[-.09,.72,0],.008,.008,{sides:4});m.rod([.09,.55,0],[.09,.72,0],.008,.008,{sides:4});m.box(0,.72,0,.2,.03,.03);for(const s of [-1,1])m.ball(s*.13,.03,0,.03,.03,.03,{sides:6})},
  tug(m){m.use('#f0b323',{r:.4});m.box(0,.16,0,1,.42,1.5,{bevel:.05});m.box(0,.58,-.35,.9,.2,.7,{bevel:.03});m.use('#22252a',{r:.6});m.box(0,.6,.15,.8,.06,.4);m.rod([0,.6,.42],[0,1,.3],.02,.02,{sides:6});m.ring(0,1.02,.3,.16,.015,{rx:.5});for(const [x,z] of [[-.45,.5],[.45,.5],[-.45,-.5],[.45,-.5]])m.ball(x,.17,z,.08,.17,.17,{sides:10});m.use('#ff7a1a',{g:2});m.ball(.36,.84,-.5,.05,.07,.05)},
  flat(m){m.use('#8a9097',{r:.5,m:.5});m.box(0,.24,0,1,.06,1.5);for(const s of [-1,1])m.rod([s*.45,.3,-.72],[s*.45,.8,-.72],.02,.02,{sides:5});m.rod([-.45,.8,-.72],[.45,.8,-.72],.02,.02,{sides:5});m.rod([0,.26,.75],[0,.26,1.1],.02,.02,{sides:5});m.use('#16171a',{r:.8});for(const [x,z] of [[-.4,.5],[.4,.5],[-.4,-.5],[.4,-.5]])m.ball(x,.12,z,.05,.12,.12,{sides:9})},
  hoop(m){m.use('#2b2f36',{r:.4,m:.6});m.rod([0,0,-.5],[0,2.2,-.5],.06,.05);m.rod([0,2.2,-.5],[0,2.35,-.1],.05,.04);m.box(0,0,-.5,.9,.08,.9,{bevel:.02});m.use('#f4f6f8',{r:.3});m.box(0,1.95,-.08,1.3,.85,.05,{bevel:.01});m.use('#e04a2a',{r:.5});for(const [x,y,w,h] of [[0,2.14,.5,.03],[0,2.48,.5,.03]])m.box(x,y,-.05,w,h,.01);for(const s of [-1,1])m.box(s*.24,2.14,-.05,.03,.36,.01);m.use('#ff5a1f',{r:.4});m.ring(0,2.1,.22,.23,.016,{sides:22,tube:6});m.use('#f8f8f8',{r:.9});for(let i=0;i<10;i++){const a=i/10*TAU,b=a+.3;m.rod([Math.cos(a)*.23,2.1,.22+Math.sin(a)*.23],[Math.cos(b)*.14,1.72,.22+Math.sin(b)*.14],.005,.005,{sides:4,caps:false});m.rod([Math.cos(a)*.23,2.1,.22+Math.sin(a)*.23],[Math.cos(a-.3)*.14,1.72,.22+Math.sin(a-.3)*.14],.005,.005,{sides:4,caps:false})}},
  drum(m){m.in(()=>{m.use('#c8202c',{r:.35});m.lathe([[.3,-.12],[.3,.12]],{sides:20});m.use('#e8c25a',{r:.25,m:.9});m.lathe([[.3,-.13],[.315,-.12],[.315,-.095],[.3,-.09]],{sides:20});m.lathe([[.3,.09],[.315,.095],[.315,.12],[.3,.13]],{sides:20});m.use('#f6f2e6',{r:.8});m.lathe([[.3,.12],[0,.125]],{sides:20});m.lathe([[0,-.125],[.3,-.12]],{sides:20})},0,1.02,.34,0,0,Math.PI/2)},
  horn(m){m.use('#f0c24a',{r:.16,m:1});m.rod([.06,1.45,.1],[.06,1.45,.5],.014,.016,{sides:8});m.in(()=>m.lathe([[.016,0],[.03,.1],[.06,.18],[.13,.24],[.14,.245],[.05,.19],[.012,.12]],{sides:16}),.06,1.45,.48,Math.PI/2,0,0);m.ring(.06,1.38,.3,.06,.011,{rz:Math.PI/2});m.use('#20160a',{r:.9});},
  shako(m){m.use('#ffffff',{r:.6});m.rod([0,1.74,0],[0,1.95,.01],.1,.115,{sides:12});m.use('#f0c24a',{r:.2,m:1});m.rod([0,1.74,0],[0,1.765,0],.108,.108,{sides:12});m.box(0,1.74,.11,.14,.012,.07);m.use('#ffffff',{r:.9});m.ball(0,2.03,.03,.035,.09,.035,{sides:8})},
  cap(m){m.use('#ffffff',{r:.6});m.ball(0,1.71,0,.108,.1,.112,{sides:12,from:.5});m.box(0,1.71,.13,.15,.014,.11,{bevel:.005})},
  apron(m){m.use('#ffffff',{r:.8});m.box(0,.72,.135,.3,.62,.02,{bevel:.008});m.use('#d2232a',{r:.7});m.box(0,1.14,.147,.13,.07,.008)},
  wig(m){m.use('#f4f1e8',{r:.95});m.ball(0,1.69,-.02,.13,.12,.125,{sides:12,from:.4});for(const s of [-1,1])for(let i=0;i<4;i++)m.ball(s*.115,1.66-i*.055,-.01,.035,.03,.05,{sides:7});m.use('#15141a',{r:.9});m.lathe([[.4,.3],[.3,.9],[.25,1.35],[.16,1.47]],{sides:12})},
  shades(m){m.use('#050506',{r:.06});m.box(0,1.632,.098,.2,.055,.03,{bevel:.012});for(const s of [-1,1])m.box(s*.1,1.65,.03,.012,.02,.15)},
  camera(m){m.use('#17181b',{r:.5});m.box(0,1.56,.38,.16,.11,.09,{bevel:.012});m.rod([0,1.615,.42],[0,1.615,.54],.045,.05,{sides:12});m.box(0,1.67,.38,.07,.05,.05);m.use('#e9f4ff',{r:.3,g:.8});m.box(0,1.69,.406,.055,.03,.01)},
  vac(m){m.use('#ffffff',{r:.3});m.box(0,.04,0,.34,.26,.5,{bevel:.06});m.use('#26282d',{r:.5});m.box(0,.3,-.05,.2,.05,.3,{bevel:.02});for(const s of [-1,1])m.in(()=>m.ring(0,0,0,.09,.03,{sides:14,tube:6}),s*.18,.1,-.15,0,0,Math.PI/2);m.rod([0,.02,1],[0,.02,1.16],.02,.02);m.box(0,.01,1.1,.42,.06,.14,{bevel:.015})},
  heli(m){m.use('#2c5f8a',{r:.3,m:.2});m.ball(0,.2,.1,.62,.62,1.05,{sides:22});m.in(()=>m.rod([0,0,0],[0,.18,-2.5],.24,.07,{sides:12}),0,.35,-.6);m.use('#0e141b',{r:.06,m:.3});m.ball(0,.28,.42,.56,.5,.8,{sides:20});m.use('#f0c23c',{r:.4});m.box(0,.5,-3.15,.04,.6,.3,{bevel:.01});m.box(0,.2,-.2,1.27,.07,.9,{bevel:.02});m.use('#22252a',{r:.5,m:.4});m.rod([0,.8,0],[0,1.05,0],.07,.05);for(const s of [-1,1]){m.rod([s*.5,-.62,-.8],[s*.5,-.62,.95],.03,.03,{sides:7});for(const z of [-.35,.5])m.rod([s*.34,-.2,z],[s*.5,-.62,z],.02,.02,{sides:5})}m.in(()=>m.box(0,-.35,0,.02,.7,.07),.06,.58,-3.2)},
  rotor(m){m.use('#1a1c20',{r:.6});m.ball(0,0,0,.09,.05,.09);for(let i=0;i<4;i++)m.in(()=>m.box(1.05,-.008,0,2,.016,.13),0,0,0,0,i*Math.PI/2,0)},
  // A giant hand that comes from above. pinch: thumb and finger are closed
  hand(m,pinch=false){
    const skin='#d9a07a',L=(...p)=>{for(let i=1;i<p.length;i++){m.rod(p[i-1],p[i],.052-.006*i,.047-.006*i,{sides:10});m.ball(...p[i],.047-.006*i,.047-.006*i,.047-.006*i,{sides:10})}};m.use(skin,{r:.62});m.ball(0,.44,0,.15,.17,.085,{sides:16});m.rod([0,.5,0],[0,.82,0],.085,.1,{sides:14});const o=pinch?0:.07;
    L([-.1,.42,.02],[-.15,.3,.05],[-.075-o,.16,.03],[-.02-o,.045,.0]);L([.08,.36,.02],[.13,.24,.05],[.085+o,.13,.03],[.02+o,.045,0]);L([.03,.33,.03],[.07,.2,.1],[.06,.17,.16]);L([-.02,.33,.03],[.01,.2,.1],[.01,.19,.16]);L([-.07,.35,.03],[-.05,.23,.1],[-.04,.22,.15]);
    m.use('#f3d9c8',{r:.35});m.ball(.02+o,.05,.036,.02,.026,.01,{sides:8});m.use('#f2f3f5',{r:.7});m.rod([0,.78,0],[0,.9,0],.125,.13,{sides:16});m.use('#1b1f2b',{r:.85});m.rod([0,.88,0],[0,3.6,0],.15,.24,{sides:16});m.use('#e6c35a',{r:.2,m:1});for(let i=0;i<3;i++)m.ball(.13,.95+i*.06,.06,.014,.014,.014,{sides:7});
  },
  pinch(m){S.hand(m,true)},
  // A hole in a wall with broken bricks around it, 2 m wide, looks towards +z
  hole(m){m.in(()=>{m.use('#050507',{r:1});m.lathe([[1.02,.0],[0,.002]],{sides:26,wave:jag})},0,0,0,Math.PI/2,0,0);for(let i=0;i<34;i++){const a=i/34*TAU,r=1.04*jag(a),q=Math.sin(i*7.3);m.in(()=>{m.use(['#a8452f','#93402c','#b65a40'][i%3],{r:.95,t:'concrete'});m.box(0,-.05,0,.24,.1,.12+q*.05)},Math.cos(a)*r,-Math.sin(a)*r,.01,q*.3,q*.2,i%2?.1:-.05)}},
  disco(m){m.use('#cfd6de',{r:.08,m:1});for(let j=0;j<11;j++){const b=(j+.5)/11*Math.PI-Math.PI/2,n=Math.max(4,Math.round(Math.cos(b)*22));for(let i=0;i<n;i++){const a=i/n*TAU;m.in(()=>m.box(0,-.05,0,.1,.1,.012,{skip:'-z'}),Math.cos(b)*Math.sin(a)*.39,Math.sin(b)*.39,Math.cos(b)*Math.cos(a)*.39,-b,a,0)}}m.use('#3a3f47',{r:.4,m:.8});m.ball(0,0,0,.385,.385,.385,{sides:18});m.rod([0,.38,0],[0,.5,0],.03,.03);m.use('#15161a',{r:.8});m.rod([0,.5,0],[0,4,0],.008,.008,{sides:4,caps:false})},
  bench(m){m.use('#5a3420',{r:.4,t:'wood'});m.box(0,0,0,2.1,1.05,.5,{bevel:.02});m.box(0,1.05,0,2.25,.06,.62,{bevel:.015});for(let i=-1;i<2;i++)m.box(i*.66,.2,.255,.5,.66,.02,{bevel:.008});m.use('#e0b84c',{r:.2,m:1});m.ring(0,.62,.27,.17,.018,{rx:Math.PI/2});m.use('#121214',{r:.3});m.ball(0,.62,.27,.12,.12,.03,{sides:16})},
  gavel(m){m.use('#6b3d22',{r:.3,t:'wood'});m.rod([0,0,0],[0,.26,0],.013,.016);m.rod([-.08,.26,0],[.08,.26,0],.045,.045);m.use('#e0b84c',{r:.2,m:1});m.rod([-.02,.26,0],[.02,.26,0],.048,.048)},
  // A door with a piece of wall, as if it had been cut out of another house
  frame(m,w=1.1){m.use('#4a2f20',{r:.5,t:'wood'});for(const s of [-1,1])m.box(s*.58,0,0,.14,2.2,.2,{bevel:.01});m.box(0,2.2,0,1.3,.16,.2,{bevel:.01});for(const s of [-1,1]){const x=s*(.65+w/2);m.use('#b4563c',{r:.95,t:'brick'});m.box(x,0,0,w,2.5,.12);m.use('#e9dfca',{r:.6});m.box(x,0,.065,w,.12,.02);m.box(x,0,-.065,w,.12,.02);m.use('#8d3f2b',{r:.95,t:'concrete'});for(let i=0;i<9;i++)m.box(s*(.65+w+.05+(i%2)*.05),.08+i*.27,0,.18,.11,.118)}m.use('#b4563c',{r:.95,t:'brick'});m.box(0,2.36,0,1.3,.14,.12);m.use('#35ff8a',{g:1.6});m.box(0,2.395,.065,.42,.07,.02)},
  door(m){S.frame(m,.2)},
  counter(m){m.use('#f2f3f5',{r:.35});m.box(0,0,0,3.4,1,.6,{bevel:.02});m.use('#d2232a',{r:.35});m.box(0,.62,.01,3.42,.18,.6);m.use('#1f57a8',{r:.35});m.box(0,.44,.01,3.42,.06,.6);m.use('#c9ced4',{r:.2,m:.9});m.box(0,1,0,3.5,.05,.72,{bevel:.01});for(const x of [-1.1,-.35]){m.box(x,1.05,-.05,.5,.72,.42,{bevel:.03});m.use('#17181b',{r:.4});m.box(x,1.12,.17,.36,.3,.02);m.use('#c9ced4',{r:.2,m:.9});m.rod([x,1.38,.16],[x,1.38,.3],.02,.02);m.rod([x,1.38,.28],[x,1.28,.28],.022,.03)}m.use('#d2232a',{r:.5});for(const s of [-1,1])m.rod([s*1.65,1,-.25],[s*1.65,2.5,-.25],.03,.03,{sides:8})},
  tv(m){m.use('#15161a',{r:.35});m.box(0,-.33,-.05,1.12,.66,.07,{bevel:.015});m.rod([-.3,.33,-.05],[-.3,3,-.05],.008,.008,{sides:4,caps:false});m.rod([.3,.33,-.05],[.3,3,-.05],.008,.008,{sides:4,caps:false})},
  board(m){m.use('#ffffff',{r:.5,t:'sign',g:.9});m.quad([-.5,-.5,0],[.5,-.5,0],[.5,.5,0],[-.5,.5,0],{uv:[0,0,1,1],cut:9});m.quad([.5,-.5,-.004],[-.5,-.5,-.004],[-.5,.5,-.004],[.5,.5,-.004],{uv:[0,0,1,1],cut:9})},
  stick(m){m.use('#e3c08a',{r:.3,t:'wood'});m.rod([0,0,0],[0,0,1],.5,.5,{sides:12});for(let i=0;i<5;i++){m.use(i%2?'#1c1410':'#e8b84c',{r:.3,m:i%2?0:.8});m.rod([0,0,.1+i*.2],[0,0,.102+i*.2],.54,.54,{sides:12})}},
  cable(m){m.use('#26282d',{r:.6,m:.5});m.rod([0,0,0],[0,0,1],.5,.5,{sides:5,caps:false})},
  pane(m){m.use('#ffffff',{r:.9,t:'sign',g:1});m.quad([-.5,-.5,0],[.5,-.5,0],[.5,.5,0],[-.5,.5,0],{uv:[0,1,1,0],cut:9});m.use('#8f7c33',{r:.8});for(const s of [-1,1]){m.box(s*.51,-.52,0,.02,1.04,.1);m.box(0,s*.51-.01,0,1.02,.02,.1)}},
  sun(m){m.use('#ffb27a',{r:1,g:1.25});m.in(()=>m.lathe([[1,0],[0,.002]],{sides:44}),0,0,0,Math.PI/2,0,0)},
  beam(m){m.use('#ffffff',{r:1,g:1});m.lathe([[.02,0],[1,-1]].reverse(),{sides:18})},
  plank(m){m.use('#d9c78a',{r:.85,t:'plaster'});m.box(0,0,0,2.4,2.9,.08);m.use('#8f8250',{r:.8});m.box(0,0,.045,2.4,.12,.02)},
  shutter(m){m.use('#9aa2ab',{r:.45,m:.5,t:'ribs'});m.box(0,0,0,2.2,2.2,.05);m.use('#33373d',{r:.6});m.box(0,2.2,0,2.4,.4,.14);for(const s of [-1,1])m.box(s*1.15,0,0,.1,2.3,.12)},
  trunk(m){m.use('#3b6f3a',{r:.9});m.rod([0,0,0],[.1,1.9,0],.09,.06,{sides:8});for(let i=0;i<7;i++){const a=i/7*TAU;m.tube([[.1,1.9,0],[.1+Math.cos(a)*.4,2.15,Math.sin(a)*.4],[.1+Math.cos(a)*.95,1.8,Math.sin(a)*.95]],.05,{sides:5,flat:.3})}},
  jet(m){m.use('#f4f6f8',{r:.25});m.in(()=>m.lathe([[0,-.5],[.03,-.47],[.05,-.4],[.052,.25],[.03,.42],[0,.5]].map(p=>[p[0],p[1]]),{sides:12}),0,0,0,-Math.PI/2,0,0);m.use('#2a6fd0',{r:.3});m.prism([[-.5,.12],[-.5,.06],[0,-.12],[.5,.06],[.5,.12],[0,.04]].map(p=>[p[0],-p[1]]).reverse(),-.01,.006);m.box(0,.03,-.42,.012,.16,.09);m.box(0,.03,-.42,.3,.01,.06)},
  // ── things of single maps (local.js) ──
  die(m){m.use('#ffffff',{r:.22});m.box(0,-.5,0,1,1,1,{bevel:.1});m.use('#15151a',{r:.5});const P={1:[[0,0]],2:[[-.25,-.25],[.25,.25]],3:[[-.27,-.27],[0,0],[.27,.27]],4:[[-.25,-.25],[.25,.25],[-.25,.25],[.25,-.25]],5:[[-.27,-.27],[.27,.27],[-.27,.27],[.27,-.27],[0,0]],6:[[-.25,-.28],[.25,-.28],[-.25,0],[.25,0],[-.25,.28],[.25,.28]]},d=.495,F={1:(a,b)=>[a,d,b],6:(a,b)=>[a,-d,b],2:(a,b)=>[a,b,d],5:(a,b)=>[a,b,-d],3:(a,b)=>[d,a,b],4:(a,b)=>[-d,a,b]};for(const n in P)for(const [a,b] of P[n]){const p=F[n](a,b),s=p.map(v=>Math.abs(v)===d?.018:.088);m.ball(...p,...s,{sides:10,rows:6})}},
  lantern(m){m.use('#ffffff',{r:.7,g:1.15});m.lathe([[.06,0],[.13,.03],[.175,.1],[.185,.15],[.175,.2],[.13,.27],[.06,.3]],{sides:14,wave:a=>1+.03*Math.cos(a*14)});m.use('#e0b040',{r:.3,m:.8});m.rod([0,-.02,0],[0,.01,0],.07,.07,{sides:10});m.rod([0,.29,0],[0,.32,0],.07,.07,{sides:10});m.use('#e8a02a',{r:.9});m.rod([0,-.02,0],[0,-.16,0],.012,.022,{sides:5})},
  fish(m){m.use('#ffffff',{r:.25});m.ball(0,0,0,.032,.062,.12,{sides:14,rows:9});m.use('#f4f6fa',{r:.3});m.ball(0,0,.035,.0335,.064,.016,{sides:12,rows:7});m.use('#f0c070',{r:.5});for(const s of [-1,1])m.quad([0,s*.065,-.175],[0,0,-.085],[.004,0,-.085],[.004,s*.065,-.175],{two:true});m.ball(0,0,-.135,.006,.055,.04,{sides:8,rows:6});m.ball(0,.066,-.01,.005,.03,.05,{sides:8,rows:5});for(const s of [-1,1]){m.use('#ffffff',{r:.1});m.ball(s*.026,.014,.082,.011,.013,.013,{sides:8,rows:6});m.use('#0a0a0c',{r:.05});m.ball(s*.034,.014,.085,.005,.007,.007,{sides:6,rows:5})}},
  eye(m){m.use('#f6f3ea',{r:.12,g:.35});m.ball(0,0,0,1,1,1,{sides:22,rows:14});m.use('#3f8f6a',{r:.1,g:.5});m.ball(0,0,.72,.52,.52,.36,{sides:18,rows:8});m.use('#050506',{r:.04});m.ball(0,0,.9,.26,.26,.2,{sides:14,rows:7})},
  record(m){m.use('#101013',{r:.18});m.rod([0,-.003,0],[0,.003,0],.15,.15,{sides:26});m.use('#ffffff',{r:.6});m.rod([0,-.0045,0],[0,.0045,0],.05,.05,{sides:16});m.use('#101013');m.rod([0,-.0055,0],[0,.0055,0],.007,.007,{sides:6})},
  token(m){m.use('#e8b83c',{r:.2,m:1});m.rod([0,-.003,0],[0,.003,0],.022,.022,{sides:10})},
  pizza(m){m.use('#c98a3c',{r:.8});m.box(0,-.012,0,.17,.018,.13,{bevel:.006});m.use('#d8402a',{r:.6});m.box(0,.006,0,.155,.004,.115);m.use('#f6d070',{r:.6});m.box(0,.009,0,.145,.005,.105,{bevel:.002});m.use('#b02a20',{r:.5});for(const [x,z] of [[-.045,-.025],[.03,.02],[.05,-.03],[-.03,.03]])m.ball(x,.015,z,.016,.004,.016,{sides:8,rows:4})},
  milk(m){m.use('#f6f8fb',{r:.5});m.box(0,-.05,0,.07,.085,.07);m.use('#2f6fd0',{r:.5});m.box(0,-.032,0,.0715,.03,.0715);m.use('#f6f8fb',{r:.5});m.prism([[-.035,-.035],[.035,-.035],[0,-.062]].map(p=>[p[0],-p[1]]),-.035,.035)},
  capsule(m){m.use('#ffffff',{r:.25});m.ball(0,0,0,.05,.05,.05,{sides:14,rows:10});m.use('#eaf3f8',{r:.08});m.ball(0,0,0,.0515,.0515,.0515,{sides:14,rows:9,from:.5});m.use('#c8d0d8',{r:.3});m.ring(0,0,0,.051,.003,{sides:16,tube:4})},
  plush(m){m.use('#ffffff',{r:.95});m.ball(0,0,0,.085,.1,.075,{sides:12,rows:9});m.ball(0,.14,.01,.075,.07,.068,{sides:12,rows:9});for(const s of [-1,1]){m.ball(s*.058,.2,0,.027,.027,.016,{sides:8,rows:6});m.ball(s*.088,.03,.02,.03,.05,.03,{sides:8,rows:6});m.ball(s*.045,-.085,.04,.035,.03,.05,{sides:8,rows:6})}m.use('#f5ead8',{r:.95});m.ball(0,.122,.065,.03,.024,.022,{sides:8,rows:6});m.use('#121214',{r:.2});m.ball(0,.13,.086,.01,.008,.006,{sides:6,rows:4});for(const s of [-1,1])m.ball(s*.028,.155,.07,.008,.009,.006,{sides:6,rows:4})},
  flake(m){m.use('#ffffff',{r:.8});m.box(0,-.002,0,.03,.004,.018)}
};
// One famous guest in a far too big black outfit. A cartoon, 1.8 m tall.
function star(m){
  const P=(l,c,o={})=>m.use(c,{r:.9,b:l,...o}),s9={sides:9};
  for(const [l,s] of [[4,-1],[5,1]]){P(l,'#131316');m.rod([s*.1,.86,0],[s*.12,.16,0],.115,.13,s9);P(l,'#09090a',{r:.45});m.box(s*.12,0,.04,.19,.19,.36,{bevel:.05})}
  P(0,'#0f0f12');m.lathe([[.24,.56],[.29,.74],[.31,1.1],[.3,1.34],[.2,1.5],[.1,1.56],[0,1.57]],{sides:12,wave:a=>.8+.24*Math.abs(Math.cos(a))});P(0,'#1b1b20');m.box(0,.72,.245,.02,.72,.012);
  for(const [l,s] of [[2,-1],[3,1]]){P(l,'#0f0f12');m.ball(s*.25,1.4,0,.13,.13,.13,{sides:9});m.rod([s*.27,1.4,0],[s*.33,1.08,0],.12,.11,s9);m.rod([s*.33,1.1,0],[s*.34,.84,.02],.11,.115,s9);P(l,'#5b3b2a',{r:.7});m.ball(s*.34,.79,.03,.05,.06,.045,{sides:7})}
  P(1,'#5b3b2a',{r:.65});m.rod([0,1.5,0],[0,1.6,.005],.055,.055,{sides:8,caps:false});m.ball(0,1.69,.01,.098,.122,.108,{sides:14,rows:10});P(1,'#0e0b0a',{r:.95});m.ball(0,1.71,-.006,.103,.112,.108,{sides:14,rows:8,from:.56});m.ball(0,1.615,.045,.07,.035,.068,{sides:10});P(1,'#050506',{r:.05});m.box(0,1.668,.1,.2,.062,.03,{bevel:.014});for(const s of [-1,1])m.box(s*.1,1.69,.035,.012,.022,.15);P(1,'#5b3b2a');m.ball(0,1.655,.118,.016,.022,.016,{sides:6});P(0,'#f0c24a',{r:.15,m:1});m.ring(0,1.42,.1,.15,.011,{sides:20,tube:6,rx:.9});
}
// A shop-window dummy: smooth, no face, on a stand
function manny(m){
  const P=(l,c='#e9dccb',o={})=>m.use(c,{r:.28,b:l,...o}),s=(l,a,b,r,q)=>{P(l);m.rod(a,b,r,q,{sides:12});m.ball(...b,q*1.08,q*1.08,q*1.08,{sides:10})};
  for(const [l,x] of [[4,-1],[5,1]]){s(l,[x*.09,.86,0],[x*.09,.46,0],.075,.05);s(l,[x*.09,.46,0],[x*.095,.08,0],.05,.032);P(l);m.ball(x*.095,.04,.05,.04,.04,.1,{sides:10})}P(0);m.lathe([[.13,.82],[.15,.9],[.115,1.08],[.165,1.3],[.15,1.41],[.05,1.47],[0,1.48]],{sides:16,wave:a=>.76+.24*Math.abs(Math.cos(a))});P(0,'#3b3b40',{r:.4,m:.6});m.lathe([[.118,1.075],[.121,1.085],[.118,1.095]],{sides:16,wave:a=>.78+.24*Math.abs(Math.cos(a))});m.box(0,0,0,.42,.02,.42,{bevel:.006});
  for(const [l,x] of [[2,-1],[3,1]]){s(l,[x*.2,1.4,0],[x*.235,1.12,0],.05,.036);s(l,[x*.235,1.12,0],[x*.24,.85,.02],.036,.025);P(l);m.ball(x*.242,.79,.03,.022,.065,.035,{sides:9})}P(1);m.rod([0,1.44,0],[0,1.56,0],.045,.045,{sides:12});m.ball(0,1.67,.005,.088,.125,.1,{sides:16,rows:12});m.ball(0,1.66,.1,.014,.03,.02,{sides:8});
}
// Something tall from the Backrooms that only wants to play. Far too thin, no face
function entity(m){
  const P=(l,c='#0b0b0c')=>m.use(c,{r:.95,b:l}),s=(l,a,b,r,q)=>{P(l);m.rod(a,b,r,q,{sides:7});m.ball(...b,q*1.2,q*1.2,q*1.2,{sides:7})};
  for(const [l,x] of [[4,-1],[5,1]]){s(l,[x*.06,.88,0],[x*.07,.45,.03],.035,.022);s(l,[x*.07,.45,.03],[x*.07,.03,0],.022,.016);P(l);m.box(x*.07,0,.05,.05,.025,.17)}P(0);m.lathe([[.06,.84],[.075,.95],[.05,1.1],[.1,1.33],[.09,1.41],[.03,1.47]],{sides:10,wave:a=>.7+.3*Math.abs(Math.cos(a))});
  for(const [l,x] of [[2,-1],[3,1]]){s(l,[x*.12,1.4,0],[x*.17,1.02,-.02],.026,.018);s(l,[x*.17,1.02,-.02],[x*.18,.6,.03],.018,.012);P(l);for(let i=-1;i<2;i++)m.rod([x*.18,.6,.03+i*.015],[x*(.185+i*.008),.42,.04+i*.035],.008,.004,{sides:4})}P(1);m.rod([0,1.44,0],[0,1.6,.02],.022,.022,{sides:7});m.ball(0,1.72,.02,.062,.13,.075,{sides:12,rows:9});m.use('#e8e2c8',{g:1.1,b:1});for(const x of [-1,1])m.ball(x*.024,1.735,.086,.008,.008,.006,{sides:6});
}
const ACTORS={figure,suit:m=>figure(m,{suit:true}),skeleton,star,manny,entity};
const AWAY={figure:small,suit:m=>small(m,{suit:true})};
const MOST={ball:700,bill:260,brick:90,blob:200,flake:200,cone:60,car:40,chair:60,sofa:40,crate:40,bag:40,cart:12,figure:620,suit:60,skeleton:60,star:3,camera:40,shades:40,shako:30,horn:20,drum:12,cap:30,apron:30,wig:6,basket:12,frame:4,plank:40,shutter:8,flat:8,jet:12,trunk:20,cup:40,round:60,die:12,lantern:60,fish:80,eye:60,record:80,token:420,pizza:90,milk:60,capsule:160,plush:80};

export class Stuff{
  constructor(app){this.app=app;this.v=app.view;this.pools=new Map();this.boards=new Map();this.used=new Set()}
  pool(name){let p=this.pools.get(name);if(!p){const a=ACTORS[name];p=new Many(a||S[name],MOST[name]||24,{people:!!a,small:AWAY[name]||null});this.pools.set(name,p)}return p}
  // One more of something
  put(name,x,y,z,o){this.pool(name).put(x,y,z,o)}
  // Nobody stands between the camera and the table. 1: not in the way, 0: would hide a part of it. top: how high they reach
  clear(dx,dz,top){
    const e=this.v.eye,X=EX+.06,Z=EZ+.06;let a=0,b=1e9;for(const [o,d,h] of [[e[0],dx,X],[e[2],dz,Z]]){if(Math.abs(d)<1e-5){if(Math.abs(o)>h)return 1;continue}const p=(-h-o)/d,q=(h-o)/d;a=Math.max(a,Math.min(p,q));b=Math.min(b,Math.max(p,q))}
    if(a>b||a<=1)return 1;const over=top-e[1]*(1-1/a);return over<=0?1:Math.max(0,1-over/.14);
  }
  // A person. act: DO.…, p: 0 to 1, so that not everybody moves alike. wear: things on top of them that do not move with their arms
  person(x,y,z,yaw,act,p=0,{c=null,s=1,kind='figure',rx=0,rz=0,wear=null,wc=null}={}){
    const e=this.v.eye,dx=x-e[0],dz=z-e[2];s*=this.clear(dx,dz,y+1.92*s);if(s<.02)return;const o={yaw,s,rx,rz,c:c||coat(Math.floor(p*997)),w:act+Math.min(.98,p)};if(dx*dx+dz*dz<.45*s*s&&Math.abs(y+s-e[1])<1.3*s)return;this.pool(kind).put(x,y,z,o);if(wear)for(const w of wear)this.pool(w).put(x,y,z,{yaw,s,rx,rz,c:wc||[1,1,1]});
  }
  // A single thing. s: size or [x, y, z]
  one(name,x,y,z,q,s,o){this.used.add(name);this.v.thing('chaos '+name,()=>{const m=new Mesh();S[name](m);return m},x,y,z,q||[0,0,0,1],s||1,o)}
  // Something between two places: a cable, a very long cue
  span(name,a,b,w,o){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1e-3;this.one(name,...a,Q.between([0,0,1],[d[0]/l,d[1]/l,d[2]/l]),[w,w,l],o)}
  // The picture that was just drawn, hung on a wall: a room in a room in a room. catch() is called at the end of a picture.
  echo(x,y,z,q,w,h){if(this.mirror)this.one('pane',x,y,z,q,[w,h,1],{uSign:this.mirror,uBright:1.15})}
  catch(){
    const gpu=this.v.gpu,gl=gpu.gl,w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;if(!this.mirror)this.mirror=new Texture(gpu,{w:4,h:4,mips:false,plain:true});gl.bindTexture(gl.TEXTURE_2D,this.mirror.id);gl.copyTexImage2D(gl.TEXTURE_2D,0,gl.RGB,0,0,w,h,0);
  }
  // A board with writing on it. paint(g, w, h) is called once, or again when live is set
  board(key,paint,x,y,z,q,w,h,{px=512,glow=1,live=false}={}){
    let b=this.boards.get(key);if(!b){const c=document.createElement('canvas');c.width=px;c.height=Math.max(16,Math.round(px*h/w/16)*16);b={c,t:null,g:c.getContext('2d')};this.boards.set(key,b);paint(b.g,c.width,c.height);b.t=new Texture(this.v.gpu,{w:c.width,h:c.height,source:c,mips:!live,aniso:!live})}else if(live){paint(b.g,b.c.width,b.c.height);b.t.put(b.c)}
    this.one('board',x,y,z,q,[w,h,1],{uSign:b.t,uBright:glow});
  }
  begin(){for(const p of this.pools.values())p.clear()}
  flush(){for(const p of this.pools.values())p.draw(this.v)}
  free(){const v=this.v;for(const p of this.pools.values())p.free(v);this.pools.clear();if(this.mirror){v.gpu.drop(this.mirror);this.mirror=null}for(const b of this.boards.values())v.gpu.drop(b.t);this.boards.clear();for(const n of this.used){const k='chaos '+n,s=v.meshes.get(k);if(s){v.gpu.drop(s);v.meshes.delete(k)}}this.used.clear()}
}

// Small things that fly, bounce and come to rest: bricks, tiny balls, money, ice cream. They never touch the real balls, and what lands
// on the cloth hops off again, so the table stays readable.
export class Swarm{
  constructor(most){this.list=[];this.most=most}
  get n(){return this.list.length}
  // o: r radius, size (drawn size, normally r), c color, life, g gravity, bounce, drag, flutter, spin, glow
  add(kind,x,y,z,vx,vy,vz,o={}){if(this.list.length>=this.most){const i=this.list.findIndex(p=>p.t>p.life*.5);if(i<0)return null;this.list.splice(i,1)}const p={kind,x,y,z,vx,vy,vz,r:.02,c:[1,1,1],life:5,g:9.8,bounce:.45,drag:0,spin:7,t:0,a:Math.random()*6,b:Math.random()*6,still:0,...o};if(!p.size)p.size=p.r;this.list.push(p);return p}
  // Many at once from one place. up, out: how fast. spread: how far apart they begin
  burst(kind,n,[x,y,z],{up=2,out=2,spread=.2,dir=[0,0,0],color=null,...o}={}){for(let i=0;i<n;i++){const a=Math.random()*TAU,k=Math.sqrt(Math.random())*out;this.add(kind,x+(Math.random()-.5)*spread,y+(Math.random()-.5)*spread,z+(Math.random()-.5)*spread,dir[0]+Math.cos(a)*k,dir[1]+up*(.4+Math.random()*.9),dir[2]+Math.sin(a)*k,{...o,c:color?color(i):o.c||[1,1,1],r:(o.r||.02)*(.8+Math.random()*.4),life:(o.life||5)*(.7+Math.random()*.6)})}}
  step(dt,pull=null){
    const keep=[];for(const p of this.list){
      p.t+=dt;if(p.t>p.life)continue;if(pull)pull(p,dt);if(!p.still){
        p.vy-=p.g*dt;if(p.drag){const q=Math.exp(-p.drag*dt);p.vx*=q;p.vy*=q;p.vz*=q}if(p.flutter){p.x+=Math.sin(p.t*3+p.a)*p.flutter*dt;p.z+=Math.cos(p.t*2.3+p.b)*p.flutter*dt}
        const was=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const over=Math.abs(p.x)<EX&&Math.abs(p.z)<EZ;
        if(over&&was-p.r>=-.05&&p.y-p.r<(Math.abs(p.x)<EX-.13&&Math.abs(p.z)<EZ-.13?0:RAIL_TOP)){const top=Math.abs(p.x)<EX-.13&&Math.abs(p.z)<EZ-.13?0:RAIL_TOP;p.y=top+p.r;p.vy=Math.max(.9,Math.abs(p.vy)*Math.max(.5,p.bounce));const l=Math.hypot(p.x,p.z)||1;p.vx+=p.x/l*.5;p.vz+=p.z/l*.5}
        else if(over&&p.y<-.05&&was<-.05&&p.y>FL+.2){if(EX-Math.abs(p.x)<EZ-Math.abs(p.z)){p.x=Math.sign(p.x)*EX;p.vx=Math.sign(p.x)*Math.abs(p.vx)*.5}else{p.z=Math.sign(p.z)*EZ;p.vz=Math.sign(p.z)*Math.abs(p.vz)*.5}}
        else if(p.y-p.r<FL){p.y=FL+p.r;if(Math.abs(p.vy)<.5||p.bounce<=0){p.vy=0;p.vx*=.9;p.vz*=.9;if(Math.hypot(p.vx,p.vz)<.1)p.still=1}else{p.vy=-p.vy*p.bounce;p.vx*=.85;p.vz*=.85}}
      }
      keep.push(p);
    }
    this.list=keep;
  }
  draw(s){for(const p of this.list){const k=Math.min(1,(p.life-p.t)*3),sp=p.still?0:1;if(sp)p.turn=(p.turn||0)+Math.min(.06,this.dt||.016)*p.spin;const a=p.turn||0;s.put(p.kind,p.x,p.y,p.z,{yaw:p.a+a*.6,rx:p.flat&&p.still?0:p.b+a,rz:0,s:p.size*k,c:p.c})}}
  clear(){this.list.length=0}
}
export const RAINBOW=[[1,.82,.1],[.12,.35,.9],[.9,.15,.13],[.4,.2,.65],[1,.5,.1],[.1,.55,.3],[.6,.12,.15],[.06,.06,.07]];
export const ballColor=i=>RAINBOW[((i%8)+8)%8];
