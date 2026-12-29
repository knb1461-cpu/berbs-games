// The shape of the table: six cushions with cut ends, six pockets, and where the balls stand at the start.
// Seen from above: x goes to the right along the table, z goes down across it. The middle of the cloth is 0,0.
import {TABLE,PHYSICS} from './data.js';
import {deg,random} from './math.js';

export const R=PHYSICS.ballRadius,HX=TABLE.length/2,HZ=TABLE.width/2,HEAD=-HX/2,FOOT=HX/2;
const A=TABLE.cornerMouth/Math.SQRT2,S=TABLE.sideMouth/2;

// Pockets, clockwise from the top left. axis points out of the table through the middle of the mouth.
const corner=(sx,sz,name)=>{const a=Math.SQRT1_2,ax=sx*a,az=sz*a,m=TABLE.cornerMouth/2,out=TABLE.cornerShelf+TABLE.cornerHole-m;
  return {name,side:false,ax,az,mx:sx*HX-ax*m,mz:sz*HZ-az*m,mouth:TABLE.cornerMouth,x:sx*HX+ax*out,z:sz*HZ+az*out,r:TABLE.cornerHole}};
const middle=(sz,name)=>({name,side:true,ax:0,az:sz,mx:0,mz:sz*HZ,mouth:TABLE.sideMouth,x:0,z:sz*(HZ+TABLE.sideShelf+TABLE.sideHole),r:TABLE.sideHole});
export const POCKETS=[corner(-1,-1,'top left'),middle(-1,'top middle'),corner(1,-1,'top right'),corner(1,1,'bottom right'),middle(1,'bottom middle'),corner(-1,1,'bottom left')];

// Cushions: from one pocket to the next, clockwise. The table lies on the side of n.
const noses=[[-HX+A,-HZ,-S,-HZ],[S,-HZ,HX-A,-HZ],[HX,-HZ+A,HX,HZ-A],[HX-A,HZ,S,HZ],[-S,HZ,-HX+A,HZ],[-HX,HZ-A,-HX,-HZ+A]];
export const SIDE_OF=[0,0,1,2,2,3];      // which side of the table a cushion belongs to
export const WALLS=[],TIPS=[],RAILS=[];
noses.forEach(([px,pz,qx,qz],rail)=>{
  const l=Math.hypot(qx-px,qz-pz),tx=(qx-px)/l,tz=(qz-pz)/l,nx=-tz,nz=tx,from=rail,to=(rail+1)%6,rt=TABLE.tipRound;
  const end=(x,z,dir,pocket)=>{
    const cut=deg(POCKETS[pocket].side?TABLE.sideCut:TABLE.cornerCut),c=Math.cos(cut),s=Math.sin(cut),back=rt*Math.tan(cut/2),len=TABLE.cushion/s;
    const fx=dir*tx*c-nx*s,fz=dir*tz*c-nz*s,wx=nx*c+dir*tx*s,wz=nz*c+dir*tz*s;
    WALLS.push({ax:x+fx*back,az:z+fz*back,tx:fx,tz:fz,nx:wx,nz:wz,len:len-back,rail,jaw:pocket});
    TIPS.push({x:x-dir*tx*back-nx*rt,z:z-dir*tz*back-nz*rt,r:rt,rail,jaw:pocket});
    return {x,z,fx,fz,len,back};
  };
  const a=end(px,pz,-1,from),b=end(qx,qz,1,to);
  WALLS.push({ax:px+tx*a.back,az:pz+tz*a.back,tx,tz,nx,nz,len:l-a.back-b.back,rail,jaw:-1});
  RAILS.push({rail,px,pz,qx,qz,tx,tz,nx,nz,l,a,b,from,to});
});

// Diamonds, for guides and for banks
export const railPoint=(rail,at)=>{const r=RAILS[rail];return [r.px+r.tx*r.l*at,r.pz+r.tz*r.l*at]};

// The rack: the 8 in the middle, one solid and one stripe in the back corners, the rest in any order.
export function rack(seed){
  const rnd=random(seed),solids=rnd.shuffle([1,2,3,4,5,6,7]),stripes=rnd.shuffle([9,10,11,12,13,14,15]),order=new Array(15).fill(0),left=rnd()<.5;
  order[4]=8;order[10]=(left?solids:stripes).pop();order[14]=(left?stripes:solids).pop();const rest=rnd.shuffle([...solids,...stripes]);
  for(let i=0;i<15;i++)if(!order[i])order[i]=rest.pop();
  // They touch, but no rack is perfect: between the balls is up to a tenth of a millimeter. That makes every break different.
  const gap=2*R+6e-5,spots=[];let k=0;
  for(let row=0;row<5;row++)for(let i=0;i<=row;i++,k++)spots.push({id:order[k],x:FOOT+row*gap*Math.sqrt(.75)+rnd()*4e-5,z:(i-row/2)*gap+(rnd()-.5)*4e-5});
  return spots;
}

// May a ball of this size be put down here? balls: anything with x, z, r and state lists, like the simulation.
export function free(sim,x,z,{kitchen=false,ball=0,r=R}={}){
  if(Math.abs(x)>HX-r||Math.abs(z)>HZ-r||(kitchen&&x>HEAD+1e-6))return false;
  for(const p of POCKETS)if((x-p.mx)*p.ax+(z-p.mz)*p.az>-.004&&Math.hypot(x-p.mx,z-p.mz)<p.mouth)return false;
  for(const t of TIPS)if(Math.hypot(x-t.x,z-t.z)<r+t.r)return false;
  for(let i=0;i<16;i++)if(i!==ball&&(sim.state[i]===1||sim.state[i]===2)){const d=2*Math.sqrt(sim.r[i]*r);if(Math.hypot(x-sim.x[i],z-sim.z[i])<d+2e-4)return false}
  return true;
}
// The closest free place to a point
export function nearestFree(sim,x,z,opt={}){
  if(free(sim,x,z,opt))return [x,z];
  for(let d=.004;d<1.6;d+=.004)for(let k=0,n=Math.max(8,Math.round(d*500));k<n;k++){const a=k/n*Math.PI*2,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;if(free(sim,px,pz,opt))return [px,pz]}
  return [HEAD,0];
}
// Where a ball goes back on the table: the foot spot, or as close behind it as possible.
export function respot(sim,ball){for(let x=FOOT;x<HX-R;x+=.001)if(free(sim,x,0,{ball}))return [x,0];for(let x=FOOT;x>-HX+R;x-=.001)if(free(sim,x,0,{ball}))return [x,0];return nearestFree(sim,FOOT,0,{ball})}
