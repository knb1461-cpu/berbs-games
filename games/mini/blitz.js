// Brick Blitz: eight walls with strong bricks, steel, bombs and gifts. Then a wall that keeps coming down, and a duel with one
// paddle at the bottom and one at the top.
Mini.games.blitz=(()=>{
  const {clamp,TEAM}=Mini,R=8,BAT=108,MAX=5,WIN=7;
  const COLORS={1:'#ff7396',2:'#ffad6c',3:'#ffe76c',4:'#90e979',5:'#56def9',6:'#b892ff',s:'#cfd6ee',x:'#5c5480',b:'#3b2150',g:'#ff8ad8'};
  // 1–6: a brick of this color. s: needs two hits. x: steel, stays where it is. b: bomb, takes its neighbors along. g: always a gift.
  const WALLS=[
    {name:'The first wall',rows:['1111111','2222222','3333333','4444444','5555555']},
    {name:'Stripes',rows:['112233445566','g..........g','665544332211','............','ssssssssssss','1.2.3.4.5.6.']},
    {name:'Heart',rows:['..11....11..','.1111..1111.','111111111111','11111bb11111','.1111gg1111.','..11111111..','...111111...','....1111....','.....11.....']},
    {name:'Duck',rows:['....4444....','...333333...','..33333333..','.33x3333x33.','.3333gg3333.','.3332222333.','..33222233..','...333333...']},
    {name:'Castle',rows:['x5x5x55x5x5x','555555555555','s..........s','s.66666666.s','s.6gbbbbg6.s','s.66666666.s','s..........s','ssss....ssss']},
    {name:'Checkers',rows:['1.b.2.2.b.1.','.3.3.3.3.3.3','s.s.s.s.s.s.','.4.4.g.4.4.4','5.5.5.5.5.5.','.6.b.6.6.b.6']},
    {name:'Pig',rows:['11........11','111111111111','11s111111s11','111111111111','111666666111','1116x66x6111','111666666111','.1111gg1111.']},
    {name:'The crown',rows:['3....33....3','33..3333..33','333333333333','sbsgsbbsgsbs','222222222222','ssssssssssss','x.xx.xx.xx.x','111111111111','555555555555']}
  ];
  const GIFTS={wide:['#5df7ee','Wide paddle!',3],multi:['#ffe451','More balls!',3],slow:['#90e979','Slow ball!',2],fire:['#ff7a3d','Fire ball!',2],laser:['#ff5f7e','Laser!',2],life:['#ff8ad8','One more ball!',.7]};
  const worth=t=>t==='x'?0:t==='s'?20:10,FULL=WALLS.reduce((n,w)=>n+[...w.rows.join('')].reduce((m,t)=>m+(t==='.'?0:worth(t)),0)+25*MAX,0);

  function create(g){
    const W=g.w,H=g.h,two=g.two,falling=g.mode.id==='falling',fingers=new Map();
    let bricks=[],balls=[],gifts=[],shots=[],level=0,lives=3,rest=0,after=null,quiet=0,line=0,done=0;
    const bats=(two?[0,1]:[0]).map(p=>({p,x:W/2,y:p?30:H-42,up:p?1:-1,w:BAT,aim:null,wide:0,laser:0,fire:0,slow:0,v:0,reload:0,hit:0}));
    const points=[0,0];

    // ---- walls
    function lay(rows,top){
      const cols=rows[0].length,step=(W-29)/cols,high=cols<9?31:25;
      return rows.flatMap((row,j)=>[...row].map((t,i)=>t==='.'?null:{t,x:17+i*step,y:top+j*high,w:step-5,h:cols<9?25:20,hits:t==='s'?2:1,shake:0}).filter(Boolean));
    }
    const some=n=>Array.from({length:n},()=>{const x=g.random();return x<.13?'.':x<.2?'s':x<.24?'b':x<.29?'g':String(1+(Math.floor(line/2)%6))}).join('');
    const middle=()=>lay([some(12),'6'.repeat(3)+'s'+'5'.repeat(4)+'s'+'6'.repeat(3),some(12)],H/2-37);
    function wall(){
      if(two)bricks=middle();else if(falling){bricks=[];for(let i=0;i<6;i++)row(120-i*25)}else bricks=lay(WALLS[level].rows,45);
      info();
    }
    function row(y){line++;bricks.push(...lay([some(12)],y))}
    const info=()=>{if(two)g.extra('First to',WIN);else g.extra(falling?'Lives':'Wall '+(level+1)+' / '+WALLS.length,'♥'.repeat(Math.max(0,lives))||'none')};
    const pace=()=>two?330:falling?Math.min(400,320+g.time*.8):330+level*14,limit=()=>two?620:falling?540:495+level*7;

    // ---- balls. A new one sits on the paddle for a moment.
    function serve(p=0,late=1){balls.push({x:bats[p].x,y:bats[p].y,vx:0,vy:0,on:p,serve:late,who:p,age:0})}
    function shoot(b){
      const bat=bats[b.on],a=(g.random()<.5?-1:1)*(.35+g.random()*.3),v=pace();b.vx=Math.sin(a)*v;b.vy=bat.up*Math.cos(a)*v;b.on=-1;g.sound.tone([415,554],.05);
    }
    function split(){
      const now=balls.filter(b=>b.on<0);for(const b of now)for(const d of [-.4,.4]){if(balls.length>=(two?5:9))break;const c=Math.cos(d),s=Math.sin(d);balls.push({...b,vx:b.vx*c-b.vy*s,vy:b.vx*s+b.vy*c})}
    }
    function gift(b,who){
      const sum=Object.values(GIFTS).reduce((n,x)=>n+x[2],0);let x=g.random()*sum;const what=two?g.pick(['wide','multi','slow','laser']):Object.keys(GIFTS).find(k=>(x-=GIFTS[k][2])<0)||'wide';
      gifts.push({what,x:b.x+b.w/2,y:b.y+b.h/2,v:two&&who===1?-125:125,t:0});
    }
    function take(what,bat){
      const [color,text]=GIFTS[what];g.fx.word(clamp(bat.x,80,W-80),bat.y+bat.up*26,text,color,20);g.fx.ring(bat.x,bat.y+7,60,color);g.sound.tone([587,784,1175],.06);
      if(what==='wide')bat.wide=14;if(what==='laser')bat.laser=6;if(what==='fire')bat.fire=6;if(what==='slow')bat.slow=9;if(what==='multi')split();if(what==='life'&&lives<MAX){lives++;info()}
    }
    function smash(b,who,all=false){
      if(b.gone||b.t==='x')return;const x=b.x+b.w/2,y=b.y+b.h/2;
      quiet=0;b.hits=all?0:b.hits-1;if(!two)g.points(all&&b.t==='s'&&b.hits===0&&!b.cracked?20:10);
      if(b.hits>0){b.cracked=true;b.shake=.15;g.sound.tone([392],.045);g.fx.burst(x,y,{n:4,color:'#fff',speed:90,size:3});return}
      b.gone=true;done++;g.fx.burst(x,y,{n:9,color:[COLORS[b.t],'#fff'],speed:170,size:6,gravity:420,up:60});g.sound.tone([570+Math.min(700,done%40*16)],.06);
      if(b.t==='g'||b.t!=='b'&&g.random()<(two?.1:falling?.055:.075))gift(b,who);
      if(b.t==='b'){
        g.fx.ring(x,y,86,'#ff9a3d',6);g.fx.burst(x,y,{n:22,color:['#ff7a3d','#ffe451','#fff'],speed:290,size:7,life:.6});g.fx.shake(8);g.sound.noise(620,.3,.12);
        for(const o of bricks)if(!o.gone&&Math.abs(o.x+o.w/2-x)<b.w*1.6&&Math.abs(o.y+o.h/2-y)<b.h*1.9)smash(o,who,true);
      }
    }
    function bump(b){
      // At most one brick per step, the one that is closest. The ball only ever turns away from it.
      let best=null,near=1e9;for(const o of bricks){if(o.gone)continue;const dx=b.x-clamp(b.x,o.x,o.x+o.w),dy=b.y-clamp(b.y,o.y,o.y+o.h),d=dx*dx+dy*dy;if(d<R*R&&d<near){near=d;best=[o,dx,dy]}}
      if(!best)return;const [o,dx,dy]=best,fire=bats[b.who].fire>0&&o.t!=='x';
      if(!fire){
        if(!dx&&!dy){const l=b.x-o.x,r=o.x+o.w-b.x,t=b.y-o.y,u=o.y+o.h-b.y,m=Math.min(l,r,t,u);if(m===l)b.vx=-Math.abs(b.vx);else if(m===r)b.vx=Math.abs(b.vx);else if(m===t)b.vy=-Math.abs(b.vy);else b.vy=Math.abs(b.vy)}
        else if(Math.abs(dy)>=Math.abs(dx))b.vy=Math.abs(b.vy)*Math.sign(dy);else b.vx=Math.abs(b.vx)*Math.sign(dx);
      }
      if(o.t==='x'){o.shake=.12;g.sound.tone([1200],.025,.016);if(quiet>9){const a=(g.random()-.5)*.7,c=Math.cos(a),s=Math.sin(a);[b.vx,b.vy]=[b.vx*c-b.vy*s,b.vx*s+b.vy*c]}}else smash(o,b.who);
    }
    function fly(b,dt){
      if(b.on>=0){const bat=bats[b.on];b.x=bat.x;b.y=bat.y+7.5+bat.up*(R+8.5);b.serve-=dt;if(b.serve<=0)shoot(b);return}
      b.age+=dt;const slow=bats.some(q=>q.slow>0)?.7:1;b.x+=b.vx*dt*slow;b.y+=b.vy*dt*slow;
      if(b.x<R){b.x=R;b.vx=Math.abs(b.vx)}if(b.x>W-R){b.x=W-R;b.vx=-Math.abs(b.vx)}if(!two&&b.y<R){b.y=R;b.vy=Math.abs(b.vy)}
      // Never quite level: otherwise the ball would fly from side to side for ever.
      const v=Math.hypot(b.vx,b.vy);if(Math.abs(b.vy)<v*.2){b.vy=(b.vy<0?-1:1)*v*.2;b.vx=Math.sign(b.vx)*v*.98}
      for(const bat of bats)if(b.vy*bat.up<0&&Math.abs(b.y-bat.y-7.5)<R+7.5&&Math.abs(b.x-bat.x)<=bat.w/2+R){
        const a=clamp((b.x-bat.x)/(bat.w/2),-1,1)*1.08,s=Math.min(limit(),v+(two?16:7));b.vx=Math.sin(a)*s;b.vy=bat.up*Math.cos(a)*s;b.y=bat.y+7.5+bat.up*(R+7.5);b.who=bat.p;bat.hit=.12;g.sound.tone([bat.p?523:440],.04);
      }
      bump(b);
      if(b.y>H+R*2||b.y<-R*2)b.out=true;
    }
    function lost(){
      if(two)return;if(balls.length)return;
      lives--;info();g.fx.shake(6);g.sound.tone([330,220],.1);for(const q of bats)q.wide=q.laser=q.fire=q.slow=0;gifts=[];
      if(lives<=0){rest=.6;after=()=>g.over({text:'Out of balls!'})}else serve();
    }
    wall();serve();if(two)serve(1,1.6);

    // ---- the picture
    function back(P){
      P.sky(W,H,'#10072b','#2a1062','#411378');for(let j=0;j<120;j++){const x=(j*91+j*j*13)%W,y=(j*47+j*j*21)%H;if(j%17===0)P.star(x,y,4,'#f2baff');else P.box(x,y,2,2,j%3?'#b996e0':'#7966bb')}
    }
    function brick(P,o){
      const x=o.x+(o.shake>0?Math.sin(o.shake*90)*2:0),y=o.y,{w,h}=o,color=COLORS[o.t];
      P.round(x,y+1,w,h,5,'#0b042099');P.round(x,y,w,h-1,5,color);P.round(x+3,y+2.5,w-6,3.4,1.7,o.t==='b'||o.t==='x'?'#ffffff30':'#ffffff90');P.box(x+3,y+h-6,w-6,3.4,'#19092945');
      if(o.t==='s'){P.disc(x+7,y+h/2,2.3,'#7d86a8');P.disc(x+w-7,y+h/2,2.3,'#7d86a8');if(o.cracked)P.line('#4c5270',1.8,x+w*.3,y+2,x+w*.42,y+h*.45,x+w*.36,y+h*.62,x+w*.55,y+h-3)}
      if(o.t==='x')for(let i=0;i<3;i++)P.line('#ffffff24',3,x+8+i*w/3,y+h-4,x+15+i*w/3,y+4);
      if(o.t==='b'){const s=.8+.2*Math.sin(g.time*8);P.disc(x+w/2,y+h/2,6.5,'#120620');P.disc(x+w/2,y+h/2,5,'#ff7a3d');P.disc(x+w/2,y+h/2,2.6*s,'#ffe451')}
      if(o.t==='g'){P.box(x+w/2-3,y,6,h-1,'#ffe451');P.box(x,y+h/2-2.5,w,5,'#ffe451');P.disc(x+w/2-4,y+4,3.4,'#ffe451');P.disc(x+w/2+4,y+4,3.4,'#ffe451')}
    }
    function icon(P,what,x,y,color){
      P.round(x-17,y-11,34,22,11,'#12051f');P.round(x-15,y-9,30,18,9,color);const ink='#1a0730';
      if(what==='wide')P.line(ink,3,x-9,y,x+9,y,x+5,y-4,x+9,y,x+5,y+4),P.line(ink,3,x-5,y-4,x-9,y,x-5,y+4);
      if(what==='multi')for(const [a,b] of [[-6,2],[0,-3],[6,2]])P.disc(x+a,y+b,3.2,ink);if(what==='slow'){P.ring(x,y,5.6,2.4,ink);P.line(ink,2.2,x,y-3,x,y,x+3,y+1)}
      if(what==='fire')P.poly(ink,x-5,y+6,x-6,y-1,x-2,y+1,x,y-7,x+3,y,x+6,y-2,x+5,y+6);if(what==='laser'){P.line(ink,3,x-4,y-5,x-4,y+5);P.line(ink,3,x+4,y-5,x+4,y+5)}if(what==='life')P.heart(x,y,6,ink);
    }
    function paddle(P,q){
      const color=q.fire>0?'#ff9a3d':two?TEAM[q.p]:'#6af5fa',x=q.x-q.w/2,y=q.y+(q.hit>0?-q.up*3:0);
      P.round(x-1,y-1,q.w+2,17,8,'#0b0420');P.round(x,y,q.w,15,7.5,color);P.round(x+9,y+2.6,q.w-18,3.4,1.7,'#ffffffc4');P.round(x+4,y+10.4,q.w-8,3,1.5,'#0b275055');
      if(q.laser>0)for(const d of [5,q.w-11]){P.box(x+d,y+(q.up<0?-7:14),6,8,'#ff5f7e')}
    }
    return {
      // A finger keeps the paddle it started with, also when it slips over the middle.
      pointer(what,x,y,id,mouse){
        if(what==='down')fingers.set(id,bats[two&&y<H/2?1:0]);const q=fingers.get(id)||(two?null:bats[0]);if(!q)return;
        if(what==='up'){fingers.delete(id);if(!mouse)q.aim=null}else q.aim=x;
      },
      input(a,p){if(a==='left'||a==='right')bats[two?p:0].aim=null;if(a==='act'||a==='up')for(const b of balls)if(b.on===(two?p:0)&&b.serve>.05)b.serve=.01},
      tick(dt){
        if(rest>0){rest-=dt;if(rest<=0){rest=0;const go=after;after=null;go()}return}
        quiet+=dt;for(const o of bricks)o.shake-=dt;
        // The last few bricks can be hard to hit. After a while a laser comes down to help.
        if(!two&&!falling&&quiet>11&&bricks.filter(o=>o.t!=='x').length<7&&!gifts.length&&bats[0].laser<=0){quiet=4;gifts.push({what:'laser',x:60+g.int(W-120),y:-10,v:125,t:0})}
        for(const q of bats){
          q.hit-=dt;for(const k of ['wide','laser','fire','slow'])q[k]-=dt;q.w+=((q.wide>0?162:BAT)-q.w)*Math.min(1,dt*9);
          const want=g.axis(q.p)*575;q.v+=clamp(want-q.v,-5200*dt,5200*dt);if(want)q.aim=null;
          q.x=clamp(q.aim===null?q.x+q.v*dt:q.x+clamp(q.aim-q.x,-1700*dt,1700*dt),q.w/2,W-q.w/2);
          if(q.laser>0&&(q.reload-=dt)<=0){q.reload=.34;for(const d of [-1,1])shots.push({x:q.x+d*(q.w/2-8),y:q.y,v:q.up*560,p:q.p});g.sound.slide(1200,500,.07,.02)}
        }
        for(const s of shots){s.y+=s.v*dt;const o=bricks.find(o=>!o.gone&&s.x>o.x&&s.x<o.x+o.w&&s.y>o.y&&s.y<o.y+o.h);if(o){s.out=true;if(o.t!=='x')smash(o,s.p)}if(s.y<-9||s.y>H+9)s.out=true}
        for(const q of gifts){q.t+=dt;q.y+=q.v*dt;const bat=bats.find(b=>Math.abs(q.y-b.y-7)<19&&Math.abs(q.x-b.x)<b.w/2+15);if(bat){q.out=true;take(q.what,bat)}if(q.y<-20||q.y>H+20)q.out=true}
        for(const b of balls)fly(b,dt);
        const gone=balls.filter(b=>b.out);balls=balls.filter(b=>!b.out);shots=shots.filter(s=>!s.out);gifts=gifts.filter(q=>!q.out);bricks=bricks.filter(o=>!o.gone);
        if(two){
          for(const b of gone){
            const p=b.y>H/2?1:0;points[p]++;g.side(p,points[p]);g.fx.word(W/2,H/2+(p?-60:60),'Point for player '+(p+1)+'!',TEAM[p],24);g.fx.shake(6);g.sound.tone([523,784],.08);
            if(points[p]>=WIN&&!g.done){g.done=true;rest=1;after=()=>g.over({winner:p,text:points[p]+' : '+points[1-p]})}
          }
          for(const p of [0,1])if(balls.length<2&&!balls.some(b=>b.on===p)&&gone.some(b=>(b.y>H/2?0:1)===p))serve(p,.9);while(balls.length<2)serve(balls.some(b=>b.on===0)?1:0,1.3);
          if(bricks.filter(o=>o.t!=='x').length<5&&!balls.some(b=>b.on<0&&Math.abs(b.y-H/2)<62)){line+=2;bricks=middle();g.sound.tone([392,523],.06)}
          return;
        }
        if(gone.length)lost();if(rest>0)return;
        if(falling){
          const v=Math.min(10,3.4+g.time*.035);for(const o of bricks)o.y+=v*dt;const top=Math.min(60,...bricks.map(o=>o.y));if(top>0)row(top-25);
          if(bricks.some(o=>o.t!=='x'&&o.y+o.h>H-66)){rest=.8;g.fx.shake(10);g.sound.noise(400,.4,.1);after=()=>g.over({text:'The wall came all the way down.'})}
        }else if(!bricks.some(o=>o.t!=='x')){
          const bonus=25*lives;g.points(bonus,W/2,H*.62,'#ffe451');g.sound.tone([523,659,784,1047],.09);balls=[];gifts=[];shots=[];rest=1.5;
          after=()=>{if(level===WALLS.length-1){g.over({won:true,text:'All eight walls are down!'});return}level++;for(const q of bats)q.fire=q.slow=0;wall();serve()};
        }
      },
      draw(P){
        const c=P.c;P.layer('back',0,0,W,H,back);if(falling)P.box(0,H-66,W,2,'#ff5f7e66');if(two){P.box(0,8,W,2,TEAM[1]+'66');P.box(0,H-10,W,2,TEAM[0]+'66')}
        for(const o of bricks)if(o.y>-26)brick(P,o);
        for(const q of gifts)P.at(q.x,q.y,Math.sin(q.t*4)*.14,()=>icon(P,q.what,0,0,GIFTS[q.what][0]));
        for(const s of shots){P.box(s.x-2,s.y-8,4,15,'#ff5f7e');P.box(s.x-1,s.y-6,2,11,'#fff')}
        bats.forEach(q=>paddle(P,q));
        for(const b of balls){
          const fire=bats[b.who].fire>0,color=fire?'#ff9a3d':two?TEAM[b.who]:'#fff3c8';
          if(b.on<0)for(let i=4;i;i--){c.globalAlpha=.13*(5-i);P.disc(b.x-b.vx*i*.011,b.y-b.vy*i*.011,R*(1.05-i*.12),fire?'#ff5a1f':color)}c.globalAlpha=1;
          P.disc(b.x,b.y,R+4,color+'44');P.disc(b.x,b.y,R,color);P.disc(b.x-2.4,b.y-2.6,2.6,'#fff');
        }
        if(!two&&!falling&&rest>0&&!bricks.some(o=>o.t!=='x')&&level<WALLS.length-1)P.banner(W,H,'Wall '+(level+2),WALLS[level+1].name,'#ff90aa');
        else if(!two&&balls.length===1&&balls[0].on===0&&balls[0].serve>.1)P.text('GET READY',W/2,H*.68,{size:20,color:'#ffe968',pixel:true,edge:'#12051f'});
      },
      peek:()=>({bricks,balls,gifts,bats,level,lives,jump(n){level=n;wall()}})
    };
  }
  return {
    w:576,h:476,create,WALLS,FULL,pad:[['left','←','move the paddle left'],['right','→','move the paddle right']],
    text:'Knock out every brick. Keep the ball in play with your paddle.',
    tips:'Mouse, [←] [→] or [A] [D]. The edge of the paddle sends the ball off at an angle. Bombs take their neighbors along, bricks with a bow drop a gift.',touch:'Drag anywhere on the board. The edge of the paddle sends the ball off at an angle. Bricks with a bow drop a gift.',
    modes:[
      {id:'walls',name:'Eight walls'},
      {id:'falling',name:'Falling wall',text:'The wall comes down and never ends. Hold it back.',tips:'Mouse, [←] [→] or [A] [D]. The game is over when the bricks reach the red line, or when all your balls are gone.',touch:'Drag anywhere on the board. The game is over when the bricks reach the red line, or when all your balls are gone.',medals:[600,1500,2500]},
      {id:'duel',name:'2 players',kind:'duel',players:2,w:576,h:560,text:'One paddle at the bottom, one at the top. Get the ball past the other one.',tips:'Player 1 at the bottom: [A] [D], [Space] serves. Player 2 at the top: [←] [→], [Enter] serves. Gifts fly to whoever hit the brick. First to seven.',touch:'Drag on your own half. Gifts fly to whoever hit the brick. First to seven.'}
    ]
  };
})();
