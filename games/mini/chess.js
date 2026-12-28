// Chess, normal and crazy: the page. The rules are in chess-rules.js, the bot is in chess-brain.js.
// Crazy: every legal move is brilliant. Normal: a bar shows who is ahead, and every move of yours gets an honest opinion.
function startChess(key,on){
  const rules=ChessRules,book=openBook('chess'),brain=startBrain(chessBrain),PIECES='QRBNP',WORTH={P:1,N:3,B:3,R:5,Q:9};
  const labels={K:'king',Q:'queen',R:'rook',B:'bishop',N:'knight',P:'pawn'};
  const bodies={
    K:'<path d="M32 5v15m-7-9h14" fill="none" stroke-width="5"/><path d="M19 48C16 35 6 30 12 22q6-7 15 0 5-9 10 0 9-7 15 0 5 7-7 26Z"/><path d="M32 23v17m-13 1h26" fill="none"/>',
    Q:'<path d="m11 21 10 10 2-15 9 14 9-14 2 15 10-10-9 27H20Z"/><path d="M19 41q13-5 26 0" fill="none"/><circle cx="10" cy="18" r="4"/><circle cx="23" cy="12" r="4"/><circle cx="41" cy="12" r="4"/><circle cx="54" cy="18" r="4"/>',
    B:'<circle cx="32" cy="10" r="4"/><path d="M32 14Q8 31 24 40l-6 9h28l-6-9q11-8 0-19l-9 11 6-14Z"/><path d="M23 40h18" fill="none"/>',
    R:'<path d="M21 46l3-19-8-6V9h8v7h5V9h6v7h5V9h8v12l-8 6 3 19Z"/><path d="M23 27h18m-21 17h24" fill="none"/>',
    N:'<path d="M17 49q1-10 13-19l-13 6-6-7 12-15 1-7 9 5 7-3v5q13 8 9 35Z"/><path d="M36 15q10 10 7 28M23 22l3-1m-8 10 2-2" fill="none"/>',
    P:'<path d="M20 49q8-9 8-18a11 11 0 1 1 8 0q0 9 8 18Z"/><path d="M25 33h14" fill="none"/>'
  };
  function piece(p){
    const light=rules.side(p)>0;
    return '<svg aria-hidden="true" viewBox="0 0 64 64" class="chesspiece"><g fill="'+(light?'#fff9de':'#251644')+'" stroke="'+(light?'#1a0d31':'#e1ceff')+'" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round">'+bodies[p.toUpperCase()]+'<path d="M18 46h28l6 10H12Z"/></g></svg>';
  }
  stage.innerHTML='<div class="chesslayout"><div class="chess-left"><div class="chess-modes"><div class="choose" role="group" aria-label="Chess mode"><button type="button" id="normal">Normal</button><button type="button" id="crazy">Crazy</button></div><div class="choose" role="group" aria-label="Opponent"><button type="button" id="bot">Vs bot</button><button type="button" id="friend">2 players</button></div></div>'+
    '<div id="checkStatus" role="status"></div><div class="board-row"><div class="evalbar" id="evalbar" hidden><i></i></div><div class="board-rim"><div id="chessboard" aria-label="Chess board"></div><div id="promote" hidden></div></div></div></div>'+
    '<aside class="chess-panel"><div class="choose levels" id="levels" role="group" aria-label="How strong the bot is"></div><div id="verdict" aria-live="polite"></div><div class="taken" id="taken"></div><div class="movesWrap"><h3>Moves</h3><div id="moves"></div></div><div class="chess-actions"><button type="button" class="chip" id="undo">Undo</button><button type="button" class="chip" id="hintMove">Hint</button><button type="button" class="chip" id="flip">Flip board</button><button type="button" class="chip" id="swap"></button><button type="button" class="primary" id="newChess">New game</button></div><p class="hint"></p></aside></div>';
  const grid=$('#chessboard'),status=$('#checkStatus'),verdict=$('#verdict'),promotion=$('#promote'),log=$('#moves'),bar=$('#evalbar');
  let vsBot=book.get('bot',true)!==false,crazy=book.get('crazy',true)!==false,me=1,flip=false,selected=-1,game=[],position,options,end,drag=null,blocks=null,ticket=0,helped=false,hint=null,ahead=0,cursor=52,keyed=false,pause=0;
  const banter=['Somewhere, a grandmaster just stood up.','The crowd goes absolutely feral.','That square will never be the same.','The bishop just requested an autograph.','Calculated twelve moves ago. Probably.','The chess board is asking for a replay.','The pawns are starting a fan club.','The engine needs a minute.'];
  const levels=botPicker($('#levels'),book,on,()=>{if(game.length>(me===1?1:2))helped=true;render();queueBot()});
  const sideName=s=>s===1?'White':'Black',current=()=>game.at(-1),botsTurn=()=>vsBot&&!end&&position.turn!==me;
  const forBrain=s=>({b:s.b.join(''),turn:s.turn,rights:s.rights,ep:s.ep,quiet:s.quiet,past:game.slice(0,-1).slice(-s.quiet||game.length).map(o=>({b:o.s.b.join(''),turn:o.s.turn,rights:o.s.rights,ep:o.s.ep,quiet:0}))});

  function setup(){
    ticket++;clearTimeout(pause);selected=-1;blocks=hint=null;promotion.hidden=true;helped=false;ahead=0;flip=vsBot&&me===-1;
    position=rules.initial();options=rules.legal(position);end='';game=[{s:position,hash:rules.hash(position,options)}];render();queueBot();
  }
  function play(m){
    const mine=!botsTurn(),before=forBrain(position),next=rules.advance(position,m),replies=rules.legal(next);
    const san=rules.notation(position,m,options,next,replies),hash=rules.hash(next,replies),item={s:next,hash,m,san,line:pick(banter)},dragged=drag==='moved';
    if(game.length===1)book.add('plays');
    game.push(item);position=next;options=replies;selected=-1;hint=null;end=rules.result(position,options,game.filter(o=>o.hash===hash).length);
    blocks=null;promotion.hidden=true;render();if(!dragged)glide(m);
    const won=/wins/.test(end)&&position.turn===-me;   // whoever has to move now has lost
    if(end&&vsBot&&won&&!helped){book.add('beat-'+levels.bot.id);levels.show()}else if(end&&!vsBot&&game.length>8)book.add('duels');
    if(crazy){
      tone([660,990,1320],.07);celebration(grid.querySelector('[data-i="'+m.t+'"]'));
      if(!prefersReduced.matches)verdict.animate([{transform:'scale(.87) rotate(-4deg)'},{transform:'scale(1.05) rotate(2deg)'},{transform:'none'}],{duration:350});
    }else{tone([next.b[m.t]&&before.b[m.t]!=='.'?247:330],.075);if(mine)judge(before,m,item)}
    if(end&&(won||!vsBot)&&/wins/.test(end)){tone([523,659,784,1047],.12);celebration(grid)}
    queueBot();
  }
  // The piece slides from where it was. A piece that was dragged is there already.
  function glide(m){
    if(prefersReduced.matches)return;
    const a=grid.querySelector('[data-i="'+m.f+'"]'),b=grid.querySelector('[data-i="'+m.t+'"]'),svg=b&&b.querySelector('.chesspiece');if(!svg)return;
    const p=a.getBoundingClientRect(),q=b.getBoundingClientRect();b.style.zIndex=2;svg.animate([{transform:'translate('+(p.x-q.x)+'px,'+(p.y-q.y)+'px)'},{transform:'none'}],{duration:190,easing:'ease-out'}).finished.then(()=>{b.style.zIndex=''}).catch(()=>{});
  }
  async function queueBot(){
    const mine=++ticket;if(!botsTurn())return;
    const at=performance.now(),m=await brain.ask('think',forBrain(position),levels.level);if(mine!==ticket||!m)return;
    // Never faster than a person could follow.
    pause=setTimeout(()=>{if(mine!==ticket)return;const move=options.find(o=>o.f===m.f&&o.t===m.t&&(o.promotion||'')===m.promotion);if(!move)return;if(m.depth)ahead=m.score*position.turn;play(move)},Math.max(0,(crazy?940:560)-(performance.now()-at)));
  }
  async function judge(before,m,item){
    const r=await brain.ask('judge',before,m);if(!r||!game.includes(item))return;
    const other=rules.name(r.best.f)+' to '+rules.name(r.best.t),same=r.best.f===m.f&&r.best.t===m.t;
    item.grade=same||r.loss<=12?['Best move!','']:r.loss<=50?['Good move.','']:r.loss<=120?['Okay.','Even better: '+other+'.']:r.loss<=280?['A mistake.','Better: '+other+'.']:['Ouch!','That gives a lot away. Better: '+other+'.'];
    ahead=r.score*before.turn;if(!crazy)render(true);
  }
  function chooseSquare(i){
    if(end||blocks||botsTurn())return;
    const moves=options.filter(m=>m.f===selected&&m.t===i);
    if(moves.length>1){
      blocks=moves;promotion.hidden=false;
      promotion.innerHTML='<div class="promobox"><h3>Promote pawn</h3>'+moves.map((m,j)=>'<button data-promote="'+j+'" aria-label="Promote to '+labels[m.promotion]+'">'+piece(position.turn===1?m.promotion:m.promotion.toLowerCase())+'</button>').join('')+'<button id="cancelPromo" class="chip">Cancel</button></div>';
      promotion.querySelector('button').focus({preventScroll:true});return;
    }
    if(moves.length){play(moves[0]);return}
    selected=(i===selected||rules.side(position.b[i])!==position.turn)?-1:i;renderBoard();
  }
  function renderBoard(){
    const last=current().m,check=rules.check(position),valid=new Set(options.filter(m=>m.f===selected).map(m=>m.t)),mayMove=!end&&!botsTurn();
    const inside=grid.contains(document.activeElement);let html='';
    for(let k=0;k<64;k++){
      const i=flip?63-k:k,p=position.b[i],coord=rules.name(i),has=p!=='.',color=rules.side(p);
      const cls=['sq',((i%8+(i>>3))%2)?'dark':'pale',last&&(i===last.f||i===last.t)?'played':'',selected===i?'selected':'',valid.has(i)?(has?'capture':'dest'):'',check&&p===(position.turn===1?'K':'k')?'danger':'',hint&&(i===hint.f||i===hint.t)?'hinted':'',mayMove&&color===position.turn?'mine':''].join(' ');
      html+='<button type="button" class="'+cls+'" data-i="'+i+'" data-square="'+coord+'" aria-label="'+coord+(has?' '+sideName(color)+' '+labels[p.toUpperCase()]:' empty')+(valid.has(i)?', legal move':'')+'" aria-pressed="'+(selected===i)+'">'+
        (k%8===0?'<span class="rank">'+coord[1]+'</span>':'')+(k>=56?'<span class="file">'+coord[0]+'</span>':'')+
        (has?piece(p):'')+(crazy&&last&&last.t===i?'<b class="brillbadge">!!</b>':'')+'</button>'
    }
    grid.innerHTML=html;if(keyed&&inside)focusCursor();
  }
  const focusCursor=()=>{const b=grid.children[flip?63-cursor:cursor];if(b)b.focus({preventScroll:true})};
  // What each side has taken, and who has more.
  function taken(){
    const left={};for(const p of position.b)left[p]=(left[p]||0)+1;const full={Q:1,R:2,B:2,N:2,P:8};let sum=0;for(const t of PIECES)sum+=WORTH[t]*((left[t]||0)-(left[t.toLowerCase()]||0));
    const row=(s,more)=>{const own=s>0?t=>t.toLowerCase():t=>t,list=[...PIECES].flatMap(t=>Array(Math.max(0,full[t]-(left[own(t)]||0))).fill(own(t)));return '<div><span>'+sideName(s)+' took</span>'+list.map(piece).join('')+(more>0?'<b>+'+more+'</b>':'')+'</div>'};
    return row(1,sum)+row(-1,-sum);
  }
  function render(soft=false){
    if(!soft)renderBoard();
    for(const [id,value] of [['crazy',crazy],['normal',!crazy],['friend',!vsBot],['bot',vsBot]])$('#'+id).setAttribute('aria-pressed',String(value));
    const check=rules.check(position)?' Check!':'',won=/wins/.test(end);
    status.textContent=end?(vsBot&&won?(position.turn===-me?'Checkmate. You win!':'Checkmate. '+levels.bot.name+' wins.'):end):botsTurn()?levels.bot.name+' is thinking…'+check:(vsBot?'Your move.':sideName(position.turn)+' to move.')+check;
    $('#levels').hidden=!vsBot;$('#swap').hidden=!vsBot;$('#swap').textContent=me===1?'Play black':'Play white';$('#undo').disabled=game.length<=(vsBot&&me===-1?2:1);$('#hintMove').disabled=!!end||botsTurn();
    const last=current();
    verdict.classList.toggle('larp',crazy);bar.hidden=crazy;if(!crazy){const n=end&&won?(position.turn===-1?100:0):end?50:50+50*(2/(1+Math.exp(-ahead/260))-1);bar.style.setProperty('--white',n.toFixed(1)+'%');bar.classList.toggle('turned',flip);bar.title=Math.abs(ahead)>9000?'Checkmate is near':'White '+(ahead>=0?'+':'−')+(Math.abs(ahead)/100).toFixed(1)}
    const graded=last.grade||(game.at(-2)&&botsTurn()===false&&vsBot?game.at(-2).grade:null);
    verdict.innerHTML=crazy?(last.m?'<h3>BRILLIANT!!</h3><p>'+last.san+'!! '+last.line+'</p>':'<h3>Crazy Chess</h3><p>Real chess rules. Every legal move gets a brilliant rating.</p>'):
      last.m?'<h3>'+(graded?graded[0]:'Move '+Math.ceil((game.length-1)/2))+'</h3><p>'+(graded&&graded[1]?graded[1]:'Last move: '+last.san)+'</p>':'<h3>Normal Chess</h3><p>The bar next to the board shows who is ahead. After each move you hear how good it was.</p>';
    $('#taken').innerHTML=taken();
    let html='';
    for(let i=1;i<game.length;i+=2){
      const show=n=>game[n]?game[n].san+(crazy?'<b>!!</b>':''):'';
      html+='<div><span>'+((i+1)/2)+'.</span><span>'+show(i)+'</span><span>'+show(i+1)+'</span></div>'
    }
    log.innerHTML=html||'<p>Waiting for move one.</p>';log.scrollTop=log.scrollHeight;
    $('.chess-panel .hint').textContent=vsBot?'Beat a bot without Undo and Hint to give it a crown.':matchMedia('(pointer:coarse)').matches?'Take turns on this device.':'White: WASD and Space. Black: arrow keys and Enter. Or just use the mouse.';
  }
  on(grid,'click',e=>{
    const square=e.target.closest('.sq');if(!square||drag==='moved'){drag=null;return}
    keyed=e.detail===0;cursor=Number(square.dataset.i);chooseSquare(cursor);
  });
  on(grid,'pointerdown',e=>{const sq=e.target.closest('.sq');drag=sq?Number(sq.dataset.i):null;keyed=false});
  // The piece follows the mouse or the finger.
  let lifted=null;
  on(grid,'pointermove',e=>{
    if(typeof drag!=='number'||!e.buttons||end||blocks||botsTurn()||rules.side(position.b[drag])!==position.turn)return;
    const sq=grid.querySelector('[data-i="'+drag+'"]'),q=sq.getBoundingClientRect(),dx=e.clientX-q.x-q.width/2,dy=e.clientY-q.y-q.height/2;
    if(!lifted&&Math.hypot(dx,dy)<q.width*.32)return;
    if(!lifted){lifted=drag;selected=drag;renderBoard()}
    const now=grid.querySelector('[data-i="'+drag+'"]');now.style.zIndex=4;now.querySelector('.chesspiece').style.transform='translate('+dx+'px,'+dy+'px) scale(1.12)';
  });
  on(document,'pointerup',e=>{
    const was=lifted;lifted=null;if(typeof drag!=='number')return;
    if(blocks||end||botsTurn()){drag=null;return}
    const q=grid.getBoundingClientRect(),x=Math.floor((e.clientX-q.x)/q.width*8),y=Math.floor((e.clientY-q.y)/q.height*8),inside=x>=0&&y>=0&&x<8&&y<8,k=y*8+x,dest=inside?(flip?63-k:k):-1;
    if(was===null&&(dest===drag||rules.side(position.b[drag])!==position.turn))return;
    if(dest===drag||dest<0){drag='moved';renderBoard();setTimeout(()=>{if(drag==='moved')drag=null},0);return}
    selected=drag;drag='moved';if(options.some(m=>m.f===selected&&m.t===dest))chooseSquare(dest);else renderBoard();setTimeout(()=>{if(drag==='moved')drag=null},0);
  });
  // Keys: White has WASD, Black has the arrows. Against the bot both work. Space and Enter press the square, as with any button.
  on(document,'keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||!promotion.hidden)return;
    const w={KeyA:-1,KeyD:1,KeyW:-8,KeyS:8}[e.code],a={ArrowLeft:-1,ArrowRight:1,ArrowUp:-8,ArrowDown:8}[e.code],d=vsBot?w||a:position.turn===1?w:a;if(!d)return;
    e.preventDefault();const k=flip?63-cursor:cursor,x=k%8+(Math.abs(d)===1?d:0),y=(k>>3)+(Math.abs(d)===8?d/8:0);if(x<0||x>7||y<0||y>7)return;
    cursor=flip?63-(y*8+x):y*8+x;keyed=true;focusCursor();
  });
  on(promotion,'click',e=>{
    const b=e.target.closest('button');if(!b||!blocks)return;
    if(b.id==='cancelPromo'){blocks=null;promotion.hidden=true;renderBoard();return}
    play(blocks[Number(b.dataset.promote)])
  });
  $('#crazy').onclick=()=>{crazy=true;book.put('crazy',true);render();tone([523,784,1047])};
  $('#normal').onclick=()=>{crazy=false;book.put('crazy',false);render();tone([440])};
  $('#friend').onclick=()=>{vsBot=false;book.put('bot',false);ticket++;clearTimeout(pause);render()};
  $('#bot').onclick=()=>{vsBot=true;book.put('bot',true);helped=game.length>1;selected=-1;blocks=null;promotion.hidden=true;render();queueBot()};
  $('#flip').onclick=()=>{flip=!flip;render()};
  $('#swap').onclick=()=>{me=-me;setup();tone([392,523])};
  $('#newChess').onclick=()=>{setup();tone([392,523])};
  $('#hintMove').onclick=async()=>{
    const mine=ticket,at=game.length;helped=true;const m=await brain.ask('think',forBrain(position),3,700);if(!m||mine!==ticket||at!==game.length)return;
    hint=m;selected=m.f;renderBoard();tone([784,988],.06);
  };
  $('#undo').onclick=()=>{
    ticket++;clearTimeout(pause);if(game.length<=1)return;helped=true;game.pop();if(vsBot)while(game.length>1&&current().s.turn!==me)game.pop();
    position=current().s;options=rules.legal(position);end='';selected=-1;blocks=hint=null;promotion.hidden=true;render();queueBot();
  };
  setup();return ()=>{ticket++;clearTimeout(pause);brain.close()};
}
