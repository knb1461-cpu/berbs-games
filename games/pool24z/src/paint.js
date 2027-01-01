// Every surface in the game is painted here by code: wood, felt, ball numbers, cues, signs. No picture files.
import {LAYERS} from './mesh.js';
import {random,TAU,clamp,mix,smooth} from './math.js';

export const FONT="'Pool24','Arial Narrow','Roboto Condensed',Impact,sans-serif",TEXT="'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif";
export function canvas(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return c}

// Noise that repeats without a seam. One sheet of soft clouds is enough for everything else.
const N=256;let clouds=null;
function noise(){
  if(clouds)return clouds;const rnd=random(77),out=new Float32Array(N*N);let sum=0;
  for(const [cells,amp] of [[4,1],[8,.6],[16,.38],[32,.24],[64,.15],[128,.1]]){
    const g=new Float32Array(cells*cells).map(()=>rnd()),k=cells/N;sum+=amp;
    for(let y=0;y<N;y++){const gy=y*k,y0=Math.floor(gy),fy=gy-y0,ty=fy*fy*(3-2*fy),a=y0%cells*cells,b=(y0+1)%cells*cells;for(let x=0;x<N;x++){const gx=x*k,x0=Math.floor(gx),fx=gx-x0,tx=fx*fx*(3-2*fx),i=x0%cells,j=(x0+1)%cells;out[y*N+x]+=amp*((g[a+i]*(1-tx)+g[a+j]*tx)*(1-ty)+(g[b+i]*(1-tx)+g[b+j]*tx)*ty)}}
  }
  for(let i=0;i<out.length;i++)out[i]=clamp((out[i]/sum-.5)*1.7+.5,0,1);return clouds=out;
}
const at=(x,y)=>noise()[((Math.round(y)%N+N)%N)*N+((Math.round(x)%N+N)%N)];
const grain=random(5),dust=new Float32Array(N*N).map(()=>grain());
const speck=(x,y)=>dust[((y%N+N)%N)*N+((x%N+N)%N)];
const lines=(v,every,wide,soft=1)=>{const d=Math.abs((v%every+every)%every-every/2)-(every/2-wide/2);return clamp(d/soft+.5,0,1)};

// Color factors: 128 keeps the color of the shape, 255 doubles it. The fourth value changes the roughness.
const paint={
  plain:()=>[1,1,1,.5],
  wood:(x,y)=>{const w=at(x*.35,y*.06)*9+at(x*.1+40,y*.03)*5,r=.5+.5*Math.sin(w*TAU*.5),f=at(x*2.9,y*.12+90),p=speck(x,y>>4)*.12,v=.74+.26*r+.26*(f-.5)+p-.06;return [v*1.05,v,v*.9,.42+.2*(1-r)]},
  planks:(x,y)=>{const b=Math.floor(x/32),j=lines(x+16,32,1.6),off=(b*97)%N,e=lines(y+off,N,1.8),w=at((x%32)*1.1+b*37,(y+off)*.09)*7,r=.5+.5*Math.sin(w*TAU*.6),t=.82+.3*speck(b*13,b*7),v=(.76+.2*r+.2*(at(x*3,y*.2+b*30)-.5))*t*(1-.62*Math.max(j,e));return [v*1.04,v,v*.92,.42+.25*Math.max(j,e)+.12*(at(x,y)-.5)]},
  brick:(x,y)=>{const row=Math.floor(y/21.34),sx=x+(row%2)*21.34,b=Math.floor(sx/42.67),m=Math.max(lines(sx,42.67,3,1.4),lines(y,21.34,3,1.4)),t=.72+.46*speck(b*17+row*5,row*11+b),v=mix(t*(.86+.3*at(x*1.4,y*1.4)),.92+.2*at(x,y),m);return [mix(v*1.02,v*1.15,m),mix(v*.96,v*1.15,m),mix(v*.93,v*1.12,m),.62+.2*m]},
  concrete:(x,y)=>{const v=.84+.3*at(x,y)+.1*(speck(x,y)-.5)-.22*smooth(.64,.7,at(x*2+50,y*2+9))*.4;const c=lines(x,128,1.2)*.25+lines(y,128,1.2)*.25;return [v*(1-c),v*(1-c),v*(1-c)*1.01,.42+.3*at(x+100,y+30)]},
  tile:(x,y)=>{const sx=x+(Math.floor(y/21.34)%2)*21.34,m=Math.max(lines(sx,42.67,2.2,1.2),lines(y,21.34,2.2,1.2)),b=Math.floor(sx/42.67)*31+Math.floor(y/21.34)*7,v=mix(.95+.12*speck(b,b*3),.55,m);return [v,v,v*.985,.18+.6*m]},
  brushed:(x,y)=>{const v=.9+.22*(at(x*.12,y*6)-.5)+.08*(speck(x>>4,y)-.5);return [v,v,v,.42+.3*speck(x>>5,y)]},
  leather:(x,y)=>{const a=at(x*3,y*3),c=smooth(.42,.55,Math.abs(at(x*4+7,y*4)-.5)*2+a*.3),v=.82+.3*c*a;return [v,v,v,.5+.25*(1-c)]},
  velvet:(x,y)=>{const v=.82+.36*at(x*2,y*5)+.1*(speck(x,y)-.5);return [v,v,v,.95]},
  plaster:(x,y)=>{const v=.95+.1*at(x*.8,y*.8)+.05*(speck(x,y)-.5);return [v,v,v,.8]},
  stone:(x,y)=>{const m=Math.max(lines(x,64,1.6),lines(y,64,1.6)),b=Math.floor(x/64)*5+Math.floor(y/64)*3,v=(.82+.22*speck(b*9,b)+.24*(at(x*1.3,y*1.3)-.5))*(1-.5*m);return [v,v,v*1.02,.3+.5*m+.3*(at(x*.7+60,y*.7)-.4)]},
  ribs:(x,y)=>{const a=Math.sin(x/N*TAU*8),v=.86+.2*a+.05*(at(x,y)-.5);return [v,v,v,.4]},
  plate:(x,y)=>{const u=x%64,w=y%64,d=(cx,cy,s)=>{const a=(u-cx)*s+(w-cy),b=(u-cx)-(w-cy)*s;return Math.max(Math.abs(a)/15,Math.abs(b)/4)},k=Math.min(d(16,16,1),d(48,48,1),d(48,16,-1),d(16,48,-1)),b=smooth(1.15,.8,k),v=.84+.32*b+.08*(at(x,y)-.5);return [v,v,v,.36+.2*(1-b)]},
  windows:(x,y)=>{const i=Math.floor(x/8),j=Math.floor(y/8),u=x%8,w=y%8,lit=speck(i*7+3,j*13+5)>.52&&u>1&&u<6&&w>1&&w<6,t=.6+.8*speck(i+9,j*3),v=lit?1.9*t:.1;return [v,v*.93,v*.78,.3]},
  carbon:(x,y)=>{const u=x>>4&3,w=y>>4&3,k=(u+w&3)<2,s=k?(x&15)/16:(y&15)/16,v=k?.62+.5*Math.sin(s*Math.PI):.34+.36*Math.sin(s*Math.PI);return [v,v,v*1.04,.3]},
  marble:(x,y)=>{const w=at(x*.9,y*.9)*5+(x+y)/N*TAU*0,k=Math.abs(Math.sin(w*Math.PI+at(x*2,y*2)*3)),v=1.06-.5*Math.pow(1-k,5)-.12*at(x+30,y+90);return [v,v,v*1.01,.2]},
  rust:(x,y)=>{const a=smooth(.45,.62,at(x*1.4,y*1.4)),v=.8+.3*at(x*3,y*3);return [mix(v,v*1.35,a),mix(v,v*.8,a),mix(v,v*.5,a),.4+.5*a]},
  carpet:(x,y)=>{const a=(Math.floor(x/64)+Math.floor(y/64))%2,u=x%64-32,w=y%64-32,r=Math.hypot(u,w),d=a?smooth(20,17,r)-smooth(13,10,r):smooth(26,23,Math.abs(u)+Math.abs(w))-smooth(19,16,Math.abs(u)+Math.abs(w)),v=.74+.2*speck(x,y);return [v+d*.5,v+d*.36,v+d*.12,1]}
};
export function layer(name){
  const f=paint[name]||paint.plain,px=new Uint8Array(N*N*4);for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i+=4){const c=f(x,N-1-y);px[i]=clamp(c[0]*128,0,255);px[i+1]=clamp(c[1]*128,0,255);px[i+2]=clamp(c[2]*128,0,255);px[i+3]=clamp(c[3]*255,0,255)}
  return px;
}
export const LAYER_NAMES=Object.keys(LAYERS),LAYER_SIZE=N;

// Felt: a fine weave with a little fluff. From far away it blends into one even color, so it never flickers.
export function felt(){
  const n=256,px=new Uint8Array(n*n*4);for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i+=4){const w=.5+.25*Math.sin((x+y)*TAU/8)+.25*Math.sin((x-y)*TAU/8),v=.42+.3*w+.28*speck(x,y);px[i]=v*255;px[i+1]=clamp(at(x,y),0,1)*255;px[i+2]=speck(y*3,x)*255;px[i+3]=255}return px;
}
// Clouds in space, for the patterns inside of the balls. Four different ones in the four color channels.
export function noise3(n=32){
  const px=new Uint8Array(n*n*n*4),rnd=random(9);
  for(let ch=0;ch<4;ch++){
    const acc=new Float32Array(n*n*n);let sum=0;
    for(const [c,amp] of ch<2?[[4,1],[8,.55],[16,.3]]:[[8,1],[16,.6],[32,.35]]){
      const g=new Float32Array(c*c*c).map(()=>rnd()),k=c/n;sum+=amp;const s=t=>t*t*(3-2*t);
      for(let z=0,i=0;z<n;z++)for(let y=0;y<n;y++)for(let x=0;x<n;x++,i++){const X=x*k,Y=y*k,Z=z*k,a=X|0,b=Y|0,d=Z|0,u=s(X-a),v=s(Y-b),w=s(Z-d),q=(p,q2,r)=>g[(r%c)*c*c+(q2%c)*c+p%c];
        acc[i]+=amp*mix(mix(mix(q(a,b,d),q(a+1,b,d),u),mix(q(a,b+1,d),q(a+1,b+1,d),u),v),mix(mix(q(a,b,d+1),q(a+1,b,d+1),u),mix(q(a,b+1,d+1),q(a+1,b+1,d+1),u),v),w)}
    }
    for(let i=0;i<acc.length;i++)px[i*4+ch]=clamp((acc[i]/sum-.5)*1.6+.5,0,1)*255;
  }
  return px;
}
// The numbers of the balls: a sheet of 4 by 4. White where the number is.
export function numbers(size=1024){
  const c=canvas(size),g=c.getContext('2d'),s=size/4;g.fillStyle='#000';g.fillRect(0,0,size,size);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='alphabetic';
  for(let i=1;i<16;i++){const x=(i%4+.5)*s,y=(Math.floor(i/4)+.5)*s,t=String(i),px=s*(t.length>1?.78:.86);g.font=`${px}px ${FONT}`;g.fillText(t,x,y+px*.35);if(i===6||i===9){g.fillRect(x-px*.16,y+px*.4,px*.32,px*.07)}}
  return c;
}

// Cues. Two strips for each: color, and surface (red roughness, green metal, blue glow). Left end: the tip.
const CW=2048,CH=128,X=m=>m/1.47*CW;
export const CUE_SIZE=[CW,CH];
const box2=(l,f,x,y,w,h)=>l.forEach((g,i)=>{g.fillStyle=f[i];g.fillRect(x,y,w,h)});
// The cues of the Massive Chaos Update. f: color and surface, as above
const MORE={
  retrocue(q){q.shaft();q.band(.752,1.44,'#17171c',.35);const C=['#ff4f4f','#ffb03a','#ffe95c','#45d18a','#3fa9ff'];C.forEach((k,i)=>q.band(.79+i*.018,.805+i*.018,k,.3));q.wrap(1.02,1.22,'#26262e','#3c3c48');C.forEach((k,i)=>q.band(1.27+i*.018,1.285+i*.018,k,.3));
    const inv=['00100000100','00010001000','00111111100','01101110110','11111111111','10111111101','10100000101','00011011000'];for(const y0 of [16,80])for(let j=0;j<8;j++)for(let i=0;i<11;i++)if(inv[j][i]==='1')box2([q.c,q.s],['#7dff9a','rgb(90,0,120)'],X(.91)+i*7,y0+j*4,7,4);q.joint('#d9d2c2',.2);for(const x of [1.02,1.22])q.ring(x,.005,'#d9d2c2');q.front()},
  cone(q){q.shaft('#f3dcae','#b98345');q.band(.752,1.44,'#d79a4c',.6);q.c.strokeStyle='#9c5f24';q.c.lineWidth=5;for(let i=-40;i<90;i++)for(const k of [-1,1]){q.c.beginPath();q.c.moveTo(X(.752)+i*32,k>0?0:CH);q.c.lineTo(X(.752)+i*32+CH,k>0?CH:0);q.c.stroke()}
    q.band(.752,.83,'#f7b7c6',.45);for(let i=0;i<9;i++){q.c.fillStyle='#f7b7c6';q.c.beginPath();q.c.ellipse(X(.83),(i+.5)*CH/9,18+q.rnd()*26,9,0,0,TAU);q.c.fill()}for(let i=0;i<70;i++){q.c.save();q.c.translate(X(.757+q.rnd()*.07),q.rnd()*CH);q.c.rotate(q.rnd()*3);q.c.fillStyle=['#ff5470','#4cc3ff','#ffe066','#7be08a','#ffffff'][i%5];q.c.fillRect(-5,-1.6,10,3.2);q.c.restore()}q.band(.7285,.752,'#6b3a1c',.3);q.band(1.42,1.44,'#6b3a1c',.3);q.front()},
  neoncue(q){q.band(.0302,.7285,'#15121f',.3);q.band(.752,1.44,'#120f1b',.3);for(const [o,col] of [[0,'#ff3fd0'],[.5,'#35d6ff']]){for(const [g,f,w] of [[q.c,col,9],[q.s,'rgb(70,0,255)',9]]){g.strokeStyle=f;g.lineWidth=w;for(const k of [-1,0,1]){g.beginPath();for(let x=X(.04);x<=X(1.43);x+=6){const y=((x/CW*9+o)%1)*CH;if(x<X(.04)+1||((x/CW*9+o)%1)<.027)g.moveTo(x,y+k*CH);else g.lineTo(x,y+k*CH)}g.stroke()}}}q.joint('#c9b6ff',1);q.wrap(1.02,1.22,'#191426','#3a2d5c');for(const x of [1.02,1.22,1.42])q.ring(x,.005,'#ff8ae6',.3,.2,1);q.front('#e9dcff')},
  clearcue(q){q.band(.0302,.7285,'#cfe6ee',.04);q.band(.752,1.44,'#bfe0ea',.04);q.c.fillStyle='rgba(255,255,255,.5)';for(let i=0;i<120;i++){q.c.beginPath();q.c.arc(X(.76+q.rnd()*.66),q.rnd()*CH,1+q.rnd()*3.4,0,TAU);q.c.fill()}q.joint('#eef6fa',1);for(const x of [.76,1.02,1.22,1.42])q.ring(x,.007,'#8fd8ea',.1,.8);q.front('#eefaff')},
  level0(q){q.band(.0302,.7285,'#d9c26a',.6);q.band(.752,1.44,'#c9b04c',.75);for(const [f,t] of [[.04,.7285],[.752,1.44]])for(let x=X(f);x<X(t);x+=22)for(let y=0;y<CH;y+=16){q.c.strokeStyle='#a98d34';q.c.lineWidth=2;q.c.beginPath();q.c.moveTo(x,y+12);q.c.lineTo(x+11,y+4);q.c.lineTo(x+22,y+12);q.c.stroke()}q.wrap(1.02,1.22,'#8a7740','#6f5e2f',.95);for(const x of [1.02,1.22])q.ring(x,.008,'#efe6b8',.6,0);for(let i=0;i<4;i++)box2([q.c,q.s],['#fbffe6','rgb(120,0,210)'],X(.82+i*.045),CH*.42,X(.028),12);q.joint('#8f8a70',.3);q.front('#f4efd0')},
  gold(q){q.band(.0302,.7285,'#e8bf5c',.16,1);q.band(.752,1.44,'#d9a93a',.14,1);for(let i=0;i<5;i++)q.ring(.79+i*.05,.006,'#8a6120',.3,1);q.points(.84,1.0,'#fff0b8',6,{metal:1,rough:.08,wide:.5});q.wrap(1.02,1.22,'#8c6420','#f0cf78',.4);q.points(1.26,1.42,'#8a6120',8,{metal:1,wide:.4});q.joint('#fff0c0',1);q.front('#fff6dc')},
  glitchcue(q){const k=CH/8;for(const [f,t] of [[.0302,.7285],[.752,1.44]])for(let x=X(f),i=0;x<X(t);x+=k,i++)for(let j=0;j<8;j++)box2([q.c,q.s],[(i+j)%2?'#ff00d4':'#08080a','rgb(80,0,'+((i+j)%2?70:0)+')'],x,j*k,Math.min(k,X(t)-x),k);for(let i=0;i<26;i++)box2([q.c,q.s],[['#00ffe0','#ffffff','#ffee00'][i%3],'rgb(60,0,200)'],X(.76+q.rnd()*.6),Math.floor(q.rnd()*16)*8,20+q.rnd()*120,5);q.joint('#ffffff',0);q.c.fillStyle='#fff';q.c.font='26px monospace';for(const y of [40,104])q.c.fillText('cue_final_v2.png',X(1.03),y);q.front('#00ffe0')},
  galaxy(q){q.shaft('#3a3350','#1a1628');q.band(.752,1.44,'#0a0820',.1);for(let i=0;i<90;i++){const x=X(.76+q.rnd()*.66),y=q.rnd()*CH,r=20+q.rnd()*70,g=q.c.createRadialGradient(x,y,0,x,y,r),k=['120,60,255','255,70,170','40,150,255'][i%3];g.addColorStop(0,'rgba('+k+',.3)');g.addColorStop(1,'rgba('+k+',0)');q.c.fillStyle=g;q.c.fillRect(x-r,y-r,r*2,r*2)}for(let i=0;i<420;i++){const x=X(.755+q.rnd()*.68),y=q.rnd()*CH,w=q.rnd()<.08?3.4:1.6;box2([q.c,q.s],['#fff','rgb(40,0,255)'],x,y,w,w)}q.joint('#bda8ff',1);for(const x of [.76,1.02,1.22,1.43])q.ring(x,.005,'#d8c8ff',.2,1);q.front('#efe8ff')},
  concorde(q){q.band(.0302,.7285,'#f2f4f6',.16);q.band(.752,1.44,'#eef1f4',.16);for(const y of [CH*.24,CH*.74]){for(let i=0;i<30;i++)box2([q.c,q.s],['#1d2a3c','rgb(40,40,0)'],X(.79+i*.0125),y,X(.006),6);box2([q.c,q.s],['#1c3f94','rgb(50,0,0)'],X(.76),y+12,X(.62),4);box2([q.c,q.s],['#d8232f','rgb(50,0,0)'],X(.76),y+18,X(.62),3)}q.wrap(1.02,1.22,'#cfd6dd','#aab4be',.6);q.points(1.27,1.44,'#1c3f94',2,{wide:.7});q.points(1.33,1.44,'#d8232f',2,{wide:.5});q.joint('#aeb8c2',1);q.front('#20262e')},
  developer(q){q.band(.0302,.7285,'#10151c',.3);q.band(.752,1.44,'#0c1016',.3);const L=['if(pot){win()}','while(1)shoot();','// aim later','let luck=0/0','git push --pray','return ball[8]','fix(fix(fix))'],K=['#7ee787','#79c0ff','#ffa657','#d2a8ff'];q.c.font=q.s.font='15px monospace';for(let i=0;i<46;i++){const x=X(.76+q.rnd()*.6),y=14+Math.floor(q.rnd()*8)*15.5,t=L[i%L.length];q.c.fillStyle=K[i%4];q.s.fillStyle='rgb(70,0,150)';q.c.fillText(t,x,y);q.s.fillText(t,x,y)}q.joint('#7ee787',.2);q.wrap(1.02,1.22,'#161c25','#263140');for(const x of [1.02,1.22,1.42])q.ring(x,.005,'#7ee787',.3,0,.8);q.front('#d6ffe0')}
};
export function cueSheets(id){
  const a=canvas(CW,CH),b=canvas(CW,CH),c=a.getContext('2d'),s=b.getContext('2d'),rnd=random(id.length*977+id.charCodeAt(0));
  const band=(from,to,color,rough=.3,metal=0,glow=0)=>{if(color){c.fillStyle=color;c.fillRect(X(from),0,X(to)-X(from),CH)}s.fillStyle=`rgb(${rough*255},${metal*255},${glow*255})`;s.fillRect(X(from),0,X(to)-X(from),CH)};
  const wood=(from,to,base,dark,n=60,rough=.24)=>{band(from,to,base,rough);c.save();c.beginPath();c.rect(X(from),0,X(to)-X(from),CH);c.clip();for(let i=0;i<n;i++){c.globalAlpha=.06+.16*rnd();c.strokeStyle=dark;c.lineWidth=.6+rnd()*2.4;const y=rnd()*CH,x=X(from)-40+rnd()*(X(to)-X(from)),l=120+rnd()*700;for(const o of [-CH,0,CH]){c.beginPath();c.moveTo(x,y+o);c.bezierCurveTo(x+l*.3,y+o+rnd()*8-4,x+l*.6,y+o+rnd()*8-4,x+l,y+o);c.stroke()}}c.restore();c.globalAlpha=1};
  const ring=(at,w,color,rough=.2,metal=1,glow=0)=>band(at-w/2,at+w/2,color,rough,metal,glow);
  const points=(from,to,color,n=4,{off=0,rough=.22,metal=0,glow=0,wide=.86}={})=>{for(const [g,f] of [[c,color],[s,`rgb(${rough*255},${metal*255},${glow*255})`]]){g.fillStyle=f;for(let i=-1;i<=n;i++){const y=(i+off)/n*CH,h=CH/n*wide/2;g.beginPath();g.moveTo(X(from),y);g.lineTo(X(to),y-h);g.lineTo(X(to),y+h);g.closePath();g.fill()}}};
  const wrap=(from,to,base,thread,rough=.85)=>{band(from,to,base,rough);c.fillStyle=thread;for(let x=X(from);x<X(to);x+=3)c.fillRect(x,0,1.2,CH)};
  const front=(ferrule='#f3efe4')=>{band(0,.0063,'#3d6f93',.95);band(.0063,.0302,ferrule,.25)},back=()=>band(1.44,1.47,'#17171a',.8);
  const joint=(color='#c9993f',metal=1)=>{band(.7285,.752,color,.22,metal);ring(.7265,.002,'#111',.4,0);ring(.754,.002,'#111',.4,0)};
  const shaft=(base='#ead2a2',dark='#a9793e')=>wood(.0302,.7285,base,dark,50);
  if(id==='maple'){shaft();wood(.752,1.44,'#c98f4e','#7d4a1c',90);joint('#d9d2c2',.2);points(.86,1.0,'#5a2f18',4);wrap(1.02,1.22,'#2b2f38','#4b515e');ring(1.02,.004,'#c9993f');ring(1.22,.004,'#c9993f');ring(1.36,.004,'#5a2f18',.3,0)}
  else if(id==='chalkblue'){shaft();wood(.752,1.44,'#2f74b8','#163f6d',80);joint('#eef4fb',.1);points(.84,1.0,'#dcebf7',4);points(.88,1.0,'#7fb6e6',4,{wide:.5});wrap(1.02,1.22,'#dfe9f2','#9fc0dc');for(const x of [1.02,1.22,1.4])ring(x,.005,'#eef4fb',.3,0);c.fillStyle='#ffffff';for(let i=0;i<260;i++){c.globalAlpha=.1+.25*rnd();c.fillRect(X(1.23)+rnd()*X(.2),rnd()*CH,1+rnd()*3,1+rnd()*2)}c.globalAlpha=1}
  else if(id==='rosewood'){shaft();wood(.752,1.44,'#5b1f1a','#1d0806',110,.18);joint();points(.82,1.0,'#c9993f',4,{metal:1,wide:.9});points(.832,1.0,'#5b1f1a',4,{wide:.76});points(.87,1.0,'#d8b168',4,{metal:1,wide:.36});wrap(1.02,1.22,'#3a1c12','#6f4128');for(const x of [1.02,1.22,1.3,1.42])ring(x,.006,'#d0a24a');for(let i=0;i<8;i++){c.fillStyle='#d0a24a';s.fillStyle='rgb(50,255,0)';for(const g of [c,s]){g.beginPath();const x=X(1.36),y=(i+.5)*CH/8;g.moveTo(x-16,y);g.lineTo(x,y-6);g.lineTo(x+16,y);g.lineTo(x,y+6);g.fill()}}}
  else if(id==='carbon'){
    band(.0302,.7285,'#23272c',.28);band(.752,1.44,'#1d2126',.26);for(const [f,t] of [[.04,.7285],[.752,1.44]])for(let x=X(f);x<X(t);x+=8)for(let y=0;y<CH;y+=8){c.fillStyle=((x-X(f))/8+y/8)%4<2?'#343b43':'#171a1e';c.fillRect(x,y,8,8)}
    joint('#bfe9ff',.9);wrap(1.02,1.22,'#0f1114','#2a3037',.7);for(const x of [.78,1.02,1.22,1.4])ring(x,.004,'#9fe6ff',.2,.4,.35);points(.8,.98,'#9fe6ff',2,{wide:.12,glow:.3});front('#dff6ff')}
  else if(id==='midnight'){
    shaft('#dcc79a','#94703c');band(.752,1.44,'#101a3a',.16);joint('#c8ccd6',1);for(let i=0;i<70;i++){c.fillStyle=`rgba(255,240,200,${.3+.6*rnd()})`;const x=X(.76+rnd()*.24);c.fillRect(x,rnd()*CH,1.6,1.6)}
    // little lit train windows around the forearm
    for(const y of [CH*.2,CH*.7]){c.fillStyle='#b9202b';c.fillRect(X(.8),y-9,X(.19),18);s.fillStyle='rgb(60,40,0)';s.fillRect(X(.8),y-9,X(.19),18);for(let i=0;i<13;i++){c.fillStyle='#ffe7a6';s.fillStyle='rgb(80,0,190)';for(const g of [c,s])g.fillRect(X(.808+i*.014),y-5,X(.009),8)}}
    wrap(1.02,1.22,'#1b1f2e','#343b55');for(const x of [1.02,1.22,1.42])ring(x,.006,'#cfd4de');c.fillStyle='#d9b45a';s.fillStyle='rgb(60,255,0)';for(const g of [c,s])for(const y of [CH*.25,CH*.42]){g.fillRect(X(1.24),y,X(.17),2);for(let i=0;i<18;i++)g.fillRect(X(1.242+i*.0095),y-3,2,8)}}
  else if(id==='runway'){
    shaft('#d9d3c6','#9b9384');band(.752,1.44,'#2a2e34',.45);for(let i=0;i<900;i++){c.fillStyle=rnd()<.5?'#343940':'#22262b';c.fillRect(X(.76)+rnd()*X(.68),rnd()*CH,2,1.4)}joint('#aeb6be',1);
    for(let i=0;i<9;i++){const x=X(.79+i*.024);for(const y of [CH*.1,CH*.4]){c.fillStyle=y<CH*.2?'#ffffff':'#ffd27a';s.fillStyle='rgb(80,0,230)';for(const g of [c,s]){g.beginPath();g.arc(x,y,3.4,0,TAU);g.fill()}}c.fillStyle='#e8e8e0';if(i%2)c.fillRect(x,CH*.25-1.5,X(.016),3)}
    wrap(1.02,1.22,'#191c20','#33383f');for(const x of [1.02,1.22])ring(x,.005,'#aeb6be');c.fillStyle='#f0efe8';c.font=`44px ${FONT}`;c.textAlign='center';c.save();c.translate(X(1.32),CH*.3);c.fillText('24',0,14);c.fillText('06',0,14+CH/2);c.restore();ring(1.42,.008,'#48b3ff',.4,0,.9)}
  else if(id==='jade'){
    shaft('#e8dcc0','#b39a68');band(.752,1.44,'#1c6b4c',.14);joint('#d9b45a');for(let i=0;i<400;i++){c.globalAlpha=.08;c.fillStyle=rnd()<.5?'#9fe0bf':'#0c3f2c';c.beginPath();c.ellipse(X(.76)+rnd()*X(.68),rnd()*CH,20+rnd()*50,2+rnd()*8,rnd(),0,TAU);c.fill()}c.globalAlpha=1;
    // one long turn from joint to bumper
    for(const [w,col,su] of [[26,'#0d4a33','rgb(70,0,0)'],[15,'#6fd0a2','rgb(40,0,0)'],[3.4,'#e2bd62','rgb(50,255,0)']])for(const [g,f] of [[c,col],[s,su]]){g.strokeStyle=f;g.lineWidth=w;for(const o of [-1,0,1]){g.beginPath();for(let x=X(.755);x<=X(1.44);x+=8){const t=(x-X(.755))/X(.685);const y=((t*5)%1)*CH;if(x===X(.755)||((t*5)%1)<8/X(.685)*5)g.moveTo(x,y+o*CH);else g.lineTo(x,y+o*CH)}g.stroke()}}
    for(const x of [.76,1.02,1.22,1.43])ring(x,.005,'#e2bd62')}
  else if(id==='molten'){
    shaft('#4a4442','#1d1918');band(.752,1.44,'#17100e',.55);joint('#5a5250',1);
    const web=(w,col,su)=>{const r=random(31);for(const [g,f] of [[c,col],[s,su]]){const q=random(31);g.strokeStyle=f;g.lineWidth=w;for(let i=0;i<64;i++){let x=X(.76)+q()*X(.66),y=q()*CH;for(const o of [-CH,0,CH]){const p=random(i*7+3);let u=x,v=y+o;g.beginPath();g.moveTo(u,v);for(let k=0;k<6;k++){u+=(p()-.3)*34;v+=(p()-.5)*30;g.lineTo(u,v)}g.stroke()}}}return r};
    web(9,'#7a1c06','rgb(140,0,60)');web(4,'#ff5a12','rgb(140,0,200)');web(1.6,'#ffd36a','rgb(140,0,255)');for(const x of [1.02,1.22])ring(x,.006,'#3a3431',.4,1)}
  else if(MORE[id])MORE[id]({c,s,rnd,band,wood,ring,points,wrap,joint,shaft,front});
  else{
    shaft('#d8c79c','#8a6d3e');band(.752,1.44,'#0a0f22',.14);joint('#35e0c2',.6,.4);wrap(1.02,1.22,'#0d1430','#1c2a58',.6);for(const x of [.76,1.02,1.22,1.43])ring(x,.005,'#35e0c2',.3,.4,.7);
    // the thirty little signs of the Secret Book, around the wrap and in front of it
    const g1=[c,s];for(let i=0;i<30;i++){const col=i%15,row=i<15?0:1,x=X(1.032+col*.0132),y=(row+.5)*CH/2+(col%2?9:-9);for(const g of g1){g.strokeStyle=g===c?(i%3?'#f1d38a':'#7ff5dd'):'rgb(70,60,200)';g.fillStyle=g.strokeStyle;g.lineWidth=2;symbol(g,i,x,y,6.5)}}
    points(.8,1.0,'#35e0c2',3,{wide:.16,glow:.7});points(.84,1.0,'#f1d38a',3,{wide:.1,off:.5,metal:1})}
  if(id!=='carbon'&&!MORE[id])front(id==='molten'?'#2a2523':id==='afterhours'?'#dffbf4':undefined);back();return [a,b];
}
// Thirty small signs, one for each secret. Also used in the Secret Book.
export function symbol(g,i,x,y,r){
  const L=(...p)=>{g.beginPath();g.moveTo(x+p[0]*r,y+p[1]*r);for(let k=2;k<p.length;k+=2)g.lineTo(x+p[k]*r,y+p[k+1]*r);g.stroke()},O=(a,b,q,f)=>{g.beginPath();g.arc(x+a*r,y+b*r,q*r,0,TAU);f?g.fill():g.stroke()},A=(a,b,q,s,e)=>{g.beginPath();g.arc(x+a*r,y+b*r,q*r,s,e);g.stroke()};
  [()=>{A(0,0,.9,.6,5.7);A(.45,0,.75,1.1,5.2)},()=>{O(0,0,.9);L(-.5,0,.5,0)},()=>{L(-.6,-.9,.6,-.9,.6,.9,.2,.6,-.2,.9,-.6,.6,-.6,-.9);L(-.3,-.3,.3,-.3)},()=>{L(0,-1,0,1);O(0,0,.35)},()=>{L(-.8,-.5,.8,-.5,.8,.1,-.8,.1,-.8,-.5);L(0,.1,0,1)},()=>{L(-.7,0,.7,0,.7,.9,-.7,.9,-.7,0);A(0,0,.5,Math.PI,TAU)},
   ()=>{L(-.9,.5,-.9,-.5,.9,-.5,.9,.5,-.9,.5);O(-.4,.8,.18);O(.4,.8,.18)},()=>{L(-.6,1,-.6,-1);L(.6,1,.6,-1);A(0,-1,.6,0,Math.PI);L(-1,.5,1,.5)},()=>{O(-.4,0,.45);L(.05,0,1,0,1,.4);L(.6,0,.6,.3)},()=>{O(0,0,.95);O(0,0,.4)},()=>{L(-.6,-1,.6,-1,.6,1,-.6,1,-.6,-1);L(-.3,.5,.3,.5)},()=>{O(0,0,.95);L(0,-.6,0,0,.5,.2)},
   ()=>{L(-1,.1,1,-.8,.1,.9,-.1,.2,-1,.1)},()=>{L(-.9,-1,-.9,1);L(-.9,-.7,.9,-.2,-.9,.2)},()=>{L(-.6,-.1,0,-.8,.6,-.1);L(-.6,.3,0,1,.6,.3)},()=>{L(-1,.2,1,.2,.6,.8,-.6,.8,-1,.2);L(0,.2,0,-.9,.6,-.2)},()=>{for(let a=0;a<3;a++)for(let b=0;b<=a;b++)O((b-a/2)*.75,(a-1)*.65,.28)},()=>{O(0,-.1,.75);L(-.4,.9,.4,.9)},
   ()=>{L(-.6,-.9,-.6,.9);L(.6,-.9,.6,.9);O(0,0,.3,1)},()=>{L(-.9,-.6,.9,-.6,.9,.6,-.9,.6,-.9,-.6);L(-.9,-.6,0,.1,.9,-.6)},()=>{L(-.9,.8,-.9,-.8,.9,-.8,.9,.8,-.1,.8,.2,.4)},()=>{O(-.6,.4,.33);O(.6,.4,.33);O(0,-.5,.33)},()=>{L(-.9,-.9,-.9,.9);L(.9,-.9,.9,.9);A(0,-.6,.95,.35,2.8)},()=>{O(0,-.45,.42);O(0,.45,.5)},()=>{L(-.9,-.6,.9,-.6,.9,.7,-.9,.7,-.9,-.6);O(0,.05,.4)},
   ()=>{A(-.45,0,.5,1.2,5.1);A(.45,0,.5,-1.9,1.9)},()=>{L(-.9,.4,-.9,-.4,.4,-.4,.9,.4,-.9,.4);O(-.4,.7,.2);O(.4,.7,.2)},()=>{L(-.9,-.3,-.3,-.3,.2,.1,.9,.3,.9,.6,-.9,.6,-.9,-.3)},()=>{O(0,.3,.5,1);for(const a of [-.75,-.25,.25,.75])O(a,-.45+Math.abs(a)*.4,.2,1)},()=>{O(0,0,.95);O(0,0,.6);O(0,0,.25,1)}][i]();
}
