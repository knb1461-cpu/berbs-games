// The bot of Chess. One function that needs nothing from outside, because it runs in the background (see brain.js).
//   think(state,level)   -> {f,t,promotion,score,depth}   level 0 Easy, 1 Normal, 2 Hard, 3 Boss
//   judge(state,move)    -> how good a move was: {loss,best,score}, in hundredths of a pawn
//   count(state,depth)   -> how many ways the game can go on (for the tests)
// state: {b: 64 letters from a8 to h1, turn: 1 or -1, rights, ep, quiet, past: earlier states}, the way chess-rules.js writes it.
function chessBrain(){
  // The board is 16 wide and only the left half is used. That way "off the board" is a single check: i & 0x88.
  // White is positive: 1 pawn, 2 knight, 3 bishop, 4 rook, 5 queen, 6 king.
  const B=new Int8Array(128),LETTERS='.PNBRQK',KNIGHT=[-33,-31,-18,-14,14,18,31,33],DIAG=[-17,-15,15,17],LINE=[-16,-1,1,16],AROUND=[...DIAG,...LINE];
  const WORTH=[0,100,320,332,505,940,0],MATE=30000,FAR=32000;
  let side=1,rights=0,ep=-1,quiet=0,kings=[0,0],lo=0,hi=0,nodes=0,stopAt=0,out=false,ply=0;
  const past=[],line=[],killers=Array.from({length:80},()=>[0,0]),habit=new Int32Array(13*128);
  let seed=20261228;const rnd=()=>{seed=Math.imul(seed^seed>>>15,2246822507);seed=Math.imul(seed^seed>>>13,3266489909);return (seed^=seed>>>16)|0};
  const Z=Array.from({length:2},()=>({piece:Int32Array.from({length:13*128},rnd),rights:Int32Array.from({length:16},rnd),ep:Int32Array.from({length:128},rnd),side:rnd()}));

  // ---- where a piece likes to stand, seen from White. One table for the middle of the game and one for the end.
  const MID=Array.from({length:7},()=>new Int16Array(128)),END=Array.from({length:7},()=>new Int16Array(128));
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
    const i=r*16+c,far=Math.abs(c-3.5)+Math.abs(r-3.5),mid=c===3||c===4;
    MID[1][i]=[0,60,26,14,8,2,0,0][r]+(mid?[0,0,8,20,20,4,-18,0][r]:c===2||c===5?[0,0,4,6,8,0,0,0][r]:0);END[1][i]=[0,90,58,34,18,8,4,0][r];
    MID[2][i]=26-8*far;END[2][i]=18-7*far;MID[3][i]=14-4*far-(r===7?7:0);END[3][i]=10-3*far;
    MID[4][i]=(r===1?20:0)+(r===7?6-2*Math.abs(c-3.5):0);END[4][i]=r===1?16:0;MID[5][i]=5-1.5*far-(r<5?4:0);END[5][i]=16-5*far;
    MID[6][i]=r===7?[22,34,10,-8,0,-6,36,24][c]:-22*(7-r)-6;END[6][i]=34-11*far;
  }
  const PASSED=[0,110,68,40,22,12,8,0];
  function value(){
    let mid=0,end=0,big=0,wb=0,bb=0;const wp=[0,0,0,0,0,0,0,0,0,0],bp=[0,0,0,0,0,0,0,0,0,0],rooks=[];const top=[9,9,9,9,9,9,9,9,9,9],low=[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1];
    for(let i=0;i<120;i++){
      if(i&0x88){i+=7;continue}const p=B[i];if(!p)continue;const t=p>0?p:-p,at=p>0?i:i^0x70,v=WORTH[t];
      if(t!==1&&t!==6)big+=v;if(p>0){mid+=v+MID[t][at];end+=v+END[t][at]}else{mid-=v+MID[t][at];end-=v+END[t][at]}
      const c=(i&7)+1,r=i>>4;if(t===1){if(p>0){wp[c]++;if(r>low[c])low[c]=r;if(top[c]>8||r<top[c])top[c]=r}else bp[c]++}else if(t===3){if(p>0)wb++;else bb++}else if(t===4)rooks.push(p,c);
    }
    if(wb>1){mid+=26;end+=40}if(bb>1){mid-=26;end-=40}
    for(let i=0;i<rooks.length;i+=2){const p=rooks[i],c=rooks[i+1],own=p>0?wp[c]:bp[c],other=p>0?bp[c]:wp[c];if(!own){const n=other?9:18;if(p>0)mid+=n;else mid-=n}}
    for(let c=1;c<9;c++){
      if(wp[c]){if(wp[c]>1){mid-=11;end-=20}if(!wp[c-1]&&!wp[c+1]){mid-=11;end-=12}}if(bp[c]){if(bp[c]>1){mid+=11;end+=20}if(!bp[c-1]&&!bp[c+1]){mid+=11;end+=12}}
    }
    // Pawns that nothing can stop any more.
    for(let i=16;i<112;i++){
      if(i&0x88){i+=7;continue}const p=B[i];if(p!==1&&p!==-1)continue;let free=true;for(let j=i-16*p;j>=16&&j<112&&free;j-=16*p)for(let d=-1;d<2;d++)if(!(j+d&0x88)&&B[j+d]===-p)free=false;
      if(free){const n=PASSED[p>0?i>>4:7-(i>>4)];if(p>0){mid+=n>>2;end+=n}else{mid-=n>>2;end-=n}}
    }
    // Pawns in front of the king.
    if(big>2600)for(const s of [1,-1]){const k=kings[s>0?0:1],r=k>>4;if(s>0?r===7:r===0){let n=0;for(let d=-1;d<2;d++){const j=k-16*s+d;if(!(j&0x88)&&B[j]!==s)n+=B[j-16*s]===s?5:14}if(s>0)mid-=n;else mid+=n}}
    const k=big>6200?1:big/6200;return Math.round((mid*k+end*(1-k))*side)+8;
  }

  // ---- moves are one number: from, to, new piece, kind (1 en passant, 2 castling, 3 two steps)
  const from=m=>m&127,to=m=>m>>7&127,promo=m=>m>>14&7,kind=m=>m>>17&3;
  function attacked(i,by){
    if(!(i+15*by&0x88)&&B[i+15*by]===by||!(i+17*by&0x88)&&B[i+17*by]===by)return true;
    for(let k=0;k<8;k++){const j=i+KNIGHT[k];if(!(j&0x88)&&B[j]===2*by)return true}
    for(let k=0;k<8;k++){const d=AROUND[k];let j=i+d;if(!(j&0x88)&&B[j]===6*by)return true;for(;!(j&0x88);j+=d){const p=B[j]*by;if(B[j]){if(p===5||p===(k<4?3:4))return true;break}}}
    return false;
  }
  function moves(all){
    const list=[],s=side;
    for(let i=0;i<120;i++){
      if(i&0x88){i+=7;continue}const p=B[i]*s;if(p<=0)continue;
      if(p===1){
        const up=-16*s,last=s>0?0:7,j=i+up;
        if(!B[j]){if(j>>4===last){list.push(i|j<<7|5<<14);if(all)list.push(i|j<<7|2<<14,i|j<<7|4<<14,i|j<<7|3<<14)}else if(all){list.push(i|j<<7);if(i>>4===(s>0?6:1)&&!B[j+up])list.push(i|j+up<<7|3<<17)}}
        for(const d of [-1,1]){const q=j+d;if(q&0x88)continue;if(B[q]*s<0){if(q>>4===last){list.push(i|q<<7|5<<14);if(all)list.push(i|q<<7|2<<14,i|q<<7|4<<14,i|q<<7|3<<14)}else list.push(i|q<<7)}else if(q===ep)list.push(i|q<<7|1<<17)}
      }else if(p===2||p===6){
        for(const d of p===2?KNIGHT:AROUND){const j=i+d;if(!(j&0x88)&&(B[j]*s<0||all&&!B[j]))list.push(i|j<<7)}
        if(all&&p===6&&rights&(s>0?3:12)&&!attacked(i,-s)){
          if(rights&(s>0?1:4)&&!B[i+1]&&!B[i+2]&&!attacked(i+1,-s))list.push(i|i+2<<7|2<<17);
          if(rights&(s>0?2:8)&&!B[i-1]&&!B[i-2]&&!B[i-3]&&!attacked(i-1,-s))list.push(i|i-2<<7|2<<17);
        }
      }else for(const d of p===3?DIAG:p===4?LINE:AROUND)for(let j=i+d;!(j&0x88);j+=d){if(!B[j]){if(all)list.push(i|j<<7);continue}if(B[j]*s<0)list.push(i|j<<7);break}
    }
    return list;
  }
  const flip=(p,i)=>{const k=(p+6)*128+i;lo^=Z[0].piece[k];hi^=Z[1].piece[k]};
  const LOSE=new Uint8Array(128).fill(15);LOSE[116]=12;LOSE[119]=14;LOSE[112]=13;LOSE[4]=3;LOSE[7]=11;LOSE[0]=7;
  function go(m){
    const f=from(m),t=to(m),k=kind(m),p=B[f],taken=k===1?-side:B[t];past.push(taken,rights,ep,quiet,lo,hi);line.push(lo,hi);
    flip(p,f);B[f]=0;if(k===1){const q=t+16*side;flip(-side,q);B[q]=0}else if(taken)flip(taken,t);
    const n=promo(m)?promo(m)*side:p;B[t]=n;flip(n,t);if(p===6*side)kings[side>0?0:1]=t;
    if(k===2){const a=t>f?f+3:f-4,b=(f+t)/2;flip(4*side,a);flip(4*side,b);B[a]=0;B[b]=4*side}
    if(ep>=0){lo^=Z[0].ep[ep];hi^=Z[1].ep[ep]}ep=k===3?(f+t)/2:-1;if(ep>=0){lo^=Z[0].ep[ep];hi^=Z[1].ep[ep]}
    const r=rights&LOSE[f]&LOSE[t];if(r!==rights){lo^=Z[0].rights[rights]^Z[0].rights[r];hi^=Z[1].rights[rights]^Z[1].rights[r];rights=r}
    quiet=taken||p===side?0:quiet+1;side=-side;lo^=Z[0].side;hi^=Z[1].side;ply++;
  }
  function back(m){
    ply--;side=-side;const f=from(m),t=to(m),k=kind(m);line.length-=2;hi=past.pop();lo=past.pop();quiet=past.pop();ep=past.pop();rights=past.pop();const taken=past.pop();
    const p=promo(m)?side:B[t];B[f]=p;if(k===1){B[t]=0;B[t+16*side]=-side}else B[t]=taken;if(p===6*side)kings[side>0?0:1]=f;
    if(k===2){const a=t>f?f+3:f-4;B[a]=4*side;B[(f+t)/2]=0}
  }
  const safe=()=>!attacked(kings[side>0?1:0],side);   // after go(): is the king of whoever just moved safe?
  const again=()=>{for(let i=line.length-4,n=0;i>=0&&n<quiet;i-=4,n+=2)if(line[i]===lo&&line[i+1]===hi)return true;return false};

  // ---- looking ahead
  const SIZE=1<<18,keyLo=new Int32Array(SIZE),keyHi=new Int32Array(SIZE),what=new Int32Array(SIZE),worth=new Int16Array(SIZE),deep=new Int8Array(SIZE),sort=new Int8Array(SIZE);
  const rate=(m,first)=>{if(m===first)return 1e7;const t=B[to(m)];if(t||kind(m)===1)return 1e6+WORTH[t?Math.abs(t):1]*10-Math.abs(B[from(m)]);if(promo(m))return 9e5+promo(m);const k=killers[ply]||[0,0];return m===k[0]?8e5:m===k[1]?7e5:habit[(B[from(m)]+6)*128+to(m)]};
  function best(list,marks,i){let k=i;for(let j=i+1;j<list.length;j++)if(marks[j]>marks[k])k=j;const m=list[k],q=marks[k];list[k]=list[i];marks[k]=marks[i];list[i]=m;marks[i]=q;return m}
  const late=()=>{if((++nodes&2047)===0&&Date.now()>stopAt)out=true;return out};
  // Only captures, until things calm down. Otherwise the bot would stop counting in the middle of an exchange.
  function calm(alpha,beta){
    if(late())return 0;const now=value();if(now>=beta||ply>70)return now;if(now>alpha)alpha=now;
    const list=moves(false),marks=list.map(m=>rate(m,0));let top=now;
    for(let i=0;i<list.length;i++){
      const m=best(list,marks,i),t=B[to(m)];if(!promo(m)&&now+WORTH[t?Math.abs(t):1]+160<alpha)continue;
      go(m);if(!safe()){back(m);continue}const v=-calm(-beta,-alpha);back(m);if(out)return 0;
      if(v>top){top=v;if(v>alpha){alpha=v;if(v>=beta)break}}
    }
    return top;
  }
  function look(depth,alpha,beta,free){
    if(late())return 0;if(quiet>=100||again())return 0;
    const check=attacked(kings[side>0?0:1],-side);if(check)depth++;if(depth<=0||ply>60)return calm(alpha,beta);
    const slot=lo&SIZE-1,known=keyLo[slot]===lo&&keyHi[slot]===hi&&sort[slot],start=alpha;let first=0;
    if(known){first=what[slot];if(deep[slot]>=depth){let v=worth[slot];if(v>MATE-200)v-=ply;else if(v<200-MATE)v+=ply;if(known===1||known===2&&v>=beta||known===3&&v<=alpha)return v}}
    // Would it even help the other side to move twice? Then this line needs no closer look.
    if(free&&!check&&depth>=3&&beta<MATE-200){
      let big=false;for(let i=0;i<120&&!big;i++){if(i&0x88){i+=7;continue}const p=B[i]*side;if(p>1&&p<6)big=true}
      if(big&&value()>=beta){
        past.push(ep,lo,hi);line.push(lo,hi);if(ep>=0){lo^=Z[0].ep[ep];hi^=Z[1].ep[ep]}ep=-1;side=-side;lo^=Z[0].side;hi^=Z[1].side;ply++;const q=quiet;quiet=0;
        const v=-look(depth-3,-beta,1-beta,false);ply--;quiet=q;side=-side;line.length-=2;hi=past.pop();lo=past.pop();ep=past.pop();if(out)return 0;if(v>=beta)return beta;
      }
    }
    const list=moves(true),marks=list.map(m=>rate(m,first));let top=-FAR,choice=0,n=0;
    for(let i=0;i<list.length;i++){
      const m=best(list,marks,i),plain=marks[i]<7e5;go(m);if(!safe()){back(m);continue}n++;
      let v;if(n>1){v=-look(depth-1-(plain&&n>4&&depth>=3&&!check?1:0),-alpha-1,-alpha,true);if(v>alpha&&!out)v=-look(depth-1,-beta,-alpha,true)}else v=-look(depth-1,-beta,-alpha,true);
      back(m);if(out)return 0;
      if(v>top){top=v;choice=m;if(v>alpha){alpha=v;if(v>=beta){if(plain){const k=killers[ply];if(k&&k[0]!==m){k[1]=k[0];k[0]=m}habit[(B[from(m)]+6)*128+to(m)]+=depth*depth}break}}}
    }
    if(!n)return check?ply-MATE:0;
    keyLo[slot]=lo;keyHi[slot]=hi;what[slot]=choice;deep[slot]=depth;sort[slot]=top>=beta?2:top>start?1:3;worth[slot]=top>MATE-200?top+ply:top<200-MATE?top-ply:top;
    return top;
  }

  // ---- in and out
  function set(s){
    B.fill(0);lo=hi=0;for(let i=0;i<64;i++){const c=s.b[i];if(c==='.')continue;const n=LETTERS.indexOf(c.toUpperCase()),p=c===c.toUpperCase()?n:-n,at=(i>>3)*16+(i&7);B[at]=p;flip(p,at);if(n===6)kings[p>0?0:1]=at}
    side=s.turn;rights=(s.rights.includes('K')?1:0)|(s.rights.includes('Q')?2:0)|(s.rights.includes('k')?4:0)|(s.rights.includes('q')?8:0);ep=s.ep>=0?(s.ep>>3)*16+(s.ep&7):-1;quiet=s.quiet||0;ply=0;
    lo^=Z[0].rights[rights];hi^=Z[1].rights[rights];if(ep>=0){lo^=Z[0].ep[ep];hi^=Z[1].ep[ep]}if(side<0){lo^=Z[0].side;hi^=Z[1].side}
  }
  function load(s){past.length=line.length=0;const old=[];for(const q of s.past||[]){set(q);old.push(lo,hi)}set(s);line.push(...old);out=false;nodes=0;habit.fill(0);for(const k of killers)k[0]=k[1]=0}
  const legal=()=>moves(true).filter(m=>{go(m);const ok=safe();back(m);return ok});
  const small=i=>(i>>4)*8+(i&7),plain=(m,score,depth)=>({f:small(from(m)),t:small(to(m)),promotion:promo(m)?LETTERS[promo(m)]:'',score,depth});
  // Every move, looked at d half-moves deep. When the time runs out on the way, the answer is the best of those that were done.
  function round(list,d){
    let alpha=-FAR,choice=0;
    for(let i=0;i<list.length;i++){const m=list[i];go(m);let v;if(i){v=-look(d-1,-alpha-1,-alpha,true);if(v>alpha&&!out)v=-look(d-1,-FAR,-alpha,true)}else v=-look(d-1,-FAR,FAR,true);back(m);if(out)break;if(v>alpha){alpha=v;choice=m}}
    if(choice){list.splice(list.indexOf(choice),1);list.unshift(choice)}   // it goes first in the next round
    return {m:choice,score:alpha};
  }
  // Deeper and deeper, until the time is up.
  function deepen(list,time,most){
    stopAt=Date.now()+time;let found=list[0],score=0,done=0;
    for(let d=1;d<=most&&!out;d++){const r=round(list,d);if(r.m){found=r.m;score=r.score}if(!out)done=d;if(Math.abs(score)>MATE-100)break}
    return {m:found,score,depth:done};
  }
  // Measured against simulated people (tests/suites/board-rules.cjs): somebody who just learned the rules wins about every second
  // game against Easy. Medium is a little stronger than the only bot this game had at first.
  const LEVELS=[{depth:1,noise:230,wild:.3},{depth:1,noise:80,wild:.05},{depth:3,noise:14,time:900},{time:1300}];
  return {
    think(s,level,time){
      load(s);const list=legal(),L=LEVELS[level];if(!list.length)return null;for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
      if(L.wild&&Math.random()<L.wild)return plain(list[0],0,0);
      if(!L.depth){const r=deepen(list,time||L.time,40);return plain(r.m,r.score,r.depth)}
      // The weaker ones look at every move, and then they are not quite sure any more what they saw. A move that is too far
      // behind to be mixed up with the best one only counts as "worse".
      stopAt=Date.now()+(time||L.time||1500);let seen=null,done=0;
      for(let d=1;d<=L.depth;d++){
        const marks=[];let top=-FAR;for(const m of list){go(m);const v=-look(d-1,-FAR,Math.min(FAR,2*L.noise+1-top),true);back(m);if(out)break;marks.push(v);if(v>top)top=v}
        if(out)break;seen=marks;done=d;
      }
      let top=-1e9,at=0;if(seen)seen.forEach((v,i)=>{const w=v+(Math.random()-.5)*2*L.noise;if(w>top){top=w;at=i}});
      return plain(list[at],seen?seen[at]:0,done);
    },
    // The best move and the one that was played, always looked at equally deep.
    judge(s,move,time=420){
      load(s);const list=legal(),mine=list.find(m=>small(from(m))===move.f&&small(to(m))===move.t&&(!promo(m)||LETTERS[promo(m)]===(move.promotion||'Q')));if(!mine)return null;
      stopAt=Date.now()+time;let best=mine,top=0,score=0,done=0;
      for(let d=1;d<=30&&!out;d++){
        const r=round(list,d);if(out||!r.m)break;let v=r.score;
        if(r.m!==mine){go(mine);v=-look(d-1,-FAR,FAR,true);back(mine);if(out)break}
        best=r.m;top=r.score;score=Math.min(v,top);done=d;if(Math.abs(top)>MATE-100)break;
      }
      return {loss:top-score,best:plain(best,top,done),score};
    },
    count(s,depth){load(s);const walk=d=>{if(!d)return 1;let n=0;for(const m of moves(true)){go(m);if(safe())n+=walk(d-1);back(m)}return n};return walk(depth)},
    speed:()=>nodes
  };
}
