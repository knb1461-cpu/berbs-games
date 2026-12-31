// The signature break in pictures: shadow, giant ball, tiger, skeleton, ramps, one finger, one scorecard.
// The movements of the balls are in moves-finale.js, the steps of the guests in cast-finale.js, the clock in finale-times.js.
import {Act,cam,ride,level,facing,felt} from './act.js';
import {Q,TAU,random,clamp,mix,ease,part,smooth,add,sub,mul,unit} from '../math.js';
import {R,POCKETS,RAILS} from '../table.js';
import {RAIL_TOP} from '../model.js';
import {T,GIANT,CHALK,shoeAt,lampAt,giantAt,giantTurn} from './finale-times.js';
import {tigerPlan,skeletonPlan,lipOf} from './cast-finale.js';
import {falls} from './tiger-moves.js';
import {hop} from './tape.js';
import {CUBE,Pieces,balls,bare,card,cube,cushions,disc,matrix,prints,ramp,shaft} from './things.js';

const BLACK=[.03,.03,.04,1],WHITE=[.93,.9,.82,1],MOON=[.37,.88,.82,1],GOLD=[.86,.66,.33,1],DUST=[.72,.7,.62,.42],BLUE=[.36,.62,.92,.6];
export class Finale extends Act{
  make(){
    const m=this.m,d=this.dir,rnd=random(this.take.seed^0x33),b=this.burst,many=this.many;this.cat=tigerPlan(d);this.man=skeletonPlan(m);this.pieces=this.pieces||new Pieces(this.v,giantTurn(T.crack));
    this.paws=falls(this.cat).map(p=>({...p,x:p.x*d,z:p.z*d}));this.lip=lipOf(m.pocket);
    // the giant ball lands
    for(let i=0;i<26*many;i++){const a=rnd()*TAU,q=.5+rnd()*1.2;b.add([GIANT.x+Math.cos(a)*.16,.02,Math.sin(a)*.16],[Math.cos(a)*q*1.6,.15+rnd()*.5,Math.sin(a)*q*1.6],{t:T.hit+rnd()*.03,life:.7+rnd()*.7,size:.03+rnd()*.04,grow:.22,drag:3,c:DUST})}
    // every piece turns into paper
    const c=[GIANT.x,giantAt(T.crack),0],each=Math.round(15*many);for(let i=0;i<20;i++){const e=.30+.02*(i%7)+.1;for(let k=0;k<each;k++){const u=e+rnd()*.2,p=this.pieces.at(i,u,c,GIANT.r*.8),q=this.pieces.at(i,u+.02,c,GIANT.r*.8),v=p.map((x,j)=>(q[j]-x)/.02*.7),o=[rnd()-.5,rnd()-.5,rnd()-.5],w=rnd();b.add(p.map((x,j)=>x+o[j]*.22),[v[0]+o[0]*1.6,v[1]+o[1]*1.4+.5,v[2]+o[2]*1.6],{t:T.crack+u,life:2.2+rnd()*2.2,size:.011+rnd()*.012,kind:2,g:2.3,drag:1.7,spin:rnd()*6.3,c:w<.62?BLACK:w<.86?WHITE:w<.95?MOON:GOLD})}}
    for(const p of this.paws)b.puff([p.x+.02*d,p.y+.012,p.z],p.t,Math.round(5*many),.9,DUST,Math.round(p.t*997)+1);
    // the cube under the shoe, the slide, the shoe against the cushions, the last step up
    b.puff([CHALK[0]*d,.02,CHALK[1]],T.slip,Math.round(16*many),1.5,BLUE,5);for(let i=0;i<7*many;i++){const t=T.slip+.2+i*.055;b.puff([mix(.1,.8,i/7)*d,.02,.1-.07*i/7],t,3,.6,[.6,.66,.62,.3],i+40)}
    for(const t of [T.bank1,T.bank2]){const p=shoeAt(t,d);b.puff(p,t,5,.7,DUST,Math.round(t*77))}
  }
  // ── the table and the light ──
  lamp(t){return lampAt(t)}
  light(t){return level([[.55,1],[1.12,.56],[1.3,.56],[1.34,1.12],[1.6,1]],t)}
  wave(t){return t>T.hit&&t<T.hit+3?[GIANT.x,GIANT.z,.06,t-T.hit]:null}
  shades(t){return t>.5}
  sun(t){const p=lampAt(t);return [0,p[1]*.35]}
  jolt(t){let j=0;const hit=(at,k,q)=>{const u=t-at;if(u>=0)j+=k*Math.exp(-u*q)};hit(0,.0035,9);hit(T.hit,.03,4.6);for(const p of this.paws)hit(p.t,p.i<2?.0045:.006,13);hit(T.slip+.16,.004,12);return j}
  tempo(t){return level([[.57,.2],[.64,.62],[.84,1],[.95,.5],[1.18,.62],[1.285,1],[1.3,.22],[1.36,.3],[1.5,.75],[2.0,.9],[2.1,1],[2.92,1],[2.97,.55],[3.24,.55],[3.32,1],[4.14,1],[4.2,.5],[4.44,.6],[4.6,1],[6.22,1],[6.32,.55],[6.6,.55],[6.63,.8],[6.8,.62],[6.95,1]],t)}
  words(t){return t>.95&&t<1.29?'regulation size.':t>2.32&&t<2.9?'indoor cat.':t>3.72&&t<4.15?'running on calcium.':t>4.95&&t<5.75?'one shoe is plenty.':''}
  // ── the guests ──
  pose(t){
    const d=this.dir,g=this.g;if(t>T.tiger-.09&&t<3.74)g.poseTiger(this.cat,t,{dir:d});
    if(t>3.44){const on=[true,true];if(t>=T.slip+.04)on[this.man.loose]=false;g.poseMan(this.man,t,{shoes:on})}
    const s=this.shoe(t);if(s)g.lay(this.man.loose,...s)}
  // Where the lost shoe is and how it is turned. Its middle is a little above and in front of its place.
  shoe(t){
    if(t<T.slip+.04)return null;const m=this.m,d=this.dir,p=m.shoe;let c,q,k=1;const still=facing(d>0?.5:Math.PI-.5);
    if(t<T.nudge+.16||!p&&m.last){c=shoeAt(t,d);const u=t-T.slip-.04,free=1-smooth(T.nudge-.03,T.nudge+.13,t);q=Q.blend(still,Q.mul(facing(-d*u*7.5),Q.axis(.3,0,1,-d*u*11)),free);c=[c[0],mix(.036,c[1],free),c[2]]}
    else if(p){if(t<p.from){c=shoeAt(t,d);c[1]=.036;q=still}else if(t<p.to){const u=part(p.from,p.to,t);c=p.at(t);q=Q.mul(facing((d>0?.5:Math.PI-.5)+u*5),Q.axis(0,0,1,-u*6.28))}else{const u=t-p.to,o=POCKETS[p.k],e=p.at(p.to);if(u>.3)return null;c=[e[0]+o.ax*u*.5,e[1]-u*u*7-.1*u,e[2]+o.az*u*.5];q=Q.mul(facing(u*3),Q.axis(0,0,1,-u*9));k=1-smooth(.12,.3,u)*.4}}
    else{                                                                // no ball is left: the shoe has to hang on the edge itself
      const l=this.lip,o=POCKETS[m.pocket],a=shoeAt(99,d),u=ease.both(part(T.ramps+.4,T.lip,t)),y=Math.atan2(-o.az,o.ax),tip=smooth(T.lip-.2,T.lip,t)*(.34+.05*Math.sin((t-T.lip)*17)*Math.exp(-(t-T.lip)*3)),v=Math.max(0,t-T.tap);if(v>.34)return null;
      c=[mix(a[0],l[0]+o.ax*.006,u)+o.ax*v*.4,mix(.036,.05,u)+hop(.34,u)-7*v*v,mix(a[2],l[2]+o.az*.006,u)+o.az*v*.4];q=Q.mul(facing(mix(d>0?.5:Math.PI-.5,y,u)),Q.axis(0,0,1,-tip-v*7-u*(1-u)*8))}
    const o=Q.spin(q,[.03,.034,0]);return [c[0]-o[0]*k,c[1]-o[1]*k,c[2]-o[2]*k,q,k];
  }
  // The cube of chalk: on the cushion, thrown up with it, on the cloth, and away under the sole
  chalk(t){
    const d=this.dir,A=[-.32*d,RAIL_TOP,-.668],B=[CHALK[0]*d,0,CHALK[1]],spin=(a,b)=>Q.mul(facing(a),Q.axis(1,0,0,b));if(t<1.42)return [...A,facing(.4)];
    if(t<2.02){const u=part(1.42,2.02,t);return [mix(A[0],B[0],u),mix(A[1],B[1],u)+hop(.62,u),mix(A[2],B[2],u),spin(.4+u*3,u*TAU*2)]}
    if(t<2.2){const u=part(2.02,2.2,t);return [B[0],hop(.035,u),B[2],spin(3.4+u*.5,0)]}
    if(t<T.slip)return [...B,spin(3.9,0)];const u=t-T.slip,w=1-Math.exp(-u*3.2),y=Math.abs(Math.sin(Math.min(u*6.5,Math.PI*3)))*.12*Math.exp(-u*3.4);return [B[0]-d*.46*w,y,B[2]+.33*w,spin(3.9+w*9,u<1.45?w*TAU*3:0)];
  }
  // How far each cushion has jumped
  jump(i,t){const r=RAILS[i],mx=r.px+r.tx*r.l/2,mz=r.pz+r.tz*r.l/2,dist=Math.hypot(mx-GIANT.x,mz),u=(t-T.hit-.035-dist*.09)/.46;if(u<=0)return [0,0];const h=u<1?hop(.2-.04*dist,u):hop(.028,clamp((u-1)/.36,0,1)),tilt=u<1?Math.sin(u*Math.PI)*.75*(1-.3*dist):0;return [h,-tilt]}
  // ── drawing ──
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
    // a small warm light in the reflection. Somebody is at home.
    if(this.show.view==='low'&&t>1&&t<T.hit+.005){const c=[GIANT.x,giantAt(t),0],n=unit(sub(v.eye,c)),p=add(c,mul(n,GIANT.r+.004)),k=.75+.25*Math.sin(v.time*11)*Math.sin(v.time*5.3);v.sprites.add(...p,.055,1,.72,.36,.5*k,1);v.sprites.add(...p,.016,1,.9,.66,.85*k,1)}
    if(t>T.hit&&t<T.hit+.5){const u=(t-T.hit)/.5;v.sprites.add(GIANT.x,.062,0,.3+1.5*ease.out(u),.7,.78,.74,.5*(1-u),3,0,1)}   // flat, just above the balls: a ring that stands up is cut off by the cloth and the floor
  }
  // ── cameras ──
  // Down at the cloth it looks up when the giant ball comes
  low(t){const k=smooth(.9,1.03,t)*(1-smooth(T.hit,1.5,t));return cam([mix(-.2,-.3,k),.1,.35],[.66,mix(.36,giantAt(t)*.94,k),0],mix(.95,1.05,k))}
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
  // ── what you hear ──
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
  // Things you can tap while the replay stands still
  targets(t){
    const l=[],s=this.shoe(t);if(s&&t>T.slip+.04&&t<T.nudge){const c=shoeAt(t,this.dir);l.push({id:'shoe',x:c[0],y:c[1],z:c[2],r:.07})}
    l.push(...this.trail(this.paws,t,6));
    if(t>1&&t<T.hit+.005){const y=giantAt(t);l.push({id:'giant',x:GIANT.x,y,z:0,r:GIANT.r})}return l;
  }
  free(){this.pieces&&this.pieces.free();this.pieces=null}
}
