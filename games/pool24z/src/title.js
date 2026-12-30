// The title: the real table in the room you use, balls that turn slowly, and your cue, whose tip follows the menu.
import {TAU,Q,clamp,mix,sub,unit,smooth,deg} from './math.js';
import {R,HEAD,FOOT} from './table.js';
import {FLAP,FLOOR,EZ} from './model.js';
import {h} from './dom.js';

const BALLS=[[8,.44,.3],[1,.56,.2],[9,.3,.23],[3,.62,.36],[12,.18,.36],[2,.72,.12],[15,.2,.05],[5,.46,.03],[10,.78,.3],[6,.34,-.16],[14,-.02,.2],[7,.62,-.14],[11,.04,-.22],[4,-.3,.02],[13,-.24,.32]];
const BOARD=['LUCKY CUES','HOT SOUP','BAD PUNS'],WORD='CHALK';

export class Title{
  constructor(app){
    this.app=app;const p=app.play;p.films=[];p.after=null;p.sim.fx=null;p.lay([{id:0,x:.12,z:.5},...BALLS.map(([id,x,z])=>({id,x,z}))],24);p.phase='off';p.alpha=0;this.t=0;this.at=null;this.tip=null;this.flap=0;this.flapT=-9;this.opened=0;this.coin=-1;this.taps=0;this.back=0;this.letters='';this.wide=0;this.turns=BALLS.map((_,i)=>.22+(i*37%11)*.022);
  }
  leave(){this.app.view.flap=0}
  // Which button the cue points at
  point(id){this.want=id}
  update(dt){
    this.t+=dt;const s=this.app.play.sim;BALLS.forEach(([id],i)=>{const q=[...s.q.subarray(id*4,id*4+4)];s.q.set(Q.mul(Q.axis(0,1,0,dt*this.turns[i]*(i%2?1:-1)),q),id*4)});
    this.flap=mix(this.flap,this.t-this.flapT<(this.coin>=0?5.5:1)?1:0,1-Math.exp(-9*dt));this.app.view.flap=this.flap;if(this.coin>=0){this.coin+=dt;if(this.coin>7)this.coin=-1}this.runClock(dt);
  }
  goal(){
    const c=this.app.cam,tall=c.h>c.w*1.05,sway=this.app.cam.motion?Math.sin(this.t*.13)*.05:0;if(tall)return {t:[.1,-.02,.1],yaw:.62+sway,pitch:.5,dist:3.3,fov:deg(46),area:[0,0,0,0],sy:.42};
    return {t:[.26,-.06,.12],yaw:.62+sway,pitch:.36+sway*.2,dist:2.36,fov:deg(41),area:[0,0,0,0],sx:.34*clamp(c.aspect-.4,0,1.2)}
  }
  speed(){return 2.2}
  hud=null;
  // The cue in the front of the picture: tip beside the menu item, bumper past the lower right corner
  cue(dt){
    const v=this.app.view,ui=this.app.ui,box=ui.name==='home'&&this.want?ui.screen.querySelector(`[data-id="${this.want}"]`):null;if(innerWidth<760||!box)return null;for(const b of ui.screen.querySelectorAll('.item'))b.classList.toggle('at',b===box);
    const r=box.getBoundingClientRect(),to=[Math.min(r.right+26,innerWidth*.45),r.top+r.height/2],k=1-Math.exp(-9*dt);this.tip=this.tip?[mix(this.tip[0],to[0],k),mix(this.tip[1],to[1],k)]:to;
    const at=(x,y,d)=>{const [o,q]=v.ray(x,y);return [o[0]+q[0]*d,o[1]+q[1]*d,o[2]+q[2]*d]},breath=this.app.cam.motion?Math.sin(this.t*1.6)*4:0,a=at(this.tip[0]+breath,this.tip[1],1.12),b=at(innerWidth*.86,innerHeight*1.24,.78),d=unit(sub(a,b));return {id:this.app.gear.cue,x:a[0],y:a[1],z:a[2],dx:d[0],dy:d[1],dz:d[2],alpha:1,lit:.35,roll:.3};
  }
  scene(dt){const p=this.app.play,c=this.cue(dt);return {sim:p.sim,at:(i,o)=>p.tick.at(i,o),cues:c?[c]:[],solid:v=>this.solid(v)}}
  // Secret 02: a coin that is too big for the flap
  solid(v){
    const t=this.coin;if(t<0)return;const y0=FLAP[1],z0=EZ-.02,rad=.052,half=s=>m=>{m.use('#d9a441',{r:.3,m:1});const n=12,o=[];for(let i=0;i<=n;i++){const a=-Math.PI/2+i/n*Math.PI;o.push([Math.cos(a)*rad*s,Math.sin(a)*rad])}m.turn(Math.PI/2,0,0);m.slab(o,-.003,.003,.0012,{bottom:true});m.use('#f3cf7c',{r:.35,m:1});m.slab(o.map(([x,z])=>[x*.72,z*.72]),-.0042,.0042,.0008,{bottom:true})};
    let x=FLAP[0],y=y0,z=z0-.03,fold=0,roll=0,tilt=0;if(t<.5){z=mix(z0-.12,z0-.012,smooth(0,.5,t))}else if(t<1.7){z=z0-.012+Math.sin(t*46)*.004*(1-smooth(1.3,1.7,t));roll=Math.sin(t*38)*.1}else if(t<2.4){z=z0-.012;fold=smooth(1.7,2.3,t)*1.42}else if(t<2.9){fold=1.42;z=mix(z0-.012,z0+.09,smooth(2.4,2.9,t))}
    else{const q=t-2.9,g=y0-4.9*q*q,low=FLOOR+rad;fold=1.42*(1-smooth(.35,.6,q));z=z0+.09+Math.min(q,1.6)*.24;y=Math.max(low,g);if(g<low){const u=q-.36;y=low+Math.abs(Math.sin(u*9))*.12*Math.exp(-u*3.4)}roll=-q*3;x+=q*.05;if(t>5.4)tilt=smooth(5.4,5.9,t)*1.5,y=mix(y,FLOOR+.006,smooth(5.4,5.9,t))}
    const q=Q.mul(Q.axis(1,0,0,tilt),Q.axis(0,1,0,Math.PI/2*smooth(2.95,3.3,t)));for(const s of [-1,1])v.thing('coin'+s,()=>v.build(half(s)),x,y,z,Q.mul(q,Q.mul(Q.axis(0,1,0,s*fold),Q.axis(0,0,1,fold>.01?0:roll))));
  }
  down(p){
    const v=this.app.view,f=v.spot(FLAP[0],FLAP[1],FLAP[2]),r=Math.max(34,v.w*.026);this.grab=null;if(Math.hypot(f[0]-p.x,f[1]-p.y)<r){this.openFlap();return}
  }
  hover(p){const v=this.app.view,f=v.spot(FLAP[0],FLAP[1],FLAP[2]);this.app.canvas.style.cursor=Math.hypot(f[0]-p.x,f[1]-p.y)<Math.max(34,v.w*.026)?'pointer':''}
  openFlap(){if(this.t-this.flapT<.7||this.coin>=0)return;this.flapT=this.t;this.opened++;this.app.sound.play('clunk',{k:.5,say:'The flap of the ball return opens'});if(this.opened>=2){this.opened=0;this.coin=0;const s=this.app.sound;setTimeout(()=>s.play('clunk'),480);setTimeout(()=>s.play('creak'),1750);setTimeout(()=>s.play('coin'),3300);this.app.found(2,{wait:2.6})}}

  // ── sign, clock and chalkboard ──
  lobby(){
    const sign=this.sign=h('div',{class:'sign'},'Open late');this.clockEl=h('div',{class:'clock',html:'<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="46" fill="#0b1326" stroke="#c9993f" stroke-width="5"/>'+Array.from({length:12},(_,i)=>`<path d="M0-38V-32" stroke="#f4ecd8" stroke-width="3" transform="rotate(${i*30})"/>`).join('')+'<path class="hh" d="M0 5V-22" stroke="#f4ecd8" stroke-width="5" stroke-linecap="round"/><path class="mm" d="M0 8V-32" stroke="#f4ecd8" stroke-width="3.4" stroke-linecap="round"/><path class="ss" d="M0 12V-35" stroke="#7fe3c4" stroke-width="1.6"/><circle r="3.4" fill="#c9993f"/></svg>'});
    const board=h('div',{class:'board',role:'group','aria-label':'Chalkboard in the lobby. Today: lucky cues, hot soup, bad puns.'},BOARD.map(l=>h('div',{},[...l].map(c=>c===' '?h('i',{class:'sp'}):h('button',{type:'button',tabindex:'-1',onclick:e=>this.letter(c,e.currentTarget)},c)))));return h('div',{class:'lobby'},board,h('div',{css:'display:grid;gap:.6rem;justify-items:center'},this.clockEl,sign));
  }
  runClock(dt){
    if(!this.clockEl||!this.clockEl.isConnected)return;if(this.back>0){this.back-=dt;this.spun=(this.spun||0)-dt*(this.back>1?5200:5200*Math.max(0,this.back))}else if(this.spun){this.spun=Math.abs(this.spun)<20?0:this.spun*Math.exp(-2.2*dt)}
    const d=new Date(),s=(d.getHours()%12)*3600+d.getMinutes()*60+d.getSeconds()+(this.spun||0),set=(c,a)=>{const e=this.clockEl.querySelector(c);e.setAttribute('transform',`rotate(${(a*360).toFixed(1)})`)};set('.hh',s/43200%1);set('.mm',s/3600%1);set('.ss',s/60%1);
  }
  moon(e){
    const b=e.currentTarget;b.classList.add('tap');setTimeout(()=>b.classList.remove('tap'),130);this.app.sound.play('bell',{f:660+this.taps*70,k:.4});if(++this.taps>=8){this.taps=0;this.nightShift();this.app.found(1)}
  }
  nightShift(){this.back=6;const s=this.sign;if(!s)return;s.classList.add('flip');setTimeout(()=>{s.innerHTML='Open till<br>yesterday';s.classList.remove('flip')},340);setTimeout(()=>{if(s.isConnected){s.classList.add('flip');setTimeout(()=>{s.textContent='Open late';s.classList.remove('flip')},340)}},9000)}
  letter(c,el){this.app.sound.play('tap');el.classList.add('on');this.spell(c.toLowerCase());setTimeout(()=>el.classList.remove('on'),900)}
  spell(k){this.letters=(this.letters+k).slice(-5);if(this.letters.toUpperCase()===WORD){this.letters='';this.receipt();this.app.found(3,{wait:1.7});return true}return false}
  // Secret 03: the chalkboard has a printer
  receipt(){
    const box=this.app.ui.screen.querySelector('.lobby'),s=this.app.sound;s.play('print');setTimeout(()=>s.play('print'),520);setTimeout(()=>s.play('print'),1040);if(!box)return;for(const e of box.querySelectorAll('.receipt'))e.remove();const row=(a,b)=>h('p',{},h('span',{},a),h('b',{},b));
    const r=h('div',{class:'receipt',role:'img','aria-label':'A receipt: one cube of chalk, free. Chalk handling, 400 percent.'},h('div',{},h('h4',{},'Pool Hall 24'),row('1 cube of chalk','FREE'),row('Chalk handling, 400%','0.00'),row('Total','0.00'),h('small',{},'Not valid for real chalk.'),h('i',{})));box.append(r);setTimeout(()=>{r.classList.add('torn');s.play('rip',{k:.4})},9000);setTimeout(()=>r.remove(),9900);
  }
  typed(k){return k.length===1&&/[a-z]/.test(k)&&this.app.ui.name==='home'?(this.spell(k),false):false}
  // Secret 06: somebody is behind the padlock
  lock(e){const b=e.currentTarget;b.classList.remove('knock');void b.offsetWidth;b.classList.add('knock');this.app.sound.play('knock');this.locks=(this.locks||0)+1;if(this.locks>=3){this.locks=0;this.peek(b);this.app.found(6,{wait:2.5})}}
  peek(b){
    const tile=b.closest('.tile'),s=this.app.sound;for(const t of [220,640,1060])setTimeout(()=>s.play('knock'),t);setTimeout(()=>s.play('paper',{say:'A note slides out'}),1500);if(!tile)return;for(const e of tile.querySelectorAll('.peek'))e.remove();
    const p=h('div',{class:'peek','aria-hidden':'true'},h('span',{class:'note'},'still buffering.'),h('i',{class:'c1'}),h('i',{class:'c2'}));tile.append(p);tile.scrollIntoView({block:'nearest'});setTimeout(()=>p.remove(),11000);
  }
}
export {TAU,R,HEAD,FOOT};
