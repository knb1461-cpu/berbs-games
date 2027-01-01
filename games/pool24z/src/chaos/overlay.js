// Everything China Mode writes over the picture: the announcer, captions, fake errors, speech bubbles and colored moods. Nothing here
// can be clicked or takes the focus, so it never gets in the way of a shot.
import {h} from '../dom.js';

export class Overlay{
  constructor(app){
    this.app=app;this.box=h('div',{id:'mayhem','aria-hidden':'true'},this.mood=h('div',{class:'mood'}),this.scan=h('div',{class:'scan'}),this.bubbles=h('div',{class:'bubbles'}),this.memes=h('div',{class:'memes'}),this.errs=h('div',{class:'errs'}),this.shouts=h('div',{class:'shouts'}));
    app.ui.root.prepend(this.box);this.queue=[];this.now=null;this.talk=new Map();this.timers=new Set();
  }
  later(ms,f){const t=setTimeout(()=>{this.timers.delete(t);f()},ms);this.timers.add(t);return t}
  // The announcer. One sentence after the other; if too many wait, the oldest are forgotten.
  shout(text,{tone='',time=2.6,small=''}={}){if(this.now&&this.now.text===text||this.queue.some(q=>q.text===text))return;this.queue.push({text,tone,time,small});while(this.queue.length>2)this.queue.shift();if(!this.now)this.nextShout()}
  nextShout(){
    const q=this.now=this.queue.shift()||null;this.shouts.replaceChildren();if(!q)return;const e=h('div',{class:'shout '+q.tone},q.small?h('small',{},q.small):null,h('b',{},q.text));this.shouts.append(e);
    this.later(q.time*1000-260,()=>e.classList.add('off'));this.later(q.time*1000,()=>this.nextShout());
  }
  // A meme caption at a place where it covers neither the cards nor the line of the aim
  meme(text,{aiming=false}={}){
    const [l,t,r,b]=this.app.ui.area(),w=innerWidth-l-r,H=innerHeight-t-b,left=Math.random()<.5,x=aiming?(left?.02+Math.random()*.1:.72+Math.random()*.1):.06+Math.random()*.6,y=aiming?.16+Math.random()*.16:.2+Math.random()*.42,e=h('div',{class:'meme m'+(1+Math.floor(Math.random()*4)),css:`left:${(l+x*w).toFixed(0)}px;top:${(t+y*H).toFixed(0)}px;--tilt:${(Math.random()*14-7).toFixed(1)}deg`},text);
    while(this.memes.childElementCount>3)this.memes.firstChild.remove();this.memes.append(e);this.later(1900,()=>e.remove());
  }
  // A window that looks as if something had gone wrong. Nothing has.
  error([title,text,button],{time=3.4}={}){
    const left=Math.random()<.5,e=h('div',{class:'err',css:`${left?'left':'right'}:${(3+Math.random()*9).toFixed(1)}%;top:${(24+Math.random()*26).toFixed(1)}%`},h('div',{class:'bar'},h('span',{},title),h('i',{},'×')),h('p',{},h('u',{},'!'),text),h('span',{class:'ok'},button));
    while(this.errs.childElementCount>2)this.errs.firstChild.remove();this.errs.append(e);this.later(time*1000,()=>e.remove());
  }
  // Words beside somebody. Called for every picture as long as they are talking.
  bubble(key,text,x,y,tone=''){
    let b=this.talk.get(key);if(!b){b={e:h('div',{class:'bubble '+tone})};this.talk.set(key,b);this.bubbles.append(b.e)}if(b.text!==text){b.text=text;b.e.textContent=text;b.w=0}if(!b.w){b.w=b.e.offsetWidth;b.h=b.e.offsetHeight}
    b.seen=true;const [l,t,r]=this.app.ui.area();let X=Math.max(l+b.w/2+8,Math.min(innerWidth-r-b.w/2-8,x));const Y=Math.max(t+b.h+(this.now?118:14),Math.min(innerHeight-120,y)),off=Y-y>16?b.w/2+Math.min(90,40+Y-y):0;if(off)X+=X+off+b.w/2<innerWidth-r-8?off:-off;b.e.style.transform=`translate(${X.toFixed(0)}px,${Y.toFixed(0)}px) translate(-50%,-100%)`;
  }
  sweep(){for(const [k,b] of this.talk){if(!b.seen){b.e.remove();this.talk.delete(k)}b.seen=false}}
  // A color over everything: water, dark, yellow, red, party, or nothing
  tone(name,k=1){if(name!==this.toned){this.toned=name;this.mood.className='mood '+(name||'')}const o=name?k.toFixed(2):'0';if(o!==this.toneK){this.toneK=o;this.mood.style.opacity=o}}
  lines(on){if(on!==this.lined){this.lined=on;this.scan.classList.toggle('on',on)}}
  clear(){for(const t of this.timers)clearTimeout(t);this.timers.clear();this.queue.length=0;this.now=null;this.talk.clear();for(const e of [this.bubbles,this.memes,this.errs,this.shouts])e.replaceChildren();this.tone('');this.lines(false)}
  free(){this.clear();this.box.remove()}
}
