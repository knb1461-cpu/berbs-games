// The cameras. All of them are described the same way: a point to look at, how far around it, how high, how far away.
// So every change is one smooth movement and never a cut. Aiming always happens in table coordinates, whatever the view.
import {clamp,mix,smooth,deg,wrap,dot,sub,cross} from './math.js';
import {EX,EZ,RAIL_TOP} from './model.js';
import {HX,HZ} from './table.js';

export const VIEWS=['cue','wide','top'];
const CORNERS=[];for(const x of [-1,1])for(const z of [-1,1])CORNERS.push([x*(EX+.012),RAIL_TOP,z*(EZ+.012)]);
export const back=(yaw,pitch)=>[Math.cos(pitch)*Math.sin(yaw),Math.sin(pitch),Math.cos(pitch)*Math.cos(yaw)];
const top=(yaw,pitch)=>[-Math.sin(pitch)*Math.sin(yaw),Math.cos(pitch),-Math.sin(pitch)*Math.cos(yaw)];

export class Camera{
  constructor(){this.now=null;this.goal={t:[0,0,0],yaw:.3,pitch:.6,dist:3,fov:deg(38)};this.speed=5;this.w=1280;this.h=720;this.area=[0,0,0,0];this.kick=0;this.rumble=0;this.time=0;this.motion=true;this.shakes=true;this.sx=this.sy=0;this.o={eye:[0,0,0],at:[0,0,0],up:[0,1,0],fov:1,shift:[0,0]}}
  // area: how much of the window the buttons need: left, top, right, bottom
  size(w,h,area=this.area){this.w=w;this.h=h;this.area=area}
  get aspect(){return this.w/this.h}
  free(){const [l,t,r,b]=this.area;return [Math.max(.2,(this.w-l-r)/this.w),Math.max(.2,(this.h-t-b)/this.h)]}
  go(goal,speed=5){this.goal=goal;this.speed=speed;if(!this.now)this.jump(goal)}
  jump(goal){this.goal=goal;this.now={...goal,t:[...goal.t]}}
  hit(k){this.kick=Math.min(1,this.kick+k)}
  step(dt){
    this.time+=dt;const n=this.now,g=this.goal,k=this.motion?1-Math.exp(-this.speed*dt):1;if(!n)return;
    for(let i=0;i<3;i++)n.t[i]=mix(n.t[i],g.t[i],k);n.yaw+=wrap(g.yaw-n.yaw)*k;n.pitch=mix(n.pitch,g.pitch,k);n.dist=mix(n.dist,g.dist,k);n.fov=mix(n.fov,g.fov,k);n.whole=mix(n.whole||0,g.whole||0,k);n.cap=mix(n.cap||0,g.cap||0,k);
    const [l,t,r,b]=g.area||this.area;this.sx=mix(this.sx,-(l-r)/this.w-(g.sx||0),k);this.sy=mix(this.sy,(t-b)/this.h-(g.sy||0),k);this.kick*=Math.exp(-7*dt);this.rumble*=Math.exp(-2.6*dt);
  }
  // What the painter needs. walls: two corners of the box in which the camera stays, and [from x, from z, to x, to z] for a low camera,
  // which has to stay in front of the furniture. The higher it stands, the more room it gets, so the distance never jumps. A camera that
  // looks almost straight down rises through the ceiling.
  // Closer than planned it sees wider instead. A table that should be seen as a whole (whole: 0 to 1) then keeps its frame in the picture,
  // although its near side has grown. cap: 1 divided by how far away it may be, 0 for as far as it likes.
  out(walls=null){
    const n=this.now,o=this.o,b=back(n.yaw,n.pitch),u=top(n.yaw,n.pitch),q=this.shakes&&this.motion?this.kick*.012+this.rumble*.034:0;let d=n.cap?Math.min(n.dist,1/n.cap):n.dist,r=Math.tan(n.fov/2),sx=this.sx,sy=this.sy;
    if(walls){
      const low=walls[2],s=smooth(.3,.5,n.pitch);
      for(let i=0;i<3;i++)if(b[i]){
        const far=b[i]>0?1:0;let e=walls[far][i];if(low&&i!==1)e=mix(low[far*2+i/2],e,s);let m=(e-n.t[i])/b[i];
        if(i===1&&n.pitch>.95)m=Math.max(m,mix(m,n.dist,smooth(.95,1.2,n.pitch)));if(m>.2&&m<d)d=m;
      }
    }
    if(d<n.dist){
      const wide=this.aspect,p=r,A=this.frame(b,u,n.dist),B=this.frame(b,u,d),w=n.whole*smooth(.1,.5,B[4]);r*=n.dist/d;
      if(w)r=mix(r,p*Math.max((B[1]-B[0])/(A[1]-A[0]),(B[3]-B[2])/(A[3]-A[2])),w);r=Math.min(r,Math.tan(Math.min(1.9,1.35/Math.sqrt(Math.min(1,wide)))/2));
      if(w){sx+=w*((B[0]+B[1])/r-(A[0]+A[1])/p)/2/wide;sy+=w*((B[2]+B[3])/r-(A[2]+A[3])/p)/2}
    }
    const j=q?[Math.sin(this.time*71)*q,Math.sin(this.time*93+1)*q,Math.sin(this.time*83+2)*q]:[0,0,0];
    for(let i=0;i<3;i++){o.at[i]=n.t[i]+j[i];o.eye[i]=n.t[i]+b[i]*d+j[i]}o.up[0]=u[0];o.up[1]=u[1];o.up[2]=u[2];o.fov=2*Math.atan(r);o.shift[0]=sx;o.shift[1]=sy;return o;
  }
  // The table in the picture, seen from this far away: its left, right, lower and upper edge, and how near its nearest corner is
  frame(b,u,far){
    const s=cross(u,b),f=[9,-9,9,-9,9];for(const p of CORNERS){const q=sub(p,this.now.t),z=far-dot(q,b),x=dot(q,s)/Math.max(.05,z),y=dot(q,u)/Math.max(.05,z);f[0]=Math.min(f[0],x);f[1]=Math.max(f[1],x);f[2]=Math.min(f[2],y);f[3]=Math.max(f[3],y);f[4]=Math.min(f[4],z)}return f;
  }
  // How far away do these points fit into the free part of the window? Also moves the look-at point to the middle of them.
  fit(yaw,pitch,fov,points=CORNERS,t=[0,0,0],pad=1){
    const b=back(yaw,pitch),u=top(yaw,pitch),s=cross(u,b),tan=Math.tan(fov/2),[fx,fy]=this.free(),X=tan*this.aspect*fx/pad,Y=tan*fy/pad;let d=1;t=[...t];
    for(let k=0;k<5;k++){
      d=0;const c=points.map(p=>{const q=sub(p,t);return [dot(q,s),dot(q,u),dot(q,b)]});for(const [x,y,z] of c)d=Math.max(d,z+Math.abs(x)/X,z+Math.abs(y)/Y);
      if(k===4)break;let x0=9,x1=-9,y0=9,y1=-9;for(const [x,y,z] of c){const w=d-z;x0=Math.min(x0,x/w);x1=Math.max(x1,x/w);y0=Math.min(y0,y/w);y1=Math.max(y1,y/w)}
      const mx=(x0+x1)/2*d,my=(y0+y1)/2*d;for(let i=0;i<3;i++)t[i]+=s[i]*mx+u[i]*my;
    }
    return {t,yaw,pitch,dist:d,fov,whole:points===CORNERS?1:0};
  }
}

// Where a camera wants to be. o: {x, z, angle of the shot, zoom, yaw and pitch the player dragged to}
export function viewGoal(cam,kind,o){
  const zoom=o.zoom||1,tall=cam.h>cam.w*1.08;
  if(kind==='top'){const g=cam.fit(tall?Math.PI/2:0,Math.PI/2,deg(27)),k=1-1/zoom;g.dist/=zoom;g.t=[mix(g.t[0],clamp(o.x,-HX*k,HX*k),k),0,mix(g.t[2],clamp(o.z,-HZ*k,HZ*k),k)];return g}
  if(kind==='wide'){const yaw=(tall?Math.PI/2-.12:.3)+(o.yaw||0),pitch=clamp(deg(tall?42:34)+(o.pitch||0),deg(9),deg(82)),g=cam.fit(yaw,pitch,deg(34));g.dist/=zoom;const k=(1-1/zoom)*.7;g.t=[mix(g.t[0],o.x,k),g.t[1],mix(g.t[2],o.z,k)];return g}
  const dx=Math.cos(o.angle),dz=Math.sin(o.angle),far=tall?1.5:1.18,pitch=clamp(deg(15.5)+(o.pitch||0),deg(5),deg(80));
  const lead=.44*(1-smooth(deg(20),deg(70),pitch)*.8);return {t:[o.x+dx*lead,.0,o.z+dz*lead],yaw:Math.atan2(-dx,-dz)+(o.yaw||0),pitch,dist:far/zoom,fov:deg(tall?52:43)};
}
// Is something of the room, in the box from lo to hi, in the way? That is: between the camera and the table, between the camera and what it
// looks at, or right in front of the camera. more: what has already faded comes back a little later, so nothing flickers. tour: somebody
// looks around in the room and wants to see the lamps too. Then only what the camera would bump into is in the way.
const EDGE=[[-1,-1],[1,-1],[1,1],[-1,1]];
export function blocks({lo,hi},eye,at,more=0,tour=false){
  let d=0;for(let i=0;i<3;i++)d+=Math.max(lo[i]-eye[i],0,eye[i]-hi[i])**2;if(d<((tour?.4:.85)+more)**2)return true;if(tour)return false;
  const m=.06+more;if(!at.every((v,i)=>v>lo[i]-m&&v<hi[i]+m)){let a=0,b=1;for(let i=0;i<3;i++){const s=at[i]-eye[i]||1e-9,p=(lo[i]-m-eye[i])/s,q=(hi[i]+m-eye[i])/s;a=Math.max(a,Math.min(p,q));b=Math.min(b,Math.max(p,q))}if(a<=b)return true}
  // the pyramid from the camera to the edge of the table: outside of one of its four sides is outside of all of it. Only what is lower than
  // the camera and higher than the table counts.
  if(eye[1]<=RAIL_TOP||hi[1]<=RAIL_TOP||lo[1]>=eye[1])return false;const g=.12+more,c=EDGE.map(([x,z])=>[x*(EX+g)-eye[0],RAIL_TOP-eye[1],z*(EZ+g)-eye[2]]),mid=[-eye[0],RAIL_TOP-eye[1],-eye[2]];
  for(let i=0;i<4;i++){const n=cross(c[i],c[(i+1)%4]),s=dot(n,mid)<0?-1:1;let far=0;for(let k=0;k<3;k++)far+=Math.max(s*n[k]*((k===1?Math.max(lo[1],RAIL_TOP):lo[k])-eye[k]),s*n[k]*((k===1?Math.min(hi[1],eye[1]):hi[k])-eye[k]));if(far<0)return false}
  return true;
}
// While the balls roll after a shot from down the cue: rise slowly behind the table and watch.
export function watchGoal(cam,angle,o={}){const yaw=Math.atan2(-Math.cos(angle),-Math.sin(angle)),g=cam.fit(yaw+(o.yaw||0),deg(30),deg(40),CORNERS,[0,0,0],.94);g.cap=1/3.1;return g}
