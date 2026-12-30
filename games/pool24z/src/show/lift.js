// The freight elevator in pictures. What it delivers is a second table, the wrong way up, and the balls take the elevator, too.
import {Act,cam,ride,level,felt} from './act.js';
import {random,mix,ease,part,unit,sub,cross,add,mul} from '../math.js';
import {POTTED} from '../physics.js';
import {FLOOR,RAIL_TOP} from '../model.js';
import {FONT} from '../paint.js';
import {inTray} from '../play.js';
import {T,UP} from './moves-lift.js';
import {Paper,put,matrix,hole,second,flipped} from './things.js';
import {Mesh} from '../mesh.js';

const Z0=-2.16,WX=1.5,WZ=.8,DEEP=2.6,ARM=.05,HIGH=UP-RAIL_TOP-ARM,LOW=FLOOR-.94,SIDE=1.375,GREY=[.75,.74,.72,.42];
// ── where everything is ──
const ring=(t,at,k,q,w)=>t<at?0:k*Math.exp(-(t-at)*q)*Math.sin((t-at)*w);
const plate=t=>mix(LOW,HIGH,ease.both(part(T.rise,T.top,t)))+ring(t,T.top,.02,9,30);
const over=t=>mix(Z0,0,ease.both(part(T.slide,T.over,t)))+ring(t,T.over,-.014,10,38);
const doors=t=>ease.both(part(T.hatch+.12,T.rise+.12,t));
// ── what it is made of ──
const stripes=(m,x0,x1,z0,z1,y)=>{const long=x1-x0>z1-z0,l=long?x1-x0:z1-z0,w=long?z1-z0:x1-x0;m.use('#e2aa1e',{r:.55});for(let a=0;a<l-.05;a+=.13){const p=(u,k)=>{const s=Math.min(l,a+u);return long?[x0+s,y,z0+k*w]:[x0+k*w,y,z0+s]},q=[p(w*.8,0),p(0,1),p(.065,1),p(.065+w*.8,0)];long?m.quad(q[1],q[2],q[3],q[0],{cut:9}):m.quad(q[0],q[3],q[2],q[1],{cut:9})}};
const frameMesh=()=>{const m=new Mesh({cut:9}),w=.055,h=.03;for(const [x,z,a,b] of [[0,WZ+w/2,WX*2+w*2,w],[0,-WZ-w/2,WX*2+w*2,w],[WX+w/2,0,w,WZ*2],[-WX-w/2,0,w,WZ*2]]){m.use('#1a1c21',{r:.5,m:.3});m.box(x,0,z,a,h,b,{bevel:.004});stripes(m,x-a/2,x+a/2,z-b/2,z+b/2,h+.0006)}return m};
const doorMesh=()=>{const m=new Mesh({cut:.6});m.use('#7d868f',{r:.42,m:.6,t:'plate'});m.box(WX/2,-.022,0,WX,.022,WZ*2);stripes(m,.02,.09,-WZ,WZ,.0008);return m};
const shaftMesh=()=>{
  const m=new Mesh({cut:9}),wall=(a,b)=>{const n=[Math.sign(a[1]-b[1]),0,Math.sign(b[0]-a[0])].map(v=>v||0);for(const [h0,h1,c0,c1] of [[0,-.05,'#5c5852','#5c5852'],[-.05,-.11,'#e2aa1e','#e2aa1e'],[-.11,-.9,'#6a655d','#3a3733'],[-.9,-DEEP,'#3a3733','#0b0a0a']]){m.use(c0,{r:.95});const p=m.vert(a[0],h0,a[1],...n),q=m.vert(b[0],h0,b[1],...n);m.use(c1,{r:.95});const r=m.vert(b[0],h1,b[1],...n),s=m.vert(a[0],h1,a[1],...n);m.face(p,s,r);m.face(p,r,q)}};
  wall([-WX,-WZ],[WX,-WZ]);wall([WX,-WZ],[WX,WZ]);wall([WX,WZ],[-WX,WZ]);wall([-WX,WZ],[-WX,-WZ]);m.use('#0b0a0a',{r:1});m.quad([-WX,-DEEP,WZ],[WX,-DEEP,WZ],[WX,-DEEP,-WZ],[-WX,-DEEP,-WZ]);
  for(const y of [-.42,-1.15,-1.9])for(const s of [-1,1]){m.use('#ffb648',{g:3});m.box(s*.8,y,-WZ+.012,.34,.045,.012);m.box(s*(WX-.008),y,0,.012,.045,.3)}return m;
};
const plateMesh=()=>{
  const m=new Mesh({cut:.7}),X=WX-.02,Z=WZ-.02;m.use('#8b949d',{r:.4,m:.6,t:'plate'});m.box(0,-.012,0,X*2,.012,Z*2);m.use('#30353c',{r:.5,m:.5});m.box(0,-.08,0,X*2,.068,Z*2);
  // hazard stripes on the front edge
  m.use('#e2aa1e',{r:.5});for(let x=-X;x<X-.1;x+=.14)m.quad([x,-.076,Z+.0008],[x+.07,-.076,Z+.0008],[x+.13,-.014,Z+.0008],[x+.06,-.014,Z+.0008],{cut:9});
  m.use('#c98f16',{r:.45,m:.2});for(const s of [-1,1]){m.box(s*SIDE,0,0,.075,.014,Z*2,{cut:9});for(const k of [-1,1])m.box(s*SIDE+k*.034,.014,0,.008,ARM-.018,Z*2,{cut:9})}
  // the piston, and four beams that hold the plate
  m.use('#d5dbe0',{r:.12,m:1});m.rod([0,-3.6,0],[0,-.08,0],.1,.1,{sides:20});m.use('#c98f16',{r:.45,m:.2});m.rod([0,-.14,0],[0,-.08,0],.2,.24,{sides:20});for(const s of [-1,1]){m.rod([s*.12,-.42,0],[s*1.1,-.08,0],.026,.026,{sides:8});m.rod([0,-.42,s*.12],[0,-.08,s*.6],.026,.026,{sides:8})}
  m.use('#1a1c21',{r:.5});for(const s of [-1,1])for(const k of [-1,1])m.in(()=>m.lathe([[.03,0],[.03,.018],[0,.018]],{sides:14}),s*(X-.034),0,k*(Z-.05));return m;
};
const domeMesh=()=>{const m=new Mesh();m.use('#ff8a1e',{r:.25,g:1});m.in(()=>m.lathe([[.024,0],[.024,.026],[.018,.042],[.008,.049],[0,.05]],{sides:14}));return m};
const armMesh=()=>{const m=new Mesh({cut:9});m.use('#d9dde0',{r:.3,m:.8});m.box(0,.015,-.5,.05,ARM-.019,1);m.use('#ffb648',{r:.4});return m};
const headMesh=()=>{                                                     // what sits at the front of an arm: a rubber end, and a long light on the inner side
  const m=new Mesh({cut:9});m.use('#1a1c21',{r:.8});m.box(0,.01,.012,.066,ARM-.012,.03,{bevel:.004});m.use('#fff0cc',{r:.4,g:2.4});m.box(-.034,.016,-.79,.01,.012,1.36);return m;
};
const labelMesh=()=>{const m=new Mesh();m.use('#ffffff',{r:.8,t:'sign'});m.quad([-.19,-.058,0],[.19,-.058,0],[.19,.058,0],[-.19,.058,0],{uv:[0,0,1,1],cut:9});return m};
// The underside of the second table: boards, two battens, and a clear instruction
const bellyMesh=()=>{
  const m=new Mesh({cut:.5}),y=-.217;m.use('#8a5a34',{r:.75,t:'planks'});m.box(0,y-.006,0,2.56,.006,1.36);m.use('#6a4226',{r:.7,t:'wood'});for(const x of [-.72,.72])m.box(x,y-.03,0,.09,.025,1.3,{bevel:.004});for(const z of [-.6,.6])m.box(0,y-.03,z,2.4,.025,.07,{bevel:.004});
  m.use('#ffffff',{r:.8,t:'sign'});const q=y-.0072,a=.66,b=.23;m.quad([a,q,b],[-a,q,b],[-a,q,-b],[a,q,-b],{uv:[0,0,1,1],cut:9});return m;
};
const stencil=(g,w,h)=>{g.fillStyle='#f3dfb2';g.textAlign='center';g.textBaseline='middle';g.font=`${h*.5}px ${FONT}`;g.fillText('THIS SIDE',w*.5,h*.29,w*.94);g.fillText('DOWN',w*.5,h*.77,w*.94);g.fillStyle='#000';g.globalCompositeOperation='destination-out';for(let x=.03;x<1;x+=.0935)g.fillRect(w*x,0,w*.006,h);g.globalCompositeOperation='source-over'};
const label=(g,w,h)=>{
  g.fillStyle='#f3dfb2';g.fillRect(0,0,w,h);g.strokeStyle='#b3261e';g.lineWidth=w*.014;g.strokeRect(w*.025,w*.025,w*.95,h-w*.05);g.fillStyle='#b3261e';g.font=`${h*.62}px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.fillText('THIS SIDE UP',w*.5,h*.56,w*.6);
  for(const x of [.115,.885]){g.beginPath();g.moveTo(w*x,h*.18);g.lineTo(w*(x+.06),h*.46);g.lineTo(w*(x+.024),h*.46);g.lineTo(w*(x+.024),h*.82);g.lineTo(w*(x-.024),h*.82);g.lineTo(w*(x-.024),h*.46);g.lineTo(w*(x-.06),h*.46);g.fill()}
};
export class Lift extends Act{
  make(){
    this.label=this.label||new Paper(this.v,512,156);this.under=this.under||new Paper(this.v,512,180);const side=()=>({state:new Uint8Array(16),r:null,q:new Float64Array(64)});this.lo=this.lo||side();this.hi=this.hi||side();this.up=new Set(this.m.flights.map(f=>f.id));
    const b=this.burst,rnd=random(this.take.seed^0x91),many=this.many;for(let i=0;i<46*many;i++){const s=rnd()<.5?-1:1,x=(rnd()*2-1)*WX;b.add([x,FLOOR+.03,Z0+s*WZ],[(rnd()-.5)*.4,.5+rnd()*1.1,s*(.1+rnd()*.5)],{t:T.hatch+.1+rnd()*.5,life:.7+rnd()*.7,size:.03+rnd()*.03,grow:.22,drag:2.4,c:[.8,.82,.86,.26]})}
    for(const s of [-1,1])for(let i=0;i<16*many;i++)b.add([s*SIDE,UP-RAIL_TOP-.02,.8],[(rnd()-.5)*.9,-.1-rnd()*.6,.2+rnd()*.7],{t:T.over+rnd()*.04,life:.25+rnd()*.35,size:.0045+rnd()*.004,kind:1,g:4,drag:1,c:[1,.76,.32,1]});
    for(const f of this.m.flights){b.puff([f.x,.008,f.z],f.from+.03,Math.round(2*many)+1,.25,[.7,.76,.68,.32],f.id);b.puff([f.x,UP-.008,f.z],f.land,Math.round(2*many)+1,.22,[.7,.76,.68,.3],f.id+40)}
    if(this.m.spot)b.puff([this.m.spot[0],.008,this.m.spot[1]],T.land,Math.round(4*many)+1,.3,[.7,.76,.68,.4],77);
  }
  free(){for(const k of ['label','under']){if(this[k])this[k].free();this[k]=null}}
  here(t){return t>T.hatch}
  // The balls are parted: some belong to our table, some to the other one. Those are measured from its cloth, upside down.
  change(o,t){
    const s=this.show.stand,{lo,hi,up}=this,down=this.take.down.filter(d=>d.t<=t&&s.state[d.id]===POTTED).sort((a,b)=>a.t-b.t),mine=down.filter(d=>!up.has(d.id)),theirs=down.filter(d=>up.has(d.id));lo.r=hi.r=s.r;lo.q=s.q;
    for(let i=0;i<16;i++){const high=up.has(i)&&(s.state[i]===POTTED||s.y[i]>UP/2);lo.state[i]=high?0:s.state[i];hi.state[i]=high?s.state[i]:0;if(high)hi.q.set(flipped(s.q.subarray(i*4,i*4+4),[0,0,0,0]),i*4)}
    o.sim=lo;o.tray=i=>inTray(s,mine,i,t);const y=UP,z=over(t);this.their={sim:hi,at:(i,q)=>{q[0]=-s.x[i];q[1]=y-s.y[i];q[2]=s.z[i]-z;return q},tray:i=>inTray(hi,theirs,i,t),light:.92,extra:()=>this.sticker()};
  }
  sticker(){put(this.v,'show label',labelMesh,matrix(-.93,-.137,.7692),{uSign:this.label.draw('up',label)});put(this.v,'show belly',bellyMesh,matrix(0,0,0),{uSign:this.under.draw('down',stencil)})}
  // The elevator itself. deep: we look into the shaft
  machine(v,t,deep){
    const y=plate(t),z=over(t),glow=this.app.data.settings.flashes?(k=>.35+3*Math.max(0,Math.sin(t*13+k*2.1))**6):()=>1.4;if(deep){put(v,'show well',shaftMesh,matrix(0,FLOOR,Z0));const u=doors(t);if(u<.999)for(const s of [-1,1])put(v,'show door',doorMesh,matrix(s*u*(WX+.02),FLOOR+.012,Z0,s>0?[0,0,0,1]:[0,1,0,0]))}
    if(t<T.hatch+.1)return;put(v,'show plate',plateMesh,matrix(0,y,Z0));for(const s of [-1,1])for(const k of [-1,1])put(v,'show dome',domeMesh,matrix(s*(WX-.054),y+.018,Z0+k*(WZ-.07)),{uBright:1,uTint:[1,1,1,1],uGlow:this.shine(glow(s+k*2))});
    const front=z+.8;for(const s of [-1,1]){const q=s>0?[0,0,0,1]:[0,0,0,1];put(v,'show arm',armMesh,matrix(s*SIDE,y,front,q,1,1,front-Z0+WZ-.05));put(v,'show head',headMesh,matrix(s*SIDE,y,front,q,s,1,1))}
    if(!deep||y<FLOOR+.9)second(v,0,y+ARM+RAIL_TOP,z,this.their);
  }
  shine(k){const g=this.glow||(this.glow=new Float32Array(16));g.fill(k);return g}
  first(v,t){if(t>T.hatch+.1)hole(v,WX,WZ,FLOOR+.03,()=>this.machine(v,t,true),0,Z0)}
  solid(v,t){
    if(this.here(t)){const u=ease.back(part(T.hatch,T.hatch+.16,t));put(v,'show frame',frameMesh,matrix(0,FLOOR,Z0,undefined,Math.max(.05,u),1,Math.max(.05,u)));if(t<=T.hatch+.1)for(const s of [-1,1])put(v,'show door',doorMesh,matrix(0,FLOOR+.024,Z0,s>0?[0,0,0,1]:[0,1,0,0],Math.max(.05,u),1,Math.max(.05,u)));if(t>T.hatch+.1)this.machine(v,t,false)}
    let a=0,b=0;for(const d of this.take.down)if(d.t<=t)this.up.has(d.id)?a++:b++;this.sign(t,{sub:`${a} UP, ${b} DOWN`,tall:.2});
  }
  glass(v,t){
    if(t<T.rise)return;const y=plate(t),flash=this.app.data.settings.flashes;for(const s of [-1,1])for(const k of [-1,1]){const g=flash?Math.max(0,Math.sin(t*13+(s+k*2)*2.1))**6:.35;if(y>FLOOR-.05&&g>.02)v.halo(s*(WX-.054),y+.045,Z0+k*(WZ-.07),.2,[1,.52,.12],.55*g)}
  }
  lamp(t){const l=.47*ease.both(part(2.24,2.6,t));return [0,ring(t,2.6,.02,3,7),l,-l-.05*part(2.24,2.6,t)]}
  light(t){return level([[2.3,1],[T.over,.8],[3.3,.95],[T.quiet,.95],[T.quiet+.3,.74],[T.in,.74],[T.in+.3,.95]],t)}
  jolt(t){let j=0;for(const [at,k,q] of [[0,.0035,9],[T.hatch,.003,10],[T.top,.005,9],[T.over,.008,8]])if(t>=at)j+=k*Math.exp(-(t-at)*q);return j+(t>T.rise&&t<T.top?.0008:0)}
  tempo(t){return level([[.57,.2],[.64,.62],[.84,1]],t)}
  words(t){return t>T.over+.03&&t<T.over+1.1?'going up.':t>T.in+.12?'going down.':''}
  // ── cameras ──
  // The picture turns over with the balls and comes back in time
  roll(c,a){const f=unit(sub(c.at,c.eye)),r=unit(cross(f,[0,1,0])),u=cross(r,f);return {...c,up:add(mul(u,Math.cos(a)),mul(r,Math.sin(a)))}}
  shots(){
    const [x,z]=this.m.spot||[0,-.3],turn=t=>Math.PI*(ease.both(part(4.0,4.5,t))+ease.both(part(5.42,5.8,t)));return [
      [-99,felt],
      [.62,t=>ride([[.62,1.15,.6,1.62,.12,.04,-.05,.84],[1.22,1.0,.68,1.6,.02,.04,-.12,.84]],t)],
      [1.2,t=>ride([[1.2,-2.35,.42,-.62,-.25,-.7,-2.05,.95],[1.6,-2.4,.46,-.55,-.2,-.6,-2.1,.98],[2.1,-2.5,.5,-.4,-.1,.05,-2.1,1.02],[2.5,-2.55,.55,-.3,-.1,.32,-1.9,1.04]],t)],
      [T.slide,t=>ride([[T.slide,-.5,.22,1.12,.06,.32,-1.0,1.0],[T.over,-.42,.27,1.16,.06,.36,-1.0,.98],[4.0,-.52,.36,1.08,.06,.38,-.8,.98]],t)],
      [4.0,t=>this.roll(ride([[4.0,-.52,.36,1.08,.06,.38,-.8,.98],[4.5,-.86,.3,.88,.08,.63,-.22,1.0],[5.42,-.98,.32,.76,.08,.65,-.18,1.0],[5.8,-.6,.34,.62,.02,.3,-.5,.98]],t),turn(t))],
      [5.76,t=>ride([[5.76,x-.3,.2,z+.5,.07,.25,-.72,1.06],[T.try,x-.25,.17,z+.4,.07,.26,-.72,1.06],[T.go,x-.24,.17,z+.37,.07,.26,-.74,1.06],[T.in+.2,x-.18,.24,z+.42,.08,.28,-.8,1.04],[T.end,x-.15,.28,z+.52,.1,.31,-.85,1.02]],t)]
    ];
  }
  calm(){return cam([-1.3,.5,2.45],[.05,.34,-.4],.78)}
  get cuts(){return [[2.1,5.3],[5.8,T.end]]}
  tall(){
    const s=this.shots(),[x,z]=this.m.spot||[0,-.3];return [[-99,t=>ride([[2.1,-2.5,.5,-.2,-.35,.15,-2.0,1.2],[T.slide,-2.5,.55,-.1,-.35,.4,-1.8,1.2]],t)],[T.slide,t=>ride([[T.slide,-.25,.26,1.3,.12,.36,-1.0,1.2],[4.0,-.28,.36,1.24,.1,.4,-.8,1.2]],t)],
      [4.0,t=>this.roll(ride([[4.0,-.28,.36,1.24,.1,.4,-.8,1.2],[4.5,-.4,.3,1.12,.04,.6,-.3,1.2],[5.42,-.46,.32,1.0,.04,.62,-.26,1.2]],t),Math.PI*ease.both(part(4.0,4.5,t)))],[5.6,t=>ride([[5.76,x-.12,.32,z+.72,.05,.22,-.72,1.1],[T.go,x-.1,.3,z+.62,.05,.22,-.74,1.08],[T.end,x-.06,.4,z+.78,.09,.28,-.85,1.08]],t)]];
  }
  // ── what you hear ──
  get cues(){
    const s=(t,n,o)=>[t,q=>q.play(n,{...o,pan:o&&o.at?q.pan(o.at[0],o.at[1]):0})],l=[s(T.hatch,'clunk',{say:'A hatch opens in the floor',at:[0,-2]}),s(T.hatch+.14,'lift',{at:[0,-2]}),s(T.rise,'whirr',{k:.7,at:[0,-2]}),s(T.top,'ding',{say:'Ding'}),s(T.slide,'whoosh',{k:.8}),s(T.over,'clunk',{k:1.5,say:'A second table locks in place'}),s(T.over+.02,'boom',{k:.3}),
      s(T.try,'hop'),s(T.land,'tap',{k:.9}),s(T.land+.1,'tap',{k:.4}),s(T.in+.3,'ding',{k:.9})];
    this.m.flights.forEach((f,i)=>l.push([f.from,q=>q.play('hop',{k:.45,pan:q.pan(f.x,f.z)})],[f.land,q=>q.play('tap',{k:.8,pan:q.pan(f.x,f.z)})],[f.to+.02,q=>q.play('plop',{n:i,pan:q.pan(f.x,f.z)})]));return l;
  }
  get music(){return [[0,false],[1.37,true],[T.quiet-.02,false],[T.in+.55,'room']]}
}
