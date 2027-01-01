// The table, the lamp above it, the cue and the balls as shapes. The table is built from the same numbers the physics use,
// so what you see is what the balls hit.
import {TABLE} from './data.js';
import {Mesh,circle,ears} from './mesh.js';
import {R,HX,HZ,POCKETS,RAILS} from './table.js';
import {clamp,deg,mix,TAU} from './math.js';

export const RAIL_TOP=.043,OUT=TABLE.cushion+TABLE.rail,EX=HX+OUT,EZ=HZ+OUT,TRAY={y:-.17,z:EZ-.062,x:-.4286},FLOOR=-TABLE.height;
export const trayPlace=k=>[TRAY.x+R+k*2*R,TRAY.y+R,TRAY.z];           // where the k-th potted ball ends up, behind the little window
export const FLAP=[.63,-.128,EZ-.012];                                // the flap of the ball return
const wide=TABLE.cushion,PROFILE=[[.03,0],[.004,.029],[.0012,.0335],[0,.0355],[.0008,.0375],[.004,.0395],[.014,.0408],[wide,RAIL_TOP]];

// The end of a cushion: how far along the rail its edge is at a depth, with the round tip.
const edge=(depth,cut)=>{const rt=TABLE.tipRound,back=rt*Math.tan(cut/2),round=rt*(1-Math.cos(cut));if(depth>=round)return -depth/Math.tan(cut);return back-rt*Math.sin(Math.acos(clamp(1-depth/rt,-1,1)))};

// The six cushions: one mesh each if you want to move them, or all in one.
export function cushion(m,index){
  const r=RAILS[index],ca=deg(POCKETS[r.from].side?TABLE.sideCut:TABLE.cornerCut),cb=deg(POCKETS[r.to].side?TABLE.sideCut:TABLE.cornerCut);
  const at=(along,depth,y)=>[r.px+r.tx*along-r.nx*depth,y,r.pz+r.tz*along-r.nz*depth],from=d=>edge(d,ca),to=d=>r.l-edge(d,cb);
  const nrm=PROFILE.map((p,i)=>{const s=(a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y);return [-y/l,x/l]},a=i?s(PROFILE[i-1],p):null,b=i<PROFILE.length-1?s(p,PROFILE[i+1]):null,q=a&&b?[a[0]+b[0],a[1]+b[1]]:a||b,l=Math.hypot(...q);return [q[0]/l,q[1]/l]});
  const parts=Math.ceil(r.l/.2),row=PROFILE.map(([d,y],i)=>{const k=m.count,[nd,ny]=nrm[i],s=nd<0?-1:1;for(let j=0;j<=parts;j++){const p=at(mix(from(d),to(d),j/parts),d,y);m.vert(...p,r.nx*Math.abs(nd)*(s<0?1:-1),ny,r.nz*Math.abs(nd)*(s<0?1:-1),p[0],p[2])}return k});
  for(let i=0;i+1<row.length;i++)for(let j=0;j<parts;j++){const a=row[i]+j,b=row[i+1]+j;m.face(a,a+1,b+1);m.face(a,b+1,b)}
  // Its back, down behind the wood. Without it the floor of the room shines through the narrow gap between cushion and rail.
  const rear=m.count;for(let j=0;j<=parts;j++)for(const y of [RAIL_TOP,.028]){const p=at(mix(from(wide),to(wide),j/parts),wide,y);m.vert(...p,-r.nx,0,-r.nz,p[0],p[2])}for(let j=0;j<parts;j++){const a=rear+j*2;m.face(a,a+3,a+1);m.face(a,a+2,a+3)}
  const low=d=>d>=.03?0:d>=.004?mix(.029,0,(d-.004)/.026):d>=.0012?mix(.0335,.029,(d-.0012)/.0028):mix(.0355,.0335,d/.0012),high=d=>{for(let i=3;i+1<PROFILE.length;i++){const [a,y]=PROFILE[i],[b,z]=PROFILE[i+1];if(d<=b)return mix(y,z,(d-a)/(b-a))}return RAIL_TOP};
  for(const [f,sg] of [[from,-1],[to,1]]){
    const ds=[0,.0004,.0012,.0025,.004,.0055,.012,.03,wide],pts=ds.map(d=>[f(d),d]);
    for(let i=0;i+1<pts.length;i++){
      const [a0,d0]=pts[i],[a1,d1]=pts[i+1],l=Math.hypot(a1-a0,d1-d0),na=sg*(d1-d0)/l,nd=-sg*(a1-a0)/l,n=[r.tx*na-r.nx*nd,0,r.tz*na-r.nz*nd];
      const v=[[a0,d0,low(d0)],[a1,d1,low(d1)],[a1,d1,high(d1)],[a0,d0,high(d0)]].map(([a,d,y])=>{const p=at(a,d,y);return m.vert(...p,...n,p[0],p[2])});
      if(sg<0){m.face(v[0],v[2],v[1]);m.face(v[0],v[3],v[2])}else{m.face(v[0],v[1],v[2]);m.face(v[0],v[2],v[3])}
    }
  }
}
// Points of the hole edge that touch the cloth, clockwise seen from above. inset: how far the cloth reaches past the noses.
const LIP=.034;
function holeEdge(p,n=18){
  const lx=HX+LIP,lz=HZ+LIP,out=[];if(p.side){const dz=lz-Math.abs(p.z),a=Math.asin(clamp(dz/p.r,-1,1)),s=Math.sign(p.az);for(let i=0;i<=n;i++){const t=mix(Math.PI-a,TAU+a,i/n);out.push([p.x+Math.cos(t)*p.r,(Math.abs(p.z)+Math.sin(t)*p.r)*s])}if(s<0)return out;return out.reverse()}
  const sx=Math.sign(p.ax),sz=Math.sign(p.az),cx=Math.abs(p.x),cz=Math.abs(p.z),a0=Math.PI-Math.asin(clamp((lz-cz)/p.r,-1,1)),a1=TAU+Math.PI/2*-1+Math.asin(clamp((lx-cx)/p.r,-1,1));
  for(let i=0;i<=n;i++){const t=mix(a0,a1,i/n);out.push([sx*(cx+Math.cos(t)*p.r),sz*(cz+Math.sin(t)*p.r)])}return sx*sz>0?out.reverse():out;
}
export function bedOutline(n=18){const e=POCKETS.map(p=>holeEdge(p,n));return e.flat()}
export function bed(m){
  const o=bedOutline(),at=m.count;for(const [x,z] of o)m.vert(x,0,z,0,1,0,x,z);
  const sign=o.reduce((s,a,i)=>{const b=o[(i+1)%o.length];return s+a[0]*b[1]-b[0]*a[1]},0)>0;
  for(const [a,b,c] of ears(o))sign?m.face(at+a,at+c,at+b):m.face(at+a,at+c,at+b);
  // the cloth goes round the edge of the slate into the hole
  for(const p of POCKETS){const e=holeEdge(p),rows=[[0,0,1],[.0035,-.0015,.7],[.005,-.012,0]].map(([d,y,ny])=>{const k=m.count;for(const [x,z] of e){const ux=(p.x-x)/p.r,uz=(p.z-z)/p.r,h=Math.sqrt(1-ny*ny);m.vert(x+ux*d,y,z+uz*d,ux*h,ny,uz*h,x,z)}return k});for(let r=0;r<2;r++)for(let i=0;i+1<e.length;i++){const a=rows[r]+i,b=rows[r+1]+i;m.face(a,a+1,b+1);m.face(a,b+1,b)}}
}
// Everything made of cloth. The bed as one flat piece, for normal play.
export function clothMesh(){const m=new Mesh();m.use('#ffffff');bed(m);for(let i=0;i<6;i++)cushion(m,i);return m}

const long=.16,half=.098,hole=.0625;
const mirror=(p,sx,sz)=>p.map(([x,z])=>[x*sx,z*sz]);
function cornerPiece(){
  const p=POCKETS[3],cx=p.x,cz=p.z,ix=HX+wide,iz=HZ+wide,a0=Math.PI-Math.asin((iz-cz)/hole),a1=-Math.PI/2+Math.asin((ix-cx)/hole),o=[[HX-long,iz]];
  for(let i=0;i<=22;i++){const t=mix(a0,a1,i/22);o.push([cx+Math.cos(t)*hole,cz+Math.sin(t)*hole])}
  o.push([ix,HZ-long],[EX,HZ-long]);const r=.075;for(let i=0;i<=10;i++){const t=i/10*Math.PI/2;o.push([EX-r+Math.cos(t)*r,EZ-r+Math.sin(t)*r])}o.push([HX-long,EZ]);return o;
}
function sidePiece(){const p=POCKETS[4],iz=HZ+wide,a=Math.asin((iz-p.z)/hole),o=[[-half,iz]];for(let i=0;i<=22;i++){const t=mix(Math.PI-a,a,i/22);o.push([Math.cos(t)*hole,p.z+Math.sin(t)*hole])}o.push([half,iz],[half,EZ],[-half,EZ]);return o}
const pocketRing=(p,r)=>{const iz=HZ+wide,ix=HX+wide,n=24,o=[];if(p.side){const a=Math.asin((iz-Math.abs(p.z))/hole),s=Math.sign(p.az);for(let i=0;i<=n;i++){const t=mix(Math.PI-a,a,i/n);o.push([Math.cos(t)*r,RAIL_TOP+.001,s*(Math.abs(p.z)+Math.sin(t)*r)])}return o}
  const sx=Math.sign(p.ax),sz=Math.sign(p.az),cx=Math.abs(p.x),cz=Math.abs(p.z),a0=Math.PI-Math.asin((iz-cz)/hole),a1=-Math.PI/2+Math.asin((ix-cx)/hole);for(let i=0;i<=n;i++){const t=mix(a0,a1,i/n);o.push([sx*(cx+Math.cos(t)*r),RAIL_TOP+.001,sz*(cz+Math.sin(t)*r)])}return o};

// Wood, metal and leather. style: {wood, layer, rough, trim, trimRough, body, legs, inlay}
export const PLAIN_STYLE={wood:'#6b3d22',layer:'wood',rough:.34,trim:'#c9993f',trimRough:.3,body:'#3b2114',legs:'turned',inlay:'#efe6cf',leather:'#1d1512'};
export function tableMesh(style={}){
  const s={...PLAIN_STYLE,...style},m=new Mesh({cut:.22}),wood=()=>m.use(s.wood,{t:s.layer,r:s.rough,m:s.woodMetal||0}),trim=(g=0)=>m.use(s.trim,{r:s.trimRough,m:s.trimMetal??1,g}),body=()=>m.use(s.body,{t:s.layer,r:s.rough+.12,m:s.woodMetal||0}),dark=()=>m.use(s.leather,{r:.75,t:'leather'});
  // rails
  for(const sz of [-1,1])for(const sx of [-1,1]){wood();m.slab(mirror([[half+.0008,HZ+wide],[HX-long-.0008,HZ+wide],[HX-long-.0008,EZ],[half+.0008,EZ]],sx,sz),-.062,RAIL_TOP,.006);trim();m.slab(mirror(cornerPiece(),sx,sz),-.064,RAIL_TOP+.0008,.006)}
  for(const sx of [-1,1]){wood();m.slab(mirror([[HX+wide,-HZ+long+.0008],[HX+wide,HZ-long-.0008],[EX,HZ-long-.0008],[EX,-HZ+long+.0008]],sx,1),-.062,RAIL_TOP,.006)}
  for(const sz of [-1,1]){trim();m.slab(mirror(sidePiece(),1,sz),-.064,RAIL_TOP+.0008,.006)}
  // sights
  const gem=(x,z)=>{m.use(s.inlay,{r:.22,g:s.inlayGlow||0});m.slab(circle(1,4).map(([a,b])=>[x+a*(Math.abs(z)>HZ?.0115:.0065),z+b*(Math.abs(z)>HZ?.0065:.0115)]),RAIL_TOP-.002,RAIL_TOP+.0006,.0008)};
  for(let k=1;k<8;k++)if(k!==4)for(const sz of [-1,1])gem(-HX+k*HX/4,sz*(HZ+wide+.053));for(let k=1;k<4;k++)for(const sx of [-1,1])gem(sx*(HX+wide+.053),-HZ+k*HZ/2);
  // pockets: a rim, leather walls, and a net of leather at the bottom
  for(const p of POCKETS){
    if(s.ring)m.use(s.ring.color,{r:s.ring.r??.3,m:s.ring.glow?0:1,g:s.ring.glow||0});else trim();m.tube(pocketRing(p,hole+.0015),.0032,{sides:7});dark();
    m.in(()=>m.lathe([[hole-.0005,.036],[hole-.0005,-.012]],{sides:26}),p.x,0,p.z);const near=p.side&&p.z>0;                                         // the ball return runs right below the near side pocket
    m.use('#050404',{r:.95});m.in(()=>m.lathe(near?[[hole-.0005,-.012],[hole*.94,-.078],[0,-.082]]:[[hole-.0005,-.012],[hole*.96,-.13],[hole*.72,-.2],[0,-.215]],{sides:26}),p.x,0,p.z);
    if(!near)m.use(s.leather,{r:.5,t:'leather'}).in(()=>m.lathe([[hole*.75,-.225],[hole+.004,-.13],[hole+.006,-.06]],{sides:22}),p.x,0,p.z);
  }
  // body: a frame below the rails, with the window of the ball return on the near side
  const X=EX-.022,Z=EZ-.022,y0=-.215,y1=-.06,w=.47,ty=TRAY.y-.012,tt=-.088;body();
  m.box(0,y0,-Z+.02,X*2,y1-y0,.04,{skip:'+y'});for(const sx of [-1,1])m.box(sx*(X-.02),y0,0,.04,y1-y0,Z*2-.08,{skip:'+y'});
  m.box(-(X+w)/2,y0,Z-.02,X-w,y1-y0,.04,{skip:'+y'});m.box((X+w)/2,y0,Z-.02,X-w,y1-y0,.04,{skip:'+y'});m.box(0,y0,Z-.02,w*2,ty-y0,.04,{skip:'-x+x'});m.box(0,tt,Z-.02,w*2,y1-tt,.04,{skip:'-x+x+y'});
  m.use('#0a0908',{r:.8});m.quad([-w,ty,Z-.1],[w,ty,Z-.1],[w,tt,Z-.1],[-w,tt,Z-.1]);m.use('#15120f',{r:.6});m.quad([-w,ty,Z],[w,ty,Z],[w,ty,Z-.1],[-w,ty,Z-.1]);m.quad([-w,tt,Z-.1],[w,tt,Z-.1],[w,tt,Z],[-w,tt,Z]);m.quad([-w,ty,Z],[-w,ty,Z-.1],[-w,tt,Z-.1],[-w,tt,Z]);m.quad([w,ty,Z-.1],[w,ty,Z],[w,tt,Z],[w,tt,Z-.1]);
  trim();const f=.007;for(const [x,y,a,b] of [[0,ty-f,w*2+f*2,f],[0,tt,w*2+f*2,f],[-w-f/2,ty,f,tt-ty],[w+f/2,ty,f,tt-ty]])m.box(x,y,Z+.001,a,b,.008);
  m.box(FLAP[0],FLAP[1]-.045,Z,.1,.09,.006,{bevel:.002});m.use('#0a0908',{r:.9});m.box(FLAP[0],FLAP[1]-.036,Z+.002,.082,.072,.0035);
  // underside, so nobody looks through the table
  m.use('#120d0a',{r:1});m.quad([-X,y0,Z],[-X,y0,-Z],[X,y0,-Z],[X,y0,Z]);m.quad([-HX,-.05,HZ],[HX,-.05,HZ],[HX,-.05,-HZ],[-HX,-.05,-HZ]);
  // legs
  if(s.legs==='turned')for(const x of [-1,0,1])for(const z of [-1,1]){m.in(()=>{wood();const h=FLOOR;m.lathe([[.055,h],[.06,h+.02],[.04,h+.05],[.036,h+.08],[.062,h+.2],[.07,h+.27],[.052,h+.34],[.044,h+.37],[.062,h+.4],[.062,h+.42]],{sides:18});m.box(0,h+.42,0,.13,y0-h-.42,.13,{bevel:.008});trim();m.lathe([[.045,h+.355],[.05,h+.362],[.045,h+.369]],{sides:18});m.lathe([[.064,h],[.066,h+.012],[.058,h+.022]],{sides:18})},x*(X-.12),0,z*(Z-.11))}
  else if(s.legs==='block')for(const x of [-1,1])for(const z of [-1,1]){m.in(()=>{wood();m.box(0,FLOOR+.03,0,.17,y0-FLOOR-.03,.17,{bevel:.014});trim();m.box(0,FLOOR,0,.18,.03,.18,{bevel:.006});m.box(0,y0-.05,0,.178,.012,.178)},x*(X-.17),0,z*(Z-.13))}
  else if(s.legs==='truss'){for(const x of [-1,1]){for(const z of [-1,1]){m.use('#aeb7bf',{r:.32,m:1,t:'brushed'});m.rod([x*(X-.12),FLOOR,z*(Z-.12)],[x*(X-.2),y0,z*(Z-.2)],.034,.034,{sides:14});m.rod([x*(X-.12),FLOOR,z*(Z-.12)],[x*(X-.55),y0,z*(Z-.2)],.018,.018,{sides:10});m.use('#1b1e21',{r:.9});m.in(()=>m.lathe([[0,FLOOR],[.06,FLOOR],[.05,FLOOR+.024],[0,FLOOR+.028]],{sides:14}),x*(X-.12),0,z*(Z-.12))}m.use('#aeb7bf',{r:.32,m:1,t:'brushed'});m.rod([x*(X-.135),FLOOR+.18,-(Z-.135)],[x*(X-.135),FLOOR+.18,Z-.135],.018,.018,{sides:10})}m.use('#d2572c',{r:.5});m.box(0,FLOOR+.165,0,(X-.135)*2,.03,.05,{bevel:.004})}
  else{for(const x of [-1,1])m.in(()=>{body();m.lathe([[.3,FLOOR],[.31,FLOOR+.02],[.2,FLOOR+.09],[.13,FLOOR+.2],[.13,y0-.1],[.24,y0]],{sides:30});trim(s.footGlow||0);m.lathe([[.312,FLOOR+.004],[.316,FLOOR+.012],[.31,FLOOR+.02]],{sides:30})},x*.72,0,0)}
  return m;
}

// The lamp. Its glowing underside is what the balls reflect: half length, half width, height above the cloth.
export const LAMP={hx:.8,hz:.155,y:.86,round:.05};
export function lampMesh(kind='glass',o={}){
  const m=new Mesh({cut:.3}),{hx,hz}=LAMP,brass=()=>m.use(o.trim||'#c9993f',{r:.28,m:1}),up=o.up||1.6;
  if(kind==='glass'){
    // a long lantern of green glass in a brass frame
    const h=.21,tx=hx-.16,tz=.045,W=hx+.03,D=hz+.03,g=o.glass||'#1f7a4d',n=9;
    const side=(a,b,c,d,parts)=>{for(let i=0;i<parts;i++){const p=(q,r,t)=>q.map((v,k)=>mix(v,r[k],t)),s0=i/parts+.006,s1=(i+1)/parts-.006;m.use(i%3===1?(o.accent||'#d9902f'):g,{r:.2,g:i%3===1?.75:.42});m.quad(p(a,b,s0),p(a,b,s1),p(d,c,s1),p(d,c,s0))}};
    side([-W,0,D],[W,0,D],[tx,h,tz],[-tx,h,tz],n);side([W,0,-D],[-W,0,-D],[-tx,h,-tz],[tx,h,-tz],n);side([W,0,D],[W,0,-D],[tx,h,-tz],[tx,h,tz],2);side([-W,0,-D],[-W,0,D],[-tx,h,tz],[-tx,h,-tz],2);
    brass();for(const z of [-1,1]){m.rod([-W,0,z*D],[W,0,z*D],.007,.007,{sides:6});m.rod([-tx,h,z*tz],[tx,h,z*tz],.006,.006,{sides:6});for(let i=0;i<=n;i++){const t=i/n;m.rod([mix(-W,W,t),0,z*D],[mix(-tx,tx,t),h,z*tz],.0035,.0035,{sides:5})}}
    for(const x of [-1,1]){m.rod([x*W,0,-D],[x*W,0,D],.007,.007,{sides:6});m.rod([x*tx,h,-tz],[x*tx,h,tz],.006,.006,{sides:6});m.rod([x*tx*.8,h,0],[x*tx*.8,h+up,0],.0045,.0045,{sides:6});}
    m.box(0,h-.004,0,tx*2,.012,tz*2);m.use('#efe0c0',{r:.9,g:.35});m.quad([-W+.01,.03,D-.01],[-tx,h-.01,tz],[tx,h-.01,tz],[W-.01,.03,D-.01],{n:[0,-.6,-.8]});m.quad([W-.01,.03,-D+.01],[tx,h-.01,-tz],[-tx,h-.01,-tz],[-W+.01,.03,-D+.01],{n:[0,-.6,.8]});
  }else{
    // a flat bar: steel, neon or white, for the other rooms
    m.use(o.shell||'#20242b',{r:.35,m:o.shellMetal??.8});m.slab(roundBox(hx+.03,hz+.03,.06),.006,.05,.012);m.slab(roundBox(hx+.03,hz+.03,.06).map(([x,z])=>[x,z]),-.012,.008,.002);
    brass();for(const x of [-1,1])m.rod([x*hx*.7,.05,0],[x*hx*(o.spread||.7),.05+up,0],.005,.005,{sides:6});if(o.edge){m.use(o.edge,{g:2.4,r:.5});m.tube(roundBox(hx+.034,hz+.034,.062,6).map(([x,z])=>[x,.02,z]),.005,{sides:6,closed:true})}
  }
  m.use(o.light||'#fff1d6',{r:.9,g:3.4});const p=roundBox(hx,hz,LAMP.round,5),at=m.count;m.vert(0,.002,0,0,-1,0);for(const [x,z] of p)m.vert(x,.002,z,0,-1,0);for(let i=0;i<p.length;i++)m.face(at,at+1+i,at+1+(i+1)%p.length);
  return m;
}
export function roundBox(hx,hz,r,n=4){const o=[];for(const [sx,sz,a] of [[1,1,0],[-1,1,Math.PI/2],[-1,-1,Math.PI],[1,-1,Math.PI*1.5]])for(let i=0;i<=n;i++){const t=a+i/n*Math.PI/2;o.push([sx*(hx-r)+Math.cos(t)*r,sz*(hz-r)+Math.sin(t)*r])}return o}

// The cue along +x: the tip at 0, the bumper at CUE. For its shader: place, normal, how far along and around.
export const CUE=1.47;
const OUTLINE=[[0,.0002],[.0006,.0036],[.0022,.0058],[.0062,.0064],[.0064,.0066],[.03,.0066],[.0302,.0065],[.3,.0073],[.55,.0092],[.728,.0106],[.7285,.0112],[.752,.0112],[.7525,.0108],[.95,.0124],[1.17,.0138],[1.36,.0148],[1.44,.015],[1.4402,.0142],[1.462,.0138],[1.468,.0118],[1.47,.0004]];
export function cueShape(sides=20){
  const v=[],tri=[],n=sides+1;OUTLINE.forEach(([x,r],i)=>{const a=OUTLINE[Math.max(0,i-1)],b=OUTLINE[Math.min(OUTLINE.length-1,i+1)],[nx,nr]=(()=>{const q=[-(b[1]-a[1]),b[0]-a[0]],l=Math.hypot(...q);return [q[0]/l,q[1]/l]})();for(let k=0;k<n;k++){const t=k/sides*TAU;v.push(x,Math.cos(t)*r,Math.sin(t)*r,nx,Math.cos(t)*nr,Math.sin(t)*nr,x/CUE,k/sides)}});
  for(let i=0;i+1<OUTLINE.length;i++)for(let k=0;k<sides;k++){const a=i*n+k,b=a+n;tri.push(a,a+1,b+1,a,b+1,b)}
  return {layout:[[0,3,'float'],[1,3,'float'],[2,2,'float']],data:new Float32Array(v),index:new Uint16Array(tri)};
}
export function ballShape(sides,rows){
  const v=[],tri=[];for(let j=0;j<=rows;j++)for(let i=0;i<=sides;i++){const a=i/sides*TAU,b=j/rows*Math.PI;v.push(Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a))}
  for(let j=0;j<rows;j++)for(let i=0;i<sides;i++){const k=j*(sides+1)+i,l=k+sides+1;if(j)tri.push(k,k+1,l);if(j<rows-1)tri.push(k+1,l+1,l)}
  return {layout:[[0,3,'float']],data:new Float32Array(v),index:new Uint16Array(tri)};
}
