// The menu of maps. The map you point at stands behind the list, for real, before you pay anything. A map that is yours becomes the
// one you play on as soon as you pick it.
import {ITEMS} from './data.js';
import {h,icon} from './dom.js';
import {coins,button,fmt} from './ui.js';
import {item} from './save.js';
import {Shop} from './shop.js';
import {Visit} from './visit.js';

const CATS=['All','Classic','Urban','Luxury','Entertainment','Backrooms','Space','Secret','Developer'],money=n=>'$'+fmt(n);
export const BACKROOMS=ITEMS.rooms.filter(r=>/^level/.test(r.id)).map(r=>r.id);
// Opens the secret maps: one with a word, one with seven won matches. Gives back the ids that are new.
export function openMaps(save,wonIn){
  const m=save.data.more,l=[];if(wonIn&&!m.wonIn.includes(wonIn))m.wonIn.push(wonIn);if(!m.open.exit&&BACKROOMS.every(id=>m.wonIn.includes(id))){m.open.exit=true;l.push('exit')}for(const k of ['exit','kristoff'])if(m.open[k]&&!save.owns('rooms',k))save.give('rooms',k);if(wonIn||l.length)save.write();return l;
}

export class Maps extends Shop{
  constructor(app){super(app,'maps');this.tab='rooms';this.cat='All';this.find.show='all';openMaps(app.save)}
  get mine(){return false}
  // A secret map without its key has no name and no picture yet
  hidden(i){return !!i.secret&&!this.app.save.owns('rooms',i.id)}
  goods(){
    const s=this.app.save,f=this.find,q=f.q.trim().toLowerCase(),fav=this.app.more.fav.rooms,p=i=>i.price??9e8;let l=ITEMS.rooms.filter(i=>this.cat==='All'||i.cat===this.cat);
    if(q)l=l.filter(i=>this.hidden(i)?'secret ???'.includes(q):(i.name+' '+i.cat+' '+i.line).toLowerCase().includes(q));
    if(f.show!=='all')l=l.filter(i=>f.show==='fav'?fav.includes(i.id):f.show==='own'?s.owns('rooms',i.id):f.show==='new'?!s.owns('rooms',i.id):!s.owns('rooms',i.id)&&i.price<=s.data.coins);
    if(f.sort!=='std')l=l.slice().sort((a,b)=>f.sort==='name'?a.name.localeCompare(b.name):f.sort==='up'?p(a)-p(b):p(b)-p(a));return l;
  }
  draw(fresh=false){
    const a=this.app,s=a.save,ui=a.ui,was=document.activeElement&&document.activeElement.dataset?document.activeElement.dataset.k:null,old=ui.screen.querySelector('.goods'),top=old&&!fresh?old.scrollTop:0,list=this.goods(),own=ITEMS.rooms.filter(r=>s.owns('rooms',r.id)).length,back=()=>a.leaveTo('home');
    ui.show('shop maps',[ui.head('Maps',back,h('div',{class:'right'},h('button',{type:'button',class:'btn',data:{k:'shop'},onclick:()=>{a.sound.play('click');a.leaveTo('shop')}},icon('shop'),h('span',{},'Shop')),coins(s.data.coins))),
      h('aside',{class:'shelf'},h('div',{class:'cats',role:'tablist','aria-label':'Kinds of maps'},CATS.map(c=>h('button',{type:'button',role:'tab',data:{k:'t-'+c},class:this.cat===c?'on':'','aria-selected':String(this.cat===c),onclick:()=>{this.cat=c;a.sound.play('move');this.draw(true)}},c))),this.finder(),
        h('div',{class:'goods scroll rooms',role:'tabpanel'},list.map(i=>this.tile(i)),list.length?null:h('p',{class:'small none'},'No map like that.')),
        h('div',{class:'row maprow'},button('Random',()=>this.random(),{icon:'dice',data:{k:'random'}}),button('Enter a code',()=>this.code(),{icon:'key',data:{k:'code'}}),h('span',{class:'small'},`${own} of ${ITEMS.rooms.length} yours`)),this.about()),
      h('div',{class:'under'},this.mix())],{back,focus:false});
    const box=ui.screen.querySelector('.goods');if(box)box.scrollTop=top;if(fresh&&!was){const e=ui.screen.querySelector('.good.at');e&&e.scrollIntoView({block:'nearest'})}this.refocus(was,fresh);a.layout();
  }
  tile(i){
    const a=this.app,s=a.save,at=this.try.room===i.id,st=this.state('rooms',i),no=this.hidden(i),won=a.more.wonIn.includes(i.id);
    return h('button',{type:'button',class:'good'+(at?' at':'')+(st==='sale'||no?' shut':''),data:{k:'i-rooms-'+i.id},'aria-pressed':String(at),onclick:()=>this.pick(i)},h('div',{class:'pic'+(no?' dark':''),css:no?'':`background-image:url(parts/${i.id}.jpg)`},no?'?':st==='sale'?icon('lock'):null),h('b',{},no?'Secret map':i.name),
      h('span',{class:'st '+st},st==='on'?[icon('check'),'Selected']:st==='own'?'Yours':no?[icon('lock'),'Locked']:i.price?coins(i.price):'Free',won?h('em',{title:'You won here'},icon('cup')):null,a.more.fav.rooms.includes(i.id)?icon('heart'):null));
  }
  get chosen(){return this.peek||item('rooms',this.try.room)}
  about(){
    const a=this.app,s=a.save,d=s.data,i=this.chosen,st=this.state('rooms',i),short=i.price-d.coins,key='rooms:'+i.id,pin=d.pin===key,B=(text,act,o={})=>button(text,act,{data:{k:'b-'+text.split(' ')[0]},...o}),no=this.hidden(i);
    if(no)return h('div',{class:'about'},h('h3',{},'Secret map'),h('p',{},i.id==='exit'?`There is a way out of the Backrooms. Win a match on all seven levels: ${BACKROOMS.filter(r=>a.more.wonIn.includes(r)).length} of 7.`:'Somebody lives here. The code is a first name.'),h('div',{class:'row'},i.id==='exit'?null:B('Enter a code',()=>this.code(),{class:'main',icon:'key'})));
    return h('div',{class:'about'},h('h3',{},i.name),h('p',{},i.line),i.note?h('p',{class:'small'},i.note):null,h('p',{class:'small'},h('b',{},'China Mode: '),i.events||'The usual disorder.'),st==='sale'?h('p',{class:'small'},short>0?`${money(i.price)}. You need ${money(short)} more.`:`${money(i.price)}. Looking around is free.`):null,
      h('div',{class:'row'},st==='sale'?[short>0?null:B(`Buy for ${money(i.price)}`,()=>this.buy(),{class:'main',icon:'shop'})]:B('Play here',()=>this.play(),{class:'main',icon:'play'}),B('Look around',()=>this.visit(),{icon:'eye'}),st==='sale'?B(pin?'Unpin':'Pin',()=>this.pinIt(key,short,pin),{icon:'pin','aria-pressed':String(pin)}):null,this.heart(i.id,a.more.fav.rooms.includes(i.id),a.more.fav.rooms)));
  }
  mix(){const i=this.chosen;return h('p',{class:'mixing'},this.hidden(i)?'Not yet.':this.state('rooms',i)==='sale'?'A free look at '+i.name+'.':i.name+' is where you play.')}
  pick(i){
    const a=this.app;a.sound.play('click');this.peek=null;if(this.hidden(i)){this.peek=i;this.draw();return}
    this.try.room=i.id;if(a.save.owns('rooms',i.id)&&a.gear.room!==i.id)a.save.equip('rooms',i.id);this.show();
  }
  async buy(){await super.buy();const a=this.app;if(a.stage===this&&a.save.owns('rooms',this.try.room)&&a.gear.room!==this.try.room){a.save.equip('rooms',this.try.room);a.sound.play('good');this.draw()}}
  random(){const a=this.app,l=ITEMS.rooms.filter(r=>a.save.owns('rooms',r.id)&&r.id!==this.try.room);if(!l.length){a.say('This is the only map you have.');return}const i=l[Math.floor(Math.random()*l.length)];this.cat='All';this.find.q='';this.find.show='all';this.pick(i);a.say(`The dice say: ${i.name}.`,'',2.5)}
  play(){const a=this.app;a.sound.play('click');a.leaveTo('home');a.modes()}
  // The code box
  async code(){
    const a=this.app,box=h('input',{type:'text',maxlength:24,class:'code','aria-label':'Code',spellcheck:'false',autocomplete:'off',placeholder:'Code'}),p=a.ui.ask({title:'Enter a code',text:'Some doors open with a word.',body:box,buttons:[['Open',true,'main'],['Cancel',false]]});
    box.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();a.ui.modalClose(true)}});box.focus();if(!await p)return;this.enterCode(box.value);
  }
  enterCode(text){
    const a=this.app,w=String(text).trim().toUpperCase(),m=a.more;if(w==='KRISTOFF'){if(m.open.kristoff&&a.save.owns('rooms','kristoff'))a.say('That door is already open.');else{m.open.kristoff=true;openMaps(a.save);a.save.write();a.sound.play('win');a.say("Unlocked: Kristoff's Room. It is free now.",'good',6)}this.cat='All';this.find.q='';this.find.show='all';this.pick(item('rooms','kristoff'));a.achieve&&a.achieve('devroom');return true}
    if(w==='POOL24Z.EXE'){a.sound.play('no');a.say('POOL24Z.exe has started. Nothing visible happened.','good',6);a.achieve&&a.achieve('exe');return true}
    a.sound.play('no');a.say(w?'Nothing opens.':'You typed nothing. Nothing opens.');return false;
  }
  visit(){const a=this.app;a.sound.play('click');a.enter(()=>new Visit(a,this));a.stage.open()}
  // Back from a look around
  again(){const a=this.app;a.enter(this);this.draw()}
  waiting(){}
}
