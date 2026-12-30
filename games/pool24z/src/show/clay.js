// Clay: soft bodies made of simple lumps that melt into each other. The surface is found with a grid and pulled exactly onto the
// shape, and every corner learns which two bones it hangs on. Made when China Mode opens, so there is no model file to load.
import {clamp} from '../math.js';

// A lump: a stretched ball {c: middle, r: [x, y, z]} or a tapered bar {a, b, ra, rb}. bone: what moves it. k: how softly it melts in.
const prepare=l=>{const o={bone:l.bone,k:l.k??.04,cut:!!l.cut};if(l.c){o.ball=true;[o.x,o.y,o.z]=l.c;[o.rx,o.ry,o.rz]=Array.isArray(l.r)?l.r:[l.r,l.r,l.r];o.min=Math.min(o.rx,o.ry,o.rz);o.tilt=l.tilt||0;o.co=Math.cos(o.tilt);o.si=Math.sin(o.tilt)}
  else{[o.x,o.y,o.z]=l.a;o.dx=l.b[0]-l.a[0];o.dy=l.b[1]-l.a[1];o.dz=l.b[2]-l.a[2];o.ll=o.dx*o.dx+o.dy*o.dy+o.dz*o.dz||1e-9;o.ra=l.ra;o.rb=l.rb??l.ra;o.flat=l.flat||1}return o};
function lump(o,x,y,z){
  x-=o.x;y-=o.y;z-=o.z;
  if(o.ball){if(o.tilt){const t=x*o.co+y*o.si;y=y*o.co-x*o.si;x=t}const a=x/o.rx,b=y/o.ry,c=z/o.rz,k0=Math.sqrt(a*a+b*b+c*c);if(k0<1e-6)return -o.min;const p=a/o.rx,q=b/o.ry,s=c/o.rz;return k0*(k0-1)/Math.sqrt(p*p+q*q+s*s)}
  let h=(x*o.dx+y*o.dy+z*o.dz)/o.ll;h=h<0?0:h>1?1:h;x-=o.dx*h;y-=o.dy*h;z=(z-o.dz*h)*o.flat;return Math.sqrt(x*x+y*y+z*z)-(o.ra+(o.rb-o.ra)*h);
}
export class Clay{
  constructor(lumps){this.l=lumps.map(prepare)}
  // Distance to the surface: below 0 is inside
  at(x,y,z){let d=1e3;for(const o of this.l){const e=lump(o,x,y,z);if(o.cut){const h=Math.max(o.k-Math.abs(-e-d),0)/o.k;d=Math.max(d,-e)+h*h*o.k*.25;continue}if(e>d+o.k)continue;const h=Math.max(o.k-Math.abs(d-e),0)/o.k;d=(d<e?d:e)-h*h*o.k*.25}return d}
  slope(x,y,z,e=.003){const p=this.at(x+e,y-e,z-e),q=this.at(x-e,y-e,z+e),r=this.at(x-e,y+e,z-e),s=this.at(x+e,y+e,z+e),a=p-q-r+s,b=r+s-p-q,c=q+s-p-r,l=Math.sqrt(a*a+b*b+c*c)||1;return [a/l,b/l,c/l,l/(4*e)]}
  // The surface as corners and triangles. box: [[x0,y0,z0],[x1,y1,z1]], cell: how fine. Yields how far it is, 0 to 1.
  // The grid begins one cell outside the box, so that a shape that reaches its edge stays closed.
  *skin(box,cell){
    const a=box[0].map(v=>v-cell),b=box[1],B=4,n=[0,1,2].map(k=>Math.ceil((b[k]-a[k])/cell/B)*B+1),[X,Y,Z]=n,f=new Float32Array(X*Y*Z).fill(1),half=B*cell*.5,far=Math.sqrt(3)*half*1.15,reach=2*(far+cell*1.4)+.05,all=this.l,blocks=[];let time=performance.now();const slow=()=>{const n=performance.now();if(n-time<7)return false;time=n;return true};
    // Only blocks near the surface are looked at closely, and in each of them only the lumps that can be felt there
    for(let k=0;k<Z-1;k+=B)for(let j=0;j<Y-1;j+=B)for(let i=0;i<X-1;i+=B){
      const x=a[0]+i*cell+half,y=a[1]+j*cell+half,z=a[2]+k*cell+half,d=this.at(x,y,z),deep=Math.abs(d)>far;if(deep&&d>0)continue;
      if(!deep){this.l=all.filter(o=>lump(o,x,y,z)<(o.cut?reach:d+reach+o.k));blocks.push([i,j,k,this.l])}
      for(let c=k;c<=k+B;c++)for(let q=j;q<=j+B;q++)for(let p=i;p<=i+B;p++){const u=(c*Y+q)*X+p;if(deep){if(f[u]===1)f[u]=-1}else if(f[u]===1||f[u]===-1)f[u]=this.at(a[0]+p*cell,a[1]+q*cell,a[2]+c*cell)||1e-9}
      this.l=all;if(slow())yield .4*k/Z;
    }
    const id=new Int32Array(X*Y*Z).fill(-1),pos=[],own=[],tri=[],v=new Float32Array(8);
    for(const [i0,j0,k0,l] of blocks)for(let k=k0;k<k0+B;k++)for(let j=j0;j<j0+B;j++)for(let i=i0;i<i0+B;i++){
      const u=(k*Y+j)*X+i;let m=0;for(let q=0;q<8;q++){v[q]=f[u+(q&1)+(q&2?X:0)+(q&4?X*Y:0)];if(v[q]<0)m++}if(!m||m===8)continue;
      let x=0,y=0,z=0,c=0;for(let e=0;e<24;e+=2){const p=EDGES[e],q=EDGES[e+1];if((v[p]<0)===(v[q]<0))continue;const t=v[p]/(v[p]-v[q]);x+=(p&1)*(1-t)+(q&1)*t;y+=(p>>1&1)*(1-t)+(q>>1&1)*t;z+=(p>>2&1)*(1-t)+(q>>2&1)*t;c++}
      id[u]=own.length;own.push(l);pos.push(a[0]+(i+x/c)*cell,a[1]+(j+y/c)*cell,a[2]+(k+z/c)*cell);
    }
    if(slow())yield .42;const next=[[1,X,X*Y],[X,X*Y,1],[X*Y,1,X]];
    for(const [i0,j0,k0] of blocks)for(let k=k0||1;k<k0+B;k++)for(let j=j0||1;j<j0+B;j++)for(let i=i0||1;i<i0+B;i++){
      const u=(k*Y+j)*X+i,s=f[u]<0;for(const [d,e,g] of next){if((f[u+d]<0)===s)continue;const p=id[u-e-g],q=id[u-g],r=id[u],t=id[u-e];if(p<0||q<0||r<0||t<0)continue;if(s)tri.push(p,q,r,p,r,t);else tri.push(p,r,q,p,t,r)}
    }
    const N=own.length,nor=new Float32Array(N*3);for(let i=0;i<N;i++){
      this.l=own[i];for(let k=0;k<2;k++){const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],d=this.at(x,y,z),s=this.slope(x,y,z),m=clamp(d/Math.max(s[3],.4),-cell*.6,cell*.6);pos[i*3]-=s[0]*m;pos[i*3+1]-=s[1]*m;pos[i*3+2]-=s[2]*m}
      const s=this.slope(pos[i*3],pos[i*3+1],pos[i*3+2]);nor[i*3]=s[0];nor[i*3+1]=s[1];nor[i*3+2]=s[2];this.l=all;if(i%40===0&&slow())yield .45+.55*i/N;
    }
    return {pos,nor,tri,own,count:N};
  }
  // How open the surface is to its surroundings, 0 to 1. near: the lumps around here
  open(x,y,z,n,near=this.l){const all=this.l;this.l=near;let o=0;for(let k=1;k<=4;k++){const h=.012*k*k**.5;o+=Math.max(0,h-this.at(x+n[0]*h,y+n[1]*h,z+n[2]*h))/2**k}this.l=all;return clamp(1-o*42,.25,1)}
  // The two bones a corner hangs on, and how much on the second. near: list of [bone, bone] that touch. soft: width of the joint
  hang(x,y,z,near,soft){
    const d=this.dist||(this.dist=[]);for(let i=0;i<d.length;i++)d[i]=9;for(const o of this.l){if(o.cut)continue;const e=lump(o,x,y,z);if(d[o.bone]===undefined||e<d[o.bone])d[o.bone]=e}
    let a=0;for(let i=1;i<d.length;i++)if(d[i]!==undefined&&d[i]<d[a])a=i;let b=a,m=9;for(const i of near[a]||[])if(d[i]!==undefined&&d[i]<m){m=d[i];b=i}const s=soft[a]||.04;return [a,b,b===a?0:clamp(.5-(m-d[a])/s*.5,0,.5)];
  }
}
const EDGES=[0,1,2,3,4,5,6,7,0,2,1,3,4,6,5,7,0,4,1,5,2,6,3,7];
