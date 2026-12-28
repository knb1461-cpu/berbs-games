// Star Patrol: ten waves of rocks, saucers and diving ducks with two bosses, a patrol that never ends, and two ships in the same
// sky that count their hits separately.
Mini.games.patrol=(()=>{
  const {clamp,TAU,TEAM}=Mini,MAX=5;
  const WORTH={rock:20,hard:20,big:20,bit:10,ufo:40,diver:30,pigship:300,king:500};
  const WAVES=[{rock:8},{rock:7,hard:3},{rock:6,big:3},{rock:6,ufo:4},{pigship:1,rock:3},{rock:6,diver:5},{hard:3,big:4,ufo:4},{big:3,diver:8},{rock:6,ufo:5,diver:6,big:3},{king:1,rock:3}];
  const DUEL=[{rock:10,hard:3},{rock:8,big:5},{rock:6,ufo:7},{diver:10,big:4},{pigship:1,rock:6}];
  // A big rock breaks into two bits. What a boss throws brings no points, so that the highest possible score stays a fixed number.
  const FULL=WAVES.reduce((n,w)=>n+Object.entries(w).reduce((m,[k,c])=>m+c*(WORTH[k]+(k==='big'?2*WORTH.bit:0)),0),0)+50*MAX;
  const GEMS={twin:'#ffdc45',shield:'#5df7ee',bomb:'#ff7a3d',life:'#ff6d93'},BOSS={pigship:'Pig saucer',king:'The angry king'};

  function create(g){
    const W=g.w,H=g.h,two=g.two,endless=g.mode.id==='endless',waves=two?DUEL:WAVES,fingers=new Map();
    let wave=-1,queue=[],wait=0,foes=[],shots=[],fire=[],gems=[],kills=0,rest=0,after=null,say=null,pause=1,fly=0;
    const stars=Array.from({length:90},(_,i)=>({x:(i*137.5)%W,y:(i*i*31)%H,r:1+i%3}));
    const ships=(two?[0,1]:[0]).map(p=>({p,x:two?W*(.3+.4*p):W/2,y:H-52,vx:0,vy:0,lives:3,inv:0,twin:0,shield:false,bombs:1,fire:.3,n:0,aim:null,dead:false}));
    const alive=()=>ships.filter(s=>!s.dead),nearest=f=>alive().sort((a,b)=>Math.hypot(a.x-f.x,a.y-f.y)-Math.hypot(b.x-f.x,b.y-f.y))[0]||ships[0];
    const plan=n=>!endless?waves[n]:n%5===4?{[n%10===4?'pigship':'king']:1,rock:3+Math.floor(n/2)}:{rock:6+Math.floor(n*.5),hard:Math.floor(n*.5),big:Math.floor((n+1)*.4),ufo:Math.floor(n*.45),diver:Math.floor(n*.45)};
    const info=()=>{if(two)g.extra('Wave',(wave+1)+' / '+waves.length);else g.extra(endless?'Wave '+(wave+1):'Wave '+(wave+1)+' / '+WAVES.length,'♥'.repeat(Math.max(0,ships[0].lives))||'none')};

    function nextWave(){
      wave++;const what=plan(wave),boss=Object.keys(what).find(k=>BOSS[k]);
      queue=Object.entries(what).flatMap(([k,n])=>Array(n).fill(k)).map(k=>[BOSS[k]?-1:g.random(),k]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
      wait=1;say={text:boss?BOSS[boss]+'!':'Wave '+(wave+1),color:boss?'#ff7f8f':'#cbeaff',t:1.7};g.sound.tone(boss?[196,185,196,165]:[523,659],boss?.13:.07);info();
    }
    function spawn(k,x,y,more){
      const n=Math.min(wave,32),f={k,t:0,spin:g.random()*6,turn:g.random()<.5?1:-1,hit:0,dx:0,v:0,r:20,life:1,...more};
      if(k==='rock'){f.r=17+g.int(11);f.dx=g.int(90)-45;f.v=90+n*9+g.int(35)}
      if(k==='hard'){f.r=25+g.int(4);f.life=3;f.dx=g.int(70)-35;f.v=84+n*8}
      if(k==='big'){f.r=39;f.life=5;f.dx=g.int(60)-30;f.v=66+n*5}
      if(k==='bit'){f.r=14;f.v=150+n*7;f.dx=more&&more.dx||0}
      if(k==='ufo'){f.r=23;f.life=2;f.home=66+g.int(110);f.phase=g.random()*6;f.load=1+g.random()}
      if(k==='diver'){f.r=22;f.home=62+g.int(70)}
      if(BOSS[k]){f.r=58;f.life=f.full=(k==='king'?115:70)*(two?1.7:1)*(1+Math.max(0,wave-9)*.12);f.home=112;f.load=1.6;f.call=4;f.boss=true}
      f.x=x===undefined?BOSS[k]?W/2:f.r+g.int(W-2*f.r):x;f.y=y===undefined?-f.r:y;foes.push(f);return f;
    }
    const aimed=(f,v,turn=0)=>{const s=nearest(f),a=Math.atan2(s.y-f.y,s.x-f.x)+turn;fire.push({x:f.x,y:f.y+f.r*.5,dx:Math.cos(a)*v,dy:Math.sin(a)*v})};
    const boom=(x,y,n,colors=['#fffdd8','#ff9a3d','#fd6a51'])=>{g.fx.burst(x,y,{n,color:colors,speed:90+n*5,size:5,life:.5});g.fx.ring(x,y,18+n*1.6,'#ffd9a8',3)};

    function kill(f,p){
      f.life=0;const w=f.free?0:WORTH[f.k];boom(f.x,f.y,f.boss?70:f.k==='big'?26:13);g.sound.noise(f.boss?300:900,f.boss?.9:.14,f.boss?.16:.06);
      if(w){if(two){ships[p].n+=w;g.side(p,ships[p].n);g.fx.word(f.x,f.y-14,'+'+w,TEAM[p],16)}else g.points(w,f.x,f.y-14,'#ffe9a8')}
      if(f.k==='big')for(const d of [-1,1])spawn('bit',f.x+d*12,f.y,{dx:d*(55+g.int(50)),free:f.free});
      if(f.boss){g.fx.shake(16);g.fx.flash('#fff',.5);fire=[];for(const o of foes)if(o!==f&&o.free)o.life=0;for(const what of ['life','twin','bomb'])gems.push({what,x:f.x+g.int(90)-45,y:f.y,t:0})}
      if(f.free)return;
      kills++;const x=g.random();if(kills%6===0||x<.045)gems.push({what:'twin',x:f.x,y:f.y,t:0});else if(x<.1)gems.push({what:'shield',x:f.x,y:f.y,t:0});else if(x<.13)gems.push({what:'bomb',x:f.x,y:f.y,t:0});else if(x<.142)gems.push({what:'life',x:f.x,y:f.y,t:0});
    }
    function hurt(s){
      if(s.inv>0||s.dead)return;
      if(s.shield){s.shield=false;s.inv=1.2;g.fx.ring(s.x,s.y,56,GEMS.shield,5);g.sound.noise(1600,.2,.07);return}
      s.lives--;s.inv=2.1;s.twin=0;boom(s.x,s.y,28);g.fx.shake(11);g.fx.flash('#ff5f7e',.28);g.sound.tone([294,147],.13);g.sound.noise(500,.4,.1);info();
      if(s.lives>0){if(two)g.fx.word(s.x,s.y-34,'♥'.repeat(s.lives),TEAM[s.p],18);return}
      s.dead=true;s.shield=false;if(alive().length)return;
      rest=1.1;after=two?finish:()=>g.over({text:wave>8&&!endless?'So close. One more try?':'You made it to wave '+(wave+1)+'.'});
    }
    function finish(){const [a,b]=ships.map(s=>s.n);g.over({winner:a===b?-1:a>b?0:1,text:a+' : '+b+' points.'})}
    function bomb(s){
      if(s.bombs<1||s.dead||rest>0)return;s.bombs--;s.inv=Math.max(s.inv,1);fire=[];g.fx.flash('#fff',.5);g.fx.shake(13);g.fx.ring(s.x,s.y,W*.8,'#ff9a3d',10);g.fx.ring(s.x,s.y,W*.5,'#ffe451',7);g.sound.noise(420,.8,.17);
      for(const f of [...foes]){if(f.y<-10)continue;f.life-=f.boss?14:5;f.hit=.12;if(f.life<=0)kill(f,s.p)}
    }

    // ---- how everybody moves
    function steer(s,dt){
      const dx=g.axis(s.p),dy=g.axisY(s.p),ox=s.x;if(dx||dy)s.aim=null;
      if(s.aim){s.x+=clamp((s.aim[0]-s.x)*14,-760,760)*dt;s.y+=clamp((s.aim[1]-s.y)*14,-760,760)*dt;s.vx=(s.x-ox)/dt}
      else{const k=dx&&dy?.76:1;s.vx+=clamp(dx*390*k-s.vx,-3400*dt,3400*dt);s.vy+=clamp(dy*330*k-s.vy,-3000*dt,3000*dt);s.x+=s.vx*dt;s.y+=s.vy*dt}
      s.x=clamp(s.x,24,W-24);s.y=clamp(s.y,H*.4,H-32);
    }
    function act(f,dt){
      f.t+=dt;f.hit-=dt;const n=Math.min(wave,32);
      if(f.k==='ufo'){
        if(f.t>13)f.y+=190*dt;else if(f.y<f.home)f.y+=100*dt;f.x=clamp(f.x+Math.cos(f.t*1.15+f.phase)*135*dt,f.r,W-f.r);
        if(f.y>10&&f.t<13&&(f.load-=dt)<=0){f.load=Math.max(.7,1.9-n*.06)+g.random()*.7;aimed(f,175+n*9);g.sound.slide(700,300,.12,.022,'square')}
      }else if(f.k==='diver'){
        if(f.go){f.x+=f.dx*dt;f.y+=f.v*dt}else if(f.y<f.home){f.y+=170*dt;f.t=0}else if(f.t>.75){const s=nearest(f),a=Math.atan2(s.y-f.y,s.x-f.x),v=330+n*11;f.go=true;f.dx=Math.cos(a)*v;f.v=Math.max(150,Math.sin(a)*v);g.sound.slide(420,900,.25,.03)}
      }else if(f.boss){
        const weak=f.life<f.full/2;if(f.y<f.home){f.y+=70*dt;f.t=0;return}
        f.x=W/2+Math.sin(f.t*(weak?1:.72))*(W/2-f.r-18);f.y=f.home+Math.sin(f.t*1.9)*14;
        if((f.load-=dt)<=0){
          if(f.k==='pigship'){f.odd=!f.odd;if(f.odd||!weak){for(let i=-2;i<=2;i++)fire.push({x:f.x+i*13,y:f.y+f.r*.6,dx:i*46,dy:178});f.load=weak?1.05:1.7}else{for(const t of [-.16,0,.16])aimed(f,235,t);f.load=1.05}}
          else{const m=weak?15:12,o=f.t*.7;for(let i=0;i<m;i++){const a=o+i*TAU/m;fire.push({x:f.x,y:f.y,dx:Math.cos(a)*150,dy:Math.sin(a)*150+34})}f.load=weak?1.25:1.75}
          g.sound.slide(520,180,.16,.03,'square');
        }
        if((f.call-=dt)<=0){f.call=weak?4.4:5.6;if(f.k==='pigship')spawn('bit',f.x,f.y+40,{dx:g.int(120)-60,free:true});else for(const d of [-1,1])spawn('diver',clamp(f.x+d*90,30,W-30),40,{free:true})}
      }else{
        f.x+=f.dx*dt;f.y+=f.v*dt;f.spin+=dt*.9*f.turn;if(f.x<f.r||f.x>W-f.r){f.dx=-f.dx;f.x=clamp(f.x,f.r,W-f.r)}
      }
    }

    // ---- the picture
    function space(P){
      P.sky(W,H,'#0b0724','#1c1050','#33196f');const c=P.c;
      for(const [x,y,r,col] of [[W*.2,H*.45,150,'#7a3bd0'],[W*.85,H*.7,190,'#c23a8d'],[W*.6,H*.1,130,'#2d6fd0']]){const q=c.createRadialGradient(x,y,4,x,y,r);q.addColorStop(0,col+'55');q.addColorStop(1,col+'00');P.box(0,0,W,H,q)}
      P.disc(W*.2,H*.46,84,'#60339b');P.disc(W*.2+16,H*.46-20,82,'#4a2580');P.disc(W*.2+20,H*.46-30,58,'#5a3095');P.c.save();P.c.translate(W*.2,H*.46);P.c.rotate(-.35);P.c.scale(1,.26);P.ring(0,0,122,9,'#c98cff88',-.35,Math.PI+.35);P.c.restore();
      P.disc(W*.87,96,27,'#ffa0d4');P.disc(W*.87-7,90,24,'#ffbce2');P.disc(W*.87+8,104,5,'#e07ab8');P.disc(W*.87-9,99,3.4,'#e07ab8');
    }
    function rock(P,f){
      P.at(f.x,f.y,f.spin,()=>{
        P.poly('#1d1440',-28,3,-20,-22,6,-27,28,-7,24,17,0,28,-21,22);P.poly(f.hit>0?'#fff':f.k==='hard'?'#ff8968':f.k==='big'?'#8f7bd8':f.free?'#c86a9e':'#9d8cd2',-25,2,-17,-19,5,-24,25,-6,20,15,0,24,-18,19);
        P.poly('#ffffff4d',-25,2,-17,-19,5,-24,14,-14,-6,-15);P.poly('#2a154a44',20,15,0,24,-18,19,-6,11,12,8);for(const [x,y,r] of [[-7,5,7],[9,-6,5],[11,9,3]]){P.disc(x,y,r,'#32134877');P.disc(x+1,y+1.4,r*.68,'#4b2a6c77')}
      },f.r/26);
    }
    function saucer(P,f){
      P.at(f.x,f.y,Math.sin(f.t*2+(f.phase||0))*.12,()=>{
        P.oval(0,6,27,10,'#170b30');P.oval(0,-4,13,13,'#bff6ff');P.oval(-4,-8,4,5,'#fff');P.person('shush',0,-5,19);P.oval(0,5,25,8.4,f.hit>0?'#fff':'#c8bfe8');P.oval(0,3,25,6,'#eee9ff');for(let i=-2;i<=2;i++)P.disc(i*9,7+Math.abs(i)*-.6,2.3,Math.floor(f.t*6+i)%2?'#ffe451':'#ff5fa8');
      },f.r/23);
    }
    function boss(P,f){
      const k=clamp(f.life/f.full,0,1);
      P.at(f.x,f.y,Math.sin(f.t*1.4)*.06,()=>{
        if(f.k==='pigship'){P.oval(0,26,76,26,'#170b30');P.disc(0,-8,43,'#bff6ff33');P.ring(0,-8,43,3,'#d9f9ff99');P.person('pig',0,-8,66);P.oval(0,24,72,21,f.hit>0?'#fff':'#c8bfe8');P.oval(0,18,72,16,'#eee9ff');for(let i=-3;i<=3;i++)P.disc(i*19,26-Math.abs(i)*1.8,5,Math.floor(f.t*5+i)%2?'#ffe451':'#ff5fa8')}
        else{const a=.55+.12*Math.sin(f.t*9);P.disc(0,0,74,'#ff5a1f'+Math.round(a*70).toString(16).padStart(2,'0'));P.person('rage',0,0,128);P.poly('#7a4a00',-30,-46,-34,-82,-15,-65,0,-90,15,-65,34,-82,30,-46);P.poly('#ffe451',-26,-50,-29,-73,-13,-59,0,-81,13,-59,29,-73,26,-50);if(f.hit>0){P.c.globalAlpha=.35;P.disc(0,0,58,'#fff');P.c.globalAlpha=1}}
      });
      P.round(W*.2,43,W*.6,11,5,'#12051fcc');P.round(W*.2+2,45,Math.max(6,(W*.6-4)*k),7,3.5,k<.5?'#ff5f7e':'#ffb03d');
    }
    function gem(P,q){
      const s=1+.08*Math.sin(q.t*7),col=GEMS[q.what];P.disc(q.x,q.y,21*s,col+'33');
      if(q.what==='twin'){P.star(q.x,q.y,18*s,'#7a4a00');P.star(q.x,q.y,15*s,col);P.star(q.x,q.y,8*s,'#fffbd0');return}
      P.disc(q.x,q.y,15,'#170b30');P.ring(q.x,q.y,14*s,3,col);if(q.what==='life')P.heart(q.x,q.y,7.5,col);if(q.what==='shield')P.ring(q.x,q.y,6,3,col);if(q.what==='bomb')P.star(q.x,q.y,9,col,q.t,8,.5);
    }
    function ship(P,s){
      if(s.dead)return;const c=P.c,body=two?TEAM[s.p]:'#fffce9',wing=two?(s.p?'#c23f96':'#2597a8'):'#ff4b80';
      P.at(s.x,s.y,clamp(s.vx/1500,-.26,.26),()=>{
        if(s.inv>0&&Math.floor(s.inv*12)%2)c.globalAlpha=.35;const v=25+5*Math.sin(g.time*30);
        P.poly('#ff973a',-8,9,0,v+10,8,9);P.poly('#ffec7e',-5,8,0,v,5,8);P.poly('#170b30',-8,-11,-28,10,-28,22,0,14,28,22,28,10,8,-11);P.poly(wing,-6,-8,-24,11,-24,18,0,11,24,18,24,11,6,-8);
        if(s.twin>0)for(const d of [-16,14])P.box(d-1,-9,5,17,'#ffe267');P.poly('#170b30',0,-32,-14,5,-9,18,9,18,14,5);P.poly(body,0,-27,-11,4,-7,15,7,15,11,4);P.poly('#437ec3',0,-15,-6,3,6,3);P.poly('#a5dcff',0,-13,-4,-1,0,-1);c.globalAlpha=1;
      });
      if(s.shield){P.ring(s.x,s.y,36,3,'#5df7eecc');P.disc(s.x,s.y,35,'#5df7ee1c')}
    }
    nextWave();
    return {
      input(a,p){if(a==='act')bomb(ships[two?p:0])},
      // The ship follows the mouse or the finger. It stays a little above the finger, so that you can see it.
      pointer(what,x,y,id,mouse){
        if(what==='down')fingers.set(id,ships[two&&x>W/2?1:0]);const s=fingers.get(id)||(two?null:ships[0]);if(!s)return;
        if(what==='up'){fingers.delete(id);if(!mouse)s.aim=null}else s.aim=[x,y-(mouse?0:54)];if(what==='down'&&mouse&&!two)bomb(s);
      },
      tick(dt){
        fly+=dt;if(say&&(say.t-=dt)<=0)say=null;for(const s of ships)s.inv-=dt;
        for(const s of shots){s.y-=560*dt}for(const q of fire){q.x+=q.dx*dt;q.y+=q.dy*dt}for(const f of foes)act(f,dt);for(const q of gems){q.y+=100*dt;q.t+=dt}
        if(rest<=0)for(const s of ships){
          if(s.dead)continue;steer(s,dt);s.twin-=dt;
          if((s.fire-=dt)<=0){for(const o of s.twin>0?[-14,14]:[0])shots.push({x:s.x+o,y:s.y-26,p:s.p,gold:s.twin>0});s.fire=s.twin>0?.14:.19;g.sound.tone([1150],.018,.007)}
          for(const q of gems)if(!q.out&&Math.hypot(q.x-s.x,q.y-s.y)<38){
            q.out=true;g.sound.tone([659,988,1318],.06);g.fx.word(s.x,s.y-40,{twin:'Twin lasers!',shield:'Shield!',bomb:'+1 bomb',life:'+1 ship'}[q.what],GEMS[q.what],19);
            if(q.what==='twin')s.twin=6;if(q.what==='shield')s.shield=true;if(q.what==='bomb')s.bombs=Math.min(3,s.bombs+1);if(q.what==='life'){s.lives=Math.min(MAX,s.lives+1);info()}
          }
          for(const q of fire)if(!q.out&&Math.hypot(q.x-s.x,q.y-s.y)<15){q.out=true;hurt(s)}
          for(const f of foes)if(f.life>0&&Math.hypot(f.x-s.x,f.y-s.y)<f.r+13&&s.inv<=0&&!s.dead){hurt(s);if(!f.boss){f.life-=5;if(f.life<=0)kill(f,s.p)}}
        }
        // Two ships cannot be in the same place. They nudge each other away.
        if(two&&rest<=0&&!ships[0].dead&&!ships[1].dead){
          const [a,b]=ships,dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
          if(d<46){const k=(46-d)/2,ux=d>.5?dx/d:1,uy=d>.5?dy/d:0;a.x=clamp(a.x-ux*k,24,W-24);a.y=clamp(a.y-uy*k,H*.4,H-32);b.x=clamp(b.x+ux*k,24,W-24);b.y=clamp(b.y+uy*k,H*.4,H-32)}
        }
        for(const s of shots)for(const f of foes){
          if(s.out||f.life<=0||f.y<-f.r*.4||Math.hypot(s.x-f.x,s.y-f.y)>f.r+6)continue;
          s.out=true;f.life--;f.hit=.07;if(f.life<=0)kill(f,s.p);else{g.fx.burst(s.x,s.y,{n:2,color:'#fff',speed:80,size:3,life:.2});g.sound.tone([f.boss?210:330],.02,.012)}
        }
        shots=shots.filter(s=>!s.out&&s.y>-12);fire=fire.filter(q=>!q.out&&q.y<H+12&&q.y>-20&&q.x>-12&&q.x<W+12);gems=gems.filter(q=>!q.out&&q.y<H+20);foes=foes.filter(f=>f.life>0&&f.y<H+f.r+8&&f.x>-90&&f.x<W+90);
        if(rest>0){rest-=dt;if(rest<=0){const go=after;after=null;go()}return}
        if(queue.length){if((wait-=dt)<=0){const boss=foes.some(f=>f.boss);spawn(queue.shift());wait=boss?4:Math.max(.2,1.15-wave*.055)*(two?.72:1)}}
        else if(!foes.length&&(pause-=dt)<=0){
          pause=1;if(endless||wave<waves.length-1){nextWave();return}
          rest=.8;if(two){for(const s of alive()){s.n+=50*s.lives;g.side(s.p,s.n)}after=finish}else{g.points(50*ships[0].lives);after=()=>g.over({won:true,text:'All ten waves are behind you!'})}
        }
      },
      draw(P){
        P.layer('space',0,0,W,H,space);for(const s of stars){const y=(s.y+fly*34*s.r)%H;P.box(s.x,y,s.r,s.r*(1.4+s.r*.6),'#fffcc8b0')}
        for(const q of gems)gem(P,q);for(const s of shots){const col=two?TEAM[s.p]:s.gold?'#ffd33f':'#74fff9';P.box(s.x-3,s.y,6,16,col);P.box(s.x-1,s.y,2,10,'#fff')}
        for(const f of foes){if(f.boss)boss(P,f);else if(f.k==='ufo')saucer(P,f);else if(f.k==='diver')P.person('rage',f.x+(f.go||f.y<f.home?0:Math.sin(f.t*50)*2),f.y,54,f.go?-Math.atan2(f.dx,f.v)*.7:0);else rock(P,f)}
        for(const q of fire){P.disc(q.x,q.y,8.5,'#ff3f7e55');P.disc(q.x,q.y,5.6,'#ff5f94');P.disc(q.x,q.y,2.8,'#fff')}
        ships.forEach(s=>ship(P,s));
        for(const s of ships){const x=s.p?W-14:14,al=s.p?'right':'left';if(two)P.text('♥'.repeat(s.lives)||'out',x,24,{size:18,color:TEAM[s.p],align:al,edge:'#12051f'});for(let i=0;i<s.bombs;i++){P.star(s.p?W-20-i*25:20+i*25,H-17,10,'#170b30',0,8,.5);P.star(s.p?W-20-i*25:20+i*25,H-17,8,GEMS.bomb,0,8,.5)}if(s.twin>0)P.box(s.p?W-14-s.twin*13:14,H-37,s.twin*13,4,GEMS.twin)}
        if(say){P.c.globalAlpha=Math.min(1,say.t*2.4,(1.7-say.t)*6);P.text(say.text,W/2,H*.34,{size:34,color:say.color,pixel:true,edge:'#12051f'});P.c.globalAlpha=1}
      },
      peek:()=>({ships,foes,fire,gems,wave,queue,shots,jump(n){wave=n-1;foes=[];queue=[];fire=[];nextWave()}})
    };
  }
  return {
    w:540,h:510,create,WAVES,FULL,pad:[['left','←','steer left'],['act','Bomb','drop a bomb'],['right','→','steer right']],
    text:'Dodge the rocks. Your ship fires automatically.',
    tips:'Steer with the mouse, the arrow keys or [W] [A] [S] [D]. [Space] or a click drops a bomb. Gold stars bring twin lasers. A boss waits in wave 5 and in wave 10.',touch:'Drag your ship. The Bomb button clears the sky. Gold stars bring twin lasers. A boss waits in wave 5 and in wave 10.',
    modes:[
      {id:'waves',name:'Ten waves'},
      {id:'endless',name:'Endless',text:'Every wave is a little worse than the one before.',medals:[800,2500,5000]},
      {id:'duel',name:'2 players',kind:'duel',players:2,w:720,h:510,pad:[['left','←','steer left'],['up','↑','steer up'],['down','↓','steer down'],['right','→','steer right'],['act','Bomb','drop a bomb']],text:'Two ships in the same sky. Whoever scores more in five waves wins.',tips:'Player 1: [W] [A] [S] [D], [Space] drops a bomb. Player 2: arrow keys, [Enter] drops a bomb. Every ship left at the end is worth 50.',touch:'Drag your own ship or use your buttons. Every ship left at the end is worth 50.'}
    ]
  };
})();
