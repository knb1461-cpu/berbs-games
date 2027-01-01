// Normal: eight-ball against the computer. The referee is rules.js; this file asks people and the computer for shots,
// shows what happened, and pays at the end.
import {RIVALS} from './data.js';
import {random,newSeed} from './math.js';
import {rack,respot,HEAD} from './table.js';
import {Match,SOLIDS,STRIPES,facts} from './rules.js';
import {think,contextOf} from './ai.js';
import {payNormal} from './save.js';
import {Session} from './session.js';

const CUES={rookie:'maple',regular:'rosewood',expert:'carbon'},NAMES={solid:'Solids',stripe:'Stripes'};
export class Normal extends Session{
  // id: 'normal', or the mode that plays by the same rules (chaos/mayhem.js)
  constructor(app,{rival='regular',best=1,resume=null}={},id='normal'){
    super(app,id);const r=RIVALS.find(x=>x.id===(resume?resume.match.rival:rival))||RIVALS[1];
    const {next=false,...old}=resume?resume.match:{};this.match=new Match(resume?old:{rival:r.id,best,seed:newSeed(),names:['You',r.name]});if(next)this.match.next();app.save.data.last={mode:id,rival:r.id,best:this.match.best};
    if(resume&&!next){this.play.lay(resume.balls,this.match.seed);this.play.fillTray(this.match.down);this.say('Welcome back. The table is just as you left it.','good')}else{this.rack();this.say(this.match.turn===0?'Your break. Put the cue ball behind the line and hit the rack hard.':`${r.name} breaks.`)}
    this.by0=resume?-1:app.pointed;this.store();this.later(.2,()=>this.turn());
  }
  rack(){const m=this.match,s=(m.seed+m.rack*7919+m.shots)>>>0;this.play.lay([{id:0,x:HEAD,z:0},...rack(s)],s);const r=this.app.room;if(r&&r.racked)r.racked(this.app)}
  payFor(o){return payNormal(o)}
  booked(){}
  store(){const s=this.app.save;s.data.resume={mode:this.id,match:this.match.save(),balls:this.play.balls()};s.write()}
  turn(){
    const m=this.match,y=this.play;this.locked=false;this.rested=null;this.still=null;this.set1=false;
    if(m.offer){if(m.turn===0)this.offer();else{m.choose(false);this.later(.6,()=>{this.say(`${m.names[1]} takes the table as it is, ball in hand.`);this.turn()})}return}
    this.mine=m.turn===0;
    if(this.mine){y.turn({hand:m.hand,legal:m.legal(),eight:m.onEight(),cue:this.gear.cue});if(m.hand&&m.shots)this.app.sound.play('move');if(m.onEight()&&!m.breaking)this.say('Call a pocket for the 8: press Tab, or click one.','',6)}
    else{y.phase='off';y.call=m.onEight();this.brain=think(y.sim,contextOf(m),m.rival,random((m.seed+m.shots*613+m.rack*29)>>>0));this.thought=0;this.plan=null}
  }
  async offer(){
    this.mine=true;this.play.phase='off';const m=this.match,again=await this.ui.ask({title:'That was not a legal break',text:`${m.names[1]} sent too few balls to the cushions. You choose:`,buttons:[['Play on, ball in hand',false,'main'],['Break again myself',true]],escape:false});if(this.gone)return;
    m.choose(again);if(again)this.rack();this.store();this.turn();
  }
  tick(dt){
    if(!this.brain)return;this.thought+=dt;const end=performance.now()+(dt>.025?9:6),m=this.match,y=this.play;let r=null;do{r=this.brain.next()}while(!r.done&&performance.now()<end);if(r.done)this.plan=this.plan||r.value;
    if(!this.plan||this.thought<(this.set.fast?.15:.7))return;const p=this.plan;this.brain=null;this.plan=null;
    if(p.place){y.put(0,...p.place);this.app.sound.play('tap')}else if(!y.sim.on(0))y.put(0,...respotCue(y.sim));y.turn({hand:false,legal:m.legal(),eight:m.onEight(),cue:CUES[m.rival],keep:true});y.auto(p,{fast:this.set.fast});
  }
  settled(log,shot){
    const m=this.match,y=this.play,who=m.turn,wasBreak=m.breaking,r=m.judge(log,shot.pocket),app=this.app,s=app.save;this.mine=false;for(const b of r.respot)y.put(b,...respot(y.sim,b));if(r.cue&&!y.sim.on(0))y.sim.take(0);
    if(who===0){
      const f=facts(log);app.shotDone&&app.shotDone({log,shot,facts:f,mode:this.id,film:y.films[y.films.length-1],sim:y.sim,down:m.down});
      if(!r.foul||wasBreak){const mine=f.pots.filter(q=>q.ball!==8&&(m.group[0]===null||(m.group[0]==='solid')===(q.ball<8)));if(mine.length&&!f.scratch){s.data.stats.pots+=mine.length;app.track('pot',mine.length)}const b=f.pots.filter(q=>q.rails.length).length;if(b&&!r.foul)app.track('bank',b)}
      if(m.streak>1)app.track('streak',m.streak);if(m.streak>s.data.best.run)s.data.best.run=m.streak;
    }
    if(r.perfect&&who===0)app.progress.perfect();app.sound.play(r.win===0?'win':r.win===1?'lose':r.foul?'foul':r.keep&&who===0?'good':'move');this.say(r.line,r.foul?'foul':r.keep&&who===0?'good':'',5.5);
    if(r.win>=0){this.later(1.5,()=>this.finish(r));return}this.store();this.later(r.foul?1.15:.55,()=>this.turn());
  }
  finish(r){
    const m=this.match,app=this.app,s=app.save,won=r.win===0,balls=m.legalPots(0),pay=s.pay(m.rackId,this.payFor({balls,won,shots:m.took[0],perfect:m.perfect}));
    if(pay.paid){s.data.stats.racks++;if(won){s.data.stats.wins++;s.data.stats.won[m.rival]++;if(!m.scratches[0])app.track('cleanWin',1);if(m.rival!=='rookie')app.track('winHard',1)}}
    this.booked(pay);const all=m.over&&m.wins[0]>m.wins[1];app.progress.match({mode:this.id,won:all,over:m.over,keys:this.by0===app.pointed});s.data.resume=m.over?null:{mode:this.id,match:{...m.save(),next:true},balls:[]};s.write();if(pay.total)app.sound.play('coin');
    const names=m.names,score=m.best>1?`${m.wins[0]} : ${m.wins[1]}`:null,B=[];
    if(!m.over)B.push(['Next rack',()=>{app.ui.close();this.nextRack()},'main','play']);else B.push(['Play again',()=>app.start(this.id,{rival:m.rival,best:m.best}),'main','replay']);B.push(['Shop',()=>app.leaveTo('shop')],['Home',()=>app.leaveTo('home')]);
    app.ui.results({over:m.over&&m.best>1?(m.wins[0]>m.wins[1]?'You win the match':`${names[1]} wins the match`):null,title:won?'You win the rack':`${names[1]} wins the rack`,text:r.line,score,lines:pay.lines,total:pay.total,paid:pay.paid,balance:s.data.coins,pin:app.pinText(),tone:won?'won':'',buttons:B});this.done=true;
  }
  nextRack(){this.done=false;this.match.next();this.rack();this.store();this.say(this.match.turn===0?'Your break.':`${this.match.names[1]} breaks.`);this.later(.3,()=>this.turn())}
  cards(){
    const m=this.match,card=p=>{const g=m.group[p],on=m.turn===p&&!this.done,list=g==='solid'?SOLIDS:g==='stripe'?STRIPES:null;return {name:m.names[p],note:m.onEight(p)?'On the 8':g?NAMES[g]:m.breaking?(on?'To break':'Waiting'):'Open table',balls:list?[...list.map(b=>[b,m.down.includes(b)]),[8,m.down.includes(8)||!m.onEight(p)]]:null,on}};
    return {left:card(0),mid:m.best>1?{big:`${m.wins[0]} : ${m.wins[1]}`,text:'Best of three'}:{text:this.brain?'Thinking…':m.turn===0?'Your turn':this.play.phase==='show'?'Aiming…':m.names[1]+"'s turn"},right:card(1)};
  }
  placed(){this.say('')}
  foot(){return this.brain&&!this.set.fast?[['Play faster',()=>{this.app.save.set('fast',true)},'','next']]:[]}
  pauseInfo(){return {text:'Your match is saved after every shot. You can leave and come back later.',confirm:null,restart:'New match'}}
  restart(){this.app.start(this.id,{rival:this.match.rival,best:this.match.best})}
  leave(){this.gone=true;this.brain=null;super.leave()}
}
const respotCue=sim=>{sim.put(0,HEAD,0);return [HEAD,0]};
