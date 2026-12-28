'use strict';
// Chess, Four in a Row and Match Mix in the page: mouse, keys and fingers, bots and their crowns, two players, records.
const {launch,sleep,suite,BASE}=require('../driver.cjs');
const HOME='berbs.games.',get=k=>'JSON.parse(localStorage.getItem('+JSON.stringify(HOME+k)+')||"null")';
(async()=>{const b=await launch(),t=suite('Board games: chess, Four in a Row, Match Mix');try{
  const text=(p,sel)=>p.eval('document.querySelector('+JSON.stringify(sel)+').textContent.replace(/\\s+/g," ").trim()'),until=(p,sel,re)=>p.until(re+'.test(document.querySelector('+JSON.stringify(sel)+').textContent)');
  const arrow={ArrowUp:38,ArrowDown:40,ArrowLeft:37,ArrowRight:39};
  // One press of a key by its place on the keyboard, as the games read it.
  const tap=async(p,key)=>{const o={key,code:key===' '?'Space':key.length>1?key:'Key'+key.toUpperCase(),windowsVirtualKeyCode:arrow[key]||(key==='Enter'?13:key.toUpperCase().charCodeAt(0))};await p.send('Input.dispatchKeyEvent',{type:arrow[key]?'rawKeyDown':'keyDown',...o,...(arrow[key]?{}:{text:key==='Enter'?'\r':key})});await p.send('Input.dispatchKeyEvent',{type:'keyUp',...o})};
  const fits=p=>p.eval("document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('#stage button')].filter(x=>x.offsetParent).every(x=>{const r=x.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1})");
  // Stands between the page and the bot. hold: the questions wait until free() is called. plan: what the bot has to answer.
  const steer="(()=>{const old=Worker.prototype.postMessage,wait=[];window.hold=false;window.plan=null;Worker.prototype.postMessage=function(q){const a=q.what==='think'&&window.plan?window.plan(q):null;if(a)return void setTimeout(()=>this.onmessage({data:{id:q.id,answer:a}}),5);if(window.hold)wait.push([this,q]);else old.call(this,q)};window.free=()=>{window.hold=false;for(const [w,q] of wait.splice(0))old.call(w,q);return true}})();1";
  // Another test may have stopped half way. Its games are closed first, because a game only opens in one tab at a time.
  const alone=async p=>{for(const x of [...b.pages.values()])if(x!==p&&!x.closed&&/#/.test(await x.eval('location.href').catch(()=>'')))await x.close().catch(()=>{})};
  // A mouse that takes something along.
  const drag=async(p,a,z)=>{const [q,r]=[await p.spot(a),await p.spot(z)],e=(type,x,y,buttons)=>p.send('Input.dispatchMouseEvent',{type,x,y,button:type==='mouseMoved'?'none':'left',buttons,clickCount:1});await e('mouseMoved',q.x,q.y,0);await e('mousePressed',q.x,q.y,1);for(const k of [.3,.7,1])await e('mouseMoved',q.x+(r.x-q.x)*k,q.y+(r.y-q.y)*k,1);await e('mouseReleased',r.x,r.y,0)};

  // ---- chess
  const sq=s=>'#chessboard [data-square='+s+']',what=(p,...l)=>p.eval('['+l.map(s=>JSON.stringify(s))+'].map(s=>document.querySelector("#chessboard [data-square="+s+"]").getAttribute("aria-label").replace(/^.. ?|, legal move/g,""))');
  let c;const ready=(p,re='/^Your move/')=>until(p,'#checkStatus',re),moveBy=async(p,...l)=>{for(const m of l){await p.click(sq(m.slice(0,2)));await p.click(sq(m.slice(2,4)))}};
  await t('chess: clicking and dragging move the pieces, the bot answers, and a move that is not allowed does nothing',async()=>{
    c=await b.open(BASE+'?c#chess',[1366,768]);await c.until("document.querySelectorAll('#chessboard .sq').length===64");t.ok(await fits(c));await ready(c);t.same(await c.eval("[...document.querySelectorAll('#levels button')].map(x=>x.textContent)"),['Easy','Medium','Hard','Boss']);
    await c.click(sq('e2'));t.same(await c.eval("[...document.querySelectorAll('.sq.dest')].map(x=>x.dataset.square).sort()"),['e3','e4']);await c.click(sq('e5'));t.same(await what(c,'e2','e5'),['White pawn','empty']);
    await moveBy(c,'e2e4');t.same(await what(c,'e2','e4'),['empty','White pawn']);t.ok(/thinking/.test(await text(c,'#checkStatus')));await ready(c);t.same(await c.eval("document.querySelectorAll('#moves>div>span')[2].textContent.length>1"),true,'the bot did not answer');
    await drag(c,sq('g1'),sq('f3'));t.same(await what(c,'g1','f3'),['empty','White knight']);await ready(c);await drag(c,sq('b1'),sq('b4'));t.same(await what(c,'b1','b4'),['White knight','empty'],'a knight that jumps straight ahead');
  });
  await t('chess: Undo takes both moves back, Hint shows a move, "Play black" turns the board and the bot begins',async()=>{
    const rows=()=>c.eval("document.querySelectorAll('#moves>div').length");t.same(await rows(),2);await c.click('#undo');t.same(await rows(),1);await ready(c);await c.click('#hintMove');await c.until("document.querySelectorAll('.sq.hinted').length===2");
    await c.click('#swap');await ready(c);t.same(await c.eval("document.querySelector('#chessboard').children[0].dataset.square"),'h1','the board is not turned');t.same(await rows(),1);t.ok(/Play white/.test(await text(c,'#swap')));await c.click('#swap');await ready(c);t.same(await rows(),0);
  });
  await t('chess in Normal: a bar shows who is ahead, and every move gets an honest opinion',async()=>{
    await c.click('#normal');t.same(await c.eval("document.querySelector('#evalbar').hidden"),false);await moveBy(c,'d2d4');await until(c,'#verdict','/Best move|Good move|Okay/');await ready(c);
    // The queen walks right in front of a pawn or stays where she can be taken: any big gift will do.
    await c.click('#friend');await c.click('#newChess');await moveBy(c,'e2e4','d7d5','d1g4');await until(c,'#verdict','/Ouch|mistake/i');t.ok(/Better: /.test(await text(c,'#verdict')));await until(c,'#checkStatus','/Black to move/');
    t.ok(await c.eval("parseFloat(document.querySelector('#evalbar').style.getPropertyValue('--white'))<35"),'the bar does not notice a lost queen');await c.shot('chess-normal');
  });
  await t('chess for two: WASD and Space for White, the arrows and Enter for Black',async()=>{
    await c.click('#newChess');await c.eval("document.activeElement.blur();1");const at=()=>c.eval("(document.activeElement.dataset||{}).square||''");
    await tap(c,'d');const from=await at();t.ok(from,'no square is marked');for(const k of ['ArrowLeft','ArrowUp'])await tap(c,k);t.same(await at(),from,'the arrows moved the square of White');
    // From wherever it stands to e2, then e4.
    const go=async(to,keys)=>{for(let i=0;i<16;i++){const s=await at();if(s===to)return;const k=s[0]<to[0]?1:s[0]>to[0]?0:s[1]<to[1]?2:3;await tap(c,keys[k])}throw Error('never got to '+to+', now '+await at())},W=['a','d','w','s'],B=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'];
    await go('e2',W);await tap(c,' ');await go('e4',W);await tap(c,' ');t.same(await what(c,'e4'),['White pawn']);await tap(c,'w');t.same(await at(),'e4','White moved the square of Black');await go('e7',B);await tap(c,'Enter');await go('e5',B);await tap(c,'Enter');t.same(await what(c,'e5'),['Black pawn']);
  });
  await t('chess: beating a bot gives it a crown, but not with Undo or Hint',async()=>{
    // The bot is told what to answer, so that White wins in four moves.
    await c.eval('location.reload();1');await sleep(200);await c.until("document.querySelectorAll('#chessboard .sq').length===64");await c.eval(steer);
    await c.eval("(()=>{window.answers=[];const i=s=>(8-+s[1])*8+'abcdefgh'.indexOf(s[0]);window.plan=()=>{const a=answers.shift();return a?{f:i(a.slice(0,2)),t:i(a.slice(2,4)),promotion:'',score:0,depth:0}:null}})();1");
    if(await c.eval("document.querySelector('#friend').getAttribute('aria-pressed')==='true'"))await c.click('#bot');await c.click('#levels [data-level="2"]');
    const mate=async help=>{await c.eval("window.answers=['e7e5','b8c6','g8f6'];1");await c.click('#newChess');await ready(c);await moveBy(c,'e2e4');await ready(c);if(help){await c.click('#undo');await c.eval("window.answers=['e7e5','b8c6','g8f6'];1");await moveBy(c,'e2e4');await ready(c)}await moveBy(c,'f1c4');await ready(c);await moveBy(c,'d1h5');await ready(c);await moveBy(c,'h5f7');await ready(c,'/Checkmate. You win!/')};
    await mate(true);t.same(((await c.eval(get('chess.save')))||{count:{}}).count['beat-rage'],undefined,'a crown after Undo');t.same(await c.eval("document.querySelectorAll('#levels .beaten').length"),0);
    await mate(false);t.same((await c.eval(get('chess.save'))).count['beat-rage'],1);t.same(await c.eval("document.querySelector('#levels .beaten').dataset.level"),'2');await c.shot('chess-won');t.same(c.problems,[]);
    t.ok(await c.eval("[...document.querySelectorAll('.sq')].every(x=>!x.classList.contains('mine'))"),'pieces can still be moved');await c.close();
  });
  await t('chess: a pawn on the last row asks what it should become',async()=>{
    const p=await b.open(BASE+'?promo#chess',[1366,768]);await p.until("!!document.querySelector('#friend')");await p.click('#friend');await moveBy(p,'a2a4','b7b5','a4b5','a7a6','b5a6','c8b7','a6b7','d7d6');await p.click(sq('b7'));await p.click(sq('a8'));await p.until("!document.querySelector('#promote').hidden");t.same(await p.eval("[...document.querySelectorAll('[data-promote]')].map(x=>x.getAttribute('aria-label'))"),['queen','rook','bishop','knight'].map(x=>'Promote to '+x));
    await p.click('#cancelPromo');t.same(await what(p,'b7'),['White pawn']);await p.click(sq('a8'));await p.click('[data-promote="3"]');t.same(await what(p,'a8','b7'),['White knight','empty']);t.same(p.problems,[]);await p.close();
  });

  // ---- Four in a Row
  let f;const discs=()=>f.eval("[...document.querySelectorAll('#fourGrid button')].map(c=>[...c.querySelectorAll('.disc')].reverse().map(d=>d.classList.contains('team1')?1:d.classList.contains('team2')?2:0).join('').replace(/0+$/,''))");
  await t('Four in a Row: a click and the number keys drop a disc, the bot answers, and nobody can play for it',async()=>{
    f=await b.open(BASE+'?f#four',[1366,768]);await f.until("document.querySelectorAll('#fourGrid button').length===7");t.ok(await fits(f));await until(f,'#fourStatus','/Your turn/');await f.eval(steer);await f.eval('window.hold=true;1');await f.click('#fourGrid [data-col="3"]');t.ok(/thinking/.test(await text(f,'#fourStatus')));await f.click('#fourGrid [data-col="0"]');await f.key('1',{code:'Digit1'});t.same(await discs(),['','','','1','','',''],'somebody played for the bot');
    await f.eval('free()');await until(f,'#fourStatus','/Your turn/');t.same((await discs()).join('').split('').sort().join(''),'12');await f.key('1',{code:'Digit1'});await until(f,'#fourStatus','/Your turn/');t.ok((await discs())[0].includes('1'),'the key 1');await f.click('#takeBack');await f.click('#takeBack');t.same((await discs()).join(''),'');
  });
  await t('Four in a Row for two: A, D and S for Coral, the arrows for Gold, the winner is counted and the other one begins',async()=>{
    await f.click('#fourFriend');await f.eval("document.activeElement.blur();1");const over=()=>f.eval("Number(document.querySelector('#fourHand .hand').style.getPropertyValue('--col'))"),drop=async(to,[l,r,down])=>{for(let i=0;i<9;i++){const at=await over();if(at===to)break;await tap(f,at>to?l:r)}t.same(await over(),to);await tap(f,down)},CORAL=['a','d','s'],GOLD=['ArrowLeft','ArrowRight','ArrowDown'],all=async()=>(await discs()).join('');
    for(let i=0;i<3;i++){const was=await all(),at=await over();for(const k of GOLD)await tap(f,k);t.same([await all(),await over()],[was,at],'the arrows played for Coral');await drop(0,CORAL);const now=await all(),here=await over();for(const k of CORAL)await tap(f,k);t.same([await all(),await over()],[now,here],'WASD played for Gold');await drop(1,GOLD)}
    t.same((await discs()).slice(0,2),['111','222']);await drop(0,CORAL);await until(f,'#fourStatus','/Coral wins/');t.same(await f.eval("[document.querySelectorAll('.disc.winning').length,document.querySelector('#wonCoral').textContent,document.querySelector('#wonGold').textContent]"),[4,'1','0']);await f.shot('four-won');
    await sleep(80);await tap(f,' ');await until(f,'#fourStatus','/Gold to play/');t.same((await discs()).join(''),'');t.same((await f.eval(get('four.save'))).count.duels,1);
  });
  await t('Four in a Row: the crown for a beaten bot, not with Undo or Hint',async()=>{
    await f.eval('location.reload();1');await sleep(200);await f.until("document.querySelectorAll('#fourGrid button').length===7");await f.eval(steer);await f.eval('window.plan=q=>q.args[1]===2?{col:6,score:0,depth:0}:null;1');
    await f.click('#fourBot');await f.click('#levels [data-level="3"]');const win=async hint=>{await f.click('#fourNew');for(let i=0;i<4;i++){await until(f,'#fourStatus','/Your turn/');if(hint&&!i){await f.click('#fourHint');await f.until("!!document.querySelector('#fourGrid .hinted')")}await f.click('#fourGrid [data-col="1"]')}await until(f,'#fourStatus','/You win/')};
    await win(true);t.same((await f.eval(get('four.save'))).count['beat-shush'],undefined,'a crown after a hint');await win(false);t.same((await f.eval(get('four.save'))).count['beat-shush'],1);t.same(await f.eval("document.querySelector('#levels .beaten').dataset.level"),'3');t.same(f.problems,[]);
    // The achievement for it is on the player card.
    await f.click('#leaveGame');await f.until("!!document.querySelector('.shelf')");await f.eval("location.hash='#/profile/achievements';1");await until(f,'#view','/Told you so/');t.same(await f.eval("[...document.querySelectorAll('#view .cup')].filter(x=>/Told you so|Checkmate, boss/.test(x.textContent)).map(x=>/Unlocked|Done/.test(x.textContent))"),[true,true]);await f.close();
  });

  // ---- Match Mix
  const deck=p=>p.eval("(()=>{const m=new Map();[...document.querySelectorAll('.tile')].forEach((x,i)=>{const f=x.querySelector('.frontplate'),c=f.querySelector('canvas'),k=c?(c.dataset.face||'photo-'+c.dataset.photo):f.innerHTML;m.set(k,[...(m.get(k)||[]),i])});return [...m.values()]})()");
  let m;const flip=i=>m.click('.tile[data-pos="'+i+'"]'),calm=()=>m.until("document.querySelectorAll('.tile.revealed:not(.matched)').length===0");
  await t('Match Mix: every picture is there exactly twice in all three sizes, and each size has its own record',async()=>{
    m=await b.open(BASE+'?m#memory',[1366,768]);await m.eval("localStorage.setItem('"+HOME+"fewestTurns.memory','15');1");await m.eval('location.reload();1');await sleep(200);
    for(const [id,n] of [['medium',10],['large',18],['small',8]]){await m.until("!!document.querySelector('#pairSize')");await m.click('#pairSize [data-size='+id+']');const d=await deck(m);t.same([d.length,d.every(x=>x.length===2)],[n,true],id);t.ok(await fits(m),id);await m.shot('match-'+id)}
    t.same(await text(m,'#bestTries'),'15');const d=await deck(m);await flip(d[0][0]);await flip(d[1][0]);await calm();for(const x of d){await flip(x[0]);await flip(x[1])}await until(m,'#pairNote','/New best! 9 turns\\. That is gold!/');t.same(await m.eval(get('fewestTurns.memory')),9);
    await m.click('#mixAgain');for(const [i,x] of (await deck(m)).entries()){if(!i){const e=await deck(m);await flip(e[0][0]);await flip(e[1][0]);await calm();await flip(e[0][0]);await flip(e[1][1]);await calm()}await flip(x[0]);await flip(x[1])}await until(m,'#pairNote','/All matched! 10 turns/');t.same(await m.eval(get('fewestTurns.memory')),9,'a worse game replaced the record');
    await m.click('#pairSize [data-size=medium]');for(const x of await deck(m)){await flip(x[0]);await flip(x[1])}await until(m,'#pairNote','/Perfect memory! 10 turns/');t.same((await m.eval(get('memory.save'))).low,{medium:10});
  });
  await t('Match Mix for two: WASD and Space, then the arrows and Enter, a pair means another turn, more pairs win',async()=>{
    await m.click('#pairSize [data-size=small]');await m.click('#pairTwo');await until(m,'#pairNote','/Player 1 begins/');const d=await deck(m);await m.eval("document.activeElement.blur();1");
    const at=()=>m.eval("Number((document.activeElement.dataset||{}).pos??-1)"),go=async(to,keys,act)=>{for(let i=0;i<20;i++){const s=await at();if(s===to){await tap(m,act);return}const x=s%4,y=s>>2;await tap(m,s<0?keys[0]:x!==to%4?keys[0]:keys[1])}throw Error('never got to '+to)},one=i=>go(i,['d','s'],' '),two=i=>go(i,['ArrowRight','ArrowDown'],'Enter');
    await one(d[0][0]);const s=await at();await tap(m,'ArrowRight');t.same(await at(),s,'the arrows moved for player 1');await one(d[0][1]);t.ok(/goes again/.test(await text(m,'#pairNote')));await one(d[1][0]);await one(d[2][0]);await until(m,'#pairNote','/Player 2, your turn/');const z=await at();await tap(m,'d');t.same(await at(),z,'WASD moved for player 2');
    for(const x of d.slice(1)){await two(x[0]);await two(x[1])}await until(m,'#pairNote','/Player 2 wins 7 to 1!/');t.same(await m.eval(get('fewestTurns.memory')),9,'a game for two changed the record');await m.shot('match-two');t.same(m.problems,[]);await m.close();
  });

  // ---- phones
  for(const [w,h] of [[360,740],[740,360]])await t('on a phone, '+(w<h?'upright':'on its side')+': nothing sticks out, and a finger plays',async()=>{
    const p=await b.open(BASE+'?p#/mini',[w,h]);await alone(p);await p.size(w,h,true);for(const id of ['chess','memory','four']){await p.go(BASE+'?p'+id+'#'+id);await p.until("!!document.querySelector('#stage button')");await sleep(250);t.ok(await fits(p),id+' sticks out');await p.eval("document.querySelector('#stage').scrollIntoView();1");await p.shot('phone-'+w+'-'+id)}
    const q=await p.spot('#fourGrid [data-col="2"]');await p.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:q.x,y:q.y}]});await p.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.until("!!document.querySelector('.disc.team1')");t.same(p.problems,[]);await p.close();
  });
}finally{const bad=t.done();await b.close();process.exitCode=bad?1:0}})();
