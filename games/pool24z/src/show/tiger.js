// The orange tiger: its body, its coat, its bones. It looks along +x, stands on y = 0, and its right side is +z.
// What it does and when is in tiger-moves.js.
import {Mesh,LAYOUT,hex} from '../mesh.js';
import {clamp,mix,smooth} from '../math.js';
import {Clay} from './clay.js';

// bones: 0 hips, 1 back, 2 chest, 3 neck, 4 head, 5 jaw, then 4 for each leg, then the tail
export const LEG=[6,10,14,18],TAIL=22,TAILS=8,COUNT=TAIL+TAILS,TAILLONG=.118;
const F=(s)=>[[.27,.585,.06*s],[.385,.415,.098*s],[.285,.292,.104*s],[.318,.088,.1*s]],H=s=>[[-.43,.462,.08*s],[-.302,.285,.11*s],[-.512,.158,.1*s],[-.468,.042,.1*s]];
export const REST=[[-.42,.5,0],[-.14,.51,0],[.14,.5,0],[.37,.52,0],[.525,.59,0],[.6,.56,0],...F(-1),...F(1),...H(-1),...H(1),...Array.from({length:TAILS},(_,i)=>[-.575-i*TAILLONG,.53,0])];
export const SKULL=[.585,.602];
export const TOE={front:[.4,.012],hind:[-.402,.012]};

function lumps(){
  const l=[],ball=(bone,x,y,z,rx,ry,rz,k=.04,tilt=0)=>l.push({bone,c:[x,y,z],r:[rx,ry,rz],k,tilt}),bar=(bone,a,b,ra,rb,k=.04,flat=1)=>l.push({bone,a,b,ra,rb,k,flat});
  // trunk
  ball(2,.17,.445,0,.255,.158,.122,.05,.08);ball(1,-.13,.45,0,.25,.128,.108,.06);ball(0,-.41,.475,0,.165,.137,.115,.06,-.15);
  bar(2,[.27,.56,0],[.02,.558,0],.05,.05,.07);bar(1,[0,.558,0],[-.26,.56,0],.05,.052,.07);bar(0,[-.28,.56,0],[-.47,.555,0],.052,.058,.07);
  ball(2,.345,.435,0,.115,.125,.105,.06);ball(3,.41,.525,0,.13,.125,.1,.07,.4);bar(3,[.37,.52,0],[.52,.575,0],.112,.1,.05);ball(3,.47,.51,0,.09,.09,.095,.05);
  // head, measured from the middle of the skull
  const [hx,hy]=SKULL,on=(b,x,y,z,rx,ry,rz,k,tilt)=>ball(b,hx+x,hy+y,z,rx,ry,rz,k,tilt);
  on(4,0,0,0,.1,.087,.094,.04);on(4,.05,.034,0,.055,.04,.062,.03);on(4,.115,-.024,0,.056,.043,.05,.025);bar(4,[hx+.06,hy+.036,0],[hx+.15,hy+.006,0],.036,.0265,.02);
  for(const s of [-1,1]){on(4,.03,-.02,.066*s,.058,.052,.04,.03);on(4,-.02,-.05,.068*s,.062,.066,.045,.035);on(4,.152,-.031,.0245*s,.037,.0315,.03,.012);on(4,.089,.0535,.045*s,.022,.0105,.0235,.012,-.25)}
  on(4,.1835,-.002,0,.0125,.0125,.0215,.006);on(5,.075,-.066,0,.078,.024,.045,.016,-.03);on(5,.128,-.068,0,.034,.0215,.031,.014);
  for(const s of [-1,1])l.push({bone:4,c:[hx+.0935,hy+.0265,.0475*s],r:.018,k:.01,cut:true});
  // legs
  [[-1,6,14],[1,10,18]].forEach(([s,f,h])=>{
    const [b0,b1,b2,b3]=F(s),[h0,h1,h2,h3]=H(s);
    ball(f,.305,.5,.083*s,.075,.115,.047,.05,-.5);bar(f,[.27,.575,.055*s],[.36,.45,.092*s],.05,.062,.05);bar(f+1,[.375,.415,.1*s],b2,.07,.053,.045);ball(f+1,.33,.385,.105*s,.062,.075,.045,.04,-.6);
    bar(f+2,b2,[.312,.12,.1*s],.053,.035,.03);ball(f+2,.284,.245,.108*s,.037,.07,.036,.03,.1);bar(f+2,[.31,.13,.1*s],b3,.035,.036,.02);bar(f+3,b3,[.343,.044,.1*s],.036,.036,.02);ball(f+3,.36,.034,.1*s,.056,.031,.045,.02);
    for(const [k,x] of [[-.033,.388],[-.0115,.404],[.0115,.404],[.033,.388]])ball(f+3,x,.024,(.1+k)*s,.026,.0225,.0135,.008);
    ball(h,-.392,.395,.088*s,.105,.128,.052,.05,.35);bar(h,h0,h1,.095,.058,.05);ball(h,-.45,.36,.09*s,.06,.1,.045,.05,.3);bar(h+1,h1,[-.475,.182,.103*s],.057,.03,.035);ball(h+1,-.375,.245,.108*s,.05,.045,.036,.03,.6);bar(h+1,[-.47,.185,.102*s],h2,.028,.026,.02);
    ball(h+2,-.522,.166,.1*s,.017,.024,.02,.015);bar(h+2,h2,[-.472,.06,.1*s],.026,.029,.018);bar(h+3,h3,[-.44,.038,.1*s],.031,.031,.02);ball(h+3,-.432,.031,.1*s,.052,.028,.042,.02);
    for(const [k,x] of [[-.031,-.412],[-.011,-.398],[.011,-.398],[.031,-.412]])ball(h+3,x,.023,(.1+k)*s,.025,.0215,.013,.008);
  });
  // tail
  for(let i=0;i<TAILS;i++){const a=REST[TAIL+i],r0=mix(.036,.0255,i/TAILS),r1=mix(.036,.0255,(i+1)/TAILS);bar(TAIL+i,a,[a[0]-TAILLONG,a[1],0],r0,i===TAILS-1?.021:r1,.02)}ball(0,-.545,.53,0,.05,.05,.05,.05);
  return l;
}
const NEAR=(()=>{const n=[[1,14,18,TAIL],[0,2],[1,3,6,10],[2,4],[3,5],[4]];for(const f of [6,10])n[f]=[2,f+1],n[f+1]=[f,f+2],n[f+2]=[f+1,f+3],n[f+3]=[f+2];for(const h of [14,18])n[h]=[0,h+1],n[h+1]=[h,h+2],n[h+2]=[h+1,h+3],n[h+3]=[h+2];for(let i=0;i<TAILS;i++)n[TAIL+i]=[i?TAIL+i-1:0,...(i<TAILS-1?[TAIL+i+1]:[])];return n})();
const SOFT=(()=>{const s=[.12,.2,.12,.1,.045,.02];for(const f of [6,10])s.push(.09,.055,.045,.03);for(const f of [14,18])s.push(.1,.055,.035,.028);for(let i=0;i<TAILS;i++)s.push(.06);return s})();

// Color of the coat without its stripes, and how strong the stripes are here
const ORANGE=hex('#ea7d20'),DEEP=hex('#c95a10'),CREAM=hex('#f7ecd8'),DARK=hex('#1a1412'),PINK=hex('#cf7f73');
function coat(x,y,z,n,b){
  const az=Math.abs(z);let white=0,deep=0,rim=0,s=1,c=null;
  if(b<=2){white=smooth(-.05,-.72,n[1])*smooth(.46,.385,y);deep=smooth(.3,1,n[1])*.55;if(b===2)white=Math.max(white,smooth(.33,.42,x)*smooth(.47,.4,y)*.8)}
  else if(b===3){white=Math.max(smooth(-.1,-.7,n[1]),smooth(.53,.47,y)*.9);deep=smooth(.4,1,n[1])*.45;s=.8}
  else if(b===4||b===5){
    x-=SKULL[0];y-=SKULL[1];const m=smooth(.115,.15,x)*smooth(.0,-.018,y+az*.1);white=Math.max(m,smooth(-.012,-.045,y)*smooth(.03,.062,az)*smooth(.11,.04,x),smooth(-.045,-.062,y));for(const e of [[.1,.052,.04,.021],[.09,.0,.058,.017]])white=Math.max(white,smooth(e[3],e[3]*.4,Math.hypot(x-e[0],y-e[1],az-e[2])));
    if(b===5)white=1;deep=smooth(.05,.09,y)*.3;s=1-m;if(x>.176&&y>-.013)c=PINK;
    if(Math.hypot(x-.0935,y-.0265,az-.0475)<.0222){c=DARK;s=0}
  }else if(b<TAIL){const side=((b-6)>>2)%2?1:-1,inner=smooth(.05,.75,-side*n[2]),low=b===9||b===13||b===17||b===21;white=Math.max(inner*(b<14?.95:.8),low?.45*smooth(.4,-.3,n[1])+.18:0);s=1-inner;if(low)s*=.25;if(b===6||b===10||b===14||b===18)deep=smooth(.2,1,n[1])*.4}
  else{white=smooth(-.3,-.9,n[1])*.55;deep=smooth(.4,1,n[1])*.3}
  white=clamp(white,0,1);const o=c?c.slice():[0,1,2].map(k=>mix(mix(ORANGE[k],DEEP[k],deep),CREAM[k],white));return [o,clamp(s*(1-white*.72),0,1)];
}
// How long the fur is, 0 to 1: short on the nose and the feet, long on cheeks, neck and belly
const furry=(x,y,z,b)=>b===4||b===5?mix(.95,.12,smooth(SKULL[0]+.02,SKULL[0]+.12,x)):b>=6&&b<TAIL?mix(.22,.7,smooth(.06,.36,y)):b===3?1:.8;
// Builds the whole animal. cell: how fine, .013 to .022. A generator, because it takes a while: it yields how far it is, 0 to 1.
export function* shape(cell){
  const clay=new Clay(lumps()),g=clay.skin([[-1.56,-.03,-.21],[.83,.79,.21]],cell);let r=g.next();while(!r.done){yield r.value*.8;r=g.next()}const {pos,nor,tri,own,count}=r.value,m=new Mesh(),[X,Y]=SKULL;m.bones=[];
  // eyes, teeth, whiskers, claws
  for(const s of [-1,1]){
    m.in(()=>{
      const cap=(r,from,c,o)=>m.in(()=>{m.use(c,{b:4,...o});m.ball(0,0,0,r,r,r,{sides:22,rows:9,from,to:1})},0,0,0,0,0,-Math.PI/2);cap(.0165,.3,'#efe3c4',{r:.08});cap(.01665,.655,'#5b3a0c',{r:.06});cap(.0168,.675,'#e3a62c',{r:.05,g:.3});cap(.01695,.8,'#0a0706',{r:.04});m.use('#ffffff',{r:.2,b:4,g:2.4});m.ball(.0157,.0062,.0035,.0019,.0019,.0019,{sides:6,rows:4});
      for(const [r,from,to,c] of [[.0184,.635,1,'#d9731c'],[.0187,.59,.65,'#191210']]){m.use(c,{r:.85,b:4});m.in(()=>m.ball(0,0,0,r,r,r,{sides:22,rows:6,from,to}),0,0,0,-.16*s,0,-.08)}for(const [r,from,to,c] of [[.0182,0,.3,'#f1dfc2'],[.0186,.29,.345,'#191210']]){m.use(c,{r:.85,b:4});m.in(()=>m.ball(0,0,0,r,r,r,{sides:22,rows:6,from,to}),0,0,0,0,0,-.05)}
    },X+.0825,Y+.0265,.0445*s,0,-.33*s,0);
    // ears: dark behind, rosy inside
    m.in(()=>{m.use('#1d1614',{r:.9,b:4});m.ball(0,0,0,.011,.036,.031,{sides:20,rows:12});m.use('#efe4d2',{r:.9,b:4});m.ball(-.0052,.003,0,.0072,.0125,.0115,{sides:14,rows:8});m.use('#e7bca6',{r:.9,b:4});m.ball(.0052,-.001,0,.0082,.0285,.0238,{sides:18,rows:10})},X-.034,Y+.092,.066*s,-.3*s,-.5*s,.12);
    m.use('#f4ead2',{r:.3,b:4});m.rod([X+.158,Y-.05,.021*s],[X+.16,Y-.078,.0205*s],.0052,.0008,{sides:7});m.use('#f4ead2',{r:.3,b:5});m.rod([X+.148,Y-.056,.0165*s],[X+.149,Y-.036,.016*s],.0042,.0008,{sides:6});
    for(let i=0;i<4;i++){m.use('#f6f1e4',{r:.5,b:4});const y=Y-.02-i*.0085,o=(i-1.5)*.02;m.tube([[X+.158-i*.004,y,.045*s],[X+.146-i*.006,y+o*.5+.002,.09*s],[X+.118-i*.008,y+o*1.5-.004,.135*s]],[.0008,.00065,.0002],{sides:4,caps:false})}
  }
  for(const [bone,x0,z0] of [[9,.4,-1],[13,.4,1],[17,-.402,-1],[21,-.402,1]])for(const k of [-.033,-.0115,.0115,.033]){m.use('#e9dcc2',{r:.3,b:bone});const x=x0+(Math.abs(k)>.02?-.014:.002)+.02,z=(.1+k)*z0;m.rod([x,.026,z],[x+.013,.0125,z],.004,.0006,{sides:5})}
  const e=m.pack(),E=m.count,N=count+E,buf=new ArrayBuffer(N*40),f=new Float32Array(buf),b8=new Int8Array(buf),u=new Uint8Array(buf);yield .82;
  for(let i=0;i<count;i++){
    const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],n=[nor[i*3],nor[i*3+1],nor[i*3+2]],[a,b,w]=clay.hang(x,y,z,NEAR,SOFT),[c,s]=coat(x,y,z,n,a),o=clay.open(x,y,z,n,own[i]),k=i*10,q=i*40;
    f[k]=x;f[k+1]=y;f[k+2]=z;for(let j=0;j<3;j++){b8[q+12+j]=Math.round(clamp(n[j],-1,1)*127);u[q+16+j]=clamp(c[j]*mix(.62,1,o),0,255)}b8[q+15]=a;u[q+19]=0;u[q+20]=c[0]===PINK[0]?90:205;u[q+21]=0;u[q+22]=0;u[q+23]=0;f[k+6]=s;f[k+7]=c[0]===PINK[0]||c[0]===DARK[0]?0:furry(x,y,z,a);u[q+32]=u[q+33]=u[q+34]=128;u[q+35]=255;u[q+36]=a;u[q+37]=b;u[q+38]=Math.round(w*255);u[q+39]=0;if(i%1000===999)yield .82+.18*i/count;
  }
  const d=e.data;for(let i=0;i<E;i++){const q=(count+i)*40;u.set(d.subarray(i*36,i*36+36),q);const k=(count+i)*10;f[k+6]=0;f[k+7]=0;const bone=b8[q+15];u[q+36]=bone;u[q+37]=bone;u[q+38]=0;u[q+39]=0}
  const index=N<65536?new Uint16Array(tri.length+m.tri.length):new Uint32Array(tri.length+m.tri.length);index.set(tri);for(let i=0;i<m.tri.length;i++)index[tri.length+i]=m.tri[i]+count;
  return {layout:[...LAYOUT,[6,4,'ubyte']],data:new Uint8Array(buf),index,coat:tri.length};
}

// Its stripes are painted by the graphics card from the place on the resting animal, so they stay sharp from very close.
export const COAT=`#define SOFT ${COUNT}
#define COAT
`;
