// The skeleton: every bone of it that you can see, and its running shoes. It looks along +x, stands on y = 0, its right side is +z.
// 80 centimeters tall. What it does is in skeleton-moves.js.
import {Mesh} from '../mesh.js';
import {mix,smooth,clamp,TAU} from '../math.js';
import {Clay} from './clay.js';

// bones: 0 hips, 1 loin, 2 chest, 3 neck, 4 skull, 5 jaw, arms (upper, fore, hand, index, other fingers), legs (thigh, shin, foot)
export const ARM=[6,11],LEG=[16,19],COUNT=22,FINGER=.078;
const A=s=>[[-.002,.634,.079*s],[-.004,.484,.086*s],[0,.366,.088*s],[.002,.322,.0985*s],[.002,.32,.086*s]],L=s=>[[0,.414,.043*s],[.004,.226,.044*s],[0,.036,.044*s]];
export const REST=[[0,.43,0],[-.008,.462,0],[-.01,.535,0],[-.012,.655,0],[-.004,.702,0],[-.004,.716,0],...A(-1),...A(1),...L(-1),...L(1)],BALL=[.052,.004];

const BONE='#efe5cc',OLD='#d9caa6',DARK='#1d1511';
// Takes a clay shape into a mesh. tone(x, y, z, open) → color
function solid(m,lumps,box,cell,bone,tone){
  const c=new Clay(lumps),g=c.skin(box,cell);let r=g.next();while(!r.done)r=g.next();const {pos,nor,tri,count}=r.value,at=m.count;
  for(let i=0;i<count;i++){const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],n=[nor[i*3],nor[i*3+1],nor[i*3+2]],o=c.open(x,y,z,n);m.use(tone(x,y,z,o,n),{r:.5,b:typeof bone==='function'?bone(x,y,z):bone});m.vert(x,y,z,...n)}
  for(let i=0;i<tri.length;i+=3)m.face(at+tri[i],at+tri[i+1],at+tri[i+2]);
}
const shade=(a,b,k)=>{const p=c=>typeof c!=='string'?c:[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),x=p(a),y=p(b);return [0,1,2].map(i=>mix(x[i],y[i],clamp(k,0,1)))};
// q: how fine, 0 to 2
export function shape(q=2){
  const m=new Mesh();m.bones=[];const S=[6,8,10][q],bone=(b,c=BONE)=>m.use(c,{r:.48,b}),knob=(x,y,z,r,k=1)=>m.ball(x,y,z,r*k,r,r*k,{sides:S+2,rows:S}),shaft=(a,b,r,s=S)=>{const mid=[0,1,2].map(i=>mix(a[i],b[i],.5));m.rod(a,mid,r*1.3,r*.76,{sides:s,caps:false});m.rod(mid,b,r*.76,r*1.34,{sides:s,caps:false})};
  // skull and jaw
  const skull=[];for(const s of [-1,1]){skull.push({c:[.036,.729,.0305*s],r:[.024,.0105,.012],k:.014},{a:[.0,.735,.046*s],b:[.036,.73,.036*s],ra:.0055,k:.01},{c:[.047,.7215,.0125*s],r:[.0145,.016,.0105],k:.012})}
  skull.unshift({c:[-.008,.768,0],r:[.064,.053,.0495],k:.03},{c:[-.032,.752,0],r:[.042,.04,.042],k:.03},{c:[.03,.738,0],r:[.033,.034,.0345],k:.03},{c:[.043,.7085,0],r:[.0235,.015,.0215],k:.016},{a:[.0505,.757,-.029],b:[.0505,.757,.029],ra:.0085,k:.014});
  for(const s of [-1,1])skull.push({c:[.0605,.742,.0202*s],r:[.0215,.0155,.0142],k:.005,cut:true,tilt:.12},{c:[.018,.742,.063*s],r:[.032,.021,.0175],k:.012,cut:true});skull.push({c:[.0715,.7225,0],r:[.0155,.0118,.0066],k:.004,cut:true});for(const l of skull)l.bone=0;
  solid(m,skull,[[-.085,.68,-.066],[.085,.83,.066]],[.0088,.0062,.0048][q],4,(x,y,z,o)=>{const eye=Math.min(...[-1,1].map(s=>Math.hypot((x-.0555)/.021,(y-.742)/.0158,(z-.0202*s)/.0145))),nose=Math.hypot((x-.066)/.013,(y-.7225)/.0118,z/.0068);return shade(shade(DARK,BONE,smooth(.72,1.02,Math.min(eye,nose))),OLD,(1-o)*.8+smooth(.03,-.01,y-.69)*.25)});
  const jaw=[];for(const s of [-1,1])jaw.push({a:[-.002,.727,.0385*s],b:[.004,.694,.036*s],ra:.0062,rb:.0085,k:.012},{a:[.004,.692,.036*s],b:[.05,.681,.0165*s],ra:.0085,rb:.009,k:.014});jaw.push({c:[.0555,.6805,0],r:[.0115,.0105,.0185],k:.014});for(const l of jaw)l.bone=0;
  solid(m,jaw,[[-.02,.66,-.055],[.08,.745,.055]],[.0085,.006,.0045][q],5,(x,y,z,o)=>shade(BONE,OLD,(1-o)*.9));
  for(const [b,y,up] of [[4,.6975,-1],[5,.6905,1]]){m.use('#fbf6e8',{r:.22,b});for(let i=0;i<8;i++){const a=(i-3.5)*.215,r=.0245,w=Math.abs(i-3.5)<1?.0036:.0031;m.in(()=>m.ball(0,0,0,.0026,.0054,w,{sides:6,rows:4}),.0415+Math.cos(a)*r*.95,y+(up<0?.0004:0),Math.sin(a)*r,0,-a,0)}}
  // spine
  const vertebra=(b,x,y,r,h)=>{bone(b);m.in(()=>{m.lathe([[0,-h/2],[r,-h/2],[r*.84,0],[r,h/2],[0,h/2]],{sides:S});m.rod([-r*.5,0,0],[-r*1.95,-h*.45,0],r*.32,r*.14,{sides:5});for(const s of [-1,1])m.rod([-r*.3,0,r*.6*s],[-r*.8,0,r*1.5*s],r*.26,r*.15,{sides:5})},x,y,0)};
  for(let i=0;i<4;i++)vertebra(1,mix(-.014,-.011,i/3),.46+i*.0185,.0128-.0004*i,.0135);for(let i=0;i<8;i++)vertebra(2,-.012-.011*Math.sin(i/7*Math.PI),.535+i*.0165,.0114-.0004*i,.012);for(let i=0;i<4;i++)vertebra(3,mix(-.0135,-.007,i/3),.666+i*.0115,.0082,.0085);
  // ribs
  bone(2);for(let i=0;i<9;i++)for(const s of [-1,1]){
    const y=.553+i*.0112,w=.0235+.0475*Math.sin(mix(1.95,.42,i/8)),d=.0215+.0265*Math.sin(mix(1.9,.55,i/8)),end=i<1?1.55:i<2?1.0:.3,n=[8,11,15][q],p=[];for(let k=0;k<=n;k++){const a=mix(Math.PI*.97,end,k/n),f=(1+Math.cos(a))/2;p.push([.0045+Math.cos(a)*d,y-.03*f+.006*Math.sin(a),s*Math.max(.004,Math.sin(a)*w)])}m.tube(p,.0036,{sides:[5,6,7][q]});
  }
  m.in(()=>{m.scale(.45,1,1);m.rod([0,.536,0],[0,.606,0],.0052,.0078,{sides:S});m.ball(0,.61,0,.0105,.0105,.0125,{sides:S,rows:5});m.ball(0,.532,0,.004,.01,.0045,{sides:S,rows:5})},.0495,0,0);
  for(const s of [-1,1]){m.tube([[.049,.6165,.009*s],[.041,.6275,.032*s],[.021,.635,.055*s],[-.001,.6375,.0745*s]],[.0046,.0038,.0037,.0052],{sides:S});m.in(()=>{m.scale(.24,1,.72);m.ball(0,0,0,.027,.034,.029,{sides:S+2,rows:S-1})},-.033,.602,.044*s,.12*s,.32*s,.08);m.rod([-.036,.622,.034*s],[-.006,.639,.072*s],.0034,.0044,{sides:5})}
  // hips
  const hips=[{c:[-.024,.434,0],r:[.0115,.027,.0155],k:.012},{a:[.021,.411,-.017],b:[.021,.411,.017],ra:.0058,k:.01}];for(const s of [-1,1])hips.push({c:[-.004,.448,.0385*s],r:[.0285,.0285,.0088],k:.014,tilt:.3},{a:[.008,.428,.0395*s],b:[.02,.41,.016*s],ra:.0062,k:.01},{a:[-.006,.424,.04*s],b:[-.012,.396,.031*s],ra:.0085,rb:.0075,k:.01},{a:[-.012,.394,.031*s],b:[.019,.408,.017*s],ra:.0056,k:.008},{c:[0,.417,.0405*s],r:.0125,k:.008});for(const l of hips)l.bone=0;
  solid(m,hips,[[-.05,.375,-.07],[.05,.5,.07]],[.0085,.0062,.0048][q],0,(x,y,z,o)=>shade(BONE,OLD,(1-o)*1.1));
  // arms and hands
  [[-1,ARM[0]],[1,ARM[1]]].forEach(([s,b])=>{
    const [a0,a1,a2,a3,a4]=A(s);bone(b);knob(...a0,.0118);shaft([a0[0],a0[1]-.006,a0[2]],[a1[0],a1[1]+.007,a1[2]],.0058);for(const k of [-1,1])knob(a1[0],a1[1]+.003,a1[2]+.0062*k,.0078);
    bone(b+1);for(const k of [-1,1]){shaft([a1[0]-.002,a1[1]-.009,a1[2]+.0062*k],[a2[0],a2[1]+.007,a2[2]+.0068*k],.0036,6);knob(a1[0]-.002,a1[1]-.009,a1[2]+.0062*k,.0052);knob(a2[0],a2[1]+.007,a2[2]+.0068*k,.0052)}
    bone(b+2);for(let i=0;i<5;i++)m.ball(a2[0]+.002*(i%2),a2[1]-.004-.0055*(i>2),a2[2]+((i%3)-1)*.0068,.0046,.0044,.0044,{sides:6,rows:4});const f=[.0115,.0038,-.0038,-.0112];for(let i=0;i<4;i++)m.rod([a2[0],a2[1]-.011,a2[2]+f[i]*.75*s],[a2[0]+.002,a2[1]-.042,a2[2]+f[i]*s],.0027,.0029,{sides:5});
    const finger=(bb,x,y,z,long,r)=>{bone(bb);let p=[x,y,z];for(const l of [.44,.31,.25]){const e=[p[0]+.0015,p[1]-long*l,p[2]];m.rod(p,e,r*.92,r*.8,{sides:5});m.ball(...p,r*1.28,r*1.28,r*1.28,{sides:6,rows:4});p=e}m.ball(...p,r,r*1.5,r,{sides:6,rows:4})};
    finger(b+3,a3[0],a3[1],a3[2],FINGER*.86,.0031);for(let i=1;i<4;i++)finger(b+4,a4[0],a4[1]+(i===3?.002:-.001),a2[2]+f[i]*s,[.07,.066,.053][i-1],.0029);finger(b+4,a4[0]+.012,a4[1]+.026,a2[2]+.0145*s,.052,.0031);
  });
  // legs and feet
  [[-1,LEG[0]],[1,LEG[1]]].forEach(([s,b])=>{
    const [l0,l1,l2]=L(s);bone(b);knob(...l0,.0132);m.rod(l0,[l0[0],l0[1]-.012,l0[2]+.013*s],.0068,.0075,{sides:S});knob(l0[0],l0[1]-.01,l0[2]+.0145*s,.0095);shaft([l0[0],l0[1]-.012,l0[2]+.012*s],[l1[0]-.002,l1[1]+.012,l1[2]],.0082);for(const k of [-1,1])knob(l1[0]-.002,l1[1]+.005,l1[2]+.0088*k,.0112);m.ball(l1[0]+.0135,l1[1]+.003,l1[2],.0045,.0088,.0078,{sides:S,rows:6});
    bone(b+1);m.ball(l1[0]-.002,l1[1]-.0085,l1[2],.0115,.0065,.0165,{sides:S,rows:6});shaft([l1[0],l1[1]-.012,l1[2]-.003*s],[l2[0],l2[1]+.01,l2[2]-.003*s],.0068);shaft([l1[0]-.008,l1[1]-.016,l1[2]+.012*s],[l2[0]-.003,l2[1]+.006,l2[2]+.0105*s],.0032,6);knob(l2[0],l2[1]+.006,l2[2]-.008*s,.0075);knob(l2[0]-.002,l2[1]+.003,l2[2]+.0105*s,.0062);
    bone(b+2);m.ball(-.024,.0135,l2[2],.019,.0125,.0115,{sides:S,rows:6});m.ball(.002,.0255,l2[2],.0155,.0115,.0125,{sides:S,rows:6});m.ball(.022,.0185,l2[2],.0125,.0085,.0145,{sides:S,rows:6});for(let i=0;i<5;i++){const k=(i-2)*.0068,x=.066-Math.abs(i-1.4)*.0035;m.rod([.029,.0165,l2[2]+k*.72],[x-.018,.0075,l2[2]+k*1.08],.0031,.003,{sides:5});m.rod([x-.018,.0075,l2[2]+k*1.08],[x+(i===(s<0?4:0)?.006:0),.0052,l2[2]+k*1.16],.0031,.0024,{sides:5});m.ball(x-.018,.0075,l2[2]+k*1.08,.0041,.0041,.0041,{sides:6,rows:4})}
  });
  return m;
}
export const VARIANT=`#define BONES ${COUNT}
`;

// The left shoe; the right one is its mirror image. It sits on the foot in its resting place, with the ankle at (0, .036).
export function shoe(m,right=false){
  if(right)m.scale(1,1,-1);
  const out=(k,y)=>{const p=[];for(let i=0;i<28;i++){const a=i/28*TAU,c=Math.cos(a),s=Math.sin(a),x=.026+c*.079*(c<0?.86:1),w=(.0305+.0035*Math.cos(a*2+.5)-.004*smooth(.3,-.6,c))*k;p.push([x,s*w+.0035*smooth(-.2,.9,c)])}return p};
  m.use('#fbfaf5',{r:.62});m.slab(out(1.1),0,.0145,.004,{bottom:true});m.use('#ff4f2b',{r:.6});m.slab(out(1.11),.0048,.0072,.0005);
  const lumps=[{c:[.064,.02,.002],r:[.041,.0205,.0285],k:.02},{c:[.012,.03,0],r:[.046,.0285,.0265],k:.024},{c:[-.022,.036,0],r:[.0255,.0325,.0245],k:.02},{a:[-.016,.05,0],b:[-.018,.069,0],ra:.0245,rb:.0255,k:.016},{c:[-.012,.082,0],r:[.0205,.03,.0185],k:.006,cut:true}];for(const l of lumps)l.bone=0;
  const c=new Clay(lumps),g=c.skin([[-.07,.0102,-.045],[.125,.1,.045]],.0062);let r=g.next();while(!r.done)r=g.next();const {pos,nor,tri,count}=r.value,at=m.count;
  for(let i=0;i<count;i++){const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],n=[nor[i*3],nor[i*3+1],nor[i*3+2]],o=c.open(x,y,z,n),toe=x>.084,heel=x<-.036&&y<.045,collar=y>.0665,in1=Math.hypot(x+.012,(y-.082)*.7,z)<.0225;m.use(in1?'#1b2730':collar?'#16222c':toe||heel?'#f7f4ea':'#27c9b4',{r:.72});const k=mix(.6,1,o);m.now.c=m.now.c.map(v=>v*k);m.vert(x,Math.max(.012,y),z,...n)}
  for(let i=0;i<tri.length;i+=3)m.face(at+tri[i],at+tri[i+1],at+tri[i+2]);
  // a stripe on each side, a tongue, laces with a bow
  for(const s of [-1,1])for(const k of [0,1]){m.use('#ff5a2a',{r:.55});m.tube([[.03+k*.014,.0165,.0296*s],[.018+k*.014,.0315,.0275*s],[.004+k*.014,.0455,.0225*s]],[.003,.0036,.0026],{sides:6})}
  m.use('#f7f4ea',{r:.7});m.in(()=>m.box(0,0,0,.004,.03,.024,{bevel:.0015}),.013,.05,0,0,0,.45);m.use('#fffdf4',{r:.6});for(let i=0;i<4;i++){const x=.05-i*.0118,y=.0415+i*.0052;m.tube([[x-.003,y-.007,-.0165],[x+.002,y+.0018,-.007],[x+.003,y+.003,0],[x+.002,y+.0018,.007],[x-.003,y-.007,.0165]],.0017,{sides:5})}
  for(const s of [-1,1]){m.tube([[.012,.0625,0],[.017,.071,.0085*s],[.021,.069,.0165*s],[.017,.0605,.012*s],[.012,.0625,0]],.0015,{sides:5});m.tube([[.012,.0625,0],[.024,.059,.006*s],[.031,.049,.0135*s]],.0014,{sides:5})}
}
