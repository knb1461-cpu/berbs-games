// The ten mini games and Roll a Username, moved here from index.html.
// Game rules, scoring and save keys are unchanged. Two lines differ from the original page:
// the duck comes from duckNode() and the Match Mix pictures come from posterSVG(), because the
// old versions copied them out of menu cards that no longer exist inside a game tab.
// Uses the helpers in src/js/core.js.

function startCasual(key,on){
  const config={
    lander:[620,478,'Moon Lander','Land on the green pad. Keep both speed readings green at touchdown.','Steer with ← →. Hold ↑ or Space for thrust. Land softly on three moons before your fuel runs out.',[['left','←','Steer left'],['up','Thrust','Thrust upward'],['right','→','Steer right']]],
    blitz:[576,476,'Brick Blitz','Knock out every brick. Keep the ball in play with your paddle.','Move with ← → or drag on the board. Hit the edge of the paddle to aim. You get three balls.',[['left','←','Move paddle left'],['right','→','Move paddle right']]],
    patrol:[540,510,'Star Patrol','Dodge the rocks. Your ship fires automatically.','Use ← → or drag your ship. Collect the gold stars for twin lasers. Survive five waves.',[['left','←','Steer left'],['right','→','Steer right']]],
    stack:[320,560,'Star Stack','Fill a row to clear it. Each star in a cleared row gives a bonus.','Move with ← →, rotate with ↑, and drop with Space. Hold ↓ to fall faster.',[['left','←','Move left'],['spin','↻','Rotate'],['right','→','Move right'],['down','↓','Move down'],['drop','Drop','Drop piece']]],
    snake:[480,480,'Grape Snake','Grab the grapes without hitting the wall or your own tail.','Use the arrow keys, WASD, or swipe on the board.',[['left','←','Turn left'],['up','↑','Turn up'],['down','↓','Turn down'],['right','→','Turn right']]],
    dash:[720,400,'Duck Dash','Jump over the cones. Catch stars for extra points.','Tap the track or press Space to jump. You get one extra jump in the air.',[['jump','Jump','Jump']]],
    pig:[640,424,'Pig Panic','Catch as many pigs as you can in 30 seconds.','Tap a pig or click it. On a keyboard, move the target with arrow keys and press Space.',[]]
  }[key];
  const [w,h,label,instruction,tips,pad]=config;
  stage.innerHTML='<div class="casual is-'+key+'"><div class="gamebox"><div class="game-stats"><div><small>Score</small><b id="points">0</b></div><div><small>Best</small><b id="best">0</b></div><div><small id="extraName"></small><b id="extra"></b></div><button class="chip" id="pauseMini" disabled>Pause</button></div>'+
    '<div class="playfield" style="--w:'+w+';--h:'+h+'"><canvas id="board" width="'+w+'" height="'+h+'" tabindex="0" aria-label="'+label+' game"></canvas>'+
    '<div class="veil"><div class="gamecall"><h3 id="promptTitle">'+label+'</h3><p id="promptBody">'+instruction+'</p><button type="button" class="primary" id="startMini">Start</button></div></div></div>'+
    '<div class="pad">'+pad.map(([a,t,aria])=>'<button data-command="'+a+'" class="chip" aria-label="'+aria+'">'+t+'</button>').join('')+'</div></div>'+
    '<aside class="helpbox">'+(key==='stack'?'<div class="nextBox"><span>Next</span><canvas id="previewBlock" width="130" height="86"></canvas></div>':'')+'<h3>How to play</h3><p>'+tips+'</p><div class="subhelp">P pauses the game.</div><button class="chip" id="restartMini" type="button">Restart</button></aside></div>';
  const cv=$('#board'),c=cv.getContext('2d'),veil=$('.veil'),pauseBtn=$('#pauseMini'),go=$('#startMini');
  const pts=$('#points'),bestField=$('#best'),extra=$('#extra');
  const sticks=new Map();
  const held=a=>Array.from(sticks.values()).includes(a);
  let best=Math.max(0,Number(read('best.'+key,0))||0),score=0,state='ready',time=0,last=0,raf,sim,finalBest,hold=null;
  bestField.textContent=best;
  const points=n=>{score+=n;pts.textContent=score;if(score>best){best=score;bestField.textContent=best}};
  function record(){if(best>finalBest){save('best.'+key,best);finalBest=best}}
  function box(x,y,b,d,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),b,d)}
  function circle(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
  function star(x,y,r,tone='#ffec66',ctx=c){
    ctx.save();ctx.translate(x,y);ctx.beginPath();
    for(let j=0;j<10;j++){const a=j*Math.PI/5-Math.PI/2,rr=(j%2?.47:1)*r;ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}
    ctx.closePath();ctx.fillStyle=tone;ctx.fill();ctx.restore()
  }
  function gradient(top,bottom){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,top);g.addColorStop(1,bottom);box(0,0,w,h,g)}
  function night(){
    gradient('#10072b','#411378');
    for(let j=0;j<120;j++){
      const x=(j*91+j*j*13)%w,y=(j*47+j*j*21)%h;
      if(j%17===0)star(x,y,4,'#f2baff');else box(x,y,2,2,j%3?'#b996e0':'#7966bb');
    }
  }
  function panel(heading,description,action){
    $('#promptTitle').textContent=heading;$('#promptBody').textContent=description;
    go.textContent=action;veil.hidden=false;
  }
  function over(msg,won=false){
    state='over';record();pauseBtn.disabled=true;hold=null;
    panel(won?'You win!':key==='pig'?'Time’s up!':'Game over',key==='pig'?msg:msg+'  Score '+score+'.','Play again');
    if(won||key==='pig')tone([523,659,784,1047]);else tone([392,277,196],.16);
  }
  function start(){
    record();score=0;pts.textContent='0';time=0;hold=null;sticks.clear();sim.reset();state='running';
    pauseBtn.disabled=false;pauseBtn.textContent='Pause';veil.hidden=true;last=performance.now();
    cv.focus({preventScroll:true});tone([440,660]);request();
  }
  function pause(){
    if(state!=='running')return;
    state='paused';hold=null;sticks.clear();pauseBtn.textContent='Resume';record();
    panel('Paused','Score '+score+'  •  Best '+best,'Resume');tone([523,392]);
  }
  function resume(){
    if(state!=='paused')return;
    state='running';pauseBtn.textContent='Pause';veil.hidden=true;last=performance.now();cv.focus({preventScroll:true});request()
  }
  function request(){if(!raf&&state==='running')raf=requestAnimationFrame(loop)}
  function loop(t){
    raf=0;if(state!=='running')return;
    const dt=Math.max(0,Math.min(.065,(t-last)/1000));last=t;time+=dt;
    if(hold&&time>=hold.at){sim.input(hold.key);hold.at=time+.075}
    sim.tick(dt);sim.draw();request();
  }
  function stack(){
    const W=8,H=14,S=40,colors=['','#71e0ff','#ff72aa','#ffcb39','#b786f8','#94e854','#34dfc6'];
    const patterns=[[[0,0],[1,0]],[[0,0],[1,0],[1,1]],[[0,0],[1,0],[2,0]],[[0,0],[0,1],[1,1],[2,1]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[1,1]],[[1,0],[0,1],[1,1],[2,1],[1,2]],[[0,0],[0,1],[0,2],[1,2],[2,2]]];
    let board,unit,next,clock,rows,flash,lock;
    const preview=$('#previewBlock').getContext('2d');
    function shape(){const a=pick(patterns);return {a,x:Math.floor((W-1-Math.max(...a.map(v=>v[0])))/2),y:0,color:1+integer(6),gem:integer(a.length)}}
    const fits=(a,x,y)=>a.every(([i,j])=>x+i>=0&&x+i<W&&y+j>=0&&y+j<H&&!board[y+j][x+i]);
    const move=(dx,dy)=>{
      if(!fits(unit.a,unit.x+dx,unit.y+dy))return false;
      unit.x+=dx;unit.y+=dy;return true;
    };
    function tile(ctx,x,y,s,id,special){
      ctx.fillStyle=colors[id];ctx.fillRect(x+1,y+1,s-2,s-2);ctx.fillStyle='#fff8';ctx.fillRect(x+3,y+3,s-6,3);
      ctx.fillStyle='#18093450';ctx.fillRect(x+3,y+s-6,s-6,4);ctx.fillRect(x+s-5,y+5,3,s-10);
      if(special){star(x+s/2,y+s/2,s*.35,'#3c205a',ctx);star(x+s/2,y+s/2,s*.235,'#fff9c5',ctx)}
    }
    function showNext(){
      preview.clearRect(0,0,130,86);
      const ox=65-(Math.max(...next.a.map(p=>p[0]))+1)*12,oy=43-(Math.max(...next.a.map(p=>p[1]))+1)*12;
      next.a.forEach(([x,y],i)=>tile(preview,x*24+ox,y*24+oy,24,next.color,i===next.gem));
    }
    function info(){extra.textContent=rows}
    function settle(){
      unit.a.forEach(([x,y],i)=>board[unit.y+y][unit.x+x]=unit.color+(i===unit.gem?10:0));
      const full=board.filter(row=>row.every(Boolean)),k=full.length;
      if(k){
        rows+=k;board=board.filter(row=>!row.every(Boolean));while(board.length<H)board.unshift(Array(W).fill(0));
        points(k*k*100+full.flat().filter(v=>v>10).length*30);flash=.23;tone([659,784,988]);info()
      }else tone([220],.045,.022);
      points(5);unit=next;next=shape();showNext();clock=lock=0;
      if(!fits(unit.a,unit.x,unit.y))over('The stack reached the sky!');
    }
    return {
      reset(){board=Array.from({length:H},()=>Array(W).fill(0));unit=shape();next=shape();clock=rows=flash=lock=0;$('#extraName').textContent='Rows';info();showNext()},
      input(a){
        if(a==='left'||a==='right')move(a==='left'?-1:1,0);
        if(a==='spin'||a==='up'){
          const high=Math.max(...unit.a.map(p=>p[1])),arr=unit.a.map(([x,y])=>[high-y,x]);
          for(const [dx,dy] of [[0,0],[-1,0],[1,0],[-2,0],[0,-1],[0,-2]]){
            if(fits(arr,unit.x+dx,unit.y+dy)){unit.a=arr;unit.x+=dx;unit.y+=dy;tone([380],.046);break}
          }
        }
        if(a==='down'){if(!move(0,1))settle();else clock=0}
        if(a==='drop'){let n=0;while(move(0,1))n++;points(n);settle()}
      },
      tick(dt){
        flash=Math.max(0,flash-dt);clock+=dt;
        if(!fits(unit.a,unit.x,unit.y+1)){lock+=dt;if(lock>=.4)settle()}
        else{lock=0;if(clock>Math.max(.16,.77-rows*.026)){clock=0;move(0,1)}}
      },
      draw(){
        gradient('#130b2c','#240e43');
        for(let y=0;y<H;y++)for(let x=0;x<W;x++){
          const id=board[y][x];if(id)tile(c,x*S,y*S,S,id%10,id>10);
          else box(x*S+1,y*S+1,S-2,S-2,'#ffffff09')
        }
        let low=unit.y;while(fits(unit.a,unit.x,low+1))low++;
        unit.a.forEach(([x,y],i)=>{
          const dx=(unit.x+x)*S;
          c.strokeStyle=colors[unit.color];c.lineWidth=2;c.globalAlpha=.52;c.strokeRect(dx+4,(low+y)*S+4,S-8,S-8);c.globalAlpha=1;
          tile(c,dx,(y+unit.y)*S,S,unit.color,i===unit.gem);
        });
        if(flash)box(0,0,w,h,'rgba(132,255,236,'+(flash*.72)+')');
      }
    };
  }
  function snake(){
    const N=16,S=30,dirs={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};
    let body,dir,pending,clock,food;
    function feed(){
      const free=[];for(let i=0;i<N*N;i++)if(!body.includes(i))free.push(i);
      if(!free.length){over('You filled the board!',true);return}
      food=pick(free)
    }
    function info(){extra.textContent=body.length}
    return{
      reset(){body=[134,133,132,131];dir=dirs.right;pending=[];clock=0;feed();$('#extraName').textContent='Length';info()},
      input(a){const v=dirs[a],last=pending.at(-1)||dir;if(v&&pending.length<2&&last[0]*v[0]+last[1]*v[1]===0)pending.push(v)},
      tick(dt){
        clock+=dt;const step=Math.max(.073,.178-.004*(body.length-4));if(clock<step)return;
        clock-=step;if(pending.length)dir=pending.shift();
        const x=body[0]%N+dir[0],y=Math.floor(body[0]/N)+dir[1],id=y*N+x;
        if(x<0||y<0||x>=N||y>=N||body.slice(0,id===food?body.length:-1).includes(id)){over('That was a tight turn.');return}
        body.unshift(id);if(id===food){points(10);tone([698,932],.065);feed()}else body.pop();info();
      },
      draw(){
        box(0,0,w,h,'#150d34');
        for(let row=0;row<N;row++)for(let col=0;col<N;col++)if((row+col)%2===0)box(col*S,row*S,S,S,'#221342');
        for(let i=body.length-1;i>=0;i--){
          const x=body[i]%N*S,y=Math.floor(body[i]/N)*S;
          const fg=i===0?'#eaff7d':i%2?'#93e957':'#66d669';
          box(x+1,y+1,S-2,S-2,fg);box(x+3,y+3,S-6,3,'#ffffff73');
          if(i===0)for(let side of [-1,1])circle(x+15+dir[0]*6+dir[1]*side*6,y+15+dir[1]*6+dir[0]*side*6,3,'#27103f')
        }
        const X=food%N*S+15,Y=Math.floor(food/N)*S+15;
        box(X-3,Y-14,9,5,'#82f350');
        for(let [x,y] of [[-6,-3],[6,-3],[0,6]]){circle(X+x,Y+y,7,'#9134ea');circle(X+x,Y+y,5,'#d882ff');circle(X+x-1,Y+y-2,1.7,'#fff')}
      }
    };
  }
  function dash(){
    const duck=new Image();const svg=duckNode();svg.setAttribute('xmlns',ns);
    duck.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg));
    let y,vy,jumps,distance,cones,prizes,delay,starsCaught,speed,ground=338;
    const front=96;
    function jump(){
      if(jumps>=2)return;vy=jumps===0?-583:-503;jumps++;tone([jumps===1?440:659],.085)
    }
    return {
      reset(){y=ground;vy=0;jumps=0;distance=0;cones=[];prizes=[];delay=.45;starsCaught=0;speed=246;$('#extraName').textContent='Stars';extra.textContent='0'},
      input(a){if(['jump','drop','up','tap'].includes(a))jump()},
      tick(dt){
        speed=Math.min(530,246+time*6);distance+=dt*speed;
        y+=dt*vy;vy+=dt*1390;
        if(y>=ground){y=ground;jumps=0;vy=0}
        delay-=dt;
        if(delay<=0){
          const height=46+integer(19);cones.push({x:w+20,height});delay=1.05+Math.random()*.64;
          prizes.push({x:w+38,y:ground-height-68-integer(60)});
        }
        for(let ob of cones){ob.x-=dt*speed;if(ob.x+35>front+12&&ob.x+6<front+54&&y>ground-ob.height+12){over('The cone won this round.');return}}
        for(let st of prizes){
          st.x-=dt*speed;
          if(Math.hypot(st.x-front-32,st.y-y+31)<40){starsCaught++;extra.textContent=starsCaught;st.x=-80;tone([880,1318],.065)}
        }
        cones=cones.filter(o=>o.x>-50);prizes=prizes.filter(o=>o.x>-25);
        points(Math.floor(distance/18)+starsCaught*25-score);
      },
      draw(){
        gradient('#311477','#fa63b4');
        circle(530,150,83,'#ffdc6e');
        for(let i=0;i<55;i++){const x=(i*117-distance*.1%w+w)%w;star(x,(i*i*13)%170,i%5?2:5,'#ffeceb')}
        for(let i=-1;i<=18;i++){
          const no=i+Math.floor(distance*.28/45),x=i*45-distance*.28%45,top=205+Math.sin(no*127.5)*52;
          box(x,top,44,ground-top,'#281453');
          for(let r=0;r<4;r++)for(let j=0;j<3;j++)if((r+j+no)%3)box(x+6+j*13,top+9+r*18,6,8,'#e78cff')
        }
        box(0,281,w,5,'#a32f71');for(let j=-1;j<10;j++)box(j*92-distance*.7%92,280,7,58,'#711758');
        box(0,ground,w,h-ground,'#180c2e');box(0,ground,w,6,'#6cf5f7');
        for(let i=-1;i<=10;i++)box(i*90-distance%90,373,52,6,'#fff199');
        for(const o of cones){
          const x=o.x;
          c.fillStyle='#ff6e2a';c.strokeStyle='#320b37';c.lineWidth=4;
          c.beginPath();c.moveTo(x,ground);c.lineTo(x+16,ground-o.height);c.lineTo(x+24,ground-o.height);c.lineTo(x+40,ground);c.closePath();c.fill();c.stroke();
          box(x+8,ground-24,24,9,'#fff9db');box(x-3,ground-7,46,7,'#dc4222');
        }
        for(const st of prizes){star(st.x,st.y,18,'#ffc62f');star(st.x,st.y,12,'#fffb9b')}
        c.save();c.translate(front+32,y-32);c.rotate(jumps?-.18:.05*Math.sin(time*18));
        if(duck.complete&&duck.naturalWidth)c.drawImage(duck,-36,-36,72,72);else circle(0,0,26,'#ffe033');
        c.restore();
      }
    };
  }
  function pig(){
    const image=new Image();image.src=getComputedStyle(document.documentElement).getPropertyValue('--pig').trim().slice(5,-2);
    let pigs,delay,reticle,mouse;
    function add(){const r=38+integer(14);let x,y;for(let i=0;i<35;i++){x=r+integer(w-2*r);y=r+integer(h-2*r);if(pigs.every(p=>Math.hypot(p.x-x,p.y-y)>r+p.r+5))break}
      pigs.push({x,y,r,life:2.65-time*.024,phase:Math.random()*6})}
    return {
      reset(){pigs=[];delay=.6;reticle={x:w/2,y:h/2};mouse=false;for(let i=0;i<5;i++)add();$('#extraName').textContent='Seconds';extra.textContent='30'},
      input(a,x,y){
        if(a==='tap'||a==='drop'){
          if(a==='tap')mouse=true;else{x=reticle.x;y=reticle.y;mouse=false}
          const hit=pigs.findIndex(p=>Math.hypot(x-p.x,y-p.y)<p.r+5);
          if(hit>=0){pigs.splice(hit,1);points(1);tone([523,784],.055);if(pigs.length<3)add()}
          else tone([175],.046);
        }else{
          mouse=false;const offset={up:[0,-34],down:[0,34],left:[-34,0],right:[34,0]}[a];
          if(offset){reticle.x=Math.max(12,Math.min(w-12,reticle.x+offset[0]));reticle.y=Math.max(12,Math.min(h-12,reticle.y+offset[1]))}
        }
      },
      tick(dt){
        delay-=dt;for(let p of pigs)p.life-=dt;
        pigs=pigs.filter(p=>p.life>0);
        if(pigs.length<3||(delay<=0&&pigs.length<7)){add();delay=.48}
        extra.textContent=Math.max(0,Math.ceil(30-time));if(time>=30)over('You caught '+score+(score===1?' pig':' pigs')+' in 30 seconds.');
      },
      draw(){
        night();for(const p of pigs){
          const {x,y,r}=p;c.save();c.translate(x,y);circle(0,0,r+2,'#250731');c.strokeStyle='#ff63be';c.lineWidth=4;c.beginPath();c.arc(0,0,r+2,-Math.PI/2,-Math.PI/2+Math.PI*2*p.life/2.65);c.stroke();c.rotate(.14*Math.sin(time*4+p.phase));
          if(image.naturalWidth)c.drawImage(image,-r,-r,2*r,2*r);else{c.font='52px sans-serif';c.fillText('🐷',-29,17)}c.restore()
        }
        if(!mouse){
          c.save();c.translate(reticle.x,reticle.y);c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.arc(0,0,17,0,Math.PI*2);c.stroke();box(-22,0,44,2,'#fff');box(0,-22,2,44,'#fff');c.restore()
        }
      }
    };
  }
  // Additional mini games
  // Shared controls and drawing helpers for three action games.
  const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
  const axis=()=>Number(held('right'))-Number(held('left'));
  const print=(s,x,y,color='#fff',size=18,align='center')=>{
    c.save();c.font='bold '+size+'px "Trebuchet MS",sans-serif';c.fillStyle=color;c.textAlign=align;c.fillText(s,x,y);c.restore()
  };
  function poly(fill,...xy){
    c.beginPath();c.moveTo(xy[0],xy[1]);
    for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
    c.closePath();c.fillStyle=fill;c.fill()
  }
  function notice(s){
    box(0,h*.41,w,54,'#170d35ed');print(s,w*.5,h*.41+35,'#fff9bd',24)
  }
  function lander(){
    let x,y,vx,vy,fuel,pad,level,rest,span,firing;
    const ground=406,feet=20;
    function fly(){
      x=[280,227,432][level];y=88;vx=[9,20,-15][level];vy=2;
      pad=[316,411,205][level];span=[86,72,63][level];fuel=100;rest=0;firing=false;
      $('#extraName').textContent='Moon';extra.textContent=(level+1)+'/3'
    }
    function land(){
      y=ground-feet;firing=false;
      if(Math.abs(pad-x)>span-21)return over('Missed the pad. Aim for the green strip.');
      if(Math.abs(vx)>34)return over('Too fast sideways. Brake with the opposite arrow.');
      if(vy>57)return over('Hard landing! Use thrust to slow your descent.');
      points(100+Math.floor(fuel)+Math.round(50*(1-Math.abs(x-pad)/span)));
      vx=vy=0;
      if(level===2){over('Three perfect touchdowns!',true);return}
      rest=1.35;tone([587,740,880,1174])
    }
    return {
      continuous:true,
      reset(){level=0;fly()},
      input(){},
      tick(dt){
        if(rest){rest-=dt;if(rest<=0){level++;fly()}return}
        const sideways=fuel>0?axis():0;
        firing=(held('up')||held('drop'))&&fuel>0;
        vx=clamp(vx+dt*(sideways*110-vx*.61),-143,143);
        vy=clamp(vy+dt*(42+level*5-(firing?118:0)),-110,185);
        x+=dt*vx;y+=dt*vy;fuel=Math.max(0,fuel-dt*((firing?18:0)+Math.abs(sideways)*4));
        if(x<24||x>w-24){vx*=-.24;x=clamp(x,24,w-24)}
        if(y<64){y=64;vy=Math.max(vy,0)}
        if(y+feet>=ground)land();
      },
      draw(){
        night();
        circle(500,143,49,'#8658d7');circle(488,135,45,'#ffa0d4');
        circle(475,114,10,'#dd70b4');circle(502,138,16,'#df75bc');circle(480,159,8,'#dc74b3');
        for(let i=-1;i<10;i++)poly('#4e3e93',i*93-30,409,i*93+59,300+(i*83%88),i*93+127,409);
        for(let i=-1;i<10;i++)poly('#2d2763',i*91-30,409,i*91+58,330+((i+1)*73%70),i*91+119,409);
        box(0,ground,w,h-ground,'#635993');box(0,ground,w,7,'#b8aadc');
        for(let j=0;j<29;j++){
          const px=j*j*61%w,py=420+(j*13%59);
          box(px,py,19,5,'#4a427c');box(px+2,py+5,16,2,'#8c83ba')
        }
        box(pad-span,ground,span*2,12,'#110e2b');box(pad-span,ground,span*2,6,'#6effb8');
        for(const side of [-1,1]){
          const t=pad+side*span;
          box(t-1,ground-29,3,29,'#96ffe1');box(t-5,ground-31,11,6,'#fff294');
          for(let i=0;i<4;i++)box(t-1,ground-54-i*26,2,11,'#a4ffbf88')
        }
        print('LAND HERE',pad,442,'#c4ffca',19);
        box(0,0,w,43,'#0f0628d9');
        print('FUEL '+Math.ceil(fuel)+'%',16,28,fuel<=22?'#ff8d91':'#fff2ac',19,'left');
        print('SIDE '+Math.ceil(Math.abs(vx))+' / 34',175,28,Math.abs(vx)<=34?'#7bffbd':'#ff8c9b',19,'left');
        print('DOWN '+Math.max(0,Math.ceil(vy))+' / 57',390,28,vy<=57?'#7bffbd':'#ff8c9b',19,'left');
        c.save();c.translate(x,y);c.rotate(vx*.0015);
        if(firing){const f=36+Math.sin(time*54)*7;poly('#ff6c25',-9,11,0,f+8,9,11);poly('#fff4a1',-5,11,0,f,5,11)}
        for(const m of [-1,1]){poly('#ffba43',m*9,3,m*19,5,m*24,17,m*18,17);box(m*21-6,16,12,4,'#e6e7fe')}
        box(-13,8,26,7,'#665689');
        poly('#f6f2e4',-20,7,-17,-13,-9,-20,9,-20,17,-13,20,7,13,10,-13,10);
        box(-12,-13,24,12,'#201646');box(-10,-11,20,8,'#65e3fb');box(-7,-10,7,3,'white');box(-19,3,38,4,'#ffa92b');
        c.restore();
        if(rest>0)notice('Touchdown! Next moon…')
      }
    }
  }
  function blitz(){
    let bat,x,y,vx,vy,lives,active,bricks,left,serve,aim,bursts;
    const py=h-42,pw=108,r=8;
    function ball(){
      bat=w/2;aim=null;serve=1;active=false;vx=lives===2?-154:154;vy=-260;x=bat;y=py-r-1;extra.textContent=lives
    }
    function sparkles(b){
      for(let t=0;t<6;t++)bursts.push({x:b.x+33,y:b.y+12,dx:10+integer(160)-90,dy:-45-integer(80),life:.45,color:b.color})
    }
    return {
      continuous:true,track:true,
      reset(){
        lives=3;left=35;bursts=[];$('#extraName').textContent='Lives';ball();
        bricks=Array.from({length:left},(_,i)=>({x:17+i%7*78,y:45+Math.floor(i/7)*31,hit:false,color:['#ff7396','#ffad6c','#ffe76c','#90e979','#56def9'][Math.floor(i/7)]}))
      },
      input(a,px){if(a==='tap')aim=px;else if(a==='left'||a==='right')aim=null},
      tick(dt){
        const dx=axis();
        if(dx)aim=null;
        bat=clamp(bat+(aim!=null?clamp(aim-bat,-820*dt,820*dt):dx*470*dt),pw/2,w-pw/2);
        for(const b of bursts){b.life-=dt;b.x+=b.dx*dt;b.y+=b.dy*dt;b.dy+=415*dt}
        bursts=bursts.filter(b=>b.life>0);
        if(!active){
          x=bat;serve-=dt;if(serve>0)return;active=true;tone([415,554])
        }
        // A fast ball must still collide with thin blocks on a slow display.
        const n=Math.max(1,Math.ceil(dt*Math.hypot(vx,vy)/5));
        for(let t=0;t<n;t++){
          const prevY=y;x+=vx*dt/n;y+=vy*dt/n;
          if(x<r||x>w-r){x=clamp(x,r,w-r);vx=-vx}
          if(y<r){y=r;vy=Math.abs(vy)}
          if(vy>0&&prevY+r<=py&&y+r>=py&&Math.abs(x-bat)<=pw/2+r){
            const angle=clamp((x-bat)/(pw/2),-1,1)*1.08,speed=Math.min(495,Math.hypot(vx,vy)+7);
            vx=Math.sin(angle)*speed;vy=-Math.cos(angle)*speed;y=py-r;tone([440],.04)
          }
          for(const b of bricks){
            if(b.hit||x+r<b.x||x-r>b.x+73||y+r<b.y||y-r>b.y+25)continue;
            b.hit=true;left--;points(10);sparkles(b);tone([570+(35-left)*13],.07);
            if(prevY+r<=b.y||prevY-r>=b.y+25)vy=-vy;else vx=-vx;
            if(left===0){points(25*lives);over('Every brick cleared!',true);return}
            break
          }
          if(y>h+r){
            lives--;extra.textContent=lives;
            if(!lives)over('Out of balls!');else{tone([330,220]);ball()}
            return
          }
        }
      },
      draw(){
        night();
        for(const b of bricks)if(!b.hit){
          box(b.x,b.y,73,25,b.color);box(b.x+3,b.y+2,67,3,'#ffffff80');box(b.x,b.y+20,73,5,'#19092950');
          box(b.x+67,b.y+5,6,15,'#23113c33')
        }
        for(const b of bursts)box(b.x,b.y,5,5,b.color);
        box(bat-pw/2,py,pw,15,'#6af5fa');box(bat-pw/2,py+11,pw,4,'#398ac6');box(bat-pw/2+11,py+3,pw-22,3,'#ebffff');
        circle(x,y,r+4,'#f1d9ff48');circle(x,y,r,'#fff3c8');
        if(!active&&state==='running')print('GET READY',w/2,h*.65,'#ffe968',21)
      }
    }
  }
  function patrol(){
    const deck=h-48;
    let ship,target,lives,inv,boost,rocks,shot,stars,wait,fire,gems,particles,spawned;
    const wave=()=>Math.min(5,1+Math.floor(spawned/8));
    function explode(o){
      for(let i=0;i<10;i++)particles.push({x:o.x,y:o.y,vx:integer(220)-110,vy:integer(220)-110,t:.4})
    }
    function spawn(){
      const level=wave(),r=17+integer(12);
      rocks.push({x:r+integer(w-2*r),y:-r,dx:integer(90)-45,v:85+level*19+integer(35),r,spin:Math.random()*6,life:level>2&&r>=23?2:1});
      spawned++;wait=1.2-level*.108
    }
    function asteroid(o){
      c.save();c.translate(o.x,o.y);c.scale(o.r/26,o.r/26);c.rotate(o.spin);
      poly('#291c55',-26,3,-18,-21,6,-25,26,-6,22,16,0,26,-19,21);
      poly(o.life===2?'#ff8968':'#9988ca',-25,0,-15,-18,5,-24,24,-5,17,16,0,22,-18,16);
      poly('#ffffff5e',-25,0,-15,-18,5,-24,14,-14,-6,-16);
      circle(-7,5,7,'#32134880');circle(9,-6,5,'#33164480');circle(11,9,3,'#33164480');c.restore()
    }
    return {
      continuous:true,track:true,
      reset(){
        ship=w/2;target=null;lives=3;inv=boost=fire=spawned=0;wait=.6;
        rocks=[];shot=[];gems=[];particles=[];
        stars=Array.from({length:85},()=>({x:integer(w),y:integer(h),r:1+integer(3)}));
        $('#extraName').textContent='Lives';extra.textContent=lives
      },
      input(a,px){if(a==='tap')target=px;else if(a==='left'||a==='right')target=null},
      tick(dt){
        const d=axis();if(d)target=null;
        ship=clamp(ship+(target===null?d*350*dt:clamp(target-ship,-540*dt,540*dt)),24,w-24);
        inv-=dt;boost-=dt;fire-=dt;wait-=dt;
        if(wait<=0&&spawned<40)spawn();
        if(fire<=0){
          for(const offset of boost>0?[-14,14]:[0])shot.push({x:ship+offset,y:deck-23});
          fire=boost>0?.14:.19
        }
        for(const p of stars)p.y=(p.y+dt*35*p.r)%h;
        for(const o of rocks){
          o.x+=o.dx*dt;o.y+=o.v*dt;o.spin+=dt*.85;
          if(o.x<o.r||o.x>w-o.r){o.dx=-o.dx;o.x=clamp(o.x,o.r,w-o.r)}
          for(const s of shot){
            if(s.dead||Math.hypot(s.x-o.x,s.y-o.y)>o.r+6)continue;
            s.dead=true;o.life--;
            if(!o.life){
              explode(o);points(20);tone([633,550],.037);
              if(score%100===0||Math.random()<.13)gems.push({x:o.x,y:o.y});
              break
            }
          }
          if(o.life>0&&inv<=0&&Math.hypot(o.x-ship,o.y-deck)<o.r+14){
            o.life=0;explode(o);inv=1.6;lives--;extra.textContent=lives;tone([294,147],.13);
            if(lives<=0){over('A space rock got you.');return}
          }
        }
        for(const s of shot)s.y-=dt*450;
        for(const g of gems){
          g.y+=105*dt;
          if(Math.hypot(g.x-ship,g.y-deck)<37){g.y=h+19;boost=5;tone([659,988,1318])}
        }
        for(const p of particles){p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
        particles=particles.filter(p=>p.t>0);shot=shot.filter(s=>!s.dead&&s.y>-5);
        gems=gems.filter(g=>g.y<h+18);rocks=rocks.filter(o=>o.life>0&&o.y<h+o.r);
        if(spawned===40&&!rocks.length){points(50*lives);over('You survived all five waves!',true)}
      },
      draw(){
        gradient('#0d0928','#2d186d');circle(108,230,91,'#60339b');circle(124,210,89,'#35206a');
        for(const s of stars)box(s.x,s.y,s.r,s.r*1.4,'#fffcc8be');
        for(const s of shot){box(s.x-3,s.y,6,16,boost>0?'#ffd33f':'#74fff9');box(s.x-1,s.y,2,10,'white')}
        rocks.forEach(asteroid);
        for(const g of gems)star(g.x,g.y,15,'#ffdc45');
        for(const p of particles)box(p.x,p.y,4,4,p.t>.22?'#fffdd8':'#fd8751');
        c.save();c.translate(ship,deck);
        if(inv>0){circle(0,0,34,'#55ddff47');c.globalAlpha=.75}
        const v=23+4*Math.sin(time*28);
        poly('#ff973a',-8,9,0,v+10,8,9);poly('#ffec7e',-5,8,0,v,5,8);
        poly('#ff4b80',-6,-9,-24,10,-24,18,0,11,24,18,24,10,6,-9);
        poly('#fffce9',0,-27,-11,4,-7,15,7,15,11,4);poly('#437ec3',0,-15,-6,3,6,3);
        c.restore();
        box(0,0,w,34,'#180d36dc');print('WAVE '+Math.min(5,1+Math.floor(Math.max(0,spawned-1)/8))+' / 5',16,24,'#cbeaff',18,'left');
        if(boost>0)print('TWIN LASERS '+Math.ceil(boost)+'s',w-15,24,'#ffe267',18,'right')
      }
    }
  }

  finalBest=best;sim=({stack,snake,dash,pig,lander,blitz,patrol})[key]();sim.reset();sim.draw();
  go.onclick=()=>state==='paused'?resume():start();pauseBtn.onclick=()=>state==='paused'?resume():pause();
  $('#restartMini').onclick=start;
  on(document,'visibilitychange',()=>{if(document.hidden)pause()});
  on(window,'blur',pause);
  on(window,'pagehide',record);
  const bindings={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',Space:'drop'};
  on(document,'keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.code==='KeyP'||e.code==='Escape'){
      if(e.repeat)return;
      if(state==='running')pause();else if(state==='paused')resume();return;
    }
    if(state!=='running'){
      if((e.code==='Space'||e.code==='Enter')&&!e.repeat&&!e.target.closest('button')){e.preventDefault();go.click()}return;
    }
    if(e.code==='Space'&&e.target.closest('button'))return;
    const action=bindings[e.code];if(!action)return;
    e.preventDefault();
    if(sim.continuous){sticks.set(e.code,action);sim.input(action);return}
    if(e.repeat&&(action==='drop'||key==='dash'||key==='snake'||(key==='stack'&&action==='up')))return;
    sim.input(action);
  });
  on(document,'keyup',e=>sticks.delete(e.code));
  for(const btn of $$('.pad button')){
    const a=btn.dataset.command;
    on(btn,'pointerdown',e=>{
      if(state!=='running')return;e.preventDefault();btn.setPointerCapture(e.pointerId);
      if(sim.continuous)sticks.set(e.pointerId,a);
      sim.input(a);if(key==='stack'&&['down','left','right'].includes(a))hold={key:a,at:time+.23};
    });
    on(btn,'lostpointercapture',e=>{sticks.delete(e.pointerId);hold=null});
    on(btn,'click',e=>{if(!e.detail&&state==='running')sim.input(a)});
  }
  let touch=null;
  on(cv,'pointerdown',e=>{
    if(state!=='running')return;e.preventDefault();cv.focus({preventScroll:true});
    const rect=cv.getBoundingClientRect();cv.setPointerCapture(e.pointerId);
    if(key==='lander')sticks.set(e.pointerId,'up');
    else if(key==='snake'||key==='stack')touch=[e.clientX,e.clientY];
    else sim.input('tap',(e.clientX-rect.x)*w/rect.width,(e.clientY-rect.y)*h/rect.height);
  });
  on(cv,'lostpointercapture',e=>sticks.delete(e.pointerId));
  on(cv,'pointermove',e=>{
    if(state!=='running'||!sim.track||(!e.buttons&&e.pointerType!=='mouse'))return;
    const rect=cv.getBoundingClientRect();sim.input('tap',(e.clientX-rect.x)*w/rect.width);
  });
  on(cv,'pointerup',e=>{
    if(!touch||state!=='running')return;
    const dx=e.clientX-touch[0],dy=e.clientY-touch[1];touch=null;
    if(Math.max(Math.abs(dx),Math.abs(dy))<12){if(key==='stack')sim.input('spin');return}
    sim.input(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?(key==='stack'?'drop':'down'):'up'));
  });
  return ()=>{cancelAnimationFrame(raf);record();hold=null};
}

// Board indices start at a8. White pieces use uppercase letters.
function createChess(){
  const initial=()=>({b:[...'rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR'],turn:1,rights:'KQkq',ep:-1,quiet:0});
  const file=i=>i&7,row=i=>i>>3,name=i=>'abcdefgh'[file(i)]+(8-row(i));
  const at=(x,y)=>x<0||x>7||y<0||y>7?-1:y*8+x;
  const side=p=>!p||p==='.'?0:p.toUpperCase()===p?1:-1;
  const lines=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  const leaps=[[1,2],[1,-2],[-1,2],[-1,-2],[2,1],[2,-1],[-2,1],[-2,-1]];
  function attacked(b,i,s){
    const x=file(i),y=row(i);
    for(const step of [-1,1])if(b[at(x+step,y+s)]===(s===1?'P':'p'))return true;
    for(const [dx,dy] of leaps)if(b[at(x+dx,y+dy)]===(s===1?'N':'n'))return true;
    for(let j=0;j<8;j++){
      const [dx,dy]=lines[j];
      for(let d=1;d<8;d++){
        const id=at(x+d*dx,y+d*dy);if(id<0)break;
        const p=b[id];if(p==='.')continue;
        if(side(p)===s){
          const t=p.toUpperCase();
          if(t==='Q'||(t==='K'&&d===1)||t===(j<4?'R':'B'))return true;
        }
        break;
      }
    }
    return false;
  }
  function check(s,color=s.turn){return attacked(s.b,s.b.indexOf(color===1?'K':'k'),-color)}
  function advance(s,m){
    const b=s.b.slice(),p=b[m.f],t=p.toUpperCase(),taken=b[m.t],d=s.turn;
    b[m.f]='.';b[m.t]=m.promotion?(d===1?m.promotion:m.promotion.toLowerCase()):p;
    if(m.pass)b[m.t+8*d]='.';
    if(m.castle){const rook=m.f+(m.t>m.f?3:-4);b[(m.t+m.f)/2]=b[rook];b[rook]='.'}
    let rights=s.rights;
    if(p==='K')rights=rights.replace(/[KQ]/g,'');
    if(p==='k')rights=rights.replace(/[kq]/g,'');
    for(const sq of [m.f,m.t]){
      if(sq===0)rights=rights.replace('q','');if(sq===7)rights=rights.replace('k','');
      if(sq===56)rights=rights.replace('Q','');if(sq===63)rights=rights.replace('K','');
    }
    return {b,turn:-d,rights,ep:t==='P'&&Math.abs(m.f-m.t)===16?(m.f+m.t)/2:-1,quiet:t==='P'||taken!=='.'?0:s.quiet+1};
  }
  function legal(s){
    const b=s.b,us=s.turn,moves=[];
    for(let f=0;f<64;f++){
      if(side(b[f])!==us)continue;
      const t=b[f].toUpperCase(),x=file(f),y=row(f);
      function add(dest,tag){
        if(dest<0||side(b[dest])===us||b[dest].toUpperCase()==='K')return;
        if(t==='P'&&(row(dest)===0||row(dest)===7)){
          for(const promotion of 'QRBN')moves.push({f,t:dest,promotion});
        }else moves.push({f,t:dest,...tag});
      }
      if(t==='P'){
        const one=at(x,y-us);
        if(one>=0&&b[one]==='.'){
          add(one);if(y===(us===1?6:1)&&b[at(x,y-2*us)]==='.')add(at(x,y-2*us));
        }
        for(const dx of [-1,1]){
          const a=at(x+dx,y-us);if(a<0)continue;
          if(side(b[a])===-us)add(a);
          else if(a===s.ep&&b[a+us*8]===(us===1?'p':'P'))add(a,{pass:true});
        }
      }else if(t==='N'){for(const [dx,dy] of leaps)add(at(x+dx,y+dy))}
      else{
        for(let k=0;k<8;k++){
          if((t==='R'&&k>=4)||(t==='B'&&k<4))continue;
          const [dx,dy]=lines[k];
          for(let n=1;n<8;n++){
            const a=at(x+n*dx,y+n*dy);if(a<0)break;add(a);
            if(t==='K'||b[a]!=='.')break;
          }
        }
        if(t==='K'&&f===(us===1?60:4)&&!attacked(b,f,-us)){
          for(const dir of [-1,1]){
            const letter=dir>0?'K':'Q',r=f+(dir>0?3:-4);
            if(!s.rights.includes(us===1?letter:letter.toLowerCase())||b[r]!== (us===1?'R':'r'))continue;
            if(b[f+dir]!=='.'||b[f+2*dir]!=='.'||(dir<0&&b[f-3]!=='.'))continue;
            const mid=advance(s,{f,t:f+dir});if(check(mid,us))continue;
            add(f+2*dir,{castle:true});
          }
        }
      }
    }
    return moves.filter(m=>!check(advance(s,m),us));
  }
  const hash=(s,choices)=>s.b.join('')+'/'+s.turn+'/'+s.rights+'/'+(s.ep>=0&&choices.some(m=>m.pass)?s.ep:'-');
  function result(s,choices,rep){
    if(!choices.length)return check(s)?(s.turn===1?'Black':'White')+' wins by checkmate!':'Draw by stalemate';
    if(rep>=3)return 'Draw by repetition';
    if(s.quiet>=100)return 'Draw by fifty-move rule';
    const minors=s.b.map((p,i)=>({p:p.toUpperCase(),i})).filter(o=>o.p!=='.'&&o.p!=='K');
    if(minors.length===0||(minors.length===1&&'NB'.includes(minors[0].p))||
      (minors.every(o=>o.p==='B')&&new Set(minors.map(o=>(row(o.i)+file(o.i))%2)).size===1))return 'Draw by insufficient material';
    return '';
  }
  function notation(s,m,options,next,replies){
    let t=s.b[m.f].toUpperCase(),cap=s.b[m.t]!=='.'||m.pass,txt='';
    if(m.castle)txt=m.t>m.f?'O-O':'O-O-O';
    else{
      if(t!=='P'){
        txt=t;const others=options.filter(o=>o.t===m.t&&o.f!==m.f&&s.b[o.f]===s.b[m.f]);
        if(others.length)txt+=!others.some(o=>file(o.f)===file(m.f))?name(m.f)[0]:!others.some(o=>row(o.f)===row(m.f))?name(m.f)[1]:name(m.f);
      }else if(cap)txt=name(m.f)[0];
      txt+=(cap?'x':'')+name(m.t)+(m.promotion?'='+m.promotion:'');
    }
    return txt+(check(next)?(replies.length?'+':'#'):'');
  }
  function bot(s,choices){
    const values={P:100,N:315,B:326,R:500,Q:900,K:0};
    function score(pos){
      let v=0;
      for(let i=0;i<64;i++){
        const p=pos.b[i];if(p==='.')continue;
        const t=p.toUpperCase(),d=side(p),center=7-Math.abs(3.5-file(i))-Math.abs(3.5-row(i));
        const forward=d===1?6-row(i):row(i)-1;
        v+=d*(values[t]+('NB'.includes(t)?center*5:t==='P'?forward*4+center*2:t==='K'?-center*2:0));
      }
      return v*s.turn;
    }
    let best=-Infinity,chosen=choices[0];
    for(const m of choices){
      const n=advance(s,m),answers=legal(n);let worst=Infinity;
      if(!answers.length){if(check(n))return m;worst=0}
      for(const a of answers){worst=Math.min(worst,score(advance(n,a)));if(worst<best-40)break}
      const v=worst+(m.castle?29:0)+(check(n)?12:0)+Math.random()*14;
      if(v>best){chosen=m;best=v}
    }
    return chosen;
  }
  return {initial,name,side,check,advance,legal,hash,result,notation,bot}
}

function startChess(key,on){
  const rules=createChess();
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
  stage.innerHTML='<div class="chesslayout"><div class="chess-left"><div class="chess-modes"><div class="choose" aria-label="Chess mode"><button id="normal" aria-pressed="false">Normal</button><button id="crazy" aria-pressed="true">Crazy</button></div><div class="choose" aria-label="Opponent"><button id="bot" aria-pressed="true">Vs bot</button><button id="friend" aria-pressed="false">2 players</button></div></div>'+
    '<div id="checkStatus" role="status"></div><div class="board-rim"><div id="chessboard" aria-label="Chess board"></div><div id="promote" hidden></div></div></div>'+
    '<aside class="chess-panel"><div id="verdict" aria-live="polite"></div><div class="movesWrap"><h3>Moves</h3><div id="moves"></div></div><div class="chess-actions"><button class="chip" id="undo">Undo</button><button class="chip" id="flip">Flip board</button><button class="primary" id="newChess">New game</button></div><p class="hint">Tap a piece, then a marked square. In two-player mode, take turns on this device.</p></aside></div>';
  const grid=$('#chessboard'),status=$('#checkStatus'),verdict=$('#verdict'),promotion=$('#promote'),log=$('#moves');
  let vsBot=true,crazy=true,flip=false,selected=-1,timer,gameHistory=[],position,options,end,drag=null,blocks=null;
  const banter=['Somewhere, a grandmaster just stood up.','The crowd goes absolutely feral.','That square will never be the same.','The bishop just requested an autograph.','Calculated twelve moves ago. Probably.','The chess board is asking for a replay.','The pawns are starting a fan club.','The engine needs a minute.'];
  const sideName=s=>s===1?'White':'Black';
  const current=()=>gameHistory.at(-1);
  function setup(){
    clearTimeout(timer);selected=-1;blocks=null;promotion.hidden=true;
    position=rules.initial();options=rules.legal(position);end='';
    gameHistory=[{s:position,hash:rules.hash(position,options)}];render()
  }
  function play(m){
    const next=rules.advance(position,m),replies=rules.legal(next);
    const san=rules.notation(position,m,options,next,replies),hash=rules.hash(next,replies);
    const item={s:next,hash,m,san,line:pick(banter)};gameHistory.push(item);
    position=next;options=replies;selected=-1;end=rules.result(position,options,gameHistory.filter(o=>o.hash===hash).length);
    blocks=null;promotion.hidden=true;render();
    if(crazy){
      tone([660,990,1320],.07);celebration($('#chessboard [data-i="'+m.t+'"]'));
      if(!prefersReduced.matches)verdict.animate([{transform:'scale(.87) rotate(-4deg)'},{transform:'scale(1.05) rotate(2deg)'},{transform:'none'}],{duration:350});
    }else tone([end?660:330],.075);
    queueBot();
  }
  function queueBot(){
    clearTimeout(timer);
    if(!vsBot||end||position.turn===1)return;
    timer=setTimeout(()=>{if(vsBot&&!end&&position.turn===-1)play(rules.bot(position,options))},crazy?940:480)
  }
  function chooseSquare(i){
    if(end||blocks||(vsBot&&position.turn===-1))return;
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
    const last=current().m,check=rules.check(position),valid=new Set(options.filter(m=>m.f===selected).map(m=>m.t));
    let html='';
    for(let k=0;k<64;k++){
      const i=flip?63-k:k,p=position.b[i],coord=rules.name(i),has=p!=='.',color=rules.side(p);
      const cls=['sq',((i%8+(i>>3))%2)?'dark':'pale',last&&(i===last.f||i===last.t)?'played':'',selected===i?'selected':'',valid.has(i)?(has?'capture':'dest'):'',check&&p===(position.turn===1?'K':'k')?'danger':''].join(' ');
      html+='<button class="'+cls+'" data-i="'+i+'" data-square="'+coord+'" aria-label="'+coord+(has?' '+sideName(color)+' '+labels[p.toUpperCase()]:' empty')+(valid.has(i)?', legal move':'')+'" aria-pressed="'+(selected===i)+'">'+
        (k%8===0?'<span class="rank">'+coord[1]+'</span>':'')+(k>=56?'<span class="file">'+coord[0]+'</span>':'')+
        (has?piece(p):'')+(crazy&&last&&last.t===i?'<b class="brillbadge">!!</b>':'')+'</button>'
    }
    grid.innerHTML=html
  }
  function render(){
    renderBoard();
    for(const [id,value] of [['crazy',crazy],['normal',!crazy],['friend',!vsBot],['bot',vsBot]])$('#'+id).setAttribute('aria-pressed',String(value));
    status.textContent=end||((vsBot&&position.turn===-1?'Bot is thinking…':sideName(position.turn)+' to move')+(rules.check(position)?' · Check!':''));
    $('#undo').disabled=gameHistory.length<=1;
    const last=current();
    verdict.classList.toggle('larp',crazy);
    verdict.innerHTML=crazy?(last.m?'<h3>BRILLIANT!!</h3><p>'+last.san+'!! '+last.line+'</p>':'<h3>Crazy Chess</h3><p>Real chess rules. Every legal move gets a brilliant rating.</p>'):
      '<h3>Normal Chess</h3><p>'+(last.m?'Last move · '+last.san:'White starts. Choose a piece to see its legal moves.')+'</p>';
    let html='';
    for(let i=1;i<gameHistory.length;i+=2){
      const show=n=>gameHistory[n]?gameHistory[n].san+(crazy?'<b>!!</b>':''):'';
      html+='<div><span>'+((i+1)/2)+'.</span><span>'+show(i)+'</span><span>'+show(i+1)+'</span></div>'
    }
    log.innerHTML=html||'<p>Waiting for move one.</p>';log.scrollTop=log.scrollHeight;
  }
  on(grid,'click',e=>{
    const square=e.target.closest('.sq');if(!square||drag==='moved'){drag=null;return}
    const coord=square.dataset.square;chooseSquare(Number(square.dataset.i));
    if(e.detail===0&&!blocks)grid.querySelector('[data-square="'+coord+'"]')?.focus({preventScroll:true})
  });
  on(grid,'pointerdown',e=>{const sq=e.target.closest('.sq');drag=sq?Number(sq.dataset.i):null});
  on(grid,'pointerup',e=>{
    if(typeof drag!=='number'||blocks||end||(vsBot&&position.turn===-1))return;
    const sq=document.elementFromPoint(e.clientX,e.clientY)?.closest('.sq');if(!sq)return;
    const dest=Number(sq.dataset.i);if(dest===drag||rules.side(position.b[drag])!==position.turn)return;
    selected=drag;drag='moved';chooseSquare(dest);setTimeout(()=>{if(drag==='moved')drag=null},0)
  });
  on(promotion,'click',e=>{
    const b=e.target.closest('button');if(!b||!blocks)return;
    if(b.id==='cancelPromo'){blocks=null;promotion.hidden=true;return}
    play(blocks[Number(b.dataset.promote)])
  });
  $('#crazy').onclick=()=>{crazy=true;render();tone([523,784,1047])};
  $('#normal').onclick=()=>{crazy=false;render();tone([440])};
  $('#friend').onclick=()=>{vsBot=false;clearTimeout(timer);render()};
  $('#bot').onclick=()=>{vsBot=true;selected=-1;blocks=null;promotion.hidden=true;render();queueBot()};
  $('#flip').onclick=()=>{flip=!flip;renderBoard()};
  $('#newChess').onclick=()=>{setup();tone([392,523])};
  $('#undo').onclick=()=>{
    clearTimeout(timer);if(gameHistory.length<=1)return;
    gameHistory.pop();if(vsBot&&current().s.turn===-1&&gameHistory.length>1)gameHistory.pop();
    position=current().s;options=rules.legal(position);end='';selected=-1;blocks=null;promotion.hidden=true;render()
  };
  setup();return ()=>clearTimeout(timer)
}

// An offline beta invitation, checked each time the player enters.
function startRoll(key,on){
  let timer=0,rolling=false,duo=false,turn=0,rounds=0,players=[[],[]],current=null;
  const grades=['Common','Uncommon','Rare','Epic','Legendary','Mythic'];
  const colors=['#e4d6ff','#aafa73','#55e7fa','#db96ff','#ffe052','#ff79a7'];
  const beginnings=['Frost','Ghost','Pixel','Turbo','Sleepy','Orbit','Neon','Mango','Goose','Night','Static','Tiny','Grape','Sky','Blitz','Velvet','Wild','Dusty','Sunny','Lunar','Rocket','Cyber','Jelly','Cloud','Sonic','Zero','Lowkey','Spicy','Secret','Silly','Quick','Glitch','Plasma','Storm','Nova','Silent','Lucky','Crazy','Purple','Flying'];
  const endings=['Pilot','Kiwi','Duck','Toast','Berb','Rider','Panda','Spark','Bee','Cat','Drive','Drift','Waffle','Vortex','Star','Axle','Echo','Wheel','Orbit','Shift','Ninja','Wolf','Bird','Chick','Cobra','Dash','Rocket','Peach','Banana','Potato','Skater','Tide','Whale','Ace','Runner','Fox','Bean','Pebble','Shark','Gecko'];
  const good=v=>v&&typeof v.name==='string'&&/^[A-Za-z0-9_]{1,32}$/.test(v.name)&&Number.isInteger(v.tier)&&v.tier>=0&&v.tier<6;
  const raw=read('nameCollection',[]);let collection=Array.isArray(raw)?raw.filter(good).slice(0,60):[];
  let equipped=read('equippedName','');if(!collection.some(c=>c.name===equipped))equipped='';
  function generate(){
    const n=Math.random(),tier=n<.435?0:n<.72?1:n<.886?2:n<.968?3:n<.995?4:5;
    const a=pick(beginnings),b=pick(endings);
    return {name:[a+b+(100+integer(900)),a+'_'+b+(1+integer(9)),a+b,'x'+a+b+'x',pick(['OG','Ultra','Prime'])+b,pick(['Berb','Quack','Nova','Rift','Halo','Vex','Zap','Zen','Echo','Jet'])][tier],tier}
  }
  stage.innerHTML='<form class="arc-panel gate" id="betaGate" autocomplete="off"><div class="lock-art"><svg aria-hidden="true"><use href="#lock"/></svg></div><span class="eyebrow">Private beta</span><h3>Roll a Username</h3><label for="invite">Enter your beta code</label><input aria-label="Beta code" id="invite" type="password" maxlength="50" autocomplete="off" autocapitalize="off" spellcheck="false" required><div role="alert" id="codeError"></div><button type="submit" class="primary">Unlock beta</button></form>';
  const field=$('#invite');
  field.focus({preventScroll:true});
  $('#betaGate').onsubmit=e=>{
    e.preventDefault();
    if(field.value.trim()!=='Diddy'){
      $('#codeError').textContent='Wrong code. Try again.';field.setAttribute('aria-invalid','true');field.select();tone([310,185],.1);return;
    }
    field.value='';tone([493,740,988]);openLobby()
  };
  function collect(){
    if(!current)return;
    const i=collection.findIndex(x=>x.name===current.name);
    if(i<0){
      if(collection.length>=60){
        const last=collection.at(-1)?.name===equipped?collection.length-2:collection.length-1;
        collection.splice(last,1)
      }
      collection.unshift(current);save('nameCollection',collection);
      if(!equipped){equipped=current.name;save('equippedName',equipped)}
      tone([784,1047]);list();
    }
    $('#keep').disabled=true;$('#keep').textContent='Saved';
  }
  function list(){
    $('#equipped').textContent=equipped?'@'+equipped:'No name equipped';
    $('#nameCount').textContent=collection.length+' / 60';
    $('#nameList').innerHTML=collection.length?collection.map((v,i)=>'<button type="button" data-equip="'+i+'" style="--rarity:'+colors[v.tier]+'" aria-pressed="'+(equipped===v.name)+'"><span>@'+escText(v.name)+'</span><small>'+(equipped===v.name?'Equipped':grades[v.tier])+'</small></button>').join(''):'<p>Save a name you like, then tap it here to equip it.</p>';
  }
  function duel(){
    $('#duel').hidden=!duo;
    if(!duo)return;
    $('#duel').innerHTML=players.map((rolls,i)=>'<div class="'+(i===turn&&rounds<6?'active':'')+'"><b>Player '+(i+1)+'</b> · '+rolls.length+'/3<p>'+rolls.reduce((s,x)=>s+x.tier+1,0)+' pts</p></div>').join('');
  }
  function reset(){
    rounds=turn=0;players=[[],[]];current=null;
    $('#nameResult').textContent='@???';$('#nameResult').style.color='white';$('#rarity').textContent='Ready';
    $('#roundNote').textContent=duo?'Take three rolls each. Rarer names earn more points.':'Roll a new name. Save the best ones.';
    $('#keep').textContent='Save name';$('#keep').disabled=true;$('#roll').textContent=duo?'Player 1 roll':'Roll';
    $('#solo').setAttribute('aria-pressed',String(!duo));$('#pair').setAttribute('aria-pressed',String(duo));duel()
  }
  function finish(){
    current=generate();rolling=false;
    const display=$('#nameResult');display.textContent='@'+current.name;display.style.color=colors[current.tier];$('#rarity').textContent=grades[current.tier];
    const known=collection.some(v=>v.name===current.name);
    $('#keep').disabled=known;$('#keep').textContent=known?'Saved':'Save name';$('#roll').disabled=false;
    tone([440,554,659,880,1047,1318].slice(0,current.tier+1),.084);if(current.tier>=2)celebration(display);
    if(duo){
      players[turn].push(current);
      let message='Player '+(turn+1)+' got '+(current.tier+1)+(current.tier?' points.':' point.');
      turn=1-turn;rounds++;
      if(rounds===6){
        const score=players.map(a=>a.reduce((sum,v)=>sum+v.tier+1,0));
        message+=' '+(score[0]===score[1]?'It’s a tie!':'Player '+(score[0]>score[1]?1:2)+' wins!');$('#roll').textContent='Rematch';
      }else{
        message+=' Pass to Player '+(turn+1)+'.';$('#roll').textContent='Player '+(turn+1)+' roll';
      }
      $('#roundNote').textContent=message;duel();
    }
    $('#roll').focus({preventScroll:true})
  }
  function roll(){
    if(rolling)return;if(duo&&rounds===6){reset();return}
    rolling=true;$('#roll').disabled=true;$('#keep').disabled=true;$('#keep').textContent='Save name';$('#rarity').textContent='Rolling…';
    let count=0;
    function animate(){
      if(++count>7||prefersReduced.matches){finish();return}
      $('#nameResult').textContent='@'+pick(beginnings)+pick(endings);$('#nameResult').style.color='#f4e7ff';
      tone([250+count*50],.035,.014);timer=setTimeout(animate,54+count*5);
    }
    animate()
  }
  function openLobby(){
    stage.innerHTML='<div id="lobby"><div class="arc-panel roll-main"><div class="choose"><button id="solo">Solo</button><button id="pair">2 players</button></div><div class="currentName">Equipped <strong id="equipped"></strong></div>'+
      '<div class="roll-hero"><div id="rarity"></div><strong id="nameResult" aria-live="polite"></strong></div><div id="duel"></div><p id="roundNote" role="status"></p><div class="roll-actions"><button class="primary" id="roll">Roll</button><button class="chip" id="keep">Save name</button></div></div>'+
      '<aside class="arc-panel collection"><h3>My names</h3><div class="count"><span>Saved on this device</span><span id="nameCount"></span></div><div id="nameList"></div><p class="collectionNote">At 60 names, saving replaces your oldest unequipped name.</p></aside></div>';
    $('#roll').onclick=roll;$('#keep').onclick=collect;
    $('#solo').onclick=()=>{if(!rolling&&duo){duo=false;reset()}};
    $('#pair').onclick=()=>{if(!rolling&&!duo){duo=true;reset()}};
    $('#nameList').onclick=e=>{const b=e.target.closest('[data-equip]');if(!b)return;equipped=collection[+b.dataset.equip].name;save('equippedName',equipped);list();tone([659,988])};
    reset();list();$('#roll').focus({preventScroll:true});
  }
  return ()=>clearTimeout(timer)
}

// Additional mini games
function startPairs(key,on){
 const art=['lander','blitz','snake','chess','stack','patrol','four','memory'];
 const faces=art.map(id=>({svg:posterSVG(id),label:gameById(id).title}));
 const storeKey='fewestTurns.memory';
 let best=Number(read(storeKey,0))||0,deck=[],first=-1,busy=false,pairs=0,turns=0,timer=0;
 stage.innerHTML='<div class="table-game memory"><div class="board-wing"><div class="score-strip"><div>Pairs <b id="pairsDone"></b></div><div>Turns <b id="tries"></b></div><div>Best <b id="bestTries"></b></div></div><div id="pairGrid" class="arc-panel"></div></div>'+
 '<aside class="arc-panel table-aside"><h3>Match Mix</h3><p>Flip two tiles at a time. Match all eight pairs in as few turns as possible.</p><div class="ruling" id="pairNote" role="status"></div><button class="primary" id="mixAgain">New game</button></aside></div>';
 const grid=$('#pairGrid'),note=$('#pairNote');
 const update=()=>{$('#pairsDone').textContent=pairs+' / 8';$('#tries').textContent=turns;$('#bestTries').textContent=best||'—'};
 function start(){
   clearTimeout(timer);busy=false;first=-1;pairs=turns=0;
   deck=Array.from({length:16},(_,i)=>i%8);
   for(let i=15;i>0;i--){const j=integer(i+1);[deck[i],deck[j]]=[deck[j],deck[i]]}
   grid.innerHTML=deck.map((v,i)=>'<button class="tile" data-pos="'+i+'" aria-label="Tile '+(i+1)+' face down" aria-pressed="false"><span class="backplate">?</span><span class="frontplate">'+faces[v].svg+'</span></button>').join('');
   note.textContent='Pick your first tile.';$('#mixAgain').textContent='New game';update()
 }
 function flip(i,show,found=false){
   const el=grid.children[i];
   el.classList.toggle('revealed',show);el.classList.toggle('matched',found);
   el.setAttribute('aria-pressed',String(show));
   el.setAttribute('aria-label','Tile '+(i+1)+(show?' '+faces[deck[i]].label:' face down')+(found?', matched':''));
   if(found)el.setAttribute('aria-disabled','true')
 }
 on(grid,'click',e=>{
   const b=e.target.closest('button');if(!b||busy||b.classList.contains('revealed'))return;
   const i=Number(b.dataset.pos);flip(i,true);
   if(first<0){first=i;note.textContent='Find the other '+faces[deck[i]].label+' tile.';tone([490]);return}
   const a=first;first=-1;turns++;
   if(deck[a]===deck[i]){
     pairs++;flip(a,true,true);flip(i,true,true);
     tone([660,880,1108]);note.textContent=pick(['A perfect pair!','Double trouble.','You remembered!','Two of a kind!']);
     if(pairs===8){
       const record=!best||turns<best;if(record){best=turns;save(storeKey,best)}
       note.textContent=(turns===8?'Perfect memory! ':record?'New best! ':'All matched! ')+turns+' turns.';
       $('#mixAgain').textContent='Play again';celebration(grid);tone([523,659,784,1047],.14)
     }
   }else{
     busy=true;tone([350,293]);note.textContent='Remember those two.';
     timer=setTimeout(()=>{busy=false;flip(i,false);flip(a,false);note.textContent='Pick two more tiles.'},850)
   }
   update()
 });
 on(grid,'keydown',e=>{
   const i=Number(e.target.dataset.pos),d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4}[e.key];
   if(d){e.preventDefault();grid.children[(i+16+d)%16].focus()}
 });
 $('#mixAgain').onclick=()=>{tone([590,780]);start()};
 start();return ()=>clearTimeout(timer)
}

function startFour(key,on){
 stage.innerHTML='<div class="table-game four"><div class="board-wing"><div class="table-mode"><div class="choose"><button id="fourBot">Vs bot</button><button id="fourFriend">2 players</button></div><div class="counters"><span class="coral">●</span> Coral <span class="gold">●</span> Gold</div></div>'+
 '<div class="ruling" id="fourStatus" role="status"></div><div id="fourGrid"></div></div>'+
 '<aside class="arc-panel table-aside"><h3>Four in a Row</h3><p>Pick a column or press 1–7. Connect four discs across, down or diagonally.</p><div class="table-actions"><button class="chip" id="takeBack">Undo</button><button class="primary" id="fourNew">New game</button></div></aside></div>';
 const grid=$('#fourGrid'),status=$('#fourStatus'),order=[3,2,4,1,5,0,6],names=['','Coral','Gold'];
 const board=Array(42).fill(0),lines=[],moves=[];
 for(let r=0;r<6;r++)for(let col=0;col<7;col++)for(const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]]){
   if(r+3*dr>=6||col+3*dc<0||col+3*dc>=7)continue;
   lines.push([0,1,2,3].map(t=>(r+t*dr)*7+col+t*dc))
 }
 let bot=true,turn=1,timer=0,win=null,done=false;
 const place=col=>{for(let i=35+col;i>=0;i-=7)if(!board[i])return i;return -1};
 const check=p=>lines.find(line=>line.every(i=>board[i]===p));
 function estimate(){
   let score=0;
   for(const line of lines){
     let red=0,yellow=0;for(const i of line){if(board[i]===1)red++;if(board[i]===2)yellow++}
     if(!red)score+=[0,1,10,65,2000][yellow];
     if(!yellow)score-=[0,1,12,75,2000][red]
   }
   return score
 }
 function search(p,depth,a,b){
   if(!depth)return estimate();
   let v=p===2?-Infinity:Infinity,seen=false;
   for(const col of order){
     const i=place(col);if(i<0)continue;board[i]=p;seen=true;
     const value=check(p)?(p===2?1:-1)*(10000+depth):search(3-p,depth-1,a,b);board[i]=0;
     if(p===2){v=Math.max(value,v);a=Math.max(v,a)}else{v=Math.min(value,v);b=Math.min(v,b)}
     if(b<=a)break
   }
   return seen?v:0
 }
 function reply(){
   let best=-Infinity,choice;
   for(const col of order){
     const i=place(col);if(i<0)continue;board[i]=2;
     const value=check(2)?10010:search(1,3,-Infinity,Infinity);board[i]=0;
     if(value>best){best=value;choice=col}
   }
   if(choice!==undefined)drop(choice)
 }
 function render(last=-1){
   const waiting=bot&&turn===2&&!done;
   status.textContent=win?names[turn]+' wins!':done?'A draw!':waiting?'Gold is thinking…':names[turn]+' to play';
   status.dataset.team=turn;grid.dataset.team=turn;
   $('#fourBot').setAttribute('aria-pressed',String(bot));$('#fourFriend').setAttribute('aria-pressed',String(!bot));
   $('#takeBack').disabled=!moves.length;
   $('#fourNew').textContent=done?'Play again':'New game';
   for(let col=0;col<7;col++){
     const btn=grid.children[col],data=[];
     for(let r=0;r<6;r++){
       const i=r*7+col,s=btn.children[r+1];
       s.className='disc team'+board[i]+(win&&win.includes(i)?' winning':'');
       if(board[i])data.unshift(names[board[i]]);
       if(i===last&&!prefersReduced.matches)s.animate([{transform:'translateY(-'+(110+r*112)+'%)'},{transform:'translateY(0)'}],{duration:110+r*26,easing:'ease-in'})
     }
     btn.setAttribute('aria-label','Column '+(col+1)+', '+(data.length?data.join(' ')+' from bottom':'empty'));
     btn.setAttribute('aria-disabled',String(done||waiting||place(col)<0))
   }
 }
 function drop(col){
   if(done||col<0||col>6)return;
   const i=place(col);if(i<0)return;
   board[i]=turn;moves.push(i);win=check(turn);done=!!win||moves.length===42;
   if(!done)turn=3-turn;
   render(i);tone(win?[523,659,784,1047]:[300+col*36,475+col*24],.08);
   if(win)celebration(grid);
   if(bot&&turn===2&&!done)timer=setTimeout(reply,480)
 }
 function reset(){
   clearTimeout(timer);moves.length=0;board.fill(0);turn=1;win=null;done=false;render()
 }
 grid.innerHTML=Array.from({length:7},(_,i)=>'<button data-col="'+i+'"><b>'+(i+1)+'</b>'+'<span class="disc"></span>'.repeat(6)+'</button>').join('');
 on(grid,'click',e=>{const b=e.target.closest('button');if(b&&(!bot||turn===1))drop(Number(b.dataset.col))});
 on(document,'keydown',e=>{if(/^[1-7]$/.test(e.key)&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&(!bot||turn===1))drop(+e.key-1)});
 $('#takeBack').onclick=()=>{
   if(!moves.length)return;clearTimeout(timer);
   do{board[moves.pop()]=0}while(bot&&moves.length%2);
   turn=moves.length%2+1;done=false;win=null;render();tone([392,300])
 };
 $('#fourNew').onclick=reset;
 function mode(enabled){
   if(bot===enabled)return;
   bot=enabled;clearTimeout(timer);render();if(bot&&!done&&turn===2)timer=setTimeout(reply,480)
 }
 $('#fourBot').onclick=()=>mode(true);$('#fourFriend').onclick=()=>mode(false);
 reset();return ()=>clearTimeout(timer)
}
