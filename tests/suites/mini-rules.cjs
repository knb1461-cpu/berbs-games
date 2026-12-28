'use strict';
// The seven action mini games without a page. Players made of code (tests/mini-bots.cjs) play every mode of every game.
const {suite}=require('../driver.cjs'),{Rules,source}=require('../server.cjs'),bots=require('../mini-bots.cjs')();
const GAMES=['snake','dash','pig','stack','blitz','patrol','lander'];
const Mini=new Function('Rules','"use strict";'+['kit',...GAMES].map(f=>source('games/mini/'+f+'.js')).join('\n')+'\nreturn Mini')(Rules);
// Always the same luck, so a failure can be repeated. Sparks and some of the bots use Math.random, so that is fixed as well.
const luck=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
const real=Math.random;

// every: how many steps of 1/120 second go by until the bot looks again. arg: how good it is, see the bots. bot: false for nobody.
function play(game,mode,{seed=1,every=2,arg=[],limit=300,look,bot=true,only}={}){
  Math.random=luck(seed*7+3);
  const r=Mini.round(game,{mode,random:luck(seed)}),who=r.two?[0,1]:[0],think=bot?who.filter(p=>only===undefined||p===only).map(p=>bots[game](r,p,...(Array.isArray(arg)?(arg[p]===undefined?[]:[arg[p]]):[arg]))):[];let last=0;
  for(let n=0;!r.end&&r.time<limit;n++){
    if(n%every===0)for(const f of think)f();r.step();
    if(!Number.isInteger(r.score)||r.score<0||r.score<last&&game!=='pig')throw Error(game+' '+mode+', luck '+seed+': '+last+' points became '+r.score);last=r.score;
    if(look)look(r,n);
  }
  return r;
}
const kind=m=>m.kind||'score',goals=(game,m)=>m===Mini.games[game].modes[0]?Rules.MEDALS[game]:m.medals;
const medals=(l,n)=>l.filter(x=>l[0]>l[2]?n>0&&n<=x:n>=x).length;
const best={};   // what the bots got in every mode, for the test about medals

(async()=>{const t=suite('The action mini games: rules, chances and medals');

  await t('every game has its modes, words for keys and for fingers, a mode for two, and medals that get harder',async()=>{
    t.same(Object.keys(Mini.games).sort(),[...GAMES].sort());
    for(const id of GAMES){
      const def=Mini.games[id],ids=def.modes.map(m=>m.id);t.ok(Rules.MINIS.includes(id),id+' has no place for its saves');
      t.ok(def.text&&def.tips&&def.touch&&def.w>0&&def.h>0,id+' is not complete');t.same(new Set(ids).size,ids.length,id);t.ok(ids.every(x=>/^[a-z0-9][a-z0-9-]{0,29}$/.test(x)),id+': '+ids);
      t.same(kind(def.modes[0]),'score',id+': the old record is a number of points');t.same(def.modes.filter(m=>m.players===2).map(kind),['duel'],id+' for two');
      for(const m of def.modes){
        const say=id+' '+m.id;t.ok(m.name&&(m.touch||def.touch),say);if(m!==def.modes[0])t.ok(m.text,say+' has no text');
        for(const [a,sign,words] of m.pad||def.pad||[])t.ok(['left','right','up','down','act','hold','spin'].includes(a)&&sign&&words,say+' button '+a);
        if(kind(m)==='duel'){t.ok(/Player 1/.test(m.tips)&&/Player 2/.test(m.tips),say+' does not say who has which keys');continue}
        const l=goals(id,m);t.same(l&&l.length,3,say+' medals');t.ok(kind(m)==='time'?l[0]>l[1]&&l[1]>l[2]:l[0]<l[1]&&l[1]<l[2],say+' medals '+l);
      }
      t.ok(Rules.MEDALS[id][2]<=Rules.TOP[id],id+': gold is more than anybody can get');
    }
  });
  await t('the highest score that the server believes is the highest one there is',async()=>{
    for(const id of ['lander','blitz','patrol'])t.same(Rules.TOP[id],Mini.games[id].FULL,id);
    const cells=16*16-4;t.same(Rules.TOP.snake,cells*10+Math.floor(cells/5)*30,'a snake that fills the whole field and gets every golden grape');
  });

  // ---- every mode, from the start to the end
  const ROUNDS=[['snake','classic',5],['snake','loop',3],['snake','maze',2,{limit:200}],['dash','run',5,{arg:[.04],limit:900}],['pig','panic',4,{arg:[.42]}],['pig','endless',4,{arg:[.5]}],['stack','endless',3,{arg:[.1]}],['stack','sprint',2],['blitz','walls',2,{limit:1200}],['blitz','falling',5,{limit:600}],['patrol','waves',4],['patrol','endless',3,{every:30,limit:900}],['lander','moons',1],['lander','sprint',1]];
  await t('bots play every mode with different luck: nothing breaks, and no score is higher than it can be',async()=>{
    t.same(ROUNDS.map(x=>x.slice(0,2).join(' ')).sort(),GAMES.flatMap(id=>Mini.games[id].modes.filter(m=>kind(m)!=='duel').map(m=>id+' '+m.id)).sort(),'a mode is missing here');let n=0;
    for(const [id,mode,rounds,how] of ROUNDS)for(let seed=1;seed<=rounds;seed++){
      const r=play(id,mode,{seed,...how}),m=r.mode,say=id+' '+mode+', luck '+seed;n++;if(mode!=='maze')t.ok(r.end,say+' did not end');
      if(r.end)t.ok((r.end.text||r.end.title)&&typeof r.end.won==='boolean',say+' ends without a word');t.ok(r.info[0]&&r.info[1],say+' shows nothing next to the score');
      if(m===Mini.games[id].modes[0])t.ok(r.score<=Rules.TOP[id],say+': '+r.score);
      const got=kind(m)==='time'?(r.end&&r.end.won?Math.round(r.time*1000):0):r.score,key=id+' '+mode;if(got)best[key]=best[key]===undefined?got:kind(m)==='time'?Math.min(best[key],got):Math.max(best[key],got);
    }
    return n+' rounds';
  });
  await t('gold can be won in every mode, and whoever does nothing gets no medal at all',async()=>{
    const say=[];
    for(const id of GAMES)for(const m of Mini.games[id].modes){
      if(kind(m)==='duel')continue;const l=goals(id,m),key=id+' '+m.id;t.same(medals(l,best[key]||0),3,key+': the best bot got '+best[key]+', gold is '+l[2]);
      const lazy=play(id,m.id,{bot:false,limit:150});t.same(medals(l,kind(m)==='time'?0:lazy.score),0,key+': '+lazy.score+' points for doing nothing');say.push(key+' '+lazy.score);
    }
    return 'for nothing: '+say.join(', ');
  });
  await t('the same luck and the same keys give the same game: only the sparks are left to chance',async()=>{
    for(const id of GAMES)for(const m of Mini.games[id].modes){
      const go=other=>{Math.random=luck(other);const r=Mini.round(id,{mode:m.id,random:luck(5)}),keys=luck(9),names=['left','right','up','down','act','hold'];let down=[];
        for(let n=0;!r.end&&n<120*25;n++){if(n%14===0){for(const [a,p] of down)r.lift(a,p);down=r.two?[[names[Math.floor(keys()*6)],0],[names[Math.floor(keys()*6)],1]]:[[names[Math.floor(keys()*6)],0]];for(const [a,p] of down)r.press(a,p)}r.step()}
        return [r.score,r.sides,+r.time.toFixed(4),r.info,r.end]};
      t.same(go(1),go(2),id+' '+m.id);
    }
  });

  // ---- two players
  await t('two players of the same strength: every match ends, and both sides win some of them',async()=>{
    const say=[];
    for(const [id,rounds,how] of [['snake',10,{limit:1500}],['dash',24,{arg:[.05,.05],limit:1200}],['pig',20],['stack',10,{arg:[.2,.2],limit:1500}],['blitz',24,{limit:600}],['patrol',10,{every:6}],['lander',8,{limit:900}]]){
      const won=[0,0,0];for(let seed=1;seed<=rounds;seed++){const r=play(id,'duel',{seed,...how});t.ok(r.end,id+', luck '+seed+': no end after '+Math.round(r.time)+' s, '+r.sides);const w=r.end.winner;won[w===0||w===1?w:2]++;if(w===0||w===1)t.ok(r.sides[w]>r.sides[1-w],id+': '+w+' won with '+r.sides);else t.same(r.sides[0],r.sides[1],id+' tie')}
      t.ok(won[0]>=rounds*.2&&won[1]>=rounds*.2,id+' is not fair: '+won);say.push(id+' '+won[0]+':'+won[1]);
    }
    return say.join(', ');
  });
  await t('two players: the better one wins most of the time, on either side',async()=>{
    for(const [id,good,bad] of [['dash',.02,.2],['blitz',15,95],['stack',.1,.4]]){let n=0;const rounds=12;for(let seed=1;seed<=rounds;seed++){const side=seed%2,r=play(id,'duel',{seed,arg:side?[bad,good]:[good,bad],limit:900});if(r.end&&r.end.winner===side)n++}t.ok(n>=rounds*.7,id+': the better one won only '+n+' of '+rounds)}
  });

  // ---- one thing after the other
  await t('Grape Snake: no maze has a dead end or a corner that cannot be reached, and grapes only grow on free ground',async()=>{
    const W=16,WAYS=[[1,0],[-1,0],[0,1],[0,-1]];
    Mini.games.snake.MAZES.forEach((maze,i)=>{
      const walls=new Set(maze.flatMap(([x,y,w,h])=>Array.from({length:w*h},(_,j)=>(y+Math.floor(j/w))*W+x+j%w))),free=(x,y)=>x>=0&&y>=0&&x<W&&y<W&&!walls.has(y*W+x);
      for(let x=0;x<9;x++)t.ok(free(x,8),'maze '+(i+1)+': a hedge at the start');
      const seen=new Set([8*W]),todo=[8*W];for(const c of todo)for(const [dx,dy] of WAYS){const x=c%W+dx,y=Math.floor(c/W)+dy;if(free(x,y)&&!seen.has(y*W+x)){seen.add(y*W+x);todo.push(y*W+x)}}t.same(seen.size,W*W-walls.size,'maze '+(i+1)+' has a closed corner');
      for(const c of seen)t.ok(WAYS.filter(([dx,dy])=>free(c%W+dx,Math.floor(c/W)+dy)).length>1,'maze '+(i+1)+': a grape at '+c%W+', '+Math.floor(c/W)+' would be a trap');
    });
    for(const mode of ['classic','maze','loop','duel'])play('snake',mode,{seed:4,limit:120,look(r){const k=r.sim.peek();if(k.list.some(s=>s.hit))return;const full=new Set([...k.list.flatMap(s=>s.body),...k.walls]);if(k.food>=0&&full.has(k.food)&&r.info[1]!=='0 left')throw Error(mode+': a grape inside something at '+r.time);if(k.gold&&(k.gold.at===k.food))throw Error(mode+': two grapes in one place')}});
  });
  await t('Grape Snake: it cannot turn around on the spot, two quick turns both count, and "No walls" comes out on the other side',async()=>{
    const go=(mode,keys,seconds)=>{const r=Mini.round('snake',{mode,random:luck(3)});for(const k of keys)r.press(k);for(let i=0;i<seconds*120&&!r.end;i++)r.step();return r};
    const a=go('classic',['left'],1).sim.peek().list[0];t.same(a.dir,[1,0],'turned around');
    const b=go('classic',['up','left'],1).sim.peek().list[0];t.same([b.dir,b.hit],[[-1,0],false],'up and back at once');
    const c=go('loop',[],4),head=c.sim.peek().list[0];t.ok(!c.end&&!head.hit&&Math.floor(head.body[0]/16)===8,'did not come out on the other side');t.ok(go('classic',[],4).end,'the wall is not there');
  });
  await t('Duck Dash: there is always a way through, alone for four minutes and with two on the same road',async()=>{
    for(let seed=1;seed<=6;seed++){const r=play('dash','run',{seed,limit:240});t.ok(!r.end,'luck '+seed+': '+(r.end&&r.end.text)+' after '+Math.round(r.time)+' s')}
    let least=1e9;for(let seed=1;seed<=4;seed++){let long=0;play('dash','duel',{seed,limit:75,look:r=>{const k=r.sim.peek();if(!k.runners.some(q=>q.dead))long=Math.max(long,k.time)}});least=Math.min(least,long)}t.ok(least>60,'with two: nobody could get past '+Math.round(least)+' s');
  });
  await t('Duck Dash: jumping, jumping twice, ducking, a bubble against one mistake',async()=>{
    const r=Mini.round('dash',{mode:'run',random:luck(2)}),me=()=>r.sim.peek().runners[0],step=n=>{for(let i=0;i<n;i++)r.step()},high=()=>338-me().y;r.sim.peek().list.length=0;
    r.press('up');step(45);const one=high();r.lift('up');r.press('up');step(40);t.ok(one>100&&high()>one+30,'jumps '+one+' '+high());r.lift('up');r.press('up');step(6);t.same(me().jumps,2,'a third jump');
    step(150);t.same([me().jumps,Math.round(high())],[0,0]);r.press('down');step(4);t.ok(me().duck);r.lift('down');step(4);t.ok(!me().duck);
    const k=r.sim.peek();me().shield=true;k.list.push({t:'cone',x:k.dist+150,w:40,h:60,gone:[false,false]});step(40);t.ok(!me().dead&&!me().shield,'the bubble did not help');
    step(240);const q=r.sim.peek();q.list.length=0;q.list.push({t:'cone',x:q.dist+150,w:40,h:60,gone:[false,false]});step(160);t.ok(r.end,'ran through a cone');
  });
  await t('Pig Panic: golden pigs count three, ducks cost two, points never go below zero, ten in a row bring gold',async()=>{
    const r=Mini.round('pig',{mode:'panic',random:luck(8)}),k=()=>r.sim.peek(),put=what=>{const p={what,x:320,y:200,r:40,life:2,full:2,age:1,phase:0,out:0,vx:0,vy:0,v:0};k().list.length=0;k().list.push(p);return p},hit=()=>r.sim.pointer('down',320,200,1,true);
    put('duck');hit();t.same(r.score,0,'less than nothing');put('gold');hit();t.same(r.score,3);put('duck');hit();t.same(r.score,1);for(let i=0;i<9;i++){put('pig');hit()}t.same([r.score,k().streak],[10,9]);put('pig');hit();t.same(k().list.filter(p=>p.what==='gold').length,3);
    hit();r.sim.pointer('down',5,5,1,true);t.same(k().streak,0,'a miss does not end the row');const s=r.score;for(let i=0;i<120*31;i++)r.step();t.ok(r.end&&/30 seconds/.test(r.end.text)&&r.score===s&&Math.abs(r.time-30)<.02,'time '+r.time);
  });
  await t('Star Stack: every shape comes once before one comes twice, and no block is ever lost or doubled',async()=>{
    for(const mode of ['endless','duel']){
      const r=Mini.round('stack',{mode,random:luck(6)}),k=r.sim.peek();for(let bag=0;bag<12;bag++)t.same([...Array(8)].map((_,i)=>k.piece(bag*8+i).n).sort(),[0,1,2,3,4,5,6,7],'bag '+bag);
    }
    let put=0,rows=0,was=null,seen=0;
    play('stack','endless',{seed:3,arg:[.1],limit:120,look(r){
      const k=r.sim.peek(),s=k.sides[0];if(s.unit&&!s.dead&&!k.fits(s,s.unit.a,s.unit.x,s.unit.y))throw Error('a shape is inside something');
      if(was&&s.unit!==was&&!s.dead){put+=was.a.length}if(s.unit||s.dead)was=s.unit;else was=null;
      rows=s.rows;
      if(s.unit&&!s.dead&&s.clearing<=0){const now=s.cells.flat().filter(Boolean).length;if(now!==put-8*s.rows)throw Error('blocks: '+now+', should be '+(put-8*s.rows));seen++}
    }});t.ok(rows>10&&seen>1000,'only '+rows+' rows');
  });
  await t('Star Stack: "20 rows" stops the clock after twenty, and two rows at once go over to the other side',async()=>{
    const r=play('stack','sprint',{seed:2});t.ok(r.end.won&&r.sim.peek().sides[0].rows>=20&&r.sim.peek().sides[0].rows<25,'rows '+r.sim.peek().sides[0].rows);t.same(r.score,0,'points do not count here');
    const d=Mini.round('stack',{mode:'duel',random:luck(4)}),k=d.sim.peek(),[a,b]=k.sides;for(const y of [12,13])a.cells[y]=[0,1,1,1,1,1,1,1];Object.assign(a.unit,{n:2,a:[[0,0],[0,1],[0,2]],gem:0,x:0,y:0});d.press('act',0);t.same(b.junk,1,'two rows send one');for(let i=0;i<60;i++)d.step();t.same(a.rows,2);
    d.press('act',1);t.same([b.junk,b.cells[13].filter(Boolean).length],[0,7],'the row did not arrive');
  });
  await t('Brick Blitz: every wall fits on the board, steel never locks anything in, and the ball never stops or gets away',async()=>{
    for(const w of Mini.games.blitz.WALLS){t.same(new Set(w.rows.map(x=>x.length)).size,1,w.name+' has rows of different length');t.ok(w.rows.every(x=>/^[1-6.sxbg]+$/.test(x)),w.name);t.ok(45+w.rows.length*(w.rows[0].length<9?31:25)<330,w.name+' is too high')}
    const look=r=>{for(const b of r.sim.peek().balls){if(b.on>=0||b.out)continue;const v=Math.hypot(b.vx,b.vy);if(!(v>250)||Math.abs(b.vy)<v*.19||b.x<0||b.x>r.w||b.y<0)throw Error('ball at '+[b.x,b.y,b.vx,b.vy].map(Math.round)+' after '+r.time)}};
    Mini.games.blitz.WALLS.forEach((w,i)=>{
      for(let seed=1;;seed++){const r=Mini.round('blitz',{mode:'walls',random:luck(seed*11+i)}),think=bots.blitz(r,0,10);r.sim.peek().jump(i);for(let n=0;!r.end&&r.sim.peek().level===i&&r.time<300;n++){if(n%2===0)think();r.step();look(r)}if(r.sim.peek().level>i||r.end&&r.end.won)return;t.ok(seed<5,w.name+' cannot be cleared: '+(r.end?r.end.text:'still there after five minutes'))}
    });
  });
  await t('Star Patrol: the bosses come in wave five and ten, a shield saves a ship, a bomb clears the sky, three hits end it',async()=>{
    const W=Mini.games.patrol.WAVES;t.same(W.map((w,i)=>w.pigship||w.king?i+1:0).filter(Boolean),[5,10]);
    const r=Mini.round('patrol',{mode:'waves',random:luck(1)}),k=()=>r.sim.peek(),s=k().ships[0],hit=()=>{s.inv=0;k().fire.push({x:s.x,y:s.y,dx:0,dy:0});r.step()};s.shield=true;hit();t.same([s.lives,s.shield],[3,false]);hit();t.same(s.lives,2);hit();hit();t.ok(s.dead);for(let i=0;i<200;i++)r.step();t.ok(r.end&&!r.end.won);
    const b=Mini.round('patrol',{mode:'waves',random:luck(1)});for(let i=0;i<120*4;i++)b.step();const q=b.sim.peek();q.fire.push({x:50,y:50,dx:0,dy:0});const n=q.foes.filter(f=>f.y>0).length;t.ok(n>0);b.press('act');b.step();t.same([b.sim.peek().foes.filter(f=>f.y>0&&f.k!=='bit').length,b.sim.peek().fire.length,b.sim.peek().ships[0].bombs],[0,0,0]);
  });
  await t('Star Patrol for two: the ships push each other away instead of flying through each other',async()=>{
    const r=Mini.round('patrol',{mode:'duel',random:luck(2)});r.press('right',0);r.press('left',1);let near=1e9;for(let i=0;i<360;i++){r.step();const [a,b]=r.sim.peek().ships;near=Math.min(near,Math.hypot(a.x-b.x,a.y-b.y));t.ok(a.x<b.x+1,'flew through each other')}t.ok(near>44&&near<60,'closest: '+near);
  });
  await t('Moon Lander: a soft landing counts, a hard, sideways or crooked one does not',async()=>{
    const land=o=>{const r=Mini.round('lander',{mode:'moons',random:luck(1)}),s=r.sim.peek().ships[0];Object.assign(s,{x:316,y:384,vx:0,vy:30,...o});for(let i=0;i<30&&!s.down&&!s.dead;i++)r.step();return [!!s.down,r.score]};
    const good=land({});t.ok(good[0]&&good[1]>240,'a perfect landing brings '+good);t.ok(land({x:260})[0]&&land({x:260})[1]<good[1],'the middle has to be worth more');t.same([land({vy:75})[0],land({vx:60})[0],land({x:236})[0],land({x:120})[0]],[false,false,false,false]);
  });
  await t('Moon Lander: every made-up moon for two players can be landed on',async()=>{
    let n=0,slow=0;for(let seed=1;seed<=10;seed++){let at=0;play('lander','duel',{seed,only:0,limit:200,look(r){const sum=r.sides[0]+r.sides[1];if(sum!==n-at){n=at+sum;slow=Math.max(slow,r.sim.peek().t)}}});at=n}
    t.ok(slow<40,'one landing took '+Math.round(slow)+' s');
  });
  await t('two keys for the same way: letting go of one does not stop the other, and nothing counts after the end',async()=>{
    const r=Mini.round('patrol',{mode:'waves',random:luck(1)}),s=r.sim.peek().ships[0],x=s.x;r.press('left',0,'KeyA');r.press('left',0,'ArrowLeft');r.lift('KeyA');for(let i=0;i<30;i++)r.step();t.ok(s.x<x-20,'stopped');r.letGo();for(let i=0;i<60;i++)r.step();const y=s.x;for(let i=0;i<30;i++)r.step();t.ok(Math.abs(s.x-y)<1,'still moving');
    r.end={won:false,text:'x'};const was=JSON.stringify([r.score,r.time]);r.press('act');r.step();t.same(JSON.stringify([r.score,r.time]),was);
  });
  Math.random=real;process.exitCode=t.done()?1:0;
})();
