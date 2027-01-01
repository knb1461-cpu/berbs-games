// Eight-ball by house rules. It reads what the physics wrote down and decides what it means. No pictures, no sounds, no page.
import {POCKETS} from './table.js';

export const SOLIDS=[1,2,3,4,5,6,7],STRIPES=[9,10,11,12,13,14,15];
export const kind=b=>b===0?'cue':b===8?'eight':b<8?'solid':'stripe';
const ballsOf=g=>g==='solid'?SOLIDS:g==='stripe'?STRIPES:[],other=g=>g==='solid'?'stripe':'solid',WORD={solid:'solids',stripe:'stripes'};

// The short facts of one shot: what was hit first, what dropped, what touched a cushion after the first hit.
export function facts(log){
  const f={first:0,firstT:Infinity,pots:[],scratch:false,railed:new Set(),cueRails:0,banks:[],jaws:0,cueRailsBefore:[]},rail={};
  for(const e of log){
    if(e.type==='hit'&&e.a===0&&!f.first){f.first=e.b;f.firstT=e.t;f.spot=[e.x,e.z]}
    else if(e.type==='rail'||e.type==='jaw'){
      if(e.t>=f.firstT)f.railed.add(e.a);if(e.a===0){f.cueRails++;if(!f.first&&e.type==='rail')f.cueRailsBefore.push(e.b)}
      if(e.type==='rail')(rail[e.a]=rail[e.a]||[]).push(e.b);
    }
    else if(e.type==='pot'){if(e.a===0)f.scratch=true;else{f.pots.push({ball:e.a,pocket:e.b,t:e.t,rails:(rail[e.a]||[]).slice()});if((rail[e.a]||[]).length)f.banks.push(e.a)}}
  }
  return f;
}

export class Match{
  constructor(o={}){
    Object.assign(this,{id:'m'+Date.now().toString(36),rival:'regular',best:1,seed:1,rack:0,turn:0,starter:0,names:['You','Computer'],wins:[0,0],over:false,took:[99,99],perfect:false},o);if(!o.down)this.fresh();   // took: shots of each player in this rack. A match from an older save does not know, so it counts as many
  }
  fresh(){this.breaking=true;this.open=true;this.group=[null,null];this.hand='kitchen';this.offer=null;this.down=[];this.by={};this.shots=0;this.winner=-1;this.scratches=[0,0];this.streak=0;this.line='';this.why='';this.took=[0,0];this.perfect=false;return this}
  get rackId(){return this.id+'.'+this.rack}
  left(p=this.turn){const g=this.group[p];return g?ballsOf(g).filter(b=>!this.down.includes(b)):[]}
  onEight(p=this.turn){return !this.breaking&&!!this.group[p]&&!this.left(p).length}
  // What may the cue ball touch first?
  legal(p=this.turn){const up=b=>!this.down.includes(b);if(this.breaking)return [...SOLIDS,8,...STRIPES].filter(up);if(!this.group[p])return [...SOLIDS,...STRIPES].filter(up);const l=this.left(p);return l.length?l:[8]}
  // The next rack of a series. The players take turns with the break.
  next(){this.rack++;this.starter=1-this.starter;this.turn=this.starter;return this.fresh()}
  save(){const {id,rival,best,seed,rack,turn,starter,names,wins,breaking,open,group,hand,offer,down,by,shots,winner,scratches,streak,over,line,took,perfect}=this;return JSON.parse(JSON.stringify({id,rival,best,seed,rack,turn,starter,names,wins,breaking,open,group,hand,offer,down,by,shots,winner,scratches,streak,over,line,took,perfect}))}

  // log: from the physics. called: pocket for the 8, or -1. Gives back what to do and says it in one line.
  judge(log,called=-1){
    const f=facts(log),p=this.turn,them=1-p,me=this.names[p],you=p===0,mine=this.group[p],eight=f.pots.find(q=>q.ball===8),balls=f.pots.filter(q=>q.ball!==8),wasEight=this.onEight(p),r={facts:f,foul:null,respot:[],cue:false,keep:false,assigned:null,win:-1,line:''};
    const has=you?'You':me;this.shots++;this.took[p]++;this.offer=null;for(const q of balls)if(!this.down.includes(q.ball))this.down.push(q.ball);
    const give=(line)=>{this.turn=them;this.hand='any';r.cue=true;r.line=line;this.streak=0},stop=()=>{this.line=r.line;return r};
    if(f.scratch)this.scratches[p]++;

    if(this.breaking){
      const legal=balls.length>0||!!eight||[...f.railed].filter(b=>b>0).length>=4;if(eight)r.respot.push(8);
      if(!f.scratch&&f.first)for(const q of balls)this.by[q.ball]=p;
      if(f.scratch){r.foul='scratch';this.breaking=false;give(`The cue ball went in on the break. Ball in hand for ${you?this.names[1]:'you'}.`)}
      else if(!f.first||!legal){r.foul='break';r.line=!f.first?`${has} missed the rack.`:'Not enough balls reached a cushion on the break.';this.turn=them;this.offer='break';r.cue=true;this.streak=0}
      else{this.breaking=false;this.hand=false;if(balls.length||eight){r.keep=true;if(you&&balls.length>1)this.perfect=r.perfect=true;r.line=r.perfect?`Perfect break: ${count(balls.length).toLowerCase()} down, and the table is open.`:eight&&!balls.length?'The 8 goes back on its spot. Shoot again.':`${count(balls.length)} down on the break. The table stays open.`}else{this.turn=them;r.line='Fair break. The table is open.'}}
      return stop();
    }

    const okFirst=!!f.first&&this.legalAt(p,f.first,wasEight),foul=f.scratch?'scratch':!f.first?'miss':!okFirst?'wrong':!f.pots.length&&!f.railed.size?'rail':null;r.foul=foul;this.hand=false;
    if(eight){
      const good=wasEight&&!foul&&eight.pocket===called;this.winner=good?p:them;this.wins[this.winner]++;r.win=this.winner;this.down.push(8);if(good)this.by[8]=p;
      r.line=good?`${has} sank the 8 in the ${POCKETS[called].name} pocket.`:!wasEight?`The 8 went in too early. ${you?'You lose':me+' loses'} the rack.`:foul?`Foul while sinking the 8. ${you?'You lose':me+' loses'} the rack.`:`The 8 dropped in the wrong pocket. ${you?'You lose':me+' loses'} the rack.`;
      if(this.wins[this.winner]>this.best/2)this.over=true;return stop();
    }
    if(foul){give({scratch:'The cue ball went in.',miss:'No ball was hit.',wrong:mine?`Wrong ball first: ${wasEight?'the 8 was next':`${you?'you are':me+' is'} on ${WORD[mine]}`}.`:'The 8 cannot be hit first on an open table.',rail:'No ball reached a cushion after the hit.'}[foul]+` Ball in hand for ${you?this.names[1]:'you'}.`);return stop()}
    for(const q of balls)this.by[q.ball]=p;
    if(!mine&&balls.length){const g=kind(balls[0].ball);this.group[p]=g;this.group[them]=other(g);this.open=false;r.assigned=g;const n=balls.filter(q=>kind(q.ball)===g).length;r.keep=true;this.streak+=n;r.line=`${has} ${you?'are':'is'} on ${WORD[g]}.`;return stop()}
    const own=balls.filter(q=>kind(q.ball)===mine).length;
    if(own){r.keep=true;this.streak+=own;r.line=this.left(p).length?`${count(own)} down. ${you?'Keep going':me+' keeps shooting'}.`:you?'Your group is clear. Call a pocket for the 8.':`${me} is on the 8.`}
    else{this.turn=them;this.streak=0;const turn=you?this.names[1]+"'s turn.":'Your turn.';r.line=balls.length?`That was ${you?'their':'your'} ball. ${turn}`:turn}
    return stop();
  }
  legalAt(p,ball,wasEight){const g=this.group[p];if(!g)return ball!==8;return wasEight?ball===8:kind(ball)===g}
  // After an illegal break: take the table as it is with ball in hand, or break again yourself.
  choose(again){this.offer=null;if(again){const {wins}=this;this.fresh();this.wins=wins;this.starter=this.turn}else{this.breaking=false;this.hand='any'}return this}
  // Group balls somebody sank by the rules, for the payout
  legalPots(p=0){const g=this.group[p];return Object.entries(this.by).filter(([b,q])=>q===p&&kind(+b)===g).length}
}
const count=n=>['No ball','One ball','Two balls','Three balls','Four balls','Five balls','Six balls'][n]||n+' balls';
