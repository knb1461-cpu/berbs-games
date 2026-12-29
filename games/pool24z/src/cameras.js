// The cameras. All of them are described the same way: a point to look at, how far around it, how high, how far away.
// So every change is one smooth movement and never a cut. Aiming always happens in table coordinates, whatever the view.
import {clamp,mix,deg,wrap,dot,sub,cross} from './math.js';
import {EX,EZ,RAIL_TOP} from './model.js';
import {HX,HZ} from './table.js';

export const VIEWS=['cue','wide','top'],VIEW_NAMES={cue:'Down the cue',wide:'Broadcast',top:'Overhead'};
const CORNERS=[];for(const x of [-1,1])for(const z of [-1,1])CORNERS.push([x*(EX+.012),RAIL_TOP,z*(EZ+.012)]);
export const back=(yaw,pitch)=>[Math.cos(pitch)*Math.sin(yaw),Math.sin(pitch),Math.cos(pitch)*Math.cos(yaw)];
const top=(yaw,pitch)=>[-Math.sin(pitch)*Math.sin(yaw),Math.cos(pitch),-Math.sin(pitch)*Math.cos(yaw)];

export class Camera{
  constructor(){this.now=null;this.goal={t:[0,0,0],yaw:.3,pitch:.6,dist:3,fov:deg(38)};this.speed=5;this.w=1280;this.h=720;this.area=[0,0,0,0];this.kick=0;this.time=0;this.motion=true;this.shakes=true;this.sx=this.sy=0;this.o={eye:[0,0,0],at:[0,0,0],up:[0,1,0],fov:1,shift:[0,0]}}
  // area: how much of the window the buttons need: left, top, right, bottom
  size(w,h,area=this.area){this.w=w;this.h=h;this.area=area}
  get aspect(){return this.w/this.h}
  free(){const [l,t,r,b]=this.area;return [Math.max(.2,(this.w-l-r)/this.w),Math.max(.2,(this.h-t-b)/this.h)]}
  go(goal,speed=5){this.goal=goal;this.speed=speed;if(!this.now)this.jump(goal)}
  jump(goal){this.goal=goal;this.now={...goal,t:[...goal.t]}}
  hit(k){this.kick=Math.min(1,this.kick+k)}
  step(dt){
    this.time+=dt;const n=this.now,g=this.goal,k=this.motion?1-Math.exp(-this.speed*dt):1;if(!n)return;
    for(let i=0;i<3;i++)n.t[i]=mix(n.t[i],g.t[i],k);n.yaw+=wrap(g.yaw-n.yaw)*k;n.pitch=mix(n.pitch,g.pitch,k);n.dist=mix(n.dist,g.dist,k);n.fov=mix(n.fov,g.fov,k);
    const [l,t,r,b]=g.area||this.area;this.sx=mix(this.sx,-(l-r)/this.w-(g.sx||0),k);this.sy=mix(this.sy,(t-b)/this.h-(g.sy||0),k);this.kick*=Math.exp(-7*dt);
  }
  // What the painter needs. walls: the camera stays inside of this box.
  out(walls=null){
    const n=this.now,o=this.o,b=back(n.yaw,n.pitch),q=this.shakes&&this.motion?this.kick*.012:0;let d=n.dist;
    if(walls&&n.pitch<1.2)for(let i=0;i<3;i++)if(b[i]){const m=((b[i]>0?walls[1][i]:walls[0][i])-n.t[i])/b[i];if(m>.2&&m<d)d=m}
    const j=q?[Math.sin(this.time*71)*q,Math.sin(this.time*93+1)*q,Math.sin(this.time*83+2)*q]:[0,0,0];
    for(let i=0;i<3;i++){o.at[i]=n.t[i]+j[i];o.eye[i]=n.t[i]+b[i]*d+j[i]}const u=top(n.yaw,n.pitch);o.up[0]=u[0];o.up[1]=u[1];o.up[2]=u[2];o.fov=d<n.dist?Math.min(1.35,2*Math.atan(Math.tan(n.fov/2)*n.dist/d)):n.fov;o.shift[0]=this.sx;o.shift[1]=this.sy;return o;
  }
  // How far away do these points fit into the free part of the window? Also moves the look-at point to the middle of them.
  fit(yaw,pitch,fov,points=CORNERS,t=[0,0,0],pad=1){
    const b=back(yaw,pitch),u=top(yaw,pitch),s=cross(u,b),tan=Math.tan(fov/2),[fx,fy]=this.free(),X=tan*this.aspect*fx/pad,Y=tan*fy/pad;let d=1;t=[...t];
    for(let k=0;k<5;k++){
      d=0;const c=points.map(p=>{const q=sub(p,t);return [dot(q,s),dot(q,u),dot(q,b)]});for(const [x,y,z] of c)d=Math.max(d,z+Math.abs(x)/X,z+Math.abs(y)/Y);
      if(k===4)break;let x0=9,x1=-9,y0=9,y1=-9;for(const [x,y,z] of c){const w=d-z;x0=Math.min(x0,x/w);x1=Math.max(x1,x/w);y0=Math.min(y0,y/w);y1=Math.max(y1,y/w)}
      const mx=(x0+x1)/2*d,my=(y0+y1)/2*d;for(let i=0;i<3;i++)t[i]+=s[i]*mx+u[i]*my;
    }
    return {t,yaw,pitch,dist:d,fov};
  }
}

// Where a camera wants to be. o: {x, z, angle of the shot, zoom, yaw and pitch the player dragged to}
export function viewGoal(cam,kind,o){
  const zoom=o.zoom||1,tall=cam.h>cam.w*1.08;
  if(kind==='top'){const g=cam.fit(tall?Math.PI/2:0,Math.PI/2,deg(27)),k=1-1/zoom;g.dist/=zoom;g.t=[mix(g.t[0],clamp(o.x,-HX*k,HX*k),k),0,mix(g.t[2],clamp(o.z,-HZ*k,HZ*k),k)];return g}
  if(kind==='wide'){const yaw=(tall?Math.PI/2-.12:.3)+(o.yaw||0),pitch=clamp(deg(tall?42:34)+(o.pitch||0),deg(9),deg(82)),g=cam.fit(yaw,pitch,deg(34));g.dist/=zoom;const k=(1-1/zoom)*.7;g.t=[mix(g.t[0],o.x,k),g.t[1],mix(g.t[2],o.z,k)];return g}
  const dx=Math.cos(o.angle),dz=Math.sin(o.angle),far=tall?1.5:1.18,pitch=clamp(deg(15.5)+(o.pitch||0),deg(5),deg(80));
  return {t:[o.x+dx*.44,.0,o.z+dz*.44],yaw:Math.atan2(-dx,-dz)+(o.yaw||0),pitch,dist:far/zoom,fov:deg(tall?52:43)};
}
// While the balls roll after a shot from down the cue: rise slowly behind the table and watch.
export function watchGoal(cam,angle,o={}){const yaw=Math.atan2(-Math.cos(angle),-Math.sin(angle)),g=cam.fit(yaw+(o.yaw||0),deg(30),deg(40),CORNERS,[0,0,0],.94);g.dist=Math.min(g.dist,3.1);return g}
// Around a point, for the title, the shop and room visits
export const orbit=(t,yaw,pitch,dist,fov=deg(40),extra={})=>({t,yaw,pitch,dist,fov,...extra});
