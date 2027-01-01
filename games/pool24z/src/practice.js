// Practice: the table belongs to you. Put balls anywhere, see what a shot is going to do and what it did, and try it again.
// Nothing is counted here and nothing pays coins, apart from a daily challenge.
import {R,HX,HZ,POCKETS,nearestFree} from './table.js';
import {clamp,newSeed,random,Q} from './math.js';
import {RAIL_TOP} from './model.js';
import {MINT,GOLD} from './play.js';
import {viewGoal} from './cameras.js';
import {Session} from './session.js';
import {PRESETS,study,spinText,diamonds,tidy,challenge} from './coach.js';
import {layout} from './stored.js';
import {h,icon} from './dom.js';
import {chip} from './ui.js';

const SIZES=[['S',.08],['M',.12],['L',.18]],plural=(n,t)=>`${n} ${t}${n===1?'':'s'}`;

export class Practice extends Session{
  constructor(app){
    super(app,'practice');app.save.data.last={mode:'practice'};app.save.write();const y=this.play;y.wantPaths=true;this.noMove=true;
    this.hist=[];this.at=-1;this.edit=false;this.sel=-1;this.target=null;this.task=null;this.hits=0;this.size=1;this.last=null;this.shown=null;this.whole=true;this.marks=false;this.preset='rack';this.rest=0;this.cost=0;this.plan=null;this.power=.4;
    this.setUp('rack',true);this.say('This table is yours. R puts everything back to before your last shot.','',6);
  }
  ready(){this.turn()}
  leave(){this.app.view.dots=0;this.app.canvas.style.cursor='';super.leave()}

  // ── the table as it is, and back again ──
  snap(){return {balls:this.play.balls(),tray:this.play.rolled.map(b=>b.id),target:this.target&&{...this.target},task:this.task}}
  push(what=''){
    // moving the same ball again and again is one step back
    const same=what&&this.what===what&&this.at===this.hist.length-1;this.what=what;if(same)this.hist.pop();else this.hist.length=this.at+1;this.hist.push(this.snap());if(this.hist.length>80)this.hist.shift();this.at=this.hist.length-1;
  }
  put(s){const y=this.play;y.lay(s.balls);y.fillTray(s.tray.filter(i=>!y.sim.on(i)));this.target=s.target&&{...s.target};this.task=s.task;this.plan=null;this.sel=-1}
  undo(d=-1){
    const k=this.at+d;if(k<0||k>=this.hist.length||this.busy){this.app.sound.play('no');return}this.at=k;this.what='';this.put(this.hist[k]);this.app.sound.play('move');this.turn(true);
  }
  get busy(){return ['roll','stroke','show'].includes(this.play.phase)}
  // Exactly as before the last shot: the balls, the aim, the power and the spin
  reset(){
    const y=this.play,f=y.phase==='roll'?y.film:this.shown;if(!f||y.phase==='stroke'){this.app.sound.play('no');if(!f)this.say('Shoot first. Then R brings everything back.','',3);return}
    const s=f.start,balls=[];for(let i=0;i<16;i++)if(s.on(i))balls.push({id:i,x:s.x[i],z:s.z[i],q:[...s.q.subarray(i*4,i*4+4)]});const c=f.cmd;this.edit=false;this.sel=-1;this.put({balls,tray:f.rolled.map(b=>b.id),target:f.target||this.target,task:f.task||null});this.push();
    this.turn(true);y.angle=c.angle;y.power=c.power;y.spin(c.side,c.up);y.lean(c.tilt||0);this.hold();this.app.sound.play('tap');
  }
  setUp(id,quiet){
    const p=PRESETS.find(q=>q.id===id),seed=newSeed(),y=this.play;this.preset=id;y.lay(p.balls(seed),seed,{face:!['rack','break'].includes(id)});y.power=p.power;y.side=0;y.up=p.up||0;this.target=null;this.task=null;this.shown=null;this.last=null;this.plan=null;this.sel=-1;this.edit=false;this.push();if(!quiet){this.app.sound.play('tap');this.turn();y.up=p.up||0;this.say(p.note)}
  }
  turn(keep=false){
    const y=this.play,s=y.sim;this.locked=false;this.rested=null;this.still=null;this.set1=false;this.plan=null;this.app.canvas.style.cursor='';
    if(this.edit){this.mine=false;y.phase='off';y.ghost=null;return}this.mine=true;const up=y.up,side=y.side;if(s.on(0))y.turn({hand:false,cue:this.gear.cue,keep});else y.turn({hand:'any',cue:this.gear.cue});if(keep){y.up=up;y.side=side;this.hold()}
  }

  // ── putting balls somewhere ──
  mode(edit){this.folded=true;if(this.busy||edit===this.edit)return;if(edit&&this.play.phase==='place')this.act('confirm');this.edit=edit;this.sel=-1;this.app.sound.play('click');this.turn(true);this.say(edit?'Drag the balls. Off the table is away.':'')}
  toggle(id){
    if(this.busy)return;const y=this.play,s=y.sim;if(s.on(id)){this.remove(id);return}const [x,z]=nearestFree(s,.32+((id*37)%9-4)*.05,((id*53)%7-3)*.07,{ball:id});y.put(id,x,z);y.tumble(id,random(newSeed()),true);this.sel=id;this.push();this.app.sound.play('tap');this.preset='';this.plan=null;
  }
  remove(id){if(id<1)return;this.play.sim.take(id);this.play.key='';this.play.rolled=this.play.rolled.filter(b=>b.id!==id);if(this.sel===id)this.sel=-1;this.push();this.app.sound.play('back');this.preset='';this.plan=null}
  // Rolls a ball to a place, so its number turns the way it would
  carry(i,x,z){const s=this.play.sim,dx=x-s.x[i],dz=z-s.z[i],d=Math.hypot(dx,dz);if(d<1e-5)return;const q=Q.mul(Q.axis(dz,0,-dx,d/s.r[i]),[...s.q.subarray(i*4,i*4+4)]);this.play.put(i,x,z);s.q.set(q,i*4);this.play.tick.sync()}
  grab(p,q){
    if(!this.edit||!q)return false;const s=this.play.sim,b=this.ballUnder(p),t=this.target;
    if(b>=0){this.sel=b;this.drags={id:b,dx:s.x[b]-q[0],dz:s.z[b]-q[1],moved:false};this.app.canvas.style.cursor='grabbing';return true}
    if(t&&Math.hypot(q[0]-t.x,q[1]-t.z)<t.r){this.drags={target:true,dx:t.x-q[0],dz:t.z-q[1]};return true}this.sel=-1;return false;
  }
  dragOwn(p,q){
    const m=this.drags,s=this.play.sim;if(!m||!q)return;const x=q[0]+m.dx,z=q[1]+m.dz;m.moved=true;
    if(m.target){this.target.x=clamp(x,-HX+.08,HX-.08);this.target.z=clamp(z,-HZ+.08,HZ-.08);return}
    m.off=m.id>0&&!this.onTable([x,z],.075);if(m.off){m.ghost=[x,z];if(s.on(m.id))s.take(m.id);return}
    const r=s.r[m.id],[a,b]=nearestFree(s,clamp(x,-HX+r+.0005,HX-r-.0005),clamp(z,-HZ+r+.0005,HZ-r-.0005),{ball:m.id,r});if(!s.on(m.id))this.play.put(m.id,a,b);else this.carry(m.id,a,b);
  }
  dropOwn(){const m=this.drags;this.drags=null;this.app.canvas.style.cursor='';if(!m||!m.moved)return;this.preset='';if(m.off){this.play.rolled=this.play.rolled.filter(b=>b.id!==m.id);this.sel=-1;this.app.sound.play('back')}else this.app.sound.play('tap');this.push()}
  drop(){if(this.drags)this.dropOwn();super.drop()}
  over(p){if(!this.edit)return false;return true}
  hover(p){if(this.edit&&!this.reel){const b=this.ballUnder(p);this.hot=b;this.app.canvas.style.cursor=b>=0?'grab':'';return}super.hover(p)}

  // ── the circle for the cue ball ──
  circle(on=!this.target){
    this.folded=true;if(this.busy)return;if(!on){this.target=null;this.task=null}else{const rnd=random(newSeed()),s=this.play.sim;let x=0,z=0;for(let i=0;i<60;i++){x=rnd.range(-1,1)*(HX-.2);z=rnd.range(-1,1)*(HZ-.18);if(!s.on(0)||Math.hypot(x-s.x[0],z-s.z[0])>.45)break}this.target={x,z,r:SIZES[this.size][1]};this.task=null;this.hits=0;this.say('Hit a ball first, then stop the cue ball in the circle.','',5)}this.push();this.app.sound.play('move');
  }
  resizeCircle(k){this.size=k;if(this.target){this.target.r=SIZES[k][1];this.push('size')}this.app.sound.play('move')}
  dare(){
    this.folded=true;if(this.busy)return;const c=challenge(random(newSeed()));if(!c)return;const y=this.play;this.edit=false;y.lay(c.balls,newSeed(),{face:true});y.power=.4;y.side=y.up=0;this.target={...c.target,r:SIZES[this.size][1]};this.task={ball:c.ball,pocket:c.pocket};this.shown=null;this.last=null;this.preset='';this.sel=-1;this.push();this.turn();this.app.sound.play('tap');this.say(`Sink the ${c.ball} in the lit pocket and stop in the circle. It can be done.`,'',7);
  }

  // ── a shot ──
  settled(log,shot,film){
    const y=this.play,s=y.sim,o=study(film),f=o.facts,app=this.app,p=y.paths||{cue:[],ball:[]};this.mine=false;
    Object.assign(film,{paths:{cue:tidy(p.cue),ball:tidy(p.ball)},end:s.on(0)?[s.x[0],s.z[0]]:null,touch:o.touch,target:this.target&&{...this.target},task:this.task});this.shown=film;this.last={first:f.first,rails:o.rails,spin:spinText(o.spin),end:film.end?diamonds(...film.end):'in a pocket'};
    app.shotDone&&app.shotDone({log,shot,facts:f,mode:'practice',film,sim:s,down:[]});
    const t=this.target;if(t){
      const inside=film.end&&Math.hypot(film.end[0]-t.x,film.end[1]-t.z)<t.r,fair=f.first&&Math.hypot(film.start.x[0]-t.x,film.start.z[0]-t.z)>=t.r,sunk=this.task&&f.pots.some(q=>q.ball===this.task.ball&&q.pocket===this.task.pocket);
      if(inside&&fair){this.hits++;const at=app.view.spot(t.x,.03,t.z);this.ui.pop(sunk?'Both!':'In the circle',at[0],at[1],sunk?'big':'');app.sound.play('good');app.track('target',1);app.bits.ring(t.x,.01,t.z,t.r,[.5,.9,.78,.9],.6);this.say(this.task?sunk?'Ball in the pocket, cue ball in the circle.':`In the circle. Now sink the ${this.task.ball} as well.`:`${plural(this.hits,'time')} in the circle.`,'good',5)}
      else if(inside)this.say('That only counts if the cue ball comes from outside and hits a ball first.','',5);else if(sunk)this.say('The ball is in. Now with a little more or less power.','',5);
    }
    if(f.scratch)this.say('The cue ball fell in. Put it wherever you like.','',4);this.push();this.turn();
  }
  tick(dt){
    this.app.view.dots=this.marks?1:0;const y=this.play;
    // The dotted line needs the whole shot. It is worked out at once if that is quick, otherwise as soon as the aim rests.
    if(!this.whole||!y.aiming){this.rest=0;if(!y.aiming)this.plan=null;return}
    const pow=y.phase==='pull'?Math.max(.03,y.pulled):y.power,key=[y.angle.toFixed(5),pow.toFixed(3),y.side.toFixed(2),y.up.toFixed(2)].join();if(key!==this.key0){this.key0=key;this.rest=0;if(this.cost>4)this.plan=null}else this.rest+=dt;
    if(this.cost<=4||this.rest>.13){if(this.plan&&this.planKey===key)return;const a=performance.now(),q=y.forecast(pow);this.planKey=key;this.plan={cue:tidy(q.cue,.0016),ball:tidy(q.ball,.0016),end:q.end};this.cost=this.cost*.6+(performance.now()-a)*.4}
  }

  // ── keys and buttons ──
  ownKey(e,k){
    if(!this.edit||this.app.keys.find(e.shiftKey?'Shift+'+k:k,['practice']))return false;
    const K=this.app.keys,is=(...l)=>l.some(a=>K.of(a).includes(k)),d=is('spinUp','powerUp')?[0,1]:is('spinDown','powerDown')?[0,-1]:is('spinLeft','aimLeft')?[-1,0]:is('spinRight','aimRight')?[1,0]:null,i=this.sel,s=this.play.sim;
    // along the edges of the table, whichever of them is closest to what the key says on the screen
    if(d){if(i>=0&&s.on(i)){const a=Math.round(this.app.cam.now.yaw/(Math.PI/2))*Math.PI/2,m=e.shiftKey?.001:.01,x=(d[0]*Math.cos(a)-d[1]*Math.sin(a))*m,z=(-d[0]*Math.sin(a)-d[1]*Math.cos(a))*m,[u,w]=nearestFree(s,clamp(s.x[i]+x,-HX+R,HX-R),clamp(s.z[i]+z,-HZ+R,HZ-R),{ball:i});this.carry(i,u,w);this.push('k'+i);this.preset=''}return true}
    if(k==='Enter'&&!(document.activeElement&&document.activeElement.closest('button,select'))){this.mode(false);return true}return false;
  }
  places(){return ['practice','game']}
  keys(dt){if(!this.edit)super.keys(dt);else{const k=this.app.keys,q=k.axis('camLeft','camRight');if(q)this.yaw+=q*dt*1.5}}
  perform(a,e={}){if(a.id==='reset'){if(!e.repeat&&!this.paused)this.reset();return true}return super.perform(a,e)}
  more(a,e){
    if(e.repeat&&!['undo','redo'].includes(a.id))return true;const s=this.play.sim,i=this.sel;
    if(a.id==='undo')this.undo(-1);else if(a.id==='redo')this.undo(1);else if(a.id==='edit')this.mode(!this.edit);else if(a.id==='circle')this.circle();
    else if(a.id==='tableReset'){if(!this.busy)this.setUp(this.preset||'rack')}
    else if(a.id==='remove'){if(!this.busy){if(i>0&&s.on(i))this.remove(i);else this.say('Choose a ball first: press its number.','',2.5)}}
    else if(a.id==='spawn'){if(!this.busy){const n=[...Array(15).keys()].map(k=>k+1).find(k=>!s.on(k));if(n){this.toggle(n);this.say(`Ball ${n} is on the table.${this.edit?'':` ${this.app.keys.label('edit')} moves balls.`}`,'',2.5)}else this.say('All fifteen balls are on the table.','',2)}}
    else return false;return true;
  }
  act(name,v){if(name==='confirm'){super.act(name,v);if(this.play.phase==='aim')this.push();return}super.act(name,v)}
  placed(){this.say('')}
  store(i){
    const d=this.app.save.data,go=()=>{d.layouts[i]={balls:this.play.balls().map(b=>({id:b.id,x:+b.x.toFixed(5),z:+b.z.toFixed(5)})),target:this.target&&{...this.target}};this.app.save.write();this.app.sound.play('good');this.say(`Layout ${i+1} saved.`,'good',2.5)};
    if(this.play.phase==='place')this.act('confirm');if(d.layouts[i])this.ui.ask({title:`Replace layout ${i+1}?`,text:'The layout that is stored there now will be gone.',buttons:[['Replace',true,'main'],['Cancel',false]]}).then(ok=>ok&&go());else go();
  }
  load(i){
    this.folded=true;const l=layout(this.app.save.data.layouts[i]);if(!l||this.busy)return;
    this.play.lay(l.balls,i+5,{face:true});this.target=l.target;this.task=null;this.shown=null;this.last=null;this.preset='';this.edit=false;this.sel=-1;this.push();this.turn();this.app.sound.play('tap');this.say(`Layout ${i+1}.`,'',2);
  }
  // In a narrow window the panel hides behind one button, because it would lie on the table
  tools(){
    const small=innerWidth<620,shut=small&&this.folded!==false,s=this.play.sim,d=this.app.save.data,on=[...Array(15).keys()].map(i=>s.on(i+1)||!!(this.drags&&this.drags.id===i+1&&!this.drags.off)),t=!!this.target,key=[this.edit,on,this.preset,this.at>0,this.at<this.hist.length-1,t,this.size,this.whole,this.marks,this.sel,small,shut,d.layouts.map(l=>l?l.balls.length:-1)];
    this.ui.set('tools',key,()=>{
      const S=this.app.sound,was=document.activeElement&&document.activeElement.dataset?document.activeElement.dataset.k:null,b=(k,text,act,o={})=>h('button',{type:'button',...o,data:{k},class:'btn '+(o.class||''),onclick:e=>{act();if(!this.ui.byKeys)e.currentTarget.blur()}},o.icon?icon(o.icon):null,text?h('span',{},text):null),
        seg=(name,list,now,act)=>h('div',{class:'seg',role:'group','aria-label':name},list.map(([v,x])=>h('button',{type:'button',data:{k:name+v},class:v===now?'on':'','aria-pressed':String(v===now),onclick:e=>{act(v);if(!this.ui.byKeys)e.currentTarget.blur()}},x))),
        flip=(k,text,val,act)=>h('label',{class:'flipper'},h('input',{type:'checkbox',role:'switch',data:{k},checked:val,onchange:e=>{act(e.target.checked);S.play('click');if(!this.ui.byKeys)e.target.blur()}}),h('span',{},text));
      const fold=small?b('fold',shut?'Tools':'Close',()=>{this.folded=!shut;S.play('click')},{icon:shut?'plus':'x','aria-expanded':String(!shut)}):null;
      const box=shut?h('div',{class:'tools bare'},fold):h('div',{class:'tools scroll'},fold,seg('What the pointer does',[[false,'Shoot'],[true,'Move balls']],this.edit,v=>this.mode(v)),
        h('select',{'aria-label':'Set up a shot',data:{k:'preset'},onchange:e=>{const v=e.target.value;e.target.blur();if(v&&!this.busy){this.folded=true;this.setUp(v)}}},h('option',{value:'',selected:!this.preset,disabled:!!this.preset},'Your own table'),PRESETS.map(p=>h('option',{value:p.id,selected:p.id===this.preset},p.name))),
        h('div',{class:'grid',role:'group','aria-label':'Balls on the table'},on.map((v,i)=>h('button',{type:'button',data:{k:'b'+(i+1)},class:'pip'+(this.sel===i+1?' at':''),'aria-pressed':String(v),'aria-label':`Ball ${i+1}, ${v?'on the table. Take away':'not on the table. Add'}`,title:v?'Take away':'Add',onclick:e=>{this.toggle(i+1);if(!this.ui.byKeys)e.currentTarget.blur()},onfocus:()=>{if(this.edit&&s.on(i+1))this.sel=i+1}},chip(i+1,{off:!v})))),
        h('div',{class:'two'},b('undo','Undo',()=>this.undo(-1),{icon:'undo',disabled:this.at<=0,title:this.app.keys.label('undo')}),b('redo','Redo',()=>this.undo(1),{icon:'redo',disabled:this.at>=this.hist.length-1,title:this.app.keys.label('redo')})),
        h('h3',{},'Challenge'),h('div',{class:'two'},b('ring',t?'No circle':'Circle',()=>this.circle(),{title:`A circle for the cue ball to stop in (${this.app.keys.label('circle')})`}),b('dare','New shot',()=>this.dare(),{title:'Sink the ball and stop in the circle'})),t?seg('Size of the circle',SIZES.map(([n],i)=>[i,n]),this.size,v=>this.resizeCircle(v)):null,
        h('h3',{},'Your layouts'),d.layouts.map((l,i)=>h('div',{class:'slot'},b('l'+i,l?`${i+1}: ${plural(l.balls.filter(q=>q.id).length,'ball')}`:`${i+1}: empty`,()=>this.load(i),{disabled:!l}),b('s'+i,'Save',()=>this.store(i),{'aria-label':`Save the table as layout ${i+1}`}))),
        flip('whole','Show the whole path',this.whole,v=>{this.whole=v;this.plan=null}),flip('marks','Dots on the cue ball',this.marks,v=>{this.marks=v}));
      const y=this.ui.sideBox.firstChild?this.ui.sideBox.firstChild.scrollTop:0;this.ui.sideBox.replaceChildren(box);box.scrollTop=y;if(was){const e=box.querySelector(`[data-k="${was}"]`);e&&e.focus({preventScroll:true})}if(!this.fitted){this.fitted=true;this.app.layout()}
    });
  }
  hints(){return this.edit?[[['aimLeft','aimRight','powerUp','powerDown'],'move the ball'],[['next'],'next ball'],[['remove'],'take away'],[['spawn'],'new ball'],[['undo'],'undo'],[['shootBar'],'done']]:this.mine&&this.play.phase==='aim'?[...super.hints().filter(h=>!['inspect','tiltUp'].includes(h[0][0])),[['edit'],'move balls'],[['reset'],'again']]:super.hints()}
  hud(){this.tools();const o=super.hud();if(this.edit)o.hide=['spin','power'];return o}
  cards(){
    const p=PRESETS.find(q=>q.id===this.preset),l=this.last,i=this.sel,s=this.play.sim,out={left:{name:'Practice',note:p?p.name:'Your own table',cls:'lit slim'},mid:this.target?{big:String(this.hits),text:'in the circle'}:null};
    if(this.edit)return {...out,right:i>=0&&s.on(i)?{cls:'lit fit',facts:[['Chosen ball',i?'':'Cue ball',i],['Place',diamonds(s.x[i],s.z[i],2)],['W A S D, arrows','1 cm, with Shift 1 mm']]}:{cls:'lit fit',text:'Click a ball or press its number. W, A, S, D or the arrow keys move it.'}};
    return {...out,right:l?{cls:'lit fit',facts:[['First hit',l.first?'':'nothing',l.first],['Cushions',l.rails[1]?`Cue ball ${l.rails[0]}, ball ${l.rails[1]}`:String(l.rails[0])],['Spin at contact',l.spin],['Cue ball stops at',l.end]]}:{cls:'lit fit',text:'After a shot you can see here what the cue ball did.'}};
  }
  foot(){const o=[];if(this.edit)o.push(['Done',()=>this.mode(false),'main','check']);else if(this.shown&&!this.busy||this.play.phase==='roll')o.push([`Again (${this.app.keys.label('reset')})`,()=>this.reset(),'main','undo']);if(this.shown&&!this.busy&&!this.edit)o.push(['Slow motion',()=>this.openReel({speed:.25}),'','slow']);return o}

  // ── picture ──
  goal(){if(this.edit&&this.camera==='cue')return viewGoal(this.app.cam,'wide',{x:0,z:0,angle:0,zoom:this.zoom,yaw:this.yaw,pitch:this.pitch});return super.goal()}
  decorate(v,s,dt,film){
    const f=v.flats,g=v.guide,t=v.time,y=this.play,thin=v.thin||0,w=Math.max(.0022,thin*1.9),T=film?film.target:this.target,K=film?film.task:this.task;
    if(T){const at=s.on(0)&&Math.hypot(s.x[0]-T.x,s.z[0]-T.z)<T.r;f.disc(T.x,T.z,T.r,MINT,at?.3:.15);f.ring(T.x,T.z,T.r,Math.max(.004,thin*2),MINT,.9);f.ring(T.x,T.z,T.r*.62,Math.max(.0018,thin),MINT,.5,{dashes:16,turn:t*.25});f.disc(T.x,T.z,.006,MINT,.9)}
    if(K){const p=POCKETS[K.pocket],o={y:RAIL_TOP+.0036};f.ring(p.x,p.z,.071,.006,MINT,.95,o);f.glow(p.x,p.z,.18,MINT,.45+.12*Math.sin(t*4),o)}
    // what happened, in gold
    const l=film?film.paths:y.phase==='roll'&&y.paths?{cue:tidy(y.paths.cue),ball:tidy(y.paths.ball)}:this.shown&&!this.edit?this.shown.paths:null,q=film||this.shown;
    if(l){f.path(l.cue,w*1.05,GOLD,.95);f.path(l.ball,w*.8,GOLD,.6);if(q&&(film||y.phase!=='roll')&&q.end){f.ring(q.end[0],q.end[1],R,w,GOLD,.95);f.cross(q.end[0],q.end[1],R*.5,GOLD,.9,{w})}if(q&&q.touch&&(film||y.phase!=='roll'))f.ring(q.touch[0],q.touch[1],R,w*.7,GOLD,.7,{dashes:12})}
    // what is going to happen, as dots
    const p=!film&&y.aiming&&this.whole?this.plan:null;if(p){f.path(p.cue,w,g,.95,.026);f.path(p.ball,w*.85,g,.75,.02);if(p.end)f.ring(p.end[0],p.end[1],R,w*.9,g,.95,{dashes:10})}
    if(this.edit&&!film){for(let i=0;i<16;i++)if(s.on(i)&&(i===this.sel||i===this.hot))f.ring(s.x[i],s.z[i],R+.011,i===this.sel?.004:.0025,MINT,i===this.sel?1:.7)}
  }
  dressScene(o,sim,film){const m=this.drags;if(!film&&m&&m.off&&m.ghost){const s=this.play.sim;o.ghost={x:m.ghost[0],z:m.ghost[1],y:.07,r:R,id:m.id,q:[...s.q.subarray(m.id*4,m.id*4+4)],a:.55,color:[1,.75,.65]}}return o}
  pauseInfo(){return {text:'Nothing is counted here. Save a layout if you want to keep this table.'}}
}
