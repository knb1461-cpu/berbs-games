// The giant cue in pictures. It lives in the scoreboard, bends like a snake, and in the end it takes a shot at itself.
import {Act,cam,ride,level,felt} from './act.js';
import {Q,TAU,add,sub,mul,dot,unit,size,random,mix,ease,part,smooth} from '../math.js';
import {HZ} from '../table.js';
import {RAIL_TOP} from '../model.js';
import {Bones,axes,flow} from './pose.js';
import {T,beat,HEAD} from './moves-cue.js';
import {BOARD,CUBE,cube,put,matrix,FOLD,LINKS} from './things.js';
import {Mesh} from '../mesh.js';

const H=[BOARD.x,BOARD.y+.02,BOARD.z+.004],LONG=3.4,DUST=[.62,.58,.5,.5],BLUE=[.36,.62,.92,.6],CHALK=[-.3,RAIL_TOP,-(HZ+.068)];
// Its shape over time: four points from the board to the tip. A straight cue only needs the tip.
const line=(t,p)=>[t,...[.15,.45,.75,1].flatMap(u=>H.map((h,i)=>mix(h,p[i],u)))],arch=(t,...p)=>[t,...p.flat()],near=[.2,.14,-.6],hit=[.2,.062,-.452],on=[CHALK[0],CHALK[1]+CUBE+.012,CHALK[2]];
const sway=(t,x)=>arch(t,[.2,.53,-.93],[.2+x*.25,.63,-.72],[.2+x*.65,.67,-.52],[.2+x,.55,-.36]);
const loop=(t,z,y=.53,x=-.12)=>arch(t,[.2,.5,-.88],[.12,.58,-.56],[-.2,.59,-.49-(z+.8)*.35],[x,y,z]);
const KEYS=[line(1.69,[.2,.49,-1.105]),line(1.79,[.2,.47,-.2]),line(1.87,[.2,.45,.27]),line(1.94,[.2,.47,.12]),arch(2.04,[.19,.52,-.93],[.08,.66,-.74],[-.2,.56,-.7],[-.3,.24,-.703]),arch(T.chalk,[.18,.53,-.92],[.04,.62,-.75],[-.23,.5,-.7],on),arch(beat(6.4),[.18,.53,-.92],[.04,.62,-.75],[-.23,.5,-.7],on),
  line(beat(7.6),near),line(beat(8.6),hit),line(beat(9.6),near),line(beat(10.6),hit),line(beat(11.4),[.2,.2,-.7]),line(T.shot,[.2,.04,-.41]),line(T.shot+.035,[.2,.03,-.33]),line(T.shot+.08,[.2,.06,-.36]),sway(3.15,0),sway(3.7,-.18),sway(4.1,.17),sway(4.5,-.18),sway(4.9,.17),sway(5.18,0),
  arch(5.42,[.2,.53,-.93],[.2,.6,-.72],[.12,.57,-.5],[.03,.3,-.51]),arch(5.6,[.2,.53,-.93],[.2,.6,-.72],[.12,.57,-.5],[.03,.29,-.51]),loop(5.94,-.8),loop(6.05,-.72),loop(6.15,-.82),loop(6.22,-.68),loop(T.poke,-1.1,.5,-.09),loop(T.poke+.07,-1.085,.5,-.09),arch(6.46,[.2,.5,-.9],[.15,.56,-.63],[.02,.58,-.53],[-.16,.57,-.56]),line(6.54,[.2,.52,-.72]),line(6.6,[.2,.49,-1.105])];
const giant=()=>{                                                        // the tip at 0, the body along +x
  const m=new Mesh();m.bones=[];const n=20,unitS=LONG/(FOLD-1),r=s=>.036+.05*(s/LONG)**1.05,ring=(s,k=1,nx=0)=>{const b=Math.min(FOLD-1,Math.round(s/unitS));m.now.b=b;const at=m.count,q=r(s)*k,l=Math.hypot(1,nx);for(let i=0;i<=n;i++){const a=i/n*TAU;m.vert(s,Math.cos(a)*q,Math.sin(a)*q,nx/l,Math.cos(a)/l,Math.sin(a)/l,s*1.7,i/n)}return at},join=(a,b)=>{for(let i=0;i<n;i++){m.face(a+i,a+i+1,b+i+1);m.face(a+i,b+i+1,b+i)}};
  const band=(s0,s1,color,o={})=>{m.use(color,o);let a=ring(s0);const k=Math.max(1,Math.ceil((s1-s0)/unitS*1.01));for(let i=1;i<=k;i++){const b=ring(mix(s0,s1,i/k));join(a,b);a=b}};
  m.use('#4b86cf',{r:.95});const c=ring(.0,.02,-9),d=ring(.004,.55,-1.6),e=ring(.016,.86,-.7),f=ring(.034,.97,-.1);join(c,d);join(d,e);join(e,f);band(.034,.05,'#a5714a',{r:.8});band(.05,.2,'#f6efdc',{r:.25});band(.2,.215,'#14161c',{r:.3});band(.215,1.55,'#dcae6c',{r:.24,t:'wood'});band(1.55,1.58,'#d3a653',{r:.25,m:1});band(1.58,1.66,'#14161c',{r:.2});band(1.66,1.69,'#d3a653',{r:.25,m:1});band(1.69,2.3,'#5c2a17',{r:.22,t:'wood'});
  band(2.3,2.33,'#d3a653',{r:.25,m:1});band(2.33,2.9,'#16181f',{r:.85,t:'leather'});band(2.9,2.93,'#d3a653',{r:.25,m:1});band(2.93,3.4,'#4a2012',{r:.22,t:'wood'});return m;
};
export class BigCue extends Act{
  make(){
    this.b=this.b||new Bones(Array.from({length:FOLD},(_,i)=>[i*LONG/(FOLD-1),0,0]));const b=this.burst,rnd=random(this.take.seed^0x77),many=this.many;
    // the board breaks: splinters, paper, dust
    for(let i=0;i<70*many;i++){const a=rnd()*TAU,q=rnd()*.1,w=rnd();b.add([H[0]+Math.cos(a)*q,H[1]+Math.sin(a)*q,H[2]+.02],[Math.cos(a)*(.3+rnd()*1.2),Math.sin(a)*(.3+rnd())+.7,.6+rnd()*2.6],{t:T.punch-.01+rnd()*.03,life:1.6+rnd()*1.6,size:.008+rnd()*.016,kind:2,g:3.4,drag:1.5,spin:rnd()*6.3,c:w<.4?[.1,.17,.14,1]:w<.6?[.9,.88,.8,1]:w<.85?[.36,.2,.11,1]:[.8,.6,.28,1]})}
    b.puff([H[0],H[1],H[2]+.05],T.punch,Math.round(14*many),1.6,DUST,3);for(let i=0;i<5;i++)b.puff([H[0]+(rnd()-.5)*.8,BOARD.y-.2,H[2]+.02],T.rattle+.06+i*.09,Math.round(3*many),.35,DUST,i+9);
    for(const n of [4,5,6])b.puff([CHALK[0],CHALK[1]+CUBE+.01,CHALK[2]],beat(n),Math.round(7*many),.6,BLUE,n);b.puff([HEAD[0],.04,HEAD[1]],T.shot,Math.round(14*many),1.4,BLUE,31);for(const h of this.m.hops)b.puff([h.x,.008,h.z],h.t,Math.round(2*many)+1,.3,[.7,.74,.66,.3],Math.round(h.t*999));
    // a wisp of smoke from the tip afterwards
    for(let i=0;i<12*many;i++){const t=T.shot+.35+i*.11;b.add([this.tip(t)[0],this.tip(t)[1]+.03,this.tip(t)[2]],[(rnd()-.5)*.06,.2+rnd()*.1,(rnd()-.5)*.06],{t,life:.9,size:.012,grow:.05,drag:.6,c:[.8,.82,.86,.34]})}
    b.puff([.0,BOARD.y+.03,H[2]+.03],T.poke,Math.round(10*many),1.1,DUST,51);for(let i=0;i<16*many;i++)b.add([H[0]+(rnd()-.5)*.6,H[1]+(rnd()-.5)*.2,H[2]],[(rnd()-.5)*1.4,.3+rnd(),.2+rnd()*.9],{t:T.spin+rnd()*.2,life:1.4+rnd(),size:.007+rnd()*.01,kind:2,g:3.2,drag:1.6,spin:rnd()*6,c:[.9,.88,.8,1]});
  }
  tip(t){const k=flow(KEYS,t);return k.slice(9,12)}
  // Where every link of it is right now. Links that are still inside of the board are folded away behind it.
  snake(t){
    const k=flow(KEYS,t),c=[sub(H,[0,0,.12]),H,k.slice(0,3),k.slice(3,6),k.slice(6,9),k.slice(9,12)],b=this.b,twist=t>beat(3.6)&&t<beat(6.8)?Math.sin((t-T.chalk)*31)*.9:0;if(twist)c[5]=add(c[5],[Math.sin(t*31)*.006,0,Math.cos(t*31)*.006]);
    const pts=[],n=12;for(let i=1;i<c.length-1;i++){const p0=c[i-1],p1=c[i],p2=c[i+1],p3=c[i+2]||add(p2,sub(p2,p1));for(let j=i===1?0:1;j<=n;j++){const u=j/n,u2=u*u,u3=u2*u;pts.push([0,1,2].map(a=>.5*(2*p1[a]+(p2[a]-p0[a])*u+(2*p0[a]-5*p1[a]+4*p2[a]-p3[a])*u2+(3*p1[a]-p0[a]-3*p2[a]+p3[a])*u3)))}}
    pts.reverse();const len=[0];for(let i=1;i<pts.length;i++)len.push(len[i-1]+size(sub(pts[i],pts[i-1])));const all=len[len.length-1],at=s=>{if(s>=all)return [H[0],H[1],H[2]-(s-all)];let i=1;while(len[i]<s&&i<len.length-1)i++;const u=(s-len[i-1])/((len[i]-len[i-1])||1);return [0,1,2].map(a=>mix(pts[i-1][a],pts[i][a],u))};
    let up=[0,1,0];for(let i=FOLD-1;i>=0;i--){const s=i*LONG/(FOLD-1);if(s>all+.17){b.put(i,[0,0,0,1],[H[0],H[1],H[2]-.1],1,null,1e-4);continue}const p=at(s),d=unit(sub(at(s+.03),at(Math.max(0,s-.03))));up=unit(sub(up,mul(d,dot(up,d))));b.put(i,Q.mul(axes(d,up),Q.axis(1,0,0,twist*(1-smooth(0,1.2,s)))),p)}
  }
  out(t){return t>1.7&&t<6.6}
  shades(t){return t>1.6&&t<6.7}
  sun(){return [.1,-.25]}
  cast(kit,t){if(this.out(t)){kit(LINKS).with({uModel:this.v.one,uBone:this.b.m});this.v.mesh('show giant',giant).draw()}}
  pose(t){if(this.out(t))this.snake(t)}
  light(t){return level([[T.shot-.02,1],[T.shot+.02,1.25],[T.shot+.3,1],[5.3,1],[5.6,.8],[6.2,.8],[6.32,1.1],[6.6,1]],t)}
  jolt(t){let j=0;for(const [at,k,q] of [[0,.0035,9],[T.punch,.013,6],[T.shot,.016,6],[T.poke,.009,8]])if(t>=at)j+=k*Math.exp(-(t-at)*q);return j+(t>T.rattle&&t<T.punch?.0012:0)}
  tempo(t){return level([[.57,.2],[.64,.62],[.84,1],[1.69,1],[1.72,.4],[1.86,.5],[1.95,1],[2.88,1],[2.93,.3],[3.02,.3],[3.14,.9],[3.3,1],[6.22,1],[6.27,.35],[6.4,.45],[6.6,.8],[6.8,1]],t)}
  words(t){return t>2.0&&t<2.8?'regulation length.':t>6.32&&t<6.95?'self service.':''}
  solid(v,t){
    if(this.out(t))put(v,'show giant',giant,v.one,{uBone:this.b.m},LINKS+v.shade());cube(v,...CHALK,Q.axis(0,1,0,.3+(t>T.chalk&&t<beat(6.6)?Math.sin(t*31)*.14:0)));
    // the board rattles, breaks, gets hit and turns over
    const r=smooth(T.rattle,T.punch,t)*(t<T.punch?1:0),p=t-T.punch,k=t-T.poke,g=t-T.spin;let a=r*.05*Math.sin(t*73)+(p>0?.22*Math.exp(-p*4)*Math.sin(p*19):0)-(k>0&&g<0?.5*Math.sin(Math.min(1,k/.32)*Math.PI*.6):0);if(g>=0)a=-.5*Math.sin(.6*Math.PI)*(1-smooth(0,.12,g))-TAU*3*ease.out(part(T.spin,T.still-.15,t))+(t>T.still-.2?.3*Math.exp(-(t-T.still+.2)*4)*Math.sin((t-T.still+.2)*13):0);
    this.sign(t,{x:BOARD.x+r*.006*Math.sin(t*91),hole:t<T.punch?r*.12:.66,q:Q.axis(1,0,0,a),pivot:true});
  }
  // ── cameras ──
  shots(){return [
    [-99,felt],
    [.62,t=>ride([[.62,-1.15,.55,1.62,.15,.08,-.05,.84],[1.2,-1.0,.6,1.55,.15,.16,-.2,.82]],t)],
    [1.18,t=>ride([[1.18,-.35,.4,.72,.17,.4,-1.0,.72],[1.7,-.28,.4,.6,.18,.42,-1.0,.72],[1.95,-.34,.44,.74,.17,.4,-1.0,.8]],t)],
    [1.95,t=>ride([[1.95,-.95,.36,.02,-.16,.32,-.72,.8],[2.4,-.88,.32,-.05,-.18,.28,-.72,.76]],t)],
    [beat(6.8),t=>ride([[2.4,-.62,.26,.62,.14,.16,-.36,.82],[2.93,-.5,.2,.56,.16,.1,-.28,.78]],t)],
    [T.shot+.03,t=>ride([[2.96,.62,.16,.72,.18,.06,-.12,.86],[3.2,.72,.3,.95,.16,.08,-.12,.9]],t)],
    [3.2,t=>ride([[3.2,.1,1.42,1.5,.06,.1,-.14,.86],[5.2,.06,1.36,1.38,.06,.12,-.18,.84]],t)],
    [5.2,t=>ride([[5.2,-.42,.2,-.1,.07,.24,-.84,.86],[5.62,-.4,.19,-.14,.07,.25,-.84,.82]],t)],
    [5.6,t=>ride([[5.6,-1.0,1.0,-.38,.04,.38,-.84,.8],[6.24,-.9,.97,-.38,.04,.38,-.85,.76],[6.6,-.86,.92,-.38,.05,.37,-.85,.76]],t)],
    [6.6,t=>ride([[6.6,-.36,.27,.0,.13,.34,-1.0,.92],[6.95,-.32,.3,.08,.13,.34,-1.0,.9]],t)],
    [6.95,t=>ride([[6.95,-.3,.34,.35,.13,.34,-.95,.84],[7.6,-.3,.6,1.2,.1,.22,-.6,.84],[8.1,-.28,.64,1.34,.1,.2,-.55,.84]],t)]]}
  get cuts(){return [[1.5,3.12],[5.6,8.1]]}
  tall(){return [[-99,t=>ride([[1.4,-.12,.42,1.25,.2,.42,-1.0,.86],[1.95,-.1,.5,1.3,.18,.38,-.8,.92],[2.45,-.36,.5,1.05,.12,.24,-.5,.9],[2.93,-.34,.42,.95,.15,.16,-.35,.86],[3.12,-.3,.6,1.2,.16,.1,-.2,.95]],t)],[5.5,t=>ride([[5.6,-1.2,1.16,-.27,-.02,.35,-.86,1.0],[6.24,-1.16,1.14,-.27,.08,.34,-.8,1.0],[6.6,-1.1,1.1,-.27,.06,.35,-.84,.98]],t)],[6.6,t=>ride([[6.6,-.1,.34,.26,.13,.32,-1.0,1.0],[6.95,-.08,.38,.36,.13,.32,-1.0,.98],[8.1,-.08,.72,1.35,.12,.2,-.6,.96]],t)]]}
  // ── what you hear ──
  get cues(){
    const s=(t,n,o)=>[t,q=>q.play(n,{...o,pan:o&&o.at?q.pan(o.at[0],o.at[1]):0})],l=[s(T.rattle,'creak',{say:'The scoreboard rattles',at:[.2,-1]}),s(T.rattle+.28,'creak',{k:1.2,at:[.2,-1]}),s(T.punch,'punch',{say:'Something breaks through',at:[.2,-1]}),s(T.punch+.02,'whoosh',{k:1.2}),...[4,5,6].map(n=>s(beat(n),'slip',{k:.45,at:[-.3,-.7]})),s(beat(8.6),'whoosh',{k:.3}),s(beat(10.6),'whoosh',{k:.3}),
      s(T.shot,'boom',{k:.8,say:'Boom',at:[.2,-.3]}),s(T.turn-.3,'creak',{k:.6,at:[0,-.8]}),s(T.poke,'punch',{k:.8,at:[-.1,-1]}),s(T.spin-.04,'whoosh',{k:.9,at:[.2,-1]}),...[0,1,2,3].map(i=>s(T.spin+.1+i*.14,'whoosh',{k:.6-.1*i,at:[.2,-1]})),s(T.still,'ding',{at:[.2,-1]})];
    for(const h of this.m.hops)l.push([h.t,q=>q.play('tap',{k:.8,pan:q.pan(h.x,h.z)})]);this.m.plan.filter(p=>!p.lip).forEach((p,i)=>l.push([p.to,q=>q.play('plop',{n:i,pan:q.pan(0,0)})]));return l;
  }
  get music(){return [[0,false],[T.punch-.25,true],[T.lip+.03,false],[T.still+.1,'room']]}
}
