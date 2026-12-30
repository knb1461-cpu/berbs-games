// The tablecloth trick in pictures: a skeleton, one green cloth, and a table that turns out to be mostly hole.
import {Act,cam,ride,level,felt} from './act.js';
import {Q,TAU,random,clamp,ease,part,smooth} from '../math.js';
import {R,HX,HZ} from '../table.js';
import {RAIL_TOP} from '../model.js';
import {Bones,flow} from './pose.js';
import {run,join} from './skeleton-moves.js';
import {T,SPOT,LOOK} from './moves-cloth.js';
import {balls,cushions,put,matrix,hole,FOLD,folded} from './things.js';
import {Mesh} from '../mesh.js';

const E=-1.366,F=RAIL_TOP,OUT=-Math.PI/2,GREY=[.7,.66,.58,.5];
// What the skeleton does: up on the rail, down to the cloth, one pull, applause, a bow, and then it turns round
function plan(){
  const p=join(run(1.0,1.29,[-2.62,.02],[-2.02,.0],{pace:.145,y:-.79,lean:-.3}),{body:[[1.34,-1.93,-.28,0,0,-.15,0,.1],[1.47,-1.66,.40,0,0,.05,0,0],[1.57,-1.45,.50,0,0,-.1,0,.1],[1.68,E,.35,0,0,-.4,0,.35],[1.84,E,.458,0,0,.02],[2.06,E,.462,0,0,.04,0,-.05],[2.34,E-.035,.262,0,0,-.78,0,.55],[2.5,E-.035,.25,.0,0,-.8,0,.58],[2.62,E-.035,.255,.016,0,-.8,.03,.58],[2.74,E-.035,.255,-.016,0,-.8,-.03,.58],[2.93,E-.02,.225,0,0,-.9,0,.62],
    [3.04,E-.045,.36,0,0,-.2,0,.1],[3.13,E-.075,.45,0,0,.36,0,-.25],[3.27,E-.05,.44,0,0,.44,0,-.3],[3.45,E+.012,.425,0,0,-.2,0,.15],[3.62,E,.456,0,0,.07,0,-.05],[3.78,E,.462,0,0,.1,0,-.12],[3.94,E,.456,0,-.3,.03],
    [4.14,E,.45,0,OUT,-.02],[4.42,E,.418,-.03,OUT,-1.05,0,.4],[4.82,E,.418,-.03,OUT,-1.05,0,.4],[5.02,E,.456,0,OUT,-.02,0,.03],[5.16,E,.456,0,OUT],[5.34,E,.44,0,0,-.08,0,.1],[5.52,E-.02,.275,.0,0,-.52,0,.38],[6.05,E-.02,.27,.0,0,-.56,0,.4],[6.2,E+.0,.33,0,0,-.62,0,.35],[6.34,E+.13,.38,0,0,-.95,0,.2],[6.45,E+.31,.14,0,0,-1.5],[6.58,E+.42,-.42,0,0,-2.1],[6.74,E+.46,-1.3,0,0,-2.4]],feet:[[],[]]});
  for(const i of [0,1]){const s=i?1:-1;p.feet[i].push({at:1.45,rel:[.08,-.25,.05*s]},{from:1.61+.02*i,to:3.9+.08*i,p:[E+.008,F,.056*s]},{from:4.0+.08*i,to:5.17+.07*i,p:[E-.046*s,F,.012]},{from:5.27+.07*i,to:6.31-.03*i,p:[E+.008,F,.056*s]},{at:6.45,rel:[-.2,-.36,.07*s]},{at:6.7,rel:[-.25,-.3,.09*s]})}
  p.hands=[0,1].map(i=>{const s=i?1:-1,g=[-1.262,.026,.15*s];return [{t:1.28,run:1},{t:1.5,r:[.2,.14,.2]},{t:1.7,r:[.17,-.06,.2]},{t:1.88,r:[.1,-.12,.05]},{t:1.96,r:[.13,-.09,.02]},{t:2.04,r:[.1,-.12,.05]},{t:2.12,r:[.13,-.09,.02]},{t:2.34,p:g},{t:2.985,p:g},{t:3.045,p:[-1.205,.4,.16*s],how:ease.in},{t:3.11,p:[-1.33,.98,.15*s]},{t:3.19,r:[-.15,.37,.15]},{t:3.32,r:[-.1,.33,.2]},{t:3.47,r:[.15,.04,.27]},{t:3.66,r:[.03,.31,.24]},{t:3.92,r:[.03,.31,.24]},
    {t:4.3,r:i?[-.06,-.05,.3]:[.11,-.17,-.06]},{t:4.86,r:i?[-.06,-.05,.3]:[.11,-.17,-.06]},{t:5.08,r:[.02,-.21,.05]},{t:5.3,r:[.05,-.15,.08]},{t:5.5,r:[.085,.115,.062],how:ease.back},{t:6.1,r:[.085,.115,.062]},{t:6.28,r:[.02,.02,.3]},{t:6.42,r:[.0,.33,.2]},{t:6.7,r:[.0,.4,.1]}]});
  p.head=[[1.1,0,0,0,.1],[1.72,0,.05,0,.05],[1.88,-1.05,.02,.08,.12],[2.12,-1.05,.02,-.05,.05],[2.34,0,-.45,0,0],[2.5,-.75,.0,.14,.02],[2.78,-.75,.0,-.1,.08],[2.92,0,-.35,0,.05],[3.08,0,.35,0,.5],[3.3,0,.15,0,.5],[3.46,0,-.5,0,.3],[3.6,0,-.45,0,.25],[3.74,-1.0,.08,.1,.4],[3.95,-.9,.08,0,.3],[4.14,0,0,0,.15],[4.42,0,-1.0],[4.82,0,-1.0],[5.02,0,.02,0,.05],[5.12,.2,.0,.1,.0],[5.24,1.4,-.2,0,.15],[5.36,0,-.35,0,.4],[5.56,0,-.42,0,.6],[5.85,0,-.42,0,.6],[6.05,0,-.45,0,.45],[6.14,0,-.85,0,.5],[6.21,-.9,.0,0,.0],[6.33,-.95,.05,0,.1],[6.45,-.6,.2,0,.8]];
  p.point=[[1.7,0,0],[1.9,2,2],[2.2,2,2],[2.33,0,0],[3.4,0,0],[3.55,2,2],[4.9,2,2],[5.4,2,2]];p.high=.09;p.knees=.2;return p;
}
// One hand out of the far middle pocket
function goodbye(){
  const x=.079,z=-.702,up=ease.back,y=[[T.wave,-.6],[T.wave+.2,-.3],[99,-.3]];return {body:[...y.map(([t,h])=>[t,x,h,z,OUT])],feet:[0,1].map(i=>[{at:0,rel:[0,-.4,.05*(i?1:-1)]}]),
    hands:[[{t:0,r:[0,-.2,.04]}],[{t:T.wave,p:[0,-.16,z]},{t:T.wave+.22,p:[0,.135,z],how:up},...[.34,.46,.58,.7].map((u,k)=>({t:T.wave+u,p:[k%2?.035:-.035,.13,z]}))]],head:[[0,0,-.3]],point:[[0,0,2]],elbow:[-.2,-1,.2]};
}
// The cloth on its way: it leaves over the edge at the head of the table, goes up over the skull and away to the left.
const WAY=[[0,-1.285,.004],[.16,-1.262,.16],[.5,-1.225,.5],[.85,-1.29,.88],[1.25,-1.55,1.15],[1.9,-2.12,1.32],[2.8,-3.0,1.16],[3.7,-3.75,.66],[4.6,-4.3,-.05],[5.4,-4.6,-.76]],FAR=8.2;
const at=q=>q<=0?[-HX-.015-q,.0036]:flow(WAY,Math.min(q,5.4));
// How far it has been pulled
const pulled=t=>t<T.yank?0:t<T.back?FAR*Math.min(1,((t-T.yank)/.4)**2):FAR*(1-ease.out(part(T.back,T.flat,t)));

const sheetMesh=()=>{                                                    // a net of columns, each one hangs on its own bone
  const m=new Mesh();m.bones=[];const rows=9,x=i=>-HX-.015+i*(HX*2+.03)/(FOLD-1),wide=i=>i===0||i===FOLD-1?.596:Math.abs(x(i))<.05?HZ+.008:HZ+.02;for(const up of [1,-1]){const o=m.count;for(let i=0;i<FOLD;i++){m.use('#ffffff',{b:i});for(let j=0;j<rows;j++){const z=(j/(rows-1)*2-1)*wide(i);m.vert(x(i),up>0?0:-.0012,z,0,up,0,x(i),z)}}
    for(let i=0;i+1<FOLD;i++)for(let j=0;j+1<rows;j++){const a=o+i*rows+j,b=a+1,c=a+rows,d=c+1;up>0?(m.face(a,b,c),m.face(b,d,c)):(m.face(a,c,b),m.face(b,c,d))}}return m;
};
const pitMesh=()=>{                                                      // what is under it: a very long way down
  const m=new Mesh({cut:9}),X=HX+.045,Z=HZ+.03,y0=-9,wall=(a,b)=>{for(const [h0,h1,c0,c1] of [[.0,-.05,'#7a4c2c','#4a2d1a'],[-.05,-.06,'#c9993f','#c9993f'],[-.06,-.5,'#4a2d1a','#2b1a10'],[-.5,-1.6,'#2b1a10','#120a06'],[-1.6,y0,'#120a06','#000000']]){const n=[Math.sign(a[1]-b[1]),0,Math.sign(b[0]-a[0])].map(v=>v||0);m.use(c0,{r:.95});const p=m.vert(a[0],h0,a[1],...n),q=m.vert(b[0],h0,b[1],...n);m.use(c1,{r:.95});const r=m.vert(b[0],h1,b[1],...n),s=m.vert(a[0],h1,a[1],...n);m.face(p,s,r);m.face(p,r,q)}};
  wall([-X,-Z],[X,-Z]);wall([X,-Z],[X,Z]);wall([X,Z],[-X,Z]);wall([-X,Z],[-X,-Z]);m.use('#000000',{r:1});m.quad([-X,y0,Z],[X,y0,Z],[X,y0,-Z],[-X,y0,-Z]);
  // rings of light, so that you see how deep it is
  for(let i=0;i<9;i++){const y=-.42-i*.62-i*i*.03,e=.004+.001*i;m.use('#5fe0d0',{r:1,g:1.9*Math.exp(-i*.28)});const a=X-e,b=Z-e;m.tube([[-a,y,-b],[a,y,-b],[a,y,b],[-a,y,b]],.006+.0012*i,{sides:5,closed:true})}return m;
};
export class ClothPull extends Act{
  make(){
    this.man=plan();this.bye=goodbye();this.fold=this.fold||new Bones(Array.from({length:FOLD},(_,i)=>[-HX-.015+i*(HX*2+.03)/(FOLD-1),0,0]));const b=this.burst,rnd=random(this.take.seed^0x51),many=this.many;
    b.puff([E,F+.01,0],1.64,Math.round(9*many),.8,GREY,3);for(let i=0;i<34*many;i++){const x=-1.2+rnd()*2.3,z=(rnd()-.5)*1.2;b.add([x,.012,z],[-.9-rnd()*1.4,.12+rnd()*.35,(rnd()-.5)*.3],{t:T.yank+.06+(x+1.2)*.05,life:.5+rnd()*.7,size:.012+rnd()*.018,grow:.1,drag:3,c:[.7,.74,.66,.36]})}
    for(let i=0;i<30*many;i++){const a=rnd()*TAU;b.add([(rnd()-.5)*2.4,.015,(rnd()-.5)*1.1],[Math.cos(a)*.35+.4,.1+rnd()*.2,Math.sin(a)*.35],{t:T.flat-.05+rnd()*.05,life:.5+rnd()*.5,size:.014+rnd()*.016,grow:.09,drag:3,c:[.7,.74,.66,.3]})}
  }
  // The place from which all the balls hang nicely in front of the camera, none of them right in its face
  get clear(){if(this.seat_!==this.take){this.seat_=this.take;let best=-1;const l=this.m.drops;for(const x of [1.1,1.0,.9,.8])for(const z of [.5,.4,.3,.2,-.2,-.3,-.4]){const d=Math.min(9,...l.map(b=>Math.hypot(b.x-x,b.z-z))),k=Math.min(d,.34)+x*.03+Math.abs(z)*.02;if(k>best){best=k;this.seat=[x,z]}}}return this.seat}
  open_(t){return t>=T.yank&&t<T.flat}
  pose(t){if(t>.98&&t<6.9)this.g.poseMan(this.man,t);else if(t>T.wave){const b=this.g.poseMan(this.bye,t);for(const i of [3,4,5])b.put(i,b.q[i],b.p[i],1,null,1e-4)}}   // its head would not fit under the rail
  shades(t){return t>1&&t<6.9||t>T.wave}
  sun(t){return t<6.9?[-.7,0]:[0,-.3]}
  light(t){return level([[2.3,1],[2.6,.8],[3.0,.8],[3.12,1.06],[3.4,1],[5.3,1],[5.6,.82],[6.0,.82],[6.2,1]],t)}
  jolt(t){let j=0;for(const [at,k,q] of [[0,.0035,9],[1.62,.004,12],[T.yank,.0045,9],[T.flat,.003,12]])if(t>=at)j+=k*Math.exp(-(t-at)*q);return j}
  tempo(t){return level([[.57,.2],[.64,.62],[.84,1],[2.96,1],[2.99,.32],[3.2,.3],[3.3,.8],[3.42,1],[5.86,1],[6.02,.62],[6.22,.8],[6.3,1]],t)}
  words(t){return t>2.42&&t<2.96?'nobody move.':t>3.46&&t<4.06?'flawless.':t>5.6&&t<6.06?'do not look down.':''}
  change(o,t){if(this.open_(t)){o.noCloth=true;o.noShade=true}}
  // The hole comes first, together with everybody who is on the way down
  first(v,t){
    if(this.open_(t))hole(v,HX+.03,HZ+.025,-.003,()=>{put(v,'show pit',pitMesh,matrix(0,0,0),null,v.shade());const s=this.show.stand,l=[];for(let i=0;i<16;i++)if(s.on(i)&&s.y[i]<R-.002)l.push({x:s.x[i],y:s.y[i],z:s.z[i],r:R,id:i,q:Array.from(s.q.subarray(i*4,i*4+4))});balls(v,l,true,1);if(t>T.slip+.05&&t<6.9)this.g.draw(v)});
  }
  solid(v,t){
    if(this.open_(t)){
      cushions(v,()=>[0,0]);const S=pulled(t),b=this.fold;if(S<FAR-1e-3){const lift=smooth(0,.6,S);
        for(let i=0;i<FOLD;i++){const q=S-i*(HX*2+.03)/(FOLD-1),p=at(q),e=.012,a=at(q-e),c=at(q+e),dx=a[0]-c[0],dy=a[1]-c[1],k=clamp(q,0,1)*lift,w=.045*k*Math.sin(q*6.5-t*34),l=Math.hypot(dx,dy)||1;b.put(i,Q.axis(0,0,1,Math.atan2(dy,dx)+.28*k*Math.cos(q*6.5-t*34)),[p[0]-dy/l*w,p[1]+dx/l*w,.03*k*Math.sin(q*3-t*20)])}folded(v,sheetMesh,b.m)}
    }
    this.sign(t);
  }
  // ── cameras ──
  shots(){
    const x=this.m.at?this.m.at[0]:SPOT[0],z=this.m.at?this.m.at[1]:SPOT[1],w=this.clear;return [
      [-99,felt],
      [.62,t=>ride([[.62,1.15,.62,1.62,.1,.05,.0,.82],[1.2,1.0,.72,1.8,-.25,.08,0,.84]],t)],
      [1.2,t=>ride([[1.2,.15,.42,1.9,-1.1,.16,0,.78],[1.7,.0,.44,1.72,-1.12,.36,0,.74],[2.32,-.08,.42,1.6,-1.1,.32,0,.7]],t)],
      [2.3,t=>ride([[2.3,-.62,.15,.52,-1.34,.31,.0,.86],[2.98,-.70,.13,.47,-1.34,.29,0,.8]],t)],
      [2.97,t=>ride([[2.97,-.1,.62,2.45,-.72,.42,0,.84],[3.34,-.2,.66,2.5,-.95,.48,0,.86]],t)],
      [3.33,t=>ride([[3.33,w[0],.23,w[1],-.45,-.03,-.03,.84],[4.0,w[0]-.12,.2,w[1]*.94,-.6,.03,-.03,.8]],t)],
      [4.0,t=>ride([[4.0,-2.15,.8,1.5,-.95,.24,-.02,.82],[5.2,-2.05,.86,1.55,-.8,.18,-.02,.82]],t)],
      [5.2,t=>ride([[5.2,-.05,.5,1.35,-1.0,.3,0,.74],[5.52,-.06,.46,1.3,-1.0,.28,0,.7]],t)],
      [5.52,t=>{const u=ease.both(part(5.5,6.0,t)),d=.44-.05*u;return cam([x+LOOK[0]*d,R+LOOK[1]*d+.05,z+LOOK[2]*d],[x-.24,.135-.02*u,z-.09],.92)}],
      [6.12,t=>ride([[6.12,.12,1.05,1.75,-.92,.12,0,.8],[6.7,.06,1.2,1.95,-.75,.05,0,.82],[7.2,.1,1.12,2.05,-.2,.06,-.1,.8]],t)],
      [7.18,t=>ride([[7.18,-.30,.27,.22,.06,.19,-.8,.8],[7.6,-.29,.28,.25,.06,.22,-.82,.8],[8.2,-.26,.30,.33,.07,.23,-.82,.8]],t)]
    ];
  }
  calm(){return cam([.35,1.55,2.95],[-.28,.02,-.1],.7)}
  get cuts(){return [[2.4,4.0],[5.5,8.2]]}
  tall(){const s=this.shots();return [[-99,t=>ride([[2.4,.98,.66,.52,-1.0,.2,0,.84],[3.0,.9,.62,.5,-1.02,.24,0,.84],[3.3,1.05,.74,.56,-1.0,.22,0,.86],[4.0,.9,.6,.5,-.95,.16,0,.84]],t)],[5.4,s[8][1]],[6.12,t=>ride([[6.12,.9,1.2,.75,-.8,.08,0,.86],[7.2,1.0,1.3,.8,-.6,.0,0,.9]],t)],[7.18,t=>ride([[7.18,-.16,.34,.42,.09,.24,-.8,.95],[8.2,-.12,.38,.55,.1,.26,-.82,.95]],t)]]}
  // ── what you hear ──
  get cues(){
    const s=(t,n,o)=>[t,q=>q.play(n,{...o,pan:o&&o.at?q.pan(o.at[0],o.at[1]):0})],l=[s(1.05,'bones',{n:0,k:.6,at:[-1.3,0]}),s(1.2,'bones',{n:1,k:.6,at:[-1.3,0]}),s(1.32,'whoosh',{k:.5,at:[-1.3,0]}),s(1.63,'bones',{n:3,k:1.3,at:[-1.3,0],say:'Bones rattle'}),s(1.94,'bones',{n:5,k:.4,at:[-1.3,0]}),s(2.08,'bones',{n:4,k:.4,at:[-1.3,0]}),s(2.36,'paper',{at:[-1.3,0]}),
      s(2.6,'creak',{k:.5,at:[-1.3,0]}),s(T.yank,'rip',{say:'A cloth is whipped away'}),s(T.yank+.03,'whoosh',{k:1.3,at:[-.8,0]}),s(3.7,'ding'),s(4.44,'bones',{n:2,k:.7,at:[-1.3,0]}),s(5.3,'bones',{n:6,k:.7,at:[-1.3,0]}),s(T.fall+.02,'fall',{k:.35,say:'A long way down'}),s(T.slip,'slip',{at:[-1.2,0]}),s(T.slip+.12,'fall',{k:.45}),s(T.back,'whoosh',{k:1.1,at:[-.8,0]}),s(T.flat,'paper',{k:1.2}),s(T.wave+.05,'bones',{n:3,k:.8}),s(T.wave+.36,'chime')];
    for(const [i,d] of this.m.drops.entries())l.push([d.t+(d.id===this.m.last?.5:.2),q=>q.play('plop',{n:i,k:d.id===this.m.last?.8:1,pan:q.pan(d.x,d.z)})]);return l;
  }
  get music(){return [[0,false],[1.0,true],[2.33,false],[T.drop-.25,true],[5.32,false],[T.wave+.1,'room']]}
}
