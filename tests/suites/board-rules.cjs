'use strict';
// Chess, Four in a Row and Match Mix without a page: the rules, and whether the four bots are as strong as their names say.
const {suite}=require('../driver.cjs'),{Rules,source}=require('../server.cjs');
const load=(file,what)=>new Function(source(file)+'\nreturn '+what)();
const R=load('games/mini/chess-rules.js','ChessRules'),brain=load('games/mini/chess-brain.js','chessBrain()'),four=load('games/mini/four.js','fourBrain()');
const any=l=>l[Math.floor(Math.random()*l.length)],sq=s=>(8-+s[1])*8+'abcdefgh'.indexOf(s[0]);
// A position in the usual notation: pieces, whose turn, castling, en passant.
const fen=t=>{const [b,turn,rights,ep]=t.split(' ');return {b:[...b.split('/').map(r=>r.replace(/\d/g,n=>'.'.repeat(+n))).join('')],turn:turn==='w'?1:-1,rights:rights==='-'?'':rights,ep:ep==='-'?-1:sq(ep),quiet:0}};
const flat=(s,past=[])=>({...s,b:s.b.join(''),past}),START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -';
const find=(s,move)=>R.legal(s).find(m=>m.f===sq(move.slice(0,2))&&m.t===sq(move.slice(2,4))&&(!m.promotion||m.promotion===(move[4]||'Q'))),go=(s,...list)=>list.reduce((s,m)=>{const x=find(s,m);if(!x)throw Error(m+' is not allowed');return R.advance(s,x)},s);

// ---- people made of code
const V={P:1,N:3,B:3,R:5,Q:9,K:0,'.':0};
const people={
  random:(s,o)=>any(o),
  // Just learned the rules: takes what it can, sees when the piece would be taken back, and finds a mate in one.
  learner:(s,o)=>{let top=-99,best;for(const m of o){const a=R.advance(s,m),l=R.legal(a);if(!l.length&&R.check(a))return m;let v=V[s.b[m.t].toUpperCase()]+(m.promotion==='Q'?8:0),worst=0;for(const r of l)if(r.t===m.t)worst=Math.max(worst,V[a.b[m.t].toUpperCase()]);v+=Math.random()*.6-worst;if(v>top){top=v;best=m}}return best}
};
// 1: White wins, -1: Black wins, 0: a draw. A number is the level of a bot.
function chess(white,black,time=130){
  let s=R.initial(),o=R.legal(s);const past=[],seen=[];
  for(let n=0;n<240;n++){
    const h=R.hash(s,o);seen.push(h);const end=R.result(s,o,seen.filter(x=>x===h).length);if(end)return /White wins/.test(end)?1:/Black wins/.test(end)?-1:0;
    const who=s.turn===1?white:black;let m;
    if(typeof who==='number'){const q=brain.think(flat(s,past.slice(-s.quiet||past.length)),who,time);m=o.find(x=>x.f===q.f&&x.t===q.t&&(x.promotion||'')===q.promotion);if(!m)throw Error('level '+who+' wants to play '+JSON.stringify(q))}else m=people[who](s,o);
    past.push(flat(s));s=R.advance(s,m);o=R.legal(s);
  }
  return 0;
}
const LINES=[];for(let r=0;r<6;r++)for(let c=0;c<7;c++)for(const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]])if(r+3*dr<6&&c+3*dc>=0&&c+3*dc<7)LINES.push([0,1,2,3].map(t=>(r+t*dr)*7+c+t*dc));
const place=(b,c)=>{for(let i=35+c;i>=0;i-=7)if(!b[i])return i;return -1},won=(b,p)=>LINES.some(l=>l.every(i=>b[i]===p)),wins=(b,p)=>[0,1,2,3,4,5,6].find(c=>{const i=place(b,c);if(i<0)return false;b[i]=p;const w=won(b,p);b[i]=0;return w});
const folk={
  random:b=>any([0,1,2,3,4,5,6].filter(c=>place(b,c)>=0)),
  // Finishes its own four, and mostly sees the one of the other side.
  child:(b,p)=>{const w=wins(b,p);if(w!==undefined)return w;const l=wins(b,3-p);if(l!==undefined&&Math.random()<.8)return l;return any([0,1,2,3,3,4,5,6].filter(c=>place(b,c)>=0))}
};
// Who wins: 1, 2, or 0 for a draw.
function connect(one,two,first,time=130){
  const b=Array(42).fill(0);let turn=first;
  for(let k=0;k<42;k++){const who=turn===1?one:two,c=typeof who==='number'?four.think(b,turn,who,time).col:folk[who](b,turn),i=place(b,c);if(i<0)throw Error('level '+who+' plays a full column');b[i]=turn;if(won(b,turn))return turn;turn=3-turn}
  return 0;
}

(async()=>{const t=suite('The board games: rules, bots and medals');

  // ---- chess: the rules
  await t('chess: the number of ways a game can go on is right in five famous positions, for the page and for the bot',async()=>{
    const count=(s,d)=>{const l=R.legal(s);return d===1?l.length:l.reduce((n,m)=>n+count(R.advance(s,m),d-1),0)};
    for(const [name,f,want] of [['start',START,[20,400,8902]],['kiwipete','r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -',[48,2039,97862]],['endgame','8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - -',[14,191,2812,43238]],['promotions','r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq -',[6,264,9467]],['tricky','rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ -',[44,1486,62379]]]){
      t.same(want.map((_,i)=>brain.count(flat(fen(f)),i+1)),want,name+', the bot');t.same([count(fen(f),1),count(fen(f),2)],want.slice(0,2),name+', the page');
    }
  });
  await t('chess: castling, en passant, promotion, check, mate, stalemate and the four kinds of draw',async()=>{
    const open=fen('r3k2r/8/8/8/8/8/8/R3K2R w KQkq -');t.ok(find(open,'e1g1').castle&&find(open,'e1c1').castle);const short=go(open,'e1g1');t.same([short.b[sq('g1')],short.b[sq('f1')],short.b[sq('h1')],short.rights],['K','R','.','kq']);t.ok(!find(go(open,'h1h8'),'e8g8'),'castled with a rook that is gone');t.ok(!find(fen('4k3/8/8/8/8/5r2/8/4K2R w K -'),'e1g1'),'castled through check');t.ok(!find(fen('4k3/8/8/8/8/4r3/8/4K2R w K -'),'e1g1'),'castled out of check');
    const pass=go(fen('4k3/3p4/8/4P3/8/8/8/4K3 b - -'),'d7d5');t.ok(find(pass,'e5d6').pass);t.same(go(pass,'e5d6').b[sq('d5')],'.');t.ok(!find(go(pass,'e1e2','e8e7'),'e5d6'),'en passant one move too late');
    t.same(R.legal(fen('8/P7/8/8/8/8/8/k1K5 w - -')).filter(m=>m.promotion).map(m=>m.promotion).sort().join(''),'BNQR');t.same(go(fen('8/P7/8/8/8/8/8/k1K5 w - -'),'a7a8N').b[0],'N');
    const end=f=>{const s=fen(f);return R.result(s,R.legal(s),1)};t.same(end('R5k1/5ppp/8/8/8/8/8/6K1 b - -'),'White wins by checkmate!');t.same(end('7k/5Q2/6K1/8/8/8/8/8 b - -'),'Draw by stalemate');t.same(end('8/8/8/3k4/8/8/2B5/3K4 w - -'),'Draw by insufficient material');t.same(end('8/8/8/3k4/8/8/2R5/3K4 w - -'),'');
    const s=R.initial();t.same([R.result(s,R.legal(s),3),R.result({...s,quiet:100},R.legal(s),1)],['Draw by repetition','Draw by fifty-move rule']);
    const say=(f,m)=>{const s=fen(f),x=find(s,m),n=R.advance(s,x);return R.notation(s,x,R.legal(s),n,R.legal(n))};t.same([say(START,'g1f3'),say('6k1/5ppp/8/8/8/8/8/R5K1 w - -','a1a8'),say('4k3/8/8/8/8/8/8/R3K2R w KQ -','a1d1'),say('4k3/8/8/8/8/8/8/R4RK1 w - -','a1d1')],['Nf3','Ra8#','Rd1','Rad1']);
  });

  // ---- chess: the bots
  await t('chess: the bot finds mates in one, two and three, takes a free queen, and never makes a move that is not allowed',async()=>{
    const play=(f,l=3,time=1500)=>{const m=brain.think(flat(fen(f)),l,time);return R.name(m.f)+R.name(m.t)};t.same(play('6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - -'),'e1e8');t.same(play('6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - -',2),'e1e8');
    for(const [name,f,moves] of [['two','r1b2k1r/ppp1bppp/8/1B1Q4/5q2/2P5/PPP2PPP/R3R1K1 w - -',3],['three','r5rk/5p1p/5R2/4B3/8/8/7P/7K w - -',5]]){let s=fen(f),o=R.legal(s),n=0;while(o.length&&n<moves){const m=brain.think(flat(s),3,1500);s=R.advance(s,o.find(x=>x.f===m.f&&x.t===m.t&&(x.promotion||'')===m.promotion));o=R.legal(s);n++}t.ok(!o.length&&R.check(s)&&n<=moves,'mate in '+name+' not found')}
    t.same(play('rnb1kbnr/pppp1ppp/8/4p1q1/4P3/3P4/PPP2PPP/RNBQKBNR w KQkq -',2),'c1g5');t.same(brain.think(flat(fen('7k/5Q2/6K1/8/8/8/8/8 b - -')),3,200),null,'a move although there is none');
  });
  await t('chess: the opinion about a move is honest',async()=>{
    const say=(f,m,time=700)=>brain.judge(flat(fen(f)),{f:sq(m.slice(0,2)),t:sq(m.slice(2,4))},time);t.ok(say(START,'e2e4').loss<=25,'e4 is a good first move');const gift=say('rnbqkbnr/ppp1pppp/8/3p4/6Q1/4P3/PPPP1PPP/RNB1KBNR w KQkq -','g4d4');t.ok(gift.loss<300,'moving the queen away costs '+gift.loss);
    const lost=say('rnbqkbnr/ppp1pppp/8/3p4/6Q1/4P3/PPPP1PPP/RNB1KBNR w KQkq -','a2a3');t.ok(lost.loss>500,'a queen left standing costs only '+lost.loss);t.same(say('6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - -','e1e8').loss,0,'mate is the best there is');t.same(brain.judge(flat(fen(START)),{f:sq('e2'),t:sq('e5')}),null);
  });
  await t('chess: Easy beats nobody who has just learned the rules every time, and each level is stronger than the one before',async()=>{
    const series=(a,b,n)=>{const w=[0,0,0];for(let i=0;i<n;i++){const r=i%2?-chess(b,a):chess(a,b);w[r>0?0:r<0?1:2]++}return w},say=[];
    const easy=series(0,'random',4);say.push('Easy against somebody who moves anything '+easy.join('/'));t.ok(easy[0]>=3,say.at(-1));const child=series(0,'learner',8);say.push('Easy against a beginner '+child.join('/'));t.ok(child[1]+child[2]>=2,say.at(-1));
    const medium=series(1,'learner',4);say.push('Medium against a beginner '+medium.join('/'));t.ok(medium[0]>=3,say.at(-1));for(const [a,b,names] of [[1,0,'Medium against Easy '],[2,1,'Hard against Medium '],[3,2,'Boss against Hard ']]){const w=series(a,b,4);say.push(names+w.join('/'));t.ok(w[0]>w[1]&&w[0]>=2,say.at(-1))}
    return say.join(', ');
  });

  // ---- Four in a Row
  await t('Four in a Row: the bot wins when it can, blocks when it has to, sees an open pair, and knows the best start',async()=>{
    const board=(...rows)=>[...Array(6-rows.length).fill('.......'),...rows].join('').split('').map(c=>c==='x'?1:c==='o'?2:0);
    for(const l of [1,2,3]){t.same(four.think(board('ooo.xx.'),2,l,300).col,3,'level '+l+' does not finish');t.same(four.think(board('xxx.oo.'),2,l,300).col,3,'level '+l+' does not block')}
    // Two in the middle with room on both sides: only the places right next to them help.
    for(const l of [1,2,3]){const c=four.think(board('..xx...'),2,l,300).col;t.ok(c===1||c===4,'level '+l+' answers an open pair with column '+(c+1))}
    t.same(four.think(Array(42).fill(0),1,3,500).col,3);const narrow=board('xxoxox.','ooxoxo.','xxoxox.','ooxoxo.','xxoxox.','ooxoxo.');for(const l of [0,1,2,3])t.same(four.think(narrow,1,l,200).col,6,'only one column is left');t.same(four.think(Array(42).fill(1),2,3,300),null,'a full board');
  });
  await t('Four in a Row: a child has a chance against Easy, and each level is stronger than the one before',async()=>{
    const series=(a,b,n)=>{const w=[0,0,0];for(let i=0;i<n;i++){const r=connect(a,b,i%2+1);w[r===1?0:r===2?1:2]++}return w},say=[];
    const easy=series(0,'random',30);say.push('Easy against somebody who drops anywhere '+easy.join('/'));t.ok(easy[0]>=22,say.at(-1));const child=series(0,'child',30);say.push('Easy against a child '+child.join('/'));t.ok(child[1]>=6,say.at(-1));
    const medium=series(1,'child',20);say.push('Medium against a child '+medium.join('/'));t.ok(medium[0]>=16,say.at(-1));for(const [a,b,names] of [[1,0,'Medium against Easy '],[2,1,'Hard against Medium '],[3,2,'Boss against Hard ']]){const w=series(a,b,10);say.push(names+w.join('/'));t.ok(w[0]>w[1],say.at(-1))}
    return say.join(', ');
  });

  // ---- Match Mix
  await t('Match Mix: gold can be won with a very good memory, bronze with an ordinary one',async()=>{
    // keeps: how many tiles somebody can remember.
    const game=keeps=>{
      const deck=[...Array(16)].map((_,i)=>i%8);for(let i=15;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
      const open=new Set(deck.keys());let mind=[],turns=0;const see=i=>{mind=mind.filter(k=>k!==i);mind.push(i);if(mind.length>keeps)mind.shift()},gone=(...l)=>{for(const i of l){open.delete(i);mind=mind.filter(k=>k!==i)}};
      while(open.size){
        turns++;const pair=mind.flatMap(a=>mind.filter(b=>a<b&&deck[a]===deck[b]).map(b=>[a,b]))[0];if(pair){gone(...pair);continue}
        const fresh=()=>any([...open].filter(i=>!mind.includes(i))),a=fresh();if(a===undefined){gone(...[...open].slice(0,1),[...open].find((i,_,l)=>i!==l[0]&&deck[i]===deck[l[0]]));continue}
        const known=mind.find(k=>k!==a&&deck[k]===deck[a]);see(a);if(known!==undefined){gone(a,known);continue}const rest=[...open].filter(i=>i!==a&&!mind.includes(i)),b=rest.length?any(rest):any([...open].filter(i=>i!==a));see(b);if(deck[a]===deck[b])gone(a,b);
      }
      return turns;
    };
    const share=(keeps,most)=>{let n=0;for(let i=0;i<3000;i++)if(game(keeps)<=most)n++;return Math.round(n/30)},[bronze,silver,gold]=Rules.MEDALS.memory;
    const say='perfect memory: gold in '+share(16,gold)+' % of the games, silver in '+share(16,silver)+' %; six tiles: silver '+share(6,silver)+' %, bronze '+share(6,bronze)+' %; three tiles: bronze '+share(3,bronze)+' %';
    t.ok(share(16,gold)>=12&&share(16,gold)<60,say);t.ok(share(6,bronze)>=40,say);t.ok(share(3,silver)<20,say);t.ok(gold>Rules.FEWEST||gold>8,say);return say;
  });
  process.exitCode=t.done()?1:0;
})();
