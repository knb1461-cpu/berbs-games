// The Secret Book: thirty places. What is not found yet is a dark shape with a number and gives hints when asked.
// What is found shows how it works, with its small film as often as you like.
import {h,icon} from './dom.js';
import {button} from './ui.js';
import {canvas,symbol} from './paint.js';
import {GROUPS,SECRETS} from './secrets.js';
import {Mini} from './minis.js';

const STEPS=[[10,'star','Brass badge'],[20,'wide','Midnight scoreboard'],[30,'cue','The cue After Hours']];
// The sign of a secret: a thin brass drawing, or only its shape
const sign=(id,have,size=112)=>{const c=canvas(size,size),g=c.getContext('2d');g.lineCap=g.lineJoin='round';g.lineWidth=size*(have?.05:.13);g.strokeStyle=g.fillStyle=have?'#f0c878':'#2b3a60';symbol(g,id-1,size/2,size/2,size*.34);return c};

export class Book{
  constructor(app){this.app=app}
  open(){
    const a=this.app,s=a.save,all=s.data.secrets,n=s.found,late=Object.keys(all).sort((x,y)=>all[y]-all[x])[0];this.at=+late||0;
    a.ui.show('book',[a.ui.head('The Secret Book',()=>a.home()),
      h('div',{class:'way'},h('b',{},`${n} of 30`),h('div',{},h('div',{class:'bar',role:'img','aria-label':`${n} of 30 secrets found`},h('i',{css:`width:${n/30*100}%`})),STEPS.map(([k,ic,text])=>{const have=n>=k,css=`left:${k/30*100}%`;return k===20&&have?this.board=h('button',{type:'button',class:'step have',css,onclick:()=>this.swap()},icon(ic),this.word()):h('span',{class:'step'+(have?' have':''),css},icon(ic),`${k} · ${text}`)}))),
      h('div',{class:'leaf'},h('div',{},GROUPS.map(([name,from,to])=>{const l=SECRETS.slice(from-1,to);return h('section',{},h('h3',{},name,h('small',{},`${l.filter(q=>all[q.id]).length} of ${l.length}`)),h('div',{class:'grid30'},l.map(q=>this.tile(q,!!all[q.id]))))})),this.side=h('aside',{'aria-live':'polite'}))
    ],{back:()=>a.home(),focus:a.ui.byKeys});this.fill();
  }
  word(){return h('span',{},`Midnight scoreboard: ${this.app.data.settings.board==='midnight'?'on':'off'}`)}
  swap(){const a=this.app,on=a.data.settings.board!=='midnight';a.save.set('board',on?'midnight':'classic');a.changed('board');a.sound.play('move');this.board.lastChild.replaceWith(this.word())}
  tile(q,have){return h('button',{type:'button',class:'sec'+(have?' have':''),'aria-label':have?`Secret ${q.id}: ${q.name}. Found.`:`Secret ${q.id}. Not found yet.`,'aria-pressed':String(q.id===this.at),data:{id:q.id},onclick:()=>this.pick(q.id)},sign(q.id,have),h('b',{},q.id))}
  pick(id){this.at=id;this.app.sound.play('move');for(const b of this.app.ui.screen.querySelectorAll('.sec'))b.setAttribute('aria-pressed',String(+b.dataset.id===id));this.fill()}
  fill(){
    const a=this.app,d=a.save.data,id=this.at,q=SECRETS[id-1];if(!q){this.side.replaceChildren(h('div',{class:'dark'},sign(30,false,220)),h('h3',{},'Thirty small surprises'),h('p',{},'They are hidden in the menu, in the seven rooms, in good shots, in Crazy and in China Mode. Every one pays 25 coins, once.'),h('p',{class:'small'},'Choose a number. If you like, the book gives you a hint.'));return}
    if(d.secrets[id]){
      const m=this.mini=new Mini(id,{calm:!d.settings.motion}),day=new Date(d.secrets[id]);m.play();this.side.replaceChildren(m.el,h('p',{class:'over'},'Secret '+id),h('h3',{},q.name),h('p',{},q.pay),h('p',{class:'hint'},q.how),h('div',{class:'row'},button('Play it again',()=>{m.play(true);a.sound.play('click')},{icon:'replay',class:'main'}),d.secrets[id]>1e12?h('span',{class:'small'},'Found on '+day.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})):null));return;
    }
    const k=d.hints[id]||0;this.side.replaceChildren(h('div',{class:'dark'},sign(id,false,220)),h('p',{class:'over'},'Secret '+id),h('h3',{},'Not found yet'),...(k?[h('p',{class:'hint'},q.hint)]:[h('p',{class:'small'},'Hints cost nothing.')]),...(k>1?[h('p',{class:'hint'},q.clear)]:[]),...(k<2?[button(k?'A clearer hint':'Give me a hint',()=>{d.hints[id]=k+1;a.save.write();a.sound.play('paper');this.fill();if(a.ui.byKeys){const b=this.side.querySelector('button');b&&b.focus()}},{icon:'info',class:k?'':'main'})]:[]));
  }
}
