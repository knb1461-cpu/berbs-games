// Many things at once: a whole crowd, or hundreds of small objects, in one call to the graphics card. People are one simple figure.
// The graphics card moves their arms and legs, so a hundred dancers cost hardly more than one.
import {Mesh} from './mesh.js';
import {Shape} from './gl.js';
import {QUALITY} from './data.js';
import {TAU,random,hash} from './math.js';

const EACH=[[8,4,'float'],[9,4,'float'],[10,4,'float'],[11,4,'float']];
// Something that is drawn many times. Fill it anew for every picture: clear(), put(…) for each, draw(view).
// small: the same thing with fewer corners, for those who are far away.
export class Many{
  constructor(build,max,{people=false,small=null}={}){this.build=build;this.small=small;this.max=max;this.n=0;this.people=people;this.data=new Float32Array(max*16)}
  clear(){this.n=0;return this}
  // c: color 0 to 1. w: glow factor, or what a person does: action + part of a turn
  put(x,y,z,{yaw=0,rx=0,rz=0,s=1,sy=s,c=[1,1,1],w=1,q=null}={}){
    if(this.n>=this.max)return;const i=this.n++*16,d=this.data;let a,b,e,f,g,h,j,k,l;
    if(q){const [X,Y,Z,W]=q;a=1-2*(Y*Y+Z*Z);b=2*(X*Y-Z*W);e=2*(X*Z+Y*W);f=2*(X*Y+Z*W);g=1-2*(X*X+Z*Z);h=2*(Y*Z-X*W);j=2*(X*Z-Y*W);k=2*(Y*Z+X*W);l=1-2*(X*X+Y*Y)}
    else{const cy=Math.cos(yaw),ny=Math.sin(yaw),cx=Math.cos(rx),nx=Math.sin(rx),cz=Math.cos(rz),nz=Math.sin(rz);a=cy*cz+ny*nx*nz;b=-cy*nz+ny*nx*cz;e=ny*cx;f=cx*nz;g=cx*cz;h=-nx;j=-ny*cz+cy*nx*nz;k=ny*nz+cy*nx*cz;l=cy*cx}
    d[i]=a*s;d[i+1]=b*sy;d[i+2]=e*s;d[i+3]=x;d[i+4]=f*s;d[i+5]=g*sy;d[i+6]=h*s;d[i+7]=y;d[i+8]=j*s;d[i+9]=k*sy;d[i+10]=l*s;d[i+11]=z;d[i+12]=c[0];d[i+13]=c[1];d[i+14]=c[2];d[i+15]=w;
  }
  draw(v,o={}){
    if(!this.n)return;if(!this.shape){this.shape=this.form(v,this.build,true);if(this.small)this.tiny=this.form(v,this.small);this.show=new Float32Array(this.max*16)}
    // Whoever is outside of the picture is left out. The near ones go to the front of the list, the far ones to its end.
    const d=this.data,q=this.show,c=this.mid,e=v.eye,far=this.tiny?QUALITY[v.level].far**2:1e9;let n=0,f=this.max;
    for(let k=0;k<this.n*16;k+=16){const x=d[k]*c[0]+d[k+1]*c[1]+d[k+2]*c[2]+d[k+3],y=d[k+4]*c[0]+d[k+5]*c[1]+d[k+6]*c[2]+d[k+7],z=d[k+8]*c[0]+d[k+9]*c[1]+d[k+10]*c[2]+d[k+11],s=Math.max(d[k]**2+d[k+4]**2+d[k+8]**2,d[k+1]**2+d[k+5]**2+d[k+9]**2);if(!v.sees(x,y,z,this.reach*Math.sqrt(s)))continue;const o=((x-e[0])**2+(y-e[1])**2+(z-e[2])**2>far*s?--f:n++)*16;for(let i=0;i<16;i++)q[o+i]=d[k+i]}
    this.near=n;this.away=this.max-f;if(n+this.away===0)return;v.kit('#define MANY\n'+(this.people?'#define CROWD\n':'')).with({uOwn:1,uModel:v.one,...(this.people?{uCrowd:v.cam&&v.calm?.35:1}:{}),...o});
    if(n){this.shape.fillEach(q,n*16);this.shape.draw(this.shape.count,0,n)}if(this.away){const l=q.subarray(f*16);this.tiny.fillEach(l,l.length);this.tiny.draw(this.tiny.count,0,this.away)}v.kit();
  }
  // The shape for the graphics card. look: also measure it. Arms and legs need some more room
  form(v,build,look){const m=new Mesh();if(this.people)m.bones=[];build(m);if(look){const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],p=m.pos;for(let i=0;i<p.length;i++){lo[i%3]=Math.min(lo[i%3],p[i]);hi[i%3]=Math.max(hi[i%3],p[i])}this.mid=lo.map((a,i)=>(a+hi[i])/2);this.reach=Math.hypot(...lo.map((a,i)=>hi[i]-a))/2+(this.people?.7:.05)}return new Shape(v.gpu,{...m.pack(),each:{layout:EACH,room:this.max*64}})}
  free(v){if(this.shape){v.gpu.drop(this.shape);this.shape=null}if(this.tiny){v.gpu.drop(this.tiny);this.tiny=null}}
}

// What a person can do
export const DO={stand:0,walk:1,dance:2,cheer:3,run:4,sit:5,argue:6,carry:7,film:8,bones:9};
// One simple person, 1.75 m tall, looking towards +z, feet at y=0. The b of use() says which limb moves it, and 16 times what it is:
// 0 as painted, 1 the color of this person, 2 skin, 3 trousers, 4 hair.
export function figure(m,{suit=false}={}){
  const P=(limb,what,c='#ffffff',o={})=>m.use(c,{r:.85,b:limb+what*16,...o}),s6={sides:7};
  P(4,3);m.rod([-.09,.84,0],[-.095,.07,0],.078,.05,s6);P(5,3);m.rod([.09,.84,0],[.095,.07,0],.078,.05,s6);P(4,0,'#1a1a1e');m.box(-.095,0,.035,.1,.08,.24);P(5,0,'#1a1a1e');m.box(.095,0,.035,.1,.08,.24);
  P(0,1);m.lathe([[.14,.8],[.165,.95],[.19,1.25],[.175,1.4],[.07,1.47],[0,1.48]],{sides:9,wave:a=>.74+.26*Math.abs(Math.cos(a))});if(suit){P(0,0,'#f2f2f2');m.box(0,1.15,.125,.09,.27,.02);P(0,0,'#a01c28');m.box(0,1.14,.137,.03,.25,.012)}
  for(const [l,sx] of [[2,-1],[3,1]]){P(l,1);m.rod([sx*.21,1.4,0],[sx*.24,1.12,0],.058,.046,{sides:6});P(l,suit?1:2);m.rod([sx*.24,1.12,0],[sx*.245,.86,.02],.042,.034,{sides:6});P(l,2);m.ball(sx*.245,.82,.025,.042,.05,.04,{sides:6})}
  P(1,2);m.rod([0,1.44,0],[0,1.54,.005],.046,.046,{sides:6,caps:false});m.ball(0,1.64,.01,.092,.118,.104,{sides:9,rows:7});P(1,0,'#111114');for(const sx of [-1,1])m.ball(sx*.036,1.655,.106,.013,.018,.008,{sides:5,rows:3});m.box(0,1.585,.1,.045,.011,.012);
  P(1,4);m.ball(0,1.675,-.014,.101,.11,.108,{sides:9,rows:6,from:.46});
}
// The same person from far away: a quarter of the corners
export function small(m,{suit=false}={}){
  const P=(limb,what,c='#ffffff')=>m.use(c,{r:.85,b:limb+what*16});
  for(const [l,x] of [[4,-1],[5,1]]){P(l,3);m.rod([x*.09,.84,0],[x*.095,.05,0],.078,.05,{sides:4,caps:false});P(l,0,'#1a1a1e');m.box(x*.095,0,.035,.1,.08,.24,{skip:'-y'})}
  P(0,1);m.lathe([[.14,.8],[.19,1.25],[.07,1.47],[0,1.48]],{sides:5,wave:a=>.74+.26*Math.abs(Math.cos(a))});if(suit){P(0,0,'#f2f2f2');m.box(0,1.15,.125,.09,.27,.02)}
  for(const [l,x] of [[2,-1],[3,1]]){P(l,1);m.rod([x*.21,1.4,0],[x*.24,1.12,0],.058,.046,{sides:4,caps:false});P(l,suit?1:2);m.rod([x*.24,1.12,0],[x*.245,.78,.02],.042,.036,{sides:4})}
  P(1,2);m.ball(0,1.62,.01,.092,.13,.104,{sides:6,rows:4});P(1,4);m.ball(0,1.675,-.014,.104,.113,.111,{sides:6,rows:3,from:.46});
}
export function skeleton(m){
  const B=(limb,c='#efe9d6')=>m.use(c,{r:.6,b:limb,g:.12}),r=(a,b,w=.018)=>m.rod(a,b,w*1.3,w,{sides:5});
  for(const [l,sx] of [[4,-1],[5,1]]){B(l);r([sx*.09,.84,0],[sx*.095,.46,0]);r([sx*.095,.45,0],[sx*.095,.06,0]);m.ball(sx*.095,.455,0,.03,.03,.03,{sides:6});m.box(sx*.095,0,.04,.06,.035,.2)}
  B(0);m.ball(0,.86,0,.13,.07,.07,{sides:8});r([0,.9,0],[0,1.45,-.01],.02);for(let i=0;i<5;i++)m.ring(0,1.08+i*.075,0,.13-Math.abs(i-2)*.012,.013,{sides:12,tube:4,rx:.16});m.rod([-.2,1.41,0],[.2,1.41,0],.018,.018,{sides:5});
  for(const [l,sx] of [[2,-1],[3,1]]){B(l);r([sx*.21,1.4,0],[sx*.24,1.12,0]);r([sx*.24,1.11,0],[sx*.245,.84,.02],.015);m.ball(sx*.245,.8,.02,.035,.05,.02,{sides:6})}
  B(1);m.ball(0,1.66,0,.1,.115,.11,{sides:10});m.box(0,1.52,.05,.1,.05,.08,{bevel:.015});B(1,'#15120f');for(const sx of [-1,1])m.ball(sx*.04,1.655,.09,.026,.03,.02,{sides:6});m.ball(0,1.615,.105,.013,.018,.01,{sides:5});for(let i=0;i<5;i++)m.box(-.036+i*.018,1.545,.088,.004,.03,.01);
}
const COATS=[[.85,.25,.2],[.2,.45,.85],[.95,.75,.2],[.25,.65,.4],[.6,.3,.75],[.92,.5,.25],[.9,.9,.88],[.15,.16,.2],[.3,.75,.78],[.95,.45,.65]];
export const coat=i=>COATS[((i%COATS.length)+COATS.length)%COATS.length];

// A crowd with a place for everybody. Used by rooms (a concert, a full apartment) and by the events of China Mode.
export class Crowd{
  constructor(max=320){this.many=new Many(figure,max,{people:true,small});this.list=[]}
  // spread: a function that gives the next place [x, z, yaw]
  fill(n,spread,act=DO.stand,seed='crowd',o={}){const r=random(hash(seed));for(let i=0;i<n;i++){const [x,z,yaw=0]=spread(i,r);this.list.push({x,y:o.y??-.79,z,yaw,a:typeof act==='function'?act(i,r):act,p:r(),s:.9+r()*.2,c:o.c||coat(Math.floor(r()*99)),i})}return this}
  add(p){this.list.push({y:-.79,yaw:0,a:0,p:Math.random()*.98,s:1,c:coat(Math.floor(Math.random()*99)),...p});return this.list[this.list.length-1]}
  // share: 0 to 1, how many of them are drawn. far: nobody stands right in front of the camera
  draw(v,share=1,o){const m=this.many.clear(),e=v.eye,n=Math.round(this.list.length*Math.min(1,share));for(let i=0;i<n;i++){const p=this.list[i],dx=p.x-e[0],dz=p.z-e[2];if(dx*dx+dz*dz<.5&&Math.abs(p.y+1-e[1])<1.3)continue;m.put(p.x,p.y,p.z,{yaw:p.yaw,rx:p.rx||0,rz:p.rz||0,s:p.s,c:p.c,w:p.a+Math.min(.98,p.p)})}m.draw(v,o)}
  free(v){this.many.free(v);this.list.length=0}
}
// Places in rows, all looking at the table
export const around=(x0,z0,x1,z1,{face=[0,0],keep=[2.3,1.6]}={})=>(i,r)=>{for(let k=0;k<12;k++){const x=x0+(x1-x0)*r(),z=z0+(z1-z0)*r();if(Math.abs(x)<keep[0]&&Math.abs(z)<keep[1])continue;return [x,z,Math.atan2(face[0]-x,face[1]-z)]}return [x0,z0,0]};

// The code for the graphics card, put into the shader of everything by shaders.js
export const CROWD_VS=`
uniform float uCrowd;
vec3 bend(vec3 p,vec2 at,float a){float c=cos(a),s=sin(a);vec2 q=p.yz-at;return vec3(p.x,at.x+q.x*c-q.y*s,at.y+q.x*s+q.y*c);}
vec3 lean(vec3 p,vec2 at,float a){float c=cos(a),s=sin(a);vec2 q=p.xy-at;return vec3(at.x+q.x*c-q.y*s,at.y+q.x*s+q.y*c,p.z);}
void person(int b,float w,float t,inout vec3 p,inout vec3 n){
  float act=floor(w),ph=fract(w)*6.2831853,T=t*uCrowd+ph*7.,lift=0.,legL=0.,legR=0.,armL=.06*sin(T*1.3),armR=.06*sin(T*1.1+1.),outL=.05,outR=.05,roll=0.,nod=0.;
  if(act==1.){float k=sin(T*6.);legL=k*.55;legR=-legL;armL=-k*.5;armR=k*.5;lift=abs(k)*.02;}
  else if(act==2.){float k=sin(T*5.),q=sin(T*2.5);lift=abs(k)*.07;roll=q*.12;legL=max(0.,k)*.35;legR=max(0.,-k)*.35;armL=-1.5-1.1*sin(T*5.+1.);armR=-1.5+1.1*sin(T*5.+1.);outL=.5+.4*q;outR=.5-.4*q;nod=k*.18;}
  else if(act==3.){float k=sin(T*7.);lift=max(0.,k)*.16;armL=-2.7+.3*sin(T*9.);armR=-2.7+.3*cos(T*9.);outL=outR=.35;nod=-.15;}
  else if(act==4.){float k=sin(T*11.);legL=k*.95;legR=-legL;armL=-2.5+k*.5;armR=-2.5-k*.5;outL=outR=.3;lift=abs(k)*.05;}
  else if(act==5.){legL=legR=-1.45;armL=armR=-.5;nod=.06*sin(T*2.);}
  else if(act==6.){armR=-1.5+.5*sin(T*6.);armL=-.5+.4*sin(T*4.+2.);roll=.05*sin(T*3.);nod=.12*sin(T*6.);}
  else if(act==7.){armL=armR=-1.35;float k=sin(T*6.);legL=k*.45;legR=-legL;}
  else if(act==8.){armL=armR=-1.75;outL=outR=-.16;nod=-.04;roll=.03*sin(T*2.);}
  else if(act==9.){float k=sin(T*13.);legL=k*1.1;legR=cos(T*11.)*1.1;armL=-1.6+k*1.5;armR=-1.6+cos(T*9.)*1.5;outL=outR=.7;nod=sin(T*8.)*.4;}
  #define BOTH(f,at,a) p=f(p,at,a);n=f(n,vec2(0),a);
  if(b==1){BOTH(bend,vec2(1.47,0.),nod)}
  else if(b==2){BOTH(bend,vec2(1.4,0.),armL)BOTH(lean,vec2(-.2,1.4),-outL)}
  else if(b==3){BOTH(bend,vec2(1.4,0.),armR)BOTH(lean,vec2(.2,1.4),outR)}
  else if(b==4){BOTH(bend,vec2(.84,0.),legL)}
  else if(b==5){BOTH(bend,vec2(.84,0.),legR)}
  if(b<4){BOTH(lean,vec2(0.,.84),roll)}
  p.y+=lift-(act==5.?.42:0.);
}
vec3 paint(int what,vec3 c,vec3 own,float w){float h=fract(fract(w)*97.3),k=fract(fract(w)*41.7);
  if(what==1)return own;if(what==2)return h<.5?mix(vec3(.98,.8,.67),vec3(.78,.56,.42),h*2.):mix(vec3(.72,.49,.35),vec3(.33,.21,.15),h*2.-1.);if(what==3)return mix(vec3(.13,.15,.22),vec3(.36,.34,.33),k);if(what==4)return k<.72?mix(vec3(.07,.05,.05),vec3(.36,.22,.12),k):mix(vec3(.75,.58,.3),vec3(.55,.55,.58),h);return c;}
`;
