// The Other Side: what the giant ball really mirrors. A round window opens in its reflection, the camera goes through it into a tiny
// pool hall, and there a tiny skeleton watches the player's own shot on television. It only looks at finished shots.
import {Q,TAU,clamp,mix,ease,part,smooth,add,sub,mul,unit,random} from '../math.js';
import {Texture,Target} from '../gl.js';
import {Mesh} from '../mesh.js';
import {FONT,TEXT} from '../paint.js';
import {PHYSICS} from '../data.js';
import {Sim,cueSpeed} from '../physics.js';
import {Film,Projector,LEAD} from '../replay.js';
import {cuePose,strokeGap} from '../play.js';
import {put,matrix,Paper} from './things.js';
import {cam,ride} from './act.js';
import {GIANT,giantAt} from './finale-times.js';

// Seconds: the window opens, the camera is through; the break on the television; it looks around at you; the way back
const IN=1.9,HIT=3.35,LOOK=4.75,BACK=6.95,OUT=7.35,END=8.5,WIDE=.14;
const X0=-1.8,X1=1.42,Z0=-1.15,Z1=1.9,HIGH=1.7,SEAT=[.52,.16],YAW=2.218,HIP=.246,TV=[-.1,.56,-.62],TURN=.36,FELT=[-1.02,-.36],TINY=[.29,.52];
const PLACE=[[4,3],[320,240],[224,168]];

// ── the hall, 80 centimeters for a skeleton ──
const near=(x,z,X,Z,r,k)=>1-k*Math.exp(-((x-X)**2+(z-Z)**2)/(r*r)),box=(x,z,X,Z,a,b,r,k)=>1-k*Math.exp(-(Math.max(0,Math.abs(x-X)-a)**2+Math.max(0,Math.abs(z-Z)-b)**2)/(r*r));
const shade=(x,z)=>near(x,z,...SEAT,.2,.5)*box(x,z,TV[0]-.06,TV[2]-.2,.36,.2,.16,.72)*box(x,z,...FELT,.24,.46,.17,.55)*mix(.5,1,smooth(0,.4,x-X0))*mix(.55,1,smooth(0,.3,z-Z0))*mix(.55,1,smooth(0,.35,X1-x));
const hall=()=>{
  const m=new Mesh({cut:.5}),n=36,q=34,rnd=random(24),wood=(c='#4a2816',o={})=>m.use(c,{r:.5,t:'wood',w:.5,...o}),brass=()=>m.use('#c9993f',{r:.3,m:.9});
  m.use('#96603a',{r:.45,t:'planks',w:.4});const base=m.now.c,at=m.count;for(let j=0;j<=q;j++)for(let i=0;i<=n;i++){const x=mix(X0,X1,i/n),z=mix(Z0,Z1,j/q);m.now.c=base.map(v=>v*shade(x,z));m.vert(x,0,z,0,1,0,z,x)}for(let j=0;j<q;j++)for(let i=0;i<n;i++){const a=at+j*(n+1)+i,b=a+1,d=a+n+1,c=d+1;m.face(a,d,c);m.face(a,c,b)}
  // walls: wood below, dark red paper above, a brass line between them
  const wall=(a,b,y0,y1,o)=>m.quad([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],o),sides=[[[X0,Z0],[X1,Z0]],[[X1,Z0],[X1,Z1]],[[X0,Z1],[X0,Z0]],[[X1,Z1],[X0,Z1]]];
  for(const [a,b] of sides){wood('#432312');wall(a,b,0,.52);m.use('#7a2433',{r:.8,t:'plaster',w:.6});wall(a,b,.52,HIGH);const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),nx=-dz/l*.012,nz=dx/l*.012;for(const [y,h] of [[.51,.028],[0,.07]]){y?brass():wood('#2c160b');m.quad([a[0]+nx,y,a[1]+nz],[b[0]+nx,y,b[1]+nz],[b[0]+nx,y+h,b[1]+nz],[a[0]+nx,y+h,a[1]+nz])}
    for(let u=.2;u<l-.05;u+=.32){m.use('#2f180c',{r:.5});m.quad([a[0]+dx/l*u+nx*.4,.07,a[1]+dz/l*u+nz*.4],[a[0]+dx/l*(u+.012)+nx*.4,.07,a[1]+dz/l*(u+.012)+nz*.4],[a[0]+dx/l*(u+.012)+nx*.4,.51,a[1]+dz/l*(u+.012)+nz*.4],[a[0]+dx/l*u+nx*.4,.51,a[1]+dz/l*u+nz*.4])}}
  m.use('#2b1a18',{r:.9});m.quad([X0,HIGH,Z0],[X1,HIGH,Z0],[X1,HIGH,Z1],[X0,HIGH,Z1]);
  // a round rug, darker where the stool stands
  m.in(()=>{const rings=[.47,.44,.4,.3,.2,.13,0];for(let i=0;i<rings.length-1;i++){m.use(i===1?'#c9993f':'#274a7c',{r:.95,t:'carpet',w:.3});const k=[1,1,.95,.82,.62,.45][i];m.now.c=m.now.c.map(v=>v*k);m.lathe([[rings[i],i?.006:.001],[rings[i],.006],[rings[i+1],.006]].slice(i?1:0),{sides:40})}},SEAT[0],0,SEAT[1]);
  // the stool
  m.in(()=>{m.use('#9c1f2e',{r:.8,t:'velvet',w:.4});m.lathe([[.088,.176],[.099,.184],[.099,.198],[.088,.21],[0,.213]],{sides:30});brass();m.lathe([[.0,.168],[.09,.168],[.094,.176],[.09,.18]],{sides:30});for(let i=0;i<4;i++){const a=.5+i*TAU/4;m.rod([Math.cos(a)*.066,.17,Math.sin(a)*.066],[Math.cos(a)*.1,.006,Math.sin(a)*.1],.0068,.0062,{sides:8})}m.ring(0,.07,0,.087,.0045,{sides:28,tube:6})},SEAT[0],0,SEAT[1]);
  // the television on its cabinet
  m.in(()=>{
    const y=-TV[1];wood('#3a1f10');m.box(.06,y,-.24,.76,.26,.36,{bevel:.01});for(const x of [-.12,.24]){m.use('#2a150a',{r:.5});m.box(x,y+.045,-.058,.3,.17,.006,{bevel:.003});brass();m.ball(x+(x>0?-.11:.11),y+.13,-.05,.011,.011,.009,{sides:10,rows:6})}
    wood('#7a4524',{r:.35});m.box(.06,-.3,-.23,.88,.6,.45,{bevel:.022});m.use('#15110d',{r:.32});m.box(-.03,-.255,-.004,.68,.51,.02,{bevel:.01});m.use('#231a12',{r:.4});m.box(.405,-.255,-.004,.14,.51,.016,{bevel:.006});
    brass();for(const y1 of [.17,.06])m.in(()=>{m.lathe([[.034,0],[.034,.012],[.028,.019],[0,.019]],{sides:22});m.use('#fff3d0',{r:.4});m.box(0,.0185,.014,.004,.002,.018)},.405,y1,.004,Math.PI/2);for(let i=0;i<7;i++){m.use('#080604',{r:.8});m.box(.405,-.09-i*.021,.004,.1,.009,.002)}
    m.use('#23262e',{r:.4});m.ball(-.02,.3,-.2,.055,.03,.055,{sides:16,rows:7});for(const s of [-1,1]){m.use('#cfd4de',{r:.25,m:.9});m.rod([-.02+s*.012,.32,-.2],[-.02+s*.2,.62,-.24],.0036,.0022,{sides:6});m.ball(-.02+s*.2,.62,-.24,.007,.007,.007,{sides:8,rows:5})}
  },...TV,0,TURN);
  // a table of the right size, with its own lamp
  m.in(()=>{
    const [a,b]=TINY,Y=.34;for(const x of [-1,1])for(const z of [-1,1]){wood('#3a1f10');m.box(x*(a-.05),0,z*(b-.07),.05,Y-.03,.05,{bevel:.006})}wood('#54301a',{r:.35});m.box(0,Y-.075,0,a*2-.02,.07,b*2-.02,{bevel:.006});for(const s of [-1,1]){m.box(s*(a-.02),Y-.022,0,.045,.045,b*2+.004,{bevel:.008});m.box(0,Y-.022,s*(b-.02),a*2-.08,.045,.045,{bevel:.008})}
    m.use('#128a52',{r:.95});m.box(0,Y-.01,0,a*2-.06,.012,b*2-.06,{skip:'-y'});m.use('#0d6a3e',{r:.95});for(const s of [-1,1]){m.box(s*(a-.052),Y,0,.022,.016,b*2-.17,{bevel:.004});m.box(0,Y,s*(b-.052),a*2-.17,.016,.022,{bevel:.004})}
    m.use('#050505',{r:1});for(const x of [-1,1])for(const z of [-1,0,1])m.in(()=>m.lathe([[.03,0],[0,0]],{sides:16}),x*(a-(z?.05:.043)),Y+.0195,z*(b-.05));
    const C=['#f3ead2','#f3b50b','#1b45b0','#d0201d','#5a2f97','#ee6a14','#0c7a43','#0b0b0c'];C.forEach((c,i)=>{m.use(c,{r:.1});m.ball(mix(-.17,.17,rnd()),Y+.0185,mix(-.36,.36,(i+.5)/8),.017,.017,.017,{sides:12,rows:8})});m.use('#e2c08a',{r:.4});m.rod([a-.03,Y+.03,-.3],[-a+.09,Y+.034,.34],.0032,.0065,{sides:7});
    for(const s of [-1,1]){m.use('#b8892f',{r:.4,m:.8});m.rod([0,1.1,s*.2],[0,HIGH,s*.2],.0025,.0025,{sides:5})}m.use('#0f6a45',{r:.25});m.in(()=>m.prism([[-.1,0],[.1,0],[.05,-.075],[-.05,-.075]],-.33,.33,{bottom:true}),0,1.03,0,Math.PI/2);m.use('#ffe2ac',{r:.5,g:3.2});m.quad([-.088,1.0285,-.31],[.088,1.0285,-.31],[.088,1.0285,.31],[-.088,1.0285,.31]);
  },FELT[0],0,FELT[1],0,.09);
  // cues on the wall
  m.in(()=>{wood('#2f1a0d');m.box(0,.62,0,.5,.05,.03,{bevel:.006});m.box(0,1.08,0,.5,.035,.03,{bevel:.006});['#7d3a22','#1f3f73','#0c6a4a','#6a1d3a'].forEach((c,i)=>{const x=-.18+i*.12;m.use('#ead2a2',{r:.4});m.rod([x,.9,.03],[x,1.33,.024],.006,.0036,{sides:8});m.use(c,{r:.3});m.rod([x,.56,.034],[x,.9,.03],.0085,.006,{sides:8});m.use('#fdf6e4',{r:.4});m.rod([x,1.33,.024],[x,1.342,.024],.0037,.0036,{sides:8})})},FELT[0]-.06,0,Z0+.02);
  // signs: a moon of light, a lost shoe, one rule
  m.use('#5fe0d0',{r:.4,g:2.6});const moon=[],arc=(r,o,a,b,n,from)=>{for(let i=from;i<=n;i++){const q=mix(a,b,i/n)+.6;moon.push([Math.cos(.6)*o+Math.cos(q)*r,Math.sin(.6)*o+Math.sin(q)*r,0])}};arc(.125,0,.89,TAU-.89,32,0);arc(.1,.055,TAU-1.332,1.332,22,1);moon.pop();m.in(()=>m.tube(moon,.0075,{sides:7,closed:true}),-.62,1.16,Z0+.035);
  const sign=(x,y,w,h,uv,glow=0)=>{m.use('#ffffff',{r:.7,t:'sign',g:glow});m.quad([x-w/2,y-h/2,Z0+.016],[x+w/2,y-h/2,Z0+.016],[x+w/2,y+h/2,Z0+.016],[x-w/2,y+h/2,Z0+.016],{uv,cut:9})};sign(-.575,1.191,.17,.12,[0,.75,.36,1],2.4);sign(.62,1.05,.27,.36,[0,0,.5,.75]);sign(1.02,.98,.27,.36,[.5,0,1,.75]);
  // what never reached a stomach
  for(let i=0;i<30;i++){const a=rnd()*TAU,d=.06+rnd()*.24;corn(m,SEAT[0]+Math.cos(a)*d,.012,SEAT[1]+Math.sin(a)*d,i)}return m;
};
const corn=(m,x,y,z,i=0)=>{m.use(i%3?'#fff6dc':'#ffe39a',{r:.9});m.in(()=>{m.ball(0,0,0,.0072,.0062,.0066,{sides:7,rows:5});m.ball(.0058,.0032,.002,.0052,.0052,.0052,{sides:6,rows:4});m.ball(-.003,.0036,-.0052,.0054,.005,.0054,{sides:6,rows:4})},x,y,z,i,i*2.1,i*.7)};
const oneCorn=()=>{const m=new Mesh();corn(m,0,0,0);return m},tub=()=>{
  const m=new Mesh(),a=.033,b=.048,h=.098,n=16;for(let i=0;i<n;i++){const u=i/n*TAU,w=(i+1)/n*TAU,p=(r,t,y)=>[Math.cos(t)*r,y,Math.sin(t)*r];m.use(i%2?'#d8252f':'#fbf6e8',{r:.7});m.quad(p(a,w,0),p(a,u,0),p(b,u,h),p(b,w,h));m.quad(p(a*.96,u,0),p(a*.96,w,0),p(b*.96,w,h),p(b*.96,u,h))}for(let i=0;i<34;i++){const t=i*2.4,r=.041*Math.sqrt((i+.5)/34);corn(m,Math.cos(t)*r,h-.004+.012*(1-r/.041)+(i%3)*.002,Math.sin(t)*r,i)}return m;
};
const glassOf=()=>{const m=new Mesh();m.use('#ffffff',{r:.16,t:'sign',g:1.5});m.sheet((u,v)=>{const a=u*2-1,b=v*2-1;return [a*.3,b*.225,.008+.026*(1-a*a)*(1-b*b)]},14,10,{uv:[0,1,1,0]});return m};
const tagOf=()=>{const m=new Mesh();m.use('#ffffff',{r:.6,t:'sign',g:2});m.quad([-.275,.155,.03],[-.135,.155,.036],[-.135,.197,.032],[-.275,.197,.024],{uv:[0,0,1,1],cut:9});return m};
const signs=(g,w,h)=>{
  const H=h*.75,half=w/2,page=(x,c)=>{g.fillStyle=c;g.fillRect(x+10,10,half-20,H-20);g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=5;g.strokeRect(x+22,22,half-44,H-44)},t=(s,x,y,size,c,f=FONT)=>{g.font=`${size}px ${f}`;g.fillStyle=c;g.textAlign='center';g.fillText(s,x,y,half-60)};
  page(0,'#f3e6c4');t('LOST',half/2,96,74,'#b3202a');t('1 LEFT SHOE',half/2,H-86,36,'#20242e');t('very fast',half/2,H-46,30,'#5a4a30',TEXT);g.save();g.translate(half/2,H*.47);g.rotate(-.2);g.scale(1.5,1.5);g.fillStyle='#27a99a';g.beginPath();g.moveTo(-50,22);g.quadraticCurveTo(-56,-22,-44,-38);g.lineTo(-20,-40);g.quadraticCurveTo(-10,-14,14,-10);g.quadraticCurveTo(48,-4,52,22);g.closePath();g.fill();g.fillStyle='#fff';g.fillRect(-54,20,108,11);g.fillStyle='#ff5a2a';g.fillRect(-54,20,108,4);g.strokeStyle='#fff';g.lineWidth=4;for(let i=0;i<3;i++){g.beginPath();g.moveTo(-8+i*12,-18+i*5);g.lineTo(-1+i*12,-30+i*6);g.stroke()}g.restore();
  page(half,'#16324a');t('NO TIGERS',half*1.5,112,48,'#f0c878');t('ON THE TABLE',half*1.5,166,36,'#f0c878');g.strokeStyle='#e2574a';g.lineWidth=13;g.beginPath();g.arc(half*1.5,H*.68,62,0,TAU);g.stroke();g.fillStyle='#f3e6c4';const X=half*1.5,Y=H*.68;g.beginPath();g.ellipse(X,Y+14,25,20,0,0,TAU);g.fill();for(const [a,b] of [[-31,-9],[-11,-27],[11,-27],[31,-9]]){g.beginPath();g.ellipse(X+a,Y+b,9,12,a*.01,0,TAU);g.fill()}g.beginPath();g.moveTo(X-44,Y-44);g.lineTo(X+44,Y+44);g.stroke();
  t('24',w*.18,h*.955,96,'#5fe0d0');
};

export class Inside{
  // o: {film: the shot of the player, t0: seconds until it touched the rack}
  constructor(reel,{film,t0}){
    const a=this.app=reel.app,v=a.view;this.reel=reel;reel.show.playing=false;this.show=reel.show;this.t=0;this.t0=t0;this.last=END;this.calm=!a.data.settings.motion;if(this.calm)this.t=IN-.4;this.wait=0;this.heard=null;this.bites=[1.42,2.62,BACK+.95];
    const [w,h]=PLACE[v.level==='low'?2:1];this.size=[w,h];this.tex=new Texture(v.gpu,{w,h});this.target=new Target(v.gpu,{color:this.tex,w,h});this.paper=new Paper(v,512,512);this.tag=new Paper(v,256,72);
    // the shot once more, and a little longer than the show let it live
    const s=new Sim().copy(film.start),f=this.film=new Film(film.start,film.cmd,{cue:film.cue,steep:film.steep});s.strike(film.cmd.angle,cueSpeed(film.cmd.power),film.cmd.side,film.cmd.up);for(let n=Math.ceil((t0+END-HIT)/PHYSICS.step);n>0;n--){s.step();f.step(s)}f.end(s.log);this.p=new Projector(f);
    const c=reel.show.camera(reel.show.t),C=[GIANT.x,giantAt(reel.show.t),0],N=unit(sub(c.eye,C));this.from=c;this.ball=C;this.N=N;this.S=add(C,mul(N,GIANT.r));this.plan=this.moves();a.sound.play('whoosh',{k:.6});a.sound.play('chime');
  }
  // ── what it does ──
  at(ahead,up,right=0){const c=Math.cos(YAW),s=Math.sin(YAW);return [SEAT[0]+c*ahead+s*right,HIP+up,SEAT[1]-s*ahead+c*right]}
  moves(){
    const X=SEAT[0],Z=SEAT[1],at=(...q)=>this.at(...q),tubAt=at(.115,.012),grab=[tubAt[0],tubAt[1]+.155,tubAt[2]],mouth=at(.135,.245,.02),[b1,b2,b3]=this.bites,body=[],head=[],B=(t,y,pi,be,ro=0)=>body.push([t,X,HIP+y,Z,YAW,pi,ro,be]),H=(t,ya,pi,ro,jaw)=>head.push([t,ya,pi,ro,jaw]);
    B(0,0,.05,.2);B(1.2,.001,.07,.18,.02);B(2.2,0,.04,.22,-.02);B(HIT-.05,0,-.02,.24);B(HIT+.09,.028,-.17,.02);B(HIT+.24,.0,-.2,.05);B(HIT+.8,0,-.06,.2);B(LOOK,0,.03,.2);B(BACK,0,.05,.18);B(BACK+.6,0,.05,.21);B(END,0,.06,.2);
    const chew=t=>{for(let i=0;i<4;i++){H(t+.12+i*.2,0,-.05,.02,.26);H(t+.22+i*.2,0,-.04,-.02,.02)}};H(0,0,-.05,0,0);H(b1-.2,0,-.1,0,.3);chew(b1);H(b2-.2,0,-.1,0,.3);chew(b2);H(HIT+.06,0,.05,0,.55);H(HIT+.7,0,-.02,.05,.5);H(LOOK-.25,0,-.03,0,.12);H(LOOK,0,-.03,0,.05);
    H(LOOK+.32,2.4,.1,0,.0);H(LOOK+.42,2.52,.13,0,0);H(LOOK+.95,2.52,.13,.0,0);H(LOOK+1.15,2.52,.12,.16,.42);H(LOOK+1.75,2.52,.12,.16,.4);H(LOOK+1.95,2.52,.13,.0,.02);H(BACK,2.52,.13,0,0);H(BACK+.4,0,-.05,0,0);H(b3-.12,0,-.1,0,.3);H(b3+.1,0,-.05,0,.02);head.sort((a,b)=>a[0]-b[0]);
    const r=(t,p,lift=0)=>({t,p,lift}),right=[r(0,grab),r(.95,grab),r(b1,mouth,.02),r(b1+.12,mouth),r(b1+.55,grab,.02),r(b2-.4,grab),r(b2,mouth,.02),r(b2+.12,mouth),r(b2+.5,at(.16,.17,.03)),r(BACK+.35,at(.16,.17,.03)),r(b3,mouth),r(b3+.2,mouth),r(END,grab)],side=at(.062,.05,-.074),hold=at(.15,.052,-.034);
    this.tubAt=tubAt;this.mouth=at(.05,.27);const down=(i,s)=>[{from:-99,to:199,p:[...at(.17,0,s*.062)].map((v,k)=>k===1?.008:v),tilt:.0}];
    return {body,head,feet:[down(0,-1),down(1,1)],hands:[[{t:0,p:side}],right],knees:.3,out:.2,point:[[0,.75,.35]],elbow:[-.5,-.6,.8],finger:[()=>({p:hold,k:1}),null]};
  }
  // ── time ──
  get depth(){return this.calm?1:Math.min(ease.both(part(.25,IN,this.t)),1-ease.both(part(OUT,END,this.t)))}
  update(dt){
    const a=this.app,s=a.sound,was=this.t,t=this.t=was+dt*(this.fast||1),at=(q,fn)=>{if(q>=was&&q<t)fn()};
    const q=t-HIT+this.t0;if(this.heard!==null&&!this.fast)for(const e of this.film.log)if(e.t>=this.heard&&e.t<q&&(e.type==='cue'||e.type==='hit'||e.type==='rail'))s.hear({...e,v:(e.v||1)*.16,x:-.9,z:-.6});this.heard=q;
    for(const b of this.bites){at(b,()=>s.play('bones',{n:1,k:.4}));for(let i=0;i<3;i++)at(b+.2+i*.2,()=>s.hiss(2700+i*300,{d:.03,g:.07}))}at(LOOK+.05,()=>s.play('bones',{n:2,k:.8}));at(LOOK+.45,()=>{s.play('squeak');a.ui.caption('A tiny skeleton is watching a replay of you.')});at(LOOK+1.15,()=>s.play('bones',{n:3,k:.4}));at(BACK+.05,()=>s.play('bones',{n:0,k:.7}));at(OUT,()=>!this.calm&&s.play('whoosh',{k:.5}));
    if(this.calm&&t>OUT||t>=END)this.reel.back();
  }
  // Somebody has seen enough
  leave(){if(this.calm)this.t=END;else if(this.t<OUT-.1){this.fast=1.6;this.t=this.t<IN*.5?END-(END-OUT)*part(.25,IN,this.t):OUT}}
  // ── the picture on the television ──
  screen(dt){
    this.wait-=dt;if(this.wait>0&&this.lit)return;const v=this.app.view,[w,h]=this.size,p=this.p,f=this.film,c=f.cmd,b=f.start;this.wait=1/(v.level==='low'?12:24);p.seek(clamp(this.t-HIT+this.t0,-LEAD,f.length));const t=p.t;v.flats.clear();v.sprites.n=0;v.lampSwing.fill(0);v.lampOn=1;v.wave=[0,0,0,0];v.flap=0;v.shadow&&(v.shadow.on=false);
    this.target.begin();v.camera(cam([-1.95,.66,.56],[.12,-.02,-.02],.72),w,h);v.draw({sim:p.sim,at:(i,o)=>p.at(i,o),tray:()=>null,cues:t<.25?[cuePose(f.cue,b.x[0],b.r[0],b.z[0],c.angle,c.side,c.up,f.steep,t<0?strokeGap(t,c.power):-Math.min(.05,t*.6),{r:b.r[0],alpha:clamp(1-t*5,0,1)})]:[]},[0,0,w,h]);this.target.end();this.tex.mip();v.flats.clear();v.sprites.n=0;this.lit=true;
  }
  // The light of the hall: a warm lamp far left, and the television
  light(){
    const t=this.t,calm=this.calm||!this.app.data.settings.flashes,k=calm?1:.94+.1*Math.sin(t*9)*Math.sin(t*5.3+1)+.55*Math.exp(-Math.max(0,t-HIT)*6)*(t>HIT?1:0),d=unit([TV[0]-SEAT[0],.12,TV[2]-SEAT[1]]);
    return {exposure:1.15,up:[.2,.145,.15],down:[.08,.055,.05],env:.5,fog:[0,0,0,0],key:{d,c:[.42*k,.56*k,.86*k]},lamp:[1,.73,.45],power:.95,even:0,box:[[X0,0,Z0],[X1,HIGH,Z1]],hang:[FELT[0],1.03,FELT[1],.08,.3,.02]};
  }
  eye(){
    const v=this.app.view,wide=v.w/v.h,t=this.calm?IN:this.t,c=ride([[0,.78,1.0,1.78,-.12,.52,-.3,1.12],[IN,.66,.86,1.42,.02,.46,-.3,.9],[HIT,.61,.82,1.34,.05,.45,-.3,.84],[LOOK+.4,.57,.79,1.24,.12,.46,-.25,.78],[BACK,.56,.78,1.16,.17,.47,-.2,.74],[OUT,.57,.79,1.2,.12,.46,-.25,.78],[END,.74,.98,1.72,-.1,.5,-.3,1.1]],t);
    return wide<.95?{...c,fov:Math.min(1.7,2*Math.atan(Math.tan(c.fov/2)*.95/wide))}:c;
  }
  // Everything in the hall. The camera and the light are already set.
  draw(v){
    const t=this.t,g=this.show.g;put(v,'hall',hall,matrix(0,0,0),{uSign:this.paper.draw('signs',signs)});const q=Q.axis(0,1,0,TURN);put(v,'hall glass',glassOf,matrix(...TV,q),{uSign:this.tex});if(this.calm||t%1.1<.72)put(v,'hall tag',tagOf,matrix(...TV,q),{uSign:this.tag.draw('tag',(c,w,h)=>{c.fillStyle='rgba(8,10,16,.8)';c.fillRect(0,0,w,h);c.fillStyle='#ff4a3d';c.beginPath();c.arc(h*.52,h*.5,h*.22,0,TAU);c.fill();c.fillStyle='#fff';c.font=`700 ${h*.6}px ${TEXT}`;c.textAlign='left';c.fillText('REPLAY',h*.95,h*.72,w-h)})});
    g.poseMan(this.plan,t,{shoes:[false,true]});g.draw(v);g.hide();put(v,'hall tub',tub,matrix(...this.tubAt,Q.mul(Q.axis(0,1,0,YAW),Q.axis(0,0,1,-.06))));
    // popcorn has nowhere to stay
    const rnd=random(8);for(const b of [this.bites[0],this.bites[1],LOOK+1.1])for(let i=0;i<4;i++){const u=t-b-.24-i*.09,a=rnd()*TAU,d=rnd(),out=i===3?.13:.03;if(u<0)continue;const low=i===3?.012:.219,y=Math.max(low,this.mouth[1]-3.6*u*u),k=Math.min(1,u*2.4);put(v,'hall corn',oneCorn,matrix(this.mouth[0]+Math.cos(a)*(.012+out*k*d),y,this.mouth[2]+Math.sin(a)*(.012+out*k*d)+.02*k,Q.euler(u*7*(y>low?1:0)+i,i*2,0)))}
  }
  shine(v){
    v.sprites.n=0;v.halo(FELT[0],1.0,FELT[1],.42,[1,.72,.36],.5);v.halo(-.62,1.16,Z0+.05,.3,[.2,.85,.75],.38);v.halo(TV[0]+.05,TV[1],TV[2]+.05,.62,[.34,.5,.9],.2);v.drawSprites();v.sprites.n=0;
  }
  scene(dt){
    const v=this.app.view,w=this.show,k=this.depth,t=this.t;this.screen(dt);w.tell(t>LOOK+.5&&t<BACK?'your biggest fan.':'');const inner=this.eye();
    if(k>.93){v.lampSwing.fill(0);v.lampOn=1;v.camera(inner);return {bare:true,alone:true,noLamp:true,noShade:true,paper:[.012,.009,.012],solid:()=>{v.fill(v.vp,v.eye,false,this.light());this.draw(v)},glass:()=>this.shine(v)}}
    const a=this.from,S=this.S,N=this.N,end=add(S,mul(N,.045)),near1=smooth(0,.4,k),c={...a,eye:a.eye.map((e,i)=>mix(e,end[i],k)),at:a.at.map((e,i)=>mix(e,this.ball[i],near1)),fov:mix(a.fov,.8,k)},o=w.scene(c),glass=o.glass;o.glass=()=>{glass();this.window(v,c,inner)};return o;
  }
  // The round window: a place on the ball where the picture of the other side is drawn instead
  window(v,outer,inner){
    const t=this.t,r=WIDE*Math.min(ease.out(part(0,.55,t)),1-smooth(END-.3,END-.02,t));if(r<.002)return;const gl=v.gpu.gl,g=v.gpu,p=add(this.S,mul(this.N,.003)),q=Q.between([0,1,0],this.N),disc=()=>{const m=new Mesh();m.use('#000000');m.lathe([[1,0],[0,0]],{sides:64});return m},lid=()=>put(v,'hall window',disc,matrix(...p,q,r,1,r));
    g.blend('off');gl.clear(gl.STENCIL_BUFFER_BIT);gl.enable(gl.STENCIL_TEST);gl.colorMask(false,false,false,false);gl.depthMask(false);gl.stencilFunc(gl.ALWAYS,1,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.REPLACE);lid();
    // behind the window the depth starts anew
    gl.stencilFunc(gl.EQUAL,1,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP);gl.depthMask(true);gl.depthFunc(gl.ALWAYS);gl.depthRange(1,1);lid();gl.depthRange(0,1);gl.depthFunc(gl.LEQUAL);gl.colorMask(true,true,true,true);
    v.camera(inner);v.fill(v.vp,v.eye,false,this.light());this.draw(v);this.shine(v);gl.disable(gl.STENCIL_TEST);v.camera(outer);v.fill(v.vp,v.eye);v.sprites.n=0;v.sprites.add(...add(this.S,mul(this.N,.006)),r*1.13,.62,.8,.95,.55,3);
  }
  free(){const g=this.app.view.gpu;for(const r of [this.target,this.tex])g.drop(r);this.paper.free();this.tag.free();this.show.g.hide();this.show.tell('')}
}
