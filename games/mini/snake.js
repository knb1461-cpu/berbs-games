// Grape Snake: the classic, a field without walls, eight mazes, and two snakes against each other.
Mini.games.snake=(()=>{
  const {clamp,mix,TAU}=Mini,S=30,DIR={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]},NEED=8;
  // Hedges of the mazes: x, y, width, height. The field has 16 by 16 cells, and row 8 stays free on the left for the start.
  const MAZES=[
    [[3,4,4,1],[9,4,4,1],[3,11,4,1],[9,11,4,1]],
    [[5,0,1,6],[10,10,1,6],[10,2,1,4],[5,11,1,3]],
    [[2,2,1,4],[13,2,1,4],[2,11,1,3],[13,10,1,4],[6,4,4,1],[6,12,4,1]],
    [[3,2,2,2],[11,2,2,2],[3,11,2,2],[11,11,2,2],[7,5,2,2],[7,10,2,2]],
    [[0,5,5,1],[11,5,5,1],[0,11,5,1],[11,11,5,1],[7,2,2,3],[7,12,2,2]],
    [[3,2,1,1],[6,2,1,1],[9,2,1,1],[12,2,1,1],[3,5,1,1],[6,5,1,1],[9,5,1,1],[12,5,1,1],[3,11,1,1],[6,11,1,1],[9,11,1,1],[12,11,1,1],[3,14,1,1],[6,14,1,1],[9,14,1,1],[12,14,1,1]],
    [[3,3,4,1],[9,3,4,1],[3,12,4,1],[9,12,4,1],[3,4,1,2],[12,4,1,2],[3,10,1,2],[12,10,1,2],[7,6,2,1]],
    [[1,3,9,1],[6,6,9,1],[1,10,9,1],[6,13,9,1]]
  ];
  const LOOK=[{skin:'#b4f25c',dark:'#6cbf35',line:'#17380f'},{skin:'#ffa3e0',dark:'#d3539f',line:'#4a0d3a'}];

  function create(g){
    const W=g.w/S,H=g.h/S,two=g.two,open=g.mode.id==='loop',maze=g.mode.id==='maze',X=i=>i%W,Y=i=>Math.floor(i/W),mid=i=>[X(i)*S+S/2,Y(i)*S+S/2];
    let list,food=-1,gold=null,walls=new Set(),clock=0,eaten=0,level=0,left=NEED,rest=0,after=null,born=0,swipe=new Map();
    const duel=two?Mini.match(g,begin):null;
    const snake=(x,y,dir)=>({body:[0,1,2,3].map(i=>y*W+x-dir[0]*i),dir,turns:[],grow:0,gone:-1,bulge:[],hit:false,stuck:null});
    const taken=()=>new Set([...list.flatMap(s=>s.body),...walls]);

    function begin(){
      list=two?[snake(6,5,DIR.right),snake(W-7,H-6,DIR.left)]:[snake(6,8,DIR.right)];
      walls=new Set(maze?MAZES[level%MAZES.length].flatMap(([x,y,w,h])=>Array.from({length:w*h},(_,i)=>(y+Math.floor(i/w))*W+x+i%w)):[]);
      clock=0;gold=null;born=g.time;feed();info();
    }
    function feed(){
      const full=taken(),free=[];if(gold)full.add(gold.at);for(let i=0;i<W*H;i++)if(!full.has(i))free.push(i);
      if(!free.length){food=-1;g.over({won:true,text:'You filled the whole field!'});return}
      food=g.pick(free);
    }
    function treat(){const full=taken();full.add(food);const free=[];for(let i=0;i<W*H;i++)if(!full.has(i))free.push(i);if(free.length>4)gold={at:g.pick(free),life:7}}
    function info(){if(maze)g.extra('Maze '+(level+1),left+' left');else if(!two)g.extra('Length',list[0].body.length)}
    const pace=()=>two?Math.max(.08,.15-.0011*(g.time-born)):maze?Math.max(.08,.17-.0016*eaten):Math.max(.073,.178-.004*(list[0].body.length-4));

    function eat(s,golden){
      const [x,y]=mid(s.body[0]);s.bulge.push(0);
      if(golden){
        gold=null;g.sound.tone([784,988,1319],.06);g.fx.burst(x,y,{n:18,color:['#ffe451','#fff6b0'],star:true,size:7});
        if(two){list[1-list.indexOf(s)].grow+=3;g.fx.word(x,y-8,'Other one +3','#ffe451',17)}else g.points(30,x,y-8,'#ffe451');return;
      }
      eaten++;g.sound.tone([660+Math.min(400,list[0].body.length*8),932],.055);g.fx.burst(x,y,{n:9,color:['#c06bff','#e9b4ff','#82f350'],speed:120});
      if(!two)g.points(10,x,y-8,'#e9b4ff');
      if(maze&&--left<=0){left=0;info();rest=1.3;g.sound.tone([523,659,784,1047],.09);after=()=>{level++;left=NEED;begin()};return}
      feed();if(eaten%5===0&&!gold)treat();
    }
    function step(){
      for(const s of list){
        if(s.turns.length)s.dir=s.turns.shift();
        let x=X(s.body[0])+s.dir[0],y=Y(s.body[0])+s.dir[1];if(open){x=(x+W)%W;y=(y+H)%H}
        s.next=x<0||y<0||x>=W||y>=H?-1:y*W+x;if(s.next<0||walls.has(s.next)){s.hit=true;s.stuck=1}
      }
      for(const s of list)if(!s.hit){s.body.unshift(s.next);if(s.next===food)s.grow++;if(s.grow>0){s.grow--;s.gone=-1}else s.gone=s.body.pop();s.bulge=s.bulge.map(i=>i+1).filter(i=>i<s.body.length)}
      for(const s of list)if(!s.hit&&list.some(o=>o.body.some((c,i)=>c===s.body[0]&&(o!==s||i>0)))){s.hit=true;s.stuck=0}
      const bad=list.filter(s=>s.hit);
      if(bad.length){
        for(const s of bad){const [x,y]=mid(s.body[0]);g.fx.burst(x,y,{n:22,color:[LOOK[list.indexOf(s)].skin,'#fff'],speed:240,life:.7})}
        g.fx.shake(9);g.sound.noise(900,.3,.1);
        if(two)duel.point(bad.length===2?-1:1-list.indexOf(bad[0]),bad.length===2?'Both of you crashed.':'');
        else{rest=.75;after=()=>g.over({text:walls.has(list[0].next)?'That hedge was there the whole time.':list[0].stuck?'Straight into the wall.':'You bit your own tail.'})}
        return;
      }
      for(const s of list){if(s.body[0]===food)eat(s);else if(gold&&s.body[0]===gold.at)eat(s,true)}
      if(!rest)info();
    }
    begin();

    // ---- the picture
    function ground(P){
      P.box(0,0,g.w,g.h,'#170d38');
      for(let y=0;y<H;y++)for(let x=0;x<W;x++)if((x+y)%2)P.box(x*S,y*S,S,S,'#23144a');
      for(let i=0;i<46;i++){const x=(i*97+i*i*13)%g.w,y=(i*61+i*i*29)%g.h;P.poly(i%3?'#33205f':'#2a4a45',x,y,x+3,y-7,x+5,y,x+9,y-5,x+10,y+1)}
      if(open){P.c.setLineDash([12,12]);P.c.strokeStyle='#bbf85699';P.c.lineWidth=3;P.c.strokeRect(2,2,g.w-4,g.h-4);P.c.setLineDash([])}
      else{P.c.strokeStyle='#0c0522';P.c.lineWidth=5;P.c.strokeRect(2,2,g.w-4,g.h-4)}
      for(const i of walls){const x=X(i)*S,y=Y(i)*S;P.round(x+1,y+3,S-2,S-2,8,'#0c2417');P.round(x+1,y,S-2,S-3,8,'#2f8f4b');P.round(x+4,y+3,S-9,9,5,'#5fc46a');P.disc(x+10,y+19,3,'#1f6d38');P.disc(x+21,y+14,3.4,'#1f6d38');if(i%3===0)P.disc(x+19,y+22,2.6,'#ff8ad8')}
    }
    function bunch(P,x,y,k,color,light,edge){
      P.at(x,y,0,()=>{
        P.poly('#3b7a2c',-1,-9,3,-15,6,-14,2,-8);P.oval(6,-12,6,3.4,'#82f350',-.5);
        for(const [a,b] of [[-6,-4],[6,-4],[0,-3],[-3,4],[4,4],[0,10]]){P.disc(a,b,6.6,edge);P.disc(a,b,5.4,color);P.disc(a-1.6,b-1.8,1.9,light)}
      },k);
    }
    // The way of the snake in cells, unrolled: whoever leaves on one side and comes back on the other is still one line.
    function way(s,f){
      const near=(d,n)=>Math.abs(d)>1?-Math.sign(d):d,pts=[];let x=X(s.body[0]),y=Y(s.body[0]);pts.push([x,y]);
      for(let i=1;i<s.body.length;i++){x+=near(X(s.body[i])-X(s.body[i-1]));y+=near(Y(s.body[i])-Y(s.body[i-1]));pts.push([x,y])}
      if(s.gone>=0&&f<1){const i=s.body.at(-1);pts.push([x+near(X(s.gone)-X(i))*(1-f),y+near(Y(s.gone)-Y(i))*(1-f)])}
      if(pts.length>1)pts[0]=[mix(pts[1][0],pts[0][0],f),mix(pts[1][1],pts[0][1],f)];
      return pts.map(([a,b])=>[a*S+S/2,b*S+S/2]);
    }
    function drawSnake(P,s,look){
      const c=P.c,f=s.stuck===null?clamp(clock/pace(),0,1):s.stuck,pts=way(s,f),blink=s.hit&&Math.floor(rest*14)%2;
      const spots=open?[[0,0],...[[g.w,0],[-g.w,0],[0,g.h],[0,-g.h]].filter(([a,b])=>pts.some(([x,y])=>x+a>-S&&x+a<g.w+S&&y+b>-S&&y+b<g.h+S))]:[[0,0]];
      for(const [ox,oy] of spots){
        c.save();c.translate(ox,oy);c.lineCap=c.lineJoin='round';
        const line=(width,color)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.stroke()};
        line(27,look.line);line(21,blink?'#fff':look.dark);line(15,blink?'#fff':look.skin);
        for(let i=1;i<pts.length-1;i++){const [x,y]=pts[i];if(i%2)P.disc(x,y,4.5,look.dark)}
        for(const b of s.bulge){const q=pts[Math.min(pts.length-1,b)];P.disc(q[0],q[1],15.5,look.line);P.disc(q[0],q[1],12.5,look.skin)}
        const [hx,hy]=pts[0],[dx,dy]=s.dir,at=food>=0?mid(food):[hx,hy],far=Math.hypot(at[0]-hx,at[1]-hy);
        P.disc(hx,hy,16,look.line);P.disc(hx,hy,13.2,blink?'#fff':look.skin);
        if(far<S*2.2&&!s.hit)P.at(hx+dx*7,hy+dy*7,Math.atan2(dy,dx),()=>{P.oval(4,0,7,8*(1-far/(S*2.4)),'#4a0d2b')});
        else if((g.time*.7)%1<.16)P.line('#ff4d6d',3,hx+dx*14,hy+dy*14,hx+dx*22,hy+dy*22);
        for(const side of [-1,1]){
          const ex=hx+dx*4-dy*side*7.5,ey=hy+dy*4+dx*side*7.5,a=Math.atan2(at[1]-ey,at[0]-ex);
          P.disc(ex,ey,5.6,look.line);P.disc(ex,ey,4.6,'#fff');
          if(s.hit)P.text('x',ex,ey+4,{size:13,color:look.line});else P.disc(ex+Math.cos(a)*1.9,ey+Math.sin(a)*1.9,2.4,'#1b0a33');
        }
        c.restore();
      }
    }
    return {
      input(a,p){
        const v=DIR[a],s=list[two?p:0];if(!v||s.turns.length>1)return;
        const now=s.turns.at(-1)||s.dir;if(now[0]*v[0]+now[1]*v[1]===0)s.turns.push(v);
      },
      // A finger that keeps moving can steer again and again without letting go.
      pointer(what,x,y,id,mouse){
        if(what==='down')swipe.set(id,[x,y]);else if(what==='up')swipe.delete(id);
        else if(swipe.has(id)){const [a,b]=swipe.get(id),dx=x-a,dy=y-b;if(Math.max(Math.abs(dx),Math.abs(dy))>24){this.input(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):dy>0?'down':'up',two&&x>g.w/2?1:0);swipe.set(id,[x,y])}}
      },
      tick(dt){
        if(duel&&duel.tick(dt))return;
        if(rest>0){rest-=dt;if(rest<=0){rest=0;const go=after;after=null;go()}return}
        if(gold&&(gold.life-=dt)<=0)gold=null;
        clock+=dt;const p=pace();if(clock>=p){clock-=p;step()}
      },
      draw(P){
        P.layer('field'+level,0,0,g.w,g.h,ground);
        if(food>=0){const [x,y]=mid(food);P.oval(x,y+13,11,3.5,'#0a042099');bunch(P,x,y+Math.sin(g.time*5)*1.6,1,'#a94bff','#f0d2ff','#3a0f6e')}
        if(gold){const [x,y]=mid(gold.at);P.ring(x,y,19,3,'#ffe45188',-Math.PI/2,-Math.PI/2+TAU*gold.life/7);if(gold.life>2||Math.floor(gold.life*8)%2)bunch(P,x,y,1+.06*Math.sin(g.time*9),'#ffc92e','#fffbd0','#7a4a00')}
        list.forEach((s,i)=>drawSnake(P,s,LOOK[i]));
        if(maze&&rest>0&&!list[0].hit)P.banner(g.w,g.h,'Maze '+(level+2),'Faster now.','#bbf856');
        if(duel)duel.draw(P);
      },
      peek:()=>({list,food,gold,walls,level,W,H})
    };
  }

  const pad=[['left','←','turn left'],['up','↑','turn up'],['down','↓','turn down'],['right','→','turn right']];
  return {
    w:480,h:480,pad,create,MAZES,
    text:'Grab the grapes. Stay away from the walls and your own tail.',tips:'Steer with the arrow keys or [W] [A] [S] [D]. Golden grapes are worth 30, but they do not wait for you.',touch:'Swipe on the field. Golden grapes are worth 30, but they do not wait for you.',
    modes:[
      {id:'classic',name:'Classic'},
      {id:'loop',name:'No walls',text:'Leave on one side, come back on the other. Only your tail can stop you.',medals:[200,500,1000]},
      {id:'maze',name:'Mazes',text:'Eight grapes open the way to the next maze.',tips:'Steer with the arrow keys or [W] [A] [S] [D]. Eight grapes, then the next maze. Every maze is a little faster.',medals:[150,400,800]},
      {id:'duel',name:'2 players',kind:'duel',players:2,w:720,h:480,text:'Two snakes, one field. Whoever crashes loses the round.',tips:'Player 1: [W] [A] [S] [D]. Player 2: arrow keys. A golden grape makes the other snake longer. First to three.',touch:'Each player swipes on their own half, or uses their own buttons. A golden grape makes the other snake longer. First to three.'}
    ]
  };
})();
