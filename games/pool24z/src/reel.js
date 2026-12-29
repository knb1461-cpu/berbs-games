// The replay screen: play, slow motion, back and forth, other cameras. It works on copies only, so the match cannot change.
import {h,put,icon} from './dom.js';
import {clamp,wrap} from './math.js';
import {Projector,LEAD} from './replay.js';
import {cuePose,strokeGap,inTray} from './play.js';
import {viewGoal,watchGoal} from './cameras.js';

const time=s=>s.toFixed(1)+' s';
// The bar at the bottom. o: {title, length, from, at(), playing(), toggle(), seek(t), speeds, speed(v), cameras: [[id, name]], camera(id), more: nodes, close}
export function reelBar(ui,o){
  const range=h('input',{type:'range',min:0,max:1000,value:0,'aria-label':'Place in the replay',oninput:e=>o.seek(o.from+(o.length-o.from)*e.target.value/1000)}),clock=h('span',{class:'t'}),play=h('button',{type:'button',class:'round on','aria-label':'Play or stop (Space)',onclick:()=>o.toggle()},icon('play')),
    seg=(list,on,act,label)=>h('div',{class:'seg',role:'group','aria-label':label},list.map(([v,t])=>h('button',{type:'button',class:v===on?'on':'','aria-pressed':String(v===on),data:{v},onclick:e=>{act(v);mark(e.currentTarget.parentNode,v)}},t))),
    mark=(box,v)=>{for(const b of box.children){const y=b.dataset.v===String(v);b.className=y?'on':'';b.setAttribute('aria-pressed',String(y))}},cams=o.cameras?seg(o.cameras,o.cam,o.camera,'Camera'):null,speeds=seg(o.speeds||[[.25,'¼×'],[.5,'½×'],[1,'1×']],o.now||1,o.speed,'Speed');
  ui.film.replaceChildren();put(ui.film,[h('div',{class:'mark2'},o.title),h('div',{class:'reel'},play,range,clock,speeds,cams,o.more||null,h('button',{type:'button',class:'btn',onclick:()=>o.close()},'Close'))]);ui.film.hidden=false;if(ui.byKeys)play.focus();
  let was=null;return {update(){const t=o.at(),p=o.playing();if(document.activeElement!==range||p)range.value=(t-o.from)/(o.length-o.from)*1000;clock.textContent=`${time(Math.max(0,t))} / ${time(o.length)}`;if(p!==was){was=p;play.replaceChildren(icon(p?'pause':'play'))}},cam(v){if(cams)mark(cams,v)},speed(v){mark(speeds,v)},close(){ui.film.hidden=true;ui.film.replaceChildren()}};
}

export class Reel{
  constructor(session,films,{index=films.length-1,cam='wide',speed=1}={}){this.s=session;this.app=session.app;this.films=films;this.cam=cam;this.speed0=speed;this.yaw=0;this.pitch=0;this.zoom=1;this.open(index)}
  open(i){
    this.index=i;const speed=this.p?this.p.speed:this.speed0;this.p=new Projector(this.films[i]);this.p.speed=speed;this.bar&&this.bar.close();
    this.bar=reelBar(this.app.ui,{title:'Replay',length:this.p.length,from:-LEAD,at:()=>this.p.t,playing:()=>this.p.playing,toggle:()=>this.toggle(),seek:t=>{this.p.playing=false;this.p.seek(t)},speed:v=>{this.p.speed=v},now:speed,cameras:[['wide','Table'],['cue','Cue'],['ball','Ball'],['top','Above']],cam:this.cam,camera:v=>{this.cam=v;this.yaw=this.pitch=0},
      more:this.films.length>1?h('div',{class:'seg',role:'group','aria-label':'Shot'},this.films.map((_,k)=>h('button',{type:'button',class:k===i?'on':'',onclick:()=>this.open(k)},k===this.films.length-1?'Last shot':'Before'))):null,close:()=>this.s.closeReel()});
  }
  toggle(){const p=this.p;if(!p.playing&&p.t>=p.length-.01)p.seek(-LEAD);p.playing=!p.playing}
  update(dt){const p=this.p;for(const e of p.run(dt))this.app.sound.hear(e);this.app.sound.rolling(p.playing?p.sim:null);this.bar.update()}
  close(){this.bar.close();this.app.sound.rolling(null)}
  goal(){
    const c=this.app.cam,p=this.p,f=p.film,s=p.sim,on=s.on(0)||s.state[0]===3,o={x:on?s.x[0]:0,z:on?s.z[0]:0,angle:f.cmd.angle,zoom:this.zoom,yaw:this.yaw,pitch:this.pitch};
    if(this.cam==='cue')return p.t<.12?viewGoal(c,'cue',{...o,x:f.start.x[0],z:f.start.z[0]}):watchGoal(c,f.cmd.angle,{yaw:this.yaw});
    if(this.cam==='ball'){const k=this.follow(s,f);return {t:[k[0],.02,k[1]],yaw:Math.atan2(-Math.cos(f.cmd.angle),-Math.sin(f.cmd.angle))+.7+this.yaw,pitch:clamp(.3+this.pitch,.08,1.4),dist:.85/this.zoom,fov:.72}}
    if(this.cam==='top')o.x=o.z=0;return viewGoal(c,this.cam,o);
  }
  // The ball camera stays with the first ball that was hit, before that with the cue ball
  follow(s,f){const h=f.log.find(e=>e.type==='hit'&&e.a===0),i=h&&this.p.t>=h.t?h.b:0;return [clamp(s.x[i],-1.2,1.2),clamp(s.z[i],-.56,.56)]}
  speed(){return this.held?14:this.cam==='ball'?6:3.5}
  scene(){
    const p=this.p,f=p.film,c=f.cmd,s=p.sim,b=f.start,out=p.t<.25;const cue=out?cuePose(f.cue,b.x[0],b.r[0],b.z[0],c.angle,c.side,c.up,f.steep,p.t<0?strokeGap(p.t,c.power):-Math.min(.05,p.t*.6),{r:b.r[0],alpha:clamp(1-p.t*5,0,1)}):null;
    const list=f.rolled.slice();for(const e of f.log)if(e.type==='down'&&e.a>0&&e.t<=p.t)list.push({id:e.a,t:e.t});this.s.decorate(this.app.view,s,0,f);return this.s.dressScene({sim:s,at:(i,o)=>p.at(i,o),cues:cue?[cue]:[],tray:i=>inTray(s,list,i,p.t)},s,f);
  }
  down(p){this.held=[this.yaw,this.pitch,p.x,p.y]}
  drag(p){const a=this.held;if(!a)return;this.yaw=wrap(a[0]-(p.x-a[2])*.0055);this.pitch=clamp(a[1]+(p.y-a[3])*.0035,-.6,1);if(this.cam==='top'&&Math.hypot(p.x-a[2],p.y-a[3])>5){this.cam='wide';this.bar.cam('wide')}}
  up(p){const a=this.held;this.held=null;if(a&&Math.hypot(p.x-a[2],p.y-a[3])<6)this.tap&&this.tap(p)}
  key(e,k){
    if(k==='Escape'){this.s.closeReel();return true}if(k===' '){if(!e.repeat)this.toggle();return true}const onRange=document.activeElement&&document.activeElement.type==='range';
    if((k==='ArrowLeft'||k==='ArrowRight')&&!onRange){this.p.playing=false;this.p.seek(this.p.t+(k==='ArrowRight'?1:-1)*(e.shiftKey?.02:.1));return true}if(k==='c'){const l=['wide','cue','ball','top'];this.cam=l[(l.indexOf(this.cam)+1)%4];this.bar.cam(this.cam);return true}return false;
  }
  act(n,v){if(n==='zoom')this.zoom=clamp(this.zoom*v,.7,2.4)}
}
