// The talking mouth: lips with real creases, teeth and a tongue, all made from formulas. The graphics card opens and closes it, see
// MOUTH in shaders.js. And the little game that runs on the televisions.
import {Mesh} from '../mesh.js';
import {Shape} from '../gl.js';
import {M4,TAU,clamp,hash} from '../math.js';

const W=.62,pow=(v,p)=>Math.max(0,v)**p;
const upper=x=>.21*(1-pow(Math.abs(x)/W,1.8))-.038*Math.exp(-((x/.065)**2))+.022*Math.exp(-(((Math.abs(x)-.13)/.085)**2)),lower=x=>.27*(1-pow(Math.abs(x)/W,2.2)),seam=x=>.012*Math.cos(x*9)-.006;
function build(){
  const m=new Mesh();m.bones=[];
  // v from the outer edge of the lips to the inside of the mouth
  const lip=(u,v)=>{
    const a=u*TAU,c=Math.cos(a),s=Math.sin(a),k=Math.min(1,v/.8),X=c*(W+(.5-W)*k),top=s>=0,o=(top?upper(X*.999):-lower(X*.999))*(Math.abs(s)>.02?1:Math.abs(s)/.02),y=(o+(seam(X)+(top?.004:-.004)-o)*(k*k*(3-2*k))),p=pow(1-(X/W)**2,.55);
    const swell=(top?.125:.165)*pow(Math.sin(Math.PI*Math.min(1,v*1.02)),.8)*p,crease=.0055*(Math.sin(X*120+Math.sin(X*31)*2)+.6*Math.sin(X*203+1))*Math.sin(Math.PI*k)*p;return [X,y,.02+swell+crease-(v>.8?(v-.8)*.5:0)];
  };
  m.use('#b8414a',{r:.27,t:'leather',w:.35});m.sheet(lip,210,16);
  const from=m.count,put=(w,fn)=>{const a=m.count;fn();for(let i=a;i<m.count;i++)m.bones[i]=Math.round((w+1)*63)};
  for(let i=0;i<from;i++){const x=m.pos[i*3],y=m.pos[i*3+1]-seam(x),top=y>=0,o=Math.max(.01,top?upper(x):lower(x)),inner=1-Math.min(1,Math.abs(y)/o),side=clamp((1-(x/.57)**2)*1.9,0,1);m.bones[i]=Math.round(((top?1:-1)*side*(.5+.5*inner)+1)*63)}
  put(.66,()=>{for(let i=0;i<10;i++){const x=(i-4.5)*.073,w=i===4||i===5?.076:Math.abs(i-4.5)>3?.058:.064;m.use('#f6efdd',{r:.16});m.box(x,-.015-(Math.abs(i-4.5)===2.5?.014:0),-.07-.5*x*x,w,.15,.05,{bevel:.014})}m.use('#a63c46',{r:.35});m.box(0,.12,-.1,.72,.09,.06,{bevel:.02})});
  put(-.8,()=>{for(let i=0;i<10;i++){const x=(i-4.5)*.064;m.use('#efe6d0',{r:.18});m.box(x,-.12,-.085-.5*x*x,.055,.125,.045,{bevel:.012})}m.use('#a63c46',{r:.35});m.box(0,-.19,-.11,.64,.09,.06,{bevel:.02})});
  put(-.72,()=>{m.use('#c2525c',{r:.3,t:'leather',w:.3});m.ball(0,-.09,-.2,.25,.055,.22,{sides:22,rows:12});m.use('#a33f4a',{r:.4});m.box(0,-.042,-.2,.012,.012,.3,{bevel:.004})});
  const a=m.count;m.use('#1c0508',{r:.9});m.sheet((u,v)=>{const q=u*TAU,r=Math.sin(v*Math.PI/2);return [Math.cos(q)*.5*r,Math.sin(q)*.16*r,-.14-.36*Math.cos(v*Math.PI/2)]},26,7,{both:true});for(let i=a;i<m.count;i++)m.bones[i]=Math.round((clamp(m.pos[i*3+1]/.16,-1,1)*.85+1)*63);
  return m;
}
const turn=new Float32Array(16);
// q: how it is turned. open 0 to 1, wide -1 to 1, smile -1 to 1
export function drawMouth(v,x,y,z,q,s,{open=0,wide=0,smile=.3}={}){
  let sh=v.meshes.get('chaos mouth');if(!sh){sh=new Shape(v.gpu,build().pack());v.meshes.set('chaos mouth',sh)}
  M4.set(turn,x,y,z,q,s,s,s);v.kit('#define MOUTH\n').with({uOwn:1,uModel:turn,uMouth:[open,wide,smile,0]});sh.draw();v.kit();
}
export const dropMouth=v=>{const s=v.meshes.get('chaos mouth');if(s){v.gpu.drop(s);v.meshes.delete('chaos mouth')}};
// How far a mouth is open while it says something: t seconds since the start, for so many syllables
export const speak=(t,n)=>{const k=t*7.2;if(t<0||k>n)return .04;const i=Math.floor(k),f=k-i;return .1+Math.sin(f*Math.PI)*(.45+.5*((Math.sin(i*12.9898)*43758.5453)%1+1)%1)};

// What the televisions show: somebody runs over roofs, forever. Worked out from the time alone.
export function parkour(g,w,h,t,style=0){
  const C=[['#1b0f3a','#ff5ad0','#35e0ff'],['#07221d','#ffd23e','#5fffa0'],['#2a0d12','#ff8a3a','#ffe27a']][style%3],u=w/16,x=t*6.2,at=i=>hash('roof'+style+i)/4294967296;
  g.fillStyle=C[0];g.fillRect(0,0,w,h);g.fillStyle=C[1];g.globalAlpha=.22;g.beginPath();g.arc(w*.72,h*.36,h*.24,0,7);g.fill();for(let i=0;i<9;i++){const p=((i*2.3-x*.18)%18+18)%18-1;g.fillRect(p*u,h*(.42+.3*at(i+90)),u*1.4,h)}g.globalAlpha=1;
  // Roofs are six steps long, with a gap of two
  const top=i=>h*(.64+.13*at(i)),first=Math.floor((x-5)/8),here=Math.floor(x/8),into=x-here*8;for(let i=first;i<first+4;i++){const a=(i*8-x+4)*u;g.fillStyle='#0a0714';g.fillRect(a,top(i),6.2*u,h);g.fillStyle=C[2];g.fillRect(a,top(i),6.2*u,Math.max(2,h*.014));g.globalAlpha=.5;for(let k=0;k<5;k++)if(at(i*7+k)>.45)g.fillRect(a+(.6+k*1.1)*u,top(i)+h*.1,u*.45,h*.05);g.globalAlpha=1;if(at(i+40)>.35){g.fillStyle=C[1];g.fillRect(a+3*u,top(i)-h*.085,u*.7,h*.085)}}
  // The runner jumps over every box and every gap
  const jump=(from,long)=>into>from&&into<from+long?Math.sin((into-from)/long*Math.PI):0,box=at(here+40)>.35,j=Math.max(box?jump(2.3,1.9)*.19:0,jump(5.5,2.5)*.22),y0=into>6?top(here)+(top(here+1)-top(here))*Math.min(1,(into-6)/2):top(here),y=y0-j*h,r=j>.02?0:Math.sin(t*19),q=4*u;
  g.strokeStyle='#ffffff';g.lineWidth=Math.max(2,h*.026);g.lineCap='round';g.beginPath();const L=(a,b,c,d)=>{g.moveTo(q+a*u,y-b*h);g.lineTo(q+c*u,y-d*h)};L(0,.09,r*.45-.1,0);L(0,.09,-r*.45-.1,0);L(0,.09,.16,.19);L(.14,.17,.5,.14+r*.03);L(.14,.17,-.25,.15-r*.03);g.stroke();g.fillStyle=C[1];g.beginPath();g.arc(q+.24*u,y-.225*h,h*.032,0,7);g.fill();
  g.fillStyle='#ffffff';g.font=`700 ${Math.round(h*.085)}px sans-serif`;g.fillText(String(Math.floor(x*10)).padStart(6,'0'),w*.05,h*.13);
}
