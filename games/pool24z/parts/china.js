POOL24Z.add('show/china',(def,$)=>{'use strict';
def('show/tape.js',()=>{
const {R,HX,HZ,POCKETS}=$('table.js');
const {STILL,MOVING,FALLING,POTTED}=$('physics.js');
const {clamp,mix,ease,part,random}=$('math.js');
const RATE=120,DT=1/RATE;
class Tape{
constructor(from,seconds){const n=Math.ceil(seconds*RATE)+4;this.from=from;this.n=0;this.room=n;this.p=new Float32Array(n*48);this.q=new Float32Array(n*64);this.s=new Uint8Array(n*16);this.r=new Float32Array(16).fill(R)}
get to(){return this.from+(this.n-1)*DT}
add(sim,path=null){
if(this.n>=this.room)return;const k=this.n++,P=k*48,q=k*64,S=k*16;this.q.set(sim.q,q);
for(let i=0;i<16;i++){const w=path&&path[i];this.p[P+i*3]=w?w.x:sim.x[i];this.p[P+i*3+1]=w?w.y:sim.y[i];this.p[P+i*3+2]=w?w.z:sim.z[i];this.s[S+i]=w?w.state:sim.state[i]}
}
}
class Stand{
constructor(){this.state=new Uint8Array(16);this.r=new Float64Array(16).fill(R);this.q=new Float64Array(64);this.x=new Float64Array(16);this.y=new Float64Array(16);this.z=new Float64Array(16)}
on(i){return this.state[i]===STILL||this.state[i]===MOVING}
seek(tape,t){
const f=clamp((t-tape.from)*RATE,0,tape.n-1),a=Math.floor(f),b=Math.min(tape.n-1,a+1),k=f-a,p=tape.p,q=tape.q,A=a*48,B=b*48;this.r.set(tape.r);
for(let i=0;i<16;i++){
const sa=tape.s[a*16+i],sb=tape.s[b*16+i];this.state[i]=k<.5?sa:sb;const u=A+i*3,v=B+i*3,dx=p[v]-p[u],dy=p[v+1]-p[u+1],dz=p[v+2]-p[u+2],jump=!sa||!sb||sa===POTTED||sb===POTTED||dx*dx+dz*dz>.0625,w=jump?(k<.5?0:1):k;
this.x[i]=p[u]+dx*w;this.y[i]=p[u+1]+dy*w;this.z[i]=p[u+2]+dz*w;const m=a*64+i*4,n=b*64+i*4,d=q[m]*q[n]+q[m+1]*q[n+1]+q[m+2]*q[n+2]+q[m+3]*q[n+3],s=d<0?-w:w;let l=0;for(let j=0;j<4;j++){const e=q[m+j]*(1-w)+q[n+j]*s;this.q[i*4+j]=e;l+=e*e}l=1/Math.sqrt(l||1);for(let j=0;j<4;j++)this.q[i*4+j]*=l;
}
return this;
}
at(i,o){o[0]=this.x[i];o[1]=this.y[i];o[2]=this.z[i];return o}
}
class Rig{
constructor(sim,tape,t0,seed){
this.sim=sim;this.tape=tape;this.t0=t0;this.t=sim.time-t0;this.rnd=random(seed);this.path=new Array(16).fill(null);this.jobs=[];this.forces=[];this.down=[];this.log=[];this.seen=sim.log.length;
}
at(t,fn){this.jobs.push([t,fn]);this.jobs.sort((a,b)=>a[0]-b[0]);return this}
push(from,to,fn){this.forces.push({from,to,fn});return this}
on(i){return this.sim.on(i)||!!this.path[i]&&!this.path[i].gone}
get left(){const l=[];for(let i=1;i<16;i++)if(this.on(i))l.push(i);return l}
where(i){const w=this.path[i],s=this.sim;return w?[w.x,w.z,w.y]:[s.x[i],s.z[i],s.y[i]]}
move(i,vx,vz){const s=this.sim,r=s.r[i];s.vx[i]=vx;s.vz[i]=vz;s.wx[i]=vz/r;s.wz[i]=-vx/r;if(s.state[i]===STILL&&(vx||vz))s.state[i]=MOVING;s.calm[i]=0}
brake(from,to,k,ids=null){return this.push(from,to,(s,dt)=>{const q=Math.exp(-k*dt);for(let i=0;i<16;i++)if(s.state[i]===MOVING&&(!ids||ids.includes(i))){s.vx[i]*=q;s.vz[i]*=q;s.wx[i]*=q;s.wz[i]*=q}})}
lead(i,x,z,from,to,until=to,most=15){
return this.push(from,until,(s,dt,t)=>{
if(!s.on(i))return;const q=Math.max(to-t,.17);let ax=6*(x-s.x[i])/(q*q)-4*s.vx[i]/q,az=6*(z-s.z[i])/(q*q)-4*s.vz[i]/q;const l=Math.hypot(ax,az);if(l>most){ax*=most/l;az*=most/l}
if(l<.02&&Math.hypot(s.vx[i],s.vz[i])<.004)return;this.move(i,s.vx[i]+ax*dt,s.vz[i]+az*dt);
});
}
guard(ids,from,to){return this.push(from,to,(s,dt)=>{for(const i of ids)if(s.on(i))for(const p of POCKETS){const dx=s.x[i]-p.x,dz=s.z[i]-p.z,d=Math.hypot(dx,dz),far=p.r+.16;if(d<far){const k=(1-(d-p.r)/.16)*34*dt,v=(s.vx[i]*dx+s.vz[i]*dz)/d;this.move(i,s.vx[i]+dx/d*(k-Math.min(0,v)*9*dt),s.vz[i]+dz/d*(k-Math.min(0,v)*9*dt))}}})}
shove(from,to,at,r,k=1){return this.push(from,to,(s,dt,t)=>{const [x,z,ux=0,uz=0]=at(t);for(let i=0;i<16;i++)if(s.on(i)){let dx=s.x[i]-x,dz=s.z[i]-z,d=Math.hypot(dx,dz);if(d>=r+R)continue;if(d<1e-4){dx=0;dz=1;d=1}const nx=dx/d,nz=dz/d,v=(s.vx[i]-ux)*nx+(s.vz[i]-uz)*nz,want=(r+R-d)*9*k+.12;if(v<want)this.move(i,s.vx[i]+nx*(want-v),s.vz[i]+nz*(want-v))}})}
guide(i,fn,spin=null){const s=this.sim,[x,z,y]=this.where(i);s.take(i);const p=fn(this.t)||[x,y,z];this.path[i]={x:p[0],y:p[1],z:p[2],fn,spin,state:MOVING};return this}
free(i,vx=0,vz=0){const w=this.path[i],s=this.sim;if(!w)return this;this.path[i]=null;s.x[i]=w.x;s.y[i]=Math.max(s.r[i],w.y);s.z[i]=w.z;s.state[i]=MOVING;s.vy[i]=0;s.hole[i]=-1;this.move(i,vx,vz);return this}
rest(ids,k=14){
const s=this.sim,t0=this.t,l=ids.map(id=>{const [x,z]=this.where(id),r=s.r[id],led=!!this.path[id];return {id,x,z,r,a:led?0:clamp(x+s.vx[id]/k,r-HX,HX-r)-x,b:led?0:clamp(z+s.vz[id]/k,r-HZ,HZ-r)-z}});
for(let n=0;n<3;n++)for(const p of l)for(const q of l)if(p.id<q.id&&Math.hypot(p.x+p.a-q.x-q.a,p.z+p.b-q.z-q.b)<p.r+q.r)p.a=p.b=q.a=q.b=0;   // two that would meet stop where they are
return l.map(({id,x,z,r,a,b})=>{const slip=t=>{const e=-Math.exp(-k*(t-t0));return [a*e,b*e]},X=x+a,Z=z+b;this.guide(id,t=>{const e=slip(t);return [X+e[0],r,Z+e[1]]});return {id,x:X,z:Z,slip}});
}
lose(i,k=-1){const w=this.path[i];if(w){w.gone=true;w.state=POTTED}else this.sim.state[i]=POTTED;if(i)this.down.push({id:i,t:this.t,k});return this}
step(){
const s=this.sim,dt=DT,t=this.t=s.time-this.t0;
while(this.jobs.length&&this.jobs[0][0]<=t+1e-9)this.jobs.shift()[1](this);
for(const f of this.forces)if(t>=f.from&&t<f.to)f.fn(s,dt,t);
s.step();const now=this.t=s.time-this.t0;
for(let i=0;i<16;i++){
const w=this.path[i];if(!w||w.gone)continue;const p=w.fn(now);if(!p)continue;const dx=p[0]-w.x,dz=p[2]-w.z,r=s.r[i];w.x=p[0];w.y=p[1];w.z=p[2];
s.wx[i]=dz/r/dt;s.wz[i]=-dx/r/dt;s.wy[i]=w.spin?w.spin(now)*Math.PI*2:0;s.turn(i,dt);s.wx[i]=s.wy[i]=s.wz[i]=0;
}
for(;this.seen<s.log.length;this.seen++){const e=s.log[this.seen];this.log.push({...e,t:e.t-this.t0});if(e.type==='down'&&e.a>0)this.down.push({id:e.a,t:e.t-this.t0,k:e.b})}
this.tape.add(s,this.path);
}
}
function way(x,z,k,lip=false){
const p=POCKETS[k],far=Math.min(.3,Math.hypot(p.mx-x,p.mz-z)*.45),cx=p.mx-p.ax*far,cz=p.mz-p.az*far,d=lip?p.r+.0016:p.r-.004,ex=p.x-p.ax*d,ez=p.z-p.az*d;
return u=>{const a=(1-u)*(1-u),b=2*u*(1-u),c=u*u;return [a*x+b*cx+c*ex,a*z+b*cz+c*ez]};
}
const long=w=>{let l=0,a=w(0);for(let i=1;i<=12;i++){const b=w(i/12);l+=Math.hypot(b[0]-a[0],b[1]-a[1]);a=b}return l};
const RAMP={near:.064,far:.235,high:.034};
const rampHigh=(x,z,k)=>{const p=POCKETS[k],d=Math.hypot(x-p.x,z-p.z);if(d>RAMP.far||d<RAMP.near)return 0;const u=(d-RAMP.near)/(RAMP.far-RAMP.near);return RAMP.high*(u<.34?Math.sin(u/.34*Math.PI/2):Math.cos((u-.34)/.66*Math.PI/2)**1.2)};
const hop=(high,u)=>high*4*u*(1-u);
function schedule(rnd,list,beats,o){
const out=[],home=new Map(list.map(b=>[b.id,b])),left=list.filter(b=>!o.last||b.id!==o.last.id).map(b=>b.id),all=[...home.keys()],still=o.still||[],near=(2*R*.985)**2,from=o.from;
const spot=(i,t)=>{const g=out.find(p=>p.id===i),h=home.get(i);return !g||t<g.from?[h.x,R,h.z]:t>g.to?null:g.at(t)},close=(p,q)=>q&&(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2<near;
const clear=(i,g)=>{for(let t=g.from;t<=g.to+1e-6;t+=1/60){const p=g.at(t);for(const j of all)if(j!==i&&close(p,spot(j,t)))return false;for(const f of still)if(close(p,typeof f==='function'?f(t):f))return false}return true};
const make=(i,k,T,high,lip)=>{
const h=home.get(i),w=way(h.x,h.z,k,lip),l=long(w),d=clamp(.24+l*.5,.26,Math.max(.27,T-from)),a=.75;
return {id:i,k,from:T-d,to:T,high,lip,end:l/d*(1+a),at:t=>{const u=clamp((t-T+d)/d,0,1),s=lip?1-(1-u)**2.2:u*(1-a)+a*u*u,q=w(s),e=h.slip?h.slip(t):[0,0];return [q[0]+e[0],R+(o.flat?0:rampHigh(q[0],q[1],k))+hop(high,s),q[1]+e[1]]}};
};
const pick=(ids,pockets,T,lip)=>{
const c=[];for(const i of ids)for(const k of pockets){const h=home.get(i),p=POCKETS[k];if(out.some(g=>g.k===k&&Math.abs(T-g.to)<.05))continue;c.push([Math.hypot(h.x-p.mx,h.z-p.mz)+out.filter(g=>g.k===k&&T-g.to<.34).length*.7+rnd()*.12,i,k])}
c.sort((a,b)=>a[0]-b[0]);for(const high of [0,.075,.13,.2,.3])for(const [,i,k] of c){const g=make(i,k,T,high,lip);if(clear(i,g))return g}
return make(c[0][1],c[0][2],T,.42,lip);
};
const pockets=o.pockets||[0,1,2,3,4,5],lastK=o.last?o.last.pockets:[];
for(const T of beats){if(!left.length)break;const g=pick(left,o.last&&T>o.last.time-.62?pockets.filter(k=>!lastK.includes(k)):pockets,T,false);out.push(g);left.splice(left.indexOf(g.id),1)}
if(o.last&&home.has(o.last.id))out.push(pick([o.last.id],lastK,o.last.time,true));
return out;
}
function between(a,b,starts,d,list,plan,until){
const home=new Map(list.map(q=>[q.id,q])),near=(2*R)**2,go=(from,high)=>({from,at:t=>{const e=ease.both(part(from,from+d,t));return [mix(a.x,b.x,e),R+hop(high,e),mix(a.z,b.z,e)]}});
const clear=w=>{for(let t=starts[0];t<until;t+=1/60){const p=w.at(t);for(const g of plan){const h=home.get(g.id),q=t<g.from?[h.x,R,h.z]:t>g.to&&!g.lip?null:g.at(t);if(q&&(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2<near)return false}}return true};
for(const high of [0,.08,.14,.22])for(const t of starts){const w=go(t,high);if(clear(w))return w}return go(starts[starts.length-1],.3);
}
function carry(rig,plan){
for(const g of plan)if(typeof g.id==='number'){
rig.at(g.from,()=>rig.guide(g.id,g.at));
if(!g.lip)rig.at(g.to,()=>{const p=POCKETS[g.k],v=Math.min(1.6,g.end);rig.free(g.id,p.ax*v,p.az*v)});
}
return rig;
}
return {DT,FALLING,HX,HZ,POTTED,RAMP,RATE,Rig,Stand,Tape,between,carry,hop,rampHigh,schedule,way}});
def('show/pose.js',()=>{
const {Q,add,sub,mul,dot,cross,unit,size,clamp,mix,blend,ease,part}=$('math.js');
const back=q=>[-q[0],-q[1],-q[2],q[3]];
function axes(d,s){
const x=unit(d),z=unit(cross(x,s)),y=cross(z,x),t=x[0]+y[1]+z[2];let k;
if(t>0){k=Math.sqrt(t+1)*2;return [(y[2]-z[1])/k,(z[0]-x[2])/k,(x[1]-y[0])/k,.25*k]}
if(x[0]>y[1]&&x[0]>z[2]){k=Math.sqrt(1+x[0]-y[1]-z[2])*2;return [.25*k,(y[0]+x[1])/k,(z[0]+x[2])/k,(y[2]-z[1])/k]}
if(y[1]>z[2]){k=Math.sqrt(1+y[1]-x[0]-z[2])*2;return [(y[0]+x[1])/k,.25*k,(z[1]+y[2])/k,(z[0]-x[2])/k]}
k=Math.sqrt(1+z[2]-x[0]-y[1])*2;return [(z[0]+x[2])/k,(z[1]+y[2])/k,.25*k,(x[1]-y[0])/k];
}
const aim=(d0,s0,d1,s1)=>Q.mul(axes(d1,s1),back(axes(d0,s0)));
const yaw=a=>Q.axis(0,1,0,a),pitch=a=>Q.axis(0,0,1,a),roll=a=>Q.axis(1,0,0,a),turns=(...l)=>l.reduce((a,b)=>Q.mul(a,b));
function bend(a,c,l1,l2,pole){
const d=sub(c,a),l=size(d),u=l>1e-6?mul(d,1/l):[0,-1,0],L=clamp(l,Math.abs(l1-l2)+.002,(l1+l2)*.9985),x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x)),p=unit(sub(pole,mul(u,dot(pole,u))));
return [add(a,add(mul(u,x),mul(p,h))),add(a,mul(u,L)),l/L];
}
function flow(keys,t){
const n=keys.length,first=keys[0],last=keys[n-1];if(t<=first[0])return first.slice(1);if(t>=last[0])return last.slice(1);let i=1;while(keys[i][0]<t)i++;const a=keys[i-1],b=keys[i],z=keys[i-2],c=keys[i+1],d=b[0]-a[0],s=(t-a[0])/d,s2=s*s,s3=s2*s,o=[],len=Math.max(a.length,b.length),v=(r,k)=>r[k]||0;
for(let k=1;k<len;k++){const A=v(a,k),B=v(b,k),m=(B-A)/d,m0=z?slope((A-v(z,k))/(a[0]-z[0]),m,a[0]-z[0],d):m,m1=c?slope(m,(v(c,k)-B)/(c[0]-b[0]),d,c[0]-b[0]):m;o.push((2*s3-3*s2+1)*A+(s3-2*s2+s)*d*m0+(3*s2-2*s3)*B+(s3-s2)*d*m1)}
return o;
}
const slope=(a,b,da,db)=>a*b<=0?0:3*(da+db)/((2*db+da)/a+(db+2*da)/b);
class Bones{
constructor(rest){this.rest=rest;this.m=new Float32Array(rest.length*16);this.p=rest.map(r=>r.slice());this.q=rest.map(()=>[0,0,0,1])}
put(i,q,p,k=1,d=null,s=1){
const r=this.rest[i],o=this.m,n=i*16,[a,b,c,w]=q;this.p[i]=p;this.q[i]=q;const xx=1-2*(b*b+c*c),xy=2*(a*b+c*w),xz=2*(a*c-b*w),yx=2*(a*b-c*w),yy=1-2*(a*a+c*c),yz=2*(b*c+a*w),zx=2*(a*c+b*w),zy=2*(b*c-a*w),zz=1-2*(a*a+b*b);
const M=[xx*s,xy*s,xz*s,yx*s,yy*s,yz*s,zx*s,zy*s,zz*s];if(d&&k!==1){const e=k-1;for(let col=0;col<3;col++)for(let row=0;row<3;row++){const v=(M[row]*d[0]+M[3+row]*d[1]+M[6+row]*d[2])*e*d[col];this.t[col*3+row]=M[col*3+row]+v}for(let j=0;j<9;j++)M[j]=this.t[j]}
o[n]=M[0];o[n+1]=M[1];o[n+2]=M[2];o[n+3]=0;o[n+4]=M[3];o[n+5]=M[4];o[n+6]=M[5];o[n+7]=0;o[n+8]=M[6];o[n+9]=M[7];o[n+10]=M[8];o[n+11]=0;
o[n+12]=p[0]-(M[0]*r[0]+M[3]*r[1]+M[6]*r[2]);o[n+13]=p[1]-(M[1]*r[0]+M[4]*r[1]+M[7]*r[2]);o[n+14]=p[2]-(M[2]*r[0]+M[5]*r[1]+M[8]*r[2]);o[n+15]=1;return p;
}
on(i,v){return add(this.p[i],Q.spin(this.q[i],sub(v,this.rest[i])))}
}
Bones.prototype.t=new Array(9);
function foot(steps,t,body,high=.12){
const place=s=>s.p||body(s.rel),from=s=>s.from??s.at,to=s=>s.to??s.at,n=steps.length;
if(t<=from(steps[0]))return {p:place(steps[0]),down:-1,air:1,k:-1};
for(let i=0;i<n;i++){
const s=steps[i];if(t<=to(s)&&t>=from(s)&&s.p)return {p:s.p,down:part(from(s),to(s),t),air:0,k:i};const e=steps[i+1];if(!e)return {p:place(s),down:-1,air:1,k:i};
if(t<from(e)){const u=part(to(s),from(e),t),w=ease.both(u),p=blend(place(s),place(e),w),h=(e.high??high)*Math.sin(Math.PI*Math.min(1,u*1.05));p[1]+=h;return {p,down:-1,air:u,k:i,last:!!s.p,next:!!e.p}}
}
return {p:place(steps[n-1]),down:-1,air:1,k:n-1};
}
return {Bones,aim,axes,back,bend,flow,foot,pitch,roll,turns,yaw}});
def('show/things.js',()=>{
const {Shape,Texture}=$('gl.js');
const {Mesh,circle}=$('mesh.js');
const {canvas,FONT,TEXT}=$('paint.js');
const {M4,Q,TAU,add,mul,unit,clamp,mix,random,smooth}=$('math.js');
const {R,HX,HZ,POCKETS,RAILS}=$('table.js');
const {cushion,bed,clothMesh,roundBox,EX,EZ,FLOOR,RAIL_TOP}=$('model.js');
const {RAMP,rampHigh}=$('show/tape.js');
const {Bones}=$('show/pose.js');
const S=$('shaders.js');
const M=new Float32Array(16),M2=new Float32Array(16);
function put(v,key,build,m,o=null,variant=''){v.kit(variant).with({uOwn:1,uModel:m,...(o||{})});v.mesh(key,build).draw()}
const matrix=(x,y,z,q=[0,0,0,1],a=1,b=a,c=a,out=M)=>M4.set(out,x,y,z,q,a,b,c);
const make=fn=>()=>{const m=new Mesh();fn(m);return m};
class Paper{
constructor(view,w,h){this.c=canvas(w,h);this.g=this.c.getContext('2d');this.view=view;this.tex=null;this.key=''}
draw(key,fn){if(key!==this.key||!this.tex){this.key=key;this.g.clearRect(0,0,this.c.width,this.c.height);fn(this.g,this.c.width,this.c.height);if(this.tex)this.tex.put(this.c);else this.tex=new Texture(this.view.gpu,{w:this.c.width,h:this.c.height,source:this.c})}return this.tex}
free(){if(this.tex)this.view.gpu.drop(this.tex);this.tex=null}
}
const word=(g,t,x,y,size,color,{font=FONT,align='center',most=1e4}={})=>{g.font=`${size}px ${font}`;g.fillStyle=color;g.textAlign=align;g.textBaseline='middle';g.fillText(t,x,y,most)};
const BOARD={x:.2,y:.47,z:-1.12,w:.92,h:.4};
const boardMesh=make(m=>{
const {w,h}=BOARD,brass=()=>m.use('#c9993f',{r:.3,m:.9}),wood=()=>m.use('#3a2114',{r:.45,t:'wood'});
m.use('#ffffff',{r:.75,t:'sign'});m.quad([-w/2,-h/2,.012],[w/2,-h/2,.012],[w/2,h/2,.012],[-w/2,h/2,.012],{uv:[0,0,1,1],cut:9});m.quad([w/2,-h/2,-.012],[-w/2,-h/2,-.012],[-w/2,h/2,-.012],[w/2,h/2,-.012],{uv:[0,0,1,1],cut:9});
wood();m.box(0,h/2,0,w+.06,.032,.05,{bevel:.006});m.box(0,-h/2-.032,0,w+.06,.032,.05,{bevel:.006});for(const s of [-1,1])m.box(s*(w/2+.015),-h/2,0,.03,h,.05,{bevel:.006});
brass();for(const s of [-1,1])for(const t of [-1,1])m.in(()=>m.lathe([[.012,0],[.012,.004],[.007,.008],[0,.009]],{sides:12}),s*(w/2+.015),t*(h/2+.016),.025,Math.PI/2);
const low=FLOOR-BOARD.y;for(const s of [-1,1]){wood();m.box(s*(w/2-.07),low+.03,-.03,.036,-low-h/2-.05,.036,{bevel:.004});m.box(s*(w/2-.07),low,-.03,.05,.034,.36,{bevel:.008})}m.rod([-(w/2-.07),low+.3,-.03],[w/2-.07,low+.3,-.03],.011,.011,{sides:8});
});
function board(v,paper,{text,sub='DOWN FOR GOOD',hole=0,midnight=false,q=null,x=BOARD.x,y=BOARD.y,z=BOARD.z}){
const tex=paper.draw([text,sub,hole.toFixed(2),midnight].join(),(g,w,h)=>{
const back=midnight?'#0a1730':'#1d2b26',ink=midnight?'#5fe0d0':'#f4ecd8',warm=midnight?'#8fd8ff':'#f0c878';g.fillStyle=back;g.fillRect(0,0,w,h);g.fillStyle='rgba(255,255,255,.03)';for(let i=0;i<60;i++)g.fillRect((i*137)%w,(i*53)%h,60,2);
const [a,b]=text.split('/');for(const [t,x0] of [[a.padStart(2,' '),w*.27],[b.padStart(2,' '),w*.73]])for(const k of [0,1]){const cx=x0+(k-.5)*w*.175;g.fillStyle='#0b0f12';g.beginPath();g.roundRect(cx-w*.08,h*.1,w*.16,h*.62,14);g.fill();g.fillStyle='rgba(255,255,255,.055)';g.fillRect(cx-w*.08,h*.1,w*.16,h*.31);word(g,t[k],cx,h*.425,h*.62,ink);g.fillStyle='rgba(0,0,0,.75)';g.fillRect(cx-w*.08,h*.405,w*.16,3)}
word(g,'/',w*.5,h*.41,h*.5,warm);word(g,sub,w*.5,h*.86,h*.15,warm);
if(hole>0){g.globalCompositeOperation='destination-out';g.beginPath();const rnd=random(5);for(let i=0;i<=26;i++){const t=i/26*TAU,r=h*.33*hole*(i%2?1.14+rnd()*.3:.78+rnd()*.15),px=w*.5+Math.cos(t)*r,py=h*.45+Math.sin(t)*r;i?g.lineTo(px,py):g.moveTo(px,py)}g.fill();g.globalCompositeOperation='source-over'}
});
put(v,'show board',boardMesh,matrix(x,y,z,q||[0,0,0,1]),{uSign:tex},v.shade());
}
const cardMesh=make(m=>{
const w=.27,h=.18;m.use('#ffffff',{r:.8,t:'sign'});m.quad([-w/2,.13,.004],[w/2,.13,.004],[w/2,.13+h,.004],[-w/2,.13+h,.004],{uv:[0,0,1,1],cut:9});m.quad([w/2,.13,-.004],[-w/2,.13,-.004],[-w/2,.13+h,-.004],[w/2,.13+h,-.004],{uv:[0,0,1,1],cut:9});
m.use('#c9993f',{r:.35,m:.8});m.tube(roundBox(w/2,h/2,.014,3).map(([x,y])=>[x,y+.13+h/2,0]),.0052,{sides:6,closed:true});m.use('#e2c08a',{r:.6});m.rod([0,-.035,0],[0,.14,0],.0062,.0062,{sides:10});
});
function card(v,paper,m,{text='16/15',scratch=false}={}){
const tex=paper.draw(text+scratch,(g,w,h)=>{g.fillStyle='#fbf6e6';g.fillRect(0,0,w,h);g.fillStyle='rgba(90,70,40,.07)';for(let i=0;i<9;i++)g.fillRect(0,h*(.12+i*.1),w,2);word(g,text,w*.5,h*(scratch?.44:.54),h*(scratch?.66:.78),'#14161c',{most:w*.92});if(scratch){g.save();g.translate(w*.5,h*.86);g.rotate(-.05);word(g,'+ 1 scratch',0,0,h*.2,'#d0201d',{font:TEXT});g.fillStyle='#d0201d';g.fillRect(-w*.27,h*.1,w*.54,4);g.restore()}});
put(v,'show card',cardMesh,m,{uSign:tex});
}
const CUBE=.034;
const cubeMesh=make(m=>{const s=CUBE;m.use('#3f86d9',{r:.96});m.box(0,0,0,s,s,s,{bevel:.0022});m.use('#1d3f86',{r:.7});m.box(0,s*.06,0,s*1.03,s*.62,s*1.03,{bevel:.0014,skip:'+y-y'});m.use('#f0c878',{r:.6});for(const a of [0,1,2,3])m.in(()=>m.quad([-s*.3,s*.27,s*.519],[s*.3,s*.27,s*.519],[s*.3,s*.47,s*.519],[-s*.3,s*.47,s*.519]),0,0,0,0,a*Math.PI/2);m.use('#6aa8ee',{r:1});m.in(()=>m.lathe([[s*.34,s*1.004],[s*.24,s*.93],[0,s*.9]],{sides:16}),0,0,0)});
const cube=(v,x,y,z,q)=>put(v,'show cube',cubeMesh,matrix(x,y,z,q),null,v.shade());
const rampWide=k=>POCKETS[k].side?.118:.108;
const rampMesh=k=>make(m=>{
const w=rampWide(k),n=14,p=POCKETS[k],h=d=>rampHigh(p.x-p.ax*d,p.z-p.az*d,k)+.0012,X=u=>-mix(RAMP.far-.001,RAMP.near+.001,u);
for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,x0=X(a),x1=X(b),y0=h(-x0),y1=h(-x1);m.use(i%4<2?'#c9993f':'#14304a',{r:.3,m:i%4<2?.85:.2});m.quad([x0,y0,w/2],[x1,y1,w/2],[x1,y1,-w/2],[x0,y0,-w/2],{cut:1});m.use('#8a6522',{r:.4,m:.8});for(const s of [-1,1]){const A=[x0,0,s*w/2],B=[x1,0,s*w/2],C=[x1,y1,s*w/2],D=[x0,y0,s*w/2];s>0?m.quad(A,B,C,D,{cut:1}):m.quad(B,A,D,C,{cut:1})}}
m.use('#5fe0d0',{r:.4,g:1.6});for(const s of [-1,1]){const l=[];for(let i=0;i<=n;i++){const x=X(i/n);l.push([x,h(-x)+.0022,s*w/2])}m.tube(l,.0026,{sides:6})}
m.use('#fff3d0',{g:1.2});m.prism([[-.178,-.013],[-.155,0],[-.178,.013],[-.172,0]],.0,.0301);
});
function ramp(v,k,u){
if(u<=.001)return;const p=POCKETS[k],yaw=Q.axis(0,1,0,-Math.atan2(p.az,p.ax)),a=(1-clamp(u,0,1.2))*1.9,d=RAMP.near,q=Q.mul(yaw,Q.axis(0,0,1,-a)),h=Q.spin(q,[d,0,0]),s=clamp(u*2.5,.05,1);
put(v,'show ramp'+k,rampMesh(k),matrix(p.x-p.ax*d+h[0]*s,.0004+h[1]*s+Math.sin(clamp(a,0,1))*.004,p.z-p.az*d+h[2]*s,q,s,s,1),null,v.shade());
}
const NUMBER=Q.mul(Q.axis(0,1,0,-Math.PI/2),Q.axis(1,0,0,Math.PI/2));   // the 8 looks down at the table
function balls(v,list,mirror=true){
const n=list.length;if(!n)return;const d=v.big||(v.big=new Float32Array(16*12)),sh=v.balls.high;list.forEach((b,i)=>d.set([b.x,b.y,b.z,b.r,...(b.q||NUMBER),b.id,1,0,0],i*12));sh.fillEach(d,n*12);
const o=(mirror&&v.detail>0?'#define MIRROR\n':'')+v.shade();v.gpu.blend('off');v.program('ball'+o,S.ballVS,S.ballFS(o)).use({uEnv:v.env,uNum:v.nums,uNoise:v.noise,uSet:v.set,uPal:v.pal,uBall:v.ballPos,uDots:0,uBare:[1,1,1],...(v.shade()?{uShadow:v.shadow.map,uSun:v.shadow.vp}:{})});sh.draw(sh.count,0,n);
}
const G=(1+Math.sqrt(5))/2,TIPS=[[-1,G,0],[1,G,0],[-1,-G,0],[1,-G,0],[0,-1,G],[0,1,G],[0,-1,-G],[0,1,-G],[G,0,-1],[G,0,1],[-G,0,-1],[-G,0,1]].map(unit);
const FACES=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
const PIECES=FACES.map(f=>unit(f.reduce((s,i)=>add(s,TIPS[i]),[0,0,0])));
const shardMesh=()=>{
const m=new Mesh();m.bones=[];FACES.forEach((f,b)=>{
const [A,B,C]=f.map(i=>TIPS[i]),n=5,p=(i,j,r)=>mul(unit(add(add(mul(A,(n-i-j)/n),mul(B,i/n)),mul(C,j/n))),r),ix=(i,j)=>{let k=0;for(let q=0;q<i;q++)k+=n-q+1;return k+j};
for(const [r,out] of [[1,true],[.8,false]]){
m.use(out?'#ffffff':'#1c1c22',{r:out?.04:.35,b,t:out?'sign':0});const at=m.count;for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const q=p(i,j,r),u=unit(q),s=u[2]<0?-1:1;m.vert(...q,...(out?u:mul(u,-1)),u[0]*s*.5+.5,.5-u[1]*.5)}
for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){const a=at+ix(i,j),c=at+ix(i+1,j),d=at+ix(i,j+1);out?m.face(a,c,d):m.face(a,d,c);if(j<n-i-1){const e=at+ix(i+1,j+1);out?m.face(c,e,d):m.face(c,d,e)}}
}
m.use('#0c0c10',{r:.12,b});const rim=[];for(let i=0;i<n;i++)rim.push([i,0]);for(let i=0;i<n;i++)rim.push([n-i,i]);for(let i=0;i<n;i++)rim.push([0,n-i]);
rim.forEach((a,i)=>{const c=rim[(i+1)%rim.length];m.quad(p(...c,1),p(...a,1),p(...a,.8),p(...c,.8),{cut:9})});
});return m;
};
const PARTED='#define BONES 20\n';
class Pieces{
constructor(view,turn=NUMBER,seed=3){this.v=view;this.turn=turn;this.b=new Bones(PIECES);const rnd=random(seed);this.d=PIECES.map(()=>({s:rnd.range(.75,1.25),up:rnd.range(1.1,2.5),ax:unit([rnd()-.5,rnd()-.5,rnd()-.5]),w:rnd.range(-7,7)}));this.skin=new Paper(view,256,256)}
at(i,u,c,r){const n=Q.spin(this.turn,PIECES[i]),d=this.d[i],h=Math.hypot(n[0],n[2])||1,out=(1.25+1.1*h)*d.s,k=(1-Math.exp(-1.5*u))/1.5,y=c[1]+n[1]*r*.86+(d.up+Math.max(0,n[1])*.9)*k*1.1-3.1*u*u;return [c[0]+n[0]*r*.86+n[0]/h*out*k,Math.max(.03,y),c[2]+n[2]*r*.86+n[2]/h*out*k]}
size(i,u){const e=.30+.02*(i%7);return 1-smooth(e,e+.34,u)}
pose(u,c,r){for(let i=0;i<20;i++){const d=this.d[i];this.b.put(i,Q.mul(Q.axis(...d.ax,d.w*u),this.turn),this.at(i,u,c,r),1,null,Math.max(1e-4,r*this.size(i,u)))}}
draw(){
const v=this.v,ink=v.pal,hexOf=i=>{const f=k=>Math.round(255*(k<=.0031308?k*12.92:1.055*k**(1/2.4)-.055));return `rgb(${f(ink[i*3])},${f(ink[i*3+1])},${f(ink[i*3+2])})`};
const tex=this.skin.draw('8'+v.set,(g,w)=>{g.fillStyle=hexOf(8);g.fillRect(0,0,w,w);const r=w*.5*.375;g.fillStyle='#ebe3cd';g.beginPath();g.arc(w/2,w/2,r,0,TAU);g.fill();word(g,'8',w/2,w/2+r*.06,r*1.5,'#0d0d10')});
v.kit(PARTED).with({uOwn:1,uBone:this.b.m,uSign:tex});v.mesh('show pieces',shardMesh).draw();
}
cast(kit){kit(PARTED).with({uBone:this.b.m});this.v.mesh('show pieces',shardMesh).draw()}
free(){this.skin.free()}
}
const HOLE=.76,SKY={wood:['#0a1330','#6b4a2c'],metal:['#0a1330','#5c6670'],tile:['#0b142c','#b9ad90'],glass:['#160d2c','#8a6a34'],pool:['#0c5560','#2a7f86'],iris:['#03040a','#cfd6dd']};
const shaftMesh=kind=>make(m=>{
const wall=(SKY[kind]||SKY.wood)[1],top=1.15,far=8.6;m.use(wall,{r:.8,t:kind==='wood'?'planks':kind==='tile'?'tile':kind==='metal'?'ribs':0});m.lathe([[HOLE,top],[HOLE,0]],{sides:44});
if(kind==='iris'||kind==='pool')for(const y of [.12,.5,.9]){m.use('#5fe0d0',{g:2.2});m.ring(0,y,0,HOLE-.012,.009,{sides:44,tube:6})}
m.use('#5fe0d0',{r:1,g:3.4});m.in(()=>m.lathe([[0,far-.3],[1.52,far-.3]],{sides:60}),.12,0,.05);
});
const clear=kind=>kind==='glass'||kind==='pool';
const nightMesh=kind=>make(m=>{
const flat=clear(kind),far=flat?.01:8.6,big=flat?HOLE:7,k=flat?.16:1;m.use((SKY[kind]||SKY.wood)[0],{r:1,g:.9});m.in(()=>m.lathe([[0,far],[big,far]],{sides:44}));
const rnd=random(9);for(let i=0;i<60;i++){const a=rnd()*TAU,r=(1.9+rnd()*2.6)*k,s=(.012+rnd()*.02)*k;m.use('#ffffff',{g:2+rnd()*2});m.in(()=>m.lathe([[0,0],[s,0]],{sides:5}),Math.cos(a)*r,far-(flat?.004:.2),Math.sin(a)*r)}
});
const rimMesh=(kind,color)=>make(m=>{
const metal=kind!=='wood'&&kind!=='tile';m.use(color,{r:.4,m:metal?.8:0,t:kind==='wood'?'wood':0});m.lathe([[HOLE-.006,.03],[HOLE-.006,-.012],[HOLE+.02,-.03],[HOLE+.085,-.03],[HOLE+.1,-.012],[HOLE+.1,.03]],{sides:48});
m.use(metal?'#5fe0d0':'#c9993f',{r:.35,m:metal?0:.9,g:metal?1.5:0});for(let i=0;i<12;i++){const a=i/12*TAU;m.in(()=>m.ball(0,0,0,.016,.01,.016,{sides:8,rows:5}),Math.cos(a)*(HOLE+.052),-.033,Math.sin(a)*(HOLE+.052))}
});
const lidMesh=make(m=>{m.use('#000000');m.in(()=>m.lathe([[1,0],[0,0]],{sides:48}))});
function shaft(v,x,z,open,inside=null){
if(open<=.01)return;const h=v.room.def.hatch||{y:2.5,kind:'wood',color:'#6b3f22'},y=h.y-(h.cut||0)-.006,gl=v.gpu.gl,k=clamp(open,0,1);if(v.eye[1]>y-.02)return;
matrix(x,y,z,undefined,k,1,k);gl.depthMask(!clear(h.kind));put(v,'show night '+h.kind,nightMesh(h.kind),M);gl.depthMask(true);put(v,'show shaft '+h.kind,shaftMesh(h.kind),M,{uOwn:1});if(inside)inside();
gl.colorMask(false,false,false,false);gl.disable(gl.CULL_FACE);put(v,'show lid',lidMesh,matrix(x,y,z,undefined,HOLE*k,1,HOLE*k));gl.colorMask(true,true,true,true);gl.enable(gl.CULL_FACE);
put(v,'show rim '+h.kind+h.color,rimMesh(h.kind,h.color),matrix(x,y,z,undefined,k,1,k));
}
function disc(v,kit,x,y,z,r){kit('').with({uModel:matrix(x,y,z,undefined,r,1,r,M2)});const gl=v.gpu.gl;gl.disable(gl.CULL_FACE);v.mesh('show lid',lidMesh).draw();gl.enable(gl.CULL_FACE)}
const oneCushion=i=>()=>{const m=new Mesh();m.use('#ffffff');cushion(m,i);return m},onlyBed=()=>{const m=new Mesh();m.use('#ffffff');bed(m);return m};
const bare=v=>v.mesh('show bed',onlyBed);
const bedded=v=>v.mesh('show cloth',()=>clothMesh());
function cloth(v,shape,m,o={}){const sh=v.shade(),c=v.program('cloth'+sh,S.clothVS,sh+S.clothFS);c.use({uEnv:v.env,uFelt:v.felt,uModel:m,uWear:1,...(sh?{uShadow:v.shadow.map,uSun:v.shadow.vp}:{}),...o});shape.draw()}
function cushions(v,up){
for(let i=0;i<6;i++){const [y,a]=up(i),r=RAILS[i],q=Q.axis(r.tx,0,r.tz,a),mx=r.px+r.tx*r.l/2-r.nx*.05,mz=r.pz+r.tz*r.l/2-r.nz*.05,c=Q.spin(q,[mx,0,mz]);cloth(v,v.mesh('show cushion'+i,oneCushion(i)),matrix(mx-c[0],y-c[1],mz-c[2],q))}
}
const TOES=[[.036,-.026,.0125],[.047,-.0085,.0135],[.047,.0095,.0135],[.036,.027,.0125]];
function prints(v,list,t,fade,dir=1){
const f=v.flats,c=[246,232,200];for(const p of list){if(t<p.t)continue;const a=.62*fade*Math.min(1,(t-p.t)*14),y=p.y+.0014,X=x=>p.x+x*dir;f.disc(X(-.004),p.z,.029,c,a,{soft:.008,y});f.disc(X(.008),p.z-.012,.016,c,a*.7,{soft:.006,y});f.disc(X(.008),p.z+.012,.016,c,a*.7,{soft:.006,y});for(const [x,z,r] of TOES)f.disc(X(x),p.z+z*dir,r,c,a,{soft:.004,y})}
}
const over=(x,z)=>Math.abs(x)<EX&&Math.abs(z)<EZ?(Math.abs(x)<HX&&Math.abs(z)<HZ?.004:RAIL_TOP+.004):FLOOR+.006;
class Burst{
constructor(){this.l=[]}
add(p,v,o){
const e={p,v,t:0,life:2,size:.012,c:[1,1,1,1],kind:0,g:0,drag:1.4,grow:0,spin:0,...o};if(e.kind===2){let a=0,b=e.life;const y=u=>this.y(e,u),low=u=>{const [x,z]=this.xz(e,u);return over(x,z)};if(y(b)<low(b)){for(let i=0;i<14;i++){const m=(a+b)/2;y(m)<low(m)?b=m:a=m}e.stop=b}}this.l.push(e);return e;
}
xz(e,u){const k=(1-Math.exp(-e.drag*u))/e.drag;return [e.p[0]+e.v[0]*k,e.p[2]+e.v[2]*k]}
y(e,u){const k=(1-Math.exp(-e.drag*u))/e.drag,g=e.g/e.drag;return e.p[1]+(e.v[1]+g)*k-g*u}
paint(s,t,fade=1){for(const e of this.l){const u=t-e.t;if(u<0||u>e.life)continue;const w=e.stop!==undefined?Math.min(u,e.stop):u,[x,z]=this.xz(e,w),y=e.stop!==undefined&&u>=e.stop?over(x,z):this.y(e,w),q=u/e.life,a=e.c[3]*fade*(e.kind===2?Math.min(1,(1-q)*5):(1-q)*(e.kind===0?1-q*.5:1)),turn=e.kind===2?e.spin+w*7:e.spin;s.add(x,y,z,e.size+e.grow*u,e.c[0],e.c[1],e.c[2],a,e.kind,e.kind===2?turn*.7:e.spin,e.kind===2?turn:0,1)}}
puff(p,t,n=8,k=1,c=[.75,.72,.62,.5],seed=1){const r=random(seed);for(let i=0;i<n;i++)this.add([...p],[(r()-.5)*.9*k,(r()*.4+.08)*k,(r()-.5)*.9*k],{t,life:.5+r()*.6,size:.012+r()*.014,grow:.08*k,drag:3.2,c});return this}
}
return {BOARD,Burst,CUBE,HOLE,M,M2,NUMBER,PARTED,PIECES,Paper,Pieces,SKY,Shape,balls,bare,bedded,board,card,circle,cloth,cube,cushions,disc,matrix,prints,put,ramp,shaft,smooth}});
def('show/clay.js',()=>{
const {clamp}=$('math.js');
const prepare=l=>{const o={bone:l.bone,k:l.k??.04,cut:!!l.cut};if(l.c){o.ball=true;[o.x,o.y,o.z]=l.c;[o.rx,o.ry,o.rz]=Array.isArray(l.r)?l.r:[l.r,l.r,l.r];o.min=Math.min(o.rx,o.ry,o.rz);o.tilt=l.tilt||0;o.co=Math.cos(o.tilt);o.si=Math.sin(o.tilt)}
else{[o.x,o.y,o.z]=l.a;o.dx=l.b[0]-l.a[0];o.dy=l.b[1]-l.a[1];o.dz=l.b[2]-l.a[2];o.ll=o.dx*o.dx+o.dy*o.dy+o.dz*o.dz||1e-9;o.ra=l.ra;o.rb=l.rb??l.ra;o.flat=l.flat||1}return o};
function lump(o,x,y,z){
x-=o.x;y-=o.y;z-=o.z;
if(o.ball){if(o.tilt){const t=x*o.co+y*o.si;y=y*o.co-x*o.si;x=t}const a=x/o.rx,b=y/o.ry,c=z/o.rz,k0=Math.sqrt(a*a+b*b+c*c);if(k0<1e-6)return -o.min;const p=a/o.rx,q=b/o.ry,s=c/o.rz;return k0*(k0-1)/Math.sqrt(p*p+q*q+s*s)}
let h=(x*o.dx+y*o.dy+z*o.dz)/o.ll;h=h<0?0:h>1?1:h;x-=o.dx*h;y-=o.dy*h;z=(z-o.dz*h)*o.flat;return Math.sqrt(x*x+y*y+z*z)-(o.ra+(o.rb-o.ra)*h);
}
class Clay{
constructor(lumps){this.l=lumps.map(prepare)}
at(x,y,z){let d=1e3;for(const o of this.l){const e=lump(o,x,y,z);if(o.cut){const h=Math.max(o.k-Math.abs(-e-d),0)/o.k;d=Math.max(d,-e)+h*h*o.k*.25;continue}if(e>d+o.k)continue;const h=Math.max(o.k-Math.abs(d-e),0)/o.k;d=(d<e?d:e)-h*h*o.k*.25}return d}
slope(x,y,z,e=.003){const p=this.at(x+e,y-e,z-e),q=this.at(x-e,y-e,z+e),r=this.at(x-e,y+e,z-e),s=this.at(x+e,y+e,z+e),a=p-q-r+s,b=r+s-p-q,c=q+s-p-r,l=Math.sqrt(a*a+b*b+c*c)||1;return [a/l,b/l,c/l,l/(4*e)]}
*skin(box,cell){
const [a,b]=box,B=4,n=[0,1,2].map(k=>Math.ceil((b[k]-a[k])/cell/B)*B+1),[X,Y,Z]=n,f=new Float32Array(X*Y*Z).fill(1),half=B*cell*.5,far=Math.sqrt(3)*half*1.15,reach=2*(far+cell*1.4)+.05,all=this.l,blocks=[];let time=performance.now();const slow=()=>{const n=performance.now();if(n-time<7)return false;time=n;return true};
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
open(x,y,z,n,near=this.l){const all=this.l;this.l=near;let o=0;for(let k=1;k<=4;k++){const h=.012*k*k**.5;o+=Math.max(0,h-this.at(x+n[0]*h,y+n[1]*h,z+n[2]*h))/2**k}this.l=all;return clamp(1-o*42,.25,1)}
hang(x,y,z,near,soft){
const d=this.dist||(this.dist=[]);for(let i=0;i<d.length;i++)d[i]=9;for(const o of this.l){if(o.cut)continue;const e=lump(o,x,y,z);if(d[o.bone]===undefined||e<d[o.bone])d[o.bone]=e}
let a=0;for(let i=1;i<d.length;i++)if(d[i]!==undefined&&d[i]<d[a])a=i;let b=a,m=9;for(const i of near[a]||[])if(d[i]!==undefined&&d[i]<m){m=d[i];b=i}const s=soft[a]||.04;return [a,b,b===a?0:clamp(.5-(m-d[a])/s*.5,0,.5)];
}
}
const EDGES=[0,1,2,3,4,5,6,7,0,2,1,3,4,6,5,7,0,4,1,5,2,6,3,7];
return {Clay}});
def('show/tiger.js',()=>{
const {Mesh,LAYOUT,hex}=$('mesh.js');
const {clamp,mix,smooth}=$('math.js');
const {Clay}=$('show/clay.js');
const LEG=[6,10,14,18],TAIL=22,TAILS=8,COUNT=TAIL+TAILS,TAILLONG=.118;
const F=(s)=>[[.27,.585,.06*s],[.385,.415,.098*s],[.285,.292,.104*s],[.318,.088,.1*s]],H=s=>[[-.43,.462,.08*s],[-.302,.285,.11*s],[-.512,.158,.1*s],[-.468,.042,.1*s]];
const REST=[[-.42,.5,0],[-.14,.51,0],[.14,.5,0],[.37,.52,0],[.525,.59,0],[.6,.56,0],...F(-1),...F(1),...H(-1),...H(1),...Array.from({length:TAILS},(_,i)=>[-.575-i*TAILLONG,.53,0])];
const SKULL=[.585,.602];
const TOE={front:[.4,.012],hind:[-.402,.012]};
function lumps(){
const l=[],ball=(bone,x,y,z,rx,ry,rz,k=.04,tilt=0)=>l.push({bone,c:[x,y,z],r:[rx,ry,rz],k,tilt}),bar=(bone,a,b,ra,rb,k=.04,flat=1)=>l.push({bone,a,b,ra,rb,k,flat});
ball(2,.17,.445,0,.255,.158,.122,.05,.08);ball(1,-.13,.45,0,.25,.128,.108,.06);ball(0,-.41,.475,0,.165,.137,.115,.06,-.15);
bar(2,[.27,.56,0],[.02,.558,0],.05,.05,.07);bar(1,[0,.558,0],[-.26,.56,0],.05,.052,.07);bar(0,[-.28,.56,0],[-.47,.555,0],.052,.058,.07);
ball(2,.345,.435,0,.115,.125,.105,.06);ball(3,.41,.525,0,.13,.125,.1,.07,.4);bar(3,[.37,.52,0],[.52,.575,0],.112,.1,.05);ball(3,.47,.51,0,.09,.09,.095,.05);
const [hx,hy]=SKULL,on=(b,x,y,z,rx,ry,rz,k,tilt)=>ball(b,hx+x,hy+y,z,rx,ry,rz,k,tilt);
on(4,0,0,0,.1,.087,.094,.04);on(4,.05,.034,0,.055,.04,.062,.03);on(4,.115,-.024,0,.056,.043,.05,.025);bar(4,[hx+.06,hy+.036,0],[hx+.15,hy+.006,0],.036,.0265,.02);
for(const s of [-1,1]){on(4,.03,-.02,.066*s,.058,.052,.04,.03);on(4,-.02,-.05,.068*s,.062,.066,.045,.035);on(4,.152,-.031,.0245*s,.037,.0315,.03,.012);on(4,.089,.0535,.045*s,.022,.0105,.0235,.012,-.25)}
on(4,.1835,-.002,0,.0125,.0125,.0215,.006);on(5,.075,-.066,0,.078,.024,.045,.016,-.03);on(5,.128,-.068,0,.034,.0215,.031,.014);
for(const s of [-1,1])l.push({bone:4,c:[hx+.0935,hy+.0265,.0475*s],r:.018,k:.01,cut:true});
[[-1,6,14],[1,10,18]].forEach(([s,f,h])=>{
const [b0,b1,b2,b3]=F(s),[h0,h1,h2,h3]=H(s);
ball(f,.305,.5,.083*s,.075,.115,.047,.05,-.5);bar(f,[.27,.575,.055*s],[.36,.45,.092*s],.05,.062,.05);bar(f+1,[.375,.415,.1*s],b2,.07,.053,.045);ball(f+1,.33,.385,.105*s,.062,.075,.045,.04,-.6);
bar(f+2,b2,[.312,.12,.1*s],.053,.035,.03);ball(f+2,.284,.245,.108*s,.037,.07,.036,.03,.1);bar(f+2,[.31,.13,.1*s],b3,.035,.036,.02);bar(f+3,b3,[.343,.044,.1*s],.036,.036,.02);ball(f+3,.36,.034,.1*s,.056,.031,.045,.02);
for(const [k,x] of [[-.033,.388],[-.0115,.404],[.0115,.404],[.033,.388]])ball(f+3,x,.024,(.1+k)*s,.026,.0225,.0135,.008);
ball(h,-.392,.395,.088*s,.105,.128,.052,.05,.35);bar(h,h0,h1,.095,.058,.05);ball(h,-.45,.36,.09*s,.06,.1,.045,.05,.3);bar(h+1,h1,[-.475,.182,.103*s],.057,.03,.035);ball(h+1,-.375,.245,.108*s,.05,.045,.036,.03,.6);bar(h+1,[-.47,.185,.102*s],h2,.028,.026,.02);
ball(h+2,-.522,.166,.1*s,.017,.024,.02,.015);bar(h+2,h2,[-.472,.06,.1*s],.026,.029,.018);bar(h+3,h3,[-.44,.038,.1*s],.031,.031,.02);ball(h+3,-.432,.031,.1*s,.052,.028,.042,.02);
for(const [k,x] of [[-.031,-.412],[-.011,-.398],[.011,-.398],[.031,-.412]])ball(h+3,x,.023,(.1+k)*s,.025,.0215,.013,.008);
});
for(let i=0;i<TAILS;i++){const a=REST[TAIL+i],r0=mix(.036,.0255,i/TAILS),r1=mix(.036,.0255,(i+1)/TAILS);bar(TAIL+i,a,[a[0]-TAILLONG,a[1],0],r0,i===TAILS-1?.021:r1,.02)}ball(0,-.545,.53,0,.05,.05,.05,.05);
return l;
}
const NEAR=(()=>{const n=[[1,14,18,TAIL],[0,2],[1,3,6,10],[2,4],[3,5],[4]];for(const f of [6,10])n[f]=[2,f+1],n[f+1]=[f,f+2],n[f+2]=[f+1,f+3],n[f+3]=[f+2];for(const h of [14,18])n[h]=[0,h+1],n[h+1]=[h,h+2],n[h+2]=[h+1,h+3],n[h+3]=[h+2];for(let i=0;i<TAILS;i++)n[TAIL+i]=[i?TAIL+i-1:0,...(i<TAILS-1?[TAIL+i+1]:[])];return n})();
const SOFT=(()=>{const s=[.12,.2,.12,.1,.045,.02];for(const f of [6,10])s.push(.09,.055,.045,.03);for(const f of [14,18])s.push(.1,.055,.035,.028);for(let i=0;i<TAILS;i++)s.push(.06);return s})();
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
const furry=(x,y,z,b)=>b===4||b===5?mix(.95,.12,smooth(SKULL[0]+.02,SKULL[0]+.12,x)):b>=6&&b<TAIL?mix(.22,.7,smooth(.06,.36,y)):b===3?1:.8;
function* shape(cell){
const clay=new Clay(lumps()),g=clay.skin([[-1.56,-.03,-.21],[.83,.79,.21]],cell);let r=g.next();while(!r.done){yield r.value*.8;r=g.next()}const {pos,nor,tri,own,count}=r.value,m=new Mesh(),[X,Y]=SKULL;m.bones=[];
for(const s of [-1,1]){
m.in(()=>{
const cap=(r,from,c,o)=>m.in(()=>{m.use(c,{b:4,...o});m.ball(0,0,0,r,r,r,{sides:22,rows:9,from,to:1})},0,0,0,0,0,-Math.PI/2);cap(.0165,.3,'#efe3c4',{r:.08});cap(.01665,.655,'#5b3a0c',{r:.06});cap(.0168,.675,'#e3a62c',{r:.05,g:.3});cap(.01695,.8,'#0a0706',{r:.04});m.use('#ffffff',{r:.2,b:4,g:2.4});m.ball(.0157,.0062,.0035,.0019,.0019,.0019,{sides:6,rows:4});
for(const [r,from,to,c] of [[.0184,.635,1,'#d9731c'],[.0187,.59,.65,'#191210']]){m.use(c,{r:.85,b:4});m.in(()=>m.ball(0,0,0,r,r,r,{sides:22,rows:6,from,to}),0,0,0,-.16*s,0,-.08)}for(const [r,from,to,c] of [[.0182,0,.3,'#f1dfc2'],[.0186,.29,.345,'#191210']]){m.use(c,{r:.85,b:4});m.in(()=>m.ball(0,0,0,r,r,r,{sides:22,rows:6,from,to}),0,0,0,0,0,-.05)}
},X+.0825,Y+.0265,.0445*s,0,-.33*s,0);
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
const COAT=`#define SOFT ${COUNT}
#define COAT
`;
return {COAT,COUNT,LEG,REST,SKULL,TAIL,TAILLONG,TAILS,TOE,shape}});
def('show/tiger-moves.js',()=>{
const {Q,add,sub,mul,unit,size,clamp,mix,smooth,blend,part,ease}=$('math.js');
const {REST,LEG,TAIL,TAILS,TAILLONG,TOE,COUNT}=$('show/tiger.js');
const {Bones,aim,bend,flow,foot,yaw,pitch,roll,turns}=$('show/pose.js');
const SIZE=1.12;                                                 // the resting animal is 1 unit = 1 m; on the table it is a little bigger
const Z=[0,0,1],BACK=[-1,.12,0],FRONT=[1,.1,0],J=REST,WAIST=[.02,.51,0],LOIN=[-.28,.51,0];
const makeBones=()=>new Bones(REST);
const falls=plan=>plan.feet.flatMap((s,i)=>s.filter(k=>k.p).map(k=>({t:k.from,to:k.to,i,x:k.p[0],y:k.p[1],z:k.p[2]}))).sort((a,b)=>a.t-b.t);
function posture(b,plan,t){
const k=1/SIZE,[X,Y,z0,pi,ar,ya=0,ro=0,sb=0]=flow(plan.body,t),q0=turns(yaw(ya),pitch(pi),roll(ro)),M=[X*k,Y*k,z0*k],flat=yaw(ya);
b.put(1,q0,M);const qc=turns(q0,pitch(-ar*.62),yaw(sb*.5)),qh=turns(q0,pitch(ar),yaw(-sb*.5));
b.put(2,qc,add(b.on(1,WAIST),Q.spin(qc,sub(J[2],WAIST))));b.put(0,qh,add(b.on(1,LOIN),Q.spin(qh,sub(J[0],LOIN))));
const [hp=0,hy=0,hr=0,jaw=0]=plan.head?flow(plan.head,t):[];const qhead=turns(yaw(ya+hy),pitch(hp),roll(hr)),qn=turns(Q.blend(qc,qhead,.55),pitch(.05-pi*.2));b.put(3,qn,b.on(2,J[3]));b.put(4,qhead,b.on(3,J[4]));b.put(5,turns(qhead,pitch(-jaw)),b.on(4,J[5]));
const body=r=>add([X,Y,z0],Q.spin(flat,r)),S=b.steps||(b.steps=[]);
for(let i=0;i<4;i++){
const front=i<2,side=i%2?1:-1,n=LEG[i],f=foot(plan.feet[i],t,body,(plan.high||.15)*(front?1:.85)),P=mul(f.p,k),[r0,r1,r2,r3]=[J[n],J[n+1],J[n+2],J[n+3]];S[i]=f;let tilt=0,mu=0;
if(f.down>=0){tilt=-.95*smooth(.62,1,f.down);mu=mix(-.12,-.85,smooth(.45,1,f.down))+(f.down<.2?.25*(1-f.down/.2):0)}
else{const u=f.air;tilt=mix(mix(-.95,-1.25,smooth(0,.3,u)),mix(.3,0,smooth(.86,1,u)),smooth(.35,.8,u));mu=mix(mix(-.85,.55,smooth(0,.45,u)),.13,smooth(.6,1,u));if(!f.next&&f.last){tilt=-1.1;mu=-.7}else if(!f.next&&!f.last){tilt=front?-.25:-1;mu=-.6}}
const qp=turns(flat,pitch(tilt)),toe=[front?TOE.front[0]:TOE.hind[0],TOE.front[1],r3[2]];
if(front){
const load=f.down>=0?Math.sin(Math.PI*clamp(f.down*1.15,0,1)):0,inv=[-qc[0],-qc[1],-qc[2],qc[3]],rel=Q.spin(inv,sub(P,b.on(2,r1))),a=clamp(rel[0]*1.25+.05,-.55,.62),B=add(b.on(2,r0),Q.spin(qc,[a*.03,load*.034-Math.max(0,-rel[1]-.42)*.12,0])),qb=turns(qc,pitch(a));b.put(n,qb,B);
const s=b.on(n,r1),W=add(P,Q.spin(qp,sub(r3,toe))),l1=size(sub(r2,r1)),l2=size(sub(r3,r2)),[E,end,long]=bend(s,W,l1,l2,Q.spin(qc,BACK)),st=clamp(long,1,1.1),lat=Q.spin(qc,Z);
const e2=st>1?add(s,mul(sub(E,s),st)):E,w2=st>1?add(s,mul(sub(end,s),st)):end,d1=unit(sub(r2,r1)),d2=unit(sub(r3,r2));b.put(n+1,aim(d1,Z,sub(e2,s),lat),s,st,d1);b.put(n+2,aim(d2,Z,sub(w2,e2),lat),e2,st,d2);b.put(n+3,qp,w2);
}else{
const h=b.on(0,r0),TJ=add(P,Q.spin(qp,sub(r3,toe))),K=add(TJ,Q.spin(turns(flat,pitch(mu)),sub(r2,r3))),l1=size(sub(r1,r0)),l2=size(sub(r2,r1)),[N,end,long]=bend(h,K,l1,l2,Q.spin(qh,FRONT)),st=clamp(long,1,1.1),lat=Q.spin(qh,Z),d0=unit(sub(r1,r0)),d1=unit(sub(r2,r1)),d2=unit(sub(r3,r2));
const n2=st>1?add(h,mul(sub(N,h),st)):N,k2=st>1?add(h,mul(sub(end,h),st)):end,gone=sub(k2,K),tj=add(TJ,mul(gone,.35));b.put(n,aim(d0,Z,sub(n2,h),lat),h,st,d0);b.put(n+1,aim(d1,Z,sub(k2,n2),lat),n2,st,d1);b.put(n+2,aim(d2,Z,sub(tj,k2),lat),k2,size(sub(tj,k2))/size(sub(r3,r2)),d2);b.put(n+3,qp,tj);
}
}
const R=b.on(0,J[TAIL]),out=Q.spin(qh,[-1,-.05,0]);let m,e;
if(plan.tail){const at=(p,w)=>w?mul(p,k):add(R,mul(Q.spin(flat,p),k)),l=flow(plan.tail.map(q=>[q.t,...at(q.m,q.w),...at(q.e,q.w)]),t);m=l.slice(0,3);e=l.slice(3)}
else{const w=Math.sin(t*9);m=add(R,Q.spin(flat,[-.45,.06+.05*w,.05*Math.sin(t*5)]));e=add(R,Q.spin(flat,[-.9,-.02+.12*Math.sin(t*9-1.1),.12*Math.sin(t*5-1)]))}
const c=[R,add(R,mul(out,.2)),m,e],line=u=>{const v=1-u;return [0,1,2].map(a=>v*v*v*c[0][a]+3*v*v*u*c[1][a]+3*v*u*u*c[2][a]+u*u*u*c[3][a])};let p=R,u=0;
for(let i=0;i<TAILS;i++){let g=u,q=p,l=0;while(g<1&&l<TAILLONG){g=Math.min(1,g+.02);q=line(g);l=size(sub(q,p))}let d=sub(q,p);if(size(d)<TAILLONG*.5)d=sub(e,m);d=unit(d);b.put(TAIL+i,aim([-1,0,0],[0,1,0],d,Math.abs(d[1])>.97?[1,0,0]:[0,1,0]),p);p=add(p,mul(d,TAILLONG));u=g}
b.tip=mul(p,SIZE);b.nose=mul(b.on(4,[.78,.6,0]),SIZE);b.eyes=mul(b.on(4,[.68,.63,0]),SIZE);b.spot=[X,Y,z0];return b;
}
function gallop(from,to,x0,v,{y=.045,z=0,lane=.11,yaw:ya=0}={}){
const T=.46,body=[],feet=[[],[],[],[]],n=Math.ceil((to-from)/T)+2,at=t=>x0+v*(t-from);
for(let c=-1;c<n;c++){const s=from+c*T;for(const [u,h,p,a] of [[0,.0,.13,-.14],[.17,-.03,-.03,.12],[.36,.02,-.15,.42],[.55,-.035,.0,.3],[.78,.02,.16,-.2]]){const t=s+u*T;body.push([t,at(t),.57+y+h,z,p,a,ya,.03*Math.sin(u*TAU2),0])}
const step=(i,u,d,dx)=>{const t=s+u*T;feet[i].push({from:t,to:t+d*T,p:[at(t)+dx,y,z+(i%2?lane:-lane)]})};step(1,.0,.27,.84);step(0,.1,.27,.86);step(2,.42,.3,.03);step(3,.5,.3,.05)}
for(const f of feet)f.sort((a,b)=>a.from-b.from);return {body,feet,high:.17,head:[[from,-.05,0,0,.12],[to,-.05,0,0,.12]]};
}
const TAU2=Math.PI*2;
function place(o,dir=1,x=0,y=0,z=0){const s=SIZE*dir;o.fill(0);o[0]=s;o[5]=SIZE;o[10]=s;o[12]=x;o[13]=y;o[14]=z;o[15]=1;return o}
return {COUNT,SIZE,blend,ease,falls,gallop,makeBones,part,place,posture}});
def('show/skeleton.js',()=>{
const {Mesh}=$('mesh.js');
const {mix,smooth,clamp,TAU}=$('math.js');
const {Clay}=$('show/clay.js');
const ARM=[6,11],LEG=[16,19],COUNT=22,FINGER=.078;
const A=s=>[[-.002,.634,.079*s],[-.004,.484,.086*s],[0,.366,.088*s],[.002,.322,.0985*s],[.002,.32,.086*s]],L=s=>[[0,.414,.043*s],[.004,.226,.044*s],[0,.036,.044*s]];
const REST=[[0,.43,0],[-.008,.462,0],[-.01,.535,0],[-.012,.655,0],[-.004,.702,0],[-.004,.716,0],...A(-1),...A(1),...L(-1),...L(1)],BALL=[.052,.004];
const BONE='#efe5cc',OLD='#d9caa6',DARK='#1d1511';
function solid(m,lumps,box,cell,bone,tone){
const c=new Clay(lumps),g=c.skin(box,cell);let r=g.next();while(!r.done)r=g.next();const {pos,nor,tri,count}=r.value,at=m.count;
for(let i=0;i<count;i++){const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],n=[nor[i*3],nor[i*3+1],nor[i*3+2]],o=c.open(x,y,z,n);m.use(tone(x,y,z,o,n),{r:.5,b:typeof bone==='function'?bone(x,y,z):bone});m.vert(x,y,z,...n)}
for(let i=0;i<tri.length;i+=3)m.face(at+tri[i],at+tri[i+1],at+tri[i+2]);
}
const shade=(a,b,k)=>{const p=c=>typeof c!=='string'?c:[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),x=p(a),y=p(b);return [0,1,2].map(i=>mix(x[i],y[i],clamp(k,0,1)))};
function shape(q=2){
const m=new Mesh();m.bones=[];const S=[6,8,10][q],bone=(b,c=BONE)=>m.use(c,{r:.48,b}),knob=(x,y,z,r,k=1)=>m.ball(x,y,z,r*k,r,r*k,{sides:S+2,rows:S}),shaft=(a,b,r,s=S)=>{const mid=[0,1,2].map(i=>mix(a[i],b[i],.5));m.rod(a,mid,r*1.3,r*.76,{sides:s,caps:false});m.rod(mid,b,r*.76,r*1.34,{sides:s,caps:false})};
const skull=[];for(const s of [-1,1]){skull.push({c:[.036,.729,.0305*s],r:[.024,.0105,.012],k:.014},{a:[.0,.735,.046*s],b:[.036,.73,.036*s],ra:.0055,k:.01},{c:[.047,.7215,.0125*s],r:[.0145,.016,.0105],k:.012})}
skull.unshift({c:[-.008,.768,0],r:[.064,.053,.0495],k:.03},{c:[-.032,.752,0],r:[.042,.04,.042],k:.03},{c:[.03,.738,0],r:[.033,.034,.0345],k:.03},{c:[.043,.7085,0],r:[.0235,.015,.0215],k:.016},{a:[.0505,.757,-.029],b:[.0505,.757,.029],ra:.0085,k:.014});
for(const s of [-1,1])skull.push({c:[.0605,.742,.0202*s],r:[.0215,.0155,.0142],k:.005,cut:true,tilt:.12},{c:[.018,.742,.063*s],r:[.032,.021,.0175],k:.012,cut:true});skull.push({c:[.0715,.7225,0],r:[.0155,.0118,.0066],k:.004,cut:true});for(const l of skull)l.bone=0;
solid(m,skull,[[-.085,.68,-.066],[.085,.83,.066]],[.0088,.0062,.0048][q],4,(x,y,z,o)=>{const eye=Math.min(...[-1,1].map(s=>Math.hypot((x-.0555)/.021,(y-.742)/.0158,(z-.0202*s)/.0145))),nose=Math.hypot((x-.066)/.013,(y-.7225)/.0118,z/.0068);return shade(shade(DARK,BONE,smooth(.72,1.02,Math.min(eye,nose))),OLD,(1-o)*.8+smooth(.03,-.01,y-.69)*.25)});
const jaw=[];for(const s of [-1,1])jaw.push({a:[-.002,.727,.0385*s],b:[.004,.694,.036*s],ra:.0062,rb:.0085,k:.012},{a:[.004,.692,.036*s],b:[.05,.681,.0165*s],ra:.0085,rb:.009,k:.014});jaw.push({c:[.0555,.6805,0],r:[.0115,.0105,.0185],k:.014});for(const l of jaw)l.bone=0;
solid(m,jaw,[[-.02,.66,-.055],[.08,.745,.055]],[.0085,.006,.0045][q],5,(x,y,z,o)=>shade(BONE,OLD,(1-o)*.9));
for(const [b,y,up] of [[4,.6975,-1],[5,.6905,1]]){m.use('#fbf6e8',{r:.22,b});for(let i=0;i<8;i++){const a=(i-3.5)*.215,r=.0245,w=Math.abs(i-3.5)<1?.0036:.0031;m.in(()=>m.ball(0,0,0,.0026,.0054,w,{sides:6,rows:4}),.0415+Math.cos(a)*r*.95,y+(up<0?.0004:0),Math.sin(a)*r,0,-a,0)}}
const vertebra=(b,x,y,r,h)=>{bone(b);m.in(()=>{m.lathe([[0,-h/2],[r,-h/2],[r*.84,0],[r,h/2],[0,h/2]],{sides:S});m.rod([-r*.5,0,0],[-r*1.95,-h*.45,0],r*.32,r*.14,{sides:5});for(const s of [-1,1])m.rod([-r*.3,0,r*.6*s],[-r*.8,0,r*1.5*s],r*.26,r*.15,{sides:5})},x,y,0)};
for(let i=0;i<4;i++)vertebra(1,mix(-.014,-.011,i/3),.46+i*.0185,.0128-.0004*i,.0135);for(let i=0;i<8;i++)vertebra(2,-.012-.011*Math.sin(i/7*Math.PI),.535+i*.0165,.0114-.0004*i,.012);for(let i=0;i<4;i++)vertebra(3,mix(-.0135,-.007,i/3),.666+i*.0115,.0082,.0085);
bone(2);for(let i=0;i<9;i++)for(const s of [-1,1]){
const y=.553+i*.0112,w=.0235+.0475*Math.sin(mix(1.95,.42,i/8)),d=.0215+.0265*Math.sin(mix(1.9,.55,i/8)),end=i<1?1.55:i<2?1.0:.3,n=[8,11,15][q],p=[];for(let k=0;k<=n;k++){const a=mix(Math.PI*.97,end,k/n),f=(1+Math.cos(a))/2;p.push([.0045+Math.cos(a)*d,y-.03*f+.006*Math.sin(a),s*Math.max(.004,Math.sin(a)*w)])}m.tube(p,.0036,{sides:[5,6,7][q]});
}
m.in(()=>{m.scale(.45,1,1);m.rod([0,.536,0],[0,.606,0],.0052,.0078,{sides:S});m.ball(0,.61,0,.0105,.0105,.0125,{sides:S,rows:5});m.ball(0,.532,0,.004,.01,.0045,{sides:S,rows:5})},.0495,0,0);
for(const s of [-1,1]){m.tube([[.049,.6165,.009*s],[.041,.6275,.032*s],[.021,.635,.055*s],[-.001,.6375,.0745*s]],[.0046,.0038,.0037,.0052],{sides:S});m.in(()=>{m.scale(.24,1,.72);m.ball(0,0,0,.027,.034,.029,{sides:S+2,rows:S-1})},-.033,.602,.044*s,.12*s,.32*s,.08);m.rod([-.036,.622,.034*s],[-.006,.639,.072*s],.0034,.0044,{sides:5})}
const hips=[{c:[-.024,.434,0],r:[.0115,.027,.0155],k:.012},{a:[.021,.411,-.017],b:[.021,.411,.017],ra:.0058,k:.01}];for(const s of [-1,1])hips.push({c:[-.004,.448,.0385*s],r:[.0285,.0285,.0088],k:.014,tilt:.3},{a:[.008,.428,.0395*s],b:[.02,.41,.016*s],ra:.0062,k:.01},{a:[-.006,.424,.04*s],b:[-.012,.396,.031*s],ra:.0085,rb:.0075,k:.01},{a:[-.012,.394,.031*s],b:[.019,.408,.017*s],ra:.0056,k:.008},{c:[0,.417,.0405*s],r:.0125,k:.008});for(const l of hips)l.bone=0;
solid(m,hips,[[-.05,.375,-.07],[.05,.5,.07]],[.0085,.0062,.0048][q],0,(x,y,z,o)=>shade(BONE,OLD,(1-o)*1.1));
[[-1,ARM[0]],[1,ARM[1]]].forEach(([s,b])=>{
const [a0,a1,a2,a3,a4]=A(s);bone(b);knob(...a0,.0118);shaft([a0[0],a0[1]-.006,a0[2]],[a1[0],a1[1]+.007,a1[2]],.0058);for(const k of [-1,1])knob(a1[0],a1[1]+.003,a1[2]+.0062*k,.0078);
bone(b+1);for(const k of [-1,1]){shaft([a1[0]-.002,a1[1]-.009,a1[2]+.0062*k],[a2[0],a2[1]+.007,a2[2]+.0068*k],.0036,6);knob(a1[0]-.002,a1[1]-.009,a1[2]+.0062*k,.0052);knob(a2[0],a2[1]+.007,a2[2]+.0068*k,.0052)}
bone(b+2);for(let i=0;i<5;i++)m.ball(a2[0]+.002*(i%2),a2[1]-.004-.0055*(i>2),a2[2]+((i%3)-1)*.0068,.0046,.0044,.0044,{sides:6,rows:4});const f=[.0115,.0038,-.0038,-.0112];for(let i=0;i<4;i++)m.rod([a2[0],a2[1]-.011,a2[2]+f[i]*.75*s],[a2[0]+.002,a2[1]-.042,a2[2]+f[i]*s],.0027,.0029,{sides:5});
const finger=(bb,x,y,z,long,r)=>{bone(bb);let p=[x,y,z];for(const l of [.44,.31,.25]){const e=[p[0]+.0015,p[1]-long*l,p[2]];m.rod(p,e,r*.92,r*.8,{sides:5});m.ball(...p,r*1.28,r*1.28,r*1.28,{sides:6,rows:4});p=e}m.ball(...p,r,r*1.5,r,{sides:6,rows:4})};
finger(b+3,a3[0],a3[1],a3[2],FINGER*.86,.0031);for(let i=1;i<4;i++)finger(b+4,a4[0],a4[1]+(i===3?.002:-.001),a2[2]+f[i]*s,[.07,.066,.053][i-1],.0029);finger(b+4,a4[0]+.012,a4[1]+.026,a2[2]+.0145*s,.052,.0031);
});
[[-1,LEG[0]],[1,LEG[1]]].forEach(([s,b])=>{
const [l0,l1,l2]=L(s);bone(b);knob(...l0,.0132);m.rod(l0,[l0[0],l0[1]-.012,l0[2]+.013*s],.0068,.0075,{sides:S});knob(l0[0],l0[1]-.01,l0[2]+.0145*s,.0095);shaft([l0[0],l0[1]-.012,l0[2]+.012*s],[l1[0]-.002,l1[1]+.012,l1[2]],.0082);for(const k of [-1,1])knob(l1[0]-.002,l1[1]+.005,l1[2]+.0088*k,.0112);m.ball(l1[0]+.0135,l1[1]+.003,l1[2],.0045,.0088,.0078,{sides:S,rows:6});
bone(b+1);m.ball(l1[0]-.002,l1[1]-.0085,l1[2],.0115,.0065,.0165,{sides:S,rows:6});shaft([l1[0],l1[1]-.012,l1[2]-.003*s],[l2[0],l2[1]+.01,l2[2]-.003*s],.0068);shaft([l1[0]-.008,l1[1]-.016,l1[2]+.012*s],[l2[0]-.003,l2[1]+.006,l2[2]+.0105*s],.0032,6);knob(l2[0],l2[1]+.006,l2[2]-.008*s,.0075);knob(l2[0]-.002,l2[1]+.003,l2[2]+.0105*s,.0062);
bone(b+2);m.ball(-.024,.0135,l2[2],.019,.0125,.0115,{sides:S,rows:6});m.ball(.002,.0255,l2[2],.0155,.0115,.0125,{sides:S,rows:6});m.ball(.022,.0185,l2[2],.0125,.0085,.0145,{sides:S,rows:6});for(let i=0;i<5;i++){const k=(i-2)*.0068,x=.066-Math.abs(i-1.4)*.0035;m.rod([.029,.0165,l2[2]+k*.72],[x-.018,.0075,l2[2]+k*1.08],.0031,.003,{sides:5});m.rod([x-.018,.0075,l2[2]+k*1.08],[x+(i===(s<0?4:0)?.006:0),.0052,l2[2]+k*1.16],.0031,.0024,{sides:5});m.ball(x-.018,.0075,l2[2]+k*1.08,.0041,.0041,.0041,{sides:6,rows:4})}
});
return m;
}
const VARIANT=`#define BONES ${COUNT}
`;
function shoe(m,right=false){
if(right)m.scale(1,1,-1);
const out=(k,y)=>{const p=[];for(let i=0;i<28;i++){const a=i/28*TAU,c=Math.cos(a),s=Math.sin(a),x=.026+c*.079*(c<0?.86:1),w=(.0305+.0035*Math.cos(a*2+.5)-.004*smooth(.3,-.6,c))*k;p.push([x,s*w+.0035*smooth(-.2,.9,c)])}return p};
m.use('#fbfaf5',{r:.62});m.slab(out(1.1),0,.0145,.004,{bottom:true});m.use('#ff4f2b',{r:.6});m.slab(out(1.11),.0048,.0072,.0005);
const lumps=[{c:[.064,.02,.002],r:[.041,.0205,.0285],k:.02},{c:[.012,.03,0],r:[.046,.0285,.0265],k:.024},{c:[-.022,.036,0],r:[.0255,.0325,.0245],k:.02},{a:[-.016,.05,0],b:[-.018,.069,0],ra:.0245,rb:.0255,k:.016},{c:[-.012,.082,0],r:[.0205,.03,.0185],k:.006,cut:true}];for(const l of lumps)l.bone=0;
const c=new Clay(lumps),g=c.skin([[-.07,.004,-.045],[.125,.1,.045]],.0062);let r=g.next();while(!r.done)r=g.next();const {pos,nor,tri,count}=r.value,at=m.count;
for(let i=0;i<count;i++){const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],n=[nor[i*3],nor[i*3+1],nor[i*3+2]],o=c.open(x,y,z,n),toe=x>.084,heel=x<-.036&&y<.045,collar=y>.0665,in1=Math.hypot(x+.012,(y-.082)*.7,z)<.0225;m.use(in1?'#1b2730':collar?'#16222c':toe||heel?'#f7f4ea':'#27c9b4',{r:.72});const k=mix(.6,1,o);m.now.c=m.now.c.map(v=>v*k);m.vert(x,Math.max(.012,y),z,...n)}
for(let i=0;i<tri.length;i+=3)m.face(at+tri[i],at+tri[i+1],at+tri[i+2]);
for(const s of [-1,1])for(const k of [0,1]){m.use('#ff5a2a',{r:.55});m.tube([[.03+k*.014,.0165,.0296*s],[.018+k*.014,.0315,.0275*s],[.004+k*.014,.0455,.0225*s]],[.003,.0036,.0026],{sides:6})}
m.use('#f7f4ea',{r:.7});m.in(()=>m.box(0,0,0,.004,.03,.024,{bevel:.0015}),.013,.05,0,0,0,.45);m.use('#fffdf4',{r:.6});for(let i=0;i<4;i++){const x=.05-i*.0118,y=.0415+i*.0052;m.tube([[x-.003,y-.007,-.0165],[x+.002,y+.0018,-.007],[x+.003,y+.003,0],[x+.002,y+.0018,.007],[x-.003,y-.007,.0165]],.0017,{sides:5})}
for(const s of [-1,1]){m.tube([[.012,.0625,0],[.017,.071,.0085*s],[.021,.069,.0165*s],[.017,.0605,.012*s],[.012,.0625,0]],.0015,{sides:5});m.tube([[.012,.0625,0],[.024,.059,.006*s],[.031,.049,.0135*s]],.0014,{sides:5})}
}
return {ARM,BALL,COUNT,FINGER,LEG,REST,VARIANT,shape,shoe}});
def('show/skeleton-moves.js',()=>{
const {Q,add,sub,mul,unit,size,clamp,mix,smooth,part,ease,blend}=$('math.js');
const {REST,ARM,LEG,FINGER,BALL}=$('show/skeleton.js');
const {Bones,aim,axes,back,bend,flow,foot,yaw,pitch,roll,turns}=$('show/pose.js');
const Z=[0,0,1],J=REST,d=(a,b)=>size(sub(J[a],J[b])),UP=d(ARM[0],ARM[0]+1),LOW=d(ARM[0]+1,ARM[0]+2),THIGH=d(LEG[0],LEG[0]+1),SHIN=d(LEG[0]+1,LEG[0]+2);
const makeBones=()=>new Bones(REST),STAND=.43;                     // hips above the ground, legs straight
function reach(list,t,world){
const n=list.length;if(t<=list[0].t)return world(list[0]);for(let i=1;i<n;i++)if(t<list[i].t){const a=list[i-1],b=list[i],u=part(a.t,b.t,t),k=(b.how||ease.both)(u),q=blend(world(a),world(b),k);if(b.lift)q[1]+=b.lift*Math.sin(Math.PI*u);return q}return world(list[n-1]);
}
function posture(b,plan,t){
const [x,y,z,ya=0,pi=0,ro=0,be=0,tw=0]=flow(plan.body,t),flat=yaw(ya),q0=turns(flat,pitch(pi),roll(ro)),P=[x,y,z];b.put(0,q0,P);
const q1=turns(q0,pitch(-be*.4),yaw(tw*.4)),q2=turns(q1,pitch(-be*.45),yaw(tw*.6));b.put(1,q1,b.on(0,J[1]));b.put(2,q2,b.on(1,J[2]));
const [hy=0,hp=0,hr=0,jaw=0]=plan.head?flow(plan.head,t):[],qh=turns(yaw(ya+hy),pitch(hp),roll(hr)),qn=Q.blend(q2,qh,.5);b.put(3,qn,b.on(2,J[3]));b.put(4,qh,b.on(3,J[4]));b.put(5,turns(qh,pitch(-jaw)),b.on(4,J[5]));
const body=r=>add(P,Q.spin(flat,r)),S=b.steps||(b.steps=[]);
for(let i=0;i<2;i++){
const n=LEG[i],f=foot(plan.feet[i],t,body,plan.high??.1),r=[J[n],J[n+1],J[n+2]];S[i]=f;let tilt=0;
if(f.down>=0)tilt=-.85*smooth(.62,1,f.down)+.22*smooth(.12,0,f.down);else{const u=f.air;tilt=mix(mix(-.85,-1.15,smooth(0,.3,u)),mix(.38,.22,smooth(.85,1,u)),smooth(.3,.8,u));if(!f.next&&!f.last)tilt=-.35}
const spec=plan.feet[i][f.k]||plan.feet[i][0];if(spec&&spec.tilt!==undefined&&(f.down>=0||!f.next))tilt=spec.tilt;const qf=turns(flat,yaw((i?-1:1)*(plan.out||.08)),pitch(tilt)),A=add(f.p,Q.spin(qf,sub(r[2],[BALL[0],BALL[1]-.004,r[2][2]]))),h=b.on(0,r[0]),side=i?1:-1;
const [K,end]=bend(h,A,THIGH,SHIN,Q.spin(q0,[1,.15,(plan.knees||.12)*side])),lat=Q.spin(q0,Z),d1=unit(sub(r[1],r[0])),d2=unit(sub(r[2],r[1]));b.put(n,aim(d1,Z,sub(K,h),lat),h);b.put(n+1,aim(d2,Z,sub(end,K),lat),K);b.put(n+2,qf,end);
}
const [pl=0,pr=0]=plan.point?flow(plan.point,t):[];
for(let i=0;i<2;i++){
const n=ARM[i],r=[J[n],J[n+1],J[n+2]],side=i?1:-1,s=b.on(2,r[0]),other=b.p[LEG[1-i]+2],ahead=Q.spin(back(flat),sub(other,P))[0],swing=clamp(ahead*1.15,-.24,.24);
const run=k=>add(s,Q.spin(q2,[.055+swing*.62,-.155+Math.abs(swing-.05)*.42+(k-1)*.1,-.035*side*smooth(-.05,.2,swing)+.012*side])),W=reach(plan.hands&&plan.hands[i]||[{t:0,run:1}],t,e=>e.p?e.p:e.r?add(b.on(2,[0,.62,0]),Q.spin(e.flat?flat:q2,[e.r[0],e.r[1],e.r[2]*side])):run(e.run));
const [E,end]=bend(s,W,UP,LOW,Q.spin(q2,plan.elbow||[-1,-.25,.45*side])),lat=Q.spin(q2,Z),d1=unit(sub(r[1],r[0])),d2=unit(sub(r[2],r[1])),qf=aim(d2,Z,sub(end,E),lat);b.put(n,aim(d1,Z,sub(E,s),lat),s);b.put(n+1,qf,E);
const aimAt=plan.finger&&plan.finger[i],k=i?pr:pl;let qw=qf;if(aimAt){const g=aimAt(t);if(g){const w=clamp(g.k??1,0,1),to=axes(unit(sub(g.p,end)),Q.spin(q2,Z)),from=axes([0,-1,0],Z);qw=Q.blend(qf,Q.mul(to,back(from)),w)}}else if(plan.flatHand&&plan.flatHand[i])qw=Q.blend(qf,plan.flatHand[i],.85);
b.put(n+2,qw,end);const curl=(a)=>turns(qw,roll(0),pitch(a)),loose=1.15,straight=clamp(k,0,1),open=clamp(k-1,0,1);b.put(n+3,curl(mix(loose,.02,straight)),b.on(n+2,J[n+3]));b.put(n+4,curl(mix(loose,mix(1.9,.12,open),straight)),b.on(n+2,J[n+4]));
}
b.tips=[0,1].map(i=>b.on(ARM[i]+3,[J[ARM[i]+3][0]+.004,J[ARM[i]+3][1]-FINGER*.86,J[ARM[i]+3][2]]));b.face=b.on(4,[.06,.74,0]);b.hips=P;return b;
}
function run(from,to,a,b,{pace=.17,y=0,first=0,up=.018,lean=-.24,lane=.036,bend:be=.12}={}){
const l=Math.hypot(b[0]-a[0],b[1]-a[1]),ya=l>1e-6?-Math.atan2(b[1]-a[1],b[0]-a[0]):0,c=Math.cos(ya),s=-Math.sin(ya),at=t=>{const u=(t-from)/(to-from);return [mix(a[0],b[0],u),mix(a[1],b[1],u)]},body=[],feet=[[],[]],n=Math.round((to-from)/pace);
for(let i=0;i<=n;i++){
const t=from+i*pace,k=(i+first)%2,side=k?1:-1,[mx,mz]=at(t+pace*.3);if(i<n)feet[k].push({from:t,to:t+pace*.62,p:[mx+c*.04-s*lane*side,y,mz+s*.04+c*lane*side],high:.085});
for(const [u,h] of [[0,.0],[.3,-1],[.68,.35]]){const q=t+u*pace;if(q>to+1e-6)continue;const [px,pz]=at(q);body.push([q,px,y+.392+h*up,pz,ya,lean,.03*side*(u<.6?1:-1),be,-.22*side*(u<.5?1:.2)])}
}
return {body,feet};
}
const join=(...l)=>({body:l.flatMap(p=>p.body||[]).sort((a,b)=>a[0]-b[0]),feet:[0,1].map(i=>l.flatMap(p=>p.feet?p.feet[i]:[]).sort((a,b)=>(a.from??a.at)-(b.from??b.at)))});
return {STAND,clamp,join,makeBones,mul,posture,run}});
def('show/shadow.js',()=>{
const {Texture,Target}=$('gl.js');
const {M4}=$('math.js');
const {QUALITY}=$('data.js');
const S=$('shaders.js');
const HIGH=2.75;
class Shadow{
constructor(view){
this.view=view;this.on=false;this.vp=new Float32Array(16);this.a=new Float32Array(16);this.b=new Float32Array(16);this.fit()}
fit(){
const g=this.view.gpu,w=QUALITY[this.view.level].shadow*1.5,h=QUALITY[this.view.level].shadow;if(this.map&&this.map.w===w)return;this.free();
this.map=new Texture(g,{kind:'depth',w,h,mips:false});this.target=new Target(g,{depth:this.map,w,h});
}
paint(draw,x=0,z=0){
const v=this.view,gl=v.gpu.gl;this.fit();this.on=true;const eye=[x,HIGH,z];M4.view(this.a,eye,[0,0,0],[0,0,-1]);M4.lens(this.b,1.02,1.5,.7,HIGH+1);M4.mul(this.b,this.a,this.vp);
v.fill(this.vp,eye);this.target.begin();v.gpu.blend('off');gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,4);this.busy=true;
draw(name=>v.program('depth'+name,S.kitVS(name),S.depthFS).use({uModel:v.one,uWaved:0,uSway:[0,0,0,0]}));this.busy=false;gl.disable(gl.POLYGON_OFFSET_FILL);this.target.end();
}
free(){if(this.map){this.view.gpu.drop(this.target);this.view.gpu.drop(this.map);this.map=null}}
}
return {Shadow}});
def('show/guests.js',()=>{
const {Shape}=$('gl.js');
const {M4}=$('math.js');
const {Mesh}=$('mesh.js');
const tiger=$('show/tiger.js');
const cat=$('show/tiger-moves.js');
const skeleton=$('show/skeleton.js');
const bony=$('show/skeleton-moves.js');
const {Shadow}=$('show/shadow.js');
const FINE={low:{cell:.0215,bones:0},mid:{cell:.017,bones:1},high:{cell:.014,bones:2}},FUR={low:0,mid:6,high:10},NL='\n';
const SOFT='#define SOFT '+tiger.COUNT+NL;
class Guests{
constructor(view){this.view=view;this.level=view.level;this.cat=cat.makeBones();this.man=bony.makeBones();this.mm=new Float32Array(16);this.sm=new Float32Array(16);this.shadow=new Shadow(view);this.shapes=[];this.tigerOn=this.manOn=false;this.feet=[true,true]}
*make(){
const f=FINE[this.level]||FINE.mid,keep=d=>{const s=new Shape(this.view.gpu,d);this.shapes.push(s);return s};
const g=tiger.shape(f.cell);let r=g.next();while(!r.done){yield r.value*.86;r=g.next()}this.coat=r.value.coat;this.tiger=keep(r.value);yield .88;
this.bones=keep(skeleton.shape(f.bones).pack());yield .94;this.shoes=[];for(const i of [0,1]){const m=new Mesh();skeleton.shoe(m,!!i);this.shoes.push(keep(m.pack()));yield .96+i*.03}yield 1;
}
get ready(){return !!(this.shoes&&this.shoes.length===2)}
poseTiger(plan,t,{dir=1,x=0,y=0,z=0,turn=null}={}){cat.posture(this.cat,plan,t);cat.place(this.mm,dir,x,y,z);if(turn)M4.mul(turn,this.mm.slice(),this.mm);this.dir=dir;this.at=[x,y,z];this.tigerOn=true;return this.cat}
poseMan(plan,t,{shoes=[true,true],turn=null}={}){bony.posture(this.man,plan,t);this.feet=shoes;this.turn=turn;this.manOn=true;return this.man}
hide(){this.tigerOn=this.manOn=false;this.loose=null}
lay(which,x,y,z,q,s=1){const m=this.lm||(this.lm=new Float32Array(16));M4.set(m,x,y,z,q,s,s,s);this.loose=which}
footMat(i){const b=this.man.m,o=(skeleton.LEG[i]+2)*16,m=this.sm;m.set(b.subarray(o,o+16));const z=skeleton.REST[skeleton.LEG[i]+2][2];m[12]+=m[8]*z;m[13]+=m[9]*z;m[14]+=m[10]*z;if(this.turn)M4.mul(this.turn,m.slice(),m);return m}
cast(kit){
if(this.tigerOn){kit(SOFT).with({uModel:this.mm,uSkin:this.cat.m});this.tiger.draw(this.coat)}
if(this.manOn){kit(skeleton.VARIANT).with({uModel:this.turn||this.view.one,uBone:this.man.m});this.bones.draw();const k=kit('');for(const i of [0,1])if(this.feet[i]){k.with({uModel:this.footMat(i)});this.shoes[i].draw()}}
if(this.loose!==null&&this.loose!==undefined){kit('').with({uModel:this.lm});this.shoes[this.loose].draw()}
}
draw(v){
if(this.tigerOn){
const k=v.kit(tiger.COAT);k.with({uOwn:1,uModel:this.mm,uSkin:this.cat.m,uFelt:v.felt,uFur:0});this.tiger.draw();const n=FUR[v.level]??6;for(let i=1;i<=n;i++){k.with({uFur:i/n});this.tiger.draw(this.coat)}
}
if(this.manOn){v.kit(skeleton.VARIANT).with({uOwn:1,uModel:this.turn||v.one,uBone:this.man.m});this.bones.draw();for(const i of [0,1])if(this.feet[i]){v.kit().with({uOwn:1,uModel:this.footMat(i)});this.shoes[i].draw()}}
if(this.loose!==null&&this.loose!==undefined){v.kit().with({uOwn:1,uModel:this.lm});this.shoes[this.loose].draw()}
}
free(){for(const s of this.shapes)this.view.gpu.drop(s);this.shapes=[];this.shoes=null;this.view.shadow=null;this.shadow.free()}
}
return {Guests,SOFT,bony,cat,skeleton,tiger}});
def('show/finale-times.js',()=>{
const {R,FOOT}=$('table.js');
const {Q,clamp,mix,ease,part}=$('math.js');
const {hop}=$('show/tape.js');
const {FLAP}=$('model.js');
const T={take:.6,up:.76,hit:1.3,crack:1.4,tiger:2.1,row:1.62,line:2.8,tail1:2.98,tail2:3.17,bones:3.6,slip:4.16,bank1:4.42,bank2:4.66,nudge:4.88,ramps:5,beat:5.354,step:.10135,lip:6.2,mute:6.26,tap:6.62,card:6.95,end:8};
const GIANT={r:.62,x:FOOT+.02,z:0},ROW=.115,CHALK=[-.06,.13];    // CHALK: here the cube lies when the skeleton comes
const SHOE=[[T.slip+.04,-.06,.2,.13],[T.bank1,.3,.075,-.585],[T.bank2,.5,.07,.585],[T.nudge,.62,.03,-.2]];
function shoeAt(t,dir=1){
const s=SHOE;if(t<=s[0][0])return [s[0][1]*dir,s[0][2],s[0][3]];for(let i=1;i<s.length;i++)if(t<s[i][0]){const a=s[i-1],b=s[i],u=part(a[0],b[0],t);return [mix(a[1],b[1],u)*dir,mix(a[2],b[2],u)+hop([.3,.17,.1][i-1],u),mix(a[3],b[3],u)]}const l=s[s.length-1],u=ease.out(part(l[0],l[0]+.16,t));return [(l[1]+u*.02)*dir,l[2],l[3]+u*.015];
}
const slideAt=(t,dir=1)=>{const u=ease.out(part(T.slip+.12,T.slip+.68,t));return [mix(-.02,.86,u)*dir,mix(.13,.03,u)]};
const returnWay=(t0)=>t=>{const u=part(t0,t0+.42,t),v=ease.out(part(t0+.42,t0+1.05,t));return u<1?[mix(FLAP[0],.34,u),mix(FLAP[1]+.02,R,u)+hop(.26,u),mix(FLAP[2]+.03,.27,u)]:[mix(.34,0,v),R,mix(.27,0,v)]};
const calmSpin=t0=>t=>2.4*Math.exp(-Math.max(0,t-t0)*.12);
const WAVE=.06;
const bounce=(d,t)=>{const u=t-T.hit-d*.22;return u<0?0:WAVE*Math.exp(-u*2.6)*Math.exp(-d*.55)*-Math.sin(u*15)};
const LONG=1.64,WIDE=.95,ROUND=2.57;
function lampAt(t){const z=t<.62?0:t<T.hit?-WIDE*ease.both(part(.62,T.hit+.06,t)):-WIDE*Math.cos((t-T.hit-.06)/ROUND*Math.PI*2)*Math.exp(-Math.max(0,t-T.hit)*.3),h=LONG*(1-Math.sqrt(1-(z/LONG)**2));return [0,z,h]}
const giantAt=t=>t<T.hit?GIANT.r+6.6*(1-part(.7,T.hit,t)**2):GIANT.r+bounce(0,t);
const giantTurn=t=>Q.mul(Q.axis(1,0,0,-Math.PI/2*(1-.86*ease.both(part(1.0,1.32,t)))),Q.axis(0,0,1,-.12));
return {CHALK,GIANT,ROW,SHOE,T,WAVE,bounce,calmSpin,clamp,giantAt,giantTurn,lampAt,returnWay,shoeAt,slideAt}});
def('show/cast-finale.js',()=>{
const {R,POCKETS}=$('table.js');
const {ease,mix,part,add,sub,mul,dot,unit}=$('math.js');
const {T,CHALK,slideAt}=$('show/finale-times.js');
const {ARM}=$('show/skeleton.js');
const {run,join,posture,makeBones}=$('show/skeleton-moves.js');
const L=-.115,S=.115,C=1.325,c=.043;                                    // left and right lane, where the cushion is, how high it is
function tigerPlan(dir=1){
const p={
body:[[2.02,-2.5,.40,0,.5,-.2],[2.10,-2.16,.57,0,.24,-.2],[2.17,-1.9,.55,0,.05,-.02],[2.23,-1.66,.555,0,-.1,.15],[2.30,-1.38,.565,0,-.17,.36],[2.365,-1.125,.535,0,-.12,.46],[2.45,-.8,.505,0,.03,.2],[2.535,-.465,.545,0,.17,-.2],[2.60,-.21,.55,0,.06,-.16],[2.69,.142,.53,0,-.1,.18],[2.80,.42,.49,0,-.12,.34],[2.90,.53,.45,0,-.1,.24,0,0,.05],[3.05,.555,.435,0,-.09,.2,0,.05,-.12],[3.2,.545,.44,0,-.07,.26,0,-.05,.14],[3.3,.57,.435,0,.04,.34],[3.38,.76,.52,0,.2,0],[3.46,1.08,.61,0,.22,-.28],[3.6,1.72,.68,0,0,-.2],[3.8,2.6,.5,0,-.3,0]],
feet:[
[{at:2.0,rel:[.7,-.1,L]},{from:2.135,to:2.25,p:[-1.32,c,L]},{from:2.59,to:2.71,p:[.52,0,L]},{from:2.87,to:3.34,p:[C,c,L-.02]},{at:3.48,rel:[.8,-.22,L]},{at:3.7,rel:[.95,-.3,L]}],
[{at:2.0,rel:[.75,-.15,S]},{from:2.10,to:2.22,p:[-1.33,c,S]},{from:2.55,to:2.67,p:[.40,0,S]},{from:2.93,to:3.36,p:[C,c,S+.02]},{at:3.5,rel:[.85,-.25,S]},{at:3.7,rel:[.95,-.3,S]}],
[{at:2.0,rel:[-.85,-.32,L]},{from:2.35,to:2.51,p:[-1.17,0,L]},{from:2.78,to:3.38,p:[.40,0,L-.03]},{at:3.52,rel:[-.85,-.25,L]},{at:3.75,rel:[-.7,-.5,L]}],
[{at:2.0,rel:[-.8,-.36,S]},{from:2.385,to:2.545,p:[-1.1,0,S]},{from:2.83,to:3.40,p:[.50,0,S+.03]},{at:3.54,rel:[-.85,-.25,S]},{at:3.75,rel:[-.7,-.5,S]}]],
tail:[{t:2.0,m:[-.4,-.1,0],e:[-.9,-.25,0]},{t:2.2,m:[-.45,.12,.03],e:[-.95,.05,.05]},{t:2.4,m:[-.4,.22,-.03],e:[-.85,.32,-.05]},{t:2.55,m:[-.45,.02,.02],e:[-.95,.1,.03]},{t:2.7,m:[-.4,.1,.05],e:[-.9,.0,.08]},
{t:2.86,m:[-.2,.62,.1],e:[-.02,.34,.16],w:1},{t:2.95,m:[-.16,.42,-.08],e:[.02,.06,.0],w:1},{t:3.03,m:[-.1,.3,-.26],e:[.02,.045,-.3],w:1},{t:3.08,m:[-.12,.42,-.3],e:[.0,.13,-.46],w:1},{t:3.125,m:[-.16,.62,-.1],e:[-.05,.36,-.3],w:1},{t:3.16,m:[-.16,.42,.05],e:[.02,.065,-.07],w:1},{t:3.23,m:[-.1,.3,.24],e:[.02,.045,.29],w:1},{t:3.29,m:[-.1,.44,.32],e:[.02,.18,.5],w:1},{t:3.42,m:[-.35,.1,.12],e:[-.7,-.05,.25]},{t:3.6,m:[-.45,.05,0],e:[-.95,.02,.0]}],
head:[[2.0,.05,0,0,.35],[2.3,-.05,0,0,.2],[2.6,0,0,0,.3],[2.85,-.08,0,0,.1],[2.98,-.04,-.25,0,.05],[3.08,.0,-1.05,.08,0],[3.2,.0,-1.1,.08,0],[3.3,0,-.3,0,.05],[3.45,.05,0,0,.4],[3.7,0,0,0,.3]],high:.16};
return dir>0?p:flipped(p);
}
function flipped(p){
const z=v=>v&&[v[0],v[1],-v[2]],f=p.feet.map(l=>l.map(s=>({...s,...(s.p?{p:z(s.p)}:{}),...(s.rel?{rel:z(s.rel)}:{})})));
return {...p,body:p.body.map(([t,x,y,q,a,b,yaw=0,roll=0,side=0])=>[t,x,y,-q,a,b,-yaw,-roll,-side]),feet:[f[1],f[0],f[3],f[2]],tail:p.tail&&p.tail.map(k=>({...k,m:z(k.m),e:z(k.e)})),head:p.head&&p.head.map(([t,a,b=0,r=0,j=0])=>[t,a,-b,-r,j])};
}
const lipOf=k=>{const p=POCKETS[k],d=p.r+.0016;return [p.x-p.ax*d,R,p.z-p.az*d]};
const PI=Math.PI,BACK=.7071;
function skeletonPlan(m){
const dir=m.dir,X=x=>x*dir,A=a=>dir>0?a:PI-a,k=POCKETS[m.pocket],s=k.z>0?1:-1,loose=dir>0?1:0,other=1-loose,near=dir*s,lat=i=>i?1:-1,q=.036;
const enter={body:[[3.44,X(-1.95),.46,.1,A(0),-.1,0,.1],[3.54,X(-1.62),.60,.098,A(0),-.05,0,.12],[3.62,X(-1.4),.50,.096,A(0),-.2,0,.12]],feet:[[],[]]};
enter.feet[loose].push({at:3.44,rel:[.12,-.3,q*lat(loose)]},{at:3.55,rel:[.34,-.16,q*lat(loose)]});enter.feet[other].push({at:3.44,rel:[-.1,-.36,q*lat(other)]},{at:3.56,rel:[-.3,-.24,q*lat(other)]});
const sprint=run(3.66,T.slip-.001,[X(-1.3),.094],[X(-.13),.094],{pace:.125,first:loose,up:.02,lean:-.3});
const slip={body:[[T.slip+.03,X(-.07),.405,.1,A(0),-.1,0,.1],[T.slip+.09,X(-.02),.40,.115,A(0),.45,0,.0,.3],[T.slip+.16,X(slideAt(T.slip+.16)[0]),.27,.12,A(.1),1.15,0,-.05,.3]],feet:[[],[]]};
slip.feet[loose].push({from:T.slip,to:T.slip+.035,p:[X(CHALK[0]),.026,CHALK[1]]},{at:T.slip+.11,rel:[.33,.1,.05*lat(loose)]},{at:T.slip+.24,rel:[.30,.31,.07*lat(loose)]},{at:T.slip+.42,rel:[.36,.2,.11*lat(loose)]},{at:T.slip+.56,rel:[.33,.27,.09*lat(loose)]});
slip.feet[other].push({at:T.slip+.06,rel:[-.16,-.2,.04*lat(other)]},{at:T.slip+.2,rel:[.33,.06,.06*lat(other)]},{at:T.slip+.33,rel:[.28,.3,.09*lat(other)]},{at:T.slip+.5,rel:[.37,.17,.1*lat(other)]});
for(let t=T.slip+.24;t<T.slip+.67;t+=.06){const [x,z]=slideAt(t);slip.body.push([t,X(x),.068+.012*Math.sin((t-T.slip)*31),z,A(.1+.5*(t-T.slip-.24)),1.42,.1*Math.sin((t-T.slip)*17),-.1])}
const g=T.slip+.72,rise={body:[[g,X(.865),.09,.03,A(.32),1.2,0,-.2],[g+.09,X(.9),.17,.0,A(.3),.25,0,.3],[g+.17,X(.955),.33,-.02*near,A(.35*near),-.35,0,.3]],feet:[[],[]]};
rise.feet[loose].push({from:g+.06,to:g+.19,p:[X(.985),0,.03+.03*lat(loose)*dir]});rise.feet[other].push({at:g-.02,rel:[.3,.1,.05*lat(other)]},{from:g+.1,to:g+.24,p:[X(.93),0,.03+.05*lat(other)*dir]});
const p0=[X(.98),-.03*s],p1=[X(1.345),-.40*s],p2=[X(1.35),.19*s],at=[X(1.03),.39*s],b0=g+.2,b1=b0+.25,b2=b1+.5;
const loop1=run(b0,b1,p0,p1,{pace:.125,first:other,y:.02,lane:.03}),loop2=run(b1,b2,p1,p2,{pace:.125,first:other,y:c,lane:.03});
loop1.feet.flat().forEach(f=>{f.p[1]=Math.abs(f.p[0])>1.26?c:0});
const w1=A(Math.atan2(.37*s,.365)),w2=A(-PI/2*s),face=A(s>0?-1.25*PI:1.25*PI),fix=(p,v)=>p.body.forEach(e=>{e[4]=v});fix(loop1,w1);fix(loop2,w2);
const stop=b2+.03,B=[at[0],at[1]],f=[-BACK*dir,-BACK*s],r=[-f[1],f[0]],ft=(i,d)=>[B[0]+f[0]*d+r[0]*.055*lat(i),0,B[1]+f[1]*d+r[1]*.055*lat(i)];
const lean=.88,low=.17,end={body:[[stop+.09,mix(p2[0],B[0],.55),.47,mix(p2[1],B[1],.55),mix(w2,face,.5),-.1,0,.1],[stop+.2,B[0],.33,B[1],face,.1,0,.2],[stop+.3,B[0]+f[0]*.02,low+.01,B[1]+f[1]*.02,face,lean-.05,0,.35],[T.tap+.04,B[0],low,B[1],face,lean,0,.35],[T.tap+.12,B[0],low+.01,B[1],face,lean-.1,0,.3]],feet:[[],[]]};
end.feet[0].push({from:stop+.17,to:T.tap+.16,p:ft(0,.02)});end.feet[1].push({from:stop+.2,to:T.tap+.2,p:ft(1,.05)});
const J=[X(.95),.30*s],turn=A(s>0?-PI/2:1.5*PI),h0=T.card,stand={body:[[T.tap+.24,mix(B[0],J[0],.6),.36,mix(B[1],J[1],.6),mix(face,turn,.75),.0,0,.1],[h0,J[0],.417,J[1],turn,.02,0,0],[h0+.35,J[0],.424,J[1],turn,.03,.03,-.03],[h0+.7,J[0],.417,J[1],turn,.02,-.03,0],[h0+1.05,J[0],.424,J[1],turn,.03,.03,-.03],[h0+1.4,J[0],.42,J[1],turn,.02,0,0]],feet:[[],[]]};
for(const i of [0,1])stand.feet[i].push({from:T.tap+.27+.03*i,to:99,p:[J[0]+Math.sin(turn)*.05*lat(i),0,J[1]+Math.cos(turn)*.05*lat(i)]});
const plan=join(enter,sprint,slip,rise,loop1,loop2,end,stand),lip=lipOf(m.pocket),hand=dir*s>0?0:1,free=1-hand,tip=[lip[0]-k.ax*R*.92,R*1.68,lip[2]-k.az*R*.92],poke=t=>{const u=t<T.tap?ease.in(part(T.tap-.09,T.tap,t)):1-ease.out(part(T.tap+.05,T.tap+.3,t));return u},hold=[.13,-.06,.15];
const goal=[...tip],off=[0,0,0],reachAt=u=>[tip[0]-k.ax*(.082+.05*(1-u))+off[0],tip[1]+.074+.016*(1-u)+off[1],tip[2]-k.az*(.082+.05*(1-u))+off[2]];
plan.hands=[];
const fly=[{t:T.slip-.02,run:1},{t:T.slip+.1,r:[.1,.2,.12]},{t:T.slip+.2,r:[.12,.16,.2]},{t:T.slip+.34,r:[.2,.1,.13]},{t:T.slip+.48,r:[.1,.17,.2]},{t:T.slip+.66,r:[.14,.08,.16]},{t:g+.1,r:[.13,-.1,.12]},{t:g+.24,run:1}];
plan.hands[hand]=[...fly,{t:b2,run:1},{t:T.lip-.03,r:[-.06,-.05,.12]},{t:T.tap-.24,p:reachAt(0)},{t:T.tap-.09,p:reachAt(0)},{t:T.tap,p:reachAt(1),how:ease.in},{t:T.tap+.05,p:reachAt(1)},{t:T.tap+.2,r:[.07,-.02,.01]},{t:T.card-.07,r:[.065,.0,.0]},{t:T.card+.06,r:hold,how:ease.back}];
plan.hands[free]=[...fly.map(e=>({...e,t:e.t+.03})),{t:b2,run:1},{t:T.lip,r:[.1,-.17,.04]},{t:T.tap+.12,r:[.1,-.17,.04]},{t:T.card,r:[-.01,-.2,.1]}];
const one=v=>hand?[0,v]:[v,0];plan.point=[[T.lip-.1,0,0],[T.tap-.2,...one(1)],[T.tap+.1,...one(1)],[T.tap+.22,0,0]];plan.finger=[];plan.finger[hand]=t=>t>T.tap-.3&&t<T.tap+.2?{p:t<T.tap?sub(goal,[k.ax*.05*(1-poke(t)),-.006*(1-poke(t)),k.az*.05*(1-poke(t))]):goal,k:Math.min(1,(t-T.tap+.3)/.08,(T.tap+.2-t)/.1)}:null;
const over=near>0?PI:-PI;plan.head=[[3.5,0,0,0,.15],[T.slip,0,-.1,0,.2],[T.slip+.1,0,.5,0,.5],[T.slip+.3,.2,1.1,.1,.55],[g,-.3,.9,0,.3],[g+.2,0,0,0,.15],[b2,0,0,0,.1],[T.lip,.0,.12,0,.02],[T.tap+.05,.0,.12,0,.0],[T.tap+.13,over,-.05,0,.0],[T.tap+.2,over,-.05,0,.25],[T.card-.02,0,0,0,.0],[T.card+.2,0,.05,.1,.12],[T.end,0,.05,-.06,.1]];
plan.high=.1;
const b=makeBones(),arm=plan.hands[hand],at1=arm.filter(e=>e.p),us=at1.map((e,i)=>i<2?0:1);for(let n=0;n<8;n++){posture(b,plan,T.tap);const q=b.tips[hand],w=b.p[ARM[hand]+2],e=sub(tip,q),d=unit(sub(q,w)),l=dot(e,d);for(let a=0;a<3;a++){off[a]+=d[a]*l;goal[a]+=e[a]-d[a]*l}at1.forEach((e,i)=>{e.p=reachAt(us[i])})}
plan.arm=hand;plan.loose=loose;plan.spot=J;plan.turn=turn;return plan;
}
return {flipped,lipOf,skeletonPlan,tigerPlan}});
def('show/moves-finale.js',()=>{
const {R,POCKETS}=$('table.js');
const {part}=$('math.js');
const {schedule,carry,between}=$('show/tape.js');
const {T,GIANT,ROW,CHALK,shoeAt,slideAt,returnWay,calmSpin}=$('show/finale-times.js');
const {tigerPlan}=$('show/cast-finale.js');
const {falls}=$('show/tiger-moves.js');
function build(rig,o){
const dir=o.other?-1:1,k=.8+.35*o.vary,m={dir,row:[],stripe:0,plan:[],last:0,pocket:3,shoe:null,cue:null},P=GIANT,s=rig.sim;
rig.brake(T.take,T.hit,.35);
rig.at(T.hit-.012,()=>{for(let i=0;i<16;i++)if(s.on(i)){let dx=s.x[i]-P.x,dz=s.z[i]-P.z,d=Math.hypot(dx,dz);if(d<.008){const a=rig.rnd()*6.283;dx=Math.cos(a);dz=Math.sin(a);d=1}const v=(1.05+2.5*Math.exp(-d/.42))*k;rig.move(i,s.vx[i]*.25+dx/d*v,s.vz[i]*.25+dz/d*v)}});
rig.brake(T.hit+.12,T.tail1,1.7).brake(T.tail1,T.ramps,2.6);rig.guard([0,8],T.take,T.ramps+.4);
for(const p of falls(tigerPlan(dir)))if(p.y<.02)rig.shove(p.t-.13,p.to,()=>[p.x*dir,p.z*dir],.066,.7);
rig.shove(1.8,T.slip,()=>[CHALK[0]*dir,CHALK[1]],.03,.5).shove(3.6,T.slip+.1,t=>[Math.min(-.02,-1.36+(t-3.6)*2.35)*dir,.095,1.2*dir,0],.075,.6);
rig.at(T.row,()=>{
const l=rig.left,n=l.length;m.last=l.includes(8)?8:0;let rest=l.filter(i=>i!==m.last);const spot=[.66*dir,-.24],far=(i,x,z)=>Math.hypot(rig.where(i)[0]-x,rig.where(i)[1]-z);
const st=rest.filter(i=>i>8);m.stripe=n>1&&(st.length?st:rest).sort((a,b)=>far(a,...spot)-far(b,...spot))[0]||0;if(m.stripe){rest=rest.filter(i=>i!==m.stripe);rig.guard([m.stripe],T.row,T.ramps);rig.lead(m.stripe,spot[0],spot[1],2.4,T.slip,T.nudge)}
const want=Math.min(rest.length,n>=11?5:n>=9?4:n>=6?3:n>=4?2:n>=3?1:0);m.row=rest.sort((a,b)=>Math.abs(rig.where(a)[0])-Math.abs(rig.where(b)[0])).slice(0,want).sort((a,b)=>rig.where(a)[1]-rig.where(b)[1]);rest=rest.filter(i=>!m.row.includes(i));
m.row.forEach((i,q)=>{const z=(q-(want-1)/2)*ROW,end=z<-.01?T.tail1:T.tail2;rig.guard([i],T.row,end);rig.lead(i,0,z,T.row,T.line,end,22)});
rig.guard(rest,T.row+.3,T.ramps);if(m.last)rig.lead(m.last,.84*dir,.3,2.2,T.slip,T.ramps,6);
for(const i of [0,...rest])rig.push(T.row+.2,T.tail2,(q,dt)=>{if(q.on(i)&&Math.abs(q.x[i])<.13&&Math.abs(q.z[i])<.42){const g=Math.sign(q.x[i])||1;rig.move(i,q.vx[i]+g*6*dt,q.vz[i])}});
});
const flick=(sign,t)=>rig.at(t,()=>{const p=POCKETS[sign<0?1:4];for(const i of m.row)if(s.on(i)){const z=s.z[i];if(sign<0?z<-.01:z>=-.01)rig.at(t+Math.abs(z)*.11,()=>{const dx=p.x-s.x[i],dz=p.z-s.z[i],d=Math.hypot(dx,dz);rig.move(i,dx/d*2.7,dz/d*2.7)})}});flick(-1,T.tail1);flick(1,T.tail2);
rig.shove(T.slip+.1,T.slip+.72,t=>[...slideAt(t,dir),1.5*dir*(1-part(T.slip+.12,T.slip+.68,t)),0],.17,.8);
rig.at(T.nudge,()=>{if(m.stripe&&s.on(m.stripe)){const a=shoeAt(T.nudge,dir),[x,z]=rig.where(m.stripe),dx=x-a[0],dz=z-a[2],d=Math.hypot(dx,dz)||1;rig.move(m.stripe,dx/d*.55,dz/d*.55)}});
if(!o.scratch)rig.lead(0,0,0,T.slip+.5,T.ramps+.25,T.ramps+.3,20);
rig.brake(T.nudge+.03,T.ramps,16);
rig.at(T.ramps,()=>{
const l=rig.left;if(!m.last||!l.includes(m.last))m.last=l.includes(8)?8:l.sort((a,b)=>rig.where(b)[0]*dir-rig.where(a)[0]*dir)[0]||0;const all0=rig.rest(rig.on(0)?[...l,0]:l),c=all0.find(b=>b.id===0),list=all0.filter(b=>b.id),sh=shoeAt(T.ramps,dir),n=list.length-(m.last?1:0);
if(n>0)list.push({id:'shoe',x:sh[0],z:sh[2]});const all=n+(n>0?1:0),slow=all<=5,most=slow?5:9,step=slow?T.step*2:T.step,first=T.beat+(slow?0:Math.max(0,most-all))*step,beats=[];for(let i=0;i<all;i++)beats.push(first+(i%most)*step);beats.sort((a,b)=>a-b);
const still=c?[[0,R,0],[c.x,R,c.z]]:[];
m.plan=schedule(rig.rnd,list,beats,{from:T.ramps+.03,still,last:m.last?{id:m.last,pockets:dir>0?[3,2]:[5,0],time:T.lip}:null});const g=m.plan.find(q=>q.lip),b=m.plan.find(q=>q.id==='shoe');m.pocket=g?g.k:dir>0?3:5;m.shoe=b||null;carry(rig,m.plan);
if(c){const w=between(c,{x:0,z:0},[.3,.42,.55,.7,.9,1.1].map(q=>T.ramps+q),.3,list,m.plan,T.tap);m.cue=w.from;rig.at(w.from,()=>{if(rig.on(0))rig.guide(0,w.at,calmSpin(w.from+.1))})}
});
rig.at(T.tap,()=>{if(m.last&&rig.path[m.last]){const p=POCKETS[m.pocket];const w=rig.path[m.last];w.x+=p.ax*.004;w.z+=p.az*.004;rig.free(m.last,p.ax*.32,p.az*.32)}});
rig.at(T.tap+.2,()=>{if(!rig.on(0)){m.back=T.tap+.2;s.r[0]=R;rig.path[0]=null;rig.guide(0,returnWay(m.back),calmSpin(m.back))}});
m.end=T.end;return m;
}
function rate(rig,m,o){let g=rig.down.length*10;if(m.last===8||!o.had8)g+=6;g+=Math.min(5,m.plan.length)*2+Math.min(3,m.row.length)*3+(m.stripe>8?3:0);if(m.back&&!o.scratch)g-=8;return g}
const good=(rig,m,o)=>(m.last===8||!o.had8)&&(m.row.length>2&&m.stripe>8||rig.down.length<9)&&(!m.back||o.scratch);
return {T,build,good,rate}});
def('show/take.js',()=>{
const {CHINA}=$('data.js');
const {Sim,cueSpeed,FALLING,POTTED}=$('physics.js');
const {setTwist,clearTwist}=$('twists.js');
const {Tape,Rig,DT}=$('show/tape.js');
const finale=$('show/moves-finale.js');
const LEADIN=.5,TRIES=4,MOVES={finale};
const gone=s=>s===FALLING||s===POTTED;
function contact(start,cmd){
const s=new Sim();s.lite=true;s.copy(start);s.strike(cmd.angle,cueSpeed(cmd.power),cmd.side,cmd.up);let seen=0;
for(let n=0;n<4800&&s.busy;n++){s.step();for(;seen<s.log.length;seen++){const e=s.log[seen];if(e.type==='hit'&&e.a===0)return e}if(gone(s.state[0]))return null}return null;
}
const over=(sim,t0)=>sim.time>=t0+CHINA.realTime-1e-9;
function facts(sim,hit){const natural=[];for(let i=1;i<16;i++)if(gone(sim.state[i]))natural.push(i);return {hit:true,t0:hit.t,ball:hit.b,x:hit.x,z:hit.z,natural,pots:natural.length,scratch:gone(sim.state[0]),clicks:sim.log.filter(e=>e.type==='hit').length}}
function* make(start,cmd,o){
const hit=contact(start,cmd);if(!hit)return null;const t0=hit.t,strike=()=>{const s=new Sim().copy(start);s.strike(cmd.angle,cueSpeed(cmd.power),cmd.side,cmd.up);return s};
const s=strike(),lead=Math.max(0,Math.floor((t0-LEADIN)/DT)),name=MOVES[o.scene]?o.scene:'finale',moves=MOVES[name],tape=new Tape(lead*DT-t0,LEADIN+moves.T.end+.1);let n=0;while(n<lead){s.step();n++}tape.add(s);while(!over(s,t0)){s.step();tape.add(s)}
const f=facts(s,hit),log=s.log.map(e=>({...e,t:e.t-t0})),down=log.filter(e=>e.type==='down'&&e.a>0).map(e=>({id:e.a,t:e.t,k:e.b})),intro=tape.n,had8=!f.natural.includes(8);
const base={scene:name,other:!!o.other,seed:o.seed,facts:f,goal:o.goal||null,shot:{cmd,cue:o.cue||'maple',steep:o.steep??.05,x:start.x[0],z:start.z[0],r:start.r[0]}};
yield {...base,scene:'intro',tape,from:tape.from,to:CHINA.realTime,down,log,marks:{dir:o.other&&name==='finale'?-1:1},twist:null};
let best=null;for(let v=0;v<TRIES;v++){
const sim=new Sim().copy(s),t=new Tape(tape.from,LEADIN+moves.T.end+.1);t.p.set(tape.p);t.q.set(tape.q);t.s.set(tape.s);t.n=intro;const rig=new Rig(sim,t,t0,(o.seed+v*977)>>>0),c={other:!!o.other,vary:(v*.61803)%1,scratch:f.scratch,had8};let twist=null;
if(o.twist){const fx=setTwist(sim,o.twist,(o.seed+v*131)>>>0);fx.struck();twist={id:o.twist,d:fx.d,from:CHINA.realTime,to:moves.TWIST||1.6,events:fx.events};rig.at(twist.to,()=>clearTwist(sim))}
const marks=moves.build(rig,c);for(let k=0;sim.time-t0<moves.T.end;k++){rig.step();if(k%40===39)yield}
const all=[...down,...rig.down],ids=new Set(all.map(d=>d.id)),full=ids.size===15&&all.length===15,score=(full?1000:0)+moves.rate(rig,marks,c);
if(!best||score>best.score)best={...base,try:v,score,full,tape:t,from:tape.from,to:moves.T.end,down:all,log:[...log,...rig.log],marks,twist:twist&&{...twist,events:twist.events.map(e=>({...e,t:e.t-t0}))}};
if(full&&(!moves.good||moves.good(rig,marks,c)))break;yield;
}
return best;
}
function takeNow(start,cmd,o){const g=make(start,cmd,o);let r=g.next();while(!r.done)r=g.next();return r.value}
const count=(take,t)=>{let n=0;for(const d of take.down)if(d.t<=t)n++;return n};
return {LEADIN,MOVES,TRIES,contact,count,facts,make,over,takeNow}});
def('show/act.js',()=>{
const {Q,clamp,mix,ease,part,smooth}=$('math.js');
const {flow}=$('show/pose.js');
const {Burst,BOARD,board}=$('show/things.js');
const {count}=$('show/take.js');
const DEG=Math.PI/180;
const cam=(eye,at,fov=.8,up=[0,1,0])=>({eye,at,fov,up,near:.03,far:900,shift:[0,0]});
function ride(keys,t,dir=1){const k=flow(keys,t);return cam([k[0]*dir,k[1],k[2]],[k[3]*dir,k[4],k[5]],k[6])}
function level(keys,t,how=u=>u){const n=keys.length;if(t<=keys[0][0])return keys[0][1];for(let i=1;i<n;i++)if(t<keys[i][0])return mix(keys[i-1][1],keys[i][1],how(part(keys[i-1][0],keys[i][0],t)));return keys[n-1][1]}
const felt=t=>ride([[-.5,.36,.085,.76,.34,.085,.0,.9],[0,.42,.078,.74,.46,.075,.0,.82],[.35,.45,.082,.73,.5,.07,.02,.76],[.62,.47,.09,.72,.52,.075,.03,.74]],t);
class Act{
constructor(show){this.show=show;this.app=show.app;this.v=show.app.view;this.g=show.g;this.paper=show.paper}
open(take){
this.take=take;this.m=take.marks||{dir:1};this.dir=this.m.dir||1;this.burst=new Burst();this.many=this.v.level==='low'?.55:1;
const l=take.log.filter(e=>e.type==='hit'&&e.t>=0&&e.t<=.6).map(e=>e.t),last=clamp(l[Math.max(0,l.length-4)]??.3,.14,.4);this.clicks=[[-.06,1],[0,.5],[.02,.42],[.09,.62],[last-.04,.6],[last+.03,.25],[.57,.2]];this.make();
}
make(){}
pose(){}                                                               // where tiger and skeleton are
cast(){}                                                               // draws what throws a shadow, besides the guests
flats(){}                                                              // marks on the cloth
solid(v,t){this.sign(t)}                                               // solid things
glass(){}                                                              // see-through things
change(){}                                                             // parts of the table that move
lamp(){return [0,0,0]}                                                 // x, z, how much higher
light(){return 1}
wave(){return null}
flap(t){return this.m.back!==undefined?smooth(this.m.back-.16,this.m.back,t)*(1-smooth(this.m.back+.5,this.m.back+.75,t)):0}
shades(){return false}                                                 // are there real shadows now?
sun(){return [0,0]}
jolt(){return 0}                                                       // how much the picture shakes, in meters
pace(t){return t<.6?level(this.clicks,t):this.tempo(t)}                // seconds of the show for one second of yours
tempo(){return 1}
words(){return ''}
shots(){return [[-99,felt]]}                                           // [[from when, t => cam(…)], …]
tall(){return this.shots()}                                            // the same for the upright highlight
calm(){return cam([.75,1.72,2.75],[0,-.02,-.06],.66)}                  // the one quiet camera for people who want less motion
shot(t,tall=false){const l=tall?this.tall():this.shots();let f=l[0];for(const s of l)if(s[0]<=t)f=s;return f?f[1](t):this.calm()}
get cues(){return []}                                                  // [[time, sound => …], …]
get music(){return []}                                                 // [[time, true, false or 'room'], …]
get cuts(){return [[0,this.take.to]]}                                  // the parts that make up the highlight
targets(){return []}                                                   // things you can tap in a replay: {id, x, y, z, r}
sign(t,o={}){this.show.sign(count(this.take,t),{x:BOARD.x*this.dir,...o})}
free(){}
}
const facing=a=>Q.axis(0,1,0,a);
return {Act,DEG,Q,board,cam,clamp,ease,facing,felt,level,mix,part,ride,smooth}});
def('show/show.js',()=>{
const {clamp,smooth}=$('math.js');
const {R,FOOT}=$('table.js');
const {POTTED,MOVING}=$('physics.js');
const {Stand,DT}=$('show/tape.js');
const {Fx,TRAIN,twist}=$('twists.js');
const {TwistLook}=$('fxview.js');
const {cuePose,strokeGap,inTray}=$('play.js');
const {Camera,viewGoal}=$('cameras.js');
const {h}=$('dom.js');
const S=$('shaders.js');
const {tiger,skeleton,SOFT}=$('show/guests.js');
const {cam}=$('show/act.js');
const {Paper,BOARD,PARTED,board}=$('show/things.js');
const NONE=[0,0,0,0],MOON=[95,224,208],GOLD=[255,196,60],WHITE=[255,255,255];
function mark(v,g,k=1){
if(k<=.01)return;const f=v.flats,{x,z,a}=g,p=.5+.5*Math.sin(v.time*4.2),bx=FOOT-Math.cos(a)*R*1.12,bz=Math.sin(a)*R*1.12,add={list:'add'};
f.glow(x,z,.17,MOON,(.3+.14*p)*k);f.ring(x,z,2*R,.0026,MOON,.85*k,add);f.ring(x,z,2*R*.66,.002,MOON,.7*k,add);f.ring(x,z,2*R*.33,.002,GOLD,.95*k,add);f.disc(x,z,.0052,GOLD,k,add);
for(const [r,c,q] of [[.052+.004*p,MOON,.55],[.034,MOON,.7],[.017,GOLD,.9]])v.sprites.add(bx,R,bz,r,c[0]/255,c[1]/255,c[2]/255,q*k,3);v.sprites.add(bx,R,bz,.011,1,.86,.45,k,1);
}
class Show{
constructor(app,guests,acts){
Object.assign(this,{app,g:guests,kinds:acts,acts:{},act:null,take:null,t:0,speed:1,playing:false,on:false,view:'show',tall:false,parts:null,part:0,loud:true,was:''});const v=app.view;this.paper={board:new Paper(v,768,336),card:new Paper(v,512,340)};
this.stand=new Stand();this.look=new TwistLook();this.lens=new Camera();this.word=h('p',{class:'filmword','aria-live':'polite'});this.tag=h('p',{class:'filmtag'});this.roll={state:new Uint8Array(16),vx:new Float32Array(16),vz:new Float32Array(16)};
}
open(take,{from=take.from,clip=false,tall=clip,view='show',tag=''}={}){
this.wear(take);this.parts=clip?this.act.cuts:null;this.tall=tall;this.view=view;this.part=0;this.t=clip?this.from:clamp(from,take.from,take.to);this.playing=true;this.tag.textContent=tag;
if(!this.on){this.on=true;this.app.ui.root.append(this.word,this.tag);this.app.ui.root.classList.add('film24')}return this;
}
swap(take){this.wear(take);this.playing=true}
wear(take){this.take=take;const k=take.scene;this.act=this.acts[k]||(this.acts[k]=new this.kinds[k](this));if(this.act.take!==take)this.act.open(take);this.fx=take.twist?new Fx(take.twist.id,take.twist.d):null}
get from(){return this.parts?this.parts[0][0]:this.take.from}
get to(){return this.parts?this.parts[this.parts.length-1][1]:this.take.to}
seek(t){this.t=clamp(t,this.from,this.to);if(this.parts){this.part=0;while(this.part<this.parts.length-1&&this.t>this.parts[this.part][1])this.part++;if(this.t<this.parts[this.part][0])this.t=this.parts[this.part][0]}}
get length(){return this.parts?this.parts.reduce((s,[a,b])=>s+b-a,0):this.take.to}
get clock(){if(!this.parts)return this.t;let s=0;for(let i=0;i<this.part;i++)s+=this.parts[i][1]-this.parts[i][0];return s+this.t-this.parts[this.part][0]}
go(c){if(!this.parts){this.seek(c);return}for(let i=0;i<this.parts.length;i++){const [a,b]=this.parts[i];if(c<=b-a||i===this.parts.length-1){this.part=i;this.t=clamp(a+c,a,b);return}c-=b-a}}
run(dt){
if(!this.playing)return;const a=this.act;let left=Math.min(dt,.1)*this.speed,t=this.t;const from=t;
while(left>1e-6){const s=Math.min(left,1/240);t+=s*a.pace(t);left-=s;const end=this.parts?this.parts[this.part][1]:this.to;if(t>=end){this.sounds(from,end);if(this.parts&&this.part<this.parts.length-1){this.part++;this.t=this.parts[this.part][0];this.retune();return}this.t=end;this.playing=false;return}}
this.sounds(from,t);this.t=t;
}
sounds(a,b){
if(!this.loud)return;const s=this.app.sound;for(const e of this.take.log)if(e.t>=a&&e.t<b)s.hear(e);for(const [t,f] of this.act.cues)if(t>=a&&t<b)f(s,this);for(const [t,on] of this.act.music)if(t>=a&&t<b)this.tune(on);
}
rolling(){const k=this.take.tape,n=clamp(Math.floor((this.t-k.from)/DT),0,k.n-2),r=this.roll;for(let i=0;i<16;i++){const m=k.s[n*16+i]===MOVING,p=n*48+i*3,q=p+48;r.state[i]=m?MOVING:0;if(m){const x=(k.p[q]-k.p[p])/DT,z=(k.p[q+2]-k.p[p+2])/DT,l=Math.hypot(x,z);r.vx[i]=l>9?0:x;r.vz[i]=l>9?0:z}}return r}
tune(on,late=0){
const s=this.app.sound;if(on==='room'){s.music(this.app.musicName||this.app.worn.room);s.quiet(false,.5);return}if(!on||this.speed!==1){s.quiet(true);return}
s.tuneName='';s.music('show');if(late>0&&s.tune&&s.ctx){const q=60/s.tune.bpm/4,n=Math.max(0,Math.ceil((late-.19)/q));s.tune.step=n;s.tune.at=s.ctx.currentTime+n*q+.25-late}s.quiet(false);
}
retune(){let w=null;for(const m of this.act.music)if(m[0]<=this.t)w=m;if(w)this.tune(w[1],this.t-w[0]);else this.tune(false)}
get frame(){if(!this.tall)return null;const v=this.app.view,k=v.el.height/v.h,hh=v.h*.86,w=Math.min(v.w*.96,hh*9/16),H=w*16/9;return {x:(v.w-w)/2,y:(v.h-H)*.3,w,h:H,k}}
camera(t){
const v=this.app.view,a=this.act,s=this.app.data.settings,walls=v.look().walls;let c;
if(this.view==='top'){const l=this.lens;l.motion=false;l.size(v.w,v.h,[0,0,0,90]);l.sx=l.sy=0;l.jump(viewGoal(l,'top',{x:0,z:0}));l.step(0);const o=l.out(null);return {...o,near:.03,far:900}}
if(this.view==='low')c=cam([-.2,.1,.35],[.66,.36,0],.95);else c=s.motion||this.tall?a.shot(t,this.tall):a.calm(t);
if(walls){let k=1;for(let i=0;i<3;i++){const d=c.eye[i]-c.at[i],lo=walls[0][i],hi=walls[1][i],e=c.eye[i];if(i===1&&e<hi)continue;if(e<lo&&d<0)k=Math.min(k,(lo-c.at[i])/d);else if(e>hi&&d>0)k=Math.min(k,(hi-c.at[i])/d)}if(k<1&&k>.2){c={...c,eye:c.eye.map((e,i)=>c.at[i]+(e-c.at[i])*k),fov:Math.min(1.5,2*Math.atan(Math.tan(c.fov/2)/k))}}}
const wide=this.tall?9/16:v.w/v.h;if(!this.tall&&wide<1.3)c={...c,fov:Math.min(1.75,2*Math.atan(Math.tan(c.fov/2)*1.3/wide))};
const j=s.shake&&s.motion?a.jolt(t):0;if(j>1e-4){const w=[Math.sin(t*97)*j,Math.sin(t*131+1)*j,Math.sin(t*113+2)*j*.6];c={...c,eye:c.eye.map((e,i)=>e+w[i]),at:c.at.map((e,i)=>e+w[i]*.6)}}
return c;
}
sign(n,o={}){const s=this.app;board(s.view,this.paper.board,{x:BOARD.x,text:n+'/15',midnight:s.data.settings.board==='midnight'&&s.save.found>=20,...o})}
cue(t){const q=this.take.shot;if(!q)return [];const u=t+this.take.facts.t0,c=q.cmd;return u>.25?[]:[cuePose(q.cue,q.x,q.r,q.z,c.angle,c.side,c.up,q.steep,u<0?strokeGap(u,c.power):-Math.min(.05,u*.6),{alpha:clamp(1-u*5,0,1)})]}
twist(t){
const w=this.take.twist,f=this.fx;if(!w||t<w.from||t>w.to+.3)return 0;f.live=true;f.t=t-w.from;f.posts=[0,0,0];f.charges=2;const l=this.look;l.clear();for(const e of w.events)if(e.t<=t){const u=t-e.t;if(e.type==='post'){f.posts[e.k]++;l.hot[e.k]=Math.max(l.hot[e.k],Math.exp(-4.5*u))}else if(e.type==='boost'){f.charges--;l.kick=Math.exp(-4*u)}else if(e.type==='portal'){const q=Math.exp(-3*u);l.warp=[q,q]}}
if(f.id==='train')f.train=-TRAIN.end+Math.max(0,f.t-TRAIN.start)*TRAIN.speed;return smooth(w.from,w.from+.16,t)*(1-smooth(w.to,w.to+.3,t));
}
words(t){const w=this.take.twist;return this.act.words(t)||(w&&t>w.from+.02&&t<w.from+.95?twist(w.id).name:'')}
scene(){
const v=this.app.view,t=this.t,a=this.act,k=this.take,s=this.stand.seek(k.tape,t),g=this.g,p=a.lamp(t);
g.hide();a.pose(t);v.lampSwing[0]=p[0];v.lampSwing[1]=p[1];v.lampSwing[2]=p[2];v.lampOn=a.light(t);v.wave=a.wave(t)||NONE;v.flap=a.flap(t);
const f=this.frame,c=this.camera(t);if(f)v.camera(c,f.w,f.h);else v.camera(c);
if(a.shades(t)){v.shadow=g.shadow;const [x,z]=a.sun(t);g.shadow.paint(kit=>{g.cast(kit);a.cast(kit,t)},x,z)}else g.shadow.on=false;
const w=this.twist(t),down=k.down.filter(d=>d.t<=t&&s.state[d.id]===POTTED).sort((x,y)=>x.t-y.t),o={sim:s,at:(i,q)=>s.at(i,q),cues:this.cue(t),tray:i=>inTray(s,down,i,t)};
if(w)this.look.flats(v,this.fx,v.time,w);a.flats(v,t);a.change(o,t);
if(k.goal&&t<.5){mark(v,k.goal,1-smooth(.04,.4,t));if(t>0)v.flats.ring(k.facts.x,k.facts.z,R-.001,.0022,WHITE,.9*(1-smooth(.15,.5,t)))}
o.solid=()=>{if(w)this.look.solids(v,this.fx,v.time,w);g.draw(v);a.solid(v,t)};o.glass=()=>{a.glass(v,t);a.burst.paint(v.sprites,t)};if(f)o.frame=[Math.round(f.x*f.k),Math.round((v.h-f.y-f.h)*f.k),Math.round(f.w*f.k),Math.round(f.h*f.k)];
const b=f||{x:0,y:0,w:v.w,h:v.h},put=(e,y)=>{e.style.transform=`translate(${(b.x+b.w/2).toFixed(0)}px,${(b.y+b.h*y).toFixed(0)}px) translate(-50%,-50%)`},text=this.app.data.settings.captions?this.words(t):'';if(text!==this.was){this.was=text;this.word.textContent=text;this.word.classList.toggle('on',!!text)}if(text)put(this.word,.8);if(this.tag.textContent)put(this.tag,.045);
return o;
}
early(){
const v=this.app.view,sh='#define SHADOW\n',ball=(v.detail>0?'#define MIRROR\n':'')+sh,l=[v.program('cue',S.cueVS,S.cueFS),v.program('cloth'+sh,S.clothVS,sh+S.clothFS),v.program('ball'+ball,S.ballVS,S.ballFS(ball))];
for(const k of [sh,PARTED,tiger.COAT,skeleton.VARIANT])l.push(v.program('kit'+k,S.kitVS(k),S.kitFS(k)));for(const k of ['',PARTED,SOFT,skeleton.VARIANT])l.push(v.program('depth'+k,S.kitVS(k),S.depthFS));return l;
}
*warm(take,times){const v=this.app.view;this.open(take);this.playing=false;for(const t of times){this.seek(t);v.flats.clear();v.sprites.n=0;v.draw(this.scene(),[0,0,64,36]);yield}this.close()}
close(){const v=this.app.view;v.lampSwing[0]=v.lampSwing[1]=v.lampSwing[2]=0;v.lampOn=1;v.wave=NONE;v.flap=0;v.shadow=null;this.g.shadow.on=false;this.g.hide();this.playing=this.on=false;this.word.remove();this.tag.remove();this.was='';this.word.textContent='';this.word.classList.remove('on');this.app.ui.root.classList.remove('film24')}
free(){for(const k in this.acts)this.acts[k].free();this.acts={};this.paper.board.free();this.paper.card.free()}
}
return {Show,mark}});
def('show/finale.js',()=>{
const {Act,cam,ride,level,facing,felt}=$('show/act.js');
const {Q,TAU,random,clamp,mix,ease,part,smooth}=$('math.js');
const {R,POCKETS,RAILS}=$('table.js');
const {RAIL_TOP}=$('model.js');
const {T,GIANT,CHALK,shoeAt,lampAt,giantAt,giantTurn}=$('show/finale-times.js');
const {tigerPlan,skeletonPlan,lipOf}=$('show/cast-finale.js');
const {falls}=$('show/tiger-moves.js');
const {hop}=$('show/tape.js');
const {CUBE,Pieces,balls,bare,card,cube,cushions,disc,matrix,prints,ramp,shaft}=$('show/things.js');
const BLACK=[.03,.03,.04,1],WHITE=[.93,.9,.82,1],MOON=[.37,.88,.82,1],GOLD=[.86,.66,.33,1],DUST=[.72,.7,.62,.42],BLUE=[.36,.62,.92,.6];
class Finale extends Act{
make(){
const m=this.m,d=this.dir,rnd=random(this.take.seed^0x33),b=this.burst,many=this.many;this.cat=tigerPlan(d);this.man=skeletonPlan(m);this.pieces=this.pieces||new Pieces(this.v,giantTurn(T.crack));
this.paws=falls(this.cat).map(p=>({...p,x:p.x*d,z:p.z*d}));this.lip=lipOf(m.pocket);
for(let i=0;i<26*many;i++){const a=rnd()*TAU,q=.5+rnd()*1.2;b.add([GIANT.x+Math.cos(a)*.16,.02,Math.sin(a)*.16],[Math.cos(a)*q*1.6,.15+rnd()*.5,Math.sin(a)*q*1.6],{t:T.hit+rnd()*.03,life:.7+rnd()*.7,size:.03+rnd()*.04,grow:.22,drag:3,c:DUST})}
const c=[GIANT.x,giantAt(T.crack),0],each=Math.round(15*many);for(let i=0;i<20;i++){const e=.30+.02*(i%7)+.1;for(let k=0;k<each;k++){const u=e+rnd()*.2,p=this.pieces.at(i,u,c,GIANT.r*.8),q=this.pieces.at(i,u+.02,c,GIANT.r*.8),v=p.map((x,j)=>(q[j]-x)/.02*.7),o=[rnd()-.5,rnd()-.5,rnd()-.5],w=rnd();b.add(p.map((x,j)=>x+o[j]*.22),[v[0]+o[0]*1.6,v[1]+o[1]*1.4+.5,v[2]+o[2]*1.6],{t:T.crack+u,life:2.2+rnd()*2.2,size:.011+rnd()*.012,kind:2,g:2.3,drag:1.7,spin:rnd()*6.3,c:w<.62?BLACK:w<.86?WHITE:w<.95?MOON:GOLD})}}
for(const p of this.paws)b.puff([p.x+.02*d,p.y+.012,p.z],p.t,Math.round(5*many),.9,DUST,Math.round(p.t*997)+1);
b.puff([CHALK[0]*d,.02,CHALK[1]],T.slip,Math.round(16*many),1.5,BLUE,5);for(let i=0;i<7*many;i++){const t=T.slip+.2+i*.055;b.puff([mix(.1,.8,i/7)*d,.02,.1-.07*i/7],t,3,.6,[.6,.66,.62,.3],i+40)}
for(const t of [T.bank1,T.bank2]){const p=shoeAt(t,d);b.puff(p,t,5,.7,DUST,Math.round(t*77))}
}
lamp(t){return lampAt(t)}
light(t){return level([[.55,1],[1.12,.56],[1.3,.56],[1.34,1.12],[1.6,1]],t)}
wave(t){return t>T.hit&&t<T.hit+3?[GIANT.x,GIANT.z,.06,t-T.hit]:null}
shades(t){return t>.5}
sun(t){const p=lampAt(t);return [0,p[1]*.35]}
jolt(t){let j=0;const hit=(at,k,q)=>{const u=t-at;if(u>=0)j+=k*Math.exp(-u*q)};hit(0,.0035,9);hit(T.hit,.03,4.6);for(const p of this.paws)hit(p.t,p.i<2?.0045:.006,13);hit(T.slip+.16,.004,12);return j}
tempo(t){return level([[.57,.2],[.64,.62],[.84,1],[.95,.5],[1.18,.62],[1.285,1],[1.3,.22],[1.36,.3],[1.5,.75],[2.0,.9],[2.1,1],[2.92,1],[2.97,.55],[3.24,.55],[3.32,1],[4.14,1],[4.2,.5],[4.44,.6],[4.6,1],[6.22,1],[6.32,.55],[6.6,.55],[6.63,.8],[6.8,.62],[6.95,1]],t)}
words(t){return t>.95&&t<1.29?'regulation size.':t>2.32&&t<2.9?'indoor cat.':t>3.72&&t<4.15?'running on calcium.':t>4.95&&t<5.75?'one shoe is plenty.':''}
pose(t){
const d=this.dir,g=this.g;if(t>T.tiger-.09&&t<3.74)g.poseTiger(this.cat,t,{dir:d});
if(t>3.44){const on=[true,true];if(t>=T.slip+.04)on[this.man.loose]=false;g.poseMan(this.man,t,{shoes:on})}
const s=this.shoe(t);if(s)g.lay(this.man.loose,...s)}
shoe(t){
if(t<T.slip+.04)return null;const m=this.m,d=this.dir,p=m.shoe;let c,q,k=1;const still=facing(d>0?.5:Math.PI-.5);
if(t<T.nudge+.16||!p&&m.last){c=shoeAt(t,d);const u=t-T.slip-.04,free=1-smooth(T.nudge-.03,T.nudge+.13,t);q=Q.blend(still,Q.mul(facing(-d*u*7.5),Q.axis(.3,0,1,-d*u*11)),free);c=[c[0],mix(.036,c[1],free),c[2]]}
else if(p){if(t<p.from){c=shoeAt(t,d);c[1]=.036;q=still}else if(t<p.to){const u=part(p.from,p.to,t);c=p.at(t);q=Q.mul(facing((d>0?.5:Math.PI-.5)+u*5),Q.axis(0,0,1,-u*6.28))}else{const u=t-p.to,o=POCKETS[p.k],e=p.at(p.to);if(u>.3)return null;c=[e[0]+o.ax*u*.5,e[1]-u*u*7-.1*u,e[2]+o.az*u*.5];q=Q.mul(facing(u*3),Q.axis(0,0,1,-u*9));k=1-smooth(.12,.3,u)*.4}}
else{                                                                // no ball is left: the shoe has to hang on the edge itself
const l=this.lip,o=POCKETS[m.pocket],a=shoeAt(99,d),u=ease.both(part(T.ramps+.4,T.lip,t)),y=Math.atan2(-o.az,o.ax),tip=smooth(T.lip-.2,T.lip,t)*(.34+.05*Math.sin((t-T.lip)*17)*Math.exp(-(t-T.lip)*3)),v=Math.max(0,t-T.tap);if(v>.34)return null;
c=[mix(a[0],l[0]+o.ax*.006,u)+o.ax*v*.4,mix(.036,.05,u)+hop(.34,u)-7*v*v,mix(a[2],l[2]+o.az*.006,u)+o.az*v*.4];q=Q.mul(facing(mix(d>0?.5:Math.PI-.5,y,u)),Q.axis(0,0,1,-tip-v*7-u*(1-u)*8))}
const o=Q.spin(q,[.03,.034,0]);return [c[0]-o[0]*k,c[1]-o[1]*k,c[2]-o[2]*k,q,k];
}
chalk(t){
const d=this.dir,A=[-.32*d,RAIL_TOP,-.668],B=[CHALK[0]*d,0,CHALK[1]],spin=(a,b)=>Q.mul(facing(a),Q.axis(1,0,0,b));if(t<1.42)return [...A,facing(.4)];
if(t<2.02){const u=part(1.42,2.02,t);return [mix(A[0],B[0],u),mix(A[1],B[1],u)+hop(.62,u),mix(A[2],B[2],u),spin(.4+u*3,u*TAU*2)]}
if(t<2.2){const u=part(2.02,2.2,t);return [B[0],hop(.035,u),B[2],spin(3.4+u*.5,0)]}
if(t<T.slip)return [...B,spin(3.9,0)];const u=t-T.slip,w=1-Math.exp(-u*3.2),y=Math.abs(Math.sin(Math.min(u*6.5,Math.PI*3)))*.12*Math.exp(-u*3.4);return [B[0]-d*.46*w,y,B[2]+.33*w,spin(3.9+w*9,u<1.45?w*TAU*3:0)];
}
jump(i,t){const r=RAILS[i],mx=r.px+r.tx*r.l/2,mz=r.pz+r.tz*r.l/2,dist=Math.hypot(mx-GIANT.x,mz),u=(t-T.hit-.035-dist*.09)/.46;if(u<=0)return [0,0];const h=u<1?hop(.2-.04*dist,u):hop(.028,clamp((u-1)/.36,0,1)),tilt=u<1?Math.sin(u*Math.PI)*.75*(1-.3*dist):0;return [h,-tilt]}
cast(kit,t){
const v=this.v;if(t<1.27){const k=smooth(.5,1.16,t),q=.309;if(k>0)disc(v,kit,GIANT.x*q,1.9,GIANT.z+this.sun(t)[1]*(1-q),(.12+1.5*k*k)*q)}   // so high up a small disc is enough: its shadow is three times as wide
else if(t<T.crack){const M=matrix(GIANT.x,giantAt(t),0,undefined,GIANT.r);kit('').with({uModel:M});v.mesh('show round',()=>v.build(m=>{m.use('#000000');m.ball(0,0,0,1,1,1,{sides:28,rows:18})})).draw()}
else if(t<2.2){this.pieces.pose(t-T.crack,[GIANT.x,giantAt(T.crack),0],GIANT.r);this.pieces.cast(kit)}
if(t>1.42){const c=this.chalk(t);kit('').with({uModel:matrix(...c)});v.mesh('show dice',()=>v.build(m=>{m.use('#000000');m.box(0,0,0,CUBE,CUBE,CUBE)})).draw()}
}
change(o,t){if(t>T.hit&&t<2.12)o.clothShape=bare(this.v)}
flats(v,t){
if(t>T.tiger&&t<6.5)prints(v,this.paws,t,1-smooth(5.1,6.4,t),this.dir);
const s=this.show.stand;if(s.on(0)&&t>T.ramps+.6){const k=smooth(T.ramps+.6,6.9,t);v.flats.ring(s.x[0],s.z[0],R+.016,.0016,[127,227,196],.35*k,{dashes:5,turn:v.time*2.4,list:'add'})}
}
solid(v,t){
const d=this.dir;if(t>T.up-.17&&t<2.1)shaft(v,GIANT.x,0,ease.out(part(T.up-.16,T.up+.02,t))*(1-ease.in(part(1.75,2.05,t))),()=>{if(t<T.hit+.02)balls(v,[{x:GIANT.x,y:giantAt(t),z:0,r:GIANT.r,id:8,q:giantTurn(t)}])});
if(t>T.up&&t<T.crack)balls(v,[{x:GIANT.x,y:giantAt(t),z:0,r:GIANT.r,id:8,q:giantTurn(t)}]);
if(t>=T.crack&&t<2.2){this.pieces.pose(t-T.crack,[GIANT.x,giantAt(T.crack),0],GIANT.r);this.pieces.draw()}
if(t>T.hit&&t<2.12)cushions(v,i=>this.jump(i,t));
const c=this.chalk(t);cube(v,...c);
if(t>T.ramps)for(let k=0;k<6;k++)ramp(v,k,ease.back(part(T.ramps+.03*k,T.ramps+.25+.03*k,t))*(1-ease.in(part(6.86+.02*k,7.08+.02*k,t))));
this.sign(t);
if(t>T.card-.12){const m=this.man,h=this.g.man.tips[m.arm],up=ease.back(part(T.card-.06,T.card+.14,t));if(up>0)card(v,this.paper.card,matrix(h[0],h[1]-.035,h[2],Q.mul(facing(m.turn+Math.PI/2),Q.axis(0,0,1,-.1+.05*Math.sin((t-T.card)*6)*Math.exp(-(t-T.card)*1.4))),clamp(up,.02,1.2)),{scratch:this.take.facts.scratch})}
}
glass(v,t){
if(t<T.crack&&t>1){const y=giantAt(t);if(y<2.4)v.sprites.add(GIANT.x,y,.0,GIANT.r*2.1,.1,.28,.27,.35*smooth(2.4,1.4,y),1)}
if(t>T.hit&&t<T.hit+.5){const u=(t-T.hit)/.5;v.sprites.add(GIANT.x,.05,0,.3+1.5*ease.out(u),.7,.78,.74,.5*(1-u),3)}
}
shots(){
const d=this.dir,m=this.m,k=POCKETS[m.pocket],s=k.z>0?1:-1,l=this.lip,run=t=>{const g=this.g.cat;return g&&g.spot?g.spot[0]*d:0};
return [
[-99,felt],
[.62,t=>ride([[.62,-1.15,.55,1.75,.25,.3,0,.8],[.95,-1.25,.62,1.85,.22,.42,0,.84]],t)],
[.9,t=>({...ride([[.9,.34,.06,.26,GIANT.x,2.6,.0,.74],[1.22,.32,.055,.28,GIANT.x,2.45,.02,.84]],t),up:[.1,0,1]})],
[1.2,t=>ride([[1.2,-.52,.40,1.95,.56,.42,0,.84],[1.32,-.52,.36,1.93,.56,.30,0,.8],[2.12,-.42,.34,1.78,.42,.22,0,.78]],t)],
[2.12,t=>ride([[2.12,.62,.10,.36,-1.5,.46,-.02,.62],[2.52,.56,.09,.40,-.8,.40,-.02,.8]],t,d)],
[2.5,t=>{const x=run(t);return ride([[2.47,x-.05,.40,1.98,x+.14,.40,0,.72],[2.96,.38,.42,1.92,.62,.36,0,.7]],t,d)}],
[2.93,t=>ride([[2.93,-.88,.40,.86,.02,.1,-.02,.72],[3.2,-.84,.36,.80,.03,.1,-.02,.7],[3.36,-.82,.36,.80,.3,.24,0,.72],[3.6,-.82,.36,.8,.95,.44,0,.72]],t,d)],
[3.6,t=>{const x=mix(-1.34,-.1,part(3.62,4.14,t));return ride([[3.6,x+.5,.30,1.5,x+.1,.40,.05,.72],[4.16,.34,.24,1.42,.02,.36,.08,.72]],t,d)}],
[4.14,t=>ride([[4.14,.32,.16,1.34,.0,.3,.08,.78],[4.4,.44,.17,1.32,.25,.2,.03,.86],[4.72,.72,.2,1.3,.62,.16,0,.88],[5.0,.86,.26,1.36,.74,.24,0,.86]],t,d)],
[4.98,t=>ride([[4.98,.05,1.62,1.46,.05,0,-.07,.9],[6.1,.05,1.66,1.38,.05,0,-.07,.88]],t,d)],
[6.08,t=>{const u=part(6.08,6.7,t),q=mix(.47,.40,u);return cam([l[0]-d*q*.60,mix(.20,.185,u),l[2]+s*q*.80],[l[0]-d*mix(.075,.055,u),mix(.075,.08,u),l[2]-s*mix(.05,.04,u)],mix(.70,.64,u))}],
[6.8,t=>{const e=ease.out(part(6.8,7.9,t)),J=this.man.spot;return this.m.dir>0?ride([[6.8,.74,.48,1.42,.84,.45,.1,.86],[7.02,.66,.55,1.66,.74,.45,.05,.82],[7.3,.61,.62,1.84,.66,.38,0,.76],[8,.58,.68,1.98,.60,.30,-.05,.73]],t):cam([mix(-.7,-.2,e),mix(.75,1.98,e),mix(1.15,1.75,e)],[mix(J[0],J[0]*.35,e),mix(.4,.1,e),mix(J[1],-.08,e)],.84)}]
];
}
get cuts(){return [[.62,2.12],[6.08,8]]}
tall(){
const k=POCKETS[this.m.pocket],l=this.lip,d=this.dir,a=this.shots();return [
[-99,t=>ride([[.6,-2.0,.85,.5,.45,.25,0,.95],[.95,-2.05,.95,.45,.5,.5,0,1]],t)],a[2],
[1.2,t=>ride([[1.2,-1.75,.62,.62,.62,.45,0,1.02],[1.32,-1.75,.58,.6,.62,.32,0,.98],[2.12,-1.6,.6,.5,.45,.25,0,.95]],t)],
[6.06,t=>cam([k.x+k.ax*.34,.19,k.z+k.az*.34],[l[0]-k.ax*.1,.23,l[2]-k.az*.1],1.02)],
[6.8,t=>ride([[6.8,.82,.44,1.45,.95,.40,.2,.95],[7.25,.62,.84,2.7,.62,.42,0,.95],[8,.52,.98,3.02,.55,.38,-.05,.95]],t,d)]];
}
get cues(){
const s=(t,n,o)=>[t,(q,show)=>q.play(n,{...o,pan:o&&o.at?q.pan(o.at[0]*show.act.dir,o.at[1]):0})],f=this.paws.filter(p=>p.t>2.08),l=[
s(.55,'shadow',{say:'A deep rumble'}),s(.74,'whoosh',{k:.7}),s(.86,'fall'),s(T.hit,'boom',{say:'Boom',at:[.6,0]}),s(T.crack,'crack',{at:[.6,0]}),s(2.02,'tap',{at:[-.06,.1]}),s(2.13,'roar',{say:'A tiger roars',at:[-1.2,0]}),
...f.map((p,i)=>[p.t,q=>q.play('paw',{n:i,k:p.i<2?.85:1,pan:q.pan(p.x,p.z)})]),s(T.tail1-.04,'whoosh',{at:[0,-.3]}),s(T.tail2-.04,'whoosh',{at:[0,.3]}),s(3.42,'whoosh',{k:.8,at:[1,0]}),
...[3.66,3.785,3.91,4.035].map((t,i)=>s(t,'bones',{n:i,at:[-1.2+i*.35,.1]})),s(T.slip,'slip',{say:'A shoe squeaks',at:[0,.1]}),s(T.slip+.18,'bones',{n:2,k:1.5,at:[.1,.1]}),s(T.bank1,'shoe',{at:[.3,-.6]}),s(T.bank2,'shoe',{at:[.5,.6]}),s(T.nudge,'shoe',{k:.6,at:[.62,-.2]}),
...[5.08,5.205,5.33,5.455,5.58,5.705].map((t,i)=>s(t,'bones',{n:i,k:.6,at:[1,0]})),...[0,1,2,3,4,5].map(i=>s(T.ramps+.03*i,'ramp',{at:[POCKETS[i].x,POCKETS[i].z]})),
...(this.m.plan||[]).filter(p=>!p.lip).map((p,i)=>[p.to,q=>q.play('plop',{n:i,pan:q.pan(POCKETS[p.k].x,POCKETS[p.k].z)})]),s(T.tap,'fingertap',{say:'Click'}),s(T.card+.02,'paper'),s(T.card+.2,'ding')];
return l;
}
get music(){return [[0,false],[1.62,true],[4.9,false],[T.beat-.25,true],[T.mute,false],[T.card+.1,'room']]}
targets(t){
const l=[],s=this.shoe(t);if(s&&t>T.slip+.04&&t<T.nudge){const c=shoeAt(t,this.dir);l.push({id:'shoe',x:c[0],y:c[1],z:c[2],r:.07})}
for(const p of this.paws)if(p.y>.02&&t>=p.t&&t<=p.to)l.push({id:'paw',x:p.x,y:p.y,z:p.z,r:.07});
if(t>1.12&&t<T.hit+.005){const y=giantAt(t);l.push({id:'giant',x:GIANT.x,y,z:0,r:GIANT.r})}return l;
}
free(){this.pieces&&this.pieces.free();this.pieces=null}
}
return {Finale}});
def('show/score.js',()=>{
const {CHINA}=$('data.js');
const {random,clamp,deg}=$('math.js');
const {R,FOOT}=$('table.js');
const SETS=['cloth','subway','wall','lift','cue'],TWISTED=['ice','pinball','portal','boost','planet','train'];
const AIM=[9,18,27];
function target(seed,round){
const rnd=random((seed^(round+1)*9176)>>>0),a=deg(rnd.range(AIM[round]*.35,AIM[round]))*(rnd()<.5?-1:1);
return {a,x:FOOT-Math.cos(a)*2*R,z:Math.sin(a)*2*R};
}
const precision=(x,z,t)=>Math.round(CHINA.bullseye*clamp(1-Math.hypot(x-t.x,z-t.z)/(2*R),0,1));
function judge(b,t){
if(!b.hit)return {hit:false,precision:0,pots:0,clean:0,skill:0,total:0,lines:[]};
const p=precision(b.x,b.z,t),pots=b.pots*CHINA.pot,clean=b.scratch?0:CHINA.clean,skill=p+pots+clean,total=skill+CHINA.trigger+CHINA.show;
return {hit:true,precision:p,pots:b.pots,scratch:b.scratch,clean,skill,total,lines:[{text:'Precision',points:p},...(b.pots?[{text:b.pots===1?'1 ball in the real break':b.pots+' balls in the real break',points:pots}]:[]),b.scratch?{text:'Cue ball fell in',points:0}:{text:'Cue ball survived',points:clean},{text:'Scene set off',points:CHINA.trigger},{text:'The show',points:CHINA.show}]};
}
class ChinaRun{
constructor(o={}){Object.assign(this,{id:'h'+Date.now().toString(36),seed:1,first:false,recent:[],round:0,breaks:[],shown:[],best:0},o);this.sets=null;this.plan()}
plan(){const rnd=random((this.seed^0x51f3)>>>0),age=id=>{const i=this.recent.lastIndexOf(id);return i<0?-99+rnd():i},l=SETS.map(id=>[age(id),id]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]),t=rnd.shuffle([...TWISTED]);for(const k of [0,1])if(l[k]==='subway'&&t[k]==='train')[t[k],t[3]]=[t[3],t[k]];this.sets=[{scene:l[0],twist:t[0]},{scene:l[1],twist:t[1]}];this.extra=t[2]}
get over(){return this.round>=CHINA.breaks}
get hits(){return this.breaks.filter(b=>b.hit).length}
get skill(){return this.breaks.reduce((s,b)=>s+b.skill,0)}
get score(){return this.breaks.reduce((s,b)=>s+b.total,0)}
get target(){return target(this.seed,this.round)}
rackSeed(){return (this.seed*17+this.round*7919+5)>>>0}
scene(){
const seed=(this.seed*13+this.round*331)>>>0;if(this.first)return {scene:'finale',twist:null,other:false,seed};
if(this.round===CHINA.breaks-1){const again=this.shown.includes('finale');return {scene:'finale',twist:again?this.extra:null,other:again,seed}}return {...this.sets[this.round],other:false,seed};
}
book(b){const j=judge(b,this.target),s=this.scene();if(j.hit){this.shown.push(s.scene);this.first=false}this.breaks.push(j);this.round++;return j}
}
return {ChinaRun,SETS,TWISTED,judge,precision,target}});
def('show/screen.js',()=>{
const {h}=$('dom.js');
const {button,fmt}=$('ui.js');
const {reelBar}=$('reel.js');
function liveBar(app,skip){
const paint=()=>{const on=!app.data.settings.motion;m.setAttribute('aria-pressed',String(on));m.classList.toggle('lit',on)},m=button('Reduced motion',()=>{const v=!app.data.settings.motion;app.save.set('motion',v);app.changed('motion',v);app.sound.play('click');paint()},{class:'calm'});paint();
app.ui.film.replaceChildren(h('div',{class:'showbar'},m,button('Skip',skip,{icon:'next',class:'skip'})));app.ui.film.hidden=false;
}
function clearBar(app){app.ui.film.hidden=true;app.ui.film.replaceChildren()}
function pointsCard(ui,o){
const j=o.points;ui.show('broke',h('div',{class:'sheet'},h('div',{class:'sum'},h('p',{class:'over'},`Break ${o.round} of ${o.of}`),h('div',{class:'score'},'+'+fmt(j.total))),h('ul',{},j.lines.map(l=>h('li',{},h('span',{},l.text),h('b',{},fmt(l.points))))),
h('div',{class:'row'},o.buttons.map(([t,act,c,ic],i)=>button(t,()=>{ui.sound.play('click');act()},{class:c||'',icon:ic,autofocus:i===0})))),{key:o.key});
}
const threeBreaks=list=>h('div',{class:'three'},list.map((b,i)=>h('div',{},h('span',{},`Break ${i+1}`),h('b',{},b.hit?fmt(b.total):'Missed'),h('span',{},b.hit?`Precision ${b.precision}`:'The table is fine'))));
class ShowReel{
constructor(s,takes,{index=takes.length-1,clip=false}={}){Object.assign(this,{s,app:s.app,show:s.show,takes,clip,view:'show',index});this.open(index)}
open(i){
this.index=i;const w=this.show,k=this.takes[i].take;w.speed=1;w.open(k,{clip:this.clip,view:this.view,tag:this.clip?`${this.app.gameName||'pool24z'} · China Mode`:''});w.retune();this.bar&&this.bar.close();
const many=this.takes.length>1?h('div',{class:'seg',role:'group','aria-label':'Break'},this.takes.map((t,n)=>h('button',{type:'button',class:n===i?'on':'','aria-pressed':String(n===i),onclick:()=>this.open(n)},'Break '+t.round))):null;
this.bar=reelBar(this.app.ui,{title:this.clip?'Highlight':'Replay',length:w.length,from:this.clip?0:k.from,at:()=>w.clock,playing:()=>w.playing,toggle:()=>this.toggle(),seek:t=>this.jump(t),speed:v=>{w.speed=v;if(w.playing)w.retune()},now:1,cameras:this.clip?null:[['show','Show'],['top','Above'],['low','Low']],cam:this.view,camera:v=>{this.view=w.view=v},more:many,close:()=>this.s.closeReel()});
}
jump(t){const w=this.show;w.playing=false;w.tune(false);w.go(t)}
toggle(){const w=this.show;if(!w.playing&&w.t>=w.to-.01)w.go(this.clip?0:w.from);w.playing=!w.playing;if(w.playing)w.retune();else w.tune(false)}
update(dt){const w=this.show;w.run(dt);this.app.sound.rolling(w.playing?w.rolling():null);this.bar.update()}
goal(){return null}                                                    // the show has its own cameras
speed(){return 5}
scene(){return this.show.scene()}
down(p){this.from=[p.x,p.y]}
drag(){}
up(p){const a=this.from;this.from=null;if(a&&Math.hypot(p.x-a[0],p.y-a[1])<6)this.tap(p)}
tap(p){
const w=this.show,v=this.app.view;if(this.clip)return;if(w.playing){this.toggle();return}let best=null,near=1e9;const right=[v.v[0],v.v[4],v.v[8]];
for(const q of w.act.targets(w.t)){const a=v.spot(q.x,q.y,q.z);if(a[2]<=0)continue;const b=v.spot(q.x+right[0]*q.r,q.y+right[1]*q.r,q.z+right[2]*q.r),d=Math.hypot(p.x-a[0],p.y-a[1]);if(d<Math.max(26,Math.hypot(b[0]-a[0],b[1]-a[1])*1.15)&&d<near){near=d;best=q}}
if(best)this.s.touched&&this.s.touched(best,this);
}
key(e,k){
if(k==='Escape'){this.s.closeReel();return true}if(k===' '){if(!e.repeat)this.toggle();return true}const w=this.show,onRange=document.activeElement&&document.activeElement.type==='range';
if((k==='ArrowLeft'||k==='ArrowRight')&&!onRange){this.jump(w.clock+(k==='ArrowRight'?1:-1)*(e.shiftKey?.02:.1));return true}if(k==='c'&&!this.clip){const l=['show','top','low'];this.view=w.view=l[(l.indexOf(this.view)+1)%3];this.bar.cam(this.view);return true}return false;
}
act(){}
close(){this.bar.close();this.app.sound.rolling(null);this.show.tune('room');this.show.speed=1}
}
return {ShowReel,clearBar,liveBar,pointsCard,threeBreaks}});
def('show/china.js',()=>{
const {CHINA,GAME}=$('data.js');
const {newSeed}=$('math.js');
const {rack,HEAD,FOOT,R}=$('table.js');
const {Sim}=$('physics.js');
const {payChina}=$('save.js');
const {Session}=$('session.js');
const {fmt}=$('ui.js');
const {BOARD}=$('show/things.js');
const {Guests}=$('show/guests.js');
const {Show,mark}=$('show/show.js');
const {Act}=$('show/act.js');
const {Finale}=$('show/finale.js');
const {make,takeNow,LEADIN}=$('show/take.js');
const {ChinaRun}=$('show/score.js');
const {liveBar,clearBar,pointsCard,threeBreaks,ShowReel}=$('show/screen.js');
const SCENES={intro:Act,finale:Finale},LOOK={finale:[-.2,1,1.25,1.5,2.5,4.3,5.3,7.4]};
class China extends Session{
static async prepare(app){
if(app.cast){if(app.cast.level===app.view.level)return;app.cast.show.free();app.cast.guests.free();app.cast=null}   // other quality: other models
const ui=app.ui,g=new Guests(app.view),show=new Show(app,g,SCENES),text='Waking up the tiger';let t=performance.now();
const breathe=async(k,now=false)=>{if(!now&&performance.now()-t<34)return;ui.loading(text,k);await new Promise(r=>setTimeout(r,now?16:0));t=performance.now()},gpu=app.view.gpu,want=show.early(),since=t;app.asleep=true;
try{
for(const k of g.make())await breathe(.1+k*.4);let left;while((left=want.filter(p=>!gpu.finished(p)).length)&&performance.now()-since<15000)await breathe(.5+.3*(1-left/want.length),true);
const s=new Sim();s.put(0,HEAD,.02);for(const b of rack(7))s.put(b.id,b.x,b.z);const cmd={angle:0,power:1,side:0,up:0,pocket:-1},names=Object.keys(LOOK);let n=0;const all=names.reduce((q,k)=>q+LOOK[k].length,0);
for(const id of names){const k=takeNow(s,cmd,{scene:id,seed:7});for(const _ of show.warm(k,LOOK[id]))await breathe(.8+.2*++n/all)}
app.cast={guests:g,show,level:app.view.level};
}finally{app.asleep=false;app.last=performance.now();ui.loaded()}
}
constructor(app,{seed=null}={}){
super(app,'china');const s=app.save.data;this.show=app.cast.show;this.step='aim';this.takes=[];this.work=null;this.take=null;app.gameName=GAME.title;
this.run=new ChinaRun({seed:seed??newSeed(),first:!s.china.hit,recent:s.china.scenes.slice(),best:s.best.china});s.last={mode:'china'};app.save.write();this.lay();
}
ready(){this.turn()}
resumed(){if(this.step==='after'&&!this.reel)this.card();else if(this.step==='show'&&this.show.playing)this.show.retune()}
get showing(){return this.show.on}                                     // the show has the picture for itself
lay(){const q=this.run.rackSeed();this.play.lay([{id:0,x:HEAD,z:0},...rack(q)],q)}
turn(){
const r=this.run,y=this.play;this.step='aim';this.work=this.take=null;this.mine=true;this.locked=this.set1=false;this.rested=this.still=null;this.lay();y.turn({hand:false,legal:null,cue:this.gear.cue});y.hand='kitchen';y.angle=0;this.ui.foot.hidden=false;this.app.layout();
this.say(['Hit the glowing target. You have one shot.','Second break. A new target, one shot.','Last break. Make it count.'][r.round]||'','',5);
}
event(e){if(e.type==='cue'&&this.step==='aim')this.struck()}
struck(){
const y=this.play,f=y.film,r=this.run;this.mine=false;this.step='roll';this.say('');const work=make(f.start,f.cmd,{...r.scene(),goal:r.target,cue:f.cue,steep:f.steep}),first=work.next();
if(first.done){this.later(1.5,()=>this.missed());return}              // it will never touch the rack
this.work=work;this.take=first.value;const at=this.take.facts.t0-LEADIN-1e-9;if(y.sim.time>=at)this.begin();else y.until=s=>{if(s.time<at)return false;this.begin();return true};
}
begin(){
const y=this.play,w=this.show;y.until=null;y.phase='off';y.alpha=0;this.step='show';this.shown=0;this.ui.hud.hidden=this.ui.foot.hidden=true;this.ui.labels([]);this.ui.numbers([]);
w.speed=1;w.open(this.take,{from:y.sim.time-this.take.facts.t0});w.tune(false);liveBar(this.app,()=>this.skip());this.app.layout();
}
build(ms){const end=performance.now()+ms;let r;do r=this.work.next();while(!r.done&&performance.now()<end);if(r.done){this.work=null;this.take=r.value;this.show.swap(r.value)}}
update(dt){
if(this.reel){this.reel.update(dt);return}if(this.step!=='show'){super.update(dt);return}
const w=this.show;this.shown+=dt;if(this.work)this.build(7);w.run(dt);if(this.work&&w.t>=CHINA.realTime-.03)this.build(1e6);this.app.sound.rolling(w.playing?w.rolling():null);if(!w.playing&&!this.work)this.finished();
}
skip(){if(this.step!=='show')return;if(this.work)this.build(1e6);const w=this.show;w.seek(w.to);w.playing=false;this.ui.caps.replaceChildren();this.app.sound.play('whoosh',{k:.5});this.finished()}
finished(){
if(this.step!=='show')return;this.step='after';const f=this.take.facts;clearBar(this.app);this.app.sound.rolling(null);this.show.tune('room');this.points=this.book({hit:true,x:f.x,z:f.z,pots:f.pots,scratch:f.scratch});this.takes.push({take:this.take,points:this.points,round:this.run.round});this.card();
}
missed(){
if(this.step!=='roll')return;this.step='miss';const b=this.app.bits,q=this.app.view.spot(FOOT-.05,.12,0);this.book({hit:false});b.chalk(FOOT-R*1.6,.035,0,9,.55,[.62,.76,.9,.6]);this.app.sound.play('paper');this.ui.pop('THE TABLE IS FINE.',q[0],q[1],'fine');this.app.sound.say('A tiny puff of chalk');this.later(2.7,()=>this.next());
}
book(b){
const r=this.run,app=this.app,d=app.save.data,scene=b.hit?this.take.scene:'',j=r.book(b);if(!b.hit)return j;
d.china.hit=true;d.china.scenes=[...d.china.scenes,scene].slice(-8);app.save.write();app.track('chinaHit',1);if(j.precision>=250)app.track('bull',1);return j;
}
next(){if(this.run.over)this.finish();else this.turn()}
go(){this.ui.close();this.closeShow();this.next()}
closeShow(){clearBar(this.app);if(this.show.on)this.show.close()}
card(){
const last=this.run.over;pointsCard(this.ui,{round:this.run.round,of:CHINA.breaks,points:this.points,buttons:[[last?'Results':'Next break',()=>this.go(),'main','next'],['Replay',()=>this.openReel(),'','replay'],['Highlight',()=>this.openReel({clip:true}),'','tall']],key:e=>{if(e.key==='Escape'){this.app.pause();return true}return false}});
}
finish(){
const r=this.run,app=this.app,s=app.save,best=s.data.best.china,record=r.hits>0&&r.score>best;this.done=true;this.step='end';this.paid={...s.pay(r.id,payChina({hits:r.hits,skill:r.skill})),record,best};
if(this.paid.paid){s.data.stats.china++;if(record)s.data.best.china=r.score}s.write();app.sound.play(record||r.hits===3?'win':r.hits?'coin':'lose');this.results();
}
results(){
const r=this.run,p=this.paid,app=this.app;app.ui.results({over:p.record?'New personal best':null,title:r.hits===3?'Three breaks, three hits':r.hits?`${r.hits} of 3 breaks hit`:'The table is fine',score:fmt(r.score),text:r.hits?`${fmt(r.skill)} of these are skill points. Personal best: ${fmt(Math.max(p.best,r.score))}.`:'No break touched the rack.',extra:threeBreaks(r.breaks),lines:p.lines,total:p.total,paid:p.paid,balance:app.data.coins,pin:app.pinText(),
buttons:[['Play again',()=>this.restart(),'main','replay'],...(this.takes.length?[['Highlight',()=>this.openReel({clip:true,index:this.strongest()}),'','tall'],['Replays',()=>this.openReel(),'','play']]:[]),['Home',()=>app.leaveTo('home')]]});
}
strongest(){let b=0;this.takes.forEach((t,i)=>{const a=this.takes[b];if(t.points.total>a.points.total||t.points.total===a.points.total&&t.take.scene==='finale')b=i});return b}
openReel(o={}){
if(this.reel||!this.takes.length||['show','roll','miss'].includes(this.step))return;const open=!this.ui.screen.hidden;this.app.sound.play('click');this.ui.close();this.was=this.show.on?this.show.take:null;this.reopen=open;this.play.cancel();
this.reel=new ShowReel(this,this.takes,o);this.ui.hud.hidden=this.ui.foot.hidden=true;this.ui.say('');this.ui.labels([]);this.ui.numbers([]);this.app.layout();
}
closeReel(){
if(!this.reel)return;this.reel.close();this.reel=null;if(this.was){this.show.open(this.was,{from:this.was.to});this.show.playing=false}else this.show.close();
this.ui.foot.hidden=this.step!=='aim';if(this.reopen){if(this.done)this.results();else this.card()}this.app.layout();
}
scene(dt){if(this.reel)return this.reel.scene(dt);return this.show.on?this.show.scene():super.scene(dt)}
goal(){return this.show.on?null:super.goal()}
labels(sim,at){if(!this.show.on)super.labels(sim,at)}
decorate(v){if(this.step==='aim'||this.step==='roll')mark(v,this.run.target)}
dressScene(o){const s=this.run.over?{}:this.run.scene();o.solid=()=>this.show.sign(0,{x:BOARD.x*(s.other&&s.scene==='finale'?-1:1)});return o}
cards(){
const r=this.run,l=r.breaks[r.breaks.length-1];return {left:{name:'Score',note:`Best ${fmt(Math.max(r.best,r.score))}`,big:fmt(r.score),cls:'lit'},mid:{big:`${Math.min(CHINA.breaks,r.round+1)}/${CHINA.breaks}`,text:'break',dots:Array.from({length:CHINA.breaks},(_,i)=>i<r.round?'on':'')},
right:{name:'Target',note:l?'last break':`${CHINA.bullseye} points`,text:l?l.hit?`${l.precision} of ${CHINA.bullseye} points for precision.`:'No contact. The attempt is spent.':'Put the cue ball into the rings when it touches the rack.',cls:'lit'}};
}
hud(){return {...super.hud(),replay:this.takes.length>0&&this.step==='aim'}}
get set(){const s=super.set;return s.guide==='full'?{...s,guide:'short'}:s}
down(p){if(this.reel||!this.show.on)super.down(p)}
drag(p){if(this.reel||!this.show.on)super.drag(p)}
key(e,k){
if(this.reel||this.step!=='show')return super.key(e,k);if(k==='Escape'){this.app.pause();return true}const a=document.activeElement;
if((k==='Enter'||k===' ')&&!(a&&a.closest&&a.closest('button'))){if(k==='Enter'&&!e.repeat&&this.shown>.5)this.skip();return true}return false;
}
act(name,v){if(this.reel||!this.show.on||name==='pause')super.act(name,v)}
pauseInfo(){return {text:this.step==='aim'?'Three breaks, one shot each.':'The show waits for you.',restart:'New run',confirm:'This run is not finished. Its points will be lost.',leave:'This run is not finished. Its points will be lost.'}}
restart(){this.app.start('china',{force:true})}
leave(){if(this.reel){this.reel.close();this.reel=null}else if(this.show.on)this.show.tune('room');this.closeShow();super.leave()}
}
return {China,Finale,Guests,Show}});
});
