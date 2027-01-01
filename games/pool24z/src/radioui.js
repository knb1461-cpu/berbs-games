// The radio you can see: a small button at the edge, the player behind it, and the line that says what has just started.
import {h,icon} from './dom.js';
import {TRACKS,track} from './radio.js';
import {clamp} from './math.js';

const time=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
export class RadioView{
  constructor(ui,radio){
    this.ui=ui;this.r=radio;this.taps=0;radio.onchange=()=>this.draw();radio.onnew=t=>this.toast(t);const B=(ic,name,act,k)=>h('button',{type:'button',class:'rb',data:{k},'aria-label':name,title:name,onclick:e=>{ui.sound.play('click');act();if(!ui.byKeys&&e.currentTarget)e.currentTarget.blur()}},icon(ic));
    this.pill=h('button',{type:'button',class:'fmpill',title:'24Z FM','aria-label':'Open the radio',onclick:()=>this.open()},h('i',{class:'eq'},h('u'),h('u'),h('u')));
    this.name=h('b',{class:'fmname'});this.use=h('span',{class:'fmuse'});this.bar=h('input',{type:'range',min:0,max:1000,value:0,class:'fmbar','aria-label':'Position in the track',oninput:e=>radio.seek(+e.target.value/1000)});this.clock=h('span',{class:'fmclock'});
    this.playB=B('pause','Pause',()=>radio.toggle(),'play');this.shufB=B('shuffle','Shuffle',()=>radio.shuffle(),'shuffle');this.repB=B('repeat','Repeat',()=>radio.repeat(),'repeat');
    this.vol=h('input',{type:'range',min:0,max:100,step:5,class:'fmvol','aria-label':'Music volume',oninput:e=>{ui.app.more.audio.music=+e.target.value/100;ui.app.save.write();ui.app.settings()}});
    this.auto=h('div',{class:'seg',role:'group','aria-label':'Who chooses the music'},[['auto','Automatic'],['manual','By hand']].map(([m,t])=>h('button',{type:'button',data:{m},onclick:()=>{ui.sound.play('move');radio.mode(m)}},t)));this.tracks=h('div',{class:'fmlist',role:'group','aria-label':'Tracks'});
    this.box=h('section',{class:'fm',hidden:true,'aria-label':'24Z FM'},h('header',{},this.logo=h('button',{type:'button',class:'fmlogo',title:'24Z FM','aria-label':'The sign of 24Z FM',onclick:()=>this.tap()},h('b',{},'24Z'),h('span',{},'FM')),h('i',{class:'eq big'},Array.from({length:14},()=>h('u'))),h('div',{class:'gap'}),h('button',{type:'button',class:'rb',data:{k:'min'},title:'Minimize','aria-label':'Minimize the radio',onclick:()=>this.close()},icon('minus'))),
      h('div',{class:'fmnow'},this.name,this.use),h('div',{class:'fmrow'},this.bar,this.clock),h('div',{class:'fmrow mid1'},this.shufB,B('prev','Previous track',()=>radio.prev(),'prev'),this.playB,B('skip','Next track',()=>radio.next(),'next'),this.repB),
      h('label',{class:'fmrow'},icon('speaker'),this.vol),this.auto,this.tracks);
    this.box.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter')e.stopPropagation()});   // a button of the radio is pressed, nobody shoots
    this.news=h('div',{class:'fmnews',role:'status','aria-live':'polite'});ui.root.append(this.pill,this.box,this.news);setInterval(()=>this.tick(),250);this.midnight();this.draw();
  }
  get shown(){return !this.box.hidden}
  open(){this.box.hidden=false;this.pill.hidden=true;this.r.o.open=true;this.draw();const b=this.box.querySelector('[data-k=play]');if(b&&this.ui.byKeys)b.focus()}
  close(){this.box.hidden=true;this.pill.hidden=false;this.r.o.open=false;this.ui.sound.play('back');this.ui.app.save.write()}
  // Another screen or a window comes up: the radio makes room, without a sound
  away(){if(this.shown){this.box.hidden=true;this.pill.hidden=false;this.r.o.open=false}}
  toggle(){if(this.shown)this.close();else this.open()}
  // Ten hits on the sign, and the radio breaks
  tap(){this.ui.sound.play('tap');this.logo.classList.remove('hit');void this.logo.offsetWidth;this.logo.classList.add('hit');clearTimeout(this.tapT);this.tapT=setTimeout(()=>{this.taps=0},4000);if(++this.taps>=10){this.taps=0;this.box.classList.add('broken');setTimeout(()=>this.box.classList.remove('broken'),11000);this.r.breakIt();this.ui.app.count&&this.ui.app.count('brokenradio')}}
  draw(){
    const r=this.r,t=track(r.target),band=r.target&&!t,loading=r.loading;this.name.textContent=r.blocked?'Press any key':loading?'…':t?t.name:band?'The house band':'Silence';this.use.textContent=r.blocked?'Browsers start music after the first click or key.':loading?'Loading':t?(r.bad.has(t.id)?'File not found':t.id==='idk'?'???':t.use):band?'Live, for this table':'Nothing is playing';
    const run=r.running;this.playB.replaceChildren(icon(run?'pause':'play'));this.playB.title=run?'Pause':'Play';this.playB.setAttribute('aria-label',run?'Pause':'Play');this.shufB.classList.toggle('on',r.o.shuffle);this.shufB.setAttribute('aria-pressed',String(r.o.shuffle));this.repB.classList.toggle('on',r.o.repeat!=='off');this.repB.dataset.one=r.o.repeat==='one'?'1':'';const rn={all:'Repeat: all',one:'Repeat: this track',off:'Repeat: off'}[r.o.repeat];this.repB.title=rn;this.repB.setAttribute('aria-label',rn);
    for(const b of this.auto.children){const on=b.dataset.m===r.o.mode;b.className=on?'on':'';b.setAttribute('aria-pressed',String(on))}this.vol.value=Math.round(this.ui.app.more.audio.music*100);for(const e of [this.pill,this.box])e.classList.toggle('live',run&&!this.ui.app.more.audio.muteMusic);
    const key=r.list.map(x=>x.id+(r.bad.has(x.id)?'!':'')).join()+r.target;if(key!==this.key){this.key=key;this.tracks.replaceChildren(...r.list.map(x=>h('button',{type:'button',class:x.id===r.target?'on':'',disabled:r.bad.has(x.id),onclick:()=>{this.ui.sound.play('click');r.choose(x.id)}},h('span',{},x.name),h('small',{},r.bad.has(x.id)?'File not found':x.use))))}
  }
  tick(){if(this.box.hidden)return;const [t,d]=this.r.time;if(document.activeElement!==this.bar||!this.ui.byKeys)this.bar.value=d?Math.round(t/d*1000):0;this.clock.textContent=d?`${time(t)} / ${time(d)}`:'live';if((this.mid=(this.mid||0)+1)%120===0)this.midnight()}
  // Four seconds: what has just started
  toast(t){if(!t||t.hidden)return;this.note(t.name,'Now on 24Z FM')}
  note(text,small='24Z FM'){const e=h('div',{class:'fmtoast'},h('i',{class:'eq'},h('u'),h('u'),h('u')),h('div',{},h('small',{},small),h('b',{},text)));this.news.replaceChildren(e);clearTimeout(this.noteT);this.noteT=setTimeout(()=>e.remove(),4000)}
  // Between midnight and one the radio belongs to the Midnight Club
  midnight(d=new Date()){const on=d.getHours()===0;this.club=on;this.box.classList.toggle('club',on);this.pill.classList.toggle('club',on);return on}
}
