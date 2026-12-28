// Pig Panic: pigs pop up, you catch them. Golden pigs count three, angry ducks cost two. With two players everybody steers a
// hand of their own and the pigs run.
Mini.games.pig=(()=>{
  const {clamp,TAU,TEAM}=Mini,ROUND=30,CHASE=45;

  function create(g){
    const W=g.w,H=g.h,two=g.two,endless=g.mode.id==='endless';
    let list=[],wait=.5,more=0,streak=0,hearts=3,rest=0,after=null,beep=0;
    const aim={x:W/2,y:H/2,vx:0,vy:0,keys:false,snap:0},hands=[{x:W*.25,y:H/2,vx:0,vy:0,n:0,stun:0,snap:0},{x:W*.75,y:H/2,vx:0,vy:0,n:0,stun:0,snap:0}];
    const count=what=>list.filter(p=>p.what===what&&!p.caught).length;

    function add(what='pig'){
      const r=what==='gold'?31:what==='duck'?40:38+g.int(14);let x=0,y=0;
      for(let i=0;i<40;i++){x=r+8+g.int(W-2*r-16);y=r+8+g.int(H-2*r-16);if(list.every(p=>Math.hypot(p.x-x,p.y-y)>r+p.r+5)&&(!two||hands.every(h=>Math.hypot(h.x-x,h.y-y)>110)))break}
      const life=two?999:what==='gold'?1.25:what==='duck'?2.1:endless?Math.max(1,2.7-g.time*.018):2.65-g.time*.024,a=g.random()*TAU,v=what==='gold'?190:what==='duck'?70:95+g.int(60);
      list.push({what,x,y,r,life,full:life,age:0,phase:g.random()*6,out:0,vx:two?Math.cos(a)*v:0,vy:two?Math.sin(a)*v:0,v});
    }
    for(let i=0;i<(two?6:endless?2:5);i++)add();
    const info=()=>{if(two)g.extra('Seconds',Math.max(0,Math.ceil(CHASE-g.time)));else if(endless)g.extra('Hearts','♥'.repeat(Math.max(0,hearts))||'none');else g.extra('Seconds',Math.max(0,Math.ceil(ROUND-g.time)))};
    info();

    function lose(text,x,y){hearts--;info();g.fx.shake(7);g.fx.word(x,y,'♥ −1','#ff6d93',24);g.sound.slide(320,120,.25,.05,'sawtooth');if(hearts<=0){rest=.7;after=()=>g.over({text})}}
    function hit(p){
      p.out=.22;p.caught=true;
      if(p.what==='duck'){
        streak=0;g.fx.shake(8);g.fx.burst(p.x,p.y,{n:14,color:['#ff5a1f','#ffd23a'],speed:190});g.sound.noise(500,.22,.09);
        if(endless)lose('That was not a pig.',p.x,p.y-40);else g.points(-2,p.x,p.y-40,'#ff7f8f');return;
      }
      const n=p.what==='gold'?3:1;streak++;g.points(n,p.x,p.y-30,n>1?'#ffe451':'#ffd0e4');
      g.fx.burst(p.x,p.y,{n:n>1?20:10,color:n>1?['#ffe451','#fff6b0']:['#ff9fc0','#ffd0e4','#fff'],speed:170,star:n>1,size:n>1?8:5});
      g.sound.slide(420+Math.min(10,streak%10)*40,760+Math.min(10,streak%10)*50,.09,.05);if(n>1)g.sound.tone([1047,1319],.06);
      // Ten in a row without a miss: golden pigs.
      if(streak%10===0){g.fx.word(W/2,H*.4,streak+' in a row!','#ffe451',38);g.sound.tone([523,659,784,1047,1319],.07);for(let i=0;i<3;i++)add('gold')}
      if(!endless&&count('pig')<3)add();
    }
    function grab(x,y,more){
      if(rest>0)return;aim.snap=.14;
      const found=list.filter(p=>!p.caught&&Math.hypot(x-p.x,y-p.y)<p.r+more).sort((a,b)=>(a.what==='duck')-(b.what==='duck')||Math.hypot(x-a.x,y-a.y)-Math.hypot(x-b.x,y-b.y))[0];
      if(found)hit(found);else{if(streak>4)g.fx.word(x,y-22,'Missed','#b9a3df',15);streak=0;g.fx.ring(x,y,22,'#b9a3df',2);g.sound.tone([175],.046)}
    }
    // Smooth steering with keys: quick to start, quick to stop.
    function steer(o,p,dt,top){
      const go=(v,a)=>{const want=a*top;return v+clamp(want-v,-top*9*dt,top*9*dt)},dx=g.axis(p),dy=g.axisY(p),k=dx&&dy?.76:1;
      o.vx=go(o.vx,dx*k);o.vy=go(o.vy,dy*k);o.x=clamp(o.x+o.vx*dt,16,W-16);o.y=clamp(o.y+o.vy*dt,16,H-16);
    }
    function chase(dt){
      for(const p of list){
        if(p.caught)continue;
        // Pigs run away from hands that come close, and turn around at the fence. (caught, not out: out is back at 0 in the last frame.)
        for(const h of hands){const dx=p.x-h.x,dy=p.y-h.y,d=Math.hypot(dx,dy)||1;if(d<150&&p.what!=='duck'){p.vx+=dx/d*950*dt;p.vy+=dy/d*950*dt;p.scared=.5}}
        p.scared=(p.scared||0)-dt;const v=Math.hypot(p.vx,p.vy)||1,top=p.v*(p.scared>0?1.9:1.2);if(v>top){p.vx*=top/v;p.vy*=top/v}else if(v<p.v*.7){p.vx*=1.02;p.vy*=1.02}
        p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.x<p.r||p.x>W-p.r){p.x=clamp(p.x,p.r,W-p.r);p.vx*=-1}if(p.y<p.r||p.y>H-p.r){p.y=clamp(p.y,p.r,H-p.r);p.vy*=-1}
      }
      hands.forEach((h,i)=>{h.stun-=dt;h.snap-=dt;if(h.stun<=0)steer(h,i,dt,335)});
      // Two hands never lie on top of each other, and a pig goes to the hand that is closer. Nobody is checked first.
      const [a,b]=hands,ex=b.x-a.x,ey=b.y-a.y,far=Math.hypot(ex,ey)||1;if(far<42){const k=(42-far)/2/far;a.x=clamp(a.x-ex*k,16,W-16);a.y=clamp(a.y-ey*k,16,H-16);b.x=clamp(b.x+ex*k,16,W-16);b.y=clamp(b.y+ey*k,16,H-16)}
      for(const p of list){
        if(p.caught)continue;const near=hands.map((h,i)=>({h,i,d:h.stun>0?1e9:Math.hypot(p.x-h.x,p.y-h.y)})).sort((x,y)=>x.d-y.d)[0],{h,i}=near;if(near.d>=p.r+13)continue;
        p.out=.22;p.caught=true;h.snap=.16;
        if(p.what==='duck'){h.stun=1.1;h.vx=h.vy=0;g.fx.word(h.x,h.y-46,'QUACK!','#ff9a3d',22);g.fx.shake(6);g.sound.noise(500,.2,.09);continue}
        const n=p.what==='gold'?3:1;h.n+=n;g.side(i,h.n);g.fx.word(p.x,p.y-30,'+'+n,TEAM[i],n>1?26:20);g.fx.burst(p.x,p.y,{n:11,color:[TEAM[i],'#ffd0e4'],speed:170});g.sound.slide(i?520:420,i?900:760,.09,.05);
      }
      if((more-=dt)<=0&&count('pig')<6){more=.45;add()}if((wait-=dt)<=0){wait=2.6+g.random()*2;if(count('gold')<1)add('gold');else if(count('duck')<2)add('duck')}
      if(g.time>=CHASE){const [a,b]=hands.map(h=>h.n);g.over({winner:a===b?-1:a>b?0:1,text:a+' : '+b+' pigs.'})}
    }

    // ---- the picture
    function meadow(P){
      P.sky(W,H,'#10072b','#411378','#6b2a94');
      for(let j=0;j<90;j++){const x=(j*91+j*j*13)%W,y=(j*47+j*j*21)%(H*.72);if(j%17===0)P.star(x,y,4,'#f2baff');else P.box(x,y,2,2,j%3?'#b996e0':'#7966bb')}
      P.disc(W*.86,62,30,'#ffe9b8');P.disc(W*.86-10,56,27,'#1b0c3f');
      for(const [y,a,b,col] of [[H*.68,.011,26,'#2a5a50'],[H*.78,.017,18,'#2f7a4c'],[H*.9,.013,12,'#3f9a4f']]){P.c.fillStyle=col;P.c.beginPath();P.c.moveTo(0,H);for(let x=0;x<=W;x+=16)P.c.lineTo(x,y+Math.sin(x*a+y)*b);P.c.lineTo(W,H);P.c.fill()}
      for(let i=0;i<9;i++){const x=i*76+10,y=H*.79;P.box(x,y-34,7,40,'#c49a6c');P.box(x+1,y-34,2,40,'#e8c79b')}for(const y of [H*.79-27,H*.79-11])P.box(0,y,W,6,'#b58a5c');
      for(let i=0;i<6;i++)P.oval(60+i*112,H-22-(i%2)*18,34,9,'#6b4526');for(let i=0;i<30;i++){const x=(i*71)%W,y=H*.84+(i*37)%(H*.15);P.poly('#8fe06a',x,y,x+3,y-9,x+5,y,x+9,y-7,x+10,y)}
    }
    function creature(P,p){
      const pop=clamp(p.age/.16,0,1),end=p.out?p.out/.22:two?1:clamp(p.life/.2,0,1),s=(pop<1?pop*(2-pop)*1.12:1)*(p.caught?.4+.6*end:end),turn=.14*Math.sin(g.time*4+p.phase),r=p.r;
      P.c.globalAlpha=p.caught?end:1;
      if(two)P.oval(p.x,p.y+r*.92,r*.8,r*.2,'#0a042066');
      P.at(p.x,p.y,0,()=>{
        P.disc(0,0,r+2,p.what==='gold'?'#7a4a00':p.what==='duck'?'#3a0d14':'#250731');
        if(!two)P.ring(0,0,r+2,4,p.what==='gold'?'#ffe451':p.what==='duck'?'#ff5a1f':'#ff63be',-Math.PI/2,-Math.PI/2+TAU*clamp(p.life/p.full,0,1));else P.ring(0,0,r+1,3,p.what==='gold'?'#ffe451':p.what==='duck'?'#ff5a1f':'#ff63be');
        if(p.what==='duck')P.person('rage',0,0,r*1.9,turn);
        else P.photo('pig',0,0,2*r,turn,two&&p.vx<0?-1:1,1);
        if(p.what==='gold'){P.disc(0,0,r,'#ffcf2e55');P.at(0,-r-2,turn,()=>{P.poly('#7a4a00',-17,8,-19,-12,-8,-3,0,-16,8,-3,19,-12,17,8);P.poly('#ffe451',-14,5,-16,-7,-7,1,0,-11,7,1,16,-7,14,5)});P.star(r*.7,-r*.5,7+2*Math.sin(g.time*9),'#fff')}
      },s);P.c.globalAlpha=1;
    }
    // A cartoon glove: open, or closed for a moment after it grabbed something.
    function glove(P,h,color,no){
      P.at(h.x,h.y,h.stun>0?Math.sin(g.time*40)*.12:clamp(h.vx/1400,-.3,.3),()=>{
        const shut=h.snap>0?.72:1,ink='#1a0730';
        for(const [x,y,a,l] of [[-13,-15,-.35,16],[-1,-20,0,18],[11,-17,.3,16],[19,-3,1.05,13]])P.at(x,y,a,()=>{P.oval(0,0,8.4,l*shut+2,ink);P.oval(0,0,6.2,l*shut,color)});
        P.disc(0,4,20,ink);P.disc(0,4,17.5,color);P.box(-13,20,26,12,ink);P.box(-11,22,22,8,'#fff');P.oval(-5,-2,6,4,'#ffffff88',-.5);P.text(no,0,11,{size:17,color:ink});
        if(h.stun>0)for(let i=0;i<3;i++){const a=g.time*6+i*TAU/3;P.star(Math.cos(a)*24,-30+Math.sin(a)*7,6,'#ffe451')}
      });
    }
    return {
      input(a){if(two)return;if(a==='act'){aim.keys=true;grab(aim.x,aim.y,14)}else if(a!=='act')aim.keys=true},
      pointer(what,x,y,id,mouse){if(two)return;if(what==='down'){aim.keys=false;grab(x,y,mouse?6:13)}if(mouse){aim.x=x;aim.y=y;if(what==='move'&&aim.keys)aim.keys=false}},
      tick(dt){
        if(rest>0){rest-=dt;if(rest<=0)after();return}
        for(const p of list){p.age+=dt;if(p.out)p.out=Math.max(0,p.out-dt);else if(!two)p.life-=dt}
        aim.snap-=dt;const left=(two?CHASE:ROUND)-g.time;if(!endless&&left<5&&Math.ceil(left)!==beep){beep=Math.ceil(left);if(beep>0)g.sound.tone([740],.05)}
        if(two)chase(dt);
        else{
          if(g.axis()||g.axisY()||aim.vx||aim.vy)steer(aim,0,dt,470);
          for(const p of list)if(!p.caught&&p.life<=0){p.away=true;if(endless&&p.what==='pig'){g.fx.word(p.x,p.y,'Bye!','#fff',18);lose('Three pigs got away.',p.x,p.y-30)}}
          wait-=dt;
          if(endless){if(wait<=0){const x=g.random();add(g.time>6&&x<.13&&count('duck')<2?'duck':g.time>4&&x>.92?'gold':'pig');wait=Math.max(.3,.95-g.time*.009)*(.8+g.random()*.4)}}
          else{
            if(count('pig')<3||wait<=0&&list.length<7){const x=g.random();add(g.time>5&&x<.12&&count('duck')<2?'duck':g.time>3&&x>.91&&!count('gold')?'gold':'pig');wait=.48}
            if(g.time>=ROUND){const n=g.score;g.over({won:true,title:'Time’s up!',text:'You caught '+n+(n===1?' pig':' pigs')+' in 30 seconds.'})}
          }
        }
        list=list.filter(p=>!p.away&&!(p.caught&&p.out<=0));info();
      },
      draw(P){
        P.layer('meadow',0,0,W,H,meadow);
        for(const p of [...list].sort((a,b)=>two?a.y-b.y:0))creature(P,p);
        if(two)hands.forEach((h,i)=>glove(P,h,TEAM[i],i+1));
        else if(aim.keys){const s=aim.snap>0?13:18;P.ring(aim.x,aim.y,s+1,5,'#12051f88');P.ring(aim.x,aim.y,s,2.5,'#fff');for(const [x,y] of [[-1,0],[1,0],[0,-1],[0,1]])P.line('#fff',2.5,aim.x+x*(s-6),aim.y+y*(s-6),aim.x+x*(s+7),aim.y+y*(s+7))}
        if(!two&&streak>2)P.text(streak+' in a row',W/2,H-14,{size:17,color:'#ffe451',edge:'#12051f'});
      },
      peek:()=>({list,aim,hands,streak,hearts})
    };
  }
  return {
    w:640,h:424,create,
    text:'Catch as many pigs as you can in 30 seconds.',tips:'Click the pigs. Golden ones count three, angry ducks cost two. Ten in a row bring golden pigs. With keys: arrows or [W] [A] [S] [D] and [Space].',touch:'Tap the pigs. Golden ones count three, angry ducks cost two. Ten in a row bring golden pigs.',
    modes:[
      {id:'panic',name:'30 seconds'},
      {id:'endless',name:'Three hearts',text:'Every pig that gets away costs a heart. It gets faster and faster.',tips:'Click every pig before it is gone. Golden ones are a bonus. An angry duck costs a heart too, so leave those alone.',touch:'Tap every pig before it is gone. Golden ones are a bonus. An angry duck costs a heart too, so leave those alone.',medals:[30,70,120]},
      {id:'duel',name:'2 players',kind:'duel',players:2,text:'The pigs are loose. Whoever catches more in 45 seconds wins.',pad:[['left','←','move left'],['up','↑','move up'],['down','↓','move down'],['right','→','move right']],tips:'Player 1: [W] [A] [S] [D]. Player 2: arrow keys. Touch a pig to catch it. Golden pigs count three, angry ducks knock you out for a second.',touch:'Steer your glove with your own buttons and touch the pigs. Golden pigs count three, angry ducks knock you out for a second.'}
    ]
  };
})();
