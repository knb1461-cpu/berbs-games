// The upright floor in pictures. The camera belongs to the old world, where down stays down: the room turns around it.
import {Act,cam,level,felt} from './act.js';
import {Q,random,mix,ease,part} from '../math.js';
import {HX} from '../table.js';
import {RAIL_TOP} from '../model.js';
import {T,tipped,rock} from './moves-wall.js';
import {climbPlan,ledgePlan,SCRATCH} from './cast-wall.js';
import {flow,axes} from './pose.js';
import {falls} from './tiger-moves.js';
import {BOARD,cube,matrix} from './things.js';

const EDGE=1.3,MID=.2,HANG=1.6,UP=[0,1,0],Z=a=>Q.axis(0,0,1,a),Y=a=>Q.axis(0,1,0,a),FLAT=axes([0,0,-1],[-1,0,0]);
const ring=(t,at,k,q,w)=>t<at?0:k*Math.exp(-(t-at)*q)*Math.sin((t-at)*w);
// From the world of the camera to the table. There 0 is the edge around which the floor tips, at the foot of the table.
const there=(t,p)=>{const v=Q.spin(Z(tipped(t)),p),u=Q.spin(Y(-rock(t)),[EDGE+v[0]-MID,v[1],v[2]]);return [u[0]+MID,u[1],u[2]]};
const look=(keys,t)=>{const k=flow(keys,t);return cam(there(t,[k[0],k[1],k[2]]),there(t,[k[3],k[4],k[5]]),k[6],Q.spin(Q.mul(Y(-rock(t)),Z(tipped(t))),UP))};
const CLAW=[-.021,-.007,.007,.021];
export class Wall extends Act{
  make(){
    this.up=climbPlan();this.then=ledgePlan();this.steps=falls(this.up).filter(p=>p.t<T.slip-.1).map(p=>({...p,x:-p.x,z:-p.z}));
    const b=this.burst,rnd=random(this.take.seed^0x5a),many=this.many,DUST=[.74,.72,.64,.4];
    for(let i=0;i<34*many;i++)b.add([mix(-1.3,1.3,rnd()),.05+rnd()*.1,(rnd()<.5?-1:1)*(.7+rnd()*.12)],[.9+rnd()*1.6,.15+rnd()*.5,(rnd()-.5)*.5],{t:T.up+rnd()*.06,life:.6+rnd()*.7,size:.012+rnd()*.02,grow:.16,drag:1.6,c:DUST});
    for(const p of this.steps)b.puff([p.x,p.y+.012,p.z],p.t,Math.round(4*many),.8,DUST,Math.round(p.t*997)+1);
    // fluff from under the claws
    for(let i=0;i<70*many;i++){const t=T.slip+rnd()*(T.go-T.slip),k=Math.floor(rnd()*4),x=-(flow(this.up.body,t)[0]+(k<2?SCRATCH.front:SCRATCH.hind));if(x<HX&&x>-HX)b.add([x,.012,-SCRATCH.lanes[k]+(rnd()-.5)*.05],[.5+rnd()*1.4,.2+rnd()*.7,(rnd()-.5)*.7],{t,life:.4+rnd()*.5,size:.004+rnd()*.007,grow:.02,drag:1.5,c:[...this.fluff(),.85]})}
    for(let i=0;i<20*many;i++)b.add([mix(-1.2,1.2,rnd()),.02,(rnd()-.5)*1.2],[(rnd()-.5)*.5,.3+rnd()*.5,(rnd()-.5)*.5],{t:T.flat+rnd()*.03,life:.5+rnd()*.5,size:.02+rnd()*.03,grow:.2,drag:2.6,c:[.74,.72,.64,.22]});
  }
  fluff(){return this.v.cloth.map(c=>Math.min(1,c**(1/2.2)*1.25+.12))}
  // ── the guest ──
  pose(t){
    if(t>T.run-.05&&t<T.go+.5)this.g.poseTiger(this.up,t,{dir:-1});
    else if(t>5.34){const a=tipped(t),s=Math.sin(a),c=Math.cos(a);this.turn=matrix(EDGE*(1-s),EDGE*c,0,Z(a),1,1,1,this.turn);this.g.poseTiger(this.then,t,{turn:this.turn})}
  }
  // ── light, lamp and board feel the new "down" ──
  // The lamp hangs on its cords, so it comes a moment later and swings for a while. Its light stays where the cloth needs it.
  lamp(t){const a=tipped(t-.14)+ring(t,T.flat+.1,-.2,2.2,6.5),x=HANG*Math.sin(a),h=HANG*(1-Math.cos(a)),u=part(0,1,Math.abs(tipped(t)));return [x,0,h,-h+.3*u,-x,a||1e-6]}
  // The quiet camera stands where the lamp hangs while the floor is a wall
  change(o,t){o.lampSeen=this.show.view!=='top';if(this.show.still&&t>T.up-.1&&t<T.back)o.noLamp=true}
  light(t){return level([[T.tip,1],[T.up,1.12],[T.last+.05,1.12],[T.look,1],[T.back,1],[T.flat,1]],t)}
  shades(t){return t>T.run-.1}
  jolt(t){let j=0;const hit=(at,k,q)=>{if(t>=at)j+=k*Math.exp(-(t-at)*q)};hit(0,.0035,9);hit(T.up,.016,7);hit(T.thud,.012,8);hit(T.flat,.02,7);for(const p of this.steps)hit(p.t,.004,13);return j+(t>T.slip&&t<T.go?.0016:0)}
  tempo(t){return level([[.57,.2],[.64,.62],[.84,1]],t)}
  words(t){return t>T.up+.05&&t<T.up+1.05?'this is a wall now.':t>T.off+.03&&t<T.flat+.5?'he knows what he did.':''}
  // It loses its feet, swings on one nail and is still readable
  hung(t){
    const u=ease.in(part(T.tip+.2,T.up-.04,t))*(1-ease.both(part(T.back+.04,T.flat-.04,t)));if(u<=0)return {};const q=Q.mul(Y(ring(t,T.up-.04,-.42,2.6,9)*(t<T.back?1:1-part(T.back,T.flat,t))),Q.blend([0,0,0,1],FLAT,u));
    return {q,x:mix(BOARD.x,.14,u),y:mix(BOARD.y,.28,u)+.1*Math.sin(u*Math.PI),z:mix(BOARD.z,-1.28,u),base:[BOARD.x,BOARD.y,BOARD.z]};
  }
  // Four lines for every paw, as long as it held on
  flats(v,t){
    if(t<T.slip)return;const x1=flow(this.up.body,Math.min(t,T.go))[0],x0=flow(this.up.body,T.slip)[0],c=[222,236,212];
    for(let i=0;i<4;i++){const off=i<2?SCRATCH.front:SCRATCH.hind,a=-(x0+off),b=-(x1+off),z=-SCRATCH.lanes[i];if(b-a>.004)for(const k of CLAW)v.flats.line(a+Math.abs(k)*.6,z+k,Math.min(b-Math.abs(k)*.8,HX-.02),z+k*.9+.006*Math.sin(b*7+i),.0034,c,.5)}
  }
  solid(v,t){
    const u=Math.max(0,t-T.tip-.3),x=-.42+2.7*u*u;if(x<2.6)cube(v,x,RAIL_TOP,-.735,Q.mul(Y(.4),Z(x>1.2?-(x-1.2)*4:0)));
    this.sign(t,{sub:t>T.up-.1&&t<T.back?'NEW DOWN':'DOWN FOR GOOD',...this.hung(t)});
  }
  // ── cameras ──
  shots(){
    return [
      [-99,felt],
      [.62,t=>look([[.62,1.3,.72,.62,-1.0,.02,-.06,.86],[T.tip,1.55,.8,.66,-1.0,.1,-.06,.9],[1.62,1.8,.8,.62,-.75,.5,-.05,.98],[T.up,1.85,.68,.1,.0,.86,-.26,1.08],[2.5,1.74,.55,-.18,.0,.74,-.3,1.1],[2.9,1.74,.62,-.16,.0,1.08,-.29,1.1],[3.35,1.76,1.3,-.13,.0,2.08,-.27,1.08],[3.55,1.8,1.5,-.12,.0,2.22,-.26,1.08],[T.slip,1.78,1.52,-.12,.0,2.22,-.26,1.06],[4.12,1.72,1.16,-.13,.0,1.7,-.27,1.08],[T.go,1.76,.7,-.16,.0,.92,-.29,1.1],[4.8,1.78,.55,-.18,.0,.64,-.3,1.1],[T.look,1.76,.55,-.18,.0,.64,-.3,1.08]],t)],
      [T.look-.06,t=>look([[T.look-.06,1.42,1.43,.36,.0,1.42,.36,.6],[5.7,1.44,1.45,.33,.02,1.44,.32,.64],[T.push,1.42,1.45,.32,.02,1.43,.31,.64],[T.off,1.32,1.44,.33,.02,1.42,.32,.64],[T.back,1.32,1.44,.33,.02,1.42,.32,.64]],t)],
      [T.back,t=>look([[T.back,1.35,1.0,1.9,-.35,.6,.0,.98],[T.flat,1.3,1.0,1.95,-.75,.2,-.15,.9]],t)],
      [T.flat+.05,t=>look([[T.flat+.05,-2.25,1.12,2.3,-.98,.27,-.2,.8],[T.end,-2.4,1.2,2.35,-.98,.28,-.22,.76]],t)]
    ];
  }
  // The same without a turning room: a few pictures that stand still
  calm(t){return t<T.up?super.calm(t):t<T.look-.06?look([[0,2.05,1.4,-.12,.0,1.4,-.16,1.34]],T.look):t<T.back?look([[0,1.42,1.45,.33,.02,1.43,.32,.64]],T.look):look([[0,-2.3,1.15,2.32,-.98,.27,-.2,.8]],99)}
  tall(){
    return [
      [-99,t=>look([[.6,1.4,.9,.62,-1.0,.0,-.04,1.02],[T.tip,1.6,.95,.62,-1.0,.1,-.04,1.05],[1.62,1.85,.85,.6,-.7,.5,-.02,1.12],[T.up,1.95,.8,.2,.0,1.0,.0,1.18],[2.6,1.92,.8,.0,.0,1.0,.0,1.2],[3.4,1.9,.95,.0,.0,1.35,.0,1.2],[T.slip,1.86,1.0,.0,.0,1.45,.0,1.16],[T.go,1.92,.85,.0,.0,1.0,.0,1.2],[T.look,1.9,.8,.0,.0,.9,.0,1.18]],t)],
      [T.look-.06,t=>look([[T.look-.06,1.56,1.42,.32,.0,1.42,.32,.94],[T.push,1.56,1.45,.3,.02,1.44,.3,.96],[T.back,1.48,1.44,.31,.02,1.42,.31,.94]],t)],
      [T.back,t=>look([[T.back,1.7,1.1,2.0,-.35,.6,.1,1.05],[T.flat,1.5,1.05,2.1,-.7,.2,-.1,1.05]],t)],
      [T.flat+.05,t=>look([[T.flat+.05,-1.7,1.25,2.85,-.66,.3,-.2,1.06],[T.end,-1.75,1.35,2.95,-.67,.32,-.2,1.04]],t)]
    ];
  }
  get cuts(){return [[1.3,4.95],[T.look,T.end]]}
  // ── what you hear ──
  get cues(){
    const s=(t,n,o)=>[t,q=>q.play(n,{...o,pan:o&&o.at?q.pan(o.at[0],o.at[1]):0})];return [
      s(T.tip,'creak',{say:'The whole room tips over'}),s(T.tip+.5,'whoosh',{k:.7}),s(T.up,'boom',{k:.8,say:'The floor is a wall'}),...this.steps.map((p,i)=>[p.t,q=>q.play('paw',{n:i,k:p.i<2?.85:1})]),s(T.run+.02,'roar',{k:.8,say:'A tiger runs up the wall'}),
      s(3.41,'ramp',{k:.6}),s(T.slip,'rip',{say:'Claws scratch down the cloth'}),s(T.slip+.3,'rip',{k:.7}),s(T.go+.04,'fall',{k:.8}),s(T.thud,'boom',{k:.6,say:'A thud, far below'}),
      ...this.take.down.filter(d=>d.t>T.sweep&&d.t<T.look).map((d,i)=>[d.t,q=>q.play('plop',{n:i})]),s(T.push+.02,'tap',{k:.5}),s(T.push+.38,'tap',{k:.5}),s(T.push+.7,'tap',{k:.5}),s(T.off+.26,'plop',{k:1.1,say:'Plop'}),s(T.back,'creak',{k:.8}),s(T.flat,'boom',{k:.9,say:'The floor is a floor again'}),s(T.flat+.3,'ding',{k:.8})];
  }
  get music(){return [[0,false],[1.37,true],[T.last+.05,false],[T.flat+.35,'room']]}
  get paws(){return this.steps}
  targets(t){return this.trail(this.steps,t)}
}
