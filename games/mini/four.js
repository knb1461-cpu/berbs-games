// Four in a Row: drop discs, connect four. Four bots, or two players on one keyboard.

// The bot. Needs nothing from outside, because it runs in the background (see brain.js).
// board: 42 numbers from the top left, 0 empty, 1 Coral, 2 Gold. level 0 Easy, 1 Medium, 2 Hard, 3 Boss.
function fourBrain(){
  const LINES=[],AT=Array.from({length:42},()=>[]),ORDER=[3,2,4,1,5,0,6],GOOD=[0,1,9,60,0],WIN=10000;
  for(let r=0;r<6;r++)for(let c=0;c<7;c++)for(const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]]){if(r+3*dr>5||c+3*dc<0||c+3*dc>6)continue;const l=[0,1,2,3].map(t=>(r+t*dr)*7+c+t*dc);l.forEach(i=>AT[i].push(LINES.length));LINES.push(l)}
  const high=new Int8Array(7),have=[null,new Int8Array(LINES.length),new Int8Array(LINES.length)],SIZE=1<<19,keyLo=new Int32Array(SIZE),keyHi=new Int32Array(SIZE),what=new Int16Array(SIZE),info=new Int16Array(SIZE);
  let seed=42042;const rnd=()=>{seed=Math.imul(seed^seed>>>15,2246822507);seed=Math.imul(seed^seed>>>13,3266489909);return (seed^=seed>>>16)|0},Z=Array.from({length:4},()=>Int32Array.from({length:42},rnd));
  let value=0,count=0,lo=0,hi=0,nodes=0,stopAt=0,out=false,sharp=false,began=1,mark=-1;
  // value: how good the open lines are for Coral, kept up to date with every disc.
  function put(c,p){
    const i=(5-high[c]++)*7+c,a=have[p],b=have[3-p],s=p===1?1:-1;let won=false;count++;lo^=Z[p-1][i];hi^=Z[p+1][i];
    for(const l of AT[i]){if(!b[l]){value+=s*(GOOD[a[l]+1]-GOOD[a[l]]);if(a[l]===3)won=true}else if(!a[l])value+=s*GOOD[b[l]];a[l]++}return won;
  }
  function take(c,p){
    const i=(5- --high[c])*7+c,a=have[p],b=have[3-p],s=p===1?1:-1;count--;lo^=Z[p-1][i];hi^=Z[p+1][i];
    for(const l of AT[i]){a[l]--;if(!b[l])value-=s*(GOOD[a[l]+1]-GOOD[a[l]]);else if(!a[l])value-=s*GOOD[b[l]]}
  }
  const wins=(c,p)=>{const i=(5-high[c])*7+c;for(const l of AT[i])if(have[p][l]===3)return true;return false};
  // Three in a line with the fourth place still up in the air. When the board fills up, whoever began the game gets the places
  // in rows one, three and five, the other one those in rows two, four and six. So a threat in the right row wins at the end.
  function threats(){
    let n=0;
    for(let c=0;c<7;c++){
      let some=false;
      for(let h=high[c]+1;h<6;h++){
        const i=(5-h)*7+c,owner=h%2?3-began:began;let one=false,two=false;for(const l of AT[i]){if(have[1][l]===3)one=true;if(have[2][l]===3)two=true}
        if(one)n+=owner!==1?15:some?14:90;if(two)n-=owner!==2?15:some?14:90;
        if(one&&two)break;if(one||two)some=true;
      }
    }
    return n;
  }
  function look(p,depth,alpha,beta){
    if((++nodes&1023)===0&&Date.now()>stopAt)out=true;if(out)return 0;
    if(count===42)return 0;for(let c=0;c<7;c++)if(high[c]<6&&wins(c,p))return WIN-count;
    if(depth<=0){const v=sharp?value+threats():value;return (p===1?v:-v)+3}
    const slot=(lo^p)&SIZE-1,known=keyLo[slot]===lo&&keyHi[slot]===(hi^p)&&info[slot];let first=-1;const start=alpha;
    if(known){first=known&7;const d=known>>5,kind=known>>3&3,v=what[slot];if(d>=depth&&(kind===1||kind===2&&v>=beta||kind===3&&v<=alpha))return v}
    let top=-32000,choice=ORDER.find(c=>high[c]<6);
    for(let k=-1;k<7;k++){
      const c=k<0?first:ORDER[k];if(c<0||c>6||k>=0&&c===first||high[c]>5)continue;
      put(c,p);const v=-look(3-p,depth-1,-beta,-alpha);take(c,p);if(out)return 0;if(v>top){top=v;choice=c;if(v>alpha){alpha=v;if(v>=beta)break}}
    }
    keyLo[slot]=lo;keyHi[slot]=hi^p;what[slot]=top;info[slot]=choice|(top>=beta?2:top>start?1:3)<<3|depth<<5;return top;
  }
  function load(board){high.fill(0);have[1].fill(0);have[2].fill(0);value=count=lo=hi=0;for(let r=5;r>=0;r--)for(let c=0;c<7;c++)if(board[r*7+c])put(c,board[r*7+c])}
  // Medium is as strong as the only bot this game had at first.
  const LEVELS=[{depth:1,noise:18,wild:.45},{depth:4,noise:3},{depth:8,noise:1},{time:900}];
  return {
    think(board,p,level,time){
      load(board);out=false;nodes=0;const open=ORDER.filter(c=>high[c]<6),L=LEVELS[level];if(!open.length)return null;
      // What was worked out before is only right for the same way of judging.
      sharp=level===3;began=count%2?3-p:p;const way=began+(sharp?2:0);if(way!==mark){mark=way;info.fill(0)}
      if(L.wild&&Math.random()<L.wild)return {col:open[Math.floor(Math.random()*open.length)],score:0,depth:0};
      const now=open.find(c=>wins(c,p));if(now!==undefined)return {col:now,score:WIN,depth:1};
      if(L.depth){
        stopAt=Date.now()+4000;let top=-1e9,col=open[0],score=0;
        for(const c of open){put(c,p);const v=-look(3-p,L.depth-1,-32000,32000);take(c,p);const w=v+(Math.random()-.5)*2*L.noise;if(w>top){top=w;col=c;score=v}}
        return {col,score,depth:L.depth};
      }
      if(!count)return {col:3,score:0,depth:0};   // the middle is the best start there is
      stopAt=Date.now()+(time||L.time);let col=open[0],score=0,done=0;
      for(let d=2;d<=42-count+1&&!out;d++){
        let alpha=-32000,best=-1;for(const c of [col,...open.filter(c=>c!==col)]){put(c,p);const v=-look(3-p,d-1,-32000,-alpha);take(c,p);if(out)break;if(v>alpha){alpha=v;best=c}}
        if(best>=0&&!out){col=best;score=alpha;done=d;if(Math.abs(score)>WIN-50)break}
      }
      return {col,score,depth:done};
    }
  };
}

function startFour(key,on){
  const book=openBook('four'),brain=startBrain(fourBrain),fingers=matchMedia('(pointer:coarse)').matches,names=['','Coral','Gold'],board=Array(42).fill(0),lines=[],moves=[],won=[0,0,0];
  for(let r=0;r<6;r++)for(let col=0;col<7;col++)for(const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]])if(r+3*dr<6&&col+3*dc>=0&&col+3*dc<7)lines.push([0,1,2,3].map(t=>(r+t*dr)*7+col+t*dc));
  stage.innerHTML='<div class="table-game four"><div class="board-wing"><div class="table-mode"><div class="choose" role="group" aria-label="Opponent"><button type="button" id="fourBot">Vs bot</button><button type="button" id="fourFriend">2 players</button></div><div class="counters"><span class="coral">●</span> Coral <b id="wonCoral">0</b> <span class="gold">●</span> Gold <b id="wonGold">0</b></div></div>'+
    '<div class="ruling" id="fourStatus" role="status"></div><div id="fourHand" aria-hidden="true"><span class="hand"><span class="disc"></span></span></div><div id="fourGrid"></div></div>'+
    '<aside class="arc-panel table-aside"><h3>Four in a Row</h3><div class="choose levels" id="levels" role="group" aria-label="How strong the bot is"></div><p id="fourHelp"></p><div class="table-actions"><button type="button" class="chip" id="takeBack">Undo</button><button type="button" class="chip" id="fourHint">Hint</button><button type="button" class="primary" id="fourNew">New game</button></div></aside></div>';
  const grid=$('#fourGrid'),status=$('#fourStatus'),hand=$('#fourHand .hand');
  let bot=book.get('bot',true)!==false,turn=1,opener=1,ticket=0,pause=0,win=null,done=false,col=3,helped=false,hinted=-1;
  const levels=botPicker($('#levels'),book,on,()=>{if(moves.length)helped=true;render();queue()});
  const place=c=>{for(let i=35+c;i>=0;i-=7)if(!board[i])return i;return -1},check=p=>lines.find(l=>l.every(i=>board[i]===p)),waiting=()=>bot&&turn===2&&!done;
  function render(last=-1){
    status.textContent=win?(bot?turn===1?'You win!':levels.bot.name+' wins!':names[turn]+' wins!'):done?'A draw!':waiting()?levels.bot.name+' is thinking…':bot?'Your turn.':names[turn]+' to play.';
    status.dataset.team=turn;grid.dataset.team=turn;$('#wonCoral').textContent=won[1];$('#wonGold').textContent=won[2];
    $('#fourBot').setAttribute('aria-pressed',String(bot));$('#fourFriend').setAttribute('aria-pressed',String(!bot));$('#levels').hidden=!bot;
    $('#fourHelp').textContent=bot?'Connect four discs across, down or diagonally. '+(fingers?'Tap a column to drop one.':'Click a column, press 1 to 7, or steer with the arrow keys.')+' Beat a bot without Undo and Hint to give it a crown.':(fingers?'Take turns and tap a column.':'Coral: A and D move, S drops. Gold: arrow keys, ↓ drops.')+' Whoever loses begins the next game.';
    $('#takeBack').disabled=!moves.length;$('#fourHint').disabled=done||waiting();$('#fourNew').textContent=done?'Play again':'New game';
    for(let c=0;c<7;c++){
      const btn=grid.children[c],data=[];
      for(let r=0;r<6;r++){
        const i=r*7+c,s=btn.children[r+1];s.className='disc team'+board[i]+(win&&win.includes(i)?' winning':'')+(i===last?' newest':'');if(board[i])data.unshift(names[board[i]]);
        if(i===last&&!prefersReduced.matches)s.animate([{transform:'translateY(-'+(110+r*112)+'%)',easing:'cubic-bezier(.5,0,1,.7)'},{transform:'translateY(0)',offset:.72,easing:'ease-out'},{transform:'translateY(-'+(6+r*3)+'%)',offset:.86,easing:'ease-in'},{transform:'translateY(0)'}],{duration:190+r*44});
      }
      btn.classList.toggle('hinted',c===hinted);btn.setAttribute('aria-label','Column '+(c+1)+', '+(data.length?data.join(' ')+' from bottom':'empty'));btn.setAttribute('aria-disabled',String(done||waiting()||place(c)<0));
    }
    point(col);
  }
  // The disc that waits above the board, and where it would land.
  function point(c){
    col=Math.max(0,Math.min(6,c));hand.style.setProperty('--col',col);hand.firstChild.className='disc team'+turn;$('#fourHand').classList.toggle('off',done||waiting());
    grid.querySelectorAll('.landing').forEach(s=>s.classList.remove('landing'));const i=place(col);if(i>=0&&!done&&!waiting())grid.children[col].children[Math.floor(i/7)+1].classList.add('landing');
  }
  function drop(c){
    if(done||c<0||c>6)return;const i=place(c);if(i<0){tone([175],.05);return}
    if(!moves.length)book.add('plays');board[i]=turn;moves.push(i);hinted=-1;win=check(turn);done=!!win||moves.length===42;
    if(win){won[turn]++;if(bot&&turn===1&&!helped){book.add('beat-'+levels.bot.id);levels.show()}}
    if(done){if(!bot)book.add('duels');opener=bot?1:win?3-turn:3-opener}else turn=3-turn;
    col=c;render(i);tone(win?[523,659,784,1047]:[300+c*36,475+c*24],.08);if(win&&(!bot||turn===1))celebration(grid);queue();
  }
  async function queue(){
    const mine=++ticket;if(!waiting())return;
    const at=performance.now(),r=await brain.ask('think',[...board],2,levels.level);if(mine!==ticket||!r)return;
    pause=setTimeout(()=>{if(mine===ticket)drop(r.col)},Math.max(0,560-(performance.now()-at)));
  }
  function reset(){ticket++;clearTimeout(pause);moves.length=0;board.fill(0);turn=opener;win=null;done=false;helped=false;hinted=-1;col=3;render();queue()}
  grid.innerHTML=Array.from({length:7},(_,i)=>'<button type="button" data-col="'+i+'"><b>'+(i+1)+'</b>'+'<span class="disc"></span>'.repeat(6)+'</button>').join('');
  on(grid,'click',e=>{const b=e.target.closest('button');if(b&&!waiting())drop(Number(b.dataset.col))});
  on(grid,'pointermove',e=>{const b=e.target.closest('button');if(b&&e.pointerType==='mouse'&&Number(b.dataset.col)!==col)point(Number(b.dataset.col))});
  on(document,'keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||waiting()||done&&!/^Digit|^Numpad/.test(e.code)&&e.code!=='Space'&&e.code!=='Enter')return;
    const button=e.target.closest&&e.target.closest('button'),wasd={KeyA:-1,KeyD:1,KeyS:0}[e.code],arrows={ArrowLeft:-1,ArrowRight:1,ArrowDown:0}[e.code],d=bot?wasd!==undefined?wasd:arrows:turn===1?wasd:arrows;
    if(/^[1-7]$/.test(e.key)&&!e.repeat){drop(+e.key-1);return}
    if(d!==undefined){e.preventDefault();if(d){point(col+d);tone([300+col*20],.02,.015)}else if(!e.repeat)drop(col);return}
    if((e.code==='Space'||e.code==='Enter')&&!button&&!e.repeat){e.preventDefault();if(done)reset();else drop(col)}
  });
  $('#takeBack').onclick=()=>{
    if(!moves.length)return;ticket++;clearTimeout(pause);helped=true;if(win)won[turn]--;
    const last=()=>board[moves.at(-1)],undo=()=>{const i=moves.pop();turn=board[i];board[i]=0};undo();if(bot)while(moves.length&&turn!==1)undo();
    done=false;win=null;hinted=-1;render();tone([392,300]);queue();
  };
  $('#fourHint').onclick=async()=>{const at=moves.length,mine=ticket;helped=true;const r=await brain.ask('think',[...board],turn,3,500);if(!r||mine!==ticket||at!==moves.length)return;hinted=r.col;point(r.col);render();tone([784,988],.06)};
  $('#fourNew').onclick=reset;
  function mode(b){if(bot===b)return;bot=b;book.put('bot',b);won[1]=won[2]=0;opener=1;reset()}
  $('#fourBot').onclick=()=>mode(true);$('#fourFriend').onclick=()=>mode(false);
  reset();return ()=>{ticket++;clearTimeout(pause);brain.close()};
}
