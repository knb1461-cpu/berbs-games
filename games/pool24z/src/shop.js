// The Shop and the Inventory are one counter. The real table shows what you picked, in any mix, before you pay. The Inventory shows
// only what is yours, and keeps three named sets. The rooms have a menu of their own: mapmenu.js.
import {ITEMS,KINDS} from './data.js';
import {Q,clamp,mix,deg,wrap} from './math.js';
import {R} from './table.js';
import {h,icon} from './dom.js';
import {coins,button,fmt} from './ui.js';
import {swatch} from './gear.js';
import {item} from './save.js';
import {MINT} from './play.js';
import {roller} from './minis.js';

const TABS=[['balls','Balls','balls'],['cues','Cues','cue'],['cloth','Cloth','cloth'],['tables','Frames','table'],['pockets','Pockets','pocket'],['lights','Lights','light'],['decals','Decals','decal'],['effects','Effects','effect']],SPOT=KINDS,ALL=Object.entries(KINDS),money=n=>'$'+fmt(n);
const SORT=[['std','As on the shelf'],['up','Price: low first'],['down','Price: high first'],['name','Name']],SHOWS=[['all','Everything'],['own','Yours'],['new','Not yours yet'],['can','You can pay it'],['fav','Favorites']];
const PAPER=[.075,.115,.215];
// Where the balls lie for each shelf. They roll there when the shelf changes.
const SHOW=[[1,-.17,.13],[2,-.085,.145],[3,0,.15],[4,.085,.145],[5,.17,.13],[6,-.215,.045],[7,-.13,.055],[8,-.044,.062],[0,.044,.062],[9,.13,.055],[10,.215,.045],[11,-.17,-.035],[12,-.085,-.024],[13,0,-.02],[14,.085,-.024],[15,.17,-.035]],
  GAME=[[0,-.62,.12],[1,.3,.02],[9,.42,-.2],[2,.62,.3],[10,.75,-.05],[3,-.2,-.35],[8,.55,.05],[11,-.05,.28],[4,.95,.22],[12,1.02,-.32],[5,.12,-.42],[13,-.95,-.3],[6,-1.02,.35],[14,-.38,.42],[7,.32,.45],[15,-.42,-.12]],
  CLOSE={all:null,tip:[.035,.17],inlay:[.91,.42],wrap:[1.12,.42]};

export class Shop{
  constructor(app,where){
    this.app=app;this.where=where;this.tab='balls';this.try={...app.gear};this.t=0;this.yaw=0;this.pitch=0;this.zoom=1;this.close='all';this.tilt=0;this.turn=0;this.held=null;this.seen=new Set();this.pics=new Map();this.jobs=[];this.level=null;this.straight=0;this.find={q:'',sort:'std',show:'all'};this.stay=0;this.beat=0;
    const p=app.play;p.films=[];p.after=null;p.sim.fx=null;p.lay(SHOW.map(([id,x,z])=>({id,x,z})),5,{face:true});p.phase='off';p.alpha=0;this.base=Array.from({length:16},(_,i)=>[...p.sim.q.subarray(i*4,i*4+4)]);this.pose={m:[0,.012,-.27],q:[0,0,0,1]};
  }
  get mine(){return this.where==='locker'}
  get kind(){return this.tab}
  leave(){this.app.canvas.style.cursor=''}
  open(){this.draw(true)}

  // ── the counter ──
  // What lies on the shelf: [kind, item]. Words in the search field look through all shelves at once.
  goods(k=this.tab){
    const s=this.app.save,f=this.find,q=f.q.trim().toLowerCase(),fav=this.app.more.fav.items;let l=(q?TABS.map(t=>t[0]):[k]).flatMap(n=>ITEMS[n].map(i=>[n,i])).filter(([n,i])=>!(this.mine&&!s.owns(n,i.id))&&!(i.secret&&!s.owns(n,i.id)&&q));
    if(q)l=l.filter(([n,i])=>(i.name+' '+(i.line||'')+' '+TABS.find(t=>t[0]===n)[1]).toLowerCase().includes(q));
    if(f.show!=='all')l=l.filter(([n,i])=>f.show==='fav'?fav.includes(n+':'+i.id):f.show==='own'?s.owns(n,i.id):f.show==='new'?!s.owns(n,i.id):!s.owns(n,i.id)&&i.price<=s.data.coins);
    const p=i=>i.price===undefined?1e9:i.price;if(f.sort!=='std')l=l.slice().sort(([,a],[,b])=>f.sort==='name'?a.name.localeCompare(b.name):f.sort==='up'?p(a)-p(b):p(b)-p(a));return l;
  }
  // The row above the goods: search, order, what to show
  finder(redraw=()=>this.draw()){
    const f=this.find,pick=(k,text,list)=>h('select',{'aria-label':text,title:text,data:{k:'f-'+k},onchange:e=>{f[k]=e.target.value;this.app.sound.play('tap');redraw()}},list.map(([v,t])=>h('option',{value:v,selected:f[k]===v},t)));
    return h('div',{class:'finder'},h('label',{class:'seek'},icon('search'),h('input',{type:'text',placeholder:'Search',maxlength:24,value:f.q,'aria-label':'Search',spellcheck:'false',autocomplete:'off',data:{k:'f-q'},oninput:e=>{f.q=e.target.value;clearTimeout(this.seekT);this.seekT=setTimeout(()=>this.app.stage===this&&redraw(),180)}})),pick('sort','Order',SORT),pick('show','Show',SHOWS));
  }
  draw(fresh=false){
    const a=this.app,s=a.save,d=s.data,ui=a.ui,was=document.activeElement&&document.activeElement.dataset?document.activeElement.dataset.k:null,old=ui.screen.querySelector('.goods'),top=old&&!fresh?old.scrollTop:0,tab=(id,text)=>h('button',{type:'button',role:'tab',data:{k:'t-'+id},'aria-selected':String(this.tab===id),class:this.tab===id?'on':'',onclick:()=>this.shelf(id)},text),list=this.tab==='sets'?[]:this.goods();
    const go=where=>()=>{if(this.where===where)return;this.where=where;a.sound.play('click');if(where==='shop'&&this.tab==='sets')this.tab='balls';if(where==='locker'){for(const [k,,g] of TABS)if(!s.owns(k,this.try[g]))this.try[g]=a.gear[g];this.show(true)}else this.draw(true)};
    ui.show('shop',[ui.head('',()=>a.leaveTo('home'),h('div',{class:'right'},h('button',{type:'button',class:'btn',data:{k:'maps'},onclick:()=>{a.sound.play('click');a.leaveTo('maps')}},icon('map'),h('span',{},'Maps')),coins(d.coins))),
      h('aside',{class:'shelf'},h('div',{class:'tabs many',role:'tablist','aria-label':'Shelves'},TABS.map(([id,t])=>tab(id,t)),this.mine?tab('sets','Sets'):null),this.tab==='sets'?this.sets():[this.finder(),h('div',{class:'goods scroll '+this.tab,role:'tabpanel'},list.map(([k,i])=>this.tile(i,k)),list.length?null:h('p',{class:'small none'},this.find.q?'Nothing with that name.':'Nothing here.'),this.tab==='cloth'?h('div',{class:'tray'+(this.rolled?' open':'')},h('div',{html:this.rolled?roller():''}),h('span',{},this.rolled?'Six coats. No break.':'')):null),this.about()]),
      h('div',{class:'under'},this.tools(),this.mix())],{back:()=>a.leaveTo('home'),focus:false});
    const title=ui.screen.querySelector('header h2');title.replaceChildren(h('div',{class:'seg'},[['shop','Shop'],['locker','Inventory']].map(([w,t])=>h('button',{type:'button',data:{k:'w-'+w},class:this.where===w?'on':'','aria-pressed':String(this.where===w),onclick:go(w)},t))));
    const box=ui.screen.querySelector('.goods');if(box)box.scrollTop=top;if(this.rolled&&!this.slid){this.slid=true;const t=ui.screen.querySelector('.tray');if(t){t.classList.remove('open');void t.offsetWidth;t.classList.add('open');setTimeout(()=>t.isConnected&&t.scrollIntoView({block:'nearest'}),720)}}this.refocus(was,fresh);a.layout();
  }
  // The same button keeps the focus after the counter was drawn again
  refocus(was,fresh){const ui=this.app.ui,f=was&&ui.screen.querySelector(`[data-k="${was}"]`)||(ui.byKeys?ui.screen.querySelector('[data-k^="i-"].at,[data-k^="t-"].on'):null);if(f){f.focus({preventScroll:!fresh});if(f.matches('input[type=text]'))f.setSelectionRange(f.value.length,f.value.length)}}
  shelf(id){if(this.tab===id)return;this.tab=id;this.find.q='';this.close='all';this.tilt=this.turn=this.yaw=this.pitch=0;this.zoom=1;this.level=null;this.beat=0;this.app.sound.play('move');this.draw(true)}
  state(k,i){const s=this.app.save;return s.data.gear[SPOT[k]]===i.id?'on':s.owns(k,i.id)?'own':i.price===undefined?'earn':'sale'}
  fav(key){return this.app.more.fav.items.includes(key)}
  tile(i,k=this.tab){
    const at=this.try[SPOT[k]]===i.id&&k===this.tab,st=this.state(k,i),d=this.app.save.data,key=k+':'+i.id,hide=i.secret&&st==='earn';
    return h('button',{type:'button',class:'good'+(at?' at':''),data:{k:'i-'+k+'-'+i.id},'aria-pressed':String(at),onclick:()=>this.pick(i,k)},this.picture(k,i),h('b',{},i.name),h('span',{class:'st '+st},st==='on'?[icon('check'),'In use']:st==='own'?'Yours':st==='earn'?[icon('lock'),hide?'Secret':'Earned']:i.price?coins(i.price):'Free',this.fav(key)?icon('heart'):null,d.pin===key?icon('pin'):null));
  }
  // Pictures of balls and cues are taken from the real thing, one for each frame
  picture(k,i){
    if(k==='cloth')return h('div',{class:'pic felt',css:'background-color:'+i.color});if(k!=='balls'&&k!=='cues'){const c=swatch(k,i);c.className='';return h('div',{class:'pic'},c)}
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
    const a=this.app,s=a.save,d=s.data,k=this.tab,i=item(k,this.try[SPOT[k]]),st=this.state(k,i),short=i.price-d.coins,key=k+':'+i.id,pin=d.pin===key,fav=this.fav(key),plain=ITEMS[k][0].id===i.id,B=(text,act,o={})=>button(text,act,{data:{k:'b-'+text.split(' ')[0]},...o});
    return h('div',{class:'about'},h('h3',{},i.name),h('p',{},i.line),h('p',{class:'small'},st==='on'?'You are using it.':st==='own'?'Yours.':st==='earn'?`Not for sale. ${i.earned}.`:short>0?`${money(i.price)}. You need ${money(short)} more.`:`${money(i.price)}. Only for looks: every ball and cue plays the same.`),
      h('div',{class:'row'},
        st==='on'?[h('button',{type:'button',class:'btn',disabled:true},icon('check'),h('span',{},'Equipped')),plain?null:B('Unequip',()=>this.unequip())]:st==='own'?B('Equip',()=>this.equip(),{class:'main'}):st==='sale'?[short>0?null:B(`Buy for ${money(i.price)}`,()=>this.buy(),{class:'main',icon:'shop'}),B(pin?'Unpin':'Pin',()=>this.pinIt(key,short,pin),{icon:'pin','aria-pressed':String(pin)})]:null,this.heart(key,fav,a.more.fav.items)));
  }
  heart(key,on,list,redraw=()=>this.draw()){return h('button',{type:'button',class:'round small heart'+(on?' on':''),'aria-label':on?'Remove from favorites':'Add to favorites',title:on?'Remove from favorites':'Add to favorites','aria-pressed':String(on),data:{k:'b-heart'},onclick:()=>{const n=list.indexOf(key);if(n<0)list.push(key);else list.splice(n,1);this.app.save.write();this.app.sound.play('tap');redraw()}},icon('heart'))}
  pinIt(key,short,pin){const a=this.app;a.save.data.pin=pin?null:key;a.save.write();a.sound.play('tap');a.say(pin?'Not pinned any more.':`Pinned. ${short>0?money(short)+' to go.':'You can buy it now.'}`);this.draw()}
  tools(){
    if(this.tab!=='cues')return null;const c=[['all','Whole cue'],['tip','Tip'],['inlay','Inlay'],['wrap','Wrap']],r=(ic,text,n)=>h('button',{type:'button',class:'round small','aria-label':text,title:text,data:{k:'r'+n},onclick:()=>{this.close='all';this.tilt=wrap(this.tilt+n*deg(15));this.app.sound.play('move');this.draw()}},icon(ic));
    return h('div',{class:'row'},h('div',{class:'seg',role:'group','aria-label':'Look at'},c.map(([id,t])=>h('button',{type:'button',data:{k:'c-'+id},class:this.close===id?'on':'','aria-pressed':String(this.close===id),onclick:()=>{this.close=id;this.tilt=this.turn=0;this.app.sound.play('move');this.draw()}},t))),r('undo','Tilt to the left',1),r('redo','Tilt to the right',-1));
  }
  // What you are trying on right now, as one line
  mix(){
    const a=this.app,g=a.gear,t=this.try,diff=ALL.filter(([k,s])=>g[s]!==t[s]);if(!diff.length)return h('p',{class:'mixing'},'Try things in any mix. Nothing is bought until you say so.');const all=diff.every(([k,s])=>a.save.owns(k,t[s]));
    return h('div',{class:'mixing'},h('span',{},'Trying: '+diff.map(([k,s])=>item(k,t[s]).name).join(', ')),h('button',{type:'button',class:'btn',data:{k:'mine'},onclick:()=>{this.try={...a.gear};a.sound.play('back');this.show()}},'Back to mine'),all&&diff.length>1?h('button',{type:'button',class:'btn main',data:{k:'all'},onclick:()=>{for(const [k,s] of diff)a.save.equip(k,t[s]);a.sound.play('good');a.say('Equipped.','good',2);this.draw()}},'Equip all'):null);
  }
  async show(fresh=false){this.draw(fresh);const a=this.app,want={...this.try};const ok=await a.dress(want,{thin:true});if(!ok&&a.stage===this&&this.try.room===want.room){this.try.room=a.worn.room;this.draw()}}
  pick(i,k=this.tab){
    this.app.sound.play('click');if(k!==this.tab){this.tab=k;this.close='all';this.tilt=this.turn=this.yaw=this.pitch=0;this.zoom=1;this.level=null}this.beat=0;this.try[SPOT[k]]=i.id;if(k==='cloth'){this.seen.add(i.id);if(this.seen.size===6&&!this.rolled){this.rolled=true;this.app.sound.play('creak');this.app.found(5,{wait:.9})}}this.show();
  }
  equip(){const a=this.app,k=this.tab;if(a.save.equip(k,this.try[SPOT[k]])){a.sound.play('good');a.say(`${item(k,this.try[SPOT[k]]).name}: equipped.`,'good',2);this.draw()}}
  // Back to the normal one. It stays yours.
  unequip(){const a=this.app,k=this.tab,g=SPOT[k],was=item(k,a.gear[g]);if(a.save.take(k,a.gear[g])){this.try[g]=a.gear[g];a.sound.play('back');a.say(`${was.name}: put away. It is still yours.`,'',2.5);this.show()}}
  async buy(){
    const a=this.app,s=a.save,k=this.tab,i=item(k,this.try[SPOT[k]]);if(this.busy)return;this.busy=true;
    const ok=await a.ui.ask({title:`Buy ${i.name}?`,text:`It costs ${money(i.price)}. You have ${money(s.data.coins)}, so ${money(s.data.coins-i.price)} are left.`,buttons:[['Buy',true,'main'],['Not now',false]]});this.busy=false;if(!ok)return;const r=s.buy(k,i.id);if(r==='ok')a.progress.check();
    if(r==='ok'){a.sound.play('cash');a.say(`${i.name} is yours.`,'good')}else{a.sound.play('no');a.say(r==='owned'?'You already have it.':r==='poor'?'Not enough money.':'That is not for sale.','foul')}this.draw();const e=a.ui.screen.querySelector('[data-k="b-Equip"]');if(e&&a.ui.byKeys)e.focus();
  }
  // Three sets with names
  sets(){
    const a=this.app,s=a.save;return h('div',{class:'goods scroll sets',role:'tabpanel'},h('p',{class:'small'},'Keep three complete sets: everything on the table, and the map.'),s.data.sets.map((l,n)=>h('div',{class:'set'},h('input',{type:'text',maxlength:18,value:l.name,data:{k:'n'+n},'aria-label':'Name of set '+(n+1),onchange:e=>{l.name=e.target.value.trim().slice(0,18)||'Loadout '+(n+1);e.target.value=l.name;s.write()}}),
      h('p',{class:'small'},l.gear?ALL.filter(([k,g])=>item(k,l.gear[g])&&(l.gear[g]!=='none')).map(([k,g])=>item(k,l.gear[g]).name).join(' · '):'Empty'),h('div',{class:'row'},button(l.gear?'Replace':'Keep what I use',()=>{s.storeSet(n);a.sound.play('tap');a.say(`${l.name}: saved.`,'good',2);this.draw()},{data:{k:'s'+n}}),l.gear?button('Use this set',()=>{if(s.wearSet(n)){this.try={...a.gear};a.sound.play('good');this.show()}},{class:'main',data:{k:'g'+n}}):null))));
  }

  // ── the table behind it ──
  area(){const s=this.app.ui.screen,e=s.querySelector('.shelf'),b=s.querySelector('.under'),r=e&&e.getBoundingClientRect(),u=b&&b.getBoundingClientRect();if(!r||!r.width)return [0,0,0,0];const low=r.top>innerHeight*.3;return low?[0,54,0,innerHeight-r.top]:[0,54,innerWidth-r.left,u&&this.tab!=='rooms'?innerHeight-u.top:0]}
  update(dt){
    this.t+=dt;if(this.jobs.length)this.shoot(this.jobs.shift());this.waiting(dt);const s=this.app.play.sim,list=this.tab==='balls'?SHOW:this.tab==='effects'?this.demo(dt):GAME,k=1-Math.exp(-4.5*dt);
    for(const [i,x,z] of list){const dx=(x-s.x[i])*k,dz=(z-s.z[i])*k,l=Math.hypot(dx,dz);if(l>1e-5){s.x[i]+=dx;s.z[i]+=dz;const q=Q.mul(Q.axis(dz,0,-dx,l/R),[...s.q.subarray(i*4,i*4+4)]);s.q.set(q,i*4);this.away=1}else if(this.tab==='balls'){const w=Q.mul(Q.axis(0,1,0,this.t*.5+i*1.1),this.base[i]);s.q.set(Q.blend([...s.q.subarray(i*4,i*4+4)],w,Math.min(1,k*1.4)),i*4)}}
    this.app.play.tick.sync();this.poseCue(dt);if(!this.held&&this.app.cam.motion)this.yaw+=dt*(this.tab==='rooms'?.07:this.tab==='tables'||this.tab==='lights'?.05:0);
    // Secret 04: a cue that stands upright for two seconds
    const straight=this.tab==='cues'&&this.mine&&Math.abs(Q.spin(this.pose.q,[1,0,0])[1])>Math.cos(deg(5));this.straight=straight?this.straight+dt:0;if(this.straight>2&&!this.level){this.level={t:0};this.app.sound.play('bubbles')}if(this.level){this.level.t+=dt;if(this.level.t>1.5&&!this.level.done){this.level.done=true;this.app.sound.play('ding');this.app.found(4,{wait:.9})}if(!straight&&this.level.t>2.5)this.level=null}
  }
  // Three minutes at the counter without buying anything
  waiting(dt){this.stay+=dt;if(this.stay>180&&!this.asked){this.asked=true;const a=this.app;a.say('Bro, are you buying anything?','',6);a.radio.under(true);setTimeout(()=>a.room&&a.radio.under(!!a.room.under),14000);const l=[0,4,7,11,9,7,4,2,0,4,7,9,11,9,7,4];for(let i=0;i<l.length;i++)a.sound.tone(349.2*2**(l[i]/12),{t:.3+i*.38+(i%2?.1:0),d:.3,g:.05,type:'triangle',wet:.5});a.count&&a.count('elevator')}}
  // Effects show themselves: the cue ball runs, something is hit, something drops
  demo(dt){
    const d=this.app.decor,was=this.beat;this.beat+=dt;const n=Math.floor(this.beat/1.1),end=n%4<2?[.95,.2]:[-.95,-.25],s=this.app.play.sim;if(Math.floor(was/1.1)!==n||was===0){const e=[{type:'cue',x:s.x[0],z:s.z[0],v:3},{type:'hit',v:4,x:.3,z:.05},{type:'pot',x:-1.27,z:-.63},{type:'hit',v:3,x:-.35,z:-.1}][n%4];d.event(e,s)}
    d.tail(s.x[0],s.z[0],(end[0]-s.x[0])*4.5,(end[1]-s.z[0])*4.5,dt);return GAME.map(b=>b[0]?b:[0,...end]);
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
    if(this.tab==='pockets')return {t:[1.2,0,-.58],yaw:-.55+y+sway,pitch:clamp(.62+P,.1,1.4),dist:.95/z,fov:deg(36)};
    const g=c.fit(.3+y+sway,clamp((this.tab==='lights'?.16:this.tab==='decals'?.95:.52)+P,.08,1.45),deg(34));g.dist/=z;return g;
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
