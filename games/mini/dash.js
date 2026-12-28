// Duck Dash: run, jump, duck. Cones, fences, holes and flying pigs, plus stars and three helpers. Two players run the same road.
Mini.games.dash=(()=>{
  const {clamp,mix,blend,TAU,TEAM}=Mini,GY=338,FRONT=96,FALL=1390;
  // Sky above, sky below, sun, bridge, houses, windows. The first one is the sunset from the first version.
  const SCENES=[['#311477','#fa63b4','#ffdc6e','#a13d9c','#281453','#e78cff'],['#0c0730','#5b2fb0','#f3ecff','#3b2183','#140a33','#ffd76a'],['#0a2f55','#2cb5a8','#fff6d0','#17687f','#0b2c44','#a6fff0'],['#4a1d70','#ff9d5c','#fff3a8','#b25573','#44205a','#ffe27a']];
  const POWERS={shield:'#5df7ee',magnet:'#ff5f7e',zoom:'#ffe451',send:'#ff9a3d'};

  function create(g){
    const two=g.two,k=two?.6:1,VIEW=g.w/k,HIGH=(two?g.h/2:g.h)/k;
    let dist,time,next,list,runners,since,lately,gifts,rest=0,after=null,told=0;
    const duel=two?Mini.match(g,begin):null;
    function begin(){
      dist=0;time=0;next=VIEW*.62;list=[];since=0;lately='';gifts=[];
      runners=(two?[0,1]:[0]).map(p=>({p,y:GY,vy:0,jumps:0,duck:false,buffer:0,land:0,safe:0,shield:false,magnet:0,zoom:0,stars:0,bonus:0,dead:false,turn:0}));
      if(!two)g.extra('Stars',0);
    }
    const speed=()=>(two?Math.min(620,280+time*11)+Math.max(0,time-31)*4:Math.min(530,246+time*6))*(runners[0].zoom>0?1.7:1);

    // ---- the road ahead. What comes depends on how long this run has been going.
    const add=(t,x,more)=>{const o={t,x,gone:[false,false],...more};list.push(o);return o};
    const star=(x,y)=>{if(!two)add('star',x,{y,w:0})};
    const cone=(x,h=46+g.int(19))=>{add('cone',x,{h,w:40});return h};
    const arc=(x,h)=>{const y=GY-h-70;if(g.random()<.45){star(x-62,y+26);star(x+18,y-16);star(x+98,y+26)}else star(x+18,y-g.int(56))};
    const PARTS=[
      {id:'cone',from:0,often:5,make(x){arc(x,cone(x));return 40}},
      {id:'two',from:9,often:3,make(x){cone(x,46);arc(x+20,cone(x+40,52));return 80}},
      {id:'pig',from:12,often:3,make(x){add('pig',x+60,{alt:42,w:64});if(g.random()<.6)star(x+90,GY-20);return 124}},
      {id:'fence',from:20,often:2,make(x){add('fence',x,{h:98,w:44});star(x+22,GY-190);return 44}},
      {id:'hole',from:20,often:2.4,make(x){const w=Math.min(230,speed()*.4);add('hole',x,{w});for(const i of [0,1,2])star(x+w*(.2+.3*i),GY-96-(i===1?34:0));return w}},
      {id:'three',from:38,often:2,make(x){cone(x,46);const h=cone(x+38,60);cone(x+76,46);arc(x+38,h);return 116}},
      {id:'mix',from:48,often:2,make(x){cone(x);add('pig',x+speed()*.95,{alt:42,w:64});return speed()*.95+64}},
      {id:'stars',from:0,often:two?0:1.3,make(x){const up=g.random()<.5;for(let i=0;i<5;i++)star(x+i*52,GY-(up?120:24)-Math.sin(i*Math.PI/4)*(up?46:0));return 210}}
    ];
    function ahead(){
      const gap=(two?Math.max(.7,1-time*.004):1.05-Math.min(.2,time*.0022))+g.random()*.6;
      // A cone from the other runner gets a place of its own on the road, so that there is always a way past it.
      if(gifts.length){add('cone',dist+VIEW+40,{h:54,w:40,lane:gifts.shift(),gift:true});next=dist+40+speed()*gap;return}
      const open=PARTS.filter(q=>q.often&&time>=q.from&&(q.id!==lately||q.id==='cone'));let x=g.random()*open.reduce((n,q)=>n+q.often,0);
      const part=open.find(q=>(x-=q.often)<0)||open[0],at=dist+VIEW+40,wide=part.make(at);lately=part.id;since++;
      if(since>=(two?4:7)){since=0;add('box',at+wide+speed()*gap*.5,{y:GY-92-g.int(40),w:0,what:two?g.pick(['shield','send']):g.pick(['shield','magnet','zoom'])})}
      next=dist+wide+speed()*gap;
    }

    // ---- a runner
    function jump(r){
      if(r.dead||rest>0)return;
      if(r.jumps>=2||r.y>GY+16){r.buffer=.13;return}
      r.vy=r.jumps?-503:-583;r.jumps++;r.turn=0;g.sound.slide(r.jumps>1?520:380,r.jumps>1?880:620,.11,.04);
      if(r.jumps===1)dust(r,6);else g.fx.ring(...at(r,FRONT+32,r.y-6),18*k,'#ffffffaa',2);
    }
    // From the road to the screen: with two players each has half of it.
    const at=(r,x,y)=>[x*k,(r.p*HIGH+y)*k],dust=(r,n)=>g.fx.burst(...at(r,FRONT+22,GY-3),{n,speed:70*k,color:['#d8c7ff','#9a86c9'],size:5*k,life:.4,up:40*k});
    function crash(r,text){
      if(r.dead||r.safe>0||r.zoom>0)return false;
      if(r.shield){r.shield=false;r.safe=1.1;g.fx.ring(...at(r,FRONT+32,r.y-32),60*k,POWERS.shield);g.sound.noise(1500,.18,.07);if(r.y>GY)Object.assign(r,{y:GY-2,vy:-640,jumps:1});return false}
      r.dead=true;r.why=text;r.vy=-430;g.fx.shake(8);g.fx.freeze(.05);g.fx.burst(...at(r,FRONT+44,r.y-30),{n:20,color:['#ffe451','#fff','#ff9427'],speed:230*k,size:6*k,life:.7,gravity:500*k});g.sound.noise(1000,.28,.1);
      return true;
    }
    function take(r,o){
      const what=o.what,[x,y]=at(r,FRONT+40,r.y-86);g.sound.tone([587,784,1175],.06);g.fx.ring(...at(r,FRONT+32,r.y-32),52*k,POWERS[what]);
      if(what==='shield')r.shield=true;if(what==='magnet')r.magnet=7;if(what==='zoom'){r.zoom=4;r.shield=false;g.sound.slide(200,900,.5,.05,'sawtooth')}
      if(what==='send')gifts.push(1-r.p);
      g.fx.word(x,y,{shield:'Bubble!',magnet:'Magnet!',zoom:'Zoom!',send:'Have a cone!'}[what],POWERS[what],two?15:19);
    }
    function touches(r,o){
      const x=o.x-dist,low=r.y,top=r.y-(r.duck?30:58),L=FRONT+12,R=FRONT+54;
      if(o.t==='cone')return x+35>L&&x+6<R&&low>GY-o.h+12;
      if(o.t==='fence')return x+38>L&&x+6<R&&low>GY-o.h+12;
      if(o.t==='pig')return x+56>L&&x+9<R&&low>GY-o.alt-44&&top<GY-o.alt-9;
      return false;
    }
    const WHY={cone:'The cone won this round.',fence:'Fences do not move. You did.',pig:'Next time, duck under the pig.',hole:'Mind the gap.'};
    function live(r,dt){
      const down=g.held('down',r.p),was=r.y;
      r.duck=down&&r.y>=GY-1&&r.jumps===0;r.safe-=dt;r.buffer-=dt;r.land-=dt;
      if(r.zoom>0&&(r.zoom-=dt)<=0)r.safe=1;r.magnet-=dt;
      r.y+=r.vy*dt;r.vy+=FALL*dt*(down&&r.jumps>0?2.6:1);
      const hole=r.zoom>0?null:list.find(o=>o.t==='hole'&&o.x-dist<FRONT+22&&o.x+o.w-dist>FRONT+44);
      if(r.y>=GY&&(!hole||was>GY+30&&r.shield)){
        if(!hole){if(r.jumps>0){r.land=.12;dust(r,4)}r.y=GY;r.vy=0;r.jumps=0;if(r.buffer>0){r.buffer=0;jump(r)}}
      }
      if(r.y>GY+44)crash(r,WHY.hole);
      for(const o of list){
        if(o.gone[r.p]||o.lane!==undefined&&o.lane!==r.p)continue;const x=o.x-dist;
        if(o.t==='star'||o.t==='box'){
          if(o.t==='star'&&r.magnet>0&&x<430&&x>-20){const dx=FRONT+32-x,dy=r.y-32-o.y,d=Math.hypot(dx,dy)||1,v=760*dt;o.x+=dx/d*v+speed()*dt*.6;o.y+=dy/d*v}
          if(Math.hypot(x-FRONT-32,o.y-(r.y-31))<(o.t==='box'?46:42)){
            o.gone[r.p]=true;if(o.t==='box'){take(r,o);continue}
            r.stars++;g.extra('Stars',r.stars);const [X,Y]=at(r,FRONT+44,r.y-74);g.fx.word(X,Y,'+25','#ffe451',17);g.fx.burst(...at(r,FRONT+40,o.y),{n:7,color:['#ffe451','#fff6b0'],star:true,size:6,speed:120});g.sound.tone([880,1318],.055);
          }
        }else if(o.t!=='hole'&&touches(r,o)){
          if(r.zoom>0){o.gone[r.p]=true;r.bonus+=10;const [X,Y]=at(r,o.x-dist+24,GY-40);g.fx.burst(X,Y,{n:14,color:['#ff6e2a','#fff9db','#ffe451'],speed:300,gravity:500,up:90});g.fx.word(X,Y-26,'+10','#ff9a3d',16);g.sound.noise(1400,.12,.06)}
          else crash(r,WHY[o.t]);
        }
      }
    }
    begin();

    // ---- the picture
    function scene(){
      const i=Math.floor(dist/7600)%SCENES.length,t=clamp((dist%7600-6100)/1500,0,1),a=SCENES[i],b=SCENES[(i+1)%SCENES.length];
      return a.map((x,j)=>t?blend(x,b[j],t):x);
    }
    function lane(P,r){
      const c=P.c,[top,low,sun,far,house,lit]=scene(),mod=(v,n)=>((v%n)+n)%n,night=1-clamp(Math.abs(mod(dist,7600*4)/7600-1.15)*1.6-.35,0,1);
      P.sky(VIEW,GY,top,low);
      if(night>.02){c.globalAlpha=night;for(let i=0;i<46;i++)P.star(mod(i*137-dist*.03,VIEW),(i*i*13)%190,i%5?1.8:4.4,'#ffeceb');c.globalAlpha=1}
      P.disc(VIEW*.74,150,86,sun+'33');P.disc(VIEW*.74,150,70,sun);
      for(let i=0;i<Math.ceil(VIEW/300)+1;i++){const x=mod(i*300-dist*.06,VIEW+300)-150,y=60+(i*53)%90;c.globalAlpha=.24;P.oval(x,y,58,13,'#fff');P.oval(x+26,y-10,30,13,'#fff');P.oval(x-22,y-6,24,11,'#fff');c.globalAlpha=1}
      // The bridge: two towers, the cables between them, the road deck.
      const span=560,shift=mod(dist*.13,span);c.lineWidth=4;c.strokeStyle=far;
      for(let i=-1;i<VIEW/span+1;i++){
        const x=i*span-shift;c.beginPath();c.moveTo(x,104);c.quadraticCurveTo(x+span/2,322,x+span,104);c.stroke();c.lineWidth=2;
        for(let j=1;j<10;j++){const u=j/10,y=104+218*2*u*(1-u);c.beginPath();c.moveTo(x+span*u,y);c.lineTo(x+span*u,246);c.stroke()}c.lineWidth=4;
        for(const s of [-13,9])P.box(x+s,96,9,200,far);for(const y of [104,146,190])P.box(x-13,y,31,8,far);
      }
      P.box(0,244,VIEW,9,far);
      const step=45,move=dist*.28;
      for(let i=-1;i<=VIEW/step+1;i++){
        const no=i+Math.floor(move/step),x=i*step-move%step,y=217+Math.sin(no*127.5)*46;P.box(x,y,44,GY-y,house);
        for(let a=0;a<4;a++)for(let b=0;b<3;b++)if((a+b+no)%3){c.globalAlpha=(a*5+b*3+no)%7?.85:.25;P.box(x+6+b*13,y+9+a*18,6,8,lit)}c.globalAlpha=1;
      }
      for(let i=-1;i<VIEW/430+1;i++){const x=i*430-mod(dist*.7,430);P.box(x,232,5,GY-232,'#190b30');P.box(x-2,232,30,5,'#190b30');P.disc(x+27,241,7,'#fff3c0');c.globalAlpha=.12;P.poly('#fff3c0',x+22,244,x+32,244,x+62,GY,x-8,GY);c.globalAlpha=1}
      P.box(0,284,VIEW,5,'#a32f71');for(let j=-1;j<VIEW/92+1;j++)P.box(j*92-mod(dist*.85,92),283,7,55,'#711758');

      // The road, with holes in it.
      const holes=list.filter(o=>o.t==='hole').map(o=>[o.x-dist,o.w]);
      P.box(0,GY,VIEW,HIGH-GY,'#180c2e');P.box(0,GY,VIEW,6,'#6cf5f7');for(let i=-1;i<=VIEW/90+1;i++)P.box(i*90-mod(dist,90),GY+35,52,6,'#fff199');
      for(const [x,w] of holes){P.box(x,GY-1,w,HIGH-GY+1,'#05020c');P.box(x,GY,7,HIGH-GY,'#3a2560');P.box(x+w-7,GY,7,HIGH-GY,'#3a2560');P.poly('#ffcf3d',x-22,GY,x-6,GY,x-14,GY-15);P.poly('#ffcf3d',x+w+6,GY,x+w+22,GY,x+w+14,GY-15);P.box(x-15,GY-10,2,5,'#1c0b30');P.box(x+w+13,GY-10,2,5,'#1c0b30')}
      for(const o of list){
        if(o.gone[r.p]||o.lane!==undefined&&o.lane!==r.p)continue;const x=o.x-dist;if(x>VIEW+80||x<-90)continue;
        if(o.t==='cone'){
          if(o.gift)P.ring(x+20,GY-24,38,3,TEAM[1-r.p]);
          P.oval(x+20,GY+2,30,5,'#0a042088');P.poly('#320b37',x-3,GY,x+13,GY-o.h-3,x+27,GY-o.h-3,x+43,GY);P.poly('#ff6e2a',x+1,GY-2,x+16,GY-o.h,x+24,GY-o.h,x+39,GY-2);P.poly('#ffa05c',x+7,GY-2,x+17,GY-o.h,x+20,GY-o.h,x+15,GY-2);
          P.poly('#fff9db',x+8,GY-24,x+32,GY-24,x+29,GY-34,x+11,GY-34);P.box(x-4,GY-8,48,8,'#dc4222');
        }
        if(o.t==='fence'){
          for(const s of [2,36])P.box(x+s,GY-o.h+8,7,o.h-8,'#d9cdf2');
          for(let i=0;i<3;i++){const y=GY-o.h+14+i*27;P.box(x-6,y,57,17,'#320b37');P.box(x-4,y+2,53,13,'#fff6ef');for(let j=0;j<4;j++)P.poly('#e5304f',x-4+j*14,y+15,x+3+j*14,y+15,x+9+j*14,y+2,x+2+j*14,y+2)}
          P.disc(x+22,GY-o.h+4,7,Math.floor(g.time*4)%2?'#ffb01f':'#7a4a10');
        }
        if(o.t==='pig'){
          const y=GY-o.alt-27+Math.sin(g.time*6+o.x)*2,flap=Math.sin(g.time*22)*.7;
          for(const s of [1,-1])P.at(x+34+s*4,y-14,-.5+s*.2+flap*s*.7,()=>{P.oval(0,-15,9,19,'#cdb9f3');P.oval(0,-14,6,15,'#fff')});
          P.person('pig',x+32,y,62,-.1);
        }
        if(o.t==='star'){const s=1+.1*Math.sin(g.time*6+o.x);P.star(x,o.y,18*s,'#7a3a00');P.star(x,o.y,15.5*s,'#ffc62f');P.star(x,o.y,9*s,'#fffbb0')}
        if(o.t==='box'){
          const y=o.y+Math.sin(g.time*4)*6,col=POWERS[o.what];P.disc(x,y,27,col+'44');P.disc(x,y,22,'#1a0b34');P.ring(x,y,22,4,col);
          if(o.what==='shield')P.ring(x,y,10,4,col);if(o.what==='zoom')P.poly(col,x+3,y-13,x-9,y+3,x-1,y+3,x-4,y+13,x+9,y-3,x+1,y-3);
          if(o.what==='magnet'){P.ring(x,y-1,8,6,col,0,Math.PI);P.box(x-11,y-9,6,8,'#fff');P.box(x+5,y-9,6,8,'#fff')}if(o.what==='send'){P.poly(col,x-10,y+10,x-2,y-12,x+2,y-12,x+10,y+10);P.box(x-6,y+1,12,4,'#fff')}
        }
      }

      // The duck. Player 2 runs as the pig.
      const wide=r.duck?1.25:r.land>0?1.14:1,tall=r.duck?.55:r.land>0?.84:1+clamp(-r.vy/5200,-.06,.1),y=r.y-32*tall,X=FRONT+32;
      if(r.y<GY+4)P.oval(X,GY+2,30*(1-clamp((GY-r.y)/420,0,.6)),5,'#0a042088');
      if(r.zoom>0){['#ff5f7e','#ff9a3d','#ffe451','#7dff8f','#5df7ee','#b58bff'].forEach((col,i)=>P.box(-4,y-27+i*9+Math.sin(g.time*20+i)*2,X,9,col+'cc'))}
      if(r.magnet>0)P.ring(X,y,44+Math.sin(g.time*10)*5,2,POWERS.magnet+'88');
      if(!(r.safe>0&&Math.floor(r.safe*14)%2))P.person(r.p?'pig':'duck',X,y,r.p?66:74,r.dead?r.turn:r.jumps>1?-.2:r.jumps?-.13:r.duck?0:.05*Math.sin(g.time*18),wide,tall);
      if(!r.jumps&&!r.duck&&!r.dead){const f=Math.sin(g.time*26);P.oval(X-9+f*8,GY-3,8,5,'#e07a12');P.oval(X+9-f*8,GY-3,8,5,'#ff9427')}
      if(r.shield){P.ring(X,y,45,3,'#5df7eecc');P.disc(X,y,44,'#5df7ee22');P.ring(X-4,y-4,35,3,'#ffffff77',Math.PI*1.05,Math.PI*1.4)}
      if(two){P.round(14,12,196,38,10,'#12062bcc');P.text('Player '+(r.p+1),26,38,{size:21,color:TEAM[r.p],align:'left'});P.text(r.p?'↑ ↓':'W S',154,38,{size:20,color:'#cdb9f3',align:'left'})}
    }
    return {
      input(a,p){const r=runners[two?p:0];if(a==='up'||a==='act')jump(r);if(a==='down'&&r.jumps>0)g.sound.slide(500,220,.08,.03)},
      pointer(what,x,y){if(what==='down')jump(runners[two&&y>g.h/2?1:0])},
      tick(dt){
        if(duel&&duel.tick(dt)){for(const r of runners)if(r.dead){r.y=Math.min(GY,r.y+r.vy*dt);r.vy+=FALL*dt;r.turn+=dt*(r.y<GY?7:0)}return}
        if(rest>0){const r=runners[0];r.y+=r.vy*dt;r.vy+=FALL*dt;r.turn+=dt*7;rest-=dt;if(rest<=0)after();return}
        time+=dt;dist+=speed()*dt;for(const o of list)if(o.t==='pig')o.x-=dt*46;
        if(dist>next)ahead();
        for(const r of runners)live(r,dt);
        list=list.filter(o=>o.x+o.w-dist>-90);
        const bad=runners.filter(r=>r.dead);
        if(!two){
          const r=runners[0],n=Math.floor(dist/18)+r.stars*25+r.bonus;g.points(n-g.score);
          if(Math.floor(g.score/1000)>told){told=Math.floor(g.score/1000);g.fx.word(g.w/2,120,told+',000!','#ffe451',44);g.sound.tone([659,880,1319],.08)}
          if(bad.length){rest=.85;after=()=>g.over({text:r.why})}
        }else if(bad.length)duel.point(bad.length===2?-1:1-bad[0].p,bad.length===2?'Both of you, at the same time.':bad[0].why);
      },
      draw(P){
        for(const r of runners){const c=P.c;c.save();c.beginPath();c.rect(0,r.p*HIGH*k,g.w,HIGH*k);c.clip();c.translate(0,r.p*HIGH*k);if(k!==1)c.scale(k,k);lane(P,r);c.restore()}
        if(two)P.box(0,g.h/2-2,g.w,4,'#12062b');if(duel)duel.draw(P);
      },
      peek:()=>({dist,time,list,runners,speed:speed()})
    };
  }
  return {
    w:720,h:400,create,pad:[['act','Jump','jump'],['down','Duck','duck']],
    text:'Jump the cones, catch the stars, and stay on your feet.',tips:'Jump with [Space] or [↑], and once more in the air. [↓] ducks under the pigs, and in the air it brings you down fast.',touch:'Tap the road to jump, and once more in the air. The Duck button gets you under the pigs.',
    modes:[
      {id:'run',name:'Run'},
      {id:'duel',name:'2 players',kind:'duel',players:2,w:720,h:480,text:'The same road for both of you. Last one running wins the round.',tips:'Player 1: [W] jumps, [S] ducks. Player 2: [↑] and [↓]. The orange bubble throws a cone at the other one. First to three.',touch:'Tap your own half to jump. The orange bubble throws a cone at the other one. First to three.'}
    ]
  };
})();
