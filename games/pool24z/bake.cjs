'use strict';
// Works out the light of the rooms beforehand and writes it to src/light/. Only needed after a room was changed.
//   node games/pool24z/bake.cjs bay garage …       (all seven without a name)      RAYS=64 for a quick look
// Every corner of a room looks around itself with many rays: straight to the lamps, and to everything that throws light back.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{pathToFileURL}=require('node:url'),{Worker,isMainThread,parentPort,workerData}=require('node:worker_threads'),SRC=path.join(__dirname,'src');
const load=f=>import(pathToFileURL(path.join(SRC,f)).href),RAYS=+process.env.RAYS||160,TURNS=3;
const lin=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};

// Triangles in a tree of boxes, so a ray only looks at the few that are near
class Tree{
  constructor(P,T){
    const n=T.length/3,c=new Float32Array(n*3),lo=new Float32Array(n*3),hi=new Float32Array(n*3);this.P=P;this.T=T;this.ids=new Uint32Array(n).map((_,i)=>i);
    for(let i=0;i<n;i++)for(let k=0;k<3;k++){const a=P[T[i*3]*3+k],b=P[T[i*3+1]*3+k],d=P[T[i*3+2]*3+k];lo[i*3+k]=Math.min(a,b,d);hi[i*3+k]=Math.max(a,b,d);c[i*3+k]=(a+b+d)/3}
    this.box=new Float32Array(n*12);this.kid=new Int32Array(n*4);this.nodes=0;const BINS=12,ids=this.ids;
    const make=(from,to)=>{
      const me=this.nodes++,b=[1e9,1e9,1e9,-1e9,-1e9,-1e9],cb=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let i=from;i<to;i++){const t=ids[i]*3;for(let k=0;k<3;k++){b[k]=Math.min(b[k],lo[t+k]);b[k+3]=Math.max(b[k+3],hi[t+k]);cb[k]=Math.min(cb[k],c[t+k]);cb[k+3]=Math.max(cb[k+3],c[t+k])}}this.box.set(b,me*6);
      const leaf=()=>{this.kid[me*2]=-(from+1);this.kid[me*2+1]=to-from;return me};if(to-from<=4)return leaf();
      let best=1e30,ax=-1,cut=0;for(let k=0;k<3;k++){const w=cb[k+3]-cb[k];if(w<1e-6)continue;const cnt=new Uint32Array(BINS),bb=Array.from({length:BINS},()=>[1e9,1e9,1e9,-1e9,-1e9,-1e9]);
        for(let i=from;i<to;i++){const t=ids[i]*3,q=Math.min(BINS-1,Math.floor((c[t+k]-cb[k])/w*BINS));cnt[q]++;const e=bb[q];for(let j=0;j<3;j++){e[j]=Math.min(e[j],lo[t+j]);e[j+3]=Math.max(e[j+3],hi[t+j])}}
        const area=e=>{const x=e[3]-e[0],y=e[4]-e[1],z=e[5]-e[2];return x<0?0:x*y+y*z+z*x},grow=(e,f)=>{for(let j=0;j<3;j++){e[j]=Math.min(e[j],f[j]);e[j+3]=Math.max(e[j+3],f[j+3])}},R=[];let e=[1e9,1e9,1e9,-1e9,-1e9,-1e9],q=0;for(let i=BINS-1;i>0;i--){grow(e,bb[i]);q+=cnt[i];R[i]=[area(e),q]}e=[1e9,1e9,1e9,-1e9,-1e9,-1e9];q=0;
        for(let i=0;i<BINS-1;i++){grow(e,bb[i]);q+=cnt[i];const v=area(e)*q+R[i+1][0]*R[i+1][1];if(q&&R[i+1][1]&&v<best){best=v;ax=k;cut=cb[k]+w*(i+1)/BINS}}}
      if(ax<0)return leaf();let i=from,j=to-1;while(i<=j){if(c[ids[i]*3+ax]<cut)i++;else{const t=ids[i];ids[i]=ids[j];ids[j]=t;j--}}if(i===from||i===to)return leaf();
      const a=make(from,i),d=make(i,to);this.kid[me*2]=a;this.kid[me*2+1]=d;return me;
    };make(0,n);this.stack=new Int32Array(128);
    // each triangle as a corner and two sides, next to each other in memory
    const E=this.E=new Float32Array(n*9);for(let i=0;i<n;i++){const t=ids[i]*3,a=T[t]*3,b=T[t+1]*3,d=T[t+2]*3;for(let k=0;k<3;k++){E[i*9+k]=P[a+k];E[i*9+3+k]=P[b+k]-P[a+k];E[i*9+6+k]=P[d+k]-P[a+k]}}this.u=this.v=0;this.t=0;
  }
  // The nearest triangle on the way (its number), or −1. any: the first one found is enough.
  hit(ox,oy,oz,dx,dy,dz,far,any=false){
    const {box,kid,stack,E}=this,ix=1/dx,iy=1/dy,iz=1/dz;let sp=0,best=-1;stack[sp++]=0;
    while(sp){
      const n=stack[--sp],b=n*6;let a=(box[b]-ox)*ix,c=(box[b+3]-ox)*ix,t0=a<c?a:c,t1=a<c?c:a;a=(box[b+1]-oy)*iy;c=(box[b+4]-oy)*iy;t0=Math.max(t0,a<c?a:c);t1=Math.min(t1,a<c?c:a);a=(box[b+2]-oz)*iz;c=(box[b+5]-oz)*iz;t0=Math.max(t0,a<c?a:c);t1=Math.min(t1,a<c?c:a);if(!(t1>=t0&&t1>0&&t0<far))continue;
      const k=kid[n*2];if(k>=0&&!(k===0&&n===0)){stack[sp++]=kid[n*2+1];stack[sp++]=k;continue}
      for(let i=-k-1,e=i+kid[n*2+1];i<e;i++){
        const q=i*9,e1x=E[q+3],e1y=E[q+4],e1z=E[q+5],e2x=E[q+6],e2y=E[q+7],e2z=E[q+8],px=dy*e2z-dz*e2y,py=dz*e2x-dx*e2z,pz=dx*e2y-dy*e2x,det=e1x*px+e1y*py+e1z*pz;if(det>-1e-12&&det<1e-12)continue;
        const f=1/det,tx=ox-E[q],ty=oy-E[q+1],tz=oz-E[q+2],u=(tx*px+ty*py+tz*pz)*f;if(u<0||u>1)continue;const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,v=(dx*qx+dy*qy+dz*qz)*f;if(v<0||u+v>1)continue;const t=(e2x*qx+e2y*qy+e2z*qz)*f;
        if(t>1e-4&&t<far){far=t;best=this.ids[i];this.u=u;this.v=v;this.t=t;this.back=det<0;if(any)return best}
      }
    }
    return best;
  }
}

const eps=.0025;
// Everything a helper needs to know about a room. Each helper builds it for itself, so only the light is shared.
async function prepare(id){
  const {Mesh}=await load('mesh.js'),{tableMesh,LAMP}=await load('model.js'),{random}=await load('math.js'),{room}=await load('rooms/'+id+'.js');
  const L=room.look||{},main=new Mesh();room.build(main);const top=new Mesh();if(room.top)room.top(top);const table=tableMesh(room.style),shade=new Mesh();if(room.shade)room.shade(shade);
  const list=[main,top,table,shade],start=[];let V=0,N=0;for(const m of list){start.push(V);V+=m.count;N+=m.tri.length/3}
  const P=new Float32Array(V*3),Nn=new Float32Array(V*3),A=new Float32Array(V*3),G=new Float32Array(V*3),T=new Uint32Array(N*3),solid=[];let tk=0;
  list.forEach((m,q)=>{const s=start[q];for(let i=0;i<m.count;i++){const o=(s+i)*3;for(let k=0;k<3;k++){P[o+k]=m.pos[i*3+k];Nn[o+k]=m.nor[i*3+k];const c=lin(m.col[i*4+k])*(m.mat[i*4+2]===255?.45:1),g=m.col[i*4+3]/255*4,metal=m.mat[i*4+1]/255;A[o+k]=Math.min(.92,c*(1-metal*.45));G[o+k]=Math.min(4,c*g)*(room.shine??1)}}for(const t of m.tri)T[tk++]=t+s;for(let t=0;t<m.tri.length;t+=3)if(!m.thin||!m.thin.has(m.tri[t]))solid.push(m.tri[t]+s,m.tri[t+1]+s,m.tri[t+2]+s)});
  // Every place looks around from a little inside of its triangles, so corners do not peek through the neighboring wall
  const O=new Float32Array(V*3);{const s=new Float32Array(V*4);for(let t=0;t<N*3;t+=3){const c=[0,1,2].map(k=>(P[T[t]*3+k]+P[T[t+1]*3+k]+P[T[t+2]*3+k])/3);for(let j=0;j<3;j++){const o=T[t+j]*4;s[o]+=c[0];s[o+1]+=c[1];s[o+2]+=c[2];s[o+3]++}}for(let i=0;i<V;i++){const d=[0,1,2].map(k=>s[i*4+3]?s[i*4+k]/s[i*4+3]-P[i*3+k]:0),l=Math.hypot(...d),k=l>1e-6?Math.min(.012,l*.3)/l:0;for(let j=0;j<3;j++)O[i*3+j]=P[i*3+j]+Nn[i*3+j]*eps+d[j]*k}}
  const lamp=L.lamp||[1,.86,.66],power=L.power??1,rnd=random(4242),lights=[],pt=[];
  // the lamp over the table as a field of points; its strength is set so that the middle of the cloth gets exactly 1
  {let sum=0;const nx=8,nz=2;for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=((i+.5)/nx*2-1)*LAMP.hx,z=((j+.5)/nz*2-1)*LAMP.hz,d2=x*x+z*z+LAMP.y**2;pt.push([x,LAMP.y,z]);sum+=LAMP.y**2/(d2*d2)}lights.push({pts:pt,n:[0,-1,0],c:lamp.map(v=>v*power/sum*nx*nz)})}
  // lights of the room: {p, r, c} a round one, c is its strength one meter away. n: it shines only to this side. wide: how sharp the cone is. to: end of a strip
  for(const l of room.lights||[]){const pts=[],k=l.to?10:6;for(let i=0;i<k;i++){const a=rnd()*6.283,b=rnd()*2-1,c=Math.sqrt(1-b*b),r=l.r||.05,t=l.to?(i+.5)/k:0,q=l.to?l.p.map((v,j)=>v+(l.to[j]-v)*t):l.p;pts.push([q[0]+Math.cos(a)*c*r,q[1]+b*r,q[2]+Math.sin(a)*c*r])}lights.push({...l,n:l.n&&l.n.map(v=>v/Math.hypot(...l.n)),pts})}
  const suns=(room.suns||[]).map(s=>{const k=Math.hypot(...s.d);return {d:s.d.map(v=>v/k),c:s.c,soft:s.soft||.02}}),count=start[3];       // the last mesh only throws shadows
  // equal places are worked out once
  const same=new Map(),who=new Int32Array(count);for(let i=0;i<count;i++){const o=i*3,k=`${Math.round(P[o]*500)},${Math.round(P[o+1]*500)},${Math.round(P[o+2]*500)},${Math.round(Nn[o]*8)},${Math.round(Nn[o+1]*8)},${Math.round(Nn[o+2]*8)}`,s=same.get(k);if(s===undefined){same.set(k,i);who[i]=i}else who[i]=s}
  return {room,list,start,V,N,P,O,Nn,A,G,T:Uint32Array.from(solid),all:T,lights,suns,count,who,random,air:room.air||(()=>[0,0,0])};
}
function straight(r,tree,i,out){                                         // light that comes straight from the lamps
  const {O,Nn}=r,o=i*3,nx=Nn[o],ny=Nn[o+1],nz=Nn[o+2],x=O[o],y=O[o+1],z=O[o+2],rnd=r.random(i*31+7);let a=0,g=0,b=0;
  for(const l of r.lights){let e=0;for(const p of l.pts){let dx=p[0]-x,dy=p[1]-y,dz=p[2]-z;const d2=dx*dx+dy*dy+dz*dz,d=Math.sqrt(d2);dx/=d;dy/=d;dz/=d;let c=dx*nx+dy*ny+dz*nz;if(c<=0)continue;if(l.n){const k=-(dx*l.n[0]+dy*l.n[1]+dz*l.n[2]);if(k<=0)continue;c*=l.wide?Math.pow(k,l.wide):k}if(c/d2<2e-4)continue;if(tree.hit(x,y,z,dx,dy,dz,d-.06,true)<0)e+=c/Math.max(d2,.01)}e/=l.pts.length;a+=e*l.c[0];g+=e*l.c[1];b+=e*l.c[2]}
  for(const s of r.suns){let e=0;const n=10;for(let k=0;k<n;k++){const dx=s.d[0]+(rnd()-.5)*s.soft*2,dy=s.d[1]+(rnd()-.5)*s.soft*2,dz=s.d[2]+(rnd()-.5)*s.soft*2,c=dx*nx+dy*ny+dz*nz;if(c>0&&tree.hit(x,y,z,dx,dy,dz,200,true)<0)e+=c}e/=n;a+=e*s.c[0];g+=e*s.c[1];b+=e*s.c[2]}
  out[o]=a;out[o+1]=g;out[o+2]=b;
}
function around(r,tree,i,rays,turn,now,direct,next,bad){                 // and light that was thrown back by something
  const {O,Nn,A,G,T,air}=r,o=i*3,nx=Nn[o],ny=Nn[o+1],nz=Nn[o+2],x=O[o],y=O[o+1],z=O[o+2],rnd=r.random(i*17+turn*7919);let ux=Math.abs(nx)<.8?1:0,uy=ux?0:1,uz=0;{const d=ux*nx+uy*ny;ux-=nx*d;uy-=ny*d;uz-=nz*d;const l=Math.hypot(ux,uy,uz);ux/=l;uy/=l;uz/=l}
  const vx=ny*uz-nz*uy,vy=nz*ux-nx*uz,vz=nx*uy-ny*ux,r1=rnd(),r2=rnd(),sum=[0,0,0];let back=0;
  for(let k=0;k<rays;k++){
    const a=((k*.7548776662+r1)%1)*6.2831853,q=(k*.5698402910+r2)%1,s=Math.sqrt(q),c=Math.sqrt(1-q)+1e-4,cx=Math.cos(a)*s,cy=Math.sin(a)*s,dx=ux*cx+vx*cy+nx*c,dy=uy*cx+vy*cy+ny*c,dz=uz*cx+vz*cy+nz*c,h=tree.hit(x,y,z,dx,dy,dz,300);
    if(h<0){const e=air([dx,dy,dz],[x,y,z]);sum[0]+=e[0];sum[1]+=e[1];sum[2]+=e[2];continue}if(tree.back){back++;continue}const u=tree.u,v=tree.v,w=1-u-v,i0=T[h*3]*3,i1=T[h*3+1]*3,i2=T[h*3+2]*3;
    for(let j=0;j<3;j++)sum[j]+=w*(A[i0+j]*now[i0+j]+Math.min(2.2,G[i0+j]))+u*(A[i1+j]*now[i1+j]+Math.min(2.2,G[i1+j]))+v*(A[i2+j]*now[i2+j]+Math.min(2.2,G[i2+j]));
  }
  for(let j=0;j<3;j++)next[o+j]=direct[o+j]+sum[j]/rays;if(turn===0)bad[i]=back>rays*.4?1:0;
}
// One of the helpers. They take small portions, so nobody waits for the slowest.
async function helper(){
  const {id,shared}=workerData,r=await prepare(id),tree=new Tree(r.P,r.T),[direct,now,next]=['direct','now','next'].map(k=>new Float32Array(shared[k])),bad=new Uint8Array(shared.bad),turnOf=new Int32Array(shared.ticket),PART=64;
  parentPort.on('message',m=>{if(m.end){process.exit(0)}for(;;){const from=Atomics.add(turnOf,0,PART);if(from>=r.count)break;for(let i=from;i<Math.min(r.count,from+PART);i++){if(r.who[i]!==i)continue;if(m.turn<0)straight(r,tree,i,direct);else around(r,tree,i,m.rays,m.turn,now,direct,next,bad)}}parentPort.postMessage('done')});parentPort.postMessage('done');
}
async function bake(id){
  const file=path.join(SRC,'light',id+'.js');fs.mkdirSync(path.dirname(file),{recursive:true});if(!fs.existsSync(file))fs.writeFileSync(file,'export const light=null;\n');
  const t0=Date.now(),r=await prepare(id),{V,N,Nn,all:T,who,count,list,start}=r,shared={};for(const k of ['direct','now','next'])shared[k]=new SharedArrayBuffer(V*12);shared.bad=new SharedArrayBuffer(V);shared.ticket=new SharedArrayBuffer(4);
  const [direct,now,next]=['direct','now','next'].map(k=>new Float32Array(shared[k])),bad=new Uint8Array(shared.bad),ticket=new Int32Array(shared.ticket),team=Array.from({length:Math.max(1,Math.min(8,(os.availableParallelism?os.availableParallelism():4)-4))},()=>new Worker(__filename,{workerData:{id,shared}}));
  const everyone=send=>Promise.all(team.map(w=>new Promise((yes,no)=>{w.once('message',yes);w.once('error',no);if(send)w.postMessage(send)}))),twins=a=>{for(let i=0;i<count;i++)if(who[i]!==i)a.copyWithin(i*3,who[i]*3,who[i]*3+3)};
  await everyone(null);await everyone({turn:-1});twins(direct);now.set(direct);const t1=Date.now(),near=Array.from({length:count},()=>[]);for(let t=0;t<N;t++){const a=T[t*3],b=T[t*3+1],c=T[t*3+2];if(a<count&&b<count&&c<count){near[a].push(b,c);near[b].push(a,c);near[c].push(a,b)}}
  for(let turn=0;turn<TURNS;turn++){
    ticket[0]=0;await everyone({turn,rays:turn===2?Math.round(RAYS*.6):RAYS});twins(next);for(let i=0;i<count;i++)if(who[i]!==i)bad[i]=bad[who[i]];
    // places inside of other things get the light of their neighbors, so no dark spots leak out; then one pass of smoothing along flat pieces
    for(let pass=0;pass<6;pass++){let left=0;const was=bad.slice();for(let i=0;i<count;i++)if(was[i]){let n=0,s=[0,0,0];for(const j of near[i])if(!was[j]){n++;for(let k=0;k<3;k++)s[k]+=next[j*3+k]}if(n){for(let k=0;k<3;k++)next[i*3+k]=s[k]/n;if(pass<5)bad[i]=0}else left++}if(!left)break}
    for(let i=0;i<count;i++){let w=2;const s=[next[i*3]*2,next[i*3+1]*2,next[i*3+2]*2];for(const j of near[i]){const d=Nn[i*3]*Nn[j*3]+Nn[i*3+1]*Nn[j*3+1]+Nn[i*3+2]*Nn[j*3+2];if(d>.97){w+=.35;for(let k=0;k<3;k++)s[k]+=next[j*3+k]*.35}}for(let k=0;k<3;k++)now[i*3+k]=s[k]/w}
  }
  for(const w of team)w.postMessage({end:true});
  const pack=q=>{const m=list[q],s=start[q],b=Buffer.alloc(m.count*3);for(let i=0;i<m.count*3;i++)b[i]=Math.min(255,Math.round(Math.sqrt(Math.min(4,Math.max(0,now[s*3+i]))/4)*255));return b.toString('base64')};
  fs.writeFileSync(file,`// The light of this room, worked out by bake.cjs. Do not change it by hand.\nexport const light={room:'${pack(0)}',top:${r.room.top?`'${pack(1)}'`:'null'},table:'${pack(2)}'};\n`);
  let sum=0;for(let i=0;i<list[0].count*3;i++)sum+=now[i];console.log(`${id}: ${list[0].count}+${list[1].count}+${list[2].count} corners, ${N} triangles, average light ${(sum/list[0].count/3).toFixed(3)}, ${((t1-t0)/1000).toFixed(1)} + ${((Date.now()-t1)/1000).toFixed(1)} s`);
}
module.exports={bake};
if(!isMainThread)helper();
else if(require.main===module)(async()=>{const all=fs.readdirSync(path.join(SRC,'rooms')).filter(f=>f.endsWith('.js')).map(f=>f.slice(0,-3)),want=process.argv.slice(2);for(const id of want.length?want:all)await bake(id)})().catch(e=>{console.error(e);process.exitCode=1});
