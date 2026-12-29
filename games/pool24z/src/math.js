// Small math helpers. Matrices are 4 by 4, column by column, the way WebGL wants them. y points up.
export const TAU=Math.PI*2;
export const clamp=(v,a,b)=>v<a?a:v>b?b:v;
export const mix=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
export const part=(a,b,v)=>clamp((v-a)/(b-a),0,1);
export const deg=a=>a*Math.PI/180;
export const wrap=a=>{a=(a+Math.PI)%TAU;return a<0?a+Math.PI:a-Math.PI};
export const ease={
  in:t=>t*t,out:t=>1-(1-t)*(1-t),both:t=>t*t*(3-2*t),
  back:t=>1+2.7*(t-1)**3+1.7*(t-1)**2,
  bounce:t=>{const n=7.5625,d=2.75;return t<1/d?n*t*t:t<2/d?n*(t-=1.5/d)*t+.75:t<2.5/d?n*(t-=2.25/d)*t+.9375:n*(t-=2.625/d)*t+.984375},
  spring:t=>1-Math.exp(-6*t)*Math.cos(14*t)
};
// Random numbers that come out the same again for the same seed.
export function random(seed){
  let a=seed>>>0;const next=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  next.range=(lo,hi)=>lo+(hi-lo)*next();next.int=n=>Math.floor(next()*n);next.pick=l=>l[next.int(l.length)];
  next.shuffle=l=>{for(let i=l.length-1;i>0;i--){const j=next.int(i+1);[l[i],l[j]]=[l[j],l[i]]}return l};
  // about how far off something is: most of the time a little, seldom a lot
  next.bell=()=>{const u=1-next(),v=next();return Math.sqrt(-2*Math.log(u))*Math.cos(TAU*v)};
  return next;
}
export const newSeed=()=>Math.floor(Math.random()*4294967296)>>>0;
export function hash(text){let h=2166136261;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}

// Points and directions: [x,y,z]
export const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const size=a=>Math.hypot(a[0],a[1],a[2]),unit=a=>{const l=size(a)||1;return [a[0]/l,a[1]/l,a[2]/l]},blend=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];

export const M4={
  one:()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),
  mul(a,b,o=new Float32Array(16)){
    for(let c=0;c<16;c+=4){const x=b[c],y=b[c+1],z=b[c+2],w=b[c+3];for(let r=0;r<4;r++)o[c+r]=a[r]*x+a[r+4]*y+a[r+8]*z+a[r+12]*w}
    return o;
  },
  // position, turn (quaternion) and size in one
  set(o,x,y,z,q,sx=1,sy=sx,sz=sx){
    const [a,b,c,w]=q,x2=a+a,y2=b+b,z2=c+c,xx=a*x2,xy=a*y2,xz=a*z2,yy=b*y2,yz=b*z2,zz=c*z2,wx=w*x2,wy=w*y2,wz=w*z2;
    o[0]=(1-yy-zz)*sx;o[1]=(xy+wz)*sx;o[2]=(xz-wy)*sx;o[3]=0;o[4]=(xy-wz)*sy;o[5]=(1-xx-zz)*sy;o[6]=(yz+wx)*sy;o[7]=0;
    o[8]=(xz+wy)*sz;o[9]=(yz-wx)*sz;o[10]=(1-xx-yy)*sz;o[11]=0;o[12]=x;o[13]=y;o[14]=z;o[15]=1;return o;
  },
  view(o,eye,at,up=[0,1,0]){
    const f=unit(sub(at,eye)),s=unit(cross(f,up)),u=cross(s,f);
    o[0]=s[0];o[1]=u[0];o[2]=-f[0];o[3]=0;o[4]=s[1];o[5]=u[1];o[6]=-f[1];o[7]=0;o[8]=s[2];o[9]=u[2];o[10]=-f[2];o[11]=0;
    o[12]=-dot(s,eye);o[13]=-dot(u,eye);o[14]=dot(f,eye);o[15]=1;return o;
  },
  lens(o,fov,aspect,near,far,shiftX=0,shiftY=0){
    const f=1/Math.tan(fov/2);o.fill(0);o[0]=f/aspect;o[5]=f;o[8]=shiftX;o[9]=shiftY;o[10]=(far+near)/(near-far);o[11]=-1;o[14]=2*far*near/(near-far);return o;
  },
  flat(o,l,r,b,t,n,f){o.fill(0);o[0]=2/(r-l);o[5]=2/(t-b);o[10]=-2/(f-n);o[12]=-(r+l)/(r-l);o[13]=-(t+b)/(t-b);o[14]=-(f+n)/(f-n);o[15]=1;return o},
  flip(m,o=new Float32Array(16)){
    const a=m[0],b=m[1],c=m[2],d=m[3],e=m[4],f=m[5],g=m[6],h=m[7],i=m[8],j=m[9],k=m[10],l=m[11],p=m[12],q=m[13],r=m[14],s=m[15];
    const A=a*f-b*e,B=a*g-c*e,C=a*h-d*e,D=b*g-c*f,E=b*h-d*f,F=c*h-d*g,G=i*q-j*p,H=i*r-k*p,I=i*s-l*p,J=j*r-k*q,K=j*s-l*q,L=k*s-l*r;
    let t=A*L-B*K+C*J+D*I-E*H+F*G;if(!t)return o;t=1/t;
    o[0]=(f*L-g*K+h*J)*t;o[1]=(c*K-b*L-d*J)*t;o[2]=(q*F-r*E+s*D)*t;o[3]=(k*E-j*F-l*D)*t;o[4]=(g*I-e*L-h*H)*t;o[5]=(a*L-c*I+d*H)*t;o[6]=(r*C-p*F-s*B)*t;o[7]=(i*F-k*C+l*B)*t;
    o[8]=(e*K-f*I+h*G)*t;o[9]=(b*I-a*K-d*G)*t;o[10]=(p*E-q*C+s*A)*t;o[11]=(j*C-i*E-l*A)*t;o[12]=(f*H-e*J-g*G)*t;o[13]=(a*J-b*H+c*G)*t;o[14]=(q*B-p*D-r*A)*t;o[15]=(i*D-j*B+k*A)*t;return o;
  },
  point:(m,p,w=1)=>{const [x,y,z]=p,k=(m[3]*x+m[7]*y+m[11]*z+m[15]*w)||1;return [(m[0]*x+m[4]*y+m[8]*z+m[12]*w)/k,(m[1]*x+m[5]*y+m[9]*z+m[13]*w)/k,(m[2]*x+m[6]*y+m[10]*z+m[14]*w)/k,k]}
};

// Turns: [x,y,z,w]
export const Q={
  one:()=>[0,0,0,1],
  axis(ax,ay,az,a){const l=Math.hypot(ax,ay,az)||1,s=Math.sin(a/2)/l;return [ax*s,ay*s,az*s,Math.cos(a/2)]},
  mul:(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],
  // turn about x, then y, then z of the parent: the order that is easiest to think in for arms and legs
  euler:(x,y,z)=>Q.mul(Q.mul(Q.axis(0,1,0,y),Q.axis(1,0,0,x)),Q.axis(0,0,1,z)),
  spin:(q,v)=>{const [x,y,z,w]=q,tx=2*(y*v[2]-z*v[1]),ty=2*(z*v[0]-x*v[2]),tz=2*(x*v[1]-y*v[0]);return [v[0]+w*tx+y*tz-z*ty,v[1]+w*ty+z*tx-x*tz,v[2]+w*tz+x*ty-y*tx]},
  between(a,b){a=unit(a);b=unit(b);const d=dot(a,b);if(d<-.99999){const c=Math.abs(a[0])<.9?[1,0,0]:[0,1,0],x=unit(cross(a,c));return [x[0],x[1],x[2],0]}const c=cross(a,b),w=1+d,l=Math.hypot(c[0],c[1],c[2],w);return [c[0]/l,c[1]/l,c[2]/l,w/l]},
  blend(a,b,t){let d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3];const s=d<0?-1:1,q=[mix(a[0],b[0]*s,t),mix(a[1],b[1]*s,t),mix(a[2],b[2]*s,t),mix(a[3],b[3]*s,t)],l=Math.hypot(...q)||1;return [q[0]/l,q[1]/l,q[2]/l,q[3]/l]}
};
// A smooth line through points: [[time,...values],…]
export function track(keys,t,how=ease.both){
  if(t<=keys[0][0])return keys[0].slice(1);const last=keys[keys.length-1];if(t>=last[0])return last.slice(1);
  let i=1;while(keys[i][0]<t)i++;const a=keys[i-1],b=keys[i],k=how((t-a[0])/(b[0]-a[0]));return a.slice(1).map((v,n)=>mix(v,b[n+1],k));
}
// A curve that starts and ends with a given speed
export const curve=(p0,v0,p1,v1,d,t)=>{const s=clamp(t/d,0,1),s2=s*s,s3=s2*s;return (2*s3-3*s2+1)*p0+(s3-2*s2+s)*d*v0+(3*s2-2*s3)*p1+(s3-s2)*d*v1};
