// Joints, bones and footsteps. Every pose is worked out fresh from the time alone, nothing is remembered from the picture before.
// So a show can run forward and backward, stand still, or be skipped, and always looks the same.
import {Q,add,sub,mul,dot,cross,unit,size,clamp,mix,blend,ease,part} from '../math.js';

const back=q=>[-q[0],-q[1],-q[2],q[3]];
// The turn of something whose x axis points along d while its y axis points roughly along s
export function axes(d,s){
  const x=unit(d),z=unit(cross(x,s)),y=cross(z,x),t=x[0]+y[1]+z[2];let k;
  if(t>0){k=Math.sqrt(t+1)*2;return [(y[2]-z[1])/k,(z[0]-x[2])/k,(x[1]-y[0])/k,.25*k]}
  if(x[0]>y[1]&&x[0]>z[2]){k=Math.sqrt(1+x[0]-y[1]-z[2])*2;return [.25*k,(y[0]+x[1])/k,(z[0]+x[2])/k,(y[2]-z[1])/k]}
  if(y[1]>z[2]){k=Math.sqrt(1+y[1]-x[0]-z[2])*2;return [(y[0]+x[1])/k,.25*k,(z[1]+y[2])/k,(z[0]-x[2])/k]}
  k=Math.sqrt(1+z[2]-x[0]-y[1])*2;return [(z[0]+x[2])/k,(z[1]+y[2])/k,.25*k,(x[1]-y[0])/k];
}
// The turn that brings direction d0 (with side s0) to d1 (with side s1)
export const aim=(d0,s0,d1,s1)=>Q.mul(axes(d1,s1),back(axes(d0,s0)));
export const yaw=a=>Q.axis(0,1,0,a),pitch=a=>Q.axis(0,0,1,a),roll=a=>Q.axis(1,0,0,a),turns=(...l)=>l.reduce((a,b)=>Q.mul(a,b));
// Two bones from a towards c: gives the joint between them and where the end really gets to. pole: the way the joint points
export function bend(a,c,l1,l2,pole){
  const d=sub(c,a),l=size(d),u=l>1e-6?mul(d,1/l):[0,-1,0],L=clamp(l,Math.abs(l1-l2)+.002,(l1+l2)*.9985),x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x)),p=unit(sub(pole,mul(u,dot(pole,u))));
  return [add(a,add(mul(u,x),mul(p,h))),add(a,mul(u,L)),l/L];
}
// A smooth line through values at certain times, without stopping at them: [[time, a, b, …], …]. What is left out counts as 0.
export function flow(keys,t){
  const n=keys.length,first=keys[0],last=keys[n-1];if(t<=first[0])return first.slice(1);if(t>=last[0])return last.slice(1);let i=1;while(keys[i][0]<t)i++;const a=keys[i-1],b=keys[i],z=keys[i-2],c=keys[i+1],d=b[0]-a[0],s=(t-a[0])/d,s2=s*s,s3=s2*s,o=[],len=Math.max(a.length,b.length),v=(r,k)=>r[k]||0;
  for(let k=1;k<len;k++){const A=v(a,k),B=v(b,k),m=(B-A)/d,m0=z?slope((A-v(z,k))/(a[0]-z[0]),m,a[0]-z[0],d):m,m1=c?slope(m,(v(c,k)-B)/(c[0]-b[0]),d,c[0]-b[0]):m;o.push((2*s3-3*s2+1)*A+(s3-2*s2+s)*d*m0+(3*s2-2*s3)*B+(s3-s2)*d*m1)}
  return o;
}
const slope=(a,b,da,db)=>a*b<=0?0:3*(da+db)/((2*db+da)/a+(db+2*da)/b);

// Bones in rest: where each joint is. The mesh is made in this pose; put() says where a bone is now.
export class Bones{
  constructor(rest){this.rest=rest;this.m=new Float32Array(rest.length*16);this.p=rest.map(r=>r.slice());this.q=rest.map(()=>[0,0,0,1])}
  // q: turn since the rest pose, p: where the joint is now, k: longer by this factor along the direction d
  put(i,q,p,k=1,d=null,s=1){
    const r=this.rest[i],o=this.m,n=i*16,[a,b,c,w]=q;this.p[i]=p;this.q[i]=q;const xx=1-2*(b*b+c*c),xy=2*(a*b+c*w),xz=2*(a*c-b*w),yx=2*(a*b-c*w),yy=1-2*(a*a+c*c),yz=2*(b*c+a*w),zx=2*(a*c+b*w),zy=2*(b*c-a*w),zz=1-2*(a*a+b*b);
    const M=[xx*s,xy*s,xz*s,yx*s,yy*s,yz*s,zx*s,zy*s,zz*s];if(d&&k!==1){const e=k-1;for(let col=0;col<3;col++)for(let row=0;row<3;row++){const v=(M[row]*d[0]+M[3+row]*d[1]+M[6+row]*d[2])*e*d[col];this.t[col*3+row]=M[col*3+row]+v}for(let j=0;j<9;j++)M[j]=this.t[j]}
    o[n]=M[0];o[n+1]=M[1];o[n+2]=M[2];o[n+3]=0;o[n+4]=M[3];o[n+5]=M[4];o[n+6]=M[5];o[n+7]=0;o[n+8]=M[6];o[n+9]=M[7];o[n+10]=M[8];o[n+11]=0;
    o[n+12]=p[0]-(M[0]*r[0]+M[3]*r[1]+M[6]*r[2]);o[n+13]=p[1]-(M[1]*r[0]+M[4]*r[1]+M[7]*r[2]);o[n+14]=p[2]-(M[2]*r[0]+M[5]*r[1]+M[8]*r[2]);o[n+15]=1;return p;
  }
  // A place that belongs to bone i, given as a place in rest
  on(i,v){return add(this.p[i],Q.spin(this.q[i],sub(v,this.rest[i])))}
}
Bones.prototype.t=new Array(9);

// ── footsteps ──
// steps: [{from, to, p: [x, y, z]} stands there, or {at, rel: [x, y, z]} held relative to the body, …] in order of time.
// body(v): a place relative to the body, now. Gives {p, down: 0…1 how far through its time on the ground, or -1, air: 0…1 in the air}
export function foot(steps,t,body,high=.12){
  const place=s=>s.p||body(s.rel),from=s=>s.from??s.at,to=s=>s.to??s.at,n=steps.length;
  if(t<=from(steps[0]))return {p:place(steps[0]),down:-1,air:1,k:-1};
  for(let i=0;i<n;i++){
    const s=steps[i];if(t<=to(s)&&t>=from(s)&&s.p)return {p:s.p,down:part(from(s),to(s),t),air:0,k:i};const e=steps[i+1];if(!e)return {p:place(s),down:-1,air:1,k:i};
    if(t<from(e)){const u=part(to(s),from(e),t),w=ease.both(u),p=blend(place(s),place(e),w),h=(e.high??high)*Math.sin(Math.PI*Math.min(1,u*1.05));p[1]+=h;return {p,down:-1,air:u,k:i,last:!!s.p,next:!!e.p}}
  }
  return {p:place(steps[n-1]),down:-1,air:1,k:n-1};
}
export {back};
