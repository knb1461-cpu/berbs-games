// The Exit, and Kristoff's Room. The room is a draft: what stands in it is known, where exactly it stands is not. See CHAOS-UPDATE.md.
import {TAU,Q,clamp,mix,random} from '../math.js';
import {FONT,TEXT} from '../paint.js';
import {F,brass,steel,black,at,wall,floor,ceiling,plant,tree,book} from '../props.js';
import {make,sheet,words,K,SKY,concorde} from '../roomkit.js';

const tap=(s,a,k='tap')=>a.sound.play(k);

// ── The Exit ──
const OUT=sheet(256,{exit:[0,0,256,96,words('EXIT',{bg:'#0c5a2a',c:'#eafff0'})],back:[0,96,256,96,words('NO WAY BACK IN',{bg:'#e8e4d6',c:'#5a5040',font:TEXT})]});
const hill=(x,z)=>{const r=Math.hypot(x,z);return r<7?0:Math.min(1,(r-7)/12)*(Math.sin(x*.11+1)*1.1+Math.cos(z*.13)*1.0+.9)+Math.max(0,r-34)*.11*(1+.5*Math.sin(Math.atan2(z,x)*6))-(z<-9&&Math.abs(x)<12?clamp((-9-z)/4,0,1)*clamp((12-Math.abs(x))/4,0,1)*clamp((z+34)/6,0,1)*2.1:0)};
const exit=make({id:'exit',size:[9,9,4],signs:OUT,style:{wood:'#a87a48',body:'#7a5430',rough:.45,trim:'#c9a24a',legs:'turned',inlay:'#fff6e0'},lamp:{kind:'glass',glass:'#3a7a4a',accent:'#c9a24a',up:1.7},
  fit(m){m.use('#6a9a3e',{r:1,t:'carpet',w:2});m.sheet((u,v)=>{const a=u*TAU,r=mix(0,75,v*v);const x=Math.cos(a)*r,z=-Math.sin(a)*r;return [x,F-.012+hill(x,z),z]},72,34,{flip:true});
    m.use('#b8a888',{r:1,t:'stone'});const r=random(4);for(let i=-6;i<=6;i++)for(let j=-4;j<=4;j++){if(Math.abs(i)===6&&Math.abs(j)===4)continue;m.use(r.pick(['#b8a888','#a89a7e','#c2b496']),{r:1,t:'stone'});m.box(i*.5+(r()-.5)*.02,F-.05,j*.5,.47,.062,.47,{skip:'-y'})}
    for(const [x,z,h,c] of [[-5.6,-4.2,4.2,'#4a7a34'],[-8.4,1.5,5,'#5a8a3a'],[7.6,-3.4,4.6,'#4a7a34'],[6.6,5.6,4,'#7a8a34'],[-5.4,7.2,4.6,'#4a7a34'],[13,-9,6,'#3f6e30'],[-14,-9,6.4,'#3f6e30'],[15,3,6,'#4a7a34'],[-17,6,6,'#5a8a3a'],[2,13,5.4,'#4a7a34']])tree(m,x,z,h,{leaf:c,trunk:'#5a4630',seed:Math.round(Math.abs(x*7+z)),y:F+hill(x,z)});
    for(let i=0;i<150;i++){const a=r()*TAU,d=3.6+r()*9,x=Math.cos(a)*d,z=Math.sin(a)*d,y=F+hill(x,z);m.use(r.pick(['#5a8a34','#7aa044','#4a7a2e']),{r:1});for(let k=0;k<3;k++)m.rod([x+k*.03,y-.02,z],[x+k*.03+(r()-.5)*.12,y+.12+r()*.16,z+(r()-.5)*.1],.008,.002,{sides:3,caps:false});if(i%4===0){m.use(r.pick(['#ffffff','#ffe14a','#c88aff','#ff8a9a']),{r:1});m.ball(x,y+.24,z,.035,.02,.035,{sides:6});m.use('#5a8a34',{r:1});m.rod([x,y,z],[x,y+.23,z],.004,.004,{sides:3,caps:false})}}
    // the door, alone in the grass
    at(m,-4.2,-5.4,.6,()=>{K.door(m,0,0,1,2.05,{c:'#c9a93a',frame:'#e8e4d6',uv:OUT.uv('exit')});m.in(()=>{K.door(m,0,0,1,2.05,{c:'#c9a93a',frame:'#e8e4d6'});K.sign(m,0,1.4,.6,.22,OUT.uv('back'),{z:.05})},0,0,-.02,0,Math.PI)});
    at(m,4.3,3.9,-2.3,()=>{m.use('#8a6238',{r:.85,t:'wood'});for(let i=0;i<4;i++)m.box(0,.44,-.16+i*.115,1.7,.035,.1);for(let i=0;i<3;i++)m.box(0,.6+i*.14,-.26,1.7,.1,.03);for(const s of [-.7,.7]){m.box(s,0,.12,.07,.44,.07);m.box(s,0,-.24,.07,1.0,.07)}});at(m,-4.1,3.6,.6,()=>{m.use('#d8483a',{r:.95,t:'velvet',thin:1});m.quad([-.9,.012,.7],[.9,.012,.7],[.9,.012,-.7],[-.9,.012,-.7]);m.use('#9a7040',{r:.9,t:'carpet'});m.box(.4,.012,-.3,.5,.26,.34,{bevel:.03});m.rod([.15,.28,-.3],[.4,.46,-.3],.014,.014,{sides:5});m.rod([.4,.46,-.3],[.65,.28,-.3],.014,.014,{sides:5});m.use('#4a7ab0',{r:.3});m.in(()=>m.lathe([[.04,0],[.045,.2],[.02,.24],[.02,.28]],{sides:10}),-.3,.012,.2)});
    for(const x of [-3.4,3.4])m.loose(()=>at(m,x,-2.9,0,()=>{m.use('#5a4630',{r:.9,t:'wood'});m.rod([0,0,0],[0,2.9,0],.05,.045,{sides:8})}));const p=t=>[mix(-3.4,3.4,t),2.05-.35*Math.sin(Math.PI*t),-2.9];m.loose(()=>{black(m);m.tube(Array.from({length:14},(_,i)=>p(i/13)),.005,{sides:4});for(let i=1;i<12;i++){const q=p(i/12);m.use('#ffe6a8',{r:.7,g:1.9});m.ball(q[0],q[1]-.05,q[2],.03,.04,.03,{sides:8})}})},
  look:{up:[.42,.5,.62],down:[.26,.3,.17],lamp:[1,.95,.84],key:{d:[.62,.5,-.55],c:[2.2,1.7,1.05]},fog:[.72,.72,.66,.006],walls:[[-4.6,F+.22,-4.1],[4.6,2.8,4.1],[-4,-3.5,4,3.5]],box:[[-20,F,-20],[20,12,20]],exposure:1},suns:[{d:[.62,.5,-.55],c:[2.2,1.7,1.05],soft:.02}],lights:[{p:[-3,1.8,-2.9],to:[3,1.8,-2.9],c:[.4,.3,.15]}],
  sky:SKY.day+'vec3 sky(vec3 d){vec3 c=day(d,vec3(.95,.78,.6),vec3(.2,.42,.78),vec3(.62,.5,-.55),vec3(1.,.84,.6));return c;}',
  panes:[{build:m=>m.in(()=>m.quad([-13,0,9],[13,0,9],[13,0,-15],[-13,0,-15]),0,F-.75,-20),glsl:`vec4 pane(vec2 uv,vec3 p,vec3 v){vec2 q=p.xz;float t=Eye.w;vec2 w=vec2(soft(q*1.1+t*.2),soft(q*1.1+9.-t*.17))-.5;vec3 n=normalize(vec3(w.x*.12,1.,w.y*.12));float f=.04+.96*pow(1.-max(dot(n,v),0.),4.);vec3 r=reflect(-v,n);vec3 c=mix(vec3(.95,.78,.6),vec3(.3,.5,.8),clamp(r.y*1.6,0.,1.))*.8;vec3 s=normalize(vec3(.62,.5,-.55));c+=vec3(1.,.8,.5)*pow(max(dot(r,s),0.),120.)*2.;float a=.72+.25*f;return vec4(c*(.35+.65*f)*a,a);}`}],
  live(dt,s,a){s.t+=dt;s.n=(s.n||0)-dt;if(s.n<0&&a.cam.motion){s.n=.5;a.bits.chalk((Math.random()-.5)*9,F+.5+Math.random()*1.4,(Math.random()<.5?-1:1)*(2+Math.random()*3),1,.25,[1,.95,.7,.35])}},
  spots:[{id:'doorout',name:'The door',at:[-4.2,F+1,-5.3],r:.8,poke(s,a){a.sound.play('creak');a.say('Only wall behind it. You are out. You are really out.')}},{id:'bench',name:'Bench',at:[4.3,F+.5,3.9],r:.7,poke(s,a){tap(s,a);a.say('Sit for a minute. The table will wait.')}}],
  sound:{hum:[['lowpass',420,.3,.05],['bandpass',1600,.3,.02]],now:[[4,9,s=>s.farHiss(900+Math.random()*900,{d:3,g:.03,a:1.2,q:.4,pan:Math.random()*1.4-.7})],[3,8,s=>{for(let i=0;i<9;i++)s.far(4300,{t:i*.055,d:.03,g:.006,type:'triangle',pan:.6})}],[9,20,s=>{for(let i=0;i<4;i++)s.far(300+Math.random()*120,{t:i*.3,d:.1,g:.02,to:520,wet:.4,pan:-.5})}]]}});

// ── Kristoff's Room ──
// What the player has set: color of the lamps, day or night, screens on or off
const now={rgb:0,night:true,screens:true};
const RGB=[['#9a4dff',[.75,.3,1.5]],['#ff3a8a',[1.5,.28,.7]],['#35d6ff',[.25,1.1,1.4]],['#4aff8a',[.3,1.4,.6]],['#ff8a2a',[1.5,.75,.25]],['#ffffff',[1.1,1.1,1.1]]];
const PICS={main:[0,0,512,288],side:[512,0,384,256],tall:[0,288,256,448],top:[256,288,448,192],poster:[704,288,256,384],cards:[256,480,448,256],spine:[256,736,448,64]};
function paintScreens(g){
  const on=now.screens,box=(k,f)=>{const [x,y,w,h]=PICS[k];g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);f(g,w,h);g.restore()},off=(g,w,h)=>{g.fillStyle='#050608';g.fillRect(0,0,w,h)},col=RGB[now.rgb][0];
  box('main',!on?off:(g,w,h)=>{const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#150a30');q.addColorStop(1,'#3a1060');g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle='#0f7a45';g.beginPath();g.moveTo(w*.12,h*.96);g.lineTo(w*.28,h*.56);g.lineTo(w*.72,h*.56);g.lineTo(w*.88,h*.96);g.fill();for(const [x,y,c] of [[.4,.68,'#f4c020'],[.55,.74,'#c8202a'],[.48,.84,'#f4f0e4'],[.63,.64,'#14161a']]){g.fillStyle=c;g.beginPath();g.arc(w*x,h*y,11,0,TAU);g.fill()}g.fillStyle='#fff';g.textAlign='center';g.font=`92px ${FONT}`;g.fillText('POOL24Z',w/2,h*.4);g.fillStyle=col;g.font=`22px ${FONT}`;g.fillText('PRESS SPACE. YOU KNOW YOU WANT TO.',w/2,h*.5)});
  box('side',!on?off:(g,w,h)=>{g.fillStyle='#0b0d16';g.fillRect(0,0,w,h);g.fillStyle=col;g.font=`34px ${FONT}`;g.fillText('24Z FM',20,48);const r=random(3);for(let i=0;i<22;i++){const k=20+r()*120;g.fillRect(20+i*16,h-24-k,11,k)}});
  box('tall',!on?off:(g,w,h)=>{g.fillStyle='#0a0c12';g.fillRect(0,0,w,h);const r=random(8);g.font='13px Consolas,monospace';for(let i=0;i<30;i++){g.fillStyle=['#8a93a8','#b28aff','#5fe0d0','#ffc05a'][Math.floor(r()*4)];g.fillRect(14+(i%4)*12,16+i*14,40+r()*150,6)}});
  box('top',!on?off:(g,w,h)=>{g.fillStyle='#08131c';g.fillRect(0,0,w,h);g.strokeStyle='rgba(120,200,255,.25)';for(let i=0;i<14;i++){g.beginPath();g.moveTo(i*34,0);g.lineTo(i*34,h);g.stroke()}g.strokeStyle='#ffc05a';g.lineWidth=3;g.beginPath();g.moveTo(20,h-30);g.quadraticCurveTo(w*.5,-20,w-24,h-60);g.stroke();g.fillStyle='#fff';g.font=`26px ${FONT}`;g.fillText('MACH 2.02',20,36)});
  box('poster',(g,w,h)=>{g.fillStyle='#b3101c';g.fillRect(0,0,w,h);g.fillStyle='#14060a';g.beginPath();g.moveTo(0,h);g.lineTo(0,h*.78);g.lineTo(w*.3,h*.62);g.lineTo(w*.55,h*.74);g.lineTo(w*.8,h*.58);g.lineTo(w,h*.7);g.lineTo(w,h);g.fill();g.fillStyle='#ffdac0';g.beginPath();g.arc(w*.62,h*.34,w*.2,0,TAU);g.fill();g.fillStyle='#14060a';g.font=`44px ${FONT}`;g.textAlign='center';g.fillText('24',w*.62,h*.38)});
  // Made-up cards: no real ones are shown
  box('cards',(g,w,h)=>{g.fillStyle='#1c2230';g.fillRect(0,0,w,h);const C=['#e8b02a','#3a7ad8','#d8443a','#3aa85a','#9a5ad8','#e07ab0'];for(let j=0;j<2;j++)for(let i=0;i<6;i++){const x=14+i*72,y=12+j*120,c=C[(i+j*2)%6];g.fillStyle='#f0d04a';g.fillRect(x,y,62,108);g.fillStyle=c;g.fillRect(x+5,y+5,52,98);g.fillStyle='#fff';g.globalAlpha=.85;g.fillRect(x+9,y+18,44,36);g.globalAlpha=1;g.fillStyle=c;g.beginPath();g.arc(x+31,y+36,12,0,TAU);g.fill();g.fillStyle='rgba(0,0,0,.35)';for(let k=0;k<4;k++)g.fillRect(x+10,y+62+k*9,42-k*6,4)}});
  box('spine',(g,w,h)=>{g.fillStyle='#14161c';g.fillRect(0,0,w,h);g.fillStyle='#e9edf2';g.font=`34px ${FONT}`;g.fillText('CONCORDE',16,44)});
}
const uv=k=>{const [x,y,w,h]=PICS[k];return [x/1024,y/1024,(x+w)/1024,(y+h)/1024]};
const X0=-4.5,X1=4.6,Z0=-3.8,Z1=3.9,DEEP=-5.2,TOP=1.94,CX=-.9;
function bedroom(m){
  const paint=()=>m.use('#c9cdd4',{t:'plaster',r:.95}),skirt=(a,b)=>{m.use('#f0f0ec',{r:.6});m.box((a+b)/2,F,.012,b-a,.1,.024,{skip:'-z-y'})};
  const side=(x,z,ry,a,b,holes=[],dark=false)=>m.in(()=>{dark?m.use('#3a3f4c',{t:'plaster',r:.95}):paint();wall(m,a,b,F,TOP,holes,.4);if(!holes.some(h=>h[2]<=F+.02))skirt(a,b)},x,0,z,0,ry);
  m.use('#7f848e',{t:'plaster',r:1,w:.5});floor(m,X0,X1,Z0,Z1,F,.28);floor(m,X0,CX,DEEP,Z0,F,.28);
  side(0,DEEP,0,X0,CX,[],true);side(CX,0,-Math.PI/2,DEEP,Z0,[],true);side(0,Z0,0,CX,3.3);// the recess, then the rest of the north wall
  m.in(()=>{paint();wall(m,-.92,.92,F,TOP,[],.4);skirt(-.92,.92)},3.95,0,-3.15,0,-Math.PI/4);// a slanted corner
  side(X1,0,-Math.PI/2,-2.5,Z1,[[-1.7,1.7,F+.72,1.42]]);side(0,Z1,Math.PI,-X1,-X0);side(X0,0,Math.PI/2,-Z1,-DEEP);
  // the big window
  m.in(()=>{K.window(m,-1.7,1.7,F+.72,1.42,3,1,{c:'#f0f0ec',t:.06,d:.12});m.use('#f0f0ec',{r:.5});m.box(0,F+.68,.1,3.6,.05,.24,{bevel:.01});for(const s of [-1,1]){m.use('#4a5064',{r:.95,t:'velvet'});m.sheet((u,v)=>[s*(1.95+.28*(u-.5)*2)+.0,mix(F+.08,1.55,v),.12+.035*Math.sin(u*22)],22,4,{both:true})}steel(m);m.rod([-2.35,1.58,.13],[2.35,1.58,.13],.016,.016,{sides:7})},X1,0,0,0,-Math.PI/2);
  // the closet with sliding doors, and the door
  m.in(()=>{m.use('#e8e8e4',{r:.5});m.box(0,F,.03,3.3,.05,.12);m.box(0,1.32,.03,3.3,.1,.12);for(const s of [-1,1])m.box(s*1.65,F,.03,.08,2.15,.12);m.use('#dfe3e8',{r:.14,m:.25});m.box(-.8,F+.05,.03,1.66,2.06,.035);m.use('#d2d7de',{r:.14,m:.25});m.box(.8,F+.05,.075,1.66,2.06,.035);steel(m);m.box(-.12,F+1,.05,.03,.3,.02);m.box(.1,F+1,.1,.03,.3,.02)},.4,0,Z1,0,Math.PI);
  m.in(()=>K.door(m,0,F,.9,2.0,{c:'#f0f0ec',frame:'#e4e4e0'}),-3.4,0,Z1,0,Math.PI);
  // the gaming corner
  const col=RGB[now.rgb][0],dx=(X0+CX)/2,led=(x,y,z,w,h,d)=>{m.use(col,{r:.6,g:2.6,f:1});m.box(x,y,z,w,h,d)};
  K.desk(m,dx,DEEP+.42,0,3.3,.78,{c:'#1a1b20',t:'carbon',leg:'#26282e'});led(dx,F+.70,DEEP+.8,3.2,.012,.012);led(dx,TOP-.06,DEEP+.03,3.5,.02,.02);led(X0+.03,TOP-.06,(DEEP+Z0)/2,.02,.02,1.3);led(CX-.03,TOP-.06,(DEEP+Z0)/2,.02,.02,1.3);
  const g=now.screens?1.25:.04,sy=F+.74;K.screen(m,dx-.05,sy+.34,DEEP+.34,0,.84,.47,{uv:uv('main'),g});K.screen(m,dx+.86,sy+.32,DEEP+.42,-.42,.68,.42,{uv:uv('side'),g});K.screen(m,dx-.78,sy+.46,DEEP+.42,.4,.38,.68,{uv:uv('tall'),g});K.screen(m,dx-.05,sy+.84,DEEP+.26,0,.86,.37,{uv:uv('top'),g,stand:false,rx:.16});steel(m);m.rod([dx-.05,sy,DEEP+.2],[dx-.05,sy+1.0,DEEP+.2],.02,.02,{sides:7});
  at(m,X0+.42,DEEP+.45,0,()=>{m.use('#0e0f13',{r:.3});m.box(0,0,0,.24,.5,.48,{bevel:.01});m.use('#1a2030',{r:.06});m.box(.122,.03,0,.006,.44,.42);for(let i=0;i<3;i++)m.in(()=>{m.use(col,{r:.5,g:2.4,f:2});m.ring(0,0,0,.058,.008,{sides:18,tube:5});m.use('#20242e',{r:.6});for(let k=0;k<5;k++)m.in(()=>m.box(.028,0,0,.045,.004,.016),0,0,0,0,k*TAU/5)},.128,.1+i*.145,.1,0,0,-Math.PI/2);m.use(col,{r:.5,g:1.8,f:2});m.box(.128,.24,-.08,.006,.03,.2)},sy);
  at(m,dx,DEEP+.66,0,()=>{m.use('#16171c',{r:.5});m.box(-.05,0,0,.46,.022,.15,{bevel:.005});for(let j=0;j<4;j++)for(let i=0;i<14;i++){m.use(i%5===j?col:'#262932',{r:.5,g:i%5===j?1:0,f:2});m.box(-.26+i*.032,.022,-.05+j*.032,.025,.008,.025)}m.use('#e9ecf2',{r:.3});m.ball(.32,.012,0,.03,.018,.052,{sides:10});m.use('#15161a',{r:.95,thin:1});m.quad([.18,.002,.12],[.5,.002,.12],[.5,.002,-.12],[.18,.002,-.12])},sy);
  at(m,CX-.35,DEEP+.5,0,()=>{m.use('#101114',{r:.45});m.box(0,0,0,.16,.3,.16,{bevel:.006});m.use('#3ac24a',{g:1.3,r:.6});m.lathe([[.055,.301],[0,.302]],{sides:16})},sy);// the console
  at(m,CX-.62,DEEP+.62,.5,()=>{m.use('#eef0f4',{r:.4});m.ball(0,.02,0,.07,.02,.045,{sides:12});for(const s of [-1,1])m.ball(s*.055,.014,.035,.024,.02,.04,{sides:8})},sy);
  at(m,X0+.95,DEEP+.6,0,()=>{black(m);m.lathe([[.06,0],[.055,.01],[.01,.015],[.01,.24]],{sides:12});m.in(()=>m.ring(0,0,0,.085,.012,{sides:18,tube:6,from:0,arc:Math.PI}),0,.2,0,-Math.PI/2);for(const s of [-1,1])m.ball(s*.088,.17,0,.025,.045,.04,{sides:10})},sy);
  at(m,dx+.1,DEEP+1.35,Math.PI+.35,()=>{steel(m);for(let i=0;i<5;i++)m.rod([0,.07,0],[Math.cos(i*TAU/5)*.3,.04,Math.sin(i*TAU/5)*.3],.02,.014,{sides:6});m.rod([0,.07,0],[0,.42,0],.028,.028,{sides:9});m.use('#16171c',{r:.6,t:'leather'});m.box(0,.42,0,.52,.1,.5,{bevel:.04});m.in(()=>{m.box(0,0,0,.5,.82,.11,{bevel:.045});m.use(col,{r:.7});for(const s of [-1,1])m.box(s*.17,.06,.05,.05,.66,.022);m.use('#16171c',{r:.6});m.box(0,.62,.06,.26,.13,.05,{bevel:.02})},0,.5,-.24,-.16);for(const s of [-1,1])m.box(s*.3,.62,0,.07,.04,.28,{bevel:.012})});
  // shelf with the Concorde, books and the trumpet
  m.in(()=>{m.use('#f0f0ec',{r:.5});m.box(0,0,.14,2.0,.035,.28,{bevel:.006});m.box(0,-.5,.14,2.0,.035,.28,{bevel:.006});m.use('#ffffff',{t:'sign',r:.5});m.quad([-.55,.045,.25],[.15,.045,.25],[.15,.13,.25],[-.55,.13,.25],{uv:uv('spine')});m.use('#14161c',{r:.5});m.box(-.2,.035,.2,.72,.1,.09);m.in(()=>concorde(m,1.5),-.15,.34,.15,.08,0,.1);steel(m);m.rod([-.2,.13,.18],[-.17,.3,.15],.008,.008,{sides:5});for(let i=0;i<8;i++)book(m,-.9+i*.055,-.465,.13,.045,.24+(i%3)*.03,.17,['#c8452c','#2f6ab0','#e8b02a','#3a8a5a','#6a4a9a','#e9e6de'][i%6]);
    m.in(()=>{m.use('#e0b040',{r:.18,m:1});m.rod([-.24,.03,0],[.2,.03,0],.008,.008,{sides:7});m.rod([-.12,-.03,0],[.18,-.03,0],.008,.008,{sides:7});m.in(()=>m.ring(0,0,0,.03,.008,{sides:12,tube:6,from:-Math.PI/2,arc:Math.PI,rx:-Math.PI/2}),.19,0,0);m.in(()=>m.lathe([[.009,0],[.014,.08],[.03,.14],[.062,.17]],{sides:16}),.2,.03,0,0,0,-Math.PI/2);for(let i=0;i<3;i++){m.rod([-.03+i*.035,-.04,0],[-.03+i*.035,.065,0],.011,.011,{sides:8});m.ball(-.03+i*.035,.075,0,.01,.006,.01,{sides:7})}},.5,-.32,.15,0,.2,.05)},1.3,.85,Z0);
  // the card collection: a frame on the wall and boxes
  m.in(()=>K.sign(m,0,.62,1.15,.66,uv('cards'),{frame:'#22252c',z:.035}),X0,0,-.35,0,Math.PI/2);m.in(()=>K.sign(m,0,.75,.72,1.08,uv('poster'),{z:.015}),X0,0,-2.1,0,Math.PI/2);
  // the bed
  K.bed(m,X0+1.12,2.6,Math.PI/2,{w:1.45,l:2.05,c:'#2f3f6a',wood:'#2a2c34'});at(m,X0+.3,1.55,Math.PI/2,()=>{m.use('#2a2c34',{r:.5});m.box(0,0,0,.44,.46,.42,{bevel:.01});m.use('#f4ead0',{r:.8,g:now.night?2:.2});m.in(()=>m.lathe([[.1,.14],[.07,.3]],{sides:14}),0,.46,0);steel(m);m.rod([0,.46,0],[0,.62,0],.01,.01,{sides:5})});
  for(let i=0;i<3;i++)at(m,3.85,2.95+i*.02,.1*i,()=>{m.use(['#3a7ad8','#e8b02a','#d8443a'][i],{r:.7});m.box(0,i*.17,0,.5,.165,.34,{bevel:.005})});plant(m,4.1,-2.1,{h:1.0,pot:'#e8e8e4',seed:3});
  m.use('#22242c',{r:.95,t:'carpet',thin:1});m.quad([-2.1,F+.005,1.6],[2.1,F+.005,1.6],[2.1,F+.005,-1.6],[-2.1,F+.005,-1.6],{cut:.3});m.use(col,{r:.95,t:'carpet',thin:1});for(const s of [-1,1])m.quad([-2.1,F+.007,s*1.5+.02],[2.1,F+.007,s*1.5+.02],[2.1,F+.007,s*1.5-.02],[-2.1,F+.007,s*1.5-.02],{cut:.3});
  // outside
  K.skyline(m,{y:-9,near:26,far:90,n:16,from:.8,to:2.4,tall:5,seed:5,g:now.night?.3:0});m.use(now.night?'#1a2418':'#5a7a44',{r:1,t:'carpet'});m.quad([5,-3.2,40],[90,-3.2,40],[90,-3.2,-40],[5,-3.2,-40],{cut:8});for(const [x,z] of [[9,-3],[11,2.5],[14,-.5]])tree(m,x,z,4.6,{leaf:now.night?'#1c2c1c':'#4a7a34',seed:Math.round(x),y:-3.2});
}
const kristoff=make({id:'kristoff',size:[4.6,3.9,TOP],keep:1,style:{wood:'#22252c',body:'#14161b',layer:'carbon',rough:.35,trim:'#aeb7bf',legs:'block',inlay:'#ffffff'},lamp:{kind:'bar',shell:'#1a1b20',edge:'#b28aff',up:.95},state:()=>({t:0}),
  over(m){m.use('#eceeee',{t:'plaster',r:.95});ceiling(m,X0,X1,Z0,Z1,TOP,.6);ceiling(m,X0,CX,DEEP,Z0,TOP,.6);m.use('#f4f4f0',{r:.6});m.in(()=>m.lathe([[.0,-.07],[.17,-.06],[.2,0]],{sides:22}),2.9,TOP,2.1);m.use('#fff0d0',{r:.9,g:now.night?2.6:.2});m.in(()=>m.lathe([[0,-.075],[.15,-.066]],{sides:22}),2.9,TOP-.002,2.1)}});
kristoff.build=bedroom;kristoff.signSize=1024;kristoff.signs=g=>{g.fillStyle='#808080';g.fillRect(0,0,1024,1024);paintScreens(g)};
// Before the room is put up, it asks what the player has chosen
kristoff.ready=a=>{const b=a.data.more&&a.data.more.bed;if(b)Object.assign(now,{rgb:b.rgb%RGB.length,night:b.night,screens:b.screens})};
Object.defineProperties(kristoff,{
  look:{enumerable:true,get(){const c=RGB[now.rgb][1],n=now.night;return {exposure:1.05,up:n?[.12,.12,.16]:[.36,.38,.42],down:n?[.08,.08,.1]:[.24,.24,.24],env:1,fog:[0,0,0,0],lamp:[1,.92,.8],box:[[X0,F,Z0],[X1,TOP,Z1]],walls:[[X0+.35,F+.22,Z0+.35],[X1-.35,1.62,Z1-.35],[X0+.9,Z0+.8,X1-.9,Z1-.8]],key:n?undefined:{d:[.9,.55,.2],c:[.25,.24,.2]},tint:c}}},
  lights:{enumerable:true,get(){const c=RGB[now.rgb][1],n=now.night,k=now.screens?1:0,d=(X0+CX)/2;return [{p:[d-1.4,1.65,DEEP+.15],to:[d+1.4,1.65,DEEP+.15],c:c.map(v=>v*(n?1.5:.7))},{p:[d-1,F+.66,DEEP+.9],to:[d+1,F+.66,DEEP+.9],c:c.map(v=>v*(n?.5:.25))},{p:[d,.5,DEEP+.5],r:.3,c:[.55*k,.4*k,.85*k],n:[0,0,1]},{p:[2.9,1.6,2.1],c:n?[1.9,1.6,1.15]:[.5,.45,.35],n:[0,-1,0]},{p:[X0+.3,.1,1.55],c:n?[.8,.62,.36]:[.1,.08,.05]},n?{p:[4.4,.5,0],r:.8,c:[.16,.2,.34],n:[-1,0,0]}:{p:[4.5,.6,-1.2],to:[4.5,.6,1.2],r:.7,c:[3.4,3.3,3.1],n:[-1,0,0]}]}},
  suns:{enumerable:true,get(){return now.night?[]:[{d:[.9,.55,.2],c:[.25,.24,.2],soft:.05}]}}
});
kristoff.sky=SKY.night+SKY.day+'vec3 sky(vec3 d){return uP[0].x>.5?night(d,vec3(.1,.08,.2),vec3(.015,.02,.07)):day(d,vec3(.72,.82,.92),vec3(.2,.45,.85),vec3(.9,.55,.2),vec3(1.,.95,.8));}';
kristoff.live=(dt,s,a)=>{s.t+=dt;a.view.params[0]=now.night?1:0;const g=a.view.glow;g[1]=.9+.1*Math.sin(s.t*1.1);g[2]=.8+.2*Math.sin(s.t*1.7)};
// A change puts the room up again, which takes a moment less than a blink
const change=(a,k,v)=>{now[k]=v;const b=a.data.more&&a.data.more.bed;if(b){b[k]=v;a.save.write()}a.view.setRoom(kristoff);a.view.params[0]=now.night?1:0;a.sound.play('click');a.stage&&a.stage.moved&&a.stage.moved()};
kristoff.spots=[
  {id:'monitors',name:'The four screens',at:[-2.7,.35,-4.8],r:.75,poke(s,a){change(a,'screens',!now.screens);a.say(now.screens?'All four screens wake up. One of them runs POOL24Z.':'Screens off. It is suddenly very quiet.')}},
  {id:'rgb',name:'RGB lights',at:[-4.1,.15,-4.75],r:.35,poke(s,a){change(a,'rgb',(now.rgb+1)%RGB.length);a.say(`RGB: ${['purple','pink','cyan','green','orange','plain white'][now.rgb]}. +10 FPS.`)}},
  {id:'daynight',name:'The window',at:[4.5,.6,0],r:.9,poke(s,a){change(a,'night',!now.night);a.say(now.night?'Night. Nobody will notice one more game.':'Day. It was night a second ago.')}},
  {id:'concorde',name:'Concorde',at:[1.1,1.2,-3.6],r:.6,poke(s,a){a.sound.hiss(500,{d:1.6,g:.3,a:.9,to:1800});a.say('2,083 bricks. Do not touch the nose.')}},
  {id:'trumpet',name:'Trumpet',at:[1.8,.53,-3.6],r:.3,poke(s,a){[[466,.0,.16],[466,.18,.08],[587,.28,.16],[698,.46,.4]].forEach(([f,t,d])=>a.sound.tone(f,{t,d,g:.2,type:'sawtooth',cut:2400,wet:.3}))}},
  {id:'cards',name:'Card collection',at:[-4.4,.62,-.35],r:.5,poke(s,a){tap(s,a);a.say('Sorted by color, then by how much it hurts to trade them.')}},
  {id:'closet',name:'Closet',at:[.4,F+1,3.8],r:.8,poke(s,a){a.sound.hiss(500,{d:.6,g:.25,a:.2});a.say('It slides. It jams. It always jams there.')}}];
kristoff.sound={hum:[['lowpass',200,.5,.05],['bandpass',420,1,.012]],now:[[8,20,s=>s.farHiss(1400,{d:1.6,g:.014,a:.5,pan:-.6})],[14,34,s=>{for(let i=0;i<5;i++)s.farHiss(2600,{t:i*.09+Math.random()*.04,d:.02,g:.02,pan:-.6})}]]};

export const rooms={exit,kristoff};
