// Star Stack: fill a row and it is gone. Eight shapes that take turns, one shape to keep for later, combos. Then twenty rows
// against the clock, and a battle in which your rows land on the other side.
Mini.games.stack=(()=>{
  const {clamp,TEAM}=Mini,W=8,H=14,GOAL=20,JUNK=9,CLEAR=.24;
  const COLORS=['','#71e0ff','#ff72aa','#ffcb39','#b786f8','#94e854','#34dfc6','#ff9a4d','#86a0ff','#8a83a6'];
  const SHAPES=[[[0,0],[1,0]],[[0,0],[1,0],[1,1]],[[0,0],[1,0],[2,0]],[[0,0],[0,1],[1,1],[2,1]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[1,1]],[[1,0],[0,1],[1,1],[2,1],[1,2]],[[0,0],[0,1],[0,2],[1,2],[2,2]]];
  // Every ten rows the well gets a new color.
  const WELLS=[['#1a1040','#2c1150'],['#0d2145','#123c5c'],['#2f0f3d','#5a1747'],['#0f2f2c','#17543f'],['#3a1a12','#6b2f1a'],['#1b1b3a','#3b3b78']];
  const most=(a,i)=>Math.max(...a.map(v=>v[i]));

  function create(g){
    const two=g.two,sprint=g.mode.id==='sprint',S=two?34:40,PW=two?92:132,order=[];
    let sides,born=0,rise=0,rest=0,after=null,fingers=new Map();
    const duel=two?Mini.match(g,begin,2):null,left=s=>two&&s.p?W*S+2*PW+8:0,panel=s=>two?(s.p?W*S+PW+8:W*S):W*S;

    // Both players get the same shapes in the same order: every shape once, shuffled, then all of them again.
    function piece(i){
      while(order.length<=i){const bag=SHAPES.map((_,n)=>n);for(let a=bag.length-1;a>0;a--){const b=g.int(a+1);[bag[a],bag[b]]=[bag[b],bag[a]]}for(const n of bag)order.push({n,gem:g.int(SHAPES[n].length)})}
      return order[i];
    }
    const make=({n,gem})=>({n,gem,a:SHAPES[n],x:Math.floor((W-1-most(SHAPES[n],0))/2),y:0});
    const fits=(s,a,x,y)=>a.every(([i,j])=>x+i>=0&&x+i<W&&y+j<H&&(y+j<0||!s.cells[y+j][x+i]));
    const pace=s=>two?Math.max(.1,.66-.0055*(g.time-born)):sprint?.62:Math.max(.07,.77*Math.pow(.957,s.rows));

    function begin(){
      order.length=0;born=g.time;rise=55;
      sides=(two?[0,1]:[0]).map(p=>({p,rows:0,combo:0,at:0,cells:Array.from({length:H},()=>Array(W).fill(0)),unit:null,kept:null,swapped:false,clock:0,lock:0,slide:0,going:0,clearing:0,full:[],junk:0,dead:false,glow:0,trail:null}));
      sides.forEach(next);info();
    }
    function info(){if(!two)g.extra('Rows',sprint?Math.min(GOAL,sides[0].rows)+' / '+GOAL:sides[0].rows)}
    function next(s){bring(s,piece(s.at++));s.swapped=false}
    function bring(s,what){
      s.unit=make(what);s.clock=s.lock=0;
      const y=[0,-1,-2].find(y=>fits(s,s.unit.a,s.unit.x,y));if(y===undefined)s.dead=true;else s.unit.y=y;
    }
    function move(s,dx,dy){
      const u=s.unit;if(!u||!fits(s,u.a,u.x+dx,u.y+dy))return false;
      u.x+=dx;u.y+=dy;if(dx)s.lock=Math.min(s.lock,.12);return true;
    }
    function spin(s){
      const u=s.unit;if(!u)return;const w=most(u.a,0)+1,h=most(u.a,1)+1,a=u.a.map(([x,y])=>[h-1-y,x]),d=(w-h)/2,cx=d>0?Math.floor(d):Math.ceil(d),cy=-(d>0?Math.ceil(d):Math.floor(d));
      for(const [x,y] of [[0,0],[-1,0],[1,0],[0,1],[-2,0],[2,0],[0,-1],[-1,-1],[1,-1],[0,-2]])if(fits(s,a,u.x+cx+x,u.y+cy+y)){u.a=a;u.x+=cx+x;u.y+=cy+y;s.lock=Math.min(s.lock,.12);g.sound.tone([380],.046);return}
    }
    function keep(s){
      if(!s.unit||s.swapped)return;const u=s.unit,old=s.kept;s.kept={n:u.n,gem:u.gem};
      if(old)bring(s,old);else next(s);s.swapped=true;g.sound.tone([330,494],.05);
    }
    function drop(s){
      if(!s.unit)return;const from=s.unit.y;while(move(s,0,1));const n=s.unit.y-from;
      if(n>1)s.trail={cells:s.unit.a.map(([x,y])=>[s.unit.x+x,from+y,n]),t:.16,color:COLORS[s.unit.n+1]};
      if(!two&&!sprint)g.points(n);g.fx.shake(Math.min(4,1+n*.3));g.sound.noise(420,.09,.07);settle(s);
    }
    function settle(s){
      const u=s.unit;let high=false;s.unit=null;s.glow=.12;s.last=u.a.map(([x,y])=>[u.x+x,u.y+y]);
      u.a.forEach(([x,y],i)=>{if(u.y+y<0)high=true;else s.cells[u.y+y][u.x+x]=u.n+1+(i===u.gem?20:0)});
      if(!two&&!sprint)g.points(5);
      s.full=s.cells.map((row,y)=>row.every(Boolean)?y:-1).filter(y=>y>=0);const k=s.full.length;
      if(k)clear(s,k);
      else{s.combo=0;g.sound.tone([220],.045,.022);if(high){s.dead=true;return}if(s.junk)push(s);if(!s.dead)next(s)}
    }
    function clear(s,k){
      const cells=s.full.flatMap(y=>s.cells[y]),stars=cells.filter(v=>v>20).length,X=left(s),mid=X+W*S/2,y=s.full[0]*S;
      s.clearing=CLEAR;s.combo++;s.rows+=k;info();
      for(const r of s.full)for(let x=0;x<W;x+=2)g.fx.burst(X+(x+1)*S,r*S+S/2,{n:3,color:[COLORS[s.cells[r][x]%20],'#fff'],speed:170,size:6,star:s.cells[r][x]>20,gravity:260});
      if(k>1){g.fx.word(mid,Math.max(60,y-8),['','','Double!','Triple!','Four rows!','Five rows!'][k],'#ffe451',two?24:32);g.fx.shake(2+k*2)}
      if(s.combo>1)g.fx.word(mid,Math.max(92,y+26),'Combo × '+s.combo,'#5df7ee',two?17:21);
      g.sound.tone([[659,784,988],[659,784,988,1175],[523,659,784,1047,1319],[523,659,784,1047,1319,1568]][Math.min(3,k-1)].map(f=>f*Math.pow(1.06,Math.min(8,s.combo-1))),.075);
      if(!two&&!sprint){g.points(k*k*100+stars*30+50*(s.combo-1),mid,Math.max(40,y-34),'#fff');if(Math.floor(s.rows/10)>Math.floor((s.rows-k)/10))g.fx.word(mid,H*S*.36,'Faster!','#ff8ad8',30)}
      // In the battle two rows or more, or a long combo, go over to the other side. What was on its way to you goes first.
      if(two){let n=k-1+(s.combo>2?1:0)+(stars>3?1:0);const less=Math.min(n,s.junk);s.junk-=less;n-=less;if(n){const o=sides[1-s.p];o.junk=Math.min(9,o.junk+n);g.fx.word(left(o)+W*S/2,H*S-24,'+'+n+(n>1?' rows':' row'),'#ff7f8f',20)}}
    }
    function sweep(s){s.cells=s.cells.filter((_,y)=>!s.full.includes(y));while(s.cells.length<H)s.cells.unshift(Array(W).fill(0));s.full=[]}
    function push(s){
      const hole=g.int(W);for(;s.junk>0;s.junk--){if(s.cells[0].some(Boolean))s.dead=true;s.cells.shift();s.cells.push(Array.from({length:W},(_,x)=>x===hole?0:JUNK))}
      g.fx.shake(6);g.sound.noise(260,.25,.09);
    }
    function live(s,dt){
      if(s.trail&&(s.trail.t-=dt)<=0)s.trail=null;s.glow-=dt;
      if(s.clearing>0){s.clearing-=dt;if(s.clearing<=0){sweep(s);if(sprint&&s.rows>=GOAL){g.over({won:true,title:'Twenty rows!'});return}next(s)}return}
      const dir=g.axis(s.p);if(dir!==s.going){s.going=dir;s.slide=.17}else if(dir){s.slide-=dt;while(s.slide<=0){s.slide+=.045;move(s,dir,0)}}
      if(!s.unit)return;
      if(fits(s,s.unit.a,s.unit.x,s.unit.y+1)){
        s.lock=0;s.clock+=dt;const step=g.held('down',s.p)?Math.min(.045,pace(s)):pace(s);while(s.clock>=step&&move(s,0,1))s.clock-=step;
      }else{s.clock=0;s.lock+=dt;if(s.lock>=.45)settle(s)}
    }
    begin();

    // ---- the picture
    function paint(Q,v){
      const color=COLORS[v%20],s=S;
      Q.round(1,1,s-2,s-2,s*.17,'#0b0420');Q.round(1.6,1.6,s-3.2,s-4.4,s*.15,color);Q.round(4,3.4,s-8,s*.14,s*.07,'#ffffff8c');Q.box(4,s-8.5,s-8,3.6,'#18093448');
      Q.c.globalAlpha=.16;Q.poly('#fff',3,s*.62,s*.62,3,s*.86,3,3,s*.86);Q.c.globalAlpha=1;
      if(v>20){Q.star(s/2,s/2,s*.36,'#3c205a');Q.star(s/2,s/2,s*.25,'#fff9c5')}
    }
    const tile=(P,x,y,v,s=S)=>{if(s===S)P.layer('t'+v,x,y,S,S,Q=>paint(Q,v));else P.at(x,y,0,()=>P.layer('t'+v,0,0,S,S,Q=>paint(Q,v)),s/S)};
    const small=(P,q,x,y,s)=>{const a=SHAPES[q.n],w=(most(a,0)+1)*s,h=(most(a,1)+1)*s;a.forEach(([i,j],n)=>tile(P,x-w/2+i*s,y-h/2+j*s,q.n+1+(n===q.gem?20:0),s))};
    function drawSide(P,s){
      const c=P.c,X=left(s),look=WELLS[Math.floor(s.rows/10)%WELLS.length],B=panel(s),mid=B+PW/2;
      P.layer('well'+look[0],X,0,W*S,H*S,Q=>{Q.sky(W*S,H*S,...look);for(let y=0;y<H;y++)for(let x=0;x<W;x++)Q.round(x*S+1.5,y*S+1.5,S-3,S-3,5,(x+y)%2?'#ffffff0d':'#ffffff07')});
      const k=s.clearing/CLEAR;
      for(let y=0;y<H;y++)if(!s.full.includes(y)||k>.6)for(let x=0;x<W;x++){const v=s.cells[y][x];if(v)tile(P,X+x*S,y*S,s.dead&&y>=H-(1-clamp(rest,0,1))*H*1.4?JUNK:v)}
      if(s.trail){c.globalAlpha=s.trail.t/.16*.3;for(const [x,y,n] of s.trail.cells)P.box(X+x*S+3,y*S,S-6,n*S,s.trail.color);c.globalAlpha=1}
      if(s.glow>0&&s.last){c.globalAlpha=s.glow/.12*.55;for(const [x,y] of s.last)if(y>=0)P.box(X+x*S+2,y*S+2,S-4,S-4,'#fff');c.globalAlpha=1}
      if(s.clearing>0)for(const y of s.full)P.box(X+W*S/2*(1-k),y*S+3,W*S*k,S-6,'#fffbe0');
      if(s.unit&&!s.dead){
        const u=s.unit;let low=u.y;while(fits(s,u.a,u.x,low+1))low++;
        c.globalAlpha=.6;c.strokeStyle=COLORS[u.n+1];c.lineWidth=2.4;for(const [x,y] of u.a)if(low+y>=0)c.strokeRect(X+(u.x+x)*S+4.5,(low+y)*S+4.5,S-9,S-9);c.globalAlpha=1;
        u.a.forEach(([x,y],i)=>{if(u.y+y>=0)tile(P,X+(u.x+x)*S,(u.y+y)*S,u.n+1+(i===u.gem?20:0))});
      }
      // What comes next, and the shape that was kept.
      P.box(B,0,PW,H*S,'#12072e');P.box(B,0,2,H*S,'#ffffff1c');if(two)P.box(B+PW-2,0,2,H*S,'#ffffff1c');
      const size=two?17:23,step=two?72:92,ink={size:two?15:18,color:'#cdb9f3'};
      if(two)P.text('Player '+(s.p+1),mid,24,{size:16,color:TEAM[s.p]});
      P.text('Next',mid,two?52:32,ink);for(let i=0;i<3;i++){c.globalAlpha=1-i*.22;small(P,piece(s.at+i),mid,(two?92:78)+i*step,size)}c.globalAlpha=1;
      const low=two?300:352;P.text('Keep',mid,low,ink);P.round(mid-(two?36:48),low+11,two?72:96,two?66:88,11,'#1f1145');
      if(s.kept){c.globalAlpha=s.swapped?.35:1;small(P,s.kept,mid,low+(two?44:55),size);c.globalAlpha=1}else P.text(two?(s.p?'Shift':'E'):'C',mid,low+(two?49:61),{size:two?16:22,color:'#6d5a98'});
      if(s.combo>1)P.text('× '+s.combo,mid,two?low+104:H*S-44,{size:two?21:32,color:'#5df7ee'});if(!two&&s.combo>1)P.text('Combo',mid,H*S-20,ink);
      if(two&&s.junk)for(let i=0;i<s.junk;i++)P.round(s.p?X-9:X+W*S+3,H*S-14-i*14,6,11,3,'#ff5f7e');
    }
    const who=(p,x)=>sides[two?(x===undefined?p:x>g.w/2?1:0):0];
    return {
      input(a,p){
        const s=who(p);if(!s||s.dead||rest>0||duel&&duel.resting()||s.clearing>0&&a!=='left'&&a!=='right')return;
        if(a==='left'||a==='right'){if(move(s,a==='left'?-1:1,0))g.sound.tone([300],.02,.014)}
        if(a==='up'||a==='spin')spin(s);if(a==='act'||a==='drop')drop(s);if(a==='hold')keep(s);
      },
      // With a finger: tap turns, dragging moves, a quick swipe down drops.
      pointer(what,x,y,id){
        const s=who(0,x);if(s.dead||rest>0||duel&&duel.resting())return;
        if(what==='down'){fingers.set(id,{x,y,y0:y,t:g.time,used:false,s});return}
        const f=fingers.get(id);if(!f)return;
        if(what==='move'){
          while(Math.abs(x-f.x)>=S*.9){const d=Math.sign(x-f.x);f.x+=d*S*.9;f.used=true;move(f.s,d,0)}
          while(y-f.y>=S&&g.time-f.t>.2){f.y+=S;f.used=true;move(f.s,0,1)}
        }else{fingers.delete(id);if(y-f.y0>S*1.3&&g.time-f.t<.3)drop(f.s);else if(!f.used&&Math.abs(y-f.y0)<16)spin(f.s)}
      },
      tick(dt){
        if(duel&&duel.tick(dt)){for(const s of sides){s.glow-=dt;if(s.trail&&(s.trail.t-=dt)<=0)s.trail=null}rest=duel.resting()?Math.max(0,rest-dt):0;return}
        if(rest>0){rest-=dt;if(rest<=0)after();return}
        // A long battle: the floor comes up on both sides, slowly at first. After two minutes nobody can keep up with it.
        if(two&&(rise-=dt)<=0){rise=Math.max(.5,8-(g.time-born-55)*.09);for(const s of sides)s.junk=Math.min(9,s.junk+1);if(g.time-born<56)g.fx.word(g.w/2,H*S*.4,'The floor is rising!','#ff7f8f',30);g.sound.tone([196,165],.09)}
        for(const s of sides)if(!s.dead)live(s,dt);
        const out=sides.filter(s=>s.dead);if(!out.length)return;
        g.sound.slide(330,70,.6,.05,'sawtooth');rest=1;
        if(two)duel.point(out.length===2?-1:1-out[0].p,out.length===2?'Both full at the same time.':'The other side is full.');
        else after=()=>g.over({text:'The stack reached the sky!'});
      },
      draw(P){sides.forEach(s=>drawSide(P,s));if(two)P.box(W*S+PW,0,8,H*S,'#0a0420');if(duel)duel.draw(P)},
      peek:()=>({sides,piece,fits,W,H,SHAPES})
    };
  }
  const pad=[['left','←','move left'],['spin','↻','turn it'],['right','→','move right'],['down','↓','move down'],['hold','Keep','keep it for later'],['act','Drop','drop it']];
  return {
    w:452,h:560,create,pad,keys:{KeyC:['hold',0],ShiftLeft:['hold',0],ShiftRight:['hold',0]},keys2:{KeyE:['hold',0],KeyQ:['hold',0],ShiftRight:['hold',1]},
    text:'Fill a row to clear it. Every star in a cleared row is a bonus.',
    tips:'[←] [→] move, [↑] turns, [Space] drops, [↓] is faster. [C] keeps a shape for later. Several rows at once and combos pay a lot more.',touch:'Tap to turn, drag to move, swipe down to drop. Several rows at once and combos pay a lot more.',
    modes:[
      {id:'endless',name:'Endless'},
      {id:'sprint',name:'20 rows',kind:'time',text:'Clear twenty rows as fast as you can.',medals:[150000,100000,65000]},
      {id:'duel',name:'2 players',kind:'duel',players:2,w:736,h:476,text:'Clear two rows or more, and the other side gets one.',tips:'Player 1: [A] [D] move, [W] turns, [S] faster, [Space] drops, [E] keeps. Player 2: arrow keys, [Enter] drops, right [Shift] keeps. First to two.',touch:'Tap your side to turn, drag to move, swipe down to drop. First to two.'}
    ]
  };
})();
