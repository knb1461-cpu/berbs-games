// Two jokes that hide in the replays of China Mode: the equipment panel of a lost shoe, and what a scanner has to say about the table.
// Both only look at the replay. They open like any other question on the screen.
import {h} from '../dom.js';
import {button} from '../ui.js';
import {canvas,TEXT} from '../paint.js';
import {Q,clamp,ease,part} from '../math.js';
import {POCKETS,HX,HZ} from '../table.js';
import {EX,EZ} from '../model.js';
import {MOVING,STILL} from '../physics.js';
import {Pen} from '../minis.js';
import {cam} from './act.js';

// ── 28: the shoe ──
const STUDIO={exposure:1.12,up:[.5,.52,.58],down:[.2,.18,.2],env:.7,key:{d:[.35,1,.7],c:[1.05,1,.9]},power:0,even:0,fog:[0,0,0,0]};
export function equipment(app,show,loose){
  const v=app.view,g=show.g;g.hide();const pic=v.photo(600,450,cam([.03,.15,.36],[.026,.043,0],.43),{paper:[.027,.05,.11],solid:()=>{v.fill(v.vp,v.eye,false,STUDIO);g.lay(0,0,0,0,Q.mul(Q.axis(0,1,0,-.5),Q.axis(0,0,1,.24)));g.draw(v);g.hide()}});pic.className='pic28';
  const bar=(name,n,k,hot)=>h('div',{class:'stat'},h('span',{},name),h('div',{class:'bar'},h('i',{css:`width:${k*100}%`+(hot?';background:var(--hot)':'')})),h('b',{},n)),note=h('p',{class:'small',role:'status'},loose?'Found on the right foot. That explains a lot.':'The right shoe is still at work.');
  const wear=button('Equip',e=>{app.sound.play('no');note.textContent='You are already wearing two shoes.';wear.disabled=true;pic.classList.remove('nope');void pic.offsetWidth;pic.classList.add('nope');const f=app.ui.modal.querySelector('.end button');f&&f.focus({preventScroll:true})});
  return app.ui.ask({title:'Equipment',cls:'wide',body:h('div',{class:'equip'},h('div',{class:'slot'},pic),h('div',{class:'stats'},h('p',{class:'gear'},'Left shoe • Grip 0 • Speed 99.'),bar('Grip',0,0),bar('Speed',99,.99,true),bar('Pair','½',.5),note,wear)),buttons:[['Put it back',true,'main']]});
}

// ── 29: the scanner ──
const W=960,H=540,INK='#cfe8ff',HOT='#ff9a66',DEEP='#0c2f5e';
// paws: every print so far. The picture is the replay itself, seen from above.
export function catScan(app,show,paws){
  const v=app.view,T=innerWidth<640?1.5:1,eye=cam([0,4.2,0],[0,0,0],.556,[0,0,-1]),o=show.scene(eye);show.plain=true;const pic=v.photo(W,H,eye,{...o,frame:null,noLamp:true,alone:true,keep:true,paper:[.05,.18,.36]}),at=(x,z,y=.03)=>{const p=v.spot(x,y,z);return [p[0]/v.w*W,p[1]/v.h*H]};show.plain=false;
  const s=o.sim,balls=[];for(let i=1;i<16;i++)if(s.on(i)&&(s.state[i]===STILL||s.state[i]===MOVING))balls.push([s.x[i],s.z[i]]);const on=paws.filter(p=>p.y>.02),claws=on[on.length-1]||paws[paws.length-1],cat=show.g.tigerOn&&show.g.cat.spot,dir=show.act.dir,g=show.g;
  const spots={hole:at(POCKETS[0].x,POCKETS[0].z),toy:balls.length?at(...balls.reduce((a,b)=>b[0]<a[0]?b:a)):null,cat:cat?at((g.at[0]||0)+cat[0]*(g.dir||1),(g.at[2]||0)+cat[2]*(g.dir||1),.25):null,claw:at(claws.x,claws.z,claws.y)},marks=paws.map(p=>[...at(p.x,p.z,p.y),p.y>.02]),corners=[at(-EX,-EZ,.043),at(EX,EZ,.043)],nose=[at(-HX,-HZ),at(HX,HZ)],holes=POCKETS.map(o=>at(o.x,o.z));g.hide();
  // the photograph becomes a blueprint
  const base=canvas(W,H),b=base.getContext('2d');b.filter='grayscale(1) brightness(1.75) contrast(1.15)';b.drawImage(pic,0,0,W,H);b.filter='none';b.globalCompositeOperation='multiply';b.fillStyle='#5b9ceb';b.fillRect(0,0,W,H);b.globalCompositeOperation='screen';b.fillStyle=DEEP;b.fillRect(0,0,W,H);b.globalCompositeOperation='source-over';b.strokeStyle='rgba(170,215,255,.13)';b.lineWidth=1;b.beginPath();for(let i=0;i<=W;i+=30){b.moveTo(i+.5,0);b.lineTo(i+.5,H)}for(let i=0;i<=H;i+=30){b.moveTo(0,i+.5);b.lineTo(W,i+.5)}b.stroke();
  const el=canvas(W,H),pen=new Pen(el.getContext('2d'));el.className='scan';el.setAttribute('role','img');el.setAttribute('aria-label','A blueprint of the pool table. Diagnosis: one very large scratching post.');
  const note=(p,t,when,[x,y],to,l1,l2,left)=>{if(!to)return;const u=ease.out(part(when,when+.35,t));if(u<=0)return;const e=[x+(left?8:-8),y-6];p.line([e,[e[0]+(to[0]-e[0])*u,e[1]+(to[1]-e[1])*u]],1.6,INK);if(u>=1)p.disc(...to,4.5,HOT);p.fade(u,()=>{p.text(l1,x,y,T>1?36:28,'#fff',{align:left?'right':'left'});if(T===1)p.text(l2,x,y+23,18,INK,{font:TEXT,align:left?'right':'left'})})};
  const draw=t=>{
    const p=pen,g2=p.g,line=-20+(H+40)*part(.15,1.75,t);g2.clearRect(0,0,W,H);g2.drawImage(base,0,0);const [a,c]=corners,done=y=>line>y;
    p.g.setLineDash([2400*part(0,.9,t),4000]);p.frame(a[0],a[1],c[0]-a[0],c[1]-a[1],3,INK,14);p.g.setLineDash([]);if(done(nose[1][1]))p.frame(nose[0][0],nose[0][1],nose[1][0]-nose[0][0],nose[1][1]-nose[0][1],1.4,INK,3);for(const m of holes)if(done(m[1])){p.disc(m[0],m[1],15,DEEP);p.ring(m[0],m[1],15,2.4,INK)}
    marks.forEach(([x,y,high])=>{if(!done(y))return;p.at(x,y,0,high?1.35:1,()=>{p.disc(-1,0,6.4,HOT,7.2);for(const [i,j,r] of [[7.5,-6,3],[10.4,-2,3.1],[10.4,2.500,3.1],[7.500,6.400,3]])p.disc(i*dir-1,j*dir,r,HOT)});if(high)p.at(x,y,.25,1,()=>{for(let i=0;i<3;i++)p.line([[-12+i*12,-26],[-6+i*12,-15]],2.600,'#fff')})});
    note(p,t,.75,[138,176],spots.hole,'6 HOLES','to hide toys in',true);note(p,t,1.150,[138,292],spots.toy,`${balls.length} TOYS`,'very round',true);note(p,t,1.250,[822,206],spots.cat,'1 CAT','indoor',false);note(p,t,1.600,[822,336],spots.claw,'SCRATCHES','fresh today',false);
    const d=part(1.700,2.100,t);if(d>0){const y=c[1]+22;p.fade(d,()=>{p.line([[a[0],y],[c[0],y]],1.600,INK);for(const x of [a[0],c[0]])p.line([[x,y-8],[x,y+8]],1.600,INK);p.box(W/2-165*T,y-11,330*T,22*T,DEEP);p.text('2.85 m of scratching surface',W/2,y+7*T,20*T,INK,{font:TEXT})})}
    p.text('Patient: pool table, green',30,46,21*(T>1?1.35:1),INK,{font:TEXT,align:'left'});p.text('Complaint: itches in the evening',W-30,46,21*(T>1?1.35:1),INK,{font:TEXT,align:'right'});
    if(line>-10&&line<H+10){p.box(0,line-1.500,W,3,'#7fe3c4');const l=g2.createLinearGradient(0,line-70,0,line);l.addColorStop(0,'rgba(127,227,196,0)');l.addColorStop(1,'rgba(127,227,196,.34)');g2.fillStyle=l;g2.fillRect(0,line-70,W,70)}
    const e=part(2.200,2.420,t);if(e>0)p.at(W/2,H-29,0,1+.25*(1-ease.out(e)),()=>p.fade(clamp(e*2,0,1),()=>{p.box(-W/2+24,-24,W-48,48,INK,6);p.text('DIAGNOSIS: 1 VERY LARGE SCRATCHING POST',0,T>1?15:11,T>1?42:31,DEEP)}));
  };
  if(app.data.settings.motion){const t0=performance.now();let beep=false;const step=()=>{const t=(performance.now()-t0)/1000;if(t>.4&&!el.isConnected)return;draw(t);if(t>2.200&&!beep){beep=true;app.sound.play('stamp')}if(t<2.600)requestAnimationFrame(step)};step()}else draw(9);
  return app.ui.ask({title:'Cat scan',cls:'wide',body:h('div',{class:'scanbox'},el,h('p',{},'The scanner is sure: this table is a very large scratching post.')),buttons:[['Thank you, doctor',true,'main']]});
}
