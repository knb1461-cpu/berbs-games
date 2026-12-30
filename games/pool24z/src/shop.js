// The Shop and the Locker are one counter. The real table shows what you picked: balls, cue, cloth and room in any mix, before you
// pay. The Locker shows only what is yours, and keeps three named sets.
import {ITEMS} from './data.js';
import {Q,clamp,mix,deg,wrap} from './math.js';
import {R} from './table.js';
import {h,icon} from './dom.js';
import {coins,button,fmt} from './ui.js';
import {item} from './save.js';
import {MINT} from './play.js';
import {roller} from './minis.js';
import {Visit} from './visit.js';

const TABS=[['balls','Balls','balls'],['cues','Cues','cue'],['cloth','Cloth','cloth'],['rooms','Rooms','room']],SPOT={balls:'balls',cues:'cue',cloth:'cloth',rooms:'room'},PAPER=[.075,.115,.215];
// Where the balls lie for each shelf. They roll there when the shelf changes.
const SHOW=[[1,-.17,.13],[2,-.085,.145],[3,0,.15],[4,.085,.145],[5,.17,.13],[6,-.215,.045],[7,-.13,.055],[8,-.044,.062],[0,.044,.062],[9,.13,.055],[10,.215,.045],[11,-.17,-.035],[12,-.085,-.024],[13,0,-.02],[14,.085,-.024],[15,.17,-.035]],
  GAME=[[0,-.62,.12],[1,.3,.02],[9,.42,-.2],[2,.62,.3],[10,.75,-.05],[3,-.2,-.35],[8,.55,.05],[11,-.05,.28],[4,.95,.22],[12,1.02,-.32],[5,.12,-.42],[13,-.95,-.3],[6,-1.02,.35],[14,-.38,.42],[7,.32,.45],[15,-.42,-.12]],
  CLOSE={all:null,tip:[.035,.17],inlay:[.91,.42],wrap:[1.12,.42]};

export class Shop{
  constructor(app,where){
    this.app=app;this.where=where;this.tab='balls';this.try={...app.gear};this.t=0;this.yaw=0;this.pitch=0;this.zoom=1;this.close='all';this.tilt=0;this.turn=0;this.held=null;this.seen=new Set();this.pics=new Map();this.jobs=[];this.level=null;this.straight=0;
    const p=app.play;p.films=[];p.after=null;p.sim.fx=null;p.lay(SHOW.map(([id,x,z])=>({id,x,z})),5,{face:true});p.phase='off';p.alpha=0;this.base=Array.from({length:16},(_,i)=>[...p.sim.q.subarray(i*4,i*4+4)]);this.pose={m:[0,.012,-.27],q:[0,0,0,1]};
  }
  get mine(){return this.where==='locker'}
  get kind(){return this.tab}
  leave(){this.app.canvas.style.cursor=''}
  open(){this.draw(true)}

  // ── the counter ──
  goods(k=this.tab){const s=this.app.save;return ITEMS[k].filter(i=>!this.mine||s.owns(k,i.id))}
  draw(fresh=false){
    const a=this.app,s=a.save,d=s.data,ui=a.ui,was=document.activeElement&&document.activeElement.dataset?document.activeElement.dataset.k:null,old=ui.screen.querySelector('.goods'),top=old&&!fresh?old.scrollTop:0,tab=(id,text)=>h('button',{type:'button',role:'tab',data:{k:'t-'+id},'aria-selected':String(this.tab===id),class:this.tab===id?'on':'',onclick:()=>this.shelf(id)},text);
    const go=where=>()=>{if(this.where===where)return;this.where=where;a.sound.play('click');if(where==='shop'&&this.tab==='sets')this.tab='balls';if(where==='locker'){for(const [k,,g] of TABS)if(!s.owns(k,this.try[g]))this.try[g]=a.gear[g];this.show(true)}else this.draw(true)};
    ui.show('shop',[ui.head('',()=>a.leaveTo('home'),h('div',{class:'right'},coins(d.coins))),
      h('aside',{class:'shelf'},h('div',{class:'tabs',role:'tablist','aria-label':'Shelves'},TABS.map(([id,t])=>tab(id,t)),this.mine?tab('sets','Sets'):null),this.tab==='sets'?this.sets():[h('div',{class:'goods scroll '+this.tab,role:'tabpanel'},this.goods().map(i=>this.tile(i)),this.tab==='cloth'?h('div',{class:'tray'+(this.rolled?' open':'')},h('div',{html:this.rolled?roller():''}),h('span',{},this.rolled?'Six coats. No break.':'')):null),this.about()]),
      h('div',{class:'under'},this.tools(),this.mix())],{back:()=>a.leaveTo('home'),focus:false});
    const title=ui.screen.querySelector('header h2');title.replaceChildren(h('div',{class:'seg'},[['shop','Shop'],['locker','Locker']].map(([w,t])=>h('button',{type:'button',data:{k:'w-'+w},class:this.where===w?'on':'','aria-pressed':String(this.where===w),onclick:go(w)},t))));
    const box=ui.screen.querySelector('.goods');if(box)box.scrollTop=top;if(this.rolled&&!this.slid){this.slid=true;const t=ui.screen.querySelector('.tray');t.classList.remove('open');void t.offsetWidth;t.classList.add('open');setTimeout(()=>t.isConnected&&t.scrollIntoView({block:'nearest'}),720)}const f=was&&ui.screen.querySelector(`[data-k="${was}"]`)||(ui.byKeys?ui.screen.querySelector('[data-k^="i-"].at,[data-k^="t-"].on'):null);if(f)f.focus({preventScroll:!fresh});a.layout();
  }
  shelf(id){if(this.tab===id)return;this.tab=id;this.close='all';this.tilt=this.turn=this.yaw=this.pitch=0;this.zoom=1;this.level=null;this.app.sound.play('move');this.draw(true)}
  state(k,i){const s=this.app.save;return s.data.gear[SPOT[k]]===i.id?'on':s.owns(k,i.id)?'own':i.price===undefined?'earn':'sale'}
  tile(i){
    const k=this.tab,at=this.try[SPOT[k]]===i.id,st=this.state(k,i),d=this.app.save.data,pin=d.pin===k+':'+i.id;
    return h('button',{type:'button',class:'good'+(at?' at':''),data:{k:'i-'+i.id},'aria-pressed':String(at),onclick:()=>this.pick(i)},this.picture(k,i),h('b',{},i.name),h('span',{class:'st '+st},st==='on'?[icon('check'),'In use']:st==='own'?'Yours':st==='earn'?[icon('lock'),'Earned']:coins(i.price),pin?icon('pin'):null));
  }
  // Pictures of balls and cues are taken from the real thing, one for each frame
  picture(k,i){
    if(k==='cloth')return h('div',{class:'pic felt',css:'background-color:'+i.color});if(k==='rooms')return h('div',{class:'pic',css:`background-image:url(parts/${i.id}.jpg)`});
    const key=k+i.id,c=this.pics.get(key),box=h('div',{class:'pic'});if(c)box.append(c);else if(!this.jobs.some(j=>j.key===key))this.jobs.push({key,k,id:i.id});box.dataset.pic=key;return box;
  }
  shoot(job){
    const v=this.app.view,p=this.app.play,w=264,hh=job.k==='cues'?96:132;let c;
    if(job.k==='balls'){const s=this.mini||(this.mini={state:new Uint8Array(16),r:p.sim.r,q:new Float32Array(64)}),l=[[1,-.062,.02],[8,0,-.02],[9,.062,.02],[0,.004,.052]];s.state.fill(0);for(const [id] of l){s.state[id]=1;s.q.set(Q.euler(-.32,id===9?-.3:id===1?.3:0,id===9?.25:0),id*4)}v.setBalls(job.id);c=v.photo(w,hh,{eye:[0,.17,.42],at:[0,.024,.012],up:[0,1,0],fov:.235},{sim:s,at:(i,o)=>{const q=l.find(b=>b[0]===i);o[0]=q[1];o[1]=R;o[2]=q[2]},paper:PAPER});v.setBalls(this.try.balls)}
    else c=v.photo(w,hh,{eye:[0,.3,.5],at:[0,.2,0],up:[0,1,0],fov:.225},{cues:[{id:job.id,x:-1.0,y:.13,z:0,q:Q.mul(Q.axis(0,0,1,.07),Q.axis(1,0,0,1.2)),alpha:1,lit:.6}],paper:PAPER});
    this.pics.set(job.key,c);const e=this.app.ui.screen.querySelector(`[data-pic="${job.key}"]`);if(e&&!e.childElementCount)e.append(c);
  }
  // The thing you picked: what it is, what it costs, what you can do with it
  about(){
    const a=this.app,s=a.save,d=s.data,k=this.tab,i=item(k,this.try[SPOT[k]]),st=this.state(k,i),short=i.price-d.coins,pin=d.pin===k+':'+i.id,B=(text,act,o={})=>button(text,act,{data:{k:'b-'+text.split(' ')[0]},...o});
    return h('div',{class:'about'},h('h3',{},i.name),h('p',{},i.line),h('p',{class:'small'},st==='on'?'You are using it.':st==='own'?'Yours.':st==='earn'?`Not for sale. ${i.earned}.`:short>0?`${fmt(i.price)} coins. You need ${fmt(short)} more.`:`${fmt(i.price)} coins.`),
      h('div',{class:'row'},k==='rooms'?B('Look around',()=>this.visit(),{icon:'eye'}):null,
        st==='on'?h('button',{type:'button',class:'btn',disabled:true},icon('check'),h('span',{},'Equipped')):st==='own'?B('Equip',()=>this.equip(),{class:'main'}):st==='sale'?[short>0?null:B(`Buy for ${fmt(i.price)}`,()=>this.buy(),{class:'main',icon:'shop'}),B(pin?'Unpin':'Pin',()=>{d.pin=pin?null:k+':'+i.id;s.write();a.sound.play('tap');a.say(pin?'Not pinned any more.':`Pinned. ${short>0?fmt(short)+' coins to go.':'You can buy it now.'}`);this.draw()},{icon:'pin','aria-pressed':String(pin)})]:null));
  }
  tools(){
    if(this.tab!=='cues')return null;const c=[['all','Whole cue'],['tip','Tip'],['inlay','Inlay'],['wrap','Wrap']],r=(ic,text,n)=>h('button',{type:'button',class:'round small','aria-label':text,title:text,data:{k:'r'+n},onclick:()=>{this.close='all';this.tilt=wrap(this.tilt+n*deg(15));this.app.sound.play('move');this.draw()}},icon(ic));
    return h('div',{class:'row'},h('div',{class:'seg',role:'group','aria-label':'Look at'},c.map(([id,t])=>h('button',{type:'button',data:{k:'c-'+id},class:this.close===id?'on':'','aria-pressed':String(this.close===id),onclick:()=>{this.close=id;this.tilt=this.turn=0;this.app.sound.play('move');this.draw()}},t))),r('undo','Tilt to the left',1),r('redo','Tilt to the right',-1));
  }
  // What you are trying on right now, as one line
  mix(){
    const a=this.app,g=a.gear,t=this.try,diff=TABS.filter(([k,,s])=>g[s]!==t[s]);if(!diff.length)return h('p',{class:'mixing'},'Try things in any mix. Nothing is bought until you say so.');const all=diff.every(([k,,s])=>a.save.owns(k,t[s]));
    return h('div',{class:'mixing'},h('span',{},'Trying: '+diff.map(([k,,s])=>item(k,t[s]).name).join(', ')),h('button',{type:'button',class:'btn',data:{k:'mine'},onclick:()=>{this.try={...a.gear};a.sound.play('back');this.show()}},'Back to mine'),all&&diff.length>1?h('button',{type:'button',class:'btn main',data:{k:'all'},onclick:()=>{for(const [k,,s] of diff)a.save.equip(k,t[s]);a.sound.play('good');a.say('Equipped.','good',2);this.draw()}},'Equip all'):null);
  }
  async show(fresh=false){this.draw(fresh);const a=this.app,want={...this.try};const ok=await a.dress(want,{thin:true});if(!ok&&a.stage===this&&this.try.room===want.room){this.try.room=a.worn.room;this.draw()}}
  pick(i){
    const k=this.tab;this.app.sound.play('click');this.try[SPOT[k]]=i.id;if(k==='cloth'){this.seen.add(i.id);if(this.seen.size===6&&!this.rolled){this.rolled=true;this.app.sound.play('creak');this.app.found(5,{wait:.9})}}this.show();
  }
  equip(){const a=this.app,k=this.tab;if(a.save.equip(k,this.try[SPOT[k]])){a.sound.play('good');a.say(`${item(k,this.try[SPOT[k]]).name}: equipped.`,'good',2);this.draw()}}
  async buy(){
    const a=this.app,s=a.save,k=this.tab,i=item(k,this.try[SPOT[k]]);if(this.busy)return;this.busy=true;
    const ok=await a.ui.ask({title:`Buy ${i.name}?`,text:`${fmt(i.price)} coins. You have ${fmt(s.data.coins)}, so ${fmt(s.data.coins-i.price)} are left.`,buttons:[['Buy',true,'main'],['Not now',false]]});this.busy=false;if(!ok)return;const r=s.buy(k,i.id);
    if(r==='ok'){a.sound.play('cash');a.say(`${i.name} is yours.`,'good')}else{a.sound.play('no');a.say(r==='owned'?'You already have it.':r==='poor'?'Not enough coins.':'That is not for sale.','foul')}this.draw();const e=a.ui.screen.querySelector('[data-k="b-Equip"]');if(e&&a.ui.byKeys)e.focus();
  }
  visit(){const a=this.app;a.sound.play('click');a.enter(()=>new Visit(a,this));a.stage.open()}
  // Back from a look around
  again(){const a=this.app;a.enter(this);this.draw()}
  // Three sets with names
  sets(){
    const a=this.app,s=a.save;return h('div',{class:'goods scroll sets',role:'tabpanel'},h('p',{class:'small'},'Keep three complete sets: balls, cue, cloth and room.'),s.data.sets.map((l,n)=>h('div',{class:'set'},h('input',{type:'text',maxlength:18,value:l.name,data:{k:'n'+n},'aria-label':'Name of set '+(n+1),onchange:e=>{l.name=e.target.value.trim().slice(0,18)||'Loadout '+(n+1);e.target.value=l.name;s.write()}}),
      h('p',{class:'small'},l.gear?TABS.map(([k,,g])=>item(k,l.gear[g]).name).join(' · '):'Empty'),h('div',{class:'row'},button(l.gear?'Replace':'Keep what I use',()=>{s.storeSet(n);a.sound.play('tap');a.say(`${l.name}: saved.`,'good',2);this.draw()},{data:{k:'s'+n}}),l.gear?button('Use this set',()=>{if(s.wearSet(n)){this.try={...a.gear};a.sound.play('good');this.show()}},{class:'main',data:{k:'g'+n}}):null))));
  }

  // ── the table behind it ──
  area(){const s=this.app.ui.screen,e=s.querySelector('.shelf'),b=s.querySelector('.under'),r=e&&e.getBoundingClientRect(),u=b&&b.getBoundingClientRect();if(!r||!r.width)return [0,0,0,0];const low=r.top>innerHeight*.3;return low?[0,54,0,innerHeight-r.top]:[0,54,innerWidth-r.left,u&&this.tab!=='rooms'?innerHeight-u.top:0]}
  update(dt){
    this.t+=dt;if(this.jobs.length)this.shoot(this.jobs.shift());const s=this.app.play.sim,list=this.tab==='balls'?SHOW:GAME,k=1-Math.exp(-4.5*dt);
    for(const [i,x,z] of list){const dx=(x-s.x[i])*k,dz=(z-s.z[i])*k,l=Math.hypot(dx,dz);if(l>1e-5){s.x[i]+=dx;s.z[i]+=dz;const q=Q.mul(Q.axis(dz,0,-dx,l/R),[...s.q.subarray(i*4,i*4+4)]);s.q.set(q,i*4);this.away=1}else if(this.tab==='balls'){const w=Q.mul(Q.axis(0,1,0,this.t*.5+i*1.1),this.base[i]);s.q.set(Q.blend([...s.q.subarray(i*4,i*4+4)],w,Math.min(1,k*1.4)),i*4)}}
    this.app.play.tick.sync();this.poseCue(dt);if(!this.held&&this.app.cam.motion)this.yaw+=dt*(this.tab==='rooms'?.07:0);
    // Secret 04: a cue that stands upright for two seconds
    const straight=this.tab==='cues'&&this.mine&&Math.abs(Q.spin(this.pose.q,[1,0,0])[1])>Math.cos(deg(5));this.straight=straight?this.straight+dt:0;if(this.straight>2&&!this.level){this.level={t:0};this.app.sound.play('bubbles')}if(this.level){this.level.t+=dt;if(this.level.t>1.5&&!this.level.done){this.level.done=true;this.app.sound.play('ding');this.app.found(4,{wait:.9})}if(!straight&&this.level.t>2.5)this.level=null}
  }
  poseCue(dt){
    const p=this.pose,on=this.tab==='cues',a=Math.abs(Math.sin(this.tilt)),k=1-Math.exp(-6*dt);this.roll=(this.roll||0)+(on&&this.close!=='tip'&&this.app.cam.motion?dt*.55:0);const near=this.close!=='all',m=on?[0,mix(.34,.2,a),mix(.5,1.02,a)]:this.tab==='balls'?[.06,.0112,-.3]:[-.25,.0112,-.5];
    const q=on?Q.mul(Q.mul(Q.axis(0,1,0,this.turn+(near?0:Math.sin(this.t*.35)*.12)),Q.axis(0,0,1,this.tilt)),Q.axis(1,0,0,this.roll)):Q.mul(Q.axis(0,1,0,this.tab==='balls'?.04:.06),Q.axis(0,0,1,.0057));for(let i=0;i<3;i++)p.m[i]=mix(p.m[i],m[i],k);p.q=Q.blend(p.q,q,this.held?1-Math.exp(-20*dt):k);
  }
  along(x){const d=Q.spin(this.pose.q,[1,0,0]),p=this.pose.m;return [p[0]+d[0]*(x-.735),p[1]+d[1]*(x-.735),p[2]+d[2]*(x-.735)]}
  goal(){
    const c=this.app.cam,y=this.yaw,sway=c.motion&&!this.held?Math.sin(this.t*.21)*.1:0,z=this.zoom,P=this.pitch;
    if(this.tab==='cues'){if(this.level)return {t:this.along(0),yaw:.25,pitch:.18,dist:.42,fov:deg(30)};const q=CLOSE[this.close];if(q)return {t:this.along(q[0]),yaw:.12,pitch:.22,dist:q[1]*1.5/z,fov:deg(34)};const e=[this.along(-.06),this.along(1.53)],g=c.fit(0,.12,deg(36),[...e,...e.map(p=>[p[0],p[1]+.12,p[2]])]);g.dist=Math.max(1.1,g.dist)/z;return g}
    if(this.tab==='balls'){const g=c.fit(y+sway,clamp(.5+P,.1,1.45),deg(32),SHOW.map(b=>[b[1],R,b[2]]).flatMap(b=>[[b[0]-.03,b[1]-.02,b[2]+.02],[b[0]+.03,b[1]+.04,b[2]-.02]]),[0,0,0],1.1);g.dist/=z;return g}
    if(this.tab==='rooms')return {t:[0,.22,0],yaw:y+.3,pitch:clamp(.13+P,-.1,1.1),dist:2.5/z,fov:deg(50)};
    const g=c.fit(.3+y+sway,clamp(.52+P,.12,1.45),deg(34));g.dist/=z;return g;
  }
  speed(){return this.held?14:3.2}
  scene(){
    const p=this.app.play,v=this.app.view,d=Q.spin(this.pose.q,[1,0,0]),t=this.along(0);if(this.tab==='cloth'){const f=v.flats,g=v.guide,w=Math.max(.0022,(v.thin||0)*1.8),a=[-.62,.12],b=[.3,.02],u=[(b[0]-a[0]),(b[1]-a[1])],l=Math.hypot(...u),e=[u[0]/l,u[1]/l],c=[b[0]-e[0]*2*R,b[1]-e[1]*2*R];f.line(a[0]+e[0]*R*1.2,a[1]+e[1]*R*1.2,c[0]-e[0]*R,c[1]-e[1]*R,w,g,.85);f.ring(c[0],c[1],R,w,g,.95);f.disc(c[0],c[1],.0042,MINT,.95);f.line(b[0]+e[0]*R*1.2,b[1]+e[1]*R*1.2,b[0]+e[0]*.24,b[1]+e[1]*.24,w,g,.85)}
    return {sim:p.sim,at:(i,o)=>p.tick.at(i,o),noLamp:this.tab==='cues',cues:[{id:this.try.cue,x:t[0],y:t[1],z:t[2],q:this.pose.q,dx:-d[0],dy:-d[1],dz:-d[2],alpha:1,lit:this.tab==='cues'?.5:0}],solid:q=>this.solid(q)};
  }
  solid(v){
    const l=this.level;if(!l)return;const t=this.along(0),a=clamp(l.t*3,0,1),off=.017*Math.exp(-l.t*2.2)*Math.cos(l.t*9),q=[0,0,0,1],k=a*(2-a),b=o=>[t[0]+o[0]*k,t[1]+.0085+o[1]*k,t[2]+o[2]*k];
    v.thing('level',()=>v.build(m=>{m.use('#f0b429',{r:.35});m.box(0,-.0075,0,.075,.015,.013,{bevel:.0015});m.use('#20242b',{r:.5});for(const s of [-1,1])m.box(s*.036,-.0079,0,.005,.0158,.0138,{bevel:.001})}),...b([0,0,0]),q,k);
    v.thing('tube',()=>v.build(m=>{m.use('#b8ff7a',{r:.1,g:.8});m.in(()=>m.rod([-.02,0,0],[.02,0,0],.0044,.0044,{sides:14}),0,.0052,.0035);m.use('#16311a',{r:.6});for(const x of [-.0065,.0065])m.in(()=>m.ring(0,0,0,.0046,.0004,{sides:16,tube:5,rz:Math.PI/2}),x,.0052,.0035)}),...b([0,0,0]),q,k);
    v.thing('bubble',()=>v.build(m=>{m.use('#fdfff2',{r:.05,g:1.2});m.ball(0,0,0,.0054,.0026,.0026,{sides:12})}),...b([off,.0074,.0058]),q,k);
  }

  // ── hands ──
  down(p){this.held={x:p.x,y:p.y,yaw:this.yaw,pitch:this.pitch,tilt:this.tilt,turn:this.turn};this.app.canvas.style.cursor='grabbing'}
  drag(p){const a=this.held;if(!a)return;const x=p.x-a.x,y=p.y-a.y;if(this.tab==='cues'){if(Math.hypot(x,y)<5)return;if(this.close!=='all'){this.close='all';this.draw()}if(!a.way)a.way=Math.abs(y)>Math.abs(x)*.8?'tilt':'turn';if(a.way==='tilt')this.tilt=wrap(a.tilt-y*.0085*(a.x<this.middle()?-1:1));else this.turn=clamp(a.turn+x*.008,-1.2,1.2)}else{this.yaw=a.yaw-x*.006;this.pitch=clamp(a.pitch+y*.004,-.5,.95)}}
  middle(){const a=this.area();return a[0]+(innerWidth-a[0]-a[2])/2}
  up(){this.held=null;this.app.canvas.style.cursor=''}
  drop(){this.up()}
  hover(){this.app.canvas.style.cursor='grab'}
  wheel(dy){this.zoom=clamp(this.zoom*Math.exp(-dy*.0012),.7,2.6)}
}
