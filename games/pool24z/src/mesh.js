// Shapes made from simple parts: boxes, turned parts, tubes, sheets. Works without a browser, so the light of the rooms can be
// worked out beforehand with exactly the same corners in the same order.
import {Q,TAU,clamp,cross,dot,sub,unit,size,mix} from './math.js';

// Drawn surfaces and how many meters one repeat covers. The pictures are made in paint.js, in this order.
export const LAYERS={plain:1,wood:1.1,planks:2,brick:1.2,concrete:2.4,tile:.9,brushed:.5,leather:.5,velvet:.35,plaster:2,stone:2.4,ribs:.8,plate:.6,windows:12,carbon:.09,marble:1.4,rust:1.6,carpet:1.2};
const NAMES=Object.keys(LAYERS),SIGN=255;
export const layerOf=name=>name==='sign'?SIGN:Math.max(0,NAMES.indexOf(name));
export const hex=c=>{if(typeof c!=='string')return c;const n=parseInt(c.slice(1),16);return [n>>16&255,n>>8&255,n&255]};
export const LAYOUT=[[0,3,'float'],[1,4,'byte',true],[2,4,'ubyte',true],[3,4,'ubyte'],[4,2,'float'],[5,4,'ubyte',true]],BYTES=36;

export class Mesh{
  constructor({cut=.7}={}){
    this.pos=[];this.nor=[];this.col=[];this.mat=[];this.uv=[];this.tri=[];this.bones=null;this.cut=cut;this.stack=[];
    this.q=[0,0,0,1];this.t=[0,0,0];this.s=[1,1,1];this.now={c:[200,200,200],g:0,r:.7,m:0,t:0,w:1,f:0,b:0};
  }
  get count(){return this.pos.length/3}
  // Where the next parts go
  move(x,y,z){const p=Q.spin(this.q,[x*this.s[0],y*this.s[1],z*this.s[2]]);this.t=[this.t[0]+p[0],this.t[1]+p[1],this.t[2]+p[2]];return this}
  turn(x,y,z){this.q=Q.mul(this.q,Q.euler(x,y,z));return this}
  scale(x,y=x,z=x){this.s=[this.s[0]*x,this.s[1]*y,this.s[2]*z];return this}
  in(fn,x=0,y=0,z=0,rx=0,ry=0,rz=0){this.stack.push([this.q,this.t,this.s,this.now]);this.now={...this.now};if(x||y||z)this.move(x,y,z);if(rx||ry||rz)this.turn(rx,ry,rz);fn(this);[this.q,this.t,this.s,this.now]=this.stack.pop();return this}
  // Something of a room that can stand between the camera and the table: a lamp on a cord, a column. It stays a part of the shape, but
  // the painter knows which triangles it is and lets it fade away when it is in the way. more: places of movable things that hang on it
  loose(fn,name='',more=[]){const from=this.tri.length,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];let i=this.pos.length;fn(this);for(;i<this.pos.length;i++){const k=i%3,v=this.pos[i];if(v<lo[k])lo[k]=v;if(v>hi[k])hi[k]=v}for(const p of more)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],p[k]);hi[k]=Math.max(hi[k],p[k])}(this.parts||(this.parts=[])).push({name,from,count:this.tri.length-from,lo,hi});return this}
  // What the next parts are made of. c color, t surface, r roughness, m metal, g glow (0 to 4), f glow group, w size of the surface pattern, b bone. thin: throws no shadow when the light is worked out, for paint on a wall
  use(c,o={}){const n=this.now={...this.now,g:0,m:0,r:.7,t:0,w:1,f:0,thin:0,...o,c:hex(c)};if(typeof n.t==='string')n.t=layerOf(n.t);return this}
  vert(x,y,z,nx,ny,nz,u=0,v=0){
    const s=this.s,p=Q.spin(this.q,[x*s[0],y*s[1],z*s[2]]),n=unit(Q.spin(this.q,[nx/s[0],ny/s[1],nz/s[2]])),o=this.now,k=o.t===SIGN?1:1/(LAYERS[NAMES[o.t]]*o.w);
    this.pos.push(p[0]+this.t[0],p[1]+this.t[1],p[2]+this.t[2]);this.nor.push(n[0],n[1],n[2]);this.col.push(o.c[0],o.c[1],o.c[2],clamp(o.g/4*255,0,255));
    this.mat.push(clamp(o.r,0,1)*255,clamp(o.m,0,1)*255,o.t,o.f);this.uv.push(u*k,v*k);if(this.bones)this.bones.push(o.b);if(o.thin)(this.thin||(this.thin=new Set())).add(this.count-1);return this.count-1;
  }
  face(a,b,c){const flip=this.s[0]*this.s[1]*this.s[2]<0;if(flip)this.tri.push(a,c,b);else this.tri.push(a,b,c)}
  // A flat four-sided piece, corners counterclockwise seen from the front. uv: a place on the sign sheet [u0,v0,u1,v1], or meters.
  quad(a,b,c,d,{uv=null,cut=this.cut,n=null,turn=false}={}){
    const e1=sub(b,a),e2=sub(d,a),lu=Math.max(size(e1),size(sub(c,d))),lv=Math.max(size(e2),size(sub(c,b))),nn=n||unit(cross(size(e1)>1e-9?e1:sub(c,d),size(e2)>1e-9?e2:sub(c,b)));
    const S=Math.max(...this.s.map(Math.abs)),nu=Math.max(1,Math.ceil(lu*S/cut-1e-6)),nv=Math.max(1,Math.ceil(lv*S/cut-1e-6)),at=this.count;
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      const s=i/nu,t=j/nv,p=[0,1,2].map(k=>mix(mix(a[k],b[k],s),mix(d[k],c[k],s),t));
      const U=uv?mix(uv[0],uv[2],s):s*lu*S,V=uv?mix(uv[3],uv[1],t):t*lv*S;this.vert(p[0],p[1],p[2],nn[0],nn[1],nn[2],turn?V:U,turn?U:V);
    }
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const k=at+j*(nu+1)+i;this.face(k,k+1,k+nu+2);this.face(k,k+nu+2,k+nu+1)}
    return this;
  }
  // x, z: the middle. y: the underside. skip: sides that nobody sees, for example '-y'
  box(x,y,z,w,h,d,{bevel=0,skip='',uv=null,cut,turn=false}={}){
    const a=x-w/2,b=x+w/2,c=y,e=y+h,f=z-d/2,g=z+d/2,k=Math.min(bevel,w/2.01,h/2.01,d/2.01),o=(face,extra)=>({cut:cut||this.cut,turn,uv:uv&&uv[face],...extra}),no=s=>skip.includes(s);
    if(!no('+z'))this.quad([a+k,c+k,g],[b-k,c+k,g],[b-k,e-k,g],[a+k,e-k,g],o('+z'));
    if(!no('-z'))this.quad([b-k,c+k,f],[a+k,c+k,f],[a+k,e-k,f],[b-k,e-k,f],o('-z'));
    if(!no('+x'))this.quad([b,c+k,g-k],[b,c+k,f+k],[b,e-k,f+k],[b,e-k,g-k],o('+x'));
    if(!no('-x'))this.quad([a,c+k,f+k],[a,c+k,g-k],[a,e-k,g-k],[a,e-k,f+k],o('-x'));
    if(!no('+y'))this.quad([a+k,e,g-k],[b-k,e,g-k],[b-k,e,f+k],[a+k,e,f+k],o('+y'));
    if(!no('-y'))this.quad([a+k,c,f+k],[b-k,c,f+k],[b-k,c,g-k],[a+k,c,g-k],o('-y'));
    if(k>0){
      const r=Math.SQRT1_2,E=(p,q,s,t,n)=>this.quad(p,q,s,t,{n,cut:9});
      for(const [sx,X] of [[1,b],[-1,a]])for(const [sz,Z] of [[1,g],[-1,f]]){const p=[X-sx*k,c+k,Z],q=[X,c+k,Z-sz*k],s=[X,e-k,Z-sz*k],t=[X-sx*k,e-k,Z],n=[sx*r,0,sz*r];sx*sz>0?E(p,q,s,t,n):E(q,p,t,s,n)}
      for(const [sy,Y] of [[1,e],[-1,c]]){
        if(no(sy>0?'+y':'-y'))continue;
        for(const [sz,Z] of [[1,g],[-1,f]]){const p=[a+k,Y-sy*k,Z],q=[b-k,Y-sy*k,Z],s=[b-k,Y,Z-sz*k],t=[a+k,Y,Z-sz*k],n=[0,sy*r,sz*r];sy*sz>0?E(p,q,s,t,n):E(q,p,t,s,n)}
        for(const [sx,X] of [[1,b],[-1,a]]){const p=[X,Y-sy*k,g-k],q=[X,Y-sy*k,f+k],s=[X-sx*k,Y,f+k],t=[X-sx*k,Y,g-k],n=[sx*r,sy*r,0];sy*sx>0?E(p,q,s,t,n):E(q,p,t,s,n)}
        for(const [sx,X] of [[1,b],[-1,a]])for(const [sz,Z] of [[1,g],[-1,f]]){const n=[sx*.577,sy*.577,sz*.577],i=this.vert(X,Y-sy*k,Z-sz*k,...n),j=this.vert(X-sx*k,Y,Z-sz*k,...n),l=this.vert(X-sx*k,Y-sy*k,Z,...n);sx*sy*sz>0?this.face(i,j,l):this.face(i,l,j)}
      }
    }
    return this;
  }
  // Turned around the y axis: outline [[radius, height], …] from bottom to top, outside. Corners stay sharp above 40 degrees.
  lathe(outline,{sides=20,from=0,arc=TAU,sharp=.77,wave=null}={}){
    const seg=[];for(let i=0;i+1<outline.length;i++){const [r1,y1]=outline[i],[r2,y2]=outline[i+1],l=Math.hypot(r2-r1,y2-y1)||1;seg.push([(y2-y1)/l,-(r2-r1)/l,l])}
    let along=0;const rows=[];
    seg.forEach((s,i)=>{
      const p=seg[i-1],q=seg[i+1],soft=(a,b)=>a&&b&&a[0]*b[0]+a[1]*b[1]>sharp?unit([a[0]+b[0],a[1]+b[1],0]):null,n0=soft(p,s)||s,n1=soft(s,q)||s;
      rows.push([outline[i],n0,along]);along+=s[2];rows.push([outline[i+1],n1,along]);
    });
    const at=this.count,n=sides+1;
    for(const [[r,y],nn,l] of rows)for(let k=0;k<n;k++){const a=from+arc*k/sides,c=Math.cos(a),s=Math.sin(a),R=wave?r*wave(a,y):r;this.vert(R*c,y,R*s,nn[0]*c,nn[1],nn[0]*s,arc*k/sides*Math.max(r,.05),l)}
    for(let i=0;i<rows.length;i+=2)for(let k=0;k<sides;k++){const a=at+i*n+k,b=a+1,c=a+n,d=c+1;if(rows[i][0][0]>1e-6)this.face(a,c,b);if(rows[i+1][0][0]>1e-6)this.face(b,c,d)}
    return this;
  }
  // A round bar between two points
  rod(a,b,r1,r2=r1,{sides=12,caps=true}={}){
    const d=sub(b,a),l=size(d);if(l<1e-6)return this;return this.in(()=>{this.q=Q.mul(this.q,Q.between([0,1,0],d));this.lathe([...(caps?[[0,0]]:[]),[r1,0],[r2,l],...(caps?[[0,l]]:[])],{sides})},a[0],a[1],a[2]);
  }
  ball(x,y,z,rx,ry=rx,rz=rx,{sides=16,rows=Math.max(4,Math.round(sides*.6)),from=0,to=1}={}){
    return this.in(()=>{this.scale(rx,ry,rz);const o=[];for(let i=0;i<=rows;i++){const a=Math.PI*mix(from,to,i/rows);o.push([Math.max(0,Math.sin(a)),-Math.cos(a)])}this.lathe(o,{sides,sharp:-1})},x,y,z);
  }
  // A round tube along points. radius: a number or one for each point.
  tube(points,radius,{sides=10,caps=true,closed=false,flat=1}={}){
    const n=points.length,R=i=>Array.isArray(radius)?radius[i]:radius,dir=points.map((p,i)=>{const a=points[closed?(i-1+n)%n:Math.max(0,i-1)],b=points[closed?(i+1)%n:Math.min(n-1,i+1)];return unit(sub(b,a))});
    let u=unit(cross(dir[0],Math.abs(dir[0][1])<.9?[0,1,0]:[1,0,0])),along=0;const at=this.count,N=sides+1,total=closed?n+1:n;
    for(let k=0;k<total;k++){
      const i=k%n,d=dir[i];if(k){along+=size(sub(points[i],points[(k-1)%n]));u=unit(sub(u,[d[0]*dot(u,d),d[1]*dot(u,d),d[2]*dot(u,d)]))}
      const v=cross(d,u),r=R(i);for(let s=0;s<N;s++){const a=TAU*s/sides,c=Math.cos(a),e=Math.sin(a)*flat,x=u[0]*c+v[0]*e,y=u[1]*c+v[1]*e,z=u[2]*c+v[2]*e;this.vert(points[i][0]+x*r,points[i][1]+y*r,points[i][2]+z*r,x,y,z,a*r,along)}
    }
    for(let k=0;k<total-1;k++)for(let s=0;s<sides;s++){const a=at+k*N+s,b=a+1,c=a+N,d=c+1;this.face(a,b,c);this.face(b,d,c)}
    if(caps&&!closed)for(const [k,sg] of [[0,-1],[n-1,1]]){const d=dir[k],c=this.vert(...points[k],d[0]*sg,d[1]*sg,d[2]*sg),first=this.count;for(let s=0;s<N;s++){const i=(at+k*N+s)*3;const l=this.pos.slice(i,i+3);this.pos.push(...l);this.nor.push(...this.nor.slice(c*3,c*3+3));this.col.push(...this.col.slice(c*4,c*4+4));this.mat.push(...this.mat.slice(c*4,c*4+4));this.uv.push(0,0);if(this.bones)this.bones.push(this.now.b)}
      for(let s=0;s<sides;s++)sg>0?this.tri.push(c,first+s,first+s+1):this.tri.push(c,first+s+1,first+s)}
    return this;
  }
  ring(x,y,z,R,r,{sides=24,tube=8,from=0,arc=TAU,rx=0,ry=0,rz=0}={}){const p=[],n=arc>=TAU-1e-6?sides:sides+1;for(let i=0;i<n;i++){const a=from+arc*i/sides;p.push([Math.cos(a)*R,0,Math.sin(a)*R])}return this.in(()=>this.tube(p,r,{sides:tube,closed:arc>=TAU-1e-6}),x,y,z,rx,ry,rz)}
  // A flat outline [[x,z],…] seen from above, pulled up from y0 to y1. Clockwise or not does not matter.
  prism(outline,y0,y1,{top=true,bottom=false,sides=true,smooth=false}={}){
    let p=outline;if(area(p)<0)p=p.slice().reverse();                       // with z down the page, a positive area runs clockwise seen from above
    const n=p.length;
    if(sides){let u=0;for(let i=0;i<n;i++){const [ax,az]=p[i],[bx,bz]=p[(i+1)%n],l=Math.hypot(bx-ax,bz-az);if(l<1e-7)continue;
      if(smooth){const N=(i0)=>{const a=p[(i0-1+n)%n],b=p[(i0+1)%n],d=[b[0]-a[0],b[1]-a[1]],q=Math.hypot(...d)||1;return [d[1]/q,0,-d[0]/q]},n0=N(i),n1=N((i+1)%n),k=this.vert(ax,y0,az,...n0,u,y0);this.vert(bx,y0,bz,...n1,u+l,y0);this.vert(bx,y1,bz,...n1,u+l,y1);this.vert(ax,y1,az,...n0,u,y1);this.face(k,k+2,k+1);this.face(k,k+3,k+2)}
      else this.quad([bx,y0,bz],[ax,y0,az],[ax,y1,az],[bx,y1,bz]);u+=l}}
    const cap=(y,up)=>{const at=this.count;for(const [x,z] of p)this.vert(x,y,z,0,up,0,x,z);for(const [a,b,c] of ears(p))up>0?this.face(at+a,at+c,at+b):this.face(at+a,at+b,at+c)};
    if(top)cap(y1,1);if(bottom)cap(y0,-1);return this;
  }
  // Like prism, with a beveled upper edge: table rails, castings, plates.
  slab(outline,y0,y1,bevel=.005,{bottom=false}={}){
    let p=outline;if(area(p)<0)p=p.slice().reverse();const n=p.length,dir=p.map((a,i)=>{const b=p[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[0]-a[0])/l,(b[1]-a[1])/l,l]});
    const inner=p.map((a,i)=>{const d0=dir[(i-1+n)%n],d1=dir[i],k=bevel/Math.max(.35,1+d0[0]*d1[0]+d0[1]*d1[1]);return [a[0]-(d0[1]+d1[1])*k,a[1]+(d0[0]+d1[0])*k]});
    const out=i=>[dir[i][1],-dir[i][0]],soft=(i,j)=>{const a=out(i),b=out(j);if(a[0]*b[0]+a[1]*b[1]<.8)return a;const s=[a[0]+b[0],a[1]+b[1]],l=Math.hypot(...s);return [s[0]/l,s[1]/l]},r=Math.SQRT1_2;let u=0;
    for(let i=0;i<n;i++){
      const j=(i+1)%n,a=p[i],b=p[j],c=inner[i],d=inner[j],na=soft(i,(i-1+n)%n),nb=soft(i,j),l=dir[i][2],parts=Math.max(1,Math.ceil(l/this.cut));if(l<1e-6)continue;
      for(let k=0;k<parts;k++){
        const s=k/parts,e=(k+1)/parts,A=[mix(a[0],b[0],s),mix(a[1],b[1],s)],B=[mix(a[0],b[0],e),mix(a[1],b[1],e)],C=[mix(c[0],d[0],s),mix(c[1],d[1],s)],D=[mix(c[0],d[0],e),mix(c[1],d[1],e)],N=q=>[mix(na[0],nb[0],q),mix(na[1],nb[1],q)],n0=N(s),n1=N(e),us=u+l*s,ue=u+l*e;
        const v=[[A,y0,n0,0,us],[B,y0,n1,0,ue],[B,y1-bevel,n1,0,ue],[A,y1-bevel,n0,0,us],[A,y1-bevel,n0,1,us],[B,y1-bevel,n1,1,ue],[D,y1,n1,1,ue],[C,y1,n0,1,us]].map(([q,y,m,up,w])=>this.vert(q[0],y,q[1],up?m[0]*r:m[0],up?r:0,up?m[1]*r:m[1],w,y));
        this.face(v[0],v[2],v[1]);this.face(v[0],v[3],v[2]);this.face(v[4],v[6],v[5]);this.face(v[4],v[7],v[6]);
      }
      u+=l;
    }
    const cap=(q,y,up)=>{const at=this.count;for(const [x,z] of q)this.vert(x,y,z,0,up,0,x,z);for(const [a,b,c] of ears(q))up>0?this.face(at+a,at+c,at+b):this.face(at+a,at+b,at+c)};
    cap(inner,y1,1);if(bottom)cap(p,y0,-1);return this;
  }
  // Any bent surface: at(u, v) gives a point for u and v from 0 to 1. It faces the way du × dv points.
  sheet(at,nu,nv,{both=false,uv=null,flip=false}={}){
    const start=this.count,e=1e-3,su=size(sub(at(1,.5),at(0,.5)))||1,sv=size(sub(at(.5,1),at(.5,0)))||1;
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      const u=i/nu,v=j/nv,p=at(u,v),a=at(Math.max(0,u-e),v),b=at(Math.min(1,u+e),v),c=at(u,Math.max(0,v-e)),d=at(u,Math.min(1,v+e));let n=unit(cross(sub(b,a),sub(d,c)));if(flip)n=[-n[0],-n[1],-n[2]];
      this.vert(p[0],p[1],p[2],n[0],n[1],n[2],uv?mix(uv[0],uv[2],u):u*su,uv?mix(uv[3],uv[1],v):v*sv);
    }
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const k=start+j*(nu+1)+i,l=k+nu+1;if(flip){this.face(k,l+1,k+1);this.face(k,l,l+1)}else{this.face(k,k+1,l+1);this.face(k,l+1,l)}}
    if(both)return this.sheet(at,nu,nv,{uv,flip:!flip});return this;
  }
  add(o){const k=this.count;for(const a of ['pos','nor','col','mat','uv'])for(const v of o[a])this[a].push(v);for(const i of o.tri)this.tri.push(i+k);return this}
  // Everything as one block of numbers for the graphics card. light: worked-out light, 3 bytes for each corner, or nothing.
  pack(light=null){
    const n=this.count,buf=new ArrayBuffer(n*BYTES),f=new Float32Array(buf),b=new Int8Array(buf),u=new Uint8Array(buf);
    for(let i=0;i<n;i++){
      const k=i*9,o=i*BYTES;f[k]=this.pos[i*3];f[k+1]=this.pos[i*3+1];f[k+2]=this.pos[i*3+2];
      for(let j=0;j<3;j++)b[o+12+j]=Math.round(clamp(this.nor[i*3+j],-1,1)*127);if(this.bones)b[o+15]=this.bones[i];
      for(let j=0;j<4;j++){u[o+16+j]=this.col[i*4+j];u[o+20+j]=this.mat[i*4+j]}f[k+6]=this.uv[i*2];f[k+7]=this.uv[i*2+1];
      for(let j=0;j<3;j++)u[o+32+j]=light?light[i*3+j]:128;u[o+35]=255;
    }
    return {layout:LAYOUT,data:new Uint8Array(buf),index:n<65536?new Uint16Array(this.tri):new Uint32Array(this.tri)};
  }
}
const area=p=>{let a=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];a+=p[i][0]*q[1]-q[0]*p[i][1]}return a/2};
// Cuts a flat outline into triangles
export function ears(p){
  const n=p.length,left=[...Array(n).keys()],out=[],sg=Math.sign(area(p))||1,turn=(a,b,c)=>((p[b][0]-p[a][0])*(p[c][1]-p[a][1])-(p[b][1]-p[a][1])*(p[c][0]-p[a][0]))*sg;
  let guard=n*n+10;
  while(left.length>3&&guard-->0){
    let cut=-1;
    for(let i=0;i<left.length;i++){
      const a=left[(i-1+left.length)%left.length],b=left[i],c=left[(i+1)%left.length];if(turn(a,b,c)<=1e-12)continue;
      let ok=true;for(const k of left){if(k===a||k===b||k===c)continue;if(turn(a,b,k)>-1e-12&&turn(b,c,k)>-1e-12&&turn(c,a,k)>-1e-12){const same=[a,b,c].some(q=>Math.hypot(p[q][0]-p[k][0],p[q][1]-p[k][1])<1e-9);if(!same){ok=false;break}}}
      if(ok){cut=i;out.push(sg>0?[a,b,c]:[a,c,b]);break}
    }
    if(cut<0)cut=left.findIndex((b,i)=>Math.abs(turn(left[(i-1+left.length)%left.length],b,left[(i+1)%left.length]))<1e-10);
    if(cut<0)break;left.splice(cut,1);
  }
  if(left.length===3)out.push(sg>0?[left[0],left[1],left[2]]:[left[0],left[2],left[1]]);
  return out;
}
export const circle=(r,n,x=0,z=0,from=0,arc=TAU)=>Array.from({length:arc>=TAU-1e-6?n:n+1},(_,i)=>{const a=from+arc*i/n;return [x+Math.cos(a)*r,z+Math.sin(a)*r]});
