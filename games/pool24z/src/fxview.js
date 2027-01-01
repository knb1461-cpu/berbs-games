// How the twists look: glowing marks on the cloth and small solid things on the table. Crazy and China Mode both use it.
// It only reads the twist (sim.fx) and draws; what a twist does to the balls is in twists.js.
import {POCKETS,RAILS,HZ} from './table.js';
import {TRAIN,PLANET,PORTAL,GRAVITY,BLOCK_H} from './twists.js';
import {RAIL_TOP} from './model.js';
import {Q,clamp,smooth} from './math.js';

const ONE=[111,232,255],TWO=[186,140,255],GOLD=[255,205,96],MINT=[127,227,196],POST_C=[[255,205,96],[111,232,255],[186,140,255]];
// Small pictures for the cards
const svg=s=>`<svg viewBox="0 0 64 64" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s}</svg>`;
export const ART={
  portal:svg('<circle cx="17" cy="42" r="12"/><circle cx="47" cy="20" r="12" stroke="#ba8cff"/><path d="M17 42h.1M47 20h.1" stroke-width="8"/>'),pinball:svg('<circle cx="32" cy="16" r="9"/><circle cx="15" cy="45" r="9" stroke="#ffcd60"/><circle cx="49" cy="45" r="9" stroke="#ba8cff"/><path d="m32 30 4 6-8 2 4 6" stroke-width="3"/>'),
  ice:svg('<path d="M32 6v52M9.500 19l45 26M54.500 19l-45 26M25 10l7 7 7-7M25 54l7-7 7 7"/>'),boost:svg('<path d="m10 16 16 16-16 16M30 16l16 16-16 16" stroke="#ffcd60"/><path d="M56 10v44"/>'),
  planet:svg('<circle cx="32" cy="32" r="11"/><ellipse cx="32" cy="32" rx="27" ry="10" transform="rotate(-24 32 32)" stroke-width="3"/>'),train:svg('<path d="M12 44V22h16v22M28 28h20v16H12M42 28V18h6"/><circle cx="19" cy="48" r="4.500"/><circle cx="41" cy="48" r="4.500"/>'),
  big:svg('<circle cx="36" cy="32" r="22"/><circle cx="8" cy="46" r="5" stroke="#ffcd60"/><path d="M26 22a14 14 0 0 1 8-6" stroke-width="3"/>'),shuffle:svg('<path d="M14 14l12 12M26 14 14 26M38 38l12 12M50 38 38 50"/><circle cx="46" cy="18" r="9"/><circle cx="18" cy="46" r="9"/>'),
  gravity:svg('<path d="M12 20h30M34 10l10 10-10 10" stroke="#ffcd60"/><path d="M12 44h30M34 34l10 10-10 10"/><path d="M56 8v48" stroke-width="3"/>'),layout:svg('<rect x="5" y="12" width="54" height="40" rx="6"/><path d="M24 12v18M40 52V34" stroke="#ffcd60" stroke-width="7"/>'),sizes:svg('<circle cx="22" cy="34" r="15"/><circle cx="47" cy="44" r="6" stroke="#ffcd60"/><circle cx="49" cy="22" r="6" stroke="#ba8cff"/>')
};

const post=m=>{m.use('#1a2036',{r:.4});m.lathe([[.0245,0],[.0245,.005],[.019,.008]],{sides:22});m.use('#20263c',{r:.6});m.lathe([[.019,.007],[.019,.014]],{sides:22});m.use('#e8e2d0',{r:.42});m.lathe([[.0185,.013],[.0225,.018],[.0235,.027],[.0225,.036],[.0185,.041]],{sides:24});m.use('#c9993f',{r:.25,m:1});m.lathe([[.0185,.04],[.02,.043],[.0185,.046]],{sides:22})};
const postCap=m=>{m.use('#ffffff',{r:.3,g:1});m.lathe([[.0178,.0455],[.0165,.052],[.011,.0565],[0,.0585]],{sides:22})};
const moon=m=>{m.use('#c9c6bd',{r:.95});m.ball(0,0,0,.034,.034,.034,{sides:26,rows:18});m.use('#8f8c86',{r:1});for(const [a,b,r] of [[.4,.5,.012],[1.9,.2,.009],[3.1,.7,.011],[4.4,-.2,.013],[5.3,.6,.008],[2.6,-.6,.01],[.9,-.5,.009]]){const c=Math.cos(b),p=[Math.cos(a)*c*.0252,Math.sin(b)*.0252,Math.sin(a)*c*.0252];m.ball(...p,r,r,r,{sides:12,rows:8})}};
const train=m=>{
  m.use('#1b2030',{r:.5});m.box(0,.0085,0,.044,.012,TRAIN.long-.012,{bevel:.002});m.use('#0c1020',{r:.5});for(const z of [-.082,-.05,.008,.04,.072])for(const x of [-1,1]){m.rod([x*.0215,.0105,z],[x*.0275,.0105,z],.0105,.0105,{sides:14})}
  m.use('#0f7c74',{r:.25});m.rod([0,.0375,-.002],[0,.0375,.088],.0185,.0185,{sides:18});m.box(0,.02,-.018,.052,.047,.036,{bevel:.003});m.use('#c9993f',{r:.25,m:1});m.box(0,.067,-.018,.06,.005,.044,{bevel:.002});for(const z of [.02,.045,.07])m.ring(0,.0375,z,.0188,.0013,{rx:Math.PI/2,sides:20,tube:5});m.rod([0,.053,.07],[0,.083,.07],.006,.0095,{sides:14});m.rod([0,.054,.035],[0,.066,.035],.0075,.006,{sides:12});
  m.use('#101423',{r:.4});m.rod([0,.0375,.088],[0,.0375,.0925],.0165,.0165,{sides:18});m.use('#ffeec0',{g:3.2});m.rod([0,.0375,.092],[0,.0375,.095],.0062,.0062,{sides:12});m.use('#ffe2a4',{g:1.6});for(const x of [-1,1])m.box(x*.0262,.042,-.018,.0012,.014,.02);
  m.use('#b3262f',{r:.4});m.prism([[-.026,.086],[.026,.086],[.012,.1],[-.012,.1]],.004,.016);m.use('#24386e',{r:.35});m.box(0,.02,-.069,.052,.02,.052,{bevel:.002});m.use('#c9993f',{r:.3,m:1});m.box(0,.038,-.069,.056,.0035,.056);m.use('#0b0b0e',{r:.06});m.ball(0,.0545,-.069,.0175,.0175,.0175,{sides:18});m.use('#f3ead6',{r:.3});m.in(()=>m.lathe([[.0078,.0167],[0,.0178]],{sides:14}),0,.0545,-.069);
};
const block=m=>{m.use('#8d2f3c',{r:.75,t:'velvet'});m.box(0,0,0,1,BLOCK_H*.8,1);m.use('#c9993f',{r:.25,m:1});m.box(0,BLOCK_H*.8,0,.94,BLOCK_H*.2,.94)};
const signal=m=>{m.use('#d8dce2',{r:.4,m:.6});m.rod([0,0,0],[0,.078,0],.0026,.0026,{sides:8});m.use('#f3f0e6',{r:.5});for(const a of [.7,-.7])m.in(()=>m.box(0,-.0025,.0025,.05,.005,.002),0,.074,0,0,0,a);m.use('#15181f',{r:.5});m.box(0,.05,.0015,.036,.013,.006,{bevel:.002})},bulb=m=>{m.use('#ff2a2a',{g:3});m.ball(0,0,0,.0046,.0046,.0046,{sides:10})};
const bumper=p=>m=>{const w=p.mouth+.006;m.use('#c9993f',{r:.24,m:1});m.box(0,0,.011,w,.044,.018,{bevel:.004});m.use('#7a1f28',{r:.7});m.box(0,.008,.0015,w-.01,.024,.004,{bevel:.0018});
  m.in(()=>{m.use('#c9993f',{r:.26,m:1});m.lathe([[.0655,RAIL_TOP+.001],[.0655,RAIL_TOP+.006],[.061,RAIL_TOP+.0085],[0,RAIL_TOP+.0095]],{sides:36});m.use('#241606',{r:.6});for(const a of [.785,-.785])m.in(()=>m.box(0,RAIL_TOP+.0092,0,.062,.0016,.011,{bevel:.0006}),0,0,0,0,a,0)},0,0,p.side?p.r+.006:.095-.0635+.03);
};

export class TwistLook{
  constructor(){this.hot=[0,0,0];this.kick=0;this.warp=[0,0]}
  clear(){this.hot=[0,0,0];this.kick=0;this.warp=[0,0]}
  // Something happened: light it up
  note(e){if(e.type==='post')this.hot[e.k]=1;else if(e.type==='boost')this.kick=1;else if(e.type==='portal')this.warp=[1,1]}
  step(dt){for(let i=0;i<3;i++)this.hot[i]*=Math.exp(-4.5*dt);this.kick*=Math.exp(-4*dt);for(let i=0;i<2;i++)this.warp[i]*=Math.exp(-3*dt)}
  // Marks on the cloth. k: 0 to 1, how visible
  flats(v,fx,t,k=1){
    if(!fx||k<=0)return;const f=v.flats,d=fx.d,id=fx.id;
    if(id==='portal')d.p.forEach((p,i)=>{const c=i?TWO:ONE,w=this.warp[i],r=PORTAL;f.glow(p.x,p.z,.17+w*.08,c,(.7+w*.3)*k,{hole:r});f.disc(p.x,p.z,r,[5,7,17],.95*k,{soft:.004});for(let j=0;j<3;j++){const q=(t*.55+j/3)%1;f.ring(p.x,p.z,r*(1-q)+.002,.0022,c,(q*.75)*k,{dashes:7,turn:t*2+j*2,list:'add'})}f.ring(p.x,p.z,r,.0055+w*.003,c,k);f.ring(p.x,p.z,r+.011,.0016,c,.55*k,{dashes:12,turn:-t})});
    else if(id==='pinball')d.p.forEach((p,i)=>{const h=this.hot[i],used=fx.posts[i]>0;f.shadow(p.x,p.z,.021,.8*k,0);f.glow(p.x,p.z,.1+h*.16,POST_C[i],(.34+h*.9+(used?0:.1*Math.sin(t*3+i)))*k);f.ring(p.x,p.z,.034+h*.02,.0018,POST_C[i],(used?.35:.8)*k,{dashes:used?9:0,turn:t*.5})});
    else if(id==='ice'){f.ice(d.x,d.z,d.hx,d.hz,[178,222,248],.94*k);const z0=Math.max(-HZ,d.z-d.hz),z1=Math.min(HZ,d.z+d.hz);for(const s of [-1,1])f.line(d.x+s*d.hx,z0,d.x+s*d.hx,z1,.003,[232,248,255],.8*k);if(d.hz<HZ-.01)for(const s of [-1,1])f.line(d.x-d.hx,d.z+s*d.hz,d.x+d.hx,d.z+s*d.hz,.003,[232,248,255],.8*k)}
    else if(id==='boost'){
      const r=RAILS[d.rail],on=fx.charges>0,o=(a,b)=>[r.px+r.nx*b+r.tx*a,r.pz+r.nz*b+r.tz*a],[x1,z1]=o(.02,.028),[x2,z2]=o(r.l-.02,.028),[a1,b1]=o(0,-.028),[a2,b2]=o(r.l,-.028),c=on?GOLD:[120,110,90];f.arrows(x1,z1,x2,z2,.034,c,(on?.75:.16)*k,{size:.05,speed:on?2.4:0});
      f.line(a1,b1,a2,b2,.022,c,(on?.62+.18*Math.sin(t*5):.2)*k+this.kick*.6,{y:RAIL_TOP+.0012});f.glow((x1+x2)/2,(z1+z2)/2,.42,GOLD,(on?.22:0)*k+this.kick*.6);for(let i=0;i<2;i++){const [x,z]=o(r.l/2+(i-.5)*.05,-.104);f.disc(x,z,.011,i<fx.charges?GOLD:[44,40,38],k,{y:RAIL_TOP+.002});f.ring(x,z,.013,.0024,[250,238,210],.9*k,{y:RAIL_TOP+.002})}
    }else if(id==='planet'){const left=fx.live?clamp((PLANET.time-fx.t)*2,0,1):1,q=(.3+.7*left)*k;f.ring(d.x,d.z,PLANET.range,.0024,[214,220,240],.75*q,{dashes:40,turn:t*.12});for(let j=0;j<4;j++){const a=(t*.3+j/4)%1;f.ring(d.x,d.z,PLANET.range*(1-a),.0016,[180,196,240],.42*a*q,{list:'add'})}f.glow(d.x,d.z,.3,[150,170,255],.3*q);f.shadow(d.x,d.z,.03,.5*k,.4)}
    else if(id==='train'){f.line(0,-HZ,0,HZ,.074,[52,36,24],.62*k,{dash:.05});for(const s of [-1,1])f.line(s*.0225,-HZ,s*.0225,HZ,.0042,[206,212,220],.92*k);if(fx.trainOn)f.shadow(0,clamp(fx.train,-HZ,HZ),.045,.7,0);else if(!fx.live)f.arrows(0,-.2,0,.2,.05,[255,120,110],.4*k,{size:.09,speed:.8})}
    else if(id==='gravity'){const q=(fx.live?clamp((GRAVITY.time-fx.t)*2,0,1):1)*k,c=Math.cos(d.a),s=Math.sin(d.a);if(q>0)for(let i=-2;i<=2;i++){const x=-s*i*.24*(1+Math.abs(s)),z=c*i*.2,l=.19+.16*Math.abs(c);f.arrows(x-c*l,z-s*l,x+c*l,z+s*l,.05,i%2?TWO:ONE,(fx.live?.55:.4)*q,{size:.09,speed:fx.live?2.6:1.1})}}
    else if(id==='shuffle')for(let i=0;i<6;i++){const p=POCKETS[i],shut=d.closed.includes(i);if(shut)continue;f.ring(p.x,p.z,.071,.0036,MINT,(.4+.14*Math.sin(t*2+i))*k,{y:RAIL_TOP+.0036})}
  }
  solids(v,fx,t,k=1){
    if(!fx||k<=.02)return;const d=fx.d,id=fx.id,none=[0,0,0,1];
    if(id==='pinball')d.p.forEach((p,i)=>{const h=this.hot[i],s=.3+.7*k,c=POST_C[i].map(q=>(q/255)**3.4*(fx.posts[i]?.45:1)*(.95+h*2.4));v.thing('post',()=>v.build(post),p.x,0,p.z,none,[s*(1+h*.12),s*(1-h*.14),s*(1+h*.12)]);v.thing('postcap',()=>v.build(postCap),p.x,0,p.z,none,[s*(1+h*.12),s*(1-h*.14),s*(1+h*.12)],{uTint:[...c,1]});v.sprites.add(p.x,.056,p.z,.05+h*.05,c[0],c[1],c[2],.5+h*.5,1)});
    else if(id==='layout')for(const b of d.b)v.thing('block',()=>v.build(block),b.x,-.0005-(1-k)*.05,b.z,none,[b.hx*2,1,b.hz*2]);
    else if(id==='planet'){const y=.1+Math.sin(t*1.3)*.008,s=.3+.7*k;v.thing('moon',()=>v.build(moon),d.x,y,d.z,Q.euler(.35,t*.5,.2),s);v.sprites.add(d.x,y,d.z,.12,.32,.36,.6,.5,1)}
    else if(id==='shuffle')for(const i of d.closed){const p=POCKETS[i],drop=(1-smooth(0,1,k))*.16;v.thing(p.side?'plugS':'plugC',()=>v.build(bumper(p)),p.mx+p.ax*(p.side?.004:.012),drop,p.mz+p.az*(p.side?.004:.012),Q.axis(0,1,0,Math.atan2(p.ax,p.az)))}
    else if(id==='train'){
      const z=fx.train,edge=HZ+.02,out=clamp((Math.abs(z)-edge)/.16,0,1);if(fx.trainOn&&Math.abs(z)<HZ+.2){const y=-.13*out*out,tilt=-Math.sign(z)*out*.62*-1;v.thing('train',()=>v.build(train),0,y+Math.abs(Math.sin(z*95))*.0012,z,Q.axis(1,0,0,tilt*(z<0?1:1)));if(out<.3){v.sprites.add(0,.0375,z+.1,.05,1,.85,.5,.5,1);for(let i=0;i<4;i++){const a=(t*1.6+i/4)%1;v.sprites.add(Math.sin(i*4+t)*.006,.09+a*.1,z+.07-a*.12,.01+a*.022,.62,.64,.68,.4*(1-a),0)}}}
      const warn=!fx.live||fx.train<TRAIN.end-.2,on=Math.floor(t*2.6)%2;for(const s of [-1,1]){const x=s*.125,zz=s*(HZ+.103),turn=s<0?none:Q.axis(0,1,0,Math.PI);v.thing('signal',()=>v.build(signal),x,RAIL_TOP,zz,turn);for(let j=0;j<2;j++){const lit=warn&&(on===j),q=(j-.5)*.022*(s<0?1:-1),zf=zz+(s<0?.0055:-.0055);v.thing('bulb',()=>v.build(bulb),x+q,RAIL_TOP+.0565,zf,none,1,{uTint:lit?[1.6,1.6,1.6,1]:[.12,.05,.05,1]});if(lit)v.sprites.add(x+q,RAIL_TOP+.0565,zf,.035,1,.12,.1,.9*k,1)}}
    }
  }
}
