// What is around a show on the screen: the buttons while it runs, the card with the points, the replay bar and the upright highlight.
import {h} from '../dom.js';
import {button,fmt} from '../ui.js';
import {reelBar} from '../reel.js';

// While the show runs: Skip, and less motion
export function liveBar(app,skip){
  const paint=()=>{const on=!app.data.settings.motion;m.setAttribute('aria-pressed',String(on));m.classList.toggle('lit',on)},m=button('Reduced motion',()=>{const v=!app.data.settings.motion;app.save.set('motion',v);app.changed('motion',v);app.sound.play('click');paint()},{class:'calm'});paint();
  app.ui.film.replaceChildren(h('div',{class:'showbar'},m,button('Skip',skip,{icon:'next',class:'skip'})));app.ui.film.hidden=false;
}
export function clearBar(app){app.ui.film.hidden=true;app.ui.film.replaceChildren()}

// The points of one break, below the last picture of the show. o: {round, of, points: what judge() says, buttons, key}
export function pointsCard(ui,o){
  const j=o.points;ui.show('broke',h('div',{class:'sheet'},h('div',{class:'sum'},h('p',{class:'over'},`Break ${o.round} of ${o.of}`),h('div',{class:'score'},'+'+fmt(j.total))),h('ul',{},j.lines.map(l=>h('li',{},h('span',{},l.text),h('b',{},fmt(l.points))))),
    h('div',{class:'row'},o.buttons.map(([t,act,c,ic],i)=>button(t,()=>{ui.sound.play('click');act()},{class:c||'',icon:ic,autofocus:i===0})))),{key:o.key});
}
// The three breaks next to each other, for the results
export const threeBreaks=list=>h('div',{class:'three'},list.map((b,i)=>h('div',{},h('span',{},`Break ${i+1}`),h('b',{},b.hit?fmt(b.total):'Missed'),h('span',{},b.hit?`Precision ${b.precision}`:'The table is fine'))));

// The replay of a show: the same player with a bar, other cameras, and things you can tap. clip: the upright highlight.
export class ShowReel{
  // s: the mode. takes: [{take, points}]
  constructor(s,takes,{index=takes.length-1,clip=false}={}){Object.assign(this,{s,app:s.app,show:s.show,takes,clip,view:'show',index});this.open(index)}
  open(i){
    this.index=i;const w=this.show,k=this.takes[i].take;w.speed=1;w.open(k,{clip:this.clip,view:this.view,tag:this.clip?`${this.app.gameName||'pool24z'} · China Mode`:''});w.retune();this.bar&&this.bar.close();
    const many=this.takes.length>1?h('div',{class:'seg',role:'group','aria-label':'Break'},this.takes.map((t,n)=>h('button',{type:'button',class:n===i?'on':'','aria-pressed':String(n===i),onclick:()=>this.open(n)},'Break '+t.round))):null;
    this.bar=reelBar(this.app.ui,{title:this.clip?'Highlight':'Replay',length:w.length,from:this.clip?0:k.from,at:()=>w.clock,playing:()=>w.playing,toggle:()=>this.toggle(),seek:t=>this.jump(t),speed:v=>{w.speed=v;if(w.playing)w.retune()},now:1,cameras:this.clip?null:[['show','Show'],['top','Above'],['low','Low']],cam:this.view,camera:v=>{this.view=w.view=v},more:many,close:()=>this.s.closeReel()});
  }
  jump(t){const w=this.show;w.playing=false;w.tune(false);w.go(t)}
  toggle(){const w=this.show;if(!w.playing&&w.t>=w.to-.01)w.go(this.clip?0:w.from);w.playing=!w.playing;if(w.playing)w.retune();else w.tune(false)}
  update(dt){const w=this.show;w.run(dt);this.app.sound.rolling(w.playing?w.rolling():null);this.bar.update()}
  goal(){return null}                                                    // the show has its own cameras
  speed(){return 5}
  scene(){return this.show.scene()}
  down(p){this.from=[p.x,p.y]}
  drag(){}
  up(p){const a=this.from;this.from=null;if(a&&Math.hypot(p.x-a[0],p.y-a[1])<6)this.tap(p)}
  // Something in the picture was tapped: which thing is it?
  tap(p){
    const w=this.show,v=this.app.view;if(this.clip)return;if(w.playing){this.toggle();return}let best=null,near=1e9;const right=[v.v[0],v.v[4],v.v[8]];
    for(const q of w.act.targets(w.t)){const a=v.spot(q.x,q.y,q.z);if(a[2]<=0)continue;const b=v.spot(q.x+right[0]*q.r,q.y+right[1]*q.r,q.z+right[2]*q.r),d=Math.hypot(p.x-a[0],p.y-a[1]);if(d<Math.max(26,Math.hypot(b[0]-a[0],b[1]-a[1])*1.15)&&d<near){near=d;best=q}}
    if(best)this.s.touched&&this.s.touched(best,this);
  }
  key(e,k){
    if(k==='Escape'){this.s.closeReel();return true}if(k===' '){if(!e.repeat)this.toggle();return true}const w=this.show,onRange=document.activeElement&&document.activeElement.type==='range';
    if((k==='ArrowLeft'||k==='ArrowRight')&&!onRange){this.jump(w.clock+(k==='ArrowRight'?1:-1)*(e.shiftKey?.02:.1));return true}if(k==='c'&&!this.clip){const l=['show','top','low'];this.view=w.view=l[(l.indexOf(this.view)+1)%3];this.bar.cam(this.view);return true}return false;
  }
  act(){}
  close(){this.bar.close();this.app.sound.rolling(null);this.show.tune('room');this.show.speed=1}
}
