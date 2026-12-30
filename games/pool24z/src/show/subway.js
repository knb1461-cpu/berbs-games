// The miniature subway in pictures: six stations, one silver train, and a ball that has to walk.
import {Act,cam,ride,level,felt} from './act.js';
import {Q,TAU,random,clamp,ease,part,smooth} from '../math.js';
import {R} from '../table.js';
import {RAIL_TOP} from '../model.js';
import {FONT} from '../paint.js';
import {T,STEP,beat,track,beside,wagon,head,LEN,FIRST,PITCH,CARS,STOP,SIDE} from './moves-subway.js';
import {Paper,put,matrix} from './things.js';
import {Mesh} from '../mesh.js';

const ORDER=[0,5,4,3,2,1],NAMES=['HEAD STRING','SIDE POCKET','FOOT SPOT','LONG RAIL','KISS SHOT','CHALK STREET'],FEET=[[-1,-1],[-.3,-1],[1,-1],[1,1],[.2,1],[-1,1]].map(([x,z])=>[x,z*.737]);
const popped=k=>T.signs+ORDER.indexOf(k)*STEP,ROWS=168,PER=66;            // PER: numbers of the index list for one row of the track

// ── what is written on the signs ──
const sheet=(g,w,h)=>{
  const say=(t,x,y,size,color,most,align='left')=>{g.font=`${size}px ${FONT}`;g.fillStyle=color;g.textAlign=align;g.textBaseline='middle';g.fillText(t,x,y,most)};g.fillStyle='#10233f';g.fillRect(0,0,w,h);
  NAMES.forEach((t,k)=>{const x=k%2*512,y=(k>>1)*132;g.fillStyle='#10233f';g.fillRect(x,y,512,132);g.fillStyle='#5fe0d0';g.fillRect(x,y+114,512,9);g.fillStyle='#05080c';g.beginPath();g.arc(x+64,y+58,42,0,TAU);g.fill();g.fillStyle='#f4ecd8';g.beginPath();g.arc(x+64,y+58,32,0,TAU);g.fill();g.strokeStyle='#05080c';g.lineWidth=7.5;for(const [r,q] of [[9.5,-12],[11.5,10]]){g.beginPath();g.arc(x+64,y+58+q,r,0,TAU);g.stroke()}say(t,x+124,y+61,68,'#f4ecd8',374)});
  for(const [x,t,c] of [[0,'NOW','#7fe3c4'],[512,'45 MIN','#ff8a4c']]){g.fillStyle='#07101d';g.fillRect(x,400,512,102);say('NEXT TRAIN',x+22,452,58,'#f4ecd8',270);say(t,x+492,452,62,c,190,'right')}
};
const uv=(x,y,w,h)=>[x/1024,y/512,(x+w)/1024,(y+h)/512],W=.21,HI=.054;
const panel=(m,y,w,h,front,back)=>{const z=.0042;m.use('#ffffff',{r:.7,t:'sign'});m.quad([-w/2,y-h/2,z],[w/2,y-h/2,z],[w/2,y+h/2,z],[-w/2,y+h/2,z],{uv:front,cut:9});m.quad([w/2,y-h/2,-z],[-w/2,y-h/2,-z],[-w/2,y+h/2,-z],[w/2,y+h/2,-z],{uv:back,cut:9});m.use('#c9993f',{r:.35,m:.85});for(const s of [-1,1]){m.box(0,y+s*h/2-(s<0?.004:0),0,w+.008,.004,.0095);m.box(s*(w/2+.002),y-h/2,0,.004,h,.0095)}};
const signMesh=k=>()=>{const m=new Mesh(),u=uv(k%2*512,(k>>1)*132,512,132),y=k===1?.222:.172;m.use('#26303c',{r:.35,m:.7});m.box(0,0,0,.05,.007,.03,{bevel:.002});m.rod([0,.004,0],[0,y-HI/2,0],.0042,.0042,{sides:8});panel(m,y,W,HI,u,u);return m};
const flapMesh=()=>{const m=new Mesh(),[a,b,c,d]=uv(512,400,512,102);panel(m,0,W,.042,uv(0,400,512,102),[c,d,a,b]);return m};

// ── the track, row by row, so that it can be laid ──
const railsMesh=()=>{
  const m=new Mesh({cut:9}),at=i=>track(-.012+(LEN+.024)*i/ROWS);
  for(let i=0;i<ROWS;i++){
    const a=at(i),b=at(i+1),c=at(i+.5),flat=q=>{const l=Math.hypot(q.d[0],q.d[2])||1;return [-q.d[2]/l,q.d[0]/l]},A=flat(a),B=flat(b);m.use('#3a2114',{r:.7,t:'wood'});m.in(()=>m.box(0,0,0,.012,.0034,.086,{skip:'-y'}),c.p[0],c.p[1],c.p[2],0,Math.atan2(-c.d[2],c.d[0]),0);
    m.use('#d6a852',{r:.26,m:.9});for(const s of [-.026,.026]){const v=(q,n,k,h)=>[q.p[0]+n[0]*k,q.p[1]+h,q.p[2]+n[1]*k],l=s-.0022,r=s+.0022,h=.0072,w=.002;m.quad(v(a,A,r,h),v(b,B,r,h),v(b,B,l,h),v(a,A,l,h));m.quad(v(a,A,r,w),v(b,B,r,w),v(b,B,r,h),v(a,A,r,h));m.quad(v(b,B,l,w),v(a,A,l,w),v(a,A,l,h),v(b,B,l,h))}
  }return m;
};
// ── the train ──
const wheels=(m,xs)=>{m.use('#20262e',{r:.4,m:.6});for(const x of xs)for(const s of [-1,1])m.rod([x,.0125,s*.026-.004],[x,.0125,s*.026+.004],.0075,.0075,{sides:10})};
const wall=(m,x0,x1,y0,y1,z)=>z>0?m.quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],{cut:9}):m.quad([x1,y0,z],[x0,y0,z],[x0,y1,z],[x1,y1,z],{cut:9});
const engineMesh=()=>{
  const m=new Mesh(),L=.2,X=L/2+.0007,Z=.0377;wheels(m,[-.066,-.04,.04,.066]);m.use('#dde4ea',{r:.24,m:.75,t:'brushed'});m.box(0,.013,0,L,.074,.074,{bevel:.011});m.use('#aeb8c2',{r:.4,m:.6});m.box(-.045,.0865,0,.05,.007,.04,{bevel:.002});m.box(.03,.0865,0,.04,.005,.034,{bevel:.002});
  for(const s of [-1,1]){m.use('#5fe0d0',{r:.4,g:.35});wall(m,-.088,.088,.029,.036,s*Z);m.use('#ffdca0',{r:.2,g:1.15});for(const x of [-.074,-.034,.006,.046])wall(m,x,x+.028,.047,.071,s*Z)}
  m.use('#0d141c',{r:.08,m:.2});m.quad([X,.047,.026],[X,.047,-.026],[X,.076,-.026],[X,.076,.026],{cut:9});m.use('#5fe0d0',{r:.4,g:.35});m.quad([X,.029,.026],[X,.029,-.026],[X,.036,-.026],[X,.036,.026],{cut:9});m.use('#fff2cf',{g:3.4});for(const s of [-1,1])m.ball(X,.0235,s*.022,.002,.0048,.0048,{sides:10});
  m.use('#f4ecd8',{r:.4,g:.4});m.ball(X,.062,0,.0016,.0125,.0125,{sides:18});m.use('#0b0f12',{r:.4});m.ring(X+.0016,.0662,0,.0031,.0012,{sides:12,tube:5,rz:Math.PI/2});m.ring(X+.0016,.058,0,.0039,.0013,{sides:12,tube:5,rz:Math.PI/2});return m;
};
const carMesh=()=>{
  const m=new Mesh(),L=.176,w=.074,t=.0042,Z=w/2+.0006;wheels(m,[-.055,.055]);m.use('#cfd7de',{r:.26,m:.72,t:'brushed'});m.box(0,.0178,0,L,.0035,w);for(const s of [-1,1]){m.box(0,.0178,s*(w/2-t/2),L,.0335,t,{bevel:.0012});m.box(s*(L/2-t/2),.0178,0,t,.027,w-2*t)}m.use('#26303c',{r:.5,m:.4});for(const x of [-.055,.055])m.box(x,.0085,0,.03,.0095,.04);
  for(const s of [-1,1]){m.use('#5fe0d0',{r:.4,g:.35});wall(m,-.084,.084,.034,.0405,s*Z);m.use('#26303c',{r:.4,m:.5});for(const x of [-.002,.002])wall(m,x-.0006,x+.0006,.019,.05,s*Z)}m.use('#26303c',{r:.4,m:.5});m.box(L/2+.0085,.0195,0,.018,.006,.01);
  m.use('#d8622c',{r:.8,t:'velvet'});for(const x of [-.048,.048])m.in(()=>m.lathe([[.029,.001],[.0275,.0065],[.017,.0035],[0,.001]],{sides:18}),x,.0211,0);return m;
};
export class Subway extends Act{
  make(){
    this.names=this.names||new Paper(this.v,1024,512);const b=this.burst,many=this.many,rnd=random(this.take.seed^0x33);for(let k=0;k<6;k++)b.puff([FEET[k][0],RAIL_TOP+.005,FEET[k][1]],popped(k),Math.round(4*many),.4,[.7,.66,.56,.5],k+1);
    b.puff([0,.02,-.66],T.start,Math.round(14*many),.9,[.6,.58,.55,.5],8);for(const r of this.m.riders)b.puff([r.x,.008,r.z],r.at-.17,Math.round(3*many),.3,[.72,.76,.68,.34],r.id+20);if(this.m.last)for(let i=0;i<12*many;i++)b.add([(rnd()-.5)*.03,.006,-.6+rnd()*.05],[(rnd()-.5)*.5,.05+rnd()*.12,-.2-rnd()*.3],{t:T.lip-.12+rnd()*.12,life:.4+rnd()*.4,size:.01+rnd()*.01,grow:.07,drag:4,c:[.72,.78,.7,.42]});
  }
  free(){if(this.names)this.names.free();this.names=null}
  out(t){return t>T.start-.05&&t<T.start+(LEN+FIRST+CARS*PITCH+.3)/2/.95}
  // The engine is wagon -1
  train(t,draw){if(!this.out(t))return;const u=head(t);for(let i=-1;i<CARS;i++){const s=i<0?u:u-FIRST-i*PITCH;if(s<-.2||s>LEN+.2)continue;const w=wagon(s);draw(i<0,matrix(...w.p,w.q))}}
  shades(t){return this.out(t)}
  sun(){return [-.15,-.1]}
  cast(kit,t){this.train(t,(first,m)=>{kit('').with({uModel:m});this.v.mesh(first?'show engine':'show car',first?engineMesh:carMesh).draw()})}
  jolt(t){let j=0;for(const [at,k,q] of [[0,.0035,9],[T.start,.005,6]])if(t>=at)j+=k*Math.exp(-(t-at)*q);return j+(this.out(t)?.0005:0)}
  tempo(t){return level([[.57,.2],[.64,.62],[.84,1]],t)}
  words(t){return t>2.3&&t<3.5?'next stop: every pocket.':t>T.go+.12&&t<T.go+.9?'it walked.':''}
  flats(v,t){
    for(let k=0;k<6;k++){const u=ease.both(part(popped(k),popped(k)+.25,t));if(!u)continue;const l=[];for(let i=-5;i<=5;i++){l.push(beside(STOP[k]+i*.036*u,.052));if(i<5){const s=STOP[k]+(i+.5)*.036*u,[x,z]=beside(s,SIDE+.003),d=track(s).d;v.flats.box(x,z,.0165*u,.024,[236,226,200],.16*u,{turn:Math.atan2(d[2],d[0])})}}v.flats.path(l,.0055,[255,203,84],.9*u)}
    if(this.out(t)){const e=head(t)+.17;if(e>0&&e<LEN){const p=track(e).p;v.flats.glow(p[0],p[2],.15,[255,226,160],.55)}}
  }
  solid(v,t){
    const sh=v.shade(),laid=part(T.rails,T.laid,t);if(laid>0){v.kit(sh).with({uOwn:1,uModel:matrix(0,0,0)});v.mesh('show rails',railsMesh).draw(Math.max(1,Math.floor(laid*ROWS))*PER)}
    this.train(t,(first,m)=>put(v,first?'show engine':'show car',first?engineMesh:carMesh,m,null,sh));
    const tex=this.names.draw('stations',sheet);for(let k=0;k<6;k++){const u=ease.back(part(popped(k),popped(k)+.2,t));if(u<=.02)continue;const [x,z]=FEET[k],wob=t>popped(k)?.16*Math.exp(-(t-popped(k))*7)*Math.sin((t-popped(k))*34):0,q=Q.axis(0,0,1,wob);put(v,'show stop'+k,signMesh(k),matrix(x,RAIL_TOP,z,q,Math.max(.05,u)),{uSign:tex},sh);
      if(k===1){const f=part(T.flip,T.flip+.26,t),a=Math.PI*ease.bounce(f);put(v,'show next',flapMesh,matrix(x,RAIL_TOP+.17*u,z,Q.mul(q,Q.axis(1,0,0,a)),Math.max(.05,u)),{uSign:tex},sh)}}
    this.sign(t);
  }
  glass(v,t){
    const laid=part(T.rails,T.laid,t);if(laid>0&&laid<1){const p=track(laid*LEN).p;v.sprites.add(p[0],.012,p[2],.03,1,.78,.36,.9,1)}
    if(this.out(t)){const e=head(t)+.103;if(e>0&&e<LEN+.05){const a=track(e),n=[-a.d[2],a.d[0]];for(const s of [-.022,.022])v.sprites.add(a.p[0]+n[0]*s,a.p[1]+.0235,a.p[2]+n[1]*s,.024,1,.9,.66,.8,1)}}
  }
  // ── cameras ──
  shots(){
    const back=t=>{const u=head(t),a=track(clamp(u-.02,.01,LEN)).p,b=track(clamp(u-.68,0,LEN)).p;return cam([a[0],.172,a[2]],[b[0],.035,b[2]],1.0)};
    return [
      [-99,felt],
      [.62,t=>ride([[.62,-1.35,.62,1.45,-.1,.04,0,.86],[1.2,-1.1,.9,1.6,-.05,0,-.05,.86]],t)],
      [1.2,t=>ride([[1.2,-.3,1.34,1.62,-.02,-.02,-.1,.9],[2.1,.12,1.22,1.6,0,0,-.12,.88]],t)],
      [2.1,t=>ride([[2.1,-.46,.105,-.2,.0,.045,-.66,.86],[2.42,-.44,.1,-.18,-.16,.045,-.56,.9],[2.66,-.5,.11,-.13,-.62,.04,-.45,.95]],t)],
      [2.62,back],
      [3.62,t=>ride([[3.62,.34,.13,.0,-.16,.075,.56,.92],[4.3,.42,.12,.02,.12,.075,.56,.92]],t)],
      [4.3,t=>ride([[4.3,1.42,.72,.98,.72,.0,.02,.82],[5.2,1.3,.82,1.0,.5,.0,-.16,.82]],t)],
      [5.2,t=>ride([[5.2,.24,.3,.06,.12,.17,-.85,.92],[T.lip,.16,.28,.02,.03,.17,-.85,.86]],t)],
      [T.lip+.05,t=>ride([[T.lip+.05,.1,.21,-.18,-.1,.16,-.78,.82],[T.go,.08,.2,-.22,-.1,.155,-.78,.8],[T.go+.45,.1,.26,-.06,.02,.22,-.9,.84],[T.end,.12,.3,.06,.06,.26,-.95,.84]],t)]
    ];
  }
  get cuts(){return [[2.1,4.3],[5.2,T.end]]}
  tall(){const s=this.shots();return [[-99,t=>ride([[1.2,-.1,1.7,1.5,0,-.02,-.05,1.15],[2.1,0,1.6,1.45,0,0,-.1,1.12]],t)],[2.1,s[3][1]],s[4],[3.62,t=>ride([[3.62,.12,.2,-.06,-.05,.09,.56,1.05],[4.3,.18,.18,-.04,.02,.09,.56,1.05]],t)],[4.3,t=>ride([[4.3,1.5,1.0,.7,.7,0,-.05,1.0],[5.2,1.3,1.05,.7,.5,0,-.2,1.0]],t)],[5.2,t=>ride([[5.2,.12,.44,.5,.14,.23,-.9,1.02],[T.lip-.2,.06,.4,.42,.06,.22,-.88,1.0],[T.look,-.1,.31,.14,-.155,.165,-.76,1.0],[T.go+.1,-.1,.3,.1,-.15,.16,-.76,1.0],[T.go+.6,.04,.4,.48,.12,.27,-1.0,1.04],[T.end,.06,.42,.54,.14,.28,-1.0,1.04]],t)]]}
  // ── what you hear ──
  get cues(){
    const s=(t,n,o)=>[t,q=>q.play(n,{...o,pan:o&&o.at?q.pan(o.at[0],o.at[1]):0})],l=[...ORDER.map((k,i)=>s(popped(k),'plop',{n:i,k:.8,at:FEET[k]})),s(T.rails,'print',{k:.7}),s(T.rails+.42,'print',{k:.6}),s(T.start-.28,'toot',{say:'Toot toot',at:[0,-.7]}),s(T.start,'whoosh',{at:[0,-.7]}),...[0,1,2].map(i=>s(T.start+.1+i*1.28,'train',{k:1.1})),s(T.start+LEN/2/.95,'whoosh',{k:.8,at:[0,-.7]}),
      s(T.lip-.14,'slip',{k:.7,at:[0,-.6]}),s(T.flip,'clunk',{k:.8,say:'The sign flips over',at:[-.3,-.7]}),s(T.flip+.16,'tap',{at:[-.3,-.7]}),s(T.go+.42,'chime')];
    for(const r of this.m.riders){l.push([r.at-.17,q=>q.play('hop',{k:.5,pan:q.pan(r.x,r.z)})],[r.at,q=>q.play('plop',{n:r.k,k:1.1,pan:q.pan(r.x,r.z)})]);l.push([T.start+(LEN+.1+FIRST+r.j*PITCH/2)/2/.95,q=>q.play('tap',{k:.9,pan:q.pan(0,-.7)})])}return l;
  }
  get music(){return [[0,false],[beat(0)-.25,true],[T.lip-.05,false],[T.go+.5,'room']]}
}
export {R};
