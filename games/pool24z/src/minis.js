// Thirty tiny films, one for each secret. They play on the card when a secret is found, and again and again in the Secret Book.
// Everything is drawn from the time alone. A film: [seconds, draw(pen, time, data)]. The last picture stays.
import {TAU,clamp,mix,part,smooth,ease} from './math.js';
import {FONT,TEXT} from './paint.js';
import {h} from './dom.js';

const W=320,H=180,NAVY='#0b1326',N2='#131d36',N3='#1d2946',LINE='#33415f',BRASS='#d3a653',B2='#f0c878',IV='#f4ecd8',DIM='#b3bccd',MINT='#7fe3c4',MOON='#5fe0d0',FELT='#12784a',DARK='#07080c',RED='#c4262e',WOOD='#5d3d22',PAPER='#fbf6e6',HAND="'Segoe Print','Comic Sans MS',cursive";
const SOLID=['#f3ead2','#f3b50b','#1b45b0','#d0201d','#5a2f97','#ee6a14','#0c7a43','#8a1d24','#0b0b0c'],rnd=i=>{const s=Math.sin(i*127.1+3)*43758.5453;return s-Math.floor(s)},{sin,cos,PI,abs,min,max,floor,exp,hypot}=Math;

// A pen that knows the few shapes all these pictures are made of
class Pen{
  constructor(g){this.g=g}
  box(x,y,w,q,c,r=0){const g=this.g;g.fillStyle=c;g.beginPath();r?g.roundRect(x,y,w,q,r):g.rect(x,y,w,q);g.fill()}
  frame(x,y,w,q,l,c,r=0){const g=this.g;g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.roundRect(x,y,w,q,r);g.stroke()}
  disc(x,y,r,c,ry=r,turn=0){if(r<=0||ry<=0)return;const g=this.g;g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,ry,turn,0,TAU);g.fill()}
  ring(x,y,r,l,c,a=0,b=TAU){if(r<=0)return;const g=this.g;g.strokeStyle=c;g.lineWidth=l;g.lineCap='round';g.beginPath();g.arc(x,y,r,a,b);g.stroke()}
  line(p,l,c){const g=this.g;g.strokeStyle=c;g.lineWidth=l;g.lineCap=g.lineJoin='round';g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
  poly(p,c){const g=this.g;g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
  path(d,c,l=0){const g=this.g,q=new Path2D(d);if(l){g.strokeStyle=c;g.lineWidth=l;g.lineCap=g.lineJoin='round';g.stroke(q)}else{g.fillStyle=c;g.fill(q)}}
  text(s,x,y,size,c,{font=FONT,align='center',most=1e4,bold=''}={}){const g=this.g;g.font=`${bold} ${size}px ${font}`;g.fillStyle=c;g.textAlign=align;g.textBaseline='alphabetic';g.fillText(s,x,y,most)}
  at(x,y,turn,s,fn,sy=s){const g=this.g;g.save();g.translate(x,y);g.rotate(turn);g.scale(s,sy);fn();g.restore()}
  clip(x,y,w,q,fn,r=0){const g=this.g;g.save();g.beginPath();r?g.roundRect(x,y,w,q,r):g.rect(x,y,w,q);g.clip();fn();g.restore()}
  fade(a,fn){const g=this.g;if(a<=.01)return;g.save();g.globalAlpha*=a;fn();g.restore()}
  back(a=N2,b=NAVY){const g=this.g,q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(0,0,W,H)}
  glow(x,y,r,c,a=1){const g=this.g,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c[0]==='#'?c+'00':c.replace(/[\d.]+\)$/,'0)'));g.save();g.globalAlpha*=a;g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);g.restore()}
  stars(n,to=H,seed=1){for(let i=0;i<n;i++)this.disc(rnd(i*3+seed)*W,rnd(i*3+1+seed)*to,.5+rnd(i*3+2+seed)*.9,`rgba(244,236,216,${.25+.6*rnd(i+seed*9)})`)}
  moon(x,y,r){const g=this.g;this.disc(x,y,r,MOON);this.disc(x+r*.1,y-r*.06,r*.88,DARK);this.disc(x+r*.14,y-r*.1,r*.41,'#f3ead6');this.text('8',x+r*.14,y+r*.13,r*.68,DARK)}
  ball(x,y,r,id,turn=0){
    const g=this.g,c=SOLID[id>8?id-8:id];g.save();g.translate(x,y);g.beginPath();g.arc(0,0,r,0,TAU);g.clip();g.rotate(turn);g.fillStyle=id>8?SOLID[0]:c;g.fillRect(-r,-r,2*r,2*r);if(id>8){g.fillStyle=c;g.fillRect(-r,-r*.56,2*r,r*1.12)}
    if(id){g.beginPath();g.arc(0,0,r*.47,0,TAU);g.fillStyle='#f8f1df';g.fill();if(r>7){g.fillStyle=DARK;g.font=`${r*(id>9?.66:.78)}px ${FONT}`;g.textAlign='center';g.fillText(id,0,r*.27)}}g.rotate(-turn);const q=g.createRadialGradient(-r*.35,-r*.45,r*.1,0,0,r*1.05);q.addColorStop(0,'rgba(255,255,255,.55)');q.addColorStop(.3,'rgba(255,255,255,.05)');q.addColorStop(1,'rgba(0,0,0,.42)');g.fillStyle=q;g.fillRect(-r,-r,2*r,2*r);g.restore();
  }
  // Tip at x, y; the cue lies in the direction of turn
  cue(x,y,turn,l=120,k=1){this.at(x,y,turn,k,()=>{this.box(0,-1.7,4,3.4,'#3d6f93',1);this.box(3,-1.9,5,3.8,IV);this.poly([[8,-1.9],[l*.55,-2.7],[l*.55,2.7],[8,1.9]],'#ead2a2');this.poly([[l*.55,-2.7],[l,-3.8],[l,3.8],[l*.55,2.7]],'#7d3a22');this.box(l*.55,-2.7,3,5.4,BRASS)})}
  hand(x,y,l,a,w,c){this.line([[x,y],[x+sin(a)*l,y-cos(a)*l]],w,c)}
  clock(x,y,r,turns,base=.62){this.disc(x,y,r,'#c9993f');this.disc(x,y,r*.88,NAVY);for(let i=0;i<12;i++){const a=i/12*TAU;this.line([[x+sin(a)*r*.7,y-cos(a)*r*.7],[x+sin(a)*r*.8,y-cos(a)*r*.8]],1.6,IV)}this.hand(x,y,r*.42,(base+turns/12)*TAU,3.4,IV);this.hand(x,y,r*.64,(base*12+turns)*TAU,2.4,IV);this.disc(x,y,2.4,BRASS)}
  // The cloth seen from above, with a wooden rail at the lower edge
  table(rail=0){const g=this.g,q=g.createRadialGradient(W/2,H*.4,10,W/2,H*.4,W*.62);q.addColorStop(0,'#1a8f5a');q.addColorStop(1,'#0a4c2e');g.fillStyle=q;g.fillRect(0,0,W,H);if(rail){this.box(0,H-rail,W,rail,'#4a2a17');this.box(0,H-rail-9,W,9,'#0d5f3a');this.box(0,H-rail,W,2,'#7a4a2a')}}
  puff(x,y,t,n=7,s=1,c='rgba(190,215,235,',seed=1){if(t<=0||t>1)return;for(let i=0;i<n;i++){const a=rnd(i+seed)*TAU,d=(4+16*rnd(i*2+seed))*s*ease.out(t);this.disc(x+cos(a)*d,y+sin(a)*d*.7-6*t*s,(2.5+3.5*rnd(i*5+seed))*s*(1+t),c+(.5*(1-t))+')')}}
  // A person made of chalk: only for the train
  figure(x,y,k,lean=0,arm=.6){this.at(x,y,lean,k,()=>{this.disc(0,-31,5.5,'#e8cfa4');this.path('M-6-24h12l2 24h-16Z','#26324f');this.line([[-3,0],[-3.500,14]],4,'#1a2238');this.line([[3,0],[4,14]],4,'#1a2238');this.line([[4,-20],[12,-20+arm*14],[20,-13+arm*4]],3.4,'#26324f')})}
}
const tag=(p,x,y,w,q,c,s,size,ink)=>{p.box(x-w/2,y-q/2,w,q,c,3);p.text(s,x,y+size*.36,size,ink)};
const wheel=(p,x,y,r,a,c='#15171c')=>{p.disc(x,y,r,c);p.disc(x,y,r*.6,'#9aa4b5');for(let i=0;i<5;i++){const b=a+i/5*TAU;p.line([[x,y],[x+cos(b)*r*.55,y+sin(b)*r*.55]],r*.12,'#3a4152')}p.disc(x,y,r*.16,'#22262e')};

const COIN=(p,x,y,r,sy,turn=0)=>p.at(x,y,turn,1,()=>{p.disc(0,0,r,'#9c7424',r*sy);p.disc(0,-1,r*.96,'#e2b14e',r*.96*sy);p.disc(0,-1,r*.76,'#f3cf7c',r*.76*sy);if(sy>.3)p.at(0,0,0,1,()=>p.text('8',0,r*.38,r*1.05,'#b98a2e'),sy)});

const FILMS={
  1:[4.6,(p,t)=>{
    p.back();p.stars(26,120);const n=min(8,floor(t/.14)),hit=t<1.12?max(0,1-(t/.14%1)*1.6):0;p.moon(60,72,33+hit*3);for(let i=0;i<8;i++)p.disc(25+i*10,130,3,i<n?MOON:LINE);const k=part(1.25,1.65,t),f=abs(1-k*2);
    p.at(204,58,0,1,()=>{p.box(-84,-34,168,68,'#060c18',9);p.frame(-84,-34,168,68,2.5,MINT,9);if(k<.5)p.text('OPEN LATE',0,11,30,MINT);else{p.text('OPEN TILL',0,-4,25,MINT);p.text('YESTERDAY',0,23,25,MINT)}},max(.04,f));p.clock(204,136,31,-ease.both(part(1.3,4.2,t))*4);
  }],
  2:[5,(p,t)=>{
    p.box(0,0,W,142,'#4a2a17');for(let i=0;i<9;i++)p.box(0,i*17,W,1.5,'rgba(0,0,0,.18)');p.box(0,142,W,38,'#1b2134');p.box(92,28,136,84,'#c9993f',7);p.box(101,37,118,66,'#0d0906',4);
    const out=ease.out(part(.2,.8,t)),stuck=t>.8&&t<1.9?sin(t*62)*2.4:0,fold=ease.both(part(1.95,2.6,t)),go=ease.in(part(2.75,3.05,t)),fall=part(3.05,3.4,t),open=ease.back(part(3.4,3.8,t)),roll=ease.out(part(3.7,4.9,t)),r=45,sy=mix(1,.44,fold)*(1-open)+open;
    const draw=()=>COIN(p,160+stuck+roll*100,mix(70,144-r*.98*(.44+.56*open),ease.in(fall))+go*4,r*mix(.8,1,out),sy,roll*3.4);if(t<2.75)p.clip(101,37,118,66,draw,4);else draw();if(t>.8&&t<1.9)for(const s of [-1,1])p.line([[160+s*66,24],[160+s*74,15]],2.5,B2);if(t<.5)p.at(160,37,0,1,()=>p.box(-59,0,118,66,'#e0b354',4),1-out);
  }],
  3:[4.2,(p,t)=>{
    p.back();const n=floor(part(.2,2.6,t)*8)/8,y=132-n*122;p.clip(70,6,180,126,()=>{p.box(88,y,144,140,PAPER);p.text('POOL HALL 24',160,y+19,16,'#20242e');for(const [i,a,b] of [[0,'1 cube of chalk','FREE'],[1,'Handling, 400%','0.00'],[2,'Total','0.00']]){p.text(a,96,y+41+i*17,11,'#20242e',{font:TEXT,align:'left'});p.text(b,224,y+41+i*17,11,'#20242e',{font:TEXT,align:'right',bold:'700'})}p.box(96,y+63+0,128,.8,'#8a8674');p.text('Thank you. You save 400%.',160,y+97,9.5,'#6a6a62',{font:TEXT});for(let i=0;i<22;i++)p.box(108+i*4.8,y+103,1+rnd(i)*2.4,14,'#20242e')});
    p.box(58,130,204,44,N3,8);p.box(74,130,172,6,DARK,3);p.box(80,148,30,16,'#2d63a8',2);p.text('CHALK',95,160.5,9,'#cfe4ff');for(let i=0;i<3;i++)p.disc(214+i*13,156,4,i===0&&t<2.7&&floor(t*12)%2?MINT:LINE);
  }],
  4:[4.4,(p,t)=>{
    p.back();const a=.3*(1-ease.out(part(0,1.2,t)));p.at(160,214,a,1,()=>{p.poly([[-4.5,-150],[4.5,-150],[7,0],[-7,0]],'#ead2a2');p.box(-4.8,-160,9.6,12,IV,1);p.box(-4.8,-166,9.6,7,'#3d6f93',2);p.poly([[-6.500,-34],[6.500,-34],[7,0],[-7,0]],'#5b1f1a');
      p.fade(part(1.3,1.6,t),()=>{const b=26*exp(-max(0,t-1.4)*2.1)*cos((t-1.4)*5);p.box(-50,-186,100,20,'#c9993f',6);p.box(-43,-183,86,14,'#b9e36a',6);p.box(-11,-183,1.6,14,'#4c6420');p.box(9.500,-183,1.600,14,'#4c6420');p.disc(b,-176,8,'rgba(255,255,255,.88)',5);p.disc(b-2,-178,2.500,'#fff',1.500)})});
    const g=part(3.0,3.8,t);if(g>0&&g<1)for(let i=0;i<10;i++){const q=i/10*TAU;p.line([[160+cos(q)*(62+g*20),38+sin(q)*(24+g*14)],[160+cos(q)*(70+g*30),38+sin(q)*(28+g*20)]],2.500*(1-g)+.4,MINT)}
  }],
  6:[4.6,(p,t)=>{
    p.back('#1b2540');const k=[.3,.62,.94].some(a=>t>a&&t<a+.13)?1:0,poke=[.3,.62,.94].reduce((s,a)=>s+max(0,1-abs(t-a-.03)/.14),0),n=ease.out(part(1.6,2.3,t));
    p.at(160,120,-.03,1,()=>p.clip(-90,0,180,60,()=>{p.at(0,mix(-46,4,n),0,1,()=>{p.box(-74,0,148,44,PAPER,2);p.text('still buffering.',0,27,16,'#26324f',{font:HAND});for(let i=0;i<3;i++)p.disc(-8+i*8,37,2,floor(t*4)%3===i?'#26324f':'#c9c2ae')})}));
    p.at(160,78,k*.09*(floor(t*30)%2?1:-1),1,()=>{p.path('M-22-14v-17a22 22 0 0 1 44 0v17','#93a0ba',9);p.box(-38,-16,76,60,'#8b98b3',9);p.box(-38,-16,76,60,'rgba(0,0,0,.12)',9);p.disc(0,8,7,NAVY);p.poly([[-4,8],[4,8],[6,26],[-6,26]],NAVY)});p.cue(118-poke*-4,92,PI+.32,58);p.cue(202-poke*4,92,-.32,58);
    if(k)for(const s of [-1,1])p.line([[160+s*52,52],[160+s*62,44]],2.500,B2);
  }],
  7:[4.8,(p,t)=>{
    p.back('#2a2f5c','#b8623e');for(let i=0;i<15;i++){const x=i*23-6,q=26+rnd(i)*44;p.box(x,118-q,20,q,'#171c36');for(let j=0;j<q/9-1;j++)if(rnd(i*9+j)>.45)p.box(x+4+(j%2)*7,122-q+j*9,4,4,'#ffd98a')}p.box(0,118,W,62,'#12172b');p.box(0,152,W,2.500,'#4c556e');
    const x=mix(-150,96,ease.out(part(.1,1.7,t))),f=part(2.2,2.6,t);p.at(x,72+(t>1.65?sin(t*30)*exp(-(t-1.65)*6)*2:0),0,1,()=>{p.box(0,0,150,74,'#8a1a2f',9);p.box(0,40,150,6,B2);p.box(4,-7,142,9,'#e8dcc0',4);for(let i=0;i<4;i++){p.box(11+i*34,10,26,24,'#ffe2a0',3);p.box(11+i*34,10,26,24,'rgba(255,180,80,.25)',3)}p.disc(24,24,5,'#26324f');p.box(18,27,12,7,'#26324f',3);p.box(16,18,16,3,'#1a2238',1);for(const w of [30,120]){p.disc(w,76,9,'#0e1018');p.disc(w,76,3.500,'#7d8799')}});
    p.at(x+88,58,0,1,()=>{p.box(-52,-12,104,22,DARK,3);p.text(f<.5?'24 DEPOT':'POCKET 6',0,5,17,f<.5?'#d9a441':MINT)},max(.05,abs(1-f*2)));const b=t>.9&&t<2?sin(t*34)*.35*exp(-(t-.9)*2):0;p.at(284,20,b,1,()=>{p.path('M-13 22q2-22 13-22t13 22Z',BRASS);p.disc(0,24,4,'#8a6522')});p.line([[284,0],[284,20]],2.500,'#8a6522');
  }],
  8:[4.4,(p,t)=>{
    p.back('#141b3c','#2b2450');p.stars(24,70,4);const hit=[.2,.62,1.04],song=[1.7,1.95,2.2,2.45],lit=k=>max(...(k?[hit[1],song[1],song[3]]:[hit[0],hit[2],song[0],song[2]]).map(a=>t>a?exp(-(t-a)*2.2):0),.75*smooth(3.3,3.9,t));
    const half=(s,y0,o)=>p.fade(o,()=>p.at(0,y0,0,1,()=>{p.line([[0,-22],[W,-22]],4,'#c4462e');for(const [i,x] of [[0,100],[1,222]]){for(const d of [-7,7])p.box(x+d-2.500,-88,5,88,'#d0512f',1);for(const y of [-84,-62,-40])p.box(x-8,y,16,4,'#d0512f');const l=lit(i);p.glow(x,-86,44,'rgba(255,214,120,.95)',l);p.disc(x,-90,3.500,l>.2?'#fff3c4':'#8a5a3a')}
      for(const [a,b,c] of [[-40,-88,100],[100,-88,222],[222,-88,360]]){const l=[];for(let i=0;i<=14;i++){const u=i/14;l.push([mix(a,c,u),(a<0?mix(-30,-86,u*u):c>W?mix(-86,-30,1-(1-u)*(1-u)):-86+240*u*(1-u)*.98)])}p.line(l,1.800,'#d0512f')}},s));
    p.box(0,116,W,64,'#101534');half(1,116,1);half(-.62,117,.42);for(let i=0;i<12;i++)p.box((i*53+t*9)%W,124+i*4.600,26,1.200,'rgba(255,255,255,.08)');song.forEach((a,i)=>{const u=part(a,a+1.500,t);if(u>0&&u<1)p.fade(1-u,()=>p.text(i%2?'♪':'♫',100+(i%2)*122+sin(u*6+i)*8,30-u*22,20,B2,{font:TEXT}))});
  }],
  9:[4.4,(p,t)=>{
    p.back('#e08a4a','#7a3a4e');p.box(0,126,W,54,'#3a3440');const rev=t>1.1&&t<2.7?1:0,j=rev?sin(t*70)*1.600:0;p.at(8,60+j,0,1,()=>{p.path('M0 66V22q0-8 10-9l40-3 24-24q5-5 14-5h26q10 0 12 10l5 24 34 7q9 2 9 12v32Z','#1766bf');p.path('M80-10h28q7 0 9 7l4 16H58Z','#9fd0ee');p.box(0,40,176,4,'rgba(255,255,255,.35)');p.disc(166,42,7,'#fff3c4');wheel(p,40,66,21,rev?t*30:0);wheel(p,138,66,21,rev?t*30:0)});if(rev)for(let i=0;i<4;i++){const u=(t*2.400+i/4)%1;p.disc(6-u*14,120-u*26,4+u*10,`rgba(220,220,225,${.5*(1-u)})`)}
    const key=part(.25,.55,t);p.at(66,74,key*1.500,1,()=>{p.disc(0,-6,5,BRASS);p.disc(0,-7,2,'#1766bf');p.box(-1.500,-2,3,12,BRASS)});
    const away=ease.out(part(1.200,3.200,t))*62,x=228+away;p.at(x,128,0,1,()=>{for(const s of [-1,1])wheel(p,s*13,0,5.500,-away*.2);p.box(-3,-26,6,24,'#5c6675');p.box(-16,-6,32,5,'#5c6675',2);p.disc(0,-46,25,'#e6ebf2');p.disc(0,-46,21,'#24304a');for(let i=0;i<4;i++){const a=t*(rev?34:9)+i*PI/2;p.disc(cos(a)*10,-46+sin(a)*10,9,'#7fe3c4',5,a)}p.disc(0,-46,4,IV);if(t>1.200){p.disc(-9,-58,5,'#fff');p.disc(9,-58,5,'#fff');p.disc(-10.500,-58,2,DARK);p.disc(7.500,-58,2,DARK)}});if(t>1.200&&t<2.800)p.text('!',x+4,42,30,'#fff');
  }],
  10:[4.6,(p,t)=>{
    p.back('#57412f','#2a2230');p.box(0,146,W,34,'#4a4550');let a=0;for(const s of [.15,.6,1.05])a+=t>s?7*(1-exp(-(t-s)*1.300)):0;p.disc(96,96,54,'#101217');for(let i=0;i<18;i++){const b=a+i/18*TAU;p.line([[96+cos(b)*49,96+sin(b)*49],[96+cos(b+.09)*54,96+sin(b+.09)*54]],4,'#23262e')}wheel(p,96,96,40,a,'#1a1d24');for(let i=0;i<3;i++)p.fade(t>.15+i*.45&&t<.55+i*.45?.8:0,()=>p.ring(96,96,62,2.500,B2,-1.300,-.4));
    const f=part(1.500,2.050,t),y=mix(44,130,ease.in(f)),sw=f>=1?sin((t-2.050)*20)*exp(-(t-2.050)*5)*4:0;p.line([[118,50],[150,y-22]],f<.1?1.500:0.001,'#e8dcc0');p.at(172,y+sw,mix(.1,-.12,f),1,()=>{p.path('M-34-22h56l12 12v32h-68Z',PAPER);p.disc(22,-10,3,'#57412f');p.text('1 OWNER',-6,-3,10.500,'#20242e',{font:TEXT,bold:'700'});p.text('good home',-6,13,10,'#6a6a62',{font:HAND})});
    p.fade(smooth(2.300,2.700,t),()=>{p.box(200,30,106,62,DARK,7);p.frame(200,30,106,62,2.500,'#9aa4b5',7);const d=['0','0','0','0','0','8'];d.forEach((c,i)=>{const u=i===5?part(2.600,3.200,t):1,n=i===5?floor(u*8):0;p.box(207+i*15.800,40,13.500,22,i===5?PAPER:'#2a2f3a',2);p.text(i===5?n:c,213.700+i*15.800,57,17,i===5?DARK:IV)});p.text('miles, all sideways',253,81,10.500,IV,{font:TEXT})});
  }],
  11:[5,(p,t)=>{
    p.back('#3b342a','#1c1a20');for(let i=0;i<8;i++)for(let j=0;j<11;j++)p.box(j*32+(i%2)*16-16,i*14,30,12,'rgba(240,225,190,.07)',1);p.box(0,138,W,42,'#4b4742');p.box(0,138,W,4,'#e0b42c');const m=()=>{p.box(116,18,88,126,'#b9202b',6);p.box(123,26,52,72,'#12182b',3);for(let i=0;i<4;i++)for(let j=0;j<4;j++)p.box(127+j*12,31+i*17,8,12,[MINT,B2,'#7fb6e6','#ee6a14'][(i+j)%4],2);p.box(180,30,18,44,'#7a1520',2);[0,1,2,3,4,5,6,7,8].forEach(i=>p.box(182+(i%3)*5.200,46+floor(i/3)*7,4,5,(t>.25&&t<.55&&i===7)||(t>.75&&t<1.050&&i===4)?'#fff':'#e8a0a6',1));p.box(182,33,14,9,DARK,1);p.text(t<.25?'--':t<.75?'0_':'08',189,40.500,8,MINT);p.box(128,108,48,18,DARK,3)};
    const u=part(1.300,4.900,t)*2.150,train=q=>{const a=PI/2+q*TAU,x=160+cos(a)*92,y=134+sin(a)*26,s=.8+.3*sin(a),d=-sin(a)>=0?1:-1;return {x,y,s,d,front:sin(a)>-.05}},cars=[];if(t>1.150)for(let i=0;i<3;i++){const q=u-i*.055;if(q>-.05)cars.push([i,train(max(q,0))])}
    const car=([i,c])=>p.at(c.x,c.y,0,c.s,()=>{p.g.scale(cos(PI/2+u*TAU)*0+(sin(PI/2+u*TAU)>0?-1:1),1);p.box(-13,-15,26,13,i?['','#1766bf','#0c7a43'][i]:'#d0201d',3);if(i===0){p.box(5,-22,5,8,DARK,1);p.box(-13,-23,11,10,'#d0201d',2);p.disc(13,-8,3,'#fff3c4')}else for(const w of [-6,4])p.box(w,-12,6,5,'#ffe2a0',1);p.disc(-7,-1,3.500,'#15171c');p.disc(7,-1,3.500,'#15171c')});
    cars.filter(c=>!c[1].front).forEach(car);m();cars.filter(c=>c[1].front).reverse().forEach(car);if(t>1.300)for(let i=0;i<3;i++){const c=train(u),v=(t*1.300+i/3)%1;if(c.front)p.disc(c.x-c.s*8+v*7,c.y-26*c.s-v*20,3+v*6,`rgba(230,230,235,${.6*(1-v)})`)}
  }],
  12:[5,(p,t)=>{
    p.back('#2a2a30','#16161c');p.box(0,40,W,96,'#0c0e14');const s=max(0,t-.3)*(t<1.300?300:90)+(t>1.300?210:0),car=(x,fn)=>p.at(x,52,0,1,()=>{p.box(0,0,290,80,'#3c5a7d',10);p.box(0,60,290,5,B2);fn();p.box(-7,30,8,30,'#1a1d26')});
    const x=330-s*1.050;car(x-300,()=>{for(let i=0;i<5;i++)p.box(16+i*54,14,42,34,'#ffe9b8',4)});car(x,()=>{p.box(14,10,262,46,'#5a1f2c',4);p.clip(14,10,262,46,()=>{p.glow(145,8,90,'rgba(255,214,130,.9)');p.box(112,12,66,6,'#0c6a3a',2);p.box(86,39,118,7,FELT,1);p.box(82,43,126,6,WOOD,2);p.box(94,49,5,8,WOOD);p.box(192,49,5,8,WOOD);p.figure(70,46,.72,.3+.05*sin(t*5),.8);p.figure(228,44,.72,-.02,.2);const b=(t*1.500)%1;p.cue(104+sin(t*5)*4,37,PI,46,.8);p.ball(112+b*60,36,2.800,0);p.ball(178,36,2.800,8)},4)});car(x+300,()=>{for(let i=0;i<5;i++)p.box(16+i*54,14,42,34,'#ffe9b8',4)});
    p.box(0,136,W,44,'#55504a');p.box(0,136,W,6,'#e0b42c');p.text('MIND THE GAP',160,166,17,'#2a2620');p.line([[284,0],[284,14]],3,'#777');p.clock(284,32,20,t*.4);if(t>.25&&t<.7)p.ring(284,32,24+(t-.25)*24,2,MINT);
  }],
  13:[5,(p,t)=>{
    p.back('#1c2f63','#e2935a');p.stars(14,60,7);p.box(0,122,W,58,'#20242e');for(let i=0;i<7;i++){const L=t>.3,R=t>.8;p.glow(20+i*26,132,12,'rgba(255,214,120,.9)',L?.8:0);p.disc(20+i*26,132,2.600,L?'#fff3c4':'#4b5160');p.glow(20+i*42,168,15,'rgba(255,214,120,.9)',R?.8:0);p.disc(20+i*42,168,3.400,R?'#fff3c4':'#4b5160')}for(let i=0;i<5;i++)p.box(30+i*62,149,32,3,'#c9c9c0');
    const u=part(1.300,4.700,t),run=min(1,u*2.200),up=max(0,u-.42)/.58,x=mix(40,160,run*run)+up*104,y=146-ease.in(min(1,up*1.200))*100,s=1-up*.6,leg=1-smooth(.12,.34,up);p.at(x,y,-up*.34,s*1.350,()=>{for(const w of [-12,9]){p.line([[w,-2],[w+(1-leg)*5,-2+9*leg]],1.500,'#cfc8b4');p.disc(w+(1-leg)*5,-2+10*leg,2.900*max(.2,leg),'#efe7d2')}p.poly([[30,-7],[-26,-15],[-16,-6]],'#fffdf6');p.poly([[30,-7],[-16,-6],[-22,2]],'#d8d0ba');p.poly([[30,-7],[-18,-9],[-30,-20]],'#f1ead8')});
  }],
  14:[5,(p,t)=>{
    p.back('#31538a','#8fb3c9');p.box(0,150,W,30,'#3c4b3e');p.line([[64,152],[64,40]],5,'#c9ced8');const turn=ease.both(part(.2,1.800,t))*TAU,dir=cos(turn),sock=(x,y,k,c1,c2,ph)=>{for(let i=0;i<5;i++){const w=sin(t*7+ph+i*.8)*3*k;p.at(x+(i*17+8)*k*dir,y+w+i*1.500*k,.05*sin(t*7+ph+i),1,()=>{const r=(11-i*1.300)*k;p.poly([[-9*k*abs(dir)-1,-r],[9*k*abs(dir)+1,-r+1.200*k],[9*k*abs(dir)+1,r-1.200*k],[-9*k*abs(dir)-1,r]],i%2?c2:c1)})}};
    sock(64,48,1.250,'#ee6a14','#f8f1df',0);const all=[[176,70],[206,88],[234,72],[262,92],[288,78]];all.forEach(([x,y],i)=>{const u=ease.both(part(1.900+i*.16,2.900+i*.16,t)),fx=60+i*52,fy=148;p.at(mix(fx,x,u),mix(fy,y,u)+sin(t*7+i)*3*u,mix(rnd(i)*2-1,0,u),1,()=>{const l=[];for(let k=0;k<=5;k++)l.push([-14+k*6,sin(t*8+i+k*.9)*2.600*u]);p.g.fillStyle=PAPER;p.g.beginPath();l.forEach(([a,b],k)=>k?p.g.lineTo(a,b-5):p.g.moveTo(a,b-5));l.reverse().forEach(([a,b])=>p.g.lineTo(a,b+5));p.g.fill();p.line([[-8,-1],[6,-1]],1,'#8a8674');p.line([[-8,2],[2,2]],1,'#8a8674')})});
  }],
  15:[5,(p,t)=>{
    p.back('#3a0f1c','#1c0a12');p.box(70,24,150,150,'#c9993f',4);const o=ease.both(part(1.000,1.700,t)),o2=ease.both(part(2.100,2.600,t));p.box(78,32,134,142,'#26060e');p.clip(78,32,134,142,()=>{p.box(78,24,134,150,'#5a2030');p.box(78,150,134,24,'#38131d');p.box(120,86,50,66,'#d9b45a',2);p.box(125,91,40,61,'#1c0a12');p.clip(125,91,40,61,()=>{p.box(125,91,40,61,'#7a3040');p.glow(145,96,30,'rgba(255,220,150,.9)');const tap=t>2.700?abs(sin(t*9))*2.500:0;p.at(145,140,0,1,()=>{p.line([[-5,8],[-5,12]],2.500,'#1d3f86');p.line([[5,8],[7,12-tap]],2.500,'#1d3f86');p.box(-9,-10,18,18,'#3f86d9',2);p.box(-9,-4,18,8,'#1d3f86');p.disc(-4,-6,2.200,'#fff');p.disc(4,-6,2.200,'#fff');p.disc(-3.500,-6,1.100,DARK);p.disc(4.500,-6,1.100,DARK);p.line([[-7,-9.500],[-2,-8.500]],1.300,DARK);p.line([[7,-9.500],[2,-8.500]],1.300,DARK)});p.box(125-20*o2,91,20,61,'#e2c06a');p.box(145+20*o2,91,20,61,'#e2c06a')});p.box(78-67*o,24,67,150,'#d9b45a');p.box(145+67*o,24,67,150,'#d9b45a');p.box(142-67*o,24,3,150,'#a87e2c');p.box(145+67*o,24,3,150,'#a87e2c')});
    p.box(240,60,44,84,'#c9993f',5);for(let i=0;i<8;i++){const b=i===7,on=b&&(t>.2&&t<.42||t>.55&&t<.77);p.disc(253+(i%2)*18,132-floor(i/2)*19,7.500,on?'#fff':b?'#ffe2a0':'#7a5519');p.text(i+1,253+(i%2)*18,136-floor(i/2)*19,11,on?DARK:b?DARK:IV)}p.box(116,3,58,19,DARK,4);p.text('8½',145,18.500,15,MINT,{font:TEXT,bold:'700'});
  }],
  16:[5.2,(p,t)=>{
    p.back('#121a44','#3b2a60');for(let i=0;i<13;i++){const q=20+rnd(i+3)*46;p.box(i*26-4,88-q,22,q,'#0c1230');for(let j=0;j<q/8-1;j++)if(rnd(i*7+j)>.4)p.box(i*26+(j%3)*6,92-q+j*8,3,3,['#ffd98a','#ff8fb0','#8fd8ff'][(i+j)%3])}p.box(0,88,W,92,'#0d1436');for(let i=0;i<14;i++)p.box((i*47+t*14)%W,96+i*6,22+i,1.300,'rgba(255,255,255,.1)');
    const boat=(x,y,f,o)=>p.fade(o,()=>p.at(x,y,0,1,()=>{p.path('M-38 0h76l-10 15h-56Z','#e8dcc0');p.box(-26,-13,46,13,'#c4262e',2);for(let i=0;i<5;i++)p.box(-22+i*8.500,-10,5.500,6,'#ffe2a0',1);p.box(4,-24,9,11,'#26324f',1);p.box(4,-21,9,3,B2)},f)),a=60+ease.out(part(0,2,t))*70,b=t<2?a:a+ease.both(part(2.100,3.900,t))*142;boat(a,80,1,1);boat(b,118,-1,.72);
    const f=smooth(3.300,3.700,t);p.at(286,152,0,1,()=>{p.line([[0,0],[0,-52]],2.500,IV);const w=sin(t*8)*2;for(let i=0;i<4;i++)for(let j=0;j<3;j++)p.box(1+i*6.500,-52+j*6.500+w*i/4,6.500,6.500,(i+j)%2?DARK:'#fff')},f);if(t>3.900)for(let i=0;i<14;i++){const u=t-3.900;p.box(272+sin(i*4)*u*26,118-cos(i*2.500)*u*20+u*u*26,4,3,[MINT,B2,'#ff8fb0'][i%3])}
  }],
  17:[5,(p,t)=>{
    p.back('#0f5f86','#062338');for(let i=0;i<5;i++)p.poly([[40+i*66,0],[60+i*66,0],[20+i*66+sin(t+i)*8,H],[-24+i*66+sin(t+i)*8,H]],'rgba(160,230,255,.05)');const u=part(0,3,t),x=mix(-50,390,u),y=62+sin(u*5)*12,f=sin(t*5);p.at(x,y,.06*cos(u*5),1,()=>{p.poly([[34,0],[4,-10],[-14,-32-f*16],[-20,-6],[-30,0],[-20,6],[-14,32+f*8],[4,10]],'#24506a');p.poly([[34,0],[4,-7],[-18,0],[4,7]],'#2f6885');p.line([[-28,0],[-66,3+f*4]],2,'#24506a');p.disc(26,-4,1.600,'#d6f0ff')});
    let n=0;for(let r=0;r<5;r++)for(let c=0;c<=r;c++,n++){const at=part(.7+n*.05,1.700+n*.05,t),X=150+r*17,Y=104+(c-r/2)*19,sx=60+n*13,a=rnd(n)*TAU;if(at<=0)continue;const q=ease.out(at),bx=mix(sx,X,q)+cos(a+t*3)*.8,by=mix(66,Y,q)+sin(a+t*3)*.8;p.fade(1,()=>{p.disc(bx,by,8,'rgba(190,240,255,.22)');p.ring(bx,by,8,1.500,'rgba(215,248,255,.9)');p.disc(bx-2.800,by-3,1.900,'#fff')})}
  }],
  18:[5,(p,t)=>{
    p.back('#05070f','#0b1020');p.stars(50,120,5);p.disc(262,52,34,'#1c5fae');p.disc(262,52,34,'rgba(255,255,255,.12)');p.path('M240 40q14-14 26-6t18 0q-2 16-16 14t-14 10q-12 0-14-18Z','#3f9b62');p.disc(254,44,34,'rgba(5,7,15,.35)');p.disc(160,260,130,'#9a9dab');for(const [x,y,r] of [[70,166,9],[214,158,12],[262,172,8]])p.disc(x,y,r,'#80838f',r*.4);
    const c=part(.3,1.200,t),chalk=[mix(-10,118,ease.both(c)),mix(50,92,ease.both(c))+sin(t*3)*3*(1-c)],hop=abs(sin(part(1.300,2.200,t)*PI*2))*9,ax=mix(108,166,ease.both(part(1.300,2.200,t)));p.line([[196,134],[196,40]],3.500,'#d8dbe4');p.poly([[197,42],[232,46+sin(t*3)*2],[232,64+sin(t*3)*2],[197,62]],MINT);p.text('8',214,60,15,NAVY);
    const rub=part(2.300,4.400,t),h2=104-abs(sin(rub*PI*4))*22;p.at(ax,130-hop,0,1,()=>{p.box(-15,-34,9,20,'#c7ccd8',3);p.box(-9,-36,18,22,'#f1f3f8',6);p.disc(0,-44,11,'#f1f3f8');p.disc(2.500,-44,8,'#26324f',6.500);p.disc(5,-47,2,'#fff');p.line([[-4,-15],[-5,0]],5.500,'#f1f3f8');p.line([[4,-15],[5,0]],5.500,'#f1f3f8')});const hand=t<1.200?[ax+14,104]:t<2.300?[ax+13,104-hop]:[190,h2];p.line([[ax+6,104-hop],hand],5,'#f1f3f8');
    const k=t<1.200?chalk:[hand[0]+3,hand[1]-1];p.at(k[0],k[1],t<1.200?t*2:0,1,()=>{p.box(-6,-6,12,12,'#3f86d9',1.500);p.box(-6,-2,12,6,'#1d3f86')});if(rub>0&&rub<1)p.puff(194,h2,(t*3)%1,5,.6,'rgba(120,180,240,',floor(t*3));p.fade(rub,()=>p.line([[196,104],[196,82]],4.200,'#7fb6ee'));
  }],
  19:[4.4,(p,t)=>{
    p.table();const hit=.52,x=t<hit?mix(-20,142,part(.1,hit,t)):142+min(10,(t-hit)*40)*exp(-(t-hit)*3);if(t<1.300)p.ball(t<hit?166:mix(166,350,part(hit,1.300,t)),90,14,3,max(0,t-hit)*9);p.disc(330,90,26,DARK);p.disc(x+2,94,14,'rgba(0,0,0,.35)');p.ball(x,90,14,0);
    const k=ease.out(part(1.400,2,t));if(k>0)for(const s of [-1,1])p.line([[96,90+s*30],[96+k*96,90+s*30]],5,'#fbf8ee');p.fade(part(2,2.300,t),()=>{p.box(216,70,34,40,'#1766bf',5);p.text('P',233,100,30,'#fff')});
  }],
  20:[4.6,(p,t)=>{
    p.table();const a=part(.1,.55,t),b=ease.out(part(.55,1.400,t)),x=t<.55?mix(70,214,a):mix(214,72,b);p.ring(70,96,15,1.500,'rgba(255,255,255,.5)');if(t<2)p.ball(t<.55?242:mix(242,370,part(.55,1.200,t)),96,14,5,max(0,t-.55)*9);p.ball(x,96,14,0);const y=t<2?mix(-120,0,ease.in(part(1.550,2,t))):t<2.350?0:mix(0,-160,ease.in(part(2.350,2.900,t)));
    p.fade(t>2?.94:0,()=>p.at(200,92,-.12,1,()=>{p.box(-78,-28,156,56,'#be1a28',8);p.frame(-73,-23,146,46,1.5,'#ffefd6',4);p.text('RETURN',0,-2,21,'#ffefd6');p.text('TO SENDER',0,18,21,'#ffefd6')}));p.at(200,92+y,-.12,1,()=>{if(t<1.550||t>2.900)return;p.box(-80,-30,160,58,'#7d4a1c',8);p.box(-76,-28,152,8,'rgba(255,255,255,.14)',4);p.disc(0,-2,20,'#5a3212');p.disc(0,-7,18,'#9a6430');p.disc(-5,-13,6,'rgba(255,255,255,.3)')});p.puff(200,118,part(2,2.500,t),9,1.500,'rgba(230,200,190,');
  }],
  21:[5,(p,t,d)=>{
    p.box(0,0,W,H,'#e9dfc4');for(let i=1;i<8;i++){p.box(i*40,0,1,H,'rgba(90,70,40,.13)');p.box(0,i*24,W,1,'rgba(90,70,40,.13)')}p.box(20,18,190,104,'#a9cfa8',6);p.frame(20,18,190,104,5,WOOD,6);const r=(d&&d.route)||[[-.8,.1],[.5,.6],[1.24,.1],[.1,-.6],[-1.24,-.05],[.5,.14]],q=r.map(([x,z])=>[clamp(115+x*70,26,204),clamp(70+z*70,24,116)]),L=q.slice(1).map((b,i)=>hypot(b[0]-q[i][0],b[1]-q[i][1])),all=L.reduce((s,l)=>s+l,0);let left=part(.3,3.300,t)*all;const l=[q[0]];for(let i=0;i<L.length&&left>0;i++){const u=min(1,left/L[i]);l.push([mix(q[i][0],q[i+1][0],u),mix(q[i][1],q[i+1][1],u)]);left-=L[i];if(u>=1&&i<L.length-1){const e=q[i+1];p.disc(e[0],e[1],5,'#fff');p.disc(e[0],e[1],3.500,RED)}}
    p.g.setLineDash([1,7]);p.line(l,4,'#1b45b0');p.g.setLineDash([]);p.disc(q[0][0],q[0][1],6,'#1b45b0');p.disc(q[0][0],q[0][1],3,'#fff');const e=q[q.length-1];p.path(`M${e[0]} ${e[1]}q-9-11-9-17a9 9 0 0 1 18 0q0 6-9 17Z`,RED);p.disc(e[0],e[1]-17,3.500,'#fff');const c=l[l.length-1];p.ball(c[0],c[1],6,0);
    p.box(20,132,280,40,'#fbf6e6',6);p.text('Scenic route',32,149,14,'#20242e',{font:TEXT,align:'left',bold:'700'});p.text('4 cushions, 1 nice view',32,164,11,'#6a6a62',{font:TEXT,align:'left'});p.fade(part(2.700,3.100,t),()=>{p.text('8 d 14 h',290,152,19,RED,{align:'right'});p.text('Arrival: a week from Thursday',290,166,9.500,'#6a6a62',{font:TEXT,align:'right'})});p.fade(1,()=>{p.text('N',262,44,16,'#20242e');p.poly([[262,50],[256,76],[262,70],[268,76]],'#20242e');p.text('1 : 8',262,96,11,'#6a6a62',{font:TEXT})});
  }],
  22:[4.8,(p,t,d)=>{
    p.back('#4a2a17','#2a170d');const b=(d&&d.balls)||[3,11,6],ring=t>.2&&t<1?sin(t*50)*.12*(1-(t-.2)/.8):0;p.at(160,24,ring,1,()=>{p.path('M-15 22q1-25 15-25t15 25Z',BRASS);p.box(-19,20,38,5,'#8a6522',2);p.disc(0,28,4,'#8a6522')});if(t>.2&&t<1)for(const s of [-1,1]){p.ring(160,34,34+(t-.2)*18,2.500,B2,s>0?-.6:PI-.2,s>0?.2:PI+.6)}p.box(40,72,240,28,'#c9993f',6);p.box(52,81,216,10,DARK,4);
    b.forEach((id,i)=>{const u=ease.out(part(.8+i*.6,1.300+i*.6,t)),x=92+i*68;if(u<=0)return;p.clip(x-34,86,68,94,()=>p.at(x,86+(u-1)*86,0,1,()=>{p.path('M-26 0h52v78l-6.500-5-6.500 5-6.500-5-6.500 5-6.500-5-6.500 5-6.500-5-6.500 5Z',PAPER);p.text('DEPOSIT',0,17,12,'#6a6a62');p.ball(0,38,14,id);p.text('No. '+(i+1),0,66,12,'#20242e')}))});
  }],
  23:[4.8,(p,t)=>{
    p.table();p.box(0,0,W,38,'#4a2a17');p.box(0,36,W,3,'#7a4a2a');p.box(0,39,110,14,'#0d5f3a');p.box(210,39,110,14,'#0d5f3a');p.disc(160,34,46,DARK);const J=[[214,104],[126,64],[193,60],[160,44]],T=[.05,.5,.72,.92,1.080];let x=J[0][0],y=J[0][1];if(t<T[1]){const u=part(T[0],T[1],t);x=mix(230,J[1][0],u);y=mix(170,J[1][1],u)}else for(let i=1;i<3;i++)if(t>=T[i]){const u=part(T[i],T[i+1],t);x=mix(J[i][0],J[i+1][0],u);y=mix(J[i][1],J[i+1][1],u)}const s=1-part(.95,1.250,t);if(s>0)p.ball(x,y,14*(.55+.45*s),8,t*9);for(const i of [1,2])if(t>T[i]&&t<T[i]+.2)p.ring(J[i][0]+(i===1?-10:10),J[i][1],8+(t-T[i])*50,2,'#fff');
    const up=ease.back(part(1.500,1.950,t)),r=ease.out(part(2,2.500,t));if(up>.02)for(const k of [92,228])p.at(k,118,0,1,()=>{p.disc(0,0,14,'#a87e2c',5);p.box(-3,-70,6,70,B2,2);p.disc(0,-73,7,'#ffe2a0')},up);if(r>0){const l=[],e=92+136*r;for(let i=0;i<=16;i++){const u=i/16;l.push([mix(92,e,u),54+38*4*u*(1-u)*r+sin(t*5)*2*exp(-(t-2.500))])}p.line(l,8,'#8f1426');p.line(l.map(([a,q])=>[a,q-1.500]),3,'#c8324a');p.fade(part(2.500,2.700,t),()=>{p.box(130,96,60,24,DARK,3);p.frame(130,96,60,24,2,BRASS,3);p.text('CLOSED',160,114,15,B2)})}
  }],
  24:[4.8,(p,t)=>{
    p.back('#26150c','#120a06');p.box(24,22,272,130,'#3a2114',8);p.box(34,32,252,110,'#1d2b26',4);const n=t<.8?0:t<1.500?1:t<2.300?2:3,card=(x,s,w=44)=>{p.box(x-w/2,46,w,66,'#0b0f12',6);p.box(x-w/2,46,w,33,'rgba(255,255,255,.075)',6);p.box(x-w/2,78,w,1.500,'#000');p.text(s,x,101,60,IV)};if(n<3){card(76,'8');if(n>0)p.text('×',122,94,40,B2);if(n>0)card(168,'8');if(n>1){p.text('=',212,92,40,B2);card(254,floor(t*14)%10)}}else{const k=ease.back(part(2.300,2.700,t));p.at(160,80,0,k,()=>{p.box(-50,-36,46,72,'#0b0f12',6);p.box(4,-36,46,72,'#0b0f12',6);p.text('6',-27,24,64,MINT);p.text('4',27,24,64,MINT)})}
    p.text(n<2?'One moment':n<3?'Carry the 6':'8 × 8. Checked twice.',160,133,12.500,B2,{font:TEXT,bold:'600'});
  }],
  25:[4.4,(p,t,d)=>{
    p.box(0,0,W,H,DARK);const f=t<.5?0:1,dt=(d&&d.dt)||.087;if(d&&d.photo&&f)p.g.drawImage(d.photo,20,12,280,280*d.photo.height/d.photo.width);else if(!f){p.table();[[70,2],[70,13]].forEach(([x,id],i)=>{const u=t/.5;p.ball(mix(x,i?232:250,u),60+i*60,13,id,u*9)})}else{p.box(20,12,280,144,'#8d8f94');for(const y of [54,112]){p.box(20,y-26,280,52,'#a9abb0');p.disc(292,y,24,'#1a1a1c')}p.line([[252,14],[252,154]],2.500,'#ff4a3d');p.g.save();p.g.filter='grayscale(1)';p.ball(251,54,17,2,4);p.ball(232,112,17,13,4);p.g.restore()}
    if(f){p.frame(20,12,280,148,5,PAPER);p.box(92,142,136,30,PAPER,3);p.text(`+ ${dt.toFixed(3)} s`,160,164,20,RED)}p.fade(max(0,1-(t-.45)*3)*(t>.42?1:0),()=>p.box(0,0,W,H,'#fff'));
  }],
  26:[4.6,(p,t,d)=>{
    p.back('#1a2350');const o=ease.out(part(.1,.6,t));p.at(160,92,-.03,1,()=>{p.box(-112*o-6,-66,112*o+6,132,'#f1e8d0',5);p.box(0,-66,112,132,PAPER,5);p.box(-1,-66,2,132,'#c9bd9c');p.fade(part(.5,.8,t),()=>{p.box(-104,-48,38,48,'#a9cfd8',3);p.ball(-85,-23,15,(d&&d.ball)||5);p.text('PASSPORT',-60,-38,14,'#3b4a6b',{align:'left'});['Name: '+['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen'][(d&&d.ball)||5],'Shape: round','Mood: rolling'].forEach((s,i)=>p.text(s,-60,-22+i*12,9,'#3b4a6b',{font:TEXT,align:'left',most:55}));for(let i=0;i<3;i++)p.box(-98,18+i*12,88,3,'rgba(59,74,107,.25)')});
      [[1.200,36,-24,-.24,'#17a8c4','PORTAL A'],[2.200,70,26,.2,'#e07a1c','PORTAL B']].forEach(([a,x,y,r,c,s])=>{const u=t-a;if(u<0)return;p.at(x,y,r,1+.35*exp(-u*9),()=>{p.glow(0,0,54,c,.55+.2*sin(t*5));p.ring(0,0,27,3.500,c);p.ring(0,0,21,1.500,c);p.text(s,0,-1,11,c);p.text('ENTRY',0,11,9.500,c)})})});
  }],
  27:[5,(p,t,d)=>{
    p.back('#2b3350');p.box(0,140,W,40,'#4b4742');p.box(0,140,W,5,'#e0b42c');const id=(d&&d.ball)||5,x=mix(-90,250,part(.1,2.200,t)),push=max(196,x+34),fall=part(2.050,2.350,t);p.disc(292,138,22,DARK,8);if(fall<1)p.ball(min(292,push+(x+34>196?0:0)),126+fall*26,11*(1-fall*.3),id,push*.09);p.at(x,138,0,1,()=>{for(const [i,c] of [[2,'#0c7a43'],[1,'#1766bf'],[0,'#d0201d']]){p.box(-i*36-14,-22,32,18,c,3);p.disc(-i*36-7,-3,4,DARK);p.disc(-i*36+11,-3,4,DARK)}p.box(8,-32,6,11,DARK,1);p.box(-14,-33,14,12,'#d0201d',2)});if(fall>0){p.box(0,139,W,2,'#e0b42c')}
    p.at(48,34,.12,1,()=>{p.poly([[-20,-9],[4,-9],[22,-22],[22,22],[4,9],[-20,9]],'#9aa4b5');p.disc(22,0,7,'#5c6675',22);p.line([[-14,-9],[-14,-34]],3,'#5c6675')});if(t>2.500)for(let i=0;i<3;i++)p.fade(.5+.5*sin(t*14-i*2),()=>p.ring(76,37,12+i*9,2.800,B2,-.7,.7));p.fade(part(2.600,2.900,t),()=>{p.box(116,14,192,58,PAPER,9);p.poly([[118,38],[104,42],[118,50]],PAPER);p.text(`Thank you, ball ${id}, for choosing`,212,38,11.500,'#20242e',{font:TEXT,bold:'600'});p.text('public transportation.',212,55,11.500,'#20242e',{font:TEXT,bold:'600'})});
  }],
  28:[4.2,(p,t)=>{p.back('#101a33');PANEL(p,t)}],
  29:[5,(p,t)=>{p.box(0,0,W,H,'#0c2f5e');SCAN(p,t)}],
  30:[5.4,(p,t)=>{
    p.back('#1a1410','#050506');const k=ease.both(part(.7,2.600,t)),R=mix(74,300,k),x=160,y=mix(92,100,k);p.disc(x,y,R,'#050507');p.g.save();p.g.beginPath();p.g.arc(x,y,R*.97,0,TAU);p.g.clip();const s=mix(.42,1.050,k);p.at(160,mix(76,96,k),0,s,()=>{
      p.box(-700,-500,1400,1000,'#3a1a22');p.box(-700,46,1400,500,'#5a3a26');for(let i=0;i<17;i++)p.box(-338+i*42,-300,2,346,'rgba(0,0,0,.16)');p.glow(-20,-60,120,'rgba(255,214,130,.6)');
      p.box(-104,-60,124,78,'#15171c',6);p.box(-98,-54,112,66,FELT,2);const u=(t*.6)%1;p.cue(-72+min(0,sin(u*TAU))*10,-10,PI-.02,60,.8);p.ball(-60+max(0,u-.5)*110,-10,5,0);for(let i=0;i<6;i++)p.ball(-14+floor(i/3)*7,-18+(i%3)*8,3.600,[8,3,11,6,1,14][i]);p.disc(-98+104,-48,2.500,'#ff4a3d');p.text('REPLAY',-82,-44,9,'#fff');p.box(-52,18,20,10,'#15171c');p.box(-70,27,56,5,'#15171c',2);
      const look=smooth(3.300,3.700,t),b='#efe6d0';p.box(66,30,64,12,'#7a1f2c',4);p.box(118,-12,12,52,'#7a1f2c',4);p.line([[96,30],[94,2]],7,b);for(let i=0;i<3;i++)p.line([[86,8+i*7],[104,8+i*7]],3,b);p.line([[96,4],[78,18],[66,14]],3.600,b);p.line([[94,30],[72,34],[70,56]],4.200,b);p.box(60,54,14,6,'#27c9b4',3);p.poly([[56,2],[76,2],[73,20],[59,20]],'#c4262e');for(let i=0;i<5;i++)p.disc(58+i*4,1-(i%2)*3,3.200,PAPER);p.disc(94+look*3,-12,13,b,12);p.box(84+look*3,-6,16,9,b,3);const f=mix(-6,0,look);p.disc(90+f+look*3,-13,3.600,DARK);p.disc(100+f*1.300+look*3,-13,look>.4?3.600:1.500,DARK);if(look>.5)p.line([[91,-1],[103,-1]],1.400,DARK)});p.g.restore();
    p.g.save();p.g.beginPath();p.g.arc(x,y,R,0,TAU);p.g.clip();p.disc(x-R*.42,y-R*.62,R*.34,'rgba(255,255,255,.13)',R*.16,-.5);p.g.restore();p.ring(x,y,R,mix(5,16,k),'rgba(160,190,255,.22)');
  }]
};
// Two of them are also used large: the fake equipment panel, and what the scanner says about the table
function PANEL(p,t){
  p.box(24,14,272,152,N2,10);p.frame(24,14,272,152,2,LINE,10);p.text('EQUIPMENT',40,38,17,B2,{align:'left'});p.box(40,48,96,102,'#0a1020',8);p.at(88,104+sin(t*2.400)*3,-.18+sin(t*1.700)*.06,1.250,()=>{p.path('M-28 8q-2-14 2-24l12 1q4 10 14 12 18 2 24 9 4 6 1 9H-26q-2-3-2-7Z','#27c9b4');p.path('M-29 11h54q4 0 3 5t-7 5h-45q-6 0-5-10Z','#fff');p.line([[-28,13],[26,13]],1.8,'#ff5a2a');p.line([[-9,9],[-3,-2]],2.6,'#ff5a2a');p.line([[-3,9],[3,1]],2.6,'#ff5a2a');for(let i=0;i<3;i++)p.line([[-5+i*7,-7+i*3],[-1+i*7,-12+i*3]],2,'#fff');p.disc(-19,-3,3.500,'#fff')});
  p.text('Left shoe',150,66,20,IV,{align:'left'});[['Grip',0,0],['Speed',99,.99],['Pairs',.5,.5]].forEach(([s,n,k],i)=>{const y=86+i*22,u=ease.out(part(.4+i*.3,1.400+i*.3,t));p.text(s,150,y,12,DIM,{font:TEXT,align:'left'});p.box(194,y-9,62,8,'#0a1020',4);if(k)p.box(194,y-9,62*k*u,8,i===1?'#ff6a2b':MINT,4);p.text(i===1?floor(n*u):n,284,y,14,IV,{align:'right'})});p.fade(part(1.800,2.100,t),()=>{p.box(150,142,92,1,LINE);p.text('Found on the right foot',150,156,10,DIM,{font:TEXT,align:'left'})});
}
function SCAN(p,t){
  for(let i=0;i<17;i++)p.box(i*20,0,1,H,'rgba(160,210,255,.12)');for(let i=0;i<10;i++)p.box(0,i*20,W,1,'rgba(160,210,255,.12)');const C='#cfe8ff',k=part(0,1,t);p.g.setLineDash([600*k,900]);p.frame(56,40,208,104,2.500,C,8);p.frame(66,50,188,84,1.500,C,3);p.g.setLineDash([]);if(k>=1)for(const [x,y] of [[66,50],[160,47],[254,50],[66,134],[160,137],[254,134]]){p.disc(x,y,6,'#0c2f5e');p.ring(x,y,6,1.500,C)}
  const s=part(1,2.200,t),y=mix(36,148,s);if(s>0&&s<1){p.box(48,y,224,2,MINT);p.glow(160,y,110,'rgba(127,227,196,.5)',.5)}[[92,70,.3],[118,104,-.2],[208,74,.5],[226,112,.1]].forEach(([x,q,a],i)=>{if(y<q)return;p.at(x,q,a,1,()=>{for(let j=0;j<3;j++)p.line([[-8+j*7,-12],[-4+j*7,12]],2,'#ff8a5c')})});
  p.fade(part(1.300,1.600,t),()=>p.at(160,92,0,1.150,()=>{p.disc(0,5,11,'#ff8a5c',8.500);for(const [x,q] of [[-13,-5],[-5,-12],[5,-12],[13,-5]])p.disc(x,q,4,'#ff8a5c',5)}));p.fade(part(2.400,2.800,t),()=>{p.box(24,152,272,22,'#cfe8ff',4);p.text('1 VERY LARGE SCRATCHING POST',160,168,14.500,'#0c2f5e')});p.text('CAT SCAN',160,26,17,C);p.line([[56,34],[264,34]],0.800,C);p.text('4 paws wide',272,96,8,C,{font:TEXT,align:'left'});
}

const PAINT=['#12784a','#1766bf','#8a1a2f','#0c6a70','#3d434c','#5a34a3'];
export const roller=()=>`<svg viewBox="0 0 128 58" class="rollo" role="img" aria-label="A tired little paint roller waves a white towel"><ellipse cx="52" cy="54" rx="36" ry="3" fill="#000" opacity=".3"/><g class="ro-body"><path d="M52 40V31H20V18" fill="none" stroke="#9aa4b5" stroke-width="3" stroke-linejoin="round"/><rect x="47.5" y="38" width="9" height="16" rx="3" fill="#d3a653"/><rect x="24" y="7" width="54" height="21" rx="8" fill="#e9edf5"/>${PAINT.map((c,i)=>`<path d="M${28+i*8} 7.500h8v20h-8z" fill="${c}"${i===0?' clip-path="inset(0 0 0 0 round 7px 0 0 7px)"':''}/>`).join('')}<g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M40 15q3 3 6 0M56 15q3 3 6 0"/></g><ellipse class="ro-mouth" cx="51" cy="22" rx="3.4" ry="2.4" fill="#2a0f12"/></g><g class="ro-arm"><path d="M77 20Q88 24 93 14" fill="none" stroke="#9aa4b5" stroke-width="3" stroke-linecap="round"/><path class="ro-towel" d="M92 13q6-9 14-7t15-3q-2 9 0 16-8 0-14 3t-13-1Z" fill="#fff" stroke="#c7cfdd"/></g><g class="ro-sweat" fill="#7fd6ff"><path d="M31 3q3 4 0 5t0-5M72 2q3 4 0 5t0-5"/></g></svg>`;

export class Mini{
  // calm: only the last picture, until somebody asks for the film
  constructor(id,{data=null,calm=false}={}){
    this.id=id;this.data=data;this.calm=calm;this.film=FILMS[id];if(!this.film){this.el=h('div',{class:'mini paint'+(calm?' calm':''),html:roller()});return}
    const c=this.el=h('canvas',{class:'mini',width:W*2,height:H*2,'aria-hidden':'true'});this.pen=new Pen(c.getContext('2d'));
  }
  get length(){return this.film?this.film[0]:4}
  draw(t){const g=this.pen.g;g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,W,H);g.save();g.beginPath();g.rect(0,0,W,H);g.clip();this.film[1](this.pen,t,this.data);g.restore()}
  play(again=false){
    if(!this.film){if(again)this.el.innerHTML=roller();return}if(this.calm&&!again){this.draw(this.length);return}const t0=performance.now(),run=this.run=(this.run||0)+1,step=()=>{const t=(performance.now()-t0)/1000;if(run!==this.run||t>.3&&!this.el.isConnected)return;this.draw(min(t,this.length));if(t<this.length)requestAnimationFrame(step)};step();
  }
}
export {FILMS,Pen};
